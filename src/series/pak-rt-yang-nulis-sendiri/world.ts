// =====================================================================
// Pak RT Yang Nulis Sendiri?! — world builder (Fase 2, Worker WORLD).
// AGENT_ID=muse, 2026-12-09.
//
// kampung_pesantren_masjid + kampung_pinggir_rel (SitePlan v2, seed
// 725766): jalan lurus 58 m, alley 4.6 m, edges rel|houses, hero lot
// RIGHT z=2.5 (musala), staging north, vista house (6, 0, -34)
// off-centre, light pair warm "lampu gantung mushola" / cool "kabut
// pagi biru". Look: fresh_green_daylight, pagi cerah 07:00 + SATU
// FLASHBACK semalam (S5-S7, night).
//
// GEOMETRY — VERIFIED 2026-12-09 against the REAL createVillageStreet
// replay (seed 725766), NOT assumed (probe: loadTsModule +
// createVillageStreet + createModularBuilding, Box3-measured):
//   - Hero lot anchor: pos [5.65, 0, 2.5], rotY -PI/2, widthM 6.2,
//     depthM 4.2, curbPos [2.95, 0, 2.5]. Terrace x 3.55..7.75,
//     z -0.6..5.6 (Fase 1 mengira lot x 2.3..8.8, centre [5.4, 2.5] —
//     lot NYATA lebih sempit di barat).
//   - Musala (house_grammar, seed 725766) on the lot anchor
//     [5.65, 0, 2.5] rotY -PI/2 (front faces WEST): body
//     x 5.65..9.99, z 0.20..4.80, y 0..3.63; roof slabs to y 5.16;
//     front canopy slab x 4.12..5.30, z 0.08..4.92, y 2.29..2.54.
//     Front wall x 5.65 (the anchor IS the front wall, ep1 precedent).
//     Dome + finial on the ridge (built here — a house_grammar shell
//     alone does not read "musala").
//   - East house b1 (north): body x 4.41..9.39, z -25.55..-20.09 — the
//     papan pos ronda [4.0, -21.0] stands 0.41 m WEST of its west
//     wall, on the front yard; its canopy slab (x 2.95..4.16,
//     z -23.31..-20.81, y 2.29..2.52) overhangs the board's cap roof
//     (top 2.27) by 0.02 m — no intersection. Pak RT [3.0, -21.0]
//     stands west of b1, clear. Meja ronda [3.5, -19.3] is 0.79 m
//     south of b1's south wall (-20.09) — clear.
//   - East house b2 (mid): body x 5.47..11.30, z -17.78..-11.81 — the
//     jemuran [4.6, -14.0] clears its west wall by 0.87 m; Bu RT
//     [4.5, -17.0] stands under b2's canopy (y 2.32..2.55), clear.
//   - Vista house (house_1f_classic @ 6, 0, -34) Box3
//     x 2.53..9.47, z -39.49..-32.47 — its north 2.5 m runs past the
//     declared tanah_utara (z >= -37); the horizon ground disc
//     underlays it, so it never floats on void (ep1 precedent).
//   - West edge is the REL embankment (x -15.25..-4.17) — no actor,
//     prop or camera stands on the track bed; the sepeda_onthel
//     [-3.6, -16.0] sits on the west ground (breakdown verbatim).
//
// INTEGRATION CONTRACTS:
//   - buildPakRtProps(wStreet) from "./props": all street props
//     incl. the three SitePlan signatures —
//     sig_jemuran_sarung_panjang, sig_pos_jaga_penjaga (shelter +
//     kentongan) — and the board papers (kertas/jadwal, S1-fixed
//     sizes). The rak + kotak live in buildPakRtMusalaProps.
//     The six breakdown ambientProps (pot/kursi/tong/bale/kayu/
//     sepeda) are built HERE (§5b) — the props worker builds hero
//     props + signatures only.
//     (qa_site_plan.mjs scans THIS file's text for the sig_ literals
//     and light_warm_/light_cool_, so they are named here; the real
//     objects live in props.ts.)
//   - buildPakRtMusalaProps(wInterior, assets) from "./props": rak
//     sandal santri (sig_rak_sandal_santri, local [2.5, 0, 1.5]) +
//     kotak loteng musala (local [0, 2.6, -3.0], loft floor y 2.4).
//   - buildDalilCutaway(wCutaway, assets) from "./cutaway": the papan
//     doa diorama at [0, 0, -2.0] in wCutaway-local coords. wCutaway
//     is hidden in EVERY non-cutaway shot and shown ONLY in S12-S13
//     (scene "cutaway_doa") via per-shot .visible toggling in
//     update() — the hihu L090 pattern. Its mechanism step runs via
//     wCutaway.userData.update(t) (DHAIF label emissive sequence).
//   - Meja ronda (tabletop y 0.80) is built HERE (props.ts depends on
//     it: the table kertas + buku doa rest on it).
//   - Musala interior is an isolated per-shot .visible group
//     (wInterior) with LOCAL coordinates built via
//     createPBRRoomShell (empty_shell, zOffset -4) — NOT a second
//     SitePlan roll (L090). S14-S17 only.
//   - Hero actor staging (Pak RT / Bu RT / Pak Darto / Pak Ustadz,
//     lip-sync, poses, walk motions) lives in update() below:
//     OUTFIT_* consts + makeHero + per-shot assembly from
//     breakdown.ts STORY_BEATS + story.ts SHOT_BEATS.
//     S1 stages NO actors (L-035); S12-S13 + S17 stage no actors
//     (cutaway diorama / box CU only).
//   - The "KAMPUNG RAMADHAN" opener typography overlay + the S1
//     "TULISAN YANG SAMA" tag + the S17 CTA text are composition /
//     Remotion overlays (PakRtYangNulisSendiri.tsx), not world
//     geometry.
//
// MEASURED DEVIATIONS from the Fase 1 estimates (world-build calls,
// breakdown.ts itself untouched except the authorised S1 spacing):
//   1. Lampu gantung mushola hangs at y 2.0, NOT the breakdown's
//      2.4: the musala canopy slab is y 2.29..2.54, so a fixture at
//      2.4 would be embedded in the slab. Cord from the canopy
//      underside (2.29) to the fixture (2.15..1.85) at [5.0, 2.0, 2.5].
//   2. Kipas angin interior at [2.45, 0, -2.8], NOT [2.8, -2.8]: the
//      room shell's east wall inner face is x 2.8, so the breakdown
//      spot (radius 0.3) clips the wall.
//   3. Loft floor has a STAIR NOTCH (x -0.5..0.5, z -2.6..-2.0 open):
//      with a full slab to z -2.0 the S17 look-up sightline (camera
//      [0, 2.2, -1.0] -> box [0, 2.6, -3.0]) hides the box front
//      below y 2.56 — most of the padlock — and the S16 sightline
//      grazes the slab corner. The notch clears both sightlines
//      down to the box bottom edge (y 2.43); the box still sits on
//      solid floor (centre strip z -4..-2.6) and the ladder arrives
//      at the notch edge (centred x 0). A ladder opening in front
//      of a stored box is also the honest architecture.
//   4. Pos jaga shelter slab (props.ts, y 2.35..2.41) passes through
//      b1's canopy slab (y 2.29..2.52) where they overlap in XZ —
//      the two roofs read as joined vernacular roofing from the
//      street cameras; NOT silently moved (props worker's file).
//   5. S1 SIGHTLINE CLEARANCE (pre-viz pv_7, 2026-12-09): b1's
//      rolled front-yard jemuran (2 poles + rope + 4 cloths) + yard
//      tree (trunk + canopy) at x ~3.4, z -21.2..-19.7 stood 0.6 m
//      west of the board, dead on the locked S1 macro sightline —
//      trunk crossed the kertas title, poles crossed its body, a
//      blue cloth read as a stray panel. Rolled yard clutter, NOT
//      a signature: those meshes are removed after the street build
//      (centre-filtered box x 3.2..3.6, y 0..3.5, z -21.6..-19.5).
//   6. Street trash cans WITHHELD (pre-viz pv_688): the street's
//      auto metal_trash_can (idx % 4 === 2) lands two bins in the
//      S8 two-shot foreground, dead-centre in front of Pak RT's
//      legs. The GLB stays declared + loaded; it is just not handed
//      to createVillageStreet. My box-built tong_sampah_musala stays.
//   7. S7: NO actor staged (pre-viz pv_570) — the sleep_desk card's
//      face filled the 0.9 m macro (head at the look target), the
//      paper was invisible. The whisper is VO; the paper + doa book
//      carry the clue. No marker in S7 either (2D HeldProp only).
//   8. S16 ladder CENTRED on the notch [0, -1.75], Pak RT LOW on it
//      (card base y 0.4, head ~y 2.0) — first build at x -1.3 put
//      him ~40 deg off the locked camera axis, out of frame (pv_1490).
//
// OPEN ISSUES (for the coordinator — story.ts cameras + breakdown.ts
// positions are LOCKED, so nothing below was silently moved):
//   1. SIGNATURE VISIBILITY (measured, not guessed — angular
//      separation vs horizontal half-FOV at the locked cameras):
//      (a) jemuran_sarung_panjang [4.6, -14.0] reads in NO shot:
//      S3/S8 look north from z -17.5/-14.5 (jemuran is behind them);
//      S10 (the only south-looking wide) puts it 15-18 deg off-axis
//      vs 13.4 deg half-FOV — ~0.6 m outside the right frame edge.
//      (b) rak_sandal_santri [2.5, 1.5] reads in NO interior shot:
//      S14 puts it ~90 deg off-axis (due east of the camera), S15
//      ~40 deg vs 14.7 deg half-FOV. (c) mimbar_musala [1.5, -3.5]
//      is 26-29 deg off-axis in S15 vs 14.7 deg half-FOV — out of
//      frame. Fix needs a camera-look tweak or a prop move —
//      coordinator's call; the stills checklist will confirm.
//   2. S10/S11 stage Pak RT at [3.0, -21.0] as "frame edge listener"
//      (breakdown passiveActors) — measured 20-28 deg off-axis vs
//      9-13 deg half-FOV: he is OUT of frame in both shots, not at
//      the edge. Harmless (he is not the speaker), but the beat
//      intent overstates his presence.
//   3. S8 Pak Darto: pre-viz pv_688 confirms the probe flag — he is
//      fully OUT of frame at the shot end (f688), not "laughing at
//      the frame edge" as the beat says. Bu RT + Pak RT read clean.
//   4. S16 BOX SLIVER (pre-viz pv_1490): from the locked y-1.2
//      camera the sightline over the loft front edge (y 2.40 at
//      z -2.0) reaches only y 2.77 at the box front — the box reads
//      as its lid sliver (blue-grey in the dim interior light),
//      NOT the hero locked box. The loft notch + centred ladder +
//      low Pak RT (head below the box sightline) are the world-side
//      mitigation; a real fix needs the S16 camera raised to
//      y ~2.35+ (computed: camera y 2.30 sees the box bottom at the
//      edge exactly, y 2.35 clears it) or the box moved to the notch
//      edge (breaks S17's framing). Coordinator's call — S17's
//      macro (camera y 2.7, above the loft) is where the cliffhanger
//      box lands; verify it in the stills.
//   5. S7 paper text reads ~90 deg rotated in the macro (pre-viz
//      pv_570): the table kertas lies flat, rotation.z 0.5 (props.ts),
//      and the locked S7 camera looks from the west, so the lines run
//      bottom-to-top. Legible ("1. PUASA 10 HARI", "2. SALAT 12
//      RAKAAT" are crisp) and the paper is recognisable as the S1
//      paper, but not ideal. Aligning it needs the paper's rotation
//      changed in props.ts (rotation.z ~-1.05 for this camera) —
//      that would tilt it oddly in S5/S6 wides. Coordinator's call;
//      minor.
//   6. S6 HAND CU (pre-viz pv_470): the locked camera looks at the
//      hand/paper [3.2,1.0,-19.3], but the sleep_desk card's HEAD
//      sits right at the look target and fills the frame (face CU,
//      eyes closed) — the hand/marker/paper are NOT visible. The
//      beat still lands (closed-eyes whisper "Puasa sepuluh hari..."
//      + S7's paper macro right after), but S6's subject (hand
//      writing) is not filmed. No world-side fix: any staging that
//      keeps his hand on the paper keeps his head in the 1.7 m CU.
//      A camera re-aim (pull back / shoot the hand from the south
//      so the head leaves the frame) is the coordinator's call.
//
// Reuse rules: no reused sets — street, musala and vista are built
// fresh for this episode (seed 725766). Proven src/core/ builders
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
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import {
  BU_RT_BASE,
  MEJA_RONDA_POS,
  PAK_DARTO_BASE,
  PAK_RT_BASE,
  PAK_RT_DENGAR,
  PAK_RT_MUSALA,
  PAK_RT_TIDUR,
  PAK_USTADZ_BASE,
} from "./breakdown";
import { KICKS, SHOTS, WORDS, cameraFor } from "./story";
import { buildPakRtMusalaProps, buildPakRtProps } from "./props";
import { buildDalilCutaway } from "./cutaway";

