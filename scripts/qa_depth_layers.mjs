#!/usr/bin/env node
// scripts/qa_depth_layers.mjs
// [DEPTH_LAYERS] gate — depth layers + motivated light pair, from code only.
//
// WHAT IT CHECKS
//   [DEPTH_FLAT] (per shot, FAIL): the shot reads as a single flat layer —
//     fewer than 2 depth clusters (foreground < 2.5 m / mid 2.5–8 m /
//     background >= 8 m) cover a readable share of the frame.
//   [DEPTH_LAYERS] (per location, FAIL): across the location's shots, fewer
//     than 3 depth layers ever read (foreground + midground + background).
//   [LIGHT_PAIR_MISSING] (FAIL): the plan's motivated warm/cool light pair
//     is not built in world.ts at all, OR neither half reads in the
//     location's establishing (widest) shot. Per-shot absence elsewhere is
//     a WARN (a lamp out of frame still lights the scene).
//
// WHY THIS GATE EXISTS (repo grounding — no invented thresholds)
//   - Bands fg < 2.5 m / mid / bg come from `depthBuckets()` in
//     `scripts/qa_geometry.mjs` (nearM 2.5, midM 8). That probe is a
//     DIAGNOSTIC ONLY and must NOT be used as the verdict: it raycasts a
//     fixed grid against buildModel boxes and demands all 3 buckets +
//     a near hit, which false-fails 52/61 shipped-good shots
//     (AGENTS.md, SitePlan v2 section). This gate does NOT use it: it
//     projects object AABBs to NDC (repo-canonical `projectNdc` from
//     `src/core/propContract.ts`, the same math `qa_ndc_subject` uses),
//     resolves occlusion with a nearest-wins occupancy grid, and counts a
//     bucket only when it covers >= 5% of the frame — a sliver at the
//     frame edge does not rescue a flat shot, and a single flat wall
//     filling the frame cannot fake layers behind it.
//   - The 3-layer location rule and the "single flat wall as the whole
//     background = FAIL" wording are the stills checklist's own
//     definitions (`scripts/qa_stills_checklist.mjs`: `depth_layers`,
//     `foreground_prop`): "At least 3 depth layers read in the stills of
//     this location (except a cutaway chamber): foreground + midground
//     (subject + surroundings) + background (houses / vista / far-field /
//     sky). A single flat wall as the whole background = FAIL."
//   - The macro exemption reuses the repo's own macro definition (spec
//     preflight-perfect §3.3 P-2): subject fills > 50% of frame width OR
//     camera distance < 1.5 m. A macro IS foreground by construction.
//   - The cutaway exemption is the checklist's own ("except a cutaway
//     chamber").
//   - The light-pair rule comes from `src/core/sitePlan.ts`: `LIGHT_PAIRS`
//     (2 motivated warm/cool pairs per typology) + "world.ts must build
//     both as visible objects named `light_warm_*` / `light_cool_*`", and
//     from the checklist's `light_pair_in_frame`: "In the establishing /
//     wide shot of this location, at least one of the plan's motivated
//     light pair is visible in frame ... not just a variable name in
//     world.ts. If this location has no light pair in its plan, mark n/a
//     with a note saying so (never pass)." `qa_site_plan.mjs`
//     `[SITE_LIGHT_MISSING]` enforces the build half at episode level;
//     this gate enforces the in-frame half per location (FAIL) and
//     per shot (WARN).
//
// HOW DEPTH IS MEASURED (NDC + distance, no raycast grid, no pixels)
//   Objects = `buildModel()` street boxes (real `createVillageStreet`
//   replay, the repo-canonical geometry model) + breakdown actor body
//   boxes (0.56 x 1.74 m standing figure, same model as
//   `qa_ndc_subject`) + breakdown heroProp boxes, scene-matched.
//   Actor 2D cards are NOT in the model (buildModel never replays them),
//   so the transparent-card-as-opaque-wall artifact that kills the
//   depthBuckets probe cannot occur here. Excluded: objects > 20 m across
//   (sky dome / ground shell / far-field ring — environment, not layers),
//   boxes containing the camera, and boxes projecting to < 2% of frame
//   width AND height (too small to read as a layer — the same 2% floor
//   as `[NDC_SUBJECT_SIZE]` P-3). Each surviving box paints its clipped
//   projected rect onto a 27x48 occupancy grid; each cell is won by the
//   NEAREST covering box, so a wall genuinely hides the houses behind it.
//   A bucket "reads" when it wins >= 5% of cells.
//
// KNOWN CALIBRATION (measured 2026-12-10, locked by --self-test)
//   - kurma-di-pintu-pak-rt (ep 4): S4/S9/S15 FAIL — one object, the
//     3x3 m `pintu_rumah_pak_rt` door box, wins 100% / 100% / 87% of the
//     frame in the mid band (actor against a flat door/wall, the
//     "rumah/dinding/tanah datar, tanpa lapisan" case from
//     evaluasi-ep4.md). S11 FAILs (top-down footprints, fg only).
//     The episode's locations still read all 3 layers across shots, so
//     [DEPTH_LAYERS] passes at location level — exactly the checklist's
//     own verdict (it passed depth_layers per location).
//   - rombongan-gelap-subuh-v2 (passed the R2 checklist): the SAME
//     door-staging shots FAIL per-shot (S2/S3/S6/S8/S37 — door wins
//     100% of the frame), while its locations read all 3 layers, so
//     [DEPTH_LAYERS] passes. The per-shot rule and the location rule
//     disagree on door-staging by design: the checklist judges depth
//     per LOCATION, this gate additionally judges it per SHOT. A door
//     filling the frame behind the actor IS flat staging in both
//     episodes; do not "fix" the gate to pass v2's door shots without a
//     user decision on which level the rule lives at.
//   - Shots whose frame is > 50% empty in the static model (night wide
//     shots whose background is sky / fog / far-field silhouettes that
//     buildModel does not replay) are SKIPped as unmeasurable, not
//     failed — failing them would repeat the depthBuckets false-fail.
//
// LIGHT-PAIR MEASUREMENT
//   The episode's world builder is executed headless in Node (same
//   pattern as `qa_geometry`'s replay: no WebGL, no render) and
//   `update(shotId, midFrame, cam, scene)` is called per shot, so
//   per-shot visibility toggling (wStreet vs cutaway) is honoured.
//   A warm member reads when its named object is effectively visible
//   and its world position projects in frame (|ndc| <= 1.15). A cool
//   member reads when it projects in frame, OR — for a dome-scale cool
//   member (sky, maxDim > 50 m, whose position is the camera itself
//   because the sky rig follows the camera) — when a top-row NDC ray
//   misses all model geometry, i.e. sky is visible in the frame.
//   If world execution fails, light checks are skipped with a note
//   (the episode-level text check still runs).
//
// Usage: node scripts/qa_depth_layers.mjs [story.ts] [--self-test]
//   Default story: src/series/rombongan-gelap-subuh-v2/story.ts
//   Exit 1 on any FAIL; warnings never fail the gate.
//   --self-test: synthetic cluster/light unit checks + fixed-state
//   episode assertions (kurma flat shots FAIL, both episodes'
//   locations read 3 layers, light pair reads in both establishing
//   shots). NOT wired into preflight_unified.mjs (wiring is a separate
//   step — this file only).

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import * as THREE from "three";
import { loadTsModule, buildModel } from "./qa_geometry.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASPECT = 9 / 16; // vertical 1080x1920
const FRAME_W = 1080;
const FRAME_H = 1920;
// Occupancy grid: each cell ~40x40 px. Nearest covering box wins a cell.
const GRID_W = 27;
const GRID_H = 48;

