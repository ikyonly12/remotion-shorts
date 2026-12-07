#!/usr/bin/env node
/**
 * qa_paper_recipe.mjs — gate of the paper-world asset recipes (config/paper_recipes.json, MASTER_PLAN phase 4).
 * Builds every recipe headless (no WebGL) via src/lab/paperworld/recipeProbe.ts; bands in config/paper_quality.json
 * "recipe". Codes: [PAPER_RECIPE_SCHEMA|BUDGET|SIZE|NONDETERMINISTIC|LIBRARY] [PAPER_PART_DETACHED].
 * usage: node scripts/qa_paper_recipe.mjs [--only id,id] [--json] | --self-test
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

const out = path.join(ROOT, "out", `.paper_recipe_${process.pid}.mjs`);
fs.mkdirSync(path.dirname(out), { recursive: true });
await build({ entryPoints: [path.join(ROOT, "src/lab/paperworld/recipeProbe.ts")], bundle: true, platform: "node", format: "esm", outfile: out, logLevel: "error" });
let mod;
try { mod = await import(pathToFileURL(out).href); } finally { fs.rmSync(out, { force: true }); }
const bands = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8")).recipe;
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

if (process.argv.includes("--self-test")) {
  let bad = 0;
  const res = mod.selfTest(bands);
  for (const r of res) {
    const ok = r.want === "(none)" ? r.got.length === 1 && r.got[0] === "(none)" : r.got.includes(r.want);
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(22)} want [${r.want}] got [${r.got.join(", ")}]`);
  }
  // board pages: a stale frame list must raise PAPER_BOARD_PAGES, the exact one must not
  for (const [name, frames, want] of [["stale board frames", [0, 1, 2], true], ["exact board frames", Array.from({ length: mod.boardPagesOf("RECIPES") }, (_, i) => i), false]]) {
    const got = mod.checkBoardFrames("RECIPES", frames, "selftest").map((i) => i.code);
    const ok = want ? got.includes("PAPER_BOARD_PAGES") : got.length === 0;
    if (!ok) bad++;
    res.push({ name, want: want ? "PAPER_BOARD_PAGES" : "(none)", got });
    console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(22)} want [${want ? "PAPER_BOARD_PAGES" : "(none)"}] got [${got.join(", ")}]`);
  }
  if (bad) { console.error(`[PAPER_RECIPE SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_RECIPE SELF-TEST PASS] ${res.length} cases`);
  process.exit(0);
}
const { issues, rows } = mod.runRecipes(bands, undefined, arg("--only")?.split(","));
if (!arg("--only")) for (const [kind, file] of [["PRINT", "docs/style_lab/paperworld/sweeps/B01_print_board.json"], ["RECIPES", "docs/style_lab/paperworld/sweeps/B02_recipe_board.json"]]) {
  const f = path.join(ROOT, file);
  if (fs.existsSync(f)) issues.push(...mod.checkBoardFrames(kind, JSON.parse(fs.readFileSync(f, "utf8")).frames, file));
}
if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 1));
else for (const r of rows) console.log(`  ${r.id.padEnd(24)} ${r.kind.padEnd(12)} ${String(r.tris).padStart(6)} tris ${String(r.draws).padStart(4)} draws  ${r.size.join(" x ")} m  pieces ${r.parts}`);
for (const i of issues) console.error(`[${i.code}] ${i.recipe}: ${i.msg}`);
if (issues.length) { console.error(`[PAPER_RECIPE FAIL] ${issues.length} issue(s)`); process.exit(1); }
const tot = rows.reduce((a, r) => a + r.tris, 0);
console.log(`[PAPER_RECIPE PASS] ${rows.length} recipes, ${new Set(rows.map((r) => r.kind)).size} kinds, ${tot} tris total, all in budget, size, one piece, deterministic`);
