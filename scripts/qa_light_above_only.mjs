#!/usr/bin/env node
/**
 * [LIGHT_ABOVE_ONLY] — static light-position gate (Fase 0).
 *
 * User rule (keras): TIDAK ADA light ray dari tanah. God rays / volumetric
 * hanya dari atas ke bawah; sumber cahaya harus di atas horizon.
 *
 * Method: pure static parsing of world.ts (and story.ts when it declares
 * lights) — no render, no stills. Complements qa_light_direction.mjs
 * (which evaluates irradiance / facing / washout) and qa_text_checks.mjs
 * ([GODRAYS_KILLED] — opacity vs hideClouds). This gate answers only one
 * question: does any light source or light shaft sit at / below the ground
 * plane, or point upward out of the ground?
 *
 * Checks:
 *   [LIGHT_BELOW_GROUND] — a declared light source (PointLight /
 *     DirectionalLight / SpotLight) whose resolved position has y <= 0
 *     (ground plane y = 0), at declaration or at any per-shot
 *     `.position.set(...)` / `.position.y = ...` override; or a sun
 *     elevation (sunEl branch in the applyPBRShotLighting call, else the
 *     LIGHTS preset el for the episode's story light keys) <= 0, i.e. the
 *     sun itself below the horizon.
 *   [GODRAYS_FROM_GROUND] — an explicit god-ray / light-shaft plane whose
 *     lowest point dips below y = 0 while its texture has NO vertical fade
 *     to transparent at the bottom (so visible light pierces the ground
 *     line), or whose plane is flipped so local +Y (texture top) points
 *     down (cos(rx)*cos(rz) < 0). A shaft that fades out vertically
 *     (destination-in / alpha-0 bottom stop) passes with a note: the
 *     visible light ends above the ground even though the geometry dips.
 *   [LIGHT_RAY_PLANE] (root fix 2026-12-11, user 08:03 WIB) — ANY
 *     explicit god-ray / light-shaft built from PlaneGeometry fails,
 *     faded or not: a rectangle reads as a box, has no view-angle fade,
 *     and its 19-24 m length pierces roofs/walls. Replace with
 *     `createLightBeam()` (open cone, `src/core/worldHelpers.ts`).
 *     The built-in core beams are checked the same way (see
 *     checkCoreBeams): `createSkyRig` must build cones, must clamp
 *     beam opacity to LIGHT_BEAM_MAX_OPACITY (0.14), and must export
 *     `createLightBeam` for episode worlds. The old core (crossed
 *     planes + opacity up to 0.7) FAILED this gate while episodes
 *     passed it — same blind spot as [SHAKE_ZERO] before its core check.
 *   [LIGHT_BEAM_NO_FLOOR] / [LIGHT_BEAM_OPACITY] — a `createLightBeam`
 *     call whose `to` (floor hit) is not at y ~= 0, whose `from`
 *     (aperture) is not above the floor, or whose `opacity` literal is
 *     > 0.14 fails. A beam that does not end at the floor cannot be
 *     proven not to pierce one.
 *
 * SCOPE (honest limit): this static gate verifies segment endpoints,
 * opacity, and cone-vs-plane geometry. Whether a beam segment crosses
 * a ROOF or WALL in 3D needs the built world model + a render — the
 * gate cannot see walls. That crossing is proven by VIDEO (Stage 6.5
 * full watch, user 2026-12-11 08:12 WIB: proof stills are NOT a gate
 * — shake and shimmer are temporal and static frames cannot prove
 * them). Do not cite this gate as proof a beam clears a roof.
 *
 * Formats actually used in the repo (verified 2026-12-11, do not invent):
 *   - `const <name> = new THREE.PointLight("<hex>", I, range, decay);`
 *     + `<name>.position.set(x, y, z);` (literals, or `POS[i]` const-array
 *     components, or `upos.x / upos.z` for x/z with a literal y).
 *   - Per-shot overrides in updateScene: same `.position.set(...)` form.
 *   - Sun: `applyPBRShotLighting(..., { sunMode: "world",
 *     sunAz: isCutaway ? -95 : light === "night" ? 150 : 75,
 *     sunEl: isCutaway ? 52 : light === "night" ? 20 : 18, ... })`.
 *     worldHelpers derives sunDir.y = sin(el), so el <= 0 is below horizon.
 *   - Explicit shafts, loop form over a numeric tuple array:
 *       rombongan: `RAY_DEFS = [[x, z, w, h, rotY], ...]`,
 *         `new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), mat)`,
 *         `beam.position.set(rx, rh * 0.42, rz)`,
 *         `beam.rotation.set(0, rotY, -0.32)`, map `dawnRayTex`
 *         (ctex callback: horizontal gradient + VERTICAL gradient with
 *         `destination-in` fading to alpha 0 at the bottom).
 *       biji-kurma: `raySpots = [[x, y, z, ry], ...]`,
 *         `new THREE.Mesh(new THREE.PlaneGeometry(0.55, 6.5), ...)`,
 *         `shaft.position.set(x, y, z)`,
 *         `shaft.rotation.set(0.35, ry, 0.28)`, map `rayTex`
 *         (ctex callback: HORIZONTAL gradient only — no vertical fade).
 *     Lowest point of a shaft plane (exact for Euler order XYZ):
 *       bottomY = cy - cos(rx) * ((w/2)*|sin(rz)| + (h/2)*|cos(rz)|).
 *   - HemisphereLight / AmbientLight have no position: not checked, noted.
 *   - Built-in sunRays beams (worldHelpers createSkyRig) are core-owned,
 *     anchored at y >= 0.2 with the bottom ~at ground by construction
 *     (0.28 factor); this gate checks the episode's own sunEl instead.
 *
 * Fail-closed scope: only patterns above are failed. A light whose y cannot
 * be resolved statically (dynamic expression) is reported as a SKIP reason,
 * never failed. A `*Light(` constructor the parser cannot attribute to a
 * declaration is likewise a SKIP reason. An episode with no light / sun /
 * shaft declaration at all → SKIP, exit 3 (explicit, never a silent PASS).
 *
 * Usage:
 *   node scripts/qa_light_above_only.mjs <slug | path/to/world.ts>
 *   node scripts/qa_light_above_only.mjs --self-test
 *
 * Exit: 0 = PASS, 1 = FAIL, 2 = usage/file error, 3 = SKIP (no declarations).
 * Exports runCli(argv) / checkEpisode(slug) / checkWorld({worldSrc, storySrc})
 * for preflight wiring.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_SLUG = "rombongan-gelap-subuh-v2";
const GROUND_Y = 0;
const BOTTOM_TOL = 0.02; // ignore float-level dips at the ground line

const LIGHT_KINDS = ["PointLight", "DirectionalLight", "SpotLight"];
const POSITIONLESS_KINDS = ["HemisphereLight", "AmbientLight"];
const SHAFT_NAME_RE = /ray|god|shaft|beam/i;

// ---------------------------------------------------------------------------
// Small text scanners (string-aware brace/paren matching)
// ---------------------------------------------------------------------------

/** Scan from an opening brace/paren/bracket; return { content, end }. */
function scanBalanced(text, openIdx) {
  const pairs = { "{": "}", "(": ")", "[": "]" };
  const open = text[openIdx];
  const close = pairs[open];
  if (!close) throw new Error(`scanBalanced: not an opener at ${openIdx}`);
  let depth = 0;
  let i = openIdx;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      i += 1;
      while (i < text.length && text[i] !== q) {
        if (text[i] === "\\") i += 1;
        i += 1;
      }
      i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      i = end < 0 ? text.length : end + 2;
      continue;
    }
    if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return { content: text.slice(openIdx + 1, i), end: i + 1 };
    }
    i += 1;
  }
  throw new Error("scanBalanced: unbalanced");
}

/** Line number (1-based) of an index in src. */
function lineOf(src, idx) {
  return src.slice(0, idx).split("\n").length;
}

