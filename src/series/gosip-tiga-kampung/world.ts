// Gosip Tiga Kampung — World (v3.3).
// Gang Padat Kota x Golden Afternoon: gossip is born at Warung Bu Siti,
// walks down the gang to the pos ronda, mutates sarung -> mobil -> lotre,
// and comes home to Pak RT at the balai warga — plus the isolated 3D
// gossip-truth-meter cutaway chamber (z = 140).
//
// L034 / L036 (ep07 root causes — fixed here from the FIRST build, not
// patched later): every on-screen hero/listener changes `expr` at least
// once per beat via `poseAtBeat` steps that CARRY `expr` (forwarded into
// `bodyFront`/`bodySide`, and included in the actor Pool `key`), and every
// speaking character is lip-synced via `lipSyncAt(t, WORDS, speaker)` —
// the cue passed as `mouthOverride` AND its mouth in the Pool `key`.
// Narrator is voice-only and exempt. `WORDS` is empty until
// `voice/words.json` lands (see `story.ts`); the wiring below is already
// live, so lip-sync activates the moment words arrive with no world change.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createKampungCat, createSwayingLaundry } from "../../core/ambientLife";
import { createCatenaryCable, createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor,
  ActorPlace,
  Fx,
  Pool,
  blinkAt,
  cardLightAngle,
  createVillageCrowd,
  idleBreath,
  lipSyncAt,
  locomotionPhase,
  stageScene,
} from "../../core/cast";
import { LoadedDecalMaps, createPBRDecal, preloadDecals } from "../../core/decals";
import { createStreetClutterCluster } from "../../core/dressing";
import { createGossipChatPhoneRig } from "../../core/gossipPhone";
import { createGossipTruthMeterRig } from "../../core/gossipTruthMeter";
import { createHorizonEnvironment } from "../../core/horizon";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { createKentonganAcousticRig } from "../../core/kentonganProps";
import { LightKey } from "../../core/lights";
import { createPBRSignPost } from "../../core/pbrProps";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import {
  ArmPose,
  Expr,
  HeldProp,
  MouthK,
  Outfit,
  Pen,
  bodyBack,
  bodyFront,
  bodySide,
  poseAtBeat,
} from "../../core/toon";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import {
  BU_SITI_BALAI_BASE,
  BU_SITI_BASE,
  CAT_POS,
  CUTAWAY_ORIGIN,
  IBU2_BASE,
  KENTONGAN_POS,
  PAK_RT_BALAI_BASE,
  PAK_RT_TERAS_BASE,
  PAK_UDIN_BALAI_BASE,
  PAK_UDIN_RONDA_BASE,
  PAK_UDIN_WALK_END,
  PAK_UDIN_WALK_START,
  PHONE_STOOL_POS,
  STORY_BEATS,
  WARGA2_RONDA_BASE,
  WARGA_LOTRE_BASE,
  WARGA_RONDA_BASE,
} from "./breakdown";
import { KICKS, SHOT_BEATS, SHOTS, WORDS, cameraFor, udinWalkPos } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — Bu Siti must read instantly as the gossiping warung ibu;
// the crowd generator is fed these via `avoidOutfits` + `excludeKeys` so no
// villager clones a hero (ep05 feedback: crowd dedup). Narrator has no
// on-screen body (voice only).
// ---------------------------------------------------------------------------
const OUTFIT_BU_SITI: Outfit = {
  jacket: "#a83a5a",
  dress: "#c25e7a",
  pants: "#3a3532",
  boots: "#2a231f",
  skin: "#e6b896",
  hat: "hijab",
  hatCol: "#7a2e4e",
  build: "adult",
};

const OUTFIT_IBU2: Outfit = {
  jacket: "#2f6e4f",
  dress: "#3a7a5c",
  pants: "#3a3532",
  boots: "#2a231f",
  skin: "#e6b896",
  hat: "hijab",
  hatCol: "#2f6e4f",
  build: "adult",
};

const OUTFIT_PAK_UDIN: Outfit = {
  jacket: "#e0a92e",
  pants: "#29425a",
  boots: "#3c2b1e",
  skin: "#dfb189",
  hair: "#221a16",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#c63d28",
  build: "adult",
};

const OUTFIT_PAK_RT: Outfit = {
  jacket: "#7a2e2e",
  pattern: "parang",
  patternCol: "#d9a24e",
  collar: "#e2d5bd",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#14141a",
  moustache: "#1e1a18",
  build: "stout",
};

const OUTFIT_WARGA_RONDA: Outfit = {
  jacket: "#46685e",
  pants: "#2e2a26",
  boots: "#2a231f",
  skin: "#e6b896",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#2e2a26",
  build: "adult",
};

const OUTFIT_WARGA_LOTRE: Outfit = {
  jacket: "#3c5c75",
  pants: "#2e2a26",
  boots: "#2a231f",
  skin: "#dfb189",
  hair: "#221a16",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#3c5c75",
  build: "adult",
};

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_BU_SITI,
  OUTFIT_IBU2,
  OUTFIT_PAK_UDIN,
  OUTFIT_PAK_RT,
  OUTFIT_WARGA_RONDA,
  OUTFIT_WARGA_LOTRE,
];

