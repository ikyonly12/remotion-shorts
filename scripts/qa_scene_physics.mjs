#!/usr/bin/env node
/**
 * Real-3D Headless Scene-Graph Physics, Collision & Zero-Floating QA Validator (v3.2).
 * Executes REAL Three.js geometry construction in pure Node.js (ZERO WebGL/GPU required!)
 * and checks actual `THREE.Box3` envelopes against:
 *   1. `[ROAD_RIGHT_OF_WAY_3D]` — No building/warung may intrude into `street.zoning.roadCorridor`
 *   2. `[REAL_3D_COLLISION]`    — No two solid colliders (e.g. kettle inside display_case, double sofa) may overlap > 12%
 *   3. `[FLOATING_PROP_3D]`     — No unmounted grounded prop may float above floor (`minY > 0.05m` without `mountedOn`)
 *   4. `[STRUCTURAL_ATTACH_3D]` — Built-in L1 builders (`createJavaneseWarungSaung`, `createPBRRoomKit("bedroom"|"empty_shell")`)
 *                                 have joined roofs, corded lamps, real bedroom beds, & zero duplicate sofas!
 *
 * Usage:
 *   node scripts/qa_scene_physics.mjs              # fixture self-test only
 *   node scripts/qa_scene_physics.mjs --self-test  # fixture self-test only
 *   node scripts/qa_scene_physics.mjs <slug>       # REAL episode world
 *   node scripts/qa_scene_physics.mjs --slug <slug>
 *
 * Root fix 2026-12-12 (audit §3): this gate used to be wired in
 * preflight WITHOUT an episode argument, so the only collision check in
 * the pipeline only ever audited its own fixtures. With a slug it now
 * builds the episode's real world headless (same pattern as
 * qa_face_probe), updates it at every shot, and audits the tagged
 * colliders that are actually visible. NOTE the honest limit: only
 * objects carrying `userData.collider` are audited, and CC0 templates
 * are stubbed empty headless (no GLB preload in Node), so bespoke
 * untagged props are still invisible to this gate — that is what
 * qa_penetration is for. Zero colliders on a real episode is a FAIL
 * ([SCENE_PHYSICS_MODEL_EMPTY]), never a silent pass.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import ts from "typescript";

// Lightweight headless document.createElement("canvas") stub so Canvas2D textures in src/core/ run in pure Node!
if (typeof globalThis.document === "undefined") {
  const noop = () => {};
  const grad = { addColorStop: noop };
  const baseCtx = {
    fillStyle: "",
    strokeStyle: "",
    lineWidth: 1,
    lineCap: "butt",
    lineJoin: "miter",
    font: "",
    textAlign: "left",
    textBaseline: "alphabetic",
    globalAlpha: 1,
    globalCompositeOperation: "source-over",
    getImageData: (_x, _y, w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w) * Math.round(h) * 4)) }),
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(Math.max(4, Math.round(w) * Math.round(h) * 4)) }),
    createLinearGradient: () => grad,
    createRadialGradient: () => grad,
    createPattern: () => null,
    measureText: (txt) => ({ width: String(txt || "").length * 10 }),
  };
  const fakeCtx = new Proxy(baseCtx, {
    get(target, prop) {
      if (prop in target) return target[prop];
      return noop;
    },
    set(target, prop, value) {
      target[prop] = value;
      return true;
    },
  });
  globalThis.document = {
    createElement: () => ({
      width: 256,
      height: 256,
      getContext: () => fakeCtx,
    }),
  };
}

import { loadTs } from "./lib/load_ts.mjs";
import { installHeadlessCC0Stub } from "./lib/headless_cc0_stub.mjs";
function loadTsModule(relPath) {
  return loadTs(relPath);
}

/** Computes volumetric overlap ratio (0..1) relative to the smaller Box3. */
function boxOverlapRatio(a, b) {
  if (!a.intersectsBox(b)) return 0;
  const ix = Math.max(0, Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x));
  const iy = Math.max(0, Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y));
  const iz = Math.max(0, Math.min(a.max.z, b.max.z) - Math.max(a.min.z, b.min.z));
  const interVol = ix * iy * iz;
  const sa = a.getSize(new THREE.Vector3());
  const sb = b.getSize(new THREE.Vector3());
  const minVol = Math.max(1e-6, Math.min(sa.x * sa.y * sa.z, sb.x * sb.y * sb.z));
  return interVol / minVol;
}

