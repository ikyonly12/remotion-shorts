#!/usr/bin/env node
/**
 * G3 — Camera solver (pre-render, no pixels).
 *
 * WHY: when a subject's face is blocked (G2 qa_face_probe), the old loop was
 * "move the camera by eye -> render stills -> look -> move again". Ep6 S1
 * took two such rounds and still failed before the set was re-staged.
 * This solver does the search in code, before any still is rendered.
 *
 * HOW: same real world as qa_face_probe (create*World + world.update). For a
 * shot it measures the current camera on the sampled frames, then tries
 * cameras ORBITED around each frame's own look point (same look = same
 * framing intent): yaw +/-24 deg, pitch +/-12 deg, distance x0.85..1.15.
 * The world's own camera writer is redirected (ctx.camOverride), so actors
 * re-face the new camera exactly as in a render. A candidate passes when
 * every face that was the frame's subject with the current camera is still
 * on screen, not cropped, not blocked, about the same size (x0.8..1.25), and
 * the camera is not inside / behind solid geometry. Cheapest moves first.
 *
 * Output per shot: OK (nothing to fix) | up to 3 candidates with the new
 * camera position for the first sampled frame and the move in words |
 * PERLU RE-STAGE (no camera near the current one works: move the set or the
 * actor, not the camera — Ep6 FIX7 lesson).
 *
 * Usage:
 *   node scripts/qa_camera_solver.mjs --slug <slug> [--shot <id>] [--frames 3] [--json out.json]
 *   (no --shot: solves every shot that fails qa_face_probe on the sampled frames)
 * Exit 0 always (advisory tool); 2 on usage / build error.
 */
import fs from "node:fs";
import { createRequire } from "node:module";
import { setupProbe, measureFrame, sampleFrames } from "./qa_face_probe.mjs";

const require = createRequire(import.meta.url);
const THREE = require("three");

const LIM = { blockMax: 0.15, coreMax: 0.1, cropMax: 0.1, minFace: 0.035 };
const YAWS = [0, -8, 8, -16, 16, -24, 24];
const PITCHES = [0, 6, -6, 12, -12];
const DISTS = [1, 0.85, 1.15];

function arg(args, name, def = null) {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
}

const bad = (r) => r.bFrac > LIM.blockMax || r.coreFrac > LIM.coreMax || r.cFrac > LIM.cropMax;
const near = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.35;

/** Orbit camera pos around look by yaw (about world up) and pitch (about camera right), scale distance. */
function orbit(pos, look, yawDeg, pitchDeg, ds) {
  const L = new THREE.Vector3(...look);
  const v = new THREE.Vector3(...pos).sub(L);
  v.applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(yawDeg));
  const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), v).normalize();
  if (right.lengthSq() > 0) v.applyAxisAngle(right, THREE.MathUtils.degToRad(-pitchDeg));
  v.multiplyScalar(ds);
  return L.add(v).toArray();
}

function cameraBuried(ctx, pos, look) {
  // a ray from the look point back to the camera that hits solid geometry first
  // means the camera sits behind / inside a wall or prop
  const L = new THREE.Vector3(...look);
  const dir = new THREE.Vector3(...pos).sub(L);
  const dist = dir.length();
  ctx.ray.set(L, dir.normalize());
  ctx.ray.near = 0.05;
  ctx.ray.far = dist;
  const occ = [];
  ctx.world.root.traverse((o) => {
    if ((o.isMesh || o.isInstancedMesh) && o.visible && !o.material?.map?.image?.__heads) {
      const m = Array.isArray(o.material) ? o.material[0] : o.material;
      if (m && m.visible !== false && !m.transparent && m.colorWrite !== false) occ.push(o);
    }
  });
  const hit = ctx.ray.intersectObjects(occ, false)[0];
  return hit ? (hit.object.name || hit.object.parent?.name || hit.object.geometry?.type) : null;
}

function describe(base, cand, look) {
  const B = new THREE.Vector3(...base);
  const C = new THREE.Vector3(...cand);
  const L = new THREE.Vector3(...look);
  const fwd = L.clone().sub(B).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const d = C.clone().sub(B);
  const parts = [];
  const side = d.dot(right);
  if (Math.abs(side) > 0.03) parts.push(`${Math.abs(side).toFixed(2)} m ke ${side > 0 ? "kanan" : "kiri"}`);
  if (Math.abs(d.y) > 0.03) parts.push(`${Math.abs(d.y).toFixed(2)} m ${d.y > 0 ? "naik" : "turun"}`);
  const along = d.dot(fwd);
  if (Math.abs(along) > 0.03) parts.push(`${Math.abs(along).toFixed(2)} m ${along > 0 ? "maju" : "mundur"}`);
  return parts.length ? parts.join(", ") : "tetap";
}

