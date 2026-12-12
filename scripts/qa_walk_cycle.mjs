#!/usr/bin/env node
/* global console, process, Buffer */
/**
 * Walk-cycle gate (L-MUS-043) — the "langkah kaki hilang" bug.
 *
 * Root cause (evaluasi ep 4, kurma-di-pintu-pak-rt): every per-episode
 * `makeHero` in `world.ts` forwards `phase` to `bodyBack` ONLY. The
 * `bodyFront` (facing front, the default) and `bodySide` branches drop
 * it, so both default to `phase = 0` -> sin(2*pi*0) = 0 -> both feet
 * `up = 0` forever, sway = 0, bob constant. The character glides with
 * frozen stick legs while `locomotionPhase` (cast.ts) already computed
 * a perfectly good phase that never reached the draw call. The same
 * copy-pasted makeHero lives in 18 episode worlds, so the bug is
 * systemic, not per-shot.
 *
 * Second defect in the same class (evaluasi ep 4 §10 P1.4): the actor
 * Pool reuses a card texture while its cache `key` is unchanged
 * (cast.ts Pool.flush). NO hero key contains a phase bucket — the
 * crowd key does (`cast.ts`: `_p${qPh}`, qPh = Math.round(phase*12)).
 * With phase wired but no bucket, the walk card only redraws when
 * breath (6 Hz), lip, blink or pose change the key: the gait is
 * sampled at ~6 Hz, visibly steppy, and can alias to a frozen-looking
 * walk at unlucky walk speeds (wagon-wheel: phase rate ~0.75/s
 * sampled at 6 Hz = 8.0 samples/cycle = same pose every sample).
 *
 *   node scripts/qa_walk_cycle.mjs --self-test
 *   node scripts/qa_walk_cycle.mjs <slug>                 static audit only
 *   node scripts/qa_walk_cycle.mjs <slug> --frames <dir>  static + frame audit
 *
 * Static audit (default): parses `src/series/<slug>/world.ts`.
 *   FAIL [WALK_PHASE_DROPPED] — a makeHero call site walks
 *     (mode "walk"/"run" with a `phase:` — via locomotionPhase or a
 *     time-based phase) in a facing whose draw branch does not forward
 *     `phase:` to bodyFront/bodySide/bodyBack. Only facings actually
 *     used by walk call sites are required (a back-only walk does not
 *     need the front branch). SKIP (exit 0) when the episode has no
 *     makeHero or no walk shot using phase.
 *   FAIL [WALK_PHASE_KEY] — the makeHero Pool key carries no phase
 *     bucket (`phase` / `qPh` / `phBucket`); see P1.4 above. The
 *     bucket must be derived from phase (e.g. the crowd pattern
 *     `qPh = Math.round(phase * 12)` for walk/run modes, 0 otherwise).
 *
 * Frame audit (`--frames <dir>`): samples 3+ frames of ONE walk
 * sequence (one walker, full-body, feet visible, no foreground
 * occluder — the L-MUS-048 conditions) and measures alternating foot
 * lift. The walker is segmented as the largest dark connected
 * component in the central band; per frame the sole row of each half
 * (split at the component median x) is taken, and D = soleL - soleR
 * cancels common camera drift. A real walk swings D by the lift
 * (~55 px at 1080p for bodyFront walk, lift 35.75 card-px = 7.7 cm);
 * frozen feet keep D ~constant.
 *   FAIL [WALK_FROZEN] — D range < 0.010 of frame height over the
 *     sequence (calibrated: ep 4 S15 frozen = 0.0016, synthetic
 *     walking fixture = 0.057). Frames are downsampled to 270 px
 *     wide before analysis; the metric is scale-invariant.
 *   The frame check is fail-OPEN on night scenes: when the dark mask
 *     covers > 55% of the band (dark background, not just the walker)
 *     it retries with a stricter threshold, and reports INCONCLUSIVE
 *     (exit 0, warning) instead of a false result. The static gate
 *     remains the hard enforcement; the frame mode is the second layer
 *     for pre-viz stills. Occluded / multi-character walk shots are
 *     out of scope for the frame mode (S7 in ep 4 is such a case).
 *
 * Self-test (the SYSTEM guarantee): (a) static negative — the real
 * ep 4 world.ts must FAIL [WALK_PHASE_DROPPED] + [WALK_PHASE_KEY];
 * (b) static positive — a fixed makeHero snippet (phase to all three
 * branches + phase bucket in the key) must PASS; (c) frame negative —
 * the ep 4 evaluation frames of S15 (f1176-f1224) must FAIL
 * [WALK_FROZEN]; (d) frame positive — a synthetic walking fixture
 * (alternating 55 px foot lift + camera drift) must PASS.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EVAL_FRAMES_DIR = path.join(os.homedir(), "workspace", "eval-ep4", "frames");

// Frame-mode calibration: D-range threshold, fraction of frame height.
// Frozen ep4 S15 = 0.0016; synthetic walking (55 px lift) = 0.057.
const D_RANGE_MIN = 0.01;
const DARK_L = 110; // toon ink / leg darkness threshold (0-255 luminance)
const DARK_L_STRICT = 60; // night-scene fallback
const MASK_COVERAGE_MAX = 0.55; // mask covering more of the band than this is background, not walker

// ---------------------------------------------------------------------------
// Small parsing helpers (brace/paren-balanced extraction, same idiom as
// qa_far_field.mjs `balanced()`).
// ---------------------------------------------------------------------------

function balanced(txt, open, openCh, closeCh) {
  let d = 0;
  for (let i = open; i < txt.length; i++) {
    if (txt[i] === openCh) d++;
    else if (txt[i] === closeCh && --d === 0) return txt.slice(open, i + 1);
  }
  return null;
}

function extractMakeHero(src) {
  const m = src.match(/const\s+makeHero\s*=\s*\(/);
  if (!m) return null;
  const arrow = src.indexOf("=>", m.index);
  if (arrow < 0) return null;
  const brace = src.indexOf("{", arrow);
  if (brace < 0) return null;
  return balanced(src, brace, "{", "}");
}

function extractDrawBody(makeHeroBody) {
  const m = makeHeroBody.match(/draw\s*:\s*\([^)]*\)\s*=>\s*\{/);
  if (!m) return null;
  const brace = makeHeroBody.indexOf("{", m.index);
  return balanced(makeHeroBody, brace, "{", "}");
}

/** The bodyX(...) call inside `branchText`, with its full argument list. */
function bodyCallArgs(branchText, fn) {
  const m = branchText.match(new RegExp(`\\b${fn}\\s*\\(`));
  if (!m) return null;
  const open = branchText.indexOf("(", m.index);
  return balanced(branchText, open, "(", ")");
}