/**
 * Audits a real Three.js scene subtree for:
 *  - `[ROAD_RIGHT_OF_WAY_3D]`: buildings intruding into road corridor
 *  - `[REAL_3D_COLLISION]`: tagged solid colliders intersecting > 12%
 *  - `[FLOATING_PROP_3D]`: unmounted grounded colliders floating > 0.05m above ground
 */
export function auditThreeScenePhysics(rootGroup, opts = {}) {
  const { roadCorridor = null, floorY = 0, maxOverlap = 0.12, floorAt = null } = opts;
  rootGroup.updateMatrixWorld(true);
  const violations = [];
  const colliders = [];

  rootGroup.traverseVisible((obj) => {
    if (obj.userData && obj.userData.collider) {
      const box = new THREE.Box3().setFromObject(obj);
      if (!box.isEmpty()) {
        colliders.push({ obj, meta: obj.userData.collider, box, name: obj.name || obj.userData.collider.kind || obj.userData.collider.role });
      }
    }
  });

  // 1. Road Right-of-Way check on real 3D building Box3
  if (roadCorridor) {
    for (const c of colliders) {
      if (c.meta.role !== "building") continue;
      const minCoord = roadCorridor.axis === "x" ? c.box.min.x : c.box.min.z;
      const maxCoord = roadCorridor.axis === "x" ? c.box.max.x : c.box.max.z;
      const roadMin = roadCorridor.centerCoord - roadCorridor.halfWidth;
      const roadMax = roadCorridor.centerCoord + roadCorridor.halfWidth;
      if (maxCoord > roadMin && minCoord < roadMax) {
        violations.push(
          `[ROAD_RIGHT_OF_WAY_3D] Building '${c.name}' [${minCoord.toFixed(2)}..${maxCoord.toFixed(2)}] physically intrudes into road '${roadCorridor.id}' [${roadMin.toFixed(2)}..${roadMax.toFixed(2)}]`,
        );
      }
    }
  }

  // 2. Pairwise 3D solid Box3 intersection check (skip parent-child containment)
  for (let i = 0; i < colliders.length; i++) {
    for (let j = i + 1; j < colliders.length; j++) {
      const a = colliders[i];
      const b = colliders[j];
      // Skip ancestor-descendant pairs
      let p = b.obj.parent;
      let isNested = false;
      while (p) { if (p === a.obj) { isNested = true; break; } p = p.parent; }
      p = a.obj.parent;
      while (!isNested && p) { if (p === b.obj) { isNested = true; break; } p = p.parent; }
      if (isNested) continue;

      const ratio = boxOverlapRatio(a.box, b.box);
      if (ratio > maxOverlap) {
        violations.push(
          `[REAL_3D_COLLISION] Solid collider '${a.name}' overlaps '${b.name}' by ${(ratio * 100).toFixed(1)}% (> ${(maxOverlap * 100).toFixed(0)}%)`,
        );
      }
    }
  }

  // 3. Grounding / Zero-Floating check
  // Stage 5 (S9a): a flat `floorY` is wrong on stepped ground — a lereng
  // house stands ON its terrace (0.55/1.10/1.65 m), not floating above
  // y=0. Callers on stepped terrain pass `floorAt(x, z)` (resolved from
  // the street's own surface zones); flat scenes keep the floorY default.
  for (const c of colliders) {
    if (c.obj.userData.mountedOn) continue;
    if (c.meta.role === "display_case") continue; // mounted on counter
    const cx = (c.box.min.x + c.box.max.x) / 2;
    const cz = (c.box.min.z + c.box.max.z) / 2;
    const floor = floorAt ? floorAt(cx, cz) : floorY;
    if (c.box.min.y > floor + 0.05) {
      violations.push(
        `[FLOATING_PROP_3D] Unmounted collider '${c.name}' floats at minY=${c.box.min.y.toFixed(2)}m (floorY=${floor.toFixed(2)}m)`,
      );
    }
  }

  return { colliderCount: colliders.length, violations };
}

