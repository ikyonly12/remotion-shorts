// CI render for GitHub Actions (also usable locally).
// Renders one frame range of one composition to an mp4 with the same software-GL
// setup proven locally (SwiftShader via ANGLE + --enable-unsafe-swiftshader).
// usage: node scripts/render-ci.mjs
// env: COMP_ID (default BridgeShort), FRAME_START (default 0), FRAME_END (default 2024),
//      SCALE (default 0.5), CRF (default 16), OUT (default out/ci/bridge-<start>-<end>.mp4),
//      CONCURRENCY (optional, default: Remotion's choice), BROWSER_PATH (optional:
//      path to a chrome-headless-shell binary; otherwise auto-discovered under ~/.cache/remotion)
import fs from "node:fs";
import path from "node:path";

const REMOTION_TMP = process.env.REMOTION_TMP || path.resolve("remotion-tmp");
fs.mkdirSync(REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = REMOTION_TMP;

import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const compId = process.env.COMP_ID || "BridgeShort";
const frameStart = Number(process.env.FRAME_START ?? 0);
const frameEnd = Number(process.env.FRAME_END ?? 2024);
const scale = Number(process.env.SCALE ?? 0.5);
const crf = Number(process.env.CRF ?? 16);
const out = process.env.OUT || `out/ci/bridge-${frameStart}-${frameEnd}.mp4`;
const concurrency = process.env.CONCURRENCY ? Number(process.env.CONCURRENCY) : null;

const findBrowser = (dir) => {
	if (!fs.existsSync(dir)) return null;
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) {
			const hit = findBrowser(p);
			if (hit) return hit;
		} else if (e.name === "chrome-headless-shell") {
			return p;
		}
	}
	return null;
};

const browserExecutable =
	process.env.BROWSER_PATH ||
	findBrowser(path.join(process.env.HOME || "", ".cache", "remotion")) ||
	findBrowser(path.resolve("node_modules", ".remotion")) ||
	null;
if (!browserExecutable) {
	console.error("No chrome-headless-shell found. Run: npx remotion browser ensure");
	process.exit(1);
}
console.log("browser:", browserExecutable);

const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true } };
const onBrowserLog = (l) => {
	if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300));
};

const serveUrl = await bundle({
	entryPoint: path.resolve("src/index.ts"),
	publicDir: path.resolve("public"),
});
const composition = await selectComposition({ serveUrl, id: compId, browserExecutable, chromiumOptions });
console.log(`rendering ${compId} frames ${frameStart}-${frameEnd} at scale ${scale}, crf ${crf}`);

let lastPct = -1;
await renderMedia({
	codec: "h264",
	composition,
	serveUrl,
	frameRange: [frameStart, frameEnd],
	scale,
	crf,
	muted: true,
	outputLocation: out,
	overwrite: true,
	browserExecutable,
	chromiumOptions,
	...(concurrency ? { concurrency } : {}),
	onProgress: ({ progress }) => {
		const pct = Math.floor(progress * 100);
		if (pct !== lastPct && pct % 10 === 0) {
			lastPct = pct;
			console.log(`render progress ${pct}%`);
		}
	},
	onBrowserLog,
});
console.log("done", out);
