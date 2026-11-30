// Stage 1-5 Permanent Multi-Biome L1 QA Regression Harness ("cinematic_pbr" renderMode):
// Strictly tests 5 COMPLETELY DIFFERENT worlds/biomes/stories across 10 keyframes (600 frames @ 30fps)
// to prevent single-location/single-story overfitting:
//   W1 (f=30, 90):  Highland Riverside Footbridge @ Golden Hour (sun shafts, bamboo rail, riverside homes)
//   W2 (f=150,210): Lived-In Living Room Interior @ Dusk (sofa, rug, SpotLight window, clock, TV — zero warehouse look)
//   W3 (f=270,330): Rainy Night Urban Market Lane (shop shutters, market stalls, reactive wet puddle shader, stars)
//   W4 (f=390,450): Tropical Underwater River/Reef Shallows (ceiling ripples, swaying kelp, boulders, scaled fish, fry)
//   W5 (f=510,570): Sunny Morning Coastal Timber Pier (harbor water, boats, crates, 2-char dialogue + low reveal)
import React from "react";
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack, repPBR } from "../core/assets";
import { createDustMotes, createSunShafts, createWeatherStreaks } from "../core/atmosphere";
import {
  DofStop,
  ShotSpec,
  V3,
  dutchReactionShot,
  establishShot,
  lowRevealShot,
  resolveCameraOcclusion,
  twoShotDialogue,
} from "../core/camera";
import { setCardLook } from "../core/cardshade";
import { Actor, Fx, Pool, blinkAt, cardLightAngle, stageScene } from "../core/cast";
import {
  addUtilityCableBundle,
  createMarketStall,
  createPBRRoomKit,
  createShopfrontUnit,
  createStreetClutterCluster,
  createStreetDrainageChannel,
  createTimberBridgeDeck,
  createUtilityPole,
  createWoodenBoat,
} from "../core/dressing";
import { createOrganicBushCluster, createOrganicTreeCluster, createTropicalFrondCluster } from "../core/foliage";
import { InstanceSpec, makePBRMat } from "../core/pbr";
import { createPBRHouse, createPBRSignPost, createPBRWarungCart, scatterPBRGutterWeeds } from "../core/pbrProps";
import { boxGeo, createBucket, createMotorbike, createWarmLightPool, V } from "../core/props";
import { ShortComposition, StoryWorld } from "../core/ShortComposition";
import { SKIN_EDITORIAL, Outfit, bodyFront, bodySide } from "../core/toon";
import { createDetailedAquaticFish, createUnderwaterBiome } from "../core/underwater";
import { createCausticsMaterial, createGodRays, createSurfaceWater } from "../core/water";
import { applyPBRShotLighting, createSkyRig } from "../core/worldHelpers";

export const CALIBRATION_PBR_FRAMES = 600;

const SHOTS: ShotSpec[] = [
  // World 1: Highland Riverside Footbridge @ Golden Hour (z = -38..+8)
  { id: 1, a: 0, b: 60, light: "golden", sunAz: 138, sunEl: 19 },
  { id: 2, a: 60, b: 120, light: "golden", sunAz: 134, sunEl: 20 },
  // World 2: Lived-In Living Room Interior @ Dusk (z = 19..27.5)
  { id: 3, a: 120, b: 180, light: "indoor", sunAz: 48, sunEl: 42 },
  { id: 4, a: 180, b: 240, light: "indoor", sunAz: 52, sunEl: 40 },
  // World 3: Rainy Night Urban Market Lane (z = 70..108)
  { id: 5, a: 240, b: 300, light: "moody", sunAz: 112, sunEl: 34 },
  { id: 6, a: 300, b: 360, light: "moody", sunAz: 118, sunEl: 32 },
  // World 4: Tropical Underwater River/Reef Shallows (z = 36..49, y = -6..0)
  { id: 7, a: 360, b: 420, light: "underwater", sunAz: 24, sunEl: 72 },
  { id: 8, a: 420, b: 480, light: "underwater", sunAz: 28, sunEl: 70 },
  // World 5: Sunny Morning Coastal Timber Pier (z = 130..168)
  { id: 9, a: 480, b: 540, light: "day", sunAz: 130, sunEl: 48 },
  { id: 10, a: 540, b: 600, light: "day", sunAz: 126, sunEl: 54 },
];

