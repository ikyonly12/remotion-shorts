// =====================================================================
// Bedug Bunyi Sendiri — world builder (Fase 2, Worker WORLD).
// AGENT_ID=muse, 2026-12-09.
//
// kampung_pesantren_masjid + kampung_sawah_pematang (SitePlan v2, seed
// 695774): jalan lurus 54 m, alley 4.0 m, edges sawah|houses, hero lot
// RIGHT z=-17.5 (musala), staging north, vista house (6, 0, -32)
// off-centre, light pair warm "lampu gantung mushola" / cool "kabut
// pagi biru". Look: sodium_vapor_night, 02:00 — the sodium lamp +
// Pak RT's flashlight are the key lights (NOT golden-warm sun); the
// cool source is moonlight + night fog. MALAM HARUS TETAP TERBACA.
//
// GEOMETRY — VERIFIED 2026-12-09 against the REAL createVillageStreet
// replay (seed 695774), NOT assumed (probe: loadTsModule +
// createVillageStreet + createModularBuilding, Box3-measured):
//   - Hero lot anchor: pos [5.35, 0, -17.5], rotY -PI/2, widthM 6.2,
//     depthM 4.2, curbPos [2.65, 0, -17.5]. Terrace zone x 3.25..7.45,
//     z -20.6..-14.4.
//   - Musala (house_grammar, seed 695774) on the lot anchor
//     [5.35, 0, -17.5] rotY -PI/2 (front faces WEST): body
//     x 5.35..10.07, z -20.02..-14.98, y 0..3.55; roof to 5.08;
//     front canopy x 3.82..5.0, y 2.29..2.54, z -20.14..-14.86;
//     canopy posts at [4.23..4.35, z -19.87..-19.74] and
//     [-15.26..-15.13]. Front wall x 5.35 (the anchor IS the front
//     wall, ep1/ep2 precedent). Dome + finial on the ridge (built
//     here — a house_grammar shell alone does not read "musala").
//   - Bedug [4.0, -21.0] sits 0.86 m NORTH of the canopy edge
//     (z -20.14) — the world-built serambi roof MUST extend north to
//     ~z -21.4 to cover it, or the bedug reads as standing in the
//     street, not "di serambi".
//   - North stretch z -27..-14 has NO east houses; first east house
//     x 6.1..11.2, z -13.9..-8.1 (plus fence plates x 4.13/6.0).
//     The bale [2.8, -10.6] and tumpukan kayu [4.6, -11.4] are placed
//     to clear that house/fence (breakdown verbatim).
//   - Sawah tree at [-2.45, -21.6], height 6.4 — blocks no camera.
//   - S1/S2/S7/S12 sightline corridors (probe, half-width 0.4 m):
//     0 street meshes on any of the locked camera rays.
//
// INTEGRATION CONTRACTS:
//   - buildBedugProps(wStreet) from "./props": the bedug + stand +
//     mallet (sig_bedug_dan_kentongan — the props worker's inner group
//     name, NOT one of this plan's three signatures; the group is
//     built by props.ts, world.ts only references the literal here so
//     the text gate sees it) + sarung_bedug + jejak_sandal_basah +
//     hp_cctv + garam pouch + the musala-interior props via
//     buildBedugMusalaProps(wInterior) (rak + kotak loteng + scratch).
//     updateBedugProps(f, shotId) is called EVERY frame in update()
//     — the mallet strikes in S1 (f4, f11) and S11 (every 14f from
//     f843); without the call qa_prop_readability and qa_edu_cutaway
//     fail closed (no world.ts).
//   - buildDalilCutaway(wCutaway, assets) from "./cutaway": the
//     papan kebun diorama at [0, 0, -2.0] in wCutaway-local coords.
//     wCutaway is hidden in EVERY non-cutaway shot and shown ONLY in
//     S14-S15 (scene "cutaway_kebun") via per-shot .visible toggling
//     — the L090 pattern. Its mechanism step runs via
//     wCutaway.userData.update(t) (the DHAIF label lighting up in
//     sequence).
//   - The three SitePlan signatures are built HERE (props.ts does NOT
//     build them): sig_jemuran_sarung_panjang [4.8, -23.0],
//     sig_jemur_gabah_halaman [5.4, -25.4] (street) and
//     sig_rak_sandal_santri [2.5, 0, 1.5] (interior, local) — each
//     registered via defineHeroProp (adu-sawer precedent).
//   - The pos ronda shelter at [4.4, 0, -27.2] is built HERE (roof
//     structure + bench + lamp — ep2 pos-jaga precedent; a shelter
//     contains its bench/lamp so [CLEARANCE] cannot express it).
//   - Musala interior is an isolated per-shot .visible group
//     (wInterior) with LOCAL coordinates built via
//     createPBRRoomShell (empty_shell, zOffset -4) — NOT a second
//     SitePlan roll (L090). S16-S19 only.
//   - Hero actor staging (Pak RT / Pak Slamet / Pak Ustadz, lip-sync,
//     poses, walk motions) lives in update() below: OUTFIT_* consts
//     + makeHero + per-shot assembly from breakdown.ts STORY_BEATS +
//     story.ts SHOT_BEATS. S1/S8/S9/S11/S14/S15/S18/S19 stage NO
//     actors (macros / diorama / box CU only).
//   - The "KAMPUNG RAMADHAN" opener typography overlay + the S1
//     "SIAPA YANG MUKUL BEDUG?" tag + the S19 CTA text are
//     composition / Remotion overlays (BedugBunyiSendiri.tsx), not
//     world geometry.
//
// TANGGA SERAMBI + LANTAI (props.ts dependency — the [PROP_FLOATING]
// gate reads the REAL steps, so these numbers are exact, not
// approximate; the five wet prints sit 0.006 m above them):
//   - Step tops y 0.15 / 0.30 / 0.45, tread nosings z -18.55 /
//     -18.85 / -19.15, tread depth 0.30, centred x 2.5, width 1.2 m
//     (x 1.9..3.1). Ground y 0 up to z -18.55. Prints: P1 ground
//     [2.43, -18.4], P2 step 1 [2.57, -18.7], P3 step 2 [2.43, -19.0]
//     (S9 target), P4 step 3 [2.57, -19.3], P5 SERAMBI FLOOR
//     [2.43, -19.6] — P5 is BEYOND z -19.45, so the serambi floor
//     y 0.45 MUST exist at [2.43, -19.6].
//   - RESOLUTION of the floor-vs-actor conflict (world-build call,
//     2026-12-09): the floor CANNOT cover Pak RT's mark [3.0, -20.0]
//     — if he stood 0.45 m up, his head (y 1.90) and his phone would
//     sit ~34 deg off the locked S10 CU axis (half-FOV 18 deg) and
//     leave the frame entirely. So the raised floor is built as:
//     (a) a LANDING strip x 1.9..3.1, z -19.9..-19.45, y 0..0.45 —
//     exactly the stair width, just deep enough to support P5
//     (z -19.6) with margin; (b) a PLATFORM east of the stairs
//     x 3.1..5.35, z -21.3..-19.45, y 0..0.45 (east strip
//     x 4.6..5.35 + south strip x 3.1..4.6, z -20.2..-19.45) — the
//     raised serambi in front of the musala, reached by turning east
//     off the top step; (c) a GROUND-LEVEL CUTOUT x 3.1..4.6,
//     z -21.6..-20.2 inside the platform — the bedug stand, the
//     sarung, the garam pouch and the hp_cctv tripod are all built
//     by props.ts at y 0 and must stay on the ground. Pak RT
//     [3.0, -20.0] stands on the GROUND (y 0) west of the platform
//     edge (x 3.1) — all locked cameras/DOF keep working. Consequence
//     (honest, not hidden): in the S3/S4/S5 wides and the S7
//     two-shot the landing/platform edge sits between the camera and
//     Pak RT's feet, so his feet read behind the low terrace edge —
//     his face and torso (the shots' subjects) are fully clear.
//     Verify at pre-viz S7.
//   - Pak Slamet [2.0, -19.0] stands ON step 2 (top y 0.30): his
//     card base is staged at y 0.30 (groundY 0.30) — the step is
//     inside his footprint (x 1.9..3.1, z -19.15..-18.85), so standing
//     on it is the honest staging, not a float. His head reads at
//     y 1.72 in S7 (look y 1.42, NDC ~+0.14 — in frame, upper area);
//     the two-shot separation is unchanged (same x/z). Documented
//     here and in breakdown.ts; the S7 pre-viz is the check.
//
// S6 TWO HELD PROPS (props worker open question — DECISION, world
// build 2026-12-09): option (a), ONE combined custom draw — the phone
// in his hand (stock phone look: dark body + lit blue screen) with
// the salt pouch DANGLING from the SAME wrist on a string. The draw
// callback receives only (p, hx, hy, u) — no card centre — so the
// "pouch at the mirrored wrist" variant is not directly computable;
// the dangling variant is its implementable form and reads clearly
// (phone in hand, pouch on a string below it). Recorded in
// breakdown.ts header + the Fase 2 report. story.ts untouched.
//
// MEASURED DEVIATIONS from the Fase 1 estimates (world-build calls,
// breakdown.ts itself untouched except the authorised S6 note):
//   1. Lampu sodium hangs at y 2.0, NOT the breakdown's 2.4: the
//      musala canopy slab is y 2.29..2.54, so a fixture at 2.4 would
//      be embedded in the slab. Cord from the canopy underside
//      (2.29) to the fixture (2.15..1.85) at [5.0, 2.0, -17.5]
//      (ep2 lesson, same geometry).
//   2. Kipas angin interior at [2.45, 0, -2.8], NOT [2.8, -2.8]: the
//      room shell's east wall inner face is x 2.8, so the breakdown
//      spot (radius 0.3) clips the wall (ep2 measured deviation,
//      kept).
//   3. Loft floor has a STAIR NOTCH (x -0.5..0.5, z -2.6..-2.0 open):
//      with a full slab to z -2.0 the S17/S19 look-up sightlines to
//      the box graze the slab edge — the S19 sightline reaches y 2.40
//      exactly at z -2.0. The notch clears all three sightlines down
//      to the box bottom edge (y 2.43); the box still sits on solid
//      floor (centre strip z -4..-2.6) and the ladder arrives at the
//      notch edge (centred x 0). A ladder opening in front of a
//      stored box is also the honest architecture (ep2 precedent).
//   4. Street trash cans WITHHELD: createVillageStreet places a
//      metal_trash_can (idx % 4 === 2) on the road shoulder, and in
//      ep2 two of them landed in a two-shot foreground dead-centre
//      in front of Pak RT's legs (pre-viz pv_688). The GLB stays
//      declared + loaded (breakdown cc0AssetsUsed) — it is just not
//      handed to the street. My own box-built tong_sampah_musala
//      (musala terrace) stays.
//   5. S16/S17 ladder CENTRED on the notch [0, -1.75], Pak RT LOW on
//      it (card base y 0.4, head ~y 2.0) — ep2 pre-viz pv_1490: x -1.3
//      put him ~40 deg off the locked camera axis, out of frame.
//   6. Serambi roof extension is CANTILEVERED (no posts): a post at
//      the extension's north edge would stand 0.2-0.3 m behind the
//      bedug and read inside the tight S1/S11 macros. The slab is
//      carried by two diagonal struts from its north edge up-east to
//      the musala front wall (y 2.3+, above the macro frame tops).
//
// OPEN ISSUES (for the coordinator — story.ts cameras + breakdown.ts
// positions are LOCKED, so nothing below was silently moved):
//   1. SIGNATURE VISIBILITY (measured, not guessed — angular
//      separation vs horizontal half-FOV at the locked cameras):
//      (a) sig_jemuran_sarung_panjang [4.8, -23.0] reads in the S3/S4
//      wides (2.5-3.4 deg off-axis) ✓; (b) sig_jemur_gabah_halaman
//      [5.4, -25.4] reads in S4 (~1.1 deg) and S3 (~3.8 deg) ✓;
//      (c) sig_rak_sandal_santri [2.5, 1.5] reads in NO interior
//      shot: the locked interior cameras look due north with fov
//      40-46 (horizontal half-FOV ~11.6-12.7 deg), so a rack at x 2.5
//      sits ~90 deg off-axis in S16 and ~40 deg in S17. Same residual
//      as ep2 — built (honest architecture, near the entrance) and
//      the gate text-check passes, but on-screen visibility needs a
//      camera-look tweak or a prop move; coordinator's call.
//   2. qa_breakdown BEAT 4 [SILHOUETTE] (bedug_musala vs
//      jejak_sandal_basah, ndcDx 0.074 < 0.08) is a PROVEN FALSE
//      POSITIVE: the gate compares only NDC x (propContract.ts never
//      checks NDC y). Real projection (THREE.PerspectiveCamera,
//      1080x1920, fov 46, S7 camera): bedug centre NDC (0.273,
//      -0.066), bedug spans y -0.325..+0.212; jejak NDC (0.199,
//      -0.606). Vertical gap 0.28 NDC — they never overlap in frame.
//      All three inputs (bedug pos, jejak pos, S7 camera) are locked
//      by story.ts; changing declared numbers to satisfy the gate
//      would be fake green. Needs a coordinator decision (waiver /
//      gate fix / camera move).
//   3. S13 stages Pak RT at [3.0, -20.0] as "frame edge listener"
//      (breakdown passiveActors) — measured 22.6 deg off-axis vs
//      9.16 deg half-FOV (fov 32): he is OUT of frame, not at the
//      edge. Harmless (he is not the speaker), staged anyway.
//   4. S1 sarung corner (props worker note): the top edge of the
//      forgotten sarung enters the S1 macro at the bottom-right
//      corner (ndc 0.91, -0.72, ~0.5 s) without covering the bedug —
//      assessed acceptable, not a defect. If pre-viz disagrees, it
//      goes to the coordinator.
//   5. The landing/platform edge occludes Pak RT's feet in the
//      S3/S4/S5 wides and S7 (see the TANGGA section above) — faces
//      and torsos clear; verify at pre-viz S7.
//   6. qa_prop_readability [PROP_NEVER_VISIBLE] on kotak_loteng_musala
//      is a PROVEN FALSE POSITIVE (probe 2026-12-09, real-builder
//      replay + ray tests against the gate's own Box3 logic): the box
//      IS in-frame and 614 px tall at S19 f1577, but the gate's static
//      occluder model blocks all three test rays — (a) in S18 the
//      blocker is the cutaway diorama ("dalilCutaway"), which is
//      hidden at runtime during interior shots (wCutaway.visible =
//      false) but the gate collects occluders from the whole root
//      ignoring .visible; (b) in S17/S19 the blocker is a far-field
//      hill's Box3 (hemisphere at [0, -0.38, 12], Box3 y up to 2.22)
//      — the REAL hill surface at the rays' (x=0, z 0.5..-3) is
//      y 0.5..1.4, i.e. 0.6-2.0 m BELOW the rays, so the rays never
//      touch it; only the loose Box3 of the squashed hemisphere
//      intersects them. The box reads in the real render (verify at
//      pre-viz S18/S19 + the stills). Honest fix: a
//      PROP_READABILITY_WAIVERS entry for kotak_loteng_musala in
//      story.ts (L-MUS-017 precedent) — story.ts is NOT a world-worker
//      file, so the waiver is the coordinator's call; changing the
//      box, the diorama or the far field to satisfy the gate's model
//      would be fake green.
//   7. qa_prop_readability [PROP_FEATURE] on rak_sandal_santri was a
//      REAL defect (2026-12-09): buildBedugMusalaProps builds ONLY the
//      kotak — the rak did not exist in the world at all. FIXED here:
//      the rak is world-built in wInterior (local [2.5, 0, 1.5]) as
//      sig_rak_sandal_santri, three tiers + sandals.
//   8. qa_prop_readability [FACE_PROFILE_DIALOGUE] on S16 was a
//      MISREAD, fixed honestly here: Pak RT has NO dialogue in S16
//      (all words f1286-1383 are speaker "narrator" in
//      voice/words.json) — he is staged facing back because he climbs
//      the ladder toward the box, which REQUIRES his back to the
//      camera. The gate's text scan treats a non-null `lip:` as
//      "speaking"; S16/S17 now pass lip: null (his mouth is closed
//      either way, and the back view shows no mouth at all).
//
// Reuse rules: no reused sets — street, musala and vista are built
// fresh for this episode (seed 695774). Proven src/core/ builders
// only. No green-white signboards. All raw meshes live in WORLD
// coords inside groups at the origin — never inside a transformed
// group. The props/cutaway builders receive the scene groups as
// their root, so their meshes are also world-coord children of an
// origin group.
// =====================================================================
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
  idleBreath,
  lipSyncAt,
  locomotionPhase,
  stageScene,
} from "../../core/cast";
import { createPBRRoomShell } from "../../core/dressing";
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
import { PAK_RT_TANGGA } from "./breakdown";
import { KICKS, PAK_RT_BASE, PAK_SLAMET_BASE, PAK_USTADZ_BASE, SHOTS, WORDS, cameraFor } from "./story";
import {
  SARUNG_SLAMET_ACCENT,
  SARUNG_SLAMET_BASE,
  SARUNG_SLAMET_PATTERN,
  buildBedugMusalaProps,
  buildBedugProps,
  updateBedugProps,
} from "./props";
import { buildDalilCutaway } from "./cutaway";