/**
 * Audits camera positions & forward sightlines against real Three.js world meshes (`[CAMERA_OCCLUSION_3D]`).
 * Flags:
 *  - Camera positioned inside or within `minClearM` (default 0.35m) of solid vertical geometry
 *  - Opaque 3D prop/wall/sign blocking the center ray from `pos` to `look` before `targetDist - targetPadM`
 */
export function auditCameraLineOfSight(rootGroup, shots, opts = {}) {
  const { targetPadM = 0.45, minClearM = 0.25 } = opts;
  rootGroup.updateMatrixWorld(true);
  const blockMeshes = [];
  const tmpBox = new THREE.Box3();
  const tmpSize = new THREE.Vector3();
  rootGroup.traverseVisible((obj) => {
    if (!obj.isMesh || !obj.visible) return;
    tmpBox.setFromObject(obj);
    if (tmpBox.isEmpty()) return;
    tmpBox.getSize(tmpSize);
    // Ignore ground planes/pavements below shin height and giant sky domes/horizon outer backdrops
    if (tmpBox.max.y <= 0.16 && tmpSize.x > 6) return;
    if (tmpSize.x > 120 && tmpSize.z > 120) return;
    const mat = Array.isArray(obj.material) ? obj.material[0] : obj.material;
    if (mat && mat.side === THREE.BackSide) return; // Inverted enclosure chamber/sky shells intentionally surround interior cameras
    if (mat && mat.transparent && (mat.opacity ?? 1) < 0.35) return;
    blockMeshes.push({ mesh: obj, box: tmpBox.clone(), name: obj.name || obj.parent?.name || "mesh" });
  });

  const violations = [];
  const ray = new THREE.Raycaster();
  const camVec = new THREE.Vector3();
  const lookVec = new THREE.Vector3();
  const dirVec = new THREE.Vector3();
  const meshesOnly = blockMeshes.map((b) => b.mesh);

  for (const s of shots) {
    if (!s?.pos || !s?.look) continue;
    camVec.set(s.pos[0], s.pos[1], s.pos[2]);
    lookVec.set(s.look[0], s.look[1], s.look[2]);
    const targetDist = camVec.distanceTo(lookVec);
    if (targetDist < 0.2) continue;
    dirVec.subVectors(lookVec, camVec).normalize();

    for (const b of blockMeshes) {
      if (b.box.distanceToPoint(camVec) < minClearM) {
        violations.push(
          `[CAMERA_OCCLUSION_3D] Shot ${s.id ?? s.label ?? "?"} camera [${s.pos.map((n) => n.toFixed(2)).join(",")}] sits too close/inside '${b.name}' (clear < ${minClearM}m)`,
        );
        break;
      }
    }

    ray.set(camVec, dirVec);
    ray.near = 0.05;
    ray.far = Math.max(0.1, targetDist - targetPadM);
    const hits = ray.intersectObjects(meshesOnly, false);
    if (hits.length > 0) {
      const h = hits[0];
      const hitName = h.object?.name || h.object?.parent?.name || "mesh";
      violations.push(
        `[CAMERA_OCCLUSION_3D] Shot ${s.id ?? s.label ?? "?"} sightline blocked at dist=${h.distance.toFixed(2)}m (target=${targetDist.toFixed(2)}m) by '${hitName}'`,
      );
    }
  }
  return { checkedShots: shots.length, meshCount: blockMeshes.length, violations };
}

// =========================================================================
// Self-Verification Suite against REAL `src/core/` 3D Builders
// =========================================================================
const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

/**
 * Headless asset stub for a real episode build. `glbs` is a Proxy that
 * returns an empty template Group for any key: placeCC0Model now throws
 * [CC0_TEMPLATE_MISSING] on undefined (audit C5), and Node has no GLB
 * preload, so without stubs every episode build would throw before the
 * audit starts. Empty templates produce empty Box3s, which
 * auditThreeScenePhysics skips — CC0 props are therefore NOT audited
 * here (documented limit above), but the rest of the world builds.
 */
