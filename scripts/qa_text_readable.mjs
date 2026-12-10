#!/usr/bin/env node
/**
 * [TEXT_READABLE] — font-metric text readability gate (L2, no pixels).
 *
 * WHY: every text legibility failure in production was only caught on
 * rendered stills, never statically — yet our text is drawn by CODE on
 * canvas with a KNOWN font (Inter, OFL). The whole readability chain
 * is computable: font metrics -> texture px -> 3D plane -> NDC ->
 * screen px. Research report §2.2 / §3.2 #14
 * (`~/workspace/research_notes/deteksi-semua-bug-dari-kode-20261210/report.md`).
 *
 * HOW (per text line, per shot):
 *   1. Font metrics from the REAL Inter files in `scripts/fixtures/fonts/`
 *      (static weights 400/700/900, SIL OFL 1.1 — see OFL.txt; fetched
 *      from @fontsource/inter via jsDelivr, 2026-12-10). A minimal pure-JS
 *      WOFF1/TTF parser (no new dependency — `opentype.js`/`fontkit`
 *      are NOT installed in this repo; see DEPENDENCY NOTE below) reads
 *      advance width + cap height per glyph from `hmtx`/`cmap`/`OS/2`.
 *   2. Style model of `signBoardTex` (`src/core/textures.ts`): the draw
 *      code — NOT the call-site opts — decides the real font, size,
 *      ink colour, background and maxWidth. E.g. `poster_kertas` line 0
 *      is cream `#fbf5e8` on the dark-red accent stripe `#9c382c`
 *      (opts.textCol/bg are IGNORED for that style); later lines are
 *      near-black `#241e19` on paper `#dfd5be`.
 *   3. Projection with the repo's own camera model (three.js
 *      PerspectiveCamera, aspect 9/16, copied from
 *      `scripts/qa_prop_readability.mjs`): line glyph-box corners ->
 *      world -> NDC -> screen px on the 1920-tall frame.
 *   4. WCAG contrast of ink vs effective background (emissive adds the
 *      same offset to ink AND bg — it compresses contrast).
 *   5. Overflow: total advance vs canvas width / fillText maxWidth
 *      (canvas condenses text horizontally to fit maxWidth).
 *   6. Mirror: determinant of the plane world matrix < 0 (L060 "HARAPAN").
 *
 * TOKENS (all under the `[TEXT_READABLE]` family):
 *   [TEXT_TOO_SMALL]      cap height < 14 px (body) or em height < 16 px
 *                         (cutaway) on the 1920-tall frame — FAIL.
 *   [TEXT_LOW_CONTRAST]   WCAG ratio < 4.5 (normal) / < 3.0 (large:
 *                         em >= 24 px on screen) — FAIL; header-band line 0
 *                         (poster_kertas stripe) has a calibrated display
 *                         floor of 2.0 — FAIL below it, WARN 2.0–4.5.
 *                         Anything below its floor but above it is WARN,
 *                         never silent.
 *   [TEXT_OUT_OF_FRAME]   any line-box corner |ndc| > 1 — FAIL.
 *   [TEXT_OVERFLOW]       advance > canvas width (clipped), or condense
 *                         scale < 0.5 (glyphs crushed) — FAIL.
 *   [TEXT_MIRRORED]       world-matrix determinant < 0 — FAIL.
 *   [TEXT_FACES_AWAY]     plane +Z faces away from the camera — FAIL.
 *   [TEXT_CONDENSED]      0.5 <= condense scale < 0.9 — WARN.
 *   [TEXT_BG_PARTIAL]     dominant background covers < 80% of the glyph
 *                         box (e.g. caps straddling the poster_kertas
 *                         stripe edge) — WARN.
 *   [TEXT_EMISSIVE_PEAK]  contrast at PEAK emissive intensity < threshold
 *                         while the rest value passes — WARN only (the
 *                         analytic-light diffuse term is not modelled yet;
 *                         the rest value is what FAILs).
 *   [TEXT_FONT_UNMEASURED] line drawn in a non-Inter family (Georgia /
 *                         Trebuchet) — size check skipped — WARN.
 *   [TEXT_STYLE_UNMODELLED] signBoardTex style whose draw code is not
 *                         modelled yet (papan_kapur / seng_jadul /
 *                         neon_box / spanduk_warung) — WARN.
 *   [TEXT_UNRESOLVED]     canvas text with no matching signBoardTex /
 *                         makeLabel call site — font px unknown — WARN.
 *   [TEXT_WORLD_UNBUILDABLE] episode world/story cannot be built — FAIL
 *                         (fail-closed, like the other gates).
 *
 * THRESHOLDS + CALIBRATION (read this before "fixing" a number):
 *   - Body cap height >= 14 px: report §2.2. Verified consistent with
 *     shipped evidence: "BUAT PAK RT" is 18.4 px cap in the S4 wide
 *     (world.ts: "reads in the S5/S10 macros and the S4 wide") and
 *     ~66 px in the S5 macro.
 *   - Cutaway em height >= 16 px: spec E-5 nominally says 24 px
 *     (`preflight-perfect-spec.md` §3.2 E-5), but 24 px is INCONSISTENT
 *     with the shipped R2 PASS: the S33 attribution "HR MUSLIM 657"
 *     is 17.8 px em at the real S33 camera (radius 4.2, fov 38) and the
 *     episode comment + spec §4.2 both record it "terbaca penuh" / PASS.
 *     The gate therefore calibrates the cutaway floor to 16 px em (the
 *     smallest shipped-pass line, 17.8 px, minus ~10% margin) and records
 *     the 24 px value as E5_NOMINAL below for the stills re-calibration.
 *     "px" is TRUE screen px on the 1920-tall portrait frame in both
 *     cases (the frame is 1080x1920; text height is vertical).
 *   - Contrast 4.5 / 3.0: WCAG AA, report §2.2 / §3.2 #14.
 *     Header-band exception (found while building this gate): v2's dalil
 *     labels use accentBg `#d9a24e` (gold), so poster_kertas line 0 is
 *     cream `#fbf5e8` on gold = 2.09 — below WCAG even for large text —
 *     yet R2 stills passed S32/S33 ("terbaca penuh", spec §4.2). The
 *     v2 authors believed "SEMUA label memakai textCol gelap + bg terang"
 *     (cutaway.ts header) — the draw code overrides line-0 ink to cream.
 *     The gate therefore calibrates a display floor of 2.0 for header
 *     bands (line 0 on the accent stripe), WARN 2.0–4.5, FAIL < 2.0;
 *     the floor applies at any size — the same band passed stills at
 *     both the close (S12) and pulled-back (S13) cutaway framings.
 *     This is a calibration from the only shipped evidence available,
 *     flagged for stills re-calibration — not a waiver of the dalil text.
 *     The same stripe with the default red `#9c382c` is 6.4 (clean PASS).
 *
 * SCOPE / LIMITS (honest):
 *   - Kerning is NOT applied (Inter kerns via GPOS, not a `kern` table;
 *     error < ~2% on caps text). No hinting/subpixel model — irrelevant
 *     at our sizes (report §2.2).
 *   - Episode mode resolves text ONLY via signBoardTex / makeLabel call
 *     sites matched by drawn-text equality; custom ctex text (media
 *     screens, diorama skies) and street-builder signs (house numbers,
 *     warung signs, the gerobak spanduk_warung banner — built in
 *     src/core, not the episode files) are reported [TEXT_UNRESOLVED],
 *     not guessed. An unresolved plane is NEVER judged with the default
 *     style's values — only mirror/facing (pure geometry) apply to it.
 *     Closing that gap needs call-site scanning in src/core + a
 *     spanduk_warung style model (follow-up, not v1).
 *   - Size / out-of-frame FAIL only in shots whose `subject` is the
 *     text plane's own prop/group (a wide shot is not required to make
 *     every background label legible); contrast / overflow / mirror /
 *     facing FAIL whenever the plane is in frame. Other shots get
 *     measurements as INFO.
 *   - Emissive-peak contrast is WARN-only (see token list).
 *
 * DEPENDENCY NOTE: `opentype.js` / `fontkit` are NOT in package.json and
 * NOT in node_modules (checked 2026-12-10). Per the build brief they were
 * NOT installed: the minimal pure-JS parser below (~200 lines, Node
 * built-in `zlib` only) covers exactly what this gate needs (advance
 * widths, cap height, cmap formats 4 + 12) and adds zero dependencies.
 * If a future gate needs full shaping (GPOS kerning, ligatures, variable
 * instances), that is the point to evaluate adding `fontkit`.
 *
 * USAGE:
 *   node scripts/qa_text_readable.mjs --self-test [--json]
 *   node scripts/qa_text_readable.mjs --episode <slug> [--shot <id>] [--json]
 *   node scripts/qa_text_readable.mjs --texts <spec.json> [--json]
 *     (spec.json: { "planes": [ TextPlaneSpec, ... ] }; see TextPlaneSpec)
 * Exit: 0 = PASS (warnings allowed), 1 = FAIL, 2 = usage / build error.
 *
 * NOT WIRED to preflight_unified.mjs (checked 2026-12-10: 0 references) —
 * this gate is standalone until the Fase 0 wiring lands.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import zlib from "node:zlib";
import * as THREE from "three";
// NOTE: ./lib/load_ts.mjs is imported LAZILY inside checkEpisode —
// importing it at top level costs ~25 s of startup (TS loader chain)
// and --self-test / --texts never need it.

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const FONT_DIR = path.join(__dirname, "fixtures", "fonts");

// ---------------------------------------------------------------------------
// Thresholds (see header calibration note)
// ---------------------------------------------------------------------------
const BODY_CAP_MIN_PX = 14; // report §2.2, cap height, 1920-tall frame
const CUTAWAY_EM_MIN_PX = 16; // calibrated from shipped S33 (17.8 px em)
const E5_NOMINAL_CUTAWAY_PX = 24; // spec E-5 nominal — inconsistent w/ shipped
const CONTRAST_MIN = 4.5; // WCAG AA normal text
const CONTRAST_MIN_LARGE = 3.0; // WCAG AA large text (em >= 24 px on screen)
const LARGE_EM_PX = 24;
const CONDENSE_WARN = 0.9;
const CONDENSE_FAIL = 0.5;
const BG_COVERAGE_WARN = 0.8;
const DISPLAY_CONTRAST_FLOOR = 2.0; // header-band display floor, see header
const SCREEN_W = 1080;
const SCREEN_H = 1920;

// ---------------------------------------------------------------------------
// Minimal WOFF1 / TTF / OTF parser (advance widths + cap height only)
// ---------------------------------------------------------------------------
function u16(b, o) { return b.readUInt16BE(o); }
function i16(b, o) { return b.readInt16BE(o); }
function u32(b, o) { return b.readUInt32BE(o); }
function tag(b, o) { return b.toString("ascii", o, o + 4); }

/** Inflate a WOFF1 file into { tag: Buffer } of raw sfnt tables. */
function woffTables(buf) {
  if (buf.toString("ascii", 0, 4) !== "wOFF") return null;
  const numTables = u16(buf, 12);
  const tables = {};
  let off = 44;
  for (let i = 0; i < numTables; i++) {
    const t = tag(buf, off);
    const compOff = u32(buf, off + 4);
    const compLen = u32(buf, off + 8);
    const origLen = u32(buf, off + 12);
    let data = buf.subarray(compOff, compOff + compLen);
    if (compLen !== origLen) data = zlib.inflateSync(data);
    tables[t] = Buffer.from(data);
    off += 20;
  }
  return tables;
}