const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 3.8, focus: () => [0.0, 1.15, -6.5] },
  { f: 60, cInf: 4.8, focus: () => [-0.4, 1.15, -5.8] },
  { f: 120, cInf: 4.5, focus: () => [0.0, 1.05, 22.0] },
  { f: 180, cInf: 5.8, focus: () => [-0.35, 1.25, 21.8] },
  { f: 240, cInf: 4.0, focus: () => [0.0, 1.15, 86.0] },
  { f: 300, cInf: 5.4, focus: () => [-1.05, 1.25, 89.2] },
  { f: 360, cInf: 4.0, focus: () => [0.2, -4.6, 41.2] },
  { f: 420, cInf: 4.8, focus: () => [0.35, -4.58, 41.2] },
  { f: 480, cInf: 5.2, focus: () => [0.05, 1.2, 148.5] },
  { f: 540, cInf: 4.2, focus: () => [-0.75, 1.18, 148.5] },
];

const TEST_WORDS = [
  { word: "Senja", s: 0.2, e: 0.9 },
  { word: "hangat", s: 0.9, e: 1.5 },
  { word: "jembatan", s: 1.5, e: 1.9 },
  { word: "Sungai", s: 2.2, e: 2.9 },
  { word: "mengalir", s: 2.9, e: 3.4 },
  { word: "tenang", s: 3.4, e: 3.9 },
  { word: "Ruang", s: 4.2, e: 4.9 },
  { word: "keluarga", s: 4.9, e: 5.4 },
  { word: "nyaman", s: 5.4, e: 5.9 },
  { word: "Teh", s: 6.2, e: 6.9 },
  { word: "sore", s: 6.9, e: 7.4 },
  { word: "hangat", s: 7.4, e: 7.9 },
  { word: "Pasar", s: 8.2, e: 8.9 },
  { word: "malam", s: 8.9, e: 9.4 },
  { word: "basah", s: 9.4, e: 9.9 },
  { word: "Payung", s: 10.2, e: 10.9 },
  { word: "di", s: 10.9, e: 11.2 },
  { word: "hujan", s: 11.2, e: 11.8 },
  { word: "Dasar", s: 12.2, e: 12.9 },
  { word: "perairan", s: 12.9, e: 13.4 },
  { word: "bening", s: 13.4, e: 13.9 },
  { word: "Sisik", s: 14.2, e: 14.9 },
  { word: "ikan", s: 14.9, e: 15.4 },
  { word: "sungai", s: 15.4, e: 15.9 },
  { word: "Pagi", s: 16.2, e: 16.9 },
  { word: "dermaga", s: 16.9, e: 17.4 },
  { word: "ramai", s: 17.4, e: 17.9 },
  { word: "Perahu", s: 18.2, e: 18.9 },
  { word: "nelayan", s: 18.9, e: 19.4 },
  { word: "bersandar", s: 19.4, e: 19.9 },
];

// Clean editorial outfits without flat solid white sticker aprons
const CHAR_IBU_DESA: Outfit = {
  jacket: "#3b6e60",
  collar: "#e3d6bd",
  pants: "#3a383c",
  boots: "#262324",
  skin: SKIN_EDITORIAL,
  hair: "#242124",
  hairStyle: "bun",
  hat: "hair",
  pattern: "dots",
  patternCol: "rgba(255,244,218,0.28)",
};

