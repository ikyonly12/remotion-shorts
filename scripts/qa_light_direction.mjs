#!/usr/bin/env node
/**
 * [LIGHT_DIRECTION] + [SILHOUETTE_READABLE] + [WASHOUT] — analytic light gate (N-6).
 *
 * Why this gate exists: R1-19 — S18 of rombongan-gelap-subuh-v2 shipped a
 * "backlit silhouette" figure who was in fact FRONT-LIT with a fully
 * recognizable face (eyes, smile, moustache). Root cause, from code: the
 * figure's `facing` was "front" (world.ts shot-18 block, tree 4e247bf) and
 * his own carried lantern (PointLight, intensity 5, AT his position) flooded
 * the camera-facing side. Fix R2 changed facing to "back". No gate ever
 * evaluated the light. This gate evaluates the render's own lighting
 * formulas on CPU, for the points that matter — no render, no stills.
 *
 * Model (research report §2.6 — Lambertian three.js, evaluated in CPU):
 *   E = Σ directional(color×I×max(0,N·L))
 *     + Σ point(color×I×max(0,N·L)/d^decay, 0 if d > range)
 *     + hemisphere(mix(ground,sky,N.y*0.5+0.5)×I)
 *   final = albedo×E + emissive, fog-mixed (FogExp2):
 *   final = final×(1−f) + fogColor×f,  f = 1 − exp(−(density×dist)²)
 * Light data comes from the code the render itself runs: the LightKey
 * preset (src/core/lights.ts), the per-shot sunAz/sunEl/sunMode +
 * profileOverride in world.ts updateScene, and the PointLight declarations
 * + per-shot intensity/position assignments in world.ts. The directional
 * sun uses the render's world-mode formula (worldHelpers applyShotLighting).
 * The visible-side normal N is the camera-facing normal for facing "front"
 * (default) and the AWAY-from-camera normal for facing "back" (the back of
 * the head is what the camera sees). Subject head points reuse the
 * qa_dof_coc alias map; group subjects fall back to the camera look point.
 *
 * Checks, per shot (evaluated at mid-shot via the episode's own cameraFor):
 *   [LIGHT_DIRECTION] — intent backlit|silhouette (breakdown.ts
 *     `lighting_intent` per beat; story SHOT objects may also carry it):
 *     FAIL if the dominant non-carried light sits on the camera side:
 *     angle(subject→light, subject→camera) < 45°. A carried light
 *     (PointLight intensity ≥ 1 within 1.0 m of the subject) has no
 *     meaningful direction — it floods its carrier — so it FAILs instead
 *     when the subject faces the camera (the R1-19 mechanism), and is
 *     excluded from the angle test otherwise. Intent "front": no check.
 *     No intent declared → SKIP (counted, listed — never a silent PASS).
 *     Night shot (light "night" / look sodium_vapor_night) with no intent
 *     → WARN (the intent is owed, not optional, at night).
 *   [SILHOUETTE_READABLE] — intent silhouette|backlit: predicted head
 *     luminance (dark hair/robe albedo 0.08, the worst readable case)
 *     < 0.008 → FAIL ("blob hitam": no light reaches the visible side).
 *     Calibrated in linear light (all colors linearized first): ep-4-style
 *     blob fixture ≈ 0.002 FAIL; HEAD S18 rim-lit back (sun N·L 0.53,
 *     #ff9a3c × 0.9) ≈ 0.020 PASS — threshold 0.008 sits ~2.5× from both.
 *   [WASHOUT] — cutaway labels (cutaway.ts makeLabel, standard material):
 *     FAIL iff emissiveRatio = L_emissive/(L_diffuse+L_emissive) > 0.25
 *     AND WCAG contrast(text, bg) < 4.5 AND the text is LIGHTER than its
 *     background in albedo (light-on-dark — the ep-4 mechanism: cream
 *     text #f4ead2 + emissive #facc15 × 0.65 flooding a dark #4a3423
 *     board). Dark-text-on-light labels with the same numbers get WARN
 *     only, NOT fail: the analytic model omits scene.environment (IBL)
 *     and AgX tone mapping, and the only empirical anchor (R2 still
 *     s_2119 + checklist "semua teks terbaca penuh") contradicts the
 *     model there — failing on an uncalibrated case would be a bad gate.
 *     Promote to FAIL once the env term is modelled (see limits).
 *
 * Shadows: a shadow-ray is attempted per contributing light against the
 * AABBs from qa_geometry buildModel (ray P→light, slab test; a blocked
 * light contributes 0). If buildModel is unavailable or yields no usable
 * boxes, the gate proceeds WITHOUT shadow terms and says so in every
 * finding (`shadow: unavailable`) — a shadowed subject may then read
 * brighter than the render. Bounce light is not modelled (same caveat).
 * 2D toon cards shade via the CHAR uniforms, not these lights — the gate
 * models world-space irradiance; a point with E≈0 is dark in both paths.
 *
 * Usage:
 *   node scripts/qa_light_direction.mjs [--slug <slug>] [--self-test]
 *   Default slug: rombongan-gelap-subuh-v2. Exit 0 = no FAIL (WARN/SKIP ok),
 *   1 = any FAIL. Exports runCli(argv) / checkEpisode(slug) for preflight.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTsModule, buildModel } from "./qa_geometry.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SLUG = "rombongan-gelap-subuh-v2";

const ANGLE_FAIL_DEG = 45;
const SILHOUETTE_LUM_FAIL = 0.008;
const WASHOUT_RATIO_FAIL = 0.25;
const WASHOUT_CONTRAST_FAIL = 4.5;
const CARRIED_DIST_M = 1.0;
const CARRIED_MIN_I = 1.0;
const HEAD_ALBEDO_DARK = [0.08, 0.08, 0.08]; // dark hair/robe: worst readable case
const FOG_DEFAULT = { density: 0.008, color: "#3e2a1c" };

// SHOTS subject -> story *_POS alias, head height (m). Mirrors qa_dof_coc.
const SUBJECT_ALIAS = {
  pak_rt: ["PAK_RT_DOOR", 1.35], budi: ["BUDI_POS", 1.1],
  mbak_rini: ["MBAK_RINI_POS", 1.4], pak_ustadz: ["LANTERN_POS", 1.4],
  lentera: ["LANTERN_POS", 1.4], sandal_kecil: ["SANDAL_KECIL_POS", null],
  sandal_besar: ["SANDAL_BESAR_POS", null], tasbih_tua: ["TASBIH_POS", null],
  kotak_loteng: ["KOTAK_LOTENG_POS", null], kembang_api: ["KEMBANG_API_POS", null],
  kembang_api_kecil: ["KEMBANG_API_POS", null], papan_subuh: ["PAPAN_SUBUH_POS", null],
  bungkus_kurma: ["BUDI_POS", 0.15],
};
const SUBJECT_ACTOR = { rombongan: "pak_ustadz", lentera: "pak_ustadz" };

// ---- vec / color math (pure) ----------------------------------------------
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
export function angleDeg(a, b) {
  const c = Math.max(-1, Math.min(1, dot(norm(a), norm(b))));
  return (Math.acos(c) * 180) / Math.PI;
}
export function sunDirWorld(azDeg, elDeg) { // == worldHelpers sunMode "world"
  const az = (azDeg * Math.PI) / 180, el = (elDeg * Math.PI) / 180;
  return norm([Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)]);
}
export function hexToLinear(hex) {
  const h = String(hex).replace("#", "");
  const v = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  return v.map((c) => (c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
}
export function luminance(rgbLin) {
  return 0.2126 * rgbLin[0] + 0.7152 * rgbLin[1] + 0.0722 * rgbLin[2];
}
export function wcagContrast(aLin, bLin) { // WCAG ratio on LINEAR HDR values
  // (== the report's arithmetic; the render's AgX tone mapping compresses
  // >1.0 highlights instead of hard-clamping them, so sRGB-encode+clamp
  // would understate bright-background contrast — linear is the honest
  // analytic quantity here.)
  const la = luminance(aLin), lb = luminance(bLin);
  const hi = Math.max(la, lb), lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}
export function fogFactor(density, dist) { return 1 - Math.exp(-((density * dist) ** 2)); }

// Slab test: does segment P->Q hit AABB {min,max}? (shadow-ray, pure.)
export function segmentHitsBox(P, Q, box) {
  let t0 = 0, t1 = 1;
  const d = sub(Q, P);
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-9) { if (P[i] < box.min[i] || P[i] > box.max[i]) return false; continue; }
    let a = (box.min[i] - P[i]) / d[i], b = (box.max[i] - P[i]) / d[i];
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
    if (t0 > t1) return false;
  }
  return true;
}

// ---- light evaluation (pure core; fixtures call this directly) -------------
/**
 * lights: { sun?: {dir,color,I}, hemi?: {sky,ground,I}, points: [{name,pos,color,I,range,decay}] }
 * Returns {E, contributions: [{name, E, dir, angleToCam|null, shadowed}], carried: [...]}
 */
