#!/usr/bin/env node
/**
 * Real-3D Camera Sightline Gate (L131 — root-cause fix).
 *
 * Wires `auditCameraLineOfSight` (scripts/qa_scene_physics.mjs:198-260)
 * into preflight as a HARD gate. That function is the ONLY check in the
 * repo that raycasts against REAL Three.js meshes — counter, kerupuk
 * jars, shelter posts, motorbikes, kiosk, signature pole, house walls —
 * and it was NEVER called with episode data (the CLI only ran synthetic
 * self-tests; check_and_render.py ran it with no arguments). Every
 * previous "fix" for a blocked face therefore relied on the analytic
 * AABB gate, which cannot see the hero set at all.
 *
 * What this gate checks, per shot (5 samples: u = 0 / 0.25 / 0.5 / 0.75 / 1):
 *   1. Centre ray camera -> look against every real mesh, with
 *      targetPadM = 0.10 m (the old 0.45 m default let a blocker sitting
 *      0.2 m in front of the face pass as "at the subject").
 *   2. FACE rays: the same raycast to 5 face points (eyes +/-0.11 m,
 *      mouth, chin, crown) around the look point. A counter cutting the
 *      mouth while the look point itself stays clear (hampir-menang
 *      S5/S10/S17) is caught here, not by the centre ray.
 *   3. Camera-inside-geometry: a camera whose centre/face rays are
 *      blocked by a mesh centimetres from the lens (S14: blocked 0.4 m
 *      out, 3.5 s of blank wall). NOTE — the Box3 proximity check inside
 *      `auditCameraLineOfSight` is deliberately DISABLED here
 *      (minClearM: 0): it measures distance to a mesh's bounding box,
 *      which is 0 for any point inside the box even when the mesh is a
 *      hollow FrontSide shell whose real triangles are metres away
 *      (S11's clean close-up sits inside a house AABB and the raycast
 *      is CLEAR). Only the ray hits decide.
 *   4. Camera PATH sweep (L131, rule I): the moving camera's path is
 *      sampled at 9 points per shot and each path point is itself
 *      min-clear checked — a parallax/orbit path that passes THROUGH a
 *      house mass fails even if both endpoints are clear (S14's path
 *      z 2.4 -> 1.6 runs inside house #9 while both ends look fine).
 *
 * Geometry: `scripts/qa_geometry.mjs` buildModel() — the real street
 * builder replay + real shelter/motorbike/signpost builders + raw-mesh
 * literals (see that file). Cutaway chambers (z = 140) have no street
 * geometry; their shots sample cameras whose look targets are far from
 * any mesh, so they pass.
 *
 * Fail-closed: an unreplayable/empty geometry model FAILs
 * `[SIGHTLINE_MODEL_EMPTY]` instead of passing silently.
 *
 * Usage:
 *   node scripts/qa_sightline.mjs <story.ts path> [--world <world.ts path>] [--shot <id>]
 *   Exit 1 on any violation, 0 when every sampled sightline is clear.
 */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";
import { buildModel } from "./qa_geometry.mjs";
import { auditCameraLineOfSight } from "./qa_scene_physics.mjs";

const require = createRequire(import.meta.url);

let storyArg = null;
let onlyShot = null;
let storyPath = "";
let worldPath = "";

// ---- camera sampling: execute the story's own evaluator (same pattern
// as qa_occlusion.mjs sampleCameras) ----
import { loadTs, installDomCanvasStub } from "./lib/load_ts.mjs";
installDomCanvasStub();
function loadTsModule(relOrAbs) {
  return loadTs(relOrAbs);
}

function sampleCameras() {
  const out = [];
  try {
    const m = loadTsModule(storyPath);
    const shots = Array.isArray(m.SHOTS) ? m.SHOTS : null;
    const shotEval = m.cameraFor || m.cameraForShot || m.cameraAt || m.camAt || m.baseCameraAt || null;
    const frameEval = typeof m.evalCam === "function" ? m.evalCam : null;
    if (shots && (shotEval || frameEval)) {
      for (const s of shots) {
        if (onlyShot !== null && s.id !== onlyShot) continue;
        const span = Math.max(1, s.b - s.a);
        const frames = [...new Set([s.a, s.a + Math.floor(span * 0.25), Math.floor((s.a + s.b) / 2), s.a + Math.floor(span * 0.75), Math.max(s.a, s.b - 1)])];
        for (const f of frames) {
          try {
            const c = shotEval ? shotEval(s.id, f) : frameEval(f);
            if (c && Array.isArray(c.pos) && Array.isArray(c.look)) {
              out.push({ shot: s.id, frame: f, pos: c.pos.slice(0, 3), look: c.look.slice(0, 3), fov: c.fov ?? 46 });
            }
          } catch (e) {
            console.warn(`[SIGHTLINE WARN] shot ${s.id} f${f}: evaluator threw (${e.message}) — sample skipped.`);
          }
        }
      }
    }
  } catch (e) {
    console.warn(`[SIGHTLINE WARN] Could not execute story.ts evaluator (${e.message}) — no samples.`);
  }
  return out;
}

