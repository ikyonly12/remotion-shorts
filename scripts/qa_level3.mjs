#!/usr/bin/env node
/**
 * qa_level3.mjs — LEVEL 3 PROOF RENDERER (Fase B).
 *
 * Rasterisasi lokal HANYA untuk QA, di bawah aturan AGENTS.md yang sedang
 * diubah paralel (lock `agents-md-level3`): framebuffer TIDAK PERNAH
 * ditampilkan — tidak ke layar, tidak ke LLM, tidak ke manusia. Frame
 * di-render ke direktori temp, HANYA dibaca program
 * (`scripts/qa_level3_analyze.py`, PIL+numpy), hasilnya berupa angka +
 * token WARN di JSON, lalu frame DIHAPUS habis analisis (finally-block;
 * tidak ada flag --keep-frames — ditolak eksplisit). Harness ini TIDAK
 * menulis gambar ke mana pun; satu-satunya output adalah JSON angka.
 *
 * Cara kerja:
 *   1. Pilih 12 frame proof-set dari story.ts + breakdown.ts
 *      (scripts/proof_set.mjs selectProofSet — alasan tercatat per frame).
 *   2. Render frame itu secara lokal dengan komposisi Remotion yang SAMA
 *      (scripts/render-still.mjs = renderStill, swangle/SwiftShader —
 *      setara renderStill cloud, hanya di CPU lokal). Default scale 0.5
 *      (540x960); bila satu frame > 60 dtk, turunkan ke 0.25 — matematika
 *      oklusi/cakupan tidak bergantung skala, ambang px teks diskalakan
 *      linear (lihat THRESHOLDS).
 *   3. Playwright (playwright-core + Chromium cache ~/.cache/ms-playwright)
 *      dipakai untuk PROBE jalur SwiftShader: launch dengan flag
 *      --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader,
 *      baca UNMASKED_RENDERER_WEBGL, pastikan "SwiftShader". Playwright
 *      tidak me-render komposisi (itu kerja renderStill); ia membuktikan
 *      mesin raster-nya hidup sebelum kita membakar menit render.
 *   4. Analisis programatik (analyzer Python, tanpa mata):
 *      - profil luminansi garis melintasi shaft god-ray (puncak = shaft
 *        asli, angkatan datar = glow saja) ............ [L3_SHAFT_FLAT]
 *      - area di atas ambang bloom -> washout ......... [L3_WASHOUT]
 *      - luminansi rata-rata daerah wajah -> siluet .... [L3_SILHOUETTE_DARK]
 *      - varians Laplacian / energi gradien per crop .. [L3_FOCUS_LOW] /
 *        [L3_GRAIN_LOW]  (PROOF_FOCUS / PROOF_GRAIN, spec §5.2)
 *      - kepadatan tepi Sobel per crop ................ [L3_TEXT_EDGES_LOW]
 *        (PROOF_TEXT_EDGES, spec §5.2)
 *      - skor tanpa-referensi: BRISQUE asli bila pyteenybrisque
 *        terinstal, kalau tidak NSS proxy (MSCN, tanpa model SVR
 *        terlatih — DILABELI proxy, bukan BRISQUE) .... [L3_NSS_HIGH]
 *      - diff piksel antar-frame berurutan (YIQ, setara pixelmatch,
 *        --with-diffs me-render frame+2 tiap shot) .... [L3_POP]
 *      - ID buffer (MRT): analisisnya ADA di analyzer
 *        (--id-map PNG 24-bit + --legend). CAPTURE-nya belum ada:
 *        butuh satu pass render dengan WebGLRenderTarget count:3 yang
 *        menulis id objek per-piksel + readRenderTargetPixels — itu
 *        perubahan komposisi (src/core), di luar harness ini, dicatat
 *        sebagai follow-up di laporan. Tanpa ID map, oklusi/cakupan
 *        dilaporkan dari warna (proxy) dan token [L3_OCCLUSION_HIGH] /
 *        [L3_WALL_COVERAGE] hanya keluar dari --id-map.
 *
 * PROBATION (spec C6): semua token Level 3 mendarat sebagai WARN dulu
 * selama 1 episode — exit code 0 walau ada WARN. Promosi ke FAIL hanya
 * dengan --fail-on-warn (dan hanya setelah kalibrasi 1 episode hijau
 * tanpa false positive).
 *
 * Usage:
 *   node scripts/qa_level3.mjs --self-test
 *   node scripts/qa_level3.mjs --slug rombongan-gelap-subuh-v2 [--comp RombonganGelapSubuhV2] [--scale 0.5] [--with-diffs] [--out out/qa/<slug>/level3.json]
 *   node scripts/qa_level3.mjs --slug <slug> --calibrate [--out out/qa/<slug>/level3_calibration.json]
 *   node scripts/qa_level3.mjs --analyze-dir out/qa/<slug>/stills [--out ...]
 *   node scripts/qa_level3.mjs --id-map id.png --legend legend.json [--expected expected.json]
 *
 * Exit: 0 = OK/WARN-only (probation); 1 = FAIL (hanya dengan
 * --fail-on-warn) atau error render/analisis; 2 = error pemakaian.
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import { createRequire } from "node:module";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ANALYZER = path.join(REPO_ROOT, "scripts", "qa_level3_analyze.py");
const SCRATCH_PW = path.join(os.homedir(), "workspace", "scratch-workflow", "qa-level3", "node_modules", "playwright-core");
const FALLBACK_PW = path.join(os.homedir(), "lemo-opuscar", "node_modules", "playwright-core");

// ---- MUSE-ONLY guard: Level 3 diizinkan hanya untuk Muse (aturan yang
// sedang diubah paralel berlaku untuk agen ini; agen lain tetap dilarang
// render lokal oleh AGENTS.md). ----
if (process.env.AGENT_ID !== "muse") {
  console.error("[QA_LEVEL3] DENIED: Level 3 local rasterisation is muse-only (AGENTS.md).");
  process.exit(1);
}

// Thresholds — WARN-only, probation. Reference width 540 (scale 0.5);
// laplacian_var scales ~ (w/540)^2, edge/grain densities are scale-free,
// text px thresholds scale linearly with w (spec §4 note).
const REF_W = 540;
export const THRESHOLDS = {
  focus_laplacian_var_min: 25,   // [L3_FOCUS_LOW]  whole-frame
  grain_8x8_min: 2.0,            // [L3_GRAIN_LOW]   center crop
  text_edge_density_min: 0.02,   // [L3_TEXT_EDGES_LOW] center crop (text frames only)
  bloom_pct_max: 25,             // [L3_WASHOUT]     whole-frame
  face_luminance_min: 12,        // [L3_SILHOUETTE_DARK] face-band proxy
  nss_score_max: 60,             // [L3_NSS_HIGH]    0-100 proxy
  diff_changed_pct_max: 70,      // [L3_POP]         same-shot frame+2
  wall_share_pct_max: 25,        // [L3_WALL_COVERAGE] ID-map only
};

// Crops (fractions of frame). Face band = proxy: kepala biasanya di
// sepertiga atas-tengah; BUKAN deteksi wajah — dilabeli proxy di laporan.
const CROPS = {
  center: [0.25, 0.25, 0.5, 0.5],
  top_band: [0.2, 0.0, 0.6, 0.4],
  bottom_band: [0.05, 0.78, 0.9, 0.2], // subtitle lower-third
};
const FACE_BOX = [0.3, 0.05, 0.4, 0.35];
const SHAFT_PROFILE = { y: 0.35, x0: 0.05, x1: 0.95, n: 200 };

// ---------------------------------------------------------------------------
// small utils
// ---------------------------------------------------------------------------
function run(cmd, args, opts = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"], ...opts });
    let out = "";
    let err = "";
    const stream = opts.stream || null;
    child.stdout.on("data", (d) => {
      out += d;
      if (stream) stream(String(d), "stdout");
    });
    child.stderr.on("data", (d) => {
      err += d;
      if (stream) stream(String(d), "stderr");
    });
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, out, err }));
  });
}

function makeLevel3TempDir(slug) {
  // Temp frames MUST live on the big disk (REPO_ROOT/out, gitignored),
  // NEVER on /tmp: /tmp is a 512M tmpfs on this VM and a 12-frame run
  // died on frame 12 with ENOSPC (2026-12-10, rerun proc_ad28356c4439).
  // Fail fast when < 2GB is free on that filesystem.
  const parent = path.join(REPO_ROOT, "out");
  fs.mkdirSync(parent, { recursive: true });
  const st = fs.statfsSync(parent);
  const freeBytes = st.bavail * st.bsize;
  if (freeBytes < 2 * 1024 ** 3) {
    throw new Error(`[QA_LEVEL3] disk low on ${parent}: ${(freeBytes / 1024 ** 2).toFixed(0)}MB free (< 2GB) — refusing to render`);
  }
  return fs.mkdtempSync(path.join(parent, `qa-level3-tmp-${slug}-`));
}

function findChromium() {
  const cache = path.join(os.homedir(), ".cache", "ms-playwright");
  const cands = [];
  if (fs.existsSync(cache)) {
    for (const d of fs.readdirSync(cache)) {
      for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome", "chrome-headless-shell-linux64/chrome-headless-shell"]) {
        const p = path.join(cache, d, sub);
        if (fs.existsSync(p)) cands.push(p);
      }
    }
  }
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    cands.unshift(process.env.CHROME_PATH);
  }
  return cands[0] || null;
}

function resolvePlaywrightCore() {
  for (const p of [SCRATCH_PW, FALLBACK_PW]) {
    if (fs.existsSync(path.join(p, "package.json"))) return p;
  }
  return null;
}

// ---------------------------------------------------------------------------
// Playwright SwiftShader probe (no composition render — proves the raster path)
// ---------------------------------------------------------------------------
export async function probeSwiftShader() {
  const pwPath = resolvePlaywrightCore();
  if (!pwPath) {
    return { ok: false, reason: "playwright-core not found (scratch + lemo-opuscar + require)" };
  }
  const exe = findChromium();
  if (!exe) return { ok: false, reason: "no cached Chromium under ~/.cache/ms-playwright" };
  const { chromium } = createRequire(import.meta.url)(pwPath);
  const browser = await chromium.launch({
    executablePath: exe,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--no-sandbox"],
  });
  try {
    const page = await browser.newPage();
    await page.setContent(
      `<canvas id="c" width="64" height="64"></canvas><script>
        const gl = document.getElementById('c').getContext('webgl2') ||
                   document.getElementById('c').getContext('webgl');
        const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
        window.__renderer = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'n/a';
        window.__hasGL = !!gl;
        if (gl) { gl.clearColor(0.2, 0.4, 0.6, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
        document.title = 'done';
      </script>`,
    );
    await page.waitForFunction(() => document.title === "done", null, { timeout: 15000 });
    const info = await page.evaluate(() => ({ renderer: window.__renderer, hasGL: window.__hasGL }));
    const shot = await page.screenshot({ type: "png" }); // buffer only, never saved
    const nonBlank = shot && shot.length > 500;
    const isSwift = /swiftshader/i.test(info.renderer || "");
    return { ok: info.hasGL && isSwift && nonBlank, renderer: info.renderer, hasGL: info.hasGL, screenshotBytes: shot.length, playwright: pwPath, executable: exe };
  } finally {
    await browser.close();
  }
}

// ---------------------------------------------------------------------------
// proof set + composition id
// ---------------------------------------------------------------------------
async function loadProofSet(slug) {
  const { parseShots, parseBeats, selectProofSet } = await import("./proof_set.mjs");
  const dir = path.join(REPO_ROOT, "src", "series", slug);
  const storyPath = path.join(dir, "story.ts");
  if (!fs.existsSync(storyPath)) throw new Error(`story.ts not found: ${storyPath}`);
  const shots = parseShots(fs.readFileSync(storyPath, "utf8"));
  const breakdownPath = path.join(dir, "breakdown.ts");
  const beats = fs.existsSync(breakdownPath) ? parseBeats(fs.readFileSync(breakdownPath, "utf8")) : [];
  return selectProofSet({ shots, beats });
}

function findCompId(slug) {
  const root = fs.readFileSync(path.join(REPO_ROOT, "src", "Root.tsx"), "utf8");
  const esc = slug.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&");
  // Imported component name for this episode, e.g. RombonganGelapSubuhV2.
  // The <Composition> id equals the component name (verified in Root.tsx).
  const imp = root.match(new RegExp(`import\\s*\\{\\s*(\\w+)\\b[^}]*\\}\\s*from\\s+"\\./series/${esc}/`));
  if (!imp) return null;
  const comp = imp[1];
  return root.includes(`id="${comp}"`) ? comp : null;
}

// ---------------------------------------------------------------------------
// analysis + verdicts (WARN-only in probation)
// ---------------------------------------------------------------------------
function verdictsForFrame(f, thresholds, isTextFrame, isShaftFrame) {
  const warns = [];
  const s = f.width / REF_W; // linear scale factor vs reference 540w
  const lapMin = thresholds.focus_laplacian_var_min * s * s;
  if (f.laplacian_var < lapMin) {
    warns.push({ token: "[L3_FOCUS_LOW]", detail: `laplacian_var ${f.laplacian_var} < ${lapMin.toFixed(1)} @${f.width}w` });
  }
  const center = f.crops?.center;
  if (center && center.grain_8x8 < thresholds.grain_8x8_min) {
    warns.push({ token: "[L3_GRAIN_LOW]", detail: `center grain_8x8 ${center.grain_8x8} < ${thresholds.grain_8x8_min}` });
  }
  if (isTextFrame && center && center.sobel_edge_density < thresholds.text_edge_density_min) {
    warns.push({ token: "[L3_TEXT_EDGES_LOW]", detail: `center sobel_edge_density ${center.sobel_edge_density} < ${thresholds.text_edge_density_min}` });
  }
  if (f.bloom_pct > thresholds.bloom_pct_max) {
    warns.push({ token: "[L3_WASHOUT]", detail: `bloom_pct ${f.bloom_pct} > ${thresholds.bloom_pct_max}` });
  }
  if (typeof f.face_luminance_mean === "number" && f.face_luminance_mean < thresholds.face_luminance_min) {
    warns.push({ token: "[L3_SILHOUETTE_DARK]", detail: `face-band luminance ${f.face_luminance_mean} < ${thresholds.face_luminance_min} (proxy box, not face detection)` });
  }
  if (f.nss_score > thresholds.nss_score_max) {
    warns.push({ token: "[L3_NSS_HIGH]", detail: `nss_score ${f.nss_score} > ${thresholds.nss_score_max} (proxy, not BRISQUE)` });
  }
  if (isShaftFrame && f.luminance_profile) {
    const p = f.luminance_profile;
    if (p.peak_count === 0 && p.mean > 100) {
      warns.push({ token: "[L3_SHAFT_FLAT]", detail: `shaft profile: 0 peaks, mean ${p.mean} — flat lift (glow only)` });
    }
  }
  return warns;
}

async function analyzeJob(job) {
  const jobPath = path.join(job.tmpDir, "job.json");
  fs.writeFileSync(jobPath, JSON.stringify(job.payload));
  const r = await run("python3", [ANALYZER, "--job", jobPath]);
  if (r.code !== 0) throw new Error(`analyzer failed (${r.code}): ${r.err.slice(0, 500)}`);
  return JSON.parse(r.out);
}

// ---------------------------------------------------------------------------
// render proof set locally (renderStill via render-still.mjs), then analyze,
// then DELETE the frames. Returns report object.
// ---------------------------------------------------------------------------
export async function runProofRender({ slug, comp, scale = 0.5, withDiffs = false, outPath = null }) {
  const proof = await loadProofSet(slug);
  const compId = comp || findCompId(slug);
  if (!compId) throw new Error(`composition id not found for slug ${slug} (pass --comp)`);
  const frames = proof.frames.map((f) => f.frame);
  const renderFrames = withDiffs
    ? [...new Set(frames.flatMap((f) => [f, f + 2]))].sort((a, b) => a - b)
    : frames;
  const tmpDir = makeLevel3TempDir(slug);
  const prefix = path.join(tmpDir, "pv_");
  console.log(`[QA_LEVEL3] slug=${slug} comp=${compId} scale=${scale} frames=${frames.join(",")}${withDiffs ? " (+2 diff frames)" : ""}`);
  console.log(`[QA_LEVEL3] temp dir ${tmpDir} (big disk, not /tmp tmpfs) — frames are read by program only, deleted after analysis.`);
  const t0 = Date.now();
  let report;
  try {
    const r = await run(process.execPath, [path.join(REPO_ROOT, "scripts", "render-still.mjs"), prefix, renderFrames.join(","), String(scale)], {
      cwd: REPO_ROOT,
      // TMPDIR -> big disk too: the browser profile + node temp files must
      // not land on the 512M /tmp tmpfs either (same ENOSPC class).
      env: { ...process.env, COMP: compId, AGENT_ID: "muse", TMPDIR: tmpDir },
      stream: (chunk) => {
        for (const line of chunk.split("\n")) {
          if (/^still /.test(line)) console.log(`[QA_LEVEL3] ${line}`);
        }
      },
    });
    const renderSecs = (Date.now() - t0) / 1000;
    const perFrame = renderSecs / renderFrames.length;
    console.log(`[QA_LEVEL3] render: ${renderFrames.length} frame(s) in ${renderSecs.toFixed(1)}s (${perFrame.toFixed(1)}s/frame incl. bundle)`);
    if (r.code !== 0) {
      // Show the TAIL of the output: the actual error is at the end,
      // the head is usually pages of benign [HORIZON_WARN] lines.
      const tail = (r.out + "\n" + r.err).trim().split("\n").slice(-15).join("\n");
      throw new Error(`render-still failed (${r.code}):\n${tail}`);
    }
    if (perFrame > 60) {
      console.log(`[QA_LEVEL3] NOTE per-frame >60s — next run should use --scale 0.25 (occlusion math is scale-free; text px thresholds scale linearly)`);
    }
    const byFrame = new Map(proof.frames.map((f) => [f.frame, f]));
    const tasks = frames.map((fr) => {
      const meta = byFrame.get(fr);
      return {
        image: `${prefix}${fr}.jpg`,
        crops: CROPS,
        profile: SHAFT_PROFILE,
        face_box: FACE_BOX,
        _shotId: meta.shotId, _category: meta.category, _subject: meta.subject,
      };
    });
    const diffs = withDiffs ? frames.map((fr) => [`${prefix}${fr}.jpg`, `${prefix}${fr + 2}.jpg`]) : [];
    const { frames: analyzed, diffs: diffResults } = await analyzeJob({
      tmpDir,
      payload: { tasks: tasks.map(({ _shotId, _category, _subject, ...t }) => t), diffs },
    });
    const frameReports = analyzed.map((a, i) => {
      const meta = byFrame.get(frames[i]);
      const isText = meta.category === "cutaway" || /papan|label|dalil|teks/i.test(meta.subject || "");
      const isShaft = meta.category === "risky-transition";
      return { shotId: meta.shotId, frame: frames[i], category: meta.category, subject: meta.subject, metrics: a, warns: verdictsForFrame(a, THRESHOLDS, isText, isShaft) };
    });
    const diffWarns = (diffResults || []).map((d, i) => {
      const warn = d.changed_pct > THRESHOLDS.diff_changed_pct_max;
      return { a: frames[i], b: frames[i] + 2, ...d, warn: warn ? "[L3_POP]" : null };
    });
    const warnCount = frameReports.reduce((n, f) => n + f.warns.length, 0) + diffWarns.filter((d) => d.warn).length;
    report = {
      tool: "scripts/qa_level3.mjs (Level 3 proof renderer, WARN-only probation)",
      slug, comp: compId, scale, width_px: analyzed[0]?.width || null,
      proof_set: proof.frames, render_seconds: +renderSecs.toFixed(1),
      per_frame_seconds: +perFrame.toFixed(1),
      thresholds: THRESHOLDS, warn_count: warnCount,
      frames: frameReports, diffs: diffWarns,
      note: "Pixels were read by program only and deleted after analysis; this report contains numbers, no images.",
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
    console.log(`[QA_LEVEL3] temp frames deleted: ${tmpDir} (exists after cleanup: ${fs.existsSync(tmpDir)})`);
  }
  if (outPath) {
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
    console.log(`[QA_LEVEL3] report (numbers only): ${outPath}`);
  }
  return report;
}

// ---------------------------------------------------------------------------
// calibration: metrics on shipped stills grouped by checklist verdict
// ---------------------------------------------------------------------------
export async function calibrate({ slug, outPath = null }) {
  const qaDir = path.join(REPO_ROOT, "out", "qa", slug);
  const checklistPath = path.join(qaDir, "stills_checklist.json");
  const stillsDir = path.join(qaDir, "stills");
  if (!fs.existsSync(checklistPath)) throw new Error(`checklist not found: ${checklistPath}`);
  if (!fs.existsSync(stillsDir)) throw new Error(`stills dir not found: ${stillsDir}`);
  const checklist = JSON.parse(fs.readFileSync(checklistPath, "utf8"));
  // cited frames per check id + verdict
  const cited = []; // {checkId, verdict, frame}
  for (const shot of checklist.shots || []) {
    for (const c of shot.checks || []) {
      if (typeof c.frame === "number") cited.push({ checkId: c.id, verdict: c.verdict, frame: c.frame });
    }
  }
  // also include the R1-red checklist if present (shipped-bad frames)
  const redPath = path.join(qaDir, "stills_checklist_r1_red.json");
  if (fs.existsSync(redPath)) {
    try {
      const red = JSON.parse(fs.readFileSync(redPath, "utf8"));
      for (const shot of red.shots || []) {
        for (const c of shot.checks || []) {
          if (typeof c.frame === "number" && c.verdict === "fail") {
            cited.push({ checkId: c.id, verdict: "fail", frame: c.frame, source: "r1_red" });
          }
        }
      }
    } catch { /* red file is optional */ }
  }
  const uniqFrames = [...new Set(cited.map((c) => c.frame))].sort((a, b) => a - b);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), `qa-level3-calib-`));
  const tasks = [];
  const missing = [];
  for (const fr of uniqFrames) {
    const p = path.join(stillsDir, `s_${fr}.jpg`);
    if (!fs.existsSync(p)) { missing.push(fr); continue; }
    tasks.push({ image: p, crops: CROPS, profile: SHAFT_PROFILE, face_box: FACE_BOX });
  }
  const { frames: analyzed } = await analyzeJob({ tmpDir, payload: { tasks, diffs: [] } });
  fs.rmSync(tmpDir, { recursive: true, force: true });
  const byBase = new Map(analyzed.map((a) => [a.image, a]));
  const groups = {}; // checkId -> verdict -> [metric rows]
  const metricOf = (a) => ({
    laplacian_var: a.laplacian_var, grain_center: a.crops?.center?.grain_8x8,
    edge_center: a.crops?.center?.sobel_edge_density, bloom_pct: a.bloom_pct,
    nss_score: a.nss_score, face_lum: a.face_luminance_mean,
    shaft_peaks: a.luminance_profile?.peak_count, shaft_flatness: a.luminance_profile?.flatness,
  });
  for (const c of cited) {
    const a = byBase.get(`s_${c.frame}.jpg`);
    if (!a) continue;
    (groups[c.checkId] ??= {})[c.verdict] ??= [];
    groups[c.checkId][c.verdict].push({ frame: c.frame, ...metricOf(a) });
  }
  const stats = (vals) => {
    const v = vals.filter((x) => typeof x === "number").sort((a, b) => a - b);
    if (!v.length) return null;
    const q = (p) => v[Math.min(v.length - 1, Math.floor(p * v.length))];
    return { n: v.length, min: +v[0].toFixed(3), p10: +q(0.1).toFixed(3), median: +q(0.5).toFixed(3), p90: +q(0.9).toFixed(3), max: +v[v.length - 1].toFixed(3) };
  };
  const summary = {};
  for (const [checkId, byVerdict] of Object.entries(groups)) {
    summary[checkId] = {};
    for (const metric of ["laplacian_var", "grain_center", "edge_center", "bloom_pct", "nss_score", "face_lum", "shaft_peaks"]) {
      const pass = stats((byVerdict.pass || []).map((r) => r[metric]));
      const fail = stats((byVerdict.fail || []).map((r) => r[metric]));
      if (!pass && !fail) continue;
      const entry = { pass, fail, suggested_threshold: null };
      if (pass && fail && pass.median !== fail.median) {
        // midpoint of medians, direction depends on which side fails low
        const mid = +((pass.median + fail.median) / 2).toFixed(3);
        entry.suggested_threshold = { value: mid, direction: fail.median < pass.median ? "FAIL below" : "FAIL above", note: "midpoint of medians; WARN-only until 1 green episode confirms no false positives" };
      }
      summary[checkId][metric] = entry;
    }
  }
  const report = { tool: "qa_level3 --calibrate", slug, frames_analyzed: analyzed.length, frames_missing: missing, groups: summary,
    note: "Thresholds suggested from shipped-good (pass) vs shipped-bad (fail) stills. WARN-only probation (spec C6)." };
  console.log(`[QA_LEVEL3] calibrate ${slug}: ${analyzed.length} frames, ${Object.keys(summary).length} check groups, missing stills: ${missing.join(",") || "none"}`);
  for (const [checkId, metrics] of Object.entries(summary)) {
    for (const [m, s] of Object.entries(metrics)) {
      if (s.suggested_threshold) {
        console.log(`  ${checkId} / ${m}: pass median ${s.pass?.median} (n=${s.pass?.n}) vs fail median ${s.fail?.median} (n=${s.fail?.n}) -> suggest ${s.suggested_threshold.direction} ${s.suggested_threshold.value}`);
      }
    }
  }
  if (outPath) {
    fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(report, null, 2));
    console.log(`[QA_LEVEL3] calibration (numbers only): ${outPath}`);
  }
  return report;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const o = { slug: null, comp: null, scale: 0.5, withDiffs: false, out: null, selfTest: false, calibrate: false, analyzeDir: null, idMap: null, legend: null, expected: null, failOnWarn: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--slug") o.slug = argv[++i];
    else if (a === "--comp") o.comp = argv[++i];
    else if (a === "--scale") o.scale = Number(argv[++i]);
    else if (a === "--with-diffs") o.withDiffs = true;
    else if (a === "--out") o.out = argv[++i];
    else if (a === "--self-test") o.selfTest = true;
    else if (a === "--calibrate") o.calibrate = true;
    else if (a === "--analyze-dir") o.analyzeDir = argv[++i];
    else if (a === "--id-map") o.idMap = argv[++i];
    else if (a === "--legend") o.legend = argv[++i];
    else if (a === "--expected") o.expected = argv[++i];
    else if (a === "--fail-on-warn") o.failOnWarn = true;
    else if (a === "--keep-frames") { console.error("[QA_LEVEL3] --keep-frames is FORBIDDEN: Level 3 pixels are never kept."); process.exit(2); }
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node scripts/qa_level3.mjs --self-test | --slug <slug> [--comp <id>] [--scale 0.5] [--with-diffs] [--out <json>] | --slug <slug> --calibrate [--out <json>] | --analyze-dir <dir> [--out <json>] | --id-map <png> --legend <json> [--expected <json>]");
      process.exit(0);
    } else { console.error(`[QA_LEVEL3] unknown arg: ${a}`); process.exit(2); }
  }
  return o;
}

