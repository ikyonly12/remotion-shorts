#!/usr/bin/env node
/**
 * qa_paper_chunks.mjs — gate of the giant-map chunk world (src/core/paperWorldChunks.ts, MASTER_PLAN 6.2 / phase 5a).
 * Headless (no WebGL) via src/lab/paperworld/chunkProbe.ts; bands in config/paper_quality.json "chunks" (+ scene
 * draws_max). Codes: [PAPER_CHUNK_EMPTY] [PAPER_CHUNK_SEAM] [PAPER_CHUNK_ORDER] [PAPER_CHUNK_LOD_POP] [PAPER_RENDER_BUDGET].
 * usage: node scripts/qa_paper_chunks.mjs [--json] | --self-test
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// DOM canvas stub (as qa_paper_travel.mjs): printed faces draw on canvases; geometry is what is checked
const noop = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : noop), apply: () => noop, construct: () => noop });
const img = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, (w | 0) * (h | 0)) * 4) });
const ctx = new Proxy({}, {
  get: (_, k) => k === "createImageData" ? (w, h) => img(typeof w === "object" ? w.width : w, h ?? w?.height)
    : k === "getImageData" ? (_x, _y, w, h) => img(w, h)
    : k === "measureText" ? (t) => ({ width: String(t).length * 10 }) : k === "canvas" ? { width: 0, height: 0 } : noop,
  set: () => true,
});
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, toDataURL: () => "" }) };
globalThis.DOMMatrix ??= noop;
globalThis.Path2D ??= noop;

const out = path.join(ROOT, "out", `.paper_chunks_${process.pid}.mjs`);
fs.mkdirSync(path.dirname(out), { recursive: true });
await build({ entryPoints: [path.join(ROOT, "src/lab/paperworld/chunkProbe.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
let mod;
try { mod = await import(pathToFileURL(out).href); } finally { fs.rmSync(out, { force: true }); }
const q = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8"));

if (process.argv.includes("--self-test")) {
  let bad = 0;
  const res = mod.selfTest(q.chunks);
  for (const r of res) {
    const ok = r.want === "(none)" ? r.got.length === 1 && r.got[0] === "(none)" : r.got.includes(r.want);
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(30)} want [${r.want}] got [${r.got.join(", ")}]`);
  }
  if (bad) { console.error(`[PAPER_CHUNKS SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_CHUNKS SELF-TEST PASS] ${res.length} cases`);
  process.exit(0);
}
const { issues, rows } = mod.runChunks(q.chunks, q.scene);
if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 1));
else for (const r of rows) console.log("  " + Object.entries(r).map(([k, v]) => `${k} ${v}`).join("  "));
for (const i of issues) console.error(`[${i.code}] ${i.msg}`);
if (issues.length) { console.error(`[PAPER_CHUNKS FAIL] ${issues.length} issue(s)`); process.exit(1); }
console.log("[PAPER_CHUNKS PASS] land chunks dense, seamless borders, frame-order free, no LOD pop, in budget");