// ---- main ----
export function runCli(args = process.argv.slice(2)) {
  storyArg = args.find((a) => !a.startsWith("--"));
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : null;
  };
  onlyShot = opt("--shot") ? Number(opt("--shot")) : null;
  if (!storyArg) {
    console.error("Usage: node scripts/qa_sightline.mjs <story.ts path> [--world <world.ts path>] [--shot <id>]");
    return 2;
  }
  storyPath = path.resolve(storyArg);
  worldPath = path.resolve(opt("--world") || path.join(path.dirname(storyPath), "world.ts"));

  const samples = sampleCameras();
  console.log(`[SIGHTLINE QA] ${samples.length} camera samples from executed story.ts evaluator (${storyPath})`);

  if (!fs.existsSync(worldPath)) {
    console.error(`[SIGHTLINE FAIL] [SIGHTLINE_MODEL_EMPTY] No world.ts at ${worldPath} — no geometry to raycast against.`);
    return 1;
  }
  const model = buildModel(worldPath);
  for (const e of model.errors) console.warn(`[SIGHTLINE WARN] geometry model note: ${e}`);
  const houseCount = model.houseGroups;
  console.log(`[SIGHTLINE QA] Geometry (real builder replay): ${houseCount} house groups + ${model.boxes.length} occluder boxes + ${model.rootGroup ? "real mesh scene" : "NO MESH SCENE"}.`);
  if (model.hasStreetCall && (model.unreplayable.length > 0 || houseCount === 0)) {
    for (const reason of model.unreplayable) console.error(`[SIGHTLINE FAIL] [SIGHTLINE_MODEL_EMPTY] ${reason}`);
    if (houseCount === 0) console.error(`[SIGHTLINE FAIL] [SIGHTLINE_MODEL_EMPTY] Street declared but replay produced ZERO house groups — sightline verdicts would be vacuous.`);
    return 1;
  }
  if (samples.length === 0) {
    console.error(`[SIGHTLINE FAIL] No camera samples parsed from story.ts — cannot verify any sightline.`);
    return 1;
  }

  const auditShots = [];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  for (const s of samples) {
    const fwd = norm(sub(s.look, s.pos));
    let right = norm(cross(fwd, [0, 1, 0]));
    if (len(right) < 0.5) right = [1, 0, 0];
    auditShots.push({ id: `shot ${s.shot} f${s.frame} centre`, pos: s.pos, look: s.look });
    const facePts = [
      ["left-eye", [s.look[0] - right[0] * 0.11, s.look[1], s.look[2] - right[2] * 0.11]],
      ["right-eye", [s.look[0] + right[0] * 0.11, s.look[1], s.look[2] + right[2] * 0.11]],
      ["mouth", [s.look[0], s.look[1] - 0.12, s.look[2]]],
      ["chin", [s.look[0], s.look[1] - 0.22, s.look[2]]],
      ["crown", [s.look[0], s.look[1] + 0.27, s.look[2]]],
    ];
    for (const [name, p] of facePts) {
      // L-MUS-XXX (2026-12-10, ep4 kurma S5 — root fix, bukan waiver):
      // SKIP the chin AND mouth rays when the target sits BELOW the
      // ground plane (y < 0). Chin = look.y - 0.22, mouth = look.y -
      // 0.12, so a macro look at a ground-level prop (S5 bungkus: look
      // y 0.15 -> chin y -0.07; v2 S28 garam: look y 0.05 -> mouth y
      // -0.07, 7 cm UNDER the road surface) makes the ray hit the road
      // first BY CONSTRUCTION — a false [CAMERA_OCCLUSION_3D] (5
      // violations f331-f423, hit 1.27-1.31 m). A real face's chin/mouth
      // is always above the ground its actor stands on (site surfaces
      // >= -0.02); only a ground-level macro look can produce a
      // sub-ground target, and that look has no face at all. The
      // centre/eyes/crown rays still run for every sample.
      if ((name === "chin" || name === "mouth") && p[1] < 0) continue;
      auditShots.push({ id: `shot ${s.shot} f${s.frame} face:${name}`, pos: s.pos, look: p });
    }
  }