// Depth bands (m) — from depthBuckets() nearM/midM (qa_geometry.mjs).
const FG_MAX_M = 2.5;
const MID_MAX_M = 8;
// A bucket "reads" when it wins at least this share of frame cells.
const READ_FRAC = 0.05;
// A shot is unmeasurable (not failed) when more than this share of the
// frame is empty in the static model (sky / fog / far-field the model
// cannot replay — failing it would repeat the depthBuckets false-fail).
const EMPTY_SKIP_FRAC = 0.5;
// Macro definition (preflight-perfect spec §3.3 P-2): subject > 50% of
// frame width OR camera distance < 1.5 m.
const MACRO_WIDTH_FRAC = 0.5;
const MACRO_LOOK_M = 1.5;
// Objects wider than this are environment (sky dome / ground shell /
// far-field ring), not depth layers.
const MAX_OBJ_M = 20;
// A box must project to at least this share of frame width OR height to
// count as a readable layer (same 2% floor as [NDC_SUBJECT_SIZE] P-3).
const MIN_READABLE_FRAC = 0.02;
// Light in-frame margin: a lamp just at the frame edge still reads.
const LIGHT_NDC_MARGIN = 1.15;
// A cool member bigger than this is a sky dome (its position is the
// camera itself — the sky rig follows the camera — so it can never
// project in frame; sky-visible rays are the signal instead).
const SKY_DOME_M = 50;

let failures = 0;
let warnings = 0;
const fail = (m) => { failures++; console.error(`[FAIL] ${m}`); };
const warn = (m) => { warnings++; console.log(`[WARN] ${m}`); };
const note = (m) => { console.log(`[NOTE] ${m}`); };

// ---------------------------------------------------------------- geometry
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

function boxCorners(b) {
  const out = [];
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    out.push([b.cx + sx * b.hx, b.cy + sy * b.hy, b.cz + sz * b.hz]);
  }
  return out;
}

// Projected screen rect of a box + forward depth of its centre.
// Returns null when the box is behind the camera or projects nowhere.
function rectOf(box, cam, projectNdc) {
  const fwd = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]];
  const fl = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
  fwd[0] /= fl; fwd[1] /= fl; fwd[2] /= fl;
  const d = dot(sub([box.cx, box.cy, box.cz], cam.pos), fwd);
  if (d <= 0.1) return null;
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const pt of boxCorners(box)) {
    const n = projectNdc(pt, { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 }, ASPECT);
    if (!n.inFront) continue;
    const px = ((n.x + 1) / 2) * FRAME_W;
    const py = ((1 - n.y) / 2) * FRAME_H;
    x0 = Math.min(x0, px); y0 = Math.min(y0, py);
    x1 = Math.max(x1, px); y1 = Math.max(y1, py);
  }
  if (!Number.isFinite(x0)) return null;
  return { x0, y0, x1, y1, d };
}

function cameraInsideBox(camPos, b) {
  return Math.abs(camPos[0] - b.cx) <= b.hx
    && Math.abs(camPos[1] - b.cy) <= b.hy
    && Math.abs(camPos[2] - b.cz) <= b.hz;
}

// Slab test: ray origin + direction vs AABB {min:[3],max:[3]}.
// Returns the nearest t >= 0, or Infinity on a miss. Origin inside the
// box returns 0 (the box surrounds the camera — callers exclude those).
function rayBoxDistance(origin, dir, mn, mx) {
  let tmin = 0, tmax = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < 1e-9) {
      if (origin[i] < mn[i] || origin[i] > mx[i]) return Infinity;
    } else {
      let t1 = (mn[i] - origin[i]) / dir[i];
      let t2 = (mx[i] - origin[i]) / dir[i];
      if (t1 > t2) { const t = t1; t1 = t2; t2 = t; }
      if (t1 > tmin) tmin = t1;
      if (t2 < tmax) tmax = t2;
      if (tmin > tmax) return Infinity;
    }
  }
  return tmin;
}

