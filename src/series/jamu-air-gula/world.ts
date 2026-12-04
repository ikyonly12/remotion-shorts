// Jamu Air Gula Pak RT — World (v3.3).
// Kampung Pesisir Panggung x Morning Mist: jamu is sold at Warung Bu Siti
// on the plank road, Pak RT's stilt-house terrace, a queue snaking down the
// gang to a broken motorbike — plus the isolated 3D placebo-brain cutaway
// chamber (z = 140).
//
// L034 / L036 (ep07 root causes — fixed here from the FIRST build, not
// patched later): every on-screen hero/listener changes `expr` at least
// once per beat via `poseAtBeat` steps that CARRY `expr` (forwarded into
// `bodyFront`/`bodySide`, and included in the actor Pool `key`), and every
// speaking character is lip-synced via `lipSyncAt(t, WORDS, speaker)` —
// the cue passed as `mouthOverride` AND its mouth in the Pool `key`.
// Narrator is voice-only and exempt. `WORDS` is ESTIMATED until
// `voice/words.json` is replaced with real timings (see `story.ts`); the
// wiring below is already live, so lip-sync activates the moment real words
// arrive with no world change.
//
// Ep08 lessons applied from the FIRST build (not the fix round):
// D2 — cutaway belt text FrontSide + opaque + tex.repeat.x = -1 (see
//   `src/core/placeboCutaway.ts`); D7 — NO over-shoulder shots anywhere,
//   queue dialogue uses twoShotDialogue; D3 — cutaway cameras frame a
//   SLICE (see `story.ts` 16-18); D5 — queue heroes >= 0.8 m lateral;
//   D6 — jamu glass + bottles framed whole with margin (shots 2, 5, 13, 14);
//   M1 — LEVINE 1978 + value labels centred with edge margin; M4 — no big
//   bare white walls (sideDetail "both" + dressed vista house).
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
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { createJamuBottleRig, createJamuEtalase, createJamuGlassRig, createSugarPourRig } from "../../core/jamuProps";
import { createPlaceboBrainRig } from "../../core/placeboCutaway";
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
import { createMotorbikeRig } from "../../core/vehicles";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { createStreetClutterCluster } from "../../core/dressing";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import {
  BU_SITI_BASE,
  BU_SITI_GANG_BASE,
  BU_SITI_TERAS_BASE,
  BU_SITI_WARUNG_BASE,
  CUTAWAY_ORIGIN,
  JAMU_BOTTLE_TERAS_POS,
  JAMU_GLASS_POS,
  JAMU_GLASS_WARUNG_POS,
  JAMU_TABLE_POS,
  MOTOR_POS,
  PAK_RT_GANG_BASE,
  PAK_RT_TERAS_BASE,
  PAK_RT_WALK_END,
  PAK_RT_WALK_START,
  PAK_RT_WARUNG_BASE,
  PAK_UDIN_BASE,
  STORY_BEATS,
  WARGA_ANTRE_BASE,
  WARGA_LEGA2_BASE,
  WARGA_LEGA_BASE,
} from "./breakdown";
import { KICKS, SHOT_BEATS, SHOTS, WORDS, cameraFor, rtWalkPos } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — the channel's recurring cast (same Bu Siti / Pak RT /
// Pak Udin as the shipped episodes); the crowd generator is fed these via
// `avoidOutfits` so no villager clones a hero. Narrator has no body.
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

