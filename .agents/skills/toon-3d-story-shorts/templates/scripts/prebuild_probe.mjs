#!/usr/bin/env node
/**
 * prebuild_probe.mjs — ADVISORY pre-build probe for a story.ts + world.ts.
 *
 * This is a PROBE, not a gate: it ALWAYS exits 0 (except a CLI usage error
 * or a failing --self-test) and only prints findings. The BUILDER reads the
 * findings and decides what to fix; nothing here blocks a build.
 *
 * What it checks, per shot (cameras sampled at u = 0 / 0.5 / 1 from the
 * story's own evaluator, same pattern as qa_sightline.mjs):
 *
 *   Check 1 — NDC head-box: for every person the shot's beat declares
 *   (speakingActor + passiveActors, each with `pos` and optional
 *   `headHeight`, default 1.48 standing), project the head box — centre
 *   at base + headHeight, crown +0.30, chin -0.20, side edges +/-0.25 m
 *   along the camera-right axis — into NDC (9:16, same projectNdc math
 *   as out/qa/tiba-tiba-desember/ndc_check.mjs). Reports the worst |ndc|
 *   per shot and flags shots with |ndc| > 0.9 (head at / cut by the frame
 *   edge). Shots whose subject is not a person (prop macro, board
 *   cutaway) or whose beat declares no actors are SKIPPED with a reason —
 *   a vacuous pass is worse than an honest skip.
 *
 *   Check 2 — camera enclosure (the S24 gap): for every sampled camera,
 *   cast 7 rays — the 6 world-axis directions plus the look direction —
 *   and flag the sample when >= 5 of the 7 hit a real mesh within
 *   <= 0.35 m (the camera is walled in inside a shell). The 0.35 m
 *   threshold is deliberate: a clean close-up sitting inside a house
 *   AABB (S11) has real triangles metres away in every direction, so it
 *   stays clean — only a camera with surfaces pressed against it on most
 *   sides flags. The rays are cast DOUBLE-SIDED on purpose: a FrontSide
 *   raycast from INSIDE a closed solid hits nothing (every face is a
 *   backface from the inside) — that blindness is exactly why S24's
 *   orbit-through-the-roof passed every gate. Double-sided here measures
 *   "is there a real triangle within 0.35 m in this direction", not
 *   "is the front face visible". Materials are restored afterwards.
 *   LIMIT: the >= 5/7 rule catches a camera inside a COMPACT enclosed
 *   volume (all faces near). A camera inside a WIDE THIN shell (the old
 *   S24 roof slab: 8.6 x 0.08 m) only scores the +/-Y rays (2/7) — the
 *   horizontal rays run inside the slab plane and hit the far edge
 *   metres away. NEITHER this probe NOR the sightline gate catches that
 *   case (a FrontSide raycast from inside a shell hits nothing, whichever
 *   direction it is cast) — only PRE-VIZ catches it: the builder sees the
 *   plain-colour frame. Do not claim otherwise.
 *
 * Geometry comes from scripts/qa_geometry.mjs buildModel() — the same
 * replay the sightline gate uses. Whatever buildModel cannot replay
 * (e.g. interior room shells built with the episode-local `box()`
 * helper) is invisible to Check 2 as well; the probe says so when the
 * model is thin.
 *
 * Usage:
 *   node scripts/prebuild_probe.mjs <story.ts path> [--world <world.ts path>] [--self-test]
 *   --self-test runs synthetic unit tests with no episode (exit 1 if any fails):
 *     (a) camera inside a 0.5 m box must flag enclosed,
 *     (b) a point 2 m outside the box must be clean,
 *     (c) NDC projection of a straight-ahead head must be near zero.
 */
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { fileURLToPath } from "node:url";
import { loadTsModule, buildModel } from "./qa_geometry.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ASPECT = 9 / 16; // vertical 1080x1920 video
const NDC_LIMIT = 0.9;
const ENCLOSE_DIST_M = 0.35;
const ENCLOSE_MIN_HITS = 5; // of 7 rays
const THIN_SLAB_Y_DIST_M = 0.25;
const DEFAULT_HEAD_HEIGHT = 1.48; // standing; beats declare 1.24 for seated
const SEATED_HEAD_HEIGHT_WARN = 1.32;
const HEAD_HALF_WIDTH = 0.25;
const HEAD_CROWN_UP = 0.3;
const HEAD_CHIN_DOWN = 0.2;