const CHAR_PAK_TOKO: Outfit = {
  jacket: "#9c7c48",
  collar: "#ebe2ce",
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

const CHAR_NELAYAN: Outfit = {
  jacket: "#9a5640",
  collar: "#e4d8c0",
  pants: "#344454",
  boots: "#242426",
  skin: SKIN_EDITORIAL,
  hair: "#252226",
  hat: "cap",
  hatCol: "#3d5e72",
  stubble: true,
  pattern: "stripes",
  patternCol: "rgba(255,246,225,0.22)",
};

const CHAR_PEDAGANG: Outfit = {
  jacket: "#5b6f8c",
  pants: "#383842",
  boots: "#242329",
  skin: SKIN_EDITORIAL,
  hair: "#262328",
  hairStyle: "bob",
  hat: "headband",
  hatCol: "#b55240",
  apron: "#b88f64",
  pattern: "plaid",
  patternCol: "rgba(24,34,48,0.28)",
};

function camForShot(shotId: number, f: number): { pos: V3; look: V3; fov: number; roll: number } {
  const u = (f % 60) / 60;
  const t = f / 30;
  switch (shotId) {
    case 1:
      // W1A: Highland Footbridge Establish (low bridge planks -> bamboo rail -> village houses -> sunlit shafts)
      return establishShot({ origin: [0.85, 0.72, 1.2], look: [-0.25, 1.38, -11.5], progress: u, pushDistance: 0.75, fov: 66, swayT: t });
    case 2:
      // W1B: Footbridge dialogue framing both speakers comfortably + entire JEMBATAN KALI sign unobstructed
      return {
        pos: [-1.45, 1.32, -1.55 - u * 0.25],
        look: [0.15, 1.22, -7.2],
        fov: 48,
        roll: 0,
      };
    case 3:
      // W2A: Cozy Home Living Room Wide (sofa + rug + table + SpotLight window + clock + TV)
      return {
        pos: [1.55, 1.44, 26.2 - u * 0.25],
        look: [-0.65, 1.05, 21.4],
        fov: 56,
        roll: 0,
      };
    case 4:
      // W2B: Warm Living Room Shallow-DOF CU reaction
      return {
        pos: [0.6, 1.34, 24.1 - u * 0.16],
        look: [-0.35, 1.28, 22.0],
        fov: 40,
        roll: 0,
      };
    case 5:
      // W3A: Rainy Night Market Lane (wet specular puddles, stalls, rolling shutters, stars)
      return establishShot({ origin: [0.72, 0.76, 98.2], look: [-0.35, 1.38, 82.0], progress: u, pushDistance: 0.65, fov: 60, swayT: t });
    case 6:
      // W3B: Rainy Night Dutch CU w/ lantern & umbrella
      return dutchReactionShot({ subjectHead: [-0.9, 1.26, 89.2], sideOffset: 0.7, dist: 2.5 - u * 0.18, fov: 44, rollDeg: 4.5, t });
    case 7:
      // W4A: Underwater River/Reef Wide (rippling ceiling, kelp fronds, boulders, fry school, hero fish)
      return {
        pos: [-0.55 + u * 0.28, -4.15, 46.8 - u * 0.4],
        look: [0.25, -4.4, 40.2],
        fov: 62,
        roll: 0,
      };
    case 8:
      // W4B: Underwater Balanced Macro Tracking (clean rocky reef + fry + scaled fish, no lens-blocking blade)
      return {
        pos: [-1.45 + u * 0.22, -4.42, 43.65 - u * 0.18],
        look: [0.28, -4.58, 41.2],
        fov: 48,
        roll: 0,
      };
    case 9:
      // W5A: Coastal Timber Pier 2-Character Dialogue + harbor boats & pier sign clearly visible
      return twoShotDialogue({ leftChar: [-0.68, 0.04, 148.6], rightChar: [0.68, 0.04, 148.5], fov: 46, minDist: 3.4, heightOffset: 1.18, t });
    default:
      // W5B: Dramatic Low-Angle Pier & Harbor Reveal framing moored boat, harbor water, stall, and sky
      return lowRevealShot({ subject: [-0.65, 0.04, 148.2], camOffset: [1.55, 0, 3.0], height: 0.44, fov: 70, rollDeg: -3.5, progress: u });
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
  });
  return cachedAssets;
}