/** Parse a raw sfnt (TTF/OTF) buffer into { tag: Buffer }. */
function sfntTables(buf) {
  const numTables = u16(buf, 4);
  const tables = {};
  let off = 12;
  for (let i = 0; i < numTables; i++) {
    const t = tag(buf, off);
    tables[t] = buf.subarray(u32(buf, off + 8), u32(buf, off + 8) + u32(buf, off + 12));
    off += 16;
  }
  return tables;
}

function parseCmapFormat4(cmap, off) {
  const segCount = u16(cmap, off + 6) / 2;
  const endOff = off + 14;
  const startOff = endOff + 2 * segCount + 2;
  const deltaOff = startOff + 2 * segCount;
  const rangeOff = deltaOff + 2 * segCount;
  const glyphOff = rangeOff + 2 * segCount;
  const map = new Map();
  for (let i = 0; i < segCount; i++) {
    const end = u16(cmap, endOff + 2 * i);
    const start = u16(cmap, startOff + 2 * i);
    const delta = i16(cmap, deltaOff + 2 * i);
    const range = u16(cmap, rangeOff + 2 * i);
    if (start === 0xffff && end === 0xffff) continue;
    for (let c = start; c <= end; c++) {
      let g = 0;
      if (range === 0) g = (c + delta) & 0xffff;
      else {
        const idx = rangeOff + 2 * i + range + 2 * (c - start);
        g = idx + 2 <= cmap.length ? u16(cmap, idx) : 0;
        if (g !== 0) g = (g + delta) & 0xffff;
      }
      map.set(c, g);
    }
  }
  return map;
}

function parseCmapFormat12(cmap, off) {
  const nGroups = u32(cmap, off + 12);
  const map = new Map();
  let p = off + 16;
  for (let i = 0; i < nGroups; i++) {
    const start = u32(cmap, p);
    const end = u32(cmap, p + 4);
    const glyph = u32(cmap, p + 8);
    for (let c = start; c <= end; c++) map.set(c, glyph + (c - start));
    p += 12;
  }
  return map;
}

/**
 * Parse a font file (WOFF1, TTF, OTF/CFF) into metrics.
 * Only the tables this gate needs: head, hhea, maxp, OS/2, hmtx, cmap.
 * CFF outlines are never parsed — advances live in hmtx for OTF too.
 */
export function parseFont(buf) {
  const tables = buf.toString("ascii", 0, 4) === "wOFF" ? woffTables(buf) : sfntTables(buf);
  for (const t of ["head", "hhea", "maxp", "hmtx", "cmap"]) {
    if (!tables[t]) throw new Error(`font is missing required table '${t}'`);
  }
  const head = tables.head;
  const upm = u16(head, 18);
  const hhea = tables.hhea;
  const numHMetrics = u16(hhea, 34);
  const maxp = tables.maxp;
  const numGlyphs = u32(maxp, 4);
  let capHeight = 0;
  if (tables["OS/2"] && tables["OS/2"].length >= 90) {
    capHeight = i16(tables["OS/2"], 88); // sCapHeight (OS/2 v2+)
  }
  if (!capHeight) capHeight = Math.round(upm * 0.7); // fallback, documented
  // hmtx: numHMetrics advances; the rest reuse the last advance.
  const hmtx = tables.hmtx;
  const advances = new Array(numGlyphs);
  let last = 0;
  for (let g = 0; g < numGlyphs; g++) {
    if (g < numHMetrics) last = u16(hmtx, g * 4);
    advances[g] = last;
  }
  // cmap: prefer format 12, else format 4.
  const cmap = tables.cmap;
  const numSub = u16(cmap, 2);
  let glyphMap = null;
  let fmt12 = null;
  let fmt4 = null;
  for (let i = 0; i < numSub; i++) {
    const platform = u16(cmap, 4 + i * 8);
    const encoding = u16(cmap, 6 + i * 8);
    const subOff = u32(cmap, 8 + i * 8);
    const fmt = u16(cmap, subOff);
    if (fmt === 12 && (platform === 3 || platform === 0)) fmt12 = subOff;
    if (fmt === 4 && !fmt4) fmt4 = subOff;
    void encoding;
  }
  if (fmt12 !== null) glyphMap = parseCmapFormat12(cmap, fmt12);
  else if (fmt4 !== null) glyphMap = parseCmapFormat4(cmap, fmt4);
  else throw new Error("font cmap has neither format 12 nor format 4");
  return { upm, capHeight, numGlyphs, advances, glyphMap, capRatio: capHeight / upm };
}

const fontCache = new Map();
/** Closest static Inter weight file for a requested CSS weight. */
function fontFileForWeight(weight) {
  if (weight >= 800) return "Inter-900.woff";
  if (weight >= 600) return "Inter-700.woff";
  return "Inter-400.woff";
}
export function loadInter(weight) {
  const file = fontFileForWeight(weight);
  if (!fontCache.has(file)) {
    const p = path.join(FONT_DIR, file);
    if (!fs.existsSync(p)) throw new Error(`Inter fixture missing: ${p}`);
    fontCache.set(file, parseFont(fs.readFileSync(p)));
  }
  return fontCache.get(file);
}

/** Advance width of `text` in font px (kerning not applied — see header). */
export function measureAdvance(text, font, fontPx) {
  let units = 0;
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    const g = font.glyphMap.get(cp) ?? 0;
    units += font.advances[g] ?? 0;
  }
  return (units / font.upm) * fontPx;
}

