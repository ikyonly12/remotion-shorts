#!/usr/bin/env node
/**
 * qa_paper_lint.mjs — static lint of the paper-world ENGINE (no bundling, no WebGL). MASTER_PLAN phase 1 / 2.
 *   [PAPER_HARDCODED_LITERAL] a colour literal ("#rrggbb") or an UPPERCASE style-constant block in engine code: style
 *                             is DATA (Style Pack JSON), the engine stays generic so any LLM produces by writing data (J7)
 *   [PAPER_NONDETERMINISTIC]  Math.random / Date.now / new Date() in engine or lab code: shards must render the same
 *                             frame the same (L5)
 *   [PAPER_NO_AA]             a paper composition renders with antialias:false and no SMAA / FXAA pass (J1)
 *   [PAPER_NO_TONEMAP]        the renderer uses NoToneMapping and no filmic curve is configured (E11)
 * The literal rule covers the engine (src/core/paper*.ts); lab fixtures are test content. Vendored files (header
 * "vendored" / paperCraft*.ts) are exempt from the literal rule (kept byte-close to upstream),
 * never from determinism. Usage: node scripts/qa_paper_lint.mjs [--json] | --self-test
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");
const isVendor = (file, src) => /paperCraft[^/\\]*\.ts$/.test(file) || /@vendored|vendored from/i.test(src.slice(0, 600));

export function lintSource(file, src) {
  const out = [];
  const code = stripComments(src);
  if (!isVendor(file, src) && file.startsWith("src/core/")) {   // fixtures (src/lab) are test content, not engine
    const hex = code.match(/["'`]#[0-9a-fA-F]{3,8}["'`]/g) ?? [];
    if (hex.length) out.push({ code: "PAPER_HARDCODED_LITERAL", file, n: hex.length, finding: ["J7"], msg: `${hex.length} colour literal(s) (${[...new Set(hex)].slice(0, 4).join(" ")}...) — FIX: read colours from the Style Pack (palette / materials / cast JSON)` });
    const blocks = [...code.matchAll(/export\s+const\s+([A-Z][A-Z0-9_]{2,})\s*=\s*\{([\s\S]*?)\n\};?/g)].filter((m) => (m[2].match(/:\s*-?\d/g) ?? []).length >= 5);
    for (const m of blocks) out.push({ code: "PAPER_HARDCODED_LITERAL", file, n: (m[2].match(/:\s*-?\d/g) ?? []).length, finding: ["J7"], msg: `style-constant block ${m[1]} with ${(m[2].match(/:\s*-?\d/g) ?? []).length} numbers — FIX: move to the Style Pack (camera.json / look.json), load with paperStylePack` });
  }
  const rnd = code.match(/Math\.random\s*\(|Date\.now\s*\(|new\s+Date\s*\(/g) ?? [];
  if (rnd.length) out.push({ code: "PAPER_NONDETERMINISTIC", file, n: rnd.length, finding: ["L5"], msg: `${rnd.length} call(s) to ${[...new Set(rnd.map((r) => r.replace(/\s*\($/, "")))].join(", ")} — FIX: seeded rng (paperWorld rng(seed)) and Remotion time (frame / fps) only` });
  if (/antialias\s*:\s*false/.test(code) && !/SMAA|FXAA|TAA|msaa|samples\s*:\s*[1-9]/i.test(code)) out.push({ code: "PAPER_NO_AA", file, n: 1, finding: ["J1"], msg: "antialias:false and no SMAA / FXAA / MSAA pass: jagged edges and shimmer on thin cards — FIX: an AA pass in the lens chain (paperLightRig)" });
  return out;
}

export function lintToneMap(files) {
  const all = files.map(([, s]) => stripComments(s)).join("\n");
  const flat = /NoToneMapping/.test(all), filmic = /ACESFilmic|AgX|Neutral(ToneMapping)?|filmic_curve|toneCurve/.test(all);
  return flat && !filmic ? [{ code: "PAPER_NO_TONEMAP", file: "(engine)", n: 1, finding: ["E11"], msg: "the renderer runs NoToneMapping and no filmic curve is configured: milky blacks, clipped highlights — FIX: a filmic tone curve in look.json, applied by the lens chain" }] : [];
}

function engineFiles() {
  const dirs = [["src/core", (f) => /^paper.*\.tsx?$/.test(f)], ["src/lab/paperworld", (f) => /\.tsx?$/.test(f)]];
  return dirs.flatMap(([d, ok]) => fs.readdirSync(path.join(ROOT, d)).filter(ok).map((f) => [path.join(d, f).replace(/\\/g, "/"), fs.readFileSync(path.join(ROOT, d, f), "utf8")]));
}

function selfTest() {
  const cases = [
    ["hex colour in engine", "src/core/paperX.ts", 'const a = "#ff8800";', "PAPER_HARDCODED_LITERAL"],
    ["constant block", "src/core/paperX.ts", "export const TRAVEL = {\n  a: 1, b: 2,\n  c: 3, d: 4, e: 5,\n};", "PAPER_HARDCODED_LITERAL"],
    ["fixture hex allowed", "src/lab/paperworld/fixtureB.ts", 'const a = "#ff8800";', null],
    ["vendor hex allowed", "src/core/paperCraft3d.ts", 'const a = "#ff8800";', null],
    ["hex in a comment allowed", "src/core/paperX.ts", '// sky "#cfe0e8" was the old value', null],
    ["Math.random", "src/core/paperCraft2d.ts", "const r = Math.random();", "PAPER_NONDETERMINISTIC"],
    ["Date.now", "src/lab/paperworld/X.tsx", "const t = Date.now();", "PAPER_NONDETERMINISTIC"],
    ["no AA", "src/lab/paperworld/X.tsx", "gl={{ antialias: false }}", "PAPER_NO_AA"],
    ["AA pass present", "src/lab/paperworld/X.tsx", "gl={{ antialias: false }} new SMAAEffect()", null],
  ];
  let bad = 0;
  for (const [name, file, src, want] of cases) {
    const got = lintSource(file, src).map((i) => i.code);
    const ok = want ? got.includes(want) : got.length === 0;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(26)} want [${want ?? "none"}] got [${got.join(", ")}]`);
  }
  const tm = lintToneMap([["a", "renderer.toneMapping = THREE.NoToneMapping;"]]).length === 1 && lintToneMap([["a", "NoToneMapping; toneCurve: ACESFilmic"]]).length === 0;
  if (!tm) bad++;
  console.log(`${tm ? "ok  " : "FAIL"} tone map rule`);
  if (bad) { console.error(`[PAPER_LINT SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_LINT SELF-TEST PASS] ${cases.length + 1} cases`);
  process.exit(0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--self-test")) selfTest();
  const files = engineFiles();
  const issues = [...files.flatMap(([f, s]) => lintSource(f, s)), ...lintToneMap(files)];
  if (process.argv.includes("--json")) console.log(JSON.stringify(issues, null, 1));
  for (const i of issues) console.error(`[${i.code}] ${i.file}: ${i.msg} (findings ${i.finding.join(", ")})`);
  const byCode = issues.reduce((a, i) => ({ ...a, [i.code]: (a[i.code] ?? 0) + i.n }), {});
  if (issues.length) { console.error(`[PAPER_LINT FAIL] ${Object.entries(byCode).map(([k, v]) => `${k} x${v}`).join(", ")} in ${new Set(issues.map((i) => i.file)).size} file(s)`); process.exit(1); }
  console.log("[PAPER_LINT PASS] engine is data-driven, deterministic, anti-aliased, tone-mapped");
}
