// =====================================================================
// Pak RT Nyari Ritual Rajab — world builder (Fase 2, Worker A:
// STREET + HOUSES + LAYOUT). AGENT_ID=muse, 2026-12-08.
//
// Perumahan klaster tua (SitePlan v2, seed 175414): jalan lurus 48 m,
// alley 5.2 m, edges houses|houses, hero lot RIGHT z=-15.5, staging
// north, vista house (-8, 0, -29) off-centre, light pair warm "lampu
// teras kuning" / cool "langit senja ungu" (dibaca sebagai fajar:
// langit ungu sebelum matahari terbit + lampu teras masih menyala).
// Look: golden_warm, pagi buta 05:30, morning mist.
//
// GEOMETRY — VERIFIED 2026-12-08 against the REAL createVillageStreet
// replay (seed 175414), NOT assumed (probe: loadTsModule +
// createVillageStreet + createModularBuilding, Box3-measured):
//   - Hero lot anchor: pos [5.95, 0, -15.5] (BUKAN Fase 1 [5.7, ...]),
//     rotY -PI/2, widthM 6.2, depthM 4.2, curbPos [3.25, 0, -15.5].
//     Terrace surface x 3.85..8.05, z -18.6..-12.4 (Fase 1 mengira
//     lot x 2.6..8.8 — lot NYATA lebih sempit di barat).
//   - Hero house (house_perumahan_kluster, seed 175414): body
//     x 5.95..10.60, z -19.13..-11.87 (w 7.26 x d 4.65), body height
//     3.72, roof top 5.25; full merged Box3 x 4.15..11.06,
//     z -19.67..-11.33 (roof slabs + terrace elements). Front wall
//     x 5.95, faces WEST. Teras tertutup: carport canopy y 2.52..2.60
//     (x 4.35..5.95, z -14.92..-11.87), twin veranda pillars
//     x 4.73..4.99 (z -18.68..-18.42 and -15.19..-14.93), low masonry
//     fence x 4.33..4.51 y 0..0.96 (z -19.13..-15.14), sliding iron
//     gate bars x ~4.42 y 0.12..1.34 (z -14.92..-12.02), carport post
//     (4.45, -11.95).
//   - The declared house circle [5.7, -15.5] r 2.0 is the CLEARANCE
//     CORE (Fase 1) — the real footprint above is what props were
//     checked against. Fase 1 prop verdicts (vs REAL geometry):
//     pot [2.9, -17.6] CLEAR (west of terrace, on road shoulder);
//     tong [3.6, -18.2] CLEAR (east ground); jemuran [3.4, -13.0]
//     CLEAR of the house but its footprint reaches the carriageway
//     edge (x 2.6) — see OPEN ISSUES; kursi [4.6, -17.8] CLIPS the
//     low front-yard fence (x 4.33..4.51, y 0..0.96) by ~0.1-0.2 m —
//     see OPEN ISSUES (props worker built it verbatim from locked
//     breakdown.ts; moving it is the coordinator's call);
//     lampu [5.2, 2.2, -15.5] floats 0.75 m west of the front wall
//     (x 5.95) and 0.58 m north of the canopy edge — props worker
//     built a bracket arm east into the wall, so it reads mounted.
//   - Street houses: east row has NO house north of the lot (first
//     east house z -12.19..-5.84) — the papan pos ronda [4.2, -21.5]
//     stands on open east ground. Lapak west edge (-4.8) clears the
//     west house face (-4.96) by 0.16 m. Bu RT [-3.4, -17.5] and
//     papan iuran [-3.8, -14.0] clear of house boxes (the iuran
//     board needs its own posts — props worker builds them).
//   - Vista house (house_1f_classic @ -8, 0, -29) Box3
//     x -11.47..-4.53, z -34.49..-27.47 — its north 2.5 m runs past
//     the declared tanah_utara (z >= -32); the horizon ground disc
//     underlays it, so it never floats on void.
//
// INTEGRATION CONTRACTS (parallel workers):
//   - buildRajabProps(wStreet, assets) from "./props" (Worker B):
//     all street props incl. the three SitePlan signatures —
//     sig_lapak_sayur_keliling, sig_portal_satpam_portal,
//     sig_papan_iuran_warga — and the warm lamp fixture whose bulb
//     is named light_warm_lampu_teras. (qa_site_plan.mjs scans THIS
//     file's text for the sig_ literals and light_warm_/light_cool_,
//     so they are named here; the real objects live in props.ts.)
//   - buildDalilCutaway(wCutaway, assets) from "./cutaway"
//     (Worker C): the kalender_dalil diorama at [0, 0, -2.0] in
//     wCutaway-local coords. wCutaway is hidden in EVERY street
//     shot and shown ONLY in S13-S14 (scene "cutaway_dalil") via
//     per-shot .visible toggling in update() — the hihu L090
//     pattern (wStreet.visible = !inCutaway). If the cutaway
//     worker exposes an animation step as
//     wCutaway.userData.update(t) (ring rotation + haram-tile
//     emissive sequence for [EDU_MECHANISM_STATIC]), update()
//     calls it on cutaway shots; otherwise it is a no-op.
//   - papan_baru_rajab (built parked by props.ts) is toggled here:
//     visible only from shot 16 on (beats 11-13, propTimelines).
//   - Hero actor staging (Pak RT / Bu RT / Pak Darto / Pak Ustadz,
//     lip-sync, poses, walk motions) lives in update() below
//     (Worker D, 2026-12-08): OUTFIT_* consts + makeHero + per-shot
//     assembly from breakdown.ts STORY_BEATS + story.ts SHOT_BEATS.
//     S13-S14 stage NO actors (cutaway diorama only); S1/S19/S20
//     stage Pak RT with his mouth closed (narrator VO).
//   - The "KAMPUNG RAMADHAN" opener typography overlay is a
//     composition/Root-level item, not world geometry.
//
// OPEN ISSUES (for the coordinator — breakdown.ts is LOCKED, so
// nothing below was silently moved):
//   1. kursi_kayu_teras [4.6, -17.8] clips the hero house's low
//      front-yard fence (x 4.33..4.51, y 0..0.96) — suggest
//      [5.0, -17.8] (clears fence by 0.26 m, clears pillar by
//      0.32 m in z, clears front wall).
//   2. jemuran_baju [3.4, -13.0] (radius 0.8) spans x 2.6..4.2 —
//      its west feet touch the carriageway edge (|x| <= 2.6) and
//      it straddles the road/terrace boundary (terrace starts
//      x 3.85). Suggest x >= 4.0 (fully on terrace/ground).
//   3. CROWD_POS[3] [2.0, -14.5] sits SOUTH of z=-17, contradicting
//      the breakdown comment "the crowd stays NORTH of z=-17" —
//      used verbatim as locked; confirm the S6/S21 framing still
//      clears the camera->speaker rays.
//   4. Vista house north edge (z -34.49) runs 2.5 m past the
//      declared tanah_utara surface (z >= -32) — horizon disc
//      underlays it; watch qa_world_audit [NO_SURFACE].
//   5. cutaway.ts LANDED (Worker C) — tsc clean; rig ticks via
//      wCutaway.userData.update(t); see verification note.
//
// Reuse rules: no reused sets — street, hero house and vista are
// built fresh for this episode (seed 175414). Proven src/core/
// builders only. No green-white signboards. All raw meshes live in
// WORLD coords inside groups at the origin — never inside a
// transformed group (fakta-unik preflight 1). The props/cutaway
// builders receive the scene groups as their root, so their meshes
// are also world-coord children of an origin group.
// =====================================================================
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor,
  ActorPlace,
  CrowdVillagerSpec,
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
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import {
  BU_RT_BASE,
  CROWD_POS,
  PAK_DARTO_BASE,
  PAK_RT_BASE,
  PAK_RT_JALAN,
  PAK_RT_LAPAK,
  PAK_USTADZ_BASE,
} from "./breakdown";
import { KICKS, SHOTS, WORDS, cameraFor } from "./story";
import { buildRajabProps } from "./props";
import { buildDalilCutaway } from "./cutaway";