// ---------------------------------------------------------------------------
// Colour: parse, composite, WCAG contrast
// ---------------------------------------------------------------------------
export function parseColor(str, backdrop = "#000000") {
  if (typeof str !== "string") return null;
  const s = str.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(s);
  if (hex) {
    const h = hex[1];
    const [r, g, b] = h.length === 3
      ? [h[0] + h[0], h[1] + h[1], h[2] + h[2]]
      : [h.slice(0, 2), h.slice(2, 4), h.slice(4, 6)];
    return [parseInt(r, 16), parseInt(g, 16), parseInt(b, 16)];
  }
  const rgba = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)(?:[,\s/]+([\d.]+))?\s*\)$/.exec(s);
  if (rgba) {
    const a = rgba[4] === undefined ? 1 : parseFloat(rgba[4]);
    const bg = parseColor(backdrop);
    if (!bg) return null;
    return [0, 1, 2].map((i) => Math.round(parseInt(rgba[i + 1], 10) * a + bg[i] * (1 - a)));
  }
  return null;
}

function linChannel(c) {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
}
export function relativeLuminance(rgb) {
  return 0.2126 * linChannel(rgb[0]) + 0.7152 * linChannel(rgb[1]) + 0.0722 * linChannel(rgb[2]);
}
export function contrastRatio(fgRgb, bgRgb) {
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bgRgb);
  const [hi, lo] = l1 >= l2 ? [l1, l2] : [l2, l1];
  return (hi + 0.05) / (lo + 0.05);
}

/** sRGB channels scaled by `k`, clamped (emissive-only background model). */
export function scaleRgb(rgb, k) {
  return rgb.map((c) => Math.max(0, Math.min(255, Math.round(c * k))));
}
/** Additive emissive: base + emissive * intensity, clamped. */
export function addEmissive(baseRgb, emissiveRgb, intensity) {
  return baseRgb.map((c, i) => Math.max(0, Math.min(255, Math.round(c + emissiveRgb[i] * intensity))));
}

// ---------------------------------------------------------------------------
// signBoardTex style model — transcribed from src/core/textures.ts.
// The DRAW CODE decides the real font/ink/bg, not the call-site opts.
// Only styles verified line-by-line are modelled; the rest WARN.
//   poster_kertas   textures.ts ~360-380 (verified)
//   plat_nomor_rumah textures.ts ~388-410 (verified)
//   papan_kayu_cat  textures.ts ~415-460 default branch (partial: Georgia
//                   line 0 is NOT Inter — size unmeasured; bg is the exact
//                   wood tone, replicated from the texture RNG
//                   `makeTexRng` — see woodToneForPlane below)
//   papan_kapur / seng_jadul / neon_box / spanduk_warung: UNMODELLED
//     (Georgia/Trebuchet display faces, or branch not transcribed)
// ---------------------------------------------------------------------------
const DULL_LIGHTS = new Set(["#f6f0dc", "#ffffff", "#ebe2cb", "#efe5cf", "#e8dfc8", "#d9cdb6", "#d6cab2", "#cfc2a5", "#c7bca2", "#c7bda4", "#c9bfa6", "#c9bea6", "#b2a489", "#b5a88f", "#b0a388"]);
const WOOD_TONES = ["#5c3f28", "#4d3121", "#6b4c32", "#755639"];

