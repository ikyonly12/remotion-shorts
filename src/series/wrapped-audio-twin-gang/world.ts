import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createVillageStreet, createDetailedBirdcage, createModularBuilding } from "../../core/architecture";
import { createKampungCat, createSwayingLaundry } from "../../core/ambientLife";
import { createCatenaryCable, createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor,
  ActorPlace,
  Fx,
  FxPlace,
  Pool,
  blinkAt,
  cardLightAngle,
  createVillageCrowd,
  idleBreath,
  locomotionPhase,
  stageScene,
} from "../../core/cast";
import { LoadedDecalMaps, createPBRDecal, preloadDecals } from "../../core/decals";
import { createStreetClutterCluster } from "../../core/dressing";
import { NOINK } from "../../core/ink";
import { createHorizonEnvironment } from "../../core/horizon";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { makePBRMat } from "../../core/pbr";
import { createPBRSignPost, createPBRWallPlaque } from "../../core/pbrProps";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { signBoardTex } from "../../core/textures";
import {
  ArmPose,
  Expr,
  HeldProp,
  Outfit,
  Pen,
  SpokenWord,
  bodyBack,
  bodyFront,
  bodySide,
  fxCloud,
  poseAtBeat,
  speechLipAt,
} from "../../core/toon";
import { createBicycleRig } from "../../core/vehicles";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import {
  WrappedSlideIndex,
  WrappedSlideText,
  createAudioTwinCutawayRig,
  createWrappedPhoneDisplayRig,
} from "../../core/wrappedProps";
import { StoryWorld } from "../../core/ShortComposition";
import { FPS, V3, evalKicks } from "../../core/camera";
import {
  BANG_OPIK_BASE,
  BIMO_TERAS_BASE,
  BIMO_WARUNG_BASE,
  BU_RATNA_TERAS_BASE,
  CUTAWAY_ORIGIN,
  KICKS,
  MBA_SARI_BASE,
  REZA_TERAS_BASE,
  REZA_WARUNG_BASE,
  SHOTS,
  buRatnaChasePos,
  evalCam,
  rezaSprintPos,
} from "./story";
import { STORY_BEATS } from "./breakdown";
import wordsRaw from "./voice/words.json";

const WORDS = wordsRaw as SpokenWord[];

// 5 completely distinct outfits for our 5 speaking hero roles
const OUTFIT_REZA: Outfit = {
  jacket: "#2a3342",
  collar: "#e2e8f0",
  pants: "#232a34",
  boots: "#28221e",
  skin: "#f2ccb0",
  hair: "#1c191d",
  hairStyle: "sidepart",
  glasses: "rect",
};

const OUTFIT_BIMO: Outfit = {
  jacket: "#d89a2c",
  pants: "#29425a",
  boots: "#3c2b1e",
  skin: "#e9be9a",
  hair: "#221a16",
  hat: "cap",
  hatCol: "#2f5a78",
  build: "stout",
};

const OUTFIT_MBA_SARI: Outfit = {
  jacket: "#1b6e64",
  pants: "#3a3532",
  boots: "#4a3324",
  skin: "#efc7a8",
  hat: "hijab",
  hatCol: "#1b6e64",
  apron: "#b85c38",
};

const OUTFIT_BU_RATNA: Outfit = {
  jacket: "#8a293c",
  pants: "#471b27",
  boots: "#3c241b",
  skin: "#e6b896",
  hat: "hijab",
  hatCol: "#722030",
  pattern: "parang",
  patternCol: "#d9a24e",
  build: "stout",
};

const OUTFIT_BANG_OPIK: Outfit = {
  jacket: "#246b47",
  pants: "#27303b",
  boots: "#231e1b",
  skin: "#dfb189",
  hat: "cap",
  hatCol: "#1e4b34",
  moustache: "#1e1a18",
};

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_REZA,
  OUTFIT_BIMO,
  OUTFIT_MBA_SARI,
  OUTFIT_BU_RATNA,
  OUTFIT_BANG_OPIK,
];