export function irradianceAt(P, N, camPos, lights, boxes = null) {
  const camDir = norm(sub(camPos, P));
  const out = { E: [0, 0, 0], contributions: [], carried: [] };
  const add = (name, dir, E, distForShadow) => {
    let shadowed = false;
    if (boxes && boxes.length && distForShadow) {
      const target = distForShadow === Infinity
        ? [P[0] + dir[0] * 100, P[1] + dir[1] * 100, P[2] + dir[2] * 100] : distForShadow;
      shadowed = boxes.some((b) => {
        if (b.min.some((v, i) => P[i] >= v - 1e-6 && P[i] <= b.max[i] + 1e-6) && false) return false;
        return segmentHitsBox(P, target, b);
      });
    }
    const e = shadowed ? [0, 0, 0] : E;
    out.E = out.E.map((v, i) => v + e[i]);
    out.contributions.push({ name, dir, E: e, shadowed, angleToCam: angleDeg(dir, camDir) });
    return e;
  };
  if (lights.sun) {
    const L = norm(lights.sun.dir);
    const nd = Math.max(0, dot(N, L));
    const c = hexToLinear(lights.sun.color);
    add("sun", L, c.map((v) => v * lights.sun.I * nd), Infinity);
  }
  if (lights.hemi) {
    const f = N[1] * 0.5 + 0.5;
    const sky = hexToLinear(lights.hemi.sky), gnd = hexToLinear(lights.hemi.ground);
    const e = sky.map((v, i) => (gnd[i] + (v - gnd[i]) * f) * lights.hemi.I);
    out.E = out.E.map((v, i) => v + e[i]);
    out.contributions.push({ name: "hemi", dir: null, E: e, shadowed: false, angleToCam: null });
  }
  for (const p of lights.points || []) {
    if (!p.pos || !(p.I > 0)) continue;
    const d = len(sub(p.pos, P));
    const L = norm(sub(p.pos, P));
    if (d < CARRIED_DIST_M && p.I >= CARRIED_MIN_I) { out.carried.push({ ...p, d }); continue; }
    if (p.range > 0 && d > p.range) continue;
    const nd = Math.max(0, dot(N, L));
    const c = hexToLinear(p.color);
    const fall = Math.pow(1 / Math.max(d, 1e-3), p.decay ?? 2);
    add(`point:${p.name}`, L, c.map((v) => v * p.I * nd * fall), p.pos);
  }
  return out;
}