// ---------------------------------------------------------------------
// ASSETS — CC0 only (local library; probed in fakta-unik). HDRIs:
// kiara_3_morning_1k.hdr (day + musala interior, 07:00 morning) and
// cobblestone_street_night_1k.hdr (night flashback S5-S7). CC0 props
// (breakdown.ts cc0AssetsUsed, declared for the record — the ep2
// props are procedural, no GLB is placed by props.ts/cutaway.ts):
// metal_trash_can, anthurium_botany_01, woodenchair_01.
// ---------------------------------------------------------------------
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitPakRtYangNulisSendiriAssets(): Promise<{ assets: LoadedAssets }> {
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

// Fresh green daylight (07:00, ONE morning) + night flashback
// (S5-S7, semalam) + the musala interior / cutaway indoor recipes
// (breakdown.ts DAYLIGHT / NIGHT_FLASHBACK / MUSALA_MOOD / CUTAWAY_MOOD).
const DAYLIGHT = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const NIGHT_FLASHBACK = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const MUSALA_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// Interior warga (S14-S15) — flanking Pak RT just behind him, the
// only spots inside the locked cameras' narrow (~11-15 deg
// horizontal half-FOV) cones: w1 [-0.7, -2.5] reads at ~9-13 deg
// off-axis, w2 [0.3, -2.4] at ~12 deg. Both stand between the
// sajadah rows (z -2.6) so nobody stands on a mat edge.
const WARGA_SPECS: CrowdVillagerSpec[] = [
  { id: "w1", x: -0.7, z: -2.5, facing: "front", expr: "smile_closed", armPose: "idle" },
  { id: "w2", x: 0.3, z: -2.4, facing: "front", expr: "neutral", armPose: "two_hand_hold" },
];

// ---------------------------------------------------------------------
// HERO OUTFITS — fresh rotation, never a shipped episode's look
// (L087): Pak RT is NOT ep1 #c98a2e amber + charcoal peci, NOT
// fakta-unik #6e5233 parang + cream peci, NOT tiba-tiba-desember
// #4a6b4f + black peci, NOT harbolnas #7a3b2e, NOT
// kampung-ini-berubah-sendiri #2e5a6e stripes + dark-brown peci.
// Every speaking hero declares `gender` (qa_cast_gender: drawn
// gender + voice gender + script must agree) next to its speaker
// literal. Voice ids verbatim from voice/lines.json:
//   pak_rt: id_bapak_tegas (male)     bu_rt: id_ibu_sepuh (female)
//   pak_darto: id_bapak_jawa (male)   pak_ustadz: id_sesepuh_jawa (male)
//   narrator: id_male_casual (male, v2 VO only — no actor)
// Crowd-twin check (cast.ts isOutfitTooSimilar): each hero jacket is
// RGB-dist > 95 from every same-hat crowd-bank entry and uses a
// pattern no same-hat crowd entry uses, so no villager can twin a
// hero even though the crowd call passes no avoidOutfits... (it DOES
// pass avoidOutfits — see update() — belt and braces).
// ---------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  jacket: "#2e6b5e", // deep teal-green — calm-morning RT, stout + moustache + peci
  collar: "#ede3ce",
  pants: "#26221e",
  boots: "#1f1813",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#f2e4ce", // cream peci (jacket, not hat, carries the rotation)
  moustache: "#1e1a18",
  stubble: true,
  build: "stout",
  gender: "male", // voice id_bapak_tegas (male)
};

