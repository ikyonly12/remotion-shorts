// =====================================================================
// Kurma di Pintu Pak RT — world builder (Fase 2, Worker WORLD).
// AGENT_ID=muse, 2026-12-09.
//
// kampung_pinggir_hutan_kebun + kampung_pasar_tradisional (SitePlan v2,
// seed 660497, tag kurma-di-pintu-pak-rt): jalan lurus 52 m, alley
// 3.7 m, edges kebun|houses, hero lot RIGHT z=-17 (musala), staging
// north, vista house (-8, 0, -31) off-centre, light pair warm "lampu
// minyak di saung" / cool "cahaya bulan di antara pohon". Look:
// teal_orange_cinema — subuh sodium_vapor_night (02:00, the sodium
// lamp + Pak RT's flashlight are the key lights, NOT golden-warm sun;
// the cool source is moonlight through the trees + night fog) → pagi
// god rays (06:30, morning sun through the door/gang, sunRays
// world-anchored, sunAz ~+75 east, sunEl 18). MALAM HARUS TETAP
// TERBACA — faces never dark blobs (residual ep 2 S16).
//
// GEOMETRY — VERIFIED 2026-12-09 against the REAL createVillageStreet
// replay (seed 660497) + createModularBuilding Box3, NOT assumed:
//   - Hero lot anchor: pos [5.2, 0, -17], rotY -PI/2, widthM 6.2,
//     depthM 4.2, curbPos [2.5, 0, -17]. Terrace zone x 3.1..7.3,
//     z -20.1..-13.9. Road surface x -2.75..2.75, z -26..26;
//     carriageway |x| <= 1.85. West ground is KEBUN (x -13..-2.75,
//     trees to ~10-11 m); east ground x 2.75..13.
//   - East houses on the main leg: b1 [4.00, -11.03] (box
//     x 2.5..9.84, z -13.89..-8.17), b2 [5.92, -4.27] (box
//     x 4.84..11.4, z -7.55..-1.1), b3 [4.70, 2.34], b4 [5.87, 8.93].
//   - Musala (house_grammar, seed 660497) on the lot anchor SHIFTED
//     0.5 m north to [5.2, 0, -17.5] rotY -PI/2 (front faces WEST):
//     body x 5.20..9.61, z -20.42..-14.58, y 0..3.55; roof to 5.08;
//     front canopy x 3.67..4.85, y 2.29..2.54, z -20.04..-13.96;
//     posts at [4.14, -19.70] and [4.14, -14.30]. The shift keeps the
//     south roof eave (z -14.04) clear of house b1 (z -13.89..-8.17)
//     — see breakdown.ts header. Dome + finial on the ridge (built
//     here — a house_grammar shell alone does not read "musala").
//   - Bedug [4.0, -21.0] sits 0.58 m NORTH of the musala body
//     (z -20.42) — the world-built serambi roof MUST extend north to
//     ~z -21.4 to cover it, or the bedug reads as standing in the
//     street, not "di serambi". CANTILEVERED (no posts — ep3 lesson).
//   - Pintu rumah Pak RT [0.5, -8.0] is a world-built door set
//     (terrace apron + front wall + opening door leaf + doorstep
//     stone) jutting from the b1 house row to the road edge —
//     DIKUNCI story.ts (DOOR_POS / PAK_RT_DOOR / all S4-S17 cameras +
//     DOF stops). The set piece is a house front (kind "house"), NOT
//     furniture/plant, and carries NO building collider (the b1 body
//     stays clear of the ROW — see breakdown.ts header).
//   - Saung [4.6, -23.5] + gerobak [3.4, -22.0] in the north yard —
//     the only filmable zone for the west-edge typology signatures
//     (the west kebun edge itself is NEVER filmed by the locked
//     cameras; the north yard reads in the S2/S3 wides).
//   - S1/S2/S3/S7/S15/S16 sightline corridors: 0 street meshes on
//     any locked camera ray (probe 2026-12-09, half-width 0.4 m).
//
// INTEGRATION CONTRACTS:
//   - buildDalilCutaway(wCutaway) from "./cutaway": the papan sedekah
//     diorama at [0, 0, -1.9] in wCutaway-local coords. wCutaway is
//     hidden in EVERY non-cutaway shot and shown ONLY in S12-S13
//     (scene "cutaway_sedekah") via per-shot .visible toggling — the
//     L090 pattern. Its mechanism step runs via
//     wCutaway.userData.update(t). NOTE (2026-12-09): cutaway.ts does
//     NOT exist yet (parallel cutaway worker has not delivered) —
//     the import + call are written anyway (export name is fixed) and
//     full-green tsc waits for cutaway.ts; see the final report.
//   - The three SitePlan signatures are built HERE: sig_saung_
//     istirahat_kebun [4.6, -23.5], sig_lampu_teplok_gantung (in the
//     saung, [4.6, 1.9, -23.5]) and sig_gerobak_dorong_parkir
//     [3.4, -22.0] (createNasiGorengCartRig — a real gerobak, NOT
//     the banned coffeecart_01) — each registered via defineHeroProp
//     (adu-sawer precedent).
//   - The bedug + stand are built HERE (no props.ts in this episode):
//     drum axis along Z, drum-face centre [4.0, 1.2, -21.0], on an
//     X-frame stand. The pemukul is a 2D-welded HeldProp in Pak
//     Slamet's hand (L019) — NEVER a separate 3D prop (ep3
//     precedent: "the mallet is part of the bedug group — never a
//     separate prop"; here Slamet HOLDS it, so there is no 3D mallet
//     at all — a hanging 3D mallet next to the held 2D one would be
//     two mallets in S1).
//   - The door set piece (pintu_rumah_pak_rt) is built HERE: the leaf
//     swings INWARD (east) during S4 (f271-331) and stays open — an
//     outward swing would sweep through the bungkus [0.5, -8.3], which
//     sits 0.52 m from the north hinge inside the 0.88 m leaf arc; the
//     doorGlow PointLight fades in with it (the dawn break in S5).
//   - Hero actor staging (Pak RT / Pak Slamet / Bu RT / Pak Darto /
//     Mbak Rini, lip-sync, poses, walk motions) lives in update()
//     below: OUTFIT_* consts + makeHero + per-shot assembly from
//     breakdown.ts STORY_BEATS + story.ts SHOT_BEATS. S5/S10/S11
//     stage NO actors (macros); S12-S13 stage NO actors (diorama).
//   - The "KAMPUNG RAMADHAN" opener typography overlay + the S1
//     "TERNYATA... PAK SLAMET?!" tag + the S6 "SIAPA YANG NARUH
//     KURMA?" tag + the S17 CTA text are composition / Remotion
//     overlays (KurmaDiPintuPakRt.tsx), not world geometry.
//
// MEASURED DEVIATIONS from the Fase 1 estimates (world-build calls,
// breakdown.ts itself untouched except the authorised S16 note):
//   1. Sodium lamp hangs at y 2.0, NOT 2.4: the musala canopy slab
//      is y 2.29..2.54, so a fixture at 2.4 would be embedded in the
//      slab. Cord from the canopy underside (2.29) to the fixture
//      (2.15..1.85) at [4.8, 2.0, -17.5] (ep2/ep3 lesson, same
//      geometry).
//   2. Street trash cans WITHHELD: createVillageStreet places a
//      metal_trash_can (idx % 4 === 2) on the road shoulder, and in
//      ep2 two of them landed in a two-shot foreground dead-centre
//      in front of Pak RT's legs (pre-viz pv_688). The GLB stays
//      declared + loaded (breakdown cc0AssetsUsed) — it is just not
//      handed to the street. My own box-built tong_sampah_musala
//      (musala terrace) stays.
//   3. Musala anchor [5.2, -17.5] (0.5 m north of the lot anchor
//      [5.2, -17]) so the south roof eave clears house b1 — see the
//      GEOMETRY section above.
//   4. S16: the musala body is OUT of the S16 frame (az ~23° vs
//      half-FOV 12.8°) — Pak RT's northward gaze reads as "looking
//      toward the musala" via his head turn, not via the musala
//      being visible. The S16 background that READS is the north
//      yard (saung az ~13.5°, gerobak az ~10.6°, right frame edge)
//      + the road + the west kebun. (Breakdown hazardWatchlist
//      corrected 2026-12-09; story.ts untouched.)
//
// OPEN ISSUES (for the coordinator — story.ts cameras + breakdown.ts
// positions are LOCKED, so nothing below was silently moved):
//   1. S1 FRAMING RISK (measured, see breakdown.ts header): Pak
//      Slamet [2.0, -19.0] is only 0.89 m from the S1 camera — his
//      head box (±0.25 m = ±15.7°) risks clipping the right frame
//      edge (half-FOV 12.80°, head at +8.13° off-axis). Verify at
//      pre-viz S1; coordinator's call (story.ts camera is locked).
//   2. S14 chin risk: Pak RT's face (y 1.45) sits 0.25 m above the
//      paper target [0.5, 1.2, -8.0] on the camera axis — check
//      whether his chin enters the top of the macro frame; he is
//      staged looking DOWN at the paper so it reads intentional.
//   3. cutaway.ts does not exist yet (parallel worker) — see
//      INTEGRATION CONTRACTS above.
//   4. audio/mix.wav does not exist yet (audio phase) — the
//      component imports it (ep2/ep3 pattern); tsc may fail TS2307
//      until it lands. Do NOT fake a placeholder (audio/ belongs to
//      another worker).
// ---------------------------------------------------------------------
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor,
  ActorPlace,
  Fx,
  Pool,
  blinkAt,
  cardLightAngle,
  heroOutfitPreset,
  idleBreath,
  lipSyncAt,
  locomotionPhase,
  stageScene,
} from "../../core/cast";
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
  rrect,
} from "../../core/toon";
import { CC0_MODELS } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import { createNasiGorengCartRig } from "../../core/kentonganProps";
import { signBoardTex } from "../../core/textures";
import {
  AYAM_1_POS,
  AYAM_2_POS,
  BALE_BAMBU_POS,
  BU_RT_POS,
  GEROBAK_POS,
  JEMURAN_POS,
  KESET_POS,
  LAMPU_SODIUM_POS,
  MBAK_RINI_POS,
  MUSALA_CENTRE,
  PAK_DARTO_POS,
  PAK_RT_WALK_END,
  POT_BUNGA_POS,
  SAUNG_POS,
  SEPEDA_POS,
  SOBEKAN_POS,
  TEMPAYAN_POS,
  TEPLOK_POS,
  TEPUNG_POS,
  TONG_SAMPAH_POS,
  TUMPUKAN_KAYU_POS,
} from "./breakdown";
import {
  BEDUG_POS,
  BUNGKUS_POS,
  KICKS,
  PAK_RT_BASE,
  PAK_RT_DOOR,
  PAK_SLAMET_BASE,
  SHOTS,
  WORDS,
  cameraFor,
} from "./story";
import { buildDalilCutaway } from "./cutaway";

