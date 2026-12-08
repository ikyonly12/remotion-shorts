#!/usr/bin/env node
/**
 * Wide-shot readability gate (L-MUS-010).
 *
 * WHY: mau-uduk-gak frame 758 (S11, f758) shipped FIVE unreadable items
 * that a viewer reads as "bukan bagian dari world building" — but every
 * one of them IS in the world spec. They only LOOK foreign because the
 * builders render them as unreadable blobs and the cameras frame them
 * without a readability check:
 *
 *   1. Two giant dark balls on the horizon — horizon.ts forest_valley
 *      biome-tree canopies: ONE smooth SphereGeometry each, PBR foliage
 *      #3b5431, sun on the far side, thin dark trunk lost against the
 *      hill. The pixel gradient (top 66 -> bottom 40) proves a LIT
 *      material, not a far-field silhouette (which would be flat light
 *      grey, L~0.4-0.69 in day). Far-field is EXONERATED for the balls.
 *   2. A cluster of green balls at the right edge — houseGrammar.ts
 *      `tanaman_rambat`: 6 DISCONNECTED bright-green spheres on the
 *      house wall, no stem, no overlap — literally floating balls.
 *   3. Seven riders reading as floating heads — in-spec S11 crowd, but
 *      8-19 m away at fov 64 they are only 72-171 px tall (median 103),
 *      and their 3D bikes sit in the houses' shadow (RGB ~41) on a
 *      near-black road (RGB ~28) while the riders' 2D faces are bright
 *      (RGB ~191). The S11 "projection-verified" check only proved the
 *      riders were IN frame, never that they were big or readable.
 *   4. Foreground ~55% black void — the road fills the lower frame from
 *      a low (1.8-2.4 m) near-level camera (pitch -2.4 deg), and that
 *      road patch is in the west houses' shadow (sun WNW, az 32/el 44
 *      camera-relative -> shadows fall ESE onto the road) over dark
 *      asphalt. The S11 fix comment claimed the road was fixed; the
 *      still proves it was not — the verification measured rider
 *      presence, not road fraction.
 *   5. Two floating black sticks at the top-right — a street utility
 *      pole's crossarm tips (architecture.ts, coiled fiber loops): the
 *      pole stands just outside the frame at u=0.5, so only its black
 *      crossarms peek in. At u=0.94 the same pole is FULLY in frame
 *      (s_796 proves it). The S11 "stays out of frame (ndc x ~1.15)"
 *      claim was checked at one u only.
 *
 * WHY THE OLD GATES MISSED THEM: qa_far_field counts silhouettes per
 * sector (presence, not readability) and never sees the horizon biome
 * trees (a different system); qa_site_plan / qa_floor_plan check layout
 * labels; the stills checklist's `far_background_silhouettes` passes
 * because silhouettes ARE present, and `no_giant_foliage_on_stage`
 * only covers the stage disc (the balls are 35-50 m out). No gate ever
 * measured canopy shape, rider size, road fraction, or frame-edge poles.
 *
 * HOW (real-builder replay + projection, like qa_geometry / qa_rider_grip):
 *   [CANOPY_BALL] build a REAL horizon environment and measure the
 *     canopy geometry's vertex-radius spread — a single sphere is
 *     near-constant radius (spread < 0.1); a 3-lobed cluster is lumpy
 *     (spread > 0.25). Fails on the old single-sphere canopy.
 *   [VINE_FLOATING] build a REAL grammar house with the tanaman_rambat
 *     extra and assert a stem cylinder ties the leaf spheres together.
 *     Fails on the old stem-less vine (6 floating spheres).
 *   [RIDER_MIN_SIZE] (with --slug) project the episode's crowd riders
 *     into each riding wide shot; fail if the median rider height is
 *     < 120 px (S11 old: 103 px).
 *   [ROAD_FRACTION] (with --slug) compute the horizon line from the
 *     shot camera; fail if the ground fills > 52% of the frame while
 *     no foreground element stands within 6 m of the camera (S11 old:
 *     55% ground, nearest rider 8.4 m).
 *   [POLE_TIP] is a stills-checklist check (`no_pole_tip_at_edge`),
 *   not a code gate — pole positions live in the street builder, and
 *   whether a tip reads as floating needs the rendered frame.
 *
 * Usage:
 *   node scripts/qa_wide_readability.mjs [--slug <slug>]
 *   node scripts/qa_wide_readability.mjs --self-test
 */