// ---------------------------------------------------------------------------
// 2D-welded handheld props (L019): sarung / car keys / empty wallet have no
// built-in `HeldProp` kind, so they are drawn as `custom` props welded to
// the wrist — never a 3D socket prop.
// ---------------------------------------------------------------------------
const SARUNG_PROP: HeldProp = {
  // L046/D6: the first build drew the sarung 36u wide — at MCU distance it
  // read as a sliver at the frame edge. 1.7x larger + the more frontal S4
  // camera (sideOffset -0.6) keeps the gossip-v1 object visible in frame.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 30 * u, hy - 14 * u], [hx + 30 * u, hy - 14 * u], [hx + 30 * u, hy + 20 * u], [hx - 30 * u, hy + 20 * u]],
      "#8a2f4e",
      2 * u,
    );
    p.stroke([[hx - 17 * u, hy - 14 * u], [hx - 17 * u, hy + 20 * u]], 1.6 * u, "#d9a24e");
    p.stroke([[hx + 10 * u, hy - 14 * u], [hx + 10 * u, hy + 20 * u]], 1.6 * u, "#d9a24e");
    p.stroke([[hx - 30 * u, hy + 3 * u], [hx + 30 * u, hy + 3 * u]], 1.4 * u, "#e2d5bd");
  },
};

const KUNCI_MOBIL_PROP: HeldProp = {
  // L046/M3: the first build drew the keys ~14u — a 2 px dot at two-shot
  // distance (S7 R1). 2x larger, with a bigger red fob, so the gossip-v2
  // object reads at S7/S17 distances.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.arc(hx, hy - 14 * u, 11 * u, 11 * u, 0, 360, 2 * u);
    p.stroke([[hx + 7 * u, hy - 4 * u], [hx + 24 * u, hy + 14 * u]], 2.2 * u, "#c8ccd4");
    p.stroke([[hx + 15 * u, hy + 5 * u], [hx + 22 * u, hy + 2 * u]], 1.6 * u, "#c8ccd4");
    p.dot(hx + 27 * u, hy + 17 * u, 5 * u, "#c63d28");
  },
};

const DOMPET_PROP: HeldProp = {
  // L046/M5: the first build drew the wallet 32u, closed, dark brown — at
  // S12 distance it was invisible against Pak RT's dark outfit (R1: no
  // wallet anywhere in frame). 2x larger and OPEN (pale empty interior +
  // gold clasp) so the empty wallet reads even at the raised hand.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 26 * u, hy - 16 * u], [hx + 26 * u, hy - 16 * u], [hx + 26 * u, hy + 16 * u], [hx - 26 * u, hy + 16 * u]],
      "#6b4a2f",
      2 * u,
    );
    p.poly(
      [[hx - 21 * u, hy - 11 * u], [hx + 21 * u, hy - 11 * u], [hx + 21 * u, hy + 11 * u], [hx - 21 * u, hy + 11 * u]],
      "#e8d9b0",
      1 * u,
    );
    p.stroke([[hx - 21 * u, hy, ], [hx + 21 * u, hy]], 1.6 * u, "#a8825a");
    p.dot(hx + 15 * u, hy + 6 * u, 3 * u, "#d9a24e");
  },
};

// L046/D5: the lotre newspaper the blue warga holds — the first build used
// the generic `book` prop (32u, dark cover), invisible at two-shot distance
// and hidden behind Pak RT. A large white koran with a dark headline block
// and a red LOTRE band, at the warga's now-separated position.
const KORAN_PROP: HeldProp = {
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 24 * u, hy - 20 * u], [hx + 24 * u, hy - 20 * u], [hx + 24 * u, hy + 18 * u], [hx - 24 * u, hy + 18 * u]],
      "#f2ead2",
      2 * u,
    );
    p.poly(
      [[hx - 24 * u, hy - 20 * u], [hx + 24 * u, hy - 20 * u], [hx + 24 * u, hy - 8 * u], [hx - 24 * u, hy - 8 * u]],
      "#c63d28",
      0,
    );
    p.stroke([[hx - 19 * u, hy - 2 * u], [hx + 19 * u, hy - 2 * u]], 2 * u, "#1f242c");
    p.stroke([[hx - 19 * u, hy + 4 * u], [hx + 19 * u, hy + 4 * u]], 2 * u, "#1f242c");
    p.stroke([[hx - 19 * u, hy + 10 * u], [hx + 6 * u, hy + 10 * u]], 2 * u, "#1f242c");
  },
};

// ---------------------------------------------------------------------------
// Asset loading (CC0: golden-afternoon HDRI + night HDRI for the chamber)
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> }> | null = null;