// Full per-point verdict. `label` optional: {textAlbedo,bgAlbedo,emissive,emissiveI}
export function evaluatePoint({ P, N, camPos, lights, fog, intent, facing, boxes = null, label = null }) {
  const r = irradianceAt(P, N, camPos, lights, boxes);
  if (r.E.some((v) => !Number.isFinite(v))) throw new Error("light model produced NaN irradiance (unparsed light value?)");
  const findings = [];
  const dist = len(sub(camPos, P));
  const f = fogFactor(fog?.density ?? FOG_DEFAULT.density, dist);
  const fogC = hexToLinear(fog?.color ?? FOG_DEFAULT.color);
  const headFinal = HEAD_ALBEDO_DARK.map((a, i) => (a * r.E[i]) * (1 - f) + fogC[i] * f);
  const headLum = luminance(headFinal);
  const dominant = r.contributions
    .filter((c) => c.dir && luminance(c.E) > 0)
    .sort((a, b) => luminance(b.E) - luminance(a.E))[0] || null;
  const shadowNote = boxes ? "shadow-ray on" : "shadow: unavailable (no buildModel boxes)";
  if (intent === "backlit" || intent === "silhouette") {
    const carriedFlood = facing !== "back" && r.carried.length > 0;
    if (carriedFlood) {
      findings.push({ token: "[LIGHT_DIRECTION]", level: "FAIL",
        detail: `carried light ${r.carried.map((c) => `${c.name} I=${c.I} d=${c.d.toFixed(2)}m`).join(", ")} floods the camera-facing side (facing ${facing ?? "unknown"}); R1-19 mechanism. ${shadowNote}` });
    } else if (dominant && dominant.angleToCam < ANGLE_FAIL_DEG) {
      findings.push({ token: "[LIGHT_DIRECTION]", level: "FAIL",
        detail: `dominant light ${dominant.name} at ${dominant.angleToCam.toFixed(1)}° from camera (< ${ANGLE_FAIL_DEG}°) on intent "${intent}": front-lit, not backlit. ${shadowNote}` });
    }
    if (intent === "silhouette" && headLum < SILHOUETTE_LUM_FAIL) {
      findings.push({ token: "[SILHOUETTE_READABLE]", level: "FAIL",
        detail: `head luminance ${headLum.toFixed(4)} < ${SILHOUETTE_LUM_FAIL} (no light reaches the visible side) — blob hitam. ${shadowNote}` });
    }
  }
  if (label) {
    const eText = label.textAlbedo.map((a, i) => a * r.E[i]);
    const eBg = label.bgAlbedo.map((a, i) => a * r.E[i]);
    const em = hexToLinear(label.emissive).map((v) => v * label.emissiveI);
    const textFinal = eText.map((v, i) => v + em[i]);
    const bgFinal = eBg.map((v, i) => v + em[i]);
    const contrast = wcagContrast(textFinal, bgFinal);
    const ratio = luminance(em) / Math.max(1e-9, luminance(eText) + luminance(em));
    const lightText = luminance(label.textAlbedo) > luminance(label.bgAlbedo);
    const detail = `emissiveRatio ${ratio.toFixed(2)} (>${WASHOUT_RATIO_FAIL}? ${ratio > WASHOUT_RATIO_FAIL}), contrast ${contrast.toFixed(2)} (<${WASHOUT_CONTRAST_FAIL}? ${contrast < WASHOUT_CONTRAST_FAIL}), ${lightText ? "light-on-dark" : "dark-on-light"}. ${shadowNote}`;
    if (ratio > WASHOUT_RATIO_FAIL && contrast < WASHOUT_CONTRAST_FAIL) {
      if (lightText) findings.push({ token: "[WASHOUT]", level: "FAIL", detail });
      else findings.push({ token: "[WASHOUT]", level: "WARN", detail: `${detail} — dark-on-light polarity: analytic model omits env/IBL + AgX (see header) — WARN, not FAIL.` });
    }
  }
  return { ...r, headLum, dominant, findings };
}

