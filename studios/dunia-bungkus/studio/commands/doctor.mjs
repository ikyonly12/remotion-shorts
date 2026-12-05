// `node studio.mjs doctor`: checks the machine can run the studio. Never prints secrets.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { P } from "../lib/paths.mjs";
import { Report } from "../lib/report.mjs";

const has = (cmd, args = ["--version"]) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", shell: process.platform === "win32" });
  return r.status === 0 ? (r.stdout || r.stderr).split("\n")[0].trim() : null;
};

export function doctor() {
  const r = new Report("doctor");
  const major = Number(process.versions.node.split(".")[0]);
  if (major < 20) r.fail("NODE_OLD", "node", `version ${process.versions.node}`, "install Node.js 20 or newer");

  if (!fs.existsSync(path.join(P.root, "node_modules", "remotion"))) {
    r.fail("DEPS_MISSING", "node_modules", "studio dependencies are not installed", "run `npm ci` inside studios/dunia-bungkus");
  }
  if (!has("ffmpeg", ["-version"])) r.warn("NO_FFMPEG", "ffmpeg", "not found on PATH", "install ffmpeg (needed for voice and audio steps)");
  if (!has("gh")) r.warn("NO_GH", "gh", "GitHub CLI not found", "install gh and run `gh auth login` (needed for cloud stills/render)");
  if (!has("git")) r.fail("NO_GIT", "git", "not found on PATH", "install git");
  const py = process.platform === "win32" ? "python" : "python3";
  const pyOk = spawnSync(py, ["-c", "import numpy, cv2, PIL"], { encoding: "utf8" });
  if (pyOk.status !== 0) {
    r.warn("NO_PREVIZ_PY", "python", "python with numpy/opencv/pillow not found", "pip install -r previz/requirements.txt (needed for `node studio.mjs previz`)");
  }

  const keyInEnv = Boolean(process.env.ELEVENLABS_API_KEY);
  const keyFile = fs.existsSync(path.join(P.root, ".env"));
  if (!keyInEnv && !keyFile) {
    r.warn("NO_ELEVENLABS_KEY", "ELEVENLABS_API_KEY", "not set", "set it in your shell or in studios/dunia-bungkus/.env (gitignored); never commit it");
  }
  for (const dir of [P.content, P.canon, P.library, P.engine]) {
    if (!fs.existsSync(dir)) r.fail("FOLDER_MISSING", path.basename(dir), "folder missing", "re-clone the repository; do not delete studio folders");
  }
  return r;
}