/** Exact replica of makeTexRng in src/core/textures.ts:149-156. */
function texRng(seedKey) {
  let seed = 1337;
  for (let c = 0; c < seedKey.length; c++) seed = (seed * 31 + seedKey.charCodeAt(c)) >>> 0;
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

/**
 * Exact papan_kayu_cat background: the draw code picks
 * woodTones[floor(rng()*4)] as its FIRST rng() call when bg is default
 * or dull; an explicit non-dull bg is used as-is. The texture key is
 * `${key}_${style}${weathered ? "_w" : ""}`. Without the call-site key
 * the lightest tone is used (worst case, never overstating contrast).
 */
function woodToneForPlane(plane) {
  const bg = (plane.bg || "#5c3f28").toLowerCase();
  if (bg !== "#5c3f28" && !DULL_LIGHTS.has(bg)) return plane.bg;
  if (!plane.key) return "#755639";
  const rng = texRng(`${plane.key}_papan_kayu_cat${plane.weathered ? "_w" : ""}`);
  return WOOD_TONES[Math.floor(rng() * WOOD_TONES.length)];
}

const STYLE_MODEL = {
  poster_kertas: {
    family: "Inter",
    weight: 800,
    sizeFactor: (i) => (i === 0 ? 0.9 : 0.72),
    maxWidthFrac: 0.84,
    // Line 0 sits on the accent stripe (rect 18,22,w-36,h*0.22); other
    // lines sit on the paper. yPos is the textBaseline=middle centre.
    lineGeom: (i, w, h) => ({
      yPos: i === 0 ? 22 + h * 0.11 : h * 0.44 + (i - 1) * (h * 0.2),
      ink: i === 0 ? "#fbf5e8" : "#241e19",
      // bg region of the line's glyph box: stripe rect for line 0.
      bgRect: i === 0 ? { x: 18, y: 22, w: w - 36, h: Math.round(h * 0.22) } : null,
      bg: "#dfd5be",
      accentDefault: "#9c382c",
    }),
  },
  plat_nomor_rumah: {
    family: "Inter",
    weight: 900,
    sizeFactor: (i) => (i === 0 ? 1.0 : 0.72),
    maxWidthFrac: 0.82,
    lineGeom: (i, w, h, lines, opts) => ({
      yPos: (h / (lines.length + 1)) * (i + 1),
      ink: "#f4f6f8",
      bgRect: null,
      bg: plateBg(opts),
      accentDefault: null,
    }),
  },
  papan_kayu_cat: {
    family: null, // Georgia 800 / Trebuchet 700 — not Inter, unmeasured
    weight: 800,
    sizeFactor: (i) => (i === 0 ? 1.0 : 0.72),
    maxWidthFrac: 0.86,
    lineGeom: (i, w, h, lines, opts) => ({
      yPos: (h / (lines.length + 1)) * (i + 1),
      ink: i === 0 ? opts.accentCol || "#f2e7ce" : "#dfcaa0",
      bgRect: null,
      // Exact wood tone via the replicated texture RNG (see above);
      // worst case only when the call-site key is unknown.
      bg: woodToneForPlane(opts),
      accentDefault: null,
    }),
  },
};

function plateBg(opts) {
  const bg = (opts.bg || "#5c3f28").toLowerCase();
  return bg !== "#5c3f28" && !DULL_LIGHTS.has(bg) ? opts.bg : "#1a3f73";
}

// ---------------------------------------------------------------------------
// Projection (camera model copied from scripts/qa_prop_readability.mjs)
// ---------------------------------------------------------------------------
function makeCamera(cam) {
  const camera = new THREE.PerspectiveCamera(cam.fov, SCREEN_W / SCREEN_H, 0.1, 600);
  camera.position.set(...cam.pos);
  camera.lookAt(new THREE.Vector3(...cam.look));
  camera.updateMatrixWorld();
  return camera;
}

function projectPoint(camera, p) {
  const v = new THREE.Vector3(...p).project(camera);
  if (v.z > 1 || v.z < -1) return null;
  return { nx: v.x, ny: v.y, sx: ((v.x + 1) / 2) * SCREEN_W, sy: ((1 - v.y) / 2) * SCREEN_H, behind: false };
}

/** Determinant of the upper 3x3 of a Matrix4 (< 0 = mirrored). */
function matrixDet3(m) {
  const e = m.elements;
  return (
    e[0] * (e[5] * e[10] - e[6] * e[9]) -
    e[4] * (e[1] * e[10] - e[2] * e[9]) +
    e[8] * (e[1] * e[6] - e[2] * e[5])
  );
}

// ---------------------------------------------------------------------------
// TextPlaneSpec — one canvas-texture plane in the world.
//   { id, lines: string[], style?, fontSize?, fontPx?, weight?, family?,
//     textCol?, bg?, accentBg?, emissive?, emissiveIntensity?,
//     emissivePeakIntensity?, canvasW, canvasH, planeW, planeH,
//     position: [x,y,z], rotation: [rx,ry,rz] (rad, XYZ), scale?,
//     matrix?: 16-number array (overrides position/rotation),
//     kind: "body" | "cutaway", group?: string (ancestor names for subject
//     matching), source?: string }
// For signBoardTex planes, fontSize/style/textCol/bg/accentBg come from the
// call site and the STYLE_MODEL above derives the real per-line values.
// ---------------------------------------------------------------------------
function resolveLineSpec(plane, lineIndex) {
  const text = plane.lines[lineIndex];
  // Direct spec (fixtures / --texts): explicit font + colours, no style.
  // Also treated as direct: an explicit fontPx with no style at all.
  if (plane.direct || (plane.fontPx !== undefined && plane.style === undefined)) {
    return {
      text, family: plane.family ?? "Inter", weight: plane.weight ?? 700,
      fontPx: plane.fontPx ?? 40, ink: plane.textCol ?? "#000000",
      bg: plane.bg ?? "#ffffff", bgRect: null,
      yPos: (plane.canvasH || 256) / 2, maxWidthFrac: 1.0,
      unmodelledStyle: null,
    };
  }
  const style = plane.style || "papan_kayu_cat";
  const model = STYLE_MODEL[style];
  const fontSize = plane.fontSize ?? 54;
  if (!model) {
    // Unmodelled style: fall back to the call-site values, Inter metrics.
    return {
      text, unmodelledStyle: style, family: "Inter",
      weight: plane.weight ?? 900, fontPx: fontSize,
      ink: plane.textCol ?? "#f2e7ce", bg: plane.bg ?? "#5c3f28",
      bgRect: null, yPos: ((plane.canvasH || 256) / ((plane.lines?.length || 1) + 1)) * (lineIndex + 1),
      maxWidthFrac: 0.84,
    };
  }
  const g = model.lineGeom(lineIndex, plane.canvasW, plane.canvasH, plane.lines, plane);
  const fontPx = Math.round(fontSize * model.sizeFactor(lineIndex));
  // poster_kertas line 0 bg is the accent stripe (opts.accentBg or default).
  let bg = g.bg;
  if (style === "poster_kertas" && lineIndex === 0) bg = plane.accentBg ?? g.accentDefault;
  return {
    text, family: model.family, weight: model.weight, fontPx,
    ink: plane.textCol && style !== "poster_kertas" && style !== "plat_nomor_rumah" ? plane.textCol : g.ink,
    bg, bgRect: g.bgRect, yPos: g.yPos, maxWidthFrac: model.maxWidthFrac,
    unmodelledStyle: null,
  };
}

/**
 * Effective background colour of a line: base bg, plus material emissive
 * (additive, same offset also lifts the ink — see checkLine).
 * `emissive` may be a hex string; `intensity` the rest value.
 */
function effectiveBg(line, plane, intensity) {
  let bgRgb = parseColor(line.bg);
  if (!bgRgb) return null;
  if (plane.emissive && intensity) {
    const em = parseColor(plane.emissive);
    if (em) bgRgb = addEmissive(bgRgb, em, intensity);
  }
  return bgRgb;
}
function effectiveInk(line, plane, intensity) {
  let inkRgb = parseColor(line.ink);
  if (!inkRgb) return null;
  if (plane.emissive && intensity) {
    const em = parseColor(plane.emissive);
    if (em) inkRgb = addEmissive(inkRgb, em, intensity);
  }
  return inkRgb;
}

/**
 * Check one text plane against one camera. Returns findings:
 * [{ token, severity: "FAIL"|"WARN", detail, line?, value? }]
 * `subjectRelevant` gates the size / out-of-frame FAILs (see header).
 */
export function checkTextPlane(plane, cam, kind, subjectRelevant) {
  const findings = [];
  const id = plane.id || "(plane)";
  const camera = makeCamera(cam);
  const m = plane.matrix
    ? new THREE.Matrix4().fromArray(plane.matrix)
    : new THREE.Matrix4().compose(
        new THREE.Vector3(...(plane.position || [0, 0, 0])),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(...(plane.rotation || [0, 0, 0]))),
        new THREE.Vector3(...(plane.scale || [1, 1, 1])),
      );
  // Mirror: determinant < 0 (L060 "HARAPAN"). A mirrored label only
  // blocks the render in a shot where it is the subject; in background
  // shots it is a WARN (backs of signs are normal scenery).
  const det = matrixDet3(m);
  if (det < 0) {
    findings.push({ token: "[TEXT_MIRRORED]", severity: subjectRelevant ? "FAIL" : "WARN", line: null, value: det.toFixed(3),
      detail: `'${id}': world-matrix determinant ${det.toFixed(3)} < 0 — the plane is mirrored, its text reads backwards.` });
  }
  // Facing: plane +Z (texture front) must face the camera — same gating.
  const centerLocal = new THREE.Vector3(0, 0, 0).applyMatrix4(m);
  const normal = new THREE.Vector3(0, 0, 1).transformDirection(m);
  const toCam = new THREE.Vector3(...cam.pos).sub(centerLocal);
  if (normal.dot(toCam) <= 0) {
    findings.push({ token: "[TEXT_FACES_AWAY]", severity: subjectRelevant ? "FAIL" : "WARN", line: null, value: normal.dot(toCam).toFixed(2),
      detail: `'${id}': texture face points away from the camera (normal·toCam ${normal.dot(toCam).toFixed(2)} <= 0) — the text is on the far side.` });
  }
  const canvasW = plane.canvasW;
  const canvasH = plane.canvasH;
  const planeW = plane.planeW;
  const planeH = plane.planeH;
  // Specified = the plane carries REAL typography (a matched call site, a
  // direct spec, or an explicit fontPx). Unmatched canvas text (street
  // signs drawn by builders in src/core) has NO known font/ink/bg — it
  // must NEVER be judged with the default style's values (2026-12-10:
  // an unmatched spanduk_warung banner was "failing" papan_kayu_cat
  // contrast 4.16 with invented numbers). Only mirror/facing (pure
  // geometry, above) apply to unspecified planes.
  const specified = !!(plane.direct || plane.style || plane.fontPx !== undefined);
  if (!canvasW || !canvasH || !planeW || !planeH) {
    findings.push({ token: "[TEXT_UNRESOLVED]", severity: "WARN", line: null, value: null,
      detail: `'${id}': canvas/plane size unknown — cannot measure text.` });
    return findings;
  }
  const pxPerM = { x: canvasW / planeW, y: canvasH / planeH };

  for (let li = 0; li < plane.lines.length; li++) {
    if (!specified) continue; // unresolved: episode mode already WARNed
    const line = resolveLineSpec(plane, li);
    const label = `'${id}' line ${li + 1} "${line.text}"`;
    if (line.unmodelledStyle) {
      findings.push({ token: "[TEXT_STYLE_UNMODELLED]", severity: "WARN", line: li, value: line.unmodelledStyle,
        detail: `${label}: signBoardTex style '${line.unmodelledStyle}' is not modelled yet — size/contrast use call-site values, verify in proof set.` });
    }
    // --- font metrics -------------------------------------------------
    let font = null;
    let advance = null;
    let capPxTex = null;
    if (line.family === "Inter") {
      try {
        font = loadInter(line.weight);
        advance = measureAdvance(line.text, font, line.fontPx);
        capPxTex = line.fontPx * font.capRatio;
      } catch (e) {
        findings.push({ token: "[TEXT_UNRESOLVED]", severity: "WARN", line: li, value: e.message,
          detail: `${label}: cannot load Inter metrics (${e.message}) — size check skipped.` });
      }
    } else {
      findings.push({ token: "[TEXT_FONT_UNMEASURED]", severity: "WARN", line: li, value: line.family || "?",
        detail: `${label}: drawn in '${line.family || "?"}' (not Inter) — no font file, size check skipped; contrast still checked.` });
    }
    // --- overflow / condense ------------------------------------------
    const maxWidth = canvasW * line.maxWidthFrac;
    let condense = 1;
    if (advance !== null) {
      if (advance > maxWidth) {
        condense = maxWidth / advance;
        if (condense < CONDENSE_FAIL) {
          findings.push({ token: "[TEXT_OVERFLOW]", severity: "FAIL", line: li, value: condense.toFixed(2),
            detail: `${label}: advance ${advance.toFixed(0)} px > maxWidth ${maxWidth.toFixed(0)} px (condense ${condense.toFixed(2)} < ${CONDENSE_FAIL}) — glyphs crushed to fit.` });
        } else if (condense < CONDENSE_WARN) {
          findings.push({ token: "[TEXT_CONDENSED]", severity: "WARN", line: li, value: condense.toFixed(2),
            detail: `${label}: advance ${advance.toFixed(0)} px > maxWidth ${maxWidth.toFixed(0)} px — canvas condenses it ${condense.toFixed(2)}x horizontally.` });
        }
      } else if (advance > canvasW) {
        findings.push({ token: "[TEXT_OVERFLOW]", severity: "FAIL", line: li, value: advance.toFixed(0),
          detail: `${label}: advance ${advance.toFixed(0)} px > canvas width ${canvasW} px — text is clipped at the edge.` });
      }
    }
    // --- glyph box in texture px -> plane local -> world -> NDC -------
    // Only when the font was REALLY measured (Inter). For unmeasured
    // families (Georgia/Trebuchet) there is no advance and no cap height
    // — a 0.7 fallback would fabricate a size verdict, so the box, the
    // size check and the out-of-frame check are all skipped; contrast
    // (real colours) still runs below.
    const measured = font !== null;
    let capScreenPx = null;
    let emScreenPx = null;
    let projected = null;
    let inFrame = false;
    let boxTex = null; // glyph box in texture px (measured fonts only)
    if (measured) {
      const effAdvance = Math.min(advance, maxWidth);
      const emPxTex = line.fontPx;
      const capPx = capPxTex;
      boxTex = {
        x0: canvasW / 2 - effAdvance / 2, x1: canvasW / 2 + effAdvance / 2,
        y0: line.yPos - capPx / 2, y1: line.yPos + capPx / 2,
      };
      const toLocal = (tx, ty) => [
        ((tx / canvasW) - 0.5) * planeW,
        (0.5 - (ty / canvasH)) * planeH,
        0,
      ];
      const corners = [
        toLocal(boxTex.x0, boxTex.y0), toLocal(boxTex.x1, boxTex.y0),
        toLocal(boxTex.x1, boxTex.y1), toLocal(boxTex.x0, boxTex.y1),
      ].map((p) => new THREE.Vector3(...p).applyMatrix4(m).toArray());
      projected = corners.map((p) => projectPoint(camera, p));
      const centerProj = projectPoint(camera, new THREE.Vector3(0, 0, 0).applyMatrix4(m).toArray());
      inFrame = centerProj !== null && Math.abs(centerProj.nx) <= 1 && Math.abs(centerProj.ny) <= 1;
      if (projected.every(Boolean)) {
        // Vertical size from the two left corners (same x, y0 vs y1).
        capScreenPx = Math.abs(projected[0].sy - projected[3].sy);
        emScreenPx = capScreenPx / (capPx / emPxTex);
      }
    }
    // --- contrast (rest emissive intensity) ----------------------------
    const restI = plane.emissiveIntensity ?? (plane.emissive ? 0.05 : 0);
    const inkRgb = effectiveInk(line, plane, restI);
    const bgRgb = effectiveBg(line, plane, restI);
    let ratio = null;
    if (inkRgb && bgRgb) {
      // poster_kertas line 0: glyph box straddles the stripe edge — use
      // the DOMINANT bg (stripe vs paper) by covered fraction.
      let useBg = bgRgb;
      let coverage = 1;
      if (line.bgRect && boxTex) {
        const r = line.bgRect;
        const ix0 = Math.max(boxTex.x0, r.x);
        const ix1 = Math.min(boxTex.x1, r.x + r.w);
        const iy0 = Math.max(boxTex.y0, r.y);
        const iy1 = Math.min(boxTex.y1, r.y + r.h);
        const inter = Math.max(0, ix1 - ix0) * Math.max(0, iy1 - iy0);
        const area = (boxTex.x1 - boxTex.x0) * (boxTex.y1 - boxTex.y0);
        coverage = area > 0 ? inter / area : 0;
        if (coverage < BG_COVERAGE_WARN) {
          findings.push({ token: "[TEXT_BG_PARTIAL]", severity: "WARN", line: li, value: coverage.toFixed(2),
            detail: `${label}: dominant bg covers only ${(coverage * 100).toFixed(0)}% of the glyph box (caps straddle the stripe edge) — edge glyphs sit on the wrong bg.` });
        }
        if (coverage < 0.5) {
          // Majority of the glyphs are NOT on the stripe: contrast them
          // against the paper instead (the stripe is not their bg).
          const paperRgb = parseColor("#dfd5be");
          if (paperRgb) useBg = effectiveBg({ ...line, bg: "#dfd5be" }, plane, restI);
        }
      }
      ratio = contrastRatio(inkRgb, useBg);
      const large = emScreenPx !== null && emScreenPx >= LARGE_EM_PX;
      // Header band (signBoardTex line 0 on the accent stripe) is a
      // designed graphic, not body text: calibrated display floor 2.0.
      // Evidence: the gold stripe 2.09 passed R2 stills at BOTH cutaway
      // framings (v2 S32/S33, kurma S12/S13 — "terbaca penuh"); the
      // cream-on-red 6.4 also passes. A header below 2.0 FAILs like
      // anything else; 2.0–4.5 is WARN (below AA).
      const isHeaderBand = !!line.bgRect && li === 0;
      let min = large ? CONTRAST_MIN_LARGE : CONTRAST_MIN;
      if (isHeaderBand && ratio >= DISPLAY_CONTRAST_FLOOR) min = DISPLAY_CONTRAST_FLOOR;
      if (ratio < min) {
        findings.push({ token: "[TEXT_LOW_CONTRAST]", severity: "FAIL", line: li, value: ratio.toFixed(2),
          detail: `${label}: WCAG contrast ${ratio.toFixed(2)} < ${min} (ink ${line.ink} vs bg ${line.bg}${plane.emissive ? ` + emissive ${plane.emissive}x${restI}` : ""})${large ? " (large text, 3.0 floor)" : ""}${isHeaderBand ? " (header band, 2.0 floor)" : ""}.` });
      } else if (ratio < CONTRAST_MIN) {
        findings.push({ token: "[TEXT_LOW_CONTRAST]", severity: "WARN", line: li, value: ratio.toFixed(2),
          detail: `${label}: WCAG contrast ${ratio.toFixed(2)} is below AA 4.5 but above its ${min} floor${large ? " (large text)" : ""}${isHeaderBand ? " (header band)" : ""} — readable at this size, but fragile; darken the band or the ink.` });
      }
      // Peak emissive: WARN-only (analytic-light diffuse term unmodelled).
      const peakI = plane.emissivePeakIntensity;
      if (plane.emissive && peakI !== undefined && peakI > restI) {
        const peakRatio = contrastRatio(effectiveInk(line, plane, peakI), effectiveBg(line, plane, peakI));
        if (peakRatio < min) {
          findings.push({ token: "[TEXT_EMISSIVE_PEAK]", severity: "WARN", line: li, value: peakRatio.toFixed(2),
            detail: `${label}: contrast at PEAK emissive x${peakI} is ${peakRatio.toFixed(2)} < ${min} (rest x${restI} is ${ratio.toFixed(2)}) — the glow-up may wash the text out; confirm on the proof-set frame.` });
        }
      }
    } else {
      findings.push({ token: "[TEXT_UNRESOLVED]", severity: "WARN", line: li, value: null,
        detail: `${label}: ink/bg colour unparsable ('${line.ink}' / '${line.bg}') — contrast check skipped.` });
    }
    // --- size + frame (subject-gated FAILs; measured fonts only) -------
    const sizeVal = kind === "cutaway" ? emScreenPx : capScreenPx;
    if (!measured) {
      // Unmeasured family: no box, no size verdict (the WARN above stands).
    } else if (sizeVal === null) {
      if (inFrame === false) {
        if (subjectRelevant) {
          findings.push({ token: "[TEXT_OUT_OF_FRAME]", severity: "FAIL", line: li, value: null,
            detail: `${label}: plane centre does not project inside the frame — the text is not on screen at all in this shot.` });
        }
      } else {
        findings.push({ token: "[TEXT_UNRESOLVED]", severity: "WARN", line: li, value: null,
          detail: `${label}: line corners do not project (behind camera?) — size check skipped.` });
      }
    } else {
      const sizeMin = kind === "cutaway" ? CUTAWAY_EM_MIN_PX : BODY_CAP_MIN_PX;
      const sizeName = kind === "cutaway" ? "em height" : "cap height";
      if (projected.some((p) => p === null || Math.abs(p.nx) > 1 || Math.abs(p.ny) > 1)) {
        const sev = subjectRelevant ? "FAIL" : "WARN";
        findings.push({ token: "[TEXT_OUT_OF_FRAME]", severity: sev, line: li,
          value: projected.map((p) => (p ? `(${p.nx.toFixed(2)},${p.ny.toFixed(2)})` : "null")).join(" "),
          detail: `${label}: line box leaves the frame (corners ${projected.map((p) => (p ? `(${p.nx.toFixed(2)},${p.ny.toFixed(2)})` : "null")).join(" ")}).` });
      }
      if (sizeVal < sizeMin) {
        const sev = subjectRelevant ? "FAIL" : "WARN";
        findings.push({ token: "[TEXT_TOO_SMALL]", severity: sev, line: li, value: sizeVal.toFixed(1),
          detail: `${label}: ${sizeName} ${sizeVal.toFixed(1)} px < ${sizeMin} px (${kind}, ${E5_NOMINAL_CUTAWAY_PX} px nominal per E-5; see header calibration) at this camera.` });
      }
    }
    void font;
    void ratio;
  }
  return findings;
}

