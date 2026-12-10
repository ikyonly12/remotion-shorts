#!/usr/bin/env node
/**
 * [WALL_COVERAGE] — bare-wall gate (N-2, preflight-perfect spec §3.4).
 *
 * A wall that fills the frame with bare cream plaster is a framing defect
 * (R1-17: S4 `no_bare_side_wall`, ~40% of frame), not a texture problem.
 * This gate measures it geometrically, before any render:
 *
 *   1. Cameras: the REAL rendered cameras, by executing the episode's own
 *      `story.ts` camera evaluator (`cameraFor` / `cameraForShot` /
 *      `cameraAt` / `camAt` / `baseCameraAt`), exactly like
 *      `qa_occlusion.mjs`. Each shot is sampled at u = 0 / 0.25 / 0.5 /
 *      0.75 / 1 so a moving camera is caught at its worst frame.
 *   2. Walls: (a) house boxes from `buildModel()` (`qa_geometry.mjs` —
 *      the real `createVillageStreet` replay), and (b) custom walls built
 *      in `world.ts` with the local `box(w,h,d,mat,x,y,z)` helper
 *      (the door-set walls that R1-17 is actually about are NOT in
 *      `buildModel()` — E-3 has not landed yet — so the gate parses them
 *      out of `world.ts` text, composing ancestor group transforms the
 *      same way `qa_geometry.mjs:resolveMeshWorldPos` does).
 *   3. Raycast: a 7 x 11 ray grid across the 9:16 frame (the
 *      `qa_occlusion.mjs` pattern) is intersected with every box by the
 *      slab method; the nearest hit classifies the ray. A ray counts as
 *      BARE when its nearest hit is a wall face with no dressing:
 *        - `buildModel()` house FRONT faces (detailed facade) and
 *          DRESSED faces (`sideDetail`) are inherently dressed;
 *        - SIDE / BACK faces and custom `box()` walls are bare UNLESS a
 *          dressing item's surface is within 0.5 m of the hit point
 *          (point-to-AABB distance — a tall door's half-diagonal must
 *          NOT dress the wall a metre above it);
 *        - dressing = poster / signboard / artwork ONLY (registry read
 *          from `world.ts`: items in a group named dressing/hias,
 *          or named /poster|sign|artwork|plakat|spanduk/, or a
 *          `PlaneGeometry` plane near a wall, or a `sign:` box from
 *          `buildModel()`). Doors, windows, steps and props are
 *          ARCHITECTURE, not dressing: R1 called S4's wall ~40% bare
 *          DESPITE the door + lit window, so those occlude only their
 *          own footprint and never halo-dress the cream around them.
 *        - rays that hit the look-point subject's card first are
 *          COVERED, not bare. The card is pose-aware — 0.55 m wide,
 *          from ~1.05 m below the head to just above it — NOT
 *          `qa_occlusion`'s 0.9 x 1.9 m standing card, which over-covers
 *          a kneeling subject (S4 Budi, head 0.95 m) and would mask the
 *          very wall this gate measures.
 *   4. Verdict: a shot FAILs `[BARE_WALL_COVERS_FRAME]` when its WORST
 *      sample exceeds 25% bare rays.
 *
 * CALIBRATION (rombongan-gelap-subuh-v2, shot 4, 7x11 grid):
 *   tree 4e247bf (R1, no wall dressing): worst sample 27% -> FAIL
 *     (S9 30% also FAILs — same door-set wall, second angle).
 *   tree HEAD (R2, poster + caping added): worst sample 13% -> PASS;
 *     whole episode worst is S1 21% -> PASS.
 *   The spec's pixel estimates (R1 ~40%, R2 ~12-16%) run higher because
 *   a pixel count does not model the subject card or the door/window
 *   occluders; the gate's ordering and threshold crossing match.
 *
 * [VERIFY_NO_SKIP] — an unmodelled wall is never a silent pass:
 *   - a street `buildModel()` cannot replay, or a street declared but
 *     replaying to zero houses, is exit 3 SKIP
 *     `[WALL_COVERAGE_MODEL_EMPTY]` (fail-closed);
 *   - `box()` calls the parser cannot resolve (non-literal args or an
 *     unresolvable ancestor transform) are counted and reported as
 *     `[WALL_COVERAGE_UNKNOWN]`; wall-sized ones are listed so the
 *     episode author can make them literal;
 *   - no camera samples at all (evaluator + static fallback both empty)
 *     is exit 3 SKIP, never PASS;
 *   - an episode with no wall model at all (no street, no custom
 *     walls) is exit 3 SKIP.
 * Exit codes: 0 PASS, 1 FAIL, 2 usage error, 3 SKIP (model incomplete).
 *
 * KNOWN LIMITS (honest): (a) wall faces are AABBs — a curved or
 * diagonal wall is approximated by its box; (b) dressing is admitted by
 * name/group/proximity heuristics — an unnamed poster far from any
 * parsed wall is missed (reported as unknown only if its `box()` call
 * itself is unparsable, otherwise it is silently absent — name your
 * dressing groups dressing/hias); (c) the subject card is a
 * billboard, not the drawn actor — a wide two-shot's second actor is
 * not modelled; (d) held props / 2D canvas dressing are invisible to
 * this gate (same limit as every static gate).
 *
 * Usage:
 *   node scripts/qa_wall_coverage.mjs <story.ts path> [--world <world.ts path>] [--shot <id>] [--verbose]
 *   node scripts/qa_wall_coverage.mjs --self-test
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { buildModel } from "./qa_geometry.mjs";
import { loadTs, installDomCanvasStub } from "./lib/load_ts.mjs";

installDomCanvasStub();

// ---- thresholds (calibrated; see header) ----
const FAIL_BARE = 0.25; // >25% of frame rays on bare wall -> FAIL
const DRESS_RADIUS = 0.5; // dressing surface within 0.5 m of the hit point
const GRID_NX = 7; // rays across (portrait width)
const GRID_NY = 11; // rays down (portrait height)
const ASPECT = 9 / 16;

// ---- tiny vec helpers (qa_occlusion.mjs pattern) ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => {
  const l = len(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/** Analytic ray vs AABB (slab method); returns {t, normal, box} or null. */