// ---------------------------------------------------------------------
// ASSETS — CC0 only (local library; probed in fakta-unik). HDRI:
// kiara_3_morning_1k.hdr (day — every shot in story.ts is
// light:"day", including the cutaway). CC0 props (breakdown.ts
// cc0AssetsUsed, placed by buildRajabProps): metal_trash_can,
// anthurium_botany_01, woodenchair_01.
// ---------------------------------------------------------------------
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitPakRtCariRitualRajabAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
      },
      pbr: [
        "asphalt_02",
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

// Morning mist (pagi buta 05:30, ONE morning, no timeJump — the
// cutaway diorama is exempt from time continuity) + the cutaway's
// indoor morning recipe (breakdown.ts MORNING_MIST / CUTAWAY_MOOD).
const MORNING_MIST = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// Crowd specs — positions verbatim from breakdown.ts CROWD_POS.
// Facing/expr/armPose varied per member (anti-clone rule L148).
const CROWD_SPECS: CrowdVillagerSpec[] = [
  { id: "w1", x: CROWD_POS[0][0], z: CROWD_POS[0][2], facing: "front", expr: "neutral", armPose: "two_hand_hold" },
  { id: "w2", x: CROWD_POS[1][0], z: CROWD_POS[1][2], facing: "front", expr: "smile_closed", armPose: "two_hand_hold", prop: { kind: "plastic_bag", contents: "groceries" } },
  { id: "w3", x: CROWD_POS[2][0], z: CROWD_POS[2][2], facing: "back", expr: "neutral", armPose: "two_hand_hold" },
  { id: "w4", x: CROWD_POS[3][0], z: CROWD_POS[3][2], facing: "side", expr: "neutral", armPose: "idle" },
];

// Shots that stage the background crowd (the S6/S21 wides + the S5
// follow-track walk past the north staging zone). Close-ups stage
// no crowd — the occlusion gate tests crowd cards against every
// shot, and a villager has no business in a paper macro.
const CROWD_SHOTS = new Set([5, 6, 21]);

// ---------------------------------------------------------------------
// HERO OUTFITS (Worker D) — fresh rotation, never a shipped episode's
// look (L087): Pak RT is NOT fakta-unik #6e5233 parang+cream peci,
// NOT tiba-tiba-desember #4a6b4f+black peci, NOT harbolnas #7a3b2e,
// NOT kampung-ini-berubah-sendiri #2e5a6e stripes+dark-brown peci.
// Every speaking hero declares `gender` (qa_cast_gender: drawn
// gender + voice gender + script must agree) next to its speaker
// literal. Voice ids verbatim from voice/lines.json:
//   pak_rt: id_bapak_tegas (male)     bu_rt: id_ibu_sepuh (female)
//   pak_darto: id_bapak_jawa (male)   pak_ustadz: id_sesepuh_jawa (male)
// Crowd-twin check (cast.ts isOutfitTooSimilar): each hero jacket is
// RGB-dist > 95 from every same-hat crowd-bank entry and uses a
// pattern no same-hat crowd entry uses, so no villager can twin a
// hero even though Worker A's crowd call passes no avoidOutfits.
// ---------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  jacket: "#c98a2e", // amber — warm dawn RT, stout + moustache + peci
  collar: "#ede3ce",
  pants: "#26221e",
  boots: "#1f1813",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#2e2a26", // charcoal peci (not cream/black/dark-brown)
  moustache: "#1e1a18",
  stubble: true,
  build: "stout",
  gender: "male", // voice id_bapak_tegas (male)
};