// ---- small vector math (same conventions as ndc_check.mjs) ----
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const norm = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Project a world point to NDC (x/y in [-1, 1] inside the frame). */
function projectNdc(pt, cam) {
  const fwd = norm(sub(cam.look, cam.pos));
  const right = norm(cross(fwd, [0, 1, 0]));
  const up = norm(cross(right, fwd));
  const rel = sub(pt, cam.pos);
  const z = dot(rel, fwd);
  if (z <= 0.2) return { x: 99, y: 99, inFront: false };
  const tanHalf = Math.tan(((cam.fov * 0.5) * Math.PI) / 180);
  return { x: dot(rel, right) / (z * tanHalf * ASPECT), y: dot(rel, up) / (z * tanHalf), inFront: true };
}

/** The 5 head-box points: centre / crown / chin / left edge / right edge. */
function headPoints(actor) {
  const [x, baseY, z] = actor.pos;
  const cy = baseY + (actor.headHeight ?? DEFAULT_HEAD_HEIGHT);
  return {
    centre: [x, cy, z],
    crown: [x, cy + HEAD_CROWN_UP, z],
    chin: [x, cy - HEAD_CHIN_DOWN, z],
    left: [x - HEAD_HALF_WIDTH, cy, z],
    right: [x + HEAD_HALF_WIDTH, cy, z],
  };
}

// ---- camera sampling: execute the story's own evaluator ----
// (same pattern as qa_sightline.mjs sampleCameras, but u = 0 / 0.5 / 1)
function sampleCameras(storyMod) {
  const out = [];
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : null;
  const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || storyMod.camAt || storyMod.baseCameraAt || null;
  const frameEval = typeof storyMod.evalCam === "function" ? storyMod.evalCam : null;
  if (!shots || !(shotEval || frameEval)) return out;
  for (const s of shots) {
    const span = Math.max(1, s.b - s.a);
    const frames = [...new Set([s.a, Math.floor((s.a + s.b) / 2), Math.max(s.a, s.b - 1)])];
    for (const f of frames) {
      try {
        const c = shotEval ? shotEval(s.id, f) : frameEval(f);
        if (c && Array.isArray(c.pos) && Array.isArray(c.look)) {
          out.push({ shot: s.id, frame: f, subject: s.subject ?? null, pos: c.pos.slice(0, 3), look: c.look.slice(0, 3), fov: c.fov ?? 46 });
        }
      } catch (e) {
        console.warn(`[PROBE WARN] shot ${s.id} f${f}: evaluator threw (${e.message}) — sample skipped.`);
      }
    }
  }
  return out;
}

// ---- beat / actor resolution ----
// Beats live in the episode's breakdown.ts (STORY_BREAKDOWN.beats); the
// story module maps shots to beats via SHOT_BEATS. Each beat declares
// speakingActor and/or passiveActors: { id, pos, headHeight? }.
function resolveBeats(storyPath, storyMod) {
  const storyDir = path.dirname(storyPath);
  let beats = null;
  const fromMod = (m) => {
    if (!m) return null;
    if (m.STORY_BREAKDOWN && Array.isArray(m.STORY_BREAKDOWN.beats)) return m.STORY_BREAKDOWN.beats;
    if (Array.isArray(m.STORY_BEATS)) return m.STORY_BEATS;
    return null;
  };
  beats = fromMod(storyMod);
  if (!beats) {
    const breakdownPath = path.join(storyDir, "breakdown.ts");
    if (fs.existsSync(breakdownPath)) {
      try { beats = fromMod(loadTsModule(breakdownPath)); } catch (e) {
        console.warn(`[PROBE WARN] could not load breakdown.ts (${e.message}) — no beat actors.`);
      }
    }
  }
  const shotBeats = storyMod.SHOT_BEATS && typeof storyMod.SHOT_BEATS === "object" ? storyMod.SHOT_BEATS : null;
  return { beats: beats ?? [], shotBeats };
}

function effectiveHeadHeight(actor) {
  if (actor.headHeight != null) return { hh: actor.headHeight, seatedNote: null };
  const posture = `${actor.mode ?? ""} ${actor.pose ?? ""}`.toLowerCase();
  if (/crouch|squat|jongkok/.test(posture)) {
    return { hh: 1.04, seatedNote: `${actor.id} omits crouch headHeight (inferred 1.04)` };
  }
  if (/\bsit\b|seated|duduk|kneel|lutut|sleep_desk/.test(posture)) {
    return { hh: 1.24, seatedNote: `${actor.id} omits seated headHeight (inferred 1.24)` };
  }
  return { hh: DEFAULT_HEAD_HEIGHT, seatedNote: null };
}

