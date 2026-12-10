#!/usr/bin/env node
/**
 * [TEXT_OCCLUDED] — N-5 (preflight-perfect-spec §3.4). A 3D text plane
 * (label / papan / plakat) must not be occluded by anything standing
 * between the camera and it.
 *
 * Rule (spec): raycast camera -> sample points on the text plane; FAIL
 * `[TEXT_OCCLUDED]` when any sampled ray hits a nearer box FIRST.
 * Glyph legibility itself stays a proof-set question (§5) — this gate
 * only proves the label is not COVERED.
 *
 * Sampling (spec says "4 sudut + tengah" — that literal set MISSES the
 * R2-3 defect, proven by probe `/tmp/probe_r23.mjs` on the real pre-fix
 * geometry: 0/5 rays blocked, because the colourful raffia strands cross
 * the label's TOP EDGE, not its corners or centre). The gate therefore
 * samples a 5x3 grid (15 points: the spec's 4 corners + centre PLUS the
 * edge midpoints and quarter points). Pre-fix: 3/15 rays blocked, every
 * u; HEAD: 0/15. The spec's 5 points are a subset, so the rule is a
 * superset of the spec, not a deviation from it.
 *
 * Inputs:
 *   - Text planes: `signBoardTex(...)` + `PlaneGeometry` meshes in
 *     `world.ts` (direct pattern) and `makeLabel(...)` call sites in
 *     sibling files such as `cutaway.ts` (helper pattern), plus
 *     `breakdown.ts` heroProps with `kind: "text"` when an episode
 *     declares them (none do yet — forward-compatible).
 *   - Cameras: the episode's own `story.ts` camera evaluator
 *     (`cameraFor`, u = 0/0.25/0.5/0.75/1), like `qa_occlusion.mjs`.
 *   - Occluders: every AABB from `buildModel()` (`qa_geometry.mjs`)
 *     PLUS thin raffia strands parsed out of `world.ts`
 *     (`createRaffiaStrand` — the R2-3 occluder; tube geometry is NOT
 *     in `buildModel()`, exactly the `qa_occlusion` precedent of
 *     parsing hero posts / crowd cards beyond `buildModel()`).
 *   A box that CONTAINS the plane centre (expanded 0.02 m) is the
 *   plane's own carrier (e.g. the kraft box the paper sits on) and is
 *   exempted — it is behind the label, never in front of it.
 *
 * Case: R2-3 (checklist R2, `rombongan-gelap-subuh-v2` S1 f22) — label
 * "BUAT PAK RT" partly covered by the colourful raffia bundle (letters
 * T and P). Root cause: strands 0.37 m long crossed the paper plane
 * (z +0.128 local); fix round 2 shortened them to 0.24 m ("tidak
 * lewati bidang label") and the S1 camera moved. Negative fixture:
 * tree `3198a5a` (pre-fix-round-2) MUST FAIL `[TEXT_OCCLUDED]` on S1;
 * HEAD MUST PASS.
 *
 * A plane whose world transform cannot be resolved is WARNed
 * `[TEXT_PLANE_UNRESOLVED]` and skipped (pattern not covered — not
 * proof of broken code); an episode with no text planes at all warns
 * and passes. Unresolved planes are a coverage hole to close when the
 * pattern set grows, not a silent pass.
 *
 * Usage:
 *   node scripts/qa_text_occluded.mjs [story.ts] [--shot N] [--verbose]
 *   node scripts/qa_text_occluded.mjs --self-test
 *   Default story: src/series/rombongan-gelap-subuh-v2/story.ts
 * Exit 0 = pass (warnings allowed), 1 = any FAIL, 2 = usage/IO error.
 * Exported `runCli(argv)` / `runGate(storyPath, opts)` are what
 * `scripts/preflight_unified.mjs` will call when this gate is wired.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { loadTsModule, buildModel, resolveConstPos } from "./qa_geometry.mjs";
import { installDomCanvasStub } from "./lib/load_ts.mjs";

installDomCanvasStub();

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_STORY = path.join(ROOT, "src/series/rombongan-gelap-subuh-v2/story.ts");
const US = [0, 0.25, 0.5, 0.75, 1];
const ASPECT = 9 / 16;
// 5x3 sample grid over the plane (fractions of half-width / half-height).
// Includes the spec's 4 corners + centre, plus the points that catch a
// thin occluder crossing an edge (R2-3: the top row).
const GRID_XS = [-1, -0.5, 0, 0.5, 1];
const GRID_YS = [1, 0, -1];
const ROW_NAMES = ["top", "mid", "bottom"];
const COL_NAMES = ["left", "q1", "center", "q3", "right"];
const CARRIER_EXPAND = 0.02; // carrier box containing the plane centre
const LOCATION_RADIUS = 1.5; // plane -> nearest heroProp (location scope)
const HELIX_R = 0.004; // createRaffiaStrand helix radius (texturedProps.ts)

// ---- vec helpers (plain arrays, same convention as qa_occlusion) ----
const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len3 = (a) => Math.hypot(a[0], a[1], a[2]);
const norm3 = (a) => {
  const l = len3(a);
  return l < 1e-12 ? [0, 0, 0] : [a[0] / l, a[1] / l, a[2] / l];
};
const fmt = (v) => `[${v.map((x) => x.toFixed(2)).join(", ")}]`;

// ---- analytic ray vs AABB (slab method, qa_raycast_coverage semantics:
// origin INSIDE a box is NOT a hit — FrontSide shells let a camera inside
// their AABB see through). Returns { t } of the entry hit, or null. ----
export function rayBox(origin, dir, box) {
  let tMin = -Infinity;
  let tMax = Infinity;
  for (let a = 0; a < 3; a++) {
    const o = origin[a];
    const d = dir[a];
    const lo = box.min[a];
    const hi = box.max[a];
    if (Math.abs(d) < 1e-9) {
      if (o < lo || o > hi) return null;
      continue;
    }
    let t1 = (lo - o) / d;
    let t2 = (hi - o) / d;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  if (tMax < 0) return null;
  if (tMin < 0) return null; // origin inside the box: NOT a hit
  return { t: tMin };
}

/** Nearest box hit strictly BEFORE the target point, or null. */
export function raycastToPoint(origin, target, boxes) {
  const toTarget = sub3(target, origin);
  const targetT = len3(toTarget);
  if (targetT < 1e-9) return null;
  const dir = norm3(toTarget);
  let best = null;
  for (const box of boxes) {
    const hit = rayBox(origin, dir, box);
    if (hit && hit.t < targetT - 1e-6 && (!best || hit.t < best.t)) {
      best = { ...hit, box, targetT };
    }
  }
  return best;
}