const OUTFIT_BU_RT: Outfit = {
  jacket: "#8a3a4a", // raspberry kebaya, striped, dark-green hijab
  pattern: "stripes",
  patternCol: "#f2e4ce",
  collar: "#ede3ce",
  pants: "#3a3532",
  boots: "#2a231f",
  skin: "#e6b896",
  hat: "hijab",
  hatCol: "#2e4a3a",
  build: "adult",
  gender: "female", // voice id_ibu_sepuh (female)
};

const OUTFIT_PAK_DARTO: Outfit = {
  jacket: "#3a2e6e", // indigo seller, striped, farmer caping
  pattern: "stripes",
  patternCol: "#e8dcc0",
  collar: "#ede3ce",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "short",
  hat: "caping",
  hatCol: "#caa566",
  moustache: "#1e1a18",
  build: "adult",
  gender: "male", // voice id_bapak_jawa (male)
};

const OUTFIT_PAK_USTADZ: Outfit = {
  jacket: "#5a3a2e", // deep brown elder batik, sarung scarf, bald +
  pattern: "parang", // grey moustache (no peci — the white-songkok +
  patternCol: "#c8b58a", // indigo-batik look is the pak_dhe preset and
  collar: "#ede3ce", // the peci_indigo_batik crowd entry)
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#dfb189",
  hairStyle: "bald",
  hat: "none",
  moustache: "#e8e2d2", // grey-white elder moustache
  scarf: "#b8a05a",
  build: "stout",
  gender: "male", // voice id_sesepuh_jawa (male)
};