// ---------------------------------------------------------------------------
// Call-site scanner: signBoardTex / makeLabel in episode + cutaway sources
// ---------------------------------------------------------------------------
function extractBalanced(src, startIdx) {
  let depth = 0;
  let i = startIdx;
  for (; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") { depth--; if (depth === 0) return src.slice(startIdx, i + 1); }
  }
  return null;
}
function parseStringArray(s) {
  const out = [];
  const re = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'/g;
  let m;
  while ((m = re.exec(s))) out.push((m[1] ?? m[2] ?? "").replace(/\\"/g, '"').replace(/\\'/g, "'"));
  return out;
}
function parseOptsLiteral(objStr) {
  const opts = {};
  const str = (k, re) => { const m = re.exec(objStr); if (m) opts[k] = m[1]; };
  str("bg", /bg:\s*"([^"]+)"/);
  str("textCol", /textCol:\s*"([^"]+)"/);
  str("accentBg", /accentBg:\s*"([^"]+)"/);
  str("accentCol", /accentCol:\s*"([^"]+)"/);
  str("emissive", /emissive:\s*"([^"]+)"/);
  str("style", /style:\s*"([^"]+)"/);
  const num = (k, re) => { const m = re.exec(objStr); if (m) opts[k] = parseFloat(m[1]); };
  num("fontSize", /fontSize:\s*([\d.]+)/);
  num("w", /\bw:\s*([\d.]+)/);
  num("h", /\bh:\s*([\d.]+)/);
  if (/weathered:\s*true/.test(objStr)) opts.weathered = true;
  return opts;
}