// ---------------------------------------------------------------------------
// Static audit
// ---------------------------------------------------------------------------

/**
 * Audit one world.ts source text. Returns { violations, notes, skipped }.
 * violations are strings starting with the [TOKEN].
 */
function auditStaticSource(src, label) {
  const violations = [];
  const notes = [];
  const makeHeroBody = extractMakeHero(src);
  if (!makeHeroBody) {
    return { violations, notes: [`${label}: no makeHero — nothing to audit`], skipped: true };
  }

  // --- Which facings do walk call sites actually use? ---
  // A call site is `makeHero("id", x, z, outfit, { ... })`. The
  // definition is `const makeHero = (` so `makeHero("` only matches calls.
  const walkFacings = new Set();
  let walkSites = 0;
  let locomotionSites = 0;
  for (const m of src.matchAll(/makeHero\(\s*"/g)) {
    const open = src.indexOf("(", m.index);
    const call = balanced(src, open, "(", ")");
    if (!call) continue;
    const hasWalk = /mode\s*:\s*"(walk|run)"/.test(call);
    const hasPhase = /(^|[{\s,])phase\s*:/.test(call);
    if (hasWalk && hasPhase) {
      walkSites++;
      const fm = call.match(/facing\s*:\s*"(front|side|back)"/);
      walkFacings.add(fm ? fm[1] : "front"); // opts.facing ?? "front"
    } else if (hasWalk && !hasPhase) {
      // [WALK_NO_PHASE] (2026-12-12 audit): mode walk/run with NO phase
      // in the call = phase defaults to 0 = frozen stick legs gliding.
      // Before this, such a site was ignored and an episode whose ONLY
      // walks lacked phase hit the SKIP below and exited 0.
      const line = src.slice(0, m.index).split("\n").length;
      violations.push(
        `[WALK_NO_PHASE] ${label}:${line}: makeHero walks (mode walk/run) without phase: — feet frozen at phase 0 while the body translates. Pass phase from locomotionPhase(from, to, u).phase.`,
      );
    }
  }
  locomotionSites = (src.match(/locomotionPhase\s*\(/g) || []).length;
  if (locomotionSites) notes.push(`${label}: locomotionPhase used ${locomotionSites}x`);
  if (walkSites === 0 && violations.length === 0) {
    return {
      violations,
      notes: [...notes, `${label}: no makeHero call site walks with a phase — SKIP`],
      skipped: true,
    };
  }
  notes.push(`${label}: ${walkSites} walk call site(s) using phase, facings: ${[...walkFacings].join(", ")}`);

  // --- Per-facing branch: does the draw call forward phase? ---
  const drawBody = extractDrawBody(makeHeroBody);
  if (!drawBody) {
    violations.push(`[WALK_PHASE_DROPPED] ${label}: makeHero has no draw closure to audit`);
    return { violations, notes, skipped: false };
  }
  // Attribute each bodyX call to its facing by the last branch marker
  // before it: `facing === "back"` / `facing === "side"` / `} else {`.
  const branches = { back: null, side: null, front: null };
  for (const [fn, facing] of [["bodyBack", "back"], ["bodySide", "side"], ["bodyFront", "front"]]) {
    const m = drawBody.match(new RegExp(`\\b${fn}\\s*\\(`));
    if (!m) continue;
    const before = drawBody.slice(0, m.index);
    const markers = [
      ...before.matchAll(/facing\s*===\s*"(back|side)"|}\s*else\s*{/g),
    ].map((x) => (x[1] ? x[1] : "front"));
    const attr = markers.length ? markers[markers.length - 1] : facing;
    branches[attr] = { fn, args: bodyCallArgs(drawBody.slice(m.index), fn) };
  }
  for (const facing of [...walkFacings]) {
    const b = branches[facing];
    if (!b) {
      violations.push(`[WALK_PHASE_DROPPED] ${label}: walk uses facing "${facing}" but makeHero has no ${facing} draw branch`);
    } else if (!b.args || !/(^|[{\s,])phase\s*:/.test(b.args)) {
      violations.push(
        `[WALK_PHASE_DROPPED] ${label}: facing "${facing}" walks with phase, but ${b.fn}() is called without phase: (phase defaults to 0 -> feet frozen)`,
      );
    }
  }

  // --- Pool key: must carry a phase bucket (P1.4) ---
  const keyM = makeHeroBody.match(/const\s+key\s*=\s*`/);
  if (!keyM) {
    violations.push(`[WALK_PHASE_KEY] ${label}: makeHero builds no Pool key to audit`);
  } else {
    const open = makeHeroBody.indexOf("`", keyM.index);
    const close = makeHeroBody.indexOf("`", open + 1);
    const keyTpl = close > open ? makeHeroBody.slice(open, close + 1) : "";
    const hasBucketRef = /phase|qPh|phBucket/.test(keyTpl);
    const derived = /(qPh|phBucket)\s*=\s*[^;\n]*phase/.test(makeHeroBody);
    if (!hasBucketRef) {
      violations.push(
        `[WALK_PHASE_KEY] ${label}: Pool key has no phase bucket — the walk card only redraws when breath/lip/blink change the key, so the gait samples at ~6 Hz and can alias frozen. Add the crowd pattern: qPh = Math.round(phase * 12) for walk/run (0 otherwise), key \`..._p\${qPh}_...\``,
      );
    } else if (/qPh|phBucket/.test(keyTpl) && !derived) {
      violations.push(
        `[WALK_PHASE_KEY] ${label}: key mentions a phase bucket but no bucket is derived from phase in makeHero (define qPh = Math.round(phase * 12))`,
      );
    }
  }

  return { violations, notes, skipped: false };
}

function auditStaticSlug(slug) {
  const file = path.join(REPO_ROOT, "src", "series", slug, "world.ts");
  if (!fs.existsSync(file)) {
    console.error(`[WALK] no world.ts for slug "${slug}" at ${file}`);
    return { violations: [], notes: [], skipped: true, missing: true };
  }
  return auditStaticSource(fs.readFileSync(file, "utf8"), slug);
}

// ---------------------------------------------------------------------------
// Minimal PNG decode (pure Node: zlib + unfilter). 8-bit, non-interlaced,
// colour types 0/2/3/4/6. Returns { w, h, gray: Float32Array } (0-255).
// ---------------------------------------------------------------------------

function decodePng(buf) {
  if (buf.length < 8 || buf.readUInt32BE(0) !== 0x89504e47) throw new Error("not a PNG");
  let off = 8;
  let w = 0, h = 0, bitDepth = 0, colorType = 0, interlace = 0;
  const idat = [];
  let plte = null;
  while (off + 8 <= buf.length) {
    const len = buf.readUInt32BE(off);
    const type = buf.toString("ascii", off + 4, off + 8);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === "IHDR") {
      w = data.readUInt32BE(0); h = data.readUInt32BE(4);
      bitDepth = data[8]; colorType = data[9]; interlace = data[12];
    } else if (type === "PLTE") {
      plte = data;
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    off += 12 + len;
  }
  if (interlace !== 0) throw new Error("interlaced PNG not supported");
  if (bitDepth !== 8 && bitDepth !== 16) throw new Error(`unsupported PNG bit depth ${bitDepth}`);
  const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[colorType];
  if (!channels) throw new Error(`unsupported PNG colour type ${colorType}`);
  const bpp = channels * (bitDepth === 16 ? 2 : 1);
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = w * bpp;
  const gray = new Float32Array(w * h);
  const prev = Buffer.alloc(stride);
  let p = 0;
  for (let y = 0; y < h; y++) {
    const filter = raw[p++];
    const row = Buffer.from(raw.subarray(p, p + stride));
    p += stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? row[x - bpp] : 0;
      const b = prev[x];
      const c = x >= bpp ? prev[x - bpp] : 0;
      let v = row[x];
      if (filter === 1) v = (v + a) & 0xff;
      else if (filter === 2) v = (v + b) & 0xff;
      else if (filter === 3) v = (v + ((a + b) >> 1)) & 0xff;
      else if (filter === 4) {
        const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c);
        v = (v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)) & 0xff;
      }
      row[x] = v;
    }
    row.copy(prev);
    for (let x = 0; x < w; x++) {
      const o = x * bpp;
      let g;
      if (colorType === 0) g = row[o];
      else if (colorType === 3) g = 0.299 * plte[row[o] * 3] + 0.587 * plte[row[o] * 3 + 1] + 0.114 * plte[row[o] * 3 + 2];
      else if (colorType === 4) g = row[o];
      else g = 0.299 * row[o] + 0.587 * row[o + 1] + 0.114 * row[o + 2];
      gray[y * w + x] = g;
    }
  }
  return { w, h, gray };
}

function downsampleGray(img, targetW) {
  const { w, h, gray } = img;
  if (w <= targetW) return img;
  const nw = targetW;
  const nh = Math.max(1, Math.round((h * targetW) / w));
  const out = new Float32Array(nw * nh);
  const sx = w / nw, sy = h / nh;
  for (let y = 0; y < nh; y++) {
    for (let x = 0; x < nw; x++) {
      const x0 = Math.floor(x * sx), y0 = Math.floor(y * sy);
      const x1 = Math.min(w, Math.ceil((x + 1) * sx)), y1 = Math.min(h, Math.ceil((y + 1) * sy));
      let s = 0, n = 0;
      for (let yy = y0; yy < y1; yy++) for (let xx = x0; xx < x1; xx++) { s += gray[yy * w + xx]; n++; }
      out[y * nw + x] = n ? s / n : 0;
    }
  }
  return { w: nw, h: nh, gray: out };
}

// ---------------------------------------------------------------------------
// Frame audit: largest dark component -> per-half sole rows -> D series.
// ---------------------------------------------------------------------------

/** Union-find labelling of a boolean mask; returns { labels, sizes }. */
function labelMask(mask, w, h) {
  const parent = new Int32Array(w * h).fill(-1);
  const find = (i) => {
    let r = i;
    while (parent[r] !== r) r = parent[r];
    while (parent[i] !== r) { const n = parent[i]; parent[i] = r; i = n; }
    return r;
  };
  const idx = (x, y) => y * w + x;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!mask[idx(x, y)]) continue;
      parent[idx(x, y)] = idx(x, y);
      if (x > 0 && mask[idx(x - 1, y)]) parent[find(idx(x, y))] = find(idx(x - 1, y));
      if (y > 0 && mask[idx(x, y - 1)]) parent[find(idx(x, y))] = find(idx(x, y - 1));
      if (x > 0 && y > 0 && mask[idx(x - 1, y - 1)]) parent[find(idx(x, y))] = find(idx(x - 1, y - 1));
      if (x + 1 < w && y > 0 && mask[idx(x + 1, y - 1)]) parent[find(idx(x, y))] = find(idx(x + 1, y - 1));
    }
  }
  const sizes = new Map();
  const labels = new Int32Array(w * h).fill(-1);
  for (let i = 0; i < w * h; i++) {
    if (parent[i] < 0) continue;
    const r = find(i);
    labels[i] = r;
    sizes.set(r, (sizes.get(r) || 0) + 1);
  }
  return { labels, sizes };
}

