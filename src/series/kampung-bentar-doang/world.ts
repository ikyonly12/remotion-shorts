// Isolated 3D PBR World for "Di Kampung Ini, Tiap Bilang 'Bentar Doang', Matahari Loncat Tiga Jam!"
// Features 3 grounded L1 locations (Morning Wet Market + Animated Clock Monument, Roadside Tire Repair Stand,
// and Village Home Terrace w/ Hinged Door & Night Porch Light) driven orthogonally by STORY_AUDIT.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack, repPBR } from "../../core/assets";
import { addUtilityCableBundle, createMarketStall, createStreetClutterCluster, createStreetDrainageChannel, createTireRepairStand, createUtilityPole, createVillageBicycle, createVillageClockMonument, createWetMarketBooth } from "../../core/dressing";
import { createMoodAtmosphere, createSunShafts } from "../../core/atmosphere";
import { resolveCameraOcclusion, V3 } from "../../core/camera";
import { setCardLook } from "../../core/cardshade";
import { Actor, blinkAt, cardLightAngle, Fx, Pool, stageScene } from "../../core/cast";
import { createCurvedGrassTuftMesh, createOrganicBushCluster, createOrganicTreeCluster, createTropicalFrondCluster } from "../../core/foliage";
import { createHorizonEnvironment } from "../../core/horizon";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import { createPBRHouse, createPBRSignPost, scatterPBRGutterWeeds } from "../../core/pbrProps";
import { cobble, planksHD, rep, stoneHD } from "../../core/paint";
import { boxGeo, createWarmLightPool, V } from "../../core/props";
import { StoryWorld } from "../../core/ShortComposition";
import { bodyFront, bodySide, fxBurst, HeldProp, Outfit, Pen, SKIN_EDITORIAL } from "../../core/toon";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { STORY_AUDIT } from "./breakdown";
import { SHOTS, camAt, clockHoursAt, houseDoorOpenAt } from "./story";

// ============================================================================
// Distinct Editorial 2D-in-3D Cast (Zero Outfit Overlap w/ Other Episodes)
// ============================================================================
const UJANG_OUTFIT: Outfit = {
  jacket: "#c46538",
  collar: "#e8dfd1",
  pants: "#2d3847",
  boots: "#26211e",
  skin: SKIN_EDITORIAL,
  hair: "#211e24",
  hat: "cap",
  hatCol: "#365c4b",
  pattern: "plaid",
  patternCol: "rgba(38,24,18,0.22)",
  stubble: true,
};

const OJO_OUTFIT: Outfit = {
  jacket: "#54784d",
  collar: "#ebe4d6",
  pants: "#3a3530",
  boots: "#24211f",
  skin: SKIN_EDITORIAL,
  hair: "#2b2830",
  hat: "peci",
  hatCol: "#26232a",
  pattern: "parang",
  patternCol: "rgba(42,32,16,0.25)",
  moustache: "#2b2528",
};

const BU_ANI_OUTFIT: Outfit = {
  jacket: "#3c6978",
  apron: "#b8955c",
  collar: "#ebe3d5",
  pants: "#333036",
  boots: "#242022",
  skin: SKIN_EDITORIAL,
  hair: "#221e24",
  hairStyle: "bun",
  hat: "hair",
  pattern: "dots",
  patternCol: "rgba(255,248,230,0.28)",
};

const KANG_BAN_OUTFIT: Outfit = {
  jacket: "#3b4c61",
  apron: "#6e4e35",
  collar: "#cfc7b6",
  pants: "#262930",
  boots: "#1d1e22",
  skin: SKIN_EDITORIAL,
  hair: "#242226",
  hat: "headband",
  hatCol: "#9e4132",
  moustache: "#242024",
  stubble: true,
};

const BU_MARNI_OUTFIT: Outfit = {
  jacket: "#7d4554",
  apron: "#d1ba92",
  collar: "#ece4d5",
  pants: "#322e36",
  boots: "#242022",
  skin: SKIN_EDITORIAL,
  hair: "#231e24",
  hairStyle: "bob",
  hat: "hair",
  glasses: "round",
  pattern: "stripes",
  patternCol: "rgba(255,244,225,0.20)",
};

// Custom story-specific held props
const terasiProp: HeldProp = {
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    // Banana-leaf & brown paper tied terasi parcel
    p.poly(
      [
        [hx - 16 * u, hy - 18 * u],
        [hx + 18 * u, hy - 22 * u],
        [hx + 22 * u, hy + 4 * u],
        [hx - 12 * u, hy + 8 * u],
      ],
      "#6b4b32",
      2.2 * u,
    );
    p.poly(
      [
        [hx - 8 * u, hy - 19 * u],
        [hx + 10 * u, hy - 21 * u],
        [hx + 12 * u, hy + 6 * u],
        [hx - 6 * u, hy + 7 * u],
      ],
      "#4f753c",
      1.6 * u,
    );
    p.stroke(
      [
        [hx - 14 * u, hy - 7 * u],
        [hx + 20 * u, hy - 9 * u],
      ],
      2.2 * u,
      "#d4ba88",
    );
  },
};

const panciProp: HeldProp = {
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    // Steel cooking pot / saucepan with lid & wooden handle
    p.band(
      [
        [hx - 4 * u, hy + 2 * u],
        [hx - 42 * u, hy - 4 * u],
      ],
      "#7d4f32",
      4.5 * u,
      1.5 * u,
      "round",
    );
    p.poly(
      [
        [hx - 4 * u, hy - 12 * u],
        [hx + 44 * u, hy - 12 * u],
        [hx + 40 * u, hy + 22 * u],
        [hx, hy + 22 * u],
      ],
      "#555d66",
      2.4 * u,
    );
    p.ell(hx + 20 * u, hy - 12 * u, 23 * u, 6 * u, "#737b85", 2.0 * u);
    p.dot(hx + 20 * u, hy - 19 * u, 4.5 * u, "#2e3136");
  },
};

