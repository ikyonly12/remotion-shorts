// System V2 Calibration Bench ("cinematic_pbr" renderMode):
// Validates Poly Haven CC0 PBR materials, HDRI IBL + PMREM, WorldNormalPass + SSAO, AgX ToneMap,
// real LensBlur DOF, Kenney GLB InstancedMesh scattering, near-camera particle culling, non-placeholder media TVs,
// multi-biome flexibility (sunset kampung, night rain, warm interior, underwater), and soft_editorial 2D characters.
import React from "react";
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack, repPBR } from "../core/assets";
import { createCatenaryCable, createDustMotes, createWeatherStreaks } from "../core/atmosphere";
import { DofStop, ShotSpec, V3, corridorPerspectiveShot, lowForegroundShot, overShoulderShot } from "../core/camera";
import { setCardLook } from "../core/cardshade";
import { Actor, Fx, Pool, blinkAt, cardLightAngle, stageScene } from "../core/cast";
import { createInstancedGLBCluster, InstanceSpec, makePBRMat } from "../core/pbr";
import { createPBRHouse, createPBRTVSet, createPBRWarungCart, scatterPBRGutterWeeds } from "../core/pbrProps";
import { planksHD, rep } from "../core/paint";
import { boxGeo, createBucket, createCar, createMotorbike, createPosRonda, createSignPost, createWarungTable, createWarmLightPool, V } from "../core/props";
import { ShortComposition, StoryWorld } from "../core/ShortComposition";
import { SKIN_EDITORIAL, Outfit, bodyFront, bodySide } from "../core/toon";
import { createCausticsMaterial, createGodRays, createSurfaceWater, createToonFish } from "../core/water";
import { applyPBRShotLighting, createSkyRig } from "../core/worldHelpers";

export const CALIBRATION_PBR_FRAMES = 480;

const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 60, light: "golden", sunAz: 138, sunEl: 22 },
  { id: 2, a: 60, b: 120, light: "golden", sunAz: 132, sunEl: 20 },
  { id: 3, a: 120, b: 180, light: "golden", sunAz: 145, sunEl: 26 },
  { id: 4, a: 180, b: 240, light: "golden", sunAz: 120, sunEl: 28 },
  { id: 5, a: 240, b: 300, light: "moody", sunAz: 110, sunEl: 34 },
  { id: 6, a: 300, b: 360, light: "indoor", sunAz: 45, sunEl: 58 },
  { id: 7, a: 360, b: 420, light: "underwater", sunAz: 25, sunEl: 68 },
  { id: 8, a: 420, b: 480, light: "golden", sunAz: 136, sunEl: 24 },
];

const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 4.5, focus: () => [-0.3, 1.3, -9.5] },
  { f: 60, cInf: 6.0, focus: () => [-1.3, 1.15, -4.5] },
  { f: 120, cInf: 5.5, focus: () => [3.6, 1.1, -6.5] },
  { f: 180, cInf: 3.5, focus: () => [3.2, 2.2, -10.5] },
  { f: 240, cInf: 4.2, focus: () => [0.2, 1.3, -12.0] },
  { f: 300, cInf: 3.5, focus: () => [0.0, 1.1, 23.0] },
  { f: 360, cInf: 5.0, focus: () => [0.2, -5.0, 42.0] },
  { f: 420, cInf: 4.8, focus: () => [-0.4, 1.25, -7.2] },
];

const TEST_WORDS = [
  { word: "Cahaya", s: 0.2, e: 1.0 },
  { word: "matahari", s: 1.0, e: 1.8 },
  { word: "sore", s: 1.8, e: 2.2 },
  { word: "Got", s: 2.4, e: 3.1 },
  { word: "berlumut", s: 3.1, e: 3.9 },
  { word: "Siaran", s: 4.3, e: 5.1 },
  { word: "langsung", s: 5.1, e: 5.9 },
  { word: "Sudut", s: 6.2, e: 7.0 },
  { word: "plester", s: 7.0, e: 7.8 },
  { word: "Hujan", s: 8.2, e: 9.0 },
  { word: "malam", s: 9.0, e: 9.8 },
  { word: "Ruang", s: 10.2, e: 11.0 },
  { word: "tamu", s: 11.0, e: 11.8 },
  { word: "Bawah", s: 12.2, e: 13.0 },
  { word: "air", s: 13.0, e: 13.8 },
  { word: "Kampung", s: 14.3, e: 15.1 },
  { word: "Melati", s: 14.3, e: 15.8 },
];