const AUDIO_TWIN_SLIDES: WrappedSlideText[] = [
  {
    badge: "WRAPPED 2026",
    titleLines: ["AUDIO TWIN", "KEMBARAN MUSIK"],
    highlight: "99% TWIN!",
    footer: "TOP 1% SKENA INDIE?",
    motif: "rings",
    accent: "#1ed760",
    bgTop: "#0f2e22",
    bgBot: "#091522",
  },
  {
    badge: "RADAR AUDIO TWIN",
    titleLines: ["SINYAL KEMBAR", "TERDETEKSI"],
    highlight: "JARAK 8M!",
    footer: "GESER BUKA DETAIL >",
    motif: "radar",
    accent: "#38bdf8",
    bgTop: "#112844",
    bgBot: "#081224",
  },
  {
    badge: "03.00 SUBUH • TOP #1",
    titleLines: ["DANGDUT PANTURA", "& SENAM JANTUNG"],
    highlight: "418 JAM!",
    footer: "VOLUME: FULL BASS!",
    motif: "wave",
    accent: "#f43f5e",
    bgTop: "#4c122e",
    bgBot: "#1c0918",
  },
  {
    badge: "MATCH TERKONFIRMASI",
    titleLines: ["KEMBARAN PROFIL:", "IBU KOS LT.1"],
    highlight: "NUNGGAK 2 BLN!",
    footer: "STATUS: DITEROR SAPU",
    motif: "vinyl",
    accent: "#facc15",
    bgTop: "#3d220a",
    bgBot: "#180d07",
  },
];

let loadedPack: { assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> }> | null = null;

export function waitWrappedTwinAssets(): Promise<{ assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> }> {
  if (!loadPromise) {
    loadPromise = Promise.all([
      preloadAssetPack({
        hdris: {
          day: "pbr/hdri/farmland_overcast_1k.hdr",
          golden: "pbr/hdri/kiara_3_morning_1k.hdr",
          night: "pbr/hdri/cobblestone_street_night_1k.hdr",
        },
        pbr: [
          "concrete_floor_damaged_01",
          "concrete_moss",
          "clay_plaster",
          "blue_plaster_weathered",
          "clay_roof_tiles_02",
          "brown_planks_05",
          "corrugated_iron",
          "checkered_pavement_tiles",
          "chipped_concrete",
        ],
        glbs: {
          woodentable_02: CC0_MODELS.woodentable_02,
          woodenchair_01: CC0_MODELS.woodenchair_01,
          wooden_stool_01: CC0_MODELS.wooden_stool_01,
          vintage_electric_kettle: CC0_MODELS.vintage_electric_kettle,
          exterior_aircon_unit: CC0_MODELS.exterior_aircon_unit,
          utility_box_01: CC0_MODELS.utility_box_01,
          metal_trash_can: CC0_MODELS.metal_trash_can,
          anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
          calathea_orbifolia_01: CC0_MODELS.calathea_orbifolia_01,
          fern_02: CC0_MODELS.fern_02,
          street_lamp_01: CC0_MODELS.street_lamp_01,
          water_manhole_cover: CC0_MODELS.water_manhole_cover,
        },
      }),
      preloadDecals(["Leaking013A", "ManholeCover011"]),
    ]).then(([assets, decals]) => {
      loadedPack = { assets, decals };
      return loadedPack;
    });
  }
  return loadPromise;
}

function makeNeonBoxSign(key: string, lines: string[], accent = "#1ed760"): THREE.Group {
  const g = new THREE.Group();
  const frameMat = makePBRMat({ key: `nb_fr_${key}`, color: "#2d3542", roughness: 0.35, metalness: 0.65 });
  const postMat = makePBRMat({ key: `nb_ps_${key}`, color: "#3d4654", roughness: 0.48, metalness: 0.55 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.25, 10), postMat);
  pole.position.y = 1.125;
  pole.castShadow = true;

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.54, 0.08), frameMat);
  box.position.y = 2.02;
  box.castShadow = true;

  const tex = signBoardTex(key, lines, {
    w: 512,
    h: 288,
    bg: "#132033",
    accentBg: accent,
    accentCol: "#ffffff",
    textCol: "#f4f8ff",
    style: "neon_box",
    fontSize: 44,
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.46), new THREE.MeshBasicMaterial({ map: tex }));
  face.position.set(0, 2.02, 0.043);
  face.layers.set(NOINK);

  const backFace = face.clone();
  backFace.position.z = -0.043;
  backFace.rotation.y = Math.PI;
  backFace.layers.set(NOINK);

  g.add(pole, box, face, backFace);
  return g;
}

function makeHouseNumberPlaque(key: string, lines: string[]): THREE.Group {
  const g = new THREE.Group();
  const tex = signBoardTex(key, lines, {
    w: 320,
    h: 192,
    style: "plat_nomor_rumah",
    fontSize: 46,
  });
  const plate = new THREE.Mesh(
    new THREE.PlaneGeometry(0.56, 0.34),
    makePBRMat({ key: `pnr_${key}`, color: "#ffffff", map: tex, roughness: 0.42, metalness: 0.12 }),
  );
  plate.layers.set(NOINK);
  g.add(plate);
  return g;
}