const OUTFIT_BU_RT: Outfit = {
  jacket: "#6b3a6e", // purple kebaya, dotted, maroon hijab
  pattern: "dots",
  patternCol: "#f2e4ce",
  collar: "#ede3ce",
  pants: "#3a3532",
  boots: "#2a231f",
  skin: "#e6b896",
  hat: "hijab",
  hatCol: "#7a3b3b",
  build: "adult",
  gender: "female", // voice id_ibu_sepuh (female)
};

const OUTFIT_PAK_DARTO: Outfit = {
  jacket: "#a85f2e", // burnt-orange seller, plain, farmer caping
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
  jacket: "#31456b", // navy elder batik, sarung scarf, bald +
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

// 2D-welded held props (L019 — never a 3D socket prop). The doa book
// is the built-in "book" kind; the pos ronda marker is a custom Pen
// draw welded to the right wrist (S6 sleep-writing CU).
const BOOK_PROP: HeldProp = { kind: "book", col: "#285741" }; // small green doa book (S9 find + S14 calm reading)

const MARKER_PROP: HeldProp = {
  // Black pos ronda marker, cap off (S6): short barrel + exposed felt
  // tip, welded to the right wrist while Pak RT sleep-writes.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(rrect(hx - 3 * u, hy - 14 * u, hx + 3 * u, hy + 10 * u, 2 * u), "#1a1a1a", 1.6 * u);
    p.poly(rrect(hx - 3.4 * u, hy + 8 * u, hx + 3.4 * u, hy + 12 * u, 1 * u), "#9c382c", 1.2 * u);
    p.poly(
      [[hx - 2 * u, hy + 12 * u], [hx + 2 * u, hy + 12 * u], [hx, hy + 19 * u]],
      "#232a4a",
      1.2 * u,
    );
  },
};

