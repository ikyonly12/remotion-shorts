#!/usr/bin/env node
/**
 * qa_paper_lint.mjs — static lint of the paper-world ENGINE (no WebGL; bundles only paperStylePack.ts for the schema rule). MASTER_PLAN phase 1 / 2.
 *   [PAPER_HARDCODED_LITERAL] a colour literal ("#rrggbb") or an UPPERCASE style-constant block in engine code: style
 *                             is DATA (Style Pack JSON), the engine stays generic so any LLM produces by writing data (J7)
 *   [PAPER_NONDETERMINISTIC]  Math.random / Date.now / new Date() in engine or lab code: shards must render the same
 *                             frame the same (L5)
 *   [PAPER_NO_AA]             a paper composition renders with antialias:false and no SMAA / FXAA pass (J1)
 *   [PAPER_STYLE_SCHEMA]      a config/paper_style_<id>.json pack breaks the schema (bad hex, dropped key the engine reads,
 *                             missing group / cast sheet, non-numeric travel number, unregistered pack) — validateStylePack
 *   [PAPER_NO_TONEMAP]        the renderer uses NoToneMapping and no filmic curve is configured (E11)
 * The literal rule covers the engine (src/core/paper*.ts); lab fixtures are test content. Vendored files (header
 * "vendored" / paperCraft*.ts) are exempt from the literal rule (kept byte-close to upstream),
 * never from determinism. Usage: node scripts/qa_paper_lint.mjs [--json] [--all-phases] | --self-test
 * Verdict: later-phase findings print as TODO (scripts/lib/paper_phase.mjs); --all-phases = every issue blocks.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadBundledPaperModule } from "./lib/paper_bundle.mjs";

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
  // GLSL sine hash (fract(sin(x) * 43758...)): sin() of a large argument is backend-precision, so the pattern moves
  // between GL backends (stills vs video, or a faster render backend) — Math.sin on the CPU is fine
  if (/(?<!Math\.)\bsin\s*\([^;`]*?\)\s*\*\s*4375\d/.test(code)) out.push({ code: "PAPER_GPU_SIN_HASH", file, n: 1, finding: ["J4"], msg: "a GLSL sin() hash (fract(sin(x) * 43758.5453)): its pattern differs per GL backend (SwiftShader vs Mesa), so stills and video / a faster backend disagree — FIX: a sine-free hash (Hoskins: fract(p * 0.1031), dot(p, p.yzx + 33.33)), same in the CPU twin" });
  if (/antialias\s*:\s*false/.test(code) && !/SMAA|FXAA|TAA|msaa|(multi)?sampl(es|ing)\s*:\s*[1-9]/i.test(code)) out.push({ code: "PAPER_NO_AA", file, n: 1, finding: ["J1"], msg: "antialias:false and no SMAA / FXAA / MSAA pass: jagged edges and shimmer on thin cards — FIX: an AA pass in the lens chain (paperLightRig)" });
  return out;
}

export function lintToneMap(files) {
  const all = files.map(([, s]) => stripComments(s)).join("\n");
  const flat = /NoToneMapping/.test(all), filmic = /ACESFilmic|ACES_FILMIC|AgX|AGX|Neutral(ToneMapping)?|filmic_curve|toneCurve/.test(all);
  return flat && !filmic ? [{ code: "PAPER_NO_TONEMAP", file: "(engine)", n: 1, finding: ["E11"], msg: "the renderer runs NoToneMapping and no filmic curve is configured: milky blacks, clipped highlights — FIX: a filmic tone curve in look.json, applied by the lens chain" }] : [];
}

function engineFiles() {
  const dirs = [["src/core", (f) => /^paper.*\.tsx?$/.test(f)], ["src/lab/paperworld", (f) => /\.tsx?$/.test(f)]];
  return dirs.flatMap(([d, ok]) => fs.readdirSync(path.join(ROOT, d)).filter(ok).map((f) => [path.join(d, f).replace(/\\/g, "/"), fs.readFileSync(path.join(ROOT, d, f), "utf8")]));
}

/** [PAPER_STYLE_SCHEMA]: every config/paper_style_<id>.json validated by the engine's own validator
 * (src/core/paperStylePack.ts validateStylePack, cached esbuild bundle — one rule, not a copy). */