// Camera basis + ray direction for an NDC grid point (same construction
// as depthBuckets in qa_geometry.mjs).
function rayDirForNdc(cam, u, v) {
  const fwd = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]];
  const fl = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
  fwd[0] /= fl; fwd[1] /= fl; fwd[2] /= fl;
  let right = [-fwd[2], 0, fwd[0]];
  const rl = Math.hypot(right[0], right[1], right[2]);
  right = rl < 0.5 ? [1, 0, 0] : [right[0] / rl, right[1] / rl, right[2] / rl];
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  const tanV = Math.tan(((cam.fov ?? 46) * Math.PI / 180) / 2);
  const tanH = tanV * ASPECT;
  const dir = [
    fwd[0] + right[0] * u * tanH + up[0] * v * tanV,
    fwd[1] + right[1] * u * tanH + up[1] * v * tanV,
    fwd[2] + right[2] * u * tanH + up[2] * v * tanV,
  ];
  const dl = Math.hypot(dir[0], dir[1], dir[2]) || 1;
  return [dir[0] / dl, dir[1] / dl, dir[2] / dl];
}

// ---------------------------------------------------------------- objects
// Street boxes from buildModel() + breakdown actor/prop boxes, the same
// object model qa_ndc_subject uses (see its header for the standing-figure
// approximation). Scene-matched: a prop only counts in shots whose scene
// is the prop's location.
function collectObjects(dir, storyMod, beatsMod, model) {
  const boxes = [];
  for (const b of model?.boxes ?? []) {
    boxes.push({
      id: b.name || "street", kind: "street",
      cx: (b.min[0] + b.max[0]) / 2, cy: (b.min[1] + b.max[1]) / 2, cz: (b.min[2] + b.max[2]) / 2,
      hx: (b.max[0] - b.min[0]) / 2, hy: (b.max[1] - b.min[1]) / 2, hz: (b.max[2] - b.min[2]) / 2,
    });
  }
  const beats = beatsMod.STORY_BEATS || beatsMod.BEATS || [];
  const locations = beatsMod.LOCATIONS || [];
  const propById = new Map();
  for (const loc of locations) {
    for (const p of loc.heroProps || []) {
      if (typeof p.x === "number" && typeof p.radius === "number" && typeof p.height === "number") {
        propById.set(p.id, { prop: p, locId: loc.id });
      }
    }
  }
  for (const b of beats) {
    for (const p of b.heroProps || []) {
      if (typeof p.x === "number" && typeof p.radius === "number" && typeof p.height === "number") {
        propById.set(p.id, { prop: p, locId: b.locationId });
      }
    }
  }
  const beatById = new Map(beats.map((b) => [b.id, b]));
  return { boxes, propById, beatById, beats };
}

function actorBodyBox(a) {
  return { id: a.id, kind: "actor", cx: a.pos[0], cy: a.pos[1] + 0.87, cz: a.pos[2], hx: 0.28, hy: 0.87, hz: 0.18 };
}

function propBox(p) {
  return { id: p.id, kind: "prop", cx: p.x, cy: p.y + p.height / 2, cz: p.z, hx: p.radius, hy: p.height / 2, hz: p.radius };
}

// Objects in frame for one shot: the street boxes plus this shot's beat
// actors and scene-matched hero props.
function shotObjects(sh, beat, collected) {
  const out = [...collected.boxes];
  if (beat) {
    const actors = new Map();
    if (beat.speakingActor) actors.set(beat.speakingActor.id, beat.speakingActor);
    for (const pa of beat.passiveActors || []) actors.set(pa.id, pa);
    for (const a of actors.values()) out.push(actorBodyBox(a));
    for (const { prop, locId } of collected.propById.values()) {
      if (locId && locId !== sh.scene) continue;
      out.push(propBox(prop));
    }
  }
  return out;
}

// Resolve the shot subject's box (for the macro check) from the beat
// actors / hero props, like qa_ndc_subject does.
function subjectBox(sh, beat, collected) {
  if (typeof sh.subject !== "string" || !beat) return null;
  if (beat.speakingActor?.id === sh.subject) return actorBodyBox(beat.speakingActor);
  for (const pa of beat.passiveActors || []) if (pa.id === sh.subject) return actorBodyBox(pa);
  const e = collected.propById.get(sh.subject);
  if (e) return propBox(e.prop);
  return null;
}

// ---------------------------------------------------------------- clusters
// Nearest-wins occupancy grid over one shot's objects.
// Returns { coverage: {fg,mid,bg,empty} (fractions of frame cells),
//   clusters: [bands that read], top: {band: {id, kind, share}} }.
// A band "reads" when it wins >= READ_FRAC of cells.
export function computeClusters(objects, cam, projectNdc) {
  const cellD = new Float32Array(GRID_W * GRID_H).fill(Infinity);
  const cellObj = new Array(GRID_W * GRID_H).fill(null);
  for (const b of objects) {
    const maxDim = Math.max(b.hx, b.hy, b.hz) * 2;
    if (maxDim > MAX_OBJ_M) continue;
    if (cameraInsideBox(cam.pos, b)) continue;
    const r = rectOf(b, cam, projectNdc);
    if (!r) continue;
    const visW = Math.max(0, Math.min(r.x1, FRAME_W) - Math.max(r.x0, 0));
    const visH = Math.max(0, Math.min(r.y1, FRAME_H) - Math.max(r.y0, 0));
    if (visW <= 0 || visH <= 0) continue;
    if (visW / FRAME_W < MIN_READABLE_FRAC && visH / FRAME_H < MIN_READABLE_FRAC) continue;
    const cx0 = Math.max(0, Math.floor(Math.max(r.x0, 0) / FRAME_W * GRID_W));
    const cx1 = Math.min(GRID_W - 1, Math.floor(Math.min(r.x1, FRAME_W) / FRAME_W * GRID_W));
    const cy0 = Math.max(0, Math.floor(Math.max(r.y0, 0) / FRAME_H * GRID_H));
    const cy1 = Math.min(GRID_H - 1, Math.floor(Math.min(r.y1, FRAME_H) / FRAME_H * GRID_H));
    for (let gy = cy0; gy <= cy1; gy++) {
      for (let gx = cx0; gx <= cx1; gx++) {
        const i = gy * GRID_W + gx;
        if (r.d < cellD[i]) { cellD[i] = r.d; cellObj[i] = b; }
      }
    }
  }
  const total = GRID_W * GRID_H;
  const coverage = { fg: 0, mid: 0, bg: 0, empty: 0 };
  const wins = {}; // "band:kind:id" -> cells
  for (let i = 0; i < total; i++) {
    const b = cellObj[i];
    if (!b) { coverage.empty++; continue; }
    const band = cellD[i] < FG_MAX_M ? "fg" : cellD[i] < MID_MAX_M ? "mid" : "bg";
    coverage[band]++;
    const k = `${band}:${b.kind}:${b.id}`;
    wins[k] = (wins[k] || 0) + 1;
  }
  for (const k of Object.keys(coverage)) coverage[k] /= total;
  const clusters = ["fg", "mid", "bg"].filter((b) => coverage[b] >= READ_FRAC);
  const top = {};
  for (const band of ["fg", "mid", "bg"]) {
    let best = null, bestCells = 0;
    for (const [k, v] of Object.entries(wins)) {
      if (!k.startsWith(`${band}:`)) continue;
      if (v > bestCells) { bestCells = v; best = k.slice(band.length + 1); }
    }
    if (best) top[band] = { id: best, share: bestCells / Math.max(1, Math.round(coverage[band] * total)) };
  }
  return { coverage, clusters, top };
}