function frameSoles(img, darkL) {
  const { w, h, gray } = img;
  const y0 = Math.floor(h * 0.15), y1 = Math.floor(h * 0.98);
  const x0 = Math.floor(w * 0.25), x1 = Math.floor(w * 0.75);
  const bw = x1 - x0, bh = y1 - y0;
  const mask = new Uint8Array(bw * bh);
  let darkCount = 0;
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const d = gray[(y0 + y) * w + (x0 + x)] < darkL ? 1 : 0;
      mask[y * bw + x] = d;
      darkCount += d;
    }
  }
  const coverage = darkCount / (bw * bh);
  const { labels, sizes } = labelMask(mask, bw, bh);
  let best = -1, bestSize = 0;
  for (const [r, s] of sizes) if (s > bestSize) { bestSize = s; best = r; }
  if (best < 0 || bestSize < 20) return { soleL: null, soleR: null, coverage, compFrac: 0 };
  // Character centre x = median x of the component pixels.
  const xs = [];
  let soleL = -1, soleR = -1;
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      if (labels[y * bw + x] === best) xs.push(x);
    }
  }
  xs.sort((a, b) => a - b);
  const cx = xs[Math.floor(xs.length / 2)];
  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      if (labels[y * bw + x] !== best) continue;
      if (x < cx) soleL = y;
      else soleR = y;
    }
  }
  return {
    soleL: soleL >= 0 ? (y0 + soleL) / h : null,
    soleR: soleR >= 0 ? (y0 + soleR) / h : null,
    coverage,
    compFrac: bestSize / (w * h),
  };
}