const OUTFIT_WARGA_ANTRE: Outfit = {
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

const OUTFIT_WARGA_LEGA: Outfit = {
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

const OUTFIT_WARGA_LEGA2: Outfit = {
  jacket: "#7a6a3e",
  pants: "#2e2a26",
  boots: "#2a231f",
  skin: "#e6b896",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#7a6a3e",
  build: "adult",
};

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_BU_SITI,
  OUTFIT_PAK_RT,
  OUTFIT_PAK_UDIN,
  OUTFIT_WARGA_ANTRE,
  OUTFIT_WARGA_LEGA,
  OUTFIT_WARGA_LEGA2,
];

// ---------------------------------------------------------------------------
// 2D-welded handheld props (L019 + L046): the jamu glass, teko, sugar bag
// and jerrycan have no built-in `HeldProp` kind, so they are drawn as
// `custom` props welded to the wrist — never a 3D socket prop. Hero props
// are drawn ~2x the first-guess size so they read at MCU/two-shot distance.
// ---------------------------------------------------------------------------
const GELAS_JAMU_PROP: HeldProp = {
  // L046/D6: a jamu glass must read at MCU/two-shot distance — 34u wide,
  // yellow liquid + darker turmeric sediment at the bottom.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 17 * u, hy - 26 * u], [hx + 17 * u, hy - 26 * u], [hx + 13 * u, hy + 26 * u], [hx - 13 * u, hy + 26 * u]],
      "#dfeaf2",
      2 * u,
    );
    p.poly(
      [[hx - 14 * u, hy - 18 * u], [hx + 14 * u, hy - 18 * u], [hx + 11 * u, hy + 22 * u], [hx - 11 * u, hy + 22 * u]],
      "#e9b10f",
      1 * u,
    );
    p.poly(
      [[hx - 12 * u, hy + 12 * u], [hx + 12 * u, hy + 12 * u], [hx + 11 * u, hy + 22 * u], [hx - 11 * u, hy + 22 * u]],
      "#b97a08",
      1 * u,
    );
    p.stroke([[hx - 17 * u, hy - 26 * u], [hx + 17 * u, hy - 26 * u]], 2 * u, "#8a97a6");
  },
};

const GELAS_KOSONG_PROP: HeldProp = {
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 17 * u, hy - 26 * u], [hx + 17 * u, hy - 26 * u], [hx + 13 * u, hy + 26 * u], [hx - 13 * u, hy + 26 * u]],
      "#dfeaf2",
      2 * u,
    );
    p.stroke([[hx - 17 * u, hy - 26 * u], [hx + 17 * u, hy - 26 * u]], 2 * u, "#8a97a6");
    p.dot(hx - 6 * u, hy + 18 * u, 2.5 * u, "#e9b10f");
  },
};

const TEKO_PROP: HeldProp = {
  // Small teapot tilted forward, pouring a thin stream into the glass below.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.arc(hx, hy, 20 * u, 20 * u, 0, 360, 2 * u);
    p.poly(
      [[hx + 8 * u, hy - 8 * u], [hx + 30 * u, hy + 6 * u], [hx + 24 * u, hy + 12 * u], [hx + 4 * u, hy + 2 * u]],
      "#8a5a3a",
      2 * u,
    );
    p.stroke([[hx + 28 * u, hy + 8 * u], [hx + 30 * u, hy + 34 * u]], 3.4 * u, "#e9b10f");
    p.stroke([[hx + 32 * u, hy + 10 * u], [hx + 34 * u, hy + 34 * u]], 2.2 * u, "#f2c531");
    p.dot(hx + 30 * u, hy + 40 * u, 3.2 * u, "#e9b10f");
    p.dot(hx + 35 * u, hy + 38 * u, 2.2 * u, "#f2c531");
    p.arc(hx - 18 * u, hy - 6 * u, 8 * u, 8 * u, 0, 360, 2 * u);
  },
};

const KANTONG_GULA_PROP: HeldProp = {
  // Canvas sugar bag, tied at the top, tilted to pour.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 20 * u, hy - 6 * u], [hx + 20 * u, hy - 6 * u], [hx + 14 * u, hy + 26 * u], [hx - 14 * u, hy + 26 * u]],
      "#e8ddc0",
      2 * u,
    );
    p.poly(
      [[hx - 8 * u, hy - 22 * u], [hx + 8 * u, hy - 22 * u], [hx + 5 * u, hy - 6 * u], [hx - 5 * u, hy - 6 * u]],
      "#a8875a",
      1.5 * u,
    );
    p.stroke([[hx - 20 * u, hy + 8 * u], [hx + 20 * u, hy + 8 * u]], 1.6 * u, "#a8875a");
    p.stroke([[hx + 12 * u, hy + 26 * u], [hx + 16 * u, hy + 44 * u]], 2.2 * u, "#f6f2e8");
  },
};

const JERIKEN_PROP: HeldProp = {
  // Yellow plastic jerrycan (the queue's "bawa jeriken" prop).
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 16 * u, hy - 22 * u], [hx + 16 * u, hy - 22 * u], [hx + 16 * u, hy + 22 * u], [hx - 16 * u, hy + 22 * u]],
      "#d9a92e",
      2 * u,
    );
    p.poly(
      [[hx - 8 * u, hy - 30 * u], [hx + 8 * u, hy - 30 * u], [hx + 8 * u, hy - 20 * u], [hx - 8 * u, hy - 20 * u]],
      "#8a6a1a",
      1.5 * u,
    );
    p.stroke([[hx - 10 * u, hy - 12 * u], [hx + 10 * u, hy - 12 * u]], 2 * u, "#8a6a1a");
    p.stroke([[hx - 10 * u, hy + 12 * u], [hx + 10 * u, hy + 12 * u]], 2 * u, "#8a6a1a");
  },
};