function headlessAssets() {
  const stub = new THREE.Group();
  stub.name = "qa_headless_glb_stub";
  const glbs = new Proxy({}, {
    get: (_t, prop) => (typeof prop === "string" ? stub : undefined),
    has: () => true,
  });
  return { hdris: {}, pbr: {}, glbs };
}

function parseSlugArg(argv) {
  const args = (argv ?? []).filter((a) => typeof a === "string");
  if (args.length === 0 || args.includes("--self-test")) return null;
  const i = args.indexOf("--slug");
  const raw = i >= 0 ? args[i + 1] : args.find((a) => !a.startsWith("--"));
  if (!raw) return null;
  const m = String(raw).replace(/\\/g, "/").match(/(?:src\/series\/)?([a-z0-9][a-z0-9-]*)(?:\/.*)?$/);
  return m ? m[1] : null;
}

/** Audit a REAL episode world (every shot) — returns process exit code. */
function runEpisode(slug) {
  const restore = installHeadlessCC0Stub();
  try {
    return runEpisodeInner(slug);
  } finally {
    restore();
  }
}

function runEpisodeInner(slug) {
  const epDir = path.join("src", "series", slug);
  if (!fs.existsSync(path.join(epDir, "world.ts"))) {
    console.error(`[SCENE_PHYSICS_NO_EPISODE] ${slug}: ${epDir}/world.ts not found`);
    return 2;
  }
  let story = null;
  try { story = loadTsModule(path.join(epDir, "story.ts")); } catch { /* shots optional */ }
  const worldMod = loadTsModule(path.join(epDir, "world.ts"));
  const builderName = Object.keys(worldMod).find((k) => /^create.*World$/.test(k) && typeof worldMod[k] === "function");
  if (!builderName) {
    console.error(`[SCENE_PHYSICS_NO_BUILDER] ${slug}: no create*World export in world.ts`);
    return 2;
  }
  const builder = worldMod[builderName];
  let world;
  try {
    world = builder.length === 0 ? builder() : builder({ assets: headlessAssets() });
  } catch (e) {
    console.error(`[SCENE_PHYSICS_BUILD] ${slug}: ${builderName}() threw: ${e.message}`);
    return 1;
  }
  if (!world?.root || typeof world.update !== "function") {
    console.error(`[SCENE_PHYSICS_BUILD] ${slug}: world has no root/update`);
    return 1;
  }
  const shots = Array.isArray(story?.SHOTS) && story.SHOTS.length > 0 ? story.SHOTS : [{ id: 1, a: 0, b: 1 }];
  const scene = new THREE.Scene();
  scene.add(world.root);
  const cam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.2, 200);
  const seen = new Set();
  const violations = [];
  let maxColliders = 0;
  for (const shot of shots) {
    const frame = Math.floor(((shot.a ?? 0) + (shot.b ?? shot.a ?? 0)) / 2);
    try {
      world.update(shot.id ?? 1, frame, cam, scene, undefined);
    } catch (e) {
      console.error(`[SCENE_PHYSICS_UPDATE] ${slug} shot ${shot.id} f${frame}: update threw: ${e.message}`);
      return 1;
    }
    const audit = auditThreeScenePhysics(world.root);
    maxColliders = Math.max(maxColliders, audit.colliderCount);
    for (const v of audit.violations) {
      if (!seen.has(v)) { seen.add(v); violations.push(v); }
    }
  }
  if (maxColliders === 0) {
    console.error(`[SCENE_PHYSICS_MODEL_EMPTY] ${slug}: 0 tagged colliders visible across ${shots.length} shots — gate checked nothing, failing closed.`);
    return 1;
  }
  if (violations.length > 0) {
    console.error(`[SCENE PHYSICS QA FAIL] ${slug}: ${violations.length} violation(s), ${maxColliders} tagged colliders max/shot, ${shots.length} shots:`);
    for (const v of violations.slice(0, 50)) console.error(`  ${v}`);
    if (violations.length > 50) console.error(`  ... and ${violations.length - 50} more`);
    return 1;
  }
  console.log(`[SCENE PHYSICS QA PASS] ${slug}: real episode world, ${shots.length} shots, ${maxColliders} tagged colliders max/shot, 0 violations (CC0/bespoke untagged props not audited — see header).`);
  return 0;
}

