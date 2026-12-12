#!/usr/bin/env node
/**
 * Lip-sync QA gate (L036 — ep07 root cause: mouth never matched dialogue).
 *
 * ep07 shipped with a frozen mouth because its `world.ts` NEVER called
 * `speechLipAt` at all (the header comment even says lip-sync "will later
 * replace" the pose cycles) — every speaking character kept its fixed
 * per-shot `expr` mouth (grin/laugh/shock) while the voice spoke. The timing
 * source itself was innocent: ep07 `words.json` is aligned to the FINAL
 * voice.wav (last word ends 68.33 s, voice.wav 68.417 s, 203/203 tokens
 * aligned to lines.json), so no retime/shift bug existed to find.
 *
 * This gate anchors the whole chain audio -> words -> beat -> mouth, using
 * the REAL `speechLipAt` from src/core/toon.ts (transpiled + executed, same
 * loader pattern as qa_contract.mjs):
 *  A. words.json is anchored to the FINAL voice.wav (WAV energy, not trust):
 *     every real word interval must contain speech energy, and every long
 *     inter-word gap must be (near-)silent — a stale/regenerated voice with
 *     unshifted words fails here. EXCEPTION (L176): a gap next to a tagged
 *     v3/v4 line may hold real tag vocalization (a laugh/sigh/excited burst
 *     before the first word or after the last word of that line) — that is
 *     performance, not a missing word, so it only WARNS ([LIPSYNC_TAG_GAP]).
 *     A gap with energy and NO tagged v3/v4 line next to it still FAILS.
 *  B. Dynamic sampling of speechLipAt: mid-word the speaker must be
 *     `speaking` with an OPEN mouth; mid-gap the mouth must be closed
 *     ("dash"). Mouth variety inside long words is a WARNING only.
 *  C. Static wiring: world.ts must call speechLipAt/lipSyncAt for EVERY
 *     non-narrator speaker in words.json, pass the cue to `mouthOverride`,
 *     and include the mouth in the actor cache key (Pool reuses a texture
 *     while the key is unchanged — a mouth missing from the key never
 *     visibly moves, however correct the cue is).
 *  D. lines.json token alignment is a WARNING (wording drift, not a sync break).
 *     Audio-tag tokens (`[laughs]`, `[sighs]`, `[excited]`, ...) are NOT words:
 *     they are filtered out of the alignment before words.json (L174), so they
 *     are excluded from the token count here too — otherwise every tagged
 *     episode warns about a 5-token "drift" that does not exist.
 *
 * CALIBRATION (thresholds measured across all 9 episodes, see table in the
 * L036 lesson): only logic errors hard-FAIL. Word-energy floor is 5% of the
 * episode median word RMS (worst legitimate word: 9.7% of median);
 * gap-energy ceiling is 20% of median (worst legitimate gap: 4.6%).
 * Grandfathered (WARN, exit 0): the 3 pre-lip-sync episodes whose worlds
 * never wired speechLipAt. They ship with static mouths by construction; the
 * gate must not rewrite history — but the episode slugs MUST NOT be hardcoded
 * in this file (private-release leak: sync_skill.py --check hard-fails on any
 * shipped-episode slug inside the skill templates this script is copied to).
 * Grandfathering is therefore an explicit per-invocation flag, never a list
 * in code: pass --grandfathered ONLY for a pre-lip-sync episode. The
 * defective frozen episode is NOT grandfathered: it FAILS this gate by design
 * — that failure is the proof the gate catches the defect class.
 *
 * Usage:
 *   node scripts/qa_lipsync.mjs <src/series/<slug>> [--grandfathered]
 *   node scripts/qa_lipsync.mjs --all [--grandfathered]
 *   node scripts/qa_lipsync.mjs --self-test
 */
process.noDeprecation = true;
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OPEN_MOUTHS = new Set(["smile", "smileWide", "grin", "laugh", "o", "O", "teeth", "lick"]);
// L036: NO hardcoded episode slugs in this file — sync_skill.py copies it into
// the distributable skill templates, where any shipped-episode slug is a
// private-release leak and fails --check. Grandfathering is a CLI flag.
import { loadTs } from "./lib/load_ts.mjs";
let GRANDFATHERED = process.argv.includes("--grandfathered");
const isWordToken = (w) => Boolean(w.replace(/[^a-z0-9]/gi, ""));

