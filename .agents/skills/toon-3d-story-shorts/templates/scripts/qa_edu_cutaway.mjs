#!/usr/bin/env node
/* global console, process, Buffer */
// Node globals used by this CLI script. The repo eslint env does not
// declare them (same pre-existing gap as the other scripts/*.mjs
// gates), so they are declared above to keep
// `npx eslint scripts/qa_edu_cutaway.mjs` green.
/**
 * Edu-cutaway visual gate (L152–L156) + frame checks (L-MUS-046, P4).
 *
 * STATIC MODE (no render): `node scripts/qa_edu_cutaway.mjs <slug>`
 * scans an episode's cutaway rig source: the episode `world.ts` plus
 * every `src/core/*` module it imports that builds a cutaway rig. It
 * checks the defect classes the 5-episode audit proved the old
 * `[CUTAWAY_*]` tokens + stills review kept missing, plus the two
 * static tokens from the ep 4 evaluation (L-MUS-046):
 *
 *  [EDU_VOID_BACKDROP]    rig has no backdrop / sky / air-layer mesh — the
 *                          cutaway plays in an empty beige void (four of
 *                          the five audited episodes fail; the one with a
 *                          gradient sky + air bands passes).
 *  [EDU_LABEL_TOO_SMALL]  any cutaway label narrower than 0.5 m OR with
 *                          fontSize < 40. L047's 0.36 m value labels were
 *                          still unreadable in pixels (a shipped episode's
 *                          4,2/4,6/4,7 graph labels); title fontSize 34-38
 *                          is too small.
 *  [EDU_BELT_FLIPPED]     belt/ring text flipped (repeat.x = -1 or a
 *                          canvas mirror) — L060 restated as a gate.
 *  [EDU_BRAIN_FLAT_SPHERE] a brain rendered as a bare SphereGeometry, or
 *                          with gyri detail that cannot read in pixels
 *                          (tube radius < 0.05 m or gyri colour within
 *                          ΔRGB < 60 of the brain colour — one audited rig
 *                          has r=0.035 gyri in near-identical colour to
 *                          its brain: invisible in pixels).
 *  [EDU_MECHANISM_STATIC] update(t) moves no mechanism: no curve travel,
 *                          no continuous rotation, no rotation with
 *                          amplitude >= 0.05 rad, no stepped state change
 *                          on >= 1 mechanism material. One audited
 *                          balance-scale rig moves its beam ±0.012 rad
 *                          (invisible); a near-miss rig only pulses the
 *                          brain.
 *  [EDU_GLOW_WASHOUT]     (L-MUS-046, P4) a glowing label material whose
 *                          emissiveIntensity can rise above 0.30 while
 *                          its text is light (relative luminance > 0.60).
 *                          Ep 4: cap 0.05 + glow*0.6 = 0.65 with cream
 *                          text #f4ead2 (L≈0.83) washed the plaque pale
 *                          yellow. Rule: a label that "menyala" must use
 *                          dark text OR keep the plaque dark (cap ≤ 0.30).
 *  [EDU_HADITH_TEXT_MISSING] (L-MUS-046, P4) the cutaway beat narrates a
 *                          hadith/ayat (story.ts comments / rig header)
 *                          but no on-screen label carries its distinctive
 *                          wording: at least min(4, N) content words of
 *                          the narration's operative clause (its longest
 *                          sentence segment, e.g. "salah satunya
 *                          bersedekah diam-diam, sampai tangan kirinya
 *                          tak tahu") must appear in labels. Topic words
 *                          alone ("SEDEKAH DIAM-DIAM", "TUJUH GOLONGAN
 *                          DINAUNGI" = 2 of 9 operative words) do NOT
 *                          count — ep 4 had both labels and still had
 *                          0 s of hadith wording on screen.
 *
 * FRAME MODE: `node scripts/qa_edu_cutaway.mjs <slug> --frames <dir>`
 * runs the static checks above AND measures the rendered cutaway
 * stills in <dir> (files `s_<frame>.jpg/png`, as produced by the
 * cloud stills stage). For every cutaway shot (scene contains
 * "cutaway" in story.ts) it:
 *
 *  (i)  projects each label's 3D quad (position/size from cutaway.ts,
 *       rig origin from story.ts, camera from the shot's
 *       cutawayBrollShot call) onto the still and measures the
 *       luminance inside the projected bbox:
 *       [EDU_CUTAWAY_CONTRAST] FAIL when the robust spread
 *       p95 − p5 of luminance < 25 (see CALIBRATION below).
 *  (ii) measures occlusion as a PIXEL PROXY: the fraction of pixels
 *       inside the label bbox whose colour is > 90 RGB units from
 *       every declared palette colour of that label (bg / textCol /
 *       accentBg / accentCol):
 *       [EDU_CUTAWAY_OCCLUDED] FAIL when that fraction > 0.20.
 *       LIMITS (honest): this proves "something that is not the
 *       label covers the label", not WHICH mesh occludes it, and it
 *       cannot see occlusion by an object whose colour happens to
 *       sit within 90 RGB units of a palette colour (e.g. the
 *       giving-hand skin #8a5a3b is only ~78 from the dark plaque
 *       bg #4a3423 — a hand alone on a dark plaque is invisible to
 *       this proxy; in ep 4 the measured 0.27–0.28 comes from the
 *       hand + cushion + plinth together); a plaque texture that
 *       legitimately uses undeclared colours can false-fail.
 *       Threshold 90 (not 60) is deliberate: at 60 the clean S12
 *       title measures 0.24 foreign from wood-grain/lighting
 *       drift alone. A true 3D raycast against the built rig
 *       (buildModel) is NOT implemented here — see
 *       "WHAT THIS GATE CANNOT PROVE" below.
 *  (iii) computes READABLE seconds per must-read text:
 *       readable = Σ over cutaway shots whose sampled still(s) all
 *       pass (i)+(ii) of (shot length − dissolve-in frames) / 30.
 *       [EDU_TEXT_HOLD_SHORT] FAIL when a must-read text is readable
 *       < 3 s (≤ 8 words) or < 5 s (> 8 words) — the user's min 3–5 s
 *       rule. A shot with no still contributes 0 s and is reported
 *       as unmeasured; hadith wording that has no label at all scores
 *       0 s (reported under EDU_HADITH_TEXT_MISSING, not double
 *       counted here).
 *
 * CALIBRATION (ep 4, kurma-di-pintu-pak-rt, stills 1080×1920,
 * measured 2026-12-10 with PIL on out/qa/.../stills/, 2% bbox inset):
 *
 *   label     still        p90−p10  p95−p5  foreign  verdict
 *   judul     s_942 (S12)   24.6     56.0    0.01     PASS
 *   judul     s_1049 (S13)   4.3     11.3    0.00     FAIL contrast
 *   atribusi  s_942 (S12)   29.9     40.9    0.00     PASS
 *   atribusi  s_1049 (S13)  30.2     31.9    0.01     PASS
 *   golongan  s_942 (S12)  166.3    188.4    0.27     FAIL occluded
 *   golongan  s_1049 (S13) 178.1    184.4    0.28     FAIL occluded
 *
 *   Thresholds sit between the measured pass/fail clusters with
 *   margin on both sides: contrast p95−p5 = 25 (fail 12.5, nearest
 *   pass 34.0); foreign = 0.20 (clean labels ≤ 0.02, occluded
 *   0.27–0.28, matching the evaluation's "~30% covered"). p90−p10
 *   is reported as corroboration only: it under-reads when the text
 *   covers < 10% of the plaque (judul S12: p90−p10 25.5 vs
 *   p95−p5 56.0). The glow cap 0.30 is a conservative guard: washout
 *   was observed at cap 0.65; no passing glowing label has been
 *   measured at an intermediate cap yet — re-calibrate when one is.
 *
 * PIXEL DECODING (tooling note): no JPEG/PNG pixel decoder exists in
 * node_modules (no sharp/canvas/pngjs/jpeg-js/jimp) and tesseract is
 * NOT installed (verified `which tesseract` → absent; nothing was
 * installed). This gate therefore decodes stills with tooling the
 * repo already uses: python3 + Pillow (scripts/qa_stills.py,
 * short_qa.py, audit_palette.py all use PIL) first, ffmpeg rawvideo
 * pipe second (ffmpeg is already required for audio stems). Only the
 * JPEG-SOF / PNG-IHDR header parse is done in Node (same approach as
 * stillDims in qa_stills_checklist.mjs). If NEITHER decoder is
 * available the frame checks report [EDU_FRAME_UNMEASURED] and FAIL
 * closed — the gate refuses to pass contrast/occlusion blind, the
 * exact failure mode that shipped ep 4. There is NO OCR: without
 * tesseract this gate measures luminance separation, not glyph
 * legibility — a label can pass the spread check and still have
 * broken glyphs; that remains a human-stills-review item.
 *
 * WHAT THIS GATE CANNOT PROVE:
 *  - Which 3D object occludes a label (pixel proxy only, see (ii)).
 *  - Glyph-level legibility (no OCR; tesseract absent by design).
 *  - Contrast for labels whose camera is not a cutawayBrollShot call
 *    in story.ts, or whose rig rotates the label/group — those stills
 *    are reported UNMEASURED, never silently passed.
 *  - Readable seconds between sampled stills: a shot is judged by
 *    its still(s) only; a mid-shot glow spike between stills is
 *    invisible to this gate (take stills at the glow peak — the
 *    stills stage already samples mid-shot).
 *
 * WIRING (recommended — DO NOT edit check_and_render.py here; the
 * coordinator wires it centrally): add a hard gate in
 * `scripts/check_and_render.py` at the STILLS stage, after the cloud
 * stills exist and the stills checklist is green, before the RENDER
 * stage:
 *   node scripts/qa_edu_cutaway.mjs <slug> --frames out/qa/<slug>/stills
 * It must run for every episode with a cutaway rig (the static mode
 * already runs in preflight via preflight_unified.mjs; the frame
 * mode cannot run there because no stills exist yet). Exit 0 = all
 * frame checks pass. Exit 1 = any FAIL token.
 *
 * Usage: node scripts/qa_edu_cutaway.mjs <slug>
 *        node scripts/qa_edu_cutaway.mjs <slug> --frames <stills-dir>
 *        node scripts/qa_edu_cutaway.mjs --self-test
 * Exit 0 = all checks pass (or no cutaway rig found — legacy episodes
 * without a cutaway are skipped, not failed). Exit 1 = any FAIL token.
 *
 * A rig that has NO brain at all (gossip meter, inversion, Diderot chain)
 * skips [EDU_BRAIN_FLAT_SPHERE]; a rig with no belt skips
 * [EDU_BELT_FLIPPED]. Skips are reported, never failed.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const MIN_LABEL_W = 0.5; // m — L047's 0.36 m labels were unreadable in pixels
const MIN_LABEL_FONT = 40; // px in signBoardTex space
const MIN_GYRI_RADIUS = 0.05; // m
const MIN_GYRI_COLOR_DELTA = 60; // summed |ΔR|+|ΔG|+|ΔB| vs brain colour
const MIN_MECH_ROT_AMP = 0.05; // rad — a shipped beam's ±0.012 rad is invisible
// P4 (L-MUS-046) — see CALIBRATION in the header.
const MAX_GLOW_SAFE = 0.3; // emissiveIntensity cap above this + light text = washout (ep 4: 0.65)
const LIGHT_TEXT_LUM = 0.6; // relative luminance above this counts as "light text"
const MIN_CONTRAST_SPREAD = 25; // p95−p5 luminance inside the label bbox (fail 12.5, pass ≥ 34.0)
const MAX_OCCLUSION_FOREIGN = 0.2; // pixel-proxy foreign fraction (clean ≤ 0.02, occluded 0.27–0.28)
const FOREIGN_RGB_DIST = 90; // min RGB distance from every palette colour to count as "foreign"
const HOLD_SHORT_WORDS = 8; // > this many words → 5 s hold, else 3 s (user min 3–5 s)
const HOLD_MIN_S = 3;
const HOLD_LONG_S = 5;
const FPS = 30;

function hexRgb(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function colorDelta(a, b) {
  const ra = hexRgb(a);
  const rb = hexRgb(b);
  if (!ra || !rb) return null;
  return Math.abs(ra[0] - rb[0]) + Math.abs(ra[1] - rb[1]) + Math.abs(ra[2] - rb[2]);
}

/** WCAG relative luminance (linearised sRGB), 0..1. */
function relLuminance(hex) {
  const rgb = hexRgb(hex);
  if (!rgb) return null;
  const lin = rgb.map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

/** Collect cutaway rig sources for a slug: world.ts + imported core rig modules. */
function rigSourcesForSlug(slug) {
  const epDir = path.join("src", "series", slug);
  const worldTs = path.join(epDir, "world.ts");
  if (!fs.existsSync(worldTs)) {
    throw new Error(`no world.ts for slug ${slug} (looked at ${worldTs})`);
  }
  const worldSrc = fs.readFileSync(worldTs, "utf8");
  const sources = [{ file: worldTs, src: worldSrc }];
  const importRe = /from\s+["'](\.\.\/\.\.\/core\/[^"']+)["']/g;
  let m;
  const seen = new Set([worldTs]);
  while ((m = importRe.exec(worldSrc)) !== null) {
    const rel = m[1];
    const abs = path.resolve(epDir, rel + (rel.endsWith(".ts") ? "" : ".ts"));
    if (seen.has(abs) || !fs.existsSync(abs)) continue;
    seen.add(abs);
    const src = fs.readFileSync(abs, "utf8");
    // Keep only modules that build a cutaway rig (not every core import).
    if (/cutaway/i.test(src) || /create\w*Rig/.test(src)) {
      sources.push({ file: abs, src });
    }
  }
  // Episode-local rig modules (e.g. ./cutaway.ts): world.ts imports them
  // as siblings, not via ../../core — scan them too, or a rig built in
  // an episode-local file is invisible to the gate (Rajab 2026-12-08:
  // rig in cutaway.ts failed EDU_VOID_BACKDROP + EDU_MECHANISM_STATIC
  // although the rig itself passes all five tokens). Only files whose
  // name says rig/cutaway are admitted, so story.ts / breakdown.ts
  // (which merely mention "cutaway" in prose) stay out.
  const localRe = /from\s+["'](\.\/[^"']+)["']/g;
  while ((m = localRe.exec(worldSrc)) !== null) {
    const rel = m[1];
    if (!/cutaway|rig/i.test(path.basename(rel))) continue;
    const abs = path.resolve(epDir, rel + (rel.endsWith(".ts") || rel.endsWith(".tsx") ? "" : ".ts"));
    if (seen.has(abs) || !fs.existsSync(abs)) continue;
    seen.add(abs);
    const src = fs.readFileSync(abs, "utf8");
    if (/cutaway/i.test(src) || /create\w*Rig/.test(src)) {
      sources.push({ file: abs, src });
    }
  }
  return sources;
}

/**
 * Does this episode actually build a cutaway rig? Test ONLY the episode's
 * own world.ts code (comments stripped) — NOT every imported core module.
 * The rig collector pulls in sceneBlueprint.ts / camera.ts because they
 * merely mention "cutaway" in prose, so the old some()-over-all-sources
 * test was true for every episode and a cutaway-free episode (adu-sawer,
 * one_take_chase, cutaway 0) failed EDU_VOID_BACKDROP + EDU_MECHANISM_STATIC
 * instead of skipping. Episodes with a real rig still trigger: their
 * world.ts code imports a *Cutaway rig module (e.g. labSuaraCutaway).
 * (Fix 2026-12-06, agent muse.)
 */
function hasCutaway(sources) {
  const worldCode = codeOnly(sources[0]?.src ?? "");
  return /cutaway/i.test(worldCode);
}

/** Strip block comments and line comments so prose about a fix cannot trip a check. */
function codeOnly(src) {
  return src
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/(^|[^:"'])\/\/.*$/gm, "$1");
}

/** 1. Backdrop: a wide (>= 2 m) sky/backdrop/band mesh behind the rig. */
function checkBackdrop(sources) {
  const meshRe =
    /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.(?:PlaneGeometry|BoxGeometry)\(\s*([\d.]+)/g;
  for (const { src: rawSrc } of sources) {
    const src = codeOnly(rawSrc);
    let m;
    while ((m = meshRe.exec(src)) !== null) {
      const [, name, w] = m;
      if (parseFloat(w) >= 2.0 && /sky|backdrop|back\s?wall|back\s?panel|band|layer/i.test(name)) {
        return { pass: true, detail: `backdrop mesh '${name}' (${w} m wide)` };
      }
    }
  }
  return { pass: false, detail: "no sky/backdrop/band mesh >= 2 m wide in any rig source" };
}

/**
 * 2. Labels: every makeLabel/mkLabel call must be >= 0.5 m wide with
 * fontSize >= 40 (explicit opt, or the file's makeLabel default / the
 * mkLabel body's hardcoded fontSize).
 */
function checkLabels(sources) {
  const problems = [];
  for (const { file, src } of sources) {
    // Default fontSize of this file's makeLabel helper, if any.
    const defMatch = /fontSize:\s*opts\.fontSize\s*\?\?\s*(\d+)/.exec(src);
    const defaultFont = defMatch ? parseInt(defMatch[1], 10) : null;
    // Hardcoded fontSize inside an mkLabel-style helper body.
    const mkBodyMatch = /const mkLabel[\s\S]{0,600}?fontSize:\s*(\d+)/.exec(src);
    const mkFont = mkBodyMatch ? parseInt(mkBodyMatch[1], 10) : null;
    // Each label call: capture from the call start to its closing `);`
    // (multi-line makeLabel with an opts object, or single-line mkLabel).
    const callRe = /((?:makeLabel|mkLabel)\([\s\S]{0,900}?\);)/g;
    let m;
    while ((m = callRe.exec(src)) !== null) {
      const call = m[1];
      const isMk = call.startsWith("mkLabel");
      // Width: number after the style string (makeLabel) or after the
      // lines array (mkLabel: key, lines, w, ...).
      let w = null;
      const styleW = /"(?:papan_kayu_cat|poster_kertas|neon_box)"\s*,\s*([\d.]+)/.exec(call);
      if (styleW) w = parseFloat(styleW[1]);
      else {
        const arrW = /\],\s*([\d.]+)/.exec(call);
        if (arrW) w = parseFloat(arrW[1]);
      }
      let font = null;
      const fontMatch = /fontSize:\s*(\d+)/.exec(call);
      if (fontMatch) font = parseInt(fontMatch[1], 10);
      else if (isMk) font = mkFont;
      else font = defaultFont;
      const keyMatch = /[`"']([^`"'${]+)/.exec(call);
      const key = keyMatch ? keyMatch[1] : "?";
      if (w !== null && w < MIN_LABEL_W) {
        problems.push(`label '${key}' width ${w} m < ${MIN_LABEL_W} m (${path.basename(file)})`);
      }
      if (font !== null && font < MIN_LABEL_FONT) {
        problems.push(`label '${key}' fontSize ${font} < ${MIN_LABEL_FONT} (${path.basename(file)})`);
      }
    }
  }
  return problems.length === 0
    ? { pass: true, detail: "all cutaway labels >= 0.5 m wide, fontSize >= 40" }
    : { pass: false, detail: problems.join("; ") };
}

/** 3. Belt text must never be flipped (L060). */
function checkBelt(sources) {
  const flipped = sources.some(({ src }) =>
    /repeat\.x\s*=\s*-1/.test(codeOnly(src)) || /scale\(\s*-1\s*,/.test(codeOnly(src)),
  );
  if (!flipped) return { pass: true, detail: "no belt/ring flip (repeat.x = -1) found" };
  return { pass: false, detail: "belt/ring text flipped (repeat.x = -1 or scale(-1,…))" };
}

/** 4. A brain must not be a bare sphere, nor one with invisible gyri. */
function checkBrain(sources) {
  const joined = sources.map((s) => s.src).join("\n");
  const brainMatch = /const\s+(\w*[Bb]rain\w*)\s*=\s*new THREE\.Mesh\(\s*new THREE\.SphereGeometry\(/.exec(joined);
  if (!brainMatch) return { pass: true, skipped: true, detail: "no brain mesh in rig" };
  // Gyri: TubeGeometry meshes on a variable named *gyr*.
  const gyriRe = /TubeGeometry\(\s*\w+\s*,\s*\d+\s*,\s*([\d.]+)/g;
  const gyriRadii = [];
  let m;
  while ((m = gyriRe.exec(joined)) !== null) gyriRadii.push(parseFloat(m[1]));
  const hasGyriVar = /gyr\w*\s*=|gyri/i.test(joined);
  if (!hasGyriVar || gyriRadii.length === 0) {
    return { pass: false, detail: "brain is a bare SphereGeometry (no gyri detail)" };
  }
  const maxR = Math.max(...gyriRadii);
  if (maxR < MIN_GYRI_RADIUS) {
    return { pass: false, detail: `gyri tube radius ${maxR} m < ${MIN_GYRI_RADIUS} m (invisible in pixels)` };
  }
  // Colour contrast between brain and gyri materials.
  const brainCol = /brainMat\s*=\s*new THREE\.MeshStandardMaterial\(\{[^}]*color:\s*"(#[0-9a-f]{6})"/i.exec(joined);
  const gyriCol = /gyriMat\s*=\s*new THREE\.MeshStandardMaterial\(\{[^}]*color:\s*"(#[0-9a-f]{6})"/i.exec(joined);
  if (brainCol && gyriCol) {
    const d = colorDelta(brainCol[1], gyriCol[1]);
    if (d !== null && d < MIN_GYRI_COLOR_DELTA) {
      return { pass: false, detail: `gyri colour ${gyriCol[1]} vs brain ${brainCol[1]}: ΔRGB ${d} < ${MIN_GYRI_COLOR_DELTA} (no contrast)` };
    }
  }
  return { pass: true, detail: `brain has gyri detail (max tube r=${maxR} m)` };
}

/** Extract the update(t) body of a rig source (brace-matched). */
function updateBodies(sources) {
  const bodies = [];
  for (const { src } of sources) {
    const start = src.search(/const update = \(t: number\): void => \{/);
    if (start < 0) continue;
    const open = src.indexOf("{", start);
    let depth = 0;
    for (let i = open; i < src.length; i++) {
      if (src[i] === "{") depth++;
      else if (src[i] === "}") {
        depth--;
        if (depth === 0) {
          bodies.push(src.slice(open, i + 1));
          break;
        }
      }
    }
  }
  return bodies;
}

/**
 * 5. The mechanism must MOVE visibly: curve travel on a non-brain target,
 * continuous rotation, a rotation with amplitude >= 0.05 rad, or a stepped
 * state change on >= 1 mechanism material (meter/bar/ring/bass).
 * Brain-only pulsing (emissive/scale) does NOT count.
 */
function checkMechanism(sources) {
  const bodies = updateBodies(sources);
  if (bodies.length === 0) {
    return { pass: false, detail: "no update(t) in any rig source" };
  }
  const body = bodies.join("\n");
  const nonBrain = (id) => !/brain/i.test(id);
  let detail = "";
  // (a) Curve travel: getPoint/getPointAt + a position assignment on a
  // non-brain target (bubbles docking, pulses travelling a wave path).
  if (/getPoint(At)?\(/.test(body)) {
    const posAssign = [...body.matchAll(/(\w+)(?:\[\w+\])?\.position\.(?:copy|set)\(/g)];
    if (posAssign.some((m) => nonBrain(m[1]))) {
      detail = "curve travel on a non-brain target";
    }
  }
  // (b/c) Rotation: continuous (t * k) or amplitude >= 0.05 rad.
  if (!detail) {
    const rotRe = /(\w+)\.rotation\.\w\s*=\s*([^;\n]+)/g;
    let m;
    while ((m = rotRe.exec(body)) !== null) {
      const [, id, expr] = m;
      if (!nonBrain(id)) continue;
      if (/t\s*\*/.test(expr) && !/Math\.sin/.test(expr)) {
        detail = `continuous rotation on '${id}'`;
        break;
      }
      const amp = /Math\.sin\([^)]*\)\s*\*\s*([\d.]+)/.exec(expr);
      if (amp && parseFloat(amp[1]) >= MIN_MECH_ROT_AMP) {
        detail = `rotation amplitude ${amp[1]} rad on '${id}'`;
        break;
      }
    }
  }
  // (d) Stepped state change on a mechanism material.
  if (!detail && /(meter|bar|ring|bass)[A-Za-z]*\.(emissiveIntensity|color)/.test(body)) {
    detail = "stepped state change on a mechanism material (meter/bar/ring/bass)";
  }
  if (detail) return { pass: true, detail };
  return {
    pass: false,
    detail: "update(t) moves no mechanism (brain-only pulse / sub-visible ±<0.05 rad motion)",
  };
}

// ---------------------------------------------------------------------------
// P4 — shared label parsing (static tokens 6–7 + frame mode).
// ---------------------------------------------------------------------------

/**
 * Parse every makeLabel/mkLabel call in the rig sources into a label
 * record: key, on-screen lines, size, palette (bg/textCol/accentBg/
 * accentCol, with the makeLabel defaults from the rig helper),
 * whether it is a lit Standard material, and its 3D position.
 * Returns [] when the rig builds labels some other way (callers SKIP).
 */
export function parseLabels(sources) {
  const labels = [];
  for (const { file, src } of sources) {
    const code = codeOnly(src);
    // Default textCol of this file's makeLabel helper, if declared.
    const defText = /textCol:\s*opts\.textCol\s*\?\?\s*"(#[0-9a-f]{6})"/i.exec(src);
    const defaultTextCol = defText ? defText[1] : "#f4ead2";
    const callRe = /const\s+(\w+)\s*=\s*(?:makeLabel|mkLabel)\(([\s\S]{0,900}?)\);/g;
    let m;
    while ((m = callRe.exec(code)) !== null) {
      const [, varName, args] = m;
      const keyM = /[`"']([^`"'${]+)[`"']/.exec(args);
      const linesM = /\[((?:"[^"]*",?\s*)+)\]/.exec(args);
      const lines = linesM
        ? [...linesM[1].matchAll(/"([^"]*)"/g)].map((x) => x[1])
        : [];
      const nums = [...args.matchAll(/,\s*([\d.]+)\s*,?\s*([\d.]+)?/g)];
      // Width/height: the two numbers after the style string (makeLabel)
      // or after the lines array (mkLabel).
      let w = null;
      let h = null;
      const styleNums = /"(?:papan_kayu_cat|poster_kertas|papan_kapur|neon_box|spanduk_warung|seng_jadul|plat_nomor_rumah)"\s*,\s*([\d.]+)\s*,\s*([\d.]+)/.exec(args);
      if (styleNums) {
        w = parseFloat(styleNums[1]);
        h = parseFloat(styleNums[2]);
      } else if (nums.length > 0) {
        w = parseFloat(nums[0][1]);
        h = nums[0][2] ? parseFloat(nums[0][2]) : null;
      }
      const opt = (name) => {
        const mm = new RegExp(`${name}:\\s*"(#[0-9a-f]{6})"`, "i").exec(args);
        return mm ? mm[1] : null;
      };
      const posM = new RegExp(
        `${varName}\\.position\\.set\\(\\s*(-?[\\d.]+)\\s*,\\s*(-?[\\d.]+)\\s*,\\s*(-?[\\d.]+)\\s*\\)`,
      ).exec(code);
      labels.push({
        key: keyM ? keyM[1] : varName,
        varName,
        lines,
        text: lines.join(" "),
        w,
        h,
        bg: opt("bg") ?? "#20242c",
        textCol: opt("textCol") ?? defaultTextCol,
        accentBg: opt("accentBg") ?? "#d9a24e",
        accentCol: opt("accentCol") ?? "#f2e7ce",
        standard: /\bstandard:\s*true\b/.test(args),
        emissive: opt("emissive"),
        pos: posM
          ? [parseFloat(posM[1]), parseFloat(posM[2]), parseFloat(posM[3])]
          : null,
        file: path.basename(file),
      });
    }
  }
  return labels;
}

/**
 * 6. [EDU_GLOW_WASHOUT] — a lit label whose emissiveIntensity can
 * climb above MAX_GLOW_SAFE while its text is light washes the plaque
 * out (ep 4: 0.05 + glow*0.6 = 0.65, cream text #f4ead2). A label
 * with dark text, or a cap ≤ 0.30, passes. When the max cannot be
 * evaluated from the source (dynamic expression), the label is
 * skipped with a note — the frame contrast check is the backstop.
 */
export function checkGlow(sources) {
  const labels = parseLabels(sources);
  const lit = labels.filter((l) => l.standard && l.emissive);
  if (lit.length === 0) {
    return { pass: true, skipped: true, detail: "no lit (standard+emissive) cutaway label" };
  }
  const joined = sources.map((s) => codeOnly(s.src)).join("\n");
  // Map "<label>Mat" back to its label: `const fooMat = foo.material …`
  const matToLabel = new Map();
  for (const m of joined.matchAll(/const\s+(\w+)Mat\s*=\s*(\w+)\.material/g)) {
    matToLabel.set(m[1], m[2]);
  }
  const problems = [];
  const unmeasured = [];
  for (const label of lit) {
    const lum = relLuminance(label.textCol);
    if (lum === null || lum <= LIGHT_TEXT_LUM) continue; // dark text survives any glow
    // Find the material var for this label, then its emissiveIntensity max.
    let matVar = null;
    for (const [mv, lv] of matToLabel) {
      if (lv === label.varName) matVar = mv;
    }
    if (!matVar) {
      unmeasured.push(`label '${label.key}': no material var found`);
      continue;
    }
    const assignRe = new RegExp(`${matVar}Mat\\.emissiveIntensity\\s*=\\s*([^;]+);`, "g");
    let max = null;
    let mm;
    while ((mm = assignRe.exec(joined)) !== null) {
      const expr = mm[1].trim();
      // `A + <var> * B` with the var in [0,1] (glow/smooth01) → max A+B.
      const ramp = /^([\d.]+)\s*\+\s*[\w.]+(?:\([^)]*\))?\s*\*\s*([\d.]+)$/.exec(expr);
      const plain = /^([\d.]+)$/.exec(expr);
      if (ramp) max = Math.max(max ?? -Infinity, parseFloat(ramp[1]) + parseFloat(ramp[2]));
      else if (plain) max = Math.max(max ?? -Infinity, parseFloat(plain[1]));
    }
    if (max === null) {
      unmeasured.push(`label '${label.key}': emissiveIntensity max not evaluable from source`);
      continue;
    }
    if (max > MAX_GLOW_SAFE) {
      problems.push(
        `label '${label.key}': emissiveIntensity can reach ${max} (> ${MAX_GLOW_SAFE}) with light text ${label.textCol} (L=${lum.toFixed(2)}) — glowing label needs dark text or a dark plaque`,
      );
    }
  }
  if (problems.length > 0) return { pass: false, detail: problems.join("; ") };
  const note = unmeasured.length > 0 ? ` (unevaluated: ${unmeasured.join("; ")})` : "";
  return {
    pass: true,
    detail: `no lit label exceeds emissive ${MAX_GLOW_SAFE} with light text${note}`,
  };
}

/** Words that carry no hadith content (kept minimal on purpose). */
const HADITH_STOPWORDS = new Set([
  "yang", "dan", "atau", "dari", "dengan", "untuk", "pada", "adalah",
  "itu", "ini", "juga", "dalam", "oleh", "satu", "dua", "tiga",
]);

function normWords(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean);
}

/**
 * 7. [EDU_HADITH_TEXT_MISSING] — the cutaway beat narrates a hadith /
 * ayat but no label carries its distinctive wording. The narration is
 * taken from double-quoted segments on lines that mention the beat
 * (story.ts shot comments, rig header); the OPERATIVE clause is the
 * longest sentence segment of that narration (e.g. ep 4: "salah
 * satunya bersedekah diam-diam, sampai tangan kirinya tak tahu").
 * The check passes when at least min(4, N) of the clause's distinct
 * content words appear in labels (word match, allowing a label word
 * to be a substring of the narration word and vice versa, e.g.
 * "sedekah" in "bersedekah"). Topic words alone do NOT count: ep 4's
 * labels carry "SEDEKAH DIAM-DIAM" + "TUJUH GOLONGAN DINAUNGI" (2 of
 * 9 operative words) and still score 0 s of hadith wording on
 * screen. SKIP when no hadith/ayat beat can be found (nothing to
 * require).
 */
export function checkHadith(sources, storySrc) {
  const labels = parseLabels(sources);
  // Narration lives in COMMENTS only. Quoted strings in code pair up
  // across lines (an opening " in a comment can "close" hundreds of
  // chars later in code), so code is excluded before matching quotes.
  const commentOf = (text) =>
    text
      .split("\n")
      .filter((line) => /^\s*(\/\/|\*)/.test(line))
      .map((line) => line.replace(/^\s*(\/\/|\*)\s?/, ""))
      .join("\n");
  const marker = /bersabda|dinaungi|golongan|hadits|hadith|tangan kiri|tak tahu|firman|\bQS\b|ayat/i;
  // Narration, collected line by line. A global quote-pairing scan
  // breaks because comments contain unbalanced quotes (one stray `"`
  // in story.ts shifts the pairing for the whole file and merges
  // unrelated prose into one giant "quote"). So quotes are merged
  // LOCALLY first: a line with an odd quote count is joined with the
  // following lines until the quotes balance again (max 3 lines).
  // The narration is taken from story.ts comments FIRST (the shot
  // comments carry the spoken beat); rig-header prose is only a
  // fallback — it also narrates the hadith, but mixed with mechanism
  // notes that would pollute the operative clause. Quote chars and
  // shot-header prefixes are stripped.
  const collectChunks = (text) => {
    const rawLines = text.split("\n");
    const merged = [];
    for (let i = 0; i < rawLines.length; i++) {
      let line = rawLines[i];
      const quoteCount = (s) => (s.match(/"/g) || []).length;
      let j = i;
      while (quoteCount(line) % 2 === 1 && j + 1 < rawLines.length && j - i < 3) {
        j++;
        line += ` ${rawLines[j]}`;
      }
      i = j;
      merged.push(line);
    }
    const chunks = [];
    for (const line of merged) {
      if (!marker.test(line)) continue;
      // Text between the FIRST pair of quotes only: prose after the
      // closing quote (e.g. "— cutawayBrollShot, first half of") is
      // shot direction, not narration, and must not join the next
      // chunk into a fake "operative clause".
      const first = line.indexOf('"');
      const second = first >= 0 ? line.indexOf('"', first + 1) : -1;
      if (first >= 0 && second > first) {
        chunks.push(line.slice(first + 1, second).trim());
      } else {
        chunks.push(
          line
            .replace(/"/g, "")
            .replace(/^S\d+\s+[^:]*:\s*/, "")
            .trim(),
        );
      }
    }
    return chunks;
  };
  const storyChunks = collectChunks(commentOf(storySrc ?? ""));
  const rigChunks =
    storyChunks.length > 0
      ? []
      : collectChunks(commentOf(sources.map((s) => s.src).join("\n")));
  const narration = [...storyChunks, ...rigChunks].join(" ");
  const isHadithBeat =
    /hadits|hadith|bersabda|firman|\bQS\s*\d|HR\s+[A-Z]+\s+\d{3,}/i.test(narration) ||
    /HR\s+[A-Z]+\s+\d{3,}/i.test(labels.map((l) => l.text).join(" "));
  if (!isHadithBeat || !narration) {
    return { pass: true, skipped: true, detail: "no hadith/ayat beat found in story.ts / rig" };
  }
  const segments = narration
    .split(/[.!?—–:;]+/)
    .map((s) => normWords(s))
    .filter((w) => w.length >= 3);
  if (segments.length === 0) {
    return { pass: true, skipped: true, detail: "hadith beat found but no narration segment to require" };
  }
  segments.sort((a, b) => b.length - a.length);
  const content = [...new Set(segments[0].filter((w) => w.length >= 3 && !HADITH_STOPWORDS.has(w)))];
  if (content.length === 0) {
    return { pass: true, skipped: true, detail: "hadith beat found but no distinctive wording to require" };
  }
  const labelWords = new Set();
  for (const l of labels) for (const w of normWords(l.text)) labelWords.add(w);
  const wordOnScreen = (w) => {
    for (const lw of labelWords) {
      if (lw === w) return true;
      if (w.length >= 4 && lw.length >= 4 && (lw.includes(w) || w.includes(lw))) return true;
    }
    return false;
  };
  const covered = content.filter(wordOnScreen);
  const missing = content.filter((w) => !wordOnScreen(w));
  const required = Math.min(4, content.length);
  if (covered.length >= required) {
    return {
      pass: true,
      detail: `hadith wording on screen (${covered.length}/${content.length} operative words: "${covered.join(", ")}")`,
    };
  }
  return {
    pass: false,
    detail:
      `hadith/ayat narrated but its distinctive wording never appears as on-screen text ` +
      `(operative clause "${segments[0].join(" ")}": only ${covered.length}/${content.length} words on screen` +
      `${covered.length > 0 ? ` ("${covered.join(", ")}")` : ""}; missing e.g. "${missing.slice(0, 4).join('", "')}") — ` +
      `labels carry only topic words: ${labels.map((l) => `"${l.text}"`).join(", ") || "none"}`,
  };
}

export function runChecks(sources, storySrc = "") {
  const checks = [
    { token: "EDU_VOID_BACKDROP", ...checkBackdrop(sources) },
    { token: "EDU_LABEL_TOO_SMALL", ...checkLabels(sources) },
    { token: "EDU_BELT_FLIPPED", ...checkBelt(sources) },
    { token: "EDU_BRAIN_FLAT_SPHERE", ...checkBrain(sources) },
    { token: "EDU_MECHANISM_STATIC", ...checkMechanism(sources) },
    { token: "EDU_GLOW_WASHOUT", ...checkGlow(sources) },
    { token: "EDU_HADITH_TEXT_MISSING", ...checkHadith(sources, storySrc) },
  ];
  return checks;
}

function report(slug, checks) {
  let failed = 0;
  for (const c of checks) {
    const status = c.pass ? (c.skipped ? "SKIP" : "PASS") : "FAIL";
    if (!c.pass) failed++;
    console.log(`[${status}] [${c.token}] ${c.detail}`);
  }
  console.log(
    failed === 0
      ? `qa_edu_cutaway: PASS (${slug}) — all edu-cutaway checks green`
      : `qa_edu_cutaway: FAIL (${slug}) — ${failed} token(s) failed`,
  );
  return failed === 0;
}

// ---------------------------------------------------------------------------
// P4 — frame mode.
// ---------------------------------------------------------------------------

/** JPEG SOF / PNG IHDR dims, no dependencies (same approach as stillDims in qa_stills_checklist.mjs). */
function stillDims(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length > 8 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) {
    return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  }
  if (buf.length < 4 || buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  let off = 2;
  while (off + 9 < buf.length) {
    if (buf[off] !== 0xff) return null;
    const marker = buf[off + 1];
    const len = buf.readUInt16BE(off + 2);
    if (marker >= 0xc0 && marker <= 0xc3 && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { h: buf.readUInt16BE(off + 5), w: buf.readUInt16BE(off + 7) };
    }
    off += 2 + len;
  }
  return null;
}

const PIL_DECODE_PY = [
  "import sys",
  "from PIL import Image",
  "im = Image.open(sys.argv[1]).convert('RGB')",
  "sys.stdout.buffer.write(im.tobytes())",
].join("\n");

/**
 * Decode a still to raw RGB. Pillow first (repo precedent:
 * scripts/qa_stills.py, short_qa.py), ffmpeg rawvideo pipe second.
 * Returns { w, h, rgb: Buffer } or { unmeasured, reason }.
 */
function decodeStillPixels(filePath) {
  const dims = stillDims(filePath);
  if (!dims) return { unmeasured: true, reason: `${path.basename(filePath)}: not a readable JPEG/PNG` };
  const want = dims.w * dims.h * 3;
  try {
    const out = execFileSync("python3", ["-c", PIL_DECODE_PY, filePath], { maxBuffer: 64 * 1024 * 1024 });
    if (out.length === want) return { w: dims.w, h: dims.h, rgb: out };
  } catch {
    // Fall through to ffmpeg.
  }
  try {
    const out = execFileSync(
      "ffmpeg",
      ["-v", "error", "-i", filePath, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"],
      { maxBuffer: 64 * 1024 * 1024 },
    );
    if (out.length === want) return { w: dims.w, h: dims.h, rgb: out };
  } catch {
    // No decoder worked.
  }
  return {
    unmeasured: true,
    reason: `${path.basename(filePath)}: no pixel decoder available (python3+Pillow and ffmpeg both failed) — cannot measure contrast/occlusion`,
  };
}

/** Percentile of a sorted numeric array. */
function pct(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, (p / 100) * (sorted.length - 1)));
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

/**
 * Pure pixel measurement over a bbox: robust luminance spread
 * (p95−p5, p90−p10) + foreign-pixel fraction vs the label palette.
 * rgb is a raw RGB Buffer, w/h the image size, bbox in pixels.
 */
export function regionStats(rgb, w, h, bbox, paletteHexes) {
  const palette = paletteHexes.map(hexRgb).filter(Boolean);
  // Inset 2% per side: the projected bbox's outer pixel ring is edge
  // bleed / out-of-quad background (on ep 4 it moved the S13 atribusi
  // p5 from 183 to 148 by adding one dark column). The interior is
  // what the viewer reads.
  const bw = bbox.x1 - bbox.x0;
  const bh = bbox.y1 - bbox.y0;
  const insetBox = {
    x0: bbox.x0 + 0.02 * bw,
    x1: bbox.x1 - 0.02 * bw,
    y0: bbox.y0 + 0.02 * bh,
    y1: bbox.y1 - 0.02 * bh,
  };
  const x0 = Math.max(0, Math.floor(insetBox.x0));
  const x1 = Math.min(w, Math.ceil(insetBox.x1));
  const y0 = Math.max(0, Math.floor(insetBox.y0));
  const y1 = Math.min(h, Math.ceil(insetBox.y1));
  const lums = [];
  let foreign = 0;
  let n = 0;
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 3;
      const r = rgb[i];
      const g = rgb[i + 1];
      const b = rgb[i + 2];
      lums.push(0.2126 * r + 0.7152 * g + 0.0722 * b);
      let minD2 = Infinity;
      for (const [pr, pg, pb] of palette) {
        const d2 = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
        if (d2 < minD2) minD2 = d2;
      }
      if (minD2 > FOREIGN_RGB_DIST * FOREIGN_RGB_DIST) foreign++;
      n++;
    }
  }
  if (n === 0) return null;
  lums.sort((a, b) => a - b);
  return {
    n,
    meanL: lums.reduce((a, b) => a + b, 0) / n,
    p5: pct(lums, 5),
    p10: pct(lums, 10),
    p90: pct(lums, 90),
    p95: pct(lums, 95),
    spread95: pct(lums, 95) - pct(lums, 5),
    spread90: pct(lums, 90) - pct(lums, 10),
    foreignFrac: foreign / n,
  };
}

/** smootherstep, copied from src/core/camera.ts `glide`. */
function glide(u) {
  const x = Math.max(0, Math.min(1, u));
  return x * x * x * (x * (6 * x - 15) + 10);
}

/**
 * Project a label quad (world centre + w/h, plane facing +Z) through a
 * cutawayBrollShot camera to pixel bbox. Returns null when the quad is
 * behind the camera. Camera: { pos, look, fovDeg }.
 */
export function projectLabelBbox(labelWorld, w, h, cam, imgW, imgH) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const norm = (a) => {
    const l = Math.hypot(a[0], a[1], a[2]) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  };
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const fwd = norm(sub(cam.look, cam.pos));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = cross(right, fwd);
  const tan = Math.tan((cam.fovDeg * Math.PI) / 360);
  const aspect = imgW / imgH;
  const corners = [];
  for (const [dx, dy] of [[-w / 2, h / 2], [w / 2, h / 2], [w / 2, -h / 2], [-w / 2, -h / 2]]) {
    const pt = [labelWorld[0] + dx, labelWorld[1] + dy, labelWorld[2]];
    const d = sub(pt, cam.pos);
    const zc = dot(d, fwd);
    if (zc <= 0) return null;
    const xc = dot(d, right);
    const yc = dot(d, up);
    corners.push([
      ((xc / (zc * tan * aspect) + 1) / 2) * imgW,
      ((1 - yc / (zc * tan)) / 2) * imgH,
    ]);
  }
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}

/** Resolve `export const NAME = [a, b, c];` style const arrays from a TS source. */
function parseConstVec3(src, name) {
  const m = new RegExp(`const\\s+${name}[^=]*=\\s*\\[\\s*(-?[\\d.]+)\\s*,\\s*(-?[\\d.]+)\\s*,\\s*(-?[\\d.]+)\\s*\\]`).exec(src);
  return m ? [parseFloat(m[1]), parseFloat(m[2]), parseFloat(m[3])] : null;
}

/** Parse SHOTS entries (single-line) from story.ts. */
function parseShots(storySrc) {
  const shots = [];
  const re = /\{\s*id:\s*(\d+)\s*,\s*a:\s*(\d+)\s*,\s*b:\s*(\d+|TOTAL)[^}]*?scene:\s*"([^"]+)"[^}]*?\}/g;
  let m;
  const totalM = /export const TOTAL\s*=\s*(\d+)/.exec(storySrc);
  const total = totalM ? parseInt(totalM[1], 10) : null;
  while ((m = re.exec(storySrc)) !== null) {
    const dissM = /dissolveFrames:\s*(\d+)/.exec(m[0]);
    shots.push({
      id: parseInt(m[1], 10),
      a: parseInt(m[2], 10),
      b: m[3] === "TOTAL" ? total : parseInt(m[3], 10),
      scene: m[4],
      dissolveFrames: dissM ? parseInt(dissM[1], 10) : 0,
    });
  }
  return shots;
}

/** Text inside the bracketed array after `key:` in a call body (depth-aware, so `NAME[0]` elements survive). */
function extractBracketed(body, key) {
  const at = body.indexOf(`${key}:`);
  if (at < 0) return null;
  const open = body.indexOf("[", at);
  if (open < 0) return null;
  let depth = 0;
  for (let i = open; i < body.length; i++) {
    if (body[i] === "[") depth++;
    else if (body[i] === "]") {
      depth--;
      if (depth === 0) return body.slice(open + 1, i);
    }
  }
  return null;
}

/** Split a comma list, ignoring commas inside nested brackets. */
function splitTopLevel(text) {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const ch of text) {
    if (ch === "[") depth++;
    if (ch === "]") depth--;
    if (ch === "," && depth === 0) {
      parts.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) parts.push(cur);
  return parts;
}

/**
 * Parse the cutawayBrollShot call for a shot id out of cameraFor().
 * Returns { center:[x,y,z], radius, height, arcStartRad, arcEndRad, fov }
 * or null when the shot uses another camera helper (UNMEASURED then).
 */
export function parseCutawayCam(storySrc, shotId) {
  const caseRe = new RegExp(`case ${shotId}:([\\s\\S]{0,2500}?)cutawayBrollShot\\(\\{([\\s\\S]*?)\\}\\)`);
  const m = caseRe.exec(storySrc);
  if (!m) return null;
  const body = m[2];
  const num = (name, dflt) => {
    const mm = new RegExp(`${name}:\\s*(-?[\\d.]+)`).exec(body);
    return mm ? parseFloat(mm[1]) : dflt;
  };
  let center = null;
  // Centre may be a literal [x, y, z], a const name, or an array whose
  // elements mix literals and const components, e.g.
  // [PAPAN_SEDEKAH_POS[0], 1.2, PAPAN_SEDEKAH_POS[2]] (ep 4) — the
  // nested [0]/[2] defeat a plain [^\]]+ match, so scan brackets.
  const centerArr = extractBracketed(body, "center");
  if (centerArr) {
    const vals = splitTopLevel(centerArr).map((part) => {
      const p = part.trim();
      if (/^-?[\d.]+$/.test(p)) return parseFloat(p);
      const ref = /^(\w+)\[(\d)\]$/.exec(p);
      if (ref) {
        const v = parseConstVec3(storySrc, ref[1]);
        return v ? v[parseInt(ref[2], 10)] : null;
      }
      return null;
    });
    if (vals.length === 3 && vals.every((v) => v !== null)) center = vals;
  }
  if (!center) {
    const centerRef = /center:\s*(\w+)/.exec(body);
    if (centerRef) center = parseConstVec3(storySrc, centerRef[1]);
  }
  if (!center) return null;
  return {
    center,
    radius: num("radius", 2.6),
    height: num("height", 1.05),
    arcStartRad: num("arcStartRad", -0.35),
    arcEndRad: num("arcEndRad", 0.35),
    fov: num("fov", 38),
  };
}

/** Camera (pos/look/fov) of a cutawayBrollShot at progress u. Mirrors src/core/camera.ts. */
function cutawayCamAt(camSpec, u) {
  const a = camSpec.arcStartRad + (camSpec.arcEndRad - camSpec.arcStartRad) * glide(u);
  const [cx, cy, cz] = camSpec.center;
  return {
    pos: [cx + Math.sin(a) * camSpec.radius, cy + camSpec.height, cz + Math.cos(a) * camSpec.radius],
    look: [cx, cy + 0.45, cz],
    fovDeg: camSpec.fov - 2.0 * u,
  };
}

/** Rig-group origin from the RIG source only (never world.ts: it has its own `group.position.set(...)` calls, e.g. the gerobak cart). */
function parseRigOrigin(rigSrc, storySrc) {
  const m = /group\.position\.set\(\s*(\w+)\[0\]/i.exec(rigSrc);
  if (m) {
    const v = parseConstVec3(storySrc, m[1]);
    if (v) return v;
  }
  return [0, 0, 0];
}

/**
 * Frame mode. Measures every cutaway still in framesDir and computes
 * readable seconds per must-read label. Returns { checks, ok } where
 * checks use the EDU_CUTAWAY_CONTRAST / EDU_CUTAWAY_OCCLUDED /
 * EDU_TEXT_HOLD_SHORT / EDU_FRAME_UNMEASURED tokens.
 */
export function runFrameChecks(slug, framesDir) {
  const checks = [];
  const epDir = path.join("src", "series", slug);
  const storyPath = path.join(epDir, "story.ts");
  const storySrc = fs.existsSync(storyPath) ? fs.readFileSync(storyPath, "utf8") : "";
  const sources = rigSourcesForSlug(slug);
  const labels = parseLabels(sources);
  const shots = parseShots(storySrc).filter((s) => /cutaway/i.test(s.scene));
  const notes = [];

  if (shots.length === 0) {
    return {
      checks: [
        { token: "EDU_CUTAWAY_CONTRAST", pass: true, skipped: true, detail: "no cutaway shot in story.ts" },
        { token: "EDU_CUTAWAY_OCCLUDED", pass: true, skipped: true, detail: "no cutaway shot in story.ts" },
        { token: "EDU_TEXT_HOLD_SHORT", pass: true, skipped: true, detail: "no cutaway shot in story.ts" },
      ],
      ok: true,
    };
  }
  if (labels.length === 0) {
    checks.push({
      token: "EDU_FRAME_UNMEASURED",
      pass: false,
      detail: "no makeLabel labels parsed from the rig — cannot map text regions to stills",
    });
    return { checks, ok: false };
  }
  if (!fs.existsSync(framesDir)) {
    checks.push({
      token: "EDU_FRAME_UNMEASURED",
      pass: false,
      detail: `stills dir ${framesDir} does not exist — run the stills stage first`,
    });
    return { checks, ok: false };
  }
  const stillFiles = fs
    .readdirSync(framesDir)
    .filter((f) => /^(?:s_)?(\d+)\.(?:jpg|jpeg|png)$/i.test(f))
    .map((f) => ({ frame: parseInt(/^(?:s_)?(\d+)\./.exec(f)[1], 10), file: path.join(framesDir, f) }))
    .sort((a, b) => a.frame - b.frame);
  const cutawayStills = stillFiles.filter((s) =>
    shots.some((sh) => s.frame >= sh.a && s.frame < sh.b),
  );
  if (cutawayStills.length === 0) {
    checks.push({
      token: "EDU_FRAME_UNMEASURED",
      pass: false,
      detail: `no still in ${framesDir} falls inside a cutaway shot (${shots.map((s) => `S${s.id} f${s.a}–${s.b}`).join(", ")}) — add a mid-shot still per cutaway shot`,
    });
    return { checks, ok: false };
  }

  // The rig source is the file that builds the labels (world.ts has its
  // own `group.position.set(...)` / `group.rotation` for other groups —
  // reading those would project the labels onto the wrong place).
  const rigFile = sources.find((s) => /makeLabel\(/.test(s.src)) ?? sources[sources.length - 1];
  const rigSrc = rigFile.src;
  const origin = parseRigOrigin(rigSrc, storySrc);
  const rigCode = codeOnly(rigSrc);
  const rigRotates =
    /\bgroup\.rotation\s*=/.test(rigCode) ||
    labels.some((l) => new RegExp(`${l.varName}\\.rotation\\s*=`).test(rigCode));

  // Per-label per-still verdicts: labelKey -> { shotId -> [readable bool] }
  const verdicts = new Map();
  for (const l of labels) verdicts.set(l.key, new Map());
  let contrastFails = [];
  let occludedFails = [];
  let unmeasured = [];

  for (const still of cutawayStills) {
    const shot = shots.find((sh) => still.frame >= sh.a && still.frame < sh.b);
    const u = (still.frame - shot.a) / Math.max(1, shot.b - shot.a);
    const camSpec = parseCutawayCam(storySrc, shot.id);
    const decoded = decodeStillPixels(still.file);
    if (decoded.unmeasured) {
      unmeasured.push(`${path.basename(still.file)}: ${decoded.reason}`);
      continue;
    }
    if (!camSpec) {
      unmeasured.push(`S${shot.id}: camera is not a cutawayBrollShot call — cannot project label quads`);
      continue;
    }
    if (rigRotates) {
      unmeasured.push(`S${shot.id}: rig rotates the label/group — projection assumes an unrotated plane`);
    }
    const cam = cutawayCamAt(camSpec, u);
    for (const label of labels) {
      if (label.pos === null || label.w === null || label.h === null) {
        unmeasured.push(`label '${label.key}': no parseable position/size in cutaway.ts`);
        continue;
      }
      const world = [origin[0] + label.pos[0], origin[1] + label.pos[1], origin[2] + label.pos[2]];
      const bbox = projectLabelBbox(world, label.w, label.h, cam, decoded.w, decoded.h);
      if (!bbox) {
        unmeasured.push(`label '${label.key}' @ ${path.basename(still.file)}: quad behind camera`);
        continue;
      }
      const stats = regionStats(
        decoded.rgb,
        decoded.w,
        decoded.h,
        bbox,
        [label.bg, label.textCol, label.accentBg, label.accentCol],
      );
      if (!stats) {
        unmeasured.push(`label '${label.key}' @ ${path.basename(still.file)}: empty projected bbox`);
        continue;
      }
      const contrastOk = stats.spread95 >= MIN_CONTRAST_SPREAD;
      const occlOk = stats.foreignFrac <= MAX_OCCLUSION_FOREIGN;
      const perShot = verdicts.get(label.key);
      if (!perShot.has(shot.id)) perShot.set(shot.id, []);
      perShot.get(shot.id).push(contrastOk && occlOk);
      const tag = `S${shot.id} ${path.basename(still.file)} '${label.key}'`;
      console.log(
        `[frame] ${tag}: p95−p5=${stats.spread95.toFixed(1)} (p90−p10=${stats.spread90.toFixed(1)}) ` +
          `foreign=${stats.foreignFrac.toFixed(2)} meanL=${stats.meanL.toFixed(1)} ` +
          `contrast=${contrastOk ? "PASS" : "FAIL"} occlusion=${occlOk ? "PASS" : "FAIL"}`,
      );
      if (!contrastOk) {
        contrastFails.push(`${tag} spread p95−p5=${stats.spread95.toFixed(1)} < ${MIN_CONTRAST_SPREAD}`);
      }
      if (!occlOk) {
        occludedFails.push(`${tag} foreign=${stats.foreignFrac.toFixed(2)} > ${MAX_OCCLUSION_FOREIGN} (pixel proxy — see header limits)`);
      }
    }
  }

  if (unmeasured.length > 0) {
    checks.push({
      token: "EDU_FRAME_UNMEASURED",
      pass: false,
      detail: unmeasured.join("; "),
    });
    notes.push("unmeasured items above");
  }

  checks.push(
    contrastFails.length === 0
      ? { token: "EDU_CUTAWAY_CONTRAST", pass: true, detail: `all sampled cutaway labels pass contrast (p95−p5 ≥ ${MIN_CONTRAST_SPREAD})` }
      : { token: "EDU_CUTAWAY_CONTRAST", pass: false, detail: contrastFails.join("; ") },
  );
  checks.push(
    occludedFails.length === 0
      ? { token: "EDU_CUTAWAY_OCCLUDED", pass: true, detail: `no sampled cutaway label exceeds foreign fraction ${MAX_OCCLUSION_FOREIGN}` }
      : { token: "EDU_CUTAWAY_OCCLUDED", pass: false, detail: occludedFails.join("; ") },
  );

  // (iii) Readable seconds per must-read label.
  // words.json corroboration (evaluation §5 method): the cutaway
  // narration span must sit inside the cutaway shots. The hold itself
  // is shot-bound — a label stays on screen for the whole cutaway
  // shot, not only while its words are spoken — so the span is
  // reported, not used as a cap; a missing/empty overlap is a note,
  // not a fail (the still verdicts still govern).
  const wordsPath = path.join(epDir, "voice", "words.json");
  if (fs.existsSync(wordsPath)) {
    try {
      const words = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
      const cutA = Math.min(...shots.map((s) => s.a)) / FPS;
      const cutB = Math.max(...shots.map((s) => s.b)) / FPS;
      const inCut = (words ?? []).filter((w) => w.e > cutA && w.s < cutB);
      if (inCut.length > 0) {
        console.log(
          `[hold] narration inside cutaway: ${inCut.length} word(s), ` +
            `${Math.min(...inCut.map((w) => w.s)).toFixed(2)}–${Math.max(...inCut.map((w) => w.e)).toFixed(2)}s ` +
            `(cutaway shots ${cutA.toFixed(2)}–${cutB.toFixed(2)}s)`,
        );
      } else {
        notes.push("words.json has no words inside the cutaway shots — narration timing unconfirmed");
      }
    } catch {
      notes.push("words.json unreadable — narration timing unconfirmed");
    }
  } else {
    notes.push("voice/words.json missing — narration timing unconfirmed");
  }
  const holdFails = [];
  const holdLines = [];
  for (const label of labels) {
    const words = normWords(label.text).length;
    const required = words > HOLD_SHORT_WORDS ? HOLD_LONG_S : HOLD_MIN_S;
    let readable = 0;
    let measuredShots = 0;
    for (const shot of shots) {
      const perShot = verdicts.get(label.key)?.get(shot.id);
      if (!perShot || perShot.length === 0) continue; // no still: 0 s, reported below
      measuredShots++;
      if (perShot.every(Boolean)) {
        readable += (shot.b - shot.a - shot.dissolveFrames) / FPS;
      }
    }
    const missing = shots.filter((s) => !(verdicts.get(label.key)?.get(s.id)?.length > 0));
    holdLines.push(
      `'${label.text}' (${words}w, need ≥${required}s): readable ${readable.toFixed(2)}s ` +
        `(${measuredShots}/${shots.length} cutaway shots sampled` +
        (missing.length > 0 ? `; no still in ${missing.map((s) => `S${s.id}`).join(", ")}` : "") +
        `)`,
    );
    if (readable < required) {
      holdFails.push(`'${label.text}' readable ${readable.toFixed(2)}s < ${required}s`);
    }
  }
  // Hadith wording with no label at all scores 0 s (token is static; listed here for the record).
  const staticHadith = checkHadith(sources, storySrc);
  if (!staticHadith.pass) {
    holdLines.push(`hadith wording (no on-screen label): readable 0.00s < 5s — see [EDU_HADITH_TEXT_MISSING]`);
  }
  for (const line of holdLines) console.log(`[hold] ${line}`);
  checks.push(
    holdFails.length === 0
      ? { token: "EDU_TEXT_HOLD_SHORT", pass: true, detail: "all must-read texts readable ≥ required hold" }
      : { token: "EDU_TEXT_HOLD_SHORT", pass: false, detail: holdFails.join("; ") },
  );

  const ok = checks.every((c) => c.pass);
  return { checks, ok };
}

function selfTest() {
  // Positive control: backdrop sky, big labels, visible mechanism, good brain.
  const good = `
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.9), skyMat);
    sky.position.set(0, 1.85, -0.5);
    const titleLabel = makeLabel("t", ["SATU BARANG BARU"], "papan_kayu_cat", 1.7, 0.34, { fontSize: 50 });
    const brainMat = new THREE.MeshStandardMaterial({ color: "#e07856", emissive: "#ff9a3c" });
    const brain = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 18), brainMat);
    const gyriMat = new THREE.MeshStandardMaterial({ color: "#3a2a6e", roughness: 0.6 });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.06, 8), gyriMat);
    const update = (t: number): void => {
      beamGroup.rotation.z = tilt + Math.sin(t * 0.8) * 0.12;
      bubble.position.copy(flowCurve.getPoint(ph));
    };
  `;
  // Negative controls, one per token.
  const noBackdrop = good.replace(/const sky[\s\S]*?sky\.position\.set[^\n]*\n/, "");
  const smallLabel = good.replace('1.7, 0.34, { fontSize: 50 }', '0.42, 0.15, { fontSize: 44 }');
  const flipped = good + "\n  beltTex.repeat.x = -1;\n";
  const flatBrain = good.replace(/const gyriMat[\s\S]*?gyriMat\);\n/, "").replace(/const tube[\s\S]*?\n/, "");
  const staticMech = good.replace(
    /const update[\s\S]*$/,
    "const update = (t: number): void => { brainMat.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 2.0); };",
  );
  // P4 — glow washout: lit label, cream text, emissive cap 0.65 (ep 4 shape).
  const glowBad = `
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.9), skyMat);
    const sedekahLabel = makeLabel("sedekah_judul", ["SEDEKAH DIAM-DIAM"], "papan_kayu_cat", 0.95, 0.24, { fontSize: 56, bg: "#4a3423", standard: true, emissive: "#facc15" });
    const sedekahMat = sedekahLabel.material as THREE.MeshStandardMaterial;
    const update = (t: number): void => {
      beamGroup.rotation.z = tilt + Math.sin(t * 0.8) * 0.12;
      const glow = smooth01((localT - 3.2) / 0.4);
      sedekahMat.emissiveIntensity = 0.05 + glow * 0.6;
    };
  `;
  const glowDarkText = glowBad.replace(
    '{ fontSize: 56, bg: "#4a3423", standard: true, emissive: "#facc15" }',
    '{ fontSize: 56, bg: "#4a3423", textCol: "#1a1206", standard: true, emissive: "#facc15" }',
  );
  const glowLowCap = glowBad.replace("0.05 + glow * 0.6", "0.05 + glow * 0.2");
  // P4 — hadith wording: narration (story.ts comments) + labels.
  const hadithStory = [
    '// S12 DALIL CUTAWAY part 1 (f894-991): "Nabi bersabda: tujuh',
    '// golongan dinaungi Allah —" — cutawayBrollShot, first half.',
    '// S13 DALIL CUTAWAY part 2 (f991-1108): "salah satunya',
    '// bersedekah diam-diam, sampai tangan kirinya tak tahu."',
  ].join("\n");
  const hadithLabelsMissing = `
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 2.9), skyMat);
    const a = makeLabel("sedekah_judul", ["SEDEKAH DIAM-DIAM"], "papan_kayu_cat", 0.95, 0.24, { fontSize: 56, bg: "#4a3423" });
    const b = makeLabel("sedekah_golongan", ["TUJUH GOLONGAN DINAUNGI"], "poster_kertas", 1.0, 0.16, { fontSize: 40, bg: "#20242c" });
    const c = makeLabel("sedekah_atribusi", ["HR BUKHARI 1423 · MUSLIM 1031"], "poster_kertas", 1.05, 0.2, { fontSize: 44, bg: "#f5efdc" });
    const update = (t: number): void => { beamGroup.rotation.z = tilt + Math.sin(t * 0.8) * 0.12; };
  `;
  const hadithLabelsPresent =
    hadithLabelsMissing +
    '\n    const d = makeLabel("sedekah_hadits", ["SAMPAI TANGAN KIRINYA TAK TAHU"], "poster_kertas", 1.0, 0.16, { fontSize: 40, bg: "#20242c" });\n';
  const cases = [
    { name: "positive control", src: good, expectFail: [] },
    { name: "no backdrop", src: noBackdrop, expectFail: ["EDU_VOID_BACKDROP"] },
    { name: "small label", src: smallLabel, expectFail: ["EDU_LABEL_TOO_SMALL"] },
    { name: "flipped belt", src: flipped, expectFail: ["EDU_BELT_FLIPPED"] },
    { name: "flat brain", src: flatBrain, expectFail: ["EDU_BRAIN_FLAT_SPHERE"] },
    { name: "static mechanism", src: staticMech, expectFail: ["EDU_MECHANISM_STATIC"] },
    { name: "glow washout (cap 0.65, cream text)", src: glowBad, expectFail: ["EDU_GLOW_WASHOUT"] },
    { name: "glow ok (dark text)", src: glowDarkText, expectFail: [] },
    { name: "glow ok (cap 0.25)", src: glowLowCap, expectFail: [] },
    { name: "hadith wording missing", src: hadithLabelsMissing, storySrc: hadithStory, expectFail: ["EDU_HADITH_TEXT_MISSING"] },
    { name: "hadith wording on screen", src: hadithLabelsPresent, storySrc: hadithStory, expectFail: [] },
  ];
  let ok = true;
  for (const c of cases) {
    const failed = runChecks([{ file: "self-test", src: c.src }], c.storySrc ?? "")
      .filter((x) => !x.pass)
      .map((x) => x.token);
    const want = [...c.expectFail].sort();
    const got = [...failed].sort();
    const match = JSON.stringify(want) === JSON.stringify(got);
    console.log(`[self-test] ${match ? "PASS" : "FAIL"} ${c.name}: want [${want}] got [${got}]`);
    if (!match) ok = false;
  }
  // No-brain rig must SKIP the brain token, not fail it.
  const noBrain = runChecks([{ file: "self-test", src: good.replace(/const brain[\s\S]*?brainMat\);\n/, "").replace(/const brain =[\s\S]*?\n/, "") }]);
  const brainCheck = noBrain.find((x) => x.token === "EDU_BRAIN_FLAT_SPHERE");
  console.log(`[self-test] ${brainCheck.skipped ? "PASS" : "FAIL"} no-brain rig skips EDU_BRAIN_FLAT_SPHERE`);
  if (!brainCheck.skipped) ok = false;
  // Skip decision: prose-only "cutaway" mentions (a comment in world.ts,
  // or an imported core module's docs) must NOT trigger the gate; a real
  // rig import in world.ts code must.
  const proseOnly = [
    { file: "world.ts", src: "// dusk senja, all shots, no cutaway\nconst x = 1;" },
    { file: "sceneBlueprint.ts", src: "// cutaway rig docs and validation" },
  ];
  const realRig = [
    { file: "world.ts", src: "import { createLabSuaraRig } from \"../../core/labSuaraCutaway\";" },
  ];
  const skipOk = !hasCutaway(proseOnly) && hasCutaway(realRig);
  console.log(`[self-test] ${skipOk ? "PASS" : "FAIL"} hasCutaway: prose-only skips, real rig import triggers`);
  if (!skipOk) ok = false;
  // P4 — pure pixel metrics on synthetic buffers (no stills needed).
  const darkBg = [74, 52, 35];
  const cream = [244, 234, 210];
  const mkRegion = (w, h, paint) => {
    const buf = Buffer.alloc(w * h * 3);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const c = paint(x, y);
        const i = (y * w + x) * 3;
        buf[i] = c[0];
        buf[i + 1] = c[1];
        buf[i + 2] = c[2];
      }
    }
    return buf;
  };
  const pal = ["#4a3423", "#f4ead2", "#d9a24e", "#f2e7ce"];
  // Readable label: dark plaque, cream text band across the middle.
  const goodStats2 = regionStats(
    mkRegion(100, 40, (x, y) => (y >= 15 && y < 25 ? cream : darkBg)),
    100,
    40,
    { x0: 0, x1: 100, y0: 0, y1: 40 },
    pal,
  );
  const washStats = regionStats(
    mkRegion(100, 40, () => [238, 205, 130]),
    100,
    40,
    { x0: 0, x1: 100, y0: 0, y1: 40 },
    pal,
  );
  const occlStats = regionStats(
    mkRegion(100, 40, (x) => (x < 30 ? [180, 40, 50] : darkBg)),
    100,
    40,
    { x0: 0, x1: 100, y0: 0, y1: 40 },
    pal,
  );
  const pixelOk =
    goodStats2 && goodStats2.spread95 >= MIN_CONTRAST_SPREAD && goodStats2.foreignFrac <= MAX_OCCLUSION_FOREIGN &&
    washStats && washStats.spread95 < MIN_CONTRAST_SPREAD &&
    occlStats && occlStats.foreignFrac > MAX_OCCLUSION_FOREIGN;
  console.log(
    `[self-test] ${pixelOk ? "PASS" : "FAIL"} pixel metrics synthetic: readable spread=${goodStats2?.spread95.toFixed(1)} foreign=${goodStats2?.foreignFrac.toFixed(2)}; washout spread=${washStats?.spread95.toFixed(1)}; occluded foreign=${occlStats?.foreignFrac.toFixed(2)}`,
  );
  if (!pixelOk) ok = false;
  // P4 — live ep 4 stills, when present (gitignored out/ dir; SKIP if absent).
  const ep4Dir = path.join("out", "qa", "kurma-di-pintu-pak-rt", "stills");
  if (fs.existsSync(path.join(ep4Dir, "s_942.jpg")) && fs.existsSync(path.join(ep4Dir, "s_1049.jpg"))) {
    try {
      const { checks } = runFrameChecks("kurma-di-pintu-pak-rt", ep4Dir);
      const failed = checks.filter((c) => !c.pass).map((c) => c.token);
      const want = ["EDU_CUTAWAY_CONTRAST", "EDU_CUTAWAY_OCCLUDED", "EDU_TEXT_HOLD_SHORT"];
      const liveOk = want.every((t) => failed.includes(t));
      console.log(`[self-test] ${liveOk ? "PASS" : "FAIL"} ep4 live stills: want FAIL [${want}] got FAIL [${failed}] (S12 judul PASS, S13 judul FAIL contrast, golongan FAIL occluded)`);
      if (!liveOk) ok = false;
    } catch (e) {
      console.log(`[self-test] FAIL ep4 live stills threw: ${e.message}`);
      ok = false;
    }
  } else {
    console.log("[self-test] SKIP ep4 live stills: out/qa/kurma-di-pintu-pak-rt/stills/ not present in this checkout");
  }
  process.exit(ok ? 0 : 1);
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) {
    selfTest();
    return 0;
  }
  const framesIdx = argv.indexOf("--frames");
  const framesDir = framesIdx >= 0 ? argv[framesIdx + 1] : null;
  const slug = argv.find((a) => !a.startsWith("-") && a !== framesDir);
  if (!slug) {
    console.error("usage: node scripts/qa_edu_cutaway.mjs <slug> [--frames <stills-dir>] | --self-test");
    return 2;
  }
  if (framesIdx >= 0 && !framesDir) {
    console.error("usage: --frames needs a stills directory");
    return 2;
  }
  const sources = rigSourcesForSlug(slug);
  if (!hasCutaway(sources)) {
    console.log(`qa_edu_cutaway: SKIP (${slug}) — no cutaway rig found`);
    return 0;
  }
  const storyPath = path.join("src", "series", slug, "story.ts");
  const storySrc = fs.existsSync(storyPath) ? fs.readFileSync(storyPath, "utf8") : "";
  const staticOk = report(slug, runChecks(sources, storySrc));
  if (!framesDir) return staticOk ? 0 : 1;
  console.log(`--- frame mode: ${framesDir} ---`);
  const { checks, ok: frameOk } = runFrameChecks(slug, framesDir);
  const frameAllOk = report(`${slug} --frames`, checks);
  void frameOk;
  return staticOk && frameAllOk ? 0 : 1;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_edu_cutaway.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