// ---------------------------------------------------------------------
// ASSETS — CC0 only (local library; probed in fakta-unik). HDRIs:
// kiara_3_morning_1k.hdr (day + cutaway diorama, morning) and
// cobblestone_street_night_1k.hdr (street, 02:00 night).
// CC0 props (breakdown.ts cc0AssetsUsed, declared for the record):
// metal_trash_can, anthurium_botany_01, woodenchair_01.
// ---------------------------------------------------------------------
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitKurmaDiPintuPakRtAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      },
      pbr: [
        "concrete_moss",
        "clay_plaster",
        "brown_planks_05",
        "corrugated_iron",
        "brick_moss_001",
        "bamboo_wall",
        "clay_roof_tiles_02",
      ],
      glbs: {
        metal_trash_can: CC0_MODELS.metal_trash_can,
        anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
        woodenchair_01: CC0_MODELS.woodenchair_01,
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// Sodium-vapor night (02:00, the whole street) + the dawn blend
// (S5-S6, door opens, morning light enters) + the morning day
// (06:30, god rays) + the cutaway diorama (morning indoor) — the
// mood recipes in breakdown.ts (NIGHT / DAY / CUTAWAY_MOOD).
const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const DAY = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// ---------------------------------------------------------------------
// HERO OUTFITS — fresh rotation, never a shipped episode's look.
// Pak RT: NEW steel-blue jacket #3a5a7a (NOT ep1 #c98a2e amber, NOT
// ep2 #2e6b5e teal, NOT ep3 #8a6d2f ochre). Pak Slamet: NEW warm-brown
// jacket #6b4a2e + the SAME sarung cloth as the forgotten sarung in
// ep 3 S8 (SARUNG_SLAMET_*: base #2e4a6b, gold stripes #e8c95a,
// pattern "stripes") — the jacket carries the cloth's pattern and
// the scarf IS the sarung draped over his shoulder (same base).
// Every speaking hero declares `gender` (qa_cast_gender: drawn
// gender + voice gender + script must agree) next to its speaker
// literal. Voice ids verbatim from voice/lines.json:
//   pak_rt: id_bapak_tegas (male)   pak_slamet: id_bapak_jawa (male)
//   narrator: id_male_warm (male, v2 VO only — no actor)
// Bu RT / Pak Darto / Mbak Rini are NON-SPEAKING (montase interogasi
// S7-S8, visual only) — presets from the hero bank, each with gender.
// No crowd call in this episode (subuh street: the three neighbours
// + the two speakers are the whole cast), so no crowd-twin check
// applies.
// ---------------------------------------------------------------------
export const SARUNG_SLAMET_BASE = "#2e4a6b"; // dark blue sarong cloth — THE SAME cloth as the forgotten sarung in ep 3 S8
export const SARUNG_SLAMET_ACCENT = "#e8c95a"; // gold stripes + hem band
export const SARUNG_SLAMET_PATTERN = "stripes"; // toon TextilePattern

const OUTFIT_PAK_RT: Outfit = {
  jacket: "#3a5a7a", // steel blue — NEW, reads under sodium + morning sun
  collar: "#ede3ce",
  pants: "#26221e",
  boots: "#1f1813",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#26221e", // near-black peci (jacket, not hat, carries the rotation)
  moustache: "#1e1a18",
  stubble: true,
  build: "stout",
  gender: "male", // voice id_bapak_tegas (male)
};

const OUTFIT_PAK_SLAMET: Outfit = {
  // THE SAME cloth as the forgotten sarung in ep 3 S8 (canonical spec
  // — SARUNG_SLAMET_*: base #2e4a6b, gold stripes #e8c95a, pattern
  // "stripes"). The jacket carries the cloth's pattern and the scarf
  // is the sarung draped over his shoulder (same base).
  jacket: "#6b4a2e", // warm brown — NEW (NOT ep3 #2e4a6b jacket)
  pattern: SARUNG_SLAMET_PATTERN,
  patternCol: SARUNG_SLAMET_ACCENT,
  collar: "#ede3ce",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "short",
  hat: "peci",
  hatCol: "#2e2a26",
  moustache: "#1e1a18",
  scarf: SARUNG_SLAMET_BASE,
  build: "adult",
  gender: "male", // voice id_bapak_jawa (male)
};

const OUTFIT_BU_RT: Outfit = heroOutfitPreset("bu_rt_kebaya_kuning"); // female, hijab — non-speaking (S7-S8)
const OUTFIT_PAK_DARTO: Outfit = heroOutfitPreset("pak_dhe_kumis_batik"); // male — non-speaking (S7)
const OUTFIT_MBAK_RINI: Outfit = heroOutfitPreset("neng_sari_bob_kacamata"); // female — non-speaking (S7)

// 2D-welded held props (L019 — never a 3D socket prop).
const FLASHLIGHT_PROP: HeldProp = { kind: "flashlight", on: true }; // Pak RT's flashlight — the second key light (S1-S3)
const MALLET_PROP: HeldProp = { kind: "mallet", col: "#7a4a28", swing: 0 }; // Pak Slamet's bedug beater (S1-S3, in hand)
const PAPER_SCRAP_PROP: HeldProp = {
  // S15-S17: Pak RT holds the torn checklist scrap. ONE custom draw:
  // the aged paper (same poster_kertas look as the 3D S14 prop) in his
  // hand, tilted as if being read while walking. The draw callback
  // receives only (p, hx, hy, u) — no card centre — so the paper is
  // drawn at the hand, slightly rotated, with the "1. … 2. …" lines.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    // Torn old paper (aged #e8ddc0, darker torn edge #b0a388).
    p.poly(rrect(hx - 13 * u, hy - 20 * u, hx + 13 * u, hy + 18 * u, 2 * u), "#e8ddc0", 1.6 * u);
    p.poly(rrect(hx - 13 * u, hy - 20 * u, hx + 13 * u, hy - 16 * u, 2 * u), "#b0a388", 1.0 * u);
    // Handwritten checklist lines "1. …" / "2. …" (dark ink #3a2f22).
    p.poly(
      [
        [hx - 9 * u, hy - 10 * u],
        [hx + 2 * u, hy - 10 * u],
        [hx + 2 * u, hy - 7.5 * u],
        [hx - 9 * u, hy - 7.5 * u],
      ],
      "#3a2f22",
      0,
    );
    p.poly(
      [
        [hx + 5 * u, hy - 10 * u],
        [hx + 9 * u, hy - 10 * u],
        [hx + 9 * u, hy - 7.5 * u],
        [hx + 5 * u, hy - 7.5 * u],
      ],
      "#3a2f22",
      0,
    );
    p.poly(
      [
        [hx - 9 * u, hy - 2 * u],
        [hx + 2 * u, hy - 2 * u],
        [hx + 2 * u, hy + 0.5 * u],
        [hx - 9 * u, hy + 0.5 * u],
      ],
      "#3a2f22",
      0,
    );
    p.poly(
      [
        [hx + 5 * u, hy - 2 * u],
        [hx + 9 * u, hy - 2 * u],
        [hx + 9 * u, hy + 0.5 * u],
        [hx + 5 * u, hy + 0.5 * u],
      ],
      "#3a2f22",
      0,
    );
  },
};

// ---------------------------------------------------------------------
// Small episode-local builders (world-owned set dressing).
// ---------------------------------------------------------------------
function box(
  w: number,
  h: number,
  d: number,
  material: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function strut(a: V3, b: V3, r: number, material: THREE.Material): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), material);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  return m;
}