function rayBox(origin, dir, box) {
  let tMin = -Infinity;
  let tMax = Infinity;
  let entryAxis = -1;
  let entrySign = 0;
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
    let sign = -1;
    if (t1 > t2) {
      [t1, t2] = [t2, t1];
      sign = 1;
    }
    if (t1 > tMin) {
      tMin = t1;
      entryAxis = a;
      entrySign = sign;
    }
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  if (tMax < 0 || tMin < 0) return null; // behind the camera / origin inside
  const n = [0, 0, 0];
  n[entryAxis] = entrySign;
  return { t: tMin, normal: n, box };
}

/** Camera-facing vertical card hit test (qa_occlusion.mjs pattern). */
function billboardHitT(origin, dir, cx, cz, halfW, halfH, cy) {
  const c = [cx, cy, cz];
  const n = norm(sub(origin, c));
  const u = norm(cross([0, 1, 0], n));
  if (len(u) < 0.5) return null;
  const v = cross(n, u);
  const dn = dot(dir, n);
  if (Math.abs(dn) < 1e-9) return null;
  const t = dot(sub(c, origin), n) / dn;
  if (t <= 0.05) return null;
  const p = [origin[0] + dir[0] * t, origin[1] + dir[1] * t, origin[2] + dir[2] * t];
  const rel = sub(p, c);
  if (Math.abs(dot(rel, u)) > halfW || Math.abs(dot(rel, v)) > halfH) return null;
  return t;
}

/** 3D distance from a point to an AABB (0 when inside). */
function distPointBox(p, box) {
  const dx = Math.max(box.min[0] - p[0], 0, p[0] - box.max[0]);
  const dy = Math.max(box.min[1] - p[1], 0, p[1] - box.max[1]);
  const dz = Math.max(box.min[2] - p[2], 0, p[2] - box.max[2]);
  return Math.hypot(dx, dy, dz);
}

