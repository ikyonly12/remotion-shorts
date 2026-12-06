#!/usr/bin/env node
/**
 * qa_paper_snapshot.mjs — prove a paper-world refactor changes NOTHING the renderer receives (no WebGL).
 * Bundles src/lab/paperworld/snapshotProbe.ts, builds the travel world (8 frames) and lab fixtures A/B/C (every probe)
 * with a RECORDING canvas stub (every texture draw call is logged), and hashes the scene graph per state.
 *   --write <file>     store the snapshot (hashes + lines) — before the refactor
 *   --compare <file>   [PAPER_SNAPSHOT_DRIFT] for every state whose hash differs, with the first differing lines
 * Usage (MASTER_PLAN phase 2, "render identical"):
 *   node scripts/qa_paper_snapshot.mjs --write out/snap_before.json   # on the old code
 *   node scripts/qa_paper_snapshot.mjs --compare out/snap_before.json # after the change: must PASS
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fmt = (v) => (typeof v === "number" ? (Math.round(v * 1e4) / 1e4).toString() : typeof v === "string" ? v : v && typeof v === "object" && "__id" in v ? `obj${v.__id}` : Array.isArray(v) ? `[${v.length}]` : typeof v);
let objId = 0;
function recordingCanvas() {
  const log = [];
  const canvas = { width: 0, height: 0, style: {}, toDataURL: () => "", __log: () => `${canvas.width}x${canvas.height}|${log.join(";")}` };
  const thing = (kind) => { const o = { __id: ++objId }; log.push(`${kind}#${o.__id}`); return new Proxy(o, { get: (t, k) => (k in t ? t[k] : (...a) => { log.push(`${kind}#${o.__id}.${String(k)}(${a.map(fmt).join(",")})`); }) }); };
  const img = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, (w | 0) * (h | 0)) * 4) });
  const ctx = new Proxy({}, {
    get: (_, k) => {
      if (k === "canvas") return canvas;
      if (k === "createImageData") return (w, h) => img(typeof w === "object" ? w.width : w, h ?? w?.height);
      if (k === "getImageData") return (_x, _y, w, h) => img(w, h);
      if (k === "putImageData") return (d, x, y) => { let s = 0; for (let i = 0; i < d.data.length; i += 7) s = (s * 31 + d.data[i]) >>> 0; log.push(`put(${d.width}x${d.height},${x},${y},${s})`); };
      if (k === "measureText") return (t) => ({ width: String(t).length * 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 });
      if (k === "createLinearGradient" || k === "createRadialGradient" || k === "createPattern" || k === "createConicGradient") return (...a) => { log.push(`${String(k)}(${a.map(fmt).join(",")})`); return thing("grad"); };
      return (...a) => { log.push(`${String(k)}(${a.map(fmt).join(",")})`); };
    },
    set: (_, k, v) => { log.push(`${String(k)}=${fmt(v)}`); return true; },
  });
  canvas.getContext = () => ctx;
  return canvas;
}
globalThis.document = { createElement: () => recordingCanvas() };
const noop = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : noop), apply: () => noop, construct: () => noop });
globalThis.DOMMatrix ??= noop;
globalThis.Path2D ??= noop;

const out = path.join(ROOT, "out", `.paper_snapshot_${process.pid}.mjs`);
fs.mkdirSync(path.dirname(out), { recursive: true });
await build({
  entryPoints: [path.join(ROOT, "src/lab/paperworld/snapshotProbe.ts")], bundle: true, platform: "node", format: "esm",
  outfile: out, logLevel: "error", jsx: "automatic",
  external: ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"],
});
let mod;
try { mod = await import(pathToFileURL(out).href); } finally { fs.rmSync(out, { force: true }); }
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

const warn = console.warn; console.warn = () => {};   // three's "map: undefined" chatter
const snap = mod.snapshotAll();
console.warn = warn;
const hashes = Object.fromEntries(Object.entries(snap).map(([k, lines]) => [k, mod.hashStr(lines.join("\n"))]));
if (arg("--write")) {
  fs.mkdirSync(path.dirname(path.resolve(ROOT, arg("--write"))), { recursive: true });
  fs.writeFileSync(path.resolve(ROOT, arg("--write")), JSON.stringify({ hashes, lines: snap }));
  console.log(`[PAPER_SNAPSHOT WRITTEN] ${Object.keys(hashes).length} states, ${Object.values(snap).reduce((a, l) => a + l.length, 0)} object lines -> ${arg("--write")}`);
  process.exit(0);
}
if (arg("--compare")) {
  const old = JSON.parse(fs.readFileSync(path.resolve(ROOT, arg("--compare")), "utf8"));
  let bad = 0;
  for (const k of new Set([...Object.keys(old.hashes), ...Object.keys(hashes)])) {
    if (old.hashes[k] === hashes[k]) continue;
    bad++;
    const a = old.lines[k] ?? [], b = snap[k] ?? [];
    const i = a.findIndex((l, j) => l !== b[j]);
    console.error(`[PAPER_SNAPSHOT_DRIFT] ${k}: ${a.length} -> ${b.length} lines; first change at ${i}:\n  - ${(a[i] ?? "(none)").slice(0, 400)}\n  + ${(b[i] ?? "(none)").slice(0, 400)}`);
  }
  if (bad) { console.error(`[PAPER_SNAPSHOT FAIL] ${bad} of ${Object.keys(hashes).length} states differ`); process.exit(1); }
  console.log(`[PAPER_SNAPSHOT PASS] ${Object.keys(hashes).length} states identical (scene graph + every texture draw call)`);
  process.exit(0);
}
console.log(JSON.stringify(hashes, null, 1));