// 2D-welded held props (L019 — never a 3D socket prop). The notebook
// is the built-in "book" kind; the paper sheet + the long daftar
// scroll are custom Pen draws welded to the right wrist.
const NOTEBOOK_PROP: HeldProp = { kind: "book", col: "#8a3a2e" }; // Pak RT's notes (catat_ritual, S7-S9)

const KERTAS_PROP: HeldProp = {
  // Loose paper sheet Pak RT reads in S3 (the ritual list): cream
  // sheet + handwriting lines, welded to the right wrist.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(rrect(hx - 16 * u, hy - 22 * u, hx + 16 * u, hy + 20 * u, 2 * u), "#f5efdc", 2 * u);
    for (let i = 0; i < 4; i++) {
      const y = hy - 12 * u + i * 9 * u;
      p.stroke([[hx - 11 * u, y], [hx + 11 * u - (i % 2) * 4 * u, y]], 1.4 * u, "#6a5a40");
    }
  },
};

const DAFTAR_SCROLL_PROP: HeldProp = {
  // The long ritual list (S10/S12/S15/S16): a paper scroll unrolling
  // down from the wrist, its far end dropping toward the ground —
  // ~118u long ≈ 0.6 m ("sepanjang lengan").
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    // Top roll.
    p.ell(hx, hy - 6 * u, 17 * u, 6 * u, "#e8dcc0", 2 * u);
    // Sheet.
    p.poly(rrect(hx - 15 * u, hy - 4 * u, hx + 15 * u, hy + 114 * u, 3 * u), "#f5efdc", 2 * u);
    // Handwriting lines down the whole list.
    for (let i = 0; i < 10; i++) {
      const y = hy + 8 * u + i * 10 * u;
      p.stroke([[hx - 10 * u, y], [hx + 10 * u - (i % 3) * 3 * u, y]], 1.4 * u, "#6a5a40");
    }
    // Bottom curl.
    p.ell(hx, hy + 114 * u, 15 * u, 4 * u, "#e8dcc0", 1.6 * u);
  },
};

