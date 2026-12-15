/* global console, process */
// Deterministic unit test for subtitle chunking and CSS word-gap clearance against stroke + active scale.
import fs from "node:fs";
import assert from "node:assert/strict";

const src = fs.readFileSync("src/core/Subtitles.tsx", "utf8");

// 1. Verify horizontal CSS gap & padding safely exceed stroke + scale(1.06) overhang
const gapMatch = src.match(/gap:\s*"(\d+)px\s+(\d+)px"/);
assert.ok(gapMatch, "Expected explicit flex gap '<row>px <col>px' in Subtitles.tsx");
const colGapPx = Number(gapMatch[2]);

const strokeMatch = src.match(/WebkitTextStroke:\s*"(\d+)px/);
const strokePx = strokeMatch ? Number(strokeMatch[1]) : 0;
// Chrome paints WebkitTextStroke centered (half outside each glyph edge -> total 1x strokePx across adjacent spans)
// plus active span scale(1.06) expands ~3% of avg word width (~180px * 0.03 = ~5.4px) minus horizontal padding
const scaleOverhangPx = 6;
const effectiveClearance = colGapPx - strokePx - scaleOverhangPx;
console.log(`[SUBTITLE CSS] colGap=${colGapPx}px stroke=${strokePx}px scaleOverhang=${scaleOverhangPx}px -> minClearance=${effectiveClearance}px`);
assert.ok(effectiveClearance >= 8, `Word gap too tight (${effectiveClearance}px < 8px) — words risk touching!`);

// 2. Verify chunkWords logic on target words.json (or built-in synthetic 66-word sample for clean buyer repos!)
const SAMPLE_WORDS = [
  "Sore", "itu", "matahari", "mulai", "turun", "di", "ujung", "gang.",
  "Warga", "satu", "per", "satu", "keluar", "dari", "teras", "rumah.",
  "Ada", "yang", "membawa", "ember", "air,", "ada", "yang", "menenteng", "sapu.",
  "Semua", "bertanya-tanya,", "kenapa", "lampu", "pos", "ronda", "menyala", "lebih", "awal?",
  "Ternyata", "ada", "aturan", "unik", "yang", "jarang", "diketahui", "orang", "kota.",
  "Bukan", "sekadar", "kebiasaan", "lama,", "melainkan", "cara", "sederhana", "menjaga", "keamanan.",
  "Dari", "ujung", "jalan", "sampai", "warung,", "semua", "langsung", "paham", "tanpa", "perlu", "berteriak", "keras.",
].map((word, idx) => ({ word, s: Number((idx * 0.34).toFixed(2)), e: Number((idx * 0.34 + 0.28).toFixed(2)) }));

const wordsPath = process.argv[2];
// Real episode: mirror the composition WORDS_SUB filter (zero text 0-3s).
// Synthetic sample starts at 0s by design and only exercises chunk logic.
const words = wordsPath
  ? JSON.parse(fs.readFileSync(wordsPath, "utf8").replace(/^\uFEFF/, "")).filter((w) => w.s >= 3)
  : SAMPLE_WORDS;
const maxWords = 3;
const maxChars = 16;
// Mirror of chunkWords in src/core/Subtitles.tsx (P0-2: 1-3 words, max 16 chars,
// break after commas, hold gaps <0.6s, display floor 0.35s). The full gate with
// drift-check against the source is scripts/qa_caption_chunks.mjs.
assert.ok(/maxChars = 16/.test(src), "chunkWords default maxChars must be 16");
assert.ok(
  /captionStyle \? captionStyle\.max_chars : (?:maxChars \?\? )?16/.test(src),
  "effMaxChars fallback must be 16 (explicit channel wins, then explicit maxChars prop)",
);
const raw = [];
let cur = [];
const flush = () => {
  if (!cur.length) return;
  raw.push(cur);
  cur = [];
};
for (const w of words) {
  const clean = w.word.trim();
  if (!clean) continue;
  if (cur.length > 0) {
    const prev = cur[cur.length - 1];
    const gap = w.s - prev.e;
    const prevEnds = /[.!?…,;:—]$/.test(prev.word.trim());
    const nextLen = cur.map((x) => x.word.trim()).join(" ").length + 1 + clean.length;
    if (gap >= 0.22 || prevEnds || cur.length >= maxWords || nextLen > maxChars) flush();
  }
  cur.push({ ...w, word: clean });
}
flush();
const chunks = raw.map((ch, i) => {
  const start = ch[0].s;
  const end = ch[ch.length - 1].e;
  const next = raw[i + 1];
  return { words: ch, start, end, nextStart: next ? next[0].s : null };
});
let prevDisplayEnd = -Infinity;
for (const c of chunks) {
  const leadStart = c.start >= 3 ? Math.max(c.start - 0.04, 3) : c.start - 0.04;
  c.displayStart = Math.max(leadStart, prevDisplayEnd);
  c.displayEnd =
    c.nextStart !== null && c.nextStart - c.end < 0.6 ? c.nextStart - 0.04 : c.end + 0.14;
  c.displayEnd = Math.max(c.displayEnd, c.displayStart + 0.35);
  prevDisplayEnd = c.displayEnd;
}

assert.ok(chunks.length > 20, `Expected >20 chunks, got ${chunks.length}`);
for (const c of chunks) {
  const text = c.words.map((w) => w.word).join(" ");
  assert.ok(c.words.length <= maxWords, `Chunk exceeds maxWords: ${text}`);
  assert.ok(c.words.length === 1 || text.length <= maxChars, `Chunk exceeds maxChars: ${text} (${text.length})`);
  assert.ok(c.displayEnd - c.displayStart >= 0.35 - 1e-9, `Chunk displays <0.35s: ${text}`);
  if (wordsPath) assert.ok(c.displayStart >= 3 - 1e-9, `Caption inside zero-text 0-3s: ${text} @${c.displayStart}`);
  for (let k = 0; k < c.words.length - 1; k++) {
    assert.ok(!/[.!?…,;:—]$/.test(c.words[k].word), `Chunk crosses clause punctuation: ${text}`);
  }
  for (const w of c.words) assert.ok(!/\s/.test(w.word), `Token contains internal space: '${w.word}'`);
}
console.log(`[SUBTITLE CHUNKS PASS] ${chunks.length} chunks verified across ${words.length} words (0 overflows).`);