// ---- literal parsing helpers ----
function balancedFrom(txt, openIdx) {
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
function splitTop(s) {
  const out = [];
  let depth = 0;
  let cur = "";
  for (const ch of s) {
    if ("([{".includes(ch)) depth++;
    if (")]}".includes(ch)) depth--;
    if (ch === "," && depth === 0) {
      out.push(cur);
      cur = "";
    } else cur += ch;
  }
  out.push(cur);
  return out.map((x) => x.trim());
}
function numLit(s) {
  const t = s.trim();
  return /^-?[\d.]+([eE][-+]?\d+)?$/.test(t) ? Number(t) : null;
}
function resolveConstPos(worldDir, name) {
  // Consts live in breakdown.ts (hero bases) or story.ts (door/actor
  // positions) — search both, then world.ts itself.
  for (const f of ["breakdown.ts", "story.ts", "world.ts"]) {
    const p = path.join(worldDir, f);
    if (!fs.existsSync(p)) continue;
    const bTxt = fs.readFileSync(p, "utf8");
    const m =
      bTxt.match(new RegExp(`export const ${name}[^=]*=\\s*\\[\\s*([^\\]]+)\\]`)) ||
      bTxt.match(new RegExp(`const ${name}[^=]*=\\s*\\[\\s*([^\\]]+)\\]`));
    if (!m) continue;
    const v = m[1].split(",").slice(0, 3).map((x) => Number(x.trim()));
    if (!v.some((x) => Number.isNaN(x))) return v;
  }
  return null;
}
function parseVecArg(arg, worldDir) {
  const t = arg.trim();
  if (t.startsWith("...")) return resolveConstPos(worldDir, t.slice(3).trim());
  const parts = t.split(",").slice(0, 3);
  const out = [];
  for (const p of parts) {
    const pt = p.trim();
    const comp = pt.match(/^([A-Z][A-Z0-9_]*)\[(\d+)\]$/);
    if (comp) {
      const base = resolveConstPos(worldDir, comp[1]);
      if (!base) return null;
      out.push(base[Number(comp[2])]);
      continue;
    }
    const n = Number(pt);
    if (Number.isNaN(n)) return null;
    out.push(n);
  }
  return out.length === 3 ? out : null;
}
function parseRotY(s) {
  const t = s.trim();
  if (/^-?[\d.]+$/.test(t)) return Number(t);
  const m = t.match(/^(-?)\s*Math\.PI(?:\s*\/\s*([\d.]+))?$/);
  if (m) return (m[1] === "-" ? -1 : 1) * (Math.PI / (m[2] ? Number(m[2]) : 1));
  const m2 = t.match(/^(-?)\s*([\d.]+)\s*\*\s*Math\.PI$/);
  if (m2) return (m2[1] === "-" ? -1 : 1) * Number(m2[2]) * Math.PI;
  return null;
}

// ---- wall model: buildModel() + world.ts box() / mesh parsing ----
// Dressing registry: poster / signboard / artwork ONLY (see header).
const DRESSING_RE = /dressing|hias|poster|artwork|plakat|sign|spanduk|painting|frame/i;

export function buildWallModel(worldPath) {
  const worldTxt = fs.readFileSync(worldPath, "utf8");
  const worldDir = path.dirname(path.resolve(worldPath));
  const skipped = []; // unresolvable WALL-sized box() calls — reported, never silent
  let skippedSmall = 0; // unresolvable small boxes (props, not walls)
  const notes = [];
  // Only a wall-sized box can hide a bare wall (a false PASS). Small
  // props are occluders/dressing: missing one can only RAISE the bare
  // fraction (fail-safe direction), so they are counted, not warned.

  // Group transforms + parent relations + group names.
  const groupPos = new Map();
  const groupRotY = new Map();
  const groupName = new Map();
  const parentOf = new Map();
  for (const m of worldTxt.matchAll(/(\w+)\.position\.set\(\s*([^)]+)\)/g)) {
    groupPos.set(m[1], parseVecArg(m[2], worldDir));
  }
  for (const m of worldTxt.matchAll(/(\w+)\.rotation\.y\s*=\s*([^;\n]+)/g)) {
    groupRotY.set(m[1], parseRotY(m[2]));
  }
  for (const m of worldTxt.matchAll(/(\w+)\.name\s*=\s*"([^"]+)"/g)) groupName.set(m[1], m[2]);
  for (const m of worldTxt.matchAll(/(\w+)\.add\(\s*(\w+)\s*\)/g)) {
    if (!parentOf.has(m[2])) parentOf.set(m[2], m[1]);
  }
  const inDressingGroup = (varName) => {
    let cur = varName;
    for (let depth = 0; depth < 5; depth++) {
      if (cur && groupName.has(cur) && DRESSING_RE.test(groupName.get(cur))) return true;
      const parent = cur ? parentOf.get(cur) : undefined;
      if (!parent) return false;
      cur = parent;
    }
    return false;
  };
  // Apply one group's transform to a point cloud (corners of a local box).
  const xformPts = (pts, varName) => {
    let cur = varName;
    let out = pts;
    for (let depth = 0; depth < 5; depth++) {
      const pPos = groupPos.get(cur);
      const rotY = groupRotY.get(cur) ?? 0;
      if (pPos === undefined && rotY === 0) {
        // Untransformed group — keep walking up.
      } else {
        if (pPos === null || rotY === null) return null;
        const p = pPos ?? [0, 0, 0];
        const c = Math.cos(rotY);
        const s = Math.sin(rotY);
        out = out.map(([px, py, pz]) => [p[0] + px * c + pz * s, p[1] + py, p[2] - px * s + pz * c]);
      }
      const parent = parentOf.get(cur);
      if (!parent) break;
      cur = parent;
    }
    return out;
  };
  const cornersOf = (min, max) => {
    const pts = [];
    for (const x of [min[0], max[0]])
      for (const y of [min[1], max[1]])
        for (const z of [min[2], max[2]]) pts.push([x, y, z]);
    return pts;
  };
  const boundsOf = (pts) => ({
    min: [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.min(...pts.map((p) => p[2]))],
    max: [Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[2]))],
  });

  // ---- buildModel() boxes (real street replay) ----
  const model = buildModel(worldPath);
  const modelWalls = model.boxes.filter((b) => b.kind === "house");
  for (const e of model.errors) notes.push(`buildModel: ${e}`);
  const occluders = model.boxes.map((b) => ({ ...b, src: "model" }));

  // ---- custom box() calls ----
  const customBoxes = [];
  const boxCallRe = /\bbox\(/g;
  let bm;
  while ((bm = boxCallRe.exec(worldTxt)) !== null) {
    const openIdx = worldTxt.indexOf("(", bm.index);
    const argsTxt = balancedFrom(worldTxt, openIdx);
    if (argsTxt === null) {
      skipped.push(`box() at offset ${bm.index}: unbalanced parens`);
      continue;
    }
    const args = splitTop(argsTxt);
    if (args.length < 7) continue; // the helper's own definition, etc.
    const w = numLit(args[0]);
    const h = numLit(args[1]);
    const d = numLit(args[2]);
    const x = numLit(args[4]);
    const y = numLit(args[5]);
    const z = numLit(args[6]);
    if ([w, h, d, x, y, z].some((v) => v === null)) {
      // Loops / computed positions (e.g. door panels, fence slats) are
      // small by construction; wall-sized literal dims are the ones
      // that matter — list those as unknown instead of dropping them.
      const dims = [w, h, d];
      if (dims.every((v) => v !== null) && Math.min(...dims) <= 0.25 && h >= 1.5) {
        const sorted = [...dims].sort((a, b) => b - a);
        if (sorted[0] * sorted[1] >= 0.8) {
          skipped.push(`box() at offset ${bm.index}: wall-sized (${w}x${h}x${d}) but non-literal position — make it literal so the gate can model it`);
        } else skippedSmall++;
      } else skippedSmall++;
      continue;
    }
    const matIdent = args[3].trim();
    let owner = null;
    let varName = null;
    const before = worldTxt.slice(Math.max(0, bm.index - 120), bm.index);
    const inlineM = before.match(/(\w+)\.add\(\s*$/);
    if (inlineM) owner = inlineM[1];
    else {
      const assignM = worldTxt.slice(Math.max(0, bm.index - 80), bm.index).match(/const\s+(\w+)\s*=\s*$/);
      if (assignM) {
        varName = assignM[1];
        owner = parentOf.get(assignM[1]) ?? null;
      }
    }
    let min = [x - w / 2, y - h / 2, z - d / 2];
    let max = [x + w / 2, y + h / 2, z + d / 2];
    if (owner) {
      const pts = xformPts(cornersOf(min, max), owner);
      if (!pts) {
        // Wall-sized only: a small prop's absence cannot hide a wall.
        const size0 = [w, h, d];
        const thin0 = Math.min(...size0);
        const sorted0 = [...size0].sort((a, b) => b - a);
        if (thin0 <= 0.25 && h >= 1.5 && sorted0[0] * sorted0[1] >= 0.8) {
          skipped.push(`box() at offset ${bm.index} (${w}x${h}x${d} in group '${owner}'): ancestor transform is not literal — make it literal so the gate can model it`);
        } else skippedSmall++;
        continue;
      }
      ({ min, max } = boundsOf(pts));
    }
    const size = [max[0] - min[0], max[1] - min[1], max[2] - min[2]];
    const thin = Math.min(...size);
    const sorted = [...size].sort((a, b) => b - a);
    const largeFace = sorted[0] * sorted[1];
    // Dressing signals win over the geometry wall rule: a big poster
    // frame (1.2 x 1.6 m, thin) is dressing, not a wall.
    const dressingNamed = inDressingGroup(owner) || DRESSING_RE.test(varName ?? "") || DRESSING_RE.test(matIdent);
    let kind;
    if (size[1] < 0.1) kind = "floor";
    else if (dressingNamed) kind = "detail";
    else if (/wall/i.test(matIdent)) kind = "wall";
    else if (/door|win/i.test(matIdent)) kind = "detail";
    else if (thin <= 0.25 && size[1] >= 1.5 && largeFace >= 0.8) kind = "wall";
    else kind = "other";
    const rec = { id: `box@${bm.index}(${matIdent.slice(0, 18)})`, kind, min, max, mat: matIdent, owner, varName };
    customBoxes.push(rec);
    occluders.push({ ...rec, src: "custom", wallKind: kind, kind: kind === "wall" ? "house" : "prop", frontNormal: null, dressedNormals: [] });
  }
  const walls = customBoxes.filter((b) => b.kind === "wall");
  const allWalls = [...walls, ...modelWalls];

  // ---- mesh literals (poster planes, caping cones, ...) ----
  const meshLits = [];
  const meshRe = /const\s+(\w+)\s*=\s*new THREE\.Mesh\(\s*new THREE\.(PlaneGeometry|ConeGeometry|CylinderGeometry|SphereGeometry)\(\s*([^)]*)\)/g;
  let mm;
  while ((mm = meshRe.exec(worldTxt)) !== null) {
    const varName = mm[1];
    const geoKind = mm[2];
    const geoArgs = mm[3].split(",").map((x) => Number(x.trim()));
    const posM = worldTxt.slice(mm.index, mm.index + 1500).match(new RegExp(`${varName}\\.position\\.set\\(\\s*([^)]+)\\)`));
    if (!posM) continue;
    const localPos = parseVecArg(posM[1], worldDir);
    if (!localPos) continue;
    // Compose the ancestor chain (same walk as xformPts, point version).
    let pos = [...localPos];
    let cur = varName;
    let ok = true;
    for (let depth = 0; depth < 5; depth++) {
      const parent = parentOf.get(cur);
      if (!parent) break;
      const pPos = groupPos.get(parent);
      const rotY = groupRotY.get(parent) ?? 0;
      if (pPos === undefined && rotY === 0) {
        cur = parent;
        continue;
      }
      if (pPos === null || rotY === null) {
        ok = false;
        break;
      }
      const p = pPos ?? [0, 0, 0];
      const c = Math.cos(rotY);
      const s = Math.sin(rotY);
      pos = [p[0] + pos[0] * c + pos[2] * s, p[1] + pos[1], p[2] - pos[0] * s + pos[2] * c];
      cur = parent;
    }
    if (!ok) continue;
    let half = [0.1, 0.1, 0.1];
    if (geoKind === "PlaneGeometry" && geoArgs.length >= 2) half = [geoArgs[0] / 2, geoArgs[1] / 2, 0.02];
    else if (geoKind === "ConeGeometry" && geoArgs.length >= 2) half = [geoArgs[0], geoArgs[1] / 2, geoArgs[0]];
    else if (geoKind === "CylinderGeometry" && geoArgs.length >= 3) half = [Math.max(geoArgs[0], geoArgs[1]), geoArgs[2] / 2, Math.max(geoArgs[0], geoArgs[1])];
    else if (geoKind === "SphereGeometry" && geoArgs.length >= 1) half = [geoArgs[0], geoArgs[0], geoArgs[0]];
    meshLits.push({ id: `mesh:${varName}`, kind: geoKind, center: pos, half, varName });
  }

  // ---- dressing registry (poster / signboard / artwork only) ----
  const dressing = [];
  const nearWall = (p) => allWalls.some((w) => distPointBox(p, w) <= 0.6);
  for (const d of customBoxes.filter((b) => b.kind !== "wall" && b.kind !== "floor")) {
    const c = [(d.min[0] + d.max[0]) / 2, (d.min[1] + d.max[1]) / 2, (d.min[2] + d.max[2]) / 2];
    const maxDim = Math.max(d.max[0] - d.min[0], d.max[1] - d.min[1], d.max[2] - d.min[2]);
    const named = DRESSING_RE.test(d.varName ?? "") || DRESSING_RE.test(d.mat);
    if (maxDim <= 1.5 && (inDressingGroup(d.owner) || (named && nearWall(c)))) {
      dressing.push({ id: d.id, min: d.min, max: d.max });
    }
  }
  for (const m of meshLits) {
    const maxDim = Math.max(m.half[0], m.half[1], m.half[2]) * 2;
    const named = DRESSING_RE.test(m.varName) || m.kind === "PlaneGeometry";
    if (maxDim <= 1.5 && (inDressingGroup(m.varName) || (named && nearWall(m.center)))) {
      dressing.push({
        id: m.id,
        min: [m.center[0] - m.half[0], m.center[1] - m.half[1], m.center[2] - m.half[2]],
        max: [m.center[0] + m.half[0], m.center[1] + m.half[1], m.center[2] + m.half[2]],
      });
    }
  }
  for (const b of model.boxes.filter((x) => x.id.startsWith("sign:"))) {
    dressing.push({ id: b.id, min: b.min, max: b.max });
  }

  const modelIncomplete = model.hasStreetCall && (model.unreplayable.length > 0 || model.houseGroups === 0);
  for (const reason of model.unreplayable) notes.push(`buildModel unreplayable: ${reason}`);
  if (model.hasStreetCall && model.houseGroups === 0) {
    notes.push("buildModel: street declared but replay produced ZERO house groups");
  }
  return { occluders, dressing, walls: allWalls, customWalls: walls, modelWalls, skipped, skippedSmall, notes, modelIncomplete, hasStreetCall: model.hasStreetCall };
}

// ---- camera sampling: execute the story's own evaluator ----
function sampleCameras(storyPath, onlyShot) {
  const storyTxt = fs.readFileSync(storyPath, "utf8");
  try {
    const m = loadTs(storyPath);
    const shots = Array.isArray(m.SHOTS) ? m.SHOTS : null;
    const shotEval = m.cameraFor || m.cameraForShot || m.cameraAt || m.camAt || m.baseCameraAt || null;
    if (shots && shotEval) {
      const out = [];
      for (const s of shots) {
        if (onlyShot !== null && s.id !== onlyShot) continue;
        const span = Math.max(1, s.b - s.a);
        const frames = [...new Set([s.a, s.a + Math.floor(span * 0.25), Math.floor((s.a + s.b) / 2), s.a + Math.floor(span * 0.75), Math.max(s.a, s.b - 1)])];
        for (const f of frames) {
          try {
            const c = shotEval(s.id, f);
            if (c && Array.isArray(c.pos) && Array.isArray(c.look)) {
              out.push({ shot: s.id, frame: f, pos: c.pos.slice(0, 3), look: c.look.slice(0, 3), fov: c.fov ?? 46 });
            }
          } catch (e) {
            console.warn(`[WALL_COVERAGE WARN] shot ${s.id} f${f}: evaluator threw (${e.message}) — sample skipped.`);
          }
        }
      }
      if (out.length > 0) return { samples: out, source: "executed story.ts evaluator" };
    }
  } catch (e) {
    console.warn(`[WALL_COVERAGE WARN] Could not execute story.ts evaluator (${e.message}) — falling back to static camera parse.`);
  }
  // Fallback: static pos:/look: pairs in story order, shot ids 1..n.
  const pairs = [...storyTxt.matchAll(/pos:\s*\[([^\]]+)\][\s\S]{0,200}?look:\s*\[([^\]]+)\](?:[\s\S]{0,120}?fov:\s*([\d.]+))?/g)];
  if (pairs.length > 0) {
    return {
      samples: pairs.map((m, i) => ({
        shot: i + 1,
        frame: -1,
        pos: m[1].split(",").slice(0, 3).map((x) => Number(x.trim())),
        look: m[2].split(",").slice(0, 3).map((x) => Number(x.trim())),
        fov: m[3] ? Number(m[3]) : 46,
      })),
      source: "static story.ts pos/look parse",
    };
  }
  return { samples: [], source: "none" };
}

