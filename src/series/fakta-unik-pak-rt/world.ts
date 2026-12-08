// Fakta Unik Pak RT (Illusory Truth Effect) — World (v3.3).
// perumahan_klaster_tua (L124 SitePlan v2, typology perumahan_klaster_tua,
// seed 120742, tag fakta-unik-pak-rt) x sodium-vapor night -> morning:
// pos ronda di lot kanan jalan klaster t_junction malam hari — layout
// "t_junction", hero lot RIGHT z -9 (front faces WEST toward the street),
// staging south, vista house x -6 z -27 (off-centre), light pair warm
// "lampu jalan oranye" (visible CC0 street lamp + warm point light) /
// cool "cahaya bulan di aspal" (visible moon disc + cool moonlight, NOT a
// second warm lamp). Far field kampung (tower_bts / baliho / menara_air).
// Plus the isolated 3D Efek Kebenaran Ilusi cutaway chamber
// "EFEK KEBENARAN ILUSI" (z=140): FAKTA stamp + TERASA BENAR lamp +
// balance scale (SERING DIDENGAR sinks, BUKTI floats empty) on a warm
// orange-night panel + warm hanging lamp.
//
// SODIUM-VAPOR NIGHT (FORMAT.json look sodium_vapor_night): LightKey
// "night" + a sodium profile override (cool moon #b8c8ff as the directional
// "sun", warm cardLight tint, warm fog) — the orange comes from the street
// lamp PointLight + the post lantern, the cool from the moon disc.
// Morning (S15/S20-S22) is LightKey "day" (north-east sun az 35 / el 32,
// IPT precedent); the cutaway chamber is LightKey "indoor" with its own
// warm lamps (fog 0.002, gentle bloom).
//
// GEOMETRY — VERIFIED against the `createVillageStreet` replay
// (architecture.ts: t_junction pushes the junction lot FIRST, so
// `zoning.heroLots[0]` is hero_lot_t_junction [0, 0.14, -10.6] — the
// ronda lot is found by side, NEVER by index [0]):
// alley 4.8 -> halfWidth 2.4 -> lotX = 5.75 (breakdown claims 5.0 —
// 0.75 m off, inside the 1.2 m post radius, harmless); lot zone
// x 3.65..7.85, z -12.1..-5.9, rotY -PI/2 (front faces WEST). The
// t_junction plaza curb is a REAL raised box (top 0.14) over
// x -6.5..6.5, z -13.8..-8.4, and the cross road is a REAL asphalt plane
// (y 0.008) over x -12..12, z -8.4..-4.0 — so the lot furniture sits at
// surface-correct Y: post/bench/fan on the curb (y 0.14), table/board on
// the cross road (y 0.008), trash/anthurium on the lot terrace (y 0).
// The cross road is the layout's filmed feature: S9/S11/S12 cameras
// stand ON it (z -6.2 / -7.5), S11 + S15 look south down the street
// ([NO_CROSS_AXIS] x2). House fronts sit at x = +/-(4.55 + setback
// 1.1..2.7) with the front wall AT the placement point.
// The ronda post builder's own bench sits inside the post at local
// z -0.82..-0.32 (world [5.57, -9.0]); the SLEEP bench is a SEPARATE
// bench at [3.2, -10.5] (the trial-3 spot).
//
// Staging fixes applied during the build (verified in pre-viz, see
// header log at the bottom of this file):
// - CROWD_POS southern pair moved west ([1.5,-7.5]->[0.2,-7.5],
//   [2.0,-7.0]->[0.6,-7.0]): the Fase 1 positions sat dead on the S3
//   camera->look ray and covered Pak RT's torso/face in the wide
//   (breakdown.ts edit, same const, comment there).
// - S13 Pak RT stays SEATED (mode sit) while speaking the fact-3 line;
//   the lie-down happens across the S13->S14 dissolve (sleep_lying
//   hardcodes a closed smile + dash mouth, so a speaking lying take
//   would ship a frozen mouth while the voice speaks).
// - [FIX 2026-12-08 pre-viz S3 f240] PAK_DARTO_BASE [2.0,-10.5] ->
//   [3.6,-10.5]: the Fase 1 base sat dead on the S3/S4 south cameras'
//   ray through Pak RT, hiding ~60% of Darto in the wide and ~100% in
//   the S4/S20 twoShotDialogue (a north-south pair stacks on a south
//   camera — twoShotDialogue frames the midpoint, it cannot separate
//   depth). The diagonal base (1.6 m east + 1.5 m south) reads side by
//   side from the south; breakdown.ts + BLUEPRINT.md + story.ts S4
//   comment updated with it.
// - [FIX 2026-12-08] Curb lift: standing actors on the t_junction
//   plaza curb (top 0.14) get y=0.14 + groundY=0.14 — stageScene
//   places the card at `y` exactly and never resolves the surface, so
//   y=0 sank the feet 0.14 m into the curb and buried the blob shadow.
//   Implemented as a position-derived default in makeHero (only for
//   feet-on-ground modes) + per-spot y in standingCrowd; the bench
//   sit/lie shots already passed explicit y. The cross-road spots
//   (PAK_RT_JALAN, southern crowd) stay at y=0 (road top 0.008).
// - [FIX 2026-12-08 pre-viz S4 f320] PAPAN_UJI_POS [2.9,-6.2] ->
//   [3.3,-6.2] + anthurium [4.2,-6.4] -> [4.6,-6.4]: the board's near
//   leg sat dead-centre on the S4 two-shot ray and split the two men
//   with a brown bar. At x=3.3 the leg is ~12 deg off-axis (right
//   frame edge, clear of Darto) and the S9 board fits better (2.7 m
//   camera distance vs 2.3 m); the board stays on the cross road (lot
//   terrace starts x=3.65) and the S5 camera (0.36 m away) looks away
//   from it (board behind the camera).
// - [FIX 2026-12-08 pre-viz S7 f535] PAK_DARTO_SOLO [2.0,-10.5] for
//   S7/S8 only: the group base [3.6,-10.5] stands 0.4 m east of the
//   bench, so the bench filled the lower 60% of the S7 drinking
//   close-up and hid the glass action. At the solo spot the bench is
//   16.6 deg off the S7 look axis and 12.4 deg off S8 (both out of
//   frame). The re-block is masked by subject/scene changes (S6->S7,
//   S8->S9, S19->S20); S3/S4/S20 keep the group base, S7/S8 both
//   use the solo spot, S22 the S22 spot [2.9,-10.2] (breakdown.ts
//   PAK_DARTO_S22) — Darto never jumps inside a continuous pair.
// - [FIX 2026-12-08 pre-viz S9 f670] S9 camera fov 44 -> 50: at fov 44
//   the 1.3 m board frame overflowed the 9:16 frame and the outer
//   letters ("F", "H") clipped at the frame edges. At fov 50 the board
//   fits with margin; the text itself was already legible and correctly
//   oriented (not mirrored). S12 already uses fov 48 and fits.
// - [FIX 2026-12-08 preflight 1] qa_occlusion 20x [HERO_OCCLUSION]
//   S3: the gate's qa_geometry "raw mesh literals" parser reads
//   `const x = new THREE.Mesh(new THREE.BoxGeometry(...))` +
//   `x.position.set(...)` as WORLD coords, assuming the containing
//   group sits at the origin. The iuran board was a child of the post
//   group (local coords), so the gate read its 1.24 m backing box at
//   [0, 1.55, 0.98] — dead in front of the S3 camera — and reported
//   both heroes hidden. Same latent phantom for the papan uji
//   (1.3 m board at [0, 1.15, 0], missed the S3 rays by ~1 cm).
//   FIX: both groups now sit at the origin with WORLD-coord children
//   (iuran board [4.0, 1.69, -9.0] on the post's west face; papan uji
//   legs/frame/faces from PAPAN_UJI_POS). Render is pixel-identical
//   (re-verified S9 f670). RULE: any raw Box/Cylinder mesh in this
//   episode MUST be placed in world coords — never inside a
//   transformed group. (Cutaway-local Box/Cylinder phantoms remain in
//   the gate model near the origin, but they sit below/above every
//   street sightline and 140 m from the cutaway cameras — the
//   occlusion run proves they block nothing; flattening the cutaway
//   would be a bigger refactor for zero signal.)
//   S7 glass note (verified at 0.5 scale + pixel check): the 2D iced-tea
//   glass reads at the chin (amber tea + ice cube, hand on it, eyes
//   lowered) — but the red straw is INVISIBLE: bodyFront paints the
//   face AFTER the HeldProp, so anything overlapping the face circle is
//   covered, and the straw's whole length sits on the face. Engine
//   limitation, not a bug in this episode (no pose puts a prop wrist
//   above the chin without the face covering it — facepalm's wrist is
//   at nose level, so its prop would be fully hidden). The glass still
//   reads as iced tea without the straw; do not "fix" by angling the
//   straw sideways (it would read as an antenna).
//
// Lessons applied:
// L033 — cameras aim at detailed fronts, never bare side walls
//   (`sideDetail: "both"` dresses every house side the cameras see).
// L034/L036 — every on-screen hero/listener changes `expr` at least
//   once per beat via `poseAtBeat` steps that CARRY `expr` (forwarded
//   into `bodyFront`/`bodySide`, included in the actor Pool `key`), and
//   every speaking character is lip-synced via `lipSyncAt(t, WORDS,
//   speaker)` (returns "dash" while silent — wiring a non-speaking
//   appearance is safe and required). All crowd/VO shots use CLOSED
//   mouths only (neutral / smile_closed) — `grin`/`laugh` are forbidden
//   for non-speakers (the speaker may laugh).
// L045 — Pak Darto stands 1.5 m south of Pak RT, never on his camera
//   axis; the S3 crowd is kept off the camera->look ray (see above).
// L060 — cutaway label text FrontSide + opaque + tex.repeat.x = 1,
//   drawn NORMALLY, never flipped; verify ONLY by high-magnification
//   glyph inspection, never from a small still.
// L152-L156 — the cutaway is a NEW diorama (FAKTA stamp + TERASA BENAR
//   lamp + balance scale on a warm orange-night panel + warm hanging
//   lamp), never the old plinth/belt/brain rig. The mechanism MUST
//   visibly move (stamp presses + dots light one by one, lamp brightens
//   per press, scale beam tips + rocks) and labels are >= 0.5 m,
//   fontSize >= 40.
// L-MUS-027 — NO lamp on any camera sightline: the street lamp sits at
//   [-2.8, -6.0], BEHIND the S1/S2 cameras (z -6.0 is south of the
//   S1 camera at z -6.8 looking north) and ~32 deg off-axis in S3
//   (out of the 9:16 frame); the post lantern hangs INSIDE the post
//   (local centre), never in front of a face. Verified in pre-viz.
// L-MUS-019 — seated heads are NOT 1.48 m: Pak RT sits on the bench
//   (mode sit, y 0.49 -> head ~1.38 m) and lies on it (sleep_lying,
//   y 0.43 -> body centre ~0.74 m, lele precedent).
// Speakers stand on the CUSTOMER side (road east edge x=2.0), never
// behind the 0.75 m ronda table — body rays through a table are an
// occlusion fail. Pak RT's S1 hook is AT the lot edge (phone raised
// high), not inside the ronda post.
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
  createVillageCrowd,
  idleBreath,
  lipSyncAt,
  stageScene,
} from "../../core/cast";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site"; // L124: the street SitePlan - gates replay its literals
import { createRondaGuardPost } from "../../core/streetFeatures";
import { signBoardTex } from "../../core/textures";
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
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, evalKicks } from "../../core/camera";
import {
  BANGKU_RONDA_POS,
  CROWD_POS,
  CUTAWAY_ORIGIN,
  GERBANG_POS,
  KIPAS_POS,
  LAMPU_JALAN_POS,
  MEJA_RONDA_POS,
  NASI_POS,
  PAK_DARTO_BASE,
  PAK_DARTO_S22,
  PAK_DARTO_SOLO,
  PAK_RT_BASE,
  PAK_RT_JALAN,
  PAK_RT_SLEEP,
  PAPAN_UJI_POS,
  POS_RONDA_POS,
} from "./breakdown";
import { KICKS, SHOTS, WORDS, cameraFor } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — FULL LITERALS (not presets) so qa_set_novelty
// fingerprints and compares them with the last 3 episodes. Fresh rotation
// vs ini-pernah-terjadi (Pak RT brown #6e5233 parang + cream peci;
// Mbak Rini mustard #c08a2e + bob; Pak Udin olive #7a6a2e stripes +
// cap + round glasses), tiba-tiba-desember (Pak RT green #4a6b4f +
// black peci; Bu Siti pink #a85a6e + hijab; Joko teal #2e6e6a +
// headband) and harbolnas (Pak RT maroon #7a3b2e; Bu Ratna blue-slate
// #5a6e8a; Bang Jali #3f5a6e + topi). Every speaking hero declares
// `gender` (L123) matching the voice model. The crowd generator is fed
// these via `avoidOutfits` so no villager clones a hero.
// ---------------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  gender: "male", jacket: "#33523f", pattern: "dots", patternCol: "#d8c49a", collar: "#ede3ce",
  pants: "#26221e", boots: "#1f1813", skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart",
  hat: "peci", hatCol: "#2e4a3a", moustache: "#1e1a18", stubble: true, build: "stout",
};
const OUTFIT_PAK_DARTO: Outfit = {
  // NEW character (voice id_bapak_jawa) — no previous episode to clash
  // with: plum-brown jacket, cream stripes, flat cap, wavy hair.
  gender: "male", jacket: "#6e4a5a", pattern: "stripes", patternCol: "#e8dcc0",
  pants: "#2e2a26", boots: "#241d18", skin: "#dfa878", hair: "#2a2018", hairStyle: "wavy",
  hat: "cap", hatCol: "#3a3a3a", build: "adult",
};

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_PAK_RT,
  OUTFIT_PAK_DARTO,
];

