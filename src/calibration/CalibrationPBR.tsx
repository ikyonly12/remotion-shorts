// Stage 1-5 Permanent QA Regression Harness ("cinematic_pbr" renderMode):
// 5 distinct scenarios x 2 camera angles = 10 keyframes (600 frames @ 30fps):
//   S1 (f=30, 90):  Golden Hour Busy Alley (wide low-angle + medium OTS action)
//   S2 (f=150,210): Warm Interior Room (window shaft + cozy living room + shallow DOF close-up)
//   S3 (f=270,330): Rainy Night Street (wet road sheen + warm pools + dutch-tilted close-up)
//   S4 (f=390,450): Underwater Habitat (water ceiling + god rays + reeds + rocks + fish school)
//   S5 (f=510,570): 2-Character Dialogue Close-up + Low-Angle Midday Reveal
// ZERO debug overlays inside scenes — labels live ONLY on generated QA contact sheets.
import React from "react";
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack, repPBR } from "../core/assets";
import { createCatenaryCable, createDustMotes, createWeatherStreaks } from "../core/atmosphere";
import { DofStop, ShotSpec, V3 } from "../core/camera";
import { setCardLook } from "../core/cardshade";
import { Actor, Fx, Pool, blinkAt, cardLightAngle, stageScene } from "../core/cast";
import { createInstancedGLBCluster, InstanceSpec, makePBRMat } from "../core/pbr";
import { createPBRHouse, createPBRTVSet, createPBRWarungCart, scatterPBRGutterWeeds } from "../core/pbrProps";
import { planksHD, rep } from "../core/paint";
import {
  boxGeo,
  createBucket,
  createCar,
  createLaundryLine,
  createMotorbike,
  createPosRonda,
  createPottedPlant,
  createSignPost,
  createWarungTable,
  createWarmLightPool,
  V,
} from "../core/props";
import { ShortComposition, StoryWorld } from "../core/ShortComposition";
import { SKIN_EDITORIAL, Outfit, bodyFront, bodySide } from "../core/toon";
import { createCausticsMaterial, createGodRays, createSurfaceWater, createToonFish } from "../core/water";
import { applyPBRShotLighting, createSkyRig } from "../core/worldHelpers";

export const CALIBRATION_PBR_FRAMES = 600;

const SHOTS: ShotSpec[] = [
  // Scenario 1: Golden Busy Alley (Establish Wide Low + Medium OTS Dialogue)
  { id: 1, a: 0, b: 60, light: "golden", sunAz: 138, sunEl: 20 },
  { id: 2, a: 60, b: 120, light: "golden", sunAz: 134, sunEl: 21 },
  // Scenario 2: Warm Interior Room (Wide Practical Window + Tight Shallow-DOF Reaction)
  { id: 3, a: 120, b: 180, light: "indoor", sunAz: 48, sunEl: 42 },
  { id: 4, a: 180, b: 240, light: "indoor", sunAz: 52, sunEl: 40 },
  // Scenario 3: Rainy Night Street (Wet Corridor + Dutch Tense Close-Up)
  { id: 5, a: 240, b: 300, light: "moody", sunAz: 112, sunEl: 34 },
  { id: 6, a: 300, b: 360, light: "moody", sunAz: 118, sunEl: 32 },
  // Scenario 4: Underwater Habitat (Wide Habitat + Macro Hero Fish Tracking)
  { id: 7, a: 360, b: 420, light: "underwater", sunAz: 24, sunEl: 72 },
  { id: 8, a: 420, b: 480, light: "underwater", sunAz: 28, sunEl: 70 },
  // Scenario 5: 2-Char Close-up Dialogue + Midday Low-Angle Dramatic Reveal
  { id: 9, a: 480, b: 540, light: "golden", sunAz: 132, sunEl: 22 },
  { id: 10, a: 540, b: 600, light: "day", sunAz: 126, sunEl: 58 },
];