// ---- one camera sample: 7x11 ray grid, bare-wall fraction ----
function auditSample(sample, wm) {
  const { pos, look, fov } = sample;
  const fwd = norm(sub(look, pos));
  let right = norm(cross(fwd, [0, 1, 0]));
  if (len(right) < 0.5) right = [1, 0, 0];
  const up = cross(right, fwd);
  const tanV = Math.tan(((fov * 0.5) * Math.PI) / 180);
  const tanH = tanV * ASPECT;
  // Subject card (pose-aware, see header): 0.55 m wide, from ~1.05 m
  // below the head to just above it.
  const cardTop = look[1] + 0.15;
  const cardBottom = Math.max(0.05, look[1] - 1.05);
  const cardCy = (cardTop + cardBottom) / 2;
  const cardHalfH = (cardTop - cardBottom) / 2;
  let bare = 0;
  let dressed = 0;
  let covered = 0;
  let miss = 0;
  let other = 0;
  for (let iy = 0; iy < GRID_NY; iy++) {
    const ndcY = 1 - (2 * (iy + 0.5)) / GRID_NY;
    for (let ix = 0; ix < GRID_NX; ix++) {
      const ndcX = (2 * (ix + 0.5)) / GRID_NX - 1;
      const dir = norm([
        fwd[0] + right[0] * tanH * ndcX + up[0] * tanV * ndcY,
        fwd[1] + right[1] * tanH * ndcX + up[1] * tanV * ndcY,
        fwd[2] + right[2] * tanH * ndcX + up[2] * tanV * ndcY,
      ]);
      let best = null;
      for (const box of wm.occluders) {
        const hit = rayBox(pos, dir, box);
        if (hit && (!best || hit.t < best.t)) best = hit;
      }
      if (!best) {
        miss++;
        continue;
      }
      const tCover = billboardHitT(pos, dir, look[0], look[2], 0.275, cardHalfH, cardCy);
      if (tCover !== null && tCover < best.t) {
        covered++;
        continue;
      }
      const face = faceOf(best);
      if (face === "FRONT" || face === "DRESSED" || face === "DETAIL" || face === "PROP" || face === "POLE" || face === "TOP") {
        other++;
        continue;
      }
      // Bare-face hit (SIDE / BACK / CUSTOM_WALL): dressed iff a dressing
      // item's surface is within 0.5 m of the hit point.
      const hp = [pos[0] + dir[0] * best.t, pos[1] + dir[1] * best.t, pos[2] + dir[2] * best.t];
      if (wm.dressing.some((d) => distPointBox(hp, d) <= DRESS_RADIUS)) dressed++;
      else bare++;
    }
  }
  const total = GRID_NX * GRID_NY;
  return { bare, dressed, covered, miss, other, total, bareFrac: bare / total };
}

