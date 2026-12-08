// CI render for GitHub Actions (also usable locally).
// Renders one frame range of one composition to an mp4 with the same software-GL
// setup proven locally (SwiftShader via ANGLE + --enable-unsafe-swiftshader).
// usage: node scripts/render-ci.mjs
// env: COMP_ID (default BridgeShort), FRAME_START (default 0), FRAME_END (default 2024),
//      SCALE (default 0.5), CRF (default 16), OUT (default out/ci/bridge-<start>-<end>.mp4),
//      CONCURRENCY (optional, default: CPU count capped at 4), BROWSER_PATH (optional:
//      path to a chrome-headless-shell binary; otherwise auto-discovered under ~/.cache/remotion
//      or node_modules/.remotion), SHARD_INDEX + SHARD_COUNT (optional: render only this
//      shard's slice of [FRAME_START, FRAME_END]; OUT then defaults to out/ci/part-<NN>.mp4),
//      SHARD_CHUNK (optional, phase R: frames per chunk; the range is cut in chunks dealt round-robin to the shards so a
//      heavy scene is spread over every shard instead of making one shard the slowest; parts are then
//      out/ci/part-<chunk 4 digits>.mp4, in global order for the stitch), MULTIPROC=1 (Chromium multi-process on
//      Linux; Remotion's default is --single-process, so all tabs share one process)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REMOTION_TMP = process.env.REMOTION_TMP || path.resolve("remotion-tmp");
fs.mkdirSync(REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = REMOTION_TMP;

import { bundle } from "@remotion/bundler";
import { openBrowser, renderMedia, selectComposition } from "@remotion/renderer";

const compId = process.env.COMP_ID || "BridgeShort";
const frameStart = Number(process.env.FRAME_START ?? 0);
const frameEnd = Number(process.env.FRAME_END ?? 2024);
const scale = Number(process.env.SCALE ?? 0.5);
const crf = Number(process.env.CRF ?? 18);
// Sharding: split [frameStart, frameEnd] into SHARD_COUNT contiguous slices and
// render only slice SHARD_INDEX. The split hands the remainder frames to the
// earliest shards so every frame is rendered exactly once.
let shardIndex = null;
let shardCount = null;
if (process.env.SHARD_INDEX !== undefined && process.env.SHARD_COUNT !== undefined) {
	shardIndex = Number(process.env.SHARD_INDEX);
	shardCount = Number(process.env.SHARD_COUNT);
}
let renderStart = frameStart;
let renderEnd = frameEnd;
const chunkSize = Number(process.env.SHARD_CHUNK || 0);
// jobs: [start, end, out] — one renderMedia call each, sharing one browser
let jobs = null;
if (shardIndex !== null && chunkSize > 0) {
	jobs = [];
	for (let c = 0, s = frameStart; s <= frameEnd; c++, s += chunkSize) {
		if (c % shardCount === shardIndex) {
			jobs.push([s, Math.min(frameEnd, s + chunkSize - 1), `out/ci/part-${String(c).padStart(4, "0")}.mp4`]);
		}
	}
} else if (shardIndex !== null) {
	const total = frameEnd - frameStart + 1;
	const base = Math.floor(total / shardCount);
	const rem = total % shardCount;
	renderStart = frameStart + shardIndex * base + Math.min(shardIndex, rem);
	renderEnd = renderStart + base - 1 + (shardIndex < rem ? 1 : 0);
}
const out =
	process.env.OUT ||
	(shardIndex !== null
		? `out/ci/part-${String(shardIndex).padStart(2, "0")}.mp4`
		: `out/ci/bridge-${frameStart}-${frameEnd}.mp4`);
// One browser tab per TWO CPU cores (capped at 2 tabs): SwiftShader already
// multithreads inside a single tab, so two tabs on a 2-core runner starve each
// other and a single frame takes longer than Remotion's 33 s page timeout
// (all 3 shards of the first sharded run failed exactly this way). One tab on
// a 2-core runner, two on a 4-core public runner.
const concurrency = process.env.CONCURRENCY
	? Number(process.env.CONCURRENCY)
	: Math.max(1, Math.min(Math.floor(os.cpus().length / 2), 2));
// Heavy frames (dense trees, full post chain) can take a while under software
// GL; the default 30 s page-render timeout is too tight for them.
const timeoutInMilliseconds = Number(process.env.TIMEOUT_MS ?? 120000);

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

const chromiumOptions = {
	gl: process.env.GL || "swangle",
	enableMultiProcessOnLinux: process.env.MULTIPROC === "1",
	flags: {
		"enable-unsafe-swiftshader": true,
		// GitHub runners have a small /dev/shm; without this, several parallel
		// Chromium tabs can crash the render with shared-memory errors.
		"disable-dev-shm-usage": true,
	},
};
const onBrowserLog = (l) => {
	if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300));
};

const serveUrl =
	process.env.BUNDLE_DIR && fs.existsSync(process.env.BUNDLE_DIR)
		? path.resolve(process.env.BUNDLE_DIR)
		: await bundle({
				entryPoint: path.resolve("src/index.ts"),
				publicDir: path.resolve("public"),
				rspack: process.env.REMOTION_RSPACK !== "0",
				symlinkPublicDir: process.platform !== "win32",
			});
if (process.env.BUNDLE_DIR && !fs.existsSync(path.join(serveUrl, "public")) && fs.existsSync(path.resolve("public"))) {
	fs.symlinkSync(path.resolve("public"), path.join(serveUrl, "public"), process.platform === "win32" ? "junction" : "dir");
}
const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions });
try {
	const composition = await selectComposition({
		serveUrl,
		id: compId,
		puppeteerInstance: browser,
		chromiumOptions,
		timeoutInMilliseconds,
	});
	if (!jobs) jobs = [[renderStart, renderEnd, out]];
	fs.mkdirSync("out/ci", { recursive: true });
	const frameCount = jobs.reduce((n, [s, e]) => n + e - s + 1, 0);
	console.log(
		`rendering ${compId} ${jobs.length} range(s), ${frameCount} frames (${jobs.map(([s, e]) => `${s}-${e}`).join(" ")}) at scale ${scale}, crf ${crf}, concurrency ${concurrency}, gl ${chromiumOptions.gl}${chromiumOptions.enableMultiProcessOnLinux ? " multi-process" : ""}${shardIndex !== null ? ` (shard ${shardIndex + 1}/${shardCount})` : ""}`,
	);

	let done = 0;
	let lastPct = -1;
	const imageFormat = process.env.IMAGE_FORMAT || "jpeg";
	const jpegQuality = Number(process.env.JPEG_QUALITY || 92);
	for (const [s, e, o] of jobs) {
		const n = e - s + 1;
		await renderMedia({
			codec: "h264",
			composition,
			serveUrl,
			frameRange: [s, e],
			scale,
			crf,
			imageFormat,
			...(imageFormat === "jpeg" ? { jpegQuality } : {}),
			muted: true,
			outputLocation: o,
			overwrite: true,
			puppeteerInstance: browser,
			browserExecutable,
			chromiumOptions,
			concurrency,
			timeoutInMilliseconds,
			onProgress: ({ progress }) => {
				const pct = Math.floor(((done + progress * n) / frameCount) * 100);
				if (pct !== lastPct && pct % 10 === 0) {
					lastPct = pct;
					console.log(`render progress ${pct}%`);
				}
			},
			onBrowserLog,
		});
		done += n;
		console.log("done", o);
	}
} finally {
	await browser.close({ silent: true });
}