const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 3.8, focus: () => [-0.4, 1.15, -7.2] },
  { f: 60, cInf: 4.8, focus: () => [0.2, 1.05, -5.8] },
  { f: 120, cInf: 4.5, focus: () => [0.0, 1.05, 22.0] },
  { f: 180, cInf: 6.2, focus: () => [-0.35, 1.25, 21.8] },
  { f: 240, cInf: 4.0, focus: () => [-0.3, 1.2, -9.5] },
  { f: 300, cInf: 5.5, focus: () => [0.1, 1.2, -6.2] },
  { f: 360, cInf: 4.2, focus: () => [0.2, -4.6, 41.2] },
  { f: 420, cInf: 5.6, focus: () => [0.35, -4.55, 41.2] },
  { f: 480, cInf: 5.8, focus: () => [0.15, 1.22, -5.4] },
  { f: 540, cInf: 4.4, focus: () => [-1.15, 1.15, -4.6] },
];

const TEST_WORDS = [
  { word: "Cahaya", s: 0.2, e: 0.9 },
  { word: "sore", s: 0.9, e: 1.5 },
  { word: "menyapa", s: 1.5, e: 1.9 },
  { word: "Saluran", s: 2.2, e: 2.9 },
  { word: "depan", s: 2.9, e: 3.4 },
  { word: "rumah", s: 3.4, e: 3.9 },
  { word: "Ruang", s: 4.2, e: 4.9 },
  { word: "tamu", s: 4.9, e: 5.4 },
  { word: "hangat", s: 5.4, e: 5.9 },
  { word: "Hujan", s: 6.2, e: 6.9 },
  { word: "turun", s: 6.9, e: 7.4 },
  { word: "malam", s: 7.4, e: 7.9 },
  { word: "Rintik", s: 8.2, e: 8.9 },
  { word: "deras", s: 8.9, e: 9.4 },
  { word: "di", s: 9.4, e: 9.6 },
  { word: "gang", s: 9.6, e: 9.9 },
  { word: "Sore", s: 10.2, e: 10.9 },
  { word: "di", s: 10.9, e: 11.2 },
  { word: "hujan", s: 11.2, e: 11.8 },
  { word: "Dasar", s: 12.2, e: 12.9 },
  { word: "perairan", s: 12.9, e: 13.4 },
  { word: "bening", s: 13.4, e: 13.9 },
  { word: "Penuh", s: 14.2, e: 14.9 },
  { word: "biota", s: 14.9, e: 15.4 },
  { word: "air", s: 15.4, e: 15.9 },
  { word: "Dua", s: 16.2, e: 16.9 },
  { word: "warga", s: 16.9, e: 17.4 },
  { word: "berdebat", s: 17.4, e: 17.9 },
  { word: "Siang", s: 18.2, e: 18.9 },
  { word: "terik", s: 18.9, e: 19.4 },
  { word: "bersama", s: 19.4, e: 19.9 },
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
      // Scenario 1A: Wide low-angle alley establish (foreground bucket + gutter -> houses -> blue sky)
      return {
        pos: [1.18, 0.56, -0.8 - u * 0.65],
        look: [-0.35, 1.48, -11.5],
        fov: 66,
        roll: 0,
      };
    case 2:
      // Scenario 1B: Medium OTS dialogue near gutter & readable RT notice board
      return {
        pos: [-2.15, 1.34, -3.4 - u * 0.3],
        look: [1.05, 1.18, -7.8],
        fov: 46,
        roll: 0,
      };
    case 3:
      // Scenario 2A: Warm Interior Wide-Medium with practical sunlit window, table props, & broadcast TV
      return {
        pos: [-2.1, 1.42, 25.8 - u * 0.28],
        look: [0.45, 1.12, 20.8],
        fov: 54,
        roll: 0,
      };
    case 4:
      // Scenario 2B: Warm Interior shallow-DOF close-up reaction
      return {
        pos: [0.55, 1.32, 23.65 - u * 0.18],
        look: [-0.32, 1.3, 21.8],
        fov: 40,
        roll: 0,
      };
    case 5:
      // Scenario 3A: Rainy Night wet road low-angle establish
      return {
        pos: [0.58, 0.72, 1.1 - u * 0.65],
        look: [-0.45, 1.35, -13.0],
        fov: 58,
        roll: 0,
      };
    case 6:
      // Scenario 3B: Rainy Night dutch-tilted close-up under warm porch spill + cold rain rim
      return {
        pos: [-0.35, 1.28, -3.55 - u * 0.25],
        look: [-1.1, 1.24, -6.2],
        fov: 44,
        roll: (4.5 * Math.PI) / 180,
      };
    case 7:
      // Scenario 4A: Underwater Wide showing surface ceiling ripples, god rays, reeds, boulders, hero fish
      return {
        pos: [-0.5 + u * 0.28, -4.15, 46.6 - u * 0.45],
        look: [0.25, -4.45, 40.2],
        fov: 60,
        roll: 0,
      };
    case 8:
      // Scenario 4B: Underwater Macro Close-up on hero fish & glowing eyes/plankton
      return {
        pos: [-0.95 + u * 0.25, -4.45, 43.0 - u * 0.18],
        look: [0.35, -4.58, 41.2],
        fov: 42,
        roll: 0,
      };
    case 9:
      // Scenario 5A: Close-up Two-Character Dialogue (35-50% frame height, clear separation)
      return {
        pos: [-0.05, 1.26, -3.15 - u * 0.2],
        look: [0.05, 1.2, -6.2],
        fov: 42,
        roll: 0,
      };
    default:
      // Scenario 5B: Midday Clear Low-Angle Reveal (looking slightly upward past foreground curb)
      return {
        pos: [0.45, 0.42, -2.55 - u * 0.3],
        look: [-1.15, 1.38, -5.8],
        fov: 70,
        roll: (-3.5 * Math.PI) / 180,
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

  // ---- Biome 1: Indonesian Alleyway Corridor (z = -38..+8) ----
  const roadMat = makePBRMat({
    key: "cal_road",
    color: "#999a9e",
    triplet: repPBR(assets.pbr.asphalt_02, 1.6, 14),
    roughness: 0.88,
    normalScale: 1.25,
  });
  const walkMat = makePBRMat({
    key: "cal_walk",
    color: "#bcb6ac",
    triplet: repPBR(assets.pbr.chipped_concrete, 1.8, 16),
    roughness: 0.92,
    worldDirt: { bottomY: -0.05, topY: 0.14, color: "#474f35", strength: 0.38 },
  });
  const gutterMat = makePBRMat({
    key: "cal_gutter",
    color: "#7a8072",
    triplet: repPBR(assets.pbr.chipped_concrete, 1.2, 14),
    roughness: 0.94,
    worldDirt: { bottomY: -0.45, topY: 0.05, color: "#2d3b20", strength: 0.65 },
  });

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

  const gutterWater = createSurfaceWater(0.68, 48, -0.1, { transparent: true, opacity: 0.85 });
  gutterWater.mesh.position.set(2.55, -0.1, -14);
  root.add(gutterWater.mesh);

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

  const poleMat = makePBRMat({
    key: "cal_pole",
    color: "#98968f",
    triplet: repPBR(assets.pbr.chipped_concrete, 0.6, 4),
    roughness: 0.9,
    worldDirt: { bottomY: 0, topY: 1.2, color: "#3d422f", strength: 0.5 },
  });
  for (const [px, pz, arm] of [
    [-2.4, -22, 1],
    [3.05, -11, -1],
    [-2.4, -0.5, 1],
  ] as const) {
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

  // Rich set dressing across foreground, midground, and background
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
  signRT.position.set(1.9, 0.0, -9.6);
  signRT.rotation.y = -0.35;
  const fgBucket = createBucket({ col: "#a84e58", rTop: 0.22, rBot: 0.16, h: 0.28, handleLen: 0 });
  fgBucket.position.set(1.55, 0.0, -2.35);
  const pot1 = createPottedPlant({ potCol: "#9c563a", leafCol: "#5a7a42", scale: 1.0 });
  pot1.position.set(-2.05, 0.08, -4.4);
  const pot2 = createPottedPlant({ potCol: "#8a5a3e", leafCol: "#678548", scale: 0.9 });
  pot2.position.set(2.98, 0.08, -6.5);
  const laundry = createLaundryLine({ span: 5.8 });
  laundry.position.set(0.0, 3.85, -14.2);
  const motorbike = createMotorbike({ bodyCol: "#9c3e3a", scale: 1.0 });
  motorbike.position.set(1.55, 0.0, -13.8);
  motorbike.rotation.y = -0.5;
  const farCar = createCar({ bodyCol: "#435c78", plate: "B 1450 RT", scale: 0.92 });
  farCar.position.set(-0.65, 0, -20.5);
  const porchTV = createPBRTVSet({ key: "cal_porch_tv", theme: "news", headline: "KABAR KAMPUNG", ticker: "WARGA BERSIHKAN SALURAN AIR BERSAMA" });
  porchTV.position.set(3.55, 0.16, -6.2);
  porchTV.rotation.y = -Math.PI / 2;

  root.add(warung, wTable, posRonda, signRT, fgBucket, pot1, pot2, laundry, motorbike, farCar, porchTV);

  // Night warm ground light pools + street practicals (Scenario 3)
  const lightPools: THREE.Mesh[] = [];
  for (const [lx, lz] of [
    [-1.7, -9.2],
    [-1.7, -2.2],
    [0.2, -16.5],
  ] as const) {
    const lp = createWarmLightPool(2.8, "#ffd48a", 0.5);
    lp.position.set(lx, 0.09, lz);
    lp.visible = false;
    root.add(lp);
    lightPools.push(lp);
  }
  const wetGlossPool = new THREE.Mesh(
    new THREE.PlaneGeometry(3.8, 34),
    new THREE.MeshStandardMaterial({ color: "#3d4c5c", roughness: 0.14, metalness: 0.15, transparent: true, opacity: 0.55 }),
  );
  wetGlossPool.rotation.x = -Math.PI / 2;
  wetGlossPool.position.set(0, 0.006, -12);
  wetGlossPool.visible = false;
  root.add(wetGlossPool);

  // ---- Biome 2: Warm Cozy Living Room Interior (Scenario 2, z = 19..27) ----
  const indoorGroup = new THREE.Group();
  const inFloor = new THREE.Mesh(
    boxGeo(V(-3.4, -0.1, 19), V(3.4, 0.0, 27.5), 2, false),
    makePBRMat({ key: "in_flr", color: "#b59d82", triplet: repPBR(assets.pbr.chipped_concrete, 2.2, 2.2), roughness: 0.72 }),
  );
  const inBack = new THREE.Mesh(
    boxGeo(V(-3.4, 0, 19), V(3.4, 4.0, 19.3), 0, true),
    makePBRMat({ key: "in_bk", color: "#d6b8a2", triplet: repPBR(assets.pbr.brick_4, 2.2, 1.5), roughness: 0.88 }),
  );
  const inSideR = new THREE.Mesh(
    boxGeo(V(2.8, 0, 19), V(3.15, 4.0, 27.5), 0, true),
    makePBRMat({ key: "in_sr", color: "#cec4b2", triplet: repPBR(assets.pbr.clay_plaster, 2.2, 1.5), roughness: 0.9 }),
  );
  const inSideL = new THREE.Mesh(
    boxGeo(V(-3.4, 0, 19), V(-3.1, 4.0, 27.5), 0, true),
    makePBRMat({ key: "in_sl", color: "#c9beab", triplet: repPBR(assets.pbr.clay_plaster, 2.2, 1.5), roughness: 0.9 }),
  );
  // Framed sunlit practical window on right wall
  const winGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 1.3),
    new THREE.MeshBasicMaterial({ color: "#ffe3ad" }),
  );
  winGlow.rotation.y = -Math.PI / 2;
  winGlow.position.set(2.78, 1.85, 21.6);
  const woodMat = makePBRMat({ key: "in_wood", color: "#78583c", map: rep(planksHD(), 1, 1), roughness: 0.72 });
  const winFrameTop = new THREE.Mesh(boxGeo(V(2.68, 2.5, 20.8), V(2.84, 2.6, 22.4), 0, true), woodMat);
  const winFrameBot = new THREE.Mesh(boxGeo(V(2.68, 1.12, 20.8), V(2.84, 1.22, 22.4), 0, true), woodMat);
  const inTV = createPBRTVSet({ key: "cal_in_tv", theme: "soap_opera", headline: "WARTA MALAM", ticker: "SUDAH SAATNYA KITA BERHENTI PAMER" });
  inTV.position.set(1.35, 0.0, 20.6);
  inTV.rotation.y = -0.35;
  const inTable = new THREE.Mesh(boxGeo(V(-0.75, 0, -0.45), V(0.75, 0.5, 0.45), 0, true), woodMat);
  inTable.position.set(-0.35, 0.0, 22.8);
  const inMug = createBucket({ col: "#c44d3c", rTop: 0.075, rBot: 0.065, h: 0.13, handleLen: 0 });
  inMug.position.set(-0.15, 0.5, 22.7);
  const inPot = createPottedPlant({ potCol: "#a05e42", leafCol: "#527840", scale: 0.88 });
  inPot.position.set(-2.35, 0.0, 20.2);
  const inBoard = createSignPost("in_cal_sign", ["KALENDER", "NOVEMBER"], { bg: "#efe5cf", accentBg: "#8a3c2f", fontSize: 52 });
  inBoard.position.set(-1.35, 0.35, 19.65);
  for (const m of [inFloor, inBack, inSideR, inSideL, inTable, winFrameTop, winFrameBot]) {
    m.castShadow = m.receiveShadow = true;
    indoorGroup.add(m);
  }
  indoorGroup.add(winGlow, inTV, inMug, inPot, inBoard);
  root.add(indoorGroup);

  // ---- Biome 3: Underwater Habitat (Scenario 4, y = -6..0, z = 36..48) ----
  const uwGroup = new THREE.Group();
  const caust = createCausticsMaterial("#687054", "#cfe89e");
  const uwFloor = new THREE.Mesh(boxGeo(V(-4.5, -6.2, 36), V(4.5, -5.8, 49), 2, false), caust.mat);
  const uwBack = new THREE.Mesh(boxGeo(V(-4.5, -6.0, 36), V(4.5, -0.2, 36.4), 2, true), caust.mat);
  uwGroup.add(uwFloor, uwBack);
  createGodRays(uwGroup, [
    [-1.2, -3.2, 39.5],
    [0.4, -3.0, 41.0],
    [1.6, -3.2, 42.5],
  ], 5.5, 1.7, "#d9f2b8");
  const uwFish = createToonFish({ bodyCol: "#d4d378", finCol: "#e6e4ac", scale: 0.9, eyelash: true });
  uwFish.group.position.set(0.35, -4.58, 41.2);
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

  const dust = createDustMotes(root, 150, { x: [-3.8, 4.4], y: [0.4, 4.0], z: [-22, 4] }, { size: 0.022, opacity: 0.45, minCamDist: 2.3 });
  const rain = createWeatherStreaks(root, 120, { x: [-3.8, 4.4], z: [-22, 4] }, { opacity: 0.35, width: 0.004, length: 0.38, minCamDist: 2.2 });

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

    const isRain = shotId === 5 || shotId === 6;
    lightPools.forEach((lp) => { lp.visible = isRain; });
    wetGlossPool.visible = isRain;
    rain.group.visible = isRain;
    rain.update(t, cam.position);
    dust.group.visible = !isRain && shotId !== 7 && shotId !== 8;
    dust.update(t, cam.position);

    gutterWater.update(t, shot.light, [2.55, -5.0], (t * 0.8) % 1);
    caust.uTime.value = t;
    uwFish.animate(t, 5.5);

    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, camRight, false);
    const b1 = blinkAt(t, 1, 30);
    const b2 = blinkAt(t, 2, 30);

    const actors: Parameters<typeof stageScene>[6] = [];
    if (shotId === 1 || shotId === 2) {
      actors.push({
        key: `warga_f_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_WARGA_F, { expr: shotId === 2 ? "grin" : "smile", mode: "stand", blink: b1, look: 1, prop: { kind: "scoop" }, light: lAng, editorial: true }),
        x: -1.15,
        y: 0.08,
        z: -5.4,
      });
      actors.push({
        key: `pak_rt_${b2}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_PAK_RT, { expr: shotId === 2 ? "stern" : "smug", mode: "stand", blink: b2, look: -1, light: lAng, editorial: true }),
        x: 1.55,
        y: 0.08,
        z: -6.4,
      });
      actors.push({
        key: `warga_walk_${Math.floor((t * 16) % 16)}`,
        draw: (p) => bodySide(p, CHAR_WARGA_M, { phase: (t * 1.1) % 1, mode: "walk", expr: "smile", light: lAng, editorial: true }),
        x: -0.3,
        y: 0.0,
        z: -11.2 + ((t * 1.1) % 4),
      });
    } else if (shotId === 3 || shotId === 4) {
      actors.push({
        key: `in_pak_rt_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_PAK_RT, { expr: shotId === 4 ? "shock" : "relief_open", mode: "stand", blink: b1, look: 1, prop: { kind: "coffee" }, light: lAng, editorial: true }),
        x: -0.35,
        y: 0.0,
        z: 21.8,
      });
    } else if (shotId === 5 || shotId === 6) {
      actors.push({
        key: `rain_warga_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_WARGA_F, { expr: shotId === 6 ? "nervous" : "pained", mode: "stand", blink: b1, look: -1, prop: { kind: "scoop" }, light: lAng, editorial: true }),
        x: -1.1,
        y: 0.08,
        z: -6.2,
      });
      actors.push({
        key: `rain_m_${b2}`,
        draw: (p) => bodyFront(p, CHAR_WARGA_M, { expr: "pained", mode: "stand", blink: b2, look: 1, prop: { kind: "coffee" }, light: lAng, editorial: true }),
        x: 1.4,
        y: 0.08,
        z: -9.8,
      });
    } else if (shotId === 9) {
      actors.push({
        key: `dial_warga_f_${b1}`,
        draw: (p) => bodyFront(p, CHAR_WARGA_F, { expr: "stern", mode: "stand", blink: b1, look: 1, prop: { kind: "scoop" }, light: lAng, editorial: true }),
        x: -0.58,
        y: 0.08,
        z: -6.1,
      });
      actors.push({
        key: `dial_pak_rt_${b2}`,
        draw: (p) => bodyFront(p, CHAR_PAK_RT, { expr: "laugh", mode: "stand", blink: b2, look: -1, prop: { kind: "money" }, light: lAng, editorial: true }),
        x: 0.65,
        y: 0.08,
        z: -6.2,
      });
    } else if (shotId === 10) {
      actors.push({
        key: `midday_reveal_${b1}`,
        draw: (p) => bodyFront(p, CHAR_WARGA_M, { expr: "shock", mode: "stand", blink: b1, look: 1, prop: { kind: "hammer" }, light: lAng, editorial: true }),
        x: -1.15,
        y: 0.08,
        z: -5.8,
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
    exposure={1.04}
    words={TEST_WORDS}
    callouts={[]}
    watermark="@kampung.stories"
    bgColor="#bfd3e6"
  />
);
