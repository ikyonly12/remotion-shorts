/**
 * paper_sync_lines.mjs — give every tale line its REAL spoken length from the voice's words.json (claude 2026-12-14,
 * Timun Mas audit: subtitles and shot lengths followed a 0.36 s/word guess, not the voice).
 *   words.json = scripts/tts_directed.py output: [{ word, s, e, line }], line = the index of the line in the tale's lines
 *   flattened in shot order (shot 1 line 1, shot 1 line 2, shot 2 line 1, ...).
 *   Each line gets dur = last word end - first word start (s): subtitles, lip sync and shot lengths then follow the voice
 *   (paperTale lineSpan / taleShotFrames), not the per-word guess. Line placement (at) is re-laid sequentially from
 *   the real durations (config timing first_at / gap_s): the planner's at was laid from the 0.36 s/word guess, so
 *   keeping it would overlap lines the voice speaks slower than the guess and cut shots the voice overruns.
 * Usage: node scripts/paper_sync_lines.mjs --tale <tale.json> --words <words.json> [--write]
 *   then: node scripts/qa_paper_tale.mjs --production --tale <id>   (TALE_VOICE_UNTIMED gone, TALE_LINE_UNFIT re-checked)
 * Exit 1 when the words do not cover every line (the voice and the script differ: make the voice again).
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const taleP = arg("--tale"), wordsP = arg("--words");
if (!taleP || !wordsP) { console.error("usage: node scripts/paper_sync_lines.mjs --tale <tale.json> --words <words.json> [--write]"); process.exit(2); }
const tale = JSON.parse(readFileSync(resolve(taleP), "utf8"));
const words = JSON.parse(readFileSync(resolve(wordsP), "utf8"));
const lines = tale.shots.flatMap((s) => s.lines ?? []);
const byLine = new Map();
for (const w of words) { const k = Number(w.line); if (!byLine.has(k)) byLine.set(k, []); byLine.get(k).push(w); }
const missing = lines.map((_, i) => i).filter((i) => !byLine.has(i));
if (missing.length || byLine.size !== lines.length) {
  console.error(`[PAPER_SYNC FAIL] words.json covers ${byLine.size} line(s), the tale has ${lines.length}${missing.length ? ` (missing ${missing.slice(0, 8).join(", ")})` : ""} — FIX: make the voice from this tale's lines`);
  process.exit(1);
}
let k = 0;
for (const l of lines) {
  const ws = byLine.get(k++), s = Math.min(...ws.map((w) => +w.s)), e = Math.max(...ws.map((w) => +w.e));
  l.dur = Math.round((e - s) * 100) / 100;
}
// Re-lay at from the real durations, shot by shot (first_at, then gap_s after the line before),
// mirroring paperTaleSolve timeLines but with dur instead of the word-count guess.
let timing = { first_at: 0.1, gap_s: 0.25 };
try {
  const cfg = JSON.parse(readFileSync(new URL("../config/paper_tale_world.json", import.meta.url), "utf8"));
  if (cfg.timing) timing = { ...timing, ...cfg.timing };
} catch { /* defaults above match config/paper_tale_world.json timing */ }
for (const shot of tale.shots ?? []) {
  let end = timing.first_at - timing.gap_s;
  for (const l of shot.lines ?? []) {
    l.at = Math.round((end + timing.gap_s) * 1000) / 1000;
    end = l.at + l.dur;
  }
}
const total = lines.reduce((a, l) => a + l.dur, 0);
console.log(`  ${tale.id}: ${lines.length} lines timed from the voice, ${total.toFixed(1)} s spoken`);
if (process.argv.includes("--write")) { writeFileSync(resolve(taleP), JSON.stringify(tale, null, 2) + "\n"); console.log(`  wrote ${taleP}`); }
console.log(`[PAPER_SYNC PASS]${process.argv.includes("--write") ? "" : " (dry run: --write to save)"}`);