async function styleValidator() {
  return loadBundledPaperModule("src/core/paperStylePack.ts");
}
export async function lintStylePacks(mod) {
  const files = fs.readdirSync(path.join(ROOT, "config")).filter((f) => /^paper_style_[a-z0-9_]+\.json$/.test(f));
  if (!files.length) return [{ code: "PAPER_STYLE_SCHEMA", file: "config/", n: 1, finding: ["J7"], msg: "no config/paper_style_<id>.json pack" }];
  return files.flatMap((f) => {
    let doc;
    try { doc = JSON.parse(fs.readFileSync(path.join(ROOT, "config", f), "utf8")); } catch (e) { return [{ code: "PAPER_STYLE_SCHEMA", file: `config/${f}`, n: 1, finding: ["J7"], msg: `not JSON: ${e.message}` }]; }
    const issues = mod.validateStylePack(doc);
    const id = f.replace(/^paper_style_|\.json$/g, "");
    if (doc.style_id !== id) issues.push({ path: "style_id", msg: `"${doc.style_id}" must equal the file id "${id}"` });
    if (!(id in mod.STYLE_PACKS)) issues.push({ path: "", msg: `pack not registered in STYLE_PACKS (src/core/paperStylePack.ts) — the engine cannot load it` });
    return issues.map((i) => ({ code: "PAPER_STYLE_SCHEMA", file: `config/${f}`, n: 1, finding: ["J7"], msg: `${i.path}: ${i.msg}` }));
  });
}

async function selfTest() {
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
    ["composer MSAA counts", "src/lab/paperworld/X.tsx", "gl={{ antialias: false }} new EffectComposer(gl, { multisampling: 4 })", null],
    ["GLSL sin hash", "src/core/paperX.ts", "const G = `float h(float x) { return fract(sin(x * 127.1) * 43758.5453); }`;", "PAPER_GPU_SIN_HASH"],
    ["CPU sin hash allowed", "src/core/paperX.ts", "const h = (x) => fr(Math.sin(x * 127.1) * 43758.5453);", null],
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
  // [PAPER_STYLE_SCHEMA]: break a copy of the real pack one way per case
  const mod = await styleValidator();
  const pack = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_style_nusantara.json"), "utf8"));
  const mut = (f) => { const d = structuredClone(pack); f(d); return d; };
  const sc = [
    ["real pack clean", pack, false],
    ["bad hex", mut((d) => { d.palette.atmos.coin = "#f5c54"; }), true],
    ["named colour", mut((d) => { d.palette.paper.white = "white"; }), true],
    ["empty colour list", mut((d) => { d.palette.atmos.leaves = []; }), true],
    ["dropped key", mut((d) => { delete d.palette.landmarks.honai; }), true],
    ["missing group", mut((d) => { delete d.palette.ink; }), true],
    ["missing cast", mut((d) => { delete d.cast.kirana; }), true],
    ["cast bad hex", mut((d) => { d.cast.kirana.skin = "#e7b4"; }), true],
    ["travel not number", mut((d) => { d.travel.fov = "28"; }), true],
    ["subject band order", mut((d) => { d.travel.subject_band = [0.15, 0.1]; }), true],
    ["extra key allowed", mut((d) => { d.palette.atmos.snow = "#ffffff"; }), false],
  ];
  for (const [name, doc, want] of sc) {
    const got = mod.validateStylePack(doc).length > 0;
    if (got !== want) bad++;
    console.log(`${got === want ? "ok  " : "FAIL"} style ${name.padEnd(20)} want ${want ? "[PAPER_STYLE_SCHEMA]" : "clean"} got ${got ? "[PAPER_STYLE_SCHEMA]" : "clean"}`);
  }
  if (bad) { console.error(`[PAPER_LINT SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_LINT SELF-TEST PASS] ${cases.length + 1 + sc.length} cases`);
  process.exit(0);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--self-test")) await selfTest();
  const files = engineFiles();
  const issues = [...files.flatMap(([f, s]) => lintSource(f, s)), ...lintToneMap(files), ...(await lintStylePacks(await styleValidator()))];
  if (process.argv.includes("--json")) console.log(JSON.stringify(issues, null, 1));
  if (!process.argv.includes("--all-phases")) {
    // phase verdict (scripts/lib/paper_phase.mjs): later-phase findings (e.g. J1 AA, E11 tone map = phase 7) are TODO
    const { loadPhaseConfig, phaseVerdict, reportVerdict } = await import("./lib/paper_phase.mjs");
    const pc = loadPhaseConfig(ROOT);
    const v = phaseVerdict(issues.map((i) => ({ ...i, msg: `${i.file}: ${i.msg} (findings ${i.finding.join(", ")})` })), pc);
    process.exit(reportVerdict("PAPER_LINT", v, pc));
  }
  for (const i of issues) console.error(`[${i.code}] ${i.file}: ${i.msg} (findings ${i.finding.join(", ")})`);
  const byCode = issues.reduce((a, i) => ({ ...a, [i.code]: (a[i.code] ?? 0) + i.n }), {});
  if (issues.length) { console.error(`[PAPER_LINT FAIL] ${Object.entries(byCode).map(([k, v]) => `${k} x${v}`).join(", ")} in ${new Set(issues.map((i) => i.file)).size} file(s)`); process.exit(1); }
  console.log("[PAPER_LINT PASS] engine is data-driven, deterministic, anti-aliased, tone-mapped");
}