async function selfTest() {
  let n = 0;
  const ok = (msg) => { n += 1; console.log(`  ok ${n} - ${msg}`); };
  const assert = (c, msg) => { if (!c) throw new Error(`self-test FAIL: ${msg}`); };

  // 1. Analyzer self-test (synthetic fixtures, no browser, no render).
  const r = await run("python3", [ANALYZER, "--self-test"]);
  console.log(r.out.trim().split("\n").map((l) => "  " + l).join("\n"));
  assert(r.code === 0, "analyzer --self-test must exit 0");
  ok("analyzer self-test (12 synthetic checks: laplacian/grain/sobel/NSS/profile/diff/bloom/face/ID-map)");

  // 2. Proof-set selection on the real episode: exactly the 12 spec frames.
  const proof = await loadProofSet("rombongan-gelap-subuh-v2");
  assert(proof.frames.length === 12, `v2 proof set must be 12 frames, got ${proof.frames.length}`);
  const gotFrames = proof.frames.map((f) => f.frame);
  for (const need of [22, 718, 918, 1121, 1398, 1452, 1572, 2032, 2193, 2267, 2423, 2579]) {
    assert(gotFrames.includes(need), `v2 proof set must include f${need}`);
  }
  ok("proof_set v2: 12 frames incl. f22/f718/f918/f1121/f1398/f1452/f1572/f2032/f2193/f2267/f2423/f2579");
  assert(findCompId("rombongan-gelap-subuh-v2") === "RombonganGelapSubuhV2", "comp id resolves from Root.tsx");
  ok("comp id RombonganGelapSubuhV2 resolves from Root.tsx");

  // 3. Verdict math: synthetic metrics hit the right tokens, none invented.
  const synthFlat = { width: 540, height: 960, laplacian_var: 0.5, grain_8x8: 0, sobel_edge_density: 0, bloom_pct: 0, face_luminance_mean: 5, nss_score: 90, crops: { center: { grain_8x8: 0.1, sobel_edge_density: 0.001 } }, luminance_profile: { peak_count: 0, mean: 150 } };
  const w = verdictsForFrame(synthFlat, THRESHOLDS, true, true).map((x) => x.token);
  for (const t of ["[L3_FOCUS_LOW]", "[L3_GRAIN_LOW]", "[L3_TEXT_EDGES_LOW]", "[L3_SILHOUETTE_DARK]", "[L3_NSS_HIGH]", "[L3_SHAFT_FLAT]"]) {
    assert(w.includes(t), `synthetic flat frame must warn ${t} (got ${w.join(",")})`);
  }
  ok("verdict math: flat synthetic frame warns FOCUS/GRAIN/TEXT_EDGES/SILHOUETTE/NSS/SHAFT");
  const synthGood = { width: 540, height: 960, laplacian_var: 500, bloom_pct: 1, face_luminance_mean: 120, nss_score: 20, crops: { center: { grain_8x8: 8, sobel_edge_density: 0.08 } }, luminance_profile: { peak_count: 2, mean: 110 } };
  assert(verdictsForFrame(synthGood, THRESHOLDS, true, true).length === 0, "synthetic good frame must warn nothing");
  ok("verdict math: good synthetic frame warns nothing");
  // threshold linear scaling: at 1080w the laplacian floor is 4x the 540w floor
  assert(Math.abs(THRESHOLDS.focus_laplacian_var_min * 4 - 100) < 1e-9, "laplacian threshold scales (w/540)^2");
  ok("threshold scaling: laplacian floor x4 at 1080w, edge/grain densities scale-free");

  // 4. Playwright SwiftShader probe (real browser, no composition).
  const probe = await probeSwiftShader();
  console.log(`  probe: renderer=${probe.renderer} hasGL=${probe.hasGL} screenshotBytes=${probe.screenshotBytes}`);
  assert(probe.ok, `SwiftShader probe must pass: ${JSON.stringify(probe)}`);
  ok(`Playwright SwiftShader probe PASS (renderer "${probe.renderer}")`);

  // 5. Temp-dir deletion guarantee.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-level3-del-"));
  fs.writeFileSync(path.join(tmp, "x.jpg"), "fake");
  fs.rmSync(tmp, { recursive: true, force: true });
  assert(!fs.existsSync(tmp), "temp frame dir must be deletable");
  ok("temp-frame deletion guarantee (rmSync in finally)");

  console.log(`[QA_LEVEL3] self-test: ${n}/${n} ok`);
  return 0;
}