/** Analyse a list of frame paths. Returns { dSeries, range, verdict, notes }. */
function auditFrames(files) {
  const notes = [];
  let darkL = DARK_L;
  let rows = files.map((f) => {
    const img = downsampleGray(decodePng(fs.readFileSync(f)), 270);
    return { file: path.basename(f), ...frameSoles(img, darkL) };
  });
  let coverage = rows.reduce((s, r) => s + r.coverage, 0) / rows.length;
  if (coverage > MASK_COVERAGE_MAX) {
    notes.push(`dark mask covers ${(coverage * 100).toFixed(0)}% of the band (> ${(MASK_COVERAGE_MAX * 100).toFixed(0)}% — night scene?) — retrying with stricter threshold ${DARK_L_STRICT}`);
    darkL = DARK_L_STRICT;
    rows = files.map((f) => {
      const img = downsampleGray(decodePng(fs.readFileSync(f)), 270);
      return { file: path.basename(f), ...frameSoles(img, darkL) };
    });
    coverage = rows.reduce((s, r) => s + r.coverage, 0) / rows.length;
    if (coverage > MASK_COVERAGE_MAX) {
      return {
        dSeries: [], range: 0, verdict: "inconclusive",
        notes: [...notes, `still ${(coverage * 100).toFixed(0)}% dark — cannot segment the walker; INCONCLUSIVE (check the frames by eye)`],
        rows,
      };
    }
  }
  const dSeries = [];
  for (const r of rows) {
    if (r.soleL === null || r.soleR === null) {
      return {
        dSeries, range: 0, verdict: "inconclusive",
        notes: [...notes, `no walker component in ${r.file} — INCONCLUSIVE`],
        rows,
      };
    }
    dSeries.push(r.soleL - r.soleR);
  }
  const range = Math.max(...dSeries) - Math.min(...dSeries);
  const verdict = range >= D_RANGE_MIN ? "pass" : "frozen";
  return { dSeries, range, verdict, notes, rows };
}

