#!/usr/bin/env node
/* global console, process */
// qa_caption_chunks.mjs — [CAPTION_CHUNK] gate for 1-3 word captions (P0-2).
//
// Rules (stikman-parts/3-caption-voice-audio.md C1+C2, user rules on top):
//   - chunk <= 3 words and <= 16 chars incl. spaces (single longer word exempt:
//     never split mid-word), break after commas/clause punctuation
//   - caption held through a following gap < 0.6s (no flicker blank)
//   - display floor 0.35s per chunk (borrowed from the following gap; the next
//     caption may be delayed by the shortfall, lag gated at <= 0.25s)
//   - zero text in seconds 0-3: episode mode mirrors the WORDS_SUB filter
//     (w.s >= 3) every composition applies, then proves no display window
//     intersects [0, 3)
//
// chunkWords below mirrors src/core/Subtitles.tsx. The self-test parses the
// exported constants + defaults out of Subtitles.tsx and fails on drift, so
// the mirror cannot silently diverge from the renderer.
//
// Usage:
//   node scripts/qa_caption_chunks.mjs --self-test
//   node scripts/qa_caption_chunks.mjs <words.json> [--max-words N] [--max-chars N]
//     Explicit channel limits (config/channels.json max_words/max_chars) are
//     passed through: a channel that declares 22 chars is gated at 22, not 16.
import fs from "node:fs";

export const CAPTION_LEAD_S = 0.04;
export const CAPTION_TAIL_S = 0.14;
export const CAPTION_HOLD_GAP_S = 0.6;
export const CAPTION_MIN_DISPLAY_S = 0.35;
export const CAPTION_MAX_LAG_S = 0.25;
export const NO_TEXT_BEFORE_S = 3;

// Mirror of chunkWords in src/core/Subtitles.tsx (drift-checked in self-test).
export function chunkWords(words, maxWords = 3, maxChars = 16) {
  const raw = [];
  let cur = [];
  const flush = () => {
    if (!cur.length) return;
    raw.push({ words: cur, start: cur[0].s, end: cur[cur.length - 1].e });
    cur = [];
  };
  for (const w of words) {
    const clean = w.word.trim();
    if (!clean) continue;
    if (cur.length > 0) {
      const prev = cur[cur.length - 1];
      const gap = w.s - prev.e;
      const prevEndsClause = /[.!?…,;:—]$/.test(prev.word.trim());
      const nextLen = cur.map((x) => x.word.trim()).join(" ").length + 1 + clean.length;
      if (gap >= 0.22 || prevEndsClause || cur.length >= maxWords || nextLen > maxChars) flush();
    }
    cur.push({ ...w, word: clean });
  }
  flush();

  const chunks = [];
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    const next = raw[i + 1];
    const prevDisplayEnd = chunks.length ? chunks[chunks.length - 1].displayEnd : -Infinity;
    // Zero-text guard (mirror): word at/after 3.0s never leaks caption into 0-3s via lead.
    const leadStart = c.start >= 3 ? Math.max(c.start - CAPTION_LEAD_S, 3) : c.start - CAPTION_LEAD_S;
    const displayStart = Math.max(leadStart, prevDisplayEnd);
    let displayEnd =
      next && next.start - c.end < CAPTION_HOLD_GAP_S ? next.start - CAPTION_LEAD_S : c.end + CAPTION_TAIL_S;
    displayEnd = Math.max(displayEnd, displayStart + CAPTION_MIN_DISPLAY_S);
    chunks.push({ ...c, displayStart, displayEnd });
  }
  return chunks;
}

const chunkText = (c) => c.words.map((w) => w.word.trim()).join(" ");