export function solveShot(ctx, shot, frames = 3) {
  const fs_ = sampleFrames(shot, frames);
  ctx.camOverride = null;
  const base = [];
  for (const f of fs_) {
    const m = measureFrame(ctx, shot, f, LIM);
    if (m.error) return { shot: shot.id, status: "ERROR", error: m.error };
    if (!m.look) return { shot: shot.id, status: "UNSUPPORTED", error: "world.update did not call cam.lookAt — camera writer not recognised" };
    base.push({ f, look: m.look, camPos: m.camPos, subjects: m.recs.filter((r) => r.rec.subject) });
  }
  const failing = base.flatMap((b) => b.subjects.filter(bad).map((r) => `f${b.f} ${r.rec.actor.split("_")[0]}`));
  if (!failing.length) return { shot: shot.id, status: "OK" };

  const cands = [];
  for (const ds of DISTS) for (const pitch of PITCHES) for (const yaw of YAWS) {
    if (yaw === 0 && pitch === 0 && ds === 1) continue;
    cands.push({ yaw, pitch, ds, cost: Math.abs(yaw) / 8 + Math.abs(pitch) / 6 + Math.abs(Math.log(ds)) / 0.15 });
  }
  cands.sort((a, b) => a.cost - b.cost);
  const found = [];
  let tried = 0;
  for (const c of cands) {
    if (found.length >= 3) break;
    tried++;
    let ok = true;
    let why = "";
    const poses = [];
    for (const b of base) {
      const pos = orbit(b.camPos, b.look, c.yaw, c.pitch, c.ds);
      poses.push(pos);
      if (pos[1] < 0.25) { ok = false; why = "kamera di bawah tanah"; break; }
      const buried = cameraBuried(ctx, pos, b.look);
      if (buried) { ok = false; why = `kamera di balik ${buried}`; break; }
      ctx.camOverride = pos;
      const m = measureFrame(ctx, shot, b.f, LIM);
      ctx.camOverride = null;
      if (m.error) { ok = false; why = m.error; break; }
      for (const s of b.subjects) {
        const r = m.recs.find((x) => near(x.centre, s.centre));
        if (!r) { ok = false; why = `wajah ${s.rec.actor.split("_")[0]} keluar frame`; break; }
        if (bad(r)) { ok = false; why = "wajah masih tertutup/terpotong"; break; }
        const ratio = r.rec.faceH / Math.max(1e-6, s.rec.faceH);
        if (ratio < 0.8 || ratio > 1.25) { ok = false; why = "ukuran wajah berubah terlalu jauh"; break; }
      }
      if (!ok) break;
    }
    if (ok) {
      const b0 = base[0];
      found.push({
        yaw: c.yaw, pitch: c.pitch, dist: c.ds,
        frame: b0.f,
        pos: poses[0].map((v) => +v.toFixed(3)),
        look: b0.look.map((v) => +v.toFixed(3)),
        move: describe(b0.camPos, poses[0], b0.look),
      });
    }
    void why;
  }
  ctx.camOverride = null;
  return {
    shot: shot.id,
    status: found.length ? "FIXABLE" : "RESTAGE",
    failing,
    current: { frame: base[0].f, pos: base[0].camPos.map((v) => +v.toFixed(3)), look: base[0].look.map((v) => +v.toFixed(3)) },
    candidates: found,
    tried,
  };
}

export function runCli(args = process.argv.slice(2)) {
  const slug = arg(args, "--slug");
  if (!slug) { console.error("Usage: node scripts/qa_camera_solver.mjs --slug <slug> [--shot <id>] [--frames 3] [--json out.json]"); return 2; }
  const t0 = Date.now();
  const ctx = setupProbe(slug);
  if (ctx.error) { console.error(ctx.error); return 2; }
  const onlyShot = arg(args, "--shot") !== null ? Number(arg(args, "--shot")) : null;
  const frames = Number(arg(args, "--frames", 3));
  const shots = (ctx.story.SHOTS ?? []).filter((s) => onlyShot === null || s.id === onlyShot);
  const out = [];
  for (const shot of shots) {
    const r = solveShot(ctx, shot, frames);
    if (r.status === "OK" && onlyShot === null) continue;
    out.push(r);
    if (r.status === "OK") console.log(`[CAM_SOLVER] S${r.shot}: OK — no subject face blocked or cropped`);
    else if (r.status === "FIXABLE") {
      console.log(`[CAM_SOLVER] S${r.shot}: ${r.failing.join(", ")} -> ${r.candidates.length} camera(s) that fix it (look kept at [${r.current.look}]):`);
      console.log(`   now   f${r.current.frame} pos [${r.current.pos}]`);
      r.candidates.forEach((c, i) => console.log(`   ${i + 1}.    pos [${c.pos}]  (${c.move}; orbit yaw ${c.yaw}°, pitch ${c.pitch}°, dist x${c.dist})`));
    } else if (r.status === "RESTAGE") {
      console.log(`[CAM_SOLVER] S${r.shot}: ${r.failing.join(", ")} -> PERLU RE-STAGE: no camera within yaw ±24°, pitch ±12°, dist ±15% keeps the subject clear (${r.tried} tried). Move the set piece or the actor, not the camera.`);
    } else console.log(`[CAM_SOLVER] S${r.shot}: ${r.status} ${r.error ?? ""}`);
  }
  const jsonOut = arg(args, "--json");
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(out, null, 2));
  console.log(`[CAM_SOLVER] ${slug}: ${out.filter((r) => r.status === "FIXABLE").length} fixable, ${out.filter((r) => r.status === "RESTAGE").length} need re-stage (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  return 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(runCli());