// ---------------------------------------------------------------------------
// Self-test
// ---------------------------------------------------------------------------

/** Minimal PNG encoder (RGB, filter 0) for the synthetic frame fixture. */
function encodePngGray(w, h, gray) {
  const stride = w * 3;
  const raw = Buffer.alloc((stride + 1) * h);
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0;
    for (let x = 0; x < w; x++) {
      const g = Math.max(0, Math.min(255, Math.round(gray[y * w + x])));
      const o = y * (stride + 1) + 1 + x * 3;
      raw[o] = g; raw[o + 1] = g; raw[o + 2] = g;
    }
  }
  // CRC32 (Node exposes no public crc32; compute it with a table).
  const table = encodePngGray._table || (encodePngGray._table = (() => {
    const t = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      t[n] = c;
    }
    return t;
  })());
  const crc32 = (buf) => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
  const chunk2 = (type, data) => {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length);
    const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(body));
    return Buffer.concat([len, body, crc]);
  };
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk2("IHDR", ihdr),
    chunk2("IDAT", zlib.deflateSync(raw)),
    chunk2("IEND", Buffer.alloc(0)),
  ]);
}

/** Synthetic front-walk fixture: torso + two legs, one foot lifts 55 px per phase. */
function syntheticWalkFrames(dir, walking) {
  const W = 270, H = 480;
  const files = [];
  for (let i = 0; i < 8; i++) {
    const phase = i / 8;
    const g = new Float32Array(W * H).fill(205);
    const cx = 135 + i * 1; // slow camera drift, cancels in D
    // ground + light step (not dark, so the walker stays the largest component)
    for (let y = 350; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = 175;
    for (let y = 375; y < 425; y++) for (let x = 62; x < 208; x++) g[y * W + x] = 195;
    for (let y = 425; y < 450; y++) for (let x = 62; x < 208; x++) g[y * W + x] = 165;
    // torso (dark, connects to the legs)
    for (let y = 170; y < 325; y++) {
      for (let x = cx - 24; x <= cx + 24; x++) {
        const dx = (x - cx) / 24, dy = (y - 247) / 78;
        if (dx * dx + dy * dy <= 1) g[y * W + x] = 40;
      }
    }
    // head (light)
    for (let y = 120; y < 175; y++) {
      for (let x = cx - 28; x <= cx + 28; x++) {
        const dx = (x - cx) / 28, dy = (y - 147) / 28;
        if (dx * dx + dy * dy <= 1) g[y * W + x] = 220;
      }
    }
    // legs: hip (cx±7, 312) -> foot (cx±11, 415-up); foot stroke at the sole
    for (const [side, phOff] of [[-1, 0], [1, 0.5]]) {
      const ph = (phase + phOff) % 1;
      const up = walking ? Math.max(0, Math.sin(2 * Math.PI * ph)) * 14 : 0; // 55 px @1920 -> ~14 px @480
      const bob = walking ? Math.abs(Math.sin(2 * Math.PI * phase)) * 2 : 0;
      const hx = cx + side * 7, hy = 312 - bob;
      const fx = cx + side * 11, fy = 415 - up;
      const steps = 60;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = Math.round(hx + (fx - hx) * t), y = Math.round(hy + (fy - hy) * t);
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) g[(y + dy) * W + (x + dx)] = 20;
      }
      for (let x = fx - 5; x <= fx + 6; x++) for (let dy = -1; dy <= 1; dy++) g[Math.round(fy + dy) * W + x] = 20;
    }
    const file = path.join(dir, `walk_${i}.png`);
    fs.writeFileSync(file, encodePngGray(W, H, g));
    files.push(file);
  }
  return files;
}