function beatActors(beat) {
  if (!beat) return [];
  const list = [];
  if (beat.speakingActor && Array.isArray(beat.speakingActor.pos)) list.push(beat.speakingActor);
  if (Array.isArray(beat.passiveActors)) {
    for (const a of beat.passiveActors) if (a && Array.isArray(a.pos)) list.push(a);
  }
  return list;
}

// ---- Check 1: NDC head-box ----
function checkNdc(samples, beats, shotBeats) {
  const personIds = new Set();
  for (const b of beats) for (const a of beatActors(b)) if (a.id) personIds.add(a.id);
  const byShot = new Map();
  for (const s of samples) {
    if (!byShot.has(s.shot)) byShot.set(s.shot, []);
    byShot.get(s.shot).push(s);
  }
  const rows = [];
  for (const [shotId, cams] of [...byShot.entries()].sort((a, b) => a[0] - b[0])) {
    const subject = cams[0].subject;
    const beatId = shotBeats ? shotBeats[shotId] : null;
    const beat = beatId != null ? beats.find((b) => b.id === beatId) : null;
    const actors = beatActors(beat);
    if (!subject || !personIds.has(subject)) {
      rows.push({ shot: shotId, status: "SKIP", reason: `subject '${subject ?? "(none)"}' is not a declared person — prop/cutaway shot, no head box to check`, worst: null });
      continue;
    }
    if (actors.length === 0) {
      rows.push({ shot: shotId, status: "SKIP", reason: `subject '${subject}' is a person but beat ${beatId ?? "(unknown)"} declares no actors (no pos/headHeight)`, worst: null });
      continue;
    }
    let worst = 0;
    let worstActor = null;
    let worstPoint = null;
    let worstU = null;
    for (const cam of cams) {
      const u = cam.frame; // frame identifies the sample; u label derived below
      for (const actor of actors) {
        // Side edges along the CAMERA-right axis (a head facing the
        // camera has its left/right across the view, not along world x).
        const fwd = norm(sub(cam.look, cam.pos));
        let right = norm(cross(fwd, [0, 1, 0]));
        if (len(right) < 0.5) right = [1, 0, 0];
        const [x, baseY, z] = actor.pos;
        const { hh } = effectiveHeadHeight(actor);
        const cy = baseY + hh;
        const pts = {
          centre: [x, cy, z],
          crown: [x, cy + HEAD_CROWN_UP, z],
          chin: [x, cy - HEAD_CHIN_DOWN, z],
          left: [x - right[0] * HEAD_HALF_WIDTH, cy, z - right[2] * HEAD_HALF_WIDTH],
          right: [x + right[0] * HEAD_HALF_WIDTH, cy, z + right[2] * HEAD_HALF_WIDTH],
        };
        for (const [name, p] of Object.entries(pts)) {
          const n = projectNdc(p, cam);
          const m = Math.max(Math.abs(n.x), Math.abs(n.y));
          if (m > worst) { worst = m; worstActor = actor.id; worstPoint = name; worstU = u; }
        }
      }
    }
    const seatedNotes = actors.map((a) => effectiveHeadHeight(a).seatedNote).filter(Boolean);
    rows.push({
      shot: shotId, status: worst > NDC_LIMIT || seatedNotes.length ? "FLAG" : "OK",
      reason: `actors: ${actors.map((a) => `${a.id}(hh=${effectiveHeadHeight(a).hh})`).join(", ")} — worst |ndc| ${worst.toFixed(2)}` +
        (worstActor ? ` (${worstActor} ${worstPoint} @ f${worstU})` : "") +
        (seatedNotes.length ? ` [${seatedNotes.join("; ")}]` : ""),
      worst,
    });
  }
  return rows;
}