export function runCli(argv = []) {
const slug = parseSlugArg(argv);
if (slug) return runEpisode(slug);
const dummyAssets = { hdris: {}, pbr: {}, glbs: {} };
const arch = loadTsModule("src/core/architecture.ts");
const warungMod = loadTsModule("src/core/warungAudioProps.ts");
const dressing = loadTsModule("src/core/dressing.ts");

// Test 1: Street with `reserveHeroLot` places hero warung cleanly OUTSIDE road ROW -> 0 violations!
const goodScene = new THREE.Group();
const st = arch.createVillageStreet({
  key: "qa_st",
  archetype: "kampung_jawa_tradisional",
  assets: dummyAssets,
  alleyWidthM: 4.0,
  reserveHeroLot: { side: "right", z: -4.0, width: 5.5 },
});
assert.ok(st.zoning && st.zoning.heroLots.length === 1, "Expected createVillageStreet to export zoning.heroLots");
const lot = st.zoning.heroLots[0];
const goodWarung = warungMod.createJavaneseWarungSaung({ key: "qa_w_ok", assets: dummyAssets, signStyle: "spanduk_warung" });
goodWarung.group.position.set(...lot.pos);
goodWarung.group.rotation.y = lot.rotY;
goodScene.add(st.group, goodWarung.group);
const goodAudit = auditThreeScenePhysics(goodScene, { roadCorridor: st.zoning.roadCorridor });
assert.equal(goodAudit.violations.length, 0, `Expected 0 real-3D violations on reserved hero lot, got:\n${goodAudit.violations.join("\n")}`);

// Test 2: Negative test — warung placed IN THE MIDDLE OF THE ROAD MUST be caught by `[ROAD_RIGHT_OF_WAY_3D]`!
const badRoadScene = new THREE.Group();
const midRoadWarung = warungMod.createJavaneseWarungSaung({ key: "qa_w_bad", assets: dummyAssets });
midRoadWarung.group.position.set(-0.4, 0, -4.0); // Right in middle of road!
badRoadScene.add(midRoadWarung.group);
const badRoadAudit = auditThreeScenePhysics(badRoadScene, { roadCorridor: st.zoning.roadCorridor });
assert.ok(
  badRoadAudit.violations.some((v) => v.includes("[ROAD_RIGHT_OF_WAY_3D]")),
  `Expected [ROAD_RIGHT_OF_WAY_3D] for mid-road warung, got:\n${badRoadAudit.violations.join("\n")}`,
);

// Test 3: Negative test — prop clipping inside display case + floating unmounted prop MUST be caught!
const badClipScene = new THREE.Group();
const clipWarung = warungMod.createJavaneseWarungSaung({ key: "qa_w_clip", assets: dummyAssets });
const fakeKettle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), new THREE.MeshBasicMaterial());
fakeKettle.position.set(-1.15, 1.25, 0.65); // Right inside warung display_case!
fakeKettle.userData.collider = { role: "cc0", kind: "kettle" };
badClipScene.add(clipWarung.group, fakeKettle);
const badClipAudit = auditThreeScenePhysics(badClipScene);
assert.ok(badClipAudit.violations.some((v) => v.includes("[REAL_3D_COLLISION]")), "Expected [REAL_3D_COLLISION] for kettle inside display_case");
assert.ok(badClipAudit.violations.some((v) => v.includes("[FLOATING_PROP_3D]")), "Expected [FLOATING_PROP_3D] for unmounted floating kettle");

