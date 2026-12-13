#!/usr/bin/env node
/**
 * qa_paper_suite.mjs — Unified T0 Paperworld Gate Runner (warm-cached esbuild + parallel worker fanout).
 * Replaces serial repeated esbuild + CPU runs of individual qa_paper_*.mjs gates with one command.
 *
 * Usage:
 *   node scripts/qa_paper_suite.mjs [--quick] [--self-tests] [--quality]
 */
import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const argv = process.argv.slice(2);
const wantQuality = argv.includes("--quality");
const wantSelfTests = argv.includes("--self-tests");
const wantQuick = argv.includes("--quick");

const tasks = [
  { name: "paper_lint", cmd: process.execPath, args: ["scripts/qa_paper_lint.mjs"] },
  { name: "paperworld", cmd: process.execPath, args: ["scripts/qa_paperworld.mjs"] },
  { name: "paper_print", cmd: process.execPath, args: ["scripts/qa_paper_print.mjs"] },
  { name: "paper_chunks", cmd: process.execPath, args: ["scripts/qa_paper_chunks.mjs"] },
  { name: "paperlab_framing", cmd: process.execPath, args: ["scripts/qa_paperlab_framing.mjs"] },
  { name: "paper_recipe", cmd: process.execPath, args: ["scripts/qa_paper_recipe.mjs"] },
  { name: "paper_phase", cmd: process.execPath, args: ["scripts/qa_paper_phase.mjs"] },
  // phase 7 exit: light / grade per mood against the bench (CPU shade twin calibrated to stills, no render) and the FX
  // systems (build, in frame, held on the stop-motion steps)
  { name: "paper_light", cmd: process.execPath, args: ["scripts/qa_paper_light.mjs"] },
  { name: "paper_fx", cmd: process.execPath, args: ["scripts/qa_paper_light.mjs", "--fx"] },
  {
    name: "paper_travel",
    cmd: process.execPath,
    // the REAL fixture gate (phase verdict, scripts/lib/paper_phase.mjs); it ran only --self-test until 2026-12-11, so
    // a dressing change that broke the fixture (e44e72f: 15 -> 21 issues) passed the suite. --quality = all probes.
    args: ["scripts/qa_paper_travel.mjs", ...(wantQuality ? ["--quality"] : [])],
  },
  // phase 6: the cast (config/paper_characters.json) — every variant x acting action framed T0 close-up: face toward
  // camera, printed face legible, joints moving, no loose parts; an unpicked cast is PENDING, not a failure.
  { name: "paper_character", cmd: process.execPath, args: ["scripts/qa_paper_character.mjs", ...(wantQuality ? ["--all-actions"] : [])] },
  // papercraft (2026-12-13): every tale on its own world (pieces, palette, biome), the frame laws on the built scene and
  // the anti-template scan of engine code; the tale gates (scale, staging, lens, occlusion) beside it. Code only, no render.
  { name: "paper_craft", cmd: process.execPath, args: ["scripts/qa_paper_craft.mjs"] },
  { name: "paper_tale", cmd: process.execPath, args: ["scripts/qa_paper_tale.mjs"] },
];

