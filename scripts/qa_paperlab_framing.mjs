#!/usr/bin/env node
/**
 * qa_paperlab_framing.mjs — T0 geometry gate for the paper-world fixture (no WebGL, no render). Per-shot framing
 * contract (scene.json frame): [PAPER_HERO_SCALE] hero height band · [PAPER_SUBJECT_CROPPED] · [PAPER_SUBJECT_OCCLUDED].
 * Bundles src/lab/paperworld/framingProbe.ts with esbuild, builds the REAL fixture world in Node and checks every
 * probe frame:  [PAPER_HERO_OFFFRAME] head outside the frame · [PAPER_HERO_OCCLUDED] a set piece hides the head ·
 * [PAPER_FACING] puppet faces the wrong way · [PAPER_CAMERA_NAN] · [PAPER_FACE_BURIED] face cut-outs inside the head at
 * some extrusion thickness · [PAPER_VOID_VISIBLE] > 1 % of the frame sees past the set (black void) · [PAPER_HERO_CROPPED] hero body cut by a side edge · [PAPER_MOTION_CADENCE] set motion off the stop-motion steps or a rate that does not divide 30 fps · [PAPER_WORLD_STILL] < 3 moving set pieces in a held shot · [PAPER_MOTION_JITTER] a set piece jumps > 4 % of the frame per step · [PAPER_FACE_DARK] hero face gets < 45 % of the day face light · [PAPER_GENDER_CUE] (thrown by the puppet builder) a girl without a hair/hat cue. Runs every fixture.  Also catches runtime errors in the world builder
 * before a cloud job is spent.  --json prints the per-probe table.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// minimal DOM canvas stub: the world builders draw fibre/card textures on a canvas; geometry is what we check.
// Unknown ctx calls return a callable no-op proxy, so the vendored papercraft 2D printer (src/core/paperCraft2d.ts:
// patterns, gradients, Path2D, DOMMatrix) builds its cards in Node too.
const noop = new Proxy(function () {}, { get: (_, k) => (k === Symbol.toPrimitive ? () => 0 : noop), apply: () => noop, construct: () => noop });
const img = (w, h) => ({ width: w, height: h, data: new Uint8ClampedArray(Math.max(1, (w | 0) * (h | 0)) * 4) });
const ctx = new Proxy({}, {
  get: (_, k) => k === "createImageData" ? (w, h) => img(typeof w === "object" ? w.width : w, h ?? w?.height)
    : k === "getImageData" ? (_x, _y, w, h) => img(w, h)
    : k === "measureText" ? (t) => ({ width: String(t).length * 10, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 })
    : k === "canvas" ? { width: 0, height: 0 } : noop,
  set: () => true,
});
const canvas = () => ({ width: 0, height: 0, getContext: () => ctx, style: {}, toDataURL: () => "" });
globalThis.document = { createElement: canvas };
globalThis.DOMMatrix ??= noop;
globalThis.Path2D ??= noop;

const out = path.join(ROOT, "out", `.paperlab_framing_${process.pid}.mjs`);
fs.mkdirSync(path.dirname(out), { recursive: true });
await build({
  entryPoints: [path.join(ROOT, "src/lab/paperworld/framingProbe.ts")], bundle: true, platform: "node", format: "esm",
  outfile: out, logLevel: "error", jsx: "automatic",
  // the renderer half of PaperLab.tsx is never called here
  external: ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"],
});
const mod = await import(pathToFileURL(out).href);
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (arg("--albedo")) {
  // albedo maps per probe for scripts in .agents/skills/style-lab/scripts/albedo_model.py (no render, no lights)
  const fx = arg("--fixture") ?? "A";
  const [aw, ah] = (arg("--size") ?? "36x64").split("x").map(Number);
  fs.writeFileSync(arg("--albedo"), JSON.stringify(mod.runAlbedo(fx, arg("--palette") ?? "model", aw, ah)));
  fs.rmSync(out, { force: true });
  console.log(`[PAPERLAB ALBEDO] fixture ${fx} -> ${arg("--albedo")}`);
  process.exit(0);
}
if (arg("--cues")) {
  // sound cue sheet (src/core/paperSound.ts) for scripts/paper_sound_mix.py + scripts/qa_paper_sound.py
  const fx = arg("--fixture") ?? "C";
  fs.writeFileSync(arg("--cues"), JSON.stringify(mod.runCues(fx), null, 1));
  fs.rmSync(out, { force: true });
  console.log(`[PAPERLAB CUES] fixture ${fx} -> ${arg("--cues")}`);
  process.exit(0);
}
// every fixture (A = scene.json, B = scene_b.json ...) shares the probe frames and must pass the same contract
const findings = [], rows = [];
for (const fx of Object.keys(mod.PAPER_LAB_SCENES ?? { A: 1 })) { const r = mod.runFraming(fx); findings.push(...r.findings); rows.push(...r.rows); }
// living paper: motion cadence / still world / jitter, measured on every frame of every fixture (no render)
const motionRows = [];
for (const fx of Object.keys(mod.PAPER_LAB_SCENES ?? { A: 1 })) { const r = mod.runMotion(fx); findings.push(...r.findings); motionRows.push(...r.rows); }
if (process.argv.includes("--motion")) console.log(JSON.stringify(motionRows));
fs.rmSync(out, { force: true });
if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 1));
for (const f of findings) console.log(`${f.code} ${f.where}: ${f.what}\n  FIX: ${f.fix}`);
console.log(findings.length ? `[PAPERLAB FRAMING FAIL] ${findings.length} finding(s)` : `[PAPERLAB FRAMING PASS] ${rows.length} probes: hero in frame, unoccluded, facing as declared`);
process.exit(findings.length ? 1 : 0);
