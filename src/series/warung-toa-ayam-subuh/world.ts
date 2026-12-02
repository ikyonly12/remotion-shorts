// Episode #3 — 3D PBR World + Living Kampung + Location B Bedroom Cutaway + Editorial 2D Cast (`warung-toa-ayam-subuh`).
// v3.1.0 Benchmark Showcase:
// - Modular `kampung_jawa_tradisional` street (`createVillageStreet`) — ZERO cloned `createPBRHouse`
// - Brand-new sculpted `createJavaneseWarungSaung` + `createToaSpeakerPole` (`src/core/warungAudioProps.ts`)
// - 22 real Poly Haven CC0 1K glTF props + 3 AmbientCG photogrammetry weathering decals (`src/core/decals.ts`)
// - Location B Creative Cutaway (`loc_kamar_warga` @ z=82): cozy sunlit Indonesian bedroom w/ sofa, TV, rattling alarm clock & spinning fan
// - Living world details: blinking kampung cat, fluttering laundry, sculpted commuter motorbike, morning mist & kettle steam
// - Expressive Editorial 2D cast with real 2D->3D castShadow, continuous `idleBreath()`, phonetic lip-sync & 9+ `ArmPose` states!
import * as THREE from "three";
import { createKampungCat, createSwayingLaundry } from "../../core/ambientLife";
import { createVillageStreet } from "../../core/architecture";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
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
  idleBreath,
  locomotionPhase,
  speechLipAt,
  stageScene,
} from "../../core/cast";
import { LoadedDecalMaps, createPBRDecal, preloadDecals } from "../../core/decals";
import { createPBRRoomKit } from "../../core/dressing";
import { createOrganicBushCluster, createOrganicTreeCluster, createTropicalFrondCluster } from "../../core/foliage";
import { CC0ModelKey, pickCC0Models, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { NOINK } from "../../core/ink";
import { ctex } from "../../core/paint";
import { StoryWorld } from "../../core/ShortComposition";
import {
  ArmPose,
  Expr,
  HeldProp,
  Outfit,
  SKIN_EDITORIAL,
  bodyFront,
  bodySide,
  fxBurst,
  fxSparkle,
} from "../../core/toon";
import { createMotorbikeRig } from "../../core/vehicles";
import { createJavaneseWarungSaung, createToaSpeakerPole } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { BREAKDOWN_AUDIT } from "./breakdown";
import {
  POS,
  SHOTS,
  WORDS,
  bagasMarchZ,
  buSriApproachX,
  cameraAt,
  motoArriveZ,
  shotLook,
} from "./story";

const EP3_CC0_KEYS: readonly CC0ModelKey[] = [
  "coffeecart_01",
  "vintage_electric_kettle",
  "bananas",
  "woodentable_01",
  "woodenchair_01",
  "boombox",
  "megaphone_01",
  "lantern_01",
  "sofa_01",
  "television_01",
  "coffeetable_01",
  "alarm_clock_01",
  "ceiling_fan",
  "anthurium_botany_01",
  "fern_02",
  "shrub_01",
  "grass_bermuda_01",
  "metal_trash_can",
  "water_manhole_cover",
  "wooden_cutting_board",
  "utility_box_01",
  "exterior_aircon_unit",
];

let cachedAssets: LoadedAssets | null = null;
let cachedDecals: Record<string, LoadedDecalMaps> = {};

export async function waitForWarungToaAssets(): Promise<LoadedAssets> {
  if (cachedAssets) return cachedAssets;
  const [assets, decals] = await Promise.all([
    preloadAssetPack({
      hdris: {
        morning: "pbr/hdri/kiara_3_morning_1k.hdr",
        sunset: "pbr/hdri/bambanani_sunset_1k.hdr",
        indoor: "pbr/hdri/comfy_cafe_1k.hdr",
      },
      pbr: [
        "bamboo_wall",
        "brick_moss_001",
        "brown_planks_05",
        "clay_roof_tiles_02",
        "brick_pavement",
        "concrete_moss",
        "clay_plaster",
        "chipped_concrete",
        "asbestos_sheet",
        "blue_plaster_weathered",
      ],
      glbs: pickCC0Models(EP3_CC0_KEYS),
    }),
    preloadDecals(["leaking012a", "leaking017b", "roadlines022a"]),
  ]);
  cachedAssets = assets;
  cachedDecals = decals;
  return assets;
}

// Distinct Editorial 2D Character Outfits (Javanese Kampung Cast — varied silhouettes & textiles!)
const OUTFIT_MBAH_KARTO: Outfit = {
  jacket: "#5e6f4a", // Warm Javanese olive batik shirt
  pants: "#3a322c",  // Dark sarong/trousers
  boots: "#2d241e",
  skin: SKIN_EDITORIAL,
  build: "stout",
  hat: "peci",
  hatCol: "#252429",
  hair: "#c9c4bc",
  hairStyle: "short",
  moustache: "#cbc5bc",
  apron: "#b88a4a",
  collar: "#e8dfc8",
  pattern: "parang",
  patternCol: "#435234",
};

const OUTFIT_BU_SRI: Outfit = {
  jacket: "#a84a3e", // Warm terracotta kebaya
  pants: "#473b4a",
  boots: "#332824",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "bonnet",
  hair: "#2d2422",
  hairStyle: "bun",
  dress: "#943f35",
  collar: "#f0e1c4",
  pattern: "dots",
  patternCol: "#e6b873",
};

const OUTFIT_BAGAS: Outfit = {
  jacket: "#3c688a", // Casual youth raglan tee
  pants: "#2d3848",
  boots: "#26282c",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "hair",
  hair: "#241f1e",
  hairStyle: "wavy",
  collar: "#e8dec8",
  pattern: "stripes",
  patternCol: "#2c506b",
};

const OUTFIT_PAK_WARGA: Outfit = {
  jacket: "#b87a3d", // Warm mustard-amber flannel
  pants: "#3c3b36",
  boots: "#2a231e",
  skin: SKIN_EDITORIAL,
  build: "adult",
  hat: "cap",
  hatCol: "#324f42",
  hair: "#2f2a28",
  hairStyle: "short",
  moustache: "#2c2624",
  pattern: "plaid",
  patternCol: "#7d4f22",
};

export function createWarungToaWorld(): StoryWorld {
  const assets = cachedAssets;
  if (!assets) throw new Error("waitForWarungToaAssets() must resolve before createWarungToaWorld()");

  setCardLook("editorial");
  const root = new THREE.Group();
  const skyRig = createSkyRig(root);

  // =========================================================================
  // LOCATION A: `loc_warung_jawa` — Traditional Javanese Limasan Kampung & Warung Saung
  // =========================================================================
  const grpExterior = new THREE.Group();
  root.add(grpExterior);

  // 220m 360-degree misty green forest valley horizon (zero floating edges!)
  const horizonA = createHorizonEnvironment({
    key: "wta_hor_a",
    biome: "forest_valley",
    outerRadius: 220,
    center: [0, 0, 0],
    assets,
  });
  grpExterior.add(horizonA);

  // Non-hardcoded `kampung_jawa_tradisional` street shifted cleanly along Z (+11) so hero plaza at z=-5.8 is wide open!
  const street = createVillageStreet({
    key: "wta_jawa_st",
    archetype: "kampung_jawa_tradisional",
    assets,
    lengthM: 46,
    alleyWidthM: 5.2,
    seed: 303,
    withDrainGutter: true,
    nightLampsOn: true,
  });
  street.group.position.set(0, 0, 11.0);
  grpExterior.add(street.group);

  // Hero Javanese Limasan Coffee Warung Saung facing +Z right into the street corridor!
  const warungSaung = createJavaneseWarungSaung({
    key: "wta_mbah_karto",
    assets,
    title: "WARUNG KOPI MBAH KARTO",
    subtitle: "KOPI TUBRUK • GORENGAN SUBUH",
    roofCol: "#a65436",
    accentCol: "#2b5944",
  });
  warungSaung.group.position.set(...POS.warungCenter);
  grpExterior.add(warungSaung.group);

  // Hero Sculpted LatheGeometry TOA PA Megaphone Horn on bamboo pole w/ animated 3D soundwave rings!
  const toaPole = createToaSpeakerPole({
    key: "wta_toa_hero",
    poleHeight: 3.36,
    hornCol: "#e6e2d6",
    poleCol: "#8d7448",
    waveCol: "#ffd86b",
  });
  toaPole.group.position.set(...POS.toaBase);
  toaPole.group.rotation.y = -0.18;
  grpExterior.add(toaPole.group);

  // Poly Haven CC0 Blender-Grade Warung & Street Props
  if (assets.glbs.coffeecart_01) {
    grpExterior.add(placeCC0Model(assets.glbs.coffeecart_01, { pos: POS.coffeeCart, targetHeight: 1.62, rotY: 0.42 }));
  }
  if (assets.glbs.boombox) {
    grpExterior.add(placeCC0Model(assets.glbs.boombox, { pos: [0.65, 1.09, -5.18], targetHeight: 0.28, rotY: -0.25 }));
  }
  if (assets.glbs.vintage_electric_kettle) {
    grpExterior.add(placeCC0Model(assets.glbs.vintage_electric_kettle, { pos: [-1.18, 1.09, -5.18], targetHeight: 0.27, rotY: 0.35 }));
  }
  if (assets.glbs.wooden_cutting_board) {
    grpExterior.add(placeCC0Model(assets.glbs.wooden_cutting_board, { pos: [-1.52, 1.09, -5.16], targetHeight: 0.04, rotY: 0.15 }));
  }
  if (assets.glbs.bananas) {
    grpExterior.add(placeCC0Model(assets.glbs.bananas, { pos: [-1.52, 1.13, -5.16], targetHeight: 0.22, rotY: 0.8 }));
  }
  if (assets.glbs.lantern_01) {
    grpExterior.add(placeCC0Model(assets.glbs.lantern_01, { pos: [1.32, 1.09, -4.92], targetHeight: 0.34, rotY: 0.2 }));
  }
  if (assets.glbs.woodentable_01) {
    grpExterior.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [1.95, 0, -1.6], targetHeight: 0.76, rotY: 0.12 }));
  }
  if (assets.glbs.woodenchair_01) {
    grpExterior.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [1.38, 0, -1.55], targetHeight: 0.86, rotY: 1.45 }));
    grpExterior.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [2.42, 0, -1.45], targetHeight: 0.86, rotY: -1.35 }));
  }
  // Tropical Poly Haven foliage & organic Javanese banana backdrop framing the warung
  const plantPlacements: Array<{ key: CC0ModelKey; pos: V3; h: number; ry: number }> = [
    { key: "shrub_01", pos: [-3.4, 0, -6.2], h: 1.15, ry: 0.4 },
    { key: "shrub_01", pos: [2.65, 0, -5.9], h: 1.2, ry: 2.1 },
    { key: "anthurium_botany_01", pos: [-2.68, 0, -4.35], h: 0.72, ry: 0.9 },
    { key: "fern_02", pos: [2.25, 0, -4.55], h: 0.58, ry: 1.7 },
    { key: "grass_bermuda_01", pos: [-2.95, 0, -2.1], h: 0.26, ry: 0.2 },
    { key: "grass_bermuda_01", pos: [2.52, 0, -3.2], h: 0.28, ry: 1.8 },
    { key: "grass_bermuda_01", pos: [-3.15, 0, 0.8], h: 0.24, ry: 2.9 },
  ];
  for (const pp of plantPlacements) {
    const g = assets.glbs[pp.key];
    if (g) grpExterior.add(placeCC0Model(g, { pos: pp.pos, targetHeight: pp.h, rotY: pp.ry }));
  }

  const backTrees = createOrganicTreeCluster([
    { pos: [-5.8, 0, -9.8], scale: 1.38, rotY: 0.5 },
    { pos: [-0.8, 0, -11.4], scale: 1.52, rotY: 1.8 },
    { pos: [4.8, 0, -10.2], scale: 1.42, rotY: 2.9 },
    { pos: [-9.2, 0, -6.5], scale: 1.35, rotY: 0.2 },
    { pos: [8.8, 0, -5.8], scale: 1.4, rotY: 2.2 },
  ]);
  const backBushes = createOrganicBushCluster([
    { pos: [-3.8, 0, -8.2], scale: 1.15 },
    { pos: [2.9, 0, -8.0], scale: 1.25 },
    { pos: [-0.4, 0, -8.8], scale: 1.1 },
  ]);
  const bananaFronds = createTropicalFrondCluster([
    { pos: [-3.55, 0, -6.9], scale: 1.1, rotY: 0.65 },
    { pos: [2.45, 0, -6.65], scale: 1.05, rotY: -0.95 },
    { pos: [-4.2, 0, -2.5], scale: 0.92, rotY: 1.2 },
  ]);
  grpExterior.add(backTrees, backBushes, bananaFronds);

  // Photogrammetry AmbientCG CC0 Weathering Decals on street masonry & paving!
  grpExterior.add(
    createPBRDecal(cachedDecals.leaking012a, { pos: [-4.72, 1.55, 0.8], rot: [0, Math.PI / 2, 0], width: 1.9, height: 1.8, opacity: 0.72 }),
    createPBRDecal(cachedDecals.leaking017b, { pos: [4.72, 1.48, -1.2], rot: [0, -Math.PI / 2, 0], width: 2.1, height: 1.7, opacity: 0.68 }),
    createPBRDecal(cachedDecals.roadlines022a, { pos: [0.0, 0.015, 3.6], rot: [-Math.PI / 2, 0, 0], width: 0.42, height: 6.4, opacity: 0.42 }),
  );

  // Ambient Living Kampung Details: Orange Cat on Warung Bench + Swaying Clothesline Overhead!
  const kampungCat = createKampungCat({ key: "wta_cat_oren", furCol: "#d98236", stripeCol: "#f2e5cf" });
  kampungCat.group.position.set(...POS.catBench);
  kampungCat.group.rotation.y = 0.55;
  grpExterior.add(kampungCat.group);

  const laundry = createSwayingLaundry({
    key: "wta_laundry_top",
    from: [-4.6, 4.78, 4.6],
    to: [4.6, 4.68, 4.1],
    colors: ["#c85042", "#3e6c8a", "#d8a83e", "#4e7c5a", "#e6dcc8"],
    sag: 0.32,
  });
  grpExterior.add(laundry.group);

  // Sculpted v3.0 Commuter Motorbike (`createMotorbikeRig`) — parked in Act 1, ridden by Bagas in Shot 11!
  const motorbike = createMotorbikeRig({
    key: "wta_moto_bagas",
    bodyCol: "#2b6b7a",
    accentCol: "#d6a43e",
    seatCol: "#2b2420",
    plateText: "AB 4812 KW",
  });
  motorbike.group.position.set(...POS.parkedMoto);
  motorbike.group.rotation.y = -0.32;
  grpExterior.add(motorbike.group);

  // 3 Real Poly Haven CC0 Megaphones (`megaphone_01`) carried by Bagas, Bu Sri & Pak Warga in Act 3 Finale!
  const crowdMegaphones: THREE.Object3D[] = [];
  if (assets.glbs.megaphone_01) {
    for (let i = 0; i < 3; i++) {
      const m = placeCC0Model(assets.glbs.megaphone_01, {
        pos: [0, 1.25, -2.0],
        targetHeight: 0.34,
        snapToFloor: false,
      });
      m.visible = false;
      grpExterior.add(m);
      crowdMegaphones.push(m);
    }
  }

  // Morning Mist + Rising Kettle Steam Atmosphere (Location A)
  const moodAtmosExt = createMoodAtmosphere(
    grpExterior,
    { x: [-7, 7], y: [0.25, 4.2], z: [-10, 14] },
    BREAKDOWN_AUDIT.synthesizedMoods[1].particles,
    { minCamDist: 1.85, steamOrigin: [POS.kettle[0], POS.kettle[1] + 0.18, POS.kettle[2]] },
  );

  // =========================================================================
  // LOCATION B: `loc_kamar_warga` — Creative Cutaway Cozy Sunlit Indonesian Bedroom (@ z = 82)
  // =========================================================================
  const grpBedroom = new THREE.Group();
  root.add(grpBedroom);

  const roomKit = createPBRRoomKit({
    key: "kamar_bagas",
    assets,
    wallCol: "#e3d6be",
    wainscotCol: "#446359",
    paintingTitle: ["MERAPI", "PAGI"],
    tvHeadline: "WARTA SUBUH",
    tvTicker: "CUACA KAMPUNG JAWA CERAH BERKABUT • KOPI TUBRUK SIAP",
    tvTheme: "news",
    zOffset: 78.2,
  });
  grpBedroom.add(roomKit);

  // Poly Haven CC0 Blender-Grade Bedroom Furnishings (including newly auto-acquired `coffeetable_01`!)
  if (assets.glbs.sofa_01) {
    grpBedroom.add(placeCC0Model(assets.glbs.sofa_01, { pos: [-1.15, 0, 79.35], targetHeight: 0.92, rotY: 0.08 }));
  }
  if (assets.glbs.coffeetable_01) {
    grpBedroom.add(placeCC0Model(assets.glbs.coffeetable_01, { pos: [0.48, 0, 81.1], targetHeight: 0.52, rotY: 0.12 }));
  }
  if (assets.glbs.television_01) {
    grpBedroom.add(placeCC0Model(assets.glbs.television_01, { pos: [1.65, 0, 79.15], targetHeight: 0.85, rotY: -0.45 }));
  }
  if (assets.glbs.anthurium_botany_01) {
    grpBedroom.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [2.08, 0, 82.4], targetHeight: 0.72, rotY: -1.1 }));
  }
  if (assets.glbs.lantern_01) {
    grpBedroom.add(placeCC0Model(assets.glbs.lantern_01, { pos: [0.76, 0.53, 81.25], targetHeight: 0.24, rotY: 0.3 }));
  }
  // Subtle AmbientCG plaster aging decal near bedroom window
  grpBedroom.add(
    createPBRDecal(cachedDecals.leaking017b, { pos: [2.75, 1.35, 81.9], rot: [0, -Math.PI / 2, 0], width: 1.15, height: 1.05, opacity: 0.45 }),
  );

  // Animated Rattling Twin-Bell Alarm Clock (`alarm_clock_01`) with crisp readable 05:30 vintage cream dial!
  const alarmPivot = new THREE.Group();
  alarmPivot.position.set(...POS.alarmClock);
  if (assets.glbs.alarm_clock_01) {
    alarmPivot.add(placeCC0Model(assets.glbs.alarm_clock_01, { pos: [0, 0, 0], targetHeight: 0.24, rotY: -0.32 }));
  }
  const dialTex = ctex("wta_alarm_dial", 256, 256, (ctx) => {
    ctx.fillStyle = "#f2ead6";
    ctx.beginPath();
    ctx.arc(128, 128, 122, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#2b2a28";
    ctx.lineWidth = 6;
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      ctx.strokeStyle = "#22201d";
      ctx.lineWidth = i % 3 === 0 ? 7 : 3;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(a) * 90, 128 + Math.sin(a) * 90);
      ctx.lineTo(128 + Math.cos(a) * 108, 128 + Math.sin(a) * 108);
      ctx.stroke();
    }
    ctx.fillStyle = "#1c1a18";
    ctx.font = "bold 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("12", 128, 56);
    ctx.fillText("3", 200, 128);
    ctx.fillText("6", 128, 200);
    ctx.fillText("9", 56, 128);
    // Hands showing 05:30 subuh!
    ctx.strokeStyle = "#1c1a18";
    ctx.lineCap = "round";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128 + Math.cos((5.5 / 12) * Math.PI * 2 - Math.PI / 2) * 62, 128 + Math.sin((5.5 / 12) * Math.PI * 2 - Math.PI / 2) * 62);
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(128, 206);
    ctx.stroke();
    ctx.strokeStyle = "#c4382b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(186, 84);
    ctx.stroke();
    ctx.fillStyle = "#c4382b";
    ctx.beginPath();
    ctx.arc(128, 128, 9, 0, Math.PI * 2);
    ctx.fill();
  });
  const dialDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.072, 28),
    new THREE.MeshBasicMaterial({ map: dialTex }),
  );
  dialDisc.position.set(-0.022, 0.098, 0.068);
  dialDisc.rotation.y = -0.32;
  dialDisc.layers.set(NOINK);
  alarmPivot.add(dialDisc);
  // Soft warm morning ceiling fill light inside bedroom so wood/wainscoting shadows stay rich without black crush
  const roomFill = new THREE.PointLight("#ffe8c4", 3.4, 12.0, 1.3);
  roomFill.position.set(0.2, 2.85, 81.8);
  grpBedroom.add(alarmPivot, roomFill);

  // Spinning Overhead Ceiling Fan (`ceiling_fan`)
  const fanPivot = new THREE.Group();
  fanPivot.position.set(-0.25, 3.28, 82.35);
  if (assets.glbs.ceiling_fan) {
    fanPivot.add(placeCC0Model(assets.glbs.ceiling_fan, { pos: [0, 0, 0], targetHeight: 0.42, snapToFloor: false }));
  }
  grpBedroom.add(fanPivot);

  // Soft sunlit morning dust motes inside Bagas's bedroom
  const moodAtmosRoom = createMoodAtmosphere(
    grpBedroom,
    { x: [-2.6, 2.4], y: [0.4, 3.0], z: [78.8, 84.5] },
    BREAKDOWN_AUDIT.synthesizedMoods[8].particles,
    { minCamDist: 1.5 },
  );

  // =========================================================================
  // 2D Editorial Cast Pool (with real directional castShadow from cast.ts v3.0!)
  // =========================================================================
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const camRight = new THREE.Vector3();

  const update = (
    shotId: number,
    f: number,
    cam: THREE.PerspectiveCamera,
    scene: THREE.Scene,
    gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    const spec = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isBedroom = spec.scene === "loc_kamar_warga";

    grpExterior.visible = !isBedroom;
    grpBedroom.visible = isBedroom;

    const c = cameraAt(shotId, f);
    cam.position.set(c.pos[0], c.pos[1], c.pos[2]);
    cam.fov = c.fov;
    cam.lookAt(c.look[0], c.look[1], c.look[2]);
    if (c.roll) cam.rotateZ(c.roll);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();

    const mood = BREAKDOWN_AUDIT.synthesizedMoods[shotId];
    const hdriKey = isBedroom ? "indoor" : shotId >= 16 ? "sunset" : "morning";
    const sunDir = applyPBRShotLighting(skyRig, shotId, spec.light, c, cam, scene, {
      gl,
      hdriKey,
      hdriTex: assets.hdris[hdriKey] ?? assets.hdris.morning ?? null,
      sunAz: spec.sunAz,
      sunEl: spec.sunEl,
      profileOverride: mood?.profile,
    });

    // Living world updates per location
    if (isBedroom) {
      moodAtmosRoom.update(t, cam.position);
      fanPivot.rotation.y = t * 2.8;
      // Rattling twin-bell alarm clock in Shot 9 (`f=750..863`)!
      const ringing = f >= 756 && f <= 858;
      alarmPivot.rotation.z = ringing ? Math.sin(t * 58) * 0.14 : 0;
      alarmPivot.position.y = POS.alarmClock[1] + (ringing ? Math.abs(Math.sin(t * 48)) * 0.025 : 0);
    } else {
      moodAtmosExt.update(t, cam.position);
      kampungCat.update(t);
      laundry.update(t);
      const isDawnLamp = shotId <= 7 || shotId === 15 || shotId >= 16;
      street.setNightLamps(shotId <= 5 || shotId === 15);
      warungSaung.setLampOn(isDawnLamp);

      // TOA PA Horn soundwave blast bursts synced strictly to audio rooster crows!
      const toaBlast =
        (f >= 82 && f <= 159) ||
        (f >= 268 && f <= 325) ||
        (f >= 412 && f <= 462) ||
        (f >= 1225 && f <= 1345)
          ? 1.0
          : 0.0;
      toaPole.setBlast(toaBlast, t * 2.2);

      // Motorbike positioning: parked nicely in Act 1, riding smoothly down alley in Shot 11, parked by warung afterwards!
      if (shotId === 11) {
        const mz = motoArriveZ(f);
        motorbike.group.position.set(0.82, 0, mz);
        motorbike.group.rotation.y = Math.PI; // riding toward -Z (into warung!)
        motorbike.setDistance(11.2 - mz, 0);
        motorbike.setLampOn(true);
      } else if (shotId >= 12) {
        motorbike.group.position.set(2.15, 0, 0.9);
        motorbike.group.rotation.y = -2.65;
        motorbike.setLampOn(false);
      } else {
        motorbike.group.position.set(...POS.parkedMoto);
        motorbike.group.rotation.y = -0.32;
        motorbike.setLampOn(shotId <= 4);
      }

      // Crowd 3D CC0 megaphones visible ONLY during Act 3 "ayam cadangan" march & finale (Shots 16-19)
      const showCrowdMegas = shotId >= 16;
      crowdMegaphones.forEach((m) => {
        m.visible = showCrowdMegas;
      });
      if (showCrowdMegas) {
        const cz = shotId === 16 ? bagasMarchZ(f) : -1.55;
        const bob = Math.sin(t * 7.5) * 0.03;
        if (crowdMegaphones[0]) {
          crowdMegaphones[0].position.set(0.32, 1.34 + bob, cz + 0.14);
          crowdMegaphones[0].rotation.set(0.08, Math.PI * 0.72, 0);
        }
        if (crowdMegaphones[1]) {
          crowdMegaphones[1].position.set(-0.78, 1.32 + bob * 0.8, cz + 0.44);
          crowdMegaphones[1].rotation.set(0.06, Math.PI * 0.85, 0);
        }
        if (crowdMegaphones[2]) {
          crowdMegaphones[2].position.set(0.72, 1.34 + bob * 0.9, cz + 0.36);
          crowdMegaphones[2].rotation.set(0.06, Math.PI * 1.15, 0);
        }
      }
    }

    // 2D Editorial Cast Staging — continuous `idleBreath`, phonetic lip-sync & expressive `ArmPose`!
    camRight.set(1, 0, 0).applyQuaternion(cam.quaternion);
    const lA = cardLightAngle(sunDir, camRight);
    const lAm = cardLightAngle(sunDir, camRight, true);

    const lipMbah = speechLipAt(t, WORDS, "mbah_karto");
    const lipBuSri = speechLipAt(t, WORDS, "bu_sri");
    const lipBagas = speechLipAt(t, WORDS, "bagas");
    const lipPak = speechLipAt(t, WORDS, "pak_warga");

    const brMbah = idleBreath(t, 1);
    const brSri = idleBreath(t, 2);
    const brBagas = idleBreath(t, 3);
    const brPak = idleBreath(t, 4);

    const actors: ActorPlace[] = [];
    const fxs: FxPlace[] = [];

    if (isBedroom) {
      // ---- LOCATION B: BAGAS IN COZY BEDROOM CUTAWAY (Shots 8, 9, 10) ----
      const awake = shotId === 10 || f >= 862;
      const jumpY = awake ? Math.max(0, Math.sin(clamp01((f - 863) / 14) * Math.PI) * 0.24) : 0;
      const bagasExpr: Expr = awake ? "shock" : "smile_closed";
      const bagasPose: ArmPose = awake ? "hands_up_shock" : "idle";
      actors.push({
        key: `bagas_rm_${shotId}_${awake ? 1 : 0}_${lipBagas.mouth ?? "n"}_${blinkAt(t, 3)}_${brBagas.keyBucket}`,
        draw: (p) =>
          bodyFront(p, OUTFIT_BAGAS, {
            mode: awake ? "stand" : "sit",
            expr: bagasExpr,
            mouthOverride: lipBagas.mouth,
            armPose: bagasPose,
            headTilt: awake ? lipBagas.headNodDeg - 4 : 11 + brBagas.headTilt * 0.5,
            tilt: brBagas.tilt,
            breath: brBagas.breath,
            blink: awake ? blinkAt(t, 3) : 1, // Eyes peacefully shut while snoozing!
            shockLines: awake && f < 915,
            light: lA,
            seed: 31,
            editorial: true,
          }),
        x: POS.bagasBed[0],
        y: (awake ? 0 : 0.14) + jumpY,
        z: POS.bagasBed[2],
      });

      // Comic shock burst placed cleanly BEHIND Bagas's head (z - 0.14) when blasted awake (Shot 10)!
      if (awake && f < 912) {
        const bu = clamp01((f - 863) / 28);
        fxs.push({
          key: `burst_bagas_${Math.round(bu * 20)}`,
          cw: 260,
          ch: 260,
          draw: (p) => fxBurst(p, bu, "#ffe270", 12),
          x: POS.bagasBed[0],
          y: 1.56,
          z: POS.bagasBed[2] - 0.14,
          w: 1.05,
          h: 1.05,
        });
      }
    } else {
      // ---- LOCATION A: EXTERIOR JAVANESE KAMPUNG & WARUNG MBAH KARTO ----
      // 1. Mbah Karto behind counter (sleeping on Shot 15, springing awake shocked on Shot 18, laughing on Shot 19!)
      const mbahSleeping = shotId === 15;
      const mbahShock = shotId === 18 && f < 1885;
      const mbahExpr: Expr = mbahSleeping
        ? "smile_closed"
        : mbahShock
          ? "shock"
          : shotId === 19 || shotId === 7 || shotId === 13
            ? "laugh"
            : "grin";
      const mbahPose: ArmPose = mbahSleeping
        ? "lean_work"
        : mbahShock
          ? "hands_up_shock"
          : shotId === 18
            ? "facepalm"
            : shotId === 7
              ? "arms_crossed"
              : shotId === 13 || shotId === 19
                ? "laugh_bounce"
                : shotId <= 4
                  ? "lean_work"
                  : "two_hand_hold";
      const mbahProp: HeldProp = shotId === 4 || shotId === 13 ? { kind: "coffee" } : null;
      const mbahJump = shotId === 18 ? Math.max(0, Math.sin(clamp01((f - 1816) / 14) * Math.PI) * 0.2) : 0;

      actors.push({
        key: `mbah_${shotId}_${mbahPose}_${lipMbah.mouth ?? "n"}_${blinkAt(t, 1)}_${brMbah.keyBucket}`,
        draw: (p) =>
          bodyFront(p, OUTFIT_MBAH_KARTO, {
            mode: mbahSleeping ? "crouch" : "stand",
            expr: mbahExpr,
            mouthOverride: lipMbah.mouth,
            armPose: mbahPose,
            prop: mbahProp,
            headTilt: mbahSleeping ? 16 : lipMbah.headNodDeg + brMbah.headTilt,
            tilt: brMbah.tilt,
            wave: lipMbah.speaking ? lipMbah.gestureWave : undefined,
            breath: brMbah.breath,
            blink: mbahSleeping ? 1 : blinkAt(t, 1),
            shockLines: mbahShock,
            light: lA,
            seed: 11,
            editorial: true,
          }),
        x: POS.mbahBehindCounter[0],
        y: POS.mbahBehindCounter[1] + mbahJump,
        z: POS.mbahBehindCounter[2],
      });

      // 2. Bu Sri (Gossiping in Shots 5-7, chatting in Shots 11-14, marching w/ megaphone in Shots 16-19!)
      if (shotId >= 5 && shotId !== 15) {
        const sriWalk = shotId === 5 && f < 387;
        const sriMarch = shotId === 16;
        const sriX =
          shotId === 5
            ? buSriApproachX(f)
            : shotId === 7
              ? -1.28
              : shotId >= 16
                ? -1.12
                : shotId >= 11
                  ? -1.65
                  : POS.buSriTalk[0];
        const sriZ = sriMarch ? bagasMarchZ(f) + 0.35 : shotId >= 16 ? -1.2 : shotId >= 11 ? -2.4 : POS.buSriTalk[2];
        const walkLoc = sriWalk
          ? locomotionPhase([-1.45, -2.15], [-0.35, -2.15], clamp01((f - 332) / 55))
          : sriMarch
            ? locomotionPhase([-1.12, 5.15], [-1.12, -1.2], clamp01((f - 1606) / 110))
            : null;
        const sriPose: ArmPose =
          shotId === 5
            ? "gossip_whisper"
            : shotId === 6 || shotId === 7
              ? "akimbo"
              : shotId >= 16
                ? "point"
                : "laugh_bounce";

        actors.push({
          key: `sri_${shotId}_${sriPose}_${lipBuSri.mouth ?? "n"}_${blinkAt(t, 2)}_${brSri.keyBucket}_${walkLoc ? Math.round(walkLoc.phase * 10) : 0}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_BU_SRI, {
              mode: walkLoc?.moved ? "walk" : "stand",
              phase: walkLoc?.phase ?? 0,
              expr: shotId === 5 ? "nervous" : shotId >= 16 ? "laugh" : "grin",
              mouthOverride: lipBuSri.mouth,
              armPose: sriPose,
              headTilt: lipBuSri.headNodDeg + brSri.headTilt,
              tilt: brSri.tilt,
              wave: lipBuSri.speaking ? lipBuSri.gestureWave : undefined,
              breath: brSri.breath,
              facing: shotId <= 7 ? 1 : -1,
              blink: blinkAt(t, 2),
              light: lA,
              seed: 21,
              editorial: true,
            }),
          x: sriX,
          y: 0,
          z: sriZ,
        });
      }

      // 3. Pak Warga (Joking in Shots 5-7, laughing w/ coffee mug in Shots 11-14, marching in Shots 16-19!)
      if (shotId >= 5 && shotId !== 15) {
        const pakMarch = shotId === 16;
        const pakX = shotId >= 16 ? 1.05 : shotId === 14 ? 1.05 : POS.pakWargaTalk[0];
        const pakZ = pakMarch ? bagasMarchZ(f) + 0.25 : shotId >= 16 ? -1.3 : shotId === 14 ? -2.15 : POS.pakWargaTalk[2];
        const pakLoc = pakMarch
          ? locomotionPhase([1.05, 5.05], [1.05, -1.3], clamp01((f - 1606) / 110))
          : null;
        const pakPose: ArmPose =
          shotId === 6
            ? "head_scratch"
            : shotId === 14 || shotId === 19
              ? "laugh_bounce"
              : shotId >= 16
                ? "point"
                : "shrug";

        actors.push({
          key: `pak_${shotId}_${pakPose}_${lipPak.mouth ?? "n"}_${blinkAt(t, 4)}_${brPak.keyBucket}_${pakLoc ? Math.round(pakLoc.phase * 10) : 0}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_PAK_WARGA, {
              mode: pakLoc?.moved ? "walk" : "stand",
              phase: pakLoc?.phase ?? 0,
              expr: shotId === 6 || shotId === 14 || shotId >= 17 ? "laugh" : "grin",
              mouthOverride: lipPak.mouth,
              armPose: pakPose,
              prop: shotId === 14 ? { kind: "coffee" } : null,
              headTilt: lipPak.headNodDeg + brPak.headTilt,
              tilt: brPak.tilt,
              wave: lipPak.speaking ? lipPak.gestureWave : undefined,
              breath: brPak.breath,
              facing: -1,
              blink: blinkAt(t, 4),
              light: lAm,
              seed: 41,
              editorial: true,
            }),
          x: pakX,
          y: 0,
          z: pakZ,
        });
      }

      // 4. Bagas Exterior (Riding sculpted motorbike in Shot 11, coffee reveal in Shot 13, leading megaphone march in Shots 16-19!)
      if (shotId === 11) {
        const riderPos = motorbike.getRiderWorldPos();
        actors.push({
          key: `bagas_moto_${Math.round(f / 2)}_${blinkAt(t, 3)}`,
          draw: (p) =>
            bodySide(p, OUTFIT_BAGAS, {
              mode: "ride_moto",
              expr: "grin",
              blink: blinkAt(t, 3),
              light: lA,
              seed: 31,
              editorial: true,
            }),
          x: riderPos[0],
          y: riderPos[1],
          z: riderPos[2],
          mirror: true,
        });
      } else if (shotId === 13 || shotId >= 16) {
        const bMarch = shotId === 16;
        const bx = shotId === 13 ? POS.bagasWarung[0] + 0.15 : -0.05;
        const bz = shotId === 13 ? -3.55 : bMarch ? bagasMarchZ(f) : -1.55;
        const bLoc = bMarch
          ? locomotionPhase([-0.05, 4.8], [-0.05, -1.55], clamp01((f - 1606) / 110))
          : null;
        const bPose: ArmPose =
          shotId === 13 ? "two_hand_hold" : shotId === 17 ? "point" : shotId === 19 ? "laugh_bounce" : "point";

        actors.push({
          key: `bagas_ext_${shotId}_${bPose}_${lipBagas.mouth ?? "n"}_${blinkAt(t, 3)}_${brBagas.keyBucket}_${bLoc ? Math.round(bLoc.phase * 10) : 0}`,
          draw: (p) =>
            bodyFront(p, OUTFIT_BAGAS, {
              mode: bLoc?.moved ? "walk" : "stand",
              phase: bLoc?.phase ?? 0,
              expr: shotId >= 17 ? "laugh" : "grin",
              mouthOverride: lipBagas.mouth,
              armPose: bPose,
              prop: shotId === 13 ? { kind: "coffee" } : null,
              headTilt: lipBagas.headNodDeg + brBagas.headTilt,
              tilt: brBagas.tilt,
              wave: lipBagas.speaking ? lipBagas.gestureWave : undefined,
              breath: brBagas.breath,
              facing: 1,
              blink: blinkAt(t, 3),
              light: lA,
              seed: 31,
              editorial: true,
            }),
          x: bx,
          y: 0,
          z: bz,
        });
      }

      // Comic Sound Burst FX on Bagas megaphone shout (Shot 17) & Golden Sparkle on Finale (Shot 19)!
      if (shotId === 17 && f < 1775) {
        const bu = clamp01((f - 1720) / 36);
        fxs.push({
          key: `burst_kuku_${Math.round(bu * 20)}`,
          cw: 260,
          ch: 260,
          draw: (p) => fxBurst(p, bu, "#ffd66b", 10),
          x: -0.05,
          y: 1.48,
          z: -2.05,
          w: 0.92,
          h: 0.92,
        });
      }
      if (shotId === 19) {
        const su = (t * 0.85) % 1;
        fxs.push({
          key: `spark_fin_${Math.round(su * 16)}`,
          cw: 300,
          ch: 300,
          draw: (p) => fxSparkle(p, su, "#ffe680"),
          x: -0.45,
          y: 2.35,
          z: -4.2,
          w: 1.05,
          h: 1.05,
        });
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, spec.light, actors, fxs);
    return shotLook(c);
  };

  return { root, update };
}