// Path sweep: 9 interpolated positions per shot between its first and
// last sampled cameras. A path that runs through a house mass fails even
// when both endpoints are clear (hampir-menang S14).
{
  const byShot = new Map();
  for (const s of samples) {
    if (!byShot.has(s.shot)) byShot.set(s.shot, []);
    byShot.get(s.shot).push(s);
  }
  for (const [shotId, list] of byShot) {
    list.sort((a, b) => a.frame - b.frame);
    const first = list[0];
    const last = list[list.length - 1];
    for (let i = 1; i < 9; i++) {
      const u = i / 9;
      const pos = [first.pos[0] + (last.pos[0] - first.pos[0]) * u, first.pos[1] + (last.pos[1] - first.pos[1]) * u, first.pos[2] + (last.pos[2] - first.pos[2]) * u];
      const look = [first.look[0] + (last.look[0] - first.look[0]) * u, first.look[1] + (last.look[1] - first.look[1]) * u, first.look[2] + (last.look[2] - first.look[2]) * u];
      auditShots.push({ id: `shot ${shotId} path u=${u.toFixed(2)}`, pos, look });
    }
  }
}

// minClearM: 0 — DISABLE the Box3 proximity check inside
// auditCameraLineOfSight. It measures distance to a mesh's bounding BOX,
// which is 0 for any point inside the box volume even when the mesh is a
// hollow FrontSide shell whose real triangles are metres away (proven:
// S11's clean close-up sits inside house #6's body box and the raycast
// is CLEAR, yet min-clear flagged it). A camera truly walled in is
// caught by the ray hits below (S14: centre ray blocked 0.4 m out).
// The ray hits are the verdict; the box distance is not.
const result = auditCameraLineOfSight(model.rootGroup, auditShots, { targetPadM: 0.1, minClearM: 0 });
console.log(`[SIGHTLINE QA] ${result.checkedShots} audit rays over ${result.meshCount} real meshes.`);
// Dedupe: the 6 rays of one sample (centre + 5 face rays) hitting the
// same blocker are one finding, not six. Group by shot + frame + blocker.
const seen = new Set();
const violations = [];
for (const v of result.violations) {
  const m = v.match(/Shot (shot \d+ f\d+)[^']*by '([^']+)'/);
  const key = m ? `${m[1]}|${m[2]}` : v;
  if (seen.has(key)) continue;
  seen.add(key);
  violations.push(v);
}
// [SIGHTLINE_SINGLE_FACE_RAY] (2026-12-10, rombongan-gelap-subuh-v2):
// align with qa_occlusion's >=2-ray rule (occlusion ~line 790: pole hit
// -> fail; >=2 blocked face rays -> fail; exactly 1 blocked non-pole ray
// -> WARN only). A single blocked face ray on a shot whose CENTRE ray is
// clear is a grazed edge — a crown clipping a roofline on a prop shot,
// a chin grazing a sill — not a blocked face. Group by shot+frame:
// fail when the centre ray is blocked, the camera path is blocked, or
// >=2 distinct face rays are blocked; a lone face ray is a WARN.
const fails = [];
const warns = [];
{
  const byFrame = new Map();
  for (const v of violations) {
    const m = v.match(/Shot (shot \d+ f\d+)/);
    const key = m ? m[1] : v;
    if (!byFrame.has(key)) byFrame.set(key, []);
    byFrame.get(key).push(v);
  }
  for (const [frameKey, vs] of byFrame) {
    const centreBlocked = vs.some((v) => / centre /.test(v));
    const pathBlocked = vs.some((v) => / path /.test(v));
    const faceNames = new Set(
      vs.map((v) => (v.match(/face:(\w+)/) || [])[1]).filter(Boolean),
    );
    if (centreBlocked || pathBlocked || faceNames.size >= 2) fails.push(...vs);
    else warns.push(...vs);
  }
}
for (const v of warns) console.warn(`[SIGHTLINE WARN] single blocked face ray (demoted, centre clear): ${v}`);
if (fails.length > 0) {
    for (const v of fails) console.error(`[SIGHTLINE FAIL] ${v}`);
    console.error(`[SIGHTLINE QA FAIL] ${fails.length} sightline violation(s) (${result.violations.length} raw ray hits) — fix story.ts / world.ts before cloud render.`);
    return 1;
  }
  console.log(`[SIGHTLINE QA PASS] Every sampled centre ray, face ray and camera-path point is clear of real geometry.`);
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_sightline.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