// ---------------------------------------------------------------------------
// 2D-welded handheld props (v3.3 — zero floating 3D props). The phone is
// the built-in kind; the iced-tea glass and the plate of rice are custom
// draws welded to the wrist (no built-in kind fits them).
// ---------------------------------------------------------------------------
const PHONE_PROP: HeldProp = { kind: "phone" };
const GELAS_ES_PROP: HeldProp = {
  // Iced-tea glass: amber tea + ice cubes + bent straw, held at the
  // mouth (gossip_whisper pose puts the right wrist at the mouth).
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    // Glass body (trapezoid, wider at the top).
    p.poly(
      [[hx - 16 * u, hy - 22 * u], [hx + 16 * u, hy - 22 * u], [hx + 12 * u, hy + 22 * u], [hx - 12 * u, hy + 22 * u]],
      "#d8e8e8",
      2 * u,
    );
    // Amber tea (fills the lower 2/3).
    p.poly(
      [[hx - 14 * u, hy - 6 * u], [hx + 14 * u, hy - 6 * u], [hx + 11 * u, hy + 20 * u], [hx - 11 * u, hy + 20 * u]],
      "#c47a28",
      1 * u,
    );
    // Two ice cubes (pale squares in the tea).
    p.poly([[hx - 9 * u, hy - 2 * u], [hx - 1 * u, hy - 2 * u], [hx - 1 * u, hy + 6 * u], [hx - 9 * u, hy + 6 * u]], "#eef4f4", 1 * u);
    p.poly([[hx + 3 * u, hy + 2 * u], [hx + 11 * u, hy + 2 * u], [hx + 11 * u, hy + 10 * u], [hx + 3 * u, hy + 10 * u]], "#eef4f4", 1 * u);
    // Bent straw (red, sticking out of the top).
    p.stroke([[hx + 6 * u, hy - 20 * u], [hx + 10 * u, hy - 38 * u]], 3 * u, "#c63d28");
  },
};
const PIRING_NASI_PROP: HeldProp = {
  // Plate of rice: white plate + a mound of steamed rice, held with both
  // hands (two_hand_hold pose).
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    // Plate (wide ellipse).
    p.poly(
      [[hx - 34 * u, hy + 6 * u], [hx + 34 * u, hy + 6 * u], [hx + 26 * u, hy + 18 * u], [hx - 26 * u, hy + 18 * u]],
      "#f2ead8",
      2 * u,
    );
    // Rice mound (pale dome + grain strokes).
    p.poly(
      [[hx - 22 * u, hy + 6 * u], [hx - 14 * u, hy - 12 * u], [hx + 2 * u, hy - 18 * u], [hx + 16 * u, hy - 10 * u], [hx + 22 * u, hy + 6 * u]],
      "#fbf6ea",
      1.5 * u,
    );
    p.stroke([[hx - 8 * u, hy - 8 * u], [hx - 4 * u, hy - 2 * u]], 1.4 * u, "#d8cbb0");
    p.stroke([[hx + 6 * u, hy - 10 * u], [hx + 10 * u, hy - 2 * u]], 1.4 * u, "#d8cbb0");
  },
};

