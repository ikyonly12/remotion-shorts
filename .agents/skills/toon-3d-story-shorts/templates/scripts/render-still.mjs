// Cross-platform (Windows & Linux) still renderer for quick visual QA before full CI render.
// Usage: node scripts/render-still.mjs <outPrefix> <frame,frame,...> [scale]
// Env: COMP=<CompositionId>, ENTRY=<src/index.ts>
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REMOTION_TMP = process.env.REMOTION_TMP || path.resolve("remotion-tmp");
fs.mkdirSync(REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = REMOTION_TMP;

import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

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
    } else if (e.name === "chrome-headless-shell" || e.name === "chrome-headless-shell.exe") {
      return p;
    }
  }
  return null;
};

const winChrome = "C:/Program Files/Google/Chrome/Application/chrome.exe";
const browserExecutable =
  process.env.CHROME_PATH ||
  (os.platform() === "win32" && fs.existsSync(winChrome) ? winChrome : null) ||
  findHeadless(path.join(os.homedir(), ".cache", "remotion")) ||
  findHeadless(path.resolve("node_modules", ".remotion")) ||
  undefined;

const chromiumOptions =
  os.platform() === "win32" && browserExecutable === winChrome
    ? { gl: "angle" }
    : { gl: "swangle", flags: { "enable-unsafe-swiftshader": true, "disable-dev-shm-usage": true } };

fs.mkdirSync(path.dirname(path.resolve(`${prefix}0.jpg`)), { recursive: true });
const serveUrl = await bundle({
  entryPoint: path.resolve(process.env.ENTRY || process.env.BRIDGE_ENTRY || "src/index.ts"),
  publicDir: path.resolve("public"),
});
const composition = await selectComposition({
  serveUrl,
  id: process.env.COMP || "BridgeShort",
  ...(browserExecutable ? { browserExecutable } : {}),
  chromiumOptions,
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
    output: `${prefix}${f}.jpg`,
    imageFormat: "jpeg",
    jpegQuality: 88,
    scale: Number(scale),
    ...(browserExecutable ? { browserExecutable } : {}),
    chromiumOptions,
    timeoutInMilliseconds: 180000,
    onBrowserLog,
  });
  console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