// ---------------------------------------------------------------------------
// Asset loading (CC0: morning HDRI + night HDRI for the chamber)
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitJamuAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        morning: "pbr/hdri/kiara_3_morning_1k.hdr",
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
        woodentable_01: CC0_MODELS.woodentable_01,
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ---------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------
export function createJamuWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "jamu_air_gula_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "jm_hor",
      biome: "coastal_bay",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
    }),
  );

  // 1. Kampung Pesisir Panggung plank street (3.7 m carriageway) with
  //    reserved hero lot for Warung Jamu Bu Siti. L033/L035:
  //    `sideDetail: "both"` dresses every house side the cameras can see
  //    (down-the-gang shots), so no bare plaster side wall ever fills a frame.
  const street = createVillageStreet({
    key: "jm_jalan",
    archetype: "kampung_pesisir_panggung",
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

  // Overhead cables anchored eave-to-eave (facades at |x| = 4.0), never mid-air.
  createCatenaryCable(root, [-3.95, 4.6, -8.0], [3.95, 4.55, -9.0], { sag: 0.34, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-3.95, 4.7, -14.5], [3.95, 4.65, -16.0], { sag: 0.38, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-3.95, 4.6, -19.5], [3.95, 4.6, -21.0], { sag: 0.35, color: "#1d2229", radius: 0.014 });

  // Swaying laundry strung facade-to-facade above the plank road.
  const laundry = createSwayingLaundry({
    key: "jm_laundry",
    from: [-3.95, 4.0, -10.2],
    to: [3.95, 3.95, -10.6],
  });
  root.add(laundry.group);

  // R1 FIX (m3): a second laundry line across the street-end vista house
  // (z=-24, y~3.9) dresses its wide pale upper facade in the queue shots
  // (S10 crane / S11 two-shot), where the bare 2F wall filled the top of
  // the frame. It hangs above every hero head (look y <= 1.5) and clears
  // all sightlines.
  const laundry2 = createSwayingLaundry({
    key: "jm_laundry2",
    from: [-3.9, 3.9, -24.0],
    to: [3.9, 3.85, -24.4],
  });
  root.add(laundry2.group);

  // Orange kampung cat lounging on the warung terrace edge (surprise device).
  const cat = createKampungCat({ key: "jm_cat", furCol: "#c47131" });
  cat.group.position.set(3.3, 0, -2.2);
  cat.group.rotation.y = -2.2;
  root.add(cat.group);

  // 2. Hero Warung Jamu Bu Siti on the reserved right roadside lot.
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "jm_warung",
    assets,
    title: "WARUNG JAMU BU SITI",
    subtitle: "JAMU KUNYIT • BERAS KENCUR",
    signStyle: "spanduk_warung",
    roofCol: "#965844",
  });
  warung.group.position.set(...lot.pos);
  warung.group.rotation.y = lot.rotY;
  // Jamu bottle etalase on the counter (local coords: counter top y=1.08).
  const etalase = createJamuEtalase({ key: "jm_etalase", count: 4 });
  etalase.group.position.set(-0.1, 1.08, 0.62);
  warung.group.add(etalase.group);
  // Sugar-pour rig on the counter (local (0.3, 1.08, 0.38) -> world
  // (4.82, 1.08, -3.7); bottle mouth ≈ SUGAR_POUR_POS). Shot 14 macro subject.
  const sugarPour = createSugarPourRig({ key: "jm_gula" });
  sugarPour.group.position.set(0.3, 1.08, 0.38);
  warung.group.add(sugarPour.group);
  root.add(warung.group);

  // Standalone 3D jamu glass on the warung bench (shot 2 pour target).
  const glassWarung = createJamuGlassRig({ key: "jm_gw" });
  glassWarung.group.position.set(JAMU_GLASS_WARUNG_POS[0], 0.54, JAMU_GLASS_WARUNG_POS[2]);
  root.add(glassWarung.group);

  // 3. Teras Pak RT: wooden table with the standalone 3D jamu glass
  // (shot 5 macro subject) + a jamu bottle beside it. The table is a CC0
  // model (0.72 m tall); glass centre 0.80 m, bottle centre 0.89 m.
  root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [JAMU_TABLE_POS[0], 0, JAMU_TABLE_POS[2]], targetHeight: 0.72, rotY: 0.4 }));
  const glassTeras = createJamuGlassRig({ key: "jm_gt" });
  glassTeras.group.position.set(JAMU_GLASS_POS[0], 0.72, JAMU_GLASS_POS[2]);
  root.add(glassTeras.group);
  const bottleTeras = createJamuBottleRig({ key: "jm_bt", label1: "JAMU", label2: "KUNYIT ASLI" });
  bottleTeras.group.position.set(JAMU_BOTTLE_TERAS_POS[0], 0.72, JAMU_BOTTLE_TERAS_POS[2]);
  bottleTeras.group.rotation.y = 0.5;
  root.add(bottleTeras.group);

  // 4. Antrean signpost (papan_kayu_cat) + broken motorbike rig at the
  //    queue end. The bike is a sculpted rig (L003) — never raw boxes —
  //    parked diagonally so its front wheel reads in the shot-12 frame.
  const antreSign = createPBRSignPost("jm_antre", ["ANTRE JAMU", "RT 05 • SEHAT ALAMI"], {
    w: 1.3,
    h: 0.62,
    postH: 1.5,
    bg: "#5c3f28",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 40,
  });
  antreSign.position.set(-2.7, 0, -19.0);
  antreSign.rotation.y = 0.4;
  root.add(antreSign);
  const motor = createMotorbikeRig({ key: "jm_motor", bodyCol: "#a8382c", plateText: "B 4712 KPG" });
  motor.group.position.set(MOTOR_POS[0], 0, MOTOR_POS[2]);
  motor.group.rotation.y = 0.6;
  root.add(motor.group);

  // 5. Two-storey balcony house closing the street-end vista behind the
  //    queue (L004: the 2F building type; dressed front faces +z toward the
  //    gang cameras, never empty fog). Written as separate position/rotation
  //    statements so qa_occlusion's parseStandaloneBuildings picks it up.
  const vistaHouse = createModularBuilding({
    key: "jm_vista",
    kind: "house_2f_balkon",
    assets,
    seed: 777,
    wallCol: "#dfd0b4",
    accentCol: "#2d6a80",
    roofCol: "#5c7584",
    posterLines: ["RT 05", "KAMPUNG PESISIR"],
    sideDetail: "both",
  });
  vistaHouse.position.set(0, 0, -27);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 6. CC0 dressing — all grounded or explicitly mounted.
  const clutter = createStreetClutterCluster("jm_clut", assets);
  clutter.position.set(2.6, 0, -12.5);
  root.add(clutter);

  root.add(placeCC0Model(assets.glbs.utility_box_01, { pos: [-2.2, 0, -3.4], targetHeight: 1.2, rotY: Math.PI / 2 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -8.8], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -17.4], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [2.55, 0, -1.2], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-3.3, 0, -10.6], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [-2.15, 0, -12.8], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [-3.3, 0, -12.0], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.street_lamp_02, { pos: [-2.45, 0, -16.2], targetHeight: 3.4, rotY: 0.3 }));

  // 7. Isolated 3D placebo-brain cutaway chamber (z = 140).
  const cutawayRig = createPlaceboBrainRig({ key: "jm_cut" });
  cutawayRig.group.position.set(...CUTAWAY_ORIGIN);
  root.add(cutawayRig.group);

  // Morning mist + sunlit dust drifting across the plank road (L020: bright
  // warm morning, never grey), plus thin steam over the two jamu glasses.
  const atmo = createMoodAtmosphere(
    root,
    { x: [-5, 5], y: [0.4, 4.0], z: [-26, 2] },
    [
      { kind: "ground_mist", count: 34, color: "#cfdbe0", opacity: 0.24, size: 2.8, speed: 0.16, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 110, color: "#ffe4ad", opacity: 0.62, size: 0.085, speed: 0.26, minY: 0.4, maxY: 3.6 },
    ],
    { minCamDist: 1.8 },
  );
  const steamTeras = createMoodAtmosphere(
    root,
    { x: [-2.9, -1.8], y: [0.8, 1.5], z: [-10.8, -9.7] },
    [{ kind: "steam", count: 10, color: "#ffffff", opacity: 0.16, size: 0.16, speed: 0.3, minY: 0.85, maxY: 1.45 }],
    { minCamDist: 1.8, steamOrigin: [JAMU_GLASS_POS[0], JAMU_GLASS_POS[1], JAMU_GLASS_POS[2]] },
  );
  const steamWarung = createMoodAtmosphere(
    root,
    { x: [3.1, 4.2], y: [0.6, 1.3], z: [-4.0, -3.0] },
    [{ kind: "steam", count: 10, color: "#ffffff", opacity: 0.16, size: 0.16, speed: 0.3, minY: 0.62, maxY: 1.25 }],
    { minCamDist: 1.8, steamOrigin: [JAMU_GLASS_WARUNG_POS[0], JAMU_GLASS_WARUNG_POS[1], JAMU_GLASS_WARUNG_POS[2]] },
  );

  // Queue crowd (staged only in shots 10-11): ember + jeriken villagers.
  // D5: every queue member keeps >= 0.8 m lateral from the hero in front.
  // O2: the gate tests these cards against EVERY shot's sightlines, so no
  // member may stand on the shot-7 walk path (q1 was at [-0.7,-13.6] —
  // exactly where Pak RT walks) or on the shot-12 edge rays (q4 was at
  // [0.9,-20.2], on the -0.7 m edge ray to Pak Udin).
  const queueBase: Array<{
    id: string; x: number; z: number; armPose: ArmPose; facing: "front" | "back" | "side"; prop: HeldProp;
  }> = [
    { id: "q1", x: 1.9, z: -13.8, armPose: "two_hand_hold", facing: "front", prop: { kind: "bucket", wood: true, water: false } },
    // R1 FIX (m3): q2 (denim/blue) sat at ndc_x 0.33 in S11, 0.08 left of
    // the front-warga hero's head — ~70% hidden behind him. Moved east to
    // (2.1,-18.0) so he reads whole at the queue's right edge (ndc 0.83).
    { id: "q2", x: 2.1, z: -18.0, armPose: "two_hand_hold", facing: "front", prop: JERIKEN_PROP },
    { id: "q3", x: -0.9, z: -18.8, armPose: "two_hand_hold", facing: "front", prop: { kind: "bucket", wood: true, water: false } },
    // R1 FIX (m3): q4 sat at ndc_x -0.19 in S11, 0.15 right of Pak RT's
    // head — half hidden behind him. Moved west to (-1.6,-20.6), clear of
    // both hero sightlines and >= 1.3 m from q3/q5.
    { id: "q4", x: -1.6, z: -20.6, armPose: "two_hand_hold", facing: "front", prop: JERIKEN_PROP },
    { id: "q5", x: -0.7, z: -21.6, armPose: "two_hand_hold", facing: "front", prop: { kind: "plastic_bag", contents: "groceries" } },
  ];
  const QUEUE_EXPRS: Expr[] = ["neutral", "grin", "laugh"];

  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    // Shot 15 is the street bridge inside cutaway beat 9 — cutaway state is
    // per-SHOT here, not per-beat (shots 16-18 only).
    const isCutaway = shotId >= 16 && shotId <= 18;
    const light: LightKey = isCutaway ? "night" : "day";
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const shotStartSec = shot.a / FPS;
    const shotLenSec = Math.max(0.5, (shot.b - shot.a) / FPS);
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
          sun: { ...mood.profile.sun, intensity: 2.2, color: "#ffe3b0" },
          hemi: { ...mood.profile.hemi, intensity: 0.5 },
          scatter: { ...mood.profile.scatter, sunGlowCol: "#ffb56b", sunGlowStr: 0.32 },
        };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isCutaway ? "night" : "morning",
      hdriTex: isCutaway ? assets.hdris.night : assets.hdris.morning,
      profileOverride,
      sunMode: "world",
      sunAz: -18,
      sunEl: 16,
      godRaysOpacity: isCutaway ? 0 : 0.16,
      sunFlareOpacity: isCutaway ? 0.08 : 0.25,
      // L037: world-anchored god-rays on moving morning cameras + subtle shimmer.
      godRaysAnchor: "world",
      godRaysShimmer: 0.2,
      godRaysTime: t,
      hideClouds: isCutaway,
    });

    cutawayRig.update(t);
    laundry.update(t);
    laundry2.update(t);
    cat.update(t);
    atmo.update(t, cam.position);
    steamTeras.update(t, cam.position);
    steamWarung.update(t, cam.position);

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt).
    // WORDS is ESTIMATED until voice/words.json lands — the calls below are
    // already live, so the mouth starts moving the moment real words arrive.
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
        mode?: "walk" | "run" | "stand" | "sit";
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
              mode: opts.mode ?? "stand",
            });
          }
        },
      };
    };

    // Pose+expr arcs per shot. `sw` = switch time (mid-shot, <= 2.2 s holds).
    const sw = (frac = 0.55): number => shotLenSec * frac;
    if (!isCutaway) {
      if (shotId === 1) {
        // Warung establish: Bu Siti at the stall, Pak RT sipping his jamu.
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr },
            ],
            prop: null,
            look: 0.3,
          }),
          makeHero("pak_rt", PAK_RT_WARUNG_BASE[0], PAK_RT_WARUNG_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "relief" as Expr },
            ],
            prop: GELAS_JAMU_PROP,
            look: -0.2,
            scale: 1.02,
          }),
        );
      }

      if (shotId === 2) {
        // Bu Siti pours from the teko into the glass on the bench (narrator
        // beat — no lip-sync; the expr mouth shows).
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "lean_work" as ArmPose, expr: "smug" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: TEKO_PROP,
            look: 0.3,
          }),
        );
      }

      if (shotId === 3 || shotId === 4) {
        // Teras: Pak RT clutching his waist, Bu Siti arriving with the tray.
        const rtSteps =
          shotId === 3
            ? [
                { afterSec: 0, pose: "akimbo" as ArmPose, expr: "dazed" as Expr },
                { afterSec: 1.8, pose: "head_scratch" as ArmPose, expr: "pained" as Expr },
              ]
            : [
                { afterSec: 0, pose: "head_scratch" as ArmPose, expr: "dazed" as Expr },
                { afterSec: 1.4, pose: "shrug" as ArmPose, expr: "pained" as Expr },
              ];
        const buSteps =
          shotId === 3
            ? [
                { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
                { afterSec: 1.8, pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr },
              ]
            : [
                { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
                { afterSec: 1.0, pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr },
              ];
        actors.push(
          makeHero("pak_rt", PAK_RT_TERAS_BASE[0], PAK_RT_TERAS_BASE[2], OUTFIT_PAK_RT, {
            steps: rtSteps,
            prop: null,
            look: 0.3,
            scale: 1.02,
          }),
          makeHero("bu_siti", BU_SITI_TERAS_BASE[0], BU_SITI_TERAS_BASE[2], OUTFIT_BU_SITI, {
            steps: buSteps,
            prop: { kind: "tray" },
            mirror: true,
            look: -0.25,
          }),
        );
      }

      if (shotId === 5) {
        // Macro on the standalone 3D glass — no actors staged (a macro aimed
        // at a card would frame the actor, not the prop — L041).
      }

      if (shotId === 6) {
        // Bu Siti offers the glass: "Sekali teguk, pegal langsung kabur!"
        // L036: her dialogue shot — lip-sync wired.
        actors.push(
          makeHero("bu_siti", BU_SITI_TERAS_BASE[0], BU_SITI_TERAS_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr },
            ],
            prop: GELAS_JAMU_PROP,
            lip: lipBuSiti,
            look: 0.3,
          }),
        );
      }

      if (shotId === 7) {
        // Pak RT GENUINELY WALKS from the terrace to the gang (back view).
        // True position from `rtWalkPos(f)` + `locomotionPhase` step cycle
        // tied to real travelled distance (L023: zero walk-in-place).
        const walk = locomotionPhase(
          [PAK_RT_WALK_START[0], PAK_RT_WALK_START[2]],
          [PAK_RT_WALK_END[0], PAK_RT_WALK_END[2]],
          clamp01((f - shot.a) / Math.max(1, shot.b - shot.a)),
          1.15,
        );
        const ap = rtWalkPos(f);
        actors.push(
          makeHero("pak_rt", ap[0], ap[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "dazed" as Expr },
              { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            facing: "back",
            mode: "walk",
            phase: walk.phase,
            scale: 1.02,
          }),
        );
      }

      if (shotId === 8 || shotId === 9) {
        // Pak RT's testimony: raises the empty glass, crash-zooms on
        // "Jamu Bu Siti memang sakti!" L036: both are dialogue shots.
        // L048: grin (eye-open) through the crash-zoom sample frames; the
        // scripted laugh lands at 2.2 s, after the u≈0.85 sample.
        const steps =
          shotId === 8
            ? [{ afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr }]
            : [
                { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr },
                { afterSec: 2.2, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
              ];
        actors.push(
          makeHero("pak_rt", PAK_RT_GANG_BASE[0], PAK_RT_GANG_BASE[2], OUTFIT_PAK_RT, {
            steps,
            prop: GELAS_KOSONG_PROP,
            lip: lipPakRt,
            look: 0.2,
            scale: 1.02,
          }),
        );
      }

      if (shotId === 10 || shotId === 11) {
        // The queue: Pak RT directs from the front, the front warga nods.
        // L036: narrator beat — no lip-sync on anyone here.
        const rtSteps =
          shotId === 10
            ? [
                { afterSec: 0, pose: "point" as ArmPose, expr: "laugh" as Expr },
                { afterSec: 1.8, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
              ]
            : [
                { afterSec: 0, pose: "point" as ArmPose, expr: "smug" as Expr },
                { afterSec: 1.5, pose: "shrug" as ArmPose, expr: "grin" as Expr },
              ];
        const wrSteps =
          shotId === 10
            ? [
                { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
                { afterSec: 1.3, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr },
              ]
            : [
                { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
                { afterSec: 1.5, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
              ];
        actors.push(
          makeHero("pak_rt", PAK_RT_GANG_BASE[0], PAK_RT_GANG_BASE[2], OUTFIT_PAK_RT, {
            steps: rtSteps,
            prop: null,
            look: 0.2,
            scale: 1.02,
          }),
          makeHero("warga_antre", WARGA_ANTRE_BASE[0], WARGA_ANTRE_BASE[2], OUTFIT_WARGA_ANTRE, {
            steps: wrSteps,
            prop: shotId === 10 ? JERIKEN_PROP : null,
            mirror: true,
            look: -0.2,
          }),
        );
        // Queue crowd (hero outfits excluded — no identical-outfit clones).
        // Expr cycles every ~1.6 s so the crowd never freezes (L034).
        const crowdSpecs = queueBase.map((c, i) => ({
          id: c.id,
          x: c.x,
          z: c.z,
          facing: c.facing,
          armPose: (["two_hand_hold", "laugh_bounce", "gossip_whisper", "shrug"] as ArmPose[])[
            Math.floor(t * 1.4 + i * 0.7) % 4
          ],
          expr: QUEUE_EXPRS[Math.floor(t / 1.6 + i) % 3],
          prop: c.prop,
        }));
        actors.push(
          ...createVillageCrowd(crowdSpecs, t, lightAngle, FPS, {
            avoidOutfits: HERO_OUTFITS,
            excludeKeys: ["peci_plaid_sarung"],
          }),
        );
      }

      if (shotId === 12) {
        // Dutch gag: Pak Udin points at the broken motorbike, begging for
        // jamu for it. L036: his dialogue shot — lip-sync wired.
        actors.push(
          makeHero("pak_udin", PAK_UDIN_BASE[0], PAK_UDIN_BASE[2], OUTFIT_PAK_UDIN, {
            steps: [
              // R1 FIX (m2): "nervous" (small eyes + wave mouth, lip-synced)
              // read as a cheerful grin — "jamu buat motor mogok" sounded
              // happy, not pleading. "pained" (squeeze/lid eyes, teeth
              // mouth) reads worried/begging; the shock step at 2.0 s stays.
              { afterSec: 0, pose: "point" as ArmPose, expr: "pained" as Expr },
              { afterSec: 2.0, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
            ],
            prop: null,
            lip: lipPakUdin,
            look: -0.2,
          }),
          makeHero("bu_siti", BU_SITI_GANG_BASE[0], BU_SITI_GANG_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "shock" as Expr },
              { afterSec: 2.0, pose: "hands_up_shock" as ArmPose, expr: "jaw_drop" as Expr },
            ],
            prop: null,
            mirror: true,
            look: 0.25,
          }),
        );
        // The warga stifling a laugh behind them is a BACKGROUND villager,
        // not a staged hero: as a crowd card he cannot hide behind Pak Udin
        // on the O2-HERO gate (a hero at [0.7,-22.4] was 5/5 rays blocked).
        // R1 FIX (m2): w7 sat at (1.9,-23.0), exactly behind Bu Siti
        // (1.9,-22.8) on the S12 axis — invisible. Moved to (0.6,-23.2),
        // visible laughing left of Pak Udin (ndc_x -0.42).
        actors.push(
          ...createVillageCrowd(
            [{ id: "w7", x: 0.6, z: -23.2, facing: "front", armPose: "laugh_bounce", expr: "laugh" }],
            t,
            lightAngle,
            FPS,
            { avoidOutfits: HERO_OUTFITS, excludeKeys: ["peci_plaid_sarung"] },
          ),
        );
      }

      if (shotId === 13) {
        // Caught red-handed: Bu Siti pours sugar from the bag into the jamu
        // bottle behind the counter (narrator beat — no lip-sync; the expr
        // mouth shows, nervous -> pained).
        actors.push(
          makeHero("bu_siti", BU_SITI_WARUNG_BASE[0], BU_SITI_WARUNG_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "lean_work" as ArmPose, expr: "nervous" as Expr },
              { afterSec: 1.8, pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
            ],
            prop: KANTONG_GULA_PROP,
            look: -0.2,
          }),
        );
      }

      if (shotId === 14) {
        // Macro on the standalone 3D sugar-pour rig — no actors staged (L041).
      }

      if (shotId === 15) {
        // Street bridge: two villagers who drank the jamu smile with relief,
        // holding their now-comfortable waists.
        actors.push(
          makeHero("warga_lega", WARGA_LEGA_BASE[0], WARGA_LEGA_BASE[2], OUTFIT_WARGA_LEGA, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "relief" as Expr },
              { afterSec: 1.5, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            look: 0.25,
          }),
          makeHero("warga_lega2", WARGA_LEGA2_BASE[0], WARGA_LEGA2_BASE[2], OUTFIT_WARGA_LEGA2, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: 1.5, pose: "two_hand_hold" as ArmPose, expr: "relief" as Expr },
            ],
            prop: null,
            mirror: true,
            look: -0.2,
          }),
        );
      }

      if (shotId === 19) {
        // Honesty beat: Pak RT sits calm on the terrace, nodding seriously
        // as the narrator corrects the record. The jamu bottle rests on the
        // table beside him (world prop), no longer raised like a relic.
        // Mode "sit" + headHeight 1.05 in story.ts (seated head is lower).
        actors.push(
          makeHero("pak_rt", PAK_RT_TERAS_BASE[0], PAK_RT_TERAS_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: 2.0, pose: "idle" as ArmPose, expr: "stern" as Expr },
              { afterSec: 4.0, pose: "two_hand_hold" as ArmPose, expr: "stern" as Expr },
              { afterSec: 6.0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            look: 0.2,
            mode: "sit",
            scale: 1.02,
          }),
        );
      }

      if (shotId === 20) {
        // Callback: Pak RT holds his head, Bu Siti offers a glass with a
        // wry smile; he sips and relaxes as the crane lifts away.
        // L036: his dialogue shot — lip-sync wired.
        actors.push(
          makeHero("pak_rt", PAK_RT_WARUNG_BASE[0], PAK_RT_WARUNG_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "head_scratch" as ArmPose, expr: "pained" as Expr },
              { afterSec: 2.2, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
            scale: 1.02,
          }),
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
              { afterSec: 2.2, pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr },
            ],
            // She offers the glass; Pak RT is empty-handed while clutching
            // his head, then mimes the sip with both hands (wide crane shot).
            prop: GELAS_JAMU_PROP,
            mirror: true,
            look: -0.25,
          }),
        );
        // The warung is still busy behind them: a few background villagers.
        const bgSpecs = [
          { id: "w1", x: 0.5, z: -5.5, armPose: "gossip_whisper" as ArmPose, facing: "front" as const, expr: "grin" as Expr },
          { id: "w2", x: -0.8, z: -6.2, armPose: "two_hand_hold" as ArmPose, facing: "front" as const, expr: "laugh" as Expr },
          { id: "w3", x: 1.2, z: -6.8, armPose: "laugh_bounce" as ArmPose, facing: "front" as const, expr: "grin" as Expr },
        ];
        actors.push(
          ...createVillageCrowd(bgSpecs, t, lightAngle, FPS, {
            avoidOutfits: HERO_OUTFITS,
            excludeKeys: ["peci_plaid_sarung"],
          }),
        );
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}