// --- load the REAL speechLipAt from src/core/toon.ts ---
const loadTsModule = (relOrAbs) => loadTs(relOrAbs);
const { speechLipAt } = loadTsModule(path.join(REPO, "src/core/toon.ts"));
assert.equal(typeof speechLipAt, "function", "speechLipAt did not load from src/core/toon.ts");

// --- minimal WAV reader: PCM 16/24/32-bit, any channel count, mono-mixed ---
function readWav(p) {
  const b = fs.readFileSync(p);
  if (b.toString("ascii", 0, 4) !== "RIFF") throw new Error(`not a RIFF WAV: ${p}`);
  let off = 12, fmt = null, data = null;
  while (off + 8 <= b.length) {
    const id = b.toString("ascii", off, off + 4), sz = b.readUInt32LE(off + 4);
    if (id === "fmt ") fmt = { ch: b.readUInt16LE(off + 10), sr: b.readUInt32LE(off + 12), bits: b.readUInt16LE(off + 22) };
    if (id === "data") { data = { off: off + 8, len: sz }; break; }
    off += 8 + sz + (sz % 2);
  }
  if (!fmt || !data) throw new Error(`WAV without fmt/data chunk: ${p}`);
  const bps = fmt.bits / 8, n = Math.floor(data.len / (bps * fmt.ch));
  const samples = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let acc = 0;
    for (let c = 0; c < fmt.ch; c++) {
      const o = data.off + (i * fmt.ch + c) * bps;
      let v = 0;
      if (fmt.bits === 16) v = b.readInt16LE(o) / 32768;
      else if (fmt.bits === 24) v = b.readIntLE(o, 3) / 8388608;
      else if (fmt.bits === 32) v = b.readInt32LE(o) / 2147483648;
      acc += v;
    }
    samples[i] = acc / fmt.ch;
  }
  return { sr: fmt.sr, dur: n / fmt.sr, samples };
}
const rms = (s, sr, a, b) => {
  let s2 = 0, n = 0;
  for (let i = Math.max(0, Math.floor(a * sr)); i < Math.min(s.length, Math.ceil(b * sr)); i++) { s2 += s[i] * s[i]; n++; }
  return n ? Math.sqrt(s2 / n) : 0;
};
const normTok = (w) => w.toLowerCase().replace(/[^a-z0-9—]/g, "");

// --- L176: v3/v4 audio-tag vocalization in inter-word gaps -----------------
// A tagged v3/v4 line renders its audio tag as REAL sound in voice.wav — a
// laugh, sigh or excited burst that lands in the waveform before the line's
// first word or after its last word, i.e. inside an inter-word gap that has
// no token in words.json (tags are filtered out of the alignment, L174).
// That energy is performance, not a missing word: qa_voice_acting already
// forgives it ([ACTING_GAP] listens to the wav, L174), and this gate must
// too — otherwise every tagged episode fails preflight on its own laughter.
// The forgiveness is narrow by construction: it applies ONLY to a gap
// adjacent (either side) to a line whose voice_meta.json model is eleven_v3
// / eleven_v4 AND which carries at least one audible vocalization tag.
// [pause]/[long pause] are silence, not vocalization (same split as
// voice_direction.py vocalization_tags), and [beat ...] is a pause, not a
// tag. A gap with energy and no tagged v3/v4 line next to it still FAILS.
const TAG_MODELS = new Set(["eleven_v3", "eleven_v4"]);
let pauseTagsCache = null;
function loadPauseTags() {
  if (pauseTagsCache) return pauseTagsCache;
  pauseTagsCache = new Set(["pause", "long pause"]);
  try {
    const cfg = JSON.parse(fs.readFileSync(path.join(REPO, "config", "voice_direction.json"), "utf8"));
    for (const t of cfg?.audio_tags?.pause_tags ?? []) pauseTagsCache.add(String(t).trim().toLowerCase());
  } catch { /* config unreadable: fall back to the built-in pause set */ }
  return pauseTagsCache;
}
// Every "[...]" span in a line's text: audio tags AND [beat N] pauses.
const stripBracketSpans = (text) => String(text ?? "").replace(/\[[^\]]*\]/g, " ");
// Audio-tag names in a line's text, excluding [beat ...] spans.
const audioTagsInText = (text) => {
  const out = [];
  for (const m of String(text ?? "").matchAll(/\[([^\]]*)\]/g)) {
    const inner = m[1].trim();
    if (!inner || inner === "beat" || inner.startsWith("beat ")) continue;
    out.push(inner);
  }
  return out;
};
const isVocalizationTag = (t) => !loadPauseTags().has(String(t).trim().toLowerCase());