/** Split a comma list at top level (no nesting) — for .set(a, b, c) args. */
function splitTopLevel(s) {
  const parts = [];
  let depth = 0;
  let cur = "";
  let i = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      cur += ch;
      i += 1;
      while (i < s.length && s[i] !== q) {
        if (s[i] === "\\") { cur += s[i]; i += 1; }
        cur += s[i];
        i += 1;
      }
      if (i < s.length) { cur += s[i]; i += 1; }
      continue;
    }
    if (ch === "(" || ch === "[" || ch === "{") depth += 1;
    else if (ch === ")" || ch === "]" || ch === "}") depth -= 1;
    if (ch === "," && depth === 0) { parts.push(cur); cur = ""; i += 1; continue; }
    cur += ch;
    i += 1;
  }
  parts.push(cur);
  return parts;
}

/** Evaluate a small numeric expression in a sandbox. Returns { ok, value }. */
function evalExpr(expr, sandbox) {
  const e = String(expr).trim();
  if (e === "") return { ok: false, error: "empty expression" };
  try {
    const value = vm.runInNewContext(`(${e})`, { ...sandbox, Math }, { timeout: 500 });
    if (typeof value !== "number" || !Number.isFinite(value)) {
      return { ok: false, error: `not a finite number: ${e}` };
    }
    return { ok: true, value };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
}

/**
 * Parse `const NAME = [n, n, n]` (numeric only) arrays — the repo's
 * position constants (e.g. LANTERN_POS, KEMBANG_API_POS) — into a sandbox
 * of JS arrays usable by evalExpr.
 */
function parseConstArrays(src) {
  const sandbox = {};
  const re = /(?:const|let|var)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::\s*\[[^\]]*\])?\s*=\s*\[/g;
  let m;
  while ((m = re.exec(src))) {
    const openIdx = m.index + m[0].length - 1;
    let arr;
    try {
      arr = scanBalanced(src, openIdx);
    } catch {
      continue;
    }
    const items = splitTopLevel(arr.content).map((s) => s.trim());
    if (items.length >= 2 && items.every((s) => /^-?[\d.]+$/.test(s))) {
      sandbox[m[1]] = items.map(Number);
    }
  }
  return sandbox;
}

// ---------------------------------------------------------------------------
// Light declarations + positions
// ---------------------------------------------------------------------------

/**
 * Parse light declarations and every position assignment for them.
 * Returns { lights: [{name, kind, positions: [{y, yExpr, line, ok, error}]}], unparsed: [reason] }.
 */