// ---- Check 2: camera enclosure ----
// Mesh filter mirrors auditCameraLineOfSight (qa_scene_physics.mjs):
// skip ground planes, giant sky domes, BackSide shells and near-invisible
// transparent materials. Everything else is a real surface.
const _meshBoxMap = new WeakMap();
function collectBlockMeshes(rootGroup) {
  rootGroup.updateMatrixWorld(true);
  const meshes = [];
  const tmpSize = new THREE.Vector3();
  rootGroup.traverseVisible((obj) => {
    if (!obj.isMesh || !obj.visible) return;
    const tmpBox = new THREE.Box3().setFromObject(obj);
    if (tmpBox.isEmpty()) return;
    tmpBox.getSize(tmpSize);
    if (tmpBox.max.y <= 0.16 && tmpSize.x > 6) return; // ground / pavement
    if (tmpSize.x > 120 && tmpSize.z > 120) return; // sky dome / horizon
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (mat && mat.side === THREE.BackSide) return; // inverted chamber shell
    if (mat && mat.transparent && (mat.opacity ?? 1) < 0.35) return;
    _meshBoxMap.set(obj, tmpBox.clone().expandByScalar(ENCLOSE_DIST_M + 0.02));
    meshes.push(obj);
  });
  return meshes;
}

const AXES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const AXIS_NAMES = ["+X", "-X", "+Y", "-Y", "+Z", "-Z"];

function isEnclosedHits(hits) {
  if (hits.length >= ENCLOSE_MIN_HITS) return { enclosed: true, reason: `${hits.length}/7 rays` };
  const byDir = new Map(hits.map((h) => [h.dir, h]));
  const py = byDir.get("+Y"), ny = byDir.get("-Y");
  if (py && ny && py.dist <= THIN_SLAB_Y_DIST_M && ny.dist <= THIN_SLAB_Y_DIST_M && (py.object === ny.object || py.dist + ny.dist <= ENCLOSE_DIST_M)) {
    return { enclosed: true, reason: `thin_slab_Y (+Y ${py.dist.toFixed(2)}m, -Y ${ny.dist.toFixed(2)}m)` };
  }
  for (const [a, b] of [["+X", "-X"], ["+Z", "-Z"]]) {
    const ha = byDir.get(a), hb = byDir.get(b);
    if (ha && hb && ha.object && ha.object === hb.object) {
      return { enclosed: true, reason: `thin_slab_${a[1]} (${a} ${ha.dist.toFixed(2)}m, ${b} ${hb.dist.toFixed(2)}m)` };
    }
  }
  return { enclosed: false, reason: null };
}

/** Count, for one camera, how many of the 7 rays hit a mesh within ENCLOSE_DIST_M. */
function enclosureHits(meshes, cam) {
  const ray = new THREE.Raycaster();
  ray.near = 0.01;
  ray.far = ENCLOSE_DIST_M;
  const origin = new THREE.Vector3(cam.pos[0], cam.pos[1], cam.pos[2]);
  const nearMeshes = [];
  for (const m of meshes) {
    const eb = _meshBoxMap.get(m);
    if (!eb || eb.containsPoint(origin)) nearMeshes.push(m);
  }
  if (nearMeshes.length === 0) return [];
  const lookDir = norm(sub(cam.look, cam.pos));
  const dirs = [...AXES, lookDir];
  const names = [...AXIS_NAMES, "look"];
  const hits = [];
  for (let i = 0; i < dirs.length; i++) {
    ray.set(origin, new THREE.Vector3(dirs[i][0], dirs[i][1], dirs[i][2]));
    const found = ray.intersectObjects(nearMeshes, false);
    if (found.length > 0) {
      const h = found[0];
      hits.push({ dir: names[i], dist: h.distance, mesh: h.object?.name || h.object?.parent?.name || "mesh", object: h.object });
    }
  }
  return hits;
}