// Map every word in words.json to its lines.json line, but ONLY when the
// two token streams align exactly (tag/beat tokens excluded). Any drift
// (count or wording) returns null — the gate then forgives NOTHING and fails
// closed, so a stale words.json can never hide behind the tag exception.
// Returns { wordLine, taggedLine } or null.
function loadTagGapMap(dir, words) {
  const linesPath = path.join(dir, "voice", "lines.json");
  if (!fs.existsSync(linesPath)) return null;
  let lines;
  try { lines = JSON.parse(fs.readFileSync(linesPath, "utf8")).lines ?? []; } catch { return null; }
  if (!lines.length) return null;
  let metaByLine = null;
  const metaPath = path.join(dir, "voice", "voice_meta.json");
  if (fs.existsSync(metaPath)) {
    try {
      const metaLines = JSON.parse(fs.readFileSync(metaPath, "utf8")).lines ?? [];
      metaByLine = new Map(metaLines.map((m, i) => [m.line ?? i, m]));
    } catch { metaByLine = null; }
  }
  const perLine = lines.map((l) => stripBracketSpans(l.text).split(/\s+/).filter(Boolean).map(normTok));
  const expected = perLine.flat();
  const actual = words.map((w) => normTok(w.word));
  if (expected.length !== actual.length) return null;
  for (let i = 0; i < expected.length; i++) if (expected[i] !== actual[i]) return null;
  const wordLine = [];
  perLine.forEach((toks, li) => { for (let k = 0; k < toks.length; k++) wordLine.push(li); });
  const taggedLine = lines.map((l, li) => {
    const m = metaByLine?.get(li);
    // voice_meta.json is authoritative when present: no model field means
    // the episode default (v2), and v2 cannot vocalize (L174). Without any
    // meta file, fall back to the tags written in the line text itself — the
    // pipeline forbids tags on v2 lines ([VOICE_TAG_MODEL]), so a tag token
    // in the text implies a v3/v4 line.
    const model = m?.model;
    const tags = Array.isArray(m?.tags) ? m.tags : audioTagsInText(l.text);
    const hasVocalTag = tags.some(isVocalizationTag);
    if (metaByLine) return TAG_MODELS.has(model) && hasVocalTag;
    return hasVocalTag;
  });
  return { wordLine, taggedLine };
}

function loadStoryWords(storyPath) {
  if (!fs.existsSync(storyPath)) return null;
  const absStory = path.resolve(storyPath);
  try {
    const src = fs.readFileSync(absStory, "utf8");
    const rawMatch = src.match(/import\s+(\w+)\s+from\s+["']([^"']*words\.json)["']/);
    if (!rawMatch) return null;
    const jsonPath = path.resolve(path.dirname(absStory), rawMatch[2]);
    if (!fs.existsSync(jsonPath)) return null;
    const rawWords = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
    const wordsDecl = src.match(/export\s+const\s+WORDS[^=]*=\s*([\s\S]*?);\s*(?=\n|$)/);
    if (!wordsDecl) return null;
    const exprTs = `${rawMatch[1]} = ${JSON.stringify(rawWords)}; const WORDS = ${wordsDecl[1]};`;
    const { outputText } = ts.transpileModule(exprTs, {
      fileName: "story-words.ts",
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
    });
    const sandbox = { result: null };
    new vm.Script(`var ${outputText}\nresult = WORDS;`, { filename: absStory }).runInNewContext(sandbox);
    return Array.isArray(sandbox.result) ? sandbox.result : null;
  } catch {
    return null;
  }
}

// Strip // and /* */ comments so a comment mentioning mouthOverride/lip.key
// can never satisfy the wiring check (Ep3 world.ts comment did exactly that).
function stripComments(src) {
  return src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/(^|[^:])\/\/.*$/gm, "$1");
}

