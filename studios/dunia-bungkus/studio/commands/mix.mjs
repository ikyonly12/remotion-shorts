// `node studio.mjs mix [--arc <id> --episode <N>]`
// voice beats (placed by the compiled timeline) + procedural music-box bed + ambience + paper
// foley, mastered to -14 LUFS / -1.5 dBTP, 48 kHz -> audio/master.m4a
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { P } from "../lib/paths.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { resolveUnit } from "../lib/ops.mjs";
import { epFiles, findEpisode } from "../lib/storyboard.mjs";

export function mix(argv) {
  const args = parseArgs(argv);
  const r = resolveUnit(args, holderOf(args));
  if (r.error) die("MIX_NONE", r.error, r.fix);
  const ep = findEpisode(r.arc, r.n);
  if (!ep) die("MIX_NO_EPISODE", `${r.arc} ep ${r.n} has no folder`, "claim it first");
  const f = epFiles(ep);
  if (!fs.existsSync(f.timeline)) die("MIX_NO_TIMELINE", "build/timeline.json is missing", "compile first: node studio.mjs compile");
  fs.mkdirSync(path.dirname(f.master), { recursive: true });
  const py = process.platform === "win32" ? "python" : "python3";
  const run = spawnSync(py, [path.join(P.root, "previz", "mixer.py"), f.timeline, f.beatsDir, f.master], { stdio: "inherit" });
  if (run.error || run.status !== 0) die("MIX_FAILED", run.error?.message ?? `mixer exited ${run.status}`, "needs python + numpy and ffmpeg on PATH: node studio.mjs doctor");
  return true;
}