const FIXED_HERO_SNIPPET = `
const makeHero = (
  id: string, x: number, z: number, outfit: Outfit,
  opts: { steps: Array<{ afterSec: number; pose: ArmPose; expr: Expr }>; prop: HeldProp | null; lip?: Lip | null; facing?: "front" | "side" | "back"; mode?: "walk" | "run" | "stand"; phase?: number; groundY?: number },
): ActorPlace => {
  const seed = id.charCodeAt(0) * 19 + id.length * 7;
  const blink = blinkAt(t, seed, FPS);
  const breath = idleBreath(t, seed);
  const act = poseAtBeat(t, shotStartSec, opts.steps, "idle");
  const expr: Expr = act.expr ?? opts.steps[0].expr;
  const facing = opts.facing ?? "front";
  const propKey = opts.prop ? opts.prop.kind : "n";
  const lipKey = opts.lip ? opts.lip.key : "0";
  const sqBucket = Math.round((act.squash ?? 0) * 10);
  const mouth: MouthK | undefined = opts.lip ? opts.lip.mouth : undefined;
  const isLoco = opts.mode === "walk" || opts.mode === "run";
  const qPh = isLoco ? Math.round((opts.phase ?? 0) * 12) : 0;
  const key = \`\${id}_\${facing}_\${expr}_lip\${lipKey}_\${act.pose}_\${propKey}_b\${blink}_s\${sqBucket}_r\${breath.keyBucket}_p\${qPh}\`;
  return {
    key, x, y: opts.y ?? 0, z, scale: 1.0, mirror: false, groundY: opts.groundY ?? 0, shadow: true,
    draw: (p: Pen) => {
      if (facing === "back") {
        bodyBack(p, outfit, { mode: opts.mode ?? "stand", phase: opts.phase ?? 0, armPose: "idle", tilt: breath.tilt, breath: t, light: lightAngle, seed, editorial: true });
      } else if (facing === "side") {
        bodySide(p, outfit, { expr, blink, mouthOverride: mouth, mode: opts.mode ?? "walk", phase: opts.phase ?? 0, tilt: breath.tilt, light: lightAngle, seed, editorial: true });
      } else {
        bodyFront(p, outfit, { expr, armPose: act.pose, blink, mouthOverride: mouth, mode: opts.mode ?? "stand", phase: opts.phase ?? 0, tilt: breath.tilt, breath: t, light: lightAngle, seed, editorial: true });
      }
    },
  };
};
const walk7 = locomotionPhase([0.5, -6.0], [0.5, -8.0], uShot);
actors.push(makeHero("pak_rt", walk7.x, walk7.z, OUTFIT_PAK_RT, { steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }], prop: null, mode: "walk", phase: walk7.phase, groundY: 0.02 }));
`;