// createMakeHero (src/core/hero.ts) encapsulates the mouthOverride + lip.key
// cache-key wiring: worlds pass `lip: lipSyncAt(...)` per actor and hero.ts
// turns opts.lip.mouth into mouthOverride and opts.lip.key into the Pool key.
// Accept that path ONLY when hero.ts really contains both wirings (checked
// here, fail-closed if core regresses) and the world actually calls
// createMakeHero and passes a lip cue.
function heroCoreLipWiring() {
  try {
    const hero = stripComments(fs.readFileSync(path.join(REPO, "src/core/hero.ts"), "utf8"));
    return /mouthOverride\s*:\s*mouth/.test(hero)
      && /opts\.lip\.mouth/.test(hero)
      && /opts\.lip\.key/.test(hero)
      && /_lip\$\{lipKey\}/.test(hero);
  } catch { return false; }
}

function checkEpisode(dir) {
  const slug = path.basename(path.resolve(dir));
  const failures = [], warnings = [];
  const fail = (m) => failures.push(m);
  const warn = (m) => warnings.push(m);
  const wordsPath = path.join(dir, "voice", "words.json");
  const voicePath = path.join(dir, "voice", "voice.wav");
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(wordsPath)) { fail(`missing voice/words.json`); return { slug, failures, warnings }; }
  if (!fs.existsSync(voicePath)) { fail(`missing voice/voice.wav`); return { slug, failures, warnings }; }
  const words = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
  const realWords = words.filter((w) => isWordToken(w.word));
  if (!words.length) { fail(`words.json is empty`); return { slug, failures, warnings }; }
  for (let i = 1; i < words.length; i++) if (words[i].s < words[i - 1].s) fail(`words.json not sorted at index ${i}`);
  for (const w of words) if (!(w.e > w.s) || w.s < 0) fail(`bad word interval ${JSON.stringify(w)}`);

  // A. Anchor words.json to the FINAL voice.wav via audio energy.
  const wav = readWav(voicePath);
  const lastE = words[words.length - 1].e;
  if (lastE > wav.dur + 0.25) fail(`words run past voice.wav: last word ends ${lastE.toFixed(2)}s but voice is ${wav.dur.toFixed(2)}s (stale words.json?)`);
  if (wav.dur - lastE > 1.0) warn(`trailing silence ${(wav.dur - lastE).toFixed(2)}s after last word (voice longer than words)`);
  const wordRms = realWords.map((w) => rms(wav.samples, wav.sr, w.s, w.e));
  const med = [...wordRms].sort((a, b) => a - b)[Math.floor(wordRms.length / 2)] || 0;
  realWords.forEach((w, i) => {
    if (wordRms[i] < 0.05 * med) fail(`word "${w.word}" [${w.s.toFixed(2)}-${w.e.toFixed(2)}s] is silent in voice.wav (RMS ${wordRms[i].toFixed(4)} < 5% of median ${med.toFixed(4)}) — words.json misaligned with final voice`);
  });
  // L176: a gap holding tag vocalization (laugh/sigh next to a tagged v3/v4
  // line) is performance, not a missing word — warn, don't fail. Any other
  // energetic gap still fails: a word really is missing/misaligned there.
  const tagGap = loadTagGapMap(dir, words);
  for (let i = 0; i < words.length - 1; i++) {
    const g = words[i + 1].s - words[i].e;
    if (g >= 0.4 && rms(wav.samples, wav.sr, words[i].e, words[i + 1].s) > 0.2 * med) {
      const adjacentTagged = tagGap && (tagGap.taggedLine[tagGap.wordLine[i]] || tagGap.taggedLine[tagGap.wordLine[i + 1]]);
      if (adjacentTagged) {
        warn(`[LIPSYNC_TAG_GAP] speech energy inside a ${(g).toFixed(2)}s inter-word gap after "${words[i].word}" — adjacent to a tagged v3/v4 line (tag vocalization: laugh/sigh, not a missing word)`);
      } else {
        fail(`speech energy inside a ${(g).toFixed(2)}s inter-word gap after "${words[i].word}" — words.json is missing/misaligned words`);
      }
    }
  }

  // B. Dynamic sampling of the REAL speechLipAt.
  const storyPath = path.join(dir, "story.ts");
  const storyWords = loadStoryWords(storyPath);
  const distinctSpeakers = [...new Set(realWords.map((w) => w.speaker).filter(Boolean))];
  if (storyWords && distinctSpeakers.length >= 1) {
    const preserved = storyWords.some((w) => typeof w.speaker === "string" && w.speaker.length > 0);
    if (!preserved) {
      fail(
        `[LIPSYNC_SPEAKER_STRIPPED] story.ts stripped \`speaker\` when exporting WORDS from words.json (${distinctSpeakers.length} speaker tag(s) in words.json lost) — non-speaking characters will mouth every narrator & foreign dialogue line! Preserve \`speaker\` in WordTiming & story.ts WORDS. [L119]`,
      );
    }
  }
  const evalWords = storyWords ?? words;
  const nonNarratorSpeakers = distinctSpeakers.filter((s) => !/^narr?ator$/.test(s));
  const crossTalkReported = new Set();
  let noOpen = 0, noMove = 0, gapSpeaking = 0, gapOpen = 0;
  for (const w of realWords) {
    const dur = w.e - w.s;
    if (dur < 0.08) continue;
    const mid = (w.s + w.e) / 2;
    if (w.speaker) {
      for (const sp of nonNarratorSpeakers) {
        if (sp === w.speaker) continue;
        const concurrent = realWords.some((o) => o.speaker === sp && mid >= o.s - 0.03 && mid <= o.e + 0.03);
        if (concurrent) continue;
        const silentCheck = speechLipAt(mid, evalWords, sp);
        if (silentCheck.speaking || silentCheck.mouth !== "dash") {
          const pairKey = `${sp}<-${w.speaker}`;
          if (!crossTalkReported.has(pairKey)) {
            crossTalkReported.add(pairKey);
            fail(
              `[LIPSYNC_CROSS_TALK] At ${mid.toFixed(2)}s (${w.speaker} speaks "${w.word}"), non-speaking character "${sp}" has speaking=${silentCheck.speaking} mouth="${silentCheck.mouth}" instead of closed "dash" — narrator/other lines make silent characters flap mouths! [L119]`,
            );
          }
        }
      }
    }
    if (dur < 0.15) continue;
    const mouths = new Set(); let open = 0, speaking = 0;
    for (let k = 0; k < 5; k++) {
      const c = speechLipAt(w.s + 0.02 + (dur - 0.04) * (k / 4), evalWords, w.speaker);
      if (c.speaking) speaking++;
      if (c.mouth && OPEN_MOUTHS.has(c.mouth)) open++;
      if (c.mouth) mouths.add(c.mouth);
    }
    if (speaking < 4) fail(`speechLipAt silent mid-word "${w.word}" (${speaking}/5 samples speaking)`);
    if (open === 0) { noOpen++; fail(`mouth never opens during "${w.word}" [${w.s.toFixed(2)}-${w.e.toFixed(2)}s] — frozen/closed mouth while speaking`); }
    if (dur >= 0.5 && mouths.size < 2) { noMove++; warn(`mouth takes only 1 shape during long word "${w.word}" (${dur.toFixed(2)}s) — low viseme variety`); }
  }
  for (let i = 0; i < words.length - 1; i++) {
    const g = words[i + 1].s - words[i].e;
    if (g < 0.3) continue;
    const c = speechLipAt((words[i].e + words[i + 1].s) / 2, words);
    if (c.speaking) { gapSpeaking++; fail(`speechLipAt claims speech mid-gap after "${words[i].word}"`); }
    if (c.mouth !== "dash") { gapOpen++; fail(`mouth is "${c.mouth}" (not closed) mid-gap after "${words[i].word}"`); }
  }

  // C. Static wiring: every on-screen speaker must be wired, keyed, overridden.
  // Narrator is voice-only by design (no body) — spelled "narrator" in ep07
  // and "narator" in older episodes, so match the prefix.
  const speakers = [...new Set(realWords.map((w) => w.speaker).filter(Boolean))].filter((s) => !/^narr?ator$/.test(s));
  if (fs.existsSync(worldPath)) {
    const src = stripComments(fs.readFileSync(worldPath, "utf8"));
    const hasCall = /speechLipAt\s*\(|lipSyncAt\s*\(/.test(src);
    const viaMakeHero = /createMakeHero\s*\(/.test(src)
      && /lip\s*:\s*(?:speechLipAt|lipSyncAt)\s*\(/.test(src)
      && heroCoreLipWiring();
    const hasOverride = src.includes("mouthOverride") || viaMakeHero;
    // Case-insensitive + optional-chaining: matches lipMbah.mouth, dimLip.mouth,
    // opts.lip?.mouth, lip.key / lipKey fragments in actor cache keys.
    const hasMouthInKey = /lip[\w?]*\.mouth|lip\.key|lipkey/i.test(src) || viaMakeHero;
    // Variable-speaker call, e.g. speechLipAt(t, WORDS, id) inside a shared
    // makeHero(id) helper (wrapped-audio-twin): covers a speaker when that
    // speaker id is passed to the helper as a literal somewhere in world.ts.
    const hasVarArgCall = /(?:speechLipAt|lipSyncAt)\s*\(\s*t\s*,\s*\w+\s*,\s*[A-Za-z_$][\w$]*\s*\)/.test(src);
    if (!hasCall) {
      const msg = `world.ts never calls speechLipAt/lipSyncAt — speaking characters keep frozen expr mouths (ep07 defect)`;
      if (GRANDFATHERED) warn(`${msg} (grandfathered pre-lip-sync episode, --grandfathered flag)`);
      else fail(msg);
    } else {
      for (const sp of speakers) {
        const re = new RegExp(`(?:speechLipAt|lipSyncAt)\\s*\\(\\s*t\\s*,\\s*\\w+\\s*,\\s*"${sp}"`);
        const viaHelper = hasVarArgCall && src.includes(`"${sp}"`);
        if (!re.test(src) && !viaHelper) fail(`speaker "${sp}" has ${realWords.filter((w) => w.speaker === sp).length} words but no speechLipAt/lipSyncAt(t, WORDS, "${sp}") call in world.ts`);
      }
      if (!hasOverride) fail(`world.ts calls speechLipAt but never passes mouthOverride — cue computed but mouth never drawn`);
      if (!hasMouthInKey) fail(`world.ts never puts the lip mouth in the actor cache key — Pool reuses the texture, so the mouth cannot visibly move`);
    }
  } else {
    warn(`no world.ts found — wiring check skipped`);
  }

  // D. lines.json token alignment (warning only). L176: audio-tag tokens
  // ([laughs], [sighs], [excited], ...) and [beat ...] pauses are not words
  // — the pipeline filters them out before words.json (L174) — so strip
  // every "[...]" span before counting, or every tagged episode warns about
  // a token "drift" that is exactly its tag count.
  const linesPath = path.join(dir, "voice", "lines.json");
  if (fs.existsSync(linesPath)) {
    const lines = JSON.parse(fs.readFileSync(linesPath, "utf8")).lines ?? [];
    const lineToks = lines.flatMap((l) => stripBracketSpans(l.text).split(/\s+/).filter(Boolean).map(normTok));
    const wordToks = words.map((w) => normTok(w.word));
    if (lineToks.length !== wordToks.length) warn(`lines.json has ${lineToks.length} tokens but words.json has ${wordToks.length} — re-check alignment`);
    else {
      const diffs = lineToks.filter((t, i) => t !== wordToks[i]);
      if (diffs.length) warn(`lines/words token mismatch at ${diffs.length} positions (e.g. "${diffs[0]}")`);
    }
  }
  return { slug, failures, warnings, stats: { words: words.length, speakers, medRms: med, dur: wav.dur, lastE } };
}

// ---- self-test (L176): synthetic fixtures in a temp dir, no episode slugs,
// no real audio. A fixture world.ts wires one speaker through the real
// speechLipAt, so sections A-D all run exactly as on a real episode. ----
function writeWav16Mono(p, sr, dur, bursts) {
  const n = Math.floor(dur * sr);
  const data = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    let v = 0;
    for (const [a, b, amp] of bursts) {
      if (t >= a && t < b) {
        const edge = Math.min(1, (t - a) / 0.01, (b - t) / 0.01); // 10 ms fades, no click
        v += amp * edge * Math.sin(2 * Math.PI * 440 * t);
      }
    }
    data.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(v * 32767))), i * 2);
  }
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8);
  h.write("fmt ", 12); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22);
  h.writeUInt32LE(sr, 24); h.writeUInt32LE(sr * 2, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34);
  h.write("data", 36); h.writeUInt32LE(data.length, 40);
  fs.writeFileSync(p, Buffer.concat([h, data]));
}

