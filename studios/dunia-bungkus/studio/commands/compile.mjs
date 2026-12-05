// `node studio.mjs compile [--arc <id> --episode <N>]`
// storyboard shots x word timings -> build/timeline.json: the frame-exact script the cloud
// renderer plays (shot frame ranges, transitions, camera/tween data, words with speakers,
// subtitle groups, sfx cues). Pure data, deterministic, no rendering.
import fs from "node:fs";
import path from "node:path";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { writeJson } from "../lib/json.mjs";
import { resolveUnit } from "../lib/ops.mjs";
import { epFiles, findEpisode, buildTimeline } from "../lib/storyboard.mjs";

export function compile(argv) {
  const args = parseArgs(argv);
  const r = resolveUnit(args, holderOf(args));
  if (r.error) die("COMPILE_NONE", r.error, r.fix);
  const ep = findEpisode(r.arc, r.n);
  if (!ep) die("COMPILE_NO_EPISODE", `${r.arc} ep ${r.n} has no folder`, "claim it first");
  const f = epFiles(ep);
  const res = buildTimeline(r.arc, ep);
  if (res.error) die(`COMPILE_${res.error.code}`, res.error.what, res.error.fix);
  if (res.problems) {
    console.log(`✗ cannot compile (${res.problems.length}):`);
    for (const p of res.problems) console.log(`  ✗ [${p.code}] ${p.what}\n    FIX: ${p.fix}`);
    return false;
  }
  fs.mkdirSync(path.dirname(f.timeline), { recursive: true });
  writeJson(f.timeline, res.timeline);
  const t = res.timeline;
  console.log(`✓ timeline: ${t.shots.length} shots, ${t.total_frames} frames (${t.duration_s.toFixed(1)} s), ${t.words.length} words, ${t.subs.length} caption groups, ${t.sfx.length} sfx cues`);
  const per = t.duration_s / t.shots.length;
  console.log(`  mean shot ${per.toFixed(1)} s${per > 3.4 ? " (slow: aim for 2.2-3.2 s, cut more)" : ""}`);
  return true;
}
