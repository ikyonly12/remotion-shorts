// `node studio.mjs shots [--arc <id> --episode <N>] [--rerun]`
// Resolves storyboard.json (cast + look from the canon), checks it against episode.json,
// then runs the previz QA ONCE. The team rule is one QA run per episode: findings are fixed
// in the SYSTEM (painter / gates / library) so the next episode benefits; `--rerun` exists
// for a genuine typo, not for polishing.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { P } from "../lib/paths.mjs";
import { parseArgs, holderOf } from "../lib/args.mjs";
import { die } from "../lib/report.mjs";
import { writeJson, readJsonOrNull } from "../lib/json.mjs";
import { loadEpisode } from "../lib/content.mjs";
import { resolveUnit } from "../lib/ops.mjs";
import { epFiles, findEpisode, resolveBoard, checkStoryboard, checkOpening } from "../lib/storyboard.mjs";
import { loadFormat } from "../lib/ops.mjs";
import { checkTempo } from "../lib/tempo.mjs";
import { loadArc } from "../lib/content.mjs";

export function shots(argv) {
  const args = parseArgs(argv, ["rerun", "check"]);
  const r = resolveUnit(args, holderOf(args));
  if (r.error) die("SHOTS_NONE", r.error, r.fix);
  const ep = findEpisode(r.arc, r.n);
  if (!ep) die("SHOTS_NO_EPISODE", `${r.arc} ep ${r.n} has no folder`, "claim it first");
  const f = epFiles(ep);
  const episode = loadEpisode(ep);
  if (!fs.existsSync(f.words)) die("SHOTS_NO_VOICE", "voice/words.json is missing", "the voice stage comes first: node studio.mjs voice");
  const rb = resolveBoard(r.arc, ep);
  if (rb.error) die(`SHOTS_${rb.error.code}`, rb.error.what, rb.error.fix);
  const arcDoc = loadArc(r.arc);
  const probs = [...checkStoryboard(episode, rb.board), ...checkOpening(arcDoc, loadFormat(arcDoc.format), episode, rb.board, ep.number), ...checkTempo(arcDoc, episode, rb.board, readJsonOrNull(f.words))];
  if (probs.length) {
    console.log(`✗ storyboard does not match the episode (${probs.length}):`);
    for (const p of probs) console.log(`  ✗ [${p.code}] ${p.what}\n    FIX: ${p.fix}`);
    return false;
  }
  if (args.check) { console.log(`✓ storyboard structure OK (${rb.board.shots.length} shots)`); return true; }
  const last = readJsonOrNull(path.join(f.dir, "qa", "shots.last.json"));
  if (last && !args.rerun) die("SHOTS_ALREADY_RAN", `previz QA already ran for this episode (${last.at}, ${last.failed} failing shot(s))`, "read qa/shots.last.json, fix the cause in the SYSTEM (previz/, library/) or the storyboard data, then `node studio.mjs shots --rerun` once");
  fs.mkdirSync(path.join(f.dir, "build"), { recursive: true });
  writeJson(f.board, rb.board);
  const py = process.platform === "win32" ? "python" : "python3";
  const run = spawnSync(py, [path.join(P.root, "previz", "render.py"), f.board, f.previz], { stdio: "inherit", env: { ...process.env, PW_SCALE: process.env.PW_SCALE ?? "0.5" } });
  if (run.error) die("SHOTS_NO_PYTHON", run.error.message, "install Python 3.10+ and `pip install -r previz/requirements.txt`");
  fs.mkdirSync(path.join(f.dir, "qa"), { recursive: true });
  writeJson(path.join(f.dir, "qa", "shots.last.json"), { at: new Date().toISOString(), failed: run.status === 0 ? 0 : 1, status: run.status });
  if (run.status !== 0) {
    console.log("\n✗ previz QA failed. Findings are above and in previz/. Fix the cause (system first), then `shots --rerun` once.");
    return false;
  }
  fs.writeFileSync(f.shotsOk, `previz QA passed ${new Date().toISOString()}\n`);
  console.log(`✓ shots OK: ${rb.board.shots.length} shots, keyframes in ${path.relative(P.root, f.previz)}/`);
  return true;
}