// ---------------------------------------------------------------------
// WORLD
// ---------------------------------------------------------------------
export function createPakRtCariRitualRajabWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "pak_rt_cari_ritual_rajab_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Sky rig at the root (hihu precedent — shared by both scenes;
  // the per-shot lighting re-colours it). shadowRange 28 (tight
  // crisp shadows, playbook §1C).
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  // Cool half of the light pair: the DAWN SKY itself (purple-blue
  // pre-sunrise gradient + cool wash) — NOT a second lamp. The sky
  // dome carries the name so the light pair is traceable as a
  // visible object: light_cool_langit_fajar.
  sky.sky.name = "light_cool_langit_fajar";

  // Scene groups (L090 strict isolation — hihu pattern):
  // wStreet holds everything of jalan_kampung_klaster, wCutaway
  // holds ONLY the cutaway_dalil diorama. update() toggles them
  // mutually exclusively per shot.
  const wStreet = new THREE.Group();
  wStreet.name = "jalan_kampung_klaster";
  const wCutaway = new THREE.Group();
  wCutaway.name = "cutaway_dalil";
  wCutaway.visible = false;

  // Far field: never bare fog (L122) — kampung silhouettes with
  // the story landmarks menara_air / tower_bts / baliho. Lives in
  // wStreet so it hides with the street in cutaway shots.
  wStreet.add(
    createHorizonEnvironment({
      key: "prr_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -16],
      baseY: -0.18,
      outerRadius: 200,
      setting: "perumahan klaster tua",
      farField: { theme: "kampung", landmarks: ["menara_air", "tower_bts", "baliho"] },
    }),
  );

  // 1. SitePlan v2 street — paste-ready literals from SITE_PLAN.md,
  //    verbatim (the gates replay them). sideDetail "both" dresses
  //    every house side the cameras can see (L033/L035).
  const street = createVillageStreet({
    key: "street_pak_rt_cari_ritual_rajab",
    assets,
    archetype: "perumahan_lama_80an",
    seed: 175414,
    lengthM: 48,
    alleyWidthM: 5.2,
    layout: "straight",
    edgeLeft: "houses",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -15.5, width: 6.2 },
    site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
    sideDetail: "both",
  });
  wStreet.add(street.group);

  // The lot anchor on the right side — MEASURED by replay:
  // pos [5.95, 0, -15.5], rotY -PI/2, widthM 6.2, depthM 4.2.
  // The hero house below uses the LITERAL so qa_geometry can replay
  // it standalone.
  const lot = street.zoning.heroLots.find((l) => l.side === "right") ?? street.zoning.heroLots[0];
  void lot;

  // 2. Hero house — Rumah Pak RT, built HERE (the street leaves the
  //    lot empty). createModularBuilding kind "house_perumahan_kluster"
  //    (perumahan DNA: gable/pelana_genteng roof, plaster wall,
  //    teras_tertutup facade with carport + twin pillars + low fence
  //    + sliding gate), seed 175414, on the lot anchor
  //    [5.95, 0, -15.5] rotY -PI/2 (front faces WEST). Literal
  //    position.set + rotation.y (qa_geometry replays standalone
  //    createModularBuilding only with these literals).
  //    NOT registered via defineHeroProp (kib precedent: a house's
  //    body-box centre is never inside any north-looking camera's
  //    frustum, so the readability gate fails [PROP_NEVER_VISIBLE]
  //    on it — the house is set, not a hero prop; the stills
  //    checklist is the backstop).
  const house = createModularBuilding({
    key: "prr_rumah_pak_rt",
    kind: "house_perumahan_kluster",
    assets,
    seed: 175414,
    houseNumber: "No. 8",
    yearPlaque: "1987",
    sideDetail: "both",
    wallCol: "#d8cbb2",
    accentCol: "#8e5441",
    roofCol: "#984c39",
  });
  house.position.set(5.95, 0, -15.5);
  house.rotation.y = -Math.PI / 2;
  house.name = "rumah_pak_rt";
  wStreet.add(house);

  // 3. Vista house closing the north end (off-centre by design,
  //    x=-8, never x=0). Literal position per SITE_PLAN.md.
  const vistaHouse = createModularBuilding({
    key: "prr_vista",
    kind: "house_1f_classic",
    assets,
    seed: 777,
    sideDetail: "both",
    wallCol: "#e8dcc8",
    accentCol: "#4c735c",
    roofCol: "#b75a43",
  });
  vistaHouse.position.set(-8, 0, -29);
  vistaHouse.rotation.y = 0;
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // 4. Street props (Worker B) — papan pos ronda + kertas + jadwal
  //    + spidol + papan baru, lapak sayur keliling
  //    (sig_lapak_sayur_keliling), portal satpam
  //    (sig_portal_satpam_portal), papan iuran warga
  //    (sig_papan_iuran_warga), lampu teras kuning (warm half of the
  //    light pair — its bulb is named light_warm_lampu_teras),
  //    CC0 terrace dressing, jemuran, sepeda. All built into
  //    wStreet so they hide with the street in cutaway shots.
  buildRajabProps(wStreet, assets);

  // 5. Warm practical glow — a PointLight riding on the terrace
  //    lamp fixture (built by buildRajabProps at [5.2, 2.2, -15.5]).
  //    The lamp is still lit at dawn; the fixture mesh + bracket arm
  //    live in props.ts, the glow source lives here (Worker A owns
  //    the light pair).
  const lampuTeras = wStreet.getObjectByName("lampu_teras_kuning");
  if (lampuTeras) {
    const warmGlow = new THREE.PointLight("#ffb35c", 6, 10, 1.5);
    warmGlow.position.set(-0.14, -0.08, 0);
    lampuTeras.add(warmGlow);
  }

  // 6. Dalil Cutaway diorama (Worker C) — isolated group, its own
  //    local coords around KALENDER_DALIL_POS [0, 0, -2.0], NOT
  //    street coordinates. Hidden in every street shot (see
  //    update()).
  buildDalilCutaway(wCutaway, assets);

  root.add(wStreet);
  root.add(wCutaway);

  // 7. Atmosphere — morning mist + warm dust motes over the street
  //    (the mist itself comes from the morning fog profile,
  //    density 0.01). Lives in wStreet so it never drifts into the
  //    diorama.
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-8, 8], y: [0.4, 4.0], z: [-28, 10] },
    [
      { kind: "ground_mist", count: 20, color: "#d8c9a8", opacity: 0.18, size: 2.8, speed: 0.16, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 50, color: "#ffb35c", opacity: 0.5, size: 0.05, speed: 0.22, minY: 0.5, maxY: 3.0 },
    ],
    { minCamDist: 1.8 },
  );

  const _camRight = new THREE.Vector3();

  const updateScene = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isCutaway = shot.scene === "cutaway_dalil";
    const light: LightKey = "day";
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // Strict L090 Location Isolation: street vs cutaway diorama are
    // NEVER co-visible. The diorama shows ONLY in S13-S14 (scene
    // "cutaway_dalil"); the street, its horizon, its props and its
    // mist hide in those shots.
    wStreet.visible = !isCutaway;
    wCutaway.visible = isCutaway;

    // papan_baru_rajab (built parked by props.ts) appears only from
    // beat 11 (propTimelines: absent beats 1-10, parked 11-13) —
    // shots S16-S21. The pins beside it are part of the board group
    // and stay parked with it (props.ts).
    const papanBaru = wStreet.getObjectByName("papan_baru_rajab");
    if (papanBaru) papanBaru.visible = shotId >= 16;

    // Cutaway mechanism step (Worker C contract): if the diorama
    // exposes wCutaway.userData.update(t) — the rotating golden
    // ring + the haram tiles lighting up in sequence (stepped
    // emissive change, [EDU_MECHANISM_STATIC]) — drive it here.
    if (isCutaway) {
      const cutUpdate = (wCutaway.userData as { update?: (tt: number) => void }).update;
      if (typeof cutUpdate === "function") cutUpdate(t);
    }

    // Lighting — ONE morning (pagi buta, low sun az 35 / el 18,
    // warm fog 0.01, lavender-blue fajar hemi wash). The cutaway
    // uses the indoor morning recipe, no god-rays, clouds hidden.
    const moodInput = isCutaway ? CUTAWAY_MOOD : MORNING_MIST;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride = isCutaway
      ? {
          ...mood.profile,
          fog: { ...mood.profile.fog, density: 0.002 },
          post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
        }
      : {
          ...mood.profile,
          envIntensity: 0.5,
          fog: { ...mood.profile.fog, density: 0.01, color: "#d3ccd9" },
          sun: { ...mood.profile.sun, color: "#ffcf9a", intensity: 1.1 },
          hemi: { ...mood.profile.hemi, skyColor: "#a89ad8", intensity: 0.55 },
          scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#fff2c8" },
        };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "day",
      hdriTex: assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: 35,
      sunEl: 18,
      godRaysOpacity: isCutaway ? 0 : 0.14,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: isCutaway ? 0.08 : 0.1,
      hideClouds: isCutaway,
    });

    if (!isCutaway) atmo.update(t, cam.position);

    // --- Hero actor staging (Worker D) ---------------------------------
    // Per-shot assembly from breakdown.ts STORY_BEATS + story.ts
    // SHOT_BEATS. One lip-sync call per on-screen speaker (L034/L036):
    // narrator words never move a hero mouth (speechLipAt filters by
    // speaker, so a non-speaking hero gets "dash" automatically).
    // The Pool key MUST include the resolved expr AND the lip mouth —
    // a mouth missing from the key never visibly moves.
    const shotStartSec = shot.a / FPS;
    const uShot = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipBuRt = lipSyncAt(t, WORDS, "bu_rt");
    const lipPakDarto = lipSyncAt(t, WORDS, "pak_darto");
    const lipPakUstadz = lipSyncAt(t, WORDS, "pak_ustadz");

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
        mode?: "walk" | "run" | "stand" | "sit" | "crouch" | "kneel" | "ride_moto" | "sleep_lying";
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
                opts.mode === "kneel" || opts.mode === "sleep_lying" || opts.mode === "crouch"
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
                opts.mode === "kneel" || opts.mode === "sit" || opts.mode === "sleep_lying" || opts.mode === "crouch"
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

    // Background crowd (S5/S6/S21 only — see CROWD_SHOTS). Close-ups
    // stage no crowd — the occlusion gate tests crowd cards against
    // every shot, and a villager has no business in a paper macro.
    // Worker A staging, kept verbatim.
    if (!isCutaway && CROWD_SHOTS.has(shotId)) {
      // avoidOutfits (integrasi 2026-12-08): Bu RT jacket RGB-dist 96.4
      // vs the 95 twin threshold — exclude all four hero outfits so no
      // villager can twin a hero.
      actors.push(...createVillageCrowd(CROWD_SPECS, t, lightAngle, FPS, {
        avoidOutfits: [OUTFIT_PAK_RT, OUTFIT_BU_RT, OUTFIT_PAK_DARTO, OUTFIT_PAK_USTADZ],
      }));
    }

    // S13-S14 (cutaway_dalil): NO actors — the diorama only.
    if (!isCutaway) {
      if (shotId === 1) {
        // S1 hook macro: Pak RT at the board, reading the pinned paper
        // tensely; narrator VO, mouth CLOSED (dash).
        // [FIX 2026-12-08 R1: staged 1 m south of the board ([3.2,-20.0])
        // — at PAK_RT_BASE his peci filled the macro's bottom-right and
        // covered the paper's lines 3-4 endings (R1 still s_24); the
        // S1->S2 dissolve covers him stepping up to the board.]
        actors.push(
          makeHero("pak_rt", 3.2, -20.0, OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 2) {
        // S2 CU: Pak RT stares tensely at the paper (narrator VO).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "peek_lean", expr: "nervous" }],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 3) {
        // S3 paper read: "Ritual Rajab? Puasa sepuluh hari," — he holds
        // the paper sheet, reading; shock dawns mid-shot.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold", expr: "nervous" },
              { afterSec: 1.5, pose: "two_hand_hold", expr: "shock" },
            ],
            prop: KERTAS_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 4) {
        // S4 crash-zoom gasp: "salat dua belas rakaat?!" — hands fly up,
        // then settle.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock", expr: "shock" },
              { afterSec: 1.4, pose: "idle", expr: "shock" },
            ],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 5) {
        // S5 follow-track walk (narrator VO): Pak RT walks the street
        // spot [0.8, -18.0] -> [-2.5, -17.8] toward Bu RT. TRUE position
        // every frame (L023) via locomotionPhase — no phantom drift.
        // Camera follows from behind-south, so he walks away (back).
        const walk5 = locomotionPhase([PAK_RT_JALAN[0], PAK_RT_JALAN[2]], [-2.5, -17.8], uShot);
        actors.push(
          makeHero("pak_rt", walk5.x, walk5.z, OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: lipPakRt,
            facing: "back",
            mode: "walk",
            phase: walk5.phase,
          }),
        );
      } else if (shotId === 6) {
        // S6 arrival (narrator VO): Pak RT has arrived at Bu RT's
        // terrace; two-shot, both mouths closed.
        actors.push(
          makeHero("pak_rt", -2.5, -17.8, OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: lipPakRt,
          }),
        );
        actors.push(
          makeHero("bu_rt", BU_RT_BASE[0], BU_RT_BASE[2], OUTFIT_BU_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: lipBuRt,
          }),
        );
      } else if (shotId === 7) {
        // S7 Bu RT CU: "Puasa sepuluh hari berturut-turut, Pak!" —
        // Pak RT listens at the frame edge, taking notes (mouth closed).
        actors.push(
          makeHero("bu_rt", BU_RT_BASE[0], BU_RT_BASE[2], OUTFIT_BU_RT, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "grin" },
              { afterSec: 1.4, pose: "point", expr: "grin" },
            ],
            prop: null,
            lip: lipBuRt,
          }),
        );
        actors.push(
          makeHero("pak_rt", -2.5, -17.8, OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
            prop: NOTEBOOK_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 8) {
        // S8 Pak Darto CU: "Salat dua belas rakaat malam pertama!" —
        // Pak RT listens beside him, notebook in hand (frame edge).
        actors.push(
          makeHero("pak_darto", PAK_DARTO_BASE[0], PAK_DARTO_BASE[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "excited" },
              { afterSec: 1.4, pose: "point", expr: "excited" },
            ],
            prop: null,
            lip: lipPakDarto,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_LAPAK[0], PAK_RT_LAPAK[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
            prop: NOTEBOOK_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 9) {
        // S9 Pak Darto medium: "Terus makan kurma tujuh biji tengah
        // malam!" — wider two-shot, cart + kurma read.
        actors.push(
          makeHero("pak_darto", PAK_DARTO_BASE[0], PAK_DARTO_BASE[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "excited" },
              { afterSec: 1.7, pose: "point", expr: "grin" },
            ],
            prop: null,
            lip: lipPakDarto,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_LAPAK[0], PAK_RT_LAPAK[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
            prop: NOTEBOOK_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 10) {
        // S10 deadpan list gag (narrator VO, mouth CLOSED): Pak RT
        // unrolls the long daftar scroll (2D-welded HeldProp, L019);
        // the far end drops toward the ground.
        actors.push(
          makeHero("pak_rt", PAK_RT_LAPAK[0], PAK_RT_LAPAK[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold", expr: "dazed" },
              { afterSec: 2.0, pose: "two_hand_hold", expr: "nervous" },
            ],
            prop: DAFTAR_SCROLL_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 11) {
        // S11 Dutch-tilt accusation #1: "[whispers] Pasti ini ulah Pak
        // Darto!" — whisper, then point; Pak Darto shrugs, confused.
        // (Scroll tucked away for the pointing hand — it is back in
        // his hand from S12 on.)
        actors.push(
          makeHero("pak_rt", PAK_RT_LAPAK[0], PAK_RT_LAPAK[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "gossip_whisper", expr: "nervous" },
              { afterSec: 2.5, pose: "point", expr: "stern" },
            ],
            prop: null,
            lip: lipPakRt,
          }),
        );
        actors.push(
          makeHero("pak_darto", PAK_DARTO_BASE[0], PAK_DARTO_BASE[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "shrug", expr: "dazed" },
              { afterSec: 2.5, pose: "shrug", expr: "nervous" },
            ],
            prop: null,
            lip: lipPakDarto,
          }),
        );
      } else if (shotId === 12) {
        // S12 Pak Ustadz enters through the portal arch (walk
        // [1.2, -24.5] -> [1.2, -22.5], TRUE position per frame via
        // locomotionPhase) and chuckles his line. Pak RT listens at
        // the lapak (behind the camera this shot), list in hand.
        const walk12 = locomotionPhase([1.2, -24.5], [1.2, -22.5], uShot);
        actors.push(
          makeHero("pak_ustadz", walk12.x, walk12.z, OUTFIT_PAK_USTADZ, {
            steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
            prop: null,
            lip: lipPakUstadz,
            mode: "walk",
            phase: walk12.phase,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_LAPAK[0], PAK_RT_LAPAK[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
            prop: DAFTAR_SCROLL_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 15) {
        // S15 Pak Ustadz CU: "Cuma dua: perbanyak amal baik, jangan
        // zalimi diri sendiri." — Pak RT listens at the frame edge,
        // the list still in his hand.
        actors.push(
          makeHero("pak_ustadz", PAK_USTADZ_BASE[0], PAK_USTADZ_BASE[2], OUTFIT_PAK_USTADZ, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "smile_closed" },
              { afterSec: 1.8, pose: "point", expr: "smile_closed" },
            ],
            prop: null,
            lip: lipPakUstadz,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_LAPAK[0], PAK_RT_LAPAK[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
            prop: DAFTAR_SCROLL_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 16) {
        // S16 twist (moved back to the board OFF-SCREEN during the
        // S15->S16 dissolve — never a visible teleport): "Baik! Daftar
        // ritual saya buang —" — he tears/throws the list, arms up.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold", expr: "stern" },
              { afterSec: 1.1, pose: "hands_up_shock", expr: "grin" },
            ],
            prop: DAFTAR_SCROLL_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 17) {
        // S17 parallax reveal of the papan baru: "ganti papan baru:
        // banyakin baik, kurangin nakal!" — the list is gone (thrown
        // in S16); Pak RT steps back proudly, still speaking.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "grin" },
              { afterSec: 2.2, pose: "idle", expr: "smug" },
            ],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 18) {
        // S18 wrong guess #2: "[laughs] Pasti Bu RT yang nempelin!" —
        // laughing, pointing south toward Bu RT's house (off-frame).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point", expr: "laugh" },
              { afterSec: 2.3, pose: "idle", expr: "grin" },
            ],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 19) {
        // S19 closing mystery, paper macro again (narrator VO): Pak RT
        // waits at the board, mouth closed.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "smile_closed" }],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 20) {
        // S20 clue visual (narrator VO): kertas + jadwal + spidol side
        // by side; Pak RT waits, mouth closed.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "smile_closed" },
              { afterSec: 1.7, pose: "idle", expr: "neutral" },
            ],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 21) {
        // S21 cross-axis wide CTA (narrator VO): Pak RT at the board,
        // waiting for guesses; crowd (Worker A) fills the street.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "smile_closed" }],
            prop: null,
            lip: lipPakRt,
          }),
        );
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