// ---- tiny numeric-expression evaluator (loop vars / Math.PI) ----
// Only digits, whitespace, ()+-*/. and identifiers are allowed through;
// anything else throws instead of evaluating.
export function evalNumExpr(expr, vars = {}) {
  const t = String(expr).trim();
  if (/^-?\d+(\.\d+)?$/.test(t)) return Number(t);
  if (!/^[0-9\s.+\-*/()a-zA-Z_$]+$/.test(t)) throw new Error(`unparsable numeric expr: ${expr}`);
  const names = Object.keys(vars);
  const fn = new Function(...names, `return (${t});`);
  const v = fn(...names.map((k) => vars[k]));
  if (typeof v !== "number" || Number.isNaN(v)) throw new Error(`numeric expr did not evaluate: ${expr}`);
  return v;
}

// Resolve a `...CONST` spread / `CONST[i]` / literal / arithmetic vector
// from the episode dir (breakdown / world / site / story / cutaway .ts).
export function makeConstResolver(episodeDir) {
  const cache = new Map();
  const resolveConst = (name) => {
    if (cache.has(name)) return cache.get(name);
    let found = null;
    for (const f of fs.readdirSync(episodeDir).filter((x) => x.endsWith(".ts"))) {
      const txt = fs.readFileSync(path.join(episodeDir, f), "utf8");
      const m =
        txt.match(new RegExp(`export const ${name}[^=]*=\\s*\\[\\s*([^\\]]+)\\]`)) ||
        txt.match(new RegExp(`const ${name}[^=]*=\\s*\\[\\s*([^\\]]+)\\]`));
      if (!m) continue;
      const v = m[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
      if (!v.some((x) => Number.isNaN(x))) {
        found = v;
        break;
      }
    }
    // Fall back to qa_geometry's resolver (breakdown/world/site only).
    if (!found) found = resolveConstPos(episodeDir, name);
    cache.set(name, found);
    return found;
  };
  return resolveConst;
}

// Parse one vector argument list: "x, y, z" where each element is a
// literal, CONST[i], or an arithmetic expression (optionally over `vars`
// such as a loop index i). Returns [x,y,z] or null.
export function parseVecArg(arg, resolveConst, vars = {}) {
  const parts = [];
  let depth = 0;
  let cur = "";
  for (const ch of String(arg)) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) {
      parts.push(cur);
      cur = "";
    } else cur += ch;
  }
  parts.push(cur);
  if (parts.length < 3) return null;
  const out = [];
  for (const raw of parts.slice(0, 3)) {
    const t = raw.trim();
    if (t.startsWith("...")) {
      const v = resolveConst(t.slice(3).trim());
      if (!v) return null;
      out.push(...v);
      continue;
    }
    const em = t.match(/^([A-Z][A-Z0-9_]*)\[(\d+)\]$/);
    if (em) {
      const v = resolveConst(em[1]);
      if (!v || v[Number(em[2])] === undefined) return null;
      out.push(v[Number(em[2])]);
      continue;
    }
    if (/^[A-Z][A-Z0-9_]*$/.test(t)) {
      const v = resolveConst(t);
      if (!v || v.length !== 1) return null;
      out.push(v[0]);
      continue;
    }
    try {
      out.push(evalNumExpr(t, vars));
    } catch {
      return null;
    }
  }
  return out.length === 3 && out.every((v) => Number.isFinite(v)) ? out : null;
}

// Rotate a vector by rotY (radians, THREE convention: +X -> -Z at PI/2).
const rotY = (v, th) => {
  const c = Math.cos(th);
  const s = Math.sin(th);
  return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
};

function balancedBlock(txt, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < txt.length; i++) {
    if (txt[i] === "{") depth++;
    else if (txt[i] === "}") {
      depth--;
      if (depth === 0) return txt.slice(openIdx, i + 1);
    }
  }
  return null;
}

// Text between the parens starting at openIdx (which points at "(").
// Needed because `.position.set((i - 1) * 0.05, ...)` contains parens —
// a naive `[^)]+` capture stops at the first inner ")".
function parenArg(txt, openIdx) {
  let depth = 0;
  for (let i = openIdx; i < txt.length; i++) {
    if (txt[i] === "(") depth++;
    else if (txt[i] === ")") {
      depth--;
      if (depth === 0) return txt.slice(openIdx + 1, i);
    }
  }
  return null;
}

const parseQuotedLines = (chunk) => {
  const out = [];
  for (const m of chunk.matchAll(/"([^"]*)"/g)) if (m[1].trim()) out.push(m[1]);
  return out;
};

