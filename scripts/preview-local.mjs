#!/usr/bin/env node
/**
 * preview-local.mjs — Local low-res still pre-viz for the toon-3d-story-shorts
 * pipeline (MUSE ONLY, by user permission 2026-12-07).
 *
 * WHAT THIS IS: a thin wrapper around `scripts/render-still.mjs`. It renders
 * a few still frames LOCALLY at small scale (default 0.25 = 270x480) so the
 * builder can see what a shot actually looks like DURING the build, instead
 * of discovering defects only at cloud stills QA at the end of the line.
 * It renders STILLS ONLY — never `renderMedia`, never a full video.
 *
 * WHO MAY USE IT: ONLY the `muse` agent. Local rendering is forbidden to
 * every other agent by the workspace rules (AGENTS.md: "Zero Local
 * Rendering"); the user granted a personal exception to Muse alone on
 * 2026-12-07 because Muse's renders do not use the user's own hardware.
 * The `AGENT_ID === 'muse'` guard below enforces this — do not weaken it.
 *
 * SCALE CAP: scale > 0.5 is rejected. Pre-viz is for framing/composition
 * checks at 270x480, not for pixel-peeping; anything bigger belongs on the
 * cloud stills workflow. (Measured on this VM: ~80 s/frame at 0.25 even
 * for a warm bundle — local pre-viz is a SPOT CHECK of a few key frames,
 * not a replacement for cloud stills coverage.)
 *
 * THIS IS NOT THE FINAL RENDER: the final video is ALWAYS rendered on
 * GitHub Actions at 1080x1920 via `check_and_render.py`. Nothing produced
 * here is shippable; output goes to `out/preview/<slug>/` (gitignored).
 *
 * Browser discovery order (no download is ever triggered — `npx remotion
 * browser ensure` must NOT be run; `~/.cache/remotion` is empty on this
 * VM): $CHROME_PATH -> ~/.cache/remotion -> node_modules/.remotion ->
 * ~/.cache/ms-playwright/<...>/chrome-headless-shell (recursive).
 *
 * Usage:
 *   AGENT_ID=muse node scripts/preview-local.mjs --slug <slug> --comp <CompId> \
 *     --frames <f1,f2,...> [--scale 0.25] [--out out/preview/<slug>/]
 * Env:
 *   AGENT_ID   must be 'muse' (guard)
 *   CHROME_PATH  optional explicit headless-shell path (first in the order above)
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MAX_SCALE = 0.5;
const DEFAULT_SCALE = 0.25;

// ---- MUSE-ONLY guard (user permission 2026-12-07) ----
if (process.env.AGENT_ID !== "muse") {
  console.error(
    "[PREVIEW DENIED] Local pre-viz is allowed ONLY for the muse agent, by user permission 2026-12-07.\n" +
      "  Other agents must use cloud stills (GitHub Actions). If you are Muse, run with AGENT_ID=muse.",
  );
  process.exit(1);
}

const args = process.argv.slice(2);
const opt = (name, def = null) => {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
};
const slug = opt("--slug");
const comp = opt("--comp");
const framesArg = opt("--frames");
const scaleArg = opt("--scale", String(DEFAULT_SCALE));
const outArg = opt("--out", null);

if (!slug || !comp || !framesArg) {
  console.error(
    "Usage: node scripts/preview-local.mjs --slug <slug> --comp <CompId> --frames <f1,f2,...> [--scale 0.25] [--out out/preview/<slug>/]",
  );
  process.exit(2);
}
if (!/^\d+(,\d+)*$/.test(framesArg)) {
  console.error(`[PREVIEW] --frames must be comma-separated frame numbers, got "${framesArg}".`);
  process.exit(2);
}
const scale = Number(scaleArg);
if (!Number.isFinite(scale) || scale <= 0) {
  console.error(`[PREVIEW] --scale must be a positive number, got "${scaleArg}".`);
  process.exit(2);
}
if (scale > MAX_SCALE) {
  console.error(
    `[PREVIEW] scale ${scale} exceeds the pre-viz cap of ${MAX_SCALE} — ` +
      "local pre-viz is a low-res spot check only; use cloud stills for anything bigger.",
  );
  process.exit(2);
}

const outDir = path.resolve(REPO_ROOT, outArg || path.join("out", "preview", slug));
const prefix = path.join(outDir, "pv_");

// ---- Browser discovery: $CHROME_PATH -> ~/.cache/remotion ->
// node_modules/.remotion -> ~/.cache/ms-playwright/**/chrome-headless-shell.
// (Same recursive search as render-still.mjs; never downloads a browser.)
const findHeadless = (dir) => {
  if (!fs.existsSync(dir)) return null;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      const hit = findHeadless(p);
      if (hit) return hit;
    } else if (e.name === "chrome-headless-shell" || e.name === "chrome-headless-shell.exe") {
      return p;
    }
  }
  return null;
};
const browserExecutable =
  (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH) ? process.env.CHROME_PATH : null) ||
  findHeadless(path.join(os.homedir(), ".cache", "remotion")) ||
  findHeadless(path.resolve(REPO_ROOT, "node_modules", ".remotion")) ||
  findHeadless(path.join(os.homedir(), ".cache", "ms-playwright")) ||
  null;
if (!browserExecutable) {
  console.error(
    "[PREVIEW] No headless Chrome found. Set CHROME_PATH to a chrome-headless-shell binary, or install one under ~/.cache/ms-playwright/.\n" +
      "  Do NOT run `npx remotion browser ensure` (it downloads a browser into ~/.cache/remotion).",
  );
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
console.log(`[PREVIEW] slug=${slug} comp=${comp} frames=${framesArg} scale=${scale} out=${path.relative(REPO_ROOT, outDir)}/`);
console.log(`[PREVIEW] browser=${browserExecutable}`);
console.log(`[PREVIEW] stills only — this is NOT the final render (final render is cloud-only).`);

// ---- Delegate to render-still.mjs as a subprocess: no duplicated
// bundle/renderStill logic. COMP + CHROME_PATH ride in the child env.
const t0 = Date.now();
const child = spawn(
  process.execPath,
  [path.join(REPO_ROOT, "scripts", "render-still.mjs"), prefix, framesArg, String(scale)],
  {
    cwd: REPO_ROOT,
    stdio: "inherit",
    env: { ...process.env, COMP: comp, CHROME_PATH: browserExecutable },
  },
);
child.on("error", (e) => {
  console.error(`[PREVIEW] failed to start render-still.mjs: ${e.message}`);
  process.exit(1);
});
child.on("close", (code) => {
  const totalS = ((Date.now() - t0) / 1000).toFixed(1);
  if (code === 0) {
    console.log(`[PREVIEW] done: ${framesArg.split(",").length} frame(s) in ${totalS}s total -> ${path.relative(REPO_ROOT, outDir)}/pv_<frame>.jpg`);
  } else {
    console.error(`[PREVIEW] render-still.mjs exited with code ${code} after ${totalS}s.`);
  }
  process.exit(code ?? 1);
});