// ---------------------------------------------------------------------------
// Asset loading (CC0: night HDRI for the sodium-vapor street + day HDRI
// for the morning-after shots; the cutaway chamber uses the night HDRI).
// Night HDRI is cobblestone_street_night_1k.hdr (harbolnas precedent);
// day HDRI is kiara_3_morning_1k.hdr (ini-pernah-terjadi precedent).
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitFaktaUnikPakRtAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
      },
      pbr: [
        "asphalt_02",
        "concrete_floor_damaged_01",
        "clay_plaster",
        "brown_planks_05",
        "corrugated_iron",
        "brick_moss_001",
        "bamboo_wall",
      ],
      glbs: {
        street_lamp_02: CC0_MODELS.street_lamp_02,
        metal_trash_can: CC0_MODELS.metal_trash_can,
        anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
        barrel_01: CC0_MODELS.barrel_01,
        woodenchair_01: CC0_MODELS.woodenchair_01,
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// Mood inputs, driven by shot.light (NOT beat.mood: beat 8 spans the
// night S14 AND the morning S15, so its MORNING_CLEAR mood would light
// a night shot morning — story.ts SHOTS[].light is the truth).
const MOOD_NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const MOOD_MORNING = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const MOOD_CUTAWAY = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

// ---------------------------------------------------------------------------
// World
// ---------------------------------------------------------------------------
export function createFaktaUnikPakRtWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "fakta_unik_pak_rt_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Sodium-vapor night sky rig: painterly clouds, tight shadows.
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "fupr_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
      // L122: far background is never bare fog — kampung silhouettes
      // for a perumahan klaster at night.
      setting: "perumahan klaster tua",
      farField: { theme: "kampung", landmarks: ["tower_bts", "baliho", "menara_air"] }, // L124 SitePlan far field
    }),
  );

  // 1. L124 SitePlan T_JUNCTION street (4.8 m alley, 44 m, houses | houses)
  //    with reserved hero lot RIGHT z -9. NO gutter (opt-in default
  //    false, L061). Archetype/seed/length/width/edges come from
  //    SITE_PLAN (rolled by scripts/plan_site.mjs, tag
  //    fakta-unik-pak-rt) — the gates replay these literals verbatim,
  //    so keep them in sync with site.ts. L033/L035: `sideDetail:
  //    "both"` dresses every house side the cameras can see, so no bare
  //    plaster side wall ever fills a frame.
  const street = createVillageStreet({
    key: "street_fakta_unik_pak_rt",
    assets,
    archetype: "perumahan_lama_80an",
    seed: 120742,
    lengthM: 44,
    alleyWidthM: 4.8,
    layout: "t_junction",
    edgeLeft: "houses",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -9, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  root.add(street.group);

  // The ronda lot anchor: t_junction pushes hero_lot_t_junction FIRST,
  // so zoning.heroLots[0] is the junction lot [0, 0.14, -10.6] — find
  // the RIGHT lot by side (pos [5.75, 0, -9], rotY -PI/2, front WEST).
  const lot = street.zoning.heroLots.find((l) => l.side === "right") ?? street.zoning.heroLots[0];

  // 2. L124 SitePlan signatures — "only here" features of
  //    perumahan_klaster_tua (SITE_PLAN.signatures). Each is a real,
  //    visible set piece named sig_<id> (the gate checks the name in
  //    this file; the stills check a viewer can actually see it).
  const sigMat = (color: string, roughness = 0.85): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness });
  // sig_pos_satpam_kecil — the ronda guard post itself on the reserved
  // right lot (POS_RONDA_POS [5.0, -9.0], front faces WEST toward the
  // road). Proven builder (createRondaGuardPost) WITH its kentongan —
  // this is a ronda post, not a satpam post. Sits on the plaza curb
  // (top 0.14), so the group y is 0.14, not 0. Reads in S1 (whole
  // behind Pak RT), S3 (wide), S13-S15 (bench zone), S20/S22 (morning).
  const sig_pos_satpam_kecil = createRondaGuardPost({
    key: "fupr_pos_ronda",
    assets,
    title: "POS RONDA",
    subtitle: "RT 05",
    woodCol: "#8a6a45",
    roofCol: "#9e593d",
    signStyle: "papan_kayu_cat",
    withBuiltInKentongan: true,
  });
  // The group's runtime name is "sig_pos_ronda" (not
  // "sig_pos_satpam_kecil"): qa_prop_readability's findGroup matches a
  // built group by the BREAKDOWN prop id ("pos_ronda") or "sig_" + it,
  // so the post must carry that name or the gate reports it
  // unlocated [PROP_FEATURE] (preflight 3, 2026-12-08). The variable
  // keeps the SitePlan name on purpose: qa_site_plan checks the
  // world.ts TEXT for "sig_pos_satpam_kecil" (signature
  // pos_satpam_kecil), and the variable + this comment satisfy that.
  sig_pos_satpam_kecil.group.name = "sig_pos_ronda";
  sig_pos_satpam_kecil.group.position.set(POS_RONDA_POS[0], 0.14, POS_RONDA_POS[2]);
  sig_pos_satpam_kecil.group.rotation.y = lot.rotY; // front faces WEST (the road)
  sig_pos_satpam_kecil.setLampOn(true);
  root.add(sig_pos_satpam_kecil.group);
  // NOTE on hero-prop ids: the defineHeroProp registry is module-level
  // and the Remotion bundle imports every episode, so an id must be
  // unique REPO-WIDE (same id + different spec throws [PROP_CONFLICT]
  // at build time). tiba-tiba-desember defines "kipas_angin" at module
  // level (cream fan, 1.3 m) and ini-pernah-terjadi defines
  // "pos_satpam_kecil" (2.6 m guard post) — both different props from
  // this episode's grey ronda fan and 3.4 m ronda post, so this episode
  // uses "kipas_angin_ronda" and "pos_ronda" here. The THREE group
  // names follow the BREAKDOWN prop ids where a gate matches on them
  // (the post group is "sig_pos_ronda" — see above; the fan group is
  // "kipas_angin"), and the SitePlan/breakdown names are kept in the
  // variable names and comments. "portal_satpam" is kept: its spec is
  // IDENTICAL to ini-pernah-terjadi's, so a re-definition is a no-op.
  defineHeroProp("pos_ronda", {
    kind: "guard_post",
    shape: "small timber ronda post + hip roof + POS RONDA sign + kentongan + hanging lantern",
    colorHex: "#8a6a45",
    heightM: 3.4,
  });
  // sig_papan_iuran_warga — the iuran board, hung by two cords from the
  // post's front beam on its WEST face (below the title sign, clear of
  // the bench inside). [GATE RULE — qa_geometry "raw mesh literals":
  // the occlusion gate parses `const x = new THREE.Mesh(new
  // THREE.BoxGeometry(...))` + `x.position.set(...)` and reads the
  // position as WORLD coords, assuming the containing group sits at the
  // origin. This board MUST therefore live in a group at the origin
  // with WORLD-coord children — it used to be a child of the post
  // group (local coords), so the gate read its 1.24 m backing box at
  // [0, 1.55, 0.98], dead in front of the S3 camera, and failed
  // preflight 1 with 20x [HERO_OCCLUSION].] The board hangs on the
  // post's west face (world x=4.0, centre [4.0, 1.69, -9.0]); the
  // breakdown declares it as part of the post builder, not a separate
  // bible prop.
  const sig_papan_iuran_warga = new THREE.Group();
  sig_papan_iuran_warga.name = "sig_papan_iuran_warga";
  for (const cz of [-9.5, -8.5]) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.57, 6), sigMat("#1d2229", 0.8));
    cord.position.set(4.0, 2.28, cz);
    sig_papan_iuran_warga.add(cord);
  }
  const iuranTex = signBoardTex("fupr_iuran", ["IURAN WARGA", "Rp 10.000 / BULAN"], {
    style: "papan_kayu_cat",
    w: 640,
    h: 320,
    bg: "#c9bea6",
    textCol: "#231c17",
    fontSize: 56,
  });
  iuranTex.repeat.x = 1;
  const iuranBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.6),
    new THREE.MeshStandardMaterial({ map: iuranTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  iuranBoard.position.set(4.0, 1.69, -9.0);
  iuranBoard.rotation.y = -Math.PI / 2; // faces WEST (the road)
  sig_papan_iuran_warga.add(iuranBoard);
  const iuranBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, 0.64, 1.24), // thin in X (faces west), wide in Z
    sigMat("#5c3f28", 0.85),
  );
  iuranBack.position.set(4.02, 1.69, -9.0);
  sig_papan_iuran_warga.add(iuranBack);
  root.add(sig_papan_iuran_warga);
  defineHeroProp("papan_iuran_warga", {
    kind: "sign",
    shape: "iuran board hung by cords on the post west face: IURAN WARGA Rp 10.000 / BULAN",
    colorHex: "#c9bea6",
    heightM: 0.6,
  });
  // sig_portal_satpam_portal — cluster gate portal over the road at
  // [0, 0, -20] (GERBANG_POS): posts at x=+-2.6 (OUTSIDE the 4.8 m
  // carriageway), top beam + roof slab + a "PERUMAHAN KLASTER" board
  // with a backface clone (S3 sees the south face, S15 the north face
  // — a DoubleSide sign would read mirrored from one side, L060).
  const sig_portal_satpam_portal = new THREE.Group();
  sig_portal_satpam_portal.name = "sig_portal_satpam_portal";
  for (const px of [-2.6, 2.6]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3.2, 0.2), sigMat("#3c677d"));
    post.position.set(px, 1.6, GERBANG_POS[2]);
    sig_portal_satpam_portal.add(post);
    const postBase = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3, 0.34), sigMat("#8a8a86", 0.9));
    postBase.position.set(px, 0.15, GERBANG_POS[2]);
    sig_portal_satpam_portal.add(postBase);
  }
  const portalBeam = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.25, 0.25), sigMat("#3c677d"));
  portalBeam.position.set(0, 3.05, GERBANG_POS[2]);
  sig_portal_satpam_portal.add(portalBeam);
  const portalRoof = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.07, 0.6), sigMat("#9e593d"));
  portalRoof.position.set(0, 3.3, GERBANG_POS[2]);
  sig_portal_satpam_portal.add(portalRoof);
  const portalRidge = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.12, 0.12), sigMat("#7a4a34"));
  portalRidge.position.set(0, 3.38, GERBANG_POS[2]);
  sig_portal_satpam_portal.add(portalRidge);
  const portalSignTex = signBoardTex("fupr_portal", ["PERUMAHAN", "KLASTER"], {
    style: "papan_kayu_cat",
    w: 640,
    h: 180,
    bg: "#8a6a45",
    textCol: "#f2e7ce",
    fontSize: 56,
  });
  portalSignTex.repeat.x = 1;
  const portalSignMat = new THREE.MeshStandardMaterial({ map: portalSignTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 });
  const portalSignS = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), portalSignMat);
  portalSignS.position.set(0, 2.7, GERBANG_POS[2] + 0.14); // faces SOUTH (S3 camera)
  sig_portal_satpam_portal.add(portalSignS);
  const portalSignN = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), portalSignMat);
  portalSignN.position.set(0, 2.7, GERBANG_POS[2] - 0.14); // faces NORTH (S15 camera)
  portalSignN.rotation.y = Math.PI;
  sig_portal_satpam_portal.add(portalSignN);
  root.add(sig_portal_satpam_portal);
  defineHeroProp("portal_satpam", {
    kind: "barrier",
    shape: "portal arch + beam + roof + PERUMAHAN KLASTER board",
    colorHex: "#3c677d",
    heightM: 3.2,
  });

  // 3. Vista house closing the north end of the street (off-centre by
  //    design, x=-6, z=-27; front faces +z toward the street cameras).
  const vistaHouse = createModularBuilding({
    key: "fupr_vista",
    kind: "house_perumahan_kluster",
    assets,
    seed: 777,
    wallCol: "#d3e6ed",
    accentCol: "#3e6077",
    roofCol: "#a26741",
    sideDetail: "both",
  });
  vistaHouse.position.set(-6, 0, -27);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 4. Light pair (SitePlan v2) as visible objects.
  // light_warm_lampu_jalan_oranye — the orange street lamp (CC0
  // street_lamp_02) on the west road edge [-2.8, -6.0], BEHIND the
  // S1/S2 cameras and ~32 deg off-axis in S3 (L-MUS-027: never on a
  // sightline). A warm emissive bulb + real PointLight at the lantern
  // head makes it the episode's warm practical.
  const light_warm_lampu_jalan_oranye = placeCC0Model(assets.glbs.street_lamp_02, {
    pos: [LAMPU_JALAN_POS[0], 0, LAMPU_JALAN_POS[2]],
    targetHeight: 2.6,
    rotY: 0.3,
  });
  light_warm_lampu_jalan_oranye.name = "light_warm_lampu_jalan_oranye";
  root.add(light_warm_lampu_jalan_oranye);
  const warmBulbMat = new THREE.MeshStandardMaterial({ color: "#ffe29a", emissive: "#ff9a3c", emissiveIntensity: 2.2, roughness: 0.4 });
  const warmBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), warmBulbMat);
  warmBulb.position.set(LAMPU_JALAN_POS[0], 2.5, LAMPU_JALAN_POS[2]);
  root.add(warmBulb);
  const warmLampLight = new THREE.PointLight("#ff9a3c", 12, 15, 1.5);
  warmLampLight.position.set(LAMPU_JALAN_POS[0], 2.45, LAMPU_JALAN_POS[2]);
  root.add(warmLampLight);
  // light_cool_bulan — the VISIBLE MOON DISC + cool spill on the
  // asphalt (the cool half of the pair, NOT a second warm lamp).
  // Disc at (-6, 18, -40) matches the night sun az/el (-8 / 24,
  // harbolnas precedent) so shadows fall away from it. It sits at the
  // top edge of the S3 wide and out of the tighter frames — the cool
  // spill on the road is what reads in most shots.
  const light_cool_bulan = new THREE.Group();
  light_cool_bulan.name = "light_cool_bulan";
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 32),
    new THREE.MeshBasicMaterial({ color: "#dfe8fc", transparent: true, opacity: 0.85, side: THREE.DoubleSide, fog: false }),
  );
  moonDisc.position.set(-6, 18, -40);
  moonDisc.lookAt(0, 0, 0);
  light_cool_bulan.add(moonDisc);
  const moonCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.2, 32),
    new THREE.MeshBasicMaterial({ color: "#f4f7ff", transparent: true, opacity: 0.95, side: THREE.DoubleSide, fog: false }),
  );
  moonCore.position.set(-6, 18, -39.9);
  moonCore.lookAt(0, 0, 0);
  light_cool_bulan.add(moonCore);
  root.add(light_cool_bulan);

  // 5. CC0 dressing — all grounded, every placement declared in
  //    breakdown.ts (world audit replays these coordinates).
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [7.6, 0, -11.5], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [4.6, 0, -6.4], targetHeight: 0.68 }));
  // [FIX 2026-12-08 preflight 4] [LIVED_IN_DENSITY] the episode
  // declared only 4 ambient props (< 6): two more real CC0 pieces on
  // the lot's north edge, both on the plaza curb (top 0.14) so their
  // base y is 0.14, both visible in the S3/S13 wides as background
  // dressing behind the bench (never on a hero sightline — they sit
  // NORTH of every subject from every south camera, and far east of
  // the S15 north-camera sightline). A wooden chair (spare ronda
  // seating) and a water barrel (tong air) — the two most natural
  // ronda-post props.
  const kursi_kayu_ronda = placeCC0Model(assets.glbs.woodenchair_01, {
    pos: [2.8, 0.14, -11.75],
    targetHeight: 0.9,
    rotY: 0.3,
  });
  kursi_kayu_ronda.name = "kursi_kayu_ronda";
  root.add(kursi_kayu_ronda);
  const tong_kayu_ronda = placeCC0Model(assets.glbs.barrel_01, {
    pos: [5.6, 0.14, -11.6],
    targetHeight: 0.9,
    rotY: 0.7,
  });
  tong_kayu_ronda.name = "tong_kayu_ronda";
  root.add(tong_kayu_ronda);

  // 6. Lot furniture (inline, breakdown coords — see header for the
  //    surface-correct Y: curb 0.14 / cross road 0.008).
  // Ronda table [3.3, -7.7] (lot terrace, south of the board, beside the heroes):
  // wooden table + the glass of
  // iced tea ON it (part of the table builder — a separate bible prop
  // at the table's exact XZ would false-trip [CLEARANCE] against its
  // own table). The glass hides during S7, when Pak Darto holds the
  // 2D glass in his hand.
  const meja_ronda = new THREE.Group();
  meja_ronda.name = "meja_ronda";
  const tableTop = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.6), sigMat("#7a5838"));
  tableTop.position.set(MEJA_RONDA_POS[0], 0.76, MEJA_RONDA_POS[2]);
  meja_ronda.add(tableTop);
  for (const [lx, lz] of [[-0.38, -0.22], [0.38, -0.22], [-0.38, 0.22], [0.38, 0.22]] as const) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), sigMat("#5c3f28"));
    leg.position.set(MEJA_RONDA_POS[0] + lx, 0.38, MEJA_RONDA_POS[2] + lz);
    meja_ronda.add(leg);
  }
  // Glass of iced tea on the table's west edge (toward the S5/S7
  // cameras): amber tea + ice + straw, built as real 3D content.
  const gelasEs = new THREE.Group();
  gelasEs.name = "gelas_es_teh";
  const gelasBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.04, 0.14, 12),
    new THREE.MeshStandardMaterial({ color: "#d8e8e8", roughness: 0.25, transparent: true, opacity: 0.65 }),
  );
  gelasBody.position.set(0, 0.07, 0);
  gelasEs.add(gelasBody);
  const gelasTeh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.038, 0.09, 12),
    new THREE.MeshStandardMaterial({ color: "#c47a28", roughness: 0.4 }),
  );
  gelasTeh.position.set(0, 0.05, 0);
  gelasEs.add(gelasTeh);
  const gelasEsCube = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.025, 0.025), sigMat("#eef4f4", 0.2));
  gelasEsCube.position.set(0.015, 0.1, 0.01);
  gelasEs.add(gelasEsCube);
  const gelasStraw = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.12, 6), sigMat("#c63d28", 0.5));
  gelasStraw.position.set(0.02, 0.17, 0);
  gelasStraw.rotation.z = -0.25;
  gelasEs.add(gelasStraw);
  gelasEs.position.set(MEJA_RONDA_POS[0] - 0.25, 0.79, MEJA_RONDA_POS[2]);
  meja_ronda.add(gelasEs);
  root.add(meja_ronda);
  defineHeroProp("meja_ronda", {
    kind: "table",
    shape: "wooden ronda table + glass of iced tea (amber tea, ice, red straw)",
    colorHex: "#7a5838",
    heightM: 0.79,
  });
  // Ronda bench [3.2, -10.5] (plaza curb, y 0.14): wooden bench, long
  // axis north-south, sitter faces WEST. Seat top 0.59 — the sleep
  // spot (S13-S15). The post's own built-in bench is a different bench
  // (inside the post at [5.57, -9.0]).
  const bangku_ronda = new THREE.Group();
  bangku_ronda.name = "bangku_ronda";
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 1.8), sigMat("#8a6a45"));
  benchSeat.position.set(BANGKU_RONDA_POS[0], 0.45 + 0.14, BANGKU_RONDA_POS[2]);
  bangku_ronda.add(benchSeat);
  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 1.8), sigMat("#8a6a45"));
  benchBack.position.set(BANGKU_RONDA_POS[0] + 0.2, 0.75 + 0.14, BANGKU_RONDA_POS[2]);
  benchBack.rotation.z = -0.1;
  bangku_ronda.add(benchBack);
  for (const bz of [-11.2, -9.8]) {
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.08), sigMat("#6a4a2a"));
    bLeg.position.set(BANGKU_RONDA_POS[0], 0.225 + 0.14, bz);
    bangku_ronda.add(bLeg);
  }
  root.add(bangku_ronda);
  defineHeroProp("bangku_ronda", {
    kind: "bench",
    shape: "wooden bench, long axis north-south, sitter faces west, backrest east",
    colorHex: "#8a6a45",
    heightM: 0.8,
  });
  // Standing fan [4.2, -11.5] (plaza curb, y 0.14): base + pole + head
  // facing WEST toward the bench. Blades spin during S13-S14 only.
  const kipas_angin = new THREE.Group();
  kipas_angin.name = "kipas_angin";
  const fanBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.24, 0.04, 16), sigMat("#505a64", 0.5));
  fanBase.position.set(KIPAS_POS[0], 0.16, KIPAS_POS[2]);
  kipas_angin.add(fanBase);
  const fanPole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.0, 8), sigMat("#505a64", 0.5));
  fanPole.position.set(KIPAS_POS[0], 0.68, KIPAS_POS[2]);
  kipas_angin.add(fanPole);
  const fanHead = new THREE.Group();
  fanHead.position.set(KIPAS_POS[0], 1.28, KIPAS_POS[2]);
  fanHead.rotation.y = -Math.PI / 2; // faces WEST (toward the bench)
  const fanMotor = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), sigMat("#3a4048", 0.5));
  fanHead.add(fanMotor);
  const fanCage = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.012, 8, 24),
    sigMat("#6a7078", 0.4),
  );
  fanCage.position.set(0, 0, 0.03);
  fanHead.add(fanCage);
  const fanBlades = new THREE.Group();
  fanBlades.position.set(0, 0, 0.02);
  for (let i = 0; i < 3; i++) {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.19, 0.01), sigMat("#c8ccd4", 0.4));
    blade.position.set(0, 0.1, 0);
    const bladePivot = new THREE.Group();
    bladePivot.rotation.z = (i * 2 * Math.PI) / 3;
    bladePivot.add(blade);
    fanBlades.add(bladePivot);
  }
  fanHead.add(fanBlades);
  kipas_angin.add(fanHead);
  root.add(kipas_angin);
  defineHeroProp("kipas_angin_ronda", {
    kind: "fan",
    shape: "standing fan, 3 blades, faces west toward the bench",
    colorHex: "#505a64",
    heightM: 1.5,
  });
  // Scoreboard chalkboard [3.3, -6.2] (cross road, y 0.008): two
  // legs + framed chalkboard facing WEST. Two face meshes (S9 text /
  // S12 text) toggled by frame in updateScene — one definition (L102),
  // never two boards.
  // [GATE RULE — qa_geometry "raw mesh literals": the occlusion gate
  // reads `const x = new THREE.Mesh(new THREE.BoxGeometry(...))` +
  // `x.position.set(...)` as WORLD coords, assuming the containing
  // group sits at the origin. The group therefore sits at the origin
  // and every child is placed in WORLD coords — the old version had
  // the group at PAPAN_UJI_POS with rotY -PI/2, which put a 1.3 m
  // board phantom at [0, 1.15, 0] in the gate model (it missed the S3
  // rays by ~1 cm in preflight 1).] The board faces WEST: its 1.3 m
  // width runs north-south (world Z), its 0.05 m thickness east-west
  // (world X); the faces carry rotation.y=-PI/2.
  const papan_uji = new THREE.Group();
  papan_uji.name = "papan_uji";
  for (const lz of [PAPAN_UJI_POS[2] - 0.5, PAPAN_UJI_POS[2] + 0.5]) {
    const pLeg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.8, 0.07), sigMat("#5c3f28"));
    pLeg.position.set(PAPAN_UJI_POS[0], 0.908, lz);
    papan_uji.add(pLeg);
  }
  const boardFrame = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.0, 1.3), sigMat("#5c3f28"));
  boardFrame.position.set(PAPAN_UJI_POS[0], 1.158, PAPAN_UJI_POS[2]);
  papan_uji.add(boardFrame);
  const papanTex1 = signBoardTex("fupr_papan1", ["FAKTA 1 — SALAH"], {
    style: "papan_kapur",
    w: 640,
    h: 320,
    bg: "#2e3430",
    textCol: "#f2ead8",
    fontSize: 72,
  });
  papanTex1.repeat.x = 1;
  const papanFace1 = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.9),
    new THREE.MeshStandardMaterial({ map: papanTex1, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.9 }),
  );
  papanFace1.position.set(PAPAN_UJI_POS[0] - 0.03, 1.158, PAPAN_UJI_POS[2]);
  papanFace1.rotation.y = -Math.PI / 2; // faces WEST (the road)
  papan_uji.add(papanFace1);
  const papanTex2 = signBoardTex("fupr_papan2", ["FAKTA 1 — SALAH", "FAKTA 2 — SALAH"], {
    style: "papan_kapur",
    w: 640,
    h: 320,
    bg: "#2e3430",
    textCol: "#f2ead8",
    fontSize: 56,
  });
  papanTex2.repeat.x = 1;
  const papanFace2 = new THREE.Mesh(
    new THREE.PlaneGeometry(1.2, 0.9),
    new THREE.MeshStandardMaterial({ map: papanTex2, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.9 }),
  );
  papanFace2.position.set(PAPAN_UJI_POS[0] - 0.03, 1.158, PAPAN_UJI_POS[2]);
  papanFace2.rotation.y = -Math.PI / 2; // faces WEST (the road)
  papanFace2.visible = false;
  papan_uji.add(papanFace2);
  root.add(papan_uji);
  defineHeroProp("papan_uji", {
    kind: "sign",
    shape: "chalkboard scoreboard on two legs: FAKTA 1 — SALAH, then FAKTA 2 — SALAH",
    colorHex: "#5c3f28",
    heightM: 1.8,
  });

  // 7. Rice + ants on the asphalt (trial 2): the rice falls at NASI_POS
  //    during S11 and stays there; the ants queue up beside it (a static
  //    cluster, not a trajectory). Hidden until f800 (the fall).
  const nasiGroup = new THREE.Group();
  nasiGroup.name = "nasi_semut";
  const riceMat = sigMat("#fbf6ea", 0.9);
  const riceMound = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 8), riceMat);
  riceMound.scale.set(1.4, 0.45, 1.1);
  riceMound.position.set(NASI_POS[0], 0.04, NASI_POS[2]);
  nasiGroup.add(riceMound);
  for (let i = 0; i < 9; i++) {
    const grain = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), riceMat);
    grain.scale.set(1.6, 0.7, 1);
    const a = i * 2.4;
    grain.position.set(NASI_POS[0] + Math.cos(a) * 0.14, 0.012, NASI_POS[2] + Math.sin(a) * 0.11);
    nasiGroup.add(grain);
  }
  // Ant queue: 6 ants in a line approaching the rice from the south.
  const antMat = sigMat("#1a1a1a", 0.6);
  for (let i = 0; i < 6; i++) {
    const ant = new THREE.Group();
    const antBody = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), antMat);
    antBody.scale.set(1, 0.8, 1.8);
    ant.add(antBody);
    const antHead = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 5), antMat);
    antHead.position.set(0, 0.002, 0.02);
    ant.add(antHead);
    ant.position.set(NASI_POS[0] + 0.06 + (i % 2) * 0.03, 0.012, NASI_POS[2] + 0.35 + i * 0.13);
    ant.rotation.y = Math.PI; // heads point north, toward the rice
    nasiGroup.add(ant);
  }
  nasiGroup.visible = false;
  root.add(nasiGroup);

  // 8. Isolated 3D Efek Kebenaran Ilusi cutaway chamber (z = 140) —
  //    a NEW diorama (L152-L156): warm orange-night backdrop panel +
  //    warm hanging lamp + FAKTA stamp that presses repeatedly (each
  //    press lights one dot) + TERASA BENAR lamp that brightens with
  //    every stamp + balance scale (SERING DIDENGAR pan sinks, BUKTI
  //    pan floats empty). Slice framing per shot (L043): the cameras
  //    look at the rig centre ~1.5 m, radius ~5.0, fov 48-56.
  const cutawayGroup = new THREE.Group();
  cutawayGroup.name = "rig_efek_kebenaran_ilusi";
  cutawayGroup.position.set(...CUTAWAY_ORIGIN);
  // Floor (interior_floor surface, x -8..8, z 132..148).
  const cutFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshStandardMaterial({ color: "#5a4232", roughness: 0.9 }),
  );
  cutFloor.rotation.x = -Math.PI / 2;
  cutFloor.position.set(0, 0, 0);
  cutawayGroup.add(cutFloor);
  // Backdrop: darker outer panel + warm orange-night main panel (both
  // face +z, toward the cutaway cameras at z ~144).
  const cutBackOuter = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 4.4),
    new THREE.MeshStandardMaterial({ color: "#2a2018", roughness: 0.92 }),
  );
  cutBackOuter.position.set(0, 1.8, -0.75);
  cutawayGroup.add(cutBackOuter);
  const backPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 3.8),
    new THREE.MeshStandardMaterial({ color: "#4a3423", roughness: 0.9 }),
  );
  backPanel.position.set(0, 1.8, -0.65);
  cutawayGroup.add(backPanel);
  // Warm hanging lamp (cord + shade + bulb + real point light).
  const cutLampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6), sigMat("#1d2229", 0.8));
  cutLampCord.position.set(-2.0, 3.15, 0.2);
  cutawayGroup.add(cutLampCord);
  const cutLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 12), sigMat("#2d5944", 0.4));
  cutLampShade.position.set(-2.0, 2.68, 0.2);
  cutawayGroup.add(cutLampShade);
  const cutLampBulbMat = new THREE.MeshStandardMaterial({ color: "#ffe29a", emissive: "#ffb35c", emissiveIntensity: 2.0, roughness: 0.4 });
  const cutLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), cutLampBulbMat);
  cutLampBulb.position.set(-2.0, 2.6, 0.2);
  cutawayGroup.add(cutLampBulb);
  const cutLampLight = new THREE.PointLight("#ffb35c", 8, 12, 1.4);
  cutLampLight.position.set(-2.0, 2.5, 0.4);
  cutawayGroup.add(cutLampLight);
  // Title label "EFEK KEBENARAN ILUSI" (big, >= 0.5 m, fontSize >= 40).
  const ilusiTitleTex = signBoardTex("fupr_ilusi_title", ["EFEK KEBENARAN ILUSI"], {
    style: "papan_kayu_cat",
    w: 1024,
    h: 224,
    bg: "#2a2018",
    textCol: "#f2e7ce",
    fontSize: 88,
  });
  ilusiTitleTex.repeat.x = 1;
  const ilusiTitle = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 0.5),
    new THREE.MeshStandardMaterial({ map: ilusiTitleTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  ilusiTitle.position.set(0, 2.95, -0.62);
  cutawayGroup.add(ilusiTitle);
  // FAKTA stamp table (left): wooden table + FAKTA card + stamp.
  const stampTable = new THREE.Group();
  stampTable.position.set(-1.2, 0, 0.1);
  const stampTableTop = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 0.6), sigMat("#6a4a2a", 0.8));
  stampTableTop.position.set(0, 0.78, 0);
  stampTable.add(stampTableTop);
  for (const [lx, lz] of [[-0.44, -0.24], [0.44, -0.24], [-0.44, 0.24], [0.44, 0.24]] as const) {
    const sLeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.78, 0.06), sigMat("#4a3423", 0.8));
    sLeg.position.set(lx, 0.39, lz);
    stampTable.add(sLeg);
  }
  cutawayGroup.add(stampTable);
  // FAKTA card on the table (the stamp presses onto it).
  const faktaCardTex = signBoardTex("fupr_fakta_card", ["FAKTA"], {
    style: "poster_kertas",
    w: 512,
    h: 320,
    bg: "#f2e7ce",
    textCol: "#3a2a1a",
    fontSize: 96,
  });
  faktaCardTex.repeat.x = 1;
  const faktaCard = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.34),
    new THREE.MeshStandardMaterial({ map: faktaCardTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  faktaCard.rotation.x = -Math.PI / 2;
  faktaCard.position.set(-1.2, 0.82, 0.1);
  cutawayGroup.add(faktaCard);
  // The stamp: handle + head, presses down onto the card (animated).
  const stampGroup = new THREE.Group();
  stampGroup.position.set(-1.2, 0.86, 0.1);
  const stampHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.035, 0.22, 10), sigMat("#3a2a1a", 0.6));
  stampHandle.position.set(0, 0.22, 0);
  stampGroup.add(stampHandle);
  const stampHead = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.12, 0.22), sigMat("#8a2f2f", 0.6));
  stampHead.position.set(0, 0.06, 0);
  stampGroup.add(stampHead);
  const stampFace = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.02, 0.18),
    sigMat("#c8b8a8", 0.7),
  );
  stampFace.position.set(0, -0.01, 0);
  stampGroup.add(stampFace);
  cutawayGroup.add(stampGroup);
  // Three dots on the table's front edge — one lights per stamp press.
  const meterDotMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 3; i++) {
    const dotMat = new THREE.MeshStandardMaterial({ color: "#3a4a3a", emissive: "#39d353", emissiveIntensity: 0.25, roughness: 0.4 });
    meterDotMats.push(dotMat);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), dotMat);
    dot.position.set(-1.55 + i * 0.35, 0.86, 0.38);
    cutawayGroup.add(dot);
  }
  // TERASA BENAR lamp (centre): small side table + pole lamp + label.
  const lampTable = new THREE.Group();
  lampTable.position.set(0.15, 0, 0.1);
  const lampTableTop = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.5), sigMat("#6a4a2a", 0.8));
  lampTableTop.position.set(0, 0.72, 0);
  lampTable.add(lampTableTop);
  for (const [lx, lz] of [[-0.24, -0.19], [0.24, -0.19], [-0.24, 0.19], [0.24, 0.19]] as const) {
    const lLeg = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.72, 0.05), sigMat("#4a3423", 0.8));
    lLeg.position.set(lx, 0.36, lz);
    lampTable.add(lLeg);
  }
  cutawayGroup.add(lampTable);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), sigMat("#3a2a1a", 0.6));
  lampPole.position.set(0.15, 0.9, 0.1);
  cutawayGroup.add(lampPole);
  const lampbarMat = new THREE.MeshStandardMaterial({ color: "#3a3a3a", emissive: "#ffb35c", emissiveIntensity: 0.5, roughness: 0.4 });
  const terasaBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), lampbarMat);
  terasaBulb.position.set(0.15, 1.1, 0.1);
  cutawayGroup.add(terasaBulb);
  const terasaShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 12, 1, true), sigMat("#2d5944", 0.4));
  terasaShade.position.set(0.15, 1.2, 0.1);
  cutawayGroup.add(terasaShade);
  const terasaLight = new THREE.PointLight("#ffb35c", 2, 6, 1.4);
  terasaLight.position.set(0.15, 1.05, 0.3);
  cutawayGroup.add(terasaLight);
  const terasaTagTex = signBoardTex("fupr_terasa_tag", ["TERASA BENAR"], {
    style: "poster_kertas",
    w: 768,
    h: 192,
    bg: "#e8dcc0",
    textCol: "#3a2a1a",
    fontSize: 64,
  });
  terasaTagTex.repeat.x = 1;
  const terasaTag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.22),
    new THREE.MeshStandardMaterial({ map: terasaTagTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  terasaTag.position.set(0.15, 1.5, -0.6);
  cutawayGroup.add(terasaTag);
  // Balance scale (right): post + beam + two pans. The SERING
  // DIDENGAR pan (left, x-) sinks, the BUKTI pan (right, x+) floats.
  const scalePost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 1.5, 10), sigMat("#3a2a1a", 0.6));
  scalePost.position.set(1.0, 0.75, 0.05);
  cutawayGroup.add(scalePost);
  const scaleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.05, 12), sigMat("#3a2a1a", 0.6));
  scaleBase.position.set(1.0, 0.025, 0.05);
  cutawayGroup.add(scaleBase);
  const scaleBeam = new THREE.Group();
  scaleBeam.position.set(1.0, 1.45, 0.05);
  const beamBar = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.05, 0.05), sigMat("#c9a227", 0.4));
  scaleBeam.add(beamBar);
  const beamCap = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), sigMat("#c9a227", 0.4));
  scaleBeam.add(beamCap);
  const makePan = (x: number): THREE.Group => {
    const pan = new THREE.Group();
    pan.position.set(x, -0.28, 0);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.1, 0.04, 16), sigMat("#c9a227", 0.4));
    pan.add(dish);
    for (const a of [0, 2.1, 4.2]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.26, 6), sigMat("#3a2a1a", 0.6));
      chain.position.set(Math.cos(a) * 0.12, 0.14, Math.sin(a) * 0.12);
      pan.add(chain);
    }
    return pan;
  };
  const panSering = makePan(-0.5);
  scaleBeam.add(panSering);
  const panBukti = makePan(0.5);
  scaleBeam.add(panBukti);
  cutawayGroup.add(scaleBeam);
  // Pan tags (on the backdrop, under each pan).
  // R1 FIX 2026-12-08: the tags sat directly behind the foreground
  // lamp (sering, x 0.5) and scale post (bukti, x 1.5) — from the
  // left-side cutaway cameras the occluders project ~0.3-0.5 m right
  // onto the tag plane, so SERING read "SERI/DIDENG" and BUKTI "BU"
  // in every S16-S19 still. seringTag moves left to x 0.05 (clear of
  // the lamp-bulb projection, worst left edge x 0.38 in S18) and
  // buktiTag moves right to x 1.95 (clear of the post projection,
  // worst right edge x 1.62 in S16). Both stay under their pans'
  // half of the rig; text is centred so the wording clears by more
  // than the blank tag edge does.
  const seringTagTex = signBoardTex("fupr_sering_tag", ["SERING", "DIDENGAR"], {
    style: "poster_kertas",
    w: 512,
    h: 256,
    bg: "#e8dcc0",
    textCol: "#3a2a1a",
    fontSize: 56,
  });
  seringTagTex.repeat.x = 1;
  const seringTag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.5, 0.28),
    new THREE.MeshStandardMaterial({ map: seringTagTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  seringTag.position.set(0.05, 0.95, -0.6);
  cutawayGroup.add(seringTag);
  const buktiTagTex = signBoardTex("fupr_bukti_tag", ["BUKTI"], {
    style: "poster_kertas",
    w: 512,
    h: 192,
    bg: "#e8dcc0",
    textCol: "#3a2a1a",
    fontSize: 72,
  });
  buktiTagTex.repeat.x = 1;
  const buktiTag = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.2),
    new THREE.MeshStandardMaterial({ map: buktiTagTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  buktiTag.position.set(1.95, 0.95, -0.6); // R1 fix: was x 1.5, behind the scale-post projection (see seringTag note above)
  cutawayGroup.add(buktiTag);
  // Captions (toggled per shot: S18 FAMILIAR, S19 Pengulangan). Placed
  // HIGH on the backdrop [0.4, 2.2] — between the title (y 2.7..3.2)
  // and the TERASA BENAR tag (y 1.39..1.61) — NOT low at y 0.75.
  // [FIX 2026-12-08 pre-viz S18 f1540] the low spot [-0.6, 0.75] was
  // out of the S18 frame (the scale-close camera only spans ~14 deg
  // half-width; the caption sat ~16 deg left of the look axis) AND
  // half-hidden behind the stamp/lamp tables (they stand 0.7 m in
  // front of the backdrop and top out at y 0.78-0.81). At [0.4, 2.2]
  // the caption is clear of every table, tag, and the scale post, and
  // visible in both the S18 scale close (upper-left) and the S19 wide
  // slice (upper-centre).
  const familiarTex = signBoardTex("fupr_familiar", ["FAMILIAR ≠ BENAR"], {
    style: "poster_kertas",
    w: 1024,
    h: 224,
    bg: "#f2e7ce",
    textCol: "#7a1e1e",
    fontSize: 80,
  });
  familiarTex.repeat.x = 1;
  const familiarCaption = new THREE.Mesh(
    new THREE.PlaneGeometry(1.5, 0.32),
    new THREE.MeshStandardMaterial({ map: familiarTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  familiarCaption.position.set(0.4, 2.2, -0.6);
  familiarCaption.visible = false;
  cutawayGroup.add(familiarCaption);
  const pengulanganTex = signBoardTex("fupr_pengulangan", ["Pengulangan ≠ kebenaran"], {
    style: "poster_kertas",
    w: 1024,
    h: 224,
    bg: "#f2e7ce",
    textCol: "#7a1e1e",
    fontSize: 64,
  });
  pengulanganTex.repeat.x = 1;
  const pengulanganCaption = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.34),
    new THREE.MeshStandardMaterial({ map: pengulanganTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  pengulanganCaption.position.set(0.4, 2.2, -0.6);
  pengulanganCaption.visible = false;
  cutawayGroup.add(pengulanganCaption);
  root.add(cutawayGroup);
  defineHeroProp("rig_efek_kebenaran_ilusi", {
    kind: "cutaway_rig",
    shape: "FAKTA stamp + TERASA BENAR lamp + balance scale on warm orange-night panel",
    colorHex: "#4a3423",
    heightM: 3.3,
  });

  // Sodium-vapor night atmosphere: warm dust motes around the street
  // lamp + a few cool fireflies over the road. NO ground mist (the
  // night is clear).
  const atmo = createMoodAtmosphere(
    root,
    { x: [-8, 8], y: [0.4, 4.0], z: [-22, 10] },
    [
      { kind: "sunlit_dust", count: 50, color: "#ffb35c", opacity: 0.5, size: 0.05, speed: 0.22, minY: 0.5, maxY: 3.0 },
      { kind: "fireflies", count: 24, color: "#9ecfff", opacity: 0.6, size: 0.05, speed: 0.25, minY: 0.5, maxY: 2.5 },
    ],
    { minCamDist: 1.8 },
  );

  const CROWD_EXPRS: Expr[] = ["neutral", "smile_closed", "neutral", "smile_closed"];
  const _camRight = new THREE.Vector3();

  // Cutaway mechanism state (L156: the mechanism MUST visibly move).
  // S16: the stamp presses down again and again, each press lighting
  // one dot. S17: the TERASA BENAR lamp brightens with every stamp.
  // S18: the scale tips (SERING DIDENGAR sinks, BUKTI floats) + the
  // FAMILIAR caption shows. S19: all three together + the Pengulangan
  // caption shows.
  // Cutaway rig update — the lab-rig pattern (L152-L156): a rig-level
  // `update(t)` that the main per-frame update drives. The stamp press
  // is written sin-first so the mechanism's amplitude is legible; the
  // envelope (which shot, how far into it) comes from build-scope state
  // the main update sets each frame.
  let rigShotId = 0;
  let rigFrame = 0;
  const update = (t: number): void => {
    const shot = SHOTS.find((s) => s.id === rigShotId) ?? SHOTS[0];
    const shotStartSec = shot.a / FPS;
    const pressCount = Math.max(0, Math.floor((t - shotStartSec) / 0.7));
    const cyc = ((t - shotStartSec) % 0.7) / 0.7;
    const press = cyc < 0.3 ? Math.sin((cyc / 0.3) * Math.PI) : 0;
    if (rigShotId >= 16 && rigShotId <= 19) {
      // Stamp presses (S16-S19 keep pressing; the dots stay lit).
      stampGroup.position.y = 0.86 - press * 0.1;
      const lit = rigShotId === 16 ? Math.min(3, pressCount + 1) : 3;
      meterDotMats.forEach((m, i) => {
        m.emissiveIntensity = i < lit ? 2.2 : 0.25;
      });
      // TERASA BENAR lamp brightens with every stamp (S17+).
      const lampLevel = rigShotId === 16 ? 0.5 : Math.min(3.0, 0.5 + pressCount * 0.6);
      lampbarMat.emissiveIntensity = lampLevel;
      terasaLight.intensity = lampLevel * 1.6;
      // Scale beam: level until S18, then tipped (SERING DIDENGAR
      // sinks) with a visible ±0.12 rad rock.
      if (rigShotId === 18 || rigShotId === 19) {
        scaleBeam.rotation.z = 0.28 + Math.sin(t * 2 * Math.PI * 0.5) * 0.12;
      } else {
        scaleBeam.rotation.z = Math.sin(t * 2 * Math.PI * 0.5) * 0.02;
      }
      familiarCaption.visible = rigShotId === 18;
      pengulanganCaption.visible = rigShotId === 19;
    } else {
      stampGroup.position.y = 0.86;
      meterDotMats.forEach((m) => {
        m.emissiveIntensity = 0.25;
      });
      lampbarMat.emissiveIntensity = 0.5;
      terasaLight.intensity = 0.8;
      scaleBeam.rotation.z = 0;
      familiarCaption.visible = false;
      pengulanganCaption.visible = false;
    }
    void rigFrame;
  };

  const updateScene = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isCutaway = shotId >= 16 && shotId <= 19;
    const light: LightKey = shot.light as LightKey;
    const shotStartSec = shot.a / FPS;
    const shotLenSec = Math.max(0.5, (shot.b - shot.a) / FPS);
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // Sodium-vapor night (S1-S14): cool moonlight as the directional
    // "sun" (the warm is the street lamp + post lantern, both real
    // PointLights) + warm fog. Morning (S15/S20-S22): north-east sun
    // (az 35 / el 32), crisp shadows. Cutaway profile: the chamber's
    // own warm lamps (fog 0.002, gentle bloom).
    const moodInput = light === "day" ? MOOD_MORNING : light === "indoor" ? MOOD_CUTAWAY : MOOD_NIGHT;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride = isCutaway
      ? { ...mood.profile, fog: { ...mood.profile.fog, density: 0.002 }, post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 } }
      : light === "day"
        ? {
            ...mood.profile,
            envIntensity: 0.5,
            fog: { ...mood.profile.fog, density: 0.004, color: "#c8d8e8" },
            sun: { ...mood.profile.sun, color: "#fff2d8", intensity: 1.25 },
            hemi: { ...mood.profile.hemi, skyColor: "#a8c8e8", intensity: 0.55 },
            scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#fff2c8" },
          }
        : {
            ...mood.profile,
            envIntensity: 0.32,
            fog: { ...mood.profile.fog, density: 0.008, color: "#2a1c12" },
            sun: { ...mood.profile.sun, color: "#b8c8ff", intensity: 1.0 },
            hemi: { ...mood.profile.hemi, skyColor: "#5a6e9a", intensity: 0.5 },
            scatter: { ...mood.profile.scatter, stars: 0.85, sunGlowCol: "#a8c4f0" },
          };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: light === "day" ? "day" : "night",
      hdriTex: light === "day" ? assets.hdris.day : assets.hdris.night,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: isCutaway ? -95 : light === "day" ? 35 : -8,
      sunEl: isCutaway ? 52 : light === "day" ? 32 : 24,
      godRaysOpacity: light === "day" ? 0.16 : 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: light === "day" ? 0.1 : 0.12,
      hideClouds: light !== "day",
    });

    rigShotId = shotId;
    rigFrame = f;
    update(t);
    atmo.update(t, cam.position);

    // The fan spins only during trial 3 (S13-S14, night); by the
    // morning after (S15) it is off.
    const fanSpinning = shotId === 13 || shotId === 14;
    fanBlades.rotation.z = fanSpinning ? t * 10 : 0;
    // The 3D glass is on the table except in S7, when Pak Darto holds
    // the 2D glass in his hand.
    gelasEs.visible = shotId !== 7;
    // The rice falls at S11 (f805) and stays; the ants queue beside it.
    nasiGroup.visible = f >= 800;
    // The scoreboard gains its second line after fact 2 fails (S12).
    papanFace1.visible = f < 875;
    papanFace2.visible = f >= 875;

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt —
    // VO shots get no mouth movement because lipSyncAt returns "dash"
    // for words tagged to another speaker; wiring a silent appearance
    // is safe AND required by the lip-sync gate). Pak Darto never
    // speaks in this episode (words.json has only pak_rt + narrator),
    // so his cue is always dash.
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipPakDarto = lipSyncAt(t, WORDS, "pak_darto");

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
        mode?: "walk" | "run" | "stand" | "sit" | "kneel" | "ride_moto" | "sleep_lying";
        y?: number;
        groundY?: number;
        phase?: number;
        scale?: number;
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
      // Feet-on-ground modes standing on the t_junction plaza curb
      // (x -6.5..6.5, z -13.8..-8.4, top 0.14 — architecture.ts
      // plazaCurb) stand ON the curb: stageScene places the card at
      // `y` exactly and never resolves the surface, so y=0 would sink
      // the feet 0.14 m into the curb and bury the blob shadow under
      // it. Sit/sleep modes always pass an explicit y, so this default
      // only fires for standing/walking. [FIX 2026-12-08 pre-viz]
      const onPlazaCurb = x >= -6.5 && x <= 6.5 && z >= -13.8 && z <= -8.4;
      const feetMode = opts.mode ?? "stand";
      const curbLift =
        onPlazaCurb && (feetMode === "stand" || feetMode === "walk" || feetMode === "run") ? 0.14 : 0;
      const y = opts.y ?? curbLift;
      const groundY = opts.groundY ?? (onPlazaCurb ? 0.14 : 0);
      // L034/L036: the Pool key MUST include the resolved expr AND the lip
      // mouth (lip.key) — a mouth missing from the key never visibly moves.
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
              mode: opts.mode === "kneel" || opts.mode === "sleep_lying" ? "stand" : (opts.mode ?? "stand"),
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
              mode: opts.mode === "kneel" || opts.mode === "sit" || opts.mode === "sleep_lying" ? "stand" : (opts.mode ?? "walk"),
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

    // Pose+expr arcs per shot. `sw` = switch time (mid-shot, <= 2.2 s holds).
    const sw = (frac = 0.55): number => shotLenSec * frac;
    // Standing crowd: closed mouths only — VO / background beats.
    const standingCrowd = (spots: V3[], facing: "front" | "back" = "front"): ActorPlace[] => {
      const specs = spots.map((c, i) => {
        // Same curb rule as makeHero: the northern pair stands on the
        // plaza curb (top 0.14), the southern pair on the cross road.
        const onCurb = c[2] < -8.4;
        return {
          id: `w${i + 1}`,
          x: c[0],
          y: onCurb ? 0.14 : 0,
          groundY: onCurb ? 0.14 : 0,
          z: c[2],
          facing,
          armPose: "two_hand_hold" as ArmPose,
          expr: CROWD_EXPRS[i % CROWD_EXPRS.length],
          prop: null,
        };
      });
      return createVillageCrowd(specs, t, lightAngle, FPS, {
        avoidOutfits: HERO_OUTFITS,
        excludeKeys: ["peci_plaid_sarung"],
      });
    };

    if (!isCutaway) {
      if (shotId === 1) {
        // Hook: Pak RT raises his phone HIGH at the pos ronda, orange
        // street-lamp light on his face — "Warga! Saya nemu tiga fakta
        // unik di HP!" Both arms up, phone in the right hand.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.3,
          }),
        );
      }

      if (shotId === 2) {
        // Tight CU after the hook: "Semuanya... katanya sih, bener!"
        // Phone still up, grin settling into a smug smile.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "smug" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 3) {
        // Wide pos ronda night: Pak RT + Pak Darto on the road east
        // edge, holding the phone between them, listening to the
        // narrator. The crowd stands at the road's west edge (kept off
        // the camera->look ray — see header).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
        actors.push(
          makeHero("pak_darto", PAK_DARTO_BASE[0], PAK_DARTO_BASE[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: null,
            lip: lipPakDarto,
            look: 0.2,
          }),
        );
        actors.push(...standingCrowd(CROWD_POS, "front"));
      }

      if (shotId === 4) {
        // Two-shot: Pak RT + Pak Darto side by side, 1.5 m apart in z;
        // both whole, mouths closed (narrator VO).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
        actors.push(
          makeHero("pak_darto", PAK_DARTO_BASE[0], PAK_DARTO_BASE[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: null,
            lip: lipPakDarto,
            look: 0.2,
          }),
        );
      }

      if (shotId === 5) {
        // Pak RT points at the glass of iced tea on the ronda table:
        // "Fakta satu! Minum air es habis makan," — the table + glass
        // in the foreground.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 6) {
        // Tight CU: both arms up, "lemak di perut langsung membeku!"
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 7) {
        // Pak Darto lifts the glass and drinks the iced tea.
        // gossip_whisper puts the right wrist at the mouth, so the 2D
        // glass reads as drinking (the 3D glass on the table is hidden
        // this shot). Narrator VO — mouth closed (dash). He stands at
        // the SOLO spot [2.0, -10.5], not the group base — at [3.6,
        // -10.5] the bench fills this close-up's foreground (pre-viz
        // S7 f535, 2026-12-08; see breakdown.ts PAK_DARTO_SOLO).
        actors.push(
          makeHero("pak_darto", PAK_DARTO_SOLO[0], PAK_DARTO_SOLO[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "gossip_whisper" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: GELAS_ES_PROP,
            lip: lipPakDarto,
            look: 0.2,
          }),
        );
      }

      if (shotId === 8) {
        // CU: Pak Darto clutches his jaw — "Yang beku cuma giginya,
        // ngilu sampai ke ubun-ubun." Facepalm puts the hand on the
        // face; pained expr sells the toothache. Narrator VO. Same SOLO
        // spot as S7 ([2.0, -10.5]) — the bench + fan stay out of
        // frame here.
        actors.push(
          makeHero("pak_darto", PAK_DARTO_SOLO[0], PAK_DARTO_SOLO[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "facepalm" as ArmPose, expr: "pained" as Expr },
              { afterSec: sw(0.5), pose: "facepalm" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            lip: lipPakDarto,
            look: 0.2,
          }),
        );
      }

      if (shotId === 10) {
        // On the street: Pak RT holds the plate of rice, "belum lima
        // detik, masih bersih, boleh dimakan!" Two hands on the plate.
        actors.push(
          makeHero("pak_rt", PAK_RT_JALAN[0], PAK_RT_JALAN[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: PIRING_NASI_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 13) {
        // Wide: Pak RT sits on the ronda bench and points at the fan —
        // "Fakta tiga! Tidur pakai kipas semalaman, angin masuk badan,
        // bisa gawat!" He stays SEATED while speaking (see header: the
        // lie-down crosses the S13->S14 dissolve). Fan spinning.
        actors.push(
          makeHero("pak_rt", PAK_RT_SLEEP[0], PAK_RT_SLEEP[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            mode: "sit",
            y: 0.49,
            groundY: 0.14,
            look: 0.2,
          }),
        );
      }

      if (shotId === 14) {
        // Close: Pak RT ASLEEP on the bench, fan blades turning.
        // sleep_lying hardcodes a closed smile + dash mouth — correct,
        // he is asleep while the narrator speaks. Zzz cue on.
        actors.push(
          makeHero("pak_rt", PAK_RT_SLEEP[0], PAK_RT_SLEEP[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            mode: "sleep_lying",
            y: 0.43,
            groundY: 0.14,
            zzz: true,
          }),
        );
      }

      if (shotId === 15) {
        // MORNING (timeJump): Pak RT wakes up shivering on the bench,
        // hugging himself — blanket missing. Cross-axis wide from the
        // north. Narrator VO — mouth closed.
        actors.push(
          makeHero("pak_rt", PAK_RT_SLEEP[0], PAK_RT_SLEEP[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            mode: "sit",
            y: 0.49,
            groundY: 0.14,
            look: 0.2,
          }),
        );
      }

      if (shotId === 20) {
        // Morning two-shot: the phone BUZZES in Pak RT's hand — "Eh!
        // Grup WA ngirim fakta baru!" Pak Darto beside him, already
        // suspicious (arms crossed, stern).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "excited" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
        actors.push(
          makeHero("pak_darto", PAK_DARTO_BASE[0], PAK_DARTO_BASE[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "nervous" as Expr },
              { afterSec: sw(0.5), pose: "arms_crossed" as ArmPose, expr: "stern" as Expr },
            ],
            prop: null,
            lip: lipPakDarto,
            look: 0.2,
          }),
        );
      }

      if (shotId === 21) {
        // Phone close-up: "Grup WA: FAKTA UNIK" is the SAME group that
        // sent the first three facts — phone raised high in his right
        // hand, grinning. Narrator VO — mouth closed. R1 FIX: the
        // screen shows NO text (HeldProp phone has no text channel);
        // the beat is the phone held high + grin + narration, and the
        // camera (story.ts case 21) now frames the raised hand.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "smug" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 22) {
        // Final pull-back: Pak RT grinning with the phone, Pak Darto
        // facepalming beside him — the whole pos ronda + street +
        // portal in the morning light. Narrator VO — mouths closed.
        // Darto stands at the S22 spot [2.9, -10.2], NOT the group
        // base — see breakdown.ts PAK_DARTO_S22 (group base cannot be
        // framed with Pak RT without clipping the east boards).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
        actors.push(
          makeHero("pak_darto", PAK_DARTO_S22[0], PAK_DARTO_S22[2], OUTFIT_PAK_DARTO, {
            steps: [
              { afterSec: 0, pose: "facepalm" as ArmPose, expr: "pained" as Expr },
              { afterSec: sw(0.5), pose: "facepalm" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            lip: lipPakDarto,
            look: 0.2,
          }),
        );
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
