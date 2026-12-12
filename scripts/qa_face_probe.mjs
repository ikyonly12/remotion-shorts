#!/usr/bin/env node
/**
 * G2 — Real face probe (pre-render, no pixels).
 *
 * WHY: qa_sightline raycasts real meshes but aims at face points GUESSED
 * around the camera look point (look +/- 0.11 m). When the look point is
 * not exactly on the face (seated actor, lean, head tilt, camera look set
 * at chest height) the guessed points miss the real head and the gate
 * reports "Sightline bersih" while the stills show the bench backrest
 * across Kang Udin's eyes (lampu-pos-ronda S1/S4/S5 before FIX7: two
 * rounds of camera moves failed, then the set was re-staged). Backtest:
 * qa_sightline PASSES on the pre-FIX7 props.ts. This gate must FAIL it.
 *
 * HOW: run the episode's REAL world exactly like the composition does —
 * create*World(), then world.update(shotId, f, cam, scene) for each
 * sampled frame — so the camera, every actor billboard (position, yaw,
 * mirror, scale, sit/stand mode, lean, head tilt) and every set mesh are
 * where the render puts them. Actor cards are drawn into a
 * geometry-recording canvas (scripts/lib/geom_canvas.mjs): the head fill
 * (Pen.shadedFill with the skin shade) gives the TRUE head polygon on the
 * card. A grid of points inside that polygon is mapped card -> world and
 * a ray is cast from the camera to each point. A ray blocked by any other
 * mesh before it reaches the face counts as a blocked face sample.
 *
 * Alpha-tested / transparent cards (other actors, foliage, signs drawn on
 * canvas) only block where their recorded fills actually cover the hit
 * UV, so a ray through the empty part of a tree card does not count.
 * Non-occluders are skipped: fog / glow / god-ray planes (additive or
 * opacity < 0.35, or depthWrite off), invisible objects, lines/points,
 * ground contact blobs.
 *
 * Checks per sampled frame, per actor whose face is on screen:
 *   [FACE_BLOCKED]   > blockMax of face samples blocked by another mesh
 *   [FACE_CROPPED]   > cropMax of face samples outside the 9:16 frame
 *                    (only for faces that are partly on screen)
 *   [FACE_PROBE_EMPTY] an actor card has no recorded head polygon
 *                    (back view / helmet etc.) -> info only
 * Faces smaller than --min-face (fraction of frame height) are background
 * extras and are reported as warnings only.
 *
 * WAIVERS (per-episode, SHOT_CONTRAST_WAIVERS precedent, L-MUS-017): an
 * episode may declare in its own story.ts
 *   export const FACE_PROBE_WAIVERS = [{ shot, actor, check, reason }]
 * check is "FACE_BLOCKED" or "FACE_CROPPED"; actor is the pool key shown in
 * the message (e.g. "udin_sit"). Use it only for an INTENDED cover, e.g. a
 * phone held to the ear (Ep3 S17 hp_di_telinga). Entries without a reason
 * are warned and ignored; an unused waiver warns.
 *
 * Usage:
 *   node scripts/qa_face_probe.mjs --slug <slug> [--shot <id>] [--frames N]
 *        [--block-max 0.15] [--core-max 0.10] [--crop-max 0.10] [--min-face 0.035]
 *        [--report] [--json out.json]
 * Exit 1 on any hard violation, 0 when clean, 2 on usage / build error.
 * --report (legacy episodes) prints everything and exits 0.
 * FACE_PROBE_DEBUG=1 prints actor/blocker geometry for triage.
 */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { installGeomCanvas, canvasCovers, pointInPoly } from "./lib/geom_canvas.mjs";

