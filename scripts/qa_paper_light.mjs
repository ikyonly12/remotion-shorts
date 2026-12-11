#!/usr/bin/env node
/**
 * qa_paper_light.mjs — phase 7 light/grade gate, T0 (no WebGL, no Chrome, no cloud job).
 *
 * Shades the REAL mood fixture (config/paper_light.json "fixture", default C) per probe frame with the CPU shade twin
 * (src/core/paperShade.ts: Lambert + hemisphere + key/rim/practicals with shadow rays + haze, then the renderer's own
 * exposure -> ACES -> PaperGradeEffect chain), maps the numbers to rendered-still numbers with the fitted calibration,
 * and judges them against the reference bench (config/paper_quality.json "bench"):
 *
 *   [PAPER_LIGHT_PALE]      set mean saturation outside 0.8-1.25 x bench (E2)
 *   [PAPER_LIGHT_MILKY]     set mean luma p5 above 1.5 x bench: milky blacks (E1)
 *   [PAPER_LIGHT_MOOD_SAT]  one probe's saturation outside its mood band (E2)
 *   [PAPER_LIGHT_MOOD_BLACK] one probe's p5 above its mood band (E1)
 *   [PAPER_LIGHT_CLIPPED]   p95 above the clip ceiling: blown highlights (E11)
 *   [PAPER_LIGHT_MUDDY]     p50 outside the mood band: the frame is mud or paper-white (E11)
 *   [PAPER_LIGHT_NO_RIM]    a mood's back.intensity below rim_min: PAPER_NO_RIM on every shot that uses it (E4)
 *   [PAPER_LIGHT_UNCOVERED] a gate mood is not used by any probe of the fixture (E1)
 *
 * DOF is printed (CoC p50/p90 from the LensBlur maths) but not judged: the twin is not calibrated for it.
 *
 *   node scripts/qa_paper_light.mjs                 gate (exit 1 on findings) + table
 *   node scripts/qa_paper_light.mjs --suggest       per failing mood: the smallest change to config/paper_moods.json
 *                                                   (lift_mul, contrast, sat_mul, fill.mul) that passes, as JSON
 *   node scripts/qa_paper_light.mjs --ppm DIR       also write the twin images (PPM, 4x) per probe, to eyeball
 *   node scripts/qa_paper_light.mjs --fx [--ppm DIR]  FX smoke test (config/paper_fx.json, src/core/paperFx.ts): every system
 *                                                   at weight 1 in one probe must build, show pieces in frame, move only on
 *                                                   the stop-motion steps ([PAPER_FX_MISSING|EMPTY|OFFFRAME|OFF_STEP|STILL]),
 *                                                   fire must light ([PAPER_FX_NO_LIGHT])
 *   node scripts/qa_paper_light.mjs --fit DIR --fixture A   re-fit the calibration from real stills named <probe>.png
 *   node scripts/qa_paper_light.mjs --self-test
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));
const has = (k) => process.argv.includes(k);
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };

/** twin number -> still number */
export const calibrate = (cal, metric, v) => (cal[metric] && typeof cal[metric] === "object" ? cal[metric].a * v + cal[metric].b : v);

export function bandFor(cfg, mood) {
  const d = cfg.per_mood.default, o = cfg.per_mood.overrides?.[mood] ?? {};
  return { ...d, ...Object.fromEntries(Object.entries(o).filter(([k]) => k !== "why")) };
}