// ---------------------------------------------------------------------
// Small episode-local builders (world-owned set dressing — NOT props
// from props.ts, which owns the hero props + signatures only).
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
export function createPakRtYangNulisSendiriWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "pak_rt_yang_nulis_sendiri_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Sky rig at the root (hihu precedent — shared by all three scenes;
  // the per-shot lighting re-colours it). shadowRange 28 (tight
  // crisp shadows, playbook §1C).
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  // Cool half of the light pair: the MORNING FOG itself (blue haze +
  // cool wash over a cyan fresh-green sky) — NOT a second lamp. The
  // sky dome carries the name so the light pair is traceable as a
  // visible object: light_cool_kabut_pagi_biru.
  sky.sky.name = "light_cool_kabut_pagi_biru";

  // Scene groups (L090 strict isolation — hihu pattern):
  // wStreet holds jalan_pesantren_rel, wCutaway holds ONLY the
  // cutaway_doa diorama, wInterior holds ONLY the musala interior
  // (local coords). update() toggles them mutually exclusively per
  // shot — the three scenes are NEVER co-visible.
  const wStreet = new THREE.Group();
  wStreet.name = "jalan_pesantren_rel";
  const wCutaway = new THREE.Group();
  wCutaway.name = "cutaway_doa";
  wCutaway.visible = false;
  const wInterior = new THREE.Group();
  wInterior.name = "musala_interior";
  wInterior.visible = false;

  // Far field: never bare fog (L122) — kampung silhouettes with the
  // story landmarks baliho / minaret / cerobong. Lives in wStreet so
  // it hides with the street in cutaway/interior shots.
  wStreet.add(
    createHorizonEnvironment({
      key: "pyn_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -16],
      baseY: -0.18,
      outerRadius: 200,
      setting: "kampung pesantren masjid",
      farField: { theme: "kampung", landmarks: ["baliho", "minaret", "cerobong"] },
    }),
  );

  // 1. SitePlan v2 street — paste-ready literals from SITE_PLAN.md,
  //    verbatim (the gates replay them). sideDetail "both" dresses
  //    every house side the cameras can see (L033/L035).
  // No auto trash cans on this street: createVillageStreet places a
  // metal_trash_can (idx % 4 === 2) on the road shoulder, and two of
  // them land in the S8 two-shot foreground (pre-viz pv_688, measured
  // 2026-12-09), dead-centre in front of Pak RT's legs. The GLB
  // stays declared + loaded (breakdown cc0AssetsUsed) — it is just
  // not handed to the street. My own box-built tong_sampah_musala
  // (musala terrace) stays.
  const streetGlbs = { ...assets.glbs };
  delete streetGlbs.metal_trash_can;
  const streetAssets: LoadedAssets = { ...assets, glbs: streetGlbs };

  const street = createVillageStreet({
    key: "street_pak_rt_yang_nulis_sendiri",
    assets: streetAssets,
    archetype: "ks_kampung_pesantren_masjid_25766",
    seed: 725766,
    lengthM: 58,
    alleyWidthM: 4.6,
    layout: "straight",
    edgeLeft: "rel",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: 2.5, width: 6.2 },
    site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
    sideDetail: "both",
  });
  wStreet.add(street.group);

  // S1 SIGHTLINE CLEARANCE (measured 2026-12-09, pre-viz pv_7):
  // house b1's rolled front-yard contents — a jemuran (2 bamboo
  // poles + rope + 4 cloths) and a yard tree (trunk + canopy) at
  // x ~3.4, z -21.2..-19.7 — stand 0.6 m west of the board, dead on
  // the locked S1 macro sightline (camera [1.2,1.77,-21.8] -> papers
  // [3.96,1.6,-21.3]): the thick trunk (0.12 dia) crossed the kertas
  // title, the poles crossed its body lines, and a blue cloth read
  // as a stray blue panel behind the paper. They are rolled yard
  // clutter (site parcel.yards weights), NOT signatures or hero
  // props — remove just those meshes. Filter by world-box CENTRE
  // (x 3.2..3.6, y 0..3.5, z -21.6..-19.5) so b1's canopy slab
  // (centre z -22.06) and the board (x 3.96) are untouched; the
  // tree canopy (centre y ~2.7) is inside the box so no floating
  // leaf ball is left behind. Also unblocks the board in S2/S3.
  const s1ClearZone = new THREE.Box3(
    new THREE.Vector3(3.2, 0, -21.6),
    new THREE.Vector3(3.6, 3.5, -19.5),
  );
  street.group.updateMatrixWorld(true);
  const s1ClearBox = new THREE.Box3();
  const s1ClearCentre = new THREE.Vector3();
  const s1Cleared: THREE.Object3D[] = [];
  street.group.traverse((o) => {
    if (!(o instanceof THREE.Mesh)) return;
    s1ClearBox.setFromObject(o);
    s1ClearBox.getCenter(s1ClearCentre);
    if (s1ClearZone.containsPoint(s1ClearCentre)) s1Cleared.push(o);
  });
  for (const o of s1Cleared) o.parent?.remove(o);

  // The lot anchor on the right side — MEASURED by replay:
  // pos [5.65, 0, 2.5], rotY -PI/2, widthM 6.2, depthM 4.2.
  // The musala below uses the LITERAL so qa_geometry can replay it
  // standalone.
  const lot = street.zoning.heroLots.find((l) => l.side === "right") ?? street.zoning.heroLots[0];
  void lot;

  // 2. Musala — built HERE (the street leaves the lot empty).
  //    createModularBuilding kind "house_grammar" (the SitePlan
  //    grammar: pelana_genteng roof, plaster wall, jendela_nako
  //    facade), seed 725766, on the lot anchor [5.65, 0, 2.5]
  //    rotY -PI/2 (front faces WEST). Literal position.set +
  //    rotation.y (qa_geometry replays standalone
  //    createModularBuilding only with these literals).
  //    Measured footprint: body x 5.65..9.99, z 0.20..4.80, y 0..3.63;
  //    roof to 5.16; front canopy x 4.12..5.30, y 2.29..2.54.
  //    NOT registered via defineHeroProp (ep1 precedent: a house's
  //    body-box centre is never inside any north-looking camera's
  //    frustum, so the readability gate fails [PROP_NEVER_VISIBLE]
  //    on it — the musala is set, not a hero prop; the stills
  //    checklist is the backstop).
  const musala = createModularBuilding({
    key: "pyn_musala",
    kind: "house_grammar",
    assets,
    seed: 725766,
    sideDetail: "both",
    wallCol: "#e9dfca",
    accentCol: "#285741",
    roofCol: "#b56f3b",
  });
  musala.position.set(5.65, 0, 2.5); // LITERAL (replay-measured lot anchor; breakdown's [5.4, 2.5] is the Fase 1 estimate — qa_geometry replays literals only)
  musala.rotation.y = -Math.PI / 2;
  musala.name = "musala";
  wStreet.add(musala);

  // Dome + finial on the musala ridge — a house_grammar shell alone
  // does not read "musala" from the street. Drum + hemisphere +
  // gold ball on a rod, on the ridge [7.8, ~5.0, 2.5] (roof top
  // 5.16 at the ridge). Green dome #285741, gold finial #c9a227.
  const domeMat = new THREE.MeshStandardMaterial({ color: "#285741", roughness: 0.55, metalness: 0.15 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.6 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.78, 0.32, 12), domeMat);
  drum.position.set(7.8, 5.05, 2.5);
  drum.castShadow = true;
  wStreet.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.85, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.set(7.8, 5.2, 2.5);
  dome.castShadow = true;
  wStreet.add(dome);
  const finialRod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 6), goldMat);
  finialRod.position.set(7.8, 6.2, 2.5);
  wStreet.add(finialRod);
  const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), goldMat);
  finialBall.position.set(7.8, 6.5, 2.5);
  wStreet.add(finialBall);

  // 3. Vista house closing the north end (off-centre by design,
  //    x=6, never x=0). Literal position per SITE_PLAN.md.
  const vistaHouse = createModularBuilding({
    key: "pyn_vista",
    kind: "house_1f_classic",
    assets,
    seed: 777,
    sideDetail: "both",
    wallCol: "#e8dcc8",
    accentCol: "#4c735c",
    roofCol: "#b75a43",
  });
  vistaHouse.position.set(6, 0, -34);
  vistaHouse.rotation.y = 0;
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // 4. Street props (props.ts) — papan pos ronda + kertas + jadwal
  //    + spidol + kertas meja + buku doa, jemuran sarung panjang
  //    (sig_jemuran_sarung_panjang), pos jaga penjaga
  //    (sig_pos_jaga_penjaga: shelter + kentongan). All built into
  //    wStreet so they hide with the street in cutaway/interior
  //    shots.
  buildPakRtProps(wStreet);

  // 5. Meja ronda — built HERE (props.ts dependency: the table
  //    kertas + buku doa rest on it, top y 0.80). Small wooden
  //    table at [3.5, 0, -19.3], 1.7 m south of the board, west edge
  //    x 2.9 clear of the carriageway (|x| <= 2.3).
  const meja = new THREE.Group();
  meja.name = "meja_ronda";
  meja.position.set(MEJA_RONDA_POS[0], 0, MEJA_RONDA_POS[2]);
  const mejaWood = new THREE.MeshStandardMaterial({ color: "#674d31", roughness: 0.85 });
  const mejaWoodDark = new THREE.MeshStandardMaterial({ color: "#4a3524", roughness: 0.85 });
  meja.add(box(1.2, 0.06, 0.8, mejaWood, 0, 0.77, 0)); // top: surface y 0.80
  for (const [lx, lz] of [[-0.52, -0.32], [0.52, -0.32], [-0.52, 0.32], [0.52, 0.32]] as const) {
    meja.add(box(0.07, 0.74, 0.07, mejaWoodDark, lx, 0.37, lz));
  }
  meja.add(box(1.0, 0.04, 0.6, mejaWoodDark, 0, 0.25, 0)); // lower shelf
  wStreet.add(meja);

  // 5b. Ambient dressing (breakdown.ts ambientProps — the props
  //     worker builds hero props + signatures only, so these six
  //     lived-in pieces are world-built here; without them the
  //     breakdown declarations stay phantom and the [LIVED_IN_DENSITY]
  //     floor rests on hero props alone). Simple procedural geometry;
  //     positions verbatim from breakdown.ts.
  // Pot bunga musala [2.9, 0.5] — terracotta pot + green plant.
  const potBunga = new THREE.Group();
  potBunga.name = "pot_bunga_musala";
  potBunga.position.set(2.9, 0, 0.5);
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

  // Kursi kayu pos [4.8, -19.0] — wooden chair east of the table.
  const kursi = new THREE.Group();
  kursi.name = "kursi_kayu_pos";
  kursi.position.set(4.8, 0, -19.0);
  kursi.rotation.y = -Math.PI / 2; // faces west, toward the table
  kursi.add(box(0.45, 0.04, 0.45, mejaWood, 0, 0.45, 0));
  kursi.add(box(0.45, 0.5, 0.04, mejaWood, 0, 0.72, -0.21));
  for (const [lx, lz] of [[-0.19, -0.19], [0.19, -0.19], [-0.19, 0.19], [0.19, 0.19]] as const) {
    kursi.add(box(0.04, 0.45, 0.04, mejaWoodDark, lx, 0.225, lz));
  }
  wStreet.add(kursi);

  // Tong sampah musala [3.6, 4.8] — grey metal bin on the lot edge.
  const tong = new THREE.Group();
  tong.name = "tong_sampah_musala";
  tong.position.set(3.6, 0, 4.8);
  const tongMat = new THREE.MeshStandardMaterial({ color: "#505a64", roughness: 0.6, metalness: 0.4 });
  const tongBody = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.72, 12), tongMat);
  tongBody.position.set(0, 0.36, 0);
  tongBody.castShadow = true;
  tong.add(tongBody);
  const tongLid = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 12), tongMat);
  tongLid.position.set(0, 0.74, 0);
  tong.add(tongLid);
  wStreet.add(tong);

  // Bale bambu [3.0, -10.0] — bamboo daybed on the east shoulder.
  const bale = new THREE.Group();
  bale.name = "bale_bambu";
  bale.position.set(3.0, 0, -10.0);
  const bambooMat = new THREE.MeshStandardMaterial({ color: "#c9b458", roughness: 0.8 });
  bale.add(box(1.6, 0.08, 0.8, bambooMat, 0, 0.45, 0));
  for (const [lx, lz] of [[-0.7, -0.32], [0.7, -0.32], [-0.7, 0.32], [0.7, 0.32]] as const) {
    bale.add(box(0.07, 0.45, 0.07, mejaWoodDark, lx, 0.225, lz));
  }
  bale.add(box(1.5, 0.03, 0.7, new THREE.MeshStandardMaterial({ color: "#8a3a4a", roughness: 0.95 }), 0, 0.5, 0)); // woven mat
  wStreet.add(bale);

  // Tumpukan kayu [6.0, -18.0] — stacked firewood east of the board.
  const tumpukan = new THREE.Group();
  tumpukan.name = "tumpukan_kayu";
  tumpukan.position.set(6.0, 0, -18.0);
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

  // Sepeda onthel [-3.6, -16.0] — old bicycle on the west ground,
  // clear of the rail bed. Two torus wheels + tube frame + bars.
  const sepeda = new THREE.Group();
  sepeda.name = "sepeda_onthel";
  sepeda.position.set(-3.6, 0, -16.0);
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

  // 6. Warm hanging lamp on the musala front — the WARM half of the
  //    SitePlan light pair (its fixture is named
  //    light_warm_lampu_gantung_mushola). Hung BELOW the musala
  //    canopy slab (y 2.29..2.54): cord from the canopy underside
  //    (2.29) to the fixture (top 2.15), bulb at y 2.0 — the
  //    breakdown's y 2.4 would embed the fixture in the slab
  //    (measured deviation, see header). Still lit in the early
  //    morning.
  const lampuMusala = new THREE.Group();
  lampuMusala.name = "light_warm_lampu_gantung_mushola";
  lampuMusala.position.set(5.0, 2.0, 2.5);
  const ironDark = new THREE.MeshStandardMaterial({ color: "#2b2b2b", roughness: 0.6, metalness: 0.4 });
  const lampGlass = new THREE.MeshStandardMaterial({
    color: "#e8b64c",
    emissive: "#ffb35c",
    emissiveIntensity: 1.6,
    roughness: 0.4,
  });
  lampuMusala.add(strut([0, 0.29, 0], [0, 0.15, 0], 0.008, ironDark)); // cord to the canopy
  const lampCap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.11, 0.1, 10), ironDark);
  lampCap.position.set(0, 0.1, 0);
  lampuMusala.add(lampCap);
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), lampGlass);
  lampBulb.position.set(0, 0.0, 0);
  lampuMusala.add(lampBulb);
  const lampGlow = new THREE.PointLight("#ffb35c", 5, 9, 1.5);
  lampGlow.position.set(0, 0, 0);
  lampuMusala.add(lampGlow);
  wStreet.add(lampuMusala);

  // 7. Pos ronda lamp — the warm practical for the NIGHT flashback
  //    (S5-S7): a small lantern hung under the pos jaga shelter
  //    roof at [3.75, 2.05, -20.6], cord to the slab (2.35).
  //    Intensity is driven per shot in update() (bright at night,
  //    faint by day).
  const lampuPos = new THREE.Group();
  lampuPos.name = "lampu_pos_ronda";
  lampuPos.position.set(3.75, 2.05, -20.6);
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

  // 9. Dalil Cutaway diorama (cutaway.ts) — isolated group, its own
  //    local coords around PAPAN_DOA_POS [0, 0, -2.0], NOT street
  //    coordinates. Hidden in every street/interior shot (see
  //    update()).
  buildDalilCutaway(wCutaway, assets);

  // 10. Musala interior (wInterior, LOCAL coords) — room shell via
  //    createPBRRoomShell (empty_shell, zOffset -4: room x -3.4..3.4,
  //    z -4..4.5, ceiling 3.7..3.9, back wall at z -4). The prayer
  //    hall + the attic are two zones of the SAME interior location.
  const roomShell = createPBRRoomShell({
    key: "pyn_musala_interior",
    assets,
    roomType: "empty_shell",
    zOffset: -4,
    wallCol: "#f2ecdf",
    wainscotCol: "#285741",
    clockTime: "07:00",
    artTheme: "mountain_dawn",
  });
  roomShell.name = "musala_room_shell";
  wInterior.add(roomShell);

  // Rak sandal santri + kotak loteng musala (props.ts, LOCAL coords
  // — never added to the street root).
  buildPakRtMusalaProps(wInterior);

  // Loft floor (y top 2.40, z -4..-2, x -2..2) with a STAIR NOTCH
  // (x -0.5..0.5, z -2.6..-2.0 open — see header deviation 3: the
  // S16/S17 look-up sightlines to the box clear through it; the box
  // sits on the centre strip z -4..-2.6). Wood planks + a lip trim
  // around the notch so the opening reads as a stairwell, not a hole.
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
  // he climbs INTO the loft through it. First build put it at
  // x -1.3 (west slab) — pre-viz pv_1490 showed Pak RT ~40 deg off
  // the locked S16 camera axis (horizontal half-FOV 13.4 deg),
  // fully out of frame. Centred, he reads on-axis; the rails
  // (x +/-0.25) frame the box without covering it (rails ~5.1 deg
  // off-axis vs box edges ~4.5 deg at the S16 camera).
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
  // NOT sit directly below the attic box from the S14/S16 cameras).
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
  // row at z -2.6, clear of the kit rug (z -1.55..0.65) and of the
  // ladder foot). Green prayer mats with a gold border stripe.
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
  // ceiling (3.7) to the fixture, warm PointLight.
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
  const intGlow = new THREE.PointLight("#ffb35c", 4, 7, 1.5);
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

  // 11. Atmosphere — fresh-green morning mist + warm dust motes over
  //     the street (the mist itself comes from the morning fog
  //     profile, density 0.006). Lives in wStreet so it never drifts
  //     into the diorama or the interior.
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-8, 8], y: [0.4, 4.0], z: [-28, 10] },
    [
      { kind: "ground_mist", count: 20, color: "#cfe0d8", opacity: 0.15, size: 2.8, speed: 0.16, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 50, color: "#fff2c8", opacity: 0.5, size: 0.05, speed: 0.22, minY: 0.5, maxY: 3.0 },
    ],
    { minCamDist: 1.8 },
  );

  const _camRight = new THREE.Vector3();

  const updateScene = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isCutaway = shot.scene === "cutaway_doa";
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
    // in S12-S13 (scene "cutaway_doa"); the interior ONLY in
    // S14-S17 (scene "musala_interior"); the street in S1-S11.
    wStreet.visible = isStreet;
    wCutaway.visible = isCutaway;
    wInterior.visible = isInterior;

    // Street lamps: the builder's lamp poles glow at night (the
    // flashback), off by day. The pos ronda lantern is driven
    // separately below (bright at night, faint by day).
    street.setNightLamps(light === "night");
    posGlow.intensity = light === "night" ? 6 : 0.8;

    // Cutaway mechanism step (cutaway.ts contract): if the diorama
    // exposes wCutaway.userData.update(t) — the DHAIF label lighting
    // up in sequence (stepped emissive change,
    // [EDU_MECHANISM_STATIC]) — drive it here.
    if (isCutaway) {
      const cutUpdate = (wCutaway.userData as { update?: (tt: number) => void }).update;
      if (typeof cutUpdate === "function") cutUpdate(t);
    }

    // Lighting — ONE morning (07:00, fresh green daylight, sun az 35
    // / el 28, pale green-blue fog 0.006) + ONE night flashback
    // (S5-S7: cool moon #b8c8ff as the directional "sun" + the warm
    // pos ronda lantern) + the indoor morning recipe for the musala
    // interior and the cutaway (fog 0.002, warm post, no god-rays,
    // clouds hidden). NOTE: the cutaway shots carry light "day" in
    // story.ts but scene "cutaway_doa" — the recipe keys off the
    // SCENE (isCutaway/isInterior), not the light field, or the
    // diorama would get the outdoor daylight override (ep1 precedent).
    const moodInput = isCutaway ? CUTAWAY_MOOD : isInterior ? MUSALA_MOOD : light === "night" ? NIGHT_FLASHBACK : DAYLIGHT;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride =
      isCutaway || isInterior
        ? {
            ...mood.profile,
            fog: { ...mood.profile.fog, density: 0.002 },
            post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
          }
        : light === "night"
          ? {
              ...mood.profile,
              envIntensity: 0.32,
              fog: { ...mood.profile.fog, density: 0.008, color: "#2a1c12" },
              sun: { ...mood.profile.sun, color: "#b8c8ff", intensity: 1.0 },
              hemi: { ...mood.profile.hemi, skyColor: "#5a6e9a", intensity: 0.5 },
              scatter: { ...mood.profile.scatter, stars: 0.5, sunGlowCol: "#a8c4f0" },
            }
          : {
              ...mood.profile,
              envIntensity: 0.55,
              fog: { ...mood.profile.fog, density: 0.006, color: "#dcefe0" },
              sun: { ...mood.profile.sun, color: "#fffbe6", intensity: 1.2 },
              hemi: { ...mood.profile.hemi, skyColor: "#8fd0f2", intensity: 0.6 },
              scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#fff2c8" },
            };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: light === "night" ? "night" : "day",
      hdriTex: light === "night" ? assets.hdris.night : assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: isCutaway ? -95 : light === "night" ? -8 : 35,
      sunEl: isCutaway ? 52 : light === "night" ? 24 : light === "day" ? 28 : 32,
      godRaysOpacity: isCutaway || isInterior ? 0 : light === "day" ? 0.14 : 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: isCutaway || isInterior ? 0.08 : light === "day" ? 0.1 : 0.12,
      hideClouds: isCutaway || isInterior || light !== "day",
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

    // Interior warga (S14-S15 only — the musala cleaning/reading
    // crowd). Close-ups stage no crowd anywhere else.
    if (isInterior && (shotId === 14 || shotId === 15)) {
      const specs: CrowdVillagerSpec[] = WARGA_SPECS.map((sp) => ({
        ...sp,
        prop: shotId === 15 && sp.id === "w1" ? { kind: "broom" as const } : undefined,
      }));
      actors.push(
        ...createVillageCrowd(specs, t, lightAngle, FPS, {
          avoidOutfits: [OUTFIT_PAK_RT, OUTFIT_BU_RT, OUTFIT_PAK_DARTO, OUTFIT_PAK_USTADZ],
        }),
      );
    }

    // S1 (macro): NO actors (L-035) — Pak RT enters in S2.
    // S12-S13 (cutaway_dalil): NO actors — the diorama only.
    // S17 (box CU): NO actors — the locked box only.
    if (isStreet) {
      if (shotId === 2) {
        // S2 CU: Pak RT stares tensely at the jadwal (his own
        // handwriting) beside the kertas; the paper reads at the
        // frame edge.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "peek_lean", expr: "nervous" }],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 3) {
        // S3 wide setup (narrator VO): Pak RT + the board + jemuran
        // sarung + the pesantren street; he keeps staring, shocked.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 4) {
        // S4 medium reveal (narrator VO): the answer lands — shock,
        // then hands fly up on the "bener!" punch (f327, ~4.2 s in).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "shock" },
              { afterSec: 3.8, pose: "hands_up_shock", expr: "shock" },
            ],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 5) {
        // S5 FLASHBACK wide (NIGHT, narrator VO): Pak RT slumped
        // asleep over the ronda table, marker in hand, the pos lamp
        // glowing warm. sleep_desk + zzz (he is out cold).
        actors.push(
          makeHero("pak_rt", PAK_RT_TIDUR[0], PAK_RT_TIDUR[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: MARKER_PROP,
            propHand: "right",
            lip: lipPakRt,
            mode: "sleep_desk",
            zzz: true,
          }),
        );
      } else if (shotId === 6) {
        // S6 sleep-writing CU (NIGHT): "[whispers] Puasa sepuluh
        // hari..." — close on his hand writing the list with the pos
        // ronda marker, eyes closed. CUT from S5 (same subject Pak
        // RT, size change x2.01 + push movement in the incoming shot).
        actors.push(
          makeHero("pak_rt", PAK_RT_TIDUR[0], PAK_RT_TIDUR[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: MARKER_PROP,
            propHand: "right",
            lip: lipPakRt,
            mode: "sleep_desk",
            zzz: true,
          }),
        );
      } else if (shotId === 7) {
        // S7 paper macro (NIGHT): the SAME paper on the table, NO
        // actor. Pre-viz pv_570 (2026-12-09): staging Pak RT asleep
        // at the table put his sleep_desk card's FACE dead-centre in
        // the 0.9 m fov-28 macro (the card's head sits right at the
        // look target [3.3,0.9,-19.3]) — the paper was invisible and
        // the "face off-frame" intent failed. The whisper is VO; the
        // shot is a prop macro. No marker in frame either (it is a
        // 2D HeldProp welded to his wrist — it only exists when he
        // is staged; S6 shows it in his hand). The paper + doa book
        // carry the clue.
      } else if (shotId === 8) {
        // S8 two-shot (back to DAY): Bu RT laughs her line; Pak RT
        // listens, embarrassed; Pak Darto laughs visually at the
        // frame edge.
        actors.push(
          makeHero("bu_rt", BU_RT_BASE[0], BU_RT_BASE[2], OUTFIT_BU_RT, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "laugh" },
              { afterSec: 1.5, pose: "point", expr: "laugh" },
            ],
            prop: null,
            lip: lipBuRt,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_DENGAR[0], PAK_RT_DENGAR[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle", expr: "nervous" },
              { afterSec: 2.0, pose: "idle", expr: "neutral" },
            ],
            prop: null,
            lip: lipPakRt,
          }),
        );
        actors.push(
          makeHero("pak_darto", PAK_DARTO_BASE[0], PAK_DARTO_BASE[2], OUTFIT_PAK_DARTO, {
            steps: [{ afterSec: 0, pose: "idle", expr: "laugh" }],
            prop: null,
            lip: lipPakDarto,
          }),
        );
      } else if (shotId === 9) {
        // S9 re-hook: Pak RT finds the small doa book on the ronda
        // table and holds it up, panicking — the doa as a password.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold", expr: "shock" },
              { afterSec: 1.0, pose: "hands_up_shock", expr: "excited" },
            ],
            prop: BOOK_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 10) {
        // S10 Pak Ustadz enters (walk [1.0, -21.0] -> [1.0, -22.5],
        // TRUE position per frame via locomotionPhase) chuckling his
        // line. Camera NORTH looking SOUTH (cross-axis): he walks
        // TOWARD the camera into his mark (facing "front" — R1 fix
        // 2026-12-09: the north-to-south walk + facing "back" showed
        // only his back while speaking). Pak RT listens at the board
        // (frame edge per the beat — measured out of frame; staged
        // anyway, harmless).
        const walk10 = locomotionPhase([1.0, -21.0], [PAK_USTADZ_BASE[0], PAK_USTADZ_BASE[2]], uShot);
        actors.push(
          makeHero("pak_ustadz", walk10.x, walk10.z, OUTFIT_PAK_USTADZ, {
            steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
            prop: null,
            lip: lipPakUstadz,
            facing: "front",
            mode: "walk",
            phase: walk10.phase,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
            prop: null,
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 11) {
        // S11 Pak Ustadz CU: "Tapi sanadnya lemah." — tighter fov
        // than S10 + closer ray, so the cut is felt (size x2.58).
        // Pak RT listens at the frame edge (measured out of frame;
        // staged anyway), mouth closed (dash).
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
            prop: null,
            lip: lipPakRt,
          }),
        );
      }
    } else if (isInterior) {
      if (shotId === 14) {
        // S14 calm reading: Pak RT reads the doa slowly and calmly,
        // book in hand; warga around him; rak sandal santri in the
        // room (see header open issue 1b — measured out of frame).
        actors.push(
          makeHero("pak_rt", PAK_RT_MUSALA[0], PAK_RT_MUSALA[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold", expr: "smile_closed" },
              { afterSec: 1.2, pose: "two_hand_hold", expr: "neutral" },
            ],
            prop: BOOK_PROP,
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 15) {
        // S15 bersih-bersih wide: warga cleaning the musala (brooms,
        // bucket), Pak RT cleaning with them; mimbar + rak sandal
        // read (see header open issue 1b/c — measured out of frame).
        actors.push(
          makeHero("pak_rt", PAK_RT_MUSALA[0], PAK_RT_MUSALA[2], OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "smile_closed" }],
            prop: { kind: "broom" },
            propHand: "right",
            lip: lipPakRt,
          }),
        );
      } else if (shotId === 16) {
        // S16 loteng discovery: Pak RT ON the attic ladder (climbed
        // up off-screen during the S15->S16 dissolve) staring at the
        // dusty locked box. Centred on the notch [0, -1.75], LOW on
        // the ladder (card base y 0.4, head ~y 2.0) facing north
        // (back to camera) toward the box: on the locked camera axis
        // (was x -1.3, ~40 deg off-axis, out of frame — pre-viz
        // pv_1490) and his head stays BELOW the box sightline, so he
        // never covers the box. The box itself still reads only as
        // its lid sliver from this y-1.2 camera (see OPEN ISSUES 4).
        actors.push(
          makeHero("pak_rt", 0, -1.75, OUTFIT_PAK_RT, {
            steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
            prop: null,
            lip: lipPakRt,
            facing: "back",
            mode: "stand",
            y: 0.4,
            groundY: 0,
          }),
        );
      }
      // S17: box CU only — no actors (the narrator VO + on-screen
      // CTA carry it; last frame = the box, NO fade).
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
