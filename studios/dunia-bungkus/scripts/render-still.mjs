// Cloud still renderer (GitHub Actions only). Paths are relative to the studio root.
// usage: node scripts/render-still.mjs <outPrefix> <frame,frame,...> [scale]
// env: COMP=<CompositionId> (default Calibration)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { requireCloud } from "./cloud-guard.mjs";

requireCloud("render-still.mjs");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REMOTION_TMP = process.env.REMOTION_TMP || path.join(ROOT, "remotion-tmp");
fs.mkdirSync(REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = REMOTION_TMP;

const { bundle } = await import("@remotion/bundler");
const { renderStill, selectComposition } = await import("@remotion/renderer");

const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
if (!prefix || !frames) {
  console.error("usage: node scripts/render-still.mjs <outPrefix> <frame,frame,...> [scale]");
  process.exit(1);
}

const findHeadless = (dir) => {
  if (!fs.existsSync(dir)) return null;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      const hit = findHeadless(p);
      if (hit) return hit;
    } else if (e.name === "chrome-headless-shell") return p;
  }
  return null;
};
const browserExecutable =
  process.env.BROWSER_PATH || findHeadless(path.join(os.homedir(), ".cache", "remotion")) || findHeadless(path.join(ROOT, "node_modules", ".remotion")) || undefined;
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true, "disable-dev-shm-usage": true } };

fs.mkdirSync(path.dirname(path.resolve(`${prefix}0.jpg`)), { recursive: true });
const serveUrl = await bundle({ entryPoint: path.join(ROOT, "engine", "index.ts"), publicDir: path.join(ROOT, "public") });
const composition = await selectComposition({
  serveUrl,
  id: process.env.COMP || "Calibration",
  ...(browserExecutable ? { browserExecutable } : {}),
  chromiumOptions,
  timeoutInMilliseconds: 180000,
});
const onBrowserLog = (l) => {
  if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300));
};
for (const f of frames.split(",").map(Number)) {
  const t0 = Date.now();
  await renderStill({
    composition,
    serveUrl,
    frame: f,
    output: `${prefix}${f}.png`,
    imageFormat: "png",
    scale: Number(scale),
    ...(browserExecutable ? { browserExecutable } : {}),
    chromiumOptions,
    timeoutInMilliseconds: 180000,
    onBrowserLog,
  });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