// Resolve a mesh/var's world transform by walking `.add()` links upward
// (max 2 levels): mesh position + rotY, composed with each ancestor
// group's position.set + rotation.y. A group with no position.set is at
// the origin (wStreet / wCutaway in v2). Returns { pos, rotY } or null
// when the mesh's own position cannot be found.
function resolveWorldTransform(varName, files, resolveConst) {
  const findPos = (name) => {
    for (const { txt } of files) {
      const m = txt.match(new RegExp(`${name}\\.position\\.set\\(`));
      if (!m) continue;
      const args = parenArg(txt, m.index + m[0].length - 1);
      if (args === null) continue;
      const v = parseVecArg(args, resolveConst);
      if (v) return v;
    }
    return null;
  };
  const findRotY = (name) => {
    for (const { txt } of files) {
      const m =
        txt.match(new RegExp(`${name}\\.rotation\\.y\\s*=\\s*([^;\\n]+)`)) ||
        txt.match(new RegExp(`${name}\\.rotation\\.set\\(\\s*[^,]+,\\s*([^,]+),`));
      if (m) {
        try {
          return evalNumExpr(m[1].trim());
        } catch {
          return null;
        }
      }
    }
    return 0;
  };
  let pos = findPos(varName);
  if (!pos) return null;
  let th = findRotY(varName) ?? 0;
  let cur = varName;
  for (let level = 0; level < 2; level++) {
    let parent = null;
    for (const { txt } of files) {
      const m = txt.match(new RegExp(`(\\w+)\\.add\\(\\s*${cur}\\s*\\)`));
      if (m) {
        parent = m[1];
        break;
      }
    }
    if (!parent) break;
    const pPos = findPos(parent);
    const pTh = findRotY(parent) ?? 0;
    if (pPos) pos = [pPos[0] + rotY(pos, pTh)[0], pPos[1] + pos[1], pPos[2] + rotY(pos, pTh)[2]];
    th += pTh;
    cur = parent;
  }
  return { pos, rotY: th };
}

// ---- text-plane discovery ----
export function parseTextPlanes(episodeDir) {
  const resolveConst = makeConstResolver(episodeDir);
  const files = fs
    .readdirSync(episodeDir)
    .filter((x) => x.endsWith(".ts"))
    .map((f) => ({ file: f, txt: fs.readFileSync(path.join(episodeDir, f), "utf8") }));
  const planes = [];
  const unresolved = [];
  const seen = new Set();

  // signBoardTex assignments: const <tex> = signBoardTex("key", [...], ...)
  const texVars = new Map();
  for (const { txt } of files) {
    for (const m of txt.matchAll(/const\s+(\w+)\s*=\s*signBoardTex\(\s*"([^"]+)"\s*,\s*\[([\s\S]*?)\]/g)) {
      texVars.set(m[1], { key: m[2], lines: parseQuotedLines(m[3]) });
    }
  }

  const pushPlane = (id, key, lines, w, h, meshVar, source) => {
    const dedup = `${key}|${meshVar}`;
    if (seen.has(dedup)) return;
    seen.add(dedup);
    const t = resolveWorldTransform(meshVar, files, resolveConst);
    if (!t) {
      unresolved.push({ id, key, meshVar, source, reason: `no resolvable .position.set for '${meshVar}' (or its parent group)` });
      return;
    }
    // PlaneGeometry faces +z; rotY turns the normal to (sin th, 0, cos th).
    const normal = [Math.sin(t.rotY), 0, Math.cos(t.rotY)];
    planes.push({
      id,
      key,
      lines,
      w,
      h,
      center: t.pos,
      normal,
      rotY: t.rotY,
      source: `${source}:${meshVar}`,
    });
  };

  for (const { file, txt } of files) {
    // Pattern A (direct): const <mesh> = new THREE.Mesh(new
    // THREE.PlaneGeometry(w, h), <material with map: <texVar>>)
    for (const m of txt.matchAll(/const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.PlaneGeometry\(\s*([\d.]+)\s*,\s*([\d.]+)\s*\)/g)) {
      const [, meshVar, w, h] = m;
      const window = txt.slice(m.index + m[0].length, m.index + m[0].length + 400);
      const mapM = window.match(/map:\s*([A-Za-z_$][\w$]*)/);
      if (!mapM || !texVars.has(mapM[1])) continue; // beam/poster/sky/window, not text
      const tex = texVars.get(mapM[1]);
      pushPlane(`text:${tex.key}`, tex.key, tex.lines, Number(w), Number(h), meshVar, file);
    }
    // Pattern B (helper): const <mesh> = makeLabel("key", [lines], style, w, h, ...)
    for (const m of txt.matchAll(/const\s+(\w+)\s*=\s*makeLabel\(\s*"([^"]+)"\s*,\s*\[([\s\S]*?)\]\s*,\s*"[^"]*"\s*,\s*([\d.]+)\s*,\s*([\d.]+)/g)) {
      const [, meshVar, key, linesChunk, w, h] = m;
      pushPlane(`text:${key}`, key, parseQuotedLines(linesChunk), Number(w), Number(h), meshVar, file);
    }
  }

  // Pattern C (declared): breakdown.ts heroProps with kind "text".
  // Centre = [x, y + height/2, z] (heroProps y is the base, as for every
  // other prop); facing +z rotated by rotY (default 0 = faces south).
  try {
    const bdPath = path.join(episodeDir, "breakdown.ts");
    if (fs.existsSync(bdPath)) {
      const bd = loadTsModule(bdPath);
      const props = [];
      for (const loc of bd.LOCATIONS || []) props.push(...(loc.heroProps || []));
      for (const b of bd.STORY_BEATS || bd.BEATS || []) props.push(...(b.heroProps || []));
      for (const p of props) {
        if (p.kind !== "text") continue;
        const w = p.widthM ?? p.w ?? (p.radius ? p.radius * 2 : 0.5);
        const h = p.heightM ?? p.height ?? 0.3;
        const th = typeof p.rotY === "number" ? p.rotY : 0;
        planes.push({
          id: `text:${p.id}`,
          key: p.id,
          lines: p.lines || (p.label ? [p.label] : []),
          w,
          h,
          center: [p.x, p.y + h / 2, p.z],
          normal: [Math.sin(th), 0, Math.cos(th)],
          rotY: th,
          source: "breakdown.ts:heroProps",
          declared: true,
        });
      }
    }
  } catch (e) {
    unresolved.push({ id: "(breakdown heroProps)", key: "", meshVar: "", source: "breakdown.ts", reason: `could not load breakdown.ts: ${e.message}` });
  }
  return { planes, unresolved, texVars: [...texVars.keys()] };
}