// Is the shot a macro (subject fills the frame by construction)?
// subjectW = visible projected width of the subject box as a fraction of
// frame width; lookD = camera-to-look distance in metres.
export function isMacro(subjectW, lookD) {
  return subjectW > MACRO_WIDTH_FRAC || lookD < MACRO_LOOK_M;
}

// Do top-row NDC rays miss all model geometry — i.e. is sky (or
// unmodelled far field) visible at the top of the frame?
export function skyVisible(cam, objects) {
  // NOTE: no MAX_OBJ_M filter here — a giant wall genuinely blocks the
  // sky, and the sky dome itself is never in the buildModel box list.
  const boxes = objects
    .filter((b) => !cameraInsideBox(cam.pos, b))
    .map((b) => ({ mn: [b.cx - b.hx, b.cy - b.hy, b.cz - b.hz], mx: [b.cx + b.hx, b.cy + b.hy, b.cz + b.hz] }));
  for (const v of [0.4, 0.8]) {
    for (const u of [-0.8, -0.4, 0, 0.4, 0.8]) {
      const dir = rayDirForNdc(cam, u, v);
      let best = Infinity;
      for (const b of boxes) {
        const t = rayBoxDistance(cam.pos, dir, b.mn, b.mx);
        if (t < best) best = t;
      }
      if (best === Infinity) return true;
    }
  }
  return false;
}

// ---------------------------------------------------------------- light pair
// Read the plan's light pair from site.ts (the rolled SitePlan — the
// per-episode instantiation of LIGHT_PAIRS in src/core/sitePlan.ts).
function readPlanPair(dir) {
  const sitePath = path.join(dir, "site.ts");
  if (!fs.existsSync(sitePath)) return { pair: null, reason: "no site.ts" };
  try {
    const siteMod = loadTsModule(sitePath);
    const plan = siteMod.SITE_PLAN || siteMod.sitePlan || null;
    const pair = plan?.street?.lightPair || plan?.lightPair || null;
    if (!pair || typeof pair.warm !== "string" || typeof pair.cool !== "string") {
      return { pair: null, reason: "site.ts declares no lightPair (legacy/v1 plan)" };
    }
    return { pair, reason: null };
  } catch (e) {
    return { pair: null, reason: `site.ts unreadable: ${e.message}` };
  }
}

// Episode-level build check (same condition as qa_site_plan's
// [SITE_LIGHT_MISSING], reported here under this gate's token): world.ts
// must build both halves as visible objects named light_warm_* /
// light_cool_* (sitePlan.ts: "world.ts must build both").
function pairBuiltInWorld(dir) {
  const worldPath = path.join(dir, "world.ts");
  if (!fs.existsSync(worldPath)) return { warm: false, cool: false, reason: "no world.ts" };
  const txt = fs.readFileSync(worldPath, "utf8");
  return { warm: txt.includes("light_warm_"), cool: txt.includes("light_cool_"), reason: null };
}

// Execute the episode world headless (no WebGL, no render) and return a
// handle for per-shot light queries, or null when execution fails.
function openWorld(dir) {
  try {
    const w = loadTsModule(path.join(dir, "world.ts"));
    const fnName = Object.keys(w).find((k) => /^create.*World$/.test(k));
    if (!fnName) return { world: null, reason: "world.ts exports no create*World()" };
    const world = w[fnName]();
    if (!world || !world.root || typeof world.update !== "function") {
      return { world: null, reason: "create*World() returned no StoryWorld {root, update}" };
    }
    return { world, reason: null };
  } catch (e) {
    return { world: null, reason: `world execution failed: ${String(e.message || e).slice(0, 200)}` };
  }
}