function faceOf(hit) {
  const { box, normal } = hit;
  if (box.src === "custom") return box.wallKind === "wall" ? "CUSTOM_WALL" : "DETAIL";
  if (box.kind === "pole") return "POLE";
  if (box.kind !== "house") return "PROP";
  if (normal[1] !== 0) return "TOP";
  if (box.frontNormal && dot(normal, box.frontNormal) > 0.9) return "FRONT";
  if (box.frontNormal && dot(normal, box.frontNormal) < -0.9) return "BACK";
  if ((box.dressedNormals || []).some((dn) => dot(normal, dn) > 0.9)) return "DRESSED";
  return "SIDE";
}

// ---- main ----
export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();
  const storyArg = argv.find((a) => !a.startsWith("--"));
  const opt = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : null;
  };
  const onlyShot = opt("--shot") ? Number(opt("--shot")) : null;
  const verbose = argv.includes("--verbose");
  if (!storyArg) {
    console.error("Usage: node scripts/qa_wall_coverage.mjs <story.ts path> [--world <world.ts path>] [--shot <id>] [--verbose]");
    console.error("       node scripts/qa_wall_coverage.mjs --self-test");
    return 2;
  }
  const storyPath = path.resolve(storyArg);
  const worldPath = path.resolve(opt("--world") || path.join(path.dirname(storyPath), "world.ts"));
  if (!fs.existsSync(storyPath)) {
    console.error(`[WALL_COVERAGE FAIL] story.ts not found at ${storyPath}`);
    return 2;
  }
  if (!fs.existsSync(worldPath)) {
    console.error(`[WALL_COVERAGE SKIP] world.ts not found at ${worldPath} — no wall model, verdict unknown (not a pass).`);
    return 3;
  }

  const wm = buildWallModel(worldPath);
  console.log(`[WALL_COVERAGE QA] walls: ${wm.modelWalls.length} house-mesh (buildModel) + ${wm.customWalls.length} custom box() + ${wm.dressing.length} dressing items; occluders=${wm.occluders.length}; ${wm.skippedSmall} small box() call(s) unresolvable (props, not walls — counted, see header)`);
  for (const n of wm.notes) console.warn(`[WALL_COVERAGE WARN] ${n}`);
  for (const s of wm.skipped) console.warn(`[WALL_COVERAGE UNKNOWN] ${s}`);

  // [VERIFY_NO_SKIP]: an unreplayable street means the wall model is
  // incomplete — rays that miss might have hit an unmodelled wall.
  if (wm.modelIncomplete) {
    console.error(`[WALL_COVERAGE SKIP] [WALL_COVERAGE_MODEL_EMPTY] street geometry could not be replayed — the wall model is incomplete, so no bare-wall verdict is trustworthy. Fix the street call (archetype/seed/layout/site) until the replay yields houses.`);
    return 3;
  }
  if (wm.walls.length === 0) {
    console.error(`[WALL_COVERAGE SKIP] no wall model at all (no street houses, no custom box() walls) — verdict unknown (not a pass).`);
    return 3;
  }

  const { samples, source } = sampleCameras(storyPath, onlyShot);
  console.log(`[WALL_COVERAGE QA] ${samples.length} camera samples from ${source} (${storyPath})`);
  if (samples.length === 0) {
    console.error(`[WALL_COVERAGE SKIP] no camera samples parsed from story.ts — verdict unknown (not a pass).`);
    return 3;
  }

  // Per-shot worst sample (a moving camera is caught at its worst frame).
  const byShot = new Map();
  for (const s of samples) {
    const r = auditSample(s, wm);
    if (verbose || r.bareFrac > FAIL_BARE) {
      console.log(
        `[WALL_COVERAGE] shot ${s.shot} f${s.frame} pos=[${s.pos.map((v) => v.toFixed(2)).join(",")}] look=[${s.look.map((v) => v.toFixed(2)).join(",")}] fov=${Number(s.fov).toFixed(1)} | bare=${(r.bareFrac * 100).toFixed(0)}% (${r.bare}/${r.total}) dressed=${r.dressed} covered=${r.covered} miss=${r.miss} other=${r.other}`,
      );
    }
    const prev = byShot.get(s.shot);
    if (!prev || r.bareFrac > prev.bareFrac) byShot.set(s.shot, { ...r, frame: s.frame });
  }

  let failures = 0;
  for (const [shot, r] of [...byShot.entries()].sort((a, b) => a[0] - b[0])) {
    if (r.bareFrac > FAIL_BARE) {
      failures++;
      console.error(
        `[WALL_COVERAGE FAIL] [BARE_WALL_COVERS_FRAME] shot ${shot} (worst f${r.frame}): bare wall covers ${(r.bareFrac * 100).toFixed(0)}% of the frame (${r.bare}/${r.total} rays, threshold 25%). Dress the exposed wall (poster / signboard / artwork within 0.5 m of the bare area) or reframe onto a detailed front facade.`,
      );
    }
  }
  if (wm.skipped.length > 0) {
    console.warn(`[WALL_COVERAGE WARN] ${wm.skipped.length} unresolvable wall-candidate box() call(s) — see [WALL_COVERAGE UNKNOWN] above. They are NOT in the model; a wall among them would raise the bare fraction.`);
  }
  console.log(`[WALL_COVERAGE QA DONE] shots=${byShot.size} failures=${failures} skipped=${wm.skipped.length} skippedSmall=${wm.skippedSmall}`);
  if (failures > 0) {
    console.error(`[WALL_COVERAGE QA FAIL] ${failures} shot(s) exceed 25% bare wall — fix story.ts / world.ts before cloud render.`);
    return 1;
  }
  return 0;
}