/** Judge calibrated rows. rows: { probe, mood, sat, luma_p5, luma_p50, luma_p95 } (already calibrated). */
export function judge(rows, cfg, bench, moods) {
  const out = [];
  const F = (code, where, what, fix, finding) => out.push({ code, where, msg: `${where}: ${what} — FIX: ${fix} (findings ${finding.join(", ")})`, finding });
  const mean = (k) => rows.reduce((a, r) => a + r[k], 0) / Math.max(1, rows.length);
  for (const [code, r] of Object.entries(cfg.set)) {
    if (code.startsWith("_")) continue;
    const ratio = mean(r.metric) / bench[r.metric];
    if ((r.min_ratio != null && ratio < r.min_ratio) || (r.max_ratio != null && ratio > r.max_ratio))
      F(code, `fixture ${cfg.fixture} set mean`, `${r.metric} ${mean(r.metric).toFixed(1)} = ${ratio.toFixed(2)} x bench ${bench[r.metric]} (band ${r.min_ratio ?? "-"}..${r.max_ratio ?? "-"})`, r.fix, r.finding);
  }
  for (const r of rows) {
    const b = bandFor(cfg, r.mood), where = `${r.probe} (${r.mood})`;
    const sr = r.sat / bench.sat;
    if (sr < b.sat_ratio[0] || sr > b.sat_ratio[1]) F("PAPER_LIGHT_MOOD_SAT", where, `saturation ${r.sat.toFixed(0)} = ${sr.toFixed(2)} x bench (band ${b.sat_ratio.join("..")})`, `grade.sat_mul of mood ${r.mood} (qa_paper_light.mjs --suggest)`, ["E2"]);
    const br = r.luma_p5 / bench.luma_p5;
    if (br > b.luma_p5_max_ratio) F("PAPER_LIGHT_MOOD_BLACK", where, `luma p5 ${r.luma_p5.toFixed(0)} = ${br.toFixed(2)} x bench (max ${b.luma_p5_max_ratio})`, `grade.lift_mul / fill.mul / haze.density of mood ${r.mood}`, ["E1"]);
    if (r.luma_p95 > b.luma_p95_max) F("PAPER_LIGHT_CLIPPED", where, `luma p95 ${r.luma_p95.toFixed(0)} > ${b.luma_p95_max}`, `lower grade.exposure_mul or key.mul of mood ${r.mood}`, ["E11"]);
    if (r.luma_p50 < b.luma_p50_range[0] || r.luma_p50 > b.luma_p50_range[1]) F("PAPER_LIGHT_MUDDY", where, `luma p50 ${r.luma_p50.toFixed(0)} outside ${b.luma_p50_range.join("..")}`, `grade.exposure_mul of mood ${r.mood}`, ["E11"]);
  }
  for (const [id, m] of Object.entries(moods)) if ((m.back?.intensity ?? 0) < cfg.per_mood.rim_min && !m.silhouette)
    F("PAPER_LIGHT_NO_RIM", `mood ${id}`, `back.intensity ${m.back?.intensity ?? 0} < ${cfg.per_mood.rim_min}`, cfg.per_mood.rim_why, ["E4"]);
  const used = new Set(rows.map((r) => r.mood));
  for (const id of cfg.gate_moods) if (!used.has(id)) F("PAPER_LIGHT_UNCOVERED", `mood ${id}`, `no probe of fixture ${cfg.fixture} uses it`, `give a shot of the fixture mood "${id}"`, ["E1"]);
  return out;
}