function createCalibrationWorld(): StoryWorld {
  const assets = cachedAssets!;
  setCardLook("editorial");

  const root = new THREE.Group();
  const rig = createSkyRig(root, { shadowRange: 20, withClouds: true });
  const poleBlockers: THREE.Object3D[] = [];

  // ============================================================================
  // WORLD 1: Highland Riverside Timber Footbridge & Hillside Village (z = -38..+8)
  // ============================================================================
  const w1Group = new THREE.Group();
  const bankMat = makePBRMat({
    key: "w1_bank",
    color: "#807a5e",
    triplet: repPBR(assets.pbr.chipped_concrete, 2.4, 14),
    roughness: 0.94,
    worldDirt: { bottomY: -0.6, topY: 0.65, color: "#3d5426", strength: 0.58, variation: 0.42 },
  });
  const embankmentL = new THREE.Mesh(boxGeo(V(-5.2, -0.45, -38), V(-1.6, 0.08, 10), 2, false), bankMat);
  const embankmentR = new THREE.Mesh(boxGeo(V(1.6, -0.45, -38), V(5.2, 0.08, 10), 2, false), bankMat);
  embankmentL.receiveShadow = embankmentR.receiveShadow = true;
  w1Group.add(embankmentL, embankmentR);

  const w1Water = createSurfaceWater(3.4, 48, -0.25, { transparent: true, opacity: 0.88 });
  w1Water.mesh.position.set(0, -0.25, -14);
  const bridge = createTimberBridgeDeck({ key: "w1_br", assets, length: 44, width: 2.55 });
  bridge.position.set(0, 0, -14);
  w1Group.add(w1Water.mesh, bridge);
  w1Group.add(createStreetDrainageChannel({ key: "w1_dr", assets, xCenter: 2.35, width: 0.6, zStart: -36, zEnd: 6, bridgeZs: [-20, -10, -4] }));

  // Diverse hillside village stilt/plaster houses along banks
  const w1Houses = [
    { x: -4.4, ry: Math.PI / 2, z: -31, wall: "#cfc2a8", shut: "#3c5e4b", brick: false, roof: "#a85e44" },
    { x: -4.5, ry: Math.PI / 2, z: -21, wall: "#c29980", shut: "#38526e", brick: true, roof: "#8d5846" },
    { x: -4.3, ry: Math.PI / 2, z: -10, wall: "#d4cbb4", shut: "#7e4036", brick: false, roof: "#a46448" },
    { x: 4.5, ry: -Math.PI / 2, z: -29, wall: "#c7beb0", shut: "#37604d", brick: false, roof: "#9c6248" },
    { x: 4.6, ry: -Math.PI / 2, z: -18, wall: "#be947b", shut: "#3a566b", brick: true, roof: "#8e5442" },
    { x: 4.4, ry: -Math.PI / 2, z: -7, wall: "#d2c6b0", shut: "#3c5e4b", brick: false, roof: "#a8674c" },
  ];
  w1Houses.forEach((sp, i) => {
    const h = createPBRHouse({
      key: `w1_h_${i}`,
      assets,
      w: 5.4,
      h: 4.2,
      d: 4.4,
      wallCol: sp.wall,
      shutterCol: sp.shut,
      roofCol: sp.roof,
      brick: sp.brick,
      withBirdcage: i % 2 === 0,
      withAcUnit: false,
    });
    h.position.set(sp.x, 0.08, sp.z);
    h.rotation.y = sp.ry;
    w1Group.add(h);
  });
  for (const bx of [-3.6, 2.2]) {
    const endH = createPBRHouse({ key: `w1_end_${bx}`, assets, w: 6.0, h: 4.6, withVeranda: false, withTileFence: false });
    endH.position.set(bx, 0, -37);
    w1Group.add(endH);
  }

  // Lush organic branching trees, tropical banana frond clumps, and riverbank grass tufts
  const w1Trees: InstanceSpec[] = [
    { pos: [-2.8, 0.08, -32], scale: 1.55, rotY: 0.4, tint: "#bfd496" },
    { pos: [3.0, 0.08, -30], scale: 1.6, rotY: 1.8, tint: "#adc484" },
    { pos: [-2.6, 0.08, -14.5], scale: 1.4, rotY: 2.3, tint: "#a9c480" },
    { pos: [2.8, 0.08, -15.0], scale: 1.45, rotY: 0.9, tint: "#b8cf90" },
    { pos: [-2.8, 0.08, -4.5], scale: 1.35, rotY: 1.1, tint: "#b4cc8a" },
  ];
  w1Group.add(createOrganicTreeCluster(w1Trees, { radiusX: 1.25, radiusY: 1.0, baseY: 2.75, cards: 28 }));
  w1Group.add(
    createTropicalFrondCluster([
      { pos: [-2.0, 0.08, -6.2], scale: 1.05, rotY: 0.4, tint: "#628b3c" },
      { pos: [2.1, 0.08, -8.5], scale: 1.15, rotY: 2.0, tint: "#578034" },
      { pos: [-2.2, 0.08, -19.0], scale: 1.25, rotY: 1.1, tint: "#699142" },
      { pos: [2.0, 0.08, -22.5], scale: 1.1, rotY: 2.7, tint: "#5d853a" },
    ]),
  );
  w1Group.add(
    createOrganicBushCluster([
      { pos: [-1.95, 0.08, -3.2], scale: 0.85, rotY: 0.8, tint: "#93ae6d" },
      { pos: [1.9, 0.08, -11.5], scale: 0.95, rotY: 1.6, tint: "#87a463" },
    ]),
  );
  w1Group.add(scatterPBRGutterWeeds(assets, -30, 5, [-1.62, 1.62, 2.05]));

  // Utility poles + cables + warm feathered sunlight shafts over valley corridor
  for (const [px, pz, arm] of [
    [-2.1, -18, 1],
    [2.1, -8.5, -1],
  ] as const) {
    const pole = createUtilityPole({ key: `w1_p_${pz}`, assets, armDir: arm, withLamp: true });
    pole.group.position.set(px, 0, pz);
    w1Group.add(pole.group);
    poleBlockers.push(pole.group);
  }
  addUtilityCableBundle(w1Group, [-2.1, 5.4, -18], [2.1, 5.4, -8.5], { strands: 3, sag: 0.65, coiled: true });
  addUtilityCableBundle(w1Group, [-3.4, 5.1, -26], [3.5, 5.0, -21], { strands: 2, sag: 0.45, coiled: false });
  createSunShafts(
    w1Group,
    [
      { pos: [-0.8, 3.6, -12.5], width: 2.8, height: 7.2, tiltZ: -0.44, rotY: 0.15 },
      { pos: [0.6, 3.8, -19.5], width: 3.2, height: 7.5, tiltZ: -0.42, rotY: -0.1 },
    ],
    { color: "#ffdfa4", opacity: 0.16 },
  );

  // Lit weathered PBR bridge signboard & riverbank props
  const w1Sign = createPBRSignPost("w1_br_sign", ["JEMBATAN KALI", "HATI-HATI LICIN"], {
    w: 1.35,
    h: 0.72,
    bg: "#c7bca2",
    accentBg: "#2e5945",
    fontSize: 48,
  });
  w1Sign.position.set(1.52, 0.04, -8.8);
  w1Sign.rotation.y = -0.32;
  const w1Warung = createPBRWarungCart({ key: "w1_war", assets, title: "KOPI TUBRUK", subtitle: "TEH HANGAT • PISANG" });
  w1Warung.position.set(-2.35, 0.08, -11.4);
  w1Warung.rotation.y = Math.PI / 2;
  const w1Clutter = createStreetClutterCluster("w1_cl", assets);
  w1Clutter.position.set(-1.12, 0.04, -1.6);
  const w1Motor = createMotorbike({ bodyCol: "#8f3b38", scale: 0.96 });
  w1Motor.position.set(-1.85, 0.08, -14.2);
  w1Motor.rotation.y = -0.4;
  w1Group.add(w1Sign, w1Warung, w1Clutter, w1Motor);
  poleBlockers.push(w1Clutter, w1Warung, w1Motor);
  root.add(w1Group);

  // ============================================================================
  // WORLD 2: Cozy Lived-In Living Room Interior (z = 19..27.5)
  // ============================================================================
  const indoorGroup = new THREE.Group();
  indoorGroup.add(
    createPBRRoomKit({
      key: "cal_room",
      assets,
      wallCol: "#dfd4c0",
      wainscotCol: "#4f685a",
      paintingTitle: ["SENJA DESA", "INDONESIA"],
      tvHeadline: "WARTA MALAM",
      tvTicker: "HARGA CABAI DAN BERAS STABIL PEKAN INI",
      tvTheme: "news",
      zOffset: 19,
    }),
  );
  root.add(indoorGroup);

  // ============================================================================
  // WORLD 3: Rainy Night Urban Market Lane (z = 70..108)
  // ============================================================================
  const w3Group = new THREE.Group();
  const w3RoadMat = makePBRMat({
    key: "w3_road",
    color: "#80848c",
    triplet: repPBR(assets.pbr.asphalt_02, 1.8, 12),
    roughness: 0.72,
    normalScale: 1.3,
    worldDirt: { bottomY: -0.05, topY: 0.15, color: "#2d353e", strength: 0.4, variation: 0.55, wetness: 1.0 },
  });
  const w3WalkMat = makePBRMat({
    key: "w3_walk",
    color: "#9a9690",
    triplet: repPBR(assets.pbr.chipped_concrete, 2.0, 12),
    roughness: 0.75,
    worldDirt: { bottomY: -0.05, topY: 0.18, color: "#32383a", strength: 0.45, variation: 0.45, wetness: 1.0 },
  });
  const w3Road = new THREE.Mesh(boxGeo(V(-2.4, -0.08, 70), V(2.4, 0.0, 108), 2, false), w3RoadMat);
  const w3WalkL = new THREE.Mesh(boxGeo(V(-5.0, -0.04, 70), V(-2.4, 0.08, 108), 2, false), w3WalkMat);
  const w3WalkR = new THREE.Mesh(boxGeo(V(2.4, -0.04, 70), V(5.0, 0.08, 108), 2, false), w3WalkMat);
  w3Road.receiveShadow = w3WalkL.receiveShadow = w3WalkR.receiveShadow = true;
  w3Group.add(w3Road, w3WalkL, w3WalkR);

  const w3ShopTitles = ["TOKO BERKAH", "APOTEK SEHAT", "WARUNG NASI", "ELECTRONIK", "KOPITIAM", "BAHAN KUE"];
  for (let i = 0; i < 4; i++) {
    const sz = 75 + i * 7.2;
    const sL = createShopfrontUnit({ key: `w3_sL_${i}`, assets, wallCol: "#c5bdb0", shutterCol: i % 2 === 0 ? "#4e5e6e" : "#5a6658", signTitle: w3ShopTitles[i] });
    sL.position.set(-4.3, 0.08, sz);
    sL.rotation.y = Math.PI / 2;
    const sR = createShopfrontUnit({ key: `w3_sR_${i}`, assets, wallCol: "#bdb4a6", shutterCol: i % 2 === 0 ? "#5a6572" : "#6b544c", signTitle: w3ShopTitles[(i + 2) % w3ShopTitles.length] });
    sR.position.set(4.3, 0.08, sz);
    sR.rotation.y = -Math.PI / 2;
    w3Group.add(sL, sR);
  }
  const w3StallA = createMarketStall({ key: "w3_stA", assets, canopyCol: "#a84434", title: "PASAR MALAM" });
  w3StallA.position.set(-1.95, 0.08, 86.2);
  w3StallA.rotation.y = Math.PI / 2;
  const w3StallB = createMarketStall({ key: "w3_stB", assets, canopyCol: "#346078", title: "BUAH SEGAR" });
  w3StallB.position.set(1.95, 0.08, 90.0);
  w3StallB.rotation.y = -Math.PI / 2;
  const w3PoleA = createUtilityPole({ key: "w3_pA", assets, armDir: 1, withLamp: true });
  w3PoleA.group.position.set(-2.35, 0.08, 83.0);
  const w3PoleB = createUtilityPole({ key: "w3_pB", assets, armDir: -1, withLamp: true });
  w3PoleB.group.position.set(2.35, 0.08, 92.5);
  addUtilityCableBundle(w3Group, [-2.35, 5.4, 83.0], [2.35, 5.4, 92.5], { strands: 3, sag: 0.68, coiled: true });
  const w3PoolA = createWarmLightPool(3.2, "#ffcb75", 0.56);
  w3PoolA.position.set(-1.1, 0.015, 86.2);
  const w3PoolB = createWarmLightPool(3.2, "#ffcf82", 0.52);
  w3PoolB.position.set(1.1, 0.015, 90.0);
  // Real PointLights casting warm amber + cool neon reflections onto wet puddle shader
  const w3GlowA = new THREE.PointLight("#ffbc66", 7.0, 9.5, 1.5);
  w3GlowA.position.set(-1.3, 2.05, 86.2);
  const w3GlowB = new THREE.PointLight("#58bae8", 4.5, 8.5, 1.5);
  w3GlowB.position.set(1.5, 2.25, 83.5);
  const w3GlowC = new THREE.PointLight("#ffd07d", 6.5, 9.5, 1.5);
  w3GlowC.position.set(1.3, 2.05, 90.0);
  const w3Motor = createMotorbike({ bodyCol: "#39526b", scale: 0.98 });
  w3Motor.position.set(1.4, 0.02, 85.2);
  w3Motor.rotation.y = -0.35;
  w3Group.add(w3StallA, w3StallB, w3PoleA.group, w3PoleB.group, w3PoolA, w3PoolB, w3GlowA, w3GlowB, w3GlowC, w3Motor);
  if (w3PoleA.lampPool) { w3PoleA.lampPool.visible = true; }
  if (w3PoleB.lampPool) { w3PoleB.lampPool.visible = true; }
  poleBlockers.push(w3PoleA.group, w3PoleB.group, w3Motor);
  root.add(w3Group);

  // ============================================================================
  // WORLD 4: Underwater Coral/River Habitat (y = -6..0, z = 36..49)
  // ============================================================================
  const uwGroup = new THREE.Group();
  const caust = createCausticsMaterial("#5d6e4c", "#c8eb98");
  const uwFloor = new THREE.Mesh(boxGeo(V(-5, -6.2, 36), V(5, -5.8, 49.5), 2, false), caust.mat);
  const uwBack = new THREE.Mesh(boxGeo(V(-5, -6.0, 36), V(5, -0.2, 36.4), 2, true), caust.mat);
  uwGroup.add(uwFloor, uwBack);
  createGodRays(
    uwGroup,
    [
      [-1.4, -3.1, 39.2],
      [0.3, -2.9, 40.8],
      [1.7, -3.2, 42.3],
    ],
    5.6,
    1.8,
    "#d8f5ba",
  );
  const uwFish = createDetailedAquaticFish({ bodyCol: "#72a864", accentCol: "#e6de7c", finCol: "#d4de94", scale: 0.58 });
  uwFish.group.position.set(0.32, -4.58, 41.2);
  uwGroup.add(uwFish.group);
  const uwBiome = createUnderwaterBiome({ xMin: -4.6, xMax: 4.6, zMin: 36.4, zMax: 49, floorY: -5.8, surfaceY: -0.2 }, { reeds: 210, rocks: 16, plankton: 340, fry: 42 });
  uwGroup.add(uwBiome.group);
  root.add(uwGroup);

  // ============================================================================
  // WORLD 5: Sunny Morning Coastal Waterfront Pier & Boats (z = 130..168)
  // ============================================================================
  const w5Group = new THREE.Group();
  const harborWater = createSurfaceWater(28, 42, -0.45, { transparent: true, opacity: 0.9 });
  harborWater.mesh.position.set(0, -0.45, 149);
  const pierDeck = createTimberBridgeDeck({ key: "w5_pier", assets, length: 34, width: 2.35 });
  pierDeck.position.set(0, 0, 148);
  const w5BoatA = createWoodenBoat("w5_btA", "#3f6a82");
  w5BoatA.position.set(-2.3, -0.32, 146.5);
  w5BoatA.rotation.y = 0.25;
  const w5BoatB = createWoodenBoat("w5_btB", "#8c523c");
  w5BoatB.position.set(2.35, -0.32, 143.5);
  w5BoatB.rotation.y = -0.32;
  const w5Stall = createMarketStall({ key: "w5_fish_st", assets, canopyCol: "#2e6580", title: "HASIL LAUT SEGAR" });
  w5Stall.position.set(-1.65, 0.04, 143.8);
  w5Stall.rotation.y = 0.42;
  const w5Sign = createPBRSignPost("w5_pier_sign", ["DERMAGA TIMUR", "PERAHU NELAYAN"], {
    w: 1.45,
    h: 0.76,
    bg: "#c7bda4",
    accentBg: "#254e68",
    fontSize: 48,
  });
  w5Sign.position.set(1.75, 0.04, 146.5);
  w5Sign.rotation.y = -0.32;
  const w5Clutter = createStreetClutterCluster("w5_cl", assets);
  w5Clutter.position.set(-1.3, 0.04, 150.2);
  const w5Bucket = createBucket({ col: "#2e6a8a", rTop: 0.2, rBot: 0.16, h: 0.28, handleLen: 0 });
  w5Bucket.position.set(0.95, 0.04, 150.5);
  w5Group.add(
    harborWater.mesh,
    pierDeck,
    w5BoatA,
    w5BoatB,
    w5Stall,
    w5Sign,
    w5Clutter,
    w5Bucket,
    createTropicalFrondCluster([
      { pos: [-2.6, 0.08, 136.5], scale: 1.3, rotY: 0.5, tint: "#688e42" },
      { pos: [2.8, 0.08, 136.0], scale: 1.35, rotY: 2.2, tint: "#5d853a" },
    ]),
  );
  poleBlockers.push(w5Stall, w5Clutter, w5Bucket);
  root.add(w5Group);

  // Scoped outdoor atmosphere (W1 dust & W3 rain only!)
  const dust = createDustMotes(root, 140, { x: [-3.5, 3.5], y: [0.4, 3.8], z: [-22, 2] }, { size: 0.022, opacity: 0.45, minCamDist: 2.3 });
  const rain = createWeatherStreaks(root, 130, { x: [-4.2, 4.2], z: [74, 102] }, { opacity: 0.36, width: 0.0045, length: 0.4, minCamDist: 2.0 });

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  root.updateMatrixWorld(true);

  const HEAD_Y = 1.54;
  // Critical sightline targets (CHARACTER HEADS + FULL SIGNBOARD EDGES L/C/R) checked against obstacles & character cards
  const criticalTargets: Record<number, { targets: V3[]; actorCards: V3[] }> = {
    1: { targets: [[-0.9, HEAD_Y, -5.6], [0.95, 1.35, -8.8], [1.52, 1.35, -8.8], [2.05, 1.35, -8.8]], actorCards: [[-0.9, 0.04, -5.6], [0.45, 0.04, -6.4]] },
    2: { targets: [[-0.9, HEAD_Y, -5.6], [0.45, HEAD_Y, -6.4], [0.95, 1.35, -8.8], [1.52, 1.35, -8.8], [2.05, 1.35, -8.8]], actorCards: [[-0.9, 0.04, -5.6], [0.45, 0.04, -6.4]] },
    5: { targets: [[-0.9, HEAD_Y, 89.2], [0.9, HEAD_Y, 87.2]], actorCards: [[-0.9, 0.02, 89.2], [0.9, 0.02, 87.2]] },
    6: { targets: [[-0.9, HEAD_Y, 89.2]], actorCards: [[-0.9, 0.02, 89.2]] },
    9: { targets: [[-0.68, HEAD_Y, 148.6], [0.68, HEAD_Y, 148.5], [1.2, 1.35, 146.5], [1.75, 1.35, 146.5]], actorCards: [[-0.68, 0.04, 148.6], [0.68, 0.04, 148.5]] },
    10: { targets: [[-0.75, HEAD_Y, 148.6], [1.2, 1.35, 146.5], [1.75, 1.35, 146.5]], actorCards: [[-0.75, 0.04, 148.6]] },
  };

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const t = frame / 30;
    const camSpec = camForShot(shotId, frame);
    const crit = criticalTargets[shotId];
    if (crit) {
      camSpec.pos = resolveCameraOcclusion(camSpec.pos, camSpec.look, crit.targets, poleBlockers, {
        stepSide: 0.34,
        maxTries: 7,
        actorCards: crit.actorCards,
        actorRadius: 0.58,
      });
    }

    const hdriTex = shot.light === "moody" || shot.light === "night" ? assets.hdris.night : shot.light === "indoor" ? assets.hdris.day : assets.hdris.sunset;
    const sunDir = applyPBRShotLighting(rig, shotId, shot.light, camSpec, cam, scene, {
      sunAz: shot.sunAz,
      sunEl: shot.sunEl,
      hideClouds: shot.light === "indoor" || shot.light === "underwater",
      gl,
      hdriKey: shot.light,
      hdriTex,
    });

    const isRain = shotId === 5 || shotId === 6;
    rain.group.visible = isRain;
    rain.update(t, cam.position);
    dust.group.visible = shotId === 1 || shotId === 2;
    dust.update(t, cam.position);

    w1Water.update(t, shot.light, [0, -5], (t * 0.8) % 1);
    harborWater.update(t, shot.light, [0, 145], (t * 0.5) % 1);
    caust.uTime.value = t;
    uwFish.animate(t, 5.5);
    uwBiome.update(t);

    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, camRight, false);
    const b1 = blinkAt(t, 1, 30);
    const b2 = blinkAt(t, 2, 30);

    const actors: Parameters<typeof stageScene>[6] = [];
    if (shotId === 1 || shotId === 2) {
      actors.push({
        key: `w1_ibu_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_IBU_DESA, { expr: shotId === 2 ? "grin" : "smile", mode: "stand", armPose: shotId === 2 ? "point" : "idle", blink: b1, look: 1, prop: shotId === 1 ? { kind: "basket" } : null, light: lAng, editorial: true }),
        x: -0.9,
        y: 0.04,
        z: -5.6,
      });
      actors.push({
        key: `w1_toko_${b2}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_PAK_TOKO, { expr: shotId === 2 ? "stern" : "smug", mode: "stand", armPose: "akimbo", blink: b2, look: -1, light: lAng, editorial: true }),
        x: 0.45,
        y: 0.04,
        z: -6.4,
      });
    } else if (shotId === 3 || shotId === 4) {
      actors.push({
        key: `w2_pak_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_PAK_TOKO, { expr: shotId === 4 ? "shock" : "relief_open", mode: "stand", blink: b1, look: 1, prop: { kind: "coffee" }, light: lAng, editorial: true }),
        x: -0.45,
        y: 0.0,
        z: 21.8,
      });
    } else if (shotId === 5 || shotId === 6) {
      actors.push({
        key: `w3_ped_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_PEDAGANG, { expr: shotId === 6 ? "nervous" : "pained", mode: "stand", blink: b1, look: 1, prop: { kind: "umbrella" }, light: lAng, editorial: true }),
        x: -0.9,
        y: 0.02,
        z: 89.2,
      });
      actors.push({
        key: `w3_walk_${Math.floor((t * 16) % 16)}`,
        draw: (p) => bodySide(p, CHAR_NELAYAN, { phase: (t * 1.1) % 1, mode: "walk", expr: "smile", prop: { kind: "lantern" }, light: lAng, editorial: true }),
        x: 0.9,
        y: 0.02,
        z: 87.2,
      });
    } else if (shotId === 9) {
      actors.push({
        key: `w5_ped_${b1}`,
        draw: (p) => bodyFront(p, CHAR_PEDAGANG, { expr: "stern", mode: "stand", armPose: "akimbo", blink: b1, look: 1, light: lAng, editorial: true }),
        x: -0.72,
        y: 0.04,
        z: 148.6,
      });
      actors.push({
        key: `w5_nel_${b2}`,
        draw: (p) => bodyFront(p, CHAR_NELAYAN, { expr: "laugh", mode: "stand", blink: b2, look: -1, prop: { kind: "net" }, light: lAng, editorial: true }),
        x: 0.68,
        y: 0.04,
        z: 148.5,
      });
    } else if (shotId === 10) {
      actors.push({
        key: `w5_rev_${b1}`,
        draw: (p) => bodyFront(p, CHAR_NELAYAN, { expr: "shock", mode: "crouch", blink: b1, look: 1, prop: { kind: "basket" }, light: lAng, editorial: true }),
        x: -0.75,
        y: 0.04,
        z: 148.6,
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