installGeomCanvas();
const require = createRequire(import.meta.url);
const THREE = require("three");
const { loadTs } = await import("./lib/load_ts.mjs");
// Headless CC0 seam (2026-12-12, audit C5): placeCC0Model throws
// [CC0_TEMPLATE_MISSING] on an undefined template, and Node has no GLB
// preload, so without this stub every episode build died here with
// exit 2 before a single face was probed (Ep1: sandal_adi_biru_1).
// Same seam as qa_scene_physics slug mode / qa_penetration: undefined
// template -> empty stub Group for this gate only, strict original
// restored after. CC0 props are therefore not occluders headless
// (empty Box3) — documented limit, same as before the C5 throw.
// Dynamic import AFTER installGeomCanvas(), like loadTs above.
const { installHeadlessCC0Stub } = await import("./lib/headless_cc0_stub.mjs");

const SU = 0.00216;
const SH_SKIN = [0.96, 0.86, 0.84];

function arg(args, name, def = null) {
  const i = args.indexOf(name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : def;
}

function patchPenForHeads(toon) {
  const Pen = toon.Pen;
  if (!Pen || Pen.prototype.__faceProbePatched) return;
  const orig = Pen.prototype.shadedFill;
  Pen.prototype.shadedFill = function (pts, base, shadow, ...rest) {
    let isHead = false;
    try { isHead = typeof base === "string" && shadow === toon.mul(base, SH_SKIN); } catch { /* not a colour */ }
    if (isHead && this.g?.canvas) this.g.canvas.__markHead = true;
    try { return orig.call(this, pts, base, shadow, ...rest); }
    finally { if (this.g?.canvas) this.g.canvas.__markHead = false; }
  };
  Pen.prototype.__faceProbePatched = true;
}

function effectiveVisible(o) {
  for (let p = o; p; p = p.parent) if (p.visible === false) return false;
  return true;
}

function nonOccluder(mat) {
  if (!mat) return true;
  if (mat.visible === false || mat.colorWrite === false) return true;
  if (mat.blending === THREE.AdditiveBlending) return true;
  if (mat.transparent && (mat.opacity ?? 1) < 0.35) return true;
  if (mat.transparent && mat.depthWrite === false) return true; // fog sheets, glows, light shafts
  return false;
}

function labelOf(o) {
  const names = [];
  for (let p = o; p && names.length < 3; p = p.parent) if (p.name) names.push(p.name);
  if (o.userData?.actorKey) return `actor:${o.userData.actorKey}`;
  return names.length ? names.join(" < ") : `${o.geometry?.type ?? "mesh"}#${o.id}`;
}

function actorKeyOf(actor) {
  const k = actor.r?.key ?? "";
  // pool key = `${cw}x${ch}|${cw}x${ch}|${p.key}`
  const parts = k.split("|");
  return parts[parts.length - 1] || `actor#${actor.mesh.id}`;
}

function cardPxToWorld(mesh, canvas, px, py) {
  const u = px / canvas.width, v = 1 - py / canvas.height;
  const local = new THREE.Vector3((u - 0.5) * 600 * SU, (v - 0.5) * 1000 * SU + 475 * SU, 0);
  return mesh.localToWorld(local);
}

function headSamples(head, n = 9) {
  const [x0, y0, x1, y1] = head.bbox;
  const out = [];
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const x = x0 + ((i + 0.5) / n) * (x1 - x0), y = y0 + ((j + 0.5) / n) * (y1 - y0);
    if (head.polys.some((p) => pointInPoly(x, y, p))) out.push([x, y]);
  }
  return out;
}

/** Does this intersection actually block (opaque surface at the hit)? */
function hitBlocks(hit) {
  const o = hit.object;
  const mat = Array.isArray(o.material) ? o.material[hit.face?.materialIndex ?? 0] : o.material;
  if (nonOccluder(mat)) return false;
  const img = mat.map?.image;
  if ((mat.alphaTest > 0 || mat.transparent) && img?.__isGeomCanvas && hit.uv) {
    const flip = mat.map.flipY !== false;
    const x = hit.uv.x * img.width, y = (flip ? 1 - hit.uv.y : hit.uv.y) * img.height;
    return canvasCovers(img, x, y) === true;
  }
  return true;
}