// Named light objects in the executed world after update() for one shot:
// { warm: [{name, maxDim, pos, inFrame}], cool: [...] }.
// Effective visibility follows the ancestor chain (wStreet hidden in a
// cutaway hides its lamps — verified: kurma cutaway effVis=false).
function shotLights(world, shotId, frame, camSpec, projectNdc) {
  const cam = new THREE.PerspectiveCamera(camSpec.fov ?? 46, ASPECT, 0.1, 500);
  cam.position.set(...camSpec.pos);
  cam.lookAt(new THREE.Vector3(...camSpec.look));
  const scene = new THREE.Scene();
  world.update(shotId, frame, cam, scene);
  const out = { warm: [], cool: [] };
  const box3 = new THREE.Box3();
  const size = new THREE.Vector3();
  const wp = new THREE.Vector3();
  world.root.traverse((o) => {
    const m = /light_(warm|cool)_/.exec(o.name || "");
    if (!m) return;
    let p = o, eff = true;
    while (p) { if (!p.visible) { eff = false; break; } p = p.parent; }
    if (!eff) return;
    o.getWorldPosition(wp);
    let maxDim = 0;
    try {
      box3.setFromObject(o);
      box3.getSize(size);
      if (Number.isFinite(size.x) && Number.isFinite(size.y) && Number.isFinite(size.z)) {
        maxDim = Math.max(size.x, size.y, size.z);
      }
    } catch { /* lights have no geometry — maxDim stays 0 */ }
    const n = projectNdc([wp.x, wp.y, wp.z], { pos: camSpec.pos, look: camSpec.look, fov: camSpec.fov ?? 46 }, ASPECT);
    const inFrame = n.inFront && Math.abs(n.x) <= LIGHT_NDC_MARGIN && Math.abs(n.y) <= LIGHT_NDC_MARGIN;
    out[m[1]].push({ name: o.name, maxDim, inFrame, ndc: [n.x, n.y], inFront: n.inFront });
  });
  return out;
}

// Does at least one half of the pair read in this shot? Warm reads by
// position in frame; cool reads by position in frame, or — for a
// dome-scale cool member (sky: its world position IS the camera, so it
// can never project in frame) — by sky being visible at the top of the
// frame. Returns {warm, cool, pair} + per-half detail.
function pairReadsInShot(lights, sky) {
  const warm = lights.warm.some((l) => l.inFrame);
  const cool = lights.cool.some((l) => l.inFrame || (l.maxDim > SKY_DOME_M && sky));
  return {
    warm, cool, pair: warm || cool,
    warmNames: lights.warm.filter((l) => l.inFrame).map((l) => l.name),
    coolNames: lights.cool.filter((l) => l.inFrame || (l.maxDim > SKY_DOME_M && sky)).map((l) => l.name),
  };
}