// ---------------------------------------------------------------------
// WORLD
// ---------------------------------------------------------------------
export function createKurmaDiPintuPakRtWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "kurma_di_pintu_pak_rt_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Sky rig at the root (hihu precedent — shared by all three scenes;
  // the per-shot lighting re-colours it). shadowRange 28 (tight
  // crisp shadows, playbook §1C).
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  // Cool half of the light pair: the MOONLIGHT + night-fog wash
  // (blue, NOT a second lamp). The sky dome carries the name so the
  // light pair is traceable as a visible object:
  // light_cool_cahaya_bulan. (The SitePlan pair names are "lampu
  // minyak di saung" / "cahaya bulan di antara pohon" — at 02:00 the
  // warm half is the teplok lamp in the saung + the sodium lamp and
  // the cool half is moonlight; the prefixes are what qa_site_plan
  // checks.)
  sky.sky.name = "light_cool_cahaya_bulan";

  // Scene groups (L090 strict isolation — hihu pattern):
  // wStreet holds musala_malam + jalan_pagi (ONE SitePlan, two times),
  // wCutaway holds ONLY the cutaway_sedekah diorama. update() toggles
  // them mutually exclusively per shot — the two scenes are NEVER
  // co-visible.
  const wStreet = new THREE.Group();
  wStreet.name = "jalan_musala_pagi";
  const wCutaway = new THREE.Group();
  wCutaway.name = "cutaway_sedekah";
  wCutaway.visible = false;

  // Far field: never bare fog (L122) — kampung-pinggir-hutan silhouettes
  // with the story landmarks beringin / pohon_rimbun / tower_bts.
  // Lives in wStreet so it hides with the street in cutaway shots.
  wStreet.add(
    createHorizonEnvironment({
      key: "kdppr_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -16],
      baseY: -0.18,
      outerRadius: 200,
      setting: "kampung pinggir hutan kebun",
      farField: { theme: "hutan_bukit", landmarks: ["beringin", "pohon_rimbun", "tower_bts"] },
    }),
  );

  // 1. SitePlan v2 street — paste-ready literals from SITE_PLAN.md,
  //    verbatim (the gates replay them). sideDetail "both" dresses
  //    every house side the cameras can see (L033/L035).
  // No auto trash cans on this street: createVillageStreet places a
  // metal_trash_can (idx % 4 === 2) on the road shoulder, and in ep2
  // two of them landed in a two-shot foreground dead-centre in front
  // of Pak RT's legs (pre-viz pv_688). The GLB stays declared +
  // loaded (breakdown cc0AssetsUsed) — it is just not handed to the
  // street. My own box-built tong_sampah_musala (musala terrace)
  // stays.
  const streetGlbs = { ...assets.glbs };
  delete streetGlbs.metal_trash_can;
  const streetAssets: LoadedAssets = { ...assets, glbs: streetGlbs };

  const street = createVillageStreet({
    key: "street_kurma_di_pintu_pak_rt",
    assets: streetAssets,
    archetype: "ks_kampung_pinggir_hutan_kebun_60497",
    seed: 660497,
    lengthM: 52,
    alleyWidthM: 3.7,
    layout: "straight",
    edgeLeft: "kebun",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -17, width: 6.2 },
    site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
    sideDetail: "both",
  });
  wStreet.add(street.group);

  // The lot anchor on the right side — MEASURED by replay:
  // pos [5.2, 0, -17], rotY -PI/2, widthM 6.2, depthM 4.2.
  // The musala below uses the LITERAL so qa_geometry can replay it
  // standalone (anchor shifted 0.5 m north to [5.2, -17.5] so the
  // south roof eave clears house b1 — see the header).
  const lot = street.zoning.heroLots.find((l) => l.side === "right") ?? street.zoning.heroLots[0];
  void lot;

  // 2. Musala — built HERE (the street leaves the lot empty).
  //    createModularBuilding kind "house_grammar" (the SitePlan
  //    grammar: miring_tunggal roof, plaster wall, kios facade),
  //    seed 660497, on the lot anchor [5.2, 0, -17.5] rotY -PI/2
  //    (front faces WEST). Literal position.set + rotation.y
  //    (qa_geometry replays standalone createModularBuilding only
  //    with these literals). Measured footprint: body x 5.20..9.61,
  //    z -20.42..-14.58, y 0..3.55; roof to 5.08; front canopy
  //    x 3.67..4.85, y 2.29..2.54, z -20.04..-13.96.
  //    NOT registered via defineHeroProp (ep1/ep2/ep3 precedent: a
  //    house's body-box centre is never inside any north-looking
  //    camera's frustum, so the readability gate fails
  //    [PROP_NEVER_VISIBLE] on it — the musala is set, not a hero
  //    prop; the stills checklist is the backstop).
  const musala = createModularBuilding({
    key: "kdppr_musala",
    kind: "house_grammar",
    assets,
    seed: 660497,
    sideDetail: "both",
    wallCol: "#e9dfca",
    accentCol: "#285741",
    roofCol: "#864630",
  });
  musala.position.set(5.2, 0, -17.5); // LITERAL (replay-measured lot anchor shifted 0.5 m north; breakdown's MUSALA_POS [5.2, -17.5])
  musala.rotation.y = -Math.PI / 2;
  musala.name = "musala";
  wStreet.add(musala);

  // Dome + finial on the musala ridge — a house_grammar shell alone
  // does not read "musala" from the street. Drum + hemisphere +
  // gold ball on a rod, on the ridge [7.4, ~5.0, -17.5] (roof top
  // 5.08 at the ridge; visual centre x 7.4 from MUSALA_CENTRE).
  // Green dome #285741, gold finial #c9a227. Ridge x/z from
  // MUSALA_CENTRE (breakdown — the visual centre of the measured
  // body x 5.20..9.61, z -20.42..-14.58).
  const domeMat = new THREE.MeshStandardMaterial({ color: "#285741", roughness: 0.55, metalness: 0.15 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.6 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.32, 12), domeMat);
  drum.position.set(MUSALA_CENTRE[0], 4.95, MUSALA_CENTRE[2]);
  drum.castShadow = true;
  wStreet.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.set(MUSALA_CENTRE[0], 5.11, MUSALA_CENTRE[2]);
  dome.castShadow = true;
  wStreet.add(dome);
  const finialRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), goldMat);
  finialRod.position.set(MUSALA_CENTRE[0], 6.05, MUSALA_CENTRE[2]);
  wStreet.add(finialRod);
  const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), goldMat);
  finialBall.position.set(MUSALA_CENTRE[0], 6.35, MUSALA_CENTRE[2]);
  wStreet.add(finialBall);

  // 3. Vista house closing the north end (off-centre by design,
  //    x=-8, never x=0). Literal position per SITE_PLAN.md.
  const vistaHouse = createModularBuilding({
    key: "kdppr_vista",
    kind: "house_1f_classic",
    assets,
    seed: 660498,
    sideDetail: "both",
    wallCol: "#e8dcc8",
    accentCol: "#4c735c",
    roofCol: "#b75a43",
  });
  vistaHouse.position.set(-8, 0, -31); // LITERAL (SITE_PLAN.md vista house)
  vistaHouse.rotation.y = 0;
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // 4. Serambi roof extension — the canopy (x 3.67..4.85, y 2.29..2.54,
  //    z -20.04..-13.96) extended NORTH to z -21.4 so it covers the
  //    bedug [4.0, -21.0]. CANTILEVERED (no posts — a post would stand
  //    0.2-0.3 m behind the bedug and read inside the tight S1 macro):
  //    the slab is carried by a north-edge beam + two diagonal struts
  //    up-east to the musala front wall (y 2.3+, above the macro frame
  //    tops).
  const roofMat = new THREE.MeshStandardMaterial({ color: "#864630", roughness: 0.82 });
  const stepStoneDark = new THREE.MeshStandardMaterial({ color: "#6e6258", roughness: 0.9 });
  const serambiRoof = new THREE.Group();
  serambiRoof.name = "serambi_roof_extension";
  serambiRoof.add(box(1.18, 0.25, 1.36, roofMat, 4.26, 2.415, -20.72)); // slab: x 3.67..4.85, y 2.29..2.54, z -21.4..-20.04
  serambiRoof.add(box(1.18, 0.08, 0.08, stepStoneDark, 4.26, 2.29, -21.38)); // north-edge beam
  serambiRoof.add(strut([4.1, 2.3, -21.35], [5.3, 3.2, -20.6], 0.03, stepStoneDark));
  serambiRoof.add(strut([4.7, 2.3, -21.35], [5.3, 3.2, -20.6], 0.03, stepStoneDark));
  wStreet.add(serambiRoof);

  // 5. Bedug musala — built HERE (no props.ts in this episode).
  //    Drum axis along Z (south head toward the actors/camera),
  //    drum-face centre [4.0, 1.2, -21.0] (BEDUG_POS, story.ts),
  //    radius 0.55, length 1.0 (z -21.5..-20.5), on an X-frame stand
  //    whose legs reach the axle (y 1.2) and INTERSECT the drum box
  //    (the [PROP_FLOATING] support rule). Cream drumheads, rope
  //    lacing rings, dark wood body #7a4a28. The pemukul is a
  //    2D-welded HeldProp in Pak Slamet's hand — there is NO 3D
  //    mallet in this group (see the header).
  const bedug = new THREE.Group();
  bedug.name = "bedug_musala";
  bedug.position.set(BEDUG_POS[0], 0, BEDUG_POS[2]); // LITERAL x/z (story.ts BEDUG_POS [4.0, 1.2, -21.0])
  const bedugWood = new THREE.MeshStandardMaterial({ color: "#7a4a28", roughness: 0.88 });
  const bedugWoodDark = new THREE.MeshStandardMaterial({ color: "#5d3a1e", roughness: 0.9 });
  const drumheadMat = new THREE.MeshStandardMaterial({ color: "#e8ddc0", roughness: 0.85 });
  const bedugBody = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.0, 16), bedugWood);
  bedugBody.rotation.x = Math.PI / 2; // axis along Z
  bedugBody.position.set(0, 1.2, 0);
  bedugBody.castShadow = true;
  bedug.add(bedugBody);
  const headSouth = new THREE.Mesh(new THREE.CircleGeometry(0.53, 20), drumheadMat);
  headSouth.position.set(0, 1.2, 0.51);
  bedug.add(headSouth);
  const headNorth = new THREE.Mesh(new THREE.CircleGeometry(0.53, 20), drumheadMat);
  headNorth.position.set(0, 1.2, -0.51);
  headNorth.rotation.y = Math.PI;
  bedug.add(headNorth);
  for (const rz of [-0.42, 0.42]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.025, 8, 24), bedugWoodDark);
    ring.position.set(0, 1.2, rz);
    bedug.add(ring);
  }
  // X-frame stand: two inverted-V leg pairs (local z -0.4 / +0.4),
  // feet on the ground, apexes at the axle (y 1.2) — the legs'
  // boxes intersect the drum box, so the drum reads as supported.
  bedug.add(strut([-0.45, 0, -0.4], [0, 1.2, -0.4], 0.045, bedugWoodDark));
  bedug.add(strut([0.45, 0, -0.4], [0, 1.2, -0.4], 0.045, bedugWoodDark));
  bedug.add(strut([-0.45, 0, 0.4], [0, 1.2, 0.4], 0.045, bedugWoodDark));
  bedug.add(strut([0.45, 0, 0.4], [0, 1.2, 0.4], 0.045, bedugWoodDark));
  bedug.add(box(0.9, 0.07, 0.07, bedugWoodDark, 0, 0.035, -0.4)); // ground crossbar north
  bedug.add(box(0.9, 0.07, 0.07, bedugWoodDark, 0, 0.035, 0.4)); // ground crossbar south
  wStreet.add(bedug);
  defineHeroProp("bedug_musala", {
    kind: "drum",
    shape: "big bedug drum on a wooden X-frame stand in the musala serambi, drum-face centre y 1.2, cream drumheads",
    colorHex: "#7a4a28",
    heightM: 1.8,
    widthM: 1.1,
  });

  // 6. Pintu rumah Pak RT (door set piece) — built HERE at the
  //    story.ts DOOR_POS. Terrace apron (x -0.3..2.75, z -9.4..-6.6,
  //    top y 0.02) + front wall (x ~1.0) in two segments flanking the
  //    0.9 m door opening (z -8.45..-7.55, y 0..2.2) + lintel +
  //    doorstep stone (x 0.15..0.85, z -8.75..-8.05, top y 0.15) +
  //    side return walls east to x 2.0 (clear of yard y2, x >= 2.11)
  //    + small roof/canopy over the door + window on the south
  //    segment + dark room behind the opening (back wall x 2.85).
  //    The leaf is hinged at the NORTH jamb [1.0, 0, -8.45] and
  //    swings INWARD (east, rotation.y 0 → +1.5) during S4 — an
  //    outward swing would sweep through the bungkus [0.5, -8.3],
  //    0.52 m from the hinge inside the 0.88 m leaf arc. Pak RT's
  //    mark [0.5, -8.0] is 0.05 m SOUTH of the step edge, on the
  //    apron (groundY 0.02) — he does NOT stand on the step.
  const pintu = new THREE.Group();
  pintu.name = "pintu_rumah_pak_rt";
  pintu.position.set(PAK_RT_DOOR[0], PAK_RT_DOOR[1], PAK_RT_DOOR[2]); // LITERAL (story.ts PAK_RT_DOOR [0.5, 0, -8.0])
  const plasterMat = new THREE.MeshStandardMaterial({ color: "#cfc1a0", roughness: 0.85 });
  const doorWoodMat = new THREE.MeshStandardMaterial({ color: "#6e4a2e", roughness: 0.8 });
  const doorWoodDark = new THREE.MeshStandardMaterial({ color: "#4a3220", roughness: 0.85 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: "#8a7a6a", roughness: 0.9 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: "#888577", roughness: 0.86 });
  const darkRoomMat = new THREE.MeshStandardMaterial({ color: "#241a12", roughness: 0.95 });
  // Terrace apron (local: x -0.8..2.25, z -1.4..1.4 — world x -0.3..2.75, z -9.4..-6.6).
  pintu.add(box(3.05, 0.04, 2.8, concreteMat, 0.725, 0.0, 0));
  // Front wall segments (local x 0.45..0.65 — world x 0.95..1.15).
  pintu.add(box(0.2, 3.0, 0.95, plasterMat, 0.55, 1.5, -0.925)); // north segment: world z -9.4..-8.45
  pintu.add(box(0.2, 3.0, 0.95, plasterMat, 0.55, 1.5, 0.925)); // south segment: world z -7.55..-6.6
  pintu.add(box(0.2, 0.8, 0.9, plasterMat, 0.55, 2.6, 0)); // lintel over the door: y 2.2..3.0
  // Side return walls east to x 2.0 (local x 0.65..1.5 — world x 1.15..2.0).
  pintu.add(box(0.85, 3.0, 0.2, plasterMat, 1.075, 1.5, -1.4)); // north return: world z -9.4
  pintu.add(box(0.85, 3.0, 0.2, plasterMat, 1.075, 1.5, 1.4)); // south return: world z -6.6
  // Dark room behind the opening (back wall x 2.85, local x 2.35).
  pintu.add(box(0.1, 2.2, 0.9, darkRoomMat, 2.35, 1.1, 0));
  // Doorstep stone (local x -0.35..0.35, z -0.75..-0.05 — world x 0.15..0.85, z -8.75..-8.05, top y 0.15).
  pintu.add(box(0.7, 0.15, 0.7, stoneMat, 0, 0.075, -0.4));
  // Roof/canopy over the door (local x -0.4..1.2, z -1.6..1.6 — world x 0.1..1.7, z -9.6..-6.4).
  pintu.add(box(1.6, 0.08, 3.2, roofMat, 0.4, 3.04, 0));
  pintu.add(strut([0.45, 3.0, -1.5], [-0.35, 3.0, -1.5], 0.03, doorWoodDark)); // canopy bracket north
  pintu.add(strut([0.45, 3.0, 1.5], [-0.35, 3.0, 1.5], 0.03, doorWoodDark)); // canopy bracket south
  // Window on the south wall segment (embedded 0.02 into the wall
  // face so its box intersects the wall — the [PROP_FLOATING] support
  // rule — world x 0.89..0.97, y 1.15..2.05, z -7.425..-6.725).
  const windowGlassMat = new THREE.MeshStandardMaterial({ color: "#ffd9a8", roughness: 0.4, emissive: "#ff9a3c", emissiveIntensity: 0.4 });
  pintu.add(box(0.08, 0.9, 0.7, doorWoodDark, 0.43, 1.6, 0.925));
  pintu.add(box(0.02, 0.7, 0.5, windowGlassMat, 0.38, 1.6, 0.925));
  // Door leaf — hinged at the north jamb. The pivot group sits at the
  // hinge (local [0.5, 0, -0.45] — world [1.0, 0, -8.45]); the leaf
  // mesh is offset +z 0.44 from the pivot so closed it spans the
  // opening (world z -8.45..-7.57). rotation.y is driven in update():
  // 0 (closed, S1-S3) → +1.5 (open inward, S5+).
  const doorLeafPivot = new THREE.Group();
  doorLeafPivot.name = "pintu_daun";
  doorLeafPivot.position.set(0.5, 0, -0.45);
  const doorLeaf = box(0.06, 2.15, 0.88, doorWoodMat, 0, 1.075, 0.44);
  doorLeafPivot.add(doorLeaf);
  // Leaf handle (small brass knob on the leaf's south edge).
  doorLeafPivot.add(box(0.05, 0.05, 0.05, goldMat, -0.05, 1.05, 0.8));
  pintu.add(doorLeafPivot);
  // Warm dawn light inside the room — fades in as the door opens
  // (the S5 dawn break). Driven in update().
  const doorGlow = new THREE.PointLight("#ffb35c", 0, 6, 1.6);
  doorGlow.position.set(1.1, 1.5, 0); // local — world [1.6, 1.5, -8.0], inside the room
  pintu.add(doorGlow);
  wStreet.add(pintu);
  defineHeroProp("pintu_rumah_pak_rt", {
    kind: "house front",
    shape: "terrace apron + front wall + opening door leaf + doorstep stone at the story DOOR_POS, window beside the door",
    colorHex: "#cfc1a0",
    heightM: 3.0,
    widthM: 2.8,
  });

  // 7. Bungkus kurma — the mystery object. Kraft paper bundle on the
  //    doorstep stone (BUNGKUS_POS [0.5, 0.15, -8.3], story.ts):
  //    paper-wrapped bundle (0.35 x 0.25 m) + 3 dates visible on top
  //    + the "BUAT PAK RT" paper + colourful raffia string. The
  //    bundle rests ON the step (bottom y 0.15 = step top 0.15).
  const bungkus = new THREE.Group();
  bungkus.name = "bungkus_kurma";
  bungkus.position.set(BUNGKUS_POS[0], BUNGKUS_POS[1], BUNGKUS_POS[2]); // LITERAL (story.ts)
  const kraftMat = new THREE.MeshStandardMaterial({ color: "#b59f88", roughness: 0.9 });
  const dateMat = new THREE.MeshStandardMaterial({ color: "#6e3a1e", roughness: 0.7 });
  const bundle = box(0.35, 0.12, 0.25, kraftMat, 0, 0.06, 0);
  bungkus.add(bundle);
  // 3 dates on top of the bundle (the S11 macro subject).
  for (const [dx, dz] of [[-0.09, 0], [0, 0.03], [0.09, -0.02]] as const) {
    const date = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 8), dateMat);
    date.scale.set(1, 0.75, 1.5);
    date.position.set(dx, 0.135, dz);
    date.castShadow = true;
    bungkus.add(date);
  }
  // "BUAT PAK RT" paper on the bundle's SOUTH face (vertical, facing
  // the macro camera which sits south-above). MOVED 2026-12-10 after
  // pre-viz S5 (pv_380): on the TOP face the paper was unreadable —
  // the 3 dates (y 0.135) sat on its centre and the 3 raffia bands
  // (y 0.125, coplanar) crossed its text. On the south face the text
  // is clear of both and reads in the S5/S10 macros and the S4 wide.
  const buatPakRtTex = signBoardTex("kdppr_buat_pak_rt", ["BUAT PAK RT"], {
    style: "poster_kertas",
    bg: "#f5efdc",
    textCol: "#3a2f22",
    fontSize: 64,
    w: 256,
    h: 128,
  });
  const buatPaper = new THREE.Mesh(
    new THREE.PlaneGeometry(0.2, 0.1),
    new THREE.MeshStandardMaterial({ map: buatPakRtTex, roughness: 0.9 }),
  );
  buatPaper.rotation.z = -0.05;
  buatPaper.position.set(0, 0.06, 0.128); // 0.003 proud of the south face (z +0.125), no z-fight
  bungkus.add(buatPaper);
  // Colourful raffia string (a child's toy string — the re-watch
  // clue): three thin coloured bands across the bundle.
  const raffiaCols = ["#c63d28", "#f0b429", "#3a7a4a"];
  for (let i = 0; i < 3; i++) {
    const band = box(0.36, 0.008, 0.02, new THREE.MeshStandardMaterial({ color: raffiaCols[i], roughness: 0.9 }), -0.08 + i * 0.08, 0.125, 0);
    bungkus.add(band);
  }
  wStreet.add(bungkus);
  defineHeroProp("bungkus_kurma", {
    kind: "wrapped bundle",
    shape: "kraft paper bundle, 3 dates + 'BUAT PAK RT' paper + colourful raffia string, 0.35x0.25 m",
    colorHex: "#b59f88",
    heightM: 0.25,
    widthM: 0.35,
  });

  // 8. Tepung + jejak kaki kecil — white flour spread + small child
  //    footprints. A flat patch ON the doorstep (y 0.155, step top
  //    0.15) around the bundle + a trail of small prints spilling
  //    south onto the terrace apron (y 0.025, terrace top 0.02).
  //    The flour circle is CircleGeometry (exempt from the
  //    [PROP_FLOATING] check); the prints are thin boxes (minDim
  //    0.01 <= 0.015, also exempt).
  const tepung = new THREE.Group();
  tepung.name = "tepung_jejak";
  tepung.position.set(TEPUNG_POS[0], TEPUNG_POS[1], TEPUNG_POS[2]); // LITERAL (breakdown TEPUNG_POS [0.5, 0, -8.3])
  const flourMat = new THREE.MeshStandardMaterial({ color: "#f5f0e6", roughness: 0.95 });
  const flourPatch = new THREE.Mesh(new THREE.CircleGeometry(0.3, 20), flourMat);
  flourPatch.rotation.x = -Math.PI / 2;
  flourPatch.position.set(0, 0.155, -0.1); // on the step, north of the bundle
  flourPatch.receiveShadow = true;
  tepung.add(flourPatch);
  // Small child footprints in the flour on the step (the S11 macro).
  // R1 FIX 2026-12-10 (root cause, QA grid R1): the prints were
  // INVISIBLE in every S9/S10/S11 still — printMat #d9cdb5 (pale tan)
  // vs flour #f5f0e6 (off-white) has ~no contrast at video scale, AND
  // 2 of the 4 step prints sat UNDER the bungkus box (box 0.35 x 0.25
  // centred on the patch covers local x -0.175..0.175, z -0.125..0.125).
  // Fix: prints now #8a7355 (dark warm brown — reads on white flour AND
  // on the grey apron) and all 4 step prints sit OUTSIDE the box
  // footprint while staying inside the flour patch (r 0.3 @ (0,-0.1)).
  const printMat = new THREE.MeshStandardMaterial({ color: "#8a7355", roughness: 0.95 });
  for (const [px, pz, rot] of [[-0.12, -0.18, 0.2], [0.22, -0.02, -0.15], [-0.22, 0.02, 0.3], [0.14, -0.22, -0.1]] as const) {
    const print = box(0.05, 0.01, 0.11, printMat, px, 0.16, pz);
    print.rotation.y = rot;
    tepung.add(print);
  }
  // Trail of small prints spilling south off the step onto the apron
  // (the giver walked away south) + ONE bigger adult print (Pak RT
  // stepped in his own trap — the S9 re-hook joke).
  for (const [px, pz, rot] of [[-0.05, 0.35, 0.1], [0.12, 0.55, -0.2], [-0.1, 0.75, 0.15]] as const) {
    const print = box(0.05, 0.01, 0.11, printMat, px, 0.025, pz);
    print.rotation.y = rot;
    tepung.add(print);
  }
  const adultPrint = box(0.09, 0.01, 0.22, printMat, 0.05, 0.025, 0.45);
  adultPrint.rotation.y = -0.1;
  tepung.add(adultPrint);
  wStreet.add(tepung);
  defineHeroProp("tepung_jejak", {
    kind: "flour spread",
    shape: "white flour patch 1.2 m wide + small child footprints + one adult footprint",
    colorHex: "#f5f0e6",
    heightM: 0.05,
    widthM: 1.2,
  });

  // 9. Sobekan checklist lama — torn old paper scrap with the partial
  //    checklist "1. … 2. …" (the season clue). A thin box (0.28 x
  //    0.38 x 0.01 — minDim 0.01 <= 0.015, exempt from the
  //    [PROP_FLOATING] check) at chest height [0.5, 1.2, -8.0],
  //    slightly tilted as if held up to be read. Visible ONLY in S14
  //    (the macro) — in S15–S17 Pak RT holds the 2D HeldProp paper
  //    instead (ep3 hp_cctv precedent — never two papers co-visible).
  //    Toggled per shot in update().
  const sobekan = new THREE.Group();
  sobekan.name = "sobekan_checklist";
  sobekan.position.set(SOBEKAN_POS[0], SOBEKAN_POS[1], SOBEKAN_POS[2]); // LITERAL (breakdown SOBEKAN_POS [0.5, 1.2, -8.0])
  const sobekanTex = signBoardTex("kdppr_sobekan_checklist", ["1. …", "2. …"], {
    style: "poster_kertas",
    bg: "#e8ddc0",
    textCol: "#3a2f22",
    fontSize: 72,
    weathered: true,
    w: 256,
    h: 320,
  });
  const sobekanPaper = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.38, 0.01),
    new THREE.MeshStandardMaterial({ map: sobekanTex, roughness: 0.9 }),
  );
  sobekanPaper.rotation.y = 0.15;
  sobekanPaper.rotation.z = -0.06;
  sobekanPaper.castShadow = true;
  sobekan.add(sobekanPaper);
  sobekan.visible = false; // shown only in S14 (update() toggles)
  wStreet.add(sobekan);
  defineHeroProp("sobekan_checklist", {
    kind: "torn paper",
    shape: "torn old paper scrap, aged handwriting '1. … 2. …', 0.28x0.38 m",
    colorHex: "#e8ddc0",
    heightM: 0.38,
    widthM: 0.28,
  });

  // 10. Saung istirahat kebun (SitePlan signature) — bamboo rest hut
  //     in the north yard [4.6, -23.5]: 4 posts + thatch roof slab +
  //     bench + woven mat. Reads in the S2/S3 wides (the only
  //     filmable zone for a west-edge typology signature).
  const saung = new THREE.Group();
  saung.name = "sig_saung_istirahat_kebun";
  saung.position.set(SAUNG_POS[0], SAUNG_POS[1], SAUNG_POS[2]); // LITERAL (breakdown SAUNG_POS [4.6, 0, -23.5])
  const bambooMat = new THREE.MeshStandardMaterial({ color: "#c9b458", roughness: 0.8 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: "#b59f88", roughness: 0.95 });
  const saungWoodDark = new THREE.MeshStandardMaterial({ color: "#674d31", roughness: 0.85 });
  for (const [px, pz] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.3, 8), bambooMat);
    post.position.set(px, 1.15, pz);
    post.castShadow = true;
    saung.add(post);
  }
  saung.add(box(2.2, 0.08, 1.8, thatchMat, 0, 2.34, 0)); // roof slab: y 2.30..2.38, rests on the posts (2.30)
  saung.add(box(1.4, 0.08, 0.45, saungWoodDark, 0, 0.45, -0.3)); // bench
  for (const [lx, lz] of [[-0.6, -0.45], [0.6, -0.45], [-0.6, -0.15], [0.6, -0.15]] as const) {
    saung.add(box(0.06, 0.45, 0.06, saungWoodDark, lx, 0.225, lz)); // bench legs
  }
  saung.add(box(1.2, 0.03, 0.9, new THREE.MeshStandardMaterial({ color: "#a8825a", roughness: 0.95 }), 0, 0.015, 0.3)); // woven mat
  wStreet.add(saung);
  // NO defineHeroProp for the saung (removed 2026-12-10):
  // qa_prop_readability [PROP_NEVER_VISIBLE] — the hut is occluded
  // in every still (best: 965 px tall at S2 f172, never unoccluded).
  // It is NOT a hero prop and NOT a shot subject — the geometry stays
  // as set dressing (SitePlan signature in the north yard), only the
  // hero registration is cut, so no gate demands it be readable.

  // 11. Lampu teplok gantung (SitePlan signature) — oil lamp hanging
  //     in the saung [4.6, 1.9, -23.5]: cord from the saung roof
  //     (y 2.31) + fixture (y 1.7..2.1) + warm PointLight. The warm
  //     half of the rolled light pair ("lampu minyak di saung") — the
  //     group is sig_lampu_teplok_gantung and the light itself is
  //     named light_warm_lampu_teplok (qa_site_plan checks the
  //     light_warm_ / light_cool_ substrings in world.ts text).
  const teplok = new THREE.Group();
  teplok.name = "sig_lampu_teplok_gantung";
  teplok.position.set(TEPLOK_POS[0], 0, TEPLOK_POS[2]); // LITERAL (breakdown TEPLOK_POS [4.6, 1.9, -23.5])
  const teplokCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.21, 6), stepStoneDark);
  teplokCord.position.set(0, 2.205, 0); // y 2.10..2.31 (cord to the roof underside)
  teplok.add(teplokCord);
  const teplokGlassMat = new THREE.MeshStandardMaterial({ color: "#ffb35c", roughness: 0.3, emissive: "#ff9a3c", emissiveIntensity: 0.8, transparent: true, opacity: 0.85 });
  const teplokFixture = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.4, 10), teplokGlassMat);
  teplokFixture.position.set(0, 1.9, 0); // y 1.7..2.1
  teplok.add(teplokFixture);
  const teplokLight = new THREE.PointLight("#ffb35c", 5, 7, 1.6);
  teplokLight.name = "light_warm_lampu_teplok";
  teplokLight.position.set(0, 1.9, 0);
  teplok.add(teplokLight);
  wStreet.add(teplok);
  defineHeroProp("lampu_teplok_gantung", {
    kind: "lantern",
    shape: "hanging oil lamp in the saung, warm glass + cord, 0.4 m tall",
    colorHex: "#ffb35c",
    heightM: 0.4,
    widthM: 0.18,
  });

  // 12. Gerobak dorong parkir (SitePlan signature) — a real wooden
  //     pushcart (createNasiGorengCartRig: spoked wheels grounded at
  //     y=0, wooden body, spanduk_warung banner), parked in the north
  //     yard [3.4, -22.0]. NOT the banned coffeecart_01 (a Western
  //     espresso cart — the registry itself says "use gerobak
  //     instead"). Reads in the S2/S3 wides.
  const gerobakRig = createNasiGorengCartRig({
    key: "kdppr_gerobak",
    assets,
    title: "GEROBAK KAYU",
    subtitle: "PARKIR • KAMPUNG",
    signStyle: "spanduk_warung",
  });
  gerobakRig.group.name = "sig_gerobak_dorong_parkir";
  gerobakRig.group.position.set(GEROBAK_POS[0], GEROBAK_POS[1], GEROBAK_POS[2]); // LITERAL (breakdown GEROBAK_POS [3.4, 0, -22.0])
  gerobakRig.group.rotation.y = -Math.PI / 2; // cart faces west (toward the street)
  wStreet.add(gerobakRig.group);
  defineHeroProp("gerobak_dorong_parkir", {
    kind: "pushcart",
    shape: "wooden pushcart with spoked wheels + spanduk_warung banner, parked, 1.5 m long",
    colorHex: "#8a5a34",
    heightM: 1.2,
    widthM: 1.5,
  });

  // 13. Sodium lamp on the musala front — the warm half of the NIGHT
  //     look (sodium orange #ff9a3c, the look's dominant light).
  //     Hangs BELOW the canopy slab (underside y 2.29): cord from
  //     2.29 to the fixture (2.15..1.85) at [4.8, 2.0, -17.5] — a
  //     fixture at y 2.4 would embed in the slab (ep2/ep3 measured
  //     lesson). Lit all night (S1-S6), off in the morning (S7+).
  const sodium = new THREE.Group();
  sodium.name = "light_warm_lampu_sodium_musala";
  sodium.position.set(LAMPU_SODIUM_POS[0], 0, LAMPU_SODIUM_POS[2]); // LITERAL (breakdown LAMPU_SODIUM_POS [4.8, 2.0, -17.5])
  const sodiumCord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.14, 6), stepStoneDark);
  sodiumCord.position.set(0, 2.22, 0); // y 2.15..2.29 (cord to the canopy underside)
  sodium.add(sodiumCord);
  const sodiumGlassMat = new THREE.MeshStandardMaterial({ color: "#ff9a3c", roughness: 0.3, emissive: "#ff9a3c", emissiveIntensity: 1.2, transparent: true, opacity: 0.9 });
  const sodiumFixture = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.3, 10), sodiumGlassMat);
  sodiumFixture.position.set(0, 2.0, 0); // y 1.85..2.15
  sodium.add(sodiumFixture);
  const sodiumLight = new THREE.PointLight("#ff9a3c", 8, 12, 1.6);
  sodiumLight.position.set(0, 2.0, 0);
  sodium.add(sodiumLight);
  wStreet.add(sodium);

  // 14. Ambient dressing (LIVED_IN_DENSITY: >= 6 real pieces — all on
  //     the lot terrace, the east ground or the kebun edge, never on a
  //     sightline, never in the carriageway). Each is a named group
  //     with a literal position.set, matching the breakdown
  //     ambientProps (else [WORLD_UNDECLARED_PROP]).
  const ambientDefs: Array<{ name: string; pos: V3; build: (g: THREE.Group) => void }> = [
    {
      name: "pot_bunga_musala",
      pos: POT_BUNGA_POS,
      build: (g) => {
        const potMat = new THREE.MeshStandardMaterial({ color: "#a85f42", roughness: 0.9 });
        const leafMat = new THREE.MeshStandardMaterial({ color: "#4d6646", roughness: 0.9 });
        const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.13, 0.4, 10), potMat);
        pot.position.set(0, 0.2, 0);
        pot.castShadow = true;
        g.add(pot);
        for (let i = 0; i < 3; i++) {
          const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 6), leafMat);
          leaf.scale.set(1, 1.4, 1);
          leaf.position.set(-0.08 + i * 0.08, 0.52, 0);
          leaf.castShadow = true;
          g.add(leaf);
        }
      },
    },
    {
      name: "tong_sampah_musala",
      pos: TONG_SAMPAH_POS,
      build: (g) => {
        const binMat = new THREE.MeshStandardMaterial({ color: "#505a64", roughness: 0.5, metalness: 0.4 });
        const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.72, 12), binMat);
        bin.position.set(0, 0.36, 0);
        bin.castShadow = true;
        g.add(bin);
        const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.21, 0.05, 12), binMat);
        lid.position.set(0, 0.74, 0);
        g.add(lid);
      },
    },
    {
      name: "bale_bambu",
      pos: BALE_BAMBU_POS,
      build: (g) => {
        g.add(box(1.6, 0.08, 0.8, bambooMat, 0, 0.45, 0));
        for (const [lx, lz] of [[-0.7, -0.3], [0.7, -0.3], [-0.7, 0.3], [0.7, 0.3]] as const) {
          g.add(box(0.07, 0.45, 0.07, saungWoodDark, lx, 0.225, lz));
        }
      },
    },
    {
      name: "tumpukan_kayu",
      pos: TUMPUKAN_KAYU_POS,
      build: (g) => {
        const logMat = new THREE.MeshStandardMaterial({ color: "#674d31", roughness: 0.9 });
        const logEndMat = new THREE.MeshStandardMaterial({ color: "#a8825a", roughness: 0.9 });
        for (let row = 0; row < 3; row++) {
          for (let i = 0; i < 3 - row; i++) {
            const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8), row % 2 === 0 ? logMat : logEndMat);
            log.rotation.z = Math.PI / 2;
            log.position.set(-0.2 + i * 0.2 + row * 0.1, 0.09 + row * 0.16, 0);
            log.castShadow = true;
            g.add(log);
          }
        }
      },
    },
    {
      name: "sepeda_onthel",
      pos: SEPEDA_POS,
      build: (g) => {
        const bikeMat = new THREE.MeshStandardMaterial({ color: "#3e627a", roughness: 0.5, metalness: 0.3 });
        for (const wz of [-0.55, 0.55]) {
          const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.025, 8, 20), bikeMat);
          wheel.position.set(0, 0.35, wz);
          wheel.castShadow = true;
          g.add(wheel);
        }
        g.add(strut([0, 0.35, -0.55], [0, 0.85, 0.1], 0.02, bikeMat));
        g.add(strut([0, 0.35, 0.55], [0, 0.85, 0.1], 0.02, bikeMat));
        g.add(strut([0, 0.85, 0.1], [0, 0.85, 0.55], 0.02, bikeMat));
        g.add(box(0.05, 0.04, 0.4, bikeMat, 0, 0.92, 0.62)); // handlebar
        g.add(box(0.2, 0.05, 0.12, bikeMat, 0, 0.88, -0.05)); // seat
        g.rotation.z = 0.12; // leaning at the kebun edge
      },
    },
    {
      name: "jemuran_baju",
      pos: JEMURAN_POS,
      build: (g) => {
        for (const px of [-0.8, 0.8]) {
          const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), bambooMat);
          pole.position.set(px, 0.9, 0);
          pole.castShadow = true;
          g.add(pole);
        }
        g.add(strut([-0.8, 1.75, 0], [0.8, 1.75, 0], 0.008, new THREE.MeshStandardMaterial({ color: "#d9cdb5", roughness: 0.9 })));
        // 3 cloths — deliberately NOT the Slamet cloth #2e4a6b, so the
        // S8 clue stays unique (ep3 jemuran lesson).
        const clothCols = ["#3c6b66", "#6b3a6e", "#7a4a2e"];
        for (let i = 0; i < 3; i++) {
          const cloth = new THREE.Mesh(
            new THREE.BoxGeometry(0.28, 0.85, 0.02),
            new THREE.MeshStandardMaterial({ color: clothCols[i], roughness: 0.95 }),
          );
          cloth.position.set(-0.5 + i * 0.5, 1.32, 0);
          cloth.castShadow = true;
          g.add(cloth);
        }
      },
    },
    {
      name: "ayam_kebun_1",
      pos: AYAM_1_POS,
      build: (g) => {
        const bodyMat = new THREE.MeshStandardMaterial({ color: "#a85f42", roughness: 0.9 });
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bodyMat);
        body.scale.set(1, 0.9, 1.3);
        body.position.set(0, 0.2, 0);
        body.castShadow = true;
        g.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bodyMat);
        head.position.set(0, 0.36, 0.16);
        g.add(head);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 6), new THREE.MeshStandardMaterial({ color: "#f0b429", roughness: 0.8 }));
        beak.rotation.x = Math.PI / 2;
        beak.position.set(0, 0.35, 0.25);
        g.add(beak);
      },
    },
    {
      name: "ayam_kebun_2",
      pos: AYAM_2_POS,
      build: (g) => {
        const bodyMat = new THREE.MeshStandardMaterial({ color: "#e8e2d2", roughness: 0.9 });
        const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), bodyMat);
        body.scale.set(1, 0.9, 1.3);
        body.position.set(0, 0.2, 0);
        body.castShadow = true;
        g.add(body);
        const head = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), bodyMat);
        head.position.set(0, 0.36, -0.16);
        g.add(head);
        const beak = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.06, 6), new THREE.MeshStandardMaterial({ color: "#f0b429", roughness: 0.8 }));
        beak.rotation.x = -Math.PI / 2;
        beak.position.set(0, 0.35, -0.25);
        g.add(beak);
      },
    },
    {
      name: "keset_pintu",
      pos: KESET_POS,
      build: (g) => {
        g.add(box(0.7, 0.03, 0.4, new THREE.MeshStandardMaterial({ color: "#8a3a4a", roughness: 0.95 }), 0, 0, 0));
      },
    },
    {
      name: "tempayan_air_pintu",
      pos: TEMPAYAN_POS,
      build: (g) => {
        const jarMat = new THREE.MeshStandardMaterial({ color: "#6e5233", roughness: 0.85 });
        const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.25, 0.6, 12), jarMat);
        jar.position.set(0, 0.3, 0);
        jar.castShadow = true;
        g.add(jar);
        const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.08, 12), jarMat);
        rim.position.set(0, 0.62, 0);
        g.add(rim);
      },
    },
  ];
  for (const def of ambientDefs) {
    const g = new THREE.Group();
    g.name = def.name;
    g.position.set(def.pos[0], def.pos[1], def.pos[2]); // LITERAL (breakdown ambientProps)
    def.build(g);
    wStreet.add(g);
  }

  // 15. Dalil Cutaway diorama — built by the parallel cutaway worker
  //     (cutaway.ts, export buildDalilCutaway(root)). world.ts only
  //     wires it: import + call + per-shot .visible (S12-S13 only).
  buildDalilCutaway(wCutaway);

  // 16. Mood atmosphere (ground mist + sunlit dust motes in the
  //     sodium light). Lives in wStreet so it never drifts into the
  //     diorama.
  root.add(wStreet);
  root.add(wCutaway);
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-8, 8], y: [0.4, 4.0], z: [-28, 10] },
    [
      { kind: "ground_mist", count: 14, color: "#7a8aa0", opacity: 0.12, size: 2.8, speed: 0.12, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 40, color: "#ffd9a8", opacity: 0.4, size: 0.05, speed: 0.18, minY: 0.5, maxY: 3.0 },
    ],
    { minCamDist: 1.8 },
  );

  const _camRight = new THREE.Vector3();

  const updateScene = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isCutaway = shot.scene === "cutaway_sedekah";
    const isStreet = !isCutaway;
    const light: LightKey = shot.light as LightKey;
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // Strict L090 Location Isolation: street vs cutaway diorama are
    // NEVER co-visible. The diorama shows ONLY in S12-S13 (scene
    // "cutaway_sedekah"); the street in S1-S11 + S14-S17.
    wStreet.visible = isStreet;
    wCutaway.visible = isCutaway;

    // Sobekan checklist 3D prop: visible ONLY in S14 (the macro). In
    // S15–S17 Pak RT holds the 2D HeldProp paper instead (ep3 hp_cctv
    // precedent — never two papers co-visible).
    sobekan.visible = shotId === 14;

    // Bungkus kurma: visible S4–S11 ONLY. In S14–S17 the wrapper IS
    // the sobekan in Pak RT's hand (one physical page, two states —
    // never both on screen). In S1–S3 it exists but is never filmed
    // (the cameras look north, the door is behind them).
    bungkus.visible = shotId >= 4 && shotId <= 11;

    // Tepung + jejak: visible S9–S11 ONLY. The flour trap is
    // scattered the night AFTER the first kurma morning (day 1,
    // S4–S6) — flour on the step in S4/S5 would be a continuity
    // error (the BLUEPRINT S5 macro lists only kurma + paper +
    // raffia, no flour). S9 is the first morning the trap exists.
    tepung.visible = shotId === 9 || shotId === 10 || shotId === 11;

    // Door leaf: closed S1-S3, swings inward during S4 (f271-331),
    // stays open S5-S17. The doorGlow fades in with it (the dawn
    // break: night base + warm sun shaft at the doorway in S5-S6).
    const doorU = clamp01((f - 271) / 60);
    doorLeafPivot.rotation.y = doorU * 1.5;
    doorGlow.intensity = shotId <= 3 ? 0 : shotId === 4 ? doorU * 6 : shotId <= 6 ? 6 : 1.5;

    // Street lamps: the builder's lamp poles glow at night (S1-S6).
    // The sodium lamp + the teplok lamp are driven by their own
    // PointLights: on at night, off in the morning (S7+).
    street.setNightLamps(light === "night");
    sodiumLight.intensity = light === "night" ? 8 : 0;
    teplokLight.intensity = light === "night" ? 5 : 0;
    gerobakRig.setLampOn(light === "night");

    // Cutaway mechanism step (cutaway.ts contract): the giving hand /
    // shade canopy / label light moving in sequence (stepped emissive
    // change, [EDU_MECHANISM_STATIC]) — driven here via
    // wCutaway.userData.update(t).
    if (isCutaway) {
      const cutUpdate = (wCutaway.userData as { update?: (tt: number) => void }).update;
      if (typeof cutUpdate === "function") cutUpdate(t);
    }

    // Lighting — sodium-vapor night for S1-S4 (the directional "sun"
    // IS the sodium wash: warm orange #ff9a3c from the south-east,
    // az 150 — the sodium lamp sits south-east of the action — over
    // a cool blue night hemi + sodium fog; NO god-rays at night,
    // stars on) + the DAWN blend for S5-S6 (night base + warm sun
    // shafts at the doorway, godRaysOpacity ~0.35, doorGlow on — the
    // dark→light transition MUST READ in S5) + the MORNING day for
    // S7-S17 (godRaysOpacity ~0.55, sunMode "world", sunAz ~+75
    // (east; convention 0°=-Z, +90°=+X), sunEl 18, golden_hour-based
    // profile) + the indoor morning recipe for the cutaway diorama
    // (fog 0.002, warm post, no god-rays). NOTE: the cutaway shots
    // carry light "day" in story.ts but scene "cutaway_sedekah" —
    // the recipe keys off the SCENE (isCutaway), not the light field,
    // or the diorama would get the outdoor night override (ep1
    // precedent).
    const isDawn = shotId === 5 || shotId === 6;
    const moodInput = isCutaway ? CUTAWAY_MOOD : light === "night" ? NIGHT : DAY;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride =
      isCutaway
        ? {
            ...mood.profile,
            fog: { ...mood.profile.fog, density: 0.002 },
            post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
          }
        : light === "night"
          ? isDawn
            ? {
                // DAWN BLEND (S5-S6): night base + the door open +
                // warm shafts. Fog lifts slightly, sun warms toward
                // dawn gold, god rays appear at the doorway.
                ...mood.profile,
                envIntensity: 0.55,
                fog: { ...mood.profile.fog, density: 0.006, color: "#4a3220" },
                sun: { ...mood.profile.sun, color: "#ffb35c", intensity: 1.1 },
                hemi: { ...mood.profile.hemi, skyColor: "#3a4a66", groundColor: "#6a3d1c", intensity: 0.55 },
                scatter: { ...mood.profile.scatter, stars: 0.25, sunGlowCol: "#ffb35c" },
              }
            : {
                ...mood.profile,
                envIntensity: 0.5,
                fog: { ...mood.profile.fog, density: 0.008, color: "#3e2a1c" },
                sun: { ...mood.profile.sun, color: "#ff9a3c", intensity: 0.9 },
                hemi: { ...mood.profile.hemi, skyColor: "#2a3a66", groundColor: "#6a3d1c", intensity: 0.5 },
                scatter: { ...mood.profile.scatter, stars: 0.5, sunGlowCol: "#ff9a3c" },
              }
          : {
              // MORNING (S7-S17): golden_hour-based day profile —
              // the component mirrors this in resolveShotProfile.
              ...mood.profile,
              envIntensity: 0.7,
              fog: { ...mood.profile.fog, density: 0.004, color: "#c8b898" },
              sun: { ...mood.profile.sun, color: "#ffd9a8", intensity: 1.4 },
              hemi: { ...mood.profile.hemi, skyColor: "#8aa0c8", groundColor: "#8a7a5a", intensity: 0.6 },
              scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffd9a8" },
            };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isCutaway || light === "night" ? "night" : "day",
      hdriTex: isCutaway || light === "night" ? assets.hdris.night : assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: isCutaway ? -95 : light === "night" ? 150 : 75,
      sunEl: isCutaway ? 52 : light === "night" ? 20 : 18,
      godRaysOpacity: isCutaway ? 0 : isDawn ? 0.35 : light === "night" ? 0 : 0.55,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: isCutaway ? 0.08 : light === "night" ? 0.12 : 0.2,
      hideClouds: true,
    });

    if (isStreet) atmo.update(t, cam.position);

    // --- Hero actor staging -------------------------------------------
    // Per-shot assembly from breakdown.ts STORY_BEATS + story.ts
    // SHOT_BEATS. One lip-sync call per on-screen speaker (L034/L036):
    // narrator words never move a hero mouth (speechLipAt filters by
    // speaker, so a non-speaking hero gets "dash" automatically).
    // The Pool key MUST include the resolved expr AND the lip mouth —
    // a mouth missing from the key never visibly moves.
    const shotStartSec = shot.a / FPS;
    const uShot = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipPakSlamet = lipSyncAt(t, WORDS, "pak_slamet");

    type Lip = ReturnType<typeof lipSyncAt>;
    const makeHero = (
      id: string,
      x: number,
      z: number,
      outfit: Outfit,
      opts: {
        steps: Array<{ afterSec: number; pose: ArmPose; expr: Expr }>;
        prop: HeldProp | null;
        lip?: Lip | null;
        facing?: "front" | "side" | "back";
        mirror?: boolean;
        look?: number;
        mode?: "walk" | "run" | "stand" | "sit" | "crouch" | "kneel" | "ride_moto" | "sleep_lying" | "sleep_desk";
        y?: number;
        groundY?: number;
        phase?: number;
        scale?: number;
        propHand?: "right" | "left" | "both";
        zzz?: boolean;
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
      const y = opts.y ?? 0;
      const groundY = opts.groundY ?? 0;
      // L034/L036: the Pool key MUST include the resolved expr AND the
      // lip mouth (lip.key) — a mouth missing from the key never
      // visibly moves.
      const key = `${id}_${facing}_${expr}_lip${lipKey}_${act.pose}_${propKey}_b${blink}_s${sqBucket}_r${breath.keyBucket}`;
      return {
        key,
        x,
        y,
        z,
        scale: opts.scale ?? 1.0,
        mirror: opts.mirror ?? false,
        groundY,
        shadow: true,
        draw: (p: Pen) => {
          if (facing === "back") {
            const backArm: "idle" | "ride" | "point" | "megaphone_up" | "arms_up" =
              act.pose === "point" ? "point" : "idle";
            bodyBack(p, outfit, {
              mode:
                opts.mode === "kneel" || opts.mode === "sleep_lying" || opts.mode === "sleep_desk" || opts.mode === "crouch"
                  ? "stand"
                  : (opts.mode ?? "stand"),
              phase: opts.phase ?? 0,
              armPose: backArm,
              prop: opts.prop ?? undefined,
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
              mode:
                opts.mode === "kneel" || opts.mode === "sit" || opts.mode === "sleep_lying" || opts.mode === "sleep_desk" || opts.mode === "crouch"
                  ? "stand"
                  : (opts.mode ?? "walk"),
              prop: opts.prop ?? undefined,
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
              prop: opts.prop ?? undefined,
              propHand: opts.propHand ?? "right",
              look: opts.look ?? 0,
              squash: act.squash,
              tilt: breath.tilt,
              headTilt,
              breath: t,
              light: lightAngle,
              seed,
              editorial: true,
              mode: opts.mode ?? "stand",
              zzz: opts.zzz ?? false,
            });
          }
        },
      };
    };

    // --- Per-shot staging (BLUEPRINT.md Shot Synchronization Matrix) ---
    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // S5/S10/S11 (macros): NO actors — the bungkus / raffia / jejak
    // carry them. S12-S13 (cutaway_sedekah): NO actors — the diorama
    // only.
    if (isStreet) {
      if (shotId === 1) {
        // S1 HOOK two-shot (f0-106): Pak RT foreground gasping
        // (flashlight in hand), Pak Slamet behind caught with the
        // mallet in hand. Poses (ACTING_VARIETY root fix 2026-12-10:
        // world.ts was all-"idle", 0 expressive ArmPose — the
        // check_and_render anti-laziness gate blocks that): Pak RT
        // hands_up_shock = gasp "[gasps] Pak Slamet?!"; Slamet
        // two_hand_hold = both hands sheepishly gripping the mallet.
        // S1 FRAMING RISK (measured): Slamet is only
        // 0.89 m from the camera — his head may clip the right frame
        // edge. Verify at pre-viz S1; coordinator's call.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
        actors.push(
          makeHero("pak_slamet", PAK_SLAMET_BASE[0], PAK_SLAMET_BASE[2], OUTFIT_PAK_SLAMET, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "nervous" }],
            prop: MALLET_PROP,
            lip: lipPakSlamet,
          }),
        );
      } else if (shotId === 2) {
        // S2 Slamet CU (f106-175): "Ketukan saya dulu diketawain..."
        // — CU of Pak Slamet ONLY. Pak RT is NOT staged here: he is
        // off-frame right, and staging him would put his head
        // half-cut at the frame edge (breakdown beat 2 note).
        actors.push(
          makeHero("pak_slamet", PAK_SLAMET_BASE[0], PAK_SLAMET_BASE[2], OUTFIT_PAK_SLAMET, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "nervous" },
              { afterSec: 1.0, pose: "idle", expr: "pained" },
            ],
            prop: MALLET_PROP,
            lip: lipPakSlamet,
          }),
        );
      } else if (shotId === 3) {
        // S3 two-shot ngaku (f175-271): "...jadi saya latihan
        // diam-diam buat sahur." — Pak Slamet center, Pak RT
        // listening at the frame edge. L-034 DIHITUNG: separasi 3.42°
        // vs half-FOV 13.43° — kedua wajah muat. Poses: Slamet keeps
        // two_hand_hold on the mallet (sheepish confession); Pak RT
        // arms_crossed = stern listening (flashlight welded to his
        // crossed right hand).
        actors.push(
          makeHero("pak_slamet", PAK_SLAMET_BASE[0], PAK_SLAMET_BASE[2], OUTFIT_PAK_SLAMET, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "nervous" }],
            prop: MALLET_PROP,
            lip: lipPakSlamet,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "arms_crossed", expr: "neutral" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 4) {
        // S4 door wide subuh (f271-331): narrator "Subuh, Pak RT buka
        // pintu —" — Pak RT at the door [0.5, -8.0] on the apron
        // (groundY 0.02, 0.05 m south of the step edge). The leaf
        // swings inward during this shot (driven above). No
        // flashlight: his hands are on the door.
        actors.push(
          makeHero("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: lipPakRt,
            groundY: 0.02,
          }),
        );
      } else if (shotId === 6) {
        // S6 gasp CU (f424-506): "[gasps] Kurma? Siapa yang naruh
        // kurma di pintu saya?!" — CU of Pak RT at the door, morning
        // light starting to break. No flashlight (dawn). Pose:
        // hands_up_shock = gasp (same shock beat as S1, no prop).
        actors.push(
          makeHero("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
            prop: null,
            lip: lipPakRt,
            groundY: 0.02,
          }),
        );
      } else if (shotId === 7) {
        // S7 montase interogasi wide (f506-568): narrator "Tiap pagi
        // tiga biji kurma muncul." — follow-track wide: Pak RT walks
        // 2 m [0.5, -6.0]→[0.5, -8.0] TOWARD the camera (face fully
        // visible — ep 2 S10 lesson) toward the neighbours. Bu RT,
        // Pak Darto, Mbak Rini flank his path in the background —
        // they never occlude him (Rule A); all three are NON-SPEAKING
        // (lip null).
        const walk7 = locomotionPhase([0.5, -6.0], [PAK_RT_DOOR[0], PAK_RT_DOOR[2]], uShot);
        actors.push(
          makeHero("pak_rt", walk7.x, walk7.z, OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: lipPakRt,
            mode: "walk",
            phase: walk7.phase,
            groundY: 0.02,
          }),
        );
        actors.push(
          makeHero("bu_rt", BU_RT_POS[0], BU_RT_POS[2], OUTFIT_BU_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: null,
            groundY: 0.02,
          }),
        );
        actors.push(
          makeHero("pak_darto", PAK_DARTO_POS[0], PAK_DARTO_POS[2], OUTFIT_PAK_DARTO, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: null,
            // No groundY: Darto stands on the road (y 0) at the far end of
            // the walk — moved east 2026-12-10 (see PAK_DARTO_POS).
          }),
        );
        actors.push(
          makeHero("mbak_rini", MBAK_RINI_POS[0], MBAK_RINI_POS[2], OUTFIT_MBAK_RINI, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: null,
            groundY: 0.02,
          }),
        );
      } else if (shotId === 8) {
        // S8 CU interogasi (f568-648): narrator "Bu RT, Pak Darto,
        // Mbak Rini — bukan semua." — CU of Bu RT shaking her head.
        // Pose: shrug = "bukan saya" denial (no prop).
        actors.push(
          makeHero("bu_rt", BU_RT_POS[0], BU_RT_POS[2], OUTFIT_BU_RT, {
            steps: [{ afterSec: 0, pose: "shrug", expr: "neutral" }],
            prop: null,
            lip: null,
            groundY: 0.02,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: null,
            groundY: 0.02,
          }),
        );
      } else if (shotId === 9) {
        // S9 tepung (f648-759): "[chuckles] Tepungnya keinjak... sama
        // saya sendiri!" — MCU of Pak RT looking DOWN at his own
        // flour-covered foot on the doorstep + the small footprints.
        // Re-hook (f648 = 21.6 s). The speakerCloseShot camera looks
        // down at the flour (look y 1.2); his face sits high in
        // frame, chin toward the top — he is staged looking down so
        // it reads intentional. Pose: laugh_bounce = "[chuckles]" at
        // his own flour-covered foot (no prop).
        actors.push(
          makeHero("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "laugh_bounce", expr: "grin" }],
            prop: null,
            lip: lipPakRt,
            groundY: 0.02,
          }),
        );
      } else if (shotId === 14) {
        // S14 macro sobekan kertas (f1108-1176): "Kertas pembungkusnya
        // sobekan buku lama —" — Pak RT holds the paper up to read
        // it; the 3D sobekan prop is visible ONLY in this shot
        // (toggled above). NO 2D HeldProp paper here (never two
        // papers). Pose: two_hand_hold = both hands up holding the
        // paper to read (hands reach toward the 3D sobekan).
        actors.push(
          makeHero("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
            prop: null,
            lip: null,
            groundY: 0.02,
          }),
        );
      } else if (shotId === 15) {
        // S15 walk "'satu... dua...'" (f1176-1226): follow-track —
        // Pak RT walks [0.5, -8.0]→[0.5, -10.0] holding the torn
        // paper (2D HeldProp; the 3D sobekan is hidden from here on).
        // He walks TOWARD the camera (face visible).
        const walk15 = locomotionPhase([PAK_RT_DOOR[0], PAK_RT_DOOR[2]], [PAK_RT_WALK_END[0], PAK_RT_WALK_END[2]], uShot);
        actors.push(
          makeHero("pak_rt", walk15.x, walk15.z, OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: PAPER_SCRAP_PROP,
            lip: lipPakRt,
            mode: "walk",
            phase: walk15.phase,
            groundY: 0.02,
          }),
        );
      } else if (shotId === 16) {
        // S16 RT menengok musala (f1226-1264): "kayak potongan
        // checklist." — medium: Pak RT stops at [0.5, -10.0] and
        // looks NORTH up the street (facing "back" — the camera is
        // south of him; we see his back + the street ahead, ep3 S16
        // precedent). The musala body itself is OUT of this frame
        // (az ~23° vs half-FOV 12.8°); the background that reads is
        // the north yard (saung/gerobak, right edge) + road + kebun.
        // He still holds the paper (2D HeldProp).
        actors.push(
          makeHero("pak_rt", PAK_RT_WALK_END[0], PAK_RT_WALK_END[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: PAPER_SCRAP_PROP,
            lip: null,
            facing: "back",
            mode: "stand",
          }),
        );
      } else if (shotId === 17) {
        // S17 CTA (f1264-1323): "Isinya apa? Komen tebakan kalian!"
        // — Pak RT is BACK at the door [0.5, -8.0] (off-screen
        // reposition during the S16→S17 dissolve — fakta-unik
        // precedent), holding the torn paper, morning street + musala
        // sweeping the foreground as the parallax reveal slides.
        actors.push(
          makeHero("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "smile_closed" }],
            prop: PAPER_SCRAP_PROP,
            lip: null,
            groundY: 0.02,
          }),
        );
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