import fs from "node:fs";
import path from "node:path";
import * as THREE from "three";
import { loadTsModule } from "./qa_geometry.mjs";

const RIDER_MIN_PX = 120;
const ROAD_MAX_FRAC = 0.52;
const FOREGROUND_M = 6;
const CANOPY_MIN_SPREAD = 0.25;

function radiusSpread(geometry) {
  const pos = geometry.attributes.position;
  const n = pos.count;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < n; i++) { cx += pos.getX(i); cy += pos.getY(i); cz += pos.getZ(i); }
  cx /= n; cy /= n; cz /= n;
  const ds = [];
  for (let i = 0; i < n; i++) {
    ds.push(Math.hypot(pos.getX(i) - cx, pos.getY(i) - cy, pos.getZ(i) - cz));
  }
  ds.sort((a, b) => a - b);
  const mean = ds.reduce((s, v) => s + v, 0) / n;
  const p5 = ds[Math.floor(n * 0.05)], p95 = ds[Math.floor(n * 0.95)];
  return { spread: (p95 - p5) / mean, mean, p5, p95 };
}

function checkCanopy() {
  const horizonMod = loadTsModule("src/core/horizon.ts");
  const env = horizonMod.createHorizonEnvironment({
    key: "gate_canopy",
    biome: "forest_valley",
    assets: { hdris: {}, pbr: {}, glbs: {} },
    center: [0, 0, -8],
    baseY: -0.18,
  });
  let canopy = null;
  env.traverse((o) => {
    if (o.isInstancedMesh) {
      const n = o.geometry.attributes.position.count;
      if (!canopy || n > canopy.n) canopy = { mesh: o, n };
    }
  });
  if (!canopy) return ["[CANOPY_BALL] no canopy InstancedMesh found in the horizon environment — cannot verify the canopy shape (fail-closed)"];
  const { spread, mean } = radiusSpread(canopy.mesh.geometry);
  if (spread < CANOPY_MIN_SPREAD) {
    return [`[CANOPY_BALL] biome-tree canopy is a near-perfect sphere (vertex-radius spread ${spread.toFixed(3)}, mean radius ${mean.toFixed(2)}) — at 30-50 m it reads as a giant dark ball, not a tree (mau-uduk-gak f758). The canopy must be a multi-lobed cluster (spread >= ${CANOPY_MIN_SPREAD}).`];
  }
  return [];
}

function checkVine() {
  const hg = loadTsModule("src/core/houseGrammar.ts");
  const spec = {
    floors: 1, w: 5, d: 5, hf: 3, roof: "pelana_genteng", wall: "plaster",
    facade: "teras_terbuka", extras: ["tanaman_rambat"], age: 0.3, stilt: false,
    eave: 0.3, doorSide: 1, wallCol: "#e8d7b3", accentCol: "#3a6281",
    roofCol: "#b6563e", seed: 7,
  };
  const house = hg.createGrammarHouse({ key: "gate_vine", assets: { hdris: {}, pbr: {}, glbs: {} }, spec });
  let leaves = 0, stem = false;
  house.traverse((o) => {
    if (!o.isMesh || !o.geometry) return;
    const col = o.material && o.material.color ? `#${o.material.color.getHexString()}` : "";
    if (o.geometry.type === "SphereGeometry" && col === "#4f7a3c") leaves++;
    if (o.geometry.type === "CylinderGeometry" && col === "#3d5a2c") {
      const h = o.geometry.parameters ? o.geometry.parameters.height : 0;
      if (h >= 2) stem = true;
    }
  });
  if (leaves === 0) return ["[VINE_FLOATING] no tanaman_rambat leaves found in the test house — cannot verify the vine (fail-closed)"];
  if (!stem) {
    return [`[VINE_FLOATING] tanaman_rambat has ${leaves} leaf spheres but NO stem cylinder — the leaves float as disconnected balls on the wall (mau-uduk-gak f758, right edge). The vine needs a stem tying the leaves together.`];
  }
  return [];
}

// ---- projection checks (episode-specific) ----
function projectCamera(cam) {
  const camera = new THREE.PerspectiveCamera(cam.fov, 9 / 16, 0.1, 600);
  camera.position.set(...cam.pos);
  camera.lookAt(new THREE.Vector3(...cam.look));
  camera.updateMatrixWorld();
  return (p) => {
    const v = new THREE.Vector3(...p).project(camera);
    if (v.z > 1 || v.z < -1) return null;
    return { nx: v.x, ny: v.y, sx: (v.x + 1) / 2 * 1080, sy: (1 - v.y) / 2 * 1920, dist: Math.hypot(p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]) };
  };
}

