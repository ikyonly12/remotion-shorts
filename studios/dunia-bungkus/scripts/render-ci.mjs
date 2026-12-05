// Cloud sharded renderer (GitHub Actions only). Paths are relative to the studio root.
// env: COMP_ID (required), FRAME_START, FRAME_END (required), SCALE (1), CRF (18),
//      SHARD_INDEX + SHARD_COUNT (optional), OUT, CONCURRENCY, TIMEOUT_MS, BROWSER_PATH
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { requireCloud } from "./cloud-guard.mjs";

requireCloud("render-ci.mjs");
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const REMOTION_TMP = process.env.REMOTION_TMP || path.join(ROOT, "remotion-tmp");
fs.mkdirSync(REMOTION_TMP, { recursive: true });
process.env.TEMP = process.env.TMP = REMOTION_TMP;

const { bundle } = await import("@remotion/bundler");
const { renderMedia, selectComposition } = await import("@remotion/renderer");

const compId = process.env.COMP_ID;
if (!compId || process.env.FRAME_END === undefined) {
  console.error("✗ [RENDER_ARGS] COMP_ID and FRAME_END are required");
  process.exit(1);
}
const frameStart = Number(process.env.FRAME_START ?? 0);
const frameEnd = Number(process.env.FRAME_END);
const scale = Number(process.env.SCALE ?? 1);
const crf = Number(process.env.CRF ?? 18);

let renderStart = frameStart;
let renderEnd = frameEnd;
let shard = null;
if (process.env.SHARD_INDEX !== undefined && process.env.SHARD_COUNT !== undefined) {
  const i = Number(process.env.SHARD_INDEX);
  const n = Number(process.env.SHARD_COUNT);
  const total = frameEnd - frameStart + 1;
  const base = Math.floor(total / n);
  const rem = total % n;
  renderStart = frameStart + i * base + Math.min(i, rem);
  renderEnd = renderStart + base - 1 + (i < rem ? 1 : 0);
  shard = { i, n };
}
const out = process.env.OUT || path.join(ROOT, "out", "ci", shard ? `part-${String(shard.i).padStart(2, "0")}.mp4` : `${compId}.mp4`);
const concurrency = process.env.CONCURRENCY ? Number(process.env.CONCURRENCY) : Math.max(1, Math.min(Math.floor(os.cpus().length / 2), 2));
const timeoutInMilliseconds = Number(process.env.TIMEOUT_MS ?? 120000);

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
const browserExecutable =
  process.env.BROWSER_PATH || findBrowser(path.join(os.homedir(), ".cache", "remotion")) || findBrowser(path.join(ROOT, "node_modules", ".remotion"));
if (!browserExecutable) {
  console.error("No chrome-headless-shell found. Run: npx remotion browser ensure");
  process.exit(1);
}
const chromiumOptions = { gl: "swangle", flags: { "enable-unsafe-swiftshader": true, "disable-dev-shm-usage": true } };
const onBrowserLog = (l) => {
  if (l.type === "error" || l.type === "warning") console.log(`[${l.type}]`, l.text.slice(0, 300));
};

const serveUrl = await bundle({ entryPoint: path.join(ROOT, "engine", "index.ts"), publicDir: path.join(ROOT, "public") });
const composition = await selectComposition({ serveUrl, id: compId, browserExecutable, chromiumOptions, timeoutInMilliseconds });
console.log(`rendering ${compId} frames ${renderStart}-${renderEnd} scale ${scale} crf ${crf} concurrency ${concurrency}${shard ? ` (shard ${shard.i + 1}/${shard.n})` : ""}`);
let lastPct = -1;
await renderMedia({
  codec: "h264",
  composition,
  serveUrl,
  frameRange: [renderStart, renderEnd],
  scale,
  crf,
  muted: true,
  outputLocation: out,
  overwrite: true,
  browserExecutable,
  chromiumOptions,
  concurrency,
  timeoutInMilliseconds,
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