// ---- self-test: synthetic fixtures (no episode needed) ----
function selfTest() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "qa-wall-coverage-"));
  const write = (name, src) => {
    const p = path.join(dir, name);
    fs.writeFileSync(p, src);
    return p;
  };
  const story = write(
    "story.ts",
    `export const SHOTS = [{ id: 1, a: 0, b: 29 }];\n` +
      `export function cameraFor(shotId: number, f: number) {\n` +
      // Subject 0.5 m in FRONT of the wall (z -2.5 vs wall -3): the
      // subject card must win the nearest-hit test, like a real actor
      // standing before a wall (Budi z -6.3 vs wall -6.95).
      `  return { pos: [0, 1.2, 0], look: [0, 1.2, -2.5], fov: 40 };\n}\n`,
  );
  const bareWorld = write(
    "world-bare.ts",
    `const wStreet = new THREE.Group();\n` +
      `wStreet.add(box(6, 3, 0.1, wallMat, 0, 1.5, -3));\n`,
  );
  const dressedWorld = write(
    "world-dressed.ts",
    `const wStreet = new THREE.Group();\n` +
      `wStreet.add(box(6, 3, 0.1, wallMat, 0, 1.5, -3));\n` +
      `const wallDressing = new THREE.Group();\n` +
      `wallDressing.name = "dinding_hias";\n` +
      `const posterFrame = box(1.2, 1.6, 0.03, posterMat, 0, 1.5, -2.94);\n` +
      `wallDressing.add(posterFrame);\n` +
      `wStreet.add(wallDressing);\n`,
  );
  const brokenWorld = write(
    "world-broken.ts",
    `createVillageStreet({ key: "x" });\n`,
  );
  let pass = 0;
  let fail = 0;
  const check = (name, got, want) => {
    const ok = got === want;
    console.log(`[SELF-TEST] ${ok ? "PASS" : "FAIL"} ${name}: exit=${got} (want ${want})`);
    if (ok) pass++;
    else fail++;
  };
  // 1. Bare 6 m wall fills the frame -> FAIL (exit 1).
  check("bare wall fails", runCli([story, "--world", bareWorld, "--shot", "1"]), 1);
  // 2. Same wall + big poster in a dressing group -> PASS (exit 0).
  check("dressed wall passes", runCli([story, "--world", dressedWorld, "--shot", "1"]), 0);
  // 3. Unreplayable street, no wall model -> SKIP (exit 3), never a pass.
  check("unreplayable street skips", runCli([story, "--world", brokenWorld, "--shot", "1"]), 3);
  // 4. Missing world.ts -> SKIP (exit 3).
  check("missing world skips", runCli([story, "--world", path.join(dir, "nope.ts")]), 3);
  // 5. No story arg -> usage error (exit 2).
  check("usage error", runCli([]), 2);
  try {
    fs.rmSync(dir, { recursive: true, force: true });
  } catch { /* tmp cleanup is best-effort */ }
  console.log(`[SELF-TEST DONE] pass=${pass} fail=${fail}`);
  return fail === 0 ? 0 : 1;
}

if (Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  process.exit(runCli(process.argv.slice(2)));
}