/**
 * Scan source for signBoardTex(key, [lines], {...}) and
 * makeLabel(key, [lines], "style", w, h, {...}) calls.
 * Returns [{ key, lines, opts }] — opts carry fontSize/w/h/bg/textCol/
 * accentBg/style/emissive. makeLabel fixes canvas 1024 x 1024*h/w.
 */
export function scanTextCallSites(src) {
  const out = [];
  const re = /(signBoardTex|makeLabel)\s*\(\s*"([^"]+)"\s*,\s*\[([\s\S]*?)\]\s*,/g;
  let m;
  while ((m = re.exec(src))) {
    const [, fn, key, linesRaw] = m;
    const lines = parseStringArray(linesRaw);
    if (!lines.length) continue;
    const rest = src.slice(m.index + m[0].length);
    // makeLabel: next args are "style", w, h, then opts {…}
    let opts = {};
    if (fn === "makeLabel") {
      const head = /^(\s*"([^"]+)"\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*,)?\s*\{/.exec(rest);
      if (head && head[2]) {
        opts.style = head[2];
        opts.planeW = parseFloat(head[3]);
        opts.planeH = parseFloat(head[4]);
        opts.canvasW = 1024;
        opts.canvasH = Math.round(1024 * (opts.planeH / opts.planeW));
      }
      const braceIdx = rest.indexOf("{");
      if (braceIdx >= 0) {
        const obj = extractBalanced(rest, braceIdx);
        if (obj) opts = { ...opts, ...parseOptsLiteral(obj) };
      }
      if (rest.trimStart().startsWith("}")) { /* no opts */ }
    } else {
      const braceIdx = rest.indexOf("{");
      const parenIdx = rest.indexOf(")");
      if (braceIdx >= 0 && (parenIdx < 0 || braceIdx < parenIdx)) {
        const obj = extractBalanced(rest, braceIdx);
        if (obj) opts = parseOptsLiteral(obj);
      }
    }
    out.push({ key, lines, opts, fn });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Episode mode — build the real world, join canvas textures to call sites
// ---------------------------------------------------------------------------
function shotAt(shots, f) {
  return shots.find((s) => f >= s.a && f < s.b) ?? shots[0];
}

function ancestorNames(mesh) {
  const names = [];
  let p = mesh;
  while (p) {
    if (p.name) names.push(p.name);
    p = p.parent;
  }
  return names;
}

function subjectMatches(shot, names, slug) {
  const subj = (shot.subject || "").toLowerCase().replace(/[-_]/g, "");
  if (!subj) return false;
  const slugNorm = (slug || "").toLowerCase().replace(/[-_]/g, "");
  // Only the mesh itself + its parent group count. Distant ancestors are
  // generated street/world groups whose names contain the episode slug
  // (e.g. "gh_street_kurma_di_pintu_pak_rt_b6") — they contain almost
  // every subject string and made every plane "subject-relevant".
  const near = names.slice(0, 2);
  return near.some((n) => {
    const l = n.toLowerCase().replace(/[-_]/g, "");
    if (!l) return false;
    if (slugNorm && l.includes(slugNorm)) return false;
    return l === subj || l.includes(subj) || subj.includes(l);
  });
}

