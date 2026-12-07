// render_bench.mjs — MASTER_PLAN phase R: time ONE render configuration on the CI runner (GL backend x Chromium tabs
// x multi-process) on a fixed frame range, and keep the frames (PNG) so the quality of an optimisation is judged
// against the baseline configuration (scripts/qa_paper_opt_quality.py [PAPER_OPT_QUALITY_LOSS]). Never run locally
// (cloud-only rendering): dispatched by scripts/check_and_render.py --stage render-bench via render-bench.yml.
// env: COMP, FRAMES ("a-b"), SCALE, GL (swangle|angle-egl|egl|vulkan|swiftshader|angle), TABS, MULTIPROC (0|1), LABEL
// out: out/bench/<LABEL>/element-<frame>.png (Remotion's sequence name) + out/bench/<LABEL>/timing.json
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REMOTION_TMP = process.env.REMOTION_TMP || path.resolve("remotion-tmp");
fs.mkdirSync(REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = REMOTION_TMP;

import { bundle } from "@remotion/bundler";
import { openBrowser, renderFrames, selectComposition } from "@remotion/renderer";

const comp = process.env.COMP;
const [a, b] = (process.env.FRAMES || "0-23").split("-").map(Number);
const scale = Number(process.env.SCALE ?? 1);
const gl = process.env.GL || "swangle";
const tabs = Number(process.env.TABS ?? 2);
const multi = process.env.MULTIPROC === "1";
const label = process.env.LABEL || `${gl}-t${tabs}${multi ? "-mp" : ""}`;
const outDir = path.resolve("out", "bench", label);
fs.mkdirSync(outDir, { recursive: true });

const findBrowser = (dir) => {
	if (!fs.existsSync(dir)) return null;
	for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
		const p = path.join(dir, e.name);
		if (e.isDirectory()) {
			const hit = findBrowser(p);
			if (hit) return hit;
		} else if (e.name === "chrome-headless-shell") return p;
	}
	return null;
};
const browserExecutable = findBrowser(path.join(os.homedir(), ".cache", "remotion")) || findBrowser(path.resolve("node_modules", ".remotion"));
const chromiumOptions = {
	gl,
	enableMultiProcessOnLinux: multi,
	flags: { "enable-unsafe-swiftshader": true, "disable-dev-shm-usage": true, "ignore-gpu-blocklist": true },
};
const timeoutInMilliseconds = 240000;
const result = { label, comp, frames: [a, b], scale, gl, tabs, multi, cpus: os.cpus().length, ok: false };
const t0 = Date.now();
try {
	const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
	result.bundle_s = (Date.now() - t0) / 1000;
	const browser = await openBrowser("chrome", { browserExecutable, chromiumOptions });
	const composition = await selectComposition({ serveUrl, id: comp, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds });
	// warm-up frame (shader compile, texture upload) timed apart: a shard pays it once per tab
	const tw = Date.now();
	await renderFrames({
		composition, serveUrl, frameRange: [a, a], outputDir: path.join(outDir, "_warm"), imageFormat: "png", scale,
		concurrency: 1, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds,
		onStart: () => {}, onFrameUpdate: () => {}, inputProps: composition.props,
	});
	result.warm_s = (Date.now() - tw) / 1000;
	const per = [];
	const tr = Date.now();
	await renderFrames({
		composition, serveUrl, frameRange: [a, b], outputDir: outDir, imageFormat: "png", scale,
		concurrency: tabs, puppeteerInstance: browser, chromiumOptions, timeoutInMilliseconds,
		onStart: () => {}, inputProps: composition.props,
		onFrameUpdate: (_n, idx, ms) => { per.push([idx, ms / 1000]); },
	});
	result.render_s = (Date.now() - tr) / 1000;
	result.s_per_frame = result.render_s / (b - a + 1);
	result.frame_render_s = per.sort((x, y) => x[0] - y[0]);   // [frame, s] each tab's own render time
	await browser.close({ silent: true });
	result.ok = true;
} catch (e) {
	result.error = String(e?.stack || e).slice(0, 1500);
}
result.wall_s = (Date.now() - t0) / 1000;
fs.rmSync(path.join(outDir, "_warm"), { recursive: true, force: true });
fs.writeFileSync(path.join(outDir, "timing.json"), JSON.stringify(result, null, 1));
console.log(`[RENDER_BENCH] ${label}: ${result.ok ? `${result.s_per_frame.toFixed(2)} s/frame (render ${result.render_s}s, warm ${result.warm_s}s, bundle ${result.bundle_s}s)` : `FAILED ${result.error?.split("\n")[0]}`}`);