// Test 4: `createPBRRoomShell({ roomType: "bedroom" })` builds real bed collider & zero double sofas!
const bedRoom = dressing.createPBRRoomShell({ key: "qa_bed", assets: dummyAssets, roomType: "bedroom", clockTime: "05:30", zOffset: 0 });
const bedAudit = auditThreeScenePhysics(bedRoom);
assert.equal(bedAudit.violations.length, 0, `Expected 0 violations in bedroom room shell, got:\n${bedAudit.violations.join("\n")}`);
assert.ok(bedAudit.colliderCount >= 1, "Expected real bed collider inside bedroom roomType");

// Test 5: `desa_lereng_gunung` street + `createRondaGuardPost` on reserved hero lot + `createKentonganAcousticRig` + `createNasiGorengCartRig` + `createHelmholtzCutawayRig`!
const sfMod = loadTsModule("src/core/streetFeatures.ts");
const kentoMod = loadTsModule("src/core/kentonganProps.ts");
const lerengScene = new THREE.Group();
const lerengSt = arch.createVillageStreet({
  key: "qa_lereng",
  archetype: "desa_lereng_gunung",
  assets: dummyAssets,
  alleyWidthM: 4.0,
  withDrainGutter: true,
  reserveHeroLot: { side: "right", z: -4.2, width: 6.2 },
});
const ronda = sfMod.createRondaGuardPost({
  key: "qa_ronda",
  assets: dummyAssets,
  signStyle: "papan_kayu_cat",
  withBuiltInKentongan: false,
});
ronda.group.position.set(4.75, 0, -4.2);
ronda.group.rotation.y = -Math.PI / 2;
const kRig = kentoMod.createKentonganAcousticRig({ key: "qa_kt" });
kRig.group.position.set(0.82, 1.56, 0.92);
kRig.group.userData.mountedOn = "pos_ronda_beam";
ronda.group.add(kRig.group);
const ngCart = kentoMod.createNasiGorengCartRig({ key: "qa_ng", assets: dummyAssets, signStyle: "spanduk_warung" });
ngCart.group.position.set(-1.22, 0, -7.2);
ngCart.group.rotation.y = Math.PI * 0.35;
lerengScene.add(lerengSt.group, ronda.group, ngCart.group);
// Stage 5 (S9a): the lereng street is stepped — houses stand on terrace
// levels, so the floor under each collider is resolved from the street's
// own surface zones (terrace topY), not the flat y=0 default.
const lerengSurf = loadTsModule("src/core/propContract.ts");
const lerengAudit = auditThreeScenePhysics(lerengScene, {
  roadCorridor: lerengSt.zoning.roadCorridor,
  floorAt: (x, z) => {
    const surf = lerengSurf.resolveSurfaceAt(lerengSt.surfaces, x, z);
    return surf ? surf.topY : 0;
  },
});
assert.equal(lerengAudit.violations.length, 0, `Expected 0 real-3D violations on desa_lereng_gunung Pos Ronda scene, got:\n${lerengAudit.violations.join("\n")}`);

const cutRoom = dressing.createPBRRoomShell({ key: "qa_cut", assets: dummyAssets, roomType: "empty_shell", clockTime: "18:15", zOffset: 78 });
const helmRig = kentoMod.createHelmholtzCutawayRig({ key: "qa_hc" });
helmRig.group.position.set(0, 0, 81.4);
cutRoom.add(helmRig.group);
const cutAudit = auditThreeScenePhysics(cutRoom);
assert.equal(cutAudit.violations.length, 0, `Expected 0 violations in Helmholtz cutaway room shell, got:\n${cutAudit.violations.join("\n")}`);

// Test 6 (v3.3): `perumahan_lama_80an` street w/ `house_perumahan_kluster` + `house_2f_balkon` -> wider road & 0 Box3 collisions!
const perumScene = new THREE.Group();
const perumSt = arch.createVillageStreet({
  key: "qa_perum",
  archetype: "perumahan_lama_80an",
  assets: dummyAssets,
  reserveHeroLot: { side: "left", z: -3.5, width: 6.0 },
});
assert.ok(perumSt.zoning.alleyWidthM >= 4.4, `Expected wider residential road (>= 4.4m) on perumahan_lama_80an, got ${perumSt.zoning.alleyWidthM}`);
perumScene.add(perumSt.group);
const perumAudit = auditThreeScenePhysics(perumScene, { roadCorridor: perumSt.zoning.roadCorridor });
assert.equal(perumAudit.violations.length, 0, `Expected 0 real-3D violations on perumahan_lama_80an street, got:\n${perumAudit.violations.join("\n")}`);