async function checkEpisode(slug, onlyShot) {
  const failures = [];
  const warnings = [];
  const info = [];
  let loadTsModule = null;
  let installDomCanvasStub = null;
  try {
    ({ loadTsModule, installDomCanvasStub } = await import("./lib/load_ts.mjs"));
  } catch (e) {
    return { failures: [`[TEXT_WORLD_UNBUILDABLE] scripts/lib/load_ts.mjs could not be loaded (${e.message}) — cannot build the episode world (fail-closed).`], warnings, info };
  }
  const epDir = path.join(REPO_ROOT, "src", "series", slug);
  if (!fs.existsSync(path.join(epDir, "story.ts"))) {
    return { failures: [`[TEXT_WORLD_UNBUILDABLE] episode not found: ${slug}`], warnings, info };
  }
  let storyMod;
  try {
    storyMod = loadTsModule(path.join(epDir, "story.ts"));
  } catch (e) {
    return { failures: [`[TEXT_WORLD_UNBUILDABLE] ${slug}: story.ts failed to load (${e.message})`], warnings, info };
  }
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : [];
  const evalCam = typeof storyMod.evalCam === "function"
    ? storyMod.evalCam
    : typeof storyMod.cameraFor === "function"
      ? (f) => storyMod.cameraFor(shotAt(shots, f).id, f)
      : null;
  if (!evalCam) {
    return { failures: [`[TEXT_WORLD_UNBUILDABLE] ${slug}: no evalCam/cameraFor in story.ts — cannot project shots (fail-closed)`], warnings, info };
  }
  installDomCanvasStub();
  let world;
  let worldSrc = "";
  let cutawaySrc = "";
  try {
    const worldMod = loadTsModule(path.join(epDir, "world.ts"));
    worldSrc = fs.readFileSync(path.join(epDir, "world.ts"), "utf8");
    if (fs.existsSync(path.join(epDir, "cutaway.ts"))) cutawaySrc = fs.readFileSync(path.join(epDir, "cutaway.ts"), "utf8");
    const builderName = Object.keys(worldMod).find((k) => /^create.*World$/.test(k) && typeof worldMod[k] === "function");
    if (!builderName) {
      return { failures: [`[TEXT_WORLD_UNBUILDABLE] ${slug}: no exported create*World builder in world.ts (fail-closed)`], warnings, info };
    }
    const built = worldMod[builderName].length === 0
      ? worldMod[builderName]()
      : worldMod[builderName]({ assets: { hdris: {}, pbr: {}, glbs: {} } });
    world = built?.root ?? built;
    if (!world || !world.isGroup) {
      return { failures: [`[TEXT_WORLD_UNBUILDABLE] ${slug}: ${builderName}() did not return a world with .root (fail-closed)`], warnings, info };
    }
  } catch (e) {
    return { failures: [`[TEXT_WORLD_UNBUILDABLE] ${slug}: world build threw (${e.message}) (fail-closed)`], warnings, info };
  }
  world.updateMatrixWorld(true);

  // Join: call sites (world.ts + cutaway.ts) keyed by drawn-text set.
  const callSites = [...scanTextCallSites(worldSrc), ...scanTextCallSites(cutawaySrc)];
  const byTextSet = new Map();
  for (const cs of callSites) {
    byTextSet.set([...cs.lines].sort().join("\n"), cs);
  }

  // Collect canvas-texture planes.
  const planes = [];
  world.traverse((o) => {
    if (!o.isMesh || !o.material) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const mat of mats) {
      const tex = mat?.map;
      const ops = tex?.image?.__drawOps;
      if (!tex || !ops || !ops.drawnTexts?.length) continue;
      const geo = o.geometry;
      if (!geo?.parameters || geo.parameters.width === undefined) continue;
      const drawn = [...new Set(ops.drawnTexts.map((s) => String(s).trim()).filter(Boolean))].sort();
      const key = drawn.join("\n");
      const cs = byTextSet.get(key);
      const names = ancestorNames(o);
      const plane = {
        id: cs?.key || o.name || names[1] || "(canvas-text)",
        lines: cs ? cs.lines : drawn,
        canvasW: tex.image.width || 256,
        canvasH: tex.image.height || 256,
        planeW: geo.parameters.width,
        planeH: geo.parameters.height,
        matrix: o.matrixWorld.elements.slice(),
        group: names.join(" > "),
        source: cs ? `${cs.fn}(${cs.key})` : "unmatched ctex",
      };
      if (cs) {
        plane.key = cs.key;
        plane.weathered = cs.opts.weathered;
        plane.style = cs.opts.style || "papan_kayu_cat";
        plane.fontSize = cs.opts.fontSize ?? (cs.fn === "makeLabel" ? 50 : 54);
        if (cs.opts.w) plane.canvasW = cs.opts.w;
        if (cs.opts.h) plane.canvasH = cs.opts.h;
        if (cs.fn === "makeLabel") {
          plane.canvasW = cs.opts.canvasW || 1024;
          plane.canvasH = cs.opts.canvasH || 256;
          plane.planeW = cs.opts.planeW ?? plane.planeW;
          plane.planeH = cs.opts.planeH ?? plane.planeH;
        }
        plane.bg = cs.opts.bg;
        plane.textCol = cs.opts.textCol;
        plane.accentBg = cs.opts.accentBg;
        plane.accentCol = cs.opts.accentCol;
        // Material emissive (makeLabel standard:true): rest intensity from
        // the material; peak is time-driven — WARN-only, not modelled here.
        if (mat?.emissive && mat.emissiveIntensity !== undefined) {
          const e = mat.emissive;
          const hex = `#${((Math.round(e.r * 255) << 16) | (Math.round(e.g * 255) << 8) | Math.round(e.b * 255)).toString(16).padStart(6, "0")}`;
          if (hex !== "#000000") {
            plane.emissive = hex;
            plane.emissiveIntensity = mat.emissiveIntensity;
          }
        }
      } else {
        warnings.push(`[TEXT_UNRESOLVED] '${plane.id}' (${plane.group}): canvas text [${drawn.join(" | ")}] has no signBoardTex/makeLabel call site — font px unknown, size check skipped.`);
      }
      planes.push(plane);
    }
  });

  if (!planes.length) info.push(`no canvas-text planes found in ${slug}.`);
  const seen = new Set();
  const shotsToCheck = onlyShot ? shots.filter((s) => s.id === onlyShot) : shots;
  for (const shot of shotsToCheck) {
    const f = Math.floor((shot.a + shot.b) / 2);
    let cam;
    try {
      cam = evalCam(f);
    } catch (e) {
      failures.push(`[TEXT_WORLD_UNBUILDABLE] ${slug} S${shot.id}: evalCam(${f}) threw (${e.message})`);
      continue;
    }
    const kind = /cutaway/i.test(shot.scene || "") ? "cutaway" : "body";
    for (const plane of planes) {
      // Cutaway rigs (dalilCutaway group) are staged apart and only shown
      // in cutaway shots (world.ts drives them on cutaway shots only) —
      // never judge them in street shots where they are hidden.
      if (kind !== "cutaway" && /cutaway|dalil/i.test(plane.group)) continue;
      // Only judge a plane in shots where it is on screen.
      const center = new THREE.Vector3(0, 0, 0).applyMatrix4(new THREE.Matrix4().fromArray(plane.matrix));
      const camObj = makeCamera(cam);
      const cProj = projectPoint(camObj, center.toArray());
      if (!cProj || Math.abs(cProj.nx) > 1 || Math.abs(cProj.ny) > 1) continue;
      const names = plane.group.split(" > ");
      const relevant = subjectMatches(shot, names, slug)
        || (kind === "cutaway" && /cutaway|dalil/i.test(plane.group));
      const found = checkTextPlane(plane, cam, kind, relevant);
      for (const fd of found) {
        const dedupKey = `${fd.token}|${plane.id}|${fd.line ?? ""}|${fd.severity}`;
        if (seen.has(dedupKey)) continue;
        seen.add(dedupKey);
        const msg = `${fd.token} ${slug} S${shot.id} (f${f}, ${kind}${relevant ? ", subject" : ""}): ${fd.detail}`;
        if (fd.severity === "FAIL") failures.push(msg);
        else warnings.push(msg);
      }
      if (relevant) {
        info.push(`${slug} S${shot.id}: '${plane.id}' checked (${kind}, subject) — ${found.filter((x) => x.severity === "FAIL").length} FAIL, ${found.filter((x) => x.severity === "WARN").length} WARN.`);
      }
    }
  }
  return { failures, warnings, info };
}

// ---------------------------------------------------------------------------
// Self-test — fixtures grounded in real episode code (see header)
// ---------------------------------------------------------------------------
function fixturePlanes() {
  // F1 — "BUAT PAK RT" (kurma-di-pintu-pak-rt/world.ts:739): poster_kertas,
  // fontSize 64, canvas 256x128, plane 0.2x0.1 m at BUNGKUS_POS + local
  // [0, 0.06, 0.128] = [0.5, 0.21, -8.172], rotation.z -0.05.
  const buat = {
    id: "buat_pak_rt", lines: ["BUAT PAK RT"], style: "poster_kertas", fontSize: 64,
    canvasW: 256, canvasH: 128, planeW: 0.2, planeH: 0.1,
    position: [0.5, 0.21, -8.172], rotation: [0, 0, -0.05],
  };
  // F2 — dalil hadith label (rombongan-gelap-subuh-v2/cutaway.ts, makeLabel
  // "subuh_kata_hadits_v2"): poster_kertas, fontSize 40, canvas 1024x312,
  // plane 1.05x0.32 m at PAPAN_SUBUH_POS [1.0,1.2,-2.5] + [0,0.05,0.06].
  const dalil = {
    id: "subuh_kata_hadits_v2",
    lines: ["barangsiapa shalat Subuh,", "ia berada dalam jaminan Allah."],
    style: "poster_kertas", fontSize: 40, accentBg: "#d9a24e", accentCol: "#2e2a26",
    textCol: "#2e2a26", bg: "#f2e4ce",
    canvasW: 1024, canvasH: 312, planeW: 1.05, planeH: 0.32,
    position: [1.0, 1.25, -2.44], rotation: [0, 0, 0],
  };
  // F3 — cutaway ep 4 case (report §2.2/§3.2 #14): cream text #f4ead2 on
  // emissive yellow #facc15 x 0.65 (dark base, so bg = 0.65 x #facc15).
  const cream = {
    id: "cutaway_ep4_cream", lines: ["Barangsiapa shalat Subuh,"],
    direct: true, family: "Inter", weight: 700, fontPx: 28,
    textCol: "#f4ead2", bg: "#000000", emissive: "#facc15", emissiveIntensity: 0.65,
    canvasW: 1024, canvasH: 256, planeW: 1.6, planeH: 0.4,
    position: [0, 1.2, 0], rotation: [0, 0, 0],
  };
  return { buat, dalil, cream };
}