function selfTest() {
  const cfg = J("config/paper_light.json");
  const bench = { sat: 100, luma_p5: 20 };
  const ok = [{ probe: "p1", mood: "hangat_kampung", sat: 100, luma_p5: 20, luma_p50: 100, luma_p95: 200 }, ...cfg.gate_moods.map((m, i) => ({ probe: `g${i}`, mood: m, sat: 95, luma_p5: 22, luma_p50: 100, luma_p95: 200 }))];
  const moods = { a: { back: { intensity: 1 } }, sil: { silhouette: true, back: { intensity: 0 } } };
  const t = [
    ["clean set passes", judge(ok, cfg, bench, moods).length === 0],
    ["pale set fires", judge(ok.map((r) => ({ ...r, sat: 50 })), cfg, bench, moods).some((f) => f.code === "PAPER_LIGHT_PALE")],
    ["milky set fires", judge(ok.map((r) => ({ ...r, luma_p5: 60 })), cfg, bench, moods).some((f) => f.code === "PAPER_LIGHT_MILKY")],
    ["one over-saturated probe fires", judge([...ok, { ...ok[0], sat: 200 }], cfg, bench, moods).some((f) => f.code === "PAPER_LIGHT_MOOD_SAT")],
    ["grief override allows cool", judge([...ok, { ...ok[0], mood: "duka", sat: 60 }], cfg, bench, moods).every((f) => f.code !== "PAPER_LIGHT_MOOD_SAT")],
    ["clipped fires", judge([...ok, { ...ok[0], luma_p95: 252 }], cfg, bench, moods).some((f) => f.code === "PAPER_LIGHT_CLIPPED")],
    ["mood without rim fires", judge(ok, cfg, bench, { b: { back: { intensity: 0 } } }).some((f) => f.code === "PAPER_LIGHT_NO_RIM")],
    ["silhouette mood needs no rim", judge(ok, cfg, bench, { sil: moods.sil }).length === 0],
    ["missing gate mood fires", judge(ok.slice(0, 2), cfg, bench, moods).some((f) => f.code === "PAPER_LIGHT_UNCOVERED")],
    ["calibration maps", Math.abs(calibrate({ sat: { a: 2, b: 1 } }, "sat", 3) - 7) < 1e-9],
  ];
  for (const [n, p] of t) console.log(`${p ? "ok  " : "FAIL"} ${n}`);
  const bad = t.filter(([, p]) => !p).length;
  console.log(bad ? `[PAPER_LIGHT SELFTEST FAIL] ${bad}` : `[PAPER_LIGHT SELFTEST PASS] ${t.length} cases`);
  process.exit(bad ? 1 : 0);
}