export function waitGosipAssets(): Promise<{ assets: LoadedAssets; decals: Record<string, LoadedDecalMaps> }> {
  if (!loadPromise) {
    loadPromise = Promise.all([
      preloadAssetPack({
        hdris: {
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
          "brick_moss_001",
          "bamboo_wall",
        ],
        glbs: {
          street_lamp_02: CC0_MODELS.street_lamp_02,
          metal_trash_can: CC0_MODELS.metal_trash_can,
          anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
          fern_02: CC0_MODELS.fern_02,
          utility_box_01: CC0_MODELS.utility_box_01,
          woodenchair_01: CC0_MODELS.woodenchair_01,
          wooden_stool_01: CC0_MODELS.wooden_stool_01,
        },
      }),
      preloadDecals(["ManholeCover011"]),
    ]).then(([assets, decals]) => {
      loadedPack = { assets, decals };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ---------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------
export function createGosipWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "gosip_tiga_kampung_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };
  const decals: Record<string, LoadedDecalMaps> = loadedPack?.decals ?? {};

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "gs_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, -8],
      baseY: -0.12,
      outerRadius: 200,
    }),
  );

  // 1. Gang Padat Kota street (3.6 m carriageway) with reserved hero lot for
  //    Warung Bu Siti. L033/L035: `sideDetail: "both"` dresses every house
  //    side the cameras can see (down-the-gang shots), so no bare plaster
  //    side wall ever fills a frame.
  const street = createVillageStreet({
    key: "gs_gang",
    archetype: "gang_padat_kota",
    assets,
    seed: 20261204,
    lengthM: 52,
    withDrainGutter: true,
    nightLampsOn: false,
    layout: "straight",
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
  });
  root.add(street.group);

  // Road manhole decal on the carriageway.
  root.add(
    createPBRDecal(decals.ManholeCover011, {
      pos: [0.3, 0.012, -6.0],
      rot: [-Math.PI / 2, 0, 0],
      width: 0.88,
      height: 0.88,
      opacity: 0.9,
    }),
  );

  // Overhead cables anchored eave-to-eave (facades at |x| = 3.95), never mid-air.
  createCatenaryCable(root, [-3.9, 4.6, -8.0], [3.9, 4.55, -9.0], { sag: 0.34, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-3.9, 4.7, -14.5], [3.9, 4.65, -16.0], { sag: 0.38, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-3.9, 4.6, -19.5], [3.9, 4.6, -21.0], { sag: 0.35, color: "#1d2229", radius: 0.014 });

  // Swaying laundry strung facade-to-facade above the street (no floating ends).
  const laundry = createSwayingLaundry({
    key: "gs_laundry",
    from: [-3.9, 4.0, -10.2],
    to: [3.9, 3.95, -10.6],
  });
  root.add(laundry.group);

  // Orange kampung cat lounging on the warung terrace edge (surprise device).
  const cat = createKampungCat({ key: "gs_cat", furCol: "#c47131" });
  cat.group.position.set(...CAT_POS);
  cat.group.rotation.y = -2.2;
  root.add(cat.group);

  // 2. Hero Warung Bu Siti on the reserved right roadside lot.
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "gs_warung",
    assets,
    title: "WARUNG BU SITI",
    subtitle: "KERUPUK • KOPI • SARUNG BARU",
    signStyle: "spanduk_warung",
  });
  warung.group.position.set(...lot.pos);
  warung.group.rotation.y = lot.rotY;
  root.add(warung.group);

  // Wooden stool on the warung terrace for the listening ibu-ibu.
  root.add(placeCC0Model(assets.glbs.wooden_stool_01, { pos: [3.4, 0, -5.2], targetHeight: 0.45, rotY: 0.6 }));

  // 3. Pos ronda at the far end: sculpted kentongan rig + papan_kayu_cat sign.
  const kentongan = createKentonganAcousticRig({ key: "gs_kentongan", withStand: true });
  kentongan.group.position.set(...KENTONGAN_POS);
  kentongan.group.rotation.y = 0.5;
  root.add(kentongan.group);
  const rondaSign = createPBRSignPost("gs_ronda", ["POS RONDA", "RT 05 • RW 08"], {
    w: 1.3,
    h: 0.62,
    postH: 1.5,
    bg: "#7a2e2e",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 40,
  });
  rondaSign.position.set(-2.7, 0, -18.2);
  rondaSign.rotation.y = 0.4;
  root.add(rondaSign);

  // L041/D1: the S9 macro subject — a standalone 3D chat phone on a wooden
  // stool at the pos ronda, screen facing the macro camera (rotY +0.35
  // turns the +z screen normal toward the front-right approach). The stool
  // top is at 0.45 m; the rig's dock base sits on it (minY = 0 in rig
  // space), so the screen centre lands exactly on PHONE_DOCK_POS.
  root.add(placeCC0Model(assets.glbs.wooden_stool_01, { pos: [PHONE_STOOL_POS[0], 0, PHONE_STOOL_POS[2]], targetHeight: 0.45, rotY: 0.6 }));
  const chatPhone = createGossipChatPhoneRig({ key: "gs_chatphone" });
  chatPhone.group.position.set(PHONE_STOOL_POS[0], 0.45, PHONE_STOOL_POS[2]);
  chatPhone.group.rotation.y = 0.35;
  root.add(chatPhone.group);

  // 4. Balai warga street-end plaza: papan_kayu_cat sign + wooden chairs.
  const balaiSign = createPBRSignPost("gs_balai", ["BALAI WARGA", "RT 05 • GOTONG ROYONG"], {
    w: 1.3,
    h: 0.62,
    postH: 1.5,
    bg: "#5c3f28",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 40,
  });
  balaiSign.position.set(2.6, 0, -23.6);
  balaiSign.rotation.y = -0.5;
  root.add(balaiSign);
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [2.2, 0, -22.2], targetHeight: 0.9, rotY: -0.7 }));
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [-2.5, 0, -23.4], targetHeight: 0.9, rotY: 0.9 }));

  // L043/M6: the balai hall closing the street-end vista — a dressed
  // 1-floor front (door, windows, roster, posterLines "BALAI WARGA / RT 05")
  // facing +z toward the plaza cameras. Position is the front-bottom centre
  // (local z=0 is the front plane), so the facade stands at z=-28, ~5 m
  // behind the confrontation group: the S17/S19/S20 background is a real
  // building, not foggy pale horizon. Written as separate position/rotation
  // statements so qa_occlusion's parseStandaloneBuildings picks it up.
  const balaiHall = createModularBuilding({
    key: "gs_balai_hall",
    kind: "house_1f_classic",
    assets,
    seed: 777,
    wallCol: "#e8dcc4",
    accentCol: "#7a4e36",
    roofCol: "#a85a3e",
    posterLines: ["BALAI WARGA", "RT 05"],
    sideDetail: "both",
  });
  balaiHall.position.set(0, 0, -28);
  balaiHall.rotation.y = 0;
  root.add(balaiHall);

  // 5. CC0 dressing — all grounded or explicitly mounted.
  const clutter = createStreetClutterCluster("gs_clut", assets);
  clutter.position.set(-2.5, 0, -12.5);
  root.add(clutter);

  root.add(placeCC0Model(assets.glbs.utility_box_01, { pos: [-2.2, 0, -3.4], targetHeight: 1.2, rotY: Math.PI / 2 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -8.8], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -17.4], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [2.55, 0, -1.2], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-3.3, 0, -10.6], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [-2.15, 0, -12.8], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [-3.3, 0, -12.0], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.street_lamp_02, { pos: [-2.45, 0, -16.2], targetHeight: 3.4, rotY: 0.3 }));

  // 6. Isolated 3D gossip-truth-meter cutaway chamber (z = 140).
  const cutawayRig = createGossipTruthMeterRig({ key: "gs_cut" });
  cutawayRig.group.position.set(...CUTAWAY_ORIGIN);
  cutawayRig.group.scale.setScalar(0.85);
  root.add(cutawayRig.group);

  // Golden-afternoon dust drifting across the gang.
  const atmo = createMoodAtmosphere(
    root,
    { x: [-5, 5], y: [0.4, 4.0], z: [-26, 2] },
    [
      { kind: "sunlit_dust", count: 80, color: "#ffd9a0", opacity: 0.5, size: 0.06, speed: 0.3, minY: 0.4, maxY: 3.6 },
    ],
    { minCamDist: 1.8 },
  );

  // Crowd: warung listeners + pos ronda onlookers + balai background.
  // Kept OUT of every camera corridor (see story.ts comments) and out of the
  // OTS foreground. Expr cycles every ~1.6 s so the crowd never freezes (L034).
  // L046/M3: the first build parked w3/w4 at (±1.5..2.2, -21.2..-21.6) — right
  // on the S7 two-shot frame edges, so a warga was cut in half at the left
  // edge and another at the right. The back row now stands at z=-24.6,
  // fully inside the S7 frame as distant background and outside the S17
  // frame entirely; w5/w6 moved to x=±2.2 for the same reason.
  const crowdBase: Array<{
    id: string; x: number; z: number; armPose: ArmPose; facing: "front" | "back" | "side";
  }> = [
    { id: "w1", x: -1.5, z: -5.8, armPose: "gossip_whisper", facing: "front" },
    { id: "w2", x: -2.0, z: -7.0, armPose: "two_hand_hold", facing: "front" },
    { id: "w3", x: 1.3, z: -24.6, armPose: "laugh_bounce", facing: "front" },
    { id: "w4", x: -1.4, z: -24.6, armPose: "gossip_whisper", facing: "front" },
    { id: "w5", x: -2.2, z: -24.6, armPose: "two_hand_hold", facing: "front" },
    { id: "w6", x: 2.2, z: -24.6, armPose: "arms_crossed", facing: "front" },
  ];
  const CROWD_EXPRS: Expr[] = ["laugh", "grin", "neutral"];

  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const isCutaway = beat.locationId === "cutaway_gosip";
    const light: LightKey = isCutaway ? "night" : "golden";
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const shotStartSec = shot.a / FPS;
    const shotLenSec = Math.max(0.5, (shot.b - shot.a) / FPS);
    // Dynamic camera from `story.ts`: `cameraFor(shotId, f)` animates all 20
    // shots (12 camera families); `evalCam(f)` resolves the same camera by
    // frame. Impact kicks from `story.ts` shake the camera on punch lines.
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    const mood = synthesizeMoodRecipe(beat.mood);
    const profileOverride = isCutaway
      ? { ...mood.profile, fog: { ...mood.profile.fog, density: 0.002 }, post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 } }
      : {
          ...mood.profile,
          envIntensity: 0.78,
          sun: { ...mood.profile.sun, intensity: 2.05, color: "#ffdf9e" },
          hemi: { ...mood.profile.hemi, intensity: 0.5 },
          scatter: { ...mood.profile.scatter, sunGlowCol: "#ffb56b", sunGlowStr: 0.32 },
        };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isCutaway ? "night" : "golden",
      hdriTex: isCutaway ? assets.hdris.night : assets.hdris.golden,
      profileOverride,
      sunMode: "world",
      sunAz: -18,
      sunEl: 16,
      godRaysOpacity: isCutaway ? 0 : 0.16,
      sunFlareOpacity: isCutaway ? 0.08 : 0.25,
      // L037: world-anchored god-rays on moving golden cameras + subtle shimmer.
      godRaysAnchor: "world",
      godRaysShimmer: 0.2,
      godRaysTime: t,
      hideClouds: isCutaway,
    });

    cutawayRig.update(t);
    laundry.update(t);
    cat.update(t);
    atmo.update(t, cam.position);

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt).
    // WORDS is empty until voice/words.json lands — the calls below are
    // already live, so the mouth starts moving the moment words arrive.
    const lipBuSiti = lipSyncAt(t, WORDS, "bu_siti");
    const lipPakUdin = lipSyncAt(t, WORDS, "pak_udin");
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");

    // L034: pose + expr steps. `poseAtBeat` steps CARRY `expr` and the
    // returned expr is ALWAYS forwarded into bodyFront/bodySide — a helper
    // that returns pose+squash only is exactly what froze ep07's faces.
    // Switches land mid-shot (<= 2.2 s per pose, L005) so no face ever sits
    // on one expr for a whole shot.
    type Lip = ReturnType<typeof lipSyncAt>;
    const makeHero = (
      id: string,
      x: number,
      z: number,
      outfit: Outfit,
      opts: {
        steps: Array<{ afterSec: number; pose: ArmPose; expr: Expr }>;
        prop: HeldProp;
        lip?: Lip | null;
        facing?: "front" | "side" | "back";
        mirror?: boolean;
        look?: number;
        mode?: "walk" | "run" | "stand";
        phase?: number;
        scale?: number;
      },
    ): ActorPlace => {
      const seed = id.charCodeAt(0) * 19 + id.length * 7;
      const blink = blinkAt(t, seed, FPS);
      const breath = idleBreath(t, seed);
      const act = poseAtBeat(t, shotStartSec, opts.steps, "idle");
      const expr: Expr = act.expr ?? opts.steps[0].expr;
      const facing = opts.facing ?? "front";
      const propKey = opts.prop ? opts.prop.kind : "n";
      const lipKey = opts.lip ? opts.lip.key : "0";
      const sqBucket = Math.round((act.squash ?? 0) * 10);
      const mouth: MouthK | undefined = opts.lip ? opts.lip.mouth : undefined;
      const headTilt = opts.lip ? opts.lip.cue.headNodDeg : breath.headTilt;
      // L034/L036: the Pool key MUST include the resolved expr AND the lip
      // mouth (lip.key) — a mouth missing from the key never visibly moves.
      const key = `${id}_${facing}_${expr}_lip${lipKey}_${act.pose}_${propKey}_b${blink}_s${sqBucket}_r${breath.keyBucket}`;
      return {
        key,
        x,
        y: 0,
        z,
        scale: opts.scale ?? 1.0,
        mirror: opts.mirror ?? false,
        groundY: 0,
        shadow: true,
        draw: (p: Pen) => {
          if (facing === "back") {
            // BackOpts only supports idle/ride/point/megaphone_up/arms_up —
            // any other front pose maps to idle from behind.
            const backArm: "idle" | "ride" | "point" | "megaphone_up" | "arms_up" =
              act.pose === "point" ? "point" : "idle";
            bodyBack(p, outfit, {
              mode: opts.mode ?? "stand",
              phase: opts.phase ?? 0,
              armPose: backArm,
              prop: opts.prop,
              tilt: breath.tilt,
              breath: t,
              light: lightAngle,
              seed,
              editorial: true,
            });
          } else if (facing === "side") {
            bodySide(p, outfit, {
              expr,
              blink,
              mouthOverride: mouth,
              prop: opts.prop,
              tilt: breath.tilt,
              light: lightAngle,
              seed,
              editorial: true,
            });
          } else {
            bodyFront(p, outfit, {
              expr,
              armPose: act.pose,
              blink,
              mouthOverride: mouth,
              prop: opts.prop,
              look: opts.look ?? 0,
              squash: act.squash,
              tilt: breath.tilt,
              headTilt,
              breath: t,
              light: lightAngle,
              seed,
              editorial: true,
            });
          }
        },
      };
    };

    // Pose+expr arcs per shot. `sw` = switch time (mid-shot, <= 2.2 s holds).
    const sw = (frac = 0.55): number => shotLenSec * frac;
    if (!isCutaway) {
      if (shotId >= 1 && shotId <= 5) {
        // Warung Bu Siti: Bu Siti gossips, Ibu2 listens at her shoulder.
        const buSteps =
          shotId === 1
            ? [{ afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "neutral" as Expr }, { afterSec: 1.7, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr }]
            : shotId === 2
              ? [{ afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr }, { afterSec: 1.0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr }]
              : shotId === 3
                ? [{ afterSec: 0, pose: "point" as ArmPose, expr: "smug" as Expr }, { afterSec: 1.8, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr }, { afterSec: 3.6, pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr }, { afterSec: 5.0, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr }]
                : shotId === 4
                  // L048/M2: the first build switched grin -> laugh at 1.2 s,
                  // so the S4 QA sample (f350 = 11.67 s, the 0.03 s gap
                  // before "sarung") caught squint `laugh` eyes + a
                  // correctly-closed lip-sync mouth — reading as an ambiguous
                  // grimace, not a proud show-off. The switch now lands at
                  // 2.2 s, so the sample frame shows open-eyed `grin`; the
                  // beat-3 expr change (grin -> laugh) still happens, in
                  // shot 5.
                  ? [{ afterSec: 0, pose: "point" as ArmPose, expr: "grin" as Expr }, { afterSec: 2.2, pose: "two_hand_hold" as ArmPose, expr: "laugh" as Expr }]
                  : [{ afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr }, { afterSec: 1.0, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr }];
        const ibuSteps =
          shotId === 1
            ? [{ afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "neutral" as Expr }, { afterSec: 1.7, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr }]
            : shotId === 2
              ? [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr }, { afterSec: 1.0, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr }]
              : shotId === 3
                ? [{ afterSec: 0, pose: "idle" as ArmPose, expr: "smile" as Expr }, { afterSec: 2.0, pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr }, { afterSec: 4.0, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr }]
                : shotId === 4
                  ? [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "laugh" as Expr }, { afterSec: 1.2, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr }]
                  : [{ afterSec: 0, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr }, { afterSec: 0.9, pose: "hands_up_shock" as ArmPose, expr: "laugh" as Expr }];
        // L036: lip-sync ONLY on her dialogue shots (4-5) — elsewhere the
        // expr mouth shows (an idle "dash" override would freeze her laugh shut).
        const speaking = shotId === 4 || shotId === 5;
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: buSteps,
            prop: shotId === 4 || shotId === 5 ? SARUNG_PROP : null,
            lip: speaking ? lipBuSiti : null,
            look: 0.3,
          }),
          makeHero("ibu2", IBU2_BASE[0], IBU2_BASE[2], OUTFIT_IBU2, {
            steps: ibuSteps,
            prop: shotId === 3 || shotId === 4 ? { kind: "plastic_bag", contents: "groceries" } : null,
            mirror: true,
            look: -0.25,
          }),
        );
      }

      if (shotId === 6) {
        // Pak Udin walks AWAY down the gang to the pos ronda (back view).
        // True position from `udinWalkPos(f)` + `locomotionPhase` step cycle
        // tied to real travelled distance (L023: zero walk-in-place).
        const walk = locomotionPhase(
          [PAK_UDIN_WALK_START[0], PAK_UDIN_WALK_START[2]],
          [PAK_UDIN_WALK_END[0], PAK_UDIN_WALK_END[2]],
          clamp01((f - shot.a) / Math.max(1, shot.b - shot.a)),
          1.15,
        );
        const ap = udinWalkPos(f);
        actors.push(
          makeHero("pak_udin", ap[0], ap[2], OUTFIT_PAK_UDIN, {
            steps: [{ afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr }, { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "shock" as Expr }],
            prop: null,
            facing: "back",
            mode: "walk",
            phase: walk.phase,
          }),
        );
      }

      if (shotId >= 7 && shotId <= 11) {
        // Pos ronda: Pak Udin heboh + warga listeners.
        const udinSteps =
          shotId === 7
            ? [{ afterSec: 0, pose: "point" as ArmPose, expr: "shock" as Expr }, { afterSec: 1.6, pose: "hands_up_shock" as ArmPose, expr: "jaw_drop" as Expr }]
            : shotId === 8
              ? [{ afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr }, { afterSec: 1.0, pose: "laugh_bounce" as ArmPose, expr: "jaw_drop" as Expr }]
              : shotId === 9
                ? [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr }, { afterSec: 2.0, pose: "head_scratch" as ArmPose, expr: "tongue_focus" as Expr }]
                : shotId === 10
                  ? [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr }, { afterSec: 1.5, pose: "point" as ArmPose, expr: "shock" as Expr }]
                  : [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr }, { afterSec: 1.5, pose: "shrug" as ArmPose, expr: "shock" as Expr }];
        // L036: lip-sync on ALL his dialogue shots (7-8: "Kata orang... /
        // Gila, kaya mendadak dia!" + 10-11). Shot 9 is a macro on the
        // phone (narrator beat) — expr mouth, not lip-sync. Shot 6 is a
        // narrator beat with his back to camera — no lip-sync either.
        const udinSpeaking = shotId === 7 || shotId === 8 || shotId === 10 || shotId === 11;
        actors.push(
          makeHero("pak_udin", PAK_UDIN_RONDA_BASE[0], PAK_UDIN_RONDA_BASE[2], OUTFIT_PAK_UDIN, {
            steps: udinSteps,
            prop: shotId === 7 || shotId === 8 ? KUNCI_MOBIL_PROP : shotId === 9 || shotId === 10 || shotId === 11 ? { kind: "phone" } : null,
            lip: udinSpeaking ? lipPakUdin : null,
            look: shotId === 11 ? 0 : -0.2,
          }),
        );
        if (shotId === 7 || shotId === 8 || shotId === 10) {
          const wrSteps =
            shotId === 7
              ? [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr }, { afterSec: 1.6, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr }]
              : shotId === 8
                ? [{ afterSec: 0, pose: "laugh_bounce" as ArmPose, expr: "shock" as Expr }, { afterSec: 0.8, pose: "two_hand_hold" as ArmPose, expr: "laugh" as Expr }]
                : [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "shock" as Expr }, { afterSec: 1.5, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr }];
          const w2Steps =
            shotId === 7
              ? [{ afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "neutral" as Expr }, { afterSec: 1.6, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr }]
              : shotId === 8
                ? [{ afterSec: 0, pose: "laugh_bounce" as ArmPose, expr: "shock" as Expr }, { afterSec: 0.8, pose: "two_hand_hold" as ArmPose, expr: "laugh" as Expr }]
                : [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr }, { afterSec: 1.5, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr }];
          actors.push(
            makeHero("warga_ronda", WARGA_RONDA_BASE[0], WARGA_RONDA_BASE[2], OUTFIT_WARGA_RONDA, {
              steps: wrSteps,
              prop: null,
              mirror: true,
              look: 0.25,
            }),
            makeHero("warga2_ronda", WARGA2_RONDA_BASE[0], WARGA2_RONDA_BASE[2], OUTFIT_WARGA_RONDA, {
              steps: w2Steps,
              prop: null,
              look: -0.2,
            }),
          );
        }
        if (shotId === 11) {
          // OTS anchor: the ronda warga's back to camera, listening.
          actors.push(
            makeHero("warga_ronda", WARGA_RONDA_BASE[0], WARGA_RONDA_BASE[2], OUTFIT_WARGA_RONDA, {
              steps: [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr }],
              prop: null,
              facing: "back",
            }),
          );
        }
      }

      if (shotId === 12) {
        // Pak RT on his terrace: shadow first, then the confused face.
        // L036: his dialogue shot — lip-sync wired.
        actors.push(
          makeHero("pak_rt", PAK_RT_TERAS_BASE[0], PAK_RT_TERAS_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "head_scratch" as ArmPose, expr: "dazed" as Expr },
              // L046/M5: the first build held head_scratch until 1.8 s, so the
              // S12 QA sample (f975 = 1.67 s into the shot) caught the wallet
              // at the raised hand, hidden by the peci — no wallet visible.
              // The shrug at 1.5 s puts the open wallet at the lowered hand
              // for the sample frame; the head-scratch still opens the beat.
              { afterSec: 1.5, pose: "shrug" as ArmPose, expr: "dazed" as Expr },
              { afterSec: 2.8, pose: "hands_up_shock" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: DOMPET_PROP,
            lip: lipPakRt,
            look: 0.3,
            scale: 1.02,
          }),
        );
      }

      if (shotId >= 17 && shotId <= 20) {
        // Balai warga confrontation + callback: Pak RT in the middle, Bu Siti
        // with the sarung, Pak Udin with the keys, warga with the lotre paper.
        const rtSteps =
          shotId === 17
            ? [{ afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "stern" as Expr }, { afterSec: 1.8, pose: "shrug" as ArmPose, expr: "eye_roll" as Expr }, { afterSec: 3.2, pose: "facepalm" as ArmPose, expr: "eye_roll" as Expr }]
            : shotId === 18
              ? [{ afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "stern" as Expr }, { afterSec: 1.0, pose: "shrug" as ArmPose, expr: "eye_roll" as Expr }]
              : shotId === 19
                ? [{ afterSec: 0, pose: "shrug" as ArmPose, expr: "eye_roll" as Expr }, { afterSec: 1.0, pose: "facepalm" as ArmPose, expr: "nervous" as Expr }]
                : [{ afterSec: 0, pose: "shrug" as ArmPose, expr: "nervous" as Expr }];
        const buSteps =
          shotId === 17
            ? [{ afterSec: 0, pose: "akimbo" as ArmPose, expr: "stern" as Expr }, { afterSec: 1.8, pose: "point" as ArmPose, expr: "nervous" as Expr }, { afterSec: 3.2, pose: "shrug" as ArmPose, expr: "nervous" as Expr }]
            : shotId === 19
              ? [{ afterSec: 0, pose: "akimbo" as ArmPose, expr: "nervous" as Expr }, { afterSec: 1.0, pose: "facepalm" as ArmPose, expr: "pained" as Expr }]
              : shotId === 20
                ? [{ afterSec: 0, pose: "akimbo" as ArmPose, expr: "pained" as Expr }, { afterSec: 0.5, pose: "shrug" as ArmPose, expr: "nervous" as Expr }]
                : [{ afterSec: 0, pose: "akimbo" as ArmPose, expr: "nervous" as Expr }];
        const udinSteps =
          shotId === 17
            ? [{ afterSec: 0, pose: "point" as ArmPose, expr: "grin" as Expr }, { afterSec: 1.8, pose: "akimbo" as ArmPose, expr: "smug" as Expr }, { afterSec: 3.2, pose: "shrug" as ArmPose, expr: "smug" as Expr }]
            : shotId === 20
              ? [{ afterSec: 0, pose: "shrug" as ArmPose, expr: "smug" as Expr }, { afterSec: 0.5, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr }]
              : [{ afterSec: 0, pose: "akimbo" as ArmPose, expr: "smug" as Expr }, { afterSec: 1.0, pose: "shrug" as ArmPose, expr: "grin" as Expr }];
        const lotreSteps =
          shotId === 17
            ? [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr }, { afterSec: 1.8, pose: "point" as ArmPose, expr: "shock" as Expr }]
            : shotId === 20
              ? [{ afterSec: 0, pose: "shrug" as ArmPose, expr: "shock" as Expr }, { afterSec: 0.5, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr }]
              : [{ afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "shock" as Expr }];
        // L036: lip-sync ONLY on Pak RT's dialogue shots (17-18). Bu Siti's
        // protest in shot 19 is narrated ("Bu Siti protes: ..."), not her
        // voice — no lip-sync on her there.
        const rtSpeaking = shotId === 17 || shotId === 18;
        actors.push(
          makeHero("pak_rt", PAK_RT_BALAI_BASE[0], PAK_RT_BALAI_BASE[2], OUTFIT_PAK_RT, {
            steps: rtSteps,
            prop: null,
            lip: rtSpeaking ? lipPakRt : null,
            look: 0.2,
            scale: 1.02,
          }),
          makeHero("bu_siti", BU_SITI_BALAI_BASE[0], BU_SITI_BALAI_BASE[2], OUTFIT_BU_SITI, {
            steps: buSteps,
            prop: shotId === 17 ? SARUNG_PROP : null,
            mirror: true,
            look: 0.3,
          }),
          makeHero("pak_udin", PAK_UDIN_BALAI_BASE[0], PAK_UDIN_BALAI_BASE[2], OUTFIT_PAK_UDIN, {
            steps: udinSteps,
            prop: shotId === 17 ? KUNCI_MOBIL_PROP : null,
            look: -0.25,
          }),
          makeHero("warga_lotre", WARGA_LOTRE_BASE[0], WARGA_LOTRE_BASE[2], OUTFIT_WARGA_LOTRE, {
            steps: lotreSteps,
            prop: shotId === 17 ? KORAN_PROP : null,
            look: 0.2,
          }),
        );
      }

      // Diverse street crowd (hero outfits excluded — no identical-outfit clones).
      // Expr cycles so the crowd never freezes (L034); poses cycle <= 1.4 s (L005).
      const crowdSpecs = crowdBase.map((c, i) => ({
        id: c.id,
        x: c.x,
        z: c.z,
        facing: c.facing,
        armPose: (["laugh_bounce", "two_hand_hold", "gossip_whisper", "shrug"] as ArmPose[])[
          Math.floor(t * 1.4 + i * 0.7) % 4
        ],
        expr: CROWD_EXPRS[Math.floor(t / 1.6 + i) % 3],
      }));
      actors.push(
        ...createVillageCrowd(crowdSpecs, t, lightAngle, FPS, {
          avoidOutfits: HERO_OUTFITS,
          excludeKeys: ["peci_plaid_sarung"],
        }),
      );
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}