function checkEnclosure(samples, model) {
  if (!model.rootGroup) return { rows: [], meshCount: 0, note: "no rootGroup in geometry model — enclosure check skipped" };
  const meshes = collectBlockMeshes(model.rootGroup);
  if (meshes.length === 0) return { rows: [], meshCount: 0, note: "geometry model has 0 raycastable meshes — enclosure verdicts would be vacuous" };
  // Double-sided raycast for this check ONLY (see header): FrontSide
  // rays from inside a closed solid hit nothing. Restore afterwards.
  const touched = new Map();
  for (const m of meshes) {
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) {
      if (mat && mat.side !== THREE.DoubleSide && !touched.has(mat)) {
        touched.set(mat, mat.side);
        mat.side = THREE.DoubleSide;
      }
    }
  }
  try {
    const byShot = new Map();
    for (const s of samples) {
      if (!byShot.has(s.shot)) byShot.set(s.shot, []);
      byShot.get(s.shot).push(s);
    }
    const rows = [];
    for (const [shotId, cams] of [...byShot.entries()].sort((a, b) => a[0] - b[0])) {
      let worst = null;
      let worstEnc = { enclosed: false, reason: null };
      for (const cam of cams) {
        const hits = enclosureHits(meshes, cam);
        const enc = isEnclosedHits(hits);
        if (!worst || (enc.enclosed && !worstEnc.enclosed) || (enc.enclosed === worstEnc.enclosed && hits.length > worst.hits.length)) {
          worst = { frame: cam.frame, hits };
          worstEnc = enc;
        }
      }
      rows.push({
        shot: shotId,
        status: worstEnc.enclosed ? "FLAG" : "OK",
        hits: worst.hits.length,
        detail: worst.hits.length > 0
          ? `worst sample f${worst.frame}: ${worst.hits.length}/7 rays within ${ENCLOSE_DIST_M} m${worstEnc.reason ? ` [${worstEnc.reason}]` : ""} (${worst.hits.map((h) => `${h.dir} ${h.dist.toFixed(2)}m '${h.mesh}'`).join(", ")})`
          : `worst sample f${worst.frame}: 0/7 rays within ${ENCLOSE_DIST_M} m`,
      });
    }
    return { rows, meshCount: meshes.length, note: null };
  } finally {
    for (const [mat, side] of touched) mat.side = side;
  }
}

// ---- Self-test (synthetic, no episode) ----
function selfTest() {
  console.log("[PROBE SELF-TEST] synthetic checks, no episode involved");
  let pass = true;
  const ok = (name, cond, detail) => {
    console.log(`  ${cond ? "PASS" : "FAIL"} ${name}${detail ? ` — ${detail}` : ""}`);
    if (!cond) pass = false;
  };

  // (a) camera inside a compact 0.5 m box must flag enclosed (7/7 rays
  // hit within 0.25 m); (b) a point 2 m outside must be clean.
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.5, 0.5, 0.5),
    new THREE.MeshBasicMaterial(),
  );
  box.name = "selftest-box";
  box.position.set(0, 0, 0);
  const scene = new THREE.Group();
  scene.add(box);
  scene.updateMatrixWorld(true);
  const meshes = collectBlockMeshes(scene);
  const origSides = new Map();
  for (const m of meshes) {
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    for (const mat of mats) if (mat && !origSides.has(mat)) { origSides.set(mat, mat.side); mat.side = THREE.DoubleSide; }
  }
  try {
    const inside = enclosureHits(meshes, { pos: [0, 0, 0], look: [0, 0, -5], fov: 46 });
    ok("(a) camera inside 0.5 m box flags enclosed", inside.length >= ENCLOSE_MIN_HITS, `${inside.length}/7 rays hit`);
    const outside = enclosureHits(meshes, { pos: [2, 0, 0], look: [0, 0, 0], fov: 46 });
    ok("(b) point 2 m outside box is clean", outside.length === 0, `${outside.length}/7 rays hit`);
  } finally {
    for (const [mat, side] of origSides) mat.side = side;
  }

  // (c) NDC probe on a straight-ahead camera gives a near-zero |ndc|.
  const cam = { pos: [0, 1.6, 0], look: [0, 1.5, -5], fov: 46 };
  const n = projectNdc([0, DEFAULT_HEAD_HEIGHT, -5], cam);
  const worst = Math.max(Math.abs(n.x), Math.abs(n.y));
  ok("(c) NDC straight-ahead head is near frame centre", worst < 0.1, `worst |ndc| ${worst.toFixed(3)}`);

  // (d) Thin horizontal roof slab: only +Y/-Y rays hit (< 5/7), MUST STILL flag enclosed.
  const slab = new THREE.Mesh(new THREE.BoxGeometry(6, 0.16, 6), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
  slab.name = "selftest-roof-slab";
  const slabScene = new THREE.Group();
  slabScene.add(slab);
  slabScene.updateMatrixWorld(true);
  const slabHits = enclosureHits(collectBlockMeshes(slabScene), { pos: [0, 0, 0], look: [0, 0, -5], fov: 46 });
  const slabEnc = isEnclosedHits(slabHits);
  ok("(d) camera inside thin roof slab flags enclosed despite < 5/7 rays", slabHits.length < ENCLOSE_MIN_HITS && slabEnc.enclosed, `${slabHits.length}/7 rays (${slabEnc.reason})`);

  // (e) Seated posture without explicit headHeight resolves 1.24 + seated note.
  const sitHh = effectiveHeadHeight({ id: "pak_sit", pos: [0, 0, 0], mode: "sit" });
  ok("(e) seated actor defaults to 1.24m with warning", sitHh.hh === 1.24 && Boolean(sitHh.seatedNote), `hh=${sitHh.hh}`);

  console.log(pass ? "[PROBE SELF-TEST] ALL PASS" : "[PROBE SELF-TEST] FAILURES — fix the probe before using it");
  return pass;
}