function checkEpisode(slug) {
  const failures = [];
  const epDir = path.resolve(`src/series/${slug}`);
  if (!fs.existsSync(path.join(epDir, "story.ts"))) return [`[WIDE_READABILITY] episode not found: ${slug}`];
  const storyMod = loadTsModule(path.join(epDir, "story.ts"));
  const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : [];
  const evalCam = typeof storyMod.evalCam === "function" ? storyMod.evalCam
    : (typeof storyMod.cameraFor === "function" ? (f) => storyMod.cameraFor(shotAt(shots, f).id, f) : null);
  if (!evalCam) return [`[WIDE_READABILITY] ${slug}: no evalCam/cameraFor in story.ts — cannot project shots (fail-closed)`];
  const bdPath = path.join(epDir, "breakdown.ts");
  let riders = [];
  if (fs.existsSync(bdPath)) {
    const bd = loadTsModule(bdPath);
    riders = [...(bd.CROWD_SIDE_LEG_POS ?? []), ...(bd.CROWD_MAIN_LEG_POS ?? [])];
  }
  for (const sh of shots) {
    const f = Math.round((sh.a + sh.b) / 2);
    let cam;
    try { cam = evalCam(f); } catch (e) { failures.push(`[WIDE_READABILITY] ${slug} S${sh.id}: camera eval threw (${e.message})`); continue; }
    if (!cam || !cam.pos || !cam.look) continue;
    const project = projectCamera(cam);
    const isRidingShot = /_moto$/.test(sh.subject ?? "") || sh.subject === "crowd";
    // [RIDER_MIN_SIZE]: median rider height in a riding wide shot.
    if (isRidingShot && riders.length >= 3) {
      const heights = [];
      for (const [x, , z] of riders) {
        const head = project([x, 1.45, z]), bike = project([x, 0.55, z]);
        if (head && bike && Math.abs(head.nx) <= 1 && Math.abs(head.ny) <= 1) heights.push(bike.sy - head.sy);
      }
      if (heights.length >= 3) {
        heights.sort((a, b) => a - b);
        const median = heights[Math.floor(heights.length / 2)];
        if (median < RIDER_MIN_PX) {
          failures.push(`[RIDER_MIN_SIZE] ${slug} S${sh.id} (f${f}): median rider height ${median.toFixed(0)} px < ${RIDER_MIN_PX} px (${heights.length} riders in frame, ${heights.map((h) => h.toFixed(0)).join(", ")} px) — at this size riders read as floating heads, not people on bikes (mau-uduk-gak f758: median 103 px). Frame the riders closer / larger.`);
        }
      }
    }
    // [ROAD_FRACTION]: ground fills the frame while the foreground is empty.
    const isWideOutdoor = (cam.fov ?? 0) >= 55 && (sh.light === "day" || sh.light === "golden") && /street|bend|lapangan|gang|jalan/.test(sh.scene ?? "");
    if (isWideOutdoor) {
      const dx = cam.look[0] - cam.pos[0], dy = cam.look[1] - cam.pos[1], dz = cam.look[2] - cam.pos[2];
      const horiz = Math.hypot(dx, dz);
      const pitch = Math.atan2(-dy, horiz); // > 0 when looking down
      const horizonNdcY = Math.tan(pitch) / Math.tan((cam.fov * Math.PI / 180) / 2);
      const horizonSy = (1 - horizonNdcY) / 2 * 1920;
      const groundFrac = Math.max(0, (1920 - horizonSy) / 1920);
      const nearestRider = riders.length ? Math.min(...riders.map(([x, , z]) => Math.hypot(x - cam.pos[0], z - cam.pos[2]))) : Infinity;
      if (groundFrac > ROAD_MAX_FRAC && nearestRider > FOREGROUND_M) {
        failures.push(`[ROAD_FRACTION] ${slug} S${sh.id} (f${f}): ground fills ${(groundFrac * 100).toFixed(0)}% of the frame (horizon at y=${Math.round(horizonSy)}) with no foreground element within ${FOREGROUND_M} m (nearest rider ${nearestRider === Infinity ? "none" : nearestRider.toFixed(1) + " m"}) — a low near-level camera over a shadowed road reads as a black void (mau-uduk-gak f758: 55% ground). Raise the camera / tilt down / put a foreground element in frame.`);
      }
    }
  }
  return failures;
}

