// Anti-Overfit Five-World Calibration Harness ("cinematic_pbr" renderMode):
// Driven cleanly by `CALIBRATION_BREAKDOWN` (LocationBible x MoodRecipe x PropPlacementContract),
// using 5 completely unseen locations, lighting moods, & camera grammars vs Iter 5:
//   W1 (f=30, 90):  Botanical Park Trail @ Misty Dawn (elevated bird's-eye crane + OTS plaque + ground_mist)
//   W2 (f=150,210): Traditional School Classroom @ Rainy Morning (wainscot dado + chalkboard + 6-pane rain window + book CU)
//   W3 (f=270,330): Railroad Track Crossing @ Stormy Dusk (worm's-eye low steel rails + Dutch 214u umbrella 2-shot)
//   W4 (f=390,450): Hilltop Woodland Camp Clearing @ Clear Starlit Night (stone fire ring + tent + embers + fireflies)
//   W5 (f=510,570): Urban Breeze-Block Rooftop Terrace @ Golden Breeze (pierced parapet + water tower + snapped stall + steam)
import React from "react";
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../core/assets";
import { createMoodAtmosphere, createSunShafts } from "../core/atmosphere";
import {
  DofStop,
  ShotSpec,
  V3,
  establishShot,
  resolveCameraOcclusion,
} from "../core/camera";
import { setCardLook } from "../core/cardshade";
import { Actor, Fx, Pool, blinkAt, cardLightAngle, stageScene } from "../core/cast";
import {
  createCampClearingKit,
  createClassroomKit,
  createMarketStall,
  createParkTrailKit,
  createRailroadCrossingKit,
  createRooftopTerraceKit,
} from "../core/dressing";
import { createCurvedGrassTuftMesh, createOrganicBushCluster, createOrganicTreeCluster } from "../core/foliage";
import { InstanceSpec } from "../core/pbr";
import { createPBRSignPost } from "../core/pbrProps";
import { createWarmLightPool } from "../core/props";
import { ShortComposition, StoryWorld } from "../core/ShortComposition";
import { Outfit, SKIN_EDITORIAL, bodyFront, bodySide } from "../core/toon";
import { applyPBRShotLighting, createSkyRig } from "../core/worldHelpers";
import {
  CALIBRATION_AUDIT,
  CALIBRATION_BEATS,
  CALIBRATION_BREAKDOWN,
  ROOF_SIGN_ANCHOR,
  ROOF_STALL_ANCHOR,
} from "./calibrationBreakdown";

export { CALIBRATION_BREAKDOWN, CALIBRATION_AUDIT };

export const CALIBRATION_PBR_FRAMES = 600;

const SHOTS: ShotSpec[] = CALIBRATION_BEATS.map((b, i) => ({
  id: b.id,
  a: i * 60,
  b: (i + 1) * 60,
  light: CALIBRATION_AUDIT.synthesizedMoods[b.id].lightKey,
  sunAz: [128, 124, 52, 54, 114, 118, 22, 24, 136, 132][i],
  sunEl: [12, 13, 28, 28, 10, 11, 22, 22, 18, 19][i],
}));

const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 3.6, focus: () => [0.0, 1.0, -5.0] },
  { f: 60, cInf: 4.8, focus: () => [-0.15, 1.22, -7.0] },
  { f: 120, cInf: 4.0, focus: () => [0.0, 1.35, 24.5] },
  { f: 180, cInf: 6.2, focus: () => [1.42, 1.3, 25.45] },
  { f: 240, cInf: 3.8, focus: () => [0.0, 1.28, 84.5] },
  { f: 300, cInf: 4.6, focus: () => [-0.95, 1.28, 85.2] },
  { f: 360, cInf: 3.8, focus: () => [0.1, 1.15, 48.2] },
  { f: 420, cInf: 5.4, focus: () => [1.18, 1.12, 47.25] },
  { f: 480, cInf: 4.6, focus: () => [-0.35, 1.22, 128.9] },
  { f: 540, cInf: 3.8, focus: () => [-0.8, 1.1, 127.5] },
];