export function sampleFrames(shot, n) {
  const span = Math.max(1, shot.b - shot.a);
  const fs_ = new Set();
  for (let i = 0; i < n; i++) fs_.add(Math.min(shot.b - 1, shot.a + Math.round((span - 1) * (n === 1 ? 0.5 : i / (n - 1)))));
  return [...fs_].filter((f) => f >= shot.a);
}

export function normalizeFaceWaivers(raw) {
  if (raw == null) return [];
  if (!Array.isArray(raw)) throw new Error("FACE_PROBE_WAIVERS must be an array of { shot, actor, check, reason }");
  return raw.map((w) => ({
    shot: w?.shot,
    actor: w?.actor,
    check: w?.check,
    reason: w?.reason,
    valid: Number.isFinite(w?.shot) && typeof w?.actor === "string" && w.actor.length > 0
      && (w?.check === "FACE_BLOCKED" || w?.check === "FACE_CROPPED")
      && typeof w?.reason === "string" && w.reason.trim().length > 0,
    used: false,
  }));
}

const dbg = process.env.FACE_PROBE_DEBUG ? (...a) => console.log("  dbg", ...a) : null;

/**
 * Load an episode's real world once. Returns a probe context, or { error }.
 * ctx.camOverride = [x,y,z] makes the world's own camera writer
 * (cam.position.set in applyShotLighting) place the camera there instead,
 * so actors re-face the NEW camera exactly as in a render (G3 solver).
 */
export function setupProbe(slug) {
  const epDir = path.join("src/series", slug);
  if (!fs.existsSync(path.join(epDir, "world.ts"))) return { error: `[FACE_PROBE_NO_WORLD] ${epDir}/world.ts not found` };
  const toon = loadTs(path.resolve("src/core/toon.ts"));
  patchPenForHeads(toon);
  const cast = loadTs(path.resolve("src/core/cast.ts"));
  if (cast.Pool && !cast.Pool.prototype.__faceProbePatched) {
    const origReq = cast.Pool.prototype.req;
    cast.Pool.prototype.req = function (key, w, h, k, draw) {
      const tagged = (pen) => { if (pen?.g?.canvas) pen.g.canvas.__actorKey = String(key).split("|").pop(); return draw(pen); };
      return origReq.call(this, key, w, h, k, tagged);
    };
    cast.Pool.prototype.__faceProbePatched = true;
  }
  const story = loadTs(path.resolve(epDir, "story.ts"));
  let waivers;
  try { waivers = normalizeFaceWaivers(story.FACE_PROBE_WAIVERS); }
  catch (e) { return { error: `[FACE_PROBE_WAIVER] ${slug}: ${e.message}` }; }
  const worldMod = loadTs(path.resolve(epDir, "world.ts"));
  const builderName = Object.keys(worldMod).find((k) => /^create.*World$/.test(k) && typeof worldMod[k] === "function");
  if (!builderName) return { error: `[FACE_PROBE_NO_BUILDER] ${slug}: no create*World export` };
  const builder = worldMod[builderName];
  let world;
  const restoreCC0 = installHeadlessCC0Stub();
  try { world = builder.length === 0 ? builder() : builder({ assets: { hdris: {}, pbr: {}, glbs: {} } }); }
  catch (e) { return { error: `[FACE_PROBE_BUILD] ${slug}: ${builderName}() threw: ${e.message}` }; }
  finally { restoreCC0(); }
  if (!world?.root || typeof world.update !== "function") return { error: `[FACE_PROBE_BUILD] ${slug}: world has no root/update` };

  const scene = new THREE.Scene();
  scene.add(world.root);
  const cam = new THREE.PerspectiveCamera(46, 1080 / 1920, 0.05, 2000);
  const ray = new THREE.Raycaster();
  ray.layers.enableAll();
  const ctx = { slug, story, world, scene, cam, ray, waivers, camOverride: null, lastLook: null };
  const origSet = cam.position.set.bind(cam.position);
  cam.position.set = (x, y, z) => (ctx.camOverride ? origSet(...ctx.camOverride) : origSet(x, y, z));
  const origLook = cam.lookAt.bind(cam);
  cam.lookAt = (x, y, z) => {
    ctx.lastLook = x?.isVector3 ? x.toArray() : [x, y, z];
    return origLook(x, y, z);
  };
  return ctx;
}