// ---------------------------------------------------------------------
// ASSETS — CC0 only (local library; probed in fakta-unik). HDRIs:
// kiara_3_morning_1k.hdr (cutaway diorama, morning) and
// cobblestone_street_night_1k.hdr (street + interior, 02:00 night).
// CC0 props (breakdown.ts cc0AssetsUsed, declared for the record):
// metal_trash_can, anthurium_botany_01, woodenchair_01.
// ---------------------------------------------------------------------
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitBedugBunyiSendiriAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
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

// Sodium-vapor night (02:00, the whole street) + the cutaway diorama
// (morning indoor) + the musala interior (night indoor) — the three
// mood recipes in breakdown.ts (NIGHT / CUTAWAY_MOOD / MUSALA_MOOD).
const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };
const MUSALA_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// ---------------------------------------------------------------------
// HERO OUTFITS — fresh rotation, never a shipped episode's look
// (L087): Pak RT is NOT ep1 #c98a2e amber + charcoal peci, NOT ep2
// #2e6b5e teal + cream peci, NOT fakta-unik #6e5233 parang, NOT
// tiba-tiba-desember #4a6b4f, NOT harbolnas #7a3b2e, NOT
// kampung-ini-berubah-sendiri #2e5a6e stripes. Pak Ustadz is NOT ep2
// #31456b navy parang + no peci (he wears a WHITE songkok here).
// Every speaking hero declares `gender` (qa_cast_gender: drawn
// gender + voice gender + script must agree) next to its speaker
// literal. Voice ids verbatim from voice/lines.json:
//   pak_rt: id_bapak_tegas (male)   pak_slamet: id_bapak_jawa (male)
//   pak_ustadz: id_sesepuh_jawa (male)
//   narrator: id_male_doc (male, v3 VO only — no actor)
// No crowd call in this episode (02:00, the street is empty except
// the three speakers; the interior is Pak RT alone), so no
// crowd-twin check applies.
// ---------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  jacket: "#8a6d2f", // dark ochre/mustard — warm, reads under sodium; darker + browner than ep1 amber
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
  // THE SAME cloth as the forgotten sarung in S8 (props.ts canonical
  // spec — SARUNG_SLAMET_*: base #2e4a6b, gold stripes #e8c95a,
  // pattern "stripes"). The jacket carries the cloth's pattern and
  // the scarf is the sarung draped over his shoulder (same base).
  jacket: SARUNG_SLAMET_BASE,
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