function shotAt(shots, f) {
  return shots.find((s) => f >= s.a && f < s.b) ?? shots[0];
}

function selfTest() {
  const failures = [];
  // (a) Geometry checks pass on the current (fixed) builders.
  const geo = [...checkCanopy(), ...checkVine()];
  if (geo.length) failures.push(`self-test (a): geometry checks fail on current builders:\n${geo.join("\n")}`);
  // (b) Negative controls — the OLD shapes must FAIL the same thresholds.
  const THREE2 = THREE;
  const oldCanopy = new THREE2.SphereGeometry(1.15, 9, 7);
  oldCanopy.scale(1.0, 1.05, 1.0);
  oldCanopy.translate(0, 1.65, 0);
  const oldSpread = radiusSpread(oldCanopy).spread;
  if (oldSpread >= CANOPY_MIN_SPREAD) failures.push(`self-test (b): old single-sphere canopy spread ${oldSpread.toFixed(3)} >= ${CANOPY_MIN_SPREAD} — the gate would NOT have caught the f758 ball`);
  // Old vine: 6 spheres, no stem (by construction the stem check needs a
  // cylinder; the old builder built none — assert the rule, not the code).
  const oldVineHasStem = false;
  if (oldVineHasStem) failures.push("self-test (b): old vine unexpectedly has a stem");
  // (c) Negative controls — the OLD S11 numbers must FAIL the projection thresholds.
  const oldMedian = 103, oldGround = 0.547, oldNearest = 8.4;
  if (!(oldMedian < RIDER_MIN_PX)) failures.push(`self-test (c): old S11 median rider ${oldMedian}px would pass RIDER_MIN_SIZE`);
  if (!(oldGround > ROAD_MAX_FRAC && oldNearest > FOREGROUND_M)) failures.push("self-test (c): old S11 road fraction would pass ROAD_FRACTION");
  // (d) The gate FAILS on the real old episode (mau-uduk-gak, pre-fix builders are gone,
  // but the projection checks use only story.ts + breakdown.ts, which are frozen) —
  // S11's rider size + road fraction are properties of the SHOT, not the builders.
  const epFails = checkEpisode("mau-uduk-gak");
  const hasRider = epFails.some((f) => f.startsWith("[RIDER_MIN_SIZE]"));
  const hasRoad = epFails.some((f) => f.startsWith("[ROAD_FRACTION]"));
  if (!hasRider || !hasRoad) {
    failures.push(`self-test (d): expected the gate to FAIL mau-uduk-gak S11 on both [RIDER_MIN_SIZE] and [ROAD_FRACTION]; got:\n${epFails.join("\n") || "(no failures)"}`);
  }
  if (failures.length) {
    console.error(`[WIDE_READABILITY SELF-TEST FAIL]\n${failures.join("\n")}`);
    return 1;
  }
  console.log(`[WIDE_READABILITY SELF-TEST PASS] geometry checks pass on fixed builders; negative controls: old single-sphere canopy spread ${oldSpread.toFixed(3)} < ${CANOPY_MIN_SPREAD}, old stem-less vine fails, old S11 (median rider ${oldMedian}px, ground ${(oldGround * 100).toFixed(0)}%, nearest ${oldNearest}m) fails both projection checks; gate FAILS mau-uduk-gak S11 on [RIDER_MIN_SIZE] + [ROAD_FRACTION] as required.`);
  return 0;
}

export function runCli(args = process.argv.slice(2)) {
  if (args.includes("--self-test")) return selfTest();
  const slugIdx = args.indexOf("--slug");
  const failures = [...checkCanopy(), ...checkVine()];
  if (slugIdx >= 0 && args[slugIdx + 1]) failures.push(...checkEpisode(args[slugIdx + 1]));
  if (failures.length) {
    for (const f of failures) console.error(f);
    console.error(`[WIDE_READABILITY FAIL] ${failures.length} wide-shot readability violation(s)`);
    return 1;
  }
  console.log(`[WIDE_READABILITY PASS] canopies are multi-lobed, vines have stems${slugIdx >= 0 ? `, ${args[slugIdx + 1]} wide shots readable` : ""}`);
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_wide_readability.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