// ---------------------------------------------------------------- gate
function runGate(storyPath) {
  const storyMod = loadTsModule(path.resolve(storyPath));
  const dir = path.dirname(path.resolve(storyPath));
  const beatsPath = path.join(dir, "breakdown.ts");
  const beatsMod = fs.existsSync(beatsPath) ? loadTsModule(beatsPath) : {};
  const pc = loadTsModule(path.join(ROOT, "src/core/propContract.ts"));
  const projectNdc = pc.projectNdc;
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : null;
  const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || null;
  const shotBeats = storyMod.SHOT_BEATS || null;
  const findings = [];
  if (!shots || !shotEval || typeof projectNdc !== "function") {
    warn(`[DEPTH] skipped: needs executable story evaluator + SHOTS + projectNdc (shots=${shots ? shots.length : 0}, evaluator=${Boolean(shotEval)}).`);
    return { failures, warnings, findings };
  }
  if (!shotBeats) note("[DEPTH] no SHOT_BEATS — actors/props unavailable, street boxes only; subject/macro detection falls back to camera distance.");

  let model = null;
  try {
    model = buildModel(path.join(dir, "world.ts"));
  } catch (e) {
    fail(`[DEPTH] buildModel(world.ts) threw: ${String(e.message || e).slice(0, 200)} — cannot measure depth without the street model.`);
    return { failures, warnings, findings };
  }
  const collected = collectObjects(dir, storyMod, beatsMod, model);
  if ((model?.unreplayable || []).length) {
    note(`[DEPTH] buildModel unreplayable parts: ${model.unreplayable.join("; ")} — those parts are invisible to this gate.`);
  }

  // ---- per-shot depth ----
  const byScene = new Map(); // scene -> { shots: [{shot, clusters}], establishing }
  for (const sh of shots) {
    const beat = shotBeats ? collected.beatById.get(shotBeats[sh.id]) : null;
    const mid = Math.floor(((sh.a ?? 0) + (sh.b ?? (sh.a ?? 0) + 30)) / 2);
    let cam = null;
    try { cam = shotEval(sh.id, mid); } catch { cam = null; }
    if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) {
      note(`[DEPTH] Shot ${sh.id}: camera evaluator threw — skipped.`);
      continue;
    }
    const lookD = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
    const scene = sh.scene || "default";
    if (!byScene.has(scene)) byScene.set(scene, { shots: [], establishing: null });
    const rec = byScene.get(scene);
    if (!rec.establishing || lookD > rec.establishing.lookD) rec.establishing = { shot: sh.id, lookD, frame: mid, cam };
    const isCutaway = /cutaway/i.test(scene);
    if (isCutaway) { rec.shots.push({ shot: sh.id, skipped: "cutaway" }); continue; }
    const objects = shotObjects(sh, beat, collected);
    const { coverage, clusters, top } = computeClusters(objects, cam, projectNdc);
    const covStr = `fg=${(coverage.fg * 100).toFixed(0)}% mid=${(coverage.mid * 100).toFixed(0)}% bg=${(coverage.bg * 100).toFixed(0)}% empty=${(coverage.empty * 100).toFixed(0)}%`;
    // Macro check: subject projected width (repo P-2) or camera distance.
    let subjW = 0;
    const sb = subjectBox(sh, beat, collected);
    if (sb) {
      const r = rectOf(sb, cam, projectNdc);
      if (r) subjW = Math.max(0, Math.min(r.x1, FRAME_W) - Math.max(r.x0, 0)) / FRAME_W;
    }
    if (isMacro(subjW, lookD)) {
      rec.shots.push({ shot: sh.id, skipped: `macro (subjW=${(subjW * 100).toFixed(0)}%, lookD=${lookD.toFixed(1)}m)`, clusters });
      continue;
    }
    if (coverage.empty > EMPTY_SKIP_FRAC) {
      rec.shots.push({ shot: sh.id, skipped: `unmeasurable (empty=${(coverage.empty * 100).toFixed(0)}% — sky/far-field the static model cannot replay)`, clusters });
      continue;
    }
    rec.shots.push({ shot: sh.id, clusters, coverage });
    if (clusters.length < 2) {
      const topStr = Object.entries(top).map(([b, t]) => `${b}:${t.id} ${(t.share * 100).toFixed(0)}%`).join(", ") || "none";
      fail(`[DEPTH_FLAT] Shot ${sh.id} (${scene}, subj=${sh.subject}): only ${clusters.length} depth cluster${clusters.length === 1 ? "" : "s"} read (${clusters.join("+") || "none"}) — ${covStr} — top: ${topStr}.`);
      findings.push({ shot: sh.id, scene, code: "DEPTH_FLAT", level: "FAIL", clusters, coverage });
    }
  }

  // ---- per-location depth layers (checklist depth_layers) ----
  for (const [scene, rec] of byScene) {
    if (/cutaway/i.test(scene)) continue;
    const read = new Set();
    for (const s of rec.shots) for (const c of s.clusters || []) read.add(c);
    if (read.size < 3) {
      fail(`[DEPTH_LAYERS] Location ${scene}: only ${read.size}/3 depth layers ever read across its shots (${[...read].join("+") || "none"}) — the location never shows foreground + midground + background.`);
      findings.push({ scene, code: "DEPTH_LAYERS", level: "FAIL", layers: [...read] });
    } else {
      note(`[DEPTH_LAYERS] Location ${scene}: all 3 layers read across shots (${[...read].join("+")}).`);
    }
  }

  // ---- light pair ----
  const { pair, reason: pairReason } = readPlanPair(dir);
  if (!pair) {
    note(`[LIGHT_PAIR_MISSING] n/a — ${pairReason}; no pair in the plan, nothing to check in frame (checklist: mark n/a, never pass).`);
  } else {
    const built = pairBuiltInWorld(dir);
    if (!built.warm || !built.cool) {
      fail(`[LIGHT_PAIR_MISSING] plan declares lightPair "${pair.warm}" / "${pair.cool}" but world.ts builds no ${!built.warm ? "light_warm_*" : ""}${!built.warm && !built.cool ? " and no " : ""}${!built.cool ? "light_cool_*" : ""} object — build both as visible objects (sitePlan.ts).`);
      findings.push({ code: "LIGHT_PAIR_MISSING", level: "FAIL", why: "not-built", pair });
    }
    const opened = openWorld(dir);
    if (!opened.world) {
      note(`[LIGHT_PAIR_MISSING] in-frame check skipped — ${opened.reason}.`);
    } else {
      const world = opened.world;
      for (const [scene, rec] of byScene) {
        if (/cutaway/i.test(scene) || !rec.establishing) continue;
        const est = rec.establishing;
        const sky = skyVisible(est.cam, [...collected.boxes]);
        let lights = { warm: [], cool: [] };
        try {
          lights = shotLights(world, est.shot, est.frame, est.cam, projectNdc);
        } catch (e) {
          note(`[LIGHT_PAIR_MISSING] Location ${scene}: update() threw on establishing S${est.shot} — in-frame check skipped (${String(e.message || e).slice(0, 120)}).`);
          continue;
        }
        const res = pairReadsInShot(lights, sky);
        const detail = `warm=${res.warm ? res.warmNames.join(",") : "—"} cool=${res.cool ? res.coolNames.join(",") : "—"} (plan: "${pair.warm}" / "${pair.cool}", skyVisible=${sky})`;
        if (!res.pair) {
          fail(`[LIGHT_PAIR_MISSING] Location ${scene}: neither half of the light pair reads in the establishing shot S${est.shot} — ${detail}.`);
          findings.push({ scene, shot: est.shot, code: "LIGHT_PAIR_MISSING", level: "FAIL", why: "establishing", detail });
        } else {
          note(`[LIGHT_PAIR] Location ${scene}: pair reads in establishing S${est.shot} — ${detail}.`);
        }
        // Per-shot WARNs for the location's other street shots.
        for (const sh of shots) {
          if ((sh.scene || "default") !== scene || sh.id === est.shot) continue;
          const mid = Math.floor(((sh.a ?? 0) + (sh.b ?? (sh.a ?? 0) + 30)) / 2);
          let cam = null;
          try { cam = shotEval(sh.id, mid); } catch { cam = null; }
          if (!cam || !Array.isArray(cam.pos)) continue;
          const lookD = Math.hypot(cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]);
          const beat = shotBeats ? collected.beatById.get(shotBeats[sh.id]) : null;
          let subjW = 0;
          const sb = subjectBox(sh, beat, collected);
          if (sb) {
            const r = rectOf(sb, cam, projectNdc);
            if (r) subjW = Math.max(0, Math.min(r.x1, FRAME_W) - Math.max(r.x0, 0)) / FRAME_W;
          }
          if (isMacro(subjW, lookD)) continue;
          let sl = { warm: [], cool: [] };
          try { sl = shotLights(world, sh.id, mid, cam, projectNdc); } catch { continue; }
          const sres = pairReadsInShot(sl, skyVisible(cam, [...collected.boxes]));
          if (!sres.pair) {
            warn(`[LIGHT_PAIR_MISSING] Shot ${sh.id} (${scene}): neither half of the light pair reads in frame (warm in-frame: ${sl.warm.filter((l) => l.inFrame).map((l) => l.name).join(",") || "—"}; cool in-frame: ${sl.cool.filter((l) => l.inFrame).map((l) => l.name).join(",") || "—"}).`);
            findings.push({ shot: sh.id, scene, code: "LIGHT_PAIR_MISSING", level: "WARN", why: "shot" });
          }
        }
      }
    }
  }

  return { failures, warnings, findings };
}

// ---------------------------------------------------------------- self-test
function assert(cond, msg) {
  if (!cond) throw new Error(`self-test: ${msg}`);
}