// ---- raffia-strand occluders (thin tubes, not in buildModel) ----
export function parseRaffiaStrands(episodeDir) {
  const resolveConst = makeConstResolver(episodeDir);
  const files = fs
    .readdirSync(episodeDir)
    .filter((x) => x.endsWith(".ts"))
    .map((f) => ({ file: f, txt: fs.readFileSync(path.join(episodeDir, f), "utf8") }));
  const strands = [];
  const unresolved = [];
  const consumed = []; // [start, end] char ranges of loop bodies (no double count)

  const strandBox = (id, center, rotYTotal, length, radius) => {
    const hw = radius + HELIX_R;
    const half = [length / 2, hw, hw];
    let mn = [Infinity, Infinity, Infinity];
    let mx = [-Infinity, -Infinity, -Infinity];
    for (const sx of [-1, 1])
      for (const sy of [-1, 1])
        for (const sz of [-1, 1]) {
          const c = rotY([sx * half[0], sy * half[1], sz * half[2]], rotYTotal);
          for (let a = 0; a < 3; a++) {
            mn[a] = Math.min(mn[a], center[a] + c[a]);
            mx[a] = Math.max(mx[a], center[a] + c[a]);
          }
        }
    return { id, kind: "raffia", min: mn, max: mx };
  };

  const parseOpts = (callTxt) => {
    const openIdx = callTxt.indexOf("{");
    const block = openIdx >= 0 ? balancedBlock(callTxt, openIdx) : null;
    const length = block ? Number((block.match(/length:\s*([\d.]+)/) || [])[1] ?? 0.36) : 0.36;
    const radius = block ? Number((block.match(/radius:\s*([\d.]+)/) || [])[1] ?? 0.0028) : 0.0028;
    return { length: Number.isFinite(length) ? length : 0.36, radius: Number.isFinite(radius) ? radius : 0.0028 };
  };

  const addStrand = (id, varName, opts, loopVars, source) => {
    const t = resolveWorldTransform(varName, files, resolveConst);
    // resolveWorldTransform cannot evaluate loop-var positions; retry
    // with the loop vars substituted for this one var.
    let pos = t ? t.pos : null;
    let th = t ? t.rotY : 0;
    if (!pos && loopVars) {
      for (const { txt } of files) {
        const pm = txt.match(new RegExp(`${varName}\\.position\\.set\\(`));
        if (!pm) continue;
        const args = parenArg(txt, pm.index + pm[0].length - 1);
        if (args !== null) {
          pos = parseVecArg(args, resolveConst, loopVars);
          if (pos) {
            const rm = txt.match(new RegExp(`${varName}\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
            if (rm) {
              try {
                th = evalNumExpr(rm[1].trim(), loopVars);
              } catch {
                th = 0;
              }
            }
            // Parent group (same walk as resolveWorldTransform, one level).
            const am = txt.match(new RegExp(`(\\w+)\\.add\\(\\s*${varName}\\s*\\)`));
            if (am) {
              const gpm = txt.match(new RegExp(`${am[1]}\\.position\\.set\\(`));
              if (gpm) {
                const gargs = parenArg(txt, gpm.index + gpm[0].length - 1);
                if (gargs !== null) {
                  const pp = parseVecArg(gargs, resolveConst, loopVars);
                  if (pp) {
                    const prm = txt.match(new RegExp(`${am[1]}\\.rotation\\.y\\s*=\\s*([^;\\n]+)`));
                    let pth = 0;
                    if (prm) {
                      try {
                        pth = evalNumExpr(prm[1].trim(), loopVars);
                      } catch {
                        pth = 0;
                      }
                    }
                    const r = rotY(pos, pth);
                    pos = [pp[0] + r[0], pp[1] + pos[1], pp[2] + r[2]];
                    th += pth;
                  }
                }
              }
            }
          }
          break;
        }
      }
    }
    if (!pos) {
      unresolved.push({ id, varName, source, reason: `no resolvable .position.set for '${varName}'` });
      return;
    }
    strands.push(strandBox(id, pos, th, opts.length, opts.radius));
  };

  for (const { file, txt } of files) {
    // Loop bodies first: for (let i = 0; i < N; i++) { ... createRaffiaStrand ... }
    for (const lm of txt.matchAll(/for\s*\(\s*let\s+(\w+)\s*=\s*0\s*;\s*\1\s*<\s*(\d+)\s*;\s*\1\+\+\s*\)\s*\{/g)) {
      const loopVar = lm[1];
      const n = Number(lm[2]);
      const openIdx = txt.indexOf("{", lm.index);
      const body = openIdx >= 0 ? balancedBlock(txt, openIdx) : null;
      if (!body) continue;
      consumed.push([lm.index, openIdx + body.length]);
      for (const cm of body.matchAll(/const\s+(\w+)\s*=\s*createRaffiaStrand\(/g)) {
        const varName = cm[1];
        const opts = parseOpts(body.slice(cm.index));
        for (let i = 0; i < n; i++) {
          addStrand(`raffia:${varName}:${i}`, varName, opts, { [loopVar]: i }, file);
        }
      }
    }
    // Direct calls outside loop bodies.
    for (const cm of txt.matchAll(/const\s+(\w+)\s*=\s*createRaffiaStrand\(/g)) {
      if (consumed.some(([a, b]) => cm.index >= a && cm.index < b)) continue;
      const varName = cm[1];
      const opts = parseOpts(txt.slice(cm.index));
      addStrand(`raffia:${varName}`, varName, opts, null, file);
    }
  }
  return { strands, unresolved };
}

// Sample points over a plane: 5x3 grid (spec's 4 corners + centre
// included). Returns [{ name, p }].
export function samplePlanePoints(plane) {
  const pts = [];
  const right = [Math.cos(plane.rotY), 0, -Math.sin(plane.rotY)]; // plane local +x in world
  const up = [0, 1, 0];
  for (let r = 0; r < GRID_YS.length; r++) {
    for (let c = 0; c < GRID_XS.length; c++) {
      const dx = (GRID_XS[c] * plane.w) / 2;
      const dy = (GRID_YS[r] * plane.h) / 2;
      pts.push({
        name: `${ROW_NAMES[r]}-${COL_NAMES[c]}`,
        p: [
          plane.center[0] + right[0] * dx + up[0] * dy,
          plane.center[1] + right[1] * dx + up[1] * dy,
          plane.center[2] + right[2] * dx + up[2] * dy,
        ],
      });
    }
  }
  return pts;
}

// Local perspective projector (same math as src/core/propContract.ts
// projectNdc: forward/right/up basis, tan(fov/2), aspect 9/16). Used
// only if the canonical module cannot be loaded.
function projectNdcLocal(pt, cam) {
  const fwd = norm3(sub3(cam.look, cam.pos));
  // right = norm(cross(fwd, up)), up = (0,1,0) -> (-fwd.z, 0, fwd.x)
  let right = norm3([-fwd[2], 0, fwd[0]]);
  if (len3(right) < 0.5) right = [1, 0, 0];
  // up = cross(right, fwd)
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  const d = sub3(pt, cam.pos);
  const dn = dot3(d, fwd);
  if (dn <= 0.001) return { x: 0, y: 0, inFront: false };
  const tanV = Math.tan((((cam.fov ?? 46) * 0.5) * Math.PI) / 180);
  const x = dot3(d, right) / (dn * tanV * ASPECT);
  const y = dot3(d, up) / (dn * tanV);
  return { x, y, inFront: true };
}

// ---------------------------------------------------------------- gate
export function runGate(storyPath, opts = {}) {
  const onlyShot = opts.shot ?? null;
  const verbose = !!opts.verbose;
  const findings = [];
  let failures = 0;
  let warnings = 0;
  const fail = (m, finding) => {
    failures++;
    console.error(`[FAIL] ${m}`);
    if (finding) findings.push({ ...finding, level: "FAIL" });
  };
  const warn = (m, finding) => {
    warnings++;
    console.log(`[WARN] ${m}`);
    if (finding) findings.push({ ...finding, level: "WARN" });
  };

  const absStory = path.resolve(storyPath);
  const episodeDir = path.dirname(absStory);
  const worldPath = path.join(episodeDir, "world.ts");

  // Cameras: the episode's own evaluator (qa_occlusion pattern).
  let storyMod = null;
  try {
    storyMod = loadTsModule(absStory);
  } catch (e) {
    warn(`[TEXT_OCCLUDED SKIP] cannot execute story.ts (${e.message}) — text-occlusion checks skipped, not passed.`);
    return { failures, warnings, findings, planes: [], strands: [], occluders: [], checked: 0, skipped: true };
  }
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : null;
  const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || null;
  if (!shots || !shotEval) {
    warn(`[TEXT_OCCLUDED SKIP] story.ts has no SHOTS + camera evaluator (shots=${shots ? shots.length : 0}) — checks skipped, not passed.`);
    return { failures, warnings, findings, planes: [], strands: [], occluders: [], checked: 0, skipped: true };
  }

  // Text planes + thin-strand occluders (world code, static parse).
  const { planes, unresolved: planesUnresolved } = parseTextPlanes(episodeDir);
  const { strands, unresolved: strandsUnresolved } = parseRaffiaStrands(episodeDir);
  for (const u of planesUnresolved) {
    warn(`[TEXT_PLANE_UNRESOLVED] text plane '${u.key || u.id}' (${u.source}) could not be located: ${u.reason} — not checked (pattern gap, not a pass).`);
  }
  for (const u of strandsUnresolved) {
    warn(`[TEXT_STRAND_UNRESOLVED] raffia strand '${u.varName}' (${u.source}) could not be located: ${u.reason} — its occlusion is not checked (pattern gap, not a pass).`);
  }
  if (planes.length === 0) {
    warn(`[TEXT_OCCLUDED SKIP] no 3D text planes found in ${path.relative(ROOT, episodeDir)} (no signBoardTex/makeLabel plane, no kind:"text" heroProp) — nothing to check.`);
  }

  // Occluders: buildModel() AABBs + parsed strands. The carrier box
  // (contains the plane centre) is exempted per plane, at check time.
  let modelBoxes = [];
  if (fs.existsSync(worldPath)) {
    try {
      modelBoxes = buildModel(worldPath).boxes || [];
    } catch (e) {
      warn(`[TEXT_OCCLUDED SKIP] buildModel(${path.basename(worldPath)}) threw (${e.message}) — only raffia strands are checked as occluders.`);
    }
  } else {
    warn(`[TEXT_OCCLUDED SKIP] no world.ts at ${worldPath} — only raffia strands are checked as occluders.`);
  }
  const occluders = [...modelBoxes, ...strands];

  // Projector: canonical projectNdc when loadable, local math otherwise.
  let projectNdc = null;
  try {
    const pc = loadTsModule(path.join(ROOT, "src/core/propContract.ts"));
    if (typeof pc.projectNdc === "function") projectNdc = pc.projectNdc;
  } catch { /* fall through to local */ }
  const project = (pt, cam) =>
    projectNdc ? projectNdc(pt, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT) : projectNdcLocal(pt, cam);

  // Plane -> location scope: nearest heroProp (breakdown LOCATIONS +
  // beat heroProps) within LOCATION_RADIUS. A plane with no heroProp
  // nearby is checked in every shot where it is in frame.
  const heroProps = [];
  try {
    const bd = loadTsModule(path.join(episodeDir, "breakdown.ts"));
    for (const loc of bd.LOCATIONS || []) {
      for (const p of loc.heroProps || []) heroProps.push({ ...p, locId: loc.id });
    }
    for (const b of bd.STORY_BEATS || bd.BEATS || []) {
      for (const p of b.heroProps || []) heroProps.push({ ...p, locId: b.locationId });
    }
  } catch { /* location scoping degrades to all-shots */ }
  for (const plane of planes) {
    let best = null;
    for (const p of heroProps) {
      if (typeof p.x !== "number") continue;
      const d = Math.hypot(p.x - plane.center[0], (p.y ?? 0) - plane.center[1], p.z - plane.center[2]);
      if ((!best || d < best.d) && d <= LOCATION_RADIUS) best = { d, locId: p.locId, propId: p.id };
    }
    plane.locationId = best ? best.locId : null;
    plane.nearestProp = best ? best.propId : null;
  }

  const pointInBoxExpanded = (p, b, eps) =>
    p[0] >= b.min[0] - eps && p[0] <= b.max[0] + eps &&
    p[1] >= b.min[1] - eps && p[1] <= b.max[1] + eps &&
    p[2] >= b.min[2] - eps && p[2] <= b.max[2] + eps;

  let checked = 0;
  for (const sh of shots) {
    if (onlyShot !== null && sh.id !== onlyShot) continue;
    const span = Math.max(1, sh.b - sh.a);
    for (const u of US) {
      const f = Math.round(sh.a + u * span);
      let cam = null;
      try {
        cam = shotEval(sh.id, f);
      } catch (e) {
        if (verbose) console.log(`[TEXT_OCCLUDED] shot ${sh.id} f${f}: evaluator threw (${e.message}) — sample skipped.`);
        continue;
      }
      if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) continue;
      for (const plane of planes) {
        if (plane.locationId && sh.scene && sh.scene !== plane.locationId) continue;
        // Backface: the plane's printed side faces away from the camera.
        if (dot3(plane.normal, sub3(cam.pos, plane.center)) <= 0) continue;
        const ndc = project(plane.center, cam);
        if (!ndc.inFront || Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1) continue; // not in frame
        checked++;
        const boxes = occluders.filter((b) => !pointInBoxExpanded(plane.center, b, CARRIER_EXPAND));
        const label = plane.lines.length > 0 ? plane.lines.join(" / ") : plane.key;
        for (const { name, p } of samplePlanePoints(plane)) {
          const hit = raycastToPoint(cam.pos, p, boxes);
          if (!hit) continue;
          fail(
            `[TEXT_OCCLUDED] Shot ${sh.id} (u=${u}, f=${f}): text '${label}' (${plane.id}, ${plane.w}x${plane.h} m at ${fmt(plane.center)}) is OCCLUDED — point ${name} ${fmt(p)}: ray from camera ${fmt(cam.pos)} hits '${hit.box.id}' (${hit.box.kind || "box"}) at t=${hit.t.toFixed(2)} m, ${(hit.targetT - hit.t).toFixed(2)} m before the label. Move the occluder off the label face or reframe the shot.`,
            { shot: sh.id, u, f, code: "TEXT_OCCLUDED", plane: plane.id, label, point: name, pointPos: p, occluder: hit.box.id, t: hit.t, targetT: hit.targetT },
          );
          break; // one FAIL per (plane, shot, u) — first blocked point wins
        }
      }
    }
  }
  if (verbose) {
    for (const plane of planes) {
      console.log(
        `[TEXT_OCCLUDED] plane ${plane.id} '${plane.lines.join(" / ") || plane.key}' ${plane.w}x${plane.h} m centre ${fmt(plane.center)} normal ${fmt(plane.normal)} loc=${plane.locationId ?? "(all shots)"} near=${plane.nearestProp ?? "-"} src=${plane.source}`,
      );
    }
    console.log(`[TEXT_OCCLUDED] occluders: ${modelBoxes.length} buildModel boxes + ${strands.length} raffia strands`);
  }
  return { failures, warnings, findings, planes, strands, occluders, checked, skipped: false };
}

// ---------------------------------------------------------------- CLI
export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();
  const storyArg = argv.find((a) => !a.startsWith("--"));
  const opt = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : null;
  };
  const storyPath = storyArg ? path.resolve(storyArg) : DEFAULT_STORY;
  if (!fs.existsSync(storyPath)) {
    console.error(`[TEXT_OCCLUDED] story not found: ${storyPath}`);
    return 2;
  }
  const res = runGate(storyPath, {
    shot: opt("--shot") ? Number(opt("--shot")) : null,
    verbose: argv.includes("--verbose"),
  });
  console.log(
    `[TEXT_OCCLUDED QA DONE] story=${path.relative(ROOT, storyPath)} planes=${res.planes.length} strands=${res.strands.length} occluders=${res.occluders.length} samples=${res.checked} warnings=${res.warnings} failures=${res.failures}`,
  );
  if (res.failures > 0) {
    console.error(`[TEXT_OCCLUDED QA FAIL] ${res.failures} text plane(s) occluded — fix world.ts / story.ts before cloud render.`);
    return 1;
  }
  return 0;
}

// ---------------------------------------------------------------- self-test
function makeTempDir() {
  const prefix = "qa-text-occluded-";
  const tryDir = (base) => {
    const d = fs.mkdtempSync(path.join(base, prefix));
    fs.writeFileSync(path.join(d, ".probe"), Buffer.alloc(65536, 0));
    fs.rmSync(path.join(d, ".probe"));
    return d;
  };
  try {
    return tryDir(os.tmpdir());
  } catch {
    const alt = path.join(ROOT, "..", "workspace", "scratch-p0");
    fs.mkdirSync(alt, { recursive: true });
    return tryDir(alt);
  }
}

function selfTest() {
  const state = { passes: 0, failures: 0 };
  const check = (name, cond, detail = "") => {
    console.log(`[SELF-TEST] ${cond ? "PASS" : "FAIL"} ${name}${cond ? "" : ` — ${detail}`}`);
    if (cond) state.passes++;
    else state.failures++;
  };
  const tmp = makeTempDir();
  try {
    // 1. rayBox: hit, miss, origin-inside is NOT a hit (qa_raycast_coverage semantics).
    const box = { min: [4, -1, -1], max: [6, 1, 1] };
    const hit = rayBox([0, 0, 0], [1, 0, 0], box);
    check("rayBox hits box straight ahead (t=4)", hit !== null && Math.abs(hit.t - 4) < 1e-9, JSON.stringify(hit));
    check("rayBox misses off-axis ray", rayBox([0, 0, 0], [0, 1, 0], box) === null);
    check("rayBox origin inside box is NOT a hit", rayBox([5, 0, 0], [1, 0, 0], box) === null);
    // 2. raycastToPoint: nearer box blocks, box behind the target does not.
    const r1 = raycastToPoint([0, 0, 0], [10, 0, 0], [box]);
    check("raycastToPoint blocks when box is before the target", r1 !== null && Math.abs(r1.t - 4) < 1e-9, JSON.stringify(r1));
    check(
      "raycastToPoint clear when box is behind the target",
      raycastToPoint([0, 0, 0], [10, 0, 0], [{ min: [12, -1, -1], max: [14, 1, 1] }]) === null,
    );

    // 3. Synthetic R2-3 fixture: faithful miniature of the v2 bungkus
    // (kraft box + 3 raffia strands + "BUAT PAK RT" paper on the south
    // face) + a cutaway makeLabel plane. S1 uses the PRE-FIX camera
    // (offset [0.1, 0.35, 1.4], fov 40); S32 the cutaway orbit.
    const fx = path.join(tmp, "fixture");
    fs.mkdirSync(fx, { recursive: true });
    const writeFixture = (strandLength) => {
      fs.writeFileSync(
        path.join(fx, "breakdown.ts"),
        `export const BUNGKUS_POS: [number, number, number] = [-2.5, 0.15, -6.3];\n` +
          `export const PAPAN_SUBUH_POS: [number, number, number] = [1.0, 1.2, -2.5];\n` +
          `export const LOCATIONS = [\n` +
          `  { id: "jalan_gelap", heroProps: [{ id: "bungkus_kurma", x: -2.5, y: 0.15, z: -6.3, radius: 0.18, height: 0.25 }] },\n` +
          `  { id: "cutaway_subuh", heroProps: [{ id: "papan_subuh", x: 1.0, y: 1.2, z: -2.5, radius: 0.8, height: 1.2 }] },\n` +
          `];\n`,
      );
      fs.writeFileSync(
        path.join(fx, "story.ts"),
        `export const BUDI_POS: [number, number, number] = [-2.5, 0.15, -6.3];\n` +
          `export const SHOTS = [\n` +
          `  { id: 1, a: 0, b: 45, scene: "jalan_gelap" },\n` +
          `  { id: 32, a: 100, b: 160, scene: "cutaway_subuh" },\n` +
          `];\n` +
          `export function cameraFor(id, f) {\n` +
          `  if (id === 1) return { pos: [-2.4, 0.5, -4.9], look: [-2.5, 0.15, -6.3], fov: 40 };\n` +
          `  if (id === 32) return { pos: [1.0, 1.6, 0.2], look: [1.0, 1.2, -2.5], fov: 40 };\n` +
          `  return null;\n` +
          `}\n`,
      );
      fs.writeFileSync(
        path.join(fx, "world.ts"),
        `// Fixture world (text only — buildModel regex-parses it, never executes it).\n` +
          `const bungkus = { position: { set() {} }, add() {} };\n` +
          `// bungkus group at BUNGKUS_POS; kraft box + dates omitted (behind the label).\n` +
          `for (let i = 0; i < 3; i++) {\n` +
          `  const strand = createRaffiaStrand({ key: \`raffia_v2_\${i}\`, length: ${strandLength}, radius: 0.014, colors: ["#c0392b", "#f1c40f", "#27ae60"] });\n` +
          `  strand.position.set((i - 1) * 0.05, 0.125, 0);\n` +
          `  strand.rotation.y = Math.PI / 2;\n` +
          `  bungkus.add(strand);\n` +
          `}\n` +
          `const paperTex = signBoardTex("rgsv2_buat_pak_rt", ["BUAT PAK RT"], { style: "poster_kertas", bg: "#f5efdc", textCol: "#2e2a26", fontSize: 64, w: 256, h: 128 });\n` +
          `const paper = new THREE.Mesh(\n` +
          `  new THREE.PlaneGeometry(0.26, 0.14),\n` +
          `  new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.9 }),\n` +
          `);\n` +
          `paper.position.set(0, 0.06, 0.128);\n` +
          `bungkus.add(paper);\n` +
          `bungkus.position.set(BUNGKUS_POS[0], BUNGKUS_POS[1], BUNGKUS_POS[2]);\n`,
      );
      fs.writeFileSync(
        path.join(fx, "cutaway.ts"),
        `function makeLabel(key, lines, style, w, h, opts = {}) {\n` +
          `  const tex = signBoardTex(key, lines, { w: 1024, h: 640, style });\n` +
          `  const material = { map: tex };\n` +
          `  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material);\n` +
          `  return m;\n` +
          `}\n` +
          `const group = { position: { set() {} }, add() {} };\n` +
          `group.position.set(PAPAN_SUBUH_POS[0], PAPAN_SUBUH_POS[1], PAPAN_SUBUH_POS[2]);\n` +
          `const judulLabel = makeLabel("subuh_judul_v2", ["DALAM JAMINAN ALLAH"], "poster_kertas", 1.05, 0.24, { fontSize: 56 });\n` +
          `judulLabel.position.set(0, 0.45, 0.06);\n` +
          `group.add(judulLabel);\n`,
      );
    };

    // 3a. Pre-fix strands (0.37 m): the R2-3 defect MUST FAIL [TEXT_OCCLUDED] on S1.
    writeFixture(0.37);
    const pre = runGate(path.join(fx, "story.ts"), { verbose: false });
    const preFail = pre.findings.filter((x) => x.level === "FAIL" && x.code === "TEXT_OCCLUDED");
    check(
      "fixture pre-fix (strands 0.37) FAILs [TEXT_OCCLUDED] on S1",
      preFail.length > 0 && preFail.every((x) => x.shot === 1),
      JSON.stringify(preFail.map((x) => ({ shot: x.shot, plane: x.plane, point: x.point, occluder: x.occluder }))),
    );
    check(
      "fixture pre-fix failure names the raffia occluder + the BUAT PAK RT label",
      preFail.some((x) => /raffia/.test(x.occluder) && /BUAT PAK RT/.test(x.label)),
      JSON.stringify(preFail.map((x) => ({ label: x.label, occluder: x.occluder }))),
    );
    check(
      "fixture pre-fix: cutaway label (S32) is NOT flagged",
      preFail.every((x) => x.shot !== 32),
      JSON.stringify(preFail.map((x) => x.shot)),
    );
    check(
      "fixture parses 2 text planes (paper + cutaway label) and 3 strands",
      pre.planes.length === 2 && pre.strands.length === 3,
      `planes=${pre.planes.map((p) => p.id).join(",")} strands=${pre.strands.length}`,
    );

    // 3b. Fixed strands (0.24 m): same fixture MUST PASS.
    writeFixture(0.24);
    const fixed = runGate(path.join(fx, "story.ts"), { verbose: false });
    check(
      "fixture fixed (strands 0.24) PASSES with zero FAILs",
      fixed.failures === 0 && fixed.findings.filter((x) => x.level === "FAIL").length === 0,
      JSON.stringify(fixed.findings.filter((x) => x.level === "FAIL")),
    );

    // 4. Real-tree assertions (working tree = post-fix-round-2 HEAD).
    if (!fs.existsSync(DEFAULT_STORY)) {
      console.log("[SELF-TEST] real-tree assertions skipped: v2 story.ts not present.");
    } else {
      const res = runGate(DEFAULT_STORY, { verbose: false });
      check(
        "HEAD v2: zero [TEXT_OCCLUDED] FAILs",
        res.failures === 0,
        JSON.stringify(res.findings.filter((x) => x.level === "FAIL").slice(0, 3)),
      );
      const paperPlane = res.planes.find((p) => p.key === "rgsv2_buat_pak_rt");
      check(
        "HEAD v2: paper label 'BUAT PAK RT' found at the bungkus",
        !!paperPlane && Math.abs(paperPlane.center[0] + 2.5) < 0.01 && Math.abs(paperPlane.center[2] + 6.172) < 0.01,
        JSON.stringify(paperPlane),
      );
      check(
        "HEAD v2: 3 cutaway labels found (judul/kata/atribusi)",
        res.planes.filter((p) => p.key.startsWith("subuh_")).length === 3,
        JSON.stringify(res.planes.map((p) => p.key)),
      );
      check(
        "HEAD v2: 3 bungkus raffia strands parsed (length 0.24) + the sandal lash",
        res.strands.filter((s) => s.id.startsWith("raffia:strand:")).length === 3 && res.strands.length >= 3,
        JSON.stringify(res.strands.map((s) => s.id)),
      );
      check("HEAD v2: S1 label samples were actually checked", res.checked > 0, `checked=${res.checked}`);
      // 5. Real pre-fix tree (only when the sparse scratch extract exists).
      const prefixStory = path.join(process.env.HOME || "~", "workspace/scratch-workflow/r2-prefix/src/series/rombongan-gelap-subuh-v2/story.ts");
      if (fs.existsSync(prefixStory)) {
        const preReal = runGate(prefixStory, { verbose: false });
        const f = preReal.findings.filter((x) => x.level === "FAIL" && x.code === "TEXT_OCCLUDED" && x.shot === 1);
        check(
          "real pre-fix tree (3198a5a): S1 FAILs [TEXT_OCCLUDED] on the label",
          f.length > 0 && f.some((x) => /raffia/.test(x.occluder) && /BUAT PAK RT/.test(x.label)),
          JSON.stringify(f.map((x) => ({ plane: x.plane, point: x.point, occluder: x.occluder }))),
        );
      } else {
        console.log("[SELF-TEST] real pre-fix tree proof skipped: scratch-workflow/r2-prefix not present.");
      }
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  console.log(`[SELF-TEST] passes=${state.passes} failures=${state.failures}`);
  return state.failures > 0 ? 1 : 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