const SELF_TEST_WORLD_TS = `export function world(t: number, WORDS: any) {
  const lip = speechLipAt(t, WORDS, "spk");
  const mouthOverride = lip.mouth;
  const key = "actor-" + lip.mouth;
  return { mouthOverride, key };
}
`;

function buildFixture(root, { lines, metaLines, words, bursts, dur, worldTs }) {
  const vd = path.join(root, "voice");
  fs.mkdirSync(vd, { recursive: true });
  fs.writeFileSync(path.join(vd, "lines.json"), JSON.stringify({ direction_version: 2, lines }, null, 2));
  if (metaLines) {
    fs.writeFileSync(path.join(vd, "voice_meta.json"), JSON.stringify({ engine: "elevenlabs", direction_version: 2, lines: metaLines }, null, 2));
  }
  fs.writeFileSync(path.join(vd, "words.json"), JSON.stringify(words, null, 2));
  writeWav16Mono(path.join(vd, "voice.wav"), 16000, dur, bursts);
  fs.writeFileSync(path.join(root, "world.ts"), worldTs ?? SELF_TEST_WORLD_TS);
  return root;
}

function selfTest() {
  const fails = [];
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "qa-lipsync-"));
  try {
    // (i) Tag vocalization in the gap -> PASS (warns [LIPSYNC_TAG_GAP] only).
    // "Ya!" is the first word of a v3 [laughs] line; the loud burst in the
    // 1.10 s gap before it is the laugh lead-in, not a missing word.
    const tagged = buildFixture(path.join(base, "tagged"), {
      lines: [{ text: "Halo." }, { text: "[laughs] Ya!" }],
      metaLines: [
        { line: 0, model: "eleven_multilingual_v2", tags: [] },
        { line: 1, model: "eleven_v3", tags: ["laughs"] },
      ],
      words: [
        { word: "Halo.", s: 0.2, e: 0.6, speaker: "spk" },
        { word: "Ya!", s: 1.7, e: 2.1, speaker: "spk" },
      ],
      bursts: [[0.2, 0.6, 0.5], [0.7, 1.5, 0.5], [1.7, 2.1, 0.5]],
      dur: 2.3,
    });
    const r1 = checkEpisode(tagged);
    if (r1.failures.length) fails.push(`(i) tagged-gap fixture must PASS, got FAIL: ${r1.failures.join("; ")}`);
    if (!r1.warnings.some((w) => w.includes("[LIPSYNC_TAG_GAP]"))) fails.push(`(i) tagged-gap fixture must warn [LIPSYNC_TAG_GAP], got: ${r1.warnings.join("; ") || "no warnings"}`);
    if (r1.warnings.some((w) => w.includes("lines.json has"))) fails.push(`(i) tagged-gap fixture must not warn about token count, got: ${r1.warnings.join("; ")}`);

    // (ii) The same energetic gap with NO tag anywhere -> still FAIL.
    // This is the control that proves the fix is not "disable the gap check".
    const untagged = buildFixture(path.join(base, "untagged"), {
      lines: [{ text: "Halo." }, { text: "Ya!" }],
      metaLines: [
        { line: 0, model: "eleven_multilingual_v2", tags: [] },
        { line: 1, model: "eleven_multilingual_v2", tags: [] },
      ],
      words: [
        { word: "Halo.", s: 0.2, e: 0.6, speaker: "spk" },
        { word: "Ya!", s: 1.7, e: 2.1, speaker: "spk" },
      ],
      bursts: [[0.2, 0.6, 0.5], [0.7, 1.5, 0.5], [1.7, 2.1, 0.5]],
      dur: 2.3,
    });
    const r2 = checkEpisode(untagged);
    if (!r2.failures.some((f) => f.includes("speech energy inside a 1.10s inter-word gap"))) {
      fails.push(`(ii) untagged energetic gap must FAIL with the gap-energy message, got: ${r2.failures.join("; ") || "no failures"}`);
    }

    // (iii) Token count with tags -> no "lines.json has N tokens" warning.
    // Two tagged v3 lines, 3 word tokens, silent gaps: the only thing under
    // test is that [excited]/[sighs] are excluded from the count.
    const toks = buildFixture(path.join(base, "tokcount"), {
      lines: [{ text: "[excited] Halo." }, { text: "[sighs] Ya ya!" }],
      metaLines: [
        { line: 0, model: "eleven_v3", tags: ["excited"] },
        { line: 1, model: "eleven_v3", tags: ["sighs"] },
      ],
      words: [
        { word: "Halo.", s: 0.2, e: 0.6, speaker: "spk" },
        { word: "Ya", s: 1.0, e: 1.3, speaker: "spk" },
        { word: "ya!", s: 1.6, e: 2.0, speaker: "spk" },
      ],
      bursts: [[0.2, 0.6, 0.5], [1.0, 1.3, 0.5], [1.6, 2.0, 0.5]],
      dur: 2.2,
    });
    const r3 = checkEpisode(toks);
    if (r3.failures.length) fails.push(`(iii) tagged token-count fixture must PASS, got FAIL: ${r3.failures.join("; ")}`);
    if (r3.warnings.some((w) => w.includes("lines.json has"))) fails.push(`(iii) tag tokens must not count toward the lines/words token comparison, got: ${r3.warnings.join("; ")}`);
    // (iv) createMakeHero path: world passes lip cue, core hero.ts owns
    // mouthOverride + lip.key — must PASS without those strings in world.ts.
    const makeHero = buildFixture(path.join(base, "makehero"), {
      lines: [{ text: "Halo." }],
      metaLines: [{ line: 0, model: "eleven_multilingual_v2", tags: [] }],
      words: [{ word: "Halo.", s: 0.2, e: 0.6, speaker: "spk" }],
      bursts: [[0.2, 0.6, 0.5]],
      dur: 0.9,
      worldTs: 'export function world(t, WORDS) { const mk = createMakeHero({ t }); return mk("spk", 0, 0, {}, { lip: lipSyncAt(t, WORDS, "spk") }); }\n',
    });
    const r4 = checkEpisode(makeHero);
    if (r4.failures.length) fails.push(`(iv) createMakeHero fixture must PASS, got FAIL: ${r4.failures.join("; ")}`);

    // (v) Comment-only mouthOverride/lip.key must NOT satisfy wiring.
    const commentOnly = buildFixture(path.join(base, "commentonly"), {
      lines: [{ text: "Halo." }],
      metaLines: [{ line: 0, model: "eleven_multilingual_v2", tags: [] }],
      words: [{ word: "Halo.", s: 0.2, e: 0.6, speaker: "spk" }],
      bursts: [[0.2, 0.6, 0.5]],
      dur: 0.9,
      worldTs: '// mouthOverride + lip.key cache key\nexport function world(t, WORDS) { return lipSyncAt(t, WORDS, "spk"); }\n',
    });
    const r5 = checkEpisode(commentOnly);
    if (!r5.failures.some((f) => f.includes("mouthOverride"))) {
      fails.push(`(v) comment-only wiring must FAIL mouthOverride, got: ${r5.failures.join("; ") || "no failures"}`);
    }
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
  if (fails.length) {
    console.error(fails.map((f) => `  FAIL ${f}`).join("\n"));
    console.error(`[LIPSYNC SELF-TEST FAIL] ${fails.length} problem(s)`);
    process.exit(1);
  }
  console.log("[LIPSYNC SELF-TEST PASS] tagged-gap vocalization passes with [LIPSYNC_TAG_GAP] warn, the same energetic gap without a tag still fails, tag tokens excluded from token count, createMakeHero lip path passes, comment-only mouthOverride fails.");
}