async function loadTwin() {
  const { installPaperCanvasStub, loadBundledPaperModule } = await import("./lib/paper_bundle.mjs");
  installPaperCanvasStub({ headlessGeom: true });
  return loadBundledPaperModule("src/lab/paperworld/shadeProbe.ts", { external: ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"] });
}

const STATS = ["sat", "luma_p5", "luma_p50", "luma_p95"];
const calRow = (cal, raw) => ({ ...raw, ...Object.fromEntries(STATS.map((k) => [k, calibrate(cal, k, raw[k])])) });

/** --suggest: per mood with findings, the cheapest knob change (config "tune") whose probes pass alone, and the set re-judged. */
async function suggest(mod, cfg, bench, moodsFile, rows) {
  const T = cfg.tune;
  // coarse search (2 x the config step, half-size twin); the printed prediction is re-checked by the normal gate run
  const steps = (k) => { const t = T[k]; const out = []; for (let v = t.range[0]; v <= t.range[1] + 1e-9; v += 2 * t.step) out.push(+v.toFixed(3)); return out; };
  const span = (k) => T[k].range[1] - T[k].range[0];
  const bad = new Set(judge(rows, cfg, bench, {}).filter((f) => f.code.startsWith("PAPER_LIGHT_MOOD") || f.code === "PAPER_LIGHT_CLIPPED" || f.code === "PAPER_LIGHT_MUDDY").map((f) => f.where.match(/\(([^)]+)\)/)?.[1]));
  // set-level failures: every mood may move
  if (judge(rows, cfg, bench, {}).some((f) => f.code === "PAPER_LIGHT_PALE" || f.code === "PAPER_LIGHT_MILKY")) for (const r of rows) bad.add(r.mood);
  const patch = {};
  for (const mood of bad) {
    if (!mood) continue;
    const m = moodsFile.moods[mood];
    const g = m.grade, cur = { lift: g.lift_mul ?? 1, contrast: g.contrast, sat: g.sat_mul };
    let best = null;
    for (const fs_ of T["fill.mul_scale"].options) {
      const shaded = mod.runShade(cfg.fixture, { keep: true, w: Math.round(cfg.grid[0] / 2), h: Math.round(cfg.grid[1] / 2), moodPatch: { [mood]: { fill: { mul: +(m.fill.mul * fs_).toFixed(3) } } } }).kept.filter((k) => k.mood === mood);
      for (const lift of steps("grade.lift_mul")) for (const contrast of steps("grade.contrast")) for (const sat of steps("grade.sat_mul")) {
        const cost = Math.abs(lift - cur.lift) / span("grade.lift_mul") + Math.abs(contrast - cur.contrast) / span("grade.contrast") + Math.abs(sat - cur.sat) / span("grade.sat_mul") + (1 - fs_) * 2;
        if (best && cost >= best.cost) continue;
        const pr = shaded.map((k) => {
          const gr = { ...k.grade, lift: k.lookLift * lift, contrast, sat: k.lookSat * sat };
          return calRow(cfg.calibration, { probe: k.probe, mood, ...mod.shadeStats(mod.regrade(k.res, { exposure: k.exposure, tone: "aces", grade: gr })) });
        });
        // the mood must pass alone AND pull the set toward the bench (target: its probes at <= 1.2 x bench blacks)
        const b = bandFor(cfg, mood);
        const tight = pr.every((r) => r.luma_p5 / bench.luma_p5 <= Math.min(b.luma_p5_max_ratio, 1.25) || r.luma_p5 <= 12);
        if (tight && judge(pr, { ...cfg, gate_moods: [] }, bench, {}).filter((f) => f.code !== "PAPER_LIGHT_PALE" && f.code !== "PAPER_LIGHT_MILKY").length === 0)
          best = { cost, fill_scale: fs_, lift, contrast, sat, pred: pr.map((r) => ({ probe: r.probe, sat: +r.sat.toFixed(0), p5: +r.luma_p5.toFixed(0), p50: +r.luma_p50.toFixed(0), p95: +r.luma_p95.toFixed(0) })) };
      }
    }
    if (!best) { console.log(`  ${mood}: no knob setting inside config "tune" passes — change its light (key/fill colours, haze) by hand`); continue; }
    patch[mood] = { grade: { lift_mul: best.lift, contrast: best.contrast, sat_mul: best.sat }, ...(best.fill_scale !== 1 ? { fill: { mul: +(m.fill.mul * best.fill_scale).toFixed(2) } } : {}) };
    console.log(`  ${mood}: ${JSON.stringify(patch[mood])} -> ${JSON.stringify(best.pred)}`);
  }
  console.log(`[PAPER_LIGHT SUGGEST] ${JSON.stringify(patch)}`);
  return patch;
}

async function fit(mod, dir, fixture) {
  const { execFileSync } = await import("node:child_process");
  const rows = mod.runShade(fixture, {}).rows;
  const py = `import sys,json,numpy as np\nfrom PIL import Image\nout={}\nfor p in json.loads(sys.argv[2]):\n  a=np.asarray(Image.open(sys.argv[1]+'/'+p+'.png').convert('RGB').resize((640,1138))).astype(float)\n  Y=0.299*a[...,0]+0.587*a[...,1]+0.114*a[...,2]\n  S=np.asarray(Image.fromarray(a.astype('uint8')).convert('HSV'))[...,1].astype(float)\n  out[p]={'sat':S.mean(),'luma_p5':np.percentile(Y,5),'luma_p50':np.median(Y),'luma_p95':np.percentile(Y,95)}\nprint(json.dumps(out))`;
  const real = JSON.parse(execFileSync("python3", ["-I", "-c", py, dir, JSON.stringify(rows.map((r) => r.probe))], { encoding: "utf8" }));
  const fitOut = {};
  for (const k of STATS) {
    const xs = rows.map((r) => r[k]), ys = rows.map((r) => real[r.probe][k]);
    const n = xs.length, mx = xs.reduce((a, b) => a + b) / n, my = ys.reduce((a, b) => a + b) / n;
    const a = xs.reduce((s, x, i) => s + (x - mx) * (ys[i] - my), 0) / xs.reduce((s, x) => s + (x - mx) ** 2, 0);
    fitOut[k] = { a: +a.toFixed(3), b: +(my - a * mx).toFixed(2) };
  }
  console.log(`[PAPER_LIGHT FIT] paste into config/paper_light.json calibration (check r first): ${JSON.stringify(fitOut)}`);
}

if (has("--self-test")) selfTest();
else {
  const cfg = J("config/paper_light.json");
  const q = J("config/paper_quality.json");
  const bench = J(q.bench).still;
  const moodsFile = J("config/paper_moods.json");
  const mod = await loadTwin();
  if (has("--fit")) { await fit(mod, arg("--fit"), arg("--fixture") ?? "A"); process.exit(0); }
  if (has("--fx")) {
    const fx = mod.runFx(cfg.fixture, cfg.fx_probe ?? "07_loop", { ppm: !!arg("--ppm"), w: cfg.grid[0], h: cfg.grid[1] });
    if (arg("--ppm")) { fs.mkdirSync(arg("--ppm"), { recursive: true }); for (const im of fx.images) fs.writeFileSync(path.join(arg("--ppm"), `${cfg.fixture}_${im.probe}.ppm`), im.ppm); }
    for (const r of fx.rows) console.log(`  ${JSON.stringify(r)}`);
    for (const f of fx.findings) console.error(`[${f.code}] ${f.msg}`);
    console.log(fx.findings.length ? `[PAPER_FX FAIL] ${fx.findings.length} finding(s)` : `[PAPER_FX PASS] ${fx.rows.length} systems at f${fx.frame} (mood ${fx.mood}): build, in frame, on the steps`);
    process.exit(fx.findings.length ? 1 : 0);
  }
  const r = mod.runShade(cfg.fixture, { w: cfg.grid[0], h: cfg.grid[1], ppm: !!arg("--ppm") });
  if (arg("--ppm")) { fs.mkdirSync(arg("--ppm"), { recursive: true }); for (const im of r.images) fs.writeFileSync(path.join(arg("--ppm"), `${cfg.fixture}_${im.probe}.ppm`), im.ppm); }
  const rows = r.rows.map((x) => calRow(cfg.calibration, x));
  console.log(`  ${"probe".padEnd(16)} ${"mood".padEnd(15)} ${"sat".padStart(5)} ${"p5".padStart(4)} ${"p50".padStart(4)} ${"p95".padStart(4)}  cocP50 cocP90  (calibrated to stills; bench sat ${bench.sat.toFixed(0)} p5 ${bench.luma_p5.toFixed(0)})`);
  for (const x of rows) console.log(`  ${x.probe.padEnd(16)} ${String(x.mood).padEnd(15)} ${x.sat.toFixed(0).padStart(5)} ${x.luma_p5.toFixed(0).padStart(4)} ${x.luma_p50.toFixed(0).padStart(4)} ${x.luma_p95.toFixed(0).padStart(4)}  ${String(x.coc_p50).padStart(6)} ${String(x.coc_p90).padStart(6)}`);
  if (has("--json")) console.log(JSON.stringify(rows));
  const found = judge(rows, cfg, bench, moodsFile.moods);
  if (has("--suggest")) await suggest(mod, cfg, bench, moodsFile, rows);
  for (const f of found) console.error(`[${f.code}] ${f.msg}`);
  console.log(found.length ? `[PAPER_LIGHT FAIL] ${found.length} finding(s)` : `[PAPER_LIGHT PASS] fixture ${cfg.fixture}: ${rows.length} probes, ${new Set(rows.map((x) => x.mood)).size} moods inside the bench bands (twin, calibrated)`);
  process.exit(found.length ? 1 : 0);
}