// ---- repo parsing -----------------------------------------------------------
function resolveVecArg(arg, mod) {
  const t = arg.trim();
  const num = Number(t);
  if (Number.isFinite(num)) return num;
  const m = t.match(/^([A-Za-z_][A-Za-z0-9_]*)\[(\d+)\]$/);
  if (m && mod && Array.isArray(mod[m[1]])) return mod[m[1]][Number(m[2])];
  return null; // dynamic (upos.x, expressions) — caller decides
}
function evalIntensityExpr(expr, shot) {
  const e = expr.trim();
  const num = Number(e);
  if (Number.isFinite(num)) return { value: num, approx: false };
  const tern = e.match(/isDay\s*\|\|\s*isCutaway\s*\?\s*0\s*:\s*([0-9.]+)/);
  if (tern) return { value: shot.isDay || shot.isCutaway ? 0 : Number(tern[1]), approx: false };
  const lead = e.match(/^([0-9.]+)\s*[\*\+]/);
  if (lead) return { value: Number(lead[1]), approx: true };
  return { value: null, approx: true };
}
export function parseRig(worldTxt, storyMod) {
  // Sun az/el per kind, from the applyPBRShotLighting call.
  const sun = { cutaway: null, night: null, day: null };
  const azM = worldTxt.match(/sunAz:\s*isCutaway\s*\?\s*(-?[\d.]+)\s*:\s*light\s*===\s*"night"\s*\?\s*(-?[\d.]+)\s*:\s*(-?[\d.]+)/);
  const elM = worldTxt.match(/sunEl:\s*isCutaway\s*\?\s*(-?[\d.]+)\s*:\s*light\s*===\s*"night"\s*\?\s*(-?[\d.]+)\s*:\s*(-?[\d.]+)/);
  const worldMode = /sunMode:\s*"world"/.test(worldTxt);
  if (azM && elM) {
    sun.cutaway = { az: +azM[1], el: +elM[1] };
    sun.night = { az: +azM[2], el: +elM[2] };
    sun.day = { az: +azM[3], el: +elM[3] };
  }
  // profileOverride slice: cutaway fog, then night sun/hemi/fog, then dawn sun/hemi/fog.
  const slice = (() => {
    const a = worldTxt.indexOf("profileOverride");
    const b = worldTxt.indexOf("applyPBRShotLighting", a);
    return a >= 0 && b > a ? worldTxt.slice(a, b) : "";
  })();
  const fogs = [...slice.matchAll(/fog:\s*\{[^}]*?density:\s*([\d.]+)(?:,\s*color:\s*"([^"]+)")?/g)]
    .map((m) => ({ density: +m[1], color: m[2] ?? null }));
  const suns = [...slice.matchAll(/sun:\s*\{[^}]*?color:\s*"([^"]+)",\s*intensity:\s*([\d.]+)/g)]
    .map((m) => ({ color: m[1], intensity: +m[2] }));
  const hemis = [...slice.matchAll(/hemi:\s*\{[^}]*?skyColor:\s*"([^"]+)",\s*groundColor:\s*"([^"]+)",\s*intensity:\s*([\d.]+)/g)]
    .map((m) => ({ sky: m[1], ground: m[2], intensity: +m[3] }));
  const overrides = {
    cutaway: { fog: fogs[0] ?? null },
    night: { sun: suns[0] ?? null, hemi: hemis[0] ?? null, fog: fogs[1] ?? null },
    dawn: { sun: suns[1] ?? null, hemi: hemis[1] ?? null, fog: fogs[2] ?? null },
  };
  // PointLight declarations + base positions.
  const points = [];
  for (const m of worldTxt.matchAll(/const\s+(\w+)\s*=\s*new THREE\.PointLight\("([^"]+)",\s*([\d.]+),\s*([\d.]+),\s*([\d.]+)\)/g)) {
    const [, name, color, I, range, decay] = m;
    const posM = new RegExp(`${name}\\.position\\.set\\(([^)]+)\\)`).exec(worldTxt.slice(m.index));
    let pos = null;
    if (posM) {
      const parts = posM[1].split(",").map((s) => resolveVecArg(s, storyMod));
      if (parts.every((v) => typeof v === "number")) pos = parts;
    }
    points.push({ name, color, I: +I, range: +range, decay: +decay, pos });
  }
  // Per-shot intensity/position overrides: global setters + shot blocks.
  const globalSet = {};
  for (const m of worldTxt.matchAll(/(\w+)\.intensity\s*=\s*isDay\s*\|\|\s*isCutaway\s*\?\s*0\s*:\s*([\d.]+)/g)) {
    globalSet[m[1]] = Number(m[2]);
  }
  for (const m of worldTxt.matchAll(/(\w+)\.intensity\s*=\s*isCutaway\s*\?\s*0\s*:\s*([\d.]+)/g)) {
    globalSet[m[1]] = Number(m[2]);
  }
  const shotOv = new Map(); // shotId -> {intensity: {name: {value,approx}}, pos: {name: [x,y,z]|null}}
  const blocks = worldTxt.split(/else if \(shotId === (\d+)\)/);
  for (let i = 1; i < blocks.length; i += 2) {
    const id = Number(blocks[i]);
    const body = blocks[i + 1] ?? "";
    const ov = { intensity: {}, pos: {} };
    for (const m of body.matchAll(/(\w+)\.intensity\s*=\s*([^;\n]+);/g)) {
      ov.intensity[m[1]] = evalIntensityExpr(m[2], { isDay: false, isCutaway: false });
    }
    for (const m of body.matchAll(/(\w+)\.position\.set\(([^)]+)\)/g)) {
      const parts = m[2].split(",").map((s) => resolveVecArg(s, storyMod));
      ov.pos[m[1]] = parts.every((v) => typeof v === "number") ? parts : null;
    }
    // Dynamic lantern: lantern at the walking figure — mid of locomotionPhase start/end.
    const loco = body.match(/locomotionPhase\(\s*\[\s*([^\]]+)\]\s*,\s*\[\s*([^\]]+)\]/);
    if (loco) {
      const s = loco[1].split(",").map((x) => resolveVecArg(x, storyMod));
      const e = loco[2].split(",").map((x) => resolveVecArg(x, storyMod));
      if (s.every((v) => typeof v === "number") && e.every((v) => typeof v === "number")) {
        ov.walkMid = [(s[0] + e[0]) / 2, 1.4, (s[1] + e[1]) / 2];
      }
    }
    shotOv.set(id, ov);
  }
  return { sun, worldMode, overrides, points, globalSet, shotOv };
}
export function lightsForShot(rig, preset, shot, storyMod) {
  const kind = shot.isCutaway ? "cutaway" : shot.light === "night" ? "night" : "day";
  const ov = kind === "cutaway" ? {} : kind === "night" ? rig.overrides.night : rig.overrides.dawn;
  const sunCfg = rig.sun[kind];
  const sun = sunCfg && rig.worldMode
    ? { dir: sunDirWorld(sunCfg.az, sunCfg.el),
        color: ov.sun?.color ?? preset.sunCol, I: ov.sun?.intensity ?? preset.sunI }
    : null;
  const hemiRaw = ov.hemi ?? (preset ? { sky: preset.sky, ground: preset.ground, intensity: preset.hemiI } : null);
  const hemi = hemiRaw ? { sky: hemiRaw.sky, ground: hemiRaw.ground, I: hemiRaw.intensity } : null;
  const fog = kind === "cutaway"
    ? (rig.overrides.cutaway.fog ?? FOG_DEFAULT)
    : (ov.fog ?? FOG_DEFAULT);
  const ovShot = rig.shotOv.get(shot.id) ?? { intensity: {}, pos: {} };
  const points = rig.points.map((p) => {
    let I = p.I, pos = p.pos;
    if (ovShot.intensity[p.name]) I = ovShot.intensity[p.name].value ?? (shot.isDay || shot.isCutaway ? 0 : (rig.globalSet[p.name] ?? p.I));
    else if (rig.globalSet[p.name] !== undefined) I = (shot.isDay || shot.isCutaway) ? 0 : rig.globalSet[p.name];
    if (ovShot.pos[p.name]) pos = ovShot.pos[p.name];
    else if (p.name === "lanternLight" && ovShot.walkMid) pos = ovShot.walkMid;
    else if (p.name === "lanternLight" && storyMod?.LANTERN_POS) pos = [storyMod.LANTERN_POS[0], 1.4, storyMod.LANTERN_POS[2]];
    return { ...p, I, pos };
  });
  return { sun, hemi, points, fog };
}
function facingForShot(worldTxt, shotId, actorId) {
  const parts = worldTxt.split(new RegExp(`else if \\(shotId === ${shotId}\\)`));
  const body = parts[1] ?? "";
  if (actorId) {
    const m = body.match(new RegExp(`mk\\("${actorId}"[\\s\\S]{0,900}?facing:\\s*"(back|front)"`));
    if (m) return m[1];
  }
  const any = body.match(/facing:\s*"(back|front)"/);
  return any ? any[1] : null;
}
function subjectPoint(storyMod, shot, cam) {
  const alias = SUBJECT_ALIAS[shot.subject];
  if (alias && storyMod[alias[0]]) {
    const base = storyMod[alias[0]];
    return [base[0], alias[1] ?? base[1], base[2]];
  }
  return [cam.look[0], cam.look[1], cam.look[2]]; // group / unaliased: aim point
}
export function parseCutawayLabels(episodeDir, storyMod) {
  const file = path.join(episodeDir, "cutaway.ts");
  if (!fs.existsSync(file)) return [];
  const txt = fs.readFileSync(file, "utf8");
  const labels = [];
  const matVar = {};
  for (const m of txt.matchAll(/const\s+(\w+)\s*=\s*(\w+)\.material\b/g)) matVar[m[2]] = m[1];
  const peaks = {};
  for (const m of txt.matchAll(/(\w+)\.emissiveIntensity\s*=\s*0\.05\s*\+\s*glow\s*\*\s*([\d.]+)/g)) {
    peaks[m[1]] = 0.05 + Number(m[2]);
  }
  for (const m of txt.matchAll(/const\s+(\w+)\s*=\s*makeLabel\("([^"]+)",\s*\[[^\]]*\],\s*"[^"]+",\s*[\d.]+,\s*[\d.]+,\s*\{([\s\S]*?)\}\);/g)) {
    const [, varName, , opts] = m;
    if (!/standard:\s*true/.test(opts)) continue; // unlit Basic: no emissive washout
    const bg = (opts.match(/bg:\s*"([^"]+)"/) || [])[1] ?? "#f2e4ce";
    const textCol = (opts.match(/textCol:\s*"([^"]+)"/) || [])[1] ?? "#2e2a26";
    const emissive = (opts.match(/emissive:\s*"([^"]+)"/) || [])[1] ?? "#000000";
    const posM = new RegExp(`${varName}\\.position\\.set\\(([^)]+)\\)`).exec(txt);
    let local = null;
    if (posM) {
      const parts = posM[1].split(",").map((s) => resolveVecArg(s, storyMod));
      if (parts.every((v) => typeof v === "number")) local = parts;
    }
    const groupM = txt.match(/group\.position\.set\(([^)]+)\)/);
    let origin = null;
    if (groupM) {
      const parts = groupM[1].split(",").map((s) => resolveVecArg(s, storyMod));
      if (parts.every((v) => typeof v === "number")) origin = parts;
    }
    labels.push({
      varName, bg, textCol, emissive,
      emissiveI: peaks[matVar[varName]] ?? 0.05,
      pos: local && origin ? [origin[0] + local[0], origin[1] + local[1], origin[2] + local[2]] : null,
    });
  }
  return labels;
}

