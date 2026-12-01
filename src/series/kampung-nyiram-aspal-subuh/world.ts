// 3D PBR World + Editorial 2D Cast staging for "Kampung Nyiram Aspal Subuh" (v2.1.0).
// Built with brand-new reusable `streetFeatures.ts`, `vehicles.ts`, `practicals.ts` + varied `src/core/` kits.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack, repPBR } from "../../core/assets";
import { createMoodAtmosphere } from "../../core/atmosphere";
import { FPS, V3, clamp01 } from "../../core/camera";
import { setCardLook } from "../../core/cardshade";
import {
  Actor,
  ActorPlace,
  Fx,
  FxPlace,
  Pool,
  blinkAt,
  cardLightAngle,
  locomotionPhase,
  speechLipAt,
  stageScene,
} from "../../core/cast";
import {
  addUtilityCableBundle,
  createMarketStall,
  createStreetClutterCluster,
  createStreetDrainageChannel,
  createUtilityPole,
} from "../../core/dressing";
import { createOrganicBushCluster, createOrganicTreeCluster, createTropicalFrondCluster } from "../../core/foliage";
import { createHorizonEnvironment } from "../../core/horizon";
import { makePBRMat } from "../../core/pbr";
import { createPBRHouse, createPBRWarungCart } from "../../core/pbrProps";
import { createPracticalStreetLamp, createStringBokehLights } from "../../core/practicals";
import { boxGeo, V } from "../../core/props";
import { StoryWorld } from "../../core/ShortComposition";
import { createRondaGuardPost, createSpeedBumpCurve, createWaterSplashRig } from "../../core/streetFeatures";
import { signBoardTex } from "../../core/textures";
import {
  Expr,
  HeldProp,
  Outfit,
  SKIN_EDITORIAL,
  bodyFront,
  bodySide,
  fxBurst,
  fxSparkle,
  fxSplash,
} from "../../core/toon";
import { createMotorbikeRig } from "../../core/vehicles";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { BREAKDOWN_AUDIT } from "./breakdown";
import {
  SHOTS,
  WORDS,
  cameraAt,
  pakRtPayoffX,
  pakRtPayoffZ,
  racer1Z,
  racer2Z,
  rakaZ,
  shotLook,
} from "./story";

let cachedAssets: LoadedAssets | null = null;
export async function waitForKampungAspalAssets(): Promise<LoadedAssets> {
  if (cachedAssets) return cachedAssets;
  cachedAssets = await preloadAssetPack({
    hdris: {
      sunset: "pbr/hdri/bambanani_sunset_1k.hdr",
      night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      day: "pbr/hdri/belfast_sunset_puresky_1k.hdr",
    },
    pbr: ["asphalt_02", "chipped_concrete", "clay_plaster", "clay_roof_tiles_02", "brick_4"],
  });
  return cachedAssets;
}

// Distinct episode cast outfits (editorial 2D paper-cut look, varied Javanese textiles & silhouettes)
const OUTFIT_DARMAN: Outfit = {
  jacket: "#4f6b5a",
  pants: "#3a3532",
  boots: "#2d2520",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "peci",
  hatCol: "#2b2a30",
  hair: "#4d4b48",
  hairStyle: "short",
  moustache: "#5e5a54",
  pattern: "parang",
  patternCol: "rgba(235,214,162,0.42)",
  collar: "#e3dcc8",
};

const OUTFIT_RAKA: Outfit = {
  jacket: "#304f73",
  pants: "#2c3442",
  boots: "#26282e",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "hair",
  hair: "#242120",
  hairStyle: "wavy",
  pattern: "stripes",
  patternCol: "rgba(220,232,245,0.22)",
  collar: "#d9d6cc",
};

const OUTFIT_BU_YATI: Outfit = {
  jacket: "#b5523b",
  dress: "#b5523b",
  pants: "#47352c",
  boots: "#332620",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "hair",
  hair: "#262120",
  hairStyle: "bun",
  pattern: "dots",
  patternCol: "rgba(246,225,180,0.46)",
};

const OUTFIT_PAK_RT: Outfit = {
  jacket: "#9c7435",
  pants: "#2e2d33",
  boots: "#24201d",
  skin: SKIN_EDITORIAL,
  build: "stout",
  hat: "peci",
  hatCol: "#1a1920",
  hair: "#363331",
  hairStyle: "short",
  moustache: "#2c2826",
  glasses: "round",
  pattern: "scales",
  patternCol: "rgba(255,232,168,0.45)",
  belt: "#2e2219",
};

const OUTFIT_NEIGHBOR: Outfit = {
  jacket: "#5b6e49",
  pants: "#3a3833",
  boots: "#292522",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "cap",
  hatCol: "#6b4735",
  hair: "#292624",
  hairStyle: "short",
  stubble: true,
};