/** Validate chunks against the caption rules. Returns list of failure strings. */
export function validateChunks(chunks, opts = {}) {
  const maxWords = opts.maxWords ?? 3;
  const maxChars = opts.maxChars ?? 16;
  const minDisplayS = opts.minDisplayS ?? CAPTION_MIN_DISPLAY_S;
  const noTextBeforeS = opts.noTextBeforeS ?? NO_TEXT_BEFORE_S;
  const fails = [];
  chunks.forEach((c, i) => {
    const text = chunkText(c);
    if (c.words.length > maxWords) {
      fails.push(`[CAPTION_CHUNK] chunk ${i} "${text}" has ${c.words.length} words > ${maxWords}`);
    }
    if (c.words.length > 1 && text.length > maxChars) {
      fails.push(`[CAPTION_CHUNK] chunk ${i} "${text}" is ${text.length} chars > ${maxChars}`);
    }
    for (let k = 0; k < c.words.length - 1; k++) {
      if (/[.!?…,;:—]$/.test(c.words[k].word.trim())) {
        fails.push(`[CAPTION_CHUNK] chunk ${i} "${text}" crosses clause punctuation after "${c.words[k].word}"`);
      }
    }
    const displayS = c.displayEnd - c.displayStart;
    if (displayS < minDisplayS - 1e-9) {
      fails.push(
        `[CAPTION_CHUNK] chunk ${i} "${text}" displays ${displayS.toFixed(3)}s < ${minDisplayS}s floor`,
      );
    }
    if (c.displayStart < noTextBeforeS - 1e-9 && c.displayEnd > 0) {
      fails.push(
        `[CAPTION_CHUNK] chunk ${i} "${text}" shows at ${c.displayStart.toFixed(3)}s, inside zero-text 0-${noTextBeforeS}s`,
      );
    }
    const lagS = c.displayStart - (c.start - CAPTION_LEAD_S);
    if (lagS > CAPTION_MAX_LAG_S + 1e-9) {
      fails.push(
        `[CAPTION_CHUNK] chunk ${i} "${text}" caption lag ${lagS.toFixed(3)}s > ${CAPTION_MAX_LAG_S}s (speech too dense for the floor)`,
      );
    }
    const next = chunks[i + 1];
    if (next) {
      const gapS = next.start - c.end;
      if (gapS < CAPTION_HOLD_GAP_S && c.displayEnd < next.displayStart - 1e-9) {
        fails.push(
          `[CAPTION_CHUNK] chunk ${i} "${text}" blanks for ${(next.displayStart - c.displayEnd).toFixed(3)}s in a ${gapS.toFixed(3)}s gap (< ${CAPTION_HOLD_GAP_S}s must hold)`,
        );
      }
      if (next.displayStart < c.displayEnd - 1e-9) {
        fails.push(`[CAPTION_CHUNK] chunk ${i} "${text}" display overlaps chunk ${i + 1}`);
      }
    }
  });
  return fails;
}

function stats(chunks) {
  const dist = {};
  let maxLen = 0;
  let minDisplay = Infinity;
  let maxLag = 0;
  let held = 0;
  const displays = [];
  chunks.forEach((c, i) => {
    dist[c.words.length] = (dist[c.words.length] ?? 0) + 1;
    maxLen = Math.max(maxLen, chunkText(c).length);
    const d = c.displayEnd - c.displayStart;
    displays.push(d);
    minDisplay = Math.min(minDisplay, d);
    maxLag = Math.max(maxLag, c.displayStart - (c.start - CAPTION_LEAD_S));
    const next = chunks[i + 1];
    if (next && next.start - c.end >= 0.22 && next.start - c.end < CAPTION_HOLD_GAP_S) held++;
  });
  displays.sort((a, b) => a - b);
  const median = displays.length ? displays[Math.floor(displays.length / 2)] : 0;
  return { dist, maxLen, minDisplay, median, maxLag, held };
}