function fakeCam(pos, look, fov = 46) { return { pos, look, fov }; }

// Minimal projectNdc for synthetic tests (same math as propContract:
// forward/right/up basis, tan(fov/2), aspect 9/16).
function fakeProjectNdc(pt, cam, aspect = ASPECT) {
  const fwd = sub(cam.look, cam.pos);
  const fl = Math.hypot(fwd[0], fwd[1], fwd[2]) || 1;
  fwd[0] /= fl; fwd[1] /= fl; fwd[2] /= fl;
  let right = [-fwd[2], 0, fwd[0]];
  const rl = Math.hypot(right[0], right[1], right[2]) || 1;
  right = [right[0] / rl, right[1] / rl, right[2] / rl];
  const up = [
    right[1] * fwd[2] - right[2] * fwd[1],
    right[2] * fwd[0] - right[0] * fwd[2],
    right[0] * fwd[1] - right[1] * fwd[0],
  ];
  const d = sub(pt, cam.pos);
  const zc = dot(d, fwd);
  if (zc <= 0.01) return { x: 99, y: 99, inFront: false };
  const tanV = Math.tan(((cam.fov ?? 46) * Math.PI / 180) / 2);
  return { x: dot(d, right) / (zc * tanV * aspect), y: dot(d, up) / (zc * tanV), inFront: true };
}

function box(id, cx, cy, cz, hx, hy, hz) {
  return { id, kind: "test", cx, cy, cz, hx, hy, hz };
}