const TEST_WORDS = [
  { word: "Kabut", s: 0.2, e: 0.9 },
  { word: "pagi", s: 0.9, e: 1.4 },
  { word: "taman", s: 1.4, e: 1.9 },
  { word: "Langkah", s: 2.2, e: 2.8 },
  { word: "hangat", s: 2.8, e: 3.3 },
  { word: "menyapa", s: 3.3, e: 3.9 },
  { word: "Di", s: 4.2, e: 4.7 },
  { word: "balik", s: 4.7, e: 5.2 },
  { word: "jendela", s: 5.2, e: 5.9 },
  { word: "Catatan", s: 6.2, e: 6.8 },
  { word: "ruang", s: 6.8, e: 7.3 },
  { word: "kelas", s: 7.3, e: 7.9 },
  { word: "Rel", s: 8.2, e: 8.7 },
  { word: "basah", s: 8.7, e: 9.3 },
  { word: "senja", s: 9.3, e: 9.9 },
  { word: "Payung", s: 10.2, e: 10.8 },
  { word: "di", s: 10.8, e: 11.2 },
  { word: "persimpangan", s: 11.2, e: 11.9 },
  { word: "Api", s: 12.2, e: 12.8 },
  { word: "unggun", s: 12.8, e: 13.4 },
  { word: "hutan", s: 13.4, e: 13.9 },
  { word: "Bintang", s: 14.2, e: 14.8 },
  { word: "menyinari", s: 14.8, e: 15.4 },
  { word: "kemah", s: 15.4, e: 15.9 },
  { word: "Angin", s: 16.2, e: 16.8 },
  { word: "senja", s: 16.8, e: 17.4 },
  { word: "atap", s: 17.4, e: 17.9 },
  { word: "Menara", s: 18.2, e: 18.8 },
  { word: "air", s: 18.8, e: 19.3 },
  { word: "kota", s: 19.3, e: 19.9 },
];

// Cast designed specifically for the 5 unseen stories (zero overlap w/ Iter 5 outfits)
const CHAR_RUNNER: Outfit = {
  jacket: "#48735b",
  collar: "#e3dfd1",
  pants: "#2d3338",
  boots: "#242426",
  skin: SKIN_EDITORIAL,
  hair: "#242124",
  hat: "cap",
  hatCol: "#c9853b",
  pattern: "stripes",
  patternCol: "rgba(255,248,225,0.22)",
};

const CHAR_BOTANIST: Outfit = {
  jacket: "#8f754d",
  collar: "#e8e2d0",
  pants: "#3a3833",
  boots: "#29231f",
  skin: SKIN_EDITORIAL,
  hair: "#2a2326",
  hairStyle: "bun",
  hat: "hair",
  glasses: "round",
  pattern: "plaid",
  patternCol: "rgba(38,28,18,0.24)",
};

const CHAR_TEACHER: Outfit = {
  jacket: "#5b6a82",
  collar: "#e6dfd1",
  pants: "#2f333a",
  boots: "#222326",
  skin: SKIN_EDITORIAL,
  hair: "#363338",
  glasses: "rect",
  moustache: "#3b383d",
  hat: "hair",
  hairStyle: "sidepart",
};

const CHAR_STUDENT: Outfit = {
  jacket: "#445c7d",
  collar: "#ebe4d6",
  pants: "#323a4a",
  boots: "#222429",
  skin: SKIN_EDITORIAL,
  hair: "#232126",
  hairStyle: "bob",
  hat: "headband",
  hatCol: "#b55240",
  pattern: "dots",
  patternCol: "rgba(255,248,235,0.20)",
};