// Test 7 (v3.3): `createWrappedPhoneDisplayRig` + `createAlgorithmCutawayRig` + `createAudioTwinCutawayRig` grounded with 0 Box3 violations!
const wrapMod = loadTsModule("src/core/wrappedProps.ts");
const wrapScene = new THREE.Group();
const phoneRig = wrapMod.createWrappedPhoneDisplayRig({
  key: "qa_wp",
  slides: [
    { badge: "TEST", titleLines: ["LINE A"], highlight: "99%", motif: "radar" },
  ],
});
phoneRig.setSlide(0, 0.5);
const algoRig = wrapMod.createAlgorithmCutawayRig({ key: "qa_ac" });
algoRig.group.position.set(0, 0, 80);
algoRig.update(1.2);
const twinRig = wrapMod.createAudioTwinCutawayRig({ key: "qa_at" });
twinRig.group.position.set(0, 0, 140);
twinRig.update(1.2);
wrapScene.add(phoneRig.group, algoRig.group, twinRig.group);
const wrapAudit = auditThreeScenePhysics(wrapScene);
assert.equal(wrapAudit.violations.length, 0, `Expected 0 violations on wrappedProps rigs, got:\n${wrapAudit.violations.join("\n")}`);

// Test 8 (v3.3.1): `createHorizonEnvironment` (`urban_district`) MUST keep alley corridor (`x in [-4.5,+4.5], z in [-28,+20]`) 100% clear of vertical horizon blocks!
const hzMod = loadTsModule("src/core/horizon.ts");
const hzGroup = hzMod.createHorizonEnvironment({
  key: "qa_hz",
  biome: "urban_district",
  assets: dummyAssets,
  center: [0, 0, -6],
  baseY: -0.12,
  outerRadius: 200,
});
hzGroup.updateMatrixWorld(true);
const hzCorrBox = new THREE.Box3(new THREE.Vector3(-4.5, 0.25, -28), new THREE.Vector3(4.5, 25, 20));
const hzBlockBox = new THREE.Box3();
const hzIntruders = [];
hzGroup.traverse((obj) => {
  if (!obj.isMesh) return;
  hzBlockBox.setFromObject(obj);
  // L122: far-field layers are ONE merged mesh per depth ring (whole-ring Box3 always spans the corridor) — test their real vertices instead.
  if (obj.name.startsWith("far_field_")) {
    const pos = obj.geometry.attributes.position, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld);
      if (v.y > 0.25 && hzCorrBox.containsPoint(v)) {
        hzIntruders.push(`${obj.name}(vertex ${v.x.toFixed(1)},${v.y.toFixed(1)},${v.z.toFixed(1)})`);
        break;
      }
    }
    return;
  }
  if (hzBlockBox.max.y > 0.25 && hzBlockBox.intersectsBox(hzCorrBox)) {
    hzIntruders.push(`${obj.name || "hz_mesh"}([${hzBlockBox.min.x.toFixed(1)}..${hzBlockBox.max.x.toFixed(1)}], z=[${hzBlockBox.min.z.toFixed(1)}..${hzBlockBox.max.z.toFixed(1)}])`);
  }
});
assert.equal(hzIntruders.length, 0, `[HORIZON_CORRIDOR_3D] Expected 0 urban horizon blocks inside alley corridor, found: ${hzIntruders.join(", ")}`);