function runSelfTest() {
  let n = 0;
  const ok = (m) => { n++; console.log(`[SELF-TEST ${n}] ok — ${m}`); };
  const cam = fakeCam([0, 1.5, 0], [0, 1.2, -10]);

  // 1. Single flat wall fills the frame -> 1 cluster (mid), flat.
  {
    const r = computeClusters([box("wall", 0, 1.5, -5, 6, 2, 0.1)], cam, fakeProjectNdc);
    assert(r.clusters.length === 1 && r.clusters[0] === "mid", `flat wall: expected [mid], got [${r.clusters}]`);
    assert(r.coverage.mid > 0.9, `flat wall: expected mid coverage >90%, got ${(r.coverage.mid * 100).toFixed(0)}%`);
    ok("flat wall (one mid box, whole frame) -> 1 cluster");
  }
  // 2. Layered scene: fg prop + mid actor + bg house -> 3 clusters.
  {
    const r = computeClusters([
      box("fg_prop", -0.6, 0.8, -2, 0.4, 0.4, 0.4),
      box("actor", 0.3, 0.9, -4, 0.3, 0.9, 0.2),
      box("house", 0, 2, -15, 5, 3, 3),
    ], cam, fakeProjectNdc);
    assert(r.clusters.length === 3, `layered: expected 3 clusters, got [${r.clusters}]`);
    ok("layered scene (fg+mid+bg) -> 3 clusters");
  }
  // 3. Two layers only (mid+bg, no foreground) -> 2 clusters, not flat.
  {
    const r = computeClusters([
      box("actor", 0, 0.9, -4, 0.3, 0.9, 0.2),
      box("house", 0, 2, -15, 5, 3, 3),
    ], cam, fakeProjectNdc);
    assert(r.clusters.length === 2, `mid+bg: expected 2 clusters, got [${r.clusters}]`);
    ok("mid+bg only -> 2 clusters (not flat)");
  }
  // 4. A nearer wall occludes the houses behind it (nearest-wins grid):
  //    the bg houses project in frame but win zero cells.
  {
    const r = computeClusters([
      box("wall", 0, 1.5, -5, 6, 2, 0.1),
      box("house", 0, 2, -15, 5, 3, 3),
      box("vista", -3, 2, -25, 4, 3, 3),
    ], cam, fakeProjectNdc);
    assert(r.clusters.length === 1 && r.clusters[0] === "mid", `occluded bg: expected [mid], got [${r.clusters}]`);
    assert(r.coverage.bg < READ_FRAC, `occluded bg: bg coverage should be <5%, got ${(r.coverage.bg * 100).toFixed(0)}%`);
    ok("wall occludes houses behind it -> bg wins no cells");
  }
  // 5. A bg sliver at the frame edge does not rescue a flat shot.
  {
    const r = computeClusters([
      box("wall", 0, 1.5, -5, 6, 2, 0.1),
      box("far_house", 8, 2, -20, 2, 2, 2), // peeks at the right edge
    ], cam, fakeProjectNdc);
    assert(r.clusters.length === 1, `bg sliver: expected 1 cluster, got [${r.clusters}] (bg=${(r.coverage.bg * 100).toFixed(1)}%)`);
    ok("bg sliver <5% does not count as a layer");
  }
  // 6. Empty frame (camera at the sky) -> unmeasurable, not flat.
  {
    const r = computeClusters([], cam, fakeProjectNdc);
    assert(r.clusters.length === 0 && r.coverage.empty === 1, "empty: expected 0 clusters, 100% empty");
    ok("empty frame -> 0 clusters, 100% empty (skip, not fail)");
  }
  // 7. Macro rule (spec P-2): subject >50% width, or look <1.5 m.
  {
    assert(isMacro(0.51, 3.0) === true, "macro: subjW 51%");
    assert(isMacro(0.5, 3.0) === false, "macro: subjW exactly 50% is not macro");
    assert(isMacro(0.1, 1.4) === true, "macro: lookD 1.4m");
    assert(isMacro(0.1, 1.5) === false, "macro: lookD exactly 1.5m is not macro");
    ok("macro rule (P-2): width >50% OR look <1.5m");
  }
  // 8. Light-pair presence logic.
  {
    const inFrame = { name: "light_warm_lamp", maxDim: 0, inFrame: true };
    const outFrame = { name: "light_warm_lamp", maxDim: 0, inFrame: false };
    const skyDome = { name: "light_cool_sky", maxDim: 2200, inFrame: false };
    const fog = { name: "light_cool_fog", maxDim: 20, inFrame: false };
    assert(pairReadsInShot({ warm: [inFrame], cool: [fog] }, false).pair === true, "light: warm in frame -> pair reads");
    assert(pairReadsInShot({ warm: [outFrame], cool: [fog] }, false).pair === false, "light: neither in frame, no sky -> pair missing");
    assert(pairReadsInShot({ warm: [outFrame], cool: [skyDome] }, true).pair === true, "light: dome cool + sky visible -> pair reads");
    assert(pairReadsInShot({ warm: [outFrame], cool: [skyDome] }, false).pair === false, "light: dome cool but no sky visible -> pair missing");
    assert(pairReadsInShot({ warm: [outFrame], cool: [fog] }, true).pair === false, "light: small cool out of frame is not rescued by sky");
    ok("light-pair presence: warm in-frame / cool in-frame / dome+sky");
  }
  // 9. Sky-visible ray check: a top ray that misses all geometry.
  {
    const skyCam = fakeCam([0, 1.5, 0], [0, 1.2, -10]);
    assert(skyVisible(skyCam, []) === true, "sky: no geometry -> sky visible");
    assert(skyVisible(skyCam, [box("wall", 0, 1, -5, 6, 1, 0.1)]) === true, "sky: low wall does not block top rays");
    assert(skyVisible(skyCam, [box("wall", 0, 10, -5, 30, 20, 0.1)]) === false, "sky: giant wall blocks all top rays");
    ok("sky-visible: top-row ray miss");
  }

  // ---- fixed-state episode assertions ----
  // Each episode runs in its OWN child process: the world builders share
  // a process-global hero-prop registry, so executing two episodes'
  // worlds in one process trips a [PROP_CONFLICT] (both kurma and v2
  // define a 'pintu_rumah_pak_rt' prop with different specs). Real gate
  // runs are one episode per process, so the self-test mirrors that.
  const runEpisode = (slug) => {
    const { execFileSync } = createRequire(import.meta.url)("node:child_process");
    try {
      const out = execFileSync(process.execPath, [process.argv[1], path.join(ROOT, `src/series/${slug}/story.ts`)], { encoding: "utf8", timeout: 180000 });
      return { exit: 0, out };
    } catch (e) {
      return { exit: e.status ?? 1, out: (e.stdout || "") + (e.stderr || "") };
    }
  };
  const flatShots = (out) => [...out.matchAll(/\[DEPTH_FLAT\] Shot (\d+)/g)].map((m) => Number(m[1])).sort((a, b) => a - b);
  const hasFail = (out, code) => new RegExp(`\\[FAIL\\] \\[${code}\\]`).test(out);
  // kurma-di-pintu-pak-rt (ep 4): the flat shots from evaluasi-ep4.md
  // (door/wall fills the frame; top-down footprints) MUST fail.
  {
    const { out } = runEpisode("kurma-di-pintu-pak-rt");
    const flat = flatShots(out);
    for (const s of [4, 9, 11, 15]) assert(flat.includes(s), `kurma: S${s} must FAIL [DEPTH_FLAT], got flat=[${flat}]`);
    for (const s of [1, 2, 3, 7, 16]) assert(!flat.includes(s), `kurma: S${s} must NOT fail [DEPTH_FLAT], got flat=[${flat}]`);
    assert(!hasFail(out, "DEPTH_LAYERS"), "kurma: locations must read all 3 layers");
    assert(!hasFail(out, "LIGHT_PAIR_MISSING"), `kurma: light pair must read (establishing + built), output:\n${out}`);
    ok(`kurma ep4: flat shots FAIL [DEPTH_FLAT] (${flat.join(",")}); locations read 3 layers; light pair reads`);
  }
  // rombongan-gelap-subuh-v2 (passed R2 checklist): locations read all 3
  // layers and the light pair reads — but the SAME door-staging shots
  // fail per-shot, exactly like ep 4 (see header calibration note).
  // S3 is a boundary macro (subject fills ~50% of frame width — the P-2
  // macro line), so it may or may not be macro-exempt; lock the rest.
  {
    const { out } = runEpisode("rombongan-gelap-subuh-v2");
    const flat = flatShots(out);
    for (const s of [2, 6, 8, 37]) assert(flat.includes(s), `v2: S${s} must FAIL [DEPTH_FLAT], got flat=[${flat}]`);
    assert(flat.every((s) => [2, 3, 6, 8, 37].includes(s)), `v2: unexpected flat shots [${flat}]`);
    assert(!hasFail(out, "DEPTH_LAYERS"), "v2: locations must read all 3 layers");
    assert(!hasFail(out, "LIGHT_PAIR_MISSING"), `v2: light pair must read, output:\n${out}`);
    ok(`v2: per-shot flat=[${flat.join(",")}] (door-staging, same defect class as ep4); locations read 3 layers; light pair reads`);
  }
  console.log(`[SELF-TEST] ${n} checks passed.`);
  return true;
}

// ---------------------------------------------------------------- CLI
function main() {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) {
    try {
      runSelfTest();
      process.exit(0);
    } catch (e) {
      console.error(`[SELF-TEST FAIL] ${e.message}`);
      process.exit(1);
    }
  }
  const storyArg = args.find((a) => !a.startsWith("--"));
  const storyPath = storyArg
    ? (path.isAbsolute(storyArg) ? storyArg : path.join(ROOT, storyArg))
    : path.join(ROOT, "src/series/rombongan-gelap-subuh-v2/story.ts");
  const res = runGate(storyPath);
  console.log(`[DEPTH_LAYERS] ${path.basename(path.dirname(storyPath))}: ${res.failures} FAIL, ${res.warnings} WARN.`);
  if (res.failures > 0) {
    console.error(`[DEPTH_LAYERS FAIL] ${res.failures} hard gate(s) failed — fix depth staging / light pair before cloud render.`);
    process.exit(1);
  }
  process.exit(0);
}

main();
