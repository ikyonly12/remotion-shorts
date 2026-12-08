// Cross-platform (Windows & Linux) still renderer for quick visual QA before full CI render.
// Usage: node scripts/render-still.mjs <outPrefix> <frame,frame,...> [scale]
// Env: COMP=<CompositionId>, ENTRY=<src/index.ts>
//      INPUT_PROPS=<json>   optional input props for every still
//      SWEEP=<repo path to sweep json>  style-lab sweep (L167): {"variants":[{"id":"v1","props":{...}}, ...]}.
//        Renders every frame for every variant in ONE job; files are <prefix><variant>_f<frame>.jpg so one contact
//        sheet (scripts/sweep_sheet.py) compares the variants side by side instead of N cloud round trips.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REMOTION_TMP = process.env.REMOTION_TMP || path.resolve("remotion-tmp");
fs.mkdirSync(REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = REMOTION_TMP;

import { bundle } from "@remotion/bundler";
import { openBrowser, renderStill, selectComposition } from "@remotion/renderer";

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
    ? { gl: process.env.GL || "angle" }
    : { gl: process.env.GL || "swangle", flags: { "enable-unsafe-swiftshader": true, "disable-dev-shm-usage": true } };

fs.mkdirSync(path.dirname(path.resolve(`${prefix}0.jpg`)), { recursive: true });
const serveUrl =
  process.env.BUNDLE_DIR && fs.existsSync(process.env.BUNDLE_DIR)
    ? path.resolve(process.env.BUNDLE_DIR)
    : await bundle({
        entryPoint: path.resolve(process.env.ENTRY || process.env.BRIDGE_ENTRY || "src/index.ts"),
        publicDir: path.resolve("public"),
        rspack: process.env.REMOTION_RSPACK !== "0",
        symlinkPublicDir: process.platform !== "win32",
      });
if (process.env.BUNDLE_DIR && !fs.existsSync(path.join(serveUrl, "public")) && fs.existsSync(path.resolve("public"))) {
  fs.symlinkSync(path.resolve("public"), path.join(serveUrl, "public"), process.platform === "win32" ? "junction" : "dir");
}
const baseProps = process.env.INPUT_PROPS ? JSON.parse(process.env.INPUT_PROPS) : {};
let variants = [{ id: "", props: baseProps }];
if (process.env.SWEEP) {
  const sw = JSON.parse(fs.readFileSync(path.resolve(process.env.SWEEP), "utf8"));
  if (!Array.isArray(sw.variants) || !sw.variants.length) throw new Error(`[SWEEP_SCHEMA] ${process.env.SWEEP}: needs variants[]`);
  const ids = new Set();
  variants = sw.variants.map((v) => {
    if (!/^[a-z0-9_-]+$/i.test(v.id ?? "") || ids.has(v.id)) throw new Error(`[SWEEP_SCHEMA] variant id "${v.id}" missing, not [a-z0-9_-] or duplicated`);
    ids.add(v.id);
    return { id: v.id, props: { ...baseProps, ...(v.props ?? {}) } };
  });
  console.log(`[SWEEP] ${variants.length} variants: ${variants.map((v) => v.id).join(", ")}`);
}
const onBrowserLog = (l) => {
  if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300));
};

const browser = await openBrowser("chrome", {
  ...(browserExecutable ? { browserExecutable } : {}),
  chromiumOptions,
});
try {
  for (const variant of variants) {
    const composition = await selectComposition({
      serveUrl,
      id: process.env.COMP || "BridgeShort",
      inputProps: variant.props,
      puppeteerInstance: browser,
      ...(browserExecutable ? { browserExecutable } : {}),
      chromiumOptions,
    });
    for (const f of frames.split(",").map(Number)) {
      const t0 = Date.now();
      await renderStill({
        composition,
        serveUrl,
        frame: f,
        inputProps: variant.props,
        output: variant.id ? `${prefix}${variant.id}_f${f}.jpg` : `${prefix}${f}.jpg`,
        imageFormat: "jpeg",
        jpegQuality: 88,
        scale: Number(scale),
        puppeteerInstance: browser,
        ...(browserExecutable ? { browserExecutable } : {}),
        chromiumOptions,
        timeoutInMilliseconds: 180000,
        onBrowserLog,
      });
      console.log("still", variant.id || "-", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
    }
  }
} finally {
  await browser.close({ silent: true });
}