/** world.update + measure every on-screen actor face. Returns { recs } or { error }. */
export function measureFrame(ctx, shot, f, { minFace = 0.035 } = {}) {
  const { world, scene, cam, ray } = ctx;
  ctx.lastLook = null;
  try { world.update(shot.id, f, cam, scene, undefined); }
  catch (e) { return { error: `[FACE_PROBE_UPDATE] shot ${shot.id} f${f}: update threw: ${e.message}` }; }
  cam.updateMatrixWorld(true);
  cam.updateProjectionMatrix();
  scene.updateMatrixWorld(true);
  const actorMeshes = [];
  world.root.traverse((o) => {
    if (o.isMesh && effectiveVisible(o) && o.material?.map?.image?.__heads && Math.abs((o.geometry?.parameters?.height ?? 0) - 1000 * SU) < 1e-6) actorMeshes.push(o);
  });
  const occluders = [];
  world.root.traverse((o) => { if ((o.isMesh || o.isInstancedMesh) && effectiveVisible(o)) occluders.push(o); });

  const recs = [];
  const empty = [];
  for (const mesh of actorMeshes) {
    const canvas = mesh.material.map.image;
    const key = canvasKey(canvas) ?? `actor#${mesh.id}`;
    mesh.userData.actorKey = key;
    const heads = canvas.__heads;
    if (!heads.length) { empty.push(key); continue; }
    const head = heads[heads.length - 1];
    const pts = headSamples(head);
    if (dbg) {
      const c = head.bbox;
      const P0 = cardPxToWorld(mesh, canvas, (c[0] + c[2]) / 2, (c[1] + c[3]) / 2);
      dbg(`actor ${key} shot ${shot.id} f${f} canvas ${canvas.width}x${canvas.height} heads=${heads.length} head centre=${P0.toArray().map((v) => v.toFixed(2))} cam=${cam.position.toArray().map((v) => v.toFixed(2))}`);
    }
    if (!pts.length) continue;
    let onScreen = 0, off = 0, blocked = 0, coreOn = 0, coreBlocked = 0;
    const [hx0, hy0, hx1, hy1] = head.bbox;
    // eyes / nose / mouth zone: central 60 % of the head width, 30-85 % of its height
    const isCore = (x, y) => Math.abs(x - (hx0 + hx1) / 2) <= 0.3 * (hx1 - hx0) && y >= hy0 + 0.3 * (hy1 - hy0) && y <= hy0 + 0.85 * (hy1 - hy0);
    const blockers = new Map();
    let yMin = Infinity, yMax = -Infinity;
    const centre = new THREE.Vector3();
    for (const [px, py] of pts) {
      const P = cardPxToWorld(mesh, canvas, px, py);
      centre.add(P);
      const ndc = P.clone().project(cam);
      const inside = ndc.z < 1 && ndc.z > -1 && Math.abs(ndc.x) <= 1 && Math.abs(ndc.y) <= 1;
      if (ndc.z < 1) { yMin = Math.min(yMin, ndc.y); yMax = Math.max(yMax, ndc.y); }
      if (!inside) { off++; continue; }
      onScreen++;
      const core = isCore(px, py);
      if (core) coreOn++;
      const dir = P.clone().sub(cam.position);
      const dist = dir.length();
      ray.set(cam.position, dir.normalize());
      ray.near = 0; ray.far = Math.max(0, dist - 1e-4); // no slack: a post 1 cm in front of the card (piercing it) is a real blocker (Ep6 S5)
      const hits = ray.intersectObjects(occluders, false);
      const hit = hits.find((h) => h.object !== mesh && hitBlocks(h));
      if (hit) {
        blocked++;
        if (core) coreBlocked++;
        const name = hit.object.userData?.actorKey ? `actor:${hit.object.userData.actorKey}` : labelOf(hit.object);
        blockers.set(name, (blockers.get(name) ?? 0) + 1);
        if (dbg) {
          const o = hit.object;
          const bb = new THREE.Box3().setFromObject(o);
          const mat = Array.isArray(o.material) ? o.material[0] : o.material;
          dbg(`hit ${name} ${o.geometry?.type} d=${hit.distance.toFixed(2)}/${dist.toFixed(2)} box=${bb.min.toArray().map((v) => v.toFixed(2))}..${bb.max.toArray().map((v) => v.toFixed(2))} ${mat?.type} transparent=${mat?.transparent} opacity=${mat?.opacity}`);
        }
      }
    }
    if (onScreen === 0) continue; // face not in this frame at all
    const faceH = Number.isFinite(yMax) ? (yMax - yMin) / 2 : 0; // fraction of frame height
    const total = pts.length;
    const rec = { shot: shot.id, frame: f, actor: key, samples: total, onScreen, off, blocked, coreOn, coreBlocked, faceH: +faceH.toFixed(3), blockers: Object.fromEntries(blockers) };
    const who = [...blockers.entries()].sort((x, y) => y[1] - x[1]).map(([n, c]) => `${n} (${c})`).join(", ");
    recs.push({ rec, who, bFrac: blocked / onScreen, cFrac: off / total, coreFrac: coreOn ? coreBlocked / coreOn : 0, centre: centre.divideScalar(pts.length).toArray() });
  }
  // Subject = a face at least minFace tall AND at least half the size of the largest face in this frame.
  // Smaller faces are background extras: their blocks are warnings (crowd layering is staging, not a defect).
  const biggest = Math.max(0, ...recs.map((x) => x.rec.faceH));
  for (const r of recs) {
    const extra = /^(crowd|warga|extra|villager|bg|figuran)[_-]/i.test(r.rec.actor);
    r.rec.subject = r.rec.faceH >= minFace && r.rec.faceH >= 0.5 * biggest && (!extra || r.rec.faceH >= biggest);
  }
  return { recs, empty, look: ctx.lastLook, camPos: cam.position.toArray(), fov: cam.fov };
}