const OUTFIT_RACER_1: Outfit = {
  jacket: "#a33329",
  pants: "#262830",
  boots: "#1d1e24",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "helmet",
  hatCol: "#262930",
  hair: "#242120",
};

const OUTFIT_RACER_2: Outfit = {
  jacket: "#a8792c",
  pants: "#272a32",
  boots: "#1e1f26",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "helmet",
  hatCol: "#454a54",
  hair: "#242120",
};

export function createKampungAspalWorld(): StoryWorld {
  if (!BREAKDOWN_AUDIT.valid) {
    throw new Error(`KampungNyiramAspalSubuh Breakdown audit failed:\n${BREAKDOWN_AUDIT.violations.join("\n")}`);
  }
  setCardLook("editorial");
  const root = new THREE.Group();
  const assets: LoadedAssets = cachedAssets ?? { hdris: {}, pbr: {}, glbs: {} };
  const skyRig = createSkyRig(root, { shadowRange: 44, withClouds: true });

  // =========================================================================
  // LOCATION A: `loc_tikungan_darman` (z = 0, Night Bokeh Village Road & Pos Ronda)
  // =========================================================================
  const grpTikungan = new THREE.Group();
  root.add(grpTikungan);

  const horizonA = createHorizonEnvironment({
    key: "kna_hor_a",
    biome: "urban_district",
    assets,
    outerRadius: 220,
    center: [0, 0, 0],
    groundColor: "#3a4038",
    warmCityLights: true,
  });
  grpTikungan.add(horizonA);

  // Continuous weathered asphalt village road + concrete verges + drainage gutters
  const roadMat = makePBRMat({
    key: "kna_road_mat",
    color: "#3d424a",
    triplet: assets.pbr.asphalt_02 ? repPBR(assets.pbr.asphalt_02, 2.2, 22) : null,
    roughness: 0.72,
    normalScale: 1.25,
  });
  const roadMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 84), roadMat);
  roadMesh.rotation.x = -Math.PI / 2;
  roadMesh.position.set(0, 0.004, -4);
  roadMesh.receiveShadow = true;
  grpTikungan.add(roadMesh);

  const vergeMat = makePBRMat({
    key: "kna_verge_mat",
    color: "#807a6e",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 4, 24) : null,
    roughness: 0.9,
  });
  for (const sx of [-1, 1]) {
    const curb = new THREE.Mesh(boxGeo(V(sx * 2.85 - 0.14, 0, -44), V(sx * 2.85 + 0.14, 0.12, 38), 0, true), vergeMat);
    curb.receiveShadow = curb.castShadow = true;
    grpTikungan.add(curb);
    const gutter = createStreetDrainageChannel({
      key: `kna_gut_${sx}`,
      assets,
      xCenter: sx * 3.18,
      width: 0.52,
      zStart: -36,
      zEnd: 30,
      bridgeZs: [-11, -1.4, 4.8, 12],
    });
    grpTikungan.add(gutter);
  }

  // Brand-new v2.1 Hero Props: Speed Bump + Wet Mirror Sheen, Water Pour Rig, Pos Ronda RT 04
  const speedBump = createSpeedBumpCurve({
    key: "kna_bump",
    roadWidth: 5.4,
    bumpHeight: 0.15,
    bumpDepth: 0.58,
    stripeColA: "#d8a836",
    stripeColB: "#252930",
    puddleWidth: 4.9,
    puddleLength: 5.8,
  });
  speedBump.group.position.set(0, 0, 0);
  grpTikungan.add(speedBump.group);

  const waterRig = createWaterSplashRig({
    key: "kna_water",
    bucketCol: "#2b6e91",
    hoseCol: "#368550",
    waterCol: "#a8def7",
    withCoiledHose: true,
  });
  waterRig.group.position.set(-2.55, 0, 0.85);
  grpTikungan.add(waterRig.group);

  const rondaPost = createRondaGuardPost({
    key: "kna_ronda",
    assets,
    title: "POS RONDA RT 04",
    subtitle: "TIKUNGAN AMAN",
    woodCol: "#6b4a30",
    roofCol: "#9e593e",
    accentCol: "#294d41",
  });
  rondaPost.group.position.set(4.9, 0, -4.0);
  rondaPost.group.rotation.y = -0.72;
  grpTikungan.add(rondaPost.group);

  // Varied Kampung Houses lining both sides (warm porch bulbs on at night, full corridor through z=+22 for Shot 8)
  const houseConfigs = [
    { key: "darman", x: -5.8, z: -1.4, ry: Math.PI / 2, wall: "#cfc9b8", shut: "#2b5248", roof: "#9c563d", fence: false },
    { key: "left_far", x: -6.0, z: -10.8, ry: Math.PI / 2, wall: "#c8b79e", shut: "#4e3e34", roof: "#8a4d3b", fence: true },
    { key: "left_near", x: -5.9, z: 8.6, ry: Math.PI / 2, wall: "#d4c8b2", shut: "#3c5469", roof: "#a86246", fence: true },
    { key: "left_south", x: -5.9, z: 17.6, ry: Math.PI / 2, wall: "#cbbda4", shut: "#3b594b", roof: "#94523b", fence: true },
    { key: "right_near", x: 6.1, z: 4.8, ry: -Math.PI / 2, wall: "#d2c3a8", shut: "#35594a", roof: "#96543a", fence: true },
    { key: "right_far", x: 6.0, z: -13.5, ry: -Math.PI / 2, wall: "#c7bdb0", shut: "#5c4534", roof: "#8f513b", fence: true },
    { key: "right_south", x: 6.1, z: 14.2, ry: -Math.PI / 2, wall: "#cdc2ae", shut: "#2f4e5c", roof: "#a15a40", fence: true },
    { key: "right_south2", x: 6.1, z: 22.8, ry: -Math.PI / 2, wall: "#d1c4ad", shut: "#4a4035", roof: "#96533c", fence: true },
  ];
  for (const hc of houseConfigs) {
    const h = createPBRHouse({
      key: `kna_h_${hc.key}`,
      assets,
      w: 5.5,
      h: 4.1,
      d: 4.5,
      wallCol: hc.wall,
      shutterCol: hc.shut,
      roofCol: hc.roof,
      withVeranda: true,
      withTileFence: hc.fence,
      withWarmLamp: true,
      withBirdcage: hc.key === "darman" || hc.key === "right_near",
    });
    h.position.set(hc.x, 0, hc.z);
    h.rotation.y = hc.ry;
    grpTikungan.add(h);
  }

  // Night Practicals: Overhead Kampung String Bokeh Lights + 3 Curved Street Lamps
  const stringBokeh = createStringBokehLights({
    key: "kna_bokeh",
    spans: [
      { from: [-3.4, 4.45, -10.5], to: [3.4, 4.45, -7.2], sag: 0.45, bulbs: 7 },
      { from: [3.4, 4.45, -7.2], to: [-3.4, 4.45, -1.8], sag: 0.42, bulbs: 7 },
      { from: [-3.4, 4.45, -1.8], to: [3.4, 4.45, 2.6], sag: 0.44, bulbs: 7 },
      { from: [3.4, 4.45, 2.6], to: [-3.4, 4.45, 8.8], sag: 0.46, bulbs: 7 },
      { from: [-3.4, 4.45, 8.8], to: [3.4, 4.45, 16.5], sag: 0.48, bulbs: 7 },
      { from: [3.4, 4.45, 16.5], to: [-3.4, 4.45, 23.0], sag: 0.48, bulbs: 6 },
    ],
    bulbColor: "#ffe094",
    haloColor: "rgba(255, 194, 102, 0.45)",
    bulbRadius: 0.052,
    haloSize: 0.58,
    maxPointLights: 4,
    pointLightIntensity: 3.8,
    pointLightDistance: 15.0,
  });
  grpTikungan.add(stringBokeh.group);

  const lampPositions: Array<{ x: number; z: number; ry: number; key: string }> = [
    { key: "l1", x: 3.35, z: 0.65, ry: Math.PI },
    { key: "l2", x: -3.35, z: -7.6, ry: 0 },
    { key: "l3", x: -3.35, z: 10.2, ry: 0 },
    { key: "l4", x: 3.35, z: 16.8, ry: Math.PI },
  ];
  const streetLamps = lampPositions.map((lp) => {
    const sl = createPracticalStreetLamp({
      key: `kna_sl_${lp.key}`,
      height: 4.5,
      armLen: 1.05,
      bulbCol: "#ffd884",
      withPointLight: true,
      intensity: 4.6,
    });
    sl.group.position.set(lp.x, 0, lp.z);
    sl.group.rotation.y = lp.ry;
    grpTikungan.add(sl.group);
    return sl;
  });

  // Utility poles + overhead cables + tropical village trees & clutter
  const poleA = createUtilityPole({ key: "kna_pa", assets, withLamp: false, height: 6.4 });
  poleA.group.position.set(-3.45, 0, -14.5);
  const poleB = createUtilityPole({ key: "kna_pb", assets, withLamp: false, height: 6.4 });
  poleB.group.position.set(-3.45, 0, 14.5);
  grpTikungan.add(poleA.group, poleB.group);
  addUtilityCableBundle(grpTikungan, [-3.45, 5.8, -14.5], [-3.45, 5.8, 14.5], { strands: 3, sag: 0.65 });

  const clutterL = createStreetClutterCluster("kna_cl_l", assets);
  clutterL.position.set(-3.55, 0, 4.6);
  const clutterR = createStreetClutterCluster("kna_cl_r", assets);
  clutterR.position.set(3.85, 0, -8.5);
  grpTikungan.add(clutterL, clutterR);

  const treesA = createOrganicTreeCluster([
    { pos: [-8.5, 0, -6.5], scale: 1.15, rotY: 0.4 },
    { pos: [8.8, 0, -10.0], scale: 1.22, rotY: 1.7 },
    { pos: [8.4, 0, 1.4], scale: 1.05, rotY: 2.8 },
    { pos: [-8.8, 0, 14.2], scale: 1.18, rotY: 0.9 },
    { pos: [7.8, 0, -21.0], scale: 1.35, rotY: 2.1 },
    { pos: [-7.4, 0, -24.5], scale: 1.3, rotY: 1.2 },
  ]);
  const frondsA = createTropicalFrondCluster([
    { pos: [-3.9, 0, -6.0], scale: 0.92, rotY: 0.5 },
    { pos: [3.9, 0, -1.6], scale: 0.85, rotY: 2.2 },
    { pos: [4.2, 0, -7.2], scale: 0.95, rotY: 1.1 },
  ]);
  const bushesA = createOrganicBushCluster([
    { pos: [-3.65, 0, -4.4], scale: 0.85 },
    { pos: [3.7, 0, -6.4], scale: 0.9 },
    { pos: [-3.6, 0, 5.9], scale: 0.8 },
  ]);
  grpTikungan.add(treesA, frondsA, bushesA);

  // 3 Distinct Animated 3D Motorbike Rigs (`vehicles.ts`) — facing -Z toward the speed bump!
  const motoRaka = createMotorbikeRig({ key: "kna_raka", bodyCol: "#2b4f78", accentCol: "#22262e", plateText: "B 4120 RKA" });
  motoRaka.group.rotation.y = Math.PI;
  grpTikungan.add(motoRaka.group);

  const motoRacer1 = createMotorbikeRig({ key: "kna_rc1", bodyCol: "#b53528", accentCol: "#1f2228", plateText: "F 8821 BRG" });
  motoRacer1.group.rotation.y = Math.PI;
  grpTikungan.add(motoRacer1.group);

  const motoRacer2 = createMotorbikeRig({ key: "kna_rc2", bodyCol: "#c28628", accentCol: "#24272d", plateText: "F 4042 ZZZ" });
  motoRacer2.group.rotation.y = Math.PI;
  grpTikungan.add(motoRacer2.group);

  // Warm road headlamp projection cone pool for Shot 9 climax wet-asphalt reflection!
  const glareMat = new THREE.MeshBasicMaterial({
    color: "#fff0bf",
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const glarePool = new THREE.Mesh(new THREE.CircleGeometry(2.4, 24), glareMat);
  glarePool.rotation.x = -Math.PI / 2;
  glarePool.position.set(-0.25, 0.024, 0.75);
  grpTikungan.add(glarePool);

  // =========================================================================
  // LOCATION B: `loc_warung_pagi` (z = 72, Warm Sunlit Morning Warung Gossip)
  // =========================================================================
  const grpWarung = new THREE.Group();
  root.add(grpWarung);

  const horizonB = createHorizonEnvironment({
    key: "kna_hor_b",
    biome: "forest_valley",
    assets,
    outerRadius: 220,
    center: [0, 0, 72],
    groundColor: "#6c7852",
  });
  grpWarung.add(horizonB);

  const alleyMat = makePBRMat({
    key: "kna_alley_b",
    color: "#9c9689",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 4, 10) : null,
    roughness: 0.88,
  });
  const alleyB = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 34), alleyMat);
  alleyB.rotation.x = -Math.PI / 2;
  alleyB.position.set(0, 0.006, 72);
  alleyB.receiveShadow = true;
  grpWarung.add(alleyB);

  const warungStall = createMarketStall({
    key: "kna_warung_st",
    assets,
    canopyCol: "#b85838",
    title: "WARUNG BU YATI",
  });
  warungStall.position.set(-1.25, 0, 68.8);
  warungStall.rotation.y = 0.24;
  grpWarung.add(warungStall);

  const warungCart = createPBRWarungCart({
    key: "kna_warung_ct",
    assets,
    title: "KOPI & GORENGAN",
    paintCol: "#2f6b56",
  });
  warungCart.position.set(1.85, 0, 69.0);
  warungCart.rotation.y = -0.35;
  grpWarung.add(warungCart);

  const benchMat = makePBRMat({ key: "kna_bch_mat", color: "#755438", roughness: 0.82 });
  const benchB = new THREE.Mesh(boxGeo(V(1.15, 0, 69.95), V(2.55, 0.48, 70.45), 0, true), benchMat);
  benchB.castShadow = benchB.receiveShadow = true;
  grpWarung.add(benchB);

  const hWarLeft = createPBRHouse({
    key: "kna_hw_l",
    assets,
    wallCol: "#d8ccb4",
    shutterCol: "#3c6954",
    roofCol: "#b06546",
    withTileFence: false,
    withWarmLamp: false,
  });
  hWarLeft.position.set(-5.8, 0, 72.2);
  hWarLeft.rotation.y = Math.PI / 2;

  const hWarRight = createPBRHouse({
    key: "kna_hw_r",
    assets,
    wallCol: "#c9bea8",
    shutterCol: "#36516b",
    roofCol: "#9c573c",
    withTileFence: true,
    withWarmLamp: false,
  });
  hWarRight.position.set(5.5, 0, 67.5);
  hWarRight.rotation.y = -Math.PI / 2;

  const bSignTex = signBoardTex("kna_rt_sign", ["KAMPUNG DAMAI", "RT 04 / RW 02"], {
    w: 512,
    h: 192,
    bg: "#c7bca4",
    accentBg: "#2e5446",
    accentCol: "#f5edd8",
    textCol: "#241d18",
    weathered: true,
  });
  const bSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.56),
    new THREE.MeshStandardMaterial({ map: bSignTex, roughness: 0.9 }),
  );
  bSign.position.set(3.2, 2.25, 67.6);
  bSign.rotation.y = -0.35;
  grpWarung.add(hWarLeft, hWarRight, bSign);

  const treesB = createOrganicTreeCluster([
    { pos: [-7.5, 0, 64.5], scale: 1.25, rotY: 0.6 },
    { pos: [7.6, 0, 63.0], scale: 1.3, rotY: 1.9 },
    { pos: [-1.2, 0, 60.5], scale: 1.4, rotY: 2.7 },
  ]);
  const frondsB = createTropicalFrondCluster([
    { pos: [-3.5, 0, 66.8], scale: 0.95, rotY: 0.9 },
    { pos: [3.6, 0, 65.4], scale: 0.9, rotY: 2.1 },
  ]);
  grpWarung.add(treesB, frondsB);

  // Mood atmosphere particles for night embers/fireflies (Location A) & morning dust (Location B)
  const moodAtmosA = createMoodAtmosphere(
    grpTikungan,
    { x: [-7, 7], y: [0.2, 4.0], z: [-14, 16] },
    BREAKDOWN_AUDIT.synthesizedMoods[1].particles,
    { minCamDist: 1.8, emberOrigin: [3.3, 2.8, 0.5] },
  );
  const moodAtmosB = createMoodAtmosphere(
    grpWarung,
    { x: [-6, 6], y: [0.3, 3.8], z: [64, 76] },
    BREAKDOWN_AUDIT.synthesizedMoods[4].particles,
    { minCamDist: 1.8 },
  );

  // 2D Editorial Cast Pooling
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const spec = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isWarung = spec.scene === "loc_warung_pagi";

    grpTikungan.visible = !isWarung;
    grpWarung.visible = isWarung;

    const c = cameraAt(shotId, f);
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
    cam.fov = c.fov;
    cam.lookAt(c.look[0], c.look[1], c.look[2]);
    if (c.roll) cam.rotateZ(c.roll);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    const mood = BREAKDOWN_AUDIT.synthesizedMoods[shotId];
    const hdriKey = mood?.profile.hdri ?? (isWarung ? "sunset" : "night");
    const sunDir = applyPBRShotLighting(skyRig, shotId, spec.light, c, cam, scene, {
      gl,
      hdriKey,
      hdriTex: assets.hdris[hdriKey] ?? null,
      sunAz: spec.sunAz,
      sunEl: spec.sunEl,
      profileOverride: mood?.profile,
    });

    if (isWarung) {
      moodAtmosB.update(t, cam.position);
    } else {
      moodAtmosA.update(t, cam.position);
      stringBokeh.setActive(true, 1.05);
      streetLamps.forEach((sl) => sl.setLit(true));
      rondaPost.setLampOn(true);
    }

    camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lA = cardLightAngle(sunDir, camRight, false);
    const lAm = cardLightAngle(sunDir, camRight, true);

    // Live phonetic lip-sync cues for all 4 speaking characters
    const lipRaka = speechLipAt(t, WORDS, "raka");
    const lipDarman = speechLipAt(t, WORDS, "pak_darman");
    const lipYati = speechLipAt(t, WORDS, "bu_yati");
    const lipRt = speechLipAt(t, WORDS, "pak_rt");

    const actors: ActorPlace[] = [];
    const fxs: FxPlace[] = [];

    // Hide all motorbikes by default; show only when active in shot
    motoRaka.group.visible = false;
    motoRacer1.group.visible = false;
    motoRacer2.group.visible = false;
    glareMat.opacity = 0;

    if (!isWarung) {
      const wetness = shotId === 1 ? 0.25 + 0.72 * clamp01((f - 66) / 135) : 0.96;
      speedBump.setWetness(wetness);
      const pouringNow = (shotId === 1 && f >= 72 && f <= 202) || (shotId === 12 && f >= 1812);
      const pourOrigin: [number, number, number] = shotId === 12 ? [0.95, -0.08, 0.04] : [0.76, -0.04, -0.02];
      waterRig.group.position.set(shotId === 12 ? -1.55 : -2.68, 0, 0.72);
      waterRig.setPour(pouringNow, (t * 1.45) % 1, shotId === 12 ? 0.95 : 0.95, pourOrigin);

      // ---- SHOT 1: Pak Darman pouring bucket onto asphalt ----
      if (shotId === 1) {
        const tiltBucket = f >= 72 ? 28 + 14 * Math.sin((f - 72) * 0.14) : 12;
        const propB: HeldProp = { kind: "bucket", col: "#2b6e91", tilt: tiltBucket, pouring: f >= 72 };
        actors.push({
          key: `darman_s1_${Math.round(tiltBucket)}_${blinkAt(t, 1)}`,
          draw: (p) =>
            bodySide(p, OUTFIT_DARMAN, {
              mode: "stand",
              expr: "smile",
              blink: blinkAt(t, 1),
              prop: propB,
              tilt: f >= 72 ? 10 : 3,
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: -2.15,
          y: 0,
          z: 0.65,
        });
        if (f >= 84 && f <= 198) {
          const spT = ((f - 84) % 36) / 36;
          fxs.push({
            key: `spl_${Math.round(spT * 18)}`,
            cw: 400,
            ch: 400,
            draw: (p) => fxSplash(p, spT),
            x: -0.7,
            y: 0.32,
            z: 0.85,
            w: 1.4,
            h: 1.4,
            soft: true,
          });
        }
      }

      // ---- SHOT 2: Mas Raka arrives on navy motorbike & speaks to Pak Darman ----
      if (shotId === 2) {
        const rz = rakaZ(f);
        const traveled = Math.max(0, 14.5 - rz);
        motoRaka.group.visible = true;
        motoRaka.group.position.set(1.15, 0, rz);
        motoRaka.setDistance(traveled);
        motoRaka.setLampOn(true);
        motoRaka.group.updateMatrixWorld();
        const rPos = motoRaka.getRiderWorldPos();

        const braking = f >= 285 && f <= 316;
        motoRaka.group.rotation.x = braking ? 0.08 * Math.sin(((f - 285) / 31) * Math.PI) : 0;

        actors.push({
          key: `raka_s2_${lipRaka.mouth ?? "n"}_${blinkAt(t, 2)}_${Math.round(lipRaka.headNodDeg)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_RAKA, {
              mode: "ride_moto",
              expr: lipRaka.speaking || f >= 295 ? "shock" : "neutral",
              mouthOverride: lipRaka.mouth,
              headTilt: lipRaka.headNodDeg,
              wave: lipRaka.speaking ? lipRaka.gestureWave : undefined,
              blink: blinkAt(t, 2),
              facing: -1,
              light: lA,
              seed: 22,
              editorial: true,
            }),
          x: rPos[0],
          y: rPos[1],
          z: rPos[2],
        });

        actors.push({
          key: `darman_s2_${blinkAt(t, 1)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_DARMAN, {
              mode: "stand",
              expr: "smile",
              facing: 1,
              prop: { kind: "bucket", col: "#2b6e91", tilt: 8 },
              blink: blinkAt(t, 1),
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: -2.05,
          y: 0,
          z: 0.7,
        });
      }

      // ---- SHOT 3 & SHOT 6: Pak Darman MCU speaking ----
      if (shotId === 3 || shotId === 6) {
        const px = shotId === 3 ? -2.05 : -1.95;
        const pz = shotId === 3 ? 0.7 : 0.75;
        actors.push({
          key: `darman_mcu_${shotId}_${lipDarman.mouth ?? "s"}_${blinkAt(t, 1)}_${Math.round(lipDarman.headNodDeg)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_DARMAN, {
              mode: "stand",
              expr: shotId === 3 ? "smug" : "smile",
              mouthOverride: lipDarman.mouth,
              headTilt: lipDarman.headNodDeg,
              armPose: shotId === 6 ? "point" : "idle",
              prop: shotId === 3 ? { kind: "bucket", col: "#2b6e91", tilt: 6 } : null,
              facing: 1,
              blink: blinkAt(t, 1),
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: px,
          y: 0,
          z: pz,
        });
      }

      // ---- SHOT 5: Pak RT walks in with flashlight & scolds Pak Darman ----
      if (shotId === 5) {
        const walkU = clamp01((f - 713) / 72);
        const loc = locomotionPhase([2.1, 3.6], [0.45, 1.45], walkU, 1.1);
        const walking = walkU < 0.98;
        actors.push({
          key: `rt_s5_${walking ? Math.round(loc.phase * 14) : "st"}_${lipRt.mouth ?? "f"}_${blinkAt(t, 4)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_PAK_RT, {
              mode: walking ? "walk" : "stand",
              phase: loc.phase,
              expr: "stern",
              mouthOverride: lipRt.mouth,
              headTilt: lipRt.headNodDeg,
              prop: { kind: "flashlight", on: true, angle: -12 },
              facing: -1,
              blink: blinkAt(t, 4),
              light: lA,
              seed: 44,
              editorial: true,
            }),
          x: loc.x,
          y: 0,
          z: loc.z,
        });
        actors.push({
          key: `darman_s5_${blinkAt(t, 1)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_DARMAN, {
              mode: "stand",
              expr: "neutral",
              facing: 1,
              prop: { kind: "bucket", col: "#2b6e91", tilt: 5 },
              blink: blinkAt(t, 1),
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: -2.05,
          y: 0,
          z: 0.75,
        });
      }

      // ---- SHOT 7 & SHOT 10: Pos Ronda RT 04 (Waiting -> Startle / Mind-Blown Reaction) ----
      if (shotId === 7 || shotId === 10) {
        const startled = shotId === 7 && f >= 1032;
        const rtExpr: Expr = shotId === 10 ? "shock" : startled ? "shock" : "stern";
        const darExpr: Expr = shotId === 10 ? "smug" : startled ? "smile" : "relief";
        actors.push({
          key: `rt_ronda_${shotId}_${rtExpr}_${lipRt.mouth ?? "n"}_${blinkAt(t, 4)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_PAK_RT, {
              mode: "sit",
              expr: rtExpr,
              mouthOverride: lipRt.mouth,
              headTilt: lipRt.headNodDeg,
              shockLines: startled || (shotId === 10 && f < 1522),
              facing: -1,
              blink: blinkAt(t, 4),
              light: lA,
              seed: 44,
              editorial: true,
            }),
          x: 4.81,
          y: 0.44,
          z: -4.68,
        });
        actors.push({
          key: `dar_ronda_${shotId}_${darExpr}_${lipDarman.mouth ?? "n"}_${blinkAt(t, 1)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_DARMAN, {
              mode: "sit",
              expr: darExpr,
              mouthOverride: lipDarman.mouth,
              headTilt: lipDarman.headNodDeg,
              prop: { kind: "coffee" },
              facing: -1,
              blink: blinkAt(t, 1),
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: 5.59,
          y: 0.44,
          z: -4.0,
        });
      }

      // ---- SHOT 8 & SHOT 9: 2 Knalpot Brong Motorbikes Speeding -> Mirror Glare -> Hard Brake! ----
      if (shotId === 8 || shotId === 9) {
        const z1 = racer1Z(f);
        const z2 = racer2Z(f);
        const d1 = Math.max(0, 18.0 - z1);
        const d2 = Math.max(0, 20.4 - z2);

        motoRacer1.group.visible = true;
        motoRacer1.group.position.set(-0.78, 0, z1);
        motoRacer1.setDistance(d1);
        motoRacer1.setLampOn(true);

        motoRacer2.group.visible = true;
        motoRacer2.group.position.set(0.88, 0, z2);
        motoRacer2.setDistance(d2);
        motoRacer2.setLampOn(true);

        const brakeNow = shotId === 9 && f >= 1315 && f <= 1378;
        const dive = brakeNow ? 0.14 * Math.sin(((f - 1315) / 63) * Math.PI) : 0;
        motoRacer1.group.rotation.x = dive;
        motoRacer2.group.rotation.x = brakeNow ? dive * 0.85 : 0;
        motoRacer1.group.updateMatrixWorld();
        motoRacer2.group.updateMatrixWorld();

        if (shotId === 9) {
          glareMat.opacity = 0.24 + 0.18 * Math.sin(t * 5.0);
        }

        const p1 = motoRacer1.getRiderWorldPos();
        const p2 = motoRacer2.getRiderWorldPos();
        const riderExpr: Expr = shotId === 9 && f >= 1300 ? "shock" : "grin";

        actors.push({
          key: `rc1_${riderExpr}_${Math.round(dive * 20)}_${blinkAt(t, 6)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_RACER_1, {
              mode: "ride_moto",
              expr: riderExpr,
              shockLines: brakeNow,
              blink: blinkAt(t, 6),
              light: lA,
              seed: 61,
              editorial: true,
            }),
          x: p1[0],
          y: p1[1],
          z: p1[2],
        });
        actors.push({
          key: `rc2_${riderExpr}_${Math.round(dive * 20)}_${blinkAt(t, 7)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_RACER_2, {
              mode: "ride_moto",
              expr: riderExpr,
              shockLines: brakeNow,
              blink: blinkAt(t, 7),
              light: lA,
              seed: 71,
              editorial: true,
            }),
          x: p2[0],
          y: p2[1],
          z: p2[2],
        });

        if (shotId === 9 && f >= 1320 && f <= 1356) {
          const bt = (f - 1320) / 36;
          fxs.push({
            key: `burst_brk_${Math.round(bt * 16)}`,
            cw: 300,
            ch: 300,
            draw: (p) => fxBurst(p, bt, "#ffe896", 10),
            x: p1[0] + 0.1,
            y: p1[1] + 2.05,
            z: p1[2],
            w: 1.15,
            h: 1.15,
            soft: true,
          });
        }
      }

      // ---- SHOT 11 & SHOT 12: Payoff — Pak RT Joins with Spraying Garden Hose! ----
      if (shotId === 11 || shotId === 12) {
        const walkU = shotId === 11 ? clamp01((f - 1668) / 128) : 1;
        const loc = locomotionPhase([3.0, 2.2], [0.48, 0.85], walkU, 1.1);
        const walking = shotId === 11 && walkU < 0.98;
        const spraying = shotId === 12 && f >= 1808;

        actors.push({
          key: `rt_pay_${walking ? Math.round(loc.phase * 14) : "sp"}_${spraying ? 1 : 0}_${lipRt.mouth ?? "g"}_${blinkAt(t, 4)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_PAK_RT, {
              mode: walking ? "walk" : "stand",
              phase: loc.phase,
              expr: spraying ? "laugh" : "grin",
              mouthOverride: lipRt.mouth,
              headTilt: lipRt.headNodDeg,
              prop: { kind: "hose", col: "#368550", spraying },
              facing: -1,
              blink: blinkAt(t, 4),
              light: lA,
              seed: 44,
              editorial: true,
            }),
          x: shotId === 12 ? pakRtPayoffX(1802) : loc.x,
          y: 0,
          z: shotId === 12 ? pakRtPayoffZ(1802) : loc.z,
        });

        actors.push({
          key: `dar_pay_${shotId}_${blinkAt(t, 1)}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_DARMAN, {
              mode: "stand",
              expr: "laugh",
              facing: 1,
              prop: { kind: "bucket", col: "#2b6e91", tilt: spraying ? 24 : 14, pouring: spraying },
              blink: blinkAt(t, 1),
              light: lA,
              seed: 11,
              editorial: true,
            }),
          x: -0.82,
          y: 0,
          z: 0.72,
        });

        if (shotId === 12 && f >= 1890) {
          const spk = ((f - 1890) % 45) / 45;
          fxs.push({
            key: `glow_sp_${Math.round(spk * 15)}`,
            cw: 300,
            ch: 300,
            draw: (p) => fxSparkle(p, spk, "#ffe680"),
            x: -0.2,
            y: 0.55,
            z: 0.35,
            w: 1.35,
            h: 1.35,
            soft: true,
          });
        }
      }
    } else {
      // ---- SHOT 4: Warm Morning Warung Gossip (Bu Yati speaking + Raka & Neighbor listening) ----
      actors.push({
        key: `yati_s4_${lipYati.mouth ?? "g"}_${blinkAt(t, 3)}_${Math.round(lipYati.headNodDeg)}`,
        draw: (p) =>
          bodyFront(p, OUTFIT_BU_YATI, {
            mode: "stand",
            expr: "grin",
            mouthOverride: lipYati.mouth,
            headTilt: lipYati.headNodDeg,
            wave: lipYati.speaking ? lipYati.gestureWave : 0.2,
            facing: 1,
            blink: blinkAt(t, 3),
            light: lA,
            seed: 33,
            editorial: true,
          }),
        x: -0.35,
        y: 0,
        z: 70.6,
      });

      actors.push({
        key: `raka_s4_${blinkAt(t, 2)}`,
        draw: (p) =>
          bodyFront(p, OUTFIT_RAKA, {
            mode: "stand",
            expr: "nervous",
            facing: -1,
            armPose: "akimbo",
            blink: blinkAt(t, 2),
            light: lAm,
            seed: 22,
            editorial: true,
          }),
        x: 0.92,
        y: 0,
        z: 70.85,
      });

      actors.push({
        key: `ngb_s4_${blinkAt(t, 5)}`,
        draw: (p) =>
          bodyFront(p, OUTFIT_NEIGHBOR, {
            mode: "stand",
            expr: "shock",
            facing: 1,
            prop: { kind: "coffee" },
            blink: blinkAt(t, 5),
            light: lA,
            seed: 55,
            editorial: true,
          }),
        x: -1.06,
        y: 0,
        z: 71.0,
      });
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, spec.light, actors, fxs);
    return shotLook(c);
  };

  return { root, update };
}