// ---- episode check ----------------------------------------------------------
export function checkEpisode(slug = DEFAULT_SLUG) {
  const episodeDir = path.join(REPO_ROOT, "src", "series", slug);
  const storyMod = loadTsModule(path.join(episodeDir, "story.ts"));
  const worldTxt = fs.readFileSync(path.join(episodeDir, "world.ts"), "utf8");
  let breakdownMod = null;
  try { breakdownMod = loadTsModule(path.join(episodeDir, "breakdown.ts")); } catch { /* intent lookup optional */ }
  let lightsMod = null;
  try { lightsMod = loadTsModule(path.join(REPO_ROOT, "src", "core", "lights.ts")); } catch { /* preset fallback: overrides only */ }
  // (FORMAT.json `look` is intentionally NOT used for the night rule:
  // the episode look is sodium_vapor_night while S37-38 are day shots.)
  const rig = parseRig(worldTxt, storyMod);
  const beats = breakdownMod?.STORY_BEATS ?? [];
  const shotBeats = storyMod.SHOT_BEATS ?? {};
  let boxes = null, shadowNote = "shadow: unavailable";
  try {
    const model = buildModel(path.join(episodeDir, "world.ts"));
    const raw = model?.boxes ?? [];
    boxes = raw.map((b) => b.min && b.max ? { min: b.min, max: b.max } : (b.aabb ?? null)).filter(Boolean);
    if (boxes.length) shadowNote = `shadow-ray on (${boxes.length} AABBs)`;
  } catch { boxes = null; }
  const findings = [];
  let checked = 0, skipped = 0, warned = 0;
  const labels = parseCutawayLabels(episodeDir, storyMod);
  for (const shot of storyMod.SHOTS ?? []) {
    const isCutaway = String(shot.scene ?? "").startsWith("cutaway");
    const lightKey = shot.light ?? "night";
    const preset = lightsMod?.LIGHTS?.[lightKey] ?? null;
    const beat = beats.find((b) => b.id === shotBeats[shot.id]);
    const intent = shot.lighting_intent ?? beat?.lighting_intent ?? beat?.staging_intent ?? null;
    const isNight = lightKey === "night"; // per-shot light, not episode look (dawn S37-38 are day)
    let cam;
    try { cam = storyMod.cameraFor(shot.id, Math.floor((shot.a + shot.b) / 2)); }
    catch (e) { findings.push({ shot: shot.id, token: "[LIGHT_DIRECTION]", level: "SKIP", detail: `cameraFor threw: ${e.message}` }); skipped++; continue; }
    const P = subjectPoint(storyMod, shot, cam);
    const actorId = SUBJECT_ACTOR[shot.subject] ?? null;
    const facing = actorId ? facingForShot(worldTxt, shot.id, actorId) : null;
    const camDir = norm(sub(cam.pos, P));
    const N = facing === "back" ? norm(sub(P, cam.pos)) : camDir;
    const lights = lightsForShot(rig, preset, { ...shot, isCutaway, isDay: lightKey === "day" }, storyMod);
    const label = isCutaway ? labels.find((l) => l.pos) ?? null : null;
    const labelArg = label ? {
      textAlbedo: hexToLinear(label.textCol), bgAlbedo: hexToLinear(label.bg),
      emissive: label.emissive, emissiveI: label.emissiveI,
    } : null;
    const labelP = label?.pos ?? P;
    const labelN = label ? [0, 0, 1] : N;
    if (!intent && !label) {
      findings.push({ shot: shot.id, token: "[LIGHT_DIRECTION]", level: isNight ? "WARN" : "SKIP",
        detail: isNight ? "night shot without lighting_intent — declare backlit|silhouette|front in breakdown.ts" : "no lighting_intent declared — skipped, not passed" });
      if (isNight) warned++; else skipped++;
      continue;
    }
    checked++;
    let res;
    try {
      res = evaluatePoint({
        P: label ? labelP : P, N: label ? labelN : N, camPos: cam.pos,
        lights, fog: lights.fog, intent, facing, boxes, label: labelArg,
      });
    } catch (e) {
      findings.push({ shot: shot.id, token: "[LIGHT_DIRECTION]", level: "SKIP", detail: `light model error (never a silent pass): ${e.message}` });
      skipped++;
      continue;
    }
    for (const f of res.findings) {
      findings.push({ shot: shot.id, token: f.token, level: f.level,
        detail: `${f.detail} [${shadowNote}; subj ${shot.subject} facing ${facing ?? "?"}; headLum ${res.headLum.toFixed(4)}]` });
    }
    if (!res.findings.length && label) {
      // Washout evaluated even without intent (labels carry their own verdict);
      // a clean label is a pass — record nothing.
    }
  }
  const fails = findings.filter((f) => f.level === "FAIL");
  const warns = findings.filter((f) => f.level === "WARN").length;
  for (const f of findings) console.log(`${f.token} S${f.shot} ${f.level} — ${f.detail}`);
  console.log(`[LIGHT] ${slug}: ${checked} checked, ${skipped} skipped, ${warns} warnings, ${fails.length} FAIL. ${shadowNote}.`);
  return { slug, checked, skipped, warns, fails: fails.length, findings };
}