export function createWrappedAudioTwinWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "wrapped_audio_twin_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };
  const decals: Record<string, LoadedDecalMaps> = loadedPack?.decals ?? {};

  const outdoorGroup = new THREE.Group();
  outdoorGroup.name = "outdoor_gang_stage";
  root.add(outdoorGroup);

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  outdoorGroup.add(
    createHorizonEnvironment({
      key: "tw_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, -6],
      baseY: -0.12,
      outerRadius: 200,
    }),
  );

  // 1. Gang Padat Kota urban street w/ dressed side walls (`sideDetail: "both"` L035) + lengthM=52 clean lot spacing
  const street = createVillageStreet({
    key: "tw_gang",
    archetype: "gang_padat_kota",
    assets,
    seed: 202606,
    lengthM: 52,
    withDrainGutter: true,
    nightLampsOn: false,
    layout: "straight",
    reserveHeroLot: { side: "right", z: -4.25, width: 5.8 },
    sideDetail: "both",
  });
  outdoorGroup.add(street.group);

  // Far T-junction urban house & lush foliage backdrop closing the alley end (`z = -28..-32`) so climax sprints never end in void
  const endCapPavement = new THREE.Mesh(
    new THREE.BoxGeometry(14, 0.08, 6.5),
    makePBRMat({ key: "tw_end_pv", color: "#5c626a", roughness: 0.86 }),
  );
  endCapPavement.position.set(0, -0.02, -29.2);
  endCapPavement.receiveShadow = true;
  outdoorGroup.add(endCapPavement);

  for (const [bx, bWall, bAcc, bKind] of [
    [-3.95, "#e5d9c6", "#3c5c75", "house_1f_classic"],
    [3.65, "#cfe0d6", "#7a4e36", "house_2f_balkon"],
  ] as const) {
    const endHouse = createModularBuilding({
      key: `tw_end_${bx}`,
      kind: bKind,
      assets,
      seed: bx < 0 ? 901 : 902,
      wallCol: bWall,
      accentCol: bAcc,
      roofCol: "#824b3a",
      sideDetail: "both",
    });
    endHouse.position.set(bx, 0, -31.8);
    endHouse.rotation.y = 0;
    outdoorGroup.add(endHouse);
  }
  outdoorGroup.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-0.25, 0, -30.5], targetHeight: 1.25 }));

  // Subtle damp overcast urban alley weathering decals
  outdoorGroup.add(
    createPBRDecal(decals.Leaking013A, {
      pos: [-2.35, 0.85, -10.4],
      rot: [0, Math.PI / 2, 0],
      width: 2.2,
      height: 1.6,
      opacity: 0.65,
    }),
  );
  outdoorGroup.add(
    createPBRDecal(decals.ManholeCover011, {
      pos: [-0.35, 0.012, -7.2],
      rot: [-Math.PI / 2, 0, 0],
      width: 0.88,
      height: 0.88,
      opacity: 0.9,
    }),
  );

  // Overhead gang utility catenary cables (>4.4m high so zero head tangency!)
  createCatenaryCable(outdoorGroup, [-2.55, 4.75, -2.5], [2.55, 4.7, -5.0], { sag: 0.34, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(outdoorGroup, [-2.55, 4.85, -9.2], [2.55, 4.8, -13.0], { sag: 0.38, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(outdoorGroup, [-2.55, 4.65, -16.8], [2.55, 4.65, -19.2], { sag: 0.35, color: "#1d2229", radius: 0.014 });

  // Hanging birdcage on Kos 2nd balcony edge & swaying laundry well above street level
  const birdcage = createDetailedBirdcage("tw_cage");
  birdcage.position.set(-2.15, 2.35, -12.1);
  outdoorGroup.add(birdcage);
  const laundry = createSwayingLaundry({
    key: "tw_laundry",
    from: [-2.35, 3.25, -13.5],
    to: [2.35, 3.2, -13.9],
  });
  outdoorGroup.add(laundry.group);

  // Kampung cat lounging quietly near warung steps
  const cat = createKampungCat({ key: "tw_cat" });
  cat.group.position.set(3.48, 0, -2.95);
  cat.group.rotation.y = -0.95;
  outdoorGroup.add(cat.group);

  // 2. Hero Warung Kopi Pojok inside reserved right roadside lot
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "tw_wrg",
    assets,
    title: "WARUNG KOPI POJOK",
    subtitle: "KOPI TUBRUK • GORENGAN",
    roofCol: "#7a3b2a",
    accentCol: "#d4942e",
    signStyle: "spanduk_warung",
  });
  warung.group.position.set(...lot.pos);
  warung.group.rotation.y = lot.rotY;
  warung.setLampOn(true);
  outdoorGroup.add(warung.group);

  // Foreground roadside customer woodentable_02 + chairs + kettle + beveled Wrapped Phone Display Rig
  outdoorGroup.add(placeCC0Model(assets.glbs.woodentable_02, { pos: [2.52, 0, -4.10], targetHeight: 0.74, rotY: 0.14 }));
  outdoorGroup.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [2.56, 0, -4.82], targetHeight: 0.80, rotY: 0.18 }));
  outdoorGroup.add(placeCC0Model(assets.glbs.wooden_stool_01, { pos: [1.96, 0, -4.46], targetHeight: 0.48 }));

  const kettleGrp = placeCC0Model(assets.glbs.vintage_electric_kettle, {
    pos: [2.94, 0.74, -4.28],
    targetHeight: 0.24,
    rotY: -0.55,
    snapToFloor: false,
  });
  kettleGrp.userData.mountedOn = "warung_table";
  outdoorGroup.add(kettleGrp);

  const phoneRig = createWrappedPhoneDisplayRig({
    key: "tw_ph",
    scale: 1.05,
    slides: AUDIO_TWIN_SLIDES,
  });
  phoneRig.group.position.set(2.20, 0.74, -3.72);
  phoneRig.group.rotation.y = 0.06;
  phoneRig.group.userData.mountedOn = "warung_table";
  outdoorGroup.add(phoneRig.group);

  // Signage variety (`spanduk_warung` on warung + `papan_kayu_cat`, `neon_box`, `poster_kertas`, `plat_nomor_rumah`)
  const wrgMenuSign = createPBRSignPost("tw_menu", ["KOPI TUBRUK", "ES TEH MANIS"], {
    w: 0.90,
    h: 0.54,
    postH: 1.15,
    bg: "#4a3322",
    accentBg: "#b85c38",
    textCol: "#f2e7ce",
    fontSize: 42,
  });
  // Positioned tight along the warung front corner so Shots 7 & 8 toward Mbak Sari remain 100% unobstructed
  wrgMenuSign.position.set(3.82, 0, -2.35);
  wrgMenuSign.rotation.y = -0.82;
  outdoorGroup.add(wrgMenuSign);

  const neonWifi = makeNeonBoxSign("tw_wifi", ["WIFI GANG 08", "NONTON WRAPPED"], "#1ed760");
  neonWifi.position.set(2.88, 0, -5.65);
  neonWifi.rotation.y = -0.42;
  outdoorGroup.add(neonWifi);

  const kosSign = createPBRSignPost("tw_kos_sign", ["KOS BERKAH LT.1-2", "WAJIB BAYAR TEPAT"], {
    w: 0.88,
    h: 0.54,
    postH: 1.38,
    bg: "#5c3f28",
    accentBg: "#8a293c",
    textCol: "#efe6d0",
    fontSize: 36,
  });
  kosSign.position.set(-2.16, 0, -12.05);
  kosSign.rotation.y = 0.45;
  outdoorGroup.add(kosSign);

  const houseNum = makeHouseNumberPlaque("tw_hn", ["KOS NO. 08", "GANG MELATI"]);
  houseNum.position.set(-2.22, 1.85, -10.85);
  houseNum.rotation.y = Math.PI * 0.42;
  outdoorGroup.add(houseNum);

  const kosPoster = createPBRWallPlaque("tw_poster", ["PERHATIAN!", "NUNGGAK = SAPU"], {
    w: 0.64,
    h: 0.46,
    bg: "#c7bca2",
    accentBg: "#8a293c",
    textCol: "#221d1a",
  });
  kosPoster.position.set(-2.22, 1.32, -10.85);
  kosPoster.rotation.y = Math.PI * 0.42;
  outdoorGroup.add(kosPoster);

  // Contextual urban clutter, greenery, AC unit, utility box, trash can & parked bicycle (`teras_bicycle`)
  const clutter = createStreetClutterCluster("tw_clut", assets);
  clutter.position.set(2.15, 0, -6.1);
  outdoorGroup.add(clutter);

  outdoorGroup.add(placeCC0Model(assets.glbs.utility_box_01, { pos: [-2.18, 0, -3.4], targetHeight: 1.2, rotY: Math.PI / 2 }));
  outdoorGroup.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.28, 0, -5.45], targetHeight: 0.72 }));
  outdoorGroup.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [2.02, 0, -2.85], targetHeight: 0.68 }));
  outdoorGroup.add(placeCC0Model(assets.glbs.calathea_orbifolia_01, { pos: [-2.25, 0, -9.55], targetHeight: 0.78 }));
  outdoorGroup.add(placeCC0Model(assets.glbs.fern_02, { pos: [-2.12, 0, -12.8], targetHeight: 0.62 }));

  const farBike = createBicycleRig({ key: "tw_far_bike", frameCol: "#7c3f2e", withBasket: false });
  farBike.group.position.set(-2.05, 0, -25.4);
  farBike.group.rotation.y = 0.28;
  outdoorGroup.add(farBike.group);
  outdoorGroup.add(placeCC0Model(assets.glbs.fern_02, { pos: [2.08, 0, -26.2], targetHeight: 0.75 }));

  const acGrp = placeCC0Model(assets.glbs.exterior_aircon_unit, {
    pos: [-2.35, 2.55, -11.4],
    targetHeight: 0.56,
    rotY: Math.PI / 2,
    snapToFloor: false,
  });
  acGrp.userData.mountedOn = "kos_wall";
  outdoorGroup.add(acGrp);

  const bikeRig = createBicycleRig({ key: "tw_bike", frameCol: "#2d6a88", withBasket: true });
  bikeRig.group.position.set(-1.35, 0, -8.55);
  bikeRig.group.rotation.y = Math.PI * 0.42;
  outdoorGroup.add(bikeRig.group);

  // 3. Isolated 3D Audio Twin Vector Matcher Cutaway Chamber (`z = 140`)
  const cutawayRig = createAudioTwinCutawayRig({
    key: "tw_cut",
    headerTitle: "AUDIO TWIN 2026",
    headerSubtitle: "VECTOR ACOUSTIC MATCHER",
    matchPctLabel: "99% TWIN!",
    distanceBadge: "RADIUS: 8 METER",
    leftNode: { tag: "REZA • LT.2", subLabel: "INDIE 2%", statLabel: "MIC: KETIDURAN 03:00", color: "#1ed760" },
    rightNode: { tag: "LT. BAWAH", subLabel: "PANTURA 99%", statLabel: "SPEAKER: FULL BASS", color: "#f43f5e" },
    bars: [
      { label: "22:00", pct: 46, color: "#38bdf8" },
      { label: "00:00", pct: 74, color: "#facc15" },
      { label: "02:00", pct: 95, color: "#1ed760" },
      { label: "03:00", pct: 99, color: "#f43f5e" },
    ],
  });
  cutawayRig.group.position.set(...CUTAWAY_ORIGIN);
  root.add(cutawayRig.group);

  // Gentle breeze backlit dust motes for overcast morning street
  const atmo = createMoodAtmosphere(
    outdoorGroup,
    { x: [-5, 5], y: [0.4, 3.8], z: [-26, 2] },
    [{ kind: "sunlit_dust", count: 72, color: "#fff4dd", opacity: 0.42, size: 0.052, speed: 0.32, minY: 0.4, maxY: 3.6 }],
    { minCamDist: 1.8 },
  );

  // Crowd villager placements along roadside shoulders (non-cloning outfits via `avoidOutfits`)
  const crowdSpecs = [
    { id: "c1", x: -2.05, z: -6.4, armPose: "arms_crossed" as ArmPose, facing: "front" as const },
    { id: "c2", x: 2.45, z: -8.8, armPose: "gossip_whisper" as ArmPose, facing: "front" as const, prop: { kind: "plastic_bag" as const, contents: "groceries" as const } },
    { id: "c3", x: 2.35, z: -14.2, armPose: "idle" as ArmPose, facing: "front" as const, prop: { kind: "phone" as const } },
    { id: "c4", x: 2.22, z: -16.2, armPose: "lean_work" as ArmPose, facing: "side" as const, prop: { kind: "coffee" as const } },
    { id: "c5", x: 2.15, z: -18.2, armPose: "laugh_bounce" as ArmPose, facing: "front" as const },
    { id: "c6", x: -2.10, z: -21.5, armPose: "two_hand_hold" as ArmPose, facing: "front" as const, prop: { kind: "basket" as const } },
    { id: "c7", x: 2.20, z: 2.4, armPose: "idle" as ArmPose, facing: "back" as const },
    { id: "c8", x: -2.10, z: 1.5, armPose: "shrug" as ArmPose, facing: "front" as const },
  ];

  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const rawCam = evalCam(f);
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const camSpec = {
      pos: [rawCam.pos[0] + kx, rawCam.pos[1] + ky, rawCam.pos[2]] as V3,
      look: rawCam.look,
      fov: rawCam.fov,
      roll: rawCam.roll,
    };

    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const beat = STORY_BEATS.find((b) => b.id === shotId) ?? STORY_BEATS[0];
    const mood = synthesizeMoodRecipe(beat.mood);
    const prof = mood.profile;
    const isCutaway = shot.scene === "cutaway_audio_twin";
    outdoorGroup.visible = !isCutaway;
    cutawayRig.group.visible = isCutaway;

    const profileOverride = isCutaway
      ? {
          ...prof,
          fog: { ...prof.fog, density: 0.002 },
          post: { ...prof.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
        }
      : {
          ...prof,
          fog: { ...prof.fog, density: 0.0052, color: "#dce7f2" },
          envIntensity: 0.85,
          sun: { ...prof.sun, intensity: 3.1, color: "#fff2d8" },
          hemi: { ...prof.hemi, intensity: 0.56 },
          scatter: { ...prof.scatter, sunGlowCol: "#fff3d6", sunGlowStr: 0.55 },
        };

    const sunDir = applyPBRShotLighting(sky, shot.id, shot.light, camSpec, cam, scene, {
      gl,
      hdriKey: isCutaway ? "night" : "day",
      hdriTex: isCutaway ? assets.hdris.night : assets.hdris.day,
      profileOverride,
      sunMode: "world",
      sunAz: shot.sunAz ?? 10,
      sunEl: shot.sunEl ?? 22,
      godRaysOpacity: isCutaway ? 0 : 0.22,
      godRaysAnchor: "world",
      godRaysShimmer: 0.14,
      godRaysTime: t,
      sunFlareOpacity: isCutaway ? 0 : 0.30,
      hideClouds: isCutaway,
    });

    const slideIdx: WrappedSlideIndex = t < 10.6 ? 0 : t < 15.1 ? 1 : t < 47.0 ? 2 : 3;
    phoneRig.setSlide(slideIdx, t);
    cutawayRig.update(t);
    laundry.update(t);
    cat.update(t);
    atmo.update(t, cam.position);

    const actors: ActorPlace[] = [];
    const fxList: FxPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    if (!isCutaway) {
      const makeHero = (
        id: string,
        x: number,
        z: number,
        outfit: Outfit,
        opts: {
          expr: Expr;
          armPose: ArmPose;
          prop: HeldProp;
          facing?: "front" | "side" | "back";
          mode?: "stand" | "walk" | "run";
          phase?: number;
          mirror?: boolean;
          look?: number;
          squash?: number;
        },
      ): ActorPlace => {
        const seed = id.charCodeAt(0) * 19 + id.length * 7;
        const blink = blinkAt(t, seed, FPS);
        const cue = speechLipAt(t, WORDS, id);
        const breath = idleBreath(t, seed);
        const facing = opts.facing ?? "front";
        const mode = opts.mode ?? "stand";
        const phase = opts.phase ?? 0;
        const lipKey = cue.speaking ? (cue.mouth ?? "s") : "0";
        const phBucket = Math.round(phase * 12);
        const propKey = opts.prop ? opts.prop.kind : "n";
        const sqBucket = Math.round((opts.squash ?? 0) * 10);
        const key = `${id}_${facing}_${mode}_${opts.expr}_${opts.armPose}_${propKey}_l${lipKey}_b${blink}_p${phBucket}_s${sqBucket}_r${breath.keyBucket}`;
        return {
          key,
          x,
          y: 0,
          z,
          scale: id === "bu_ratna" ? 0.99 : id === "mba_sari" ? 0.96 : 1.0,
          mirror: opts.mirror ?? false,
          groundY: 0,
          shadow: true,
          draw: (p: Pen) => {
            if (facing === "back") {
              bodyBack(p, outfit, {
                mode,
                phase,
                prop: opts.prop,
                tilt: breath.tilt,
                breath: t,
                light: lightAngle,
                seed,
                editorial: true,
              });
            } else if (facing === "side") {
              bodySide(p, outfit, {
                mode,
                phase,
                expr: opts.expr,
                blink,
                mouthOverride: cue.mouth,
                prop: opts.prop,
                tilt: breath.tilt,
                light: lightAngle,
                seed,
                editorial: true,
              });
            } else {
              bodyFront(p, outfit, {
                mode,
                phase,
                expr: opts.expr,
                armPose: opts.armPose,
                blink,
                mouthOverride: cue.mouth,
                prop: opts.prop,
                look: opts.look ?? 0,
                squash: opts.squash,
                tilt: breath.tilt,
                headTilt: breath.headTilt + cue.headNodDeg * 0.45,
                breath: t,
                light: lightAngle,
                seed,
                editorial: true,
              });
            }
          },
        };
      };

      const shotStartSec = shot.a / FPS;
      const isWarungPhase = t < 24.0;

      if (isWarungPhase) {
        const rezaStep = poseAtBeat(t, shotStartSec, [
          { afterSec: 0, pose: "two_hand_hold" },
          { afterSec: 1.4, pose: "shrug" },
          { afterSec: 2.8, pose: "head_scratch" },
        ]);
        const bimoStep = poseAtBeat(t, shotStartSec, [
          { afterSec: 0, pose: "peek_lean" },
          { afterSec: 1.4, pose: "arms_crossed" },
          { afterSec: 2.8, pose: "shrug" },
        ]);
        const sariStep = poseAtBeat(t, shotStartSec, [
          { afterSec: 0, pose: "gossip_whisper" },
          { afterSec: 1.3, pose: "arms_crossed" },
          { afterSec: 2.6, pose: "lean_work" },
        ]);

        const rezaExpr: Expr = t >= 15.8 ? (t < 19.0 ? "jaw_drop" : "shock") : speechLipAt(t, WORDS, "reza").speaking ? "grin" : "smug";
        const bimoExpr: Expr = t >= 15.8 ? "shock" : speechLipAt(t, WORDS, "bimo").speaking ? "nervous" : "neutral";
        const sariExpr: Expr = speechLipAt(t, WORDS, "mba_sari").speaking ? "smile" : "smug";

        actors.push(
          makeHero("reza", REZA_WARUNG_BASE[0], REZA_WARUNG_BASE[2], OUTFIT_REZA, {
            expr: rezaExpr,
            armPose: t >= 15.8 ? "hands_up_shock" : rezaStep.pose,
            prop: null, // Single hero 3D Wrapped phone sits on the warung table (no duplicate hand phone!)
            look: 0.35,
            squash: t >= 15.95 && t < 16.35 ? 0.14 : rezaStep.squash,
          }),
          makeHero("bimo", BIMO_WARUNG_BASE[0], BIMO_WARUNG_BASE[2], OUTFIT_BIMO, {
            expr: bimoExpr,
            armPose: bimoStep.pose,
            prop: { kind: "coffee" },
            mirror: true,
            look: -0.45,
            squash: bimoStep.squash,
          }),
          makeHero("mba_sari", MBA_SARI_BASE[0], MBA_SARI_BASE[2], OUTFIT_MBA_SARI, {
            expr: sariExpr,
            armPose: sariStep.pose,
            prop: { kind: "tray" },
            mirror: true,
            look: -0.4,
            squash: sariStep.squash,
          }),
          makeHero("bang_opik", BANG_OPIK_BASE[0], BANG_OPIK_BASE[2], OUTFIT_BANG_OPIK, {
            expr: "neutral",
            armPose: "arms_crossed",
            prop: null,
          }),
        );
      } else {
        // Act 4-5: Teras Rumah Kos + Sprint Climax down the gang!
        const rPos = rezaSprintPos(t);
        const bPos = buRatnaChasePos(t);
        const isSprinting = t >= 50.8;
        const isChasing = t >= 51.6;
        const rezaRun = isSprinting
          ? locomotionPhase([REZA_TERAS_BASE[0], REZA_TERAS_BASE[2]], [rPos[0], rPos[2]], 1, 1.05)
          : { phase: 0 };
        const ratnaRun = isChasing
          ? locomotionPhase([BU_RATNA_TERAS_BASE[0], BU_RATNA_TERAS_BASE[2]], [bPos[0], bPos[2]], 1, 1.05)
          : { phase: 0 };

        const ratnaFacing: "front" | "back" = !isChasing ? "front" : shotId === 18 ? "front" : "back";
        const rezaFacing: "front" | "back" = isSprinting ? "back" : "front";

        const buStep = poseAtBeat(t, shotStartSec, [
          { afterSec: 0, pose: "arms_crossed" },
          { afterSec: 1.35, pose: "two_hand_hold" },
          { afterSec: 2.7, pose: "shrug" },
        ]);
        const bimoStep = poseAtBeat(t, shotStartSec, [
          { afterSec: 0, pose: "laugh_bounce" },
          { afterSec: 1.45, pose: "peek_lean" },
          { afterSec: 2.8, pose: "hands_up_shock" },
        ]);
        const opikStep = poseAtBeat(t, shotStartSec, [
          { afterSec: 0, pose: "laugh_bounce" },
          { afterSec: 1.3, pose: "arms_crossed" },
          { afterSec: 2.6, pose: "shrug" },
        ]);
        const rezaStep = poseAtBeat(t, shotStartSec, [
          { afterSec: 0, pose: "facepalm" },
          { afterSec: 1.35, pose: "hands_up_shock" },
          { afterSec: 2.7, pose: "head_scratch" },
        ]);

        const buExpr: Expr = t >= 51.6 ? "jaw_drop" : "stern";
        const rezaTerasExpr: Expr = t >= 47.4 && t < 50.8 ? "tongue_focus" : "shock";
        const bimoTerasExpr: Expr = t >= 41.8 && t < 43.2 ? "laugh" : t >= 41.0 ? "grin" : "smug";
        const opikTerasExpr: Expr = t >= 45.2 && t < 46.5 ? "laugh" : "grin";

        actors.push(
          makeHero("bu_ratna", bPos[0], bPos[2], OUTFIT_BU_RATNA, {
            expr: buExpr,
            armPose: buStep.pose,
            prop: { kind: "broom", angle: isChasing ? Math.sin(t * 9) * 0.45 : -0.25 },
            facing: ratnaFacing,
            mode: isChasing ? "run" : "stand",
            phase: ratnaRun.phase,
            squash: t >= 38.45 && t < 38.8 ? 0.16 : buStep.squash,
            look: 0.35,
          }),
          makeHero("reza", rPos[0], rPos[2], OUTFIT_REZA, {
            expr: rezaTerasExpr,
            armPose: rezaStep.pose,
            prop: { kind: "phone" },
            facing: rezaFacing,
            mode: isSprinting ? "run" : "stand",
            phase: rezaRun.phase,
            squash: isSprinting && t < 51.2 ? 0.18 : rezaStep.squash,
            look: -0.25,
          }),
          makeHero("bimo", BIMO_TERAS_BASE[0], BIMO_TERAS_BASE[2], OUTFIT_BIMO, {
            expr: bimoTerasExpr,
            armPose: bimoStep.pose,
            prop: { kind: "coffee" },
            mirror: true,
            look: -0.35,
            squash: bimoStep.squash,
          }),
          makeHero("bang_opik", BANG_OPIK_BASE[0], BANG_OPIK_BASE[2], OUTFIT_BANG_OPIK, {
            expr: opikTerasExpr,
            armPose: opikStep.pose,
            prop: null,
            look: 0.3,
            squash: opikStep.squash,
          }),
          makeHero("mba_sari", MBA_SARI_BASE[0], MBA_SARI_BASE[2], OUTFIT_MBA_SARI, {
            expr: "neutral",
            armPose: "lean_work",
            prop: { kind: "tray" },
            mirror: true,
          }),
        );

        // Kick up animated cartoon dust puffs behind Reza & Bu Ratna during sprint!
        if (isSprinting) {
          const puffU = (t * 2.5) % 1;
          fxList.push({
            key: `fx_run_rz_${Math.round(puffU * 8)}`,
            cw: 128,
            ch: 128,
            draw: (p: Pen) => fxCloud(p, Math.round(puffU * 8)),
            x: rPos[0] + Math.sin(t * 14) * 0.14,
            y: 0.18 + puffU * 0.25,
            z: rPos[2] + 0.45,
            w: 0.55 + puffU * 0.35,
            h: 0.45 + puffU * 0.28,
            soft: true,
          });
        }
        if (isChasing) {
          const puffB = (t * 2.2 + 0.5) % 1;
          fxList.push({
            key: `fx_run_br_${Math.round(puffB * 8)}`,
            cw: 128,
            ch: 128,
            draw: (p: Pen) => fxCloud(p, Math.round(puffB * 8) + 3),
            x: bPos[0] - 0.1,
            y: 0.16 + puffB * 0.22,
            z: bPos[2] + 0.42,
            w: 0.48 + puffB * 0.3,
            h: 0.40 + puffB * 0.24,
            soft: true,
          });
        }
      }

      // Add diverse Indonesian gang background crowd (automatically deduplicated from HERO_OUTFITS!)
      const crowd = createVillageCrowd(crowdSpecs, t, lightAngle, FPS, { avoidOutfits: HERO_OUTFITS });
      actors.push(...crowd);
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, shot.light, actors, fxList);
    return camSpec.look;
  };

  return { root, update };
}