// ---- main ----
export function runCli(args = process.argv.slice(2)) {
  if (args.includes("--self-test")) {
    return selfTest() ? 0 : 1;
  }
  const storyArg = args.find((a) => !a.startsWith("--"));
  const opt = (name) => {
    const i = args.indexOf(name);
    return i >= 0 ? args[i + 1] : null;
  };
  if (!storyArg) {
    console.error("Usage: node scripts/prebuild_probe.mjs <story.ts path> [--world <world.ts path>] [--self-test]");
    return 2;
  }
  const storyPath = path.resolve(storyArg);
  const worldPath = path.resolve(opt("--world") || path.join(path.dirname(storyPath), "world.ts"));
  process.chdir(REPO_ROOT);

  const t0 = Date.now();
  console.log(`[PROBE] story=${path.relative(REPO_ROOT, storyPath)} world=${path.relative(REPO_ROOT, worldPath)}`);
  console.log("[PROBE] ADVISORY only — findings below, exit code is always 0.");

  let storyMod = null;
  try {
    storyMod = loadTsModule(storyPath);
  } catch (e) {
    console.log(`[PROBE] FINDING: story.ts could not be executed (${e.message}) — no camera samples, both checks skipped.`);
    console.log(`[PROBE] done in ${((Date.now() - t0) / 1000).toFixed(1)}s — 0 findings (probe itself could not run)`);
    return 0;
  }
  const samples = sampleCameras(storyMod);
  console.log(`[PROBE] ${samples.length} camera samples (u = 0 / 0.5 / 1 per shot)`);
  if (samples.length === 0) {
    console.log("[PROBE] FINDING: no camera samples parsed from story.ts — both checks skipped.");
    console.log(`[PROBE] done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    return 0;
  }

  const { beats, shotBeats } = resolveBeats(storyPath, storyMod);

  console.log(`\n[PROBE] Check 1 — NDC head-box (flag |ndc| > ${NDC_LIMIT})`);
  const ndcRows = checkNdc(samples, beats, shotBeats);
  let ndcFlags = 0;
  for (const r of ndcRows) {
    if (r.status === "FLAG") ndcFlags++;
    console.log(`  S${r.shot} ${r.status} — ${r.reason}`);
  }

  console.log(`\n[PROBE] Check 2 — camera enclosure (flag >= ${ENCLOSE_MIN_HITS}/7 rays or thin-slab Y within ${ENCLOSE_DIST_M} m)`);
  let encFlags = 0;
  if (!fs.existsSync(worldPath)) {
    console.log("  FINDING: no world.ts — enclosure check skipped (NDC check above still stands).");
  } else {
    const model = buildModel(worldPath);
    for (const e of model.errors) console.log(`  [PROBE WARN] geometry model note: ${e}`);
    console.log(`  geometry: ${model.houseGroups} house groups + ${model.boxes.length} boxes + ${model.rootGroup ? "real mesh scene" : "NO MESH SCENE"}${model.unreplayable.length ? `; unreplayable: ${model.unreplayable.join(" | ")}` : ""}`);
    if (model.hasStreetCall && model.houseGroups === 0) {
      console.log("  FINDING: street declared but replay produced 0 house groups — enclosure verdicts would be vacuous.");
    }
    const enc = checkEnclosure(samples, model);
    if (enc.note) console.log(`  FINDING: ${enc.note}.`);
    else console.log(`  raycastable meshes: ${enc.meshCount}`);
    for (const r of enc.rows) {
      if (r.status === "FLAG") encFlags++;
      console.log(`  S${r.shot} ${r.status} — ${r.detail}`);
    }
    if (model.boxes.length > 0 && enc.meshCount === 0) {
      console.log("  NOTE: boxes exist but no raycastable meshes — interior shells built with the episode-local box() helper are NOT replayed by buildModel, so Check 2 cannot see them.");
    }
  }

  console.log(`\n[PROBE] summary: Check 1 (NDC) ${ndcFlags} flag(s), Check 2 (enclosure) ${encFlags} flag(s) — advisory, fix at the builder's judgement.`);
  console.log(`[PROBE] done in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "prebuild_probe.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