export function runFaceProbe(opts) {
  // Stub spans build AND every world.update() (props may be placed
  // per-shot), then the strict placeCC0Model is restored so other
  // gates in the same process keep failing on a missing template.
  const restoreCC0 = installHeadlessCC0Stub();
  try {
    return runFaceProbeInner(opts);
  } finally {
    restoreCC0();
  }
}

function runFaceProbeInner({ slug, onlyShot = null, frames = 5, blockMax = 0.15, coreMax = 0.1, cropMax = 0.1, minFace = 0.035 }) {
  const ctx = setupProbe(slug);
  if (ctx.error) return ctx;
  const { story, waivers } = ctx;
  const shots = (story.SHOTS ?? []).filter((s) => onlyShot === null || s.id === onlyShot);
  const results = [];
  const violations = [];
  const warnings = [];
  const waive = (rec, check, msg) => {
    // Waiver actor may be the base cast id ("laras") or the full pool
    // key ("laras_front_sit_chair_..."): pool keys embed pose/lip/breath
    // variants, so an exact-only match made base-id waivers dead letters
    // (Ep4 macro waivers never fired). Base id matches its variants.
    const w = waivers.find((x) => x.valid && x.shot === rec.shot && (x.actor === rec.actor || rec.actor.startsWith(`${x.actor}_`)) && x.check === check);
    if (!w) return false;
    w.used = true;
    warnings.push(`${msg} — WAIVED: ${w.reason}`);
    return true;
  };

  for (const shot of shots) {
    for (const f of sampleFrames(shot, frames)) {
      const m = measureFrame(ctx, shot, f, { minFace });
      if (m.error) { violations.push(m.error); continue; }
      for (const key of m.empty) warnings.push(`[FACE_PROBE_EMPTY] shot ${shot.id} f${f} ${key}: no head polygon on the card (back view / covered head)`);
      for (const { rec, who, bFrac, cFrac, coreFrac } of m.recs) {
        results.push(rec);
        if (bFrac > blockMax || coreFrac > coreMax) {
          const msg = `[FACE_BLOCKED] shot ${rec.shot} f${rec.frame} ${rec.actor}: ${Math.round(bFrac * 100)}% of face / ${Math.round(coreFrac * 100)}% of eyes-nose-mouth blocked (face ${Math.round(rec.faceH * 100)}% of frame) by ${who}`;
          if (!rec.subject) warnings.push(`${msg} — not the frame's subject, warning only`);
          else if (!waive(rec, "FACE_BLOCKED", msg)) violations.push(msg);
        }
        // Macro/insert shot: subject is the prop detail, actor face
        // cropped out of frame is the framing, not a defect (edit_list
        // insert). FACE_BLOCKED above still applies.
        if (cFrac > cropMax && rec.subject && !(shot.insert === true || shot.size === "macro")) {
          const msg = `[FACE_CROPPED] shot ${rec.shot} f${rec.frame} ${rec.actor}: ${Math.round(cFrac * 100)}% of face outside the 9:16 frame`;
          if (!waive(rec, "FACE_CROPPED", msg)) violations.push(msg);
        }
      }
    }
  }
  for (const w of waivers) {
    if (!w.valid) warnings.push(`[FACE_PROBE_WAIVER_INVALID] ${JSON.stringify({ shot: w.shot, actor: w.actor, check: w.check })}: needs numeric shot, actor key, check FACE_BLOCKED|FACE_CROPPED and a reason — ignored`);
    else if (!w.used && (onlyShot === null || onlyShot === w.shot)) warnings.push(`[FACE_PROBE_WAIVER_UNUSED] shot ${w.shot} ${w.actor} ${w.check}: nothing to waive — remove it`);
  }
  return { results, violations, warnings, shots: shots.length };
}

