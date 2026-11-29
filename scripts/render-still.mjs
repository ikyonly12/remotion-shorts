// Linux adaptation of the skill's templates/scripts/bridge-stills.mjs.
// usage: node scripts/render-still.mjs <outPrefix> <frame,frame,...> [scale]
// (bundles once, GPU via ANGLE, jpeg)
// BRIDGE_ENTRY=src/sandboxes/<name>/index.tsx renders a sandbox copy instead of the main project entry.
import fs from "node:fs";
import os from "node:os";
// every Remotion bundle copies public/ into the temp dir; keep bundles on a big drive
const REMOTION_TMP = process.env.REMOTION_TMP || "/home/hatch/workspace/remotion-tmp";
fs.mkdirSync(REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = REMOTION_TMP;
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [prefix, frames, scale = "0.5"] = process.argv.slice(2);
if (!prefix || !frames) {
	console.error("usage: node scripts/render-still.mjs <outPrefix> <frame,frame,...> [scale]");
	process.exit(1);
}
const browserExecutable =
	process.env.CHROME_PATH ||
	"/home/hatch/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome";
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true } };
const serveUrl = await bundle({ entryPoint: path.resolve(process.env.BRIDGE_ENTRY || "src/index.ts"), publicDir: path.resolve("public") });
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "BridgeShort", browserExecutable, chromiumOptions });
const onBrowserLog = (l) => { if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300)); };
for (const f of frames.split(",").map(Number)) {
	const t0 = Date.now();
	await renderStill({ composition, serveUrl, frame: f, output: `${prefix}${f}.jpg`, imageFormat: "jpeg", jpegQuality: 88, scale: Number(scale),
		browserExecutable, chromiumOptions, timeoutInMilliseconds: 180000, onBrowserLog });
	console.log("still", f, ((Date.now() - t0) / 1000).toFixed(1) + "s");
}