function selfTest() {
  let pass = 0;
  let fail = 0;
  const check = (name, cond, detail = "") => {
    if (cond) {
      pass++;
      console.log(`  PASS ${name}`);
    } else {
      fail++;
      console.log(`  FAIL ${name} ${detail}`);
    }
  };
  const W = (word, s, e) => ({ word, s, e });

  // Drift check: mirror constants/defaults must match src/core/Subtitles.tsx.
  const src = fs.readFileSync("src/core/Subtitles.tsx", "utf8");
  const grab = (re) => {
    const m = src.match(re);
    return m ? Number(m[1]) : NaN;
  };
  check("drift CAPTION_LEAD_S", grab(/CAPTION_LEAD_S = ([\d.]+)/) === CAPTION_LEAD_S);
  check("drift CAPTION_TAIL_S", grab(/CAPTION_TAIL_S = ([\d.]+)/) === CAPTION_TAIL_S);
  check("drift CAPTION_HOLD_GAP_S", grab(/CAPTION_HOLD_GAP_S = ([\d.]+)/) === CAPTION_HOLD_GAP_S);
  check("drift CAPTION_MIN_DISPLAY_S", grab(/CAPTION_MIN_DISPLAY_S = ([\d.]+)/) === CAPTION_MIN_DISPLAY_S);
  check("drift chunkWords default maxChars=16", /chunkWords = \(words: WordTiming\[\], maxWords = 3, maxChars = 16\)/.test(src));
  check("drift effMaxChars fallback 16, channel explicit wins", /captionStyle \? captionStyle\.max_chars : 16/.test(src));
  check("gold highlight #FACC15 kept", src.includes('highlightColor = "#FACC15"'));

  // Good phrase: 1-3 words, <=16 chars, comma break, all displays >= 0.35s.
  const good = chunkWords([
    W("Nak,", 3.2, 3.45), W("pulang", 3.5, 3.85), W("sekarang", 3.9, 4.3),
    W("juga.", 4.35, 4.7), W("Ibu", 5.0, 5.25), W("menunggu", 5.3, 5.75), W("di", 5.8, 5.9), W("rumah.", 5.95, 6.35),
  ]);
  check("good phrase validates clean", validateChunks(good).length === 0, validateChunks(good).join("; "));
  check("comma break: 'Nak,' is its own chunk", good[0].words.length === 1 && good[0].words[0].word === "Nak,");
  check("no chunk >3 words / >16 chars", good.every((c) => c.words.length <= 3 && chunkText(c).length <= 16));

  // Validator must FAIL each defect class on hand-built bad chunks.
  const bad = (over) => [{ words: [W("satu", 4, 4.4)], start: 4, end: 4.4, displayStart: 3.96, displayEnd: 4.54, ...over }];
  check("FAIL >3 words", validateChunks(bad({ words: [W("a", 4, 4.1), W("b", 4.1, 4.2), W("c", 4.2, 4.3), W("d", 4.3, 4.4)] })).some((f) => f.includes("words >")));
  check("FAIL >16 chars", validateChunks(bad({ words: [W("pengajian", 4, 4.4), W("kontrakan", 4.4, 4.8)], end: 4.8, displayEnd: 4.94 })).some((f) => f.includes("chars >")));
  check("FAIL display <0.35s", validateChunks(bad({ displayEnd: 4.2 })).some((f) => f.includes("floor")));
  check("FAIL caption in 0-3s", validateChunks(bad({ start: 1, end: 1.4, displayStart: 0.96, displayEnd: 1.54, words: [W("halo", 1, 1.4)] })).some((f) => f.includes("zero-text")));
  check("FAIL crosses comma", validateChunks(bad({ words: [W("Nak,", 4, 4.2), W("pulang", 4.25, 4.6)], end: 4.6, displayEnd: 4.74 })).some((f) => f.includes("crosses")));
  check("single word >16 chars exempt", validateChunks(bad({ words: [W("bertanya-tanya,", 4, 4.6)], end: 4.6, displayEnd: 4.74 })).length === 0);

  // Hold: gap 0.4s -> caption stays until next chunk (no blank); gap 0.8s -> leaves at end+tail.
  const held = chunkWords([W("Halo.", 3.2, 3.6), W("Siapa", 4.0, 4.4), W("itu?", 4.45, 4.8)]);
  check("hold gap 0.4s: displayEnd == next displayStart", Math.abs(held[0].displayEnd - held[1].displayStart) < 1e-9,
    `${held[0].displayEnd} vs ${held[1].displayStart}`);
  const released = chunkWords([W("Halo.", 3.2, 3.6), W("Siapa", 4.4, 4.8), W("itu?", 4.85, 5.2)]);
  check("gap 0.8s: caption leaves at end+0.14", Math.abs(released[0].displayEnd - 3.74) < 1e-9, `${released[0].displayEnd}`);
  check("held/released validate clean", validateChunks(held).length === 0 && validateChunks(released).length === 0);

  // Floor: short comma word, next word starts immediately -> display still >=0.35s
  // via bounded delay of the next caption, comma never crossed.
  const dense = chunkWords([W("Nak,", 3.2, 3.38), W("pulang!", 3.38, 3.8), W("Sekarang.", 3.85, 4.35)]);
  const denseFails = validateChunks(dense);
  check("floor: short 'Nak,' displays >=0.35s", dense[0].displayEnd - dense[0].displayStart >= 0.35 - 1e-9,
    `${(dense[0].displayEnd - dense[0].displayStart).toFixed(3)}s`);
  check("floor: dense validates clean (lag bounded)", denseFails.length === 0, denseFails.join("; "));
  check("floor: comma still not crossed", dense[0].words.length === 1);

  // Zero-text: raw words starting at 0.5s FAIL; after WORDS_SUB filter (s>=3) PASS.
  const early = [W("Jam", 0.5, 0.8), W("tujuh.", 0.85, 1.2), W("Balai", 3.3, 3.6), W("penuh.", 3.65, 4.05)];
  check("FAIL unfiltered caption at 0.5s", validateChunks(chunkWords(early)).some((f) => f.includes("zero-text")));
  check("PASS after WORDS_SUB filter s>=3", validateChunks(chunkWords(early.filter((w) => w.s >= NO_TEXT_BEFORE_S))).length === 0);
  // Zero-text guard: word exactly at 3.0s must not leak caption to 2.96s via lead
  // (real defect caught on adi-dituduh-maling + bukti-yang-dirobek words.json).
  const boundary = chunkWords([W("kosong!", 3.0, 3.4), W("Siapa", 3.5, 3.85), W("itu?", 3.9, 4.25)]);
  check("guard: word s=3.0 displays at 3.0 not 2.96", Math.abs(boundary[0].displayStart - 3) < 1e-9, `${boundary[0].displayStart}`);
  check("guard: boundary validates clean", validateChunks(boundary).length === 0, validateChunks(boundary).join("; "));

  // Explicit channel limit respected: 22-char channel chunks pass at 22, fail at 16.
  const wide = chunkWords([W("Warga", 3.2, 3.5), W("berkumpul", 3.55, 3.95), W("semua", 4.0, 4.3)], 3, 22);
  check("explicit maxChars=22 chunk kept whole", wide.length === 1 && chunkText(wide[0]).length === 21);
  check("explicit 22 passes gate at 22", validateChunks(wide, { maxChars: 22 }).length === 0);
  check("same chunk fails gate at default 16", validateChunks(wide).some((f) => f.includes("chars >")));

  console.log(`[CAPTION_CHUNK self-test] ${pass} pass, ${fail} fail`);
  return fail === 0;
}