function canvasKey(canvas) {
  return canvas.__actorKey ?? null;
}

export function runCli(args = process.argv.slice(2)) {
  const slug = arg(args, "--slug");
  if (!slug) { console.error("Usage: node scripts/qa_face_probe.mjs --slug <slug> [--shot <id>] [--frames N] [--report] [--json out.json]"); return 2; }
  const t0 = Date.now();
  const r = runFaceProbe({
    slug,
    onlyShot: arg(args, "--shot") !== null ? Number(arg(args, "--shot")) : null,
    frames: Number(arg(args, "--frames", 5)),
    blockMax: Number(arg(args, "--block-max", 0.15)),
    coreMax: Number(arg(args, "--core-max", 0.1)),
    cropMax: Number(arg(args, "--crop-max", 0.1)),
    minFace: Number(arg(args, "--min-face", 0.035)),
  });
  if (r.error) { console.error(r.error); return 2; }
  const jsonOut = arg(args, "--json");
  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(r, null, 2));
  for (const w of r.warnings) console.log(`[FACE_PROBE WARN] ${w}`);
  for (const v of r.violations) console.log(v);
  console.log(`[FACE_PROBE] ${slug}: ${r.shots} shots, ${r.results.length} face samples, ${r.violations.length} violations, ${r.warnings.length} warnings (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
  if (args.includes("--report")) return 0;
  return r.violations.length ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) process.exit(runCli());