const CHAR_WARGA_F: Outfit = {
  jacket: "#4f746b",
  pants: "#3c3b3d",
  boots: "#262324",
  skin: SKIN_EDITORIAL,
  hair: "#242124",
  hairStyle: "bun",
  hat: "hair",
  apron: "#d8cdb4",
  pattern: "dots",
  patternCol: "rgba(255,252,240,0.28)",
};

const CHAR_PAK_RT: Outfit = {
  jacket: "#a3834a",
  pants: "#353338",
  boots: "#242122",
  skin: SKIN_EDITORIAL,
  hair: "#272429",
  hat: "peci",
  hatCol: "#232127",
  moustache: "#2b262a",
  stubble: true,
  pattern: "parang",
  patternCol: "rgba(65,42,18,0.28)",
};

const CHAR_WARGA_M: Outfit = {
  jacket: "#9c5746",
  pants: "#39424f",
  boots: "#262425",
  skin: SKIN_EDITORIAL,
  hair: "#252226",
  hat: "cap",
  hatCol: "#446350",
  stubble: true,
};

function camForShot(shotId: number, f: number): { pos: V3; look: V3; fov: number; roll: number } {
  const u = (f % 60) / 60;
  switch (shotId) {
    case 1:
      return {
        fov: 50,
        roll: 0,
        ...corridorPerspectiveShot({ target: [0.0, 1.15, -10.5], posOffset: [-0.85, 0.05, 11.5 - u * 0.8], lookOffset: [0.3, 0.25, -4.0], fov: 52 }),
      };
    case 2:
      return {
        fov: 48,
        roll: 0,
        ...lowForegroundShot({ target: [-1.35, 0.1, -5.0], sideX: 2.35, height: 0.72, distZ: 3.4 - u * 0.4, fov: 48 }),
      };
    case 3:
      return {
        fov: 42,
        roll: 0,
        ...overShoulderShot({ anchor: [-1.1, 0.08, -7.8], subject: [3.8, 0.15, -6.2], shoulderSide: 1, distBack: 1.5, height: 1.48, fov: 40 }),
      };
    case 4:
      return {
        pos: [-0.85, 1.35, -7.2 - u * 0.35],
        look: [3.2, 2.25, -11.2],
        fov: 44,
        roll: 0,
      };
    case 5:
      return {
        pos: [0.55, 1.42, 0.8 - u * 0.7],
        look: [-0.25, 1.25, -13.0],
        fov: 48,
        roll: 0,
      };
    case 6:
      // Dedicated interior room staged at z = +20..+26
      return {
        pos: [-1.85, 1.38, 25.4 - u * 0.3],
        look: [0.65, 1.15, 21.8],
        fov: 46,
        roll: 0,
      };
    case 7:
      // Dedicated underwater biome staged at z = +40..+48, y = -6..0
      return {
        pos: [-0.45 + u * 0.35, -4.2, 46.8 - u * 0.5],
        look: [0.2, -4.8, 40.5],
        fov: 46,
        roll: 0,
      };
    default:
      return {
        pos: [-1.15, 1.12, -3.2 - u * 0.45],
        look: [-0.15, 1.25, -11.5],
        fov: 44,
        roll: 0,
      };
  }
}

let cachedAssets: LoadedAssets | null = null;