if (!wantQuick) {
  tasks.push({ name: "paper_opt_quality_selftest", cmd: "python", args: ["scripts/qa_paper_opt_quality.py", "--self-test"] });
  // phase 7b exit: the travel fixture's cue sheet (with its score) -> the mix -> qa_paper_sound (no-score, region,
  // cut-on-beat, arc, sub-bass, stereo, dynamic range against the reference bands). Audio only, no render.
  tasks.push({ name: "paper_sound_chain", cmd: "python", args: ["scripts/qa_paper_sound.py", "--chain", "travel"] });
  // phase 9 exit: the journey (travel -> title card -> tale, one timeline): seams, tiers, subtitles (A5, I7, K7), and
  // the narration over the mix with a proxy voice (I7). Data and audio only, no render.
  tasks.push({ name: "paper_journey", cmd: process.execPath, args: ["scripts/qa_paper_journey.mjs", ...(wantQuality ? ["--quality"] : [])] });
  tasks.push({ name: "paper_voice", cmd: "python", args: ["scripts/qa_paper_voice.py"] });
  // fase 10 (L1/L3): the live vocabulary prints, and the sheet a new agent wrote from SKILL.md alone stays green
  tasks.push({ name: "paper_contract", cmd: process.execPath, args: ["scripts/paper_contract.mjs", "--json"] });
  tasks.push({ name: "paper_journey_newagent", cmd: process.execPath, args: ["scripts/qa_paper_journey.mjs", "--scene", "src/lab/paperworld/scene_journey_sawerigading.json", ...(wantQuality ? ["--quality"] : [])] });
}
if (wantSelfTests) {
  tasks.push(
    { name: "paper_lint_selftest", cmd: process.execPath, args: ["scripts/qa_paper_lint.mjs", "--self-test"] },
    { name: "paperworld_selftest", cmd: process.execPath, args: ["scripts/qa_paperworld.mjs", "--self-test"] },
    { name: "paper_print_selftest", cmd: process.execPath, args: ["scripts/qa_paper_print.mjs", "--self-test"] },
    { name: "paper_chunks_selftest", cmd: process.execPath, args: ["scripts/qa_paper_chunks.mjs", "--self-test"] },
    { name: "paper_recipe_selftest", cmd: process.execPath, args: ["scripts/qa_paper_recipe.mjs", "--self-test"] },
    { name: "paper_craft_selftest", cmd: process.execPath, args: ["scripts/qa_paper_craft.mjs", "--self-test"] },
    { name: "paper_tale_selftest", cmd: process.execPath, args: ["scripts/qa_paper_tale.mjs", "--self-test"] },
    { name: "paper_mood_selftest", cmd: process.execPath, args: ["scripts/qa_paper_mood.mjs", "--self-test"] },
    { name: "paper_light_selftest", cmd: process.execPath, args: ["scripts/qa_paper_light.mjs", "--self-test"] },
    { name: "paper_phase_selftest", cmd: process.execPath, args: ["scripts/qa_paper_phase.mjs", "--self-test"] },
    { name: "paper_travel_selftest", cmd: process.execPath, args: ["scripts/qa_paper_travel.mjs", "--self-test"] },
    { name: "paper_character_selftest", cmd: process.execPath, args: ["scripts/qa_paper_character.mjs", "--self-test"] },
    { name: "paper_sound_selftest", cmd: "python", args: ["scripts/qa_paper_sound.py", "--self-test"] },
    { name: "paper_score_selftest", cmd: "python", args: ["scripts/paper_score.py", "--self-test"] },
    // phase 9: the delivery encode keeps the paper (J6) and approved stills hold the look (K8)
    { name: "paper_encode_selftest", cmd: "python", args: ["scripts/qa_paper_encode.py", "--self-test"] },
    { name: "paper_approved_selftest", cmd: "python", args: ["scripts/qa_paper_approved.py", "--self-test"] },
    { name: "paper_journey_selftest", cmd: process.execPath, args: ["scripts/qa_paper_journey.mjs", "--self-test"] },
    { name: "paper_voice_selftest", cmd: "python", args: ["scripts/qa_paper_voice.py", "--self-test"] },
  );
}

function runOne(task) {
  return new Promise((resolve) => {
    const t0 = performance.now();
    const child = spawn(task.cmd, task.args, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
    let out = "";
    child.stdout.on("data", (d) => { out += d; });
    child.stderr.on("data", (d) => { out += d; });
    child.on("close", (code) => {
      resolve({ name: task.name, code: code ?? 1, s: (performance.now() - t0) / 1000, out });
    });
  });
}

// Warm bundle cache sequentially for the shared travel/lab entries? Not needed because tmpOut -> atomic rename
// is process-safe, so run with bounded concurrency directly.
const tAll = performance.now();
const maxWorkers = Math.max(2, Math.min(os.cpus().length, 6));
const results = [];
let idx = 0;

async function worker() {
  while (idx < tasks.length) {
    const t = tasks[idx++];
    results.push(await runOne(t));
  }
}

await Promise.all(Array.from({ length: Math.min(maxWorkers, tasks.length) }, () => worker()));

const ordered = tasks.map((t) => results.find((r) => r.name === t.name));
let failed = 0;
for (const r of ordered) {
  const tag = r.code === 0 ? "PASS" : "FAIL";
  console.log(`[${tag}] ${r.name.padEnd(28)} ${r.s.toFixed(2)}s`);
  if (r.code !== 0) {
    failed++;
    console.log(r.out.trim().split(/\r?\n/).map((l) => `  | ${l}`).join("\n"));
  }
}
const totalS = (performance.now() - tAll) / 1000;
console.log(`\n[PAPER_SUITE ${failed ? "FAIL" : "PASS"}] ${ordered.length - failed}/${ordered.length} gates passed in ${totalS.toFixed(2)}s`);
process.exit(failed ? 1 : 0);