const CHAR_GUARD: Outfit = {
  jacket: "#b5882c",
  collar: "#2f343d",
  pants: "#2d323b",
  boots: "#1f2124",
  skin: SKIN_EDITORIAL,
  hair: "#282429",
  hat: "cap",
  hatCol: "#26334a",
  moustache: "#292528",
  stubble: true,
};

const CHAR_COMMUTER: Outfit = {
  jacket: "#584a69",
  collar: "#e6ddd2",
  pants: "#32323a",
  boots: "#232226",
  skin: SKIN_EDITORIAL,
  hair: "#262328",
  hairStyle: "wavy",
  hat: "hair",
  glasses: "round",
};

const CHAR_CAMPER: Outfit = {
  jacket: "#9c4d38",
  collar: "#e8dac6",
  pants: "#383b32",
  boots: "#2b241d",
  skin: SKIN_EDITORIAL,
  hair: "#252224",
  hat: "cap",
  hatCol: "#485e42",
  pattern: "plaid",
  patternCol: "rgba(28,22,18,0.28)",
};

const CHAR_BARISTA: Outfit = {
  jacket: "#423a35",
  apron: "#b89668",
  collar: "#e8dfd1",
  pants: "#2e2d32",
  boots: "#212022",
  skin: SKIN_EDITORIAL,
  hair: "#272426",
  hairStyle: "bun",
  hat: "hair",
};

const CHAR_FRIEND: Outfit = {
  jacket: "#4b7285",
  collar: "#eae1d2",
  pants: "#353942",
  boots: "#242529",
  skin: SKIN_EDITORIAL,
  hair: "#262328",
  hairStyle: "sidepart",
  hat: "hair",
};

function camForShot(shotId: number, f: number): { pos: V3; look: V3; fov: number; roll: number } {
  const u = (f % 60) / 60;
  const t = f / 30;
  const beat = CALIBRATION_BEATS.find((b) => b.id === shotId) ?? CALIBRATION_BEATS[0];
  const base = beat.camera;
  switch (shotId) {
    case 1:
      // W1A: Bird's-eye elevated crane glide looking down foggy dawn park trail
      return establishShot({
        origin: [base.pos[0], base.pos[1], base.pos[2]],
        look: base.look,
        progress: u,
        pushDistance: 0.72,
        fov: base.fov,
        swayT: t,
      });
    case 2:
      // W1B: Bench side OTS dialogue past park plaque
      return {
        pos: [base.pos[0], base.pos[1], base.pos[2] - u * 0.25],
        look: base.look,
        fov: base.fov,
        roll: 0,
      };
    case 3:
      // W2A: Corner diagonal classroom window wide
      return {
        pos: [base.pos[0] + u * 0.14, base.pos[1], base.pos[2] - u * 0.2],
        look: base.look,
        fov: base.fov,
        roll: 0,
      };
    case 4:
      // W2B: Shallow-DOF CU on student holding canonical book
      return {
        pos: [base.pos[0], base.pos[1], base.pos[2] - u * 0.16],
        look: base.look,
        fov: base.fov,
        roll: 0,
      };
    case 5:
      // W3A: Worm's-eye low trackside shot looking up toward crossing boom & crossbuck
      return establishShot({
        origin: [base.pos[0], base.pos[1], base.pos[2]],
        look: base.look,
        progress: u,
        pushDistance: 0.65,
        fov: base.fov,
        swayT: t,
      });
    case 6:
      // W3B: Dutch storm 2-shot framing full 214u umbrella + guard cleanly in front of boom arm
      return {
        pos: [base.pos[0], base.pos[1], base.pos[2] - u * 0.22],
        look: base.look,
        fov: base.fov,
        roll: 0.06,
      };
    case 7:
      // W4A: Starlit clearing wide across warm campfire & canvas tent
      return {
        pos: [base.pos[0] - u * 0.18, base.pos[1], base.pos[2] - u * 0.35],
        look: base.look,
        fov: base.fov,
        roll: 0,
      };
    case 8:
      // W4B: Intimate low fireside close-up past embers
      return {
        pos: [base.pos[0] + u * 0.12, base.pos[1], base.pos[2] - u * 0.18],
        look: base.look,
        fov: base.fov,
        roll: 0,
      };
    case 9:
      // W5A: Breeze-block rooftop OTS two-shot w/ snapped coffee stall
      return {
        pos: [base.pos[0], base.pos[1], base.pos[2] - u * 0.22],
        look: base.look,
        fov: base.fov,
        roll: 0,
      };
    case 10:
    default:
      // W5B: High corner rooftop reveal showing golden city skyline & snapped stall
      return {
        pos: [base.pos[0] - u * 0.2, base.pos[1], base.pos[2] - u * 0.28],
        look: base.look,
        fov: base.fov,
        roll: 0,
      };
  }
}