async function loadAllCalibrationAssets(): Promise<LoadedAssets> {
  if (cachedAssets) return cachedAssets;
  cachedAssets = await preloadAssetPack({
    hdris: {
      sunset: "pbr/hdri/bambanani_sunset_1k.hdr",
      night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      day: "pbr/hdri/belfast_sunset_puresky_1k.hdr",
    },
    pbr: ["asphalt_02", "chipped_concrete", "blue_plaster_weathered", "clay_plaster", "clay_roof_tiles_02", "brick_4"],
    glbs: {
      tree_detailed: "bridge/kenney/tree_detailed.glb",
      tree_oak: "bridge/kenney/tree_oak.glb",
      plant_bushDetailed: "bridge/kenney/plant_bushDetailed.glb",
      grass_large: "bridge/kenney/grass_large.glb",
      grass: "bridge/kenney/grass.glb",
    },
  });
  return cachedAssets;
}

function createCalibrationWorld(): StoryWorld {
  const assets = cachedAssets!;
  setCardLook("editorial");

  const root = new THREE.Group();
  const rig = createSkyRig(root, { shadowRange: 18, withClouds: true });

  // ---- Biome 1: Realistic Indonesian PBR Kampung Corridor (z = -38..+8) ----
  const roadMat = makePBRMat({
    key: "cal_road",
    color: "#999a9e",
    triplet: repPBR(assets.pbr.asphalt_02, 1.6, 14),
    roughness: 0.90,
    normalScale: 1.2,
  });
  const walkMat = makePBRMat({
    key: "cal_walk",
    color: "#bcb6ac",
    triplet: repPBR(assets.pbr.chipped_concrete, 1.8, 16),
    roughness: 0.92,
    worldDirt: { bottomY: -0.05, topY: 0.12, color: "#4b5239", strength: 0.35 },
  });
  const gutterMat = makePBRMat({
    key: "cal_gutter",
    color: "#7a8072",
    triplet: repPBR(assets.pbr.chipped_concrete, 1.2, 14),
    roughness: 0.94,
    worldDirt: { bottomY: -0.45, topY: 0.05, color: "#2d3b20", strength: 0.65 },
  });

  // Road, left/right sidewalks, concrete gutter trench & slab bridges
  const road = new THREE.Mesh(boxGeo(V(-2.2, -0.1, -38), V(2.2, 0.0, 10), 2, false), roadMat);
  const walkL = new THREE.Mesh(boxGeo(V(-4.6, -0.05, -38), V(-2.2, 0.08, 10), 2, false), walkMat);
  const walkR = new THREE.Mesh(boxGeo(V(2.9, -0.05, -38), V(5.2, 0.08, 10), 2, false), walkMat);
  const gutterFloor = new THREE.Mesh(boxGeo(V(2.2, -0.45, -38), V(2.9, -0.35, 10), 1, false), gutterMat);
  const gutterCurbL = new THREE.Mesh(boxGeo(V(2.08, -0.35, -38), V(2.22, 0.06, 10), 1, false), walkMat);
  const gutterCurbR = new THREE.Mesh(boxGeo(V(2.86, -0.35, -38), V(2.98, 0.12, 10), 1, false), walkMat);
  for (const m of [road, walkL, walkR, gutterFloor, gutterCurbL, gutterCurbR]) {
    m.receiveShadow = true;
    root.add(m);
  }
  for (const bz of [-21, -13, -5.2, 2.5]) {
    const slab = new THREE.Mesh(boxGeo(V(2.05, 0.02, bz - 0.8), V(3.0, 0.11, bz + 0.8), 1, true), walkMat);
    slab.castShadow = slab.receiveShadow = true;
    root.add(slab);
  }

  const gutterWater = createSurfaceWater(0.68, 48, -0.10, { transparent: true, opacity: 0.85 });
  gutterWater.mesh.position.set(2.55, -0.10, -14);
  root.add(gutterWater.mesh);

  // Two rows of weathered PBR houses enclosing horizon cleanly
  const leftHouses = [
    { z: -33, wall: "#cfc5b2", shut: "#3c5e4b", brick: false, ac: true, bird: false },
    { z: -26, wall: "#c29980", shut: "#38526e", brick: true, ac: false, bird: true },
    { z: -19, wall: "#d4ccb9", shut: "#7e4036", brick: false, ac: true, bird: false },
    { z: -12, wall: "#c7beb0", shut: "#37604d", brick: false, ac: false, bird: true },
    { z: -5, wall: "#d2c6b0", shut: "#36566e", brick: true, ac: true, bird: true },
    { z: 2, wall: "#cec5b4", shut: "#3c5e4b", brick: false, ac: false, bird: false },
  ];
  leftHouses.forEach((sp, i) => {
    const h = createPBRHouse({
      key: `pbr_l_${i}`,
      assets,
      w: 5.8,
      h: 4.3,
      d: 4.6,
      wallCol: sp.wall,
      shutterCol: sp.shut,
      brick: sp.brick,
      withAcUnit: sp.ac,
      withBirdcage: sp.bird,
    });
    h.position.set(-4.5, 0.08, sp.z);
    h.rotation.y = Math.PI / 2;
    root.add(h);
  });

  const rightHouses = [
    { z: -32, wall: "#c9c0b0", shut: "#3a5b6e", brick: false, ac: false, bird: true },
    { z: -25, wall: "#d1c7b2", shut: "#395e4c", brick: false, ac: true, bird: false },
    { z: -18, wall: "#be947b", shut: "#783a32", brick: true, ac: false, bird: true },
    { z: -11, wall: "#d4cbb8", shut: "#39614d", brick: false, ac: true, bird: true },
    { z: -4, wall: "#cfc4b2", shut: "#3a566b", brick: false, ac: false, bird: true },
    { z: 3, wall: "#c9bfae", shut: "#3b604b", brick: false, ac: true, bird: false },
  ];
  rightHouses.forEach((sp, i) => {
    const h = createPBRHouse({
      key: `pbr_r_${i}`,
      assets,
      w: 5.8,
      h: 4.3,
      d: 4.6,
      wallCol: sp.wall,
      shutterCol: sp.shut,
      brick: sp.brick,
      withAcUnit: sp.ac,
      withBirdcage: sp.bird,
    });
    h.position.set(5.1, 0.08, sp.z);
    h.rotation.y = -Math.PI / 2;
    root.add(h);
  });

  for (const bx of [-4.2, 2.0, 8.0]) {
    const endH = createPBRHouse({ key: `pbr_end_${bx}`, assets, w: 6.2, h: 4.8, withVeranda: false, withTileFence: false });
    endH.position.set(bx, 0, -39);
    root.add(endH);
  }

  // Real Kenney GLB InstancedMesh trees, bushes, & selokan weeds (zero spherical Icosahedron primitives!)
  const treeSpecs: InstanceSpec[] = [
    { pos: [-3.1, 0.08, -34.5], scale: 1.5, rotY: 0.4, tint: "#b7c49b" },
    { pos: [3.6, 0.08, -34.0], scale: 1.6, rotY: 1.8, tint: "#a8ba8e" },
    { pos: [-3.3, 0.08, -15.5], scale: 1.35, rotY: 2.3, tint: "#9eb382" },
    { pos: [3.8, 0.08, -15.0], scale: 1.4, rotY: 0.9, tint: "#aebd90" },
  ];
  if (assets.glbs.tree_detailed) {
    root.add(createInstancedGLBCluster(assets.glbs.tree_detailed, treeSpecs, { desaturate: 0.35, roughness: 0.88 }));
  }
  if (assets.glbs.plant_bushDetailed) {
    root.add(
      createInstancedGLBCluster(
        assets.glbs.plant_bushDetailed,
        [
          { pos: [-2.4, 0.08, -6.4], scale: 0.95, rotY: 0.5, tint: "#9eb37c" },
          { pos: [3.15, 0.08, -8.8], scale: 0.9, rotY: 2.1, tint: "#8ea36d" },
          { pos: [1.95, 0.04, -3.9], scale: 0.62, rotY: 1.1, tint: "#7a9456" },
        ],
        { desaturate: 0.32, roughness: 0.9 },
      ),
    );
  }
  root.add(scatterPBRGutterWeeds(assets, -26, 6, [2.12, 2.94]));

  // Concrete utility poles + dense multi-sag catenary cables overhead (higher than Shot 1 camera y=0.92..1.4)
  const poleMat = makePBRMat({
    key: "cal_pole",
    color: "#98968f",
    triplet: repPBR(assets.pbr.chipped_concrete, 0.6, 4),
    roughness: 0.9,
    worldDirt: { bottomY: 0, topY: 1.2, color: "#3d422f", strength: 0.5 },
  });
  for (const [px, pz, arm] of [[-2.4, -22, 1], [3.05, -11, -1], [-2.4, -0.5, 1]] as const) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 5.8, 10), poleMat);
    pole.position.set(px, 2.9, pz);
    pole.castShadow = pole.receiveShadow = true;
    const armM = new THREE.Mesh(boxGeo(V(0, 0, -0.05), V(arm * 1.15, 0.08, 0.05), 0, true), poleMat);
    armM.position.set(px, 5.55, pz);
    root.add(pole, armM);
  }
  for (const [a, b, sag] of [
    [[-3.8, 5.2, -28], [4.1, 5.0, -24], 0.55],
    [[-3.8, 5.4, -22], [4.1, 5.2, -19], 0.72],
    [[-3.8, 5.1, -15], [4.1, 5.3, -12], 0.48],
    [[-3.8, 5.5, -9], [4.1, 5.1, -6], 0.65],
    [[-2.4, 5.6, -22], [-2.4, 5.6, -0.5], 0.35],
    [[-2.4, 5.35, -22], [-2.4, 5.35, -0.5], 0.52],
    [[3.05, 5.6, -11], [-2.4, 5.6, -0.5], 0.58],
    [[3.05, 5.35, -11], [3.05, 5.35, -26], 0.45],
  ] as const) {
    createCatenaryCable(root, [...a], [...b], { sag, radius: 0.011, color: "#1c1c20" });
  }

  // Props: Warung Cart + Dining Table, Pos Ronda, Notice Board, Bucket in Foreground, Motorbike, Car, PBR TV
  const warung = createPBRWarungCart({ key: "cal_war", assets, title: "WARUNG KOPI", subtitle: "GORENGAN • ES TEH" });
  warung.position.set(-2.95, 0.08, -9.2);
  warung.rotation.y = Math.PI / 2;
  const wTable = createWarungTable({ scale: 0.92 });
  wTable.position.set(-2.35, 0.08, -11.3);
  wTable.rotation.y = Math.PI / 2;
  const posRonda = createPosRonda({ key: "cal_ronda", label: "POS RONDA RT 05" });
  posRonda.position.set(-2.85, 0.08, -2.2);
  posRonda.rotation.y = Math.PI / 2;
  const signRT = createSignPost("cal_rt_board", ["JADWAL RONDA", "RT 05 / RW 02"], { bg: "#dfd7bf", accentBg: "#3d664f", fontSize: 48 });
  signRT.position.set(2.95, 0.08, -11.2);
  signRT.rotation.y = -0.35;
  const fgBucket = createBucket({ col: "#a84e58", rTop: 0.22, rBot: 0.16, h: 0.28, handleLen: 0 });
  fgBucket.position.set(1.48, 0.04, -3.55);
  const motorbike = createMotorbike({ bodyCol: "#9c3e3a", scale: 1.0 });
  motorbike.position.set(1.65, 0.08, -14.2);
  motorbike.rotation.y = -0.5;
  const farCar = createCar({ bodyCol: "#435c78", plate: "B 1450 RT", scale: 0.92 });
  farCar.position.set(-0.65, 0, -20.5);
  const porchTV = createPBRTVSet({ key: "cal_porch_tv", theme: "news", headline: "KABAR KAMPUNG", ticker: "WARGA GANG MELATI SIAP HADAPI MUSIM HUJAN" });
  porchTV.position.set(3.85, 0.16, -6.2);
  porchTV.rotation.y = -Math.PI / 2;

  root.add(warung, wTable, posRonda, signRT, fgBucket, motorbike, farCar, porchTV);

  // Night warm ground light pools (Shot 5)
  const lightPools: THREE.Mesh[] = [];
  for (const [lx, lz] of [[-1.7, -9.2], [-1.7, -2.2], [0.2, -19.5]] as const) {
    const lp = createWarmLightPool(2.6, "#ffd48a", 0.42);
    lp.position.set(lx, 0.09, lz);
    lp.visible = false;
    root.add(lp);
    lightPools.push(lp);
  }

  // ---- Biome 2: Cozy Indoor Living Room (Shot 6, z = 19..27) ----
  const indoorGroup = new THREE.Group();
  const inFloor = new THREE.Mesh(
    boxGeo(V(-3.2, -0.1, 19), V(3.2, 0.0, 27), 2, false),
    makePBRMat({ key: "in_flr", color: "#b59d82", triplet: repPBR(assets.pbr.chipped_concrete, 2, 2), roughness: 0.8 }),
  );
  const inBack = new THREE.Mesh(
    boxGeo(V(-3.2, 0, 19), V(3.2, 3.8, 19.3), 0, true),
    makePBRMat({ key: "in_bk", color: "#d6b8a2", triplet: repPBR(assets.pbr.brick_4, 2, 1.4), roughness: 0.9 }),
  );
  const inSideR = new THREE.Mesh(
    boxGeo(V(2.8, 0, 19), V(3.1, 3.8, 27), 0, true),
    makePBRMat({ key: "in_sr", color: "#cec4b2", triplet: repPBR(assets.pbr.clay_plaster, 2, 1.4), roughness: 0.9 }),
  );
  const inTV = createPBRTVSet({ key: "cal_in_tv", theme: "soap_opera", headline: "DRAMA SORE", ticker: "SUDAH SAATNYA KITA BERHENTI PAMER" });
  inTV.position.set(1.25, 0.0, 20.6);
  inTV.rotation.y = -0.35;
  const inTable = new THREE.Mesh(
    boxGeo(V(-0.7, 0, -0.4), V(0.7, 0.48, 0.4), 0, true),
    makePBRMat({ key: "in_tbl", color: "#8c6b4d", map: rep(planksHD(), 1, 1), roughness: 0.78 }),
  );
  inTable.position.set(-0.4, 0.0, 22.8);
  for (const m of [inFloor, inBack, inSideR, inTable]) {
    m.castShadow = m.receiveShadow = true;
    indoorGroup.add(m);
  }
  indoorGroup.add(inTV);
  root.add(indoorGroup);

  // ---- Biome 3: Underwater Got/Pond Habitat (Shot 7, y = -6..0, z = 36..48) ----
  const uwGroup = new THREE.Group();
  const caust = createCausticsMaterial("#687054", "#cfe89e");
  const uwFloor = new THREE.Mesh(boxGeo(V(-4, -6.2, 36), V(4, -5.8, 48), 2, false), caust.mat);
  const uwBack = new THREE.Mesh(boxGeo(V(-4, -6.0, 36), V(4, -0.5, 36.4), 2, true), caust.mat);
  uwGroup.add(uwFloor, uwBack);
  createGodRays(uwGroup, [[-1.2, -3.2, 39.5], [0.4, -3.0, 41.0], [1.6, -3.2, 42.5]], 5.5, 1.7, "#d9f2b8");
  const uwFish = createToonFish({ bodyCol: "#d4d378", finCol: "#e6e4ac", scale: 0.85, eyelash: true });
  uwFish.group.position.set(0.35, -4.6, 41.2);
  uwGroup.add(uwFish.group);
  if (assets.glbs.grass_large) {
    uwGroup.add(
      createInstancedGLBCluster(
        assets.glbs.grass_large,
        [
          { pos: [-1.4, -5.8, 40.2], scale: [1.1, 2.2, 1.1], rotY: 0.3, tint: "#6f8f4e" },
          { pos: [1.5, -5.8, 39.8], scale: [1.2, 2.5, 1.2], rotY: 1.7, tint: "#648244" },
          { pos: [-0.8, -5.8, 42.4], scale: [1.0, 1.9, 1.0], rotY: 2.6, tint: "#7a9c57" },
        ],
        { desaturate: 0.25, roughness: 0.9 },
      ),
    );
  }
  root.add(uwGroup);

  // Micro-bokeh golden dust (0.032m, camera-culled) + thin rain streaks (0.004m, culled < 2.0m)
  const dust = createDustMotes(root, 150, { x: [-3.8, 4.4], y: [0.4, 3.9], z: [-22, 4] }, { size: 0.036, opacity: 0.55, minCamDist: 1.8 });
  const rain = createWeatherStreaks(root, 110, { x: [-3.8, 4.4], z: [-22, 4] }, { opacity: 0.32, width: 0.004, length: 0.36, minCamDist: 2.0 });

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const t = frame / 30;
    const camSpec = camForShot(shotId, frame);

    const hdriTex = shot.light === "moody" || shot.light === "night" ? assets.hdris.night : shot.light === "indoor" ? assets.hdris.day : assets.hdris.sunset;
    const sunDir = applyPBRShotLighting(rig, shotId, shot.light, camSpec, cam, scene, {
      sunAz: shot.sunAz,
      sunEl: shot.sunEl,
      hideClouds: shot.light === "indoor" || shot.light === "underwater" || shot.light === "moody",
      gl,
      hdriKey: shot.light,
      hdriTex,
    });

    const isRain = shotId === 5;
    lightPools.forEach((lp) => { lp.visible = isRain; });
    rain.group.visible = isRain;
    rain.update(t, cam.position);
    dust.group.visible = !isRain && shotId !== 7;
    dust.update(t, cam.position);

    gutterWater.update(t, shot.light, [2.55, -5.0], (t * 0.8) % 1);
    caust.uTime.value = t;
    uwFish.animate(t, 5.5);

    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, camRight, false);
    const b1 = blinkAt(t, 1, 30);
    const b2 = blinkAt(t, 2, 30);

    const actors: Parameters<typeof stageScene>[6] = [];
    if (shotId <= 5 || shotId === 8) {
      actors.push({
        key: `warga_f_${b1}`,
        draw: (p) => bodyFront(p, CHAR_WARGA_F, { expr: "smile", mode: "stand", blink: b1, look: 1, prop: { kind: "scoop" }, light: lAng, editorial: true }),
        x: -1.35,
        y: 0.08,
        z: -5.2,
      });
      actors.push({
        key: `pak_rt_${b2}`,
        draw: (p) => bodyFront(p, CHAR_PAK_RT, { expr: shotId === 2 ? "stern" : "smug", mode: "stand", blink: b2, look: -1, light: lAng, editorial: true }),
        x: 1.55,
        y: 0.08,
        z: -6.2,
      });
      actors.push({
        key: `warga_walk_${Math.floor((t * 16) % 16)}`,
        draw: (p) => bodySide(p, CHAR_WARGA_M, { phase: (t * 1.1) % 1, mode: "walk", expr: "smile", light: lAng, editorial: true }),
        x: -0.35,
        y: 0.0,
        z: -11.5 + ((t * 1.1) % 5),
      });
    } else if (shotId === 6) {
      actors.push({
        key: `in_pak_rt_${b1}`,
        draw: (p) => bodyFront(p, CHAR_PAK_RT, { expr: "relief_open", mode: "stand", blink: b1, look: 1, prop: { kind: "coffee" }, light: lAng, editorial: true }),
        x: -0.35,
        y: 0.0,
        z: 21.8,
      });
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}

export const CalibrationPBR: React.FC = () => (
  <ShortComposition
    shots={SHOTS}
    dofStops={DOF_STOPS}
    createWorld={createCalibrationWorld}
    waitForAssets={loadAllCalibrationAssets}
    renderMode="cinematic_pbr"
    toneMapping="agx"
    exposure={0.96}
    words={TEST_WORDS}
    callouts={[
      { id: "cal1", startSec: 0.1, endSec: 2.0, title: "SISTEM V2: PBR + IBL + SSAO", subtitle: "KALIBRASI GAYA SEMI-REALISTIS", accent: "#3b6e52", xPct: 50, yPct: 16 },
    ]}
    bgColor="#d8c3ab"
  />
);