function selfTest() {
  const results = [];
  const check = (name, cond, detail) => results.push({ name, pass: !!cond, detail: detail || "" });
  const { buat, dalil, cream } = fixturePlanes();

  // --- unit: font parsing + metrics --------------------------------------
  const f900 = loadInter(900);
  check("font-900-parsed", f900.upm === 2048 && f900.capHeight === 1490,
    `Inter-900 upm=${f900.upm} capHeight=${f900.capHeight} (expect 2048/1490)`);
  const adv = measureAdvance("BUAT PAK RT", f900, 58);
  check("font-advance-sane", adv > 300 && adv < 500, `"BUAT PAK RT" @58px/900 = ${adv.toFixed(1)} px texture (maxWidth 215)`);
  const ratioCreamRed = contrastRatio(parseColor("#fbf5e8"), parseColor("#9c382c"));
  check("contrast-cream-red", ratioCreamRed > 4.5, `#fbf5e8 vs #9c382c = ${ratioCreamRed.toFixed(2)} (expect > 4.5)`);
  const ratioCreamGold = contrastRatio(parseColor("#fbf5e8"), parseColor("#d9a24e"));
  check("contrast-cream-gold-low", ratioCreamGold < 3.0, `#fbf5e8 vs #d9a24e = ${ratioCreamGold.toFixed(2)} (expect < 3.0 — gold stripe is a real weakness)`);
  const ratioCreamYellow = contrastRatio(parseColor("#f4ead2"), scaleRgb(parseColor("#facc15"), 0.65));
  check("contrast-cream-yellow", ratioCreamYellow < 4.5, `#f4ead2 vs #facc15x0.65 = ${ratioCreamYellow.toFixed(2)} (expect < 4.5)`);

  // --- F1: BUAT PAK RT at a wide-shot distance (S1-class wide, 5.9 m) -----
  const wideCam = { pos: [-1.5, 1.8, -2.9], look: [0.5, 0.21, -8.172], fov: 50 };
  const f1 = checkTextPlane(buat, wideCam, "body", true);
  check("F1-too-small", f1.some((x) => x.token === "[TEXT_TOO_SMALL]" && x.severity === "FAIL"),
    `F1 findings: ${f1.map((x) => `${x.token}:${x.severity}`).join(", ") || "none"}`);
  check("F1-no-false-contrast", !f1.some((x) => x.token === "[TEXT_LOW_CONTRAST]"),
    "F1 must NOT fail contrast (cream on dark-red stripe passes)");

  // --- F2: dalil hadith label at a pulled-back cutaway orbit (radius 6.0) --
  const farCam = { pos: [1.0, 2.25, 3.5], look: [1.0, 1.65, -2.5], fov: 38 };
  const f2 = checkTextPlane(dalil, farCam, "cutaway", true);
  check("F2-too-small", f2.some((x) => x.token === "[TEXT_TOO_SMALL]" && x.severity === "FAIL"),
    `F2 findings: ${f2.map((x) => `${x.token}:${x.severity}`).join(", ") || "none"}`);
  check("F2-contrast", f2.some((x) => x.token === "[TEXT_LOW_CONTRAST]"),
    "F2 line 0 (cream on gold stripe) must be flagged for contrast — at this distance the em is < 24 px so the header display floor still leaves it below AA");

  // --- F3: cutaway ep 4 cream on emissive yellow ---------------------------
  const farCreamCam = { pos: [0, 1.2, 6.0], look: [0, 1.2, 0], fov: 38 };
  const f3 = checkTextPlane(cream, farCreamCam, "cutaway", true);
  check("F3-low-contrast", f3.some((x) => x.token === "[TEXT_LOW_CONTRAST]" && x.severity === "FAIL"),
    `F3 findings: ${f3.map((x) => `${x.token}:${x.severity}`).join(", ") || "none"}`);
  check("F3-not-too-small", !f3.some((x) => x.token === "[TEXT_TOO_SMALL]"),
    "F3 must fail ONLY on contrast at 6 m (cap ~14.8 px >= 14)");

  // --- F4: mirrored plane (L060 "HARAPAN") --------------------------------
  const mirrored = { ...buat, id: "buat_pak_rt_mirrored", scale: [-1, 1, 1] };
  const macroCam = { pos: [0.6, 0.5, -6.9], look: [0.5, 0.15, -8.3], fov: 40 };
  const f4 = checkTextPlane(mirrored, macroCam, "body", true);
  check("F4-mirrored", f4.some((x) => x.token === "[TEXT_MIRRORED]" && x.severity === "FAIL"),
    `F4 findings: ${f4.map((x) => `${x.token}:${x.severity}`).join(", ") || "none"}`);

  // --- F5: PASS control — BUAT PAK RT in the real S5 macro -----------------
  const f5 = checkTextPlane(buat, macroCam, "body", true);
  check("F5-head-pass", !f5.some((x) => x.severity === "FAIL"),
    `F5 findings: ${f5.map((x) => `${x.token}:${x.severity}`).join(", ") || "none"}`);
  const f5cap = f5.find((x) => x.token === "[TEXT_TOO_SMALL]");
  check("F5-no-too-small", !f5cap, "S5 macro cap height must clear 14 px");

  // --- F6: out-of-frame line ------------------------------------------------
  const oofCam = { pos: [0.6, 0.5, -6.9], look: [5, 3, -8.3], fov: 40 };
  const f6 = checkTextPlane(buat, oofCam, "body", true);
  check("F6-out-of-frame", f6.some((x) => x.token === "[TEXT_OUT_OF_FRAME]"),
    `F6 findings: ${f6.map((x) => `${x.token}:${x.severity}`).join(", ") || "none"}`);

  return results;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const args = { json: false, selfTest: false, episode: null, shot: null, texts: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") args.json = true;
    else if (a === "--self-test") args.selfTest = true;
    else if (a === "--episode") args.episode = argv[++i];
    else if (a === "--shot") args.shot = parseInt(argv[++i], 10);
    else if (a === "--texts") args.texts = argv[++i];
    else if (a === "--help" || a === "-h") args.help = true;
  }
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.selfTest && !args.episode && !args.texts)) {
    console.log([
      "Usage:",
      "  node scripts/qa_text_readable.mjs --self-test [--json]",
      "  node scripts/qa_text_readable.mjs --episode <slug> [--shot <id>] [--json]",
      "  node scripts/qa_text_readable.mjs --texts <spec.json> [--json]",
      "",
      "spec.json: { \"planes\": [ TextPlaneSpec, ... ], \"shots\": [ { \"cam\": {pos,look,fov}, \"kind\": \"body\"|\"cutaway\", \"subjectRelevant\": true } ] }",
      "Exit: 0 PASS (warnings allowed), 1 FAIL, 2 usage/build error.",
    ].join("\n"));
    process.exit(args.help ? 0 : 2);
  }

  if (args.selfTest) {
    const results = selfTest();
    const fails = results.filter((r) => !r.pass);
    if (args.json) {
      console.log(JSON.stringify({ selfTest: results, pass: fails.length === 0 }, null, 2));
    } else {
      for (const r of results) console.log(`${r.pass ? "PASS" : "FAIL"} ${r.name} — ${r.detail}`);
      console.log(`\nself-test: ${results.length - fails.length}/${results.length} passed`);
    }
    process.exit(fails.length ? 1 : 0);
  }

  if (args.texts) {
    let spec;
    try {
      spec = JSON.parse(fs.readFileSync(args.texts, "utf8"));
    } catch (e) {
      console.error(`[TEXT_WORLD_UNBUILDABLE] cannot read --texts ${args.texts}: ${e.message}`);
      process.exit(2);
    }
    const failures = [];
    const warnings = [];
    const shots = spec.shots?.length
      ? spec.shots
      : [{ cam: { pos: [0, 1.2, 3], look: [0, 1.2, 0], fov: 38 }, kind: "body", subjectRelevant: true }];
    for (const plane of spec.planes || []) {
      for (const shot of shots) {
        for (const fd of checkTextPlane(plane, shot.cam, shot.kind || "body", shot.subjectRelevant !== false)) {
          const msg = `${fd.token} '${plane.id || "?"}' line ${fd.line === null || fd.line === undefined ? "-" : fd.line + 1}: ${fd.detail}`;
          if (fd.severity === "FAIL") failures.push(msg);
          else warnings.push(msg);
        }
      }
    }
    if (args.json) console.log(JSON.stringify({ failures, warnings }, null, 2));
    else {
      for (const m of failures) console.log(`FAIL ${m}`);
      for (const m of warnings) console.log(`WARN ${m}`);
      console.log(failures.length ? `\n[TEXT_READABLE] FAIL: ${failures.length} failure(s)` : "\n[TEXT_READABLE] PASS");
    }
    process.exit(failures.length ? 1 : 0);
  }

  const { failures, warnings, info } = await checkEpisode(args.episode, args.shot);
  if (args.json) {
    console.log(JSON.stringify({ episode: args.episode, failures, warnings, info }, null, 2));
  } else {
    for (const m of failures) console.log(`FAIL ${m}`);
    for (const m of warnings) console.log(`WARN ${m}`);
    for (const m of info) console.log(`INFO ${m}`);
    console.log(failures.length ? `\n[TEXT_READABLE] FAIL: ${failures.length} failure(s)` : "\n[TEXT_READABLE] PASS");
  }
  process.exit(failures.length ? 1 : 0);
}

// Only run the CLI when this file is the entry point (importing it for
// its exported helpers — parseFont, checkTextPlane, scanTextCallSites —
// must not run main()).
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`[TEXT_WORLD_UNBUILDABLE] unexpected error: ${e?.message || e}`);
    process.exit(2);
  });
}