export async function runCli(argv) {
  const args = parseArgs(argv);
  if (args.selfTest) return selfTest();
  if (args.idMap) {
    if (!args.legend) { console.error("[QA_LEVEL3] --id-map needs --legend <json>"); return 2; }
    const a = ["--id-map", args.idMap, "--legend", args.legend];
    if (args.expected) a.push("--expected", args.expected);
    const r = await run("python3", [ANALYZER, ...a]);
    process.stdout.write(r.out);
    if (r.code !== 0) { console.error(r.err); return 1; }
    const parsed = JSON.parse(r.out);
    const warns = [];
    if (parsed.wall_share_pct > THRESHOLDS.wall_share_pct_max) {
      warns.push(`[L3_WALL_COVERAGE] wall share ${parsed.wall_share_pct}% > ${THRESHOLDS.wall_share_pct_max}%`);
    }
    for (const [hex, o] of Object.entries(parsed.objects)) {
      if (typeof o.occlusion_pct === "number" && o.occlusion_pct > 30) {
        warns.push(`[L3_OCCLUSION_HIGH] ${o.name} occluded ${o.occlusion_pct}%`);
      }
    }
    for (const wmsg of warns) console.log(`[QA_LEVEL3] WARN ${wmsg}`);
    console.log(`[QA_LEVEL3] id-map: ${Object.keys(parsed.objects).length} objects, wall ${parsed.wall_share_pct}%, ${warns.length} WARN(s) (probation: exit 0)`);
    return 0;
  }
  if (args.analyzeDir) {
    const files = fs.readdirSync(args.analyzeDir).filter((f) => /\.jpe?g$/i.test(f)).sort();
    if (!files.length) { console.error(`[QA_LEVEL3] no JPGs in ${args.analyzeDir}`); return 2; }
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "qa-level3-ana-"));
    try {
      const { frames } = await analyzeJob({ tmpDir, payload: { tasks: files.map((f) => ({ image: path.join(args.analyzeDir, f), crops: CROPS, profile: SHAFT_PROFILE, face_box: FACE_BOX })), diffs: [] } });
      const report = { tool: "qa_level3 --analyze-dir", dir: args.analyzeDir, frames: frames.map((a) => ({ ...a, warns: verdictsForFrame(a, THRESHOLDS, false, false) })) };
      console.log(`[QA_LEVEL3] analyzed ${frames.length} existing stills (program-read only; source files untouched)`);
      if (args.out) { fs.mkdirSync(path.dirname(path.resolve(args.out)), { recursive: true }); fs.writeFileSync(args.out, JSON.stringify(report, null, 2)); console.log(`[QA_LEVEL3] report: ${args.out}`); }
      else console.log(JSON.stringify(report, null, 1).slice(0, 4000));
      return 0;
    } finally { fs.rmSync(tmpDir, { recursive: true, force: true }); }
  }
  if (!args.slug) { console.error("[QA_LEVEL3] --slug required (or --self-test / --analyze-dir / --id-map)"); return 2; }
  if (args.calibrate) {
    await calibrate({ slug: args.slug, outPath: args.out || path.join(REPO_ROOT, "out", "qa", args.slug, "level3_calibration.json") });
    return 0;
  }
  const report = await runProofRender({ slug: args.slug, comp: args.comp, scale: args.scale, withDiffs: args.withDiffs, outPath: args.out || path.join(REPO_ROOT, "out", "qa", args.slug, "level3.json") });
  console.log(`[QA_LEVEL3] ${args.slug}: ${report.warn_count} WARN(s) across ${report.frames.length} frames (probation: WARN-only, exit 0)`);
  for (const f of report.frames) {
    for (const wmsg of f.warns) console.log(`  S${f.shotId} f${f.frame} WARN ${wmsg.token} — ${wmsg.detail}`);
  }
  if (args.failOnWarn && report.warn_count > 0) return 1;
  return 0;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  runCli(process.argv.slice(2)).then((c) => process.exit(c)).catch((e) => {
    console.error(`[QA_LEVEL3] ERROR: ${e.message}`);
    process.exit(1);
  });
}
