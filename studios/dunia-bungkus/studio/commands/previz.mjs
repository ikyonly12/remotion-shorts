// `node studio.mjs previz <storyboard.json> [out_dir] [--shots 1,4]`
// Storyboard keyframes from data with the 2.5D paper compositor (Python, numpy/opencv).
// This is NOT a Remotion render, so it is allowed locally. Exit 1 when any QA check fails.
import path from "node:path";
import { spawnSync } from "node:child_process";
import { P } from "../lib/paths.mjs";

export function previz(args) {
  const [board, out, ...rest] = args;
  if (!board) {
    console.log("✗ [PREVIZ_ARGS] missing storyboard file");
    console.log("  FIX: node studio.mjs previz <storyboard.json> [out_dir]   (rules: node studio.mjs explain previz)");
    return false;
  }
  const outDir = out && !out.startsWith("--") ? out : path.join(path.dirname(path.resolve(board)), "previz");
  const extra = out && out.startsWith("--") ? [out, ...rest] : rest;
  const py = process.platform === "win32" ? "python" : "python3";
  const r = spawnSync(py, [path.join(P.root, "previz", "render.py"), path.resolve(board), path.resolve(outDir), ...extra], { stdio: "inherit" });
  if (r.error) {
    console.log(`✗ [NO_PYTHON] ${r.error.message}`);
    console.log("  FIX: install Python 3.10+ and run `pip install -r previz/requirements.txt`");
    return false;
  }
  return r.status === 0;
}