function selfTest() {
  const fails = [];
  const notes = [];

  // (a) Static negative: the real ep 4 world.ts must FAIL.
  const ep4 = auditStaticSlug("kurma-di-pintu-pak-rt");
  const hasDropped = ep4.violations.some((v) => v.startsWith("[WALK_PHASE_DROPPED]"));
  const hasKey = ep4.violations.some((v) => v.startsWith("[WALK_PHASE_KEY]"));
  if (!hasDropped || !hasKey) {
    fails.push(`(a) ep 4 static audit must FAIL [WALK_PHASE_DROPPED] + [WALK_PHASE_KEY], got: ${ep4.violations.join(" | ") || "(no violations — gate is blind to the ep 4 defect!)"}`);
  } else {
    notes.push(`(a) ep 4 static audit FAILs as expected: ${ep4.violations.length} violation(s) — ${ep4.violations.map((v) => v.split("]")[0] + "]").join(", ")}`);
  }

  // (b) Static positive: fixed makeHero snippet must PASS.
  const fixed = auditStaticSource(FIXED_HERO_SNIPPET, "fixed-snippet");
  if (fixed.violations.length || fixed.skipped) {
    fails.push(`(b) fixed makeHero snippet must PASS, got: ${fixed.violations.join(" | ") || "SKIPPED"}`);
  } else {
    notes.push(`(b) fixed makeHero snippet PASSES (phase to front+side+back, phase bucket _p in key)`);
  }

  // (c) Frame negative: ep 4 S15 evaluation frames must FAIL [WALK_FROZEN].
  const s15 = [1176, 1182, 1188, 1194, 1200, 1206, 1212, 1218, 1224]
    .map((f) => path.join(EVAL_FRAMES_DIR, `f${String(f).padStart(4, "0")}.png`));
  const missing = s15.filter((f) => !fs.existsSync(f));
  if (missing.length) {
    fails.push(`(c) ep 4 S15 eval frames missing (${missing.length} of ${s15.length} not found under ${EVAL_FRAMES_DIR}) — the frame negative control cannot run`);
  } else {
    const fr = auditFrames(s15);
    if (fr.verdict !== "frozen") {
      fails.push(`(c) ep 4 S15 frames must FAIL [WALK_FROZEN], got verdict=${fr.verdict} D-range=${fr.range.toFixed(4)} D=[${fr.dSeries.map((d) => d.toFixed(3)).join(", ")}]`);
    } else {
      notes.push(`(c) ep 4 S15 frames FAIL [WALK_FROZEN] as expected (D-range ${fr.range.toFixed(4)} < ${D_RANGE_MIN}; D=[${fr.dSeries.map((d) => d.toFixed(3)).join(", ")}])`);
    }
  }

  // (d) Frame positive: synthetic walking fixture must PASS.
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa_walk_cycle_"));
  try {
    const posFiles = syntheticWalkFrames(tmp, true);
    const pos = auditFrames(posFiles);
    if (pos.verdict !== "pass") {
      fails.push(`(d) synthetic walking fixture must PASS, got verdict=${pos.verdict} D-range=${pos.range.toFixed(4)} D=[${pos.dSeries.map((d) => d.toFixed(3)).join(", ")}]`);
    } else {
      notes.push(`(d) synthetic walking fixture PASSES (D-range ${pos.range.toFixed(4)} >= ${D_RANGE_MIN}; D=[${pos.dSeries.map((d) => d.toFixed(3)).join(", ")}])`);
    }
    const negFiles = syntheticWalkFrames(tmp, false);
    const neg = auditFrames(negFiles);
    if (neg.verdict !== "frozen") {
      fails.push(`(d2) synthetic frozen fixture must FAIL [WALK_FROZEN], got verdict=${neg.verdict} D-range=${neg.range.toFixed(4)}`);
    } else {
      notes.push(`(d2) synthetic frozen fixture FAILs [WALK_FROZEN] as expected (D-range ${neg.range.toFixed(4)})`);
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }

  // (e) Walk without phase (2026-12-12): the fixed snippet with phase:
  // stripped from its only walk call site must FAIL [WALK_NO_PHASE]
  // (before the fix this audited as SKIP, exit 0).
  const noPhase = auditStaticSource(
    FIXED_HERO_SNIPPET.replace('mode: "walk", phase: walk7.phase', 'mode: "walk"'),
    "walk-no-phase-snippet",
  );
  if (!noPhase.violations.some((v) => v.startsWith("[WALK_NO_PHASE]")) || noPhase.skipped) {
    fails.push(`(e) walk-without-phase snippet must FAIL [WALK_NO_PHASE] (not SKIP), got skipped=${noPhase.skipped} violations=${noPhase.violations.join(" | ") || "(none)"}`);
  } else {
    notes.push(`(e) walk-without-phase snippet FAILs [WALK_NO_PHASE] as expected (no longer a silent SKIP)`);
  }

  for (const m of notes) console.log(`  ${m}`);
  if (fails.length) {
    console.error(fails.map((f) => `  FAIL ${f}`).join("\n"));
    console.error(`[WALK CYCLE SELF-TEST FAIL] ${fails.length} problem(s)`);
    process.exit(1);
  }
  console.log("[WALK CYCLE SELF-TEST PASS] ep 4 defect caught statically + on frames; fixed wiring and walking fixture pass.");
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

export function runCli(args = process.argv.slice(2)) {
  process.chdir(REPO_ROOT);
  if (args.includes("--self-test")) {
    selfTest();
    return 0;
  }
  const slug = args.find((a) => !a.startsWith("--"));
  if (!slug) {
    console.error("Usage: node scripts/qa_walk_cycle.mjs --self-test | <slug> [--frames <dir>]");
    return 2;
  }
  const framesIdx = args.indexOf("--frames");
  const framesDir = framesIdx >= 0 ? args[framesIdx + 1] : null;

  const stat = auditStaticSlug(slug);
  for (const n of stat.notes) console.log(`[WALK] ${n}`);
  let fail = false;
  for (const v of stat.violations) { console.error(v); fail = true; }
  if (stat.missing) return 2;
  if (!stat.skipped && !stat.violations.length) console.log(`[WALK] PASS ${slug}: walk phase wired to every facing used, Pool key carries a phase bucket`);

  if (framesDir) {
    if (!fs.existsSync(framesDir)) {
      console.error(`[WALK_FROZEN] frames dir not found: ${framesDir}`);
      return 2;
    }
    const files = fs.readdirSync(framesDir).filter((f) => /\.png$/i.test(f)).sort().map((f) => path.join(framesDir, f));
    if (files.length < 3) {
      console.error(`[WALK_FROZEN] need 3+ frames in ${framesDir}, found ${files.length}`);
      return 2;
    }
    const fr = auditFrames(files);
    for (const n of fr.notes) console.log(`[WALK] ${n}`);
    console.log(`[WALK] frames ${files.length}: D=[${fr.dSeries.map((d) => d.toFixed(3)).join(", ")}] range=${fr.range.toFixed(4)} (min ${D_RANGE_MIN})`);
    if (fr.verdict === "frozen") {
      console.error(`[WALK_FROZEN] ${slug}: no alternating foot lift across ${files.length} frames (D-range ${fr.range.toFixed(4)} < ${D_RANGE_MIN}) — feet frozen, see L-MUS-043`);
      fail = true;
    } else if (fr.verdict === "inconclusive") {
      console.log(`[WALK] frames INCONCLUSIVE for ${slug} — verify the walk by eye (see notes above)`);
    } else {
      console.log(`[WALK] PASS ${slug}: alternating foot lift visible (D-range ${fr.range.toFixed(4)})`);
    }
  }

  return fail ? 1 : 0;
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  process.exit(runCli(process.argv.slice(2)));
}

export { auditStaticSource, auditFrames, D_RANGE_MIN };