function parseLights(src, sandbox) {
  const lights = [];
  const declRe = /(?:const|let|var)\s+(\w+)\s*=\s*new THREE\.(PointLight|DirectionalLight|SpotLight|HemisphereLight|AmbientLight)\s*\(/g;
  let m;
  const unparsed = [];
  while ((m = declRe.exec(src))) {
    const [, name, kind] = m;
    const positions = [];
    if (!POSITIONLESS_KINDS.includes(kind)) {
      // All `.position.set(...)` occurrences for this var (declaration site
      // + per-shot overrides in updateScene).
      const setRe = new RegExp(`${name}\\.position\\.set\\(`, "g");
      let sm;
      while ((sm = setRe.exec(src))) {
        const openIdx = sm.index + sm[0].length - 1;
        let args;
        try {
          args = scanBalanced(src, openIdx);
        } catch {
          unparsed.push(`${name} (line ${lineOf(src, sm.index)}): .position.set(...) unbalanced — skipped`);
          continue;
        }
        const parts = splitTopLevel(args.content);
        if (parts.length < 3) {
          unparsed.push(`${name} (line ${lineOf(src, sm.index)}): .position.set has ${parts.length} args, need 3 — skipped`);
          continue;
        }
        const yExpr = parts[1].trim();
        const r = evalExpr(yExpr, sandbox);
        positions.push({ y: r.ok ? r.value : null, yExpr, line: lineOf(src, sm.index), ok: r.ok, error: r.error });
      }
      // `.position.y = <expr>` assignments.
      const yRe = new RegExp(`${name}\\.position\\.y\\s*=\\s*([^;]+);`, "g");
      let ym;
      while ((ym = yRe.exec(src))) {
        const yExpr = ym[1].trim();
        const r = evalExpr(yExpr, sandbox);
        positions.push({ y: r.ok ? r.value : null, yExpr, line: lineOf(src, ym.index), ok: r.ok, error: r.error });
      }
      if (positions.length === 0) {
        unparsed.push(`${name} (${kind}, line ${lineOf(src, m.index)}): declared but no .position.set/.position.y found — position unverifiable, skipped`);
      }
    }
    lights.push({ name, kind, positions });
  }
  // Sweep: any `new THREE.*Light(` the declaration parser missed?
  const anyRe = /new THREE\.(PointLight|DirectionalLight|SpotLight|RectAreaLight)\s*\(/g;
  while ((m = anyRe.exec(src))) {
    const before = src.slice(Math.max(0, m.index - 160), m.index);
    if (!/(?:const|let|var)\s+\w+\s*=\s*$/.test(before)) {
      unparsed.push(`unattributed ${m[1]} constructor (line ${lineOf(src, m.index)}): no variable declaration found — skipped`);
    }
  }
  return { lights, unparsed };
}

// ---------------------------------------------------------------------------
// Sun elevation
// ---------------------------------------------------------------------------

/** Extract the option expression after `sunEl:` up to the top-level comma/brace. */
function extractSunElExprs(src) {
  const exprs = [];
  const re = /sunEl\s*:\s*/g;
  let m;
  while ((m = re.exec(src))) {
    let i = m.index + m[0].length;
    let depth = 0;
    let j = i;
    while (j < src.length) {
      const ch = src[j];
      if (ch === "'" || ch === '"' || ch === "`") {
        const q = ch;
        j += 1;
        while (j < src.length && src[j] !== q) {
          if (src[j] === "\\") j += 1;
          j += 1;
        }
        j += 1;
        continue;
      }
      if (ch === "(" || ch === "[" || ch === "{") depth += 1;
      else if (ch === ")" || ch === "]" || ch === "}") {
        if (depth === 0) break;
        depth -= 1;
      } else if (ch === "," && depth === 0) break;
      j += 1;
    }
    exprs.push({ expr: src.slice(i, j).trim(), line: lineOf(src, m.index) });
  }
  return exprs;
}

/**
 * Parse sun elevations: every numeric branch of every sunEl expression.
 * Returns { values: [{el, line}], unparsed: [reason] }.
 */
function parseSunEl(src) {
  const values = [];
  const unparsed = [];
  for (const { expr, line } of extractSunElExprs(src)) {
    const nums = [...expr.matchAll(/-?[\d.]+/g)].map((x) => Number(x[0]));
    if (nums.length === 0) {
      unparsed.push(`sunEl expression "${expr}" (line ${line}): no numeric branch resolvable — skipped`);
    } else {
      for (const el of nums) values.push({ el, line, expr });
    }
  }
  return { values, unparsed };
}

/** Fallback: LIGHTS preset el per light key (src/core/lights.ts). */
function parseLightsPresetEl(lightsSrc) {
  const els = {};
  const re = /(\w+)\s*:\s*\{[^}]*?\baz:\s*(-?[\d.]+)\s*,\s*el:\s*(-?[\d.]+)/g;
  let m;
  while ((m = re.exec(lightsSrc))) els[m[1]] = Number(m[3]);
  return els;
}

/** Story light keys: `light: "golden"` occurrences. */
function parseStoryLightKeys(storySrc) {
  return [...new Set([...storySrc.matchAll(/light:\s*"([^"]+)"/g)].map((m) => m[1]))];
}

// ---------------------------------------------------------------------------
// God-ray shafts
// ---------------------------------------------------------------------------

/**
 * Does the texture behind mapVar fade vertically to transparent at the
 * bottom? Looks for the ctex(...) creation: a vertical gradient
 * createLinearGradient(0, 0, 0, N) AND (destination-in compositing OR a
 * final stop with alpha 0). Returns true / false / null (not found).
 */
function textureHasVerticalFade(src, mapVar) {
  if (!mapVar) return null;
  const re = new RegExp(`(?:const|let|var)\\s+${mapVar}\\s*=\\s*ctex\\s*\\(`);
  const m = re.exec(src);
  if (!m) return null;
  const openIdx = m.index + m[0].length - 1;
  let call;
  try {
    call = scanBalanced(src, openIdx);
  } catch {
    return null;
  }
  const body = call.content;
  const vertical = /createLinearGradient\(\s*0\s*,\s*0\s*,\s*0\s*,/.test(body);
  if (!vertical) return false;
  const destIn = /destination-in/.test(body);
  const zeroAtBottom = /addColorStop\(\s*1\s*,\s*"rgba\([^"]*?,\s*0(\.0+)?\s*\)"/.test(body);
  return destIn || zeroAtBottom;
}

/** Lowest point of a shaft plane; also whether local +Y points downward. */
function shaftGeometry({ w, h, cy, rx, rz }) {
  const bottomY = cy - Math.cos(rx) * ((w / 2) * Math.abs(Math.sin(rz)) + (h / 2) * Math.abs(Math.cos(rz)));
  const topY = cy + Math.cos(rx) * ((w / 2) * Math.abs(Math.sin(rz)) + (h / 2) * Math.abs(Math.cos(rz)));
  const inverted = Math.cos(rx) * Math.cos(rz) < 0;
  return { bottomY, topY, inverted };
}

/**
 * Resolve a mesh's rotation (rx, ry, rz) from `rotation.set(a, b, c)` or,
 * failing that, per-axis `rotation.x = <expr>` assignments (e.g. a mist
 * sheet laid flat with rotation.x = -Math.PI/2 — cos(rx) ≈ 0, so its
 * lowest point is its centre y). Returns eval results per axis.
 */
function rotationParts(text, meshVar, sandbox) {
  const setM = new RegExp(`${meshVar}\\.rotation\\.set\\(([^)]+)\\)`).exec(text);
  if (setM) {
    const parts = splitTopLevel(setM[1]);
    return {
      rx: parts.length >= 1 ? evalExpr(parts[0], sandbox) : { ok: true, value: 0 },
      ry: parts.length >= 2 ? evalExpr(parts[1], sandbox) : { ok: true, value: 0 },
      rz: parts.length >= 3 ? evalExpr(parts[2], sandbox) : { ok: true, value: 0 },
    };
  }
  const out = {};
  for (const axis of ["x", "y", "z"]) {
    const aM = new RegExp(`${meshVar}\\.rotation\\.${axis}\\s*=\\s*([^;]+);`).exec(text);
    out[axis === "x" ? "rx" : axis === "y" ? "ry" : "rz"] =
      aM ? evalExpr(aM[1], { ...sandbox, Math }) : { ok: true, value: 0 };
  }
  return out;
}

/**
 * Parse explicit god-ray shafts.
 * Loop form: `for (const [a, b, ...] of ARRAY)` over a numeric tuple array,
 * body creates PlaneGeometry meshes. Direct form: a standalone
 * `new THREE.Mesh(new THREE.PlaneGeometry(w, h), ...)` + position/rotation.
 * Returns { shafts: [{...}], unparsed: [reason] }.
 */
function parseShafts(src, sandbox) {
  const shafts = [];
  const unparsed = [];
  const loopRanges = [];
  let m;

  // Numeric tuple arrays (raySpots / RAY_DEFS style).
  const arrays = {};
  const arrRe = /(?:const|let|var)\s+(\w+)\s*(?::\s*[^=]+)?=\s*\[/g;
  let am;
  while ((am = arrRe.exec(src))) {
    const openIdx = am.index + am[0].length - 1;
    let lit;
    try {
      lit = scanBalanced(src, openIdx);
    } catch {
      continue;
    }
    const rows = [];
    let ok = true;
    for (const rowTxt of splitTopLevel(lit.content)) {
      const t = rowTxt.trim();
      if (!t) continue; // trailing comma before `]`
      if (!t.startsWith("[")) { ok = false; break; }
      let row;
      try {
        row = scanBalanced(t, 0);
      } catch {
        ok = false;
        break;
      }
      const nums = splitTopLevel(row.content).map((s) => s.trim());
      if (nums.length < 3 || !nums.every((s) => /^-?[\d.]+$/.test(s))) { ok = false; break; }
      rows.push(nums.map(Number));
    }
    if (ok && rows.length > 0) arrays[am[1]] = rows;
  }

  // Loop form.
  const loopRe = /for\s*\(\s*const\s*\[([^\]]+)\]\s*of\s+(\w+)\s*\)\s*\{/g;
  let lm;
  while ((lm = loopRe.exec(src))) {
    const tupleVars = lm[1].split(",").map((s) => s.trim());
    const arrName = lm[2];
    const rows = arrays[arrName];
    const bodyOpen = lm.index + lm[0].length - 1;
    let body;
    try {
      body = scanBalanced(src, bodyOpen);
    } catch {
      continue;
    }
    loopRanges.push([lm.index, body.end]);
    const meshM = /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.PlaneGeometry\(([^,]+),\s*([^)]+)\)/.exec(body.content);
    if (!meshM) continue;
    const [, meshVar, wExpr, hExpr] = meshM;
    const mapM = /map:\s*(\w+)/.exec(body.content);
    const mapVar = mapM ? mapM[1] : null;
    const posM = new RegExp(`${meshVar}\\.position\\.set\\(([^)]+)\\)`).exec(body.content);
    const isShaft = SHAFT_NAME_RE.test(meshVar) || SHAFT_NAME_RE.test(mapVar ?? "") || SHAFT_NAME_RE.test(arrName);
    if (!isShaft) continue;
    if (!rows) {
      unparsed.push(`loop over "${arrName}" (line ${lineOf(src, lm.index)}): tuple array not numeric — shaft geometry unverifiable, skipped`);
      continue;
    }
    if (!posM) {
      unparsed.push(`shaft loop "${arrName}" (line ${lineOf(src, lm.index)}): no ${meshVar}.position.set found — skipped`);
      continue;
    }
    const faded = textureHasVerticalFade(src, mapVar);
    for (const row of rows) {
      const sub = { ...sandbox };
      tupleVars.forEach((v, i) => { sub[v] = row[i]; });
      const w = evalExpr(wExpr, sub);
      const h = evalExpr(hExpr, sub);
      const posParts = splitTopLevel(posM[1]);
      const rot = rotationParts(body.content, meshVar, sub);
      const cy = posParts.length >= 2 ? evalExpr(posParts[1], sub) : { ok: false, error: "no y arg" };
      const rx = rot.rx;
      const rz = rot.rz;
      if (!w.ok || !h.ok || !cy.ok || !rx.ok || !rz.ok) {
        unparsed.push(`shaft row [${row.join(", ")}] (line ${lineOf(src, lm.index)}): geometry not resolvable (w:${w.ok ? w.value : w.error}; h:${h.ok ? h.value : h.error}; y:${cy.ok ? cy.value : cy.error}) — skipped`);
        continue;
      }
      const geo = shaftGeometry({ w: w.value, h: h.value, cy: cy.value, rx: rx.value, rz: rz.value });
      shafts.push({ form: "loop", arrName, meshVar, mapVar, row, w: w.value, h: h.value, cy: cy.value, rx: rx.value, rz: rz.value, ...geo, faded, line: lineOf(src, lm.index) });
    }
  }

  // Inline-array loop form (Ep4 saksi-yang-dibungkam pattern — the
  // pre-fix gate SKIPPED this whole episode's shafts as "not
  // resolvable" and PASSED it with 4 PlaneGeometry shafts standing):
  //   for (const [rx, ry, rz, rw, rlen, rrotZ, rrotY] of [[...], ...] as const) {
  //     const shaft = new THREE.Mesh(new THREE.PlaneGeometry(rw, rlen), ...);
  const inlineLoopRe = /for\s*\(\s*const\s*\[([^\]]+)\]\s*of\s*(\[)/g;
  let im2;
  while ((im2 = inlineLoopRe.exec(src))) {
    const tupleVars = im2[1].split(",").map((s) => s.trim());
    const arrOpen = im2.index + im2[0].length - 1;
    let lit;
    try {
      lit = scanBalanced(src, arrOpen);
    } catch {
      continue;
    }
    const rows = [];
    let rowsOk = true;
    for (const rowTxt of splitTopLevel(lit.content)) {
      const t = rowTxt.trim();
      if (!t) continue;
      if (!t.startsWith("[")) { rowsOk = false; break; }
      let row;
      try {
        row = scanBalanced(t, 0);
      } catch {
        rowsOk = false;
        break;
      }
      const nums = splitTopLevel(row.content).map((s) => s.trim());
      if (nums.length < 3 || !nums.every((s) => /^-?[\d.]+$/.test(s))) { rowsOk = false; break; }
      rows.push(nums.map(Number));
    }
    if (!rowsOk || rows.length === 0) {
      unparsed.push(`inline shaft loop (line ${lineOf(src, im2.index)}): tuple rows not numeric — shaft geometry unverifiable, skipped`);
      continue;
    }
    // Loop body: the `{` after the `of [...] as const)` clause
    // (lit.end is the index just past the closing `]`).
    const bodyStart = src.indexOf("{", lit.end);
    if (bodyStart === -1) continue;
    let body;
    try {
      body = scanBalanced(src, bodyStart);
    } catch {
      continue;
    }
    loopRanges.push([im2.index, body.end]);
    const meshM = /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.PlaneGeometry\(([^,]+),\s*([^)]+)\)/.exec(body.content);
    if (!meshM) continue;
    const [, meshVar, wExpr, hExpr] = meshM;
    const mapM = /map:\s*(\w+)/.exec(body.content);
    const mapVar = mapM ? mapM[1] : null;
    const posM = new RegExp(`${meshVar}\\.position\\.set\\(([^)]+)\\)`).exec(body.content);
    const isShaft = SHAFT_NAME_RE.test(meshVar) || SHAFT_NAME_RE.test(mapVar ?? "");
    if (!isShaft) continue;
    if (!posM) {
      unparsed.push(`inline shaft loop (line ${lineOf(src, im2.index)}): no ${meshVar}.position.set found — skipped`);
      continue;
    }
    const faded = textureHasVerticalFade(src, mapVar);
    for (const row of rows) {
      const sub = { ...sandbox };
      tupleVars.forEach((v, i) => { sub[v] = row[i]; });
      const w = evalExpr(wExpr, sub);
      const h = evalExpr(hExpr, sub);
      const posParts = splitTopLevel(posM[1]);
      const rot = rotationParts(body.content, meshVar, sub);
      const cy = posParts.length >= 2 ? evalExpr(posParts[1], sub) : { ok: false, error: "no y arg" };
      const rx = rot.rx;
      const rz = rot.rz;
      if (!w.ok || !h.ok || !cy.ok || !rx.ok || !rz.ok) {
        unparsed.push(`inline shaft row [${row.join(", ")}] (line ${lineOf(src, im2.index)}): geometry not resolvable — skipped`);
        continue;
      }
      const geo = shaftGeometry({ w: w.value, h: h.value, cy: cy.value, rx: rx.value, rz: rz.value });
      shafts.push({ form: "inline-loop", meshVar, mapVar, row, w: w.value, h: h.value, cy: cy.value, rx: rx.value, rz: rz.value, ...geo, faded, line: lineOf(src, im2.index) });
    }
  }

  // Direct form (outside any loop body).
  const meshRe = /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.PlaneGeometry\(([^,]+),\s*([^)]+)\)/g;
  while ((m = meshRe.exec(src))) {
    if (loopRanges.some(([a, b]) => m.index >= a && m.index < b)) continue;
    const [, meshVar, wExpr, hExpr] = m;
    const window = src.slice(m.index, m.index + 1500);
    // `map:` ONLY from this mesh's own construction call — never from a
    // later mesh in the window (that misclassified moonMist as a ray).
    let mapVar = null;
    const meshOpen = window.indexOf("new THREE.Mesh(") + "new THREE.Mesh(".length - 1;
    try {
      const call = scanBalanced(window, meshOpen);
      const mapM = /map:\s*(\w+)/.exec(call.content);
      mapVar = mapM ? mapM[1] : null;
    } catch { /* fall through with mapVar null */ }
    const isShaft = SHAFT_NAME_RE.test(meshVar) || SHAFT_NAME_RE.test(mapVar ?? "");
    if (!isShaft) continue;
    const posM = new RegExp(`${meshVar}\\.position\\.set\\(([^)]+)\\)`).exec(window);
    if (!posM) {
      unparsed.push(`shaft "${meshVar}" (line ${lineOf(src, m.index)}): no .position.set found — skipped`);
      continue;
    }
    const w = evalExpr(wExpr, sandbox);
    const h = evalExpr(hExpr, sandbox);
    const posParts = splitTopLevel(posM[1]);
    const rot = rotationParts(window, meshVar, sandbox);
    const cy = posParts.length >= 2 ? evalExpr(posParts[1], sandbox) : { ok: false, error: "no y arg" };
    const rx = rot.rx;
    const rz = rot.rz;
    if (!w.ok || !h.ok || !cy.ok || !rx.ok || !rz.ok) {
      unparsed.push(`shaft "${meshVar}" (line ${lineOf(src, m.index)}): geometry not resolvable — skipped`);
      continue;
    }
    const geo = shaftGeometry({ w: w.value, h: h.value, cy: cy.value, rx: rx.value, rz: rz.value });
    shafts.push({ form: "direct", meshVar, mapVar, w: w.value, h: h.value, cy: cy.value, rx: rx.value, rz: rz.value, ...geo, faded: textureHasVerticalFade(src, mapVar), line: lineOf(src, m.index) });
  }

  return { shafts, unparsed };
}

/**
 * Check the CORE beam build in src/core/worldHelpers.ts source.
 * Returns { failures[], notes[] }:
 *  - the sunRays block inside createSkyRig must NOT contain
 *    PlaneGeometry (old: 5x2 crossed planes 4-6m x 19-24m);
 *  - it must build cones (buildConeBeam / CylinderGeometry);
 *  - opacity must be clamped to LIGHT_BEAM_MAX_OPACITY (0.14);
 *  - createLightBeam must be exported for episode worlds.
 * The OLD core fails all four; the NEW core passes all four. This is
 * the check the pre-fix gate never had (episodes passed while the core
 * still built plane beams at opacity up to 0.7).
 */
export function checkCoreBeams(coreSrc) {
  const failures = [];
  const notes = [];
  if (!coreSrc || !coreSrc.includes("createSkyRig")) {
    notes.push("SKIP: src/core/worldHelpers.ts not supplied or no createSkyRig — core beam check skipped.");
    return { failures, notes };
  }
  const start = coreSrc.indexOf('sunRays.name = "sun_god_rays"');
  const end = start === -1 ? -1 : coreSrc.indexOf("sunRays.visible = false", start);
  const block = start === -1 || end === -1 ? "" : coreSrc.slice(start, end);
  if (!block) {
    notes.push("SKIP: sunRays construction block not found in worldHelpers.ts — core beam check skipped.");
    return { failures, notes };
  }
  if (block.includes("PlaneGeometry")) {
    failures.push({ token: "[LIGHT_RAY_PLANE]", level: "FAIL",
      detail: `src/core/worldHelpers.ts createSkyRig still builds the built-in sunRays from PlaneGeometry (crossed planes 4-6m x 19-24m, no view-angle fade — read as boxes, pierce roofs/walls). Replace with open cones via buildConeBeam (root fix 2026-12-11, user 2026-12-11 08:03 WIB).` });
  } else if (block.includes("buildConeBeam") || block.includes("CylinderGeometry")) {
    notes.push("INFO: built-in sunRays use open cones (buildConeBeam / CylinderGeometry) — no plane beams in the core.");
  } else {
    notes.push("SKIP: sunRays block contains neither PlaneGeometry nor a cone builder — geometry unverifiable, skipped.");
  }
  if (!coreSrc.includes("LIGHT_BEAM_MAX_OPACITY") || !coreSrc.includes("clampRayOp")) {
    failures.push({ token: "[LIGHT_BEAM_OPACITY]", level: "FAIL",
      detail: `src/core/worldHelpers.ts has no LIGHT_BEAM_MAX_OPACITY / clampRayOp (0.14) clamp — an episode passing godRaysOpacity 0.7 would render at 0.7. Beam opacity must be clamped to 0.14 in the core.` });
  }
  if (!coreSrc.includes("export function createLightBeam")) {
    failures.push({ token: "[LIGHT_RAY_PLANE]", level: "FAIL",
      detail: `src/core/worldHelpers.ts does not export createLightBeam() — episode worlds have no correct beam builder to replace their PlaneGeometry shafts with.` });
  }
  return { failures, notes };
}

/**
 * Parse `createLightBeam({ from: [...], to: [...], opacity: N, ... })`
 * calls. Returns { beams: [{from, to, opacity, line}], unparsed: [] }.
 */
export function parseLightBeams(src) {
  const beams = [];
  const unparsed = [];
  const re = /createLightBeam\s*\(\s*\{/g;
  let m;
  while ((m = re.exec(src))) {
    const openIdx = src.indexOf("{", m.index);
    let lit;
    try {
      lit = scanBalanced(src, openIdx);
    } catch {
      unparsed.push(`createLightBeam call (line ${lineOf(src, m.index)}): object literal unbalanced — skipped`);
      continue;
    }
    const body = lit.content;
    const numArr = (key) => {
      const mm = new RegExp(`${key}\\s*:\\s*\\[([^\\]]+)\\]`).exec(body);
      if (!mm) return null;
      const nums = mm[1].split(",").map((s) => Number(s.trim()));
      return nums.length >= 3 && nums.every((n) => Number.isFinite(n)) ? nums : null;
    };
    const opM = /opacity\s*:\s*(-?[\d.]+)/.exec(body);
    beams.push({
      from: numArr("from"),
      to: numArr("to"),
      opacity: opM ? Number(opM[1]) : null,
      line: lineOf(src, m.index),
    });
  }
  return { beams, unparsed };
}

/** Judge parsed createLightBeam calls: floor end, source above, opacity <= 0.14. */
export function checkLightBeams(beams) {
  const failures = [];
  const notes = [];
  for (const b of beams) {
    const where = `createLightBeam (line ${b.line})`;
    if (!b.from || !b.to) {
      notes.push(`SKIP: ${where}: from/to not numeric literals — geometry unverifiable, skipped`);
      continue;
    }
    if (b.to[1] < -0.02 || b.to[1] > 0.05) {
      failures.push({ token: "[LIGHT_BEAM_NO_FLOOR]", level: "FAIL",
        detail: `${where}: floor hit to.y=${b.to[1]} (must be ~= 0) — the beam does not end at the floor, so it cannot be proven not to pierce one. Set to.y = 0 at the floor point under the aperture.` });
    }
    if (b.from[1] <= 0.5) {
      failures.push({ token: "[LIGHT_BEAM_NO_FLOOR]", level: "FAIL",
        detail: `${where}: source from.y=${b.from[1]} (must be > 0.5) — the beam does not start from a real aperture above the floor.` });
    }
    if (b.opacity !== null && b.opacity > 0.14) {
      failures.push({ token: "[LIGHT_BEAM_OPACITY]", level: "FAIL",
        detail: `${where}: opacity=${b.opacity} (> 0.14 max) — beams must stay in 0.06-0.14 (user 2026-12-11 08:03 WIB); the core clamps it at render, but the declared value is still wrong.` });
    }
  }
  return { failures, notes };
}

// ---------------------------------------------------------------------------
// Episode check (pure over source texts)
// ---------------------------------------------------------------------------

export function checkWorld({ worldSrc, storySrc = "", lightsSrc = "", coreSrc = "", label = "world.ts" }) {
  const sandbox = { ...parseConstArrays(worldSrc), ...parseConstArrays(storySrc) };
  const findings = []; // {token, level, detail}
  const notes = [];
  let declared = 0; // checkable declarations found
  let checked = 0;

  // CORE beams first: the old gate passed episodes while the core still
  // built plane beams. A core FAIL fails the episode too — the render
  // uses the core.
  if (coreSrc) {
    const core = checkCoreBeams(coreSrc);
    for (const n of core.notes) notes.push(n);
    for (const f of core.failures) {
      declared += 1;
      checked += 1;
      findings.push(f);
    }
    // createLightBeam calls in the episode world (the replacement pattern).
    const { beams, unparsed: beamUnparsed } = parseLightBeams(worldSrc);
    for (const u of beamUnparsed) notes.push(`SKIP: world.ts: ${u}`);
    const beamCheck = checkLightBeams(beams);
    for (const n of beamCheck.notes) notes.push(n);
    for (const f of beamCheck.failures) {
      declared += 1;
      checked += 1;
      findings.push(f);
    }
    if (beams.length > 0) notes.push(`INFO: world.ts declares ${beams.length} createLightBeam cone beam(s) — the replacement pattern.`);
  }

  for (const [src, srcLabel] of [[worldSrc, "world.ts"], [storySrc, "story.ts"]].filter(([s]) => s)) {
    const { lights, unparsed: lightUnparsed } = parseLights(src, sandbox);
    for (const u of lightUnparsed) notes.push(`SKIP: ${srcLabel}: ${u}`);
    for (const light of lights) {
      if (POSITIONLESS_KINDS.includes(light.kind)) {
        notes.push(`INFO: ${srcLabel}: ${light.name} (${light.kind}) has no position — sky/ambient light, no ground check applicable.`);
        continue;
      }
      declared += 1;
      for (const p of light.positions) {
        if (!p.ok) {
          notes.push(`SKIP: ${srcLabel}: ${light.name} (${light.kind}) y expression "${p.yExpr}" (line ${p.line}) not statically resolvable — ${p.error}`);
          continue;
        }
        checked += 1;
        if (p.y <= GROUND_Y) {
          findings.push({ token: "[LIGHT_BELOW_GROUND]", level: "FAIL",
            detail: `${srcLabel}: ${light.name} (${light.kind}) at y=${p.y} (line ${p.line}) — at or below the ground plane (y=0). Light source must sit above the horizon.` });
        }
      }
    }

    const { values: sunEls, unparsed: sunUnparsed } = parseSunEl(src);
    for (const u of sunUnparsed) notes.push(`SKIP: ${srcLabel}: ${u}`);
    for (const { el, line, expr } of sunEls) {
      declared += 1;
      checked += 1;
      if (el <= 0) {
        findings.push({ token: "[LIGHT_BELOW_GROUND]", level: "FAIL",
          detail: `${srcLabel}: sunEl ${el} (line ${line}, from "${expr}") — sun at or below the horizon. God rays / sunlight must come from above.` });
      }
    }

    const { shafts, unparsed: shaftUnparsed } = parseShafts(src, sandbox);
    for (const u of shaftUnparsed) notes.push(`SKIP: ${srcLabel}: ${u}`);
    for (const s of shafts) {
      declared += 1;
      checked += 1;
      const where = `${srcLabel}: shaft "${s.meshVar}"${s.row ? ` row [${s.row.join(", ")}]` : ""} (line ${s.line})`;
      const geom = `plane ${s.w}x${s.h} m, centre y=${s.cy}, bottom y=${s.bottomY.toFixed(2)}, vertical fade: ${s.faded === null ? "unverifiable" : s.faded ? "yes" : "no"}`;
      // [LIGHT_RAY_PLANE] (root fix 2026-12-11): ANY PlaneGeometry shaft
      // fails — a rectangle reads as a box and has no view-angle fade,
      // faded or not. The old T6 "faded shaft passes" rule is retired
      // by the user order (cone, not plane). Replace with createLightBeam().
      const winLines = src.split("\n").slice(Math.max(0, s.line - 1), s.line + 12).join("\n");
      const opM = /opacity\s*:\s*(-?[\d.]+)/.exec(winLines);
      const opNote = opM ? `, material opacity ${opM[1]}` : ", material opacity unverifiable (default 1.0 if unset)";
      findings.push({ token: "[LIGHT_RAY_PLANE]", level: "FAIL",
        detail: `${where}: rectangular PlaneGeometry light shaft — replace with createLightBeam() open cone (user 2026-12-11 08:03 WIB: cone, not plane; opacity 0.06-0.14). ${geom}${opNote}` });
      if (s.inverted) {
        findings.push({ token: "[GODRAYS_FROM_GROUND]", level: "FAIL",
          detail: `${where}: shaft plane is flipped (cos(rx)*cos(rz) < 0) — texture top points DOWN, the ray rises from the ground. ${geom}` });
      } else if (s.bottomY < -BOTTOM_TOL && s.faded !== true) {
        findings.push({ token: "[GODRAYS_FROM_GROUND]", level: "FAIL",
          detail: `${where}: visible shaft extends below the ground plane (bottom y=${s.bottomY.toFixed(2)}) with no vertical fade to transparent — light reads as coming FROM the ground. ${geom}` });
      } else if (s.bottomY < -BOTTOM_TOL) {
        notes.push(`INFO: ${where}: geometry dips below ground (bottom y=${s.bottomY.toFixed(2)}) but the texture fades vertically to transparent — visible light ends above the ground. ${geom}`);
      }
    }
  }

  // Sun fallback: no sunEl in the episode — use the LIGHTS preset el for
  // the story's light keys (the render falls back to the preset).
  const hasSunEl = extractSunElExprs(worldSrc).length > 0 || extractSunElExprs(storySrc).length > 0;
  if (!hasSunEl && lightsSrc) {
    const keys = parseStoryLightKeys(storySrc);
    const presetEl = parseLightsPresetEl(lightsSrc);
    let usedFallback = false;
    for (const k of keys) {
      if (presetEl[k] === undefined) continue;
      usedFallback = true;
      declared += 1;
      checked += 1;
      if (presetEl[k] <= 0) {
        findings.push({ token: "[LIGHT_BELOW_GROUND]", level: "FAIL",
          detail: `lights.ts preset "${k}": el=${presetEl[k]} — sun at or below the horizon (no episode sunEl override).` });
      }
    }
    if (!usedFallback) notes.push("SKIP: no sunEl in world.ts/story.ts and no LIGHTS preset el resolvable for the story light keys — sun check skipped.");
  } else if (!hasSunEl) {
    notes.push("SKIP: no sunEl in world.ts/story.ts and lights.ts not supplied — sun check skipped.");
  }

  const fails = findings.filter((f) => f.level === "FAIL");
  const status = fails.length > 0 ? "fail" : checked > 0 || declared > 0 ? "pass" : "skip";
  return { label, status, declared, checked, fails: fails.length, findings, notes };
}

export function checkEpisode(slug = DEFAULT_SLUG) {
  const episodeDir = path.join(REPO_ROOT, "src", "series", slug);
  const worldPath = path.join(episodeDir, "world.ts");
  const storyPath = path.join(episodeDir, "story.ts");
  const lightsPath = path.join(REPO_ROOT, "src", "core", "lights.ts");
  const corePath = path.join(REPO_ROOT, "src", "core", "worldHelpers.ts");
  if (!fs.existsSync(worldPath)) throw new Error(`world.ts not found for slug "${slug}" (${worldPath})`);
  const worldSrc = fs.readFileSync(worldPath, "utf8");
  const storySrc = fs.existsSync(storyPath) ? fs.readFileSync(storyPath, "utf8") : "";
  const lightsSrc = fs.existsSync(lightsPath) ? fs.readFileSync(lightsPath, "utf8") : "";
  const coreSrc = fs.existsSync(corePath) ? fs.readFileSync(corePath, "utf8") : "";
  const res = checkWorld({ worldSrc, storySrc, lightsSrc, coreSrc, label: slug });
  for (const n of res.notes) console.log(n);
  for (const f of res.findings) console.log(`${f.token} ${f.level} — ${f.detail}`);
  if (res.status === "skip") {
    console.log(`[LIGHT_ABOVE_ONLY] ${slug}: SKIP — no light / sun / shaft declaration found in world.ts or story.ts (exit 3).`);
  } else {
    console.log(`[LIGHT_ABOVE_ONLY] ${slug}: ${res.status.toUpperCase()} — ${res.declared} declarations, ${res.checked} positions checked, ${res.fails} FAIL.`);
  }
  return { slug, ...res };
}

// ---------------------------------------------------------------------------
// Self-test (inline fixtures only — no repo files touched)
// ---------------------------------------------------------------------------

function assert(cond, msg) { if (!cond) throw new Error(`self-test FAIL: ${msg}`); }

export function selfTest() {
  // Core fixtures for the root-fix checks (T11/T15/T16 + T6/T12-T14).
  // OLD_CORE mirrors the pre-fix worldHelpers.ts: crossed planes,
  // opacity up to 0.7, no clamp, no createLightBeam export.
  const OLD_CORE = `
export function createSkyRig(root, opts = {}) {
  const sunRays = new THREE.Group();
  sunRays.name = "sun_god_rays";
  const rayMap = sunRayTex();
  for (let ri = 0; ri < 5; ri++) {
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 20.0),
      new THREE.MeshBasicMaterial({ map: rayMap, transparent: true, opacity: 0.14 }));
    beam.renderOrder = 4;
    sunRays.add(beam);
  }
  sunRays.visible = false;
  root.add(sunRays);
  return { sunRays };
}
`;
  // NEW_CORE mirrors the post-fix worldHelpers.ts: open cones, 0.14
  // clamp, createLightBeam export.
  const NEW_CORE = `
export const LIGHT_BEAM_MAX_OPACITY = 0.14;
export const clampRayOp = (v) => Math.min(LIGHT_BEAM_MAX_OPACITY, Math.max(0, v));
export function createLightBeam(opts) { return buildConeBeam(opts.from, opts.to, 0.12, 0.55, "#ffcf86", 0.1, 24, false); }
export function createSkyRig(root, opts = {}) {
  const sunRays = new THREE.Group();
  sunRays.name = "sun_god_rays";
  for (let ri = 0; ri < 5; ri++) {
    const beam = buildConeBeam([0, 5.8, 0], [0, -0.2, 0], 0.12, 1.1, "#ffcf86", 0.1, 12, true);
    sunRays.add(beam);
  }
  sunRays.visible = false;
  root.add(sunRays);
  return { sunRays };
}
`;
  // T1 — light from above passes: PointLight y=2.5, sunEl 18, cone beam
  // from a real aperture to the floor (the old T1 plane shaft is now a
  // createLightBeam call — planes FAIL under the root-fix rule).
  const t1 = checkWorld({ worldSrc: `
    const lamp = new THREE.PointLight("#ffb35c", 2, 5, 1.6);
    lamp.position.set(-2.8, 2.5, -6.0);
    const sunEl = 18;
    const opts = { sunEl: isCutaway ? 52 : 18 };
    const beam = createLightBeam({ from: [0.5, 3.0, -10.0], to: [0.1, 0, -10.4], opacity: 0.12 });
    wStreet.add(beam);
  `, coreSrc: NEW_CORE, label: "T1" });
  assert(t1.status === "pass" && t1.fails === 0, `T1 light-from-above must PASS (got ${t1.status}, ${JSON.stringify(t1.findings)})`);

  // T2 — PointLight y=-1 FAILs [LIGHT_BELOW_GROUND].
  const t2 = checkWorld({ worldSrc: `
    const bad = new THREE.PointLight("#ff9a3c", 2, 5, 1.6);
    bad.position.set(0, -1, -5);
  `, label: "T2" });
  assert(t2.status === "fail" && t2.findings.some((f) => f.token === "[LIGHT_BELOW_GROUND]"),
    `T2 PointLight y=-1 must FAIL [LIGHT_BELOW_GROUND] (got ${JSON.stringify(t2.findings)})`);

  // T3 — god-ray shaft from the ground FAILs [GODRAYS_FROM_GROUND]
  // (biji-kurma form: 6.5 m plane centred y=2.6, horizontal-only texture).
  const t3 = checkWorld({ worldSrc: `
    const rayTex = ctex("kurma_ray", 64, 256, (g) => {
      const grad = g.createLinearGradient(0, 0, 64, 0);
      grad.addColorStop(0, "rgba(255,230,170,0)");
      grad.addColorStop(0.5, "rgba(255,230,170,0.75)");
      g.fillStyle = grad; g.fillRect(0, 0, 64, 256);
    });
    const raySpots = [[-0.8, 2.6, -10.0, 0.0], [0.6, 2.4, -13.0, 0.7]];
    for (const [x, y, z, ry] of raySpots) {
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 6.5),
        new THREE.MeshBasicMaterial({ map: rayTex, transparent: true }));
      shaft.position.set(x, y, z);
      shaft.rotation.set(0.35, ry, 0.28);
    }
  `, label: "T3" });
  assert(t3.status === "fail" && t3.findings.some((f) => f.token === "[GODRAYS_FROM_GROUND]"),
    `T3 shaft from ground must FAIL [GODRAYS_FROM_GROUND] (got ${JSON.stringify(t3.findings)})`);
  assert(t3.findings.every((f) => f.detail.includes("bottom y=-0.")),
    `T3 detail must cite the below-ground bottom edge (got ${JSON.stringify(t3.findings)})`);

  // T4 — no light declaration at all → SKIP (exit 3), never a silent PASS.
  const t4 = checkWorld({ worldSrc: `
    const house = box(2, 3, 2, plaster, 0, 1.5, 0);
    house.position.set(1, 0, -5);
  `, label: "T4" });
  assert(t4.status === "skip" && t4.fails === 0, `T4 no declarations must SKIP (got ${t4.status})`);

  // T5 — sun below the horizon FAILs [LIGHT_BELOW_GROUND].
  const t5 = checkWorld({ worldSrc: `
    const opts = { sunEl: isCutaway ? 52 : -5 };
  `, label: "T5" });
  assert(t5.status === "fail" && t5.findings.some((f) => f.token === "[LIGHT_BELOW_GROUND]" && f.detail.includes("sunEl -5")),
    `T5 sunEl -5 must FAIL (got ${JSON.stringify(t5.findings)})`);

  // T6 — RETIRED RULE (root fix 2026-12-11): the rombongan faded plane
  // used to PASS ("visible light ends above ground"). Under the user
  // order (cone, not plane) ANY PlaneGeometry shaft now FAILs
  // [LIGHT_RAY_PLANE] — the old fixture moved to T11. T6 now proves
  // the REPLACEMENT pattern passes: createLightBeam cone, floor end
  // y=0, opacity 0.12.
  const t6 = checkWorld({ worldSrc: `
    const opts = { sunEl: 42 };
    const beamA = createLightBeam({ from: [0.6, 2.5, -8.5], to: [0.2, 0, -9.1], radiusTop: 0.12, radiusBottom: 0.55, opacity: 0.12, color: "#ffcf86" });
    const beamB = createLightBeam({ from: [1.4, 2.5, -11.0], to: [1.0, 0, -11.6], opacity: 0.1 });
    wStreet.add(beamA, beamB);
  `, coreSrc: NEW_CORE, label: "T6" });
  assert(t6.status === "pass" && t6.fails === 0, `T6 createLightBeam cones must PASS (got ${t6.status}, ${JSON.stringify(t6.findings)})`);
  assert(t6.notes.some((n) => n.includes("createLightBeam cone beam")), "T6 must note the replacement pattern");

  // T7 — per-shot override below ground FAILs even when the declaration is fine.
  const t7 = checkWorld({ worldSrc: `
    const lanternLight = new THREE.PointLight("#ffb35c", 0, 6, 1.6);
    lanternLight.position.set(0, 1.4, 0);
    lanternLight.position.set(upos.x, -0.5, upos.z);
  `, label: "T7" });
  assert(t7.status === "fail" && t7.findings.some((f) => f.token === "[LIGHT_BELOW_GROUND]" && f.detail.includes("y=-0.5")),
    `T7 per-shot y=-0.5 must FAIL (got ${JSON.stringify(t7.findings)})`);

  // T8 — unresolvable y is a SKIP reason, never a FAIL.
  const t8 = checkWorld({ worldSrc: `
    const dyn = new THREE.PointLight("#fff", 2, 5, 1.6);
    dyn.position.set(0, someVar, 0);
  `, label: "T8" });
  assert(t8.status === "pass" && t8.fails === 0, `T8 unresolvable y must not FAIL (got ${t8.status})`);
  assert(t8.notes.some((n) => n.startsWith("SKIP:") && n.includes("dyn")), "T8 must list the SKIP reason");

  // T9 — const-array position components resolve (POS[i] form).
  const t9 = checkWorld({ worldSrc: `
    const KEMBANG_API_POS = [1.0, 0.0, -8.0];
    const sparkLight = new THREE.PointLight("#ffb35c", 0, 6, 1.6);
    sparkLight.position.set(KEMBANG_API_POS[0], 0.6, KEMBANG_API_POS[2]);
  `, label: "T9" });
  assert(t9.status === "pass" && t9.fails === 0, `T9 POS[i] y=0.6 must PASS (got ${t9.status}, ${JSON.stringify(t9.findings)})`);

  // T10 — inverted shaft (texture top pointing down) FAILs.
  const t10 = checkWorld({ worldSrc: `
    const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 4.0),
      new THREE.MeshBasicMaterial({ map: rayTex, transparent: true }));
    shaft.position.set(0, 3, -10);
    shaft.rotation.set(3.0, 0, 0);
  `, label: "T10" });
  assert(t10.status === "fail" && t10.findings.some((f) => f.token === "[GODRAYS_FROM_GROUND]" && f.detail.includes("flipped")),
    `T10 inverted shaft must FAIL (got ${JSON.stringify(t10.findings)})`);

  // T11 — the OLD rombongan faded plane (ex-T6) now FAILs
  // [LIGHT_RAY_PLANE]: faded or not, a PlaneGeometry shaft is a box
  // with no view-angle fade. The fix is createLightBeam (see T6).
  const t11 = checkWorld({ worldSrc: `
    const dawnRayTex = ctex("dawn_ray_shaft_v2", 64, 256, (g) => {
      const hgrad = g.createLinearGradient(0, 0, 64, 0);
      g.fillStyle = hgrad; g.fillRect(0, 0, 64, 256);
      g.globalCompositeOperation = "destination-in";
      const vgrad = g.createLinearGradient(0, 0, 0, 256);
      vgrad.addColorStop(0, "rgba(255,255,255,1)");
      vgrad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = vgrad; g.fillRect(0, 0, 64, 256);
    });
    const RAY_DEFS = [[0.6, -8.5, 0.9, 11, 0], [1.4, -11.0, 0.7, 12, 0.7]];
    for (const [rx, rz, rw, rh, rotY] of RAY_DEFS) {
      const beam = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh),
        new THREE.MeshBasicMaterial({ map: dawnRayTex, transparent: true }));
      beam.position.set(rx, rh * 0.42, rz);
      beam.rotation.set(0, rotY, -0.32);
    }
  `, coreSrc: NEW_CORE, label: "T11" });
  assert(t11.status === "fail" && t11.findings.some((f) => f.token === "[LIGHT_RAY_PLANE]" && f.detail.includes("createLightBeam")),
    `T11 faded plane shaft must FAIL [LIGHT_RAY_PLANE] (got ${JSON.stringify(t11.findings)})`);

  // T12 — createLightBeam ending below the floor FAILs [LIGHT_BEAM_NO_FLOOR].
  const t12 = checkWorld({ worldSrc: `
    const beam = createLightBeam({ from: [0.5, 3.0, -10.0], to: [0.1, -0.5, -10.4], opacity: 0.12 });
  `, coreSrc: NEW_CORE, label: "T12" });
  assert(t12.status === "fail" && t12.findings.some((f) => f.token === "[LIGHT_BEAM_NO_FLOOR]"),
    `T12 beam to.y=-0.5 must FAIL [LIGHT_BEAM_NO_FLOOR] (got ${JSON.stringify(t12.findings)})`);

  // T13 — createLightBeam opacity 0.5 FAILs [LIGHT_BEAM_OPACITY].
  const t13 = checkWorld({ worldSrc: `
    const beam = createLightBeam({ from: [0.5, 3.0, -10.0], to: [0.1, 0, -10.4], opacity: 0.5 });
  `, coreSrc: NEW_CORE, label: "T13" });
  assert(t13.status === "fail" && t13.findings.some((f) => f.token === "[LIGHT_BEAM_OPACITY]" && f.detail.includes("0.5")),
    `T13 beam opacity 0.5 must FAIL [LIGHT_BEAM_OPACITY] (got ${JSON.stringify(t13.findings)})`);

  // T14 — createLightBeam from the floor (from.y=0) FAILs: no aperture.
  const t14 = checkWorld({ worldSrc: `
    const beam = createLightBeam({ from: [0.5, 0, -10.0], to: [0.1, 0, -10.4], opacity: 0.12 });
  `, coreSrc: NEW_CORE, label: "T14" });
  assert(t14.status === "fail" && t14.findings.some((f) => f.token === "[LIGHT_BEAM_NO_FLOOR]"),
    `T14 beam from.y=0 must FAIL [LIGHT_BEAM_NO_FLOOR] (got ${JSON.stringify(t14.findings)})`);

  // T15 — OLD core FAILs the core beam check (planes + no clamp +
  // no createLightBeam export). This is the case the pre-fix gate
  // missed: episodes passed while the core still built plane beams.
  const t15 = checkCoreBeams(OLD_CORE);
  assert(t15.failures.length === 3,
    `T15 OLD core must FAIL 3 core checks (got ${JSON.stringify(t15.failures)})`);
  assert(t15.failures.some((f) => f.token === "[LIGHT_RAY_PLANE]") && t15.failures.some((f) => f.token === "[LIGHT_BEAM_OPACITY]"),
    `T15 OLD core failures must name [LIGHT_RAY_PLANE] + [LIGHT_BEAM_OPACITY] (got ${JSON.stringify(t15.failures)})`);

  // T16 — NEW core PASSES the core beam check.
  const t16 = checkCoreBeams(NEW_CORE);
  assert(t16.failures.length === 0, `T16 NEW core must PASS (got ${JSON.stringify(t16.failures)})`);

  // T17 — Ep4 inline `as const` loop form (the pre-fix gate SKIPPED it
  // as "not resolvable" and PASSED the episode with 4 plane shafts
  // standing). Must FAIL [LIGHT_RAY_PLANE], 4 shafts.
  const t17 = checkWorld({ worldSrc: `
    const opts = { sunEl: 42 };
    const rayGroup = new THREE.Group();
    rayGroup.name = "god_rays_pagi";
    for (const [rx, ry, rz, rw, rlen, rrotZ, rrotY] of [
      [-0.6, 2.1, -10.5, 0.55, 3.4, -0.6, 0.15],
      [0.6, 2.0, -8.0, 0.45, 3.2, -0.6, -0.1],
      [-1.2, 2.2, -6.5, 0.4, 3.0, -0.55, 0.3],
      [1.4, 2.1, -11.5, 0.5, 3.3, -0.65, -0.25],
    ] as const) {
      const shaft = new THREE.Mesh(
        new THREE.PlaneGeometry(rw, rlen),
        new THREE.MeshBasicMaterial({ color: "#ffcf9a", transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      );
      shaft.position.set(rx, ry, rz);
      shaft.rotation.set(0, rrotY, rrotZ);
      shaft.name = "ray_pagi";
      rayGroup.add(shaft);
    }
    root.add(rayGroup);
  `, coreSrc: NEW_CORE, label: "T17" });
  assert(t17.status === "fail" && t17.findings.filter((f) => f.token === "[LIGHT_RAY_PLANE]").length === 4,
    `T17 inline as-const loop must FAIL 4x [LIGHT_RAY_PLANE] (got ${JSON.stringify(t17.findings)})`);

  console.log("[SELF-TEST] PASS: T1 above-light, T2 PointLight y=-1 FAIL, T3 shaft-from-ground FAIL, T4 no-declaration SKIP, T5 sunEl<0 FAIL, T6 createLightBeam cones PASS, T7 per-shot override FAIL, T8 unresolvable SKIP-note, T9 POS[i] resolve, T10 inverted shaft FAIL, T11 faded plane FAIL [LIGHT_RAY_PLANE], T12 beam below floor FAIL, T13 beam opacity 0.5 FAIL, T14 beam from floor FAIL, T15 OLD core FAIL (3), T16 NEW core PASS, T17 inline as-const loop FAIL 4x [LIGHT_RAY_PLANE].");
  return true;
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

export function runCli(argv = process.argv.slice(2)) {
  const args = argv.slice();
  if (args.includes("--self-test")) {
    try {
      selfTest();
      return 0;
    } catch (e) {
      console.error(e.message);
      return 1;
    }
  }
  let slug = null;
  let worldPath = null;
  let storyPath = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--slug") slug = args[++i];
    else if (args[i] === "--world") worldPath = args[++i];
    else if (args[i] === "--story") storyPath = args[++i];
    else if (args[i].startsWith("--")) {
      console.error(`[LIGHT_ABOVE_ONLY] unknown flag ${args[i]}`);
      return 2;
    } else if (!slug && !worldPath) {
      if (args[i].endsWith(".ts")) worldPath = args[i];
      else slug = args[i];
    }
  }
  if (!slug && !worldPath) {
    console.error("[LIGHT_ABOVE_ONLY] usage: node scripts/qa_light_above_only.mjs <slug | path/to/world.ts> | --self-test");
    return 2;
  }
  let res;
  try {
    if (worldPath) {
      const abs = path.resolve(worldPath);
      if (!fs.existsSync(abs)) {
        console.error(`[LIGHT_ABOVE_ONLY] world.ts not found: ${abs}`);
        return 2;
      }
      const worldSrc = fs.readFileSync(abs, "utf8");
      const storyAbs = storyPath ? path.resolve(storyPath) : path.join(path.dirname(abs), "story.ts");
      const storySrc = fs.existsSync(storyAbs) ? fs.readFileSync(storyAbs, "utf8") : "";
      const lightsPath = path.join(REPO_ROOT, "src", "core", "lights.ts");
      const lightsSrc = fs.existsSync(lightsPath) ? fs.readFileSync(lightsPath, "utf8") : "";
      const corePath = path.join(REPO_ROOT, "src", "core", "worldHelpers.ts");
      const coreSrc = fs.existsSync(corePath) ? fs.readFileSync(corePath, "utf8") : "";
      res = checkWorld({ worldSrc, storySrc, lightsSrc, coreSrc, label: path.basename(path.dirname(abs)) });
      for (const n of res.notes) console.log(n);
      for (const f of res.findings) console.log(`${f.token} ${f.level} — ${f.detail}`);
      if (res.status === "skip") {
        console.log(`[LIGHT_ABOVE_ONLY] ${res.label}: SKIP — no light / sun / shaft declaration found (exit 3).`);
      } else {
        console.log(`[LIGHT_ABOVE_ONLY] ${res.label}: ${res.status.toUpperCase()} — ${res.declared} declarations, ${res.checked} positions checked, ${res.fails} FAIL.`);
      }
    } else {
      res = checkEpisode(slug);
    }
  } catch (e) {
    console.error(`[LIGHT_ABOVE_ONLY] error: ${e.message}`);
    return 2;
  }
  return res.status === "fail" ? 1 : res.status === "skip" ? 3 : 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