export function runCli(argv = process.argv.slice(2)) {
  GRANDFATHERED = argv.includes("--grandfathered");
  const arg = argv.find((a) => !a.startsWith("--")) || argv[0];
  if (arg === "--self-test") { selfTest(); return 0; }
  let dirs;
  if (!arg || arg === "--grandfathered") { console.error("Usage: node scripts/qa_lipsync.mjs <src/series/<slug>|--all> [--grandfathered] | --self-test"); return 2; }
  if (arg === "--all") {
    dirs = fs.readdirSync(path.join(REPO, "src/series")).map((d) => path.join(REPO, "src/series", d))
      .filter((d) => fs.existsSync(path.join(d, "voice", "words.json")));
  } else {
    dirs = [path.resolve(arg)];
  }
  let exitCode = 0;
  for (const dir of dirs) {
    const r = checkEpisode(dir);
    const status = r.failures.length ? "FAIL" : r.warnings.length ? "WARN" : "PASS";
    if (r.failures.length) exitCode = 1;
    console.log(`[LIPSYNC ${status}] ${r.slug}: ${r.stats ? `${r.stats.words} words, speakers=${r.stats.speakers.join(",") || "none"}, voice=${r.stats.dur.toFixed(2)}s, lastWordEnd=${r.stats.lastE.toFixed(2)}s, medianWordRMS=${r.stats.medRms.toFixed(4)}` : "no stats"}`);
    for (const m of r.failures) console.error(`  [FAIL] ${m}`);
    for (const m of r.warnings) console.log(`  [WARN] ${m}`);
  }
  return exitCode;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_lipsync.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