// ---- self-test ---------------------------------------------------------------
function assert(cond, msg) { if (!cond) throw new Error(`self-test FAIL: ${msg}`); }
export function selfTest() {
  // Pure math.
  assert(Math.abs(angleDeg([1, 0, 0], [0, 1, 0]) - 90) < 1e-9, "angle 90");
  assert(Math.abs(luminance(hexToLinear("#ffffff")) - 1) < 1e-9, "white L=1");
  assert(Math.abs(wcagContrast(hexToLinear("#000000"), hexToLinear("#ffffff")) - 21) < 0.01, "wcag 21");
  assert(Math.abs(fogFactor(0.008, 5.9) - 0.00223) < 0.0001, "fogexp2");
  const sd = sunDirWorld(150, 20);
  assert(Math.abs(sd[0] - 0.47) < 0.01 && Math.abs(sd[1] - 0.34) < 0.01 && Math.abs(sd[2] - 0.81) < 0.01, "sunDir world az150/el20");
  assert(segmentHitsBox([0, 0, 0], [10, 0, 0], { min: [4, -1, -1], max: [6, 1, 1] }), "ray hits box");
  assert(!segmentHitsBox([0, 0, 0], [10, 0, 0], { min: [4, 2, -1], max: [6, 3, 1] }), "ray misses box");
  // Shared rig: night sun behind the subject, hemi night, no points.
  const nightLights = {
    sun: { dir: sunDirWorld(150, 20), color: "#ff9a3c", I: 0.9 },
    hemi: { sky: "#2a3a66", ground: "#6a3d1c", I: 0.5 }, points: [],
  };
  const P = [1, 1.4, -10], camPos = [3, 2, -15];
  const fog = { density: 0.008, color: "#3e2a1c" };
  // F1 — R1-19 (tree 4e247bf): figure faces the camera, his own lantern
  // (I=5, at his position) floods the front. MUST FAIL [LIGHT_DIRECTION].
  const lantern = { name: "lanternLight", pos: [1, 1.4, -10], color: "#ffb35c", I: 5, range: 6, decay: 1.6 };
  const f1 = evaluatePoint({ P, N: norm(sub(camPos, P)), camPos,
    lights: { ...nightLights, points: [lantern] }, fog, intent: "silhouette", facing: "front" });
  assert(f1.findings.some((x) => x.token === "[LIGHT_DIRECTION]" && x.level === "FAIL"), "F1 R1-19 front-lit must FAIL");
  // F1 control — HEAD (facing back): same lantern, no front-lit face.
  const f1c = evaluatePoint({ P, N: norm(sub(P, camPos)), camPos,
    lights: { ...nightLights, points: [lantern] }, fog, intent: "silhouette", facing: "back" });
  assert(!f1c.findings.some((x) => x.token === "[LIGHT_DIRECTION]"), "F1 control facing back must not FAIL light-direction");
  assert(f1c.headLum > SILHOUETTE_LUM_FAIL, `F1 control rim must read (headLum ${f1c.headLum.toFixed(4)})`);
  // F2 — ep-4 S16 blob: silhouette, visible side gets nothing (sun on the
  // camera side, no point light). MUST FAIL [SILHOUETTE_READABLE].
  const blobLights = {
    sun: { dir: [0.36, 0.1, -0.93], color: "#ff9a3c", I: 0.9 },
    hemi: { sky: "#2a3a66", ground: "#6a3d1c", I: 0.5 }, points: [],
  };
  const f2 = evaluatePoint({ P, N: norm(sub(P, camPos)), camPos, lights: blobLights, fog, intent: "silhouette", facing: "back" });
  assert(f2.findings.some((x) => x.token === "[SILHOUETTE_READABLE]" && x.level === "FAIL"), `F2 blob must FAIL (headLum ${f2.headLum.toFixed(4)})`);
  assert(!f2.findings.some((x) => x.token === "[LIGHT_DIRECTION]"), "F2 blob is not a direction fail");
  // F3 — ep-4 cutaway washout: cream text + yellow emissive 0.65 on a dark
  // board, dim light. MUST FAIL [WASHOUT].
  const washLabel = { textAlbedo: hexToLinear("#f4ead2"), bgAlbedo: hexToLinear("#4a3423"), emissive: "#facc15", emissiveI: 0.65 };
  const dimLights = { sun: null, hemi: { sky: "#8aa0c8", ground: "#8a7a5a", I: 0.6 }, points: [] };
  const f3 = evaluatePoint({ P: [1, 1.65, -2.44], N: [0, 0, 1], camPos: [1, 1.65, 1.5],
    lights: dimLights, fog: { density: 0.002, color: "#c8b898" }, intent: null, facing: null, label: washLabel });
  assert(f3.findings.some((x) => x.token === "[WASHOUT]" && x.level === "FAIL"), "F3 ep4 washout must FAIL");
  // F3 control — v2 judul: dark ink on a light plaque, emissive 0.35. The
  // analytic model says contrast ~2.3 (WARN only per header — uncalibrated
  // polarity), and with bright light it passes outright.
  const v2Label = { textAlbedo: hexToLinear("#2e2a26"), bgAlbedo: hexToLinear("#f2e4ce"), emissive: "#ffca7a", emissiveI: 0.35 };
  const f3c = evaluatePoint({ P: [1, 1.65, -2.44], N: [0, 0, 1], camPos: [1, 1.65, 1.5],
    lights: dimLights, fog: { density: 0.002, color: "#c8b898" }, intent: null, facing: null, label: v2Label });
  assert(!f3c.findings.some((x) => x.level === "FAIL"), "F3 v2 judul must not FAIL");
  assert(f3c.findings.some((x) => x.token === "[WASHOUT]" && x.level === "WARN"), "F3 v2 judul must WARN with numbers");
  const brightLights = { sun: { dir: [0, 0.7, 0.7], color: "#ffe8c2", I: 3.9 }, hemi: { sky: "#8ec1f0", ground: "#cfa87e", I: 0.36 }, points: [] };
  const f3b = evaluatePoint({ P: [1, 1.65, -2.44], N: [0, 0, 1], camPos: [1, 1.65, 1.5],
    lights: brightLights, fog: { density: 0.002, color: "#c8b898" }, intent: null, facing: null, label: v2Label });
  assert(f3b.findings.length === 0, "F3 bright-light control must be clean");
  // HEAD assertion: the fixed episode tree must pass (no intent declared
  // anywhere yet -> SKIP/WARN only; washout on the v2 judul is WARN at most).
  const head = checkEpisode(DEFAULT_SLUG);
  assert(head.fails === 0, `HEAD must PASS (got ${head.fails} FAIL)`);
  console.log("self-test: all fixtures pass (F1 R1-19 FAIL, F1c rim PASS, F2 blob FAIL, F3 washout FAIL, F3c WARN, F3b PASS, HEAD PASS).");
  return true;
}