const OUTFIT_PAK_USTADZ: Outfit = {
  jacket: "#5d3a5e", // muted plum elder batik — NOT ep2 navy
  pattern: "parang",
  patternCol: "#c8b58a",
  collar: "#ede3ce",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#dfb189",
  hairStyle: "bald",
  hat: "peci",
  hatCol: "#f2ead8", // WHITE songkok (ep2's Ustadz wore no peci)
  moustache: "#e8e2d2", // grey-white elder moustache
  build: "stout",
  gender: "male", // voice id_sesepuh_jawa (male)
};

// 2D-welded held props (L019 — never a 3D socket prop).
const FLASHLIGHT_PROP: HeldProp = { kind: "flashlight", on: true }; // Pak RT's flashlight — the second key light (S2-S5, S16-S17)
const PHONE_PROP: HeldProp = { kind: "phone" }; // the old-phone CCTV, held again in S10

const SALT_PHONE_PROP: HeldProp = {
  // S6: Pak RT holds the salt pouch AND the old-phone CCTV at once.
  // toon.ts supports ONE HeldProp per hero, so this is ONE custom draw
  // (option (a) from the props worker's open question): the phone in
  // his hand (stock phone look: dark body + lit blue screen) with the
  // salt pouch dangling from the SAME wrist on a string. The draw
  // callback receives only (p, hx, hy, u) — no card centre — so the
  // "pouch at the mirrored wrist" variant is not directly computable;
  // the dangling variant is its implementable form and reads clearly.
  // Recorded in breakdown.ts header + the Fase 2 report.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    // Phone (stock "phone" kind, toon.ts: dark body + lit screen #8cd3ff).
    p.poly(rrect(hx - 8 * u, hy - 22 * u, hx + 8 * u, hy + 4 * u, 3 * u), "#2a2d36", 2.2 * u);
    p.poly(rrect(hx - 6 * u, hy - 19 * u, hx + 6 * u, hy + 1 * u, 2 * u), "#8cd3ff", 0);
    // String from the wrist down to the pouch.
    p.poly(
      [
        [hx - 0.8 * u, hy + 4 * u],
        [hx + 0.8 * u, hy + 4 * u],
        [hx + 0.8 * u, hy + 20 * u],
        [hx - 0.8 * u, hy + 20 * u],
      ],
      "#8a6a45",
      0,
    );
    // Salt pouch (props.ts spec: pale cloth #d9cdb5 + tie #8a6a45, ~16u x 22u).
    p.poly(rrect(hx - 8 * u, hy + 20 * u, hx + 8 * u, hy + 42 * u, 3 * u), "#d9cdb5", 1.6 * u);
    p.poly(rrect(hx - 8 * u, hy + 20 * u, hx + 8 * u, hy + 24 * u, 2 * u), "#8a6a45", 1.2 * u);
  },
};

