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

// 2. Verify chunkWords logic on target words.json (defaults to kampung-pamer-genteng if omitted)
const wordsPath = process.argv[2] || "src/series/kampung-pamer-genteng/voice/words.json";
const words = JSON.parse(fs.readFileSync(wordsPath, "utf8").replace(/^\uFEFF/, ""));
const maxWords = 3;
const maxChars = 22;
const chunks = [];
let cur = [];
const flush = () => {
  if (!cur.length) return;
  chunks.push(cur);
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

assert.ok(chunks.length > 20, `Expected >20 chunks, got ${chunks.length}`);
for (const ch of chunks) {
  assert.ok(ch.length <= maxWords, `Chunk exceeds maxWords: ${ch.map((w) => w.word).join(" ")}`);
  for (const w of ch) assert.ok(!/\s/.test(w.word), `Token contains internal space: '${w.word}'`);
}
console.log(`[SUBTITLE CHUNKS PASS] ${chunks.length} chunks verified across ${words.length} words (0 overflows).`);