let cachedAssets: LoadedAssets | null = null;
export async function loadAllCalibrationAssets(): Promise<LoadedAssets> {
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
  if (!CALIBRATION_AUDIT.valid) {
    throw new Error(`Calibration StoryBreakdown audit failed:\n${CALIBRATION_AUDIT.violations.join("\n")}`);
  }
  const assets = cachedAssets!;
  setCardLook("editorial");

  const root = new THREE.Group();
  const rig = createSkyRig(root, { shadowRange: 20, withClouds: true });
  const poleBlockers: THREE.Object3D[] = [];

  // ============================================================================
  // WORLD A (Shots 1-2): Botanical Forest Park Trail @ Misty Dawn (z = -25..+8)
  // ============================================================================
  const w1Group = new THREE.Group();
  w1Group.add(createParkTrailKit({ key: "w1_pk", assets }));
  const parkSignLoc = CALIBRATION_BREAKDOWN.locations[0].heroProps[0];
  const w1Sign = createPBRSignPost("w1_psign", ["TAMAN BOTANI", "JALUR HULU"], {
    w: 1.25,
    h: 0.62,
    postH: 1.05,
    accentBg: "#395c48",
    bg: "#b0a388",
  });
  w1Sign.position.set(parkSignLoc.x, parkSignLoc.y ?? 0, parkSignLoc.z);
  w1Sign.rotation.y = -0.35;
  w1Group.add(w1Sign);

  const w1Trees: InstanceSpec[] = [
    { pos: [-4.6, 0, -3.5], scale: 1.22, rotY: 0.4, tint: "#6f964e" },
    { pos: [4.8, 0, -4.0], scale: 1.15, rotY: 1.6, tint: "#85a358" },
    { pos: [-5.2, 0, -10.5], scale: 1.28, rotY: 2.3, tint: "#638c45" },
    { pos: [5.0, 0, -11.5], scale: 1.18, rotY: 0.9, tint: "#7a9e52" },
    { pos: [-5.6, 0, -17.0], scale: 1.32, rotY: 1.2, tint: "#5a823f" },
    { pos: [4.8, 0, -19.0], scale: 1.25, rotY: 2.7, tint: "#88a85c" },
  ];
  const w1TreeMesh = createOrganicTreeCluster(w1Trees);
  const w1Bushes = createOrganicBushCluster([
    { pos: [-2.6, 0, -4.2], scale: 1.05, rotY: 0.5, tint: "#5b7d45" },
    { pos: [2.75, 0, -6.4], scale: 0.95, rotY: 1.9, tint: "#688c4e" },
    { pos: [-2.5, 0, -12.4], scale: 1.12, rotY: 2.6, tint: "#53753d" },
    { pos: [2.95, 0, -16.8], scale: 1.15, rotY: 0.8, tint: "#658a4c" },
  ]);
  const w1Shafts = createSunShafts(w1Group, [
    { pos: [-0.8, 2.8, -8.5], width: 2.8, height: 6.2, tiltZ: -0.38 },
    { pos: [1.4, 2.6, -15.0], width: 3.0, height: 6.4, tiltZ: -0.35 },
  ], { color: "#ffdca8", opacity: 0.14 });
  const w1Atmo = createMoodAtmosphere(w1Group, { x: [-4.5, 4.5], y: [0.1, 3.4], z: [-19, 3] }, CALIBRATION_AUDIT.synthesizedMoods[1].particles);
  w1Group.add(w1TreeMesh, w1Bushes, w1Shafts);
  poleBlockers.push(w1TreeMesh, w1Bushes, w1Sign);
  root.add(w1Group);

  // ============================================================================
  // WORLD B (Shots 3-4): Traditional School Classroom @ Rainy Morning (z = 22..30)
  // ============================================================================
  const w2Group = new THREE.Group();
  const { group: classroomMesh } = createClassroomKit({
    key: "w2_cls",
    assets,
    boardHeader: "HUKUM CAHAYA",
    boardLines: ["1. Sinar Datang", "2. Sudut Bias", "3. Pelangi Prisma"],
    deskRows: 2,
    exteriorSkyCol: "#6d88a3",
  });
  classroomMesh.position.set(0, 0, 26);
  // Subtle diffused warm ceiling bounce so chalkboard & desks stay readable without rectangular wall glare
  const classCeilingFill = new THREE.PointLight("#f2e4cb", 4.2, 10.0, 1.5);
  classCeilingFill.position.set(-0.2, 3.1, 25.0);
  const w2RainAtmo = createMoodAtmosphere(
    w2Group,
    { x: [3.2, 5.2], y: [0.4, 4.5], z: [22.8, 29.0] },
    CALIBRATION_AUDIT.synthesizedMoods[3].particles,
    { minCamDist: 1.5 },
  );
  w2Group.add(classroomMesh, classCeilingFill);
  root.add(w2Group);

  // ============================================================================
  // WORLD C (Shots 5-6): Railroad Track Crossing @ Stormy Dusk (centered at z = 88)
  // ============================================================================
  const w3Group = new THREE.Group();
  w3Group.position.set(0, 0, 88);
  w3Group.add(createRailroadCrossingKit({ key: "w3_rr", assets, signText: "AWAS KERETA", zStart: -26, zEnd: 10 }));
  const w3Trees = createOrganicTreeCluster([
    { pos: [-5.4, 0, -11], scale: 1.25, rotY: 0.7, tint: "#3e4f3e" },
    { pos: [-4.8, 0, -18], scale: 1.35, rotY: 2.1, tint: "#485947" },
    { pos: [5.5, 0, -14], scale: 1.3, rotY: 1.4, tint: "#384738" },
  ]);
  const w3SignalPool = createWarmLightPool(2.2, "#f05a3a", 0.25);
  w3SignalPool.position.set(-1.72, 0.02, -5.2);
  const w3Atmo = createMoodAtmosphere(
    w3Group,
    { x: [-4.5, 4.5], y: [0.2, 6.5], z: [-10, 8] },
    CALIBRATION_AUDIT.synthesizedMoods[5].particles,
    { minCamDist: 2.0 },
  );
  w3Group.add(w3Trees, w3SignalPool);
  root.add(w3Group);

  // ============================================================================
  // WORLD D (Shots 7-8): Hilltop Woodland Camp Clearing @ Starlit Night (centered z = 52)
  // ============================================================================
  const w4Group = new THREE.Group();
  w4Group.position.set(0, 0, 52);
  const { group: campKit, fireLight } = createCampClearingKit({
    key: "w4_cmp",
    assets,
    tentPos: [-1.65, 0, -5.4],
    tentColor: "#5a6e4c",
    firePos: [0.45, 0, -3.5],
  });
  const w4Trees = createOrganicTreeCluster([
    { pos: [-4.4, 0, -4.5], scale: 1.28, rotY: 0.3, tint: "#3c543e" },
    { pos: [-3.8, 0, -10.5], scale: 1.35, rotY: 1.8, tint: "#456347" },
    { pos: [4.2, 0, -5.2], scale: 1.22, rotY: 2.5, tint: "#374f39" },
    { pos: [3.9, 0, -11.2], scale: 1.32, rotY: 0.9, tint: "#435e44" },
    { pos: [0.2, 0, -13.5], scale: 1.4, rotY: 1.3, tint: "#38523a" },
  ]);
  const w4Ferns = createCurvedGrassTuftMesh([
    { pos: [-2.7, 0, -2.2], scale: 1.25, rotY: 0.4, tint: "#4b693c" },
    { pos: [2.4, 0, -1.8], scale: 1.15, rotY: 2.2, tint: "#547342" },
    { pos: [-0.8, 0, -8.5], scale: 1.35, rotY: 1.1, tint: "#425e36" },
  ], { height: 0.34 });
  const w4FirePool = createWarmLightPool(2.4, "#ff9138", 0.34);
  w4FirePool.position.set(0.45, 0.02, -3.5);
  const w4Atmo = createMoodAtmosphere(
    w4Group,
    { x: [-4.2, 4.2], y: [0.2, 2.8], z: [-10, 4] },
    CALIBRATION_AUDIT.synthesizedMoods[7].particles,
    { emberOrigin: [0.45, 0.24, -3.5], minCamDist: 1.4 },
  );
  w4Group.add(campKit, w4Trees, w4Ferns, w4FirePool);
  root.add(w4Group);

  // ============================================================================
  // WORLD E (Shots 9-10): Urban Breeze-Block Rooftop Terrace @ Golden Breeze (z = 131)
  // ============================================================================
  const w5Group = new THREE.Group();
  w5Group.position.set(0, 0, 131);
  w5Group.add(createRooftopTerraceKit({ key: "w5_rt", assets, signText: "TERAS ATAP L4" }));
  const w5Stall = createMarketStall({
    key: "w5_st",
    assets,
    title: "KOPI SENJA",
    canopyCol: "#3d6b56",
  });
  w5Stall.position.set(ROOF_STALL_ANCHOR.x, ROOF_STALL_ANCHOR.y, ROOF_STALL_ANCHOR.z - 131);
  w5Stall.rotation.y = Math.PI / 2;
  const w5Sign = createPBRSignPost("w5_sg", ["KOPI SENJA", "LANTAI 4"], {
    w: 1.15,
    h: 0.56,
    postH: 0.98,
    accentBg: "#8a422b",
    bg: "#b0a388",
  });
  w5Sign.position.set(ROOF_SIGN_ANCHOR.x, ROOF_SIGN_ANCHOR.y, ROOF_SIGN_ANCHOR.z - 131);
  w5Sign.rotation.y = -0.35;
  const w5Atmo = createMoodAtmosphere(
    w5Group,
    { x: [-3.2, 3.2], y: [0.4, 3.2], z: [-8.5, 3.0] },
    CALIBRATION_AUDIT.synthesizedMoods[9].particles,
    { steamOrigin: [ROOF_STALL_ANCHOR.x + 0.35, 1.35, ROOF_STALL_ANCHOR.z - 131], minCamDist: 1.5 },
  );
  w5Group.add(w5Stall, w5Sign);
  poleBlockers.push(w5Stall, w5Sign);
  root.add(w5Group);

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  root.updateMatrixWorld(true);

  const HEAD_Y = 1.54;
  const criticalTargets: Record<number, { targets: V3[]; actorCards: V3[] }> = {
    1: { targets: [[-0.25, HEAD_Y, -4.5], [parkSignLoc.x, 1.25, parkSignLoc.z]], actorCards: [[-0.25, 0, -4.5]] },
    2: {
      targets: [[-0.85, HEAD_Y, -6.8], [0.55, HEAD_Y, -7.2], [parkSignLoc.x, 1.25, parkSignLoc.z]],
      actorCards: [[-0.85, 0, -6.8], [0.55, 0, -7.2]],
    },
    5: { targets: [[-1.78, HEAD_Y, 86.8], [1.48, HEAD_Y, 85.8], [-1.72, 2.15, 82.8]], actorCards: [[-1.78, 0, 86.8], [1.48, 0, 85.8]] },
    6: { targets: [[-1.78, HEAD_Y, 86.8], [1.48, HEAD_Y, 85.8]], actorCards: [[-1.78, 0, 86.8], [1.48, 0, 85.8]] },
    7: { targets: [[1.18, HEAD_Y, 47.25], [0.45, 0.35, 48.5], [-1.65, 0.9, 46.6]], actorCards: [[1.18, 0, 47.25]] },
    9: {
      targets: [[-0.85, HEAD_Y, 128.4], [0.55, HEAD_Y, 127.8], [ROOF_SIGN_ANCHOR.x, 1.25, ROOF_SIGN_ANCHOR.z]],
      actorCards: [[-0.85, 0, 128.4], [0.55, 0, 127.8]],
    },
    10: { targets: [[ROOF_STALL_ANCHOR.x, 1.4, ROOF_STALL_ANCHOR.z], [ROOF_SIGN_ANCHOR.x, 1.25, ROOF_SIGN_ANCHOR.z]], actorCards: [[-0.85, 0, 128.4]] },
  };

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const mood = CALIBRATION_AUDIT.synthesizedMoods[shotId] ?? CALIBRATION_AUDIT.synthesizedMoods[1];
    const t = frame / 30;
    const camSpec = camForShot(shotId, frame);
    const crit = criticalTargets[shotId];
    if (crit) {
      camSpec.pos = resolveCameraOcclusion(camSpec.pos, camSpec.look, crit.targets, poleBlockers, {
        stepSide: 0.32,
        maxTries: 6,
        actorCards: crit.actorCards,
        actorRadius: 0.55,
      });
    }

    // Isolate world groups per active shot so cross-world geometry never peeks into frame
    w1Group.visible = shotId === 1 || shotId === 2;
    w2Group.visible = shotId === 3 || shotId === 4;
    w3Group.visible = shotId === 5 || shotId === 6;
    w4Group.visible = shotId === 7 || shotId === 8;
    w5Group.visible = shotId === 9 || shotId === 10;

    const sunDir = applyPBRShotLighting(rig, shotId, mood.lightKey, camSpec, cam, scene, {
      sunAz: shot.sunAz,
      sunEl: shot.sunEl,
      hideClouds: Boolean(mood.input.indoor),
      gl,
      hdriKey: mood.profile.id,
      hdriTex: assets.hdris[mood.profile.hdri] ?? assets.hdris.day,
      profileOverride: mood.profile,
    });

    if (w1Group.visible) w1Atmo.update(t, cam.position);
    if (w2Group.visible) w2RainAtmo.update(t, cam.position);
    if (w3Group.visible) w3Atmo.update(t, cam.position);
    if (w4Group.visible) {
      fireLight.intensity = 8.2 + Math.sin(t * 9.3) * 0.75 + Math.cos(t * 14.1) * 0.45;
      w4Atmo.update(t, cam.position);
    }
    if (w5Group.visible) w5Atmo.update(t, cam.position);

    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const fireDir = new THREE.Vector3(0.45, 0.7, 48.5).sub(cam.position).normalize();
    const lAng = cardLightAngle(w4Group.visible ? fireDir : sunDir, camRight, false);
    const b1 = blinkAt(t, 1, 30);
    const b2 = blinkAt(t, 2, 30);

    const actors: Parameters<typeof stageScene>[6] = [];
    if (shotId === 1) {
      actors.push({
        key: `w1_run_${Math.floor((t * 16) % 16)}`,
        draw: (p) => bodySide(p, CHAR_RUNNER, { phase: (t * 1.1) % 1, mode: "walk", expr: "smile", light: lAng, editorial: true }),
        x: -0.25,
        y: 0.02,
        z: -4.2 - (t % 2) * 0.45,
      });
    } else if (shotId === 2) {
      actors.push({
        key: `w1_r2_${b1}`,
        draw: (p) => bodyFront(p, CHAR_RUNNER, { expr: "grin", mode: "stand", armPose: "point", blink: b1, look: 1, light: lAng, editorial: true }),
        x: -0.85,
        y: 0.02,
        z: -6.8,
      });
      actors.push({
        key: `w1_bot_${b2}`,
        draw: (p) => bodyFront(p, CHAR_BOTANIST, { expr: "smile", mode: "stand", armPose: "idle", blink: b2, look: -1, prop: { kind: "book" }, light: lAng, editorial: true }),
        x: 0.55,
        y: 0.02,
        z: -7.2,
      });
    } else if (shotId === 3 || shotId === 4) {
      actors.push({
        key: `w2_tea_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_TEACHER, { expr: "smile", mode: "stand", armPose: "point", blink: b1, look: 1, light: lAng, editorial: true }),
        x: -0.75,
        y: 0.0,
        z: 23.4,
      });
      actors.push({
        key: `w2_stu_${b2}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_STUDENT, { expr: shotId === 4 ? "relief_open" : "smile", mode: "stand", blink: b2, look: -1, prop: { kind: "book" }, light: lAng, editorial: true }),
        x: 1.42,
        y: 0.0,
        z: 25.45,
      });
    } else if (shotId === 5 || shotId === 6) {
      actors.push({
        key: `w3_com_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_COMMUTER, { expr: shotId === 6 ? "nervous" : "pained", mode: "stand", blink: b1, look: 1, prop: { kind: "umbrella" }, light: lAng, editorial: true }),
        x: -1.78,
        y: 0.0,
        z: 86.8,
      });
      actors.push({
        key: `w3_grd_${b2}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_GUARD, { expr: "stern", mode: "stand", blink: b2, look: -1, prop: { kind: "lantern" }, light: lAng, editorial: true }),
        x: 1.48,
        y: 0.0,
        z: 85.8,
      });
    } else if (shotId === 7 || shotId === 8) {
      actors.push({
        key: `w4_cmp_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_CAMPER, { expr: shotId === 8 ? "grin" : "smile", mode: "stand", blink: b1, look: -1, prop: { kind: "skewer" }, light: lAng, editorial: true }),
        x: 1.18,
        y: 0.0,
        z: 47.25,
      });
      actors.push({
        key: `w4_frn_${b2}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_FRIEND, { expr: "laugh", mode: "stand", blink: b2, look: 1, prop: { kind: "lantern" }, light: lAng, editorial: true }),
        x: -1.42,
        y: 0.0,
        z: 49.4,
      });
    } else if (shotId === 9 || shotId === 10) {
      actors.push({
        key: `w5_bar_${b1}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_BARISTA, { expr: "smile", mode: "stand", blink: b1, look: 1, prop: { kind: "coffee" }, light: lAng, editorial: true }),
        x: -0.85,
        y: 0.0,
        z: 128.4,
      });
      actors.push({
        key: `w5_fr_${b2}_${shotId}`,
        draw: (p) => bodyFront(p, CHAR_FRIEND, { expr: "grin", mode: "stand", armPose: "akimbo", blink: b2, look: -1, light: lAng, editorial: true }),
        x: 0.55,
        y: 0.0,
        z: 127.8,
      });
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, mood.lightKey, actors, []);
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
    resolveShotProfile={(sid) => CALIBRATION_AUDIT.synthesizedMoods[sid]?.profile}
    words={TEST_WORDS}
    callouts={[]}
    watermark="@kampung.stories"
    bgColor="#8ea6bf"
  />
);