export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) { selfTest(); return 0; }
  const slugIdx = argv.indexOf("--slug");
  // Positional slug accepted too: silently ignoring it checked the DEFAULT
  // episode instead — a fake PASS for whatever slug the caller meant
  // (measured 2026-12-12: `qa_light_direction.mjs adi-dituduh-maling`
  // reported rombongan-gelap-subuh-v2).
  const slug = slugIdx >= 0 ? argv[slugIdx + 1] : argv.find((a) => !a.startsWith("--")) || DEFAULT_SLUG;
  let res;
  try { res = checkEpisode(slug); } catch (e) {
    // Blocking since 2026-12-12 for new slugs: a missing world.ts / broken
    // story.ts is a clean FAIL with the reason, never a stack trace that
    // reads like gate infrastructure noise.
    console.log(`[LIGHT_DIRECTION FAIL] ${slug}: episode tidak bisa diperiksa — ${e.message}`);
    return 1;
  }
  if (res.fails > 0) return 1;
  // [VERIFY_NO_SKIP]: 0 checked = the gate examined nothing (no
  // lighting_intent declared anywhere — all 10 Season C episodes at
  // HEAD). That is a SKIP (exit 3), never a PASS; preflight fails an
  // unwaived SKIP on a required gate.
  if (res.checked === 0) {
    console.log(`[LIGHT_DIRECTION SKIP] ${slug}: 0 shots checked (${res.skipped} skipped, ${res.warns} warnings) — declare lighting_intent in breakdown.ts; explicit skip, not a pass`);
    return 3;
  }
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  process.exit(runCli());
}