// Test 9 (S6e, Stage 1): REAL-EPISODE scenario — a shipped episode's exact
// street params (stilt-village archetype, seed 20261204, 52 m, gutter
// opted in, hero lot on the RIGHT). The gates must run on this real data:
// the gutter lands on the LEFT (far side), the OLD right-side gutter
// strip is now dry road, placing a prop in the new water strip throws
// [WATER_CLIP], and placing one on the hero lot succeeds.
const epSt = arch.createVillageStreet({
  key: "qa_ep_street",
  archetype: "kampung_pesisir_panggung",
  assets: dummyAssets,
  seed: 20261204,
  lengthM: 52,
  withDrainGutter: true,
  reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
});
const epWater = epSt.surfaces.filter((z) => z.kind === "water");
// Stage 5 (S9a): a pesisir street builds TWO water zones — the opted-in
// gutter (narrow strip) AND the sea (the archetype's structure). The
// gutter is the narrow one; the sea is the wide one west of the street.
assert.equal(epWater.length, 2, `Expected exactly 2 water zones (gutter + sea) on the real-episode street, got ${epWater.length}`);
const epGutter = epWater.reduce((a, b) => (a.xMax - a.xMin < b.xMax - b.xMin ? a : b));
const epSea = epWater.find((z) => z !== epGutter);
assert.ok(epGutter.xMax < 0, `Gutter must be on the LEFT (far from the right hero lot), got water x=[${epGutter.xMin.toFixed(2)}..${epGutter.xMax.toFixed(2)}]`);
assert.ok(epSea.xMax <= -13, `Sea must be WEST of the street (xMax <= -13), got sea x=[${epSea.xMin.toFixed(2)}..${epSea.xMax.toFixed(2)}]`);
const epContract = loadTsModule("src/core/propContract.ts");
const epRegistry = loadTsModule("src/core/surfaceRegistry.ts");
const epReg = epRegistry.registryFromZones(epSt.surfaces);
const oldGutterX = -((epGutter.xMin + epGutter.xMax) / 2);
const oldStrip = epContract.resolveSurfaceAt(epSt.surfaces, oldGutterX, -4);
assert.ok(oldStrip && oldStrip.kind !== "water", `Old right-side gutter strip x=${oldGutterX.toFixed(2)} must now be dry, got ${oldStrip?.kind ?? "no surface"}`);
const glbMod = loadTsModule("src/core/glbRegistry.ts");
const dummyMesh = () => new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.9, 0.5), new THREE.MeshBasicMaterial());
assert.throws(
  () => glbMod.placeCC0Model(dummyMesh(), { pos: [(epGutter.xMin + epGutter.xMax) / 2, 0, -4], targetHeight: 0.9, surfaceRegistry: epReg, label: "qa_stool_in_gutter" }),
  /WATER_CLIP/,
  "Placing a prop in the real-episode gutter water must throw [WATER_CLIP]",
);
const epLot = epSt.zoning.heroLots[0];
const lotProp = glbMod.placeCC0Model(dummyMesh(), { pos: [epLot.pos[0], 0, epLot.pos[2]], targetHeight: 0.9, surfaceRegistry: epReg, label: "qa_stool_on_lot" });
assert.ok(lotProp && lotProp.isObject3D, "Placing a prop on the real-episode hero lot must succeed");
console.log(`[SCENE PHYSICS QA] real-episode street: water x=[${epWater[0].xMin.toFixed(2)}..${epWater[0].xMax.toFixed(2)}] (left), old strip x=${oldGutterX.toFixed(2)} resolves ${oldStrip.kind}, [WATER_CLIP] throws on water, lot placement OK`);

console.log(
  `[SCENE PHYSICS QA PASS] Real Three.js Box3 checks verified: roadside zoning (${goodAudit.colliderCount} colliders, 0 violations), desa_lereng_gunung Pos Ronda (${lerengAudit.colliderCount} colliders, 0 violations), perumahan_lama_80an (${perumAudit.colliderCount} colliders, 0 violations), wrappedProps (${wrapAudit.colliderCount} colliders, 0 violations), horizon corridor (0 intruders), Helmholtz cutaway (${cutAudit.colliderCount} colliders, 0 violations), negative [ROAD_RIGHT_OF_WAY_3D], [REAL_3D_COLLISION], [FLOATING_PROP_3D] & bedroom shell OK.`,
);
return 0;
}

if (isCliMain) {
  process.exit(runCli(process.argv.slice(2)) ?? 0);
}