function episodeMode(wordsPath, maxWords, maxChars) {
  const all = JSON.parse(fs.readFileSync(wordsPath, "utf8").replace(/^\uFEFF/, ""));
  const words = all.filter((w) => w.s >= NO_TEXT_BEFORE_S && w.word.trim());
  const chunks = chunkWords(words, maxWords, maxChars);
  const fails = validateChunks(chunks, { maxWords, maxChars });
  const s = stats(chunks);
  console.log(
    `[CAPTION_CHUNK] ${wordsPath}: ${all.length} words (${words.length} after WORDS_SUB s>=3), ` +
      `${chunks.length} chunks dist=${JSON.stringify(s.dist)} maxLen=${s.maxLen} ` +
      `minDisplay=${s.minDisplay.toFixed(3)}s medianDisplay=${s.median.toFixed(3)}s ` +
      `maxLag=${s.maxLag.toFixed(3)}s heldGaps=${s.held} ` +
      `firstDisplay=${chunks.length ? chunks[0].displayStart.toFixed(3) : "-"}s ` +
      `(limits maxWords=${maxWords} maxChars=${maxChars})`,
  );
  for (const f of fails) console.log(`  FAIL ${f}`);
  console.log(fails.length ? `[CAPTION_CHUNK FAIL] ${fails.length} violation(s)` : "[CAPTION_CHUNK PASS]");
  return fails.length === 0;
}

const args = process.argv.slice(2);
let ok;
if (args.length === 0 || args.includes("--self-test")) {
  ok = selfTest();
} else {
  const wordsPath = args.find((a) => !a.startsWith("--"));
  const opt = (name, dflt) => {
    const i = args.indexOf(name);
    return i >= 0 ? Number(args[i + 1]) : dflt;
  };
  ok = episodeMode(wordsPath, opt("--max-words", 3), opt("--max-chars", 16));
}
process.exit(ok ? 0 : 1);