const wrenchProp: HeldProp = {
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.band(
      [
        [hx - 6 * u, hy + 10 * u],
        [hx + 24 * u, hy - 28 * u],
      ],
      "#6f7780",
      4.5 * u,
      1.6 * u,
      "round",
    );
    p.ell(hx + 26 * u, hy - 30 * u, 9 * u, 7 * u, "#555d66", 2.0 * u);
  },
};

let cachedAssets: LoadedAssets | null = null;
export async function loadKampungBentarAssets(): Promise<LoadedAssets> {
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

export function createKampungBentarWorld(): StoryWorld {
  if (!STORY_AUDIT.valid) {
    throw new Error(`KampungBentarDoang StoryBreakdown audit failed:\n${STORY_AUDIT.violations.join("\n")}`);
  }
  const assets = cachedAssets!;
  setCardLook("editorial");

  const root = new THREE.Group();
  const rig = createSkyRig(root, { shadowRange: 22, withClouds: true });
  const poleBlockers: THREE.Object3D[] = [];

  // ============================================================================
  // LOCATION 1: LOC_PASAR_PAGI (Shots 1-7, z = -70..20)
  // ============================================================================
  const wPasar = new THREE.Group();
  wPasar.add(
    createHorizonEnvironment({
      key: "kb_hz_pasar",
      biome: "forest_valley",
      assets,
      innerClearR: 16,
      outerRadius: 220,
      corridorHalfW: 2.8,
      foliageColor: "#476935",
      ridgeColor: "#354938",
      groundColor: "#4e6138",
    }),
  );

  const pasarGrassMat = makePBRMat({
    key: "kb_p_grass",
    color: "#5c7542",
    triplet: canvasToPBRMaps("kb_pg_map", rep(stoneHD(), 8, 12)),
    roughness: 0.96,
    worldDirt: { bottomY: -0.2, topY: 0.15, color: "#3b4a26", strength: 0.4 },
  });
  const pasarEarth = new THREE.Mesh(boxGeo(V(-24, -0.15, -70), V(24, 0, 20), 1, false), pasarGrassMat);
  pasarEarth.receiveShadow = true;

  const cobbleMat = makePBRMat({
    key: "kb_p_cobble",
    color: "#8f887a",
    triplet: canvasToPBRMaps("kb_pc_map", rep(cobble(), 5, 10)),
    roughness: 0.91,
    worldDirt: { bottomY: -0.05, topY: 0.08, color: "#434d30", strength: 0.42 },
  });
  const plazaPad = new THREE.Mesh(boxGeo(V(-4.8, -0.04, -14.5), V(4.8, 0.04, 4.5), 1, false), cobbleMat);
  plazaPad.receiveShadow = true;
  wPasar.add(pasarEarth, plazaPad);

  const tuguJam = createVillageClockMonument({
    key: "kb_tugu",
    assets,
    title: "TUGU PASAR",
    pedestalCol: "#a66c53",
    pillarCol: "#c7bca4",
    accentCol: "#2e5240",
  });
  tuguJam.group.position.set(1.45, 0.04, -9.6);
  tuguJam.group.rotation.y = -0.18;

  const lapakBuAni = createWetMarketBooth({
    key: "kb_ani",
    assets,
    title: "TERASI BU ANI",
    canopyCol: "#3a6953",
    stripeCol: "#b5a88d",
  });
  lapakBuAni.group.position.set(-2.35, 0.04, -4.0);
  lapakBuAni.group.rotation.y = 0.55;

  const lapakSayur = createWetMarketBooth({
    key: "kb_sayur",
    assets,
    title: "SAYUR SEGAR",
    canopyCol: "#8c4a32",
    stripeCol: "#baa98d",
  });
  lapakSayur.group.position.set(2.35, 0.04, -6.0);
  lapakSayur.group.rotation.y = -0.58;

  const papanPasar = createPBRSignPost("kb_ps_sg", ["PASAR PAGI", "DESA MAKMUR"], {
    w: 1.25,
    h: 0.62,
    postH: 1.05,
    accentBg: "#2e5240",
    bg: "#b0a388",
  });
  papanPasar.position.set(-2.25, 0.04, -8.6);
  papanPasar.rotation.y = 0.25;

  const keranjangCluster = createStreetClutterCluster("kb_ps_cl", assets);
  keranjangCluster.position.set(-1.45, 0.04, -1.8);

  const sepedaUjangPasar = createVillageBicycle({ key: "kb_bk_uj", frameCol: "#2e5446", withBasket: true });
  sepedaUjangPasar.position.set(1.45, 0.04, -1.6);
  sepedaUjangPasar.rotation.y = -0.35;

  const polePasarL = createUtilityPole({ key: "kb_pl1", assets, armDir: 1, withLamp: true });
  polePasarL.group.position.set(-4.35, 0, -11.5);
  const polePasarR = createUtilityPole({ key: "kb_pl2", assets, armDir: -1, withLamp: false });
  polePasarR.group.position.set(4.35, 0, -2.5);
  addUtilityCableBundle(wPasar, [-4.0, 5.4, -11.5], [4.0, 5.4, -2.5], { strands: 3, sag: 0.65, coiled: true });

  const pasarTrees = createOrganicTreeCluster([
    { pos: [-5.6, 0, -1.5], scale: 1.2, rotY: 0.4, tint: "#6f964e" },
    { pos: [-5.8, 0, -11.2], scale: 1.28, rotY: 1.8, tint: "#5d8540" },
    { pos: [5.6, 0, -9.8], scale: 1.25, rotY: 2.3, tint: "#799e54" },
    { pos: [5.4, 0, -16.5], scale: 1.32, rotY: 0.9, tint: "#628a45" },
  ]);
  const pasarBananas = createTropicalFrondCluster([
    { pos: [-5.1, 0, -7.2], scale: 1.1, rotY: 0.5, tint: "#688c3e" },
    { pos: [4.8, 0, -3.2], scale: 1.05, rotY: 2.1, tint: "#739945" },
  ]);
  const pasarBushes = createOrganicBushCluster([
    { pos: [-4.9, 0, 0.5], scale: 0.95, rotY: 1.1, tint: "#5c7d44" },
    { pos: [4.7, 0, -12.8], scale: 1.05, rotY: 0.3, tint: "#648a4a" },
  ]);
  const pasarShafts = createSunShafts(
    wPasar,
    [
      { pos: [-1.1, 3.0, -7.5], width: 2.4, height: 5.8, tiltZ: -0.38 },
      { pos: [1.6, 2.8, -12.0], width: 2.6, height: 6.0, tiltZ: -0.35 },
    ],
    { color: "#ffe2ad", opacity: 0.14 },
  );
  const pasarAtmo = createMoodAtmosphere(
    wPasar,
    { x: [-4.5, 4.5], y: [0.3, 3.6], z: [-13, 3] },
    STORY_AUDIT.synthesizedMoods[3].particles,
    { minCamDist: 1.6 },
  );

  wPasar.add(
    tuguJam.group,
    lapakBuAni.group,
    lapakSayur.group,
    papanPasar,
    keranjangCluster,
    sepedaUjangPasar,
    polePasarL.group,
    polePasarR.group,
    pasarTrees,
    pasarBananas,
    pasarBushes,
    pasarShafts,
  );
  poleBlockers.push(polePasarL.group, polePasarR.group, pasarTrees, papanPasar, lapakBuAni.group, lapakSayur.group);
  root.add(wPasar);

  // ============================================================================
  // LOCATION 2: LOC_BENGKEL_JALAN (Shots 8-11, z = 34..82)
  // ============================================================================
  const wBengkel = new THREE.Group();
  wBengkel.add(
    createHorizonEnvironment({
      key: "kb_hz_bkl",
      biome: "forest_valley",
      assets,
      innerClearR: 15,
      outerRadius: 220,
      corridorHalfW: 2.6,
      foliageColor: "#436134",
      ridgeColor: "#334739",
      groundColor: "#4d5c3b",
    }),
  );

  const vergeMat = makePBRMat({
    key: "kb_bk_verge",
    color: "#616e45",
    triplet: canvasToPBRMaps("kb_bkv_map", rep(stoneHD(), 10, 14)),
    roughness: 0.96,
    worldDirt: { bottomY: -0.2, topY: 0.12, color: "#3d4a26", strength: 0.4 },
  });
  const vergeGround = new THREE.Mesh(boxGeo(V(-26, -0.15, 34), V(26, 0, 82), 1, false), vergeMat);
  vergeGround.receiveShadow = true;

  const asphaltTri = assets.pbr.asphalt_02 ? repPBR(assets.pbr.asphalt_02, 2, 16) : null;
  const roadMat = makePBRMat({
    key: "kb_bk_road",
    color: "#575b63",
    triplet: asphaltTri,
    roughness: 0.87,
    worldDirt: { bottomY: -0.05, topY: 0.08, color: "#33372c", strength: 0.32 },
  });
  const roadStrip = new THREE.Mesh(boxGeo(V(-1.15, -0.02, 34), V(1.95, 0.02, 82), 1, false), roadMat);
  roadStrip.receiveShadow = true;

  const bengkelPadMat = makePBRMat({
    key: "kb_bk_pad",
    color: "#8d877d",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 2, 3) : null,
    roughness: 0.92,
  });
  const bengkelPad = new THREE.Mesh(boxGeo(V(-5.4, -0.02, 53.5), V(-1.85, 0.08, 61.5), 1, false), bengkelPadMat);
  bengkelPad.receiveShadow = true;
  wBengkel.add(vergeGround, roadStrip, bengkelPad);

  const kiosBan = createTireRepairStand({
    key: "kb_trs",
    assets,
    signTitle: "TAMBAL BAN",
    roofCol: "#4f6070",
    tankCol: "#9e4132",
  });
  kiosBan.group.position.set(-3.55, 0.08, 57.5);
  kiosBan.group.rotation.y = Math.PI / 2;

  // Dedicated foreground red compressor tank beside waiting edge for Beat 9 close-up
  const heroCompG = new THREE.Group();
  const tankMat = makePBRMat({ key: "kb_hcomp_t", color: "#9e4132", roughness: 0.46, metalness: 0.34 });
  const darkMat = makePBRMat({ key: "kb_hcomp_d", color: "#272a30", roughness: 0.6, metalness: 0.55 });
  const compTank = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.65, 14), tankMat);
  compTank.rotation.z = Math.PI / 2;
  compTank.position.set(0, 0.32, 0);
  const compMotor = new THREE.Mesh(boxGeo(V(-0.14, 0.48, -0.11), V(0.14, 0.72, 0.11), 0, true), darkMat);
  compTank.castShadow = compMotor.castShadow = true;
  heroCompG.add(compTank, compMotor);
  heroCompG.position.set(-2.35, 0.08, 59.6);
  heroCompG.rotation.y = 0.4;

  const papanBan = createPBRSignPost("kb_ban_sg", ["TAMBAL BAN", "ISI ANGIN"], {
    w: 1.18,
    h: 0.58,
    postH: 0.98,
    accentBg: "#2e4b6b",
    bg: "#b0a388",
  });
  papanBan.position.set(-1.65, 0, 54.2);
  papanBan.rotation.y = 0.25;

  const sepedaBengkel = createVillageBicycle({ key: "kb_bk_bkl", frameCol: "#2e5446", withBasket: true });
  sepedaBengkel.position.set(-2.32, 0.08, 55.4);
  sepedaBengkel.rotation.y = 0.52;

  const posSeberang = createMarketStall({
    key: "kb_seberang",
    assets,
    title: "ES KELAPA",
    canopyCol: "#7d5438",
  });
  posSeberang.position.set(4.35, 0, 53.0);
  posSeberang.rotation.y = -Math.PI / 2;

  const drainRoad = createStreetDrainageChannel({
    key: "kb_bkl_dr",
    assets,
    xCenter: 2.55,
    width: 0.6,
    zStart: 38,
    zEnd: 74,
    bridgeZs: [48, 53.0, 61.5],
  });
  const weedsRoad = scatterPBRGutterWeeds(assets, 42, 70, [-1.65, 2.1]);

  const poleBklL = createUtilityPole({ key: "kb_bpl1", assets, armDir: 1, withLamp: true });
  poleBklL.group.position.set(-2.1, 0, 49.5);
  const poleBklR = createUtilityPole({ key: "kb_bpl2", assets, armDir: -1, withLamp: false });
  poleBklR.group.position.set(2.9, 0, 62.5);
  addUtilityCableBundle(wBengkel, [-1.8, 5.4, 49.5], [2.6, 5.4, 62.5], { strands: 3, sag: 0.72, coiled: true });

  const bklTrees = createOrganicTreeCluster([
    { pos: [-5.6, 0, 51.0], scale: 1.22, rotY: 0.8, tint: "#5a8240" },
    { pos: [-5.4, 0, 63.0], scale: 1.3, rotY: 2.0, tint: "#6b914c" },
    { pos: [5.4, 0, 46.5], scale: 1.25, rotY: 1.5, tint: "#648a46" },
    { pos: [5.6, 0, 59.5], scale: 1.28, rotY: 0.3, tint: "#557c3c" },
  ]);
  const bklBananas = createTropicalFrondCluster([
    { pos: [3.8, 0, 56.5], scale: 1.05, rotY: 1.4, tint: "#688c3e" },
    { pos: [-4.8, 0, 47.2], scale: 1.1, rotY: 0.6, tint: "#719644" },
  ]);
  const bklAtmo = createMoodAtmosphere(
    wBengkel,
    { x: [-4.5, 4.5], y: [0.3, 3.6], z: [46, 65] },
    STORY_AUDIT.synthesizedMoods[9].particles,
    { minCamDist: 1.6 },
  );

  wBengkel.add(
    kiosBan.group,
    heroCompG,
    papanBan,
    sepedaBengkel,
    posSeberang,
    drainRoad,
    weedsRoad,
    poleBklL.group,
    poleBklR.group,
    bklTrees,
    bklBananas,
  );
  poleBlockers.push(poleBklL.group, poleBklR.group, bklTrees, papanBan, kiosBan.group);
  root.add(wBengkel);

  // ============================================================================
  // LOCATION 3: LOC_HALAMAN_RUMAH (Shots 12-18, z = 94..144)
  // ============================================================================
  const wRumah = new THREE.Group();
  wRumah.add(
    createHorizonEnvironment({
      key: "kb_hz_rmh",
      biome: "suburban_rail",
      assets,
      innerClearR: 15,
      outerRadius: 220,
      corridorHalfW: 2.2,
      foliageColor: "#2f472d",
      ridgeColor: "#1f2b29",
      groundColor: "#384231",
      warmCityLights: true,
    }),
  );

  const yardMat = makePBRMat({
    key: "kb_rm_yard",
    color: "#525c3e",
    triplet: canvasToPBRMaps("kb_rmy_map", rep(stoneHD(), 10, 12)),
    roughness: 0.95,
    worldDirt: { bottomY: -0.2, topY: 0.14, color: "#323c22", strength: 0.45 },
  });
  const yardGround = new THREE.Mesh(boxGeo(V(-26, -0.15, 94), V(26, 0, 144), 1, false), yardMat);
  yardGround.receiveShadow = true;

  const terasMat = makePBRMat({
    key: "kb_rm_teras",
    color: "#9e9482",
    triplet: assets.pbr.chipped_concrete ? repPBR(assets.pbr.chipped_concrete, 2.4, 1.5) : null,
    roughness: 0.86,
  });
  const terasPad = new THREE.Mesh(boxGeo(V(-3.2, 0, 114.2), V(3.2, 0.22, 117.6), 0, true), terasMat);
  terasPad.receiveShadow = terasPad.castShadow = true;

  const pathWalk = new THREE.Mesh(boxGeo(V(-1.6, 0, 117.6), V(0.2, 0.04, 127.0), 1, false), terasMat);
  pathWalk.receiveShadow = true;
  wRumah.add(yardGround, terasPad, pathWalk);

  const rumahUjang = createPBRHouse({
    key: "kb_ujang_house",
    assets,
    w: 5.4,
    h: 4.1,
    d: 4.4,
    wallCol: "#c9c4af",
    shutterCol: "#5c3d38",
    roofCol: "#7a5346",
    tileCol: "#5e4c3b",
    door: true,
    withVeranda: true,
    withTileFence: true,
    withBirdcage: true,
    withWarmLamp: true,
    withPipe: true,
    withDrainSpout: false,
    withMeterBox: true,
  });
  rumahUjang.position.set(0.0, 0.0, 114.0);

  const doorPivot = rumahUjang.getObjectByName("house_door_pivot");
  const doorInterior = rumahUjang.getObjectByName("house_door_interior") as THREE.Mesh | undefined;
  const porchBulb = rumahUjang.getObjectByName("house_porch_bulb") as THREE.Mesh | undefined;
  const porchPointLight = new THREE.PointLight("#ffbd6b", 0.0, 10.5, 1.35);
  porchPointLight.position.set(-0.35, 2.25, 115.1);
  porchPointLight.castShadow = true;
  porchPointLight.shadow.mapSize.set(1024, 1024);
  const porchPool = createWarmLightPool(3.2, "#ffc170", 0.42);
  porchPool.position.set(-0.4, 0.23, 115.6);

  // Yard wooden fence & gate posts
  const fenceWoodMat = makePBRMat({
    key: "kb_rm_fnc",
    color: "#6d4e34",
    triplet: canvasToPBRMaps("kb_rmfw_map", rep(planksHD(), 2, 1)),
    roughness: 0.88,
  });
  const gateGroup = new THREE.Group();
  for (const gx of [-0.25, 0.25]) {
    const post = new THREE.Mesh(boxGeo(V(gx - 0.08, 0, -0.08), V(gx + 0.08, 1.25, 0.08), 0, true), fenceWoodMat);
    post.castShadow = true;
    gateGroup.add(post);
  }
  const railTop = new THREE.Mesh(boxGeo(V(0.25, 0.92, -0.04), V(1.9, 1.02, 0.04), 0, true), fenceWoodMat);
  const railBot = new THREE.Mesh(boxGeo(V(0.25, 0.42, -0.04), V(1.9, 0.52, 0.04), 0, true), fenceWoodMat);
  railTop.castShadow = railBot.castShadow = true;
  gateGroup.add(railTop, railBot);
  gateGroup.position.set(1.85, 0, 119.8);

  const leftFence = new THREE.Mesh(boxGeo(V(-4.4, 0.35, 119.75), V(-1.8, 0.98, 119.85), 0, true), fenceWoodMat);
  leftFence.castShadow = true;

  // Veranda teak table + cold mug
  const mejaTerasG = new THREE.Group();
  const tblTop = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.05, 12), fenceWoodMat);
  tblTop.position.set(0, 0.72, 0);
  const tblLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.72, 8), fenceWoodMat);
  tblLeg.position.set(0, 0.36, 0);
  const teacup = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.045, 0.11, 8),
    makePBRMat({ key: "kb_cup", color: "#b8ab92", roughness: 0.45 }),
  );
  teacup.position.set(0.08, 0.8, 0.04);
  tblTop.castShadow = tblTop.receiveShadow = true;
  mejaTerasG.add(tblTop, tblLeg, teacup);
  mejaTerasG.position.set(2.05, 0.22, 116.5);

  const sepedaParkir = createVillageBicycle({ key: "kb_bk_rmh", frameCol: "#2e5446", withBasket: true });
  sepedaParkir.position.set(-2.55, 0, 118.2);
  sepedaParkir.rotation.y = 0.68;

  const papanAlamat = createPBRSignPost("kb_rmh_sg", ["BLOK C NO. 7", "KEL. UJANG"], {
    w: 1.05,
    h: 0.52,
    postH: 0.92,
    accentBg: "#5c3d38",
    bg: "#b0a388",
  });
  papanAlamat.position.set(-1.15, 0, 121.2);
  papanAlamat.rotation.y = 0.18;

  const potYard = new THREE.Group();
  const potMat = makePBRMat({ key: "kb_pot_m", color: "#8f543e", roughness: 0.85 });
  const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.34, 10), potMat);
  potMesh.position.set(0, 0.17, 0);
  potMesh.castShadow = true;
  const potShrub = createOrganicBushCluster([{ pos: [0, 0.22, 0], scale: 0.65, rotY: 0.4, tint: "#547842" }]);
  potYard.add(potMesh, potShrub);
  potYard.position.set(2.85, 0, 118.4);

  const poleRumah = createUtilityPole({ key: "kb_rm_pl", assets, armDir: -1, withLamp: true });
  poleRumah.group.position.set(3.9, 0, 121.5);
  const rmhTrees = createOrganicTreeCluster([
    { pos: [-5.2, 0, 116.5], scale: 1.25, rotY: 0.7, tint: "#3e5c38" },
    { pos: [5.4, 0, 114.5], scale: 1.28, rotY: 1.9, tint: "#44633e" },
    { pos: [-4.8, 0, 124.0], scale: 1.2, rotY: 2.4, tint: "#385433" },
  ]);
  const rmhGrass = createCurvedGrassTuftMesh(
    [
      { pos: [-2.8, 0, 120.2], scale: 1.1, rotY: 0.3, tint: "#4d6b38" },
      { pos: [2.4, 0, 120.5], scale: 1.0, rotY: 1.8, tint: "#55733f" },
      { pos: [-1.4, 0, 122.4], scale: 0.95, rotY: 2.5, tint: "#466132" },
    ],
    { height: 0.32 },
  );
  const rmhAtmo = createMoodAtmosphere(
    wRumah,
    { x: [-4.5, 4.5], y: [0.3, 3.2], z: [113, 125] },
    STORY_AUDIT.synthesizedMoods[14].particles,
    { emberOrigin: [-0.35, 2.2, 115.0], minCamDist: 1.5 },
  );

  wRumah.add(
    rumahUjang,
    porchPointLight,
    porchPool,
    gateGroup,
    leftFence,
    mejaTerasG,
    sepedaParkir,
    papanAlamat,
    potYard,
    poleRumah.group,
    rmhTrees,
    rmhGrass,
  );
  poleBlockers.push(poleRumah.group, rmhTrees, papanAlamat, gateGroup);
  root.add(wRumah);

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  root.updateMatrixWorld(true);

  const HEAD_Y = 1.55;
  const criticalTargets: Record<number, { targets: V3[]; actorCards: V3[] }> = {
    1: { targets: [[-0.35, HEAD_Y, -6.2], [1.45, 3.15, -9.6]], actorCards: [[-0.35, 0.04, -6.2]] },
    2: { targets: [[1.45, 3.15, -9.6], [1.45, 1.4, -9.6]], actorCards: [] },
    3: { targets: [[-0.35, HEAD_Y, -2.65], [-2.35, 1.4, -4.0]], actorCards: [[-0.35, 0.04, -2.65], [-1.28, 0.04, -3.55]] },
    4: { targets: [[-0.35, HEAD_Y, -2.65], [-1.28, HEAD_Y, -3.55]], actorCards: [[-0.35, 0.04, -2.65], [-1.28, 0.04, -3.55]] },
    5: { targets: [[-0.35, HEAD_Y, -2.65], [0.42, HEAD_Y, -3.25], [1.45, 3.15, -9.6]], actorCards: [[-0.35, 0.04, -2.65], [0.42, 0.04, -3.25]] },
    6: { targets: [[1.45, 3.15, -9.6], [-2.35, 1.5, -4.0], [-0.48, HEAD_Y, -2.95]], actorCards: [[-0.48, 0.04, -2.95]] },
    7: { targets: [[-0.48, HEAD_Y, -2.95], [-2.35, 1.4, -4.0]], actorCards: [[-0.48, 0.04, -2.95]] },
    8: { targets: [[-1.55, HEAD_Y, 56.9], [-2.45, HEAD_Y, 57.6], [-1.65, 1.2, 54.2]], actorCards: [[-1.55, 0, 56.9], [-2.45, 0.08, 57.6]] },
    9: { targets: [[-1.55, HEAD_Y, 56.9], [-2.45, HEAD_Y, 57.6], [-2.35, 0.45, 59.6]], actorCards: [[-1.55, 0, 56.9], [-2.45, 0.08, 57.6]] },
    10: { targets: [[-2.45, HEAD_Y, 57.6], [-3.55, 1.6, 57.5]], actorCards: [[-2.45, 0.08, 57.6]] },
    11: { targets: [[-1.55, HEAD_Y, 56.9], [-1.65, 1.2, 54.2]], actorCards: [[-1.55, 0, 56.9]] },
    12: { targets: [[0.55, HEAD_Y, 119.4], [1.45, HEAD_Y, 119.1], [0.0, 2.0, 114.0]], actorCards: [[0.55, 0, 119.4], [1.45, 0, 119.1]] },
    13: { targets: [[-0.65, HEAD_Y, 118.4], [1.15, HEAD_Y, 119.2]], actorCards: [[-0.65, 0, 118.4], [1.15, 0, 119.2]] },
    14: { targets: [[-0.55, HEAD_Y, 118.2], [0.0, 2.3, 114.8]], actorCards: [[-0.55, 0, 118.2]] },
    15: { targets: [[-0.15, HEAD_Y + 0.22, 116.1], [2.05, 0.9, 116.5]], actorCards: [[-0.15, 0.22, 116.1]] },
    16: { targets: [[-0.15, HEAD_Y + 0.22, 116.1], [-1.18, 1.5, 114.2]], actorCards: [[-0.15, 0.22, 116.1]] },
    17: { targets: [[-1.18, HEAD_Y + 0.22, 114.45], [-0.12, HEAD_Y + 0.22, 115.65]], actorCards: [[-1.18, 0.22, 114.45], [-0.12, 0.22, 115.65]] },
    18: { targets: [[-1.18, HEAD_Y + 0.22, 114.45], [-0.12, HEAD_Y + 0.22, 115.65]], actorCards: [[-1.18, 0.22, 114.45], [-0.12, 0.22, 115.65]] },
  };

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const mood = STORY_AUDIT.synthesizedMoods[shotId] ?? STORY_AUDIT.synthesizedMoods[1];
    const t = frame / 30;
    const camSpec = camAt(shotId, frame);
    const crit = criticalTargets[shotId];
    if (crit) {
      camSpec.pos = resolveCameraOcclusion(camSpec.pos, camSpec.look, crit.targets, poleBlockers, {
        stepSide: 0.32,
        maxTries: 6,
        actorCards: crit.actorCards,
        actorRadius: 0.55,
      });
    }

    // Isolate location groups strictly per shot
    wPasar.visible = shotId <= 7;
    wBengkel.visible = shotId >= 8 && shotId <= 11;
    wRumah.visible = shotId >= 12;

    const sunDir = applyPBRShotLighting(rig, shotId, mood.lightKey, camSpec, cam, scene, {
      sunAz: shot.sunAz,
      sunEl: shot.sunEl,
      hideClouds: false,
      gl,
      hdriKey: mood.profile.hdri,
      hdriTex: assets.hdris[mood.profile.hdri] ?? assets.hdris.day,
      profileOverride: mood.profile,
    });

    // Update location-specific animations & lights
    if (wPasar.visible) {
      tuguJam.setTimeHands(clockHoursAt(t));
      tuguJam.setNightGlow(false);
      const marketClosed = shotId >= 6;
      lapakBuAni.setClosed(marketClosed);
      lapakSayur.setClosed(marketClosed);
      lapakBuAni.setBulbOn(!marketClosed);
      lapakSayur.setBulbOn(!marketClosed);
      pasarAtmo.update(t, cam.position);
    }
    if (wBengkel.visible) {
      bklAtmo.update(t, cam.position);
    }
    if (wRumah.visible) {
      const isNight = shotId >= 14;
      const isDuskOrNight = shotId >= 12;
      const openFrac = houseDoorOpenAt(t);
      if (doorPivot) {
        doorPivot.rotation.y = -1.16 * openFrac;
      }
      if (doorInterior) {
        const mat = doorInterior.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = isNight && openFrac > 0.05 ? 1.35 * openFrac : 0.0;
      }
      if (porchBulb) {
        const bMat = porchBulb.material as THREE.MeshBasicMaterial;
        bMat.color.set("#ffd891").multiplyScalar(isNight ? 1.8 : isDuskOrNight ? 1.15 : 0.35);
      }
      porchPointLight.intensity = isNight ? 8.2 : isDuskOrNight ? 2.8 : 0.0;
      porchPool.visible = isDuskOrNight;
      if (poleRumah.lampPool) poleRumah.lampPool.visible = isNight;
      if (poleRumah.bulbMat) poleRumah.bulbMat.color.set("#ffd88a").multiplyScalar(isNight ? 1.65 : 0.3);
      rmhAtmo.update(t, cam.position);
    }

    const camRight = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lAng = cardLightAngle(sunDir, camRight, false);
    const b1 = blinkAt(t, 1, 30);
    const b2 = blinkAt(t, 2, 30);

    const actors: Parameters<typeof stageScene>[6] = [];
    const fxs: Parameters<typeof stageScene>[7] = [];

    // Comic burst FX at time-jump moments
    const burstMoments = [
      { ts: 2.33, pos: [1.45, 3.19, -9.15] as V3, col: "#f59e0b", sc: 1.1 },
      { ts: 14.52, pos: [1.45, 3.19, -9.15] as V3, col: "#ef4444", sc: 1.3 },
      { ts: 31.12, pos: [-2.1, 2.1, 57.5] as V3, col: "#f97316", sc: 1.15 },
      { ts: 41.18, pos: [-0.45, 2.25, 117.5] as V3, col: "#38bdf8", sc: 1.2 },
    ];
    for (const bm of burstMoments) {
      const dt = t - bm.ts;
      if (dt >= 0 && dt < 0.45) {
        const u = dt / 0.45;
        fxs.push({
          key: `burst_${bm.ts}_${Math.round(u * 6)}`,
          cw: 500,
          ch: 500,
          draw: (p) => fxBurst(p, u, bm.col, 10),
          x: bm.pos[0],
          y: bm.pos[1],
          z: bm.pos[2],
          w: bm.sc * (0.7 + u * 0.9),
          h: bm.sc * (0.7 + u * 0.9),
          soft: true,
        });
      }
    }

    if (shotId === 1) {
      actors.push({
        key: `uj_1_${b1}`,
        draw: (p) => bodyFront(p, UJANG_OUTFIT, { expr: "grin", mode: "stand", armPose: "point", blink: b1, look: 1, light: lAng, editorial: true }),
        x: -0.35,
        y: 0.04,
        z: -6.2,
      });
    } else if (shotId === 3) {
      actors.push({
        key: `uj_3_${Math.floor((t * 14) % 14)}`,
        draw: (p) => bodySide(p, UJANG_OUTFIT, { phase: (t * 1.1) % 1, mode: "walk", expr: "smile", light: lAng, editorial: true }),
        x: -0.35,
        y: 0.04,
        z: -2.65,
      });
      actors.push({
        key: `ani_3_${b2}`,
        draw: (p) => bodyFront(p, BU_ANI_OUTFIT, { expr: "smile", mode: "stand", blink: b2, look: 1, light: lAng, editorial: true }),
        x: -1.28,
        y: 0.04,
        z: -3.55,
      });
    } else if (shotId === 4) {
      actors.push({
        key: `uj_4_${b1}`,
        draw: (p) => bodyFront(p, UJANG_OUTFIT, { expr: "grin", mode: "stand", prop: { kind: "basket" }, blink: b1, look: -1, light: lAng, editorial: true }),
        x: -0.35,
        y: 0.04,
        z: -2.65,
      });
      actors.push({
        key: `ani_4_${b2}`,
        draw: (p) => bodyFront(p, BU_ANI_OUTFIT, { expr: "laugh", mode: "stand", blink: b2, look: 1, light: lAng, editorial: true }),
        x: -1.28,
        y: 0.04,
        z: -3.55,
      });
    } else if (shotId === 5) {
      actors.push({
        key: `uj_5_${b1}`,
        draw: (p) => bodyFront(p, UJANG_OUTFIT, { expr: "laugh", mode: "stand", armPose: "point", blink: b1, look: 1, light: lAng, editorial: true }),
        x: -0.35,
        y: 0.04,
        z: -2.65,
      });
      actors.push({
        key: `ojo_5_${b2}`,
        draw: (p) => bodyFront(p, OJO_OUTFIT, { expr: "grin", mode: "stand", armPose: "akimbo", blink: b2, look: -1, light: lAng, editorial: true }),
        x: 0.42,
        y: 0.04,
        z: -3.25,
      });
    } else if (shotId === 6 || shotId === 7) {
      actors.push({
        key: `uj_67_${shotId}_${b1}`,
        draw: (p) =>
          bodyFront(p, UJANG_OUTFIT, {
            expr: shotId === 6 ? "shock" : "pained",
            mode: "stand",
            prop: terasiProp,
            shockLines: shotId === 6,
            blink: b1,
            look: -1,
            light: lAng,
            editorial: true,
          }),
        x: -0.48,
        y: 0.04,
        z: -2.95,
      });
    } else if (shotId >= 8 && shotId <= 11) {
      actors.push({
        key: `uj_bkl_${shotId}_${b1}`,
        draw: (p) =>
          bodyFront(p, UJANG_OUTFIT, {
            expr: shotId === 11 ? "shock" : shotId === 9 ? "grin" : "nervous",
            mode: "stand",
            armPose: shotId === 9 ? "point" : "idle",
            shockLines: shotId === 11,
            blink: b1,
            look: -1,
            light: lAng,
            editorial: true,
          }),
        x: -1.55,
        y: 0.0,
        z: 56.9,
      });
      actors.push({
        key: `kbn_${shotId}_${b2}`,
        draw: (p) =>
          bodyFront(p, KANG_BAN_OUTFIT, {
            expr: shotId === 10 ? "stern" : shotId === 11 ? "pained" : "neutral",
            mode: "stand",
            armPose: shotId === 10 ? "point" : "idle",
            prop: shotId === 9 ? wrenchProp : null,
            blink: b2,
            look: 1,
            light: lAng,
            editorial: true,
          }),
        x: -2.45,
        y: 0.08,
        z: 57.6,
      });
    } else if (shotId === 12) {
      actors.push({
        key: `uj_12_${Math.floor((t * 16) % 16)}`,
        draw: (p) => bodySide(p, UJANG_OUTFIT, { phase: (t * 1.45) % 1, mode: "walk", expr: "nervous", light: lAng, editorial: true }),
        x: 0.55 - clampWalk(t - 33.3, 2.8) * 0.32,
        y: 0.0,
        z: 119.4,
      });
      actors.push({
        key: `ojo_12_${b2}`,
        draw: (p) => bodyFront(p, OJO_OUTFIT, { expr: "smile", mode: "stand", armPose: "point", blink: b2, look: -1, light: lAng, editorial: true }),
        x: 1.45,
        y: 0.0,
        z: 119.1,
      });
    } else if (shotId === 13) {
      actors.push({
        key: `uj_13_${b1}`,
        draw: (p) => bodyFront(p, UJANG_OUTFIT, { expr: "grin", mode: "stand", prop: terasiProp, blink: b1, look: 1, light: lAng, editorial: true }),
        x: -0.65,
        y: 0.0,
        z: 118.4,
      });
      actors.push({
        key: `ojo_13_${b2}`,
        draw: (p) => bodyFront(p, OJO_OUTFIT, { expr: "smile", mode: "stand", blink: b2, look: -1, light: lAng, editorial: true }),
        x: 1.15,
        y: 0.0,
        z: 119.2,
      });
    } else if (shotId === 14) {
      actors.push({
        key: `uj_14_${b1}`,
        draw: (p) => bodyFront(p, UJANG_OUTFIT, { expr: "shock", mode: "stand", prop: terasiProp, shockLines: true, blink: b1, look: 0, light: lAng, editorial: true }),
        x: -0.55,
        y: 0.0,
        z: 118.2,
      });
    } else if (shotId === 15 || shotId === 16) {
      actors.push({
        key: `uj_pv_${shotId}_${b1}`,
        draw: (p) => bodyFront(p, UJANG_OUTFIT, { expr: shotId === 15 ? "nervous" : "pained", mode: "stand", prop: terasiProp, blink: b1, look: -1, light: lAng, editorial: true }),
        x: -0.15,
        y: 0.22,
        z: 116.1,
      });
    } else if (shotId === 17 || shotId === 18) {
      actors.push({
        key: `marni_${shotId}_${b2}`,
        draw: (p) => bodyFront(p, BU_MARNI_OUTFIT, { expr: "stern", mode: "stand", prop: panciProp, blink: b2, look: 1, light: lAng, editorial: true }),
        x: -1.18,
        y: 0.22,
        z: 114.45,
      });
      actors.push({
        key: `uj_end_${shotId}_${b1}`,
        draw: (p) =>
          bodyFront(p, UJANG_OUTFIT, {
            expr: shotId === 18 ? "grin" : "nervous",
            mode: "stand",
            prop: terasiProp,
            blink: b1,
            look: -1,
            light: lAng,
            editorial: true,
          }),
        x: -0.12,
        y: 0.22,
        z: 115.65,
      });
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, mood.lightKey, actors, fxs);
    return camSpec.look;
  };

  return { root, update };
}

function clampWalk(dt: number, dur: number): number {
  return Math.max(0, Math.min(1, dt / Math.max(0.01, dur)));
}