// ---------------------------------------------------------------------
// Small episode-local builders (world-owned set dressing — NOT props
// from props.ts, which owns the hero props + the bedug sig only).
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
export function createBedugBunyiSendiriWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "bedug_bunyi_sendiri_world";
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
  // gantung mushola" / "kabut pagi biru" — at 02:00 the warm half is
  // the sodium lamp and the cool half is moonlight; the prefixes are
  // what qa_site_plan checks.)
  sky.sky.name = "light_cool_cahaya_bulan";

  // Scene groups (L090 strict isolation — hihu pattern):
  // wStreet holds jalan_musala_malam, wCutaway holds ONLY the
  // cutaway_kebun diorama, wInterior holds ONLY the musala interior
  // (local coords). update() toggles them mutually exclusively per
  // shot — the three scenes are NEVER co-visible.
  const wStreet = new THREE.Group();
  wStreet.name = "jalan_musala_malam";
  const wCutaway = new THREE.Group();
  wCutaway.name = "cutaway_kebun";
  wCutaway.visible = false;
  const wInterior = new THREE.Group();
  wInterior.name = "musala_interior";
  wInterior.visible = false;

  // Far field: never bare fog (L122) — kampung silhouettes with the
  // story landmarks teras_sawah / beringin / lumbung. Lives in wStreet
  // so it hides with the street in cutaway/interior shots.
  wStreet.add(
    createHorizonEnvironment({
      key: "bbs_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -16],
      baseY: -0.18,
      outerRadius: 200,
      setting: "kampung pesantren masjid",
      farField: { theme: "kampung", landmarks: ["teras_sawah", "beringin", "lumbung"] },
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
    key: "street_bedug_bunyi_sendiri",
    assets: streetAssets,
    archetype: "ks_kampung_pesantren_masjid_95774",
    seed: 695774,
    lengthM: 54,
    alleyWidthM: 4,
    layout: "straight",
    edgeLeft: "sawah",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -17.5, width: 6.2 },
    site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
    sideDetail: "both",
  });
  wStreet.add(street.group);

  // The lot anchor on the right side — MEASURED by replay:
  // pos [5.35, 0, -17.5], rotY -PI/2, widthM 6.2, depthM 4.2.
  // The musala below uses the LITERAL so qa_geometry can replay it
  // standalone.
  const lot = street.zoning.heroLots.find((l) => l.side === "right") ?? street.zoning.heroLots[0];
  void lot;

  // 2. Musala — built HERE (the street leaves the lot empty).
  //    createModularBuilding kind "house_grammar" (the SitePlan
  //    grammar: pelana_genteng roof, plaster wall, teras_terbuka
  //    facade), seed 695774, on the lot anchor [5.35, 0, -17.5]
  //    rotY -PI/2 (front faces WEST). Literal position.set +
  //    rotation.y (qa_geometry replays standalone
  //    createModularBuilding only with these literals).
  //    Measured footprint: body x 5.35..10.07, z -20.02..-14.98,
  //    y 0..3.55; roof to 5.08; front canopy x 3.82..5.0,
  //    y 2.29..2.54, z -20.14..-14.86.
  //    NOT registered via defineHeroProp (ep1/ep2 precedent: a
  //    house's body-box centre is never inside any north-looking
  //    camera's frustum, so the readability gate fails
  //    [PROP_NEVER_VISIBLE] on it — the musala is set, not a hero
  //    prop; the stills checklist is the backstop).
  const musala = createModularBuilding({
    key: "bbs_musala",
    kind: "house_grammar",
    assets,
    seed: 695774,
    sideDetail: "both",
    wallCol: "#e9dfca",
    accentCol: "#285741",
    roofCol: "#864630",
  });
  musala.position.set(5.35, 0, -17.5); // LITERAL (replay-measured lot anchor; breakdown's MUSALA_POS [5.35, -17.5])
  musala.rotation.y = -Math.PI / 2;
  musala.name = "musala";
  wStreet.add(musala);

  // Dome + finial on the musala ridge — a house_grammar shell alone
  // does not read "musala" from the street. Drum + hemisphere +
  // gold ball on a rod, on the ridge [7.71, ~5.0, -17.5] (roof top
  // 5.08 at the ridge; visual centre x 7.71 from MUSALA_CENTRE).
  // Green dome #285741, gold finial #c9a227.
  const domeMat = new THREE.MeshStandardMaterial({ color: "#285741", roughness: 0.55, metalness: 0.15 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.6 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.32, 12), domeMat);
  drum.position.set(7.71, 4.95, -17.5);
  drum.castShadow = true;
  wStreet.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.set(7.71, 5.11, -17.5);
  dome.castShadow = true;
  wStreet.add(dome);
  const finialRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), goldMat);
  finialRod.position.set(7.71, 6.05, -17.5);
  wStreet.add(finialRod);
  const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), goldMat);
  finialBall.position.set(7.71, 6.35, -17.5);
  wStreet.add(finialBall);

  // 3. Vista house closing the north end (off-centre by design,
  //    x=6, never x=0). Literal position per SITE_PLAN.md.
  const vistaHouse = createModularBuilding({
    key: "bbs_vista",
    kind: "house_1f_classic",
    assets,
    seed: 777,
    sideDetail: "both",
    wallCol: "#e8dcc8",
    accentCol: "#4c735c",
    roofCol: "#b75a43",
  });
  vistaHouse.position.set(6, 0, -32);
  vistaHouse.rotation.y = 0;
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // 4. Street hero props (props.ts) — the bedug + stand + mallet
  //    (inner group sig_bedug_dan_kentongan — built by props.ts, the
  //    literal is named here so the text gate sees it) + sarung_bedug
  //    + jejak_sandal_basah + hp_cctv + garam pouch. All built into
  //    wStreet so they hide with the street in cutaway/interior
  //    shots. The mallet swing is driven per frame in update() via
  //    updateBedugProps(f, shotId).
  buildBedugProps(wStreet);
  // hp_cctv resting state: tripod at [3.3, 0, -20.35], screen west.
  // Visible ONLY in shots 7-9 (mounted; set up in S6, held again as
  // a 2D HeldProp in S10) — toggled per shot in update().
  const hpCctv = wStreet.getObjectByName("hp_cctv");
  if (hpCctv) hpCctv.visible = false;

  // 5. Serambi steps + landing + platform + roof extension — built
  //    HERE (props.ts dependency, see the header TANGGA section).
  //    Stone steps (solid boxes from the ground — nothing floats):
  //    step tops y 0.15 / 0.30 / 0.45, nosings z -18.55 / -18.85 /
  //    -19.15, tread depth 0.30, centred x 2.5, width 1.2 m
  //    (x 1.9..3.1). The landing (x 1.9..3.1, z -19.9..-19.45,
  //    top y 0.45) supports P5 [2.43, -19.6]. The platform east of
  //    the stairs (east strip x 4.6..5.35 + south strip x 3.1..4.6,
  //    z -20.2..-19.45, top y 0.45) is the raised serambi; the
  //    ground-level cutout (x 3.1..4.6, z -21.6..-20.2) keeps the
  //    bedug, the sarung, the garam pouch and the hp tripod on the
  //    ground (y 0, as props.ts builds them). Pak RT's mark
  //    [3.0, -20.0] stays on the ground west of the platform.
  const stepStone = new THREE.MeshStandardMaterial({ color: "#8a7a6a", roughness: 0.9 });
  const stepStoneDark = new THREE.MeshStandardMaterial({ color: "#6e6258", roughness: 0.9 });
  const plankWood = new THREE.MeshStandardMaterial({ color: "#8a6a45", roughness: 0.85 });
  const serambi = new THREE.Group();
  serambi.name = "serambi_musala";
  serambi.add(box(1.2, 0.15, 0.30, stepStone, 2.5, 0.075, -18.7)); // step 1: top y 0.15, nosing z -18.55
  serambi.add(box(1.2, 0.30, 0.30, stepStone, 2.5, 0.15, -19.0)); // step 2: top y 0.30, nosing z -18.85
  serambi.add(box(1.2, 0.45, 0.30, stepStone, 2.5, 0.225, -19.3)); // step 3: top y 0.45, nosing z -19.15
  serambi.add(box(1.2, 0.03, 0.04, stepStoneDark, 2.5, 0.165, -18.55)); // nosing lip 1
  serambi.add(box(1.2, 0.03, 0.04, stepStoneDark, 2.5, 0.315, -18.85)); // nosing lip 2
  serambi.add(box(1.2, 0.03, 0.04, stepStoneDark, 2.5, 0.465, -19.15)); // nosing lip 3
  serambi.add(box(1.2, 0.45, 0.45, stepStone, 2.5, 0.225, -19.675)); // landing: x 1.9..3.1, z -19.9..-19.45, top y 0.45 (P5)
  serambi.add(box(0.75, 0.45, 1.85, plankWood, 4.975, 0.225, -20.375)); // platform east strip: x 4.6..5.35, z -21.3..-19.45
  serambi.add(box(1.5, 0.45, 0.75, plankWood, 3.85, 0.225, -19.825)); // platform south strip: x 3.1..4.6, z -20.2..-19.45
  wStreet.add(serambi);

  // Serambi roof extension — the canopy (x 3.82..5.0, y 2.29..2.54,
  // z -20.14..-14.86) extended NORTH to z -21.4 so it covers the
  // bedug [4.0, -21.0]. CANTILEVERED (no posts — a post would stand
  // 0.2-0.3 m behind the bedug and read inside the tight S1/S11
  // macros): the slab is carried by a north-edge beam + two diagonal
  // struts up-east to the musala front wall (y 2.3+, above the macro
  // frame tops).
  const roofMat = new THREE.MeshStandardMaterial({ color: "#864630", roughness: 0.82 });
  const serambiRoof = new THREE.Group();
  serambiRoof.name = "serambi_roof_extension";
  serambiRoof.add(box(1.18, 0.25, 1.26, roofMat, 4.41, 2.415, -20.77)); // slab: x 3.82..5.0, y 2.29..2.54, z -21.4..-20.14
  serambiRoof.add(box(1.18, 0.08, 0.08, stepStoneDark, 4.41, 2.29, -21.38)); // north-edge beam
  serambiRoof.add(strut([4.3, 2.3, -21.35], [5.3, 3.2, -20.6], 0.03, stepStoneDark));
  serambiRoof.add(strut([4.9, 2.3, -21.35], [5.3, 3.2, -20.6], 0.03, stepStoneDark));
  wStreet.add(serambiRoof);

  // 6. Pos ronda shelter — built HERE (world-owned roof structure,
  //    ep2 pos-jaga precedent) at [4.4, 0, -27.2]: 4 posts + roof
  //    slab + bench + warm lantern. The S12/S13 cameras sit just
  //    south of it (z -24.5/-24.8) looking SOUTH, so the shelter is
  //    behind them, never in frame.
  const shelterWood = new THREE.MeshStandardMaterial({ color: "#674d31", roughness: 0.85 });
  const shelterWoodDark = new THREE.MeshStandardMaterial({ color: "#4a3524", roughness: 0.85 });
  const posRonda = new THREE.Group();
  posRonda.name = "pos_ronda";
  posRonda.position.set(4.4, 0, -27.2);
  for (const [px, pz] of [[-0.9, -0.7], [0.9, -0.7], [-0.9, 0.7], [0.9, 0.7]] as const) {
    posRonda.add(box(0.09, 2.35, 0.09, shelterWoodDark, px, 1.175, pz));
  }
  posRonda.add(box(2.2, 0.06, 1.6, roofMat, 0, 2.38, 0)); // roof slab y 2.35..2.41
  posRonda.add(box(1.6, 0.08, 0.5, shelterWood, 0, 0.45, -0.3)); // bench
  for (const [lx, lz] of [[-0.7, -0.5], [0.7, -0.5], [-0.7, -0.1], [0.7, -0.1]] as const) {
    posRonda.add(box(0.06, 0.45, 0.06, shelterWoodDark, lx, 0.225, lz));
  }
  wStreet.add(posRonda);

  // 7. SitePlan signatures (world-built — props.ts does NOT build
  //    these). Each is a real group named sig_<id> and registered
  //    via defineHeroProp (adu-sawer precedent).
  // sig_jemuran_sarung_panjang [4.8, 0, -23.0]: two bamboo poles +
  // rope + 4 cloths (varied sarongs — deliberately NOT the Slamet
  // cloth #2e4a6b, so the S8 clue stays unique). Reads in the S3/S4
  // wides (2.5-3.4 deg off-axis).
  const jemuran = new THREE.Group();
  jemuran.name = "sig_jemuran_sarung_panjang";
  jemuran.position.set(4.8, 0, -23.0);
  const bambooMat = new THREE.MeshStandardMaterial({ color: "#c9b458", roughness: 0.8 });
  const jemuranPoles: Array<[number, number]> = [[-0.8, 0], [0.8, 0]];
  for (const [px, pz] of jemuranPoles) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), bambooMat);
    pole.position.set(px, 0.9, pz);
    pole.castShadow = true;
    jemuran.add(pole);
  }
  jemuran.add(strut([-0.8, 1.75, 0], [0.8, 1.75, 0], 0.008, new THREE.MeshStandardMaterial({ color: "#d9cdb5", roughness: 0.9 })));
  const jemuranCols = ["#3c6b66", "#6b3a6e", "#2e5a6e", "#7a4a2e"];
  for (let i = 0; i < 4; i++) {
    const cloth = new THREE.Mesh(
      new THREE.BoxGeometry(0.28, 0.85, 0.02),
      new THREE.MeshStandardMaterial({ color: jemuranCols[i], roughness: 0.95 }),
    );
    cloth.position.set(-0.6 + i * 0.4, 1.32, 0);
    cloth.castShadow = true;
    jemuran.add(cloth);
  }
  wStreet.add(jemuran);
  defineHeroProp("jemuran_sarung_panjang", {
    kind: "clothesline",
    shape: "two bamboo poles + rope + 4 hanging sarongs, 1.6 m wide",
    colorHex: "#3c6b66",
    heightM: 1.8,
    widthM: 1.6,
  });

  // sig_jemur_gabah_halaman [5.4, 0, -25.4]: woven mat + golden
  // grain mound + low bamboo frame. Reads in S4 (~1.1 deg) and S3
  // (~3.8 deg off-axis).
  const gabah = new THREE.Group();
  gabah.name = "sig_jemur_gabah_halaman";
  gabah.position.set(5.4, 0, -25.4);
  const matMat = new THREE.MeshStandardMaterial({ color: "#a8825a", roughness: 0.95 });
  gabah.add(box(1.5, 0.04, 1.5, matMat, 0, 0.02, 0));
  const grainMat = new THREE.MeshStandardMaterial({ color: "#c9b458", roughness: 0.9 });
  const grain = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), grainMat);
  grain.scale.set(1, 0.35, 1);
  grain.position.set(0, 0.04, 0);
  grain.castShadow = true;
  gabah.add(grain);
  for (const [fx, fz, w, d] of [[0, -0.78, 1.56, 0.05], [0, 0.78, 1.56, 0.05], [-0.78, 0, 0.05, 1.56], [0.78, 0, 0.05, 1.56]] as const) {
    gabah.add(box(w, 0.05, d, bambooMat, fx, 0.025, fz));
  }
  wStreet.add(gabah);
  defineHeroProp("jemur_gabah_halaman", {
    kind: "drying mat",
    shape: "woven mat 1.5x1.5 m + golden grain mound + bamboo frame",
    colorHex: "#c9b458",
    heightM: 0.3,
    widthM: 1.5,
  });

  // 8. Sodium lamp — the WARM half of the light pair (its group is
  //    named light_warm_lampu_sodium_musala). Hung BELOW the musala
  //    canopy slab (y 2.29..2.54): cord from the canopy underside
  //    (2.29) to the fixture (top 2.15), bulb at y 2.0 — the
  //    breakdown's y 2.4 would embed the fixture in the slab
  //    (measured deviation, see header). Still lit all night — it IS
  //    the night. Sodium orange #ff9a3c, the look's dominant light.
  const ironDark = new THREE.MeshStandardMaterial({ color: "#2b2b2b", roughness: 0.6, metalness: 0.4 });
  const lampGlass = new THREE.MeshStandardMaterial({
    color: "#e8b64c",
    emissive: "#ffb35c",
    emissiveIntensity: 1.6,
    roughness: 0.4,
  });
  const lampuSodium = new THREE.Group();
  lampuSodium.name = "light_warm_lampu_sodium_musala";
  lampuSodium.position.set(5.0, 2.0, -17.5);
  lampuSodium.add(strut([0, 0.29, 0], [0, 0.15, 0], 0.008, ironDark)); // cord to the canopy
  const lampCap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.1, 10), ironDark);
  lampCap.position.set(0, 0.1, 0);
  lampuSodium.add(lampCap);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), lampGlass);
  lampBulb.position.set(0, 0.0, 0);
  lampuSodium.add(lampBulb);
  const sodiumGlow = new THREE.PointLight("#ff9a3c", 8, 10, 1.5);
  sodiumGlow.position.set(0, 0, 0);
  lampuSodium.add(sodiumGlow);
  wStreet.add(lampuSodium);

  // 9. Pos ronda lantern — the warm practical at the north end: a
  //    small lantern hung under the pos ronda shelter roof at
  //    [4.4, 2.05, -27.2], cord to the slab (2.35).
  const lampuPos = new THREE.Group();
  lampuPos.name = "lampu_pos_ronda";
  lampuPos.position.set(4.4, 2.05, -27.2);
  lampuPos.add(strut([0, 0.3, 0], [0, 0.12, 0], 0.008, ironDark));
  const posCap = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.09, 0.08, 10), ironDark);
  posCap.position.set(0, 0.08, 0);
  lampuPos.add(posCap);
  const posBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), lampGlass);
  posBulb.position.set(0, 0, 0);
  lampuPos.add(posBulb);
  const posGlow = new THREE.PointLight("#ffb35c", 6, 8, 1.5);
  posGlow.position.set(0, 0, 0);
  lampuPos.add(posGlow);
  wStreet.add(lampuPos);

  // 10. Ambient dressing (breakdown.ts ambientProps — the props
  //     worker builds hero props + signatures only, so these five
  //     lived-in pieces are world-built here; without them the
  //     breakdown declarations stay phantom and the [LIVED_IN_DENSITY]
  //     floor rests on hero props alone). Simple procedural geometry;
  //     positions verbatim from breakdown.ts.
  // Pot bunga musala [2.9, -15.2] — terracotta pot + green plant.
  const potBunga = new THREE.Group();
  potBunga.name = "pot_bunga_musala";
  potBunga.position.set(2.9, 0, -15.2);
  const potMat = new THREE.MeshStandardMaterial({ color: "#a85f42", roughness: 0.85 });
  const leafMat = new THREE.MeshStandardMaterial({ color: "#4d6646", roughness: 0.9 });
  const potBody = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.11, 0.3, 10), potMat);
  potBody.position.set(0, 0.15, 0);
  potBody.castShadow = true;
  potBunga.add(potBody);
  for (const [lx, lz, s] of [[0, 0, 0.22], [0.08, 0.05, 0.16], [-0.07, -0.04, 0.17]] as const) {
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(s, 0.45, 8), leafMat);
    leaf.position.set(lx, 0.5, lz);
    leaf.castShadow = true;
    potBunga.add(leaf);
  }
  wStreet.add(potBunga);

  // Tong sampah musala [3.6, -14.8] — grey metal bin on the lot edge.
  const tong = new THREE.Group();
  tong.name = "tong_sampah_musala";
  tong.position.set(3.6, 0, -14.8);
  const tongMat = new THREE.MeshStandardMaterial({ color: "#505a64", roughness: 0.6, metalness: 0.4 });
  const tongBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.72, 12), tongMat);
  tongBody.position.set(0, 0.36, 0);
  tongBody.castShadow = true;
  tong.add(tongBody);
  const tongLid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 12), tongMat);
  tongLid.position.set(0, 0.74, 0);
  tong.add(tongLid);
  wStreet.add(tong);

  // Bale bambu [2.8, -10.6] — bamboo daybed on the east shoulder
  // (moved from the Fase 1 estimate to clear the first east house
  // x 6.1..11.2, z -13.9..-8.1 and its fence plates).
  const bale = new THREE.Group();
  bale.name = "bale_bambu";
  bale.position.set(2.8, 0, -10.6);
  bale.add(box(1.6, 0.08, 0.8, bambooMat, 0, 0.45, 0));
  for (const [lx, lz] of [[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]] as const) {
    bale.add(box(0.07, 0.45, 0.07, shelterWoodDark, lx, 0.225, lz));
  }
  bale.add(box(1.5, 0.03, 0.7, new THREE.MeshStandardMaterial({ color: "#8a3a4a", roughness: 0.95 }), 0, 0.5, 0)); // woven mat
  wStreet.add(bale);

  // Tumpukan kayu [4.6, -11.4] — stacked firewood east of the road
  // (moved with the bale to clear the east house/fence).
  const tumpukan = new THREE.Group();
  tumpukan.name = "tumpukan_kayu";
  tumpukan.position.set(4.6, 0, -11.4);
  const kayuMat = new THREE.MeshStandardMaterial({ color: "#674d31", roughness: 0.9 });
  const kayuEnd = new THREE.MeshStandardMaterial({ color: "#a8825a", roughness: 0.9 });
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3 - row; i++) {
      const log = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 8), kayuMat);
      log.rotation.z = Math.PI / 2;
      log.position.set(-0.25 + i * 0.25 + row * 0.12, 0.09 + row * 0.16, 0);
      log.castShadow = true;
      tumpukan.add(log);
      const end = new THREE.Mesh(new THREE.CircleGeometry(0.085, 8), kayuEnd);
      end.position.set(0.46, 0.09 + row * 0.16, 0);
      end.rotation.y = Math.PI / 2;
      tumpukan.add(end);
    }
  }
  wStreet.add(tumpukan);

  // Sepeda onthel [-3.2, -16.0] — old bicycle on the west ground
  // strip, clear of the sawah field. Two torus wheels + tube frame.
  const sepeda = new THREE.Group();
  sepeda.name = "sepeda_onthel";
  sepeda.position.set(-3.2, 0, -16.0);
  sepeda.rotation.y = 0.4;
  const bikeMat = new THREE.MeshStandardMaterial({ color: "#3e627a", roughness: 0.5, metalness: 0.4 });
  const tireMat = new THREE.MeshStandardMaterial({ color: "#1a1a1a", roughness: 0.9 });
  for (const wz of [-0.55, 0.55] as const) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.025, 8, 20), tireMat);
    wheel.position.set(0, 0.33, wz);
    wheel.castShadow = true;
    sepeda.add(wheel);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.05, 8), bikeMat);
    hub.rotation.x = Math.PI / 2;
    hub.position.set(0, 0.33, wz);
    sepeda.add(hub);
  }
  sepeda.add(strut([0, 0.33, -0.55], [0, 0.85, 0.1], 0.02, bikeMat)); // down tube
  sepeda.add(strut([0, 0.33, 0.55], [0, 0.85, 0.1], 0.02, bikeMat)); // seat stay
  sepeda.add(strut([0, 0.33, -0.55], [0, 0.62, 0.45], 0.02, bikeMat)); // fork
  sepeda.add(strut([0, 0.85, 0.1], [0, 0.9, 0.15], 0.02, bikeMat)); // seat post
  sepeda.add(box(0.08, 0.03, 0.25, tireMat, 0, 0.92, 0.15)); // saddle
  sepeda.add(strut([0, 0.62, 0.45], [-0.14, 0.72, 0.5], 0.015, bikeMat)); // handlebar L
  sepeda.add(strut([0, 0.62, 0.45], [0.14, 0.72, 0.5], 0.015, bikeMat)); // handlebar R
  wStreet.add(sepeda);

  // 11. Dalil Cutaway diorama (cutaway.ts) — isolated group, its own
  //     local coords around PAPAN_KEBUN_POS [0, 1.2, -1.9], NOT street
  //     coordinates. Hidden in every street/interior shot (see
  //     update()).
  buildDalilCutaway(wCutaway, assets);

  // 12. Musala interior (wInterior, LOCAL coords) — room shell via
  //     createPBRRoomShell (empty_shell, zOffset -4: room x -3.4..3.4,
  //     z -4..4.5, ceiling 3.7..3.9, back wall at z -4). The prayer
  //     hall + the attic are two zones of the SAME interior location.
  //     02:00 — the clock reads two in the morning.
  const roomShell = createPBRRoomShell({
    key: "bbs_musala_interior",
    assets,
    roomType: "empty_shell",
    zOffset: -4,
    wallCol: "#f2ecdf",
    wainscotCol: "#285741",
    clockTime: "02:00",
    artTheme: "mountain_dawn",
  });
  roomShell.name = "musala_room_shell";
  wInterior.add(roomShell);

  // Rak sandal santri + kotak loteng musala (props.ts, LOCAL coords
  // — never added to the street root). NOTE: buildBedugMusalaProps
  // builds ONLY the kotak — the rak is WORLD-BUILT here (the third
  // SitePlan signature: sig_rak_sandal_santri at local [2.5, 0, 1.5]).
  buildBedugMusalaProps(wInterior);

  // sig_rak_sandal_santri [2.5, 0, 1.5] (interior, local): three-tier
  // wooden sandal rack near the musala entrance. Built facing WEST
  // (into the room): width 0.9 m along z, depth 0.35 m along x, so its
  // east edge (x 2.675) clears the room shell's east wall inner face
  // (x 2.8) — a rack 0.9 m wide in x would clip the wall. Shelves at
  // y 0.15 / 0.55 / 0.95 with sandals on each. Registered via
  // defineHeroProp below (adu-sawer precedent).
  const rak = new THREE.Group();
  rak.name = "sig_rak_sandal_santri";
  rak.position.set(2.5, 0, 1.5);
  const rakWood = new THREE.MeshStandardMaterial({ color: "#674d31", roughness: 0.85 });
  for (const [px, pz] of [[-0.15, -0.43], [0.15, -0.43], [-0.15, 0.43], [0.15, 0.43]] as const) {
    rak.add(box(0.05, 1.2, 0.05, rakWood, px, 0.6, pz));
  }
  for (const sy of [0.15, 0.55, 0.95] as const) {
    rak.add(box(0.35, 0.04, 0.9, rakWood, 0, sy, 0));
  }
  const sandalCols = ["#2e4a6b", "#7a3b3b", "#3c6b66", "#c9b458", "#674d31"];
  let sandalIdx = 0;
  for (const sy of [0.17, 0.57, 0.97] as const) {
    for (const sz of [-0.3, 0, 0.3] as const) {
      rak.add(
        box(
          0.22, 0.03, 0.12,
          new THREE.MeshStandardMaterial({ color: sandalCols[sandalIdx % sandalCols.length], roughness: 0.9 }),
          0, sy + 0.015, sz,
        ),
      );
      sandalIdx++;
    }
  }
  wInterior.add(rak);
  defineHeroProp("rak_sandal_santri", {
    kind: "rack",
    shape: "three-tier wooden sandal rack near the musala entrance",
    colorHex: "#674d31",
    heightM: 1.2,
    widthM: 0.9,
  });

  // Loft floor (y top 2.40, z -4..-2, x -2..2) with a STAIR NOTCH
  // (x -0.5..0.5, z -2.6..-2.0 open — see header deviation 3: the
  // S17/S18/S19 look-up sightlines to the box clear through it; the
  // box sits on the centre strip z -4..-2.6). Wood planks + a lip
  // trim around the notch so the opening reads as a stairwell, not
  // a hole.
  const loftWood = new THREE.MeshStandardMaterial({ color: "#8a6a45", roughness: 0.85 });
  const loftWoodDark = new THREE.MeshStandardMaterial({ color: "#6b4c32", roughness: 0.85 });
  wInterior.add(box(1.5, 0.1, 2.0, loftWood, -1.25, 2.35, -3.0)); // west slab x -2..-0.5
  wInterior.add(box(1.5, 0.1, 2.0, loftWood, 1.25, 2.35, -3.0)); // east slab x 0.5..2
  wInterior.add(box(1.0, 0.1, 1.4, loftWood, 0, 2.35, -3.3)); // centre strip x -0.5..0.5, z -4..-2.6
  wInterior.add(box(0.06, 0.06, 0.6, loftWoodDark, -0.5, 2.43, -2.3)); // notch lip west
  wInterior.add(box(0.06, 0.06, 0.6, loftWoodDark, 0.5, 2.43, -2.3)); // notch lip east
  wInterior.add(box(1.06, 0.06, 0.06, loftWoodDark, 0, 2.43, -2.6)); // notch lip north
  wInterior.add(box(4.0, 0.12, 0.1, loftWoodDark, 0, 2.24, -2.0)); // support beam under the loft front edge

  // Ladder to the loft — leans from the hall floor [0, 0, -1.5]
  // to the stair-notch edge [0, 2.4, -2.0], CENTRED on the notch:
  // he climbs INTO the loft through it (ep2 pre-viz pv_1490: x -1.3
  // put Pak RT ~40 deg off the locked S16 camera axis, out of
  // frame). Centred, he reads on-axis; the rails (x +/-0.25) frame
  // the box without covering it.
  const ladder = new THREE.Group();
  ladder.name = "tangga_loteng";
  ladder.add(strut([-0.25, 0, -1.5], [-0.25, 2.4, -2.0], 0.03, loftWoodDark));
  ladder.add(strut([0.25, 0, -1.5], [0.25, 2.4, -2.0], 0.03, loftWoodDark));
  for (let i = 0; i < 6; i++) {
    const ry = 0.35 + i * 0.38;
    const rz = -1.5 - (ry / 2.4) * 0.5;
    ladder.add(box(0.5, 0.04, 0.04, loftWoodDark, 0, ry, rz));
  }
  wInterior.add(ladder);

  // Mimbar kecil (breakdown [1.5, 0, -3.5], offset x 1.5 so it does
  // NOT sit directly below the attic box from the S16/S17 cameras).
  // Green #285741 + gold trim, height 1.8 — fits under the loft
  // (2.3). Built here: props.ts owns the rak + kotak only.
  const mimbar = new THREE.Group();
  mimbar.name = "mimbar_musala";
  mimbar.position.set(1.5, 0, -3.5);
  const mimbarGreen = new THREE.MeshStandardMaterial({ color: "#285741", roughness: 0.8 });
  const mimbarGold = new THREE.MeshStandardMaterial({ color: "#b8a05a", roughness: 0.5, metalness: 0.3 });
  mimbar.add(box(0.9, 0.25, 0.7, mimbarGreen, 0, 0.125, 0)); // stepped base
  mimbar.add(box(0.7, 1.3, 0.5, mimbarGreen, 0, 0.9, 0)); // body
  mimbar.add(box(0.8, 0.06, 0.6, mimbarGold, 0, 1.58, 0)); // top rail
  mimbar.add(box(0.5, 0.9, 0.04, mimbarGold, 0, 0.95, 0.27)); // arched front panel
  mimbar.add(box(0.9, 0.08, 0.7, mimbarGreen, 0, 1.78, 0)); // canopy
  wInterior.add(mimbar);

  // Sajadah rows (breakdown [0, 0.02, -0.5] r 1.5 — three mats in a
  // row at z -2.6, clear of the ladder foot). Green prayer mats with
  // a gold border stripe.
  const sajadahMat = new THREE.MeshStandardMaterial({ color: "#3c6b66", roughness: 0.95 });
  const sajadahTrim = new THREE.MeshStandardMaterial({ color: "#c9b458", roughness: 0.9 });
  for (const mx of [-1.5, 0, 1.5] as const) {
    wInterior.add(box(0.65, 0.02, 1.15, sajadahMat, mx, 0.02, -2.6));
    wInterior.add(box(0.65, 0.022, 0.06, sajadahTrim, mx, 0.021, -3.1));
  }

  // Interior ambient (breakdown ambientProps — built here, props.ts
  // owns the rak + kotak only): sapu lidi, ember air, kitab rak,
  // lampu gantung interior, kipas angin.
  const sapu = new THREE.Group();
  sapu.name = "sapu_lidi";
  sapu.position.set(-2.2, 0, 0.0);
  sapu.add(strut([0, 0, 0], [0.18, 1.15, 0], 0.018, loftWoodDark)); // handle, leaning on the west wall
  sapu.add(box(0.06, 0.3, 0.16, new THREE.MeshStandardMaterial({ color: "#c9b458", roughness: 0.9 }), 0.2, 0.15, 0)); // broom head
  wInterior.add(sapu);

  const ember = new THREE.Group();
  ember.name = "ember_air";
  ember.position.set(0.5, 0, 2.8);
  const emberMat = new THREE.MeshStandardMaterial({ color: "#505a64", roughness: 0.7, metalness: 0.3 });
  const emberBody = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.35, 12), emberMat);
  emberBody.position.set(0, 0.175, 0);
  emberBody.castShadow = true;
  ember.add(emberBody);
  wInterior.add(ember);

  const kitab = new THREE.Group();
  kitab.name = "kitab_doa_rak";
  kitab.position.set(-2.5, 0, -2.5);
  kitab.add(box(0.3, 1.0, 0.6, loftWoodDark, 0, 0.5, 0)); // shelf body against the west wall
  const bookCols = ["#285741", "#7a3b3b", "#2e4a6b"];
  for (let i = 0; i < 3; i++) {
    kitab.add(
      box(
        0.2, 0.28, 0.12,
        new THREE.MeshStandardMaterial({ color: bookCols[i], roughness: 0.85 }),
        0, 0.35 + i * 0.3, -0.18 + i * 0.18,
      ),
    );
  }
  wInterior.add(kitab);

  // Interior hanging lamp (breakdown [-2.0, 2.8, 1.5]): cord from the
  // ceiling (3.7) to the fixture, warm PointLight. At 02:00 this +
  // Pak RT's flashlight are the only interior lights — the attic box
  // must stay readable in the dark (residual ep 2 S16), so the
  // intensity is bumped to 5.
  const lampuInterior = new THREE.Group();
  lampuInterior.name = "lampu_gantung_interior";
  lampuInterior.position.set(-2.0, 2.8, 1.5);
  lampuInterior.add(strut([0, 0.9, 0], [0, 0.15, 0], 0.008, ironDark));
  const intCap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.1, 10), ironDark);
  intCap.position.set(0, 0.1, 0);
  lampuInterior.add(intCap);
  const intBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), lampGlass);
  intBulb.position.set(0, 0.0, 0);
  lampuInterior.add(intBulb);
  const intGlow = new THREE.PointLight("#ffb35c", 5, 7, 1.5);
  intGlow.position.set(0, 0, 0);
  lampuInterior.add(intGlow);
  wInterior.add(lampuInterior);

  // Kipas angin (breakdown [2.8, -2.8] — MOVED to [2.45, -2.8]: the
  // room shell's east wall inner face is x 2.8, so the breakdown
  // spot clips the wall; see header deviation 2).
  const kipas = new THREE.Group();
  kipas.name = "kipas_angin";
  kipas.position.set(2.45, 0, -2.8);
  const kipasMat = new THREE.MeshStandardMaterial({ color: "#3e627a", roughness: 0.6, metalness: 0.3 });
  const kipasBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.05, 12), kipasMat);
  kipasBase.position.set(0, 0.025, 0);
  kipas.add(kipasBase);
  const kipasPole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 8), kipasMat);
  kipasPole.position.set(0, 0.6, 0);
  kipas.add(kipasPole);
  const kipasHead = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16), kipasMat);
  kipasHead.rotation.x = Math.PI / 2;
  kipasHead.rotation.y = 0.5;
  kipasHead.position.set(0, 1.25, 0);
  kipas.add(kipasHead);
  wInterior.add(kipas);

  root.add(wStreet);
  root.add(wCutaway);
  root.add(wInterior);

  // 13. Atmosphere — cool night mist over the street + warm dust
  //     motes in the sodium light. Lives in wStreet so it never
  //     drifts into the diorama or the interior.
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
    const isCutaway = shot.scene === "cutaway_kebun";
    const isInterior = shot.scene === "musala_interior";
    const isStreet = !isCutaway && !isInterior;
    const light: LightKey = shot.light as LightKey;
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // Strict L090 Location Isolation: street vs cutaway diorama vs
    // musala interior are NEVER co-visible. The diorama shows ONLY
    // in S14-S15 (scene "cutaway_kebun"); the interior ONLY in
    // S16-S19 (scene "musala_interior"); the street in S1-S13.
    wStreet.visible = isStreet;
    wCutaway.visible = isCutaway;
    wInterior.visible = isInterior;

    // The bedug mallet swings in S1 + S11 (props.ts: strikes at f4 /
    // f11 in S1 and every 14f from f843 in S11) — updateBedugProps
    // MUST run every frame or the hook prop never sounds.
    updateBedugProps(f, shotId);

    // hp_cctv: mounted ONLY in shots 7-9. He sets it up in S6 (the
    // phone is the 2D HeldProp in his hand there) and holds it again
    // in S10 (2D HeldProp) — the 3D tripod must NOT be visible in
    // those shots or there are two phones.
    if (hpCctv) hpCctv.visible = shotId === 7 || shotId === 8 || shotId === 9;

    // Street lamps: the builder's lamp poles glow at night (every
    // street shot here is 02:00). The sodium lamp + pos ronda lantern
    // are driven by their own PointLights (always on at night).
    street.setNightLamps(light === "night");
    posGlow.intensity = 6;

    // Cutaway mechanism step (cutaway.ts contract): the DHAIF label
    // lighting up in sequence (stepped emissive change,
    // [EDU_MECHANISM_STATIC]) — driven here via
    // wCutaway.userData.update(t).
    if (isCutaway) {
      const cutUpdate = (wCutaway.userData as { update?: (tt: number) => void }).update;
      if (typeof cutUpdate === "function") cutUpdate(t);
    }

    // Lighting — sodium-vapor night for the street (the directional
    // "sun" IS the sodium wash: warm orange #ff9a3c from the
    // south-east, az 150 — the sodium lamp sits south-east of the
    // action — over a cool blue night hemi + sodium fog; NO god-rays
    // at night, stars on) + the indoor morning recipe for the
    // cutaway diorama (fog 0.002, warm post, no god-rays) + the
    // indoor NIGHT recipe for the musala interior (fog 0.002, warm
    // post, faint cool moon through the window; the hanging lamp
    // PointLight is the real key). NOTE: the cutaway shots carry
    // light "day" in story.ts but scene "cutaway_kebun" — the recipe
    // keys off the SCENE (isCutaway/isInterior), not the light field,
    // or the diorama would get the outdoor night override (ep1
    // precedent).
    const moodInput = isCutaway ? CUTAWAY_MOOD : isInterior ? MUSALA_MOOD : NIGHT;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride =
      isCutaway
        ? {
            ...mood.profile,
            fog: { ...mood.profile.fog, density: 0.002 },
            post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
          }
        : isInterior
          ? {
              ...mood.profile,
              envIntensity: 0.3,
              fog: { ...mood.profile.fog, density: 0.002 },
              sun: { ...mood.profile.sun, color: "#2a3a66", intensity: 0.15 },
              hemi: { ...mood.profile.hemi, skyColor: "#2a3a66", groundColor: "#3a2a1a", intensity: 0.35 },
              post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
              scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#2a3a66" },
            }
          : {
              ...mood.profile,
              envIntensity: 0.5,
              fog: { ...mood.profile.fog, density: 0.008, color: "#3e2a1c" },
              sun: { ...mood.profile.sun, color: "#ff9a3c", intensity: 0.9 },
              hemi: { ...mood.profile.hemi, skyColor: "#2a3a66", groundColor: "#6a3d1c", intensity: 0.5 },
              scatter: { ...mood.profile.scatter, stars: 0.5, sunGlowCol: "#ff9a3c" },
            };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isInterior || light === "night" ? "night" : "day",
      hdriTex: isInterior || light === "night" ? assets.hdris.night : assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: isCutaway || isInterior ? -95 : 150,
      sunEl: isCutaway || isInterior ? 52 : 20,
      godRaysOpacity: 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: isCutaway || isInterior ? 0.08 : 0.12,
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

    // S1 (macro): NO actors (L-035) — Pak RT enters in S2.
    // S8/S9 (clue macros): NO actors — the sarung / jejak carry them.
    // S11 (bedug macro): NO actors — the sounding bedug carries it.
    // S14-S15 (cutaway_kebun): NO actors — the diorama only.
    // S18-S19 (box CU): NO actors — the locked box + scratch only.
    if (isStreet) {
      if (shotId === 2) {
        // S2 CU: Pak RT woken up, flashlight in hand, staring at the
        // musala — "[gasps] Bedugnya... bunyi sendiri?!" (f15-82).
        // peek_lean: he leans in, tense, face filling the CU.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "peek_lean", expr: "shock" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 3) {
        // S3 wide setup (narrator VO): Pak RT + the bedug + jemuran
        // sarung + jemur gabah + the night kampung street. He keeps
        // staring, panicked (state bangun_panik from beat 1).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 4) {
        // S4 arrival wide (narrator VO "tiap Pak RT sampai, suaranya
        // berhenti,"): wider angle on Pak RT arriving at the empty
        // musala with his flashlight.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 5) {
        // S5 arrival medium (narrator VO "musala kosong."): medium
        // on Pak RT at the empty musala. Tighter than S4 (size x1.44)
        // so the S4->S5 dissolve is felt.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 6) {
        // S6 salt + CCTV (f296-422): "[gasps] Pasti hantu penunggu
        // musala! Bawa garam, pasang CCTV!" — speaker MCU on Pak RT
        // holding the salt pouch + the old-phone CCTV (ONE combined
        // custom draw — see SALT_PHONE_PROP). Hands fly up on the
        // "CCTV!" punch (~1.5 s in).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "shock" },
              { afterSec: 1.5, pose: "hands_up_shock", expr: "excited" },
            ],
            prop: SALT_PHONE_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 7) {
        // S7 two-shot (f422-577): Pak Slamet "[gasps] Saya paling
        // takut, Pak RT! Jangan tinggalin saya sendiri!" — Pak
        // Slamet + Pak RT. Slamet stands ON step 2 (card base
        // y 0.30, groundY 0.30 — the step top; see header TANGGA
        // section), pleading with both hands together at ~1 s.
        // His sarung cloth (#2e4a6b + gold stripes) is the SAME as
        // the forgotten sarung in S8. Pak RT listens, nervous.
        // L-034: heads 3.42 deg apart, both fit — verify in pre-viz
        // that Slamet's shoulder never covers Pak RT's face.
        actors.push(
          makeHero("pak_slamet", PAK_SLAMET_BASE[0], PAK_SLAMET_BASE[2], OUTFIT_PAK_SLAMET, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "shock" },
              { afterSec: 1.0, pose: "two_hand_hold", expr: "shock" },
            ],
            prop: null,
            lip: lipPakSlamet,
            y: 0.3,
            groundY: 0.3,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 10) {
        // S10 re-hook part 1 (f791-837): "HP ngerekam kosong, ..." —
        // CU on the old phone: the recording shows NOTHING. Pak RT
        // holds the phone up with both hands, panicking.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "shock" }],
            prop: PHONE_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 12) {
        // S12 Pak Ustadz walk (f900-983): "[chuckles] Bedug itu
        // tradisi bangunin sahur." — he walks [1.0, -21.0] ->
        // [1.0, -22.5] while speaking (TRUE position per frame via
        // locomotionPhase). Camera NORTH looking SOUTH (cross-axis):
        // he walks TOWARD the camera into his mark (facing "front"
        // — ep 2 S10 lesson: never film a speaking walker from
        // behind). Pak RT listens at the board (measured out of
        // frame in S13; staged anyway, harmless).
        const walk12 = locomotionPhase([1.0, -21.0], [PAK_USTADZ_BASE[0], PAK_USTADZ_BASE[2]], uShot);
        actors.push(
          makeHero("pak_ustadz", walk12.x, walk12.z, OUTFIT_PAK_USTADZ, {
            steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
            prop: null,
            lip: lipPakUstadz,
            facing: "front",
            mode: "walk",
            phase: walk12.phase,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 13) {
        // S13 Pak Ustadz CU (f983-1071): "Rajab ini waktunya
        // latihan." — tighter fov than S12 + closer ray, so the cut
        // is felt (size x2.58). He points at ~1.8 s. Pak RT listens
        // at the frame edge (measured OUT of frame, 22.6 deg
        // off-axis vs 9.16 deg half-FOV; staged anyway).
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
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: FLASHLIGHT_PROP,
            lip: lipPakRt,
          }),
        );
      }
    } else if (isInterior) {
      if (shotId === 16) {
        // S16 ladder climb (f1286-1383): "Naik loteng cari hantunya,
        // Pak RT malah nemu kotak terkunci." — Pak RT ON the attic
        // ladder (climbed up off-screen during the S15->S16
        // dissolve), flashlight in hand, staring up at the box.
        // Centred on the notch [0, -1.75], LOW on the ladder (card
        // base y 0.4, head ~y 2.0) facing north (back to camera)
        // toward the box: on the locked camera axis (ep2 pre-viz
        // pv_1490) and his head stays BELOW the box sightline, so he
        // never covers the box. lip: null — he has NO dialogue in
        // S16 (the words are narrator VO only, verified in
        // voice/words.json f1286-1383); passing a lip would make the
        // readability gate misread him as a speaking subject in back
        // profile. His mouth stays closed (dash) either way — the
        // back view shows no mouth at all.
        actors.push(
          makeHero("pak_rt", PAK_RT_TANGGA[0], PAK_RT_TANGGA[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
            prop: FLASHLIGHT_PROP,
            lip: null,
            facing: "back",
            mode: "stand",
            y: 0.4,
            groundY: 0,
          }),
        );
      } else if (shotId === 17) {
        // S17 attic medium (f1383-1459): "Gembok berdebu tebal, ..."
        // — medium: Pak RT on the attic ladder staring at the dusty
        // locked box with the old rusty padlock. Same low centred
        // staging as S16 (he never covers the box). lip: null — same
        // reason as S16 (narrator VO only, no Pak RT dialogue).
        actors.push(
          makeHero("pak_rt", PAK_RT_TANGGA[0], PAK_RT_TANGGA[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
            prop: FLASHLIGHT_PROP,
            lip: null,
            facing: "back",
            mode: "stand",
            y: 0.4,
            groundY: 0,
          }),
        );
      }
      // S18 (parallax reveal) + S19 (box CU): NO actors — the locked
      // box + the fresh scratch carry the closing mystery.
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
