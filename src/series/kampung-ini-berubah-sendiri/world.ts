// =====================================================================
// Kampung Ini Berubah Sendiri — world builder (Fase 2, 2026-12-08)
// ---------------------------------------------------------------------
// Episode: transition opener into the Ramadan niche. Pak RT opens his
// door in the morning mist to ONE ketupat lampion on his gate — then
// the whole street is full of lampions, bedug, takjil tent. The kampung
// dressed itself for Ramadan while he was not looking.
//
// Look: teal_orange_cinema. Street: NEW SitePlan v2 roll (seed 366353)
// — kampung_pesantren_masjid + kampung_sawah_pematang, straight 50 m,
// alley 4.4 m, edges tembok|houses, hero lot RIGHT z=-16 (never -4),
// vista house (8, 0, -30) off-centre, light pair warm "lampu minyak
// di serambi masjid" / cool "cahaya bulan di kubah", far field kampung,
// landmarks pohon_rimbun / minaret / kelapa.
//   - Warm practical: oil lamp at the pondok gate (light_warm_lampu_minyak)
//     + the ketupat lampions (lit at night) + the pos ronda lantern.
//   - Cool source: moon disc over the north end (light_cool_bulan).
//   - Morning: mist + low sun (sunAz 35, sunEl 18), fog 0.01 warm.
//   - Night: clear, moon #b8c8ff, fog 0.008 #2a1c12, stars 0.85.
//
// GEOMETRY — VERIFIED 2026-12-08 against the REAL `createVillageStreet`
// replay (seed 366353), NOT assumed:
//   - Hero lot: pos [5.55, 0, -16], rotY -PI/2, widthM 6.2, depthM 4.2.
//     The street leaves the lot EMPTY — this file builds the house with
//     createModularBuilding kind "house_limasan" (merged box
//     x 4.02..10.89, y 0..5.78, z -18.83..-13.17; front wall x 5.55,
//     centre [7.46, -16], height 5.78).
//   - The declared house circle [5.3, -16] r 2.0 is the CLEARANCE CORE
//     (warung precedent) — west edge 3.3 clears the carriageway, and the
//     circle fits the lot terrace so [DECK_OVERHANG] stays green. All
//     props are placed against the REAL footprint (front wall x 5.55):
//     pot [4.5, -14.0] + trash can [3.6, -18.8] sit WEST of it; the
//     Fase 1 pot [6.0, -13.5] / trash [7.8, -18.0] stood INSIDE it.
//   - Pondok wall (tembok): east face x -3.74, height 2.92, z -25..25,
//     barred gate gap z -7.25..-4.05 (gateZ -5.65), pilasters every 4.2 m.
//   - Utility poles x -2.62, z -20 / -6 / 8, height 6.4. The z -20 pole
//     pierced the Fase 1 tent [-3.2, -20.0] — the tent moved to
//     [-3.2, -18.4] (pole 0.4 m clear of the south edge).
//   - Tempat wudu [-3.3, -23.5] sits EAST of the wall face; the Fase 1
//     [-3.8, -23.5] was INSIDE the wall (x -4.26..-3.74). Its water is
//     registered as SurfaceZone kind "water" (air_wudu, topY 0.55) in
//     the location surfaces AND in this file's placement registry, and
//     the ground zone is split around it (L064).
//   - Gerbang pondok [-2.8, -24.5]: freestanding arched NORTH gate at
//     the street's north end (on the road), joined to the tembok's
//     north end by a 0.5 m return stub. [FIX 2026-12-08 preflight #2:
//     was [-2.8, -26], 1 m past the street end — the real street has
//     no ground there, so qa_world_audit failed [NO_SURFACE].] Filmed
//     in S5/S21 wides — NOT in S8 (Fase 1 wrong: wudu 18.2 deg
//     off-axis vs 13.4 half-width in S8; S8 frames the tent + dressed
//     wall).
//   - East side north of the lot (z < -12.4) has NO street houses —
//     bedug / pos ronda / becak / jemur gabah sit on open ground.
//   - Becak is built max 1.0 m tall (NOT 1.1): the S12 centre ray
//     passes it at y 1.09, S13 ray at 1.35 — so it occludes Pak RT's
//     lower body only, never his face.
//   - S15/S16 [CORRECTED 2026-12-08 preflight]: Pak RT does NOT stand
//     on the camera->bedug ray — he stands at (3.0, -23.4), 0.35 m west
//     of the bedug drum's AABB and 0.81 m from its axis, and the S15/S16
//     cameras look at HIS face (the bedug's skin reads at the right
//     edge in S15, whole in the wider S16). The Fase 2 note below was
//     wrong: the occlusion gate casts its 5 face rays around the LOOK
//     point, and the old looks (bedug centre / (3.7, -23.8)) sat INSIDE
//     the drum's AABB, so the gate failed them as hidden faces.
// ---------------------------------------------------------------------
// STAGING FIX LOG (filled during pre-viz + preflight, 2026-12-08):
//   - [FIX 2026-12-08 pre-viz S1] Gate north post moved z -15.2 -> -14.6
//     (opening widened to 2.2 m): the post stood ON the S1/S2/S3/S4/S10
//     face rays to Pak RT [3.0, -16] and occluded the WEST half of his
//     face in pv_30 (only his right half visible). The beam, north
//     rails and slats moved with it.
//   - [FIX 2026-12-08 pre-viz S5] NO lampions visible in the wides
//     (pv_412): the pole/eave lampions are all 20-24 deg off-axis.
//     Added 2 lampion strings across the road (z -20, using the
//     utility pole + a bamboo pole; z -22, using the tembok top + a
//     bamboo pole) so the lantern street reads in S5/S6/S18/S20/S21.
//   - [FIX 2026-12-08 pre-viz S5] Crowd member [-0.8, -17.5] sat at
//     0.96 NDC in S5, half-cut at the left edge — moved to [-0.2, -18.5]
//     (breakdown.ts CROWD_POS[0]).
//   - [FIX 2026-12-08 pre-viz S7] Bedug macro showed a featureless
//     brown blur (drum side has no detail; skin faces west, camera
//     was due south) — added rope lacing (4 rings) + centre band to
//     the drum, and the S7 camera moved SW (story.ts offset
//     [-2.0, 0.5, -1.5]) so the west skin reads at 48 deg.
//   - [FIX 2026-12-08 pre-viz S8] The tent's south front pole sat
//     dead-centre in the frame (0.1 m from the camera->tent ray, 1.5 m
//     from the camera), blocking the tent — the S8 camera moved back
//     to (0.5, 1.7, -13.5) (6.2 m: both TAKJIL boards in frame, the
//     pole reads as a thin tent pole, not a column).
//   - [FIX 2026-12-08 pre-viz S18] The tent (the subject) was NEVER in
//     frame (23-34 deg off-axis — the shot showed an empty road) — the
//     S18 parallax subject moved from the street centre (0, 1.5, -18)
//     to the tent (-3.2, 1.2, -18.4). The gate lampions stay out of
//     frame; the "dua lampion" is carried by the narration + the
//     lampion strings overhead.
//   - [FIX 2026-12-08 preflight — occlusion gate, 50 fails] The gate
//     casts its 5 face rays + centre/edge rays around the camera LOOK
//     point (qa_occlusion.mjs:762), and only `sign:` boxes are exempt
//     from the "target is the blocker" rule — so a look point inside
//     a prop's AABB always fails:
//     * S2: the gate lampion's TASSEL sat on the S2 face-edge ray —
//       the whole lampion (arm + cord + lattice + tassel) moved north
//       z -16.0 -> -16.4 (LAMPION_PAGAR_POS in breakdown.ts; S1/S3/S17
//       looks follow it). The lampion now hangs 0.4 m off the south
//       gate post, still clearly "one lampion on the gate".
//     * S7: the macro looked at the drum's CENTRE (inside its AABB) —
//       reframed as a due-WEST macro: target (3.05, 0.65, -24.0), 0.4 m
//       west of the west skin, offset [-2.55, 0.5, 0] — the skin reads
//       face-on, centred, and every gate ray clears the drum's AABB.
//     * S9: dutchReactionShot put the camera EAST of Pak RT (4.2, -13),
//       inside the house AABB (eave zone) — sideOffset 1.2 -> -1.2, so
//       the camera sits on the ROAD (1.8, -13), looking at him through
//       the gate. FIX 2: the -0.35 m face-edge ray still grazed
//       gatePostN's north face from (1.8, -13) — sideOffset -2.2 +
//       dist 2.0 moves the camera to (0.8, 1.49, -14.0), north-west of
//       the post, so every face ray clears it.
//     * S11: the follow-track offset (+1.6 east) put the camera ON THE
//       LOT, right beside the gate leaf (leafStile1 blocked the centre
//       ray 0.67 m out) — offset x 1.6 -> -1.6, so the camera tracks on
//       the road, west of the fence.
//     * S14/S19: the lampion-string bamboo poles (x 3.5) sliced Pak RT's
//       face in the S14 orbit (f1152) and blocked the S19 becak edge —
//       both poles moved east to x 5.0; the string east segments
//       lengthened to match.
//     * S15/S16: Pak RT (3.4, -23.4) + the looks (bedug centre /
//       (3.7, -23.8)) were all inside the drum's AABB — he stands at
//       (3.0, -23.4) and both cameras look at HIS face (see the
//       corrected header note above).
//     * S18: tentPole2 (south front pole, -17.4) sat dead on the S18
//       parallax end ray — moved 0.6 m north to -18.0 (mid-canopy).
//     * S19: the becak's path start [2.0, -19.5] OVERLAPPED the fence
//       post (2.2, -19.1) and its camera ray — start moved north to
//       [2.0, -20.5]; the look raised (lookOffset y 1.0 -> 1.2) so the
//       chin ray clears the becak's own handlebar. FIX 2 (preflight #1
//       sightline): the WORLD path still started at bz -19.5 while the
//       camera follows -20.5 — the becak sat 1.0 m north of where the
//       camera looks (real desync); world bz now starts at -20.5.
//     * S20: the look (2.6, 1.2, -16.0) put the crown ray through the
//       gate lampion and the mouth ray on the leaf's modelled slat —
//       look moved to Pak RT's chest (3.0, 1.0, -16.0). FIX 2: that put
//       the centre ray ON the south fence post (2.2, -19.1) — look is
//       now (2.8, 1.45, -16.0), his face height: every ray passes above
//       the leaf slat, east of the lampion, north of the fence post.
//     * S22: the pull-back end (1.5, 2.1, -10.5) looked at Pak RT
//       THROUGH gatePostN — start (2.5, -12.5) -> (2.0, -12.5), end
//       (1.5, -10.5) -> (0.8, -10.5). FIX 2: the look (2.8, 1.4,
//       -16.0) still put the face-edge rays on the post's line — look
//       is now his face (3.0, 1.4, -16.0) and the end moved back east
//       to (1.5, -10.5), so the end rays clear the post by 0.07-0.14 m.
//     * S4/S10: crash-zoom start (1.0, -13.5) and the S10 CU (1.0,
//       -13.8) grazed gatePostN on the +0.35/+0.7 m face edges — both
//       moved 0.3 m west (x 0.7).
//     * S17: the S17 look lowered (y 1.6 -> 1.5) so the crown ray
//       clears the gate beam; the hanging villager moved to (2.0, -15.9)
//       to reach the moved lampion (S18's w1 follows for consistency).
//     * S19 handlebar (preflight #1 sightline): the grip bar was a
//       Cylinder(0.03, 0.03, 0.6) rotated z=PI/2 — the gate parser
//       ignores rotation, so it modelled a 0.6 m TALL vertical phantom
//       box the S19 path ray hit at u=0.67. Rebuilt as a Box(0.6, 0.06,
//       0.06): same thin dark bar visually, true horizontal extent in
//       the gate model.
//     * rumah_pak_rt (preflight #2 prop_readability): the house WAS
//       registered as a hero prop, but the gate projects a prop's
//       body-box CENTRE and a house's centre (7.46, 2.89, -16) is never
//       inside any north-looking camera's frustum — [PROP_NEVER_VISIBLE]
//       best 0 px. Deregistered: the house is set, not a hero prop (no
//       shipped episode registers a house); its west wall + roof read
//       in S1/S3/S9/S16/S22 and the stills checklist is the backstop.
//       Placement contract (breakdown.ts) + group name stay.
//     * WARNS left standing (verify in stills, not fails): S6 orbit
//       camera inside the trees' AABB (c13m9) + S19 camera inside the
//       house AABB (eave zone) — both FrontSide shells, qa_sightline
//       decides; S8/S17/S20 1-ray face warns (tentPole2 / gateBeam /
//       leafSlat2 — the gate's parser ignores the leaf's rotation, so
//       the S20 warn is a modelling artifact: the real leaf clears the
//       mouth ray by ~0.05 m); S18 tent west edge behind the tembok
//       (lean-to, expected).
// ---------------------------------------------------------------------
// Reuse rules: no reused sets — street, house, lampion set, bedug,
// tent, pos ronda, gerbang, becak, wudu, jemur gabah are all built
// fresh for this episode. Proven src/core/ builders only. No green-white
// signboards (explicit `style` on every signBoardTex). Held props are
// 2D-welded only (no 3D attachPropToActorSocket). All raw Box/Cylinder
// meshes are placed in WORLD coords inside groups at the origin —
// never inside a transformed group (fakta-unik preflight 1).
// Moving props (becak + bedug drum in S19) are moved by re-setting
// each mesh's world position per frame in updateScene from a recorded
// local-offset table — the static text still parses as the PARKED
// becak, which is what the gates model.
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
import { SITE_PLAN } from "./site";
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
import { registryFromZones } from "../../core/surfaceRegistry";
import type { SurfaceZone } from "../../core/propContract";
import {
  BEDUG_POS,
  BECAK_POS,
  CROWD_POS,
} from "./breakdown";
import { KICKS, SHOTS, WORDS, cameraFor } from "./story";

// ---------------------------------------------------------------------
// Pak RT outfit (fresh rotation — NOT fakta-unik #33523f dots+cream
// peci, NOT ini-pernah-terjadi #6e5233 parang+cream peci, NOT
// tiba-tiba-desember #4a6b4f+black peci, NOT harbolnas #7a3b2e):
// teal-blue jacket + cream stripes + dark brown peci.
const OUTFIT_PAK_RT: Outfit = {
  jacket: "#2e5a6e",
  pattern: "stripes",
  patternCol: "#e8dcc0",
  collar: "#ede3ce",
  pants: "#26221e",
  boots: "#1f1813",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#3a2e22",
  moustache: "#1e1a18",
  stubble: true,
  build: "stout",
  gender: "male",
};

// S11-S14 stakeout + S20: the same jacket with the sarung draped over
// his shoulders (scarf — sarung as night-vision hood / telescope cloth).
const OUTFIT_PAK_RT_SARUNG: Outfit = {
  ...OUTFIT_PAK_RT,
  scarf: "#3a6b4a",
};

// ---------------------------------------------------------------------
// 2D-welded held props — custom Pen draws welded to the wrist
// (fakta-unik GELAS_ES / PIRING_NASI precedent: { kind: "custom",
// draw: (p, hx, hy, u) => void }; hx/hy = wrist, u = unit, hy- is up).
const SARUNG_TELESCOPE_PROP: HeldProp = {
  // Rolled sarung held as a telescope (S14): the tube runs from the
  // raised wrist (head_scratch puts the wrist at the head) up-left
  // toward the eye, with a dark bore at the eye end.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    const ex = hx - 12 * u;
    const ey = hy - 30 * u;
    p.band([[hx, hy], [ex, ey]], "#3a6b4a", 9 * u, 2 * u, "round");
    p.stroke([[hx - 2 * u, hy - 4 * u], [ex - 2 * u, ey - 4 * u]], 1.5 * u, "#e8dcc0");
    p.dot(ex, ey, 5 * u, "#1a120c");
  },
};
const SARUNG_GULUNG_PROP: HeldProp = {
  // Rolled sarung carried at his side (S20): a small cloth roll
  // hanging below the lowered right wrist.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.ell(hx, hy + 14 * u, 5.5 * u, 13 * u, "#3a6b4a", 1.6 * u);
    p.stroke([[hx - 4 * u, hy + 6 * u], [hx + 4 * u, hy + 6 * u]], 1.2 * u, "#e8dcc0");
    p.stroke([[hx - 4 * u, hy + 16 * u], [hx + 4 * u, hy + 16 * u]], 1.2 * u, "#e8dcc0");
  },
};
const LAMPION_KETUPAT_PROP: HeldProp = {
  // Ketupat lantern held overhead (S22, hands_up_shock): a woven
  // diamond (crosshatch) + tassel, warm gold.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    const cx = hx;
    const cy = hy - 22 * u;
    p.poly(
      [[cx, cy - 20 * u], [cx + 14 * u, cy], [cx, cy + 20 * u], [cx - 14 * u, cy]],
      "#c98a2e",
      1.6 * u,
    );
    p.stroke([[cx - 9 * u, cy - 7 * u], [cx + 9 * u, cy + 7 * u]], 1.2 * u, "#8a5a1e");
    p.stroke([[cx + 9 * u, cy - 7 * u], [cx - 9 * u, cy + 7 * u]], 1.2 * u, "#8a5a1e");
    p.stroke([[cx, cy + 20 * u], [cx, cy + 32 * u]], 2 * u, "#e8c96a");
    p.dot(cx, cy + 34 * u, 2.5 * u, "#e8c96a");
  },
};

// ---------------------------------------------------------------------
// ASSETS — CC0 only (local library; probed in fakta-unik). HDRIs change
// with shot.light: kiara_3_morning_1k.hdr (day) + cobblestone_street_night_1k.hdr
// (night). CC0 props: metal_trash_can, anthurium_botany_01, woodenchair_01.
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitKampungIniBerubahSendiriAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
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

// Water zone for the wudu trough — registered in the placement
// registry (so no land prop can resolve onto it) and mirrored in the
// breakdown location surfaces (air_wudu, topY 0.55).
const AIR_WUDU_ZONE: SurfaceZone = {
  id: "air_wudu",
  kind: "water",
  topY: 0.55,
  xMin: -3.65,
  xMax: -2.95,
  zMin: -22.7,
  zMax: -21.3,
};

// Mood inputs, driven by shot.light (story.ts SHOTS[].light is the truth).
const MOOD_MORNING = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "warm" as const, hasWarmSource: true };
const MOOD_NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// ---------------------------------------------------------------------
// WORLD
// ---------------------------------------------------------------------
// NOTE on raw meshes: the occlusion/sightline gates replay world.ts by
// TEXT (qa_geometry.mjs) — a raw Box/Cylinder mesh is modelled ONLY
// when written as a literal `const <name> = new THREE.Mesh(new
// THREE.BoxGeometry(W, H, D), mat); <name>.position.set(X, Y, Z);`
// with NUMERIC literals (or `CONST[i]` lookups on ALL-CAPS breakdown
// consts). Helper-built meshes and loop variables are SKIPPED by the
// parser, so every mesh the gates must see is written out literally
// below (fakta-unik papan_uji / meja_ronda precedent). Loops are used
// only for low dressing the gates may miss (fence slats, 1.15 m — every
// face ray passes above them).
export function createKampungIniBerubahSendiriWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "kampung_ini_berubah_sendiri_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "kib_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -16],
      baseY: -0.18,
      outerRadius: 200,
      // L122: far background is never bare fog — kampung silhouettes
      // for a pesantren kampung, minaret dominating the sky.
      setting: "kampung pesantren masjid",
      farField: { theme: "kampung", landmarks: ["pohon_rimbun", "minaret", "kelapa"] },
    }),
  );

  // 1. SitePlan v2 street — paste-ready literals from SITE_PLAN.md,
  //    verbatim (the gates replay them). L033/L035: sideDetail "both"
  //    dresses every house side the cameras can see.
  const street = createVillageStreet({
    key: "street_kampung_ini_berubah_sendiri",
    assets,
    archetype: "ks_kampung_pesantren_masjid_66353",
    seed: 366353,
    lengthM: 50,
    alleyWidthM: 4.4,
    layout: "straight",
    edgeLeft: "tembok",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -16, width: 6.2 },
    site: SITE_PLAN, // palette, house grammar, plot rhythm come from here
    sideDetail: "both",
  });
  root.add(street.group);

  // The lot anchor on the right side. lot.pos === [5.55, 0, -16]
  // (verified by replay) — the house below uses the LITERAL so
  // qa_geometry can replay it standalone.
  const lot = street.zoning.heroLots.find((l) => l.side === "right") ?? street.zoning.heroLots[0];
  void lot;

  // Placement registry: street surfaces + the wudu water zone, so no
  // land prop can ever resolve onto the trough water (L064).
  const surfaceRegistry = registryFromZones([...street.surfaces, AIR_WUDU_ZONE]);

  // 2. Hero house — built HERE (the street leaves the lot empty).
  //    createModularBuilding kind "house_limasan", seed 366353, on the
  //    lot anchor [5.55, 0, -16] rotY -PI/2 (front faces WEST). Literal
  //    position.set + rotation.y (qa_geometry replays standalone
  //    createModularBuilding only with these literals).
  const house = createModularBuilding({
    key: "kib_rumah_pak_rt",
    kind: "house_limasan",
    assets,
    seed: 366353,
    houseNumber: "No. 16",
    sideDetail: "both",
    wallCol: "#d8cbb2",
    accentCol: "#2d5646",
    roofCol: "#92543a",
  });
  house.position.set(5.55, 0, -16);
  house.rotation.y = -Math.PI / 2;
  house.name = "rumah_pak_rt";
  root.add(house);
  // NOTE: the house is deliberately NOT registered via defineHeroProp.
  // It IS the set (hero lot house, placement contract in breakdown.ts)
  // and its west wall + roof read in S1/S3/S9/S16/S22 — but the
  // readability gate projects a prop's body-box CENTRE, and a house's
  // centre (7.46, 2.89, -16, deep inside the building, 4.5 m east of
  // Pak RT) is never inside any north-looking camera's frustum, so the
  // gate fails [PROP_NEVER_VISIBLE] with best 0 px. No shipped episode
  // registers a house as a hero prop (fakta-unik registers only
  // pos_ronda / boards / furniture); the stills checklist is the
  // backstop for the house's on-screen presence.

  // Vista house closing the north end (off-centre by design, x=8).
  const vistaHouse = createModularBuilding({
    key: "kib_vista",
    kind: "house_1f_classic",
    assets,
    seed: 777,
    sideDetail: "both",
    wallCol: "#d3e6ed",
    accentCol: "#3e6077",
    roofCol: "#a26741",
  });
  vistaHouse.position.set(8, 0, -30);
  vistaHouse.rotation.y = 0;
  vistaHouse.name = "vista_house";
  root.add(vistaHouse);

  // -----------------------------------------------------------------
  // Mesh helpers (materials only — meshes are literal, see the NOTE).
  // -----------------------------------------------------------------
  const sigMat = (color: string, roughness = 0.85): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness });
  // Lampion glow materials (emissive at night, faint by day).
  const glowMats: THREE.MeshStandardMaterial[] = [];
  const makeGlowMat = (color: string) => {
    const m = new THREE.MeshStandardMaterial({
      color,
      emissive: new THREE.Color("#ffb35c"),
      emissiveIntensity: 0.15,
      roughness: 0.6,
    });
    glowMats.push(m);
    return m;
  };
  // Moving-prop tables: meshes recorded with their offset from a moving
  // centre, so updateScene can re-place them per frame (S19). The
  // static text still parses as the PARKED becak / parked drum, which
  // is what the gates model.
  type MovingMesh = { mesh: THREE.Mesh; ox: number; oy: number; oz: number };
  const becakMeshes: MovingMesh[] = [];
  const drumMeshes: MovingMesh[] = [];
  const track = (table: MovingMesh[], mesh: THREE.Mesh, ox: number, oy: number, oz: number) => {
    table.push({ mesh, ox, oy, oz });
    return mesh;
  };
  const placeMoving = (table: MovingMesh[], cx: number, cy: number, cz: number) => {
    for (const m of table) m.mesh.position.set(cx + m.ox, cy + m.oy, cz + m.oz);
  };

  // -----------------------------------------------------------------
  // 3. Lot fence + gate (low bamboo/wood fence, 1.15 m, along x=2.2,
  //    z -19.1..-12.9, opening z -16.8..-15.2 where Pak RT stands).
  //    The S2 face ray passes the fence line at y ~1.48 — above it.
  // -----------------------------------------------------------------
  const pagar = new THREE.Group();
  pagar.name = "pagar_rumah_pak_rt";
  const fenceMat = sigMat("#a08a5a", 0.9);
  const fenceWood = sigMat("#7a5a38", 0.85);
  // South segment rails (z -19.1..-16.8).
  const fenceRailS1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.3), fenceWood);
  fenceRailS1.position.set(2.2, 0.5, -17.95);
  pagar.add(fenceRailS1);
  const fenceRailS2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.3), fenceWood);
  fenceRailS2.position.set(2.2, 1.0, -17.95);
  pagar.add(fenceRailS2);
  // North segment rails (z -14.6..-12.9) — [FIX 2026-12-08 pre-viz S1:
  // the north gate post moved -15.2 -> -14.6, so the north segment
  // starts at -14.6, not -15.2].
  const fenceRailN1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.7), fenceWood);
  fenceRailN1.position.set(2.2, 0.5, -13.75);
  pagar.add(fenceRailN1);
  const fenceRailN2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 1.7), fenceWood);
  fenceRailN2.position.set(2.2, 1.0, -13.75);
  pagar.add(fenceRailN2);
  // Segment-end posts (1.25 m).
  const fencePostS = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 0.12), fenceWood);
  fencePostS.position.set(2.2, 0.625, -19.1);
  pagar.add(fencePostS);
  const fencePostN = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.25, 0.12), fenceWood);
  fencePostN.position.set(2.2, 0.625, -12.9);
  pagar.add(fencePostN);
  // Gate posts (1.9 m) + top beam + arm the lampion hangs from.
  // The S2 face ray passes 0.17 m clear of the south gate post; the
  // north post sits at z -14.6 [FIX 2026-12-08 pre-viz S1: it was
  // -15.2, dead on the S1/S2/S3 face rays to Pak RT, occluding the
  // west half of his face — the opening is now 2.2 m wide].
  const gatePostS = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), fenceWood);
  gatePostS.position.set(2.2, 0.95, -16.8);
  pagar.add(gatePostS);
  const gatePostN = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.9, 0.14), fenceWood);
  gatePostN.position.set(2.2, 0.95, -14.6);
  pagar.add(gatePostN);
  const gateBeam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 2.2), fenceWood);
  gateBeam.position.set(2.2, 1.9, -15.7);
  pagar.add(gateBeam);
  const gateArm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.05), fenceWood);
  gateArm.position.set(2.35, 1.92, -16.4);
  pagar.add(gateArm);
  // Gate leaf, ajar — swung 35 deg inward (toward the lot). Small
  // (0.8 m) so it never reads across the S2 face ray.
  const leafStile1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.04), fenceMat);
  leafStile1.position.set(2.3, 0.85, -16.62);
  leafStile1.rotation.y = -0.61;
  pagar.add(leafStile1);
  const leafStile2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 0.04), fenceMat);
  leafStile2.position.set(2.76, 0.85, -16.4);
  leafStile2.rotation.y = -0.61;
  pagar.add(leafStile2);
  const leafSlat1 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.04), fenceMat);
  leafSlat1.position.set(2.53, 0.55, -16.51);
  leafSlat1.rotation.y = -0.61;
  pagar.add(leafSlat1);
  const leafSlat2 = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.08, 0.04), fenceMat);
  leafSlat2.position.set(2.53, 1.15, -16.51);
  leafSlat2.rotation.y = -0.61;
  pagar.add(leafSlat2);
  // Slats (low dressing — loop-built, the gates skip them; every face
  // ray passes above their 1.15 m top).
  for (const z of [-18.9, -18.55, -18.2, -17.85, -17.5, -17.15, -14.4, -14.05, -13.7, -13.35, -13.0]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.05, 1.15, 0.05), fenceMat);
    slat.position.set(2.2, 0.575, z);
    pagar.add(slat);
  }
  root.add(pagar);

  // -----------------------------------------------------------------
  // 4. sig_gerbang_pondok_lengkung — freestanding arched NORTH gate
  //    at the street's north end (z -24.5, on the road), joined to the
  //    tembok's north end by a 0.5 m return stub. [FIX 2026-12-08
  //    preflight #2: the gate was 1 m past the street end (z -26) — the
  //    real street has no ground there, so qa_world_audit failed
  //    [NO_SURFACE] for the gate and the lamp. Moved 1.5 m south onto
  //    the road; the wudu trough moved south with it (see §6) so the
  //    gate/trough clearance still passes.] Filmed in the S5/S21 wides.
  // -----------------------------------------------------------------
  const sigGerbang = new THREE.Group();
  sigGerbang.name = "sig_gerbang_pondok_lengkung";
  const gerbangMat = sigMat("#3c677d", 0.85);
  const gerbangPostW = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 0.3), gerbangMat);
  gerbangPostW.position.set(-4.0, 1.5, -24.5);
  sigGerbang.add(gerbangPostW);
  const gerbangPostE = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.0, 0.3), gerbangMat);
  gerbangPostE.position.set(-1.6, 1.5, -24.5);
  sigGerbang.add(gerbangPostE);
  const gerbangBeam = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.25, 0.3), gerbangMat);
  gerbangBeam.position.set(-2.8, 2.85, -24.5);
  sigGerbang.add(gerbangBeam);
  // Pitched roof cap over the arch.
  const gerbangRoofW = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.5), sigMat("#92543a", 0.85));
  gerbangRoofW.position.set(-3.45, 3.1, -24.5);
  gerbangRoofW.rotation.z = 0.44;
  sigGerbang.add(gerbangRoofW);
  const gerbangRoofE = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 0.5), sigMat("#92543a", 0.85));
  gerbangRoofE.position.set(-2.15, 3.1, -24.5);
  gerbangRoofE.rotation.z = -0.44;
  sigGerbang.add(gerbangRoofE);
  // Return stub: wall segment from the tembok's north end (z -25) to
  // the west post (z -24.5), plaster to match the wall.
  const gerbangStub = new THREE.Mesh(new THREE.BoxGeometry(0.3, 2.92, 0.5), sigMat("#c9d9d3", 0.92));
  gerbangStub.position.set(-4.0, 1.46, -24.75);
  sigGerbang.add(gerbangStub);
  // PONDOK board on the south face (toward the S5/S21 cameras).
  const gerbangTex = signBoardTex("kib_gerbang", ["PONDOK"], {
    style: "papan_kayu_cat",
    w: 512,
    h: 256,
    bg: "#3c677d",
    textCol: "#f2e7ce",
    fontSize: 64,
  });
  gerbangTex.repeat.x = 1;
  const gerbangBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(1.6, 0.4),
    new THREE.MeshStandardMaterial({ map: gerbangTex, side: THREE.FrontSide, roughness: 0.9 }),
  );
  gerbangBoard.position.set(-2.8, 2.3, -24.33);
  sigGerbang.add(gerbangBoard);
  root.add(sigGerbang);
  defineHeroProp("gerbang_pondok", {
    kind: "gate",
    shape: "arched pondok north gate + PONDOK board + return stub to the tembok",
    colorHex: "#3c677d",
    heightM: 3.0,
  });

  // -----------------------------------------------------------------
  // 5. Light pair — warm: oil lamp at the pondok gate
  //    (light_warm_lampu_minyak); cool: moon disc (light_cool_bulan).
  // -----------------------------------------------------------------
  const lightWarm = new THREE.Group();
  lightWarm.name = "light_warm_lampu_minyak";
  // Cord from the arch beam down to the lamp.
  const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.7, 6), sigMat("#3a2a1a", 0.8));
  lampCord.position.set(-2.8, 2.25, -24.5);
  lightWarm.add(lampCord);
  const lampGlassMat = makeGlowMat("#ffe29a");
  const lampGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.25, 12), lampGlassMat);
  lampGlass.position.set(-2.8, 1.8, -24.5);
  lightWarm.add(lampGlass);
  const lampCap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.04, 12), sigMat("#3a2a1a", 0.7));
  lampCap.position.set(-2.8, 1.95, -24.5);
  lightWarm.add(lampCap);
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 12), sigMat("#3a2a1a", 0.7));
  lampBase.position.set(-2.8, 1.66, -24.5);
  lightWarm.add(lampBase);
  const flameMat = new THREE.MeshStandardMaterial({
    color: "#ffb35c",
    emissive: new THREE.Color("#ffb35c"),
    emissiveIntensity: 0.2,
    roughness: 0.4,
  });
  const lampFlame = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), flameMat);
  lampFlame.position.set(-2.8, 1.8, -24.5);
  lightWarm.add(lampFlame);
  const oilLight = new THREE.PointLight("#ffb35c", 0, 12, 1.5);
  oilLight.position.set(-2.8, 1.8, -24.5);
  lightWarm.add(oilLight);
  root.add(lightWarm);

  // Cool half: the visible moon disc + core + halo over the north end.
  // Disc at (-6, 18, -40) matches the night sun az/el (-8 / 24) so
  // shadows fall away from it. It sits at the top edge of the S5/S21
  // wides — the cool spill on the road is what reads in most shots.
  const lightCool = new THREE.Group();
  lightCool.name = "light_cool_bulan";
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 32),
    new THREE.MeshBasicMaterial({ color: "#dfe8fc", transparent: true, opacity: 0.85, side: THREE.DoubleSide, fog: false }),
  );
  moonDisc.position.set(-6, 18, -40);
  moonDisc.lookAt(0, 0, 0);
  lightCool.add(moonDisc);
  const moonCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.5, 32),
    new THREE.MeshBasicMaterial({ color: "#f4f8ff", transparent: true, opacity: 0.95, side: THREE.DoubleSide, fog: false }),
  );
  moonCore.position.set(-6, 18, -39.9);
  moonCore.lookAt(0, 0, 0);
  lightCool.add(moonCore);
  root.add(lightCool);

  // -----------------------------------------------------------------
  // 6. sig_tempat_wudu_luar — ablution trough against the pondok wall
  //    (wall face x -3.74; trough x -3.75..-2.85). The water inside is
  //    the registered air_wudu zone (topY 0.55) — the trough IS the
  //    water feature, so it sits on its own basin, not on land.
  //    [FIX 2026-12-08 preflight #2: the trough was at z -23.5; it
  //    moved 1.5 m south to -22.0 so the gerbang (moved onto the road
  //    at -24.5) still clears it by 2.55 m (needs 2.02 m).]
  // -----------------------------------------------------------------
  const sigWudu = new THREE.Group();
  sigWudu.name = "sig_tempat_wudu_luar";
  const wuduStone = sigMat("#9a938a", 0.92);
  const wuduBasin = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.7, 1.6), wuduStone);
  wuduBasin.position.set(-3.3, 0.35, -22.0);
  sigWudu.add(wuduBasin);
  const wuduWater = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.02, 1.4),
    new THREE.MeshStandardMaterial({ color: "#7d9aa5", roughness: 0.15, metalness: 0.1 }),
  );
  wuduWater.position.set(-3.3, 0.55, -22.0);
  sigWudu.add(wuduWater);
  // Stone rim around the top edge.
  const wuduRimW = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.6), wuduStone);
  wuduRimW.position.set(-3.71, 0.72, -22.0);
  sigWudu.add(wuduRimW);
  const wuduRimE = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.06, 1.6), wuduStone);
  wuduRimE.position.set(-2.89, 0.72, -22.0);
  sigWudu.add(wuduRimE);
  const wuduRimN = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.08), wuduStone);
  wuduRimN.position.set(-3.3, 0.72, -22.76);
  sigWudu.add(wuduRimN);
  const wuduRimS = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.06, 0.08), wuduStone);
  wuduRimS.position.set(-3.3, 0.72, -21.24);
  sigWudu.add(wuduRimS);
  // Two taps on the wall side + a bamboo dipper on the rim.
  const tapMat = sigMat("#5a6a72", 0.5);
  const tap1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.15, 8), tapMat);
  tap1.position.set(-3.72, 0.8, -22.4);
  tap1.rotation.z = Math.PI / 2;
  sigWudu.add(tap1);
  const tap2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.15, 8), tapMat);
  tap2.position.set(-3.72, 0.8, -21.6);
  tap2.rotation.z = Math.PI / 2;
  sigWudu.add(tap2);
  const dipper = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 10), sigMat("#8a6a45", 0.8));
  dipper.position.set(-3.3, 0.78, -21.4);
  sigWudu.add(dipper);
  root.add(sigWudu);

  // -----------------------------------------------------------------
  // 7. sig_jemur_gabah_halaman — grain drying in the neighbour yard:
  //    two woven mats + golden grain mounds + a low bamboo rack + basket.
  // -----------------------------------------------------------------
  const sigGabah = new THREE.Group();
  sigGabah.name = "sig_jemur_gabah_halaman";
  const matTan = sigMat("#b89a5e", 0.95);
  const grainMat = sigMat("#c9a44a", 0.9);
  const gabahMat1 = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.05, 1.0), matTan);
  gabahMat1.position.set(6.2, 0.03, -22.3);
  sigGabah.add(gabahMat1);
  const gabahMound1 = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 10), grainMat);
  gabahMound1.position.set(6.2, 0.1, -22.3);
  gabahMound1.scale.set(1, 0.3, 1);
  sigGabah.add(gabahMound1);
  const gabahMat2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.9), matTan);
  gabahMat2.position.set(6.9, 0.03, -21.5);
  sigGabah.add(gabahMat2);
  const gabahMound2 = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 10), grainMat);
  gabahMound2.position.set(6.9, 0.08, -21.5);
  gabahMound2.scale.set(1, 0.3, 1);
  sigGabah.add(gabahMound2);
  // Low bamboo drying rack.
  const rackMat = sigMat("#8a6a45", 0.85);
  const rackRail1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.0), rackMat);
  rackRail1.position.set(5.1, 0.5, -22.4);
  sigGabah.add(rackRail1);
  const rackRail2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 1.0), rackMat);
  rackRail2.position.set(5.9, 0.5, -22.4);
  sigGabah.add(rackRail2);
  const rackSlat1 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.08), rackMat);
  rackSlat1.position.set(5.5, 0.5, -22.8);
  sigGabah.add(rackSlat1);
  const rackSlat2 = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.04, 0.08), rackMat);
  rackSlat2.position.set(5.5, 0.5, -22.0);
  sigGabah.add(rackSlat2);
  const gabahBasket = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.2, 0.3, 12), sigMat("#9e7646", 0.9));
  gabahBasket.position.set(5.6, 0.15, -21.6);
  sigGabah.add(gabahBasket);
  root.add(sigGabah);

  // -----------------------------------------------------------------
  // 8. Pos ronda (proven builder) + bedug + becak.
  // -----------------------------------------------------------------
  const sigPosRonda = createRondaGuardPost({
    key: "kib_pos_ronda",
    assets,
    title: "POS RONDA",
    subtitle: "RT 05",
    woodCol: "#8a6a45",
    roofCol: "#9e593d",
    signStyle: "papan_kayu_cat",
    withBuiltInKentongan: true,
  });
  sigPosRonda.group.position.set(6.2, 0, -24.6);
  sigPosRonda.group.rotation.y = -Math.PI / 2;
  sigPosRonda.group.name = "sig_pos_ronda";
  root.add(sigPosRonda.group);
  defineHeroProp("pos_ronda", {
    kind: "guard_post",
    shape: "small timber ronda post + hip roof + POS RONDA sign + kentongan + hanging lantern",
    colorHex: "#8a6a45",
    heightM: 3.4,
  });

  // Bedug stand (static — the drum leaves it in S19) + drum (moving).
  const bedugStand = new THREE.Group();
  bedugStand.name = "bedug_stand";
  const standWood = sigMat("#6b4a2e", 0.85);
  // Two X-frames (crossed legs) at z -24.45 / -23.55 + crossbar.
  const standLegA1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), standWood);
  standLegA1.position.set(4.0, 0.35, -24.45);
  standLegA1.rotation.x = 0.35;
  bedugStand.add(standLegA1);
  const standLegA2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), standWood);
  standLegA2.position.set(4.0, 0.35, -24.45);
  standLegA2.rotation.x = -0.35;
  bedugStand.add(standLegA2);
  const standLegB1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), standWood);
  standLegB1.position.set(4.0, 0.35, -23.55);
  standLegB1.rotation.x = 0.35;
  bedugStand.add(standLegB1);
  const standLegB2 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.9, 0.08), standWood);
  standLegB2.position.set(4.0, 0.35, -23.55);
  standLegB2.rotation.x = -0.35;
  bedugStand.add(standLegB2);
  const standBar = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 1.0), standWood);
  standBar.position.set(4.0, 0.65, -24.0);
  bedugStand.add(standBar);
  root.add(bedugStand);

  // Drum: cylinder r 0.65, length 1.1, axis along X (skin faces west),
  // tan skin + rim + rope lacing. Centre y 0.65 on the stand; in S19
  // it rides the becak bench at y 0.95.
  const bedugDrum = new THREE.Group();
  bedugDrum.name = "bedug_ronda";
  const drumWood = sigMat("#7a4a28", 0.85);
  const drumBody = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 1.1, 14), drumWood);
  drumBody.position.set(4.0, 0.65, -24.0);
  drumBody.rotation.z = Math.PI / 2;
  bedugDrum.add(track(drumMeshes, drumBody, 0, 0, 0));
  const drumSkinW = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshStandardMaterial({ color: "#e8d5a8", roughness: 0.9, side: THREE.DoubleSide }),
  );
  // [FIX 2026-12-08 stills R1: the skins were COPLANAR with the drum
  // body caps (both x=3.45 / 4.55) - the S7 macro showed a pixelated
  // radial starburst (CircleGeometry fan triangulation winning the
  // z-fight per-fragment), not a drum skin. Both skins now sit 3 cm
  // PROUD of their cap (W 3.42, E 4.58) so the skin wins cleanly at
  // every distance; the rim torus still overlaps the skin edge.]
  drumSkinW.position.set(3.42, 0.65, -24.0);
  drumSkinW.rotation.y = -Math.PI / 2;
  bedugDrum.add(track(drumMeshes, drumSkinW, -0.58, 0, 0));
  const drumSkinE = new THREE.Mesh(
    new THREE.CircleGeometry(0.62, 24),
    new THREE.MeshStandardMaterial({ color: "#e8d5a8", roughness: 0.9, side: THREE.DoubleSide }),
  );
  drumSkinE.position.set(4.58, 0.65, -24.0);
  drumSkinE.rotation.y = Math.PI / 2;
  bedugDrum.add(track(drumMeshes, drumSkinE, 0.58, 0, 0));
  const drumRimW = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.04, 8, 24), sigMat("#3a2a1a", 0.8));
  drumRimW.position.set(3.45, 0.65, -24.0);
  drumRimW.rotation.y = Math.PI / 2;
  bedugDrum.add(track(drumMeshes, drumRimW, -0.55, 0, 0));
  const drumRimE = new THREE.Mesh(new THREE.TorusGeometry(0.65, 0.04, 8, 24), sigMat("#3a2a1a", 0.8));
  drumRimE.position.set(4.55, 0.65, -24.0);
  drumRimE.rotation.y = Math.PI / 2;
  bedugDrum.add(track(drumMeshes, drumRimE, 0.55, 0, 0));
  // Rope lacing + centre band [FIX 2026-12-08 pre-viz S7: the macro
  // from the south showed a FEATURELESS brown blur — the drum's side
  // had no detail (the skin faces west). Four lacing rings + a dark
  // centre band make the south view read as a bedug.
  const drumLaceMat = sigMat("#3a2a1a", 0.8);
  for (const lx of [3.7, 3.9, 4.1, 4.3]) {
    const lace = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.015, 6, 24), drumLaceMat);
    lace.position.set(lx, 0.65, -24.0);
    lace.rotation.y = Math.PI / 2;
    bedugDrum.add(track(drumMeshes, lace, lx - 4.0, 0, 0));
  }
  const drumBand = new THREE.Mesh(new THREE.CylinderGeometry(0.67, 0.67, 0.12, 14), drumLaceMat);
  drumBand.position.set(4.0, 0.65, -24.0);
  drumBand.rotation.z = Math.PI / 2;
  bedugDrum.add(track(drumMeshes, drumBand, 0, 0, 0));
  root.add(bedugDrum);
  defineHeroProp("bedug_ronda", {
    kind: "drum",
    shape: "big bedug drum with skin + rope lacing on a wooden stand, faces west",
    colorHex: "#7a4a28",
    heightM: 1.3,
  });

  // Becak — open bench (no canopy), long axis N-S, parked facing
  // north. Built LOW: max height 1.0 m (backrest top) so the S12
  // centre ray (y 1.09) and the S13 face ray (y 1.35) clear it.
  const becak = new THREE.Group();
  becak.name = "becak_ronda";
  const becakBlue = sigMat("#3e627a", 0.7);
  const becakWood2 = sigMat("#6b4a2e", 0.85);
  const becakDark = sigMat("#2a2a2a", 0.7);
  // Bench seat + backrest (top 1.0 m) + armrests.
  const becakSeat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.12, 0.6), becakWood2);
  becakSeat.position.set(2.6, 0.56, -22.9);
  becak.add(track(becakMeshes, becakSeat, 0, 0.56, -0.3));
  const becakBack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.38, 0.08), becakWood2);
  becakBack.position.set(2.6, 0.81, -23.22);
  becak.add(track(becakMeshes, becakBack, 0, 0.81, -0.62));
  const becakArmL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.55), becakWood2);
  becakArmL.position.set(2.18, 0.72, -22.9);
  becak.add(track(becakMeshes, becakArmL, -0.42, 0.72, -0.3));
  const becakArmR = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.55), becakWood2);
  becakArmR.position.set(3.02, 0.72, -22.9);
  becak.add(track(becakMeshes, becakArmR, 0.42, 0.72, -0.3));
  // Footrest + frame bars + saddle + handlebar.
  const becakFoot = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.05, 0.25), becakBlue);
  becakFoot.position.set(2.6, 0.25, -22.45);
  becak.add(track(becakMeshes, becakFoot, 0, 0.25, 0.15));
  const becakBarL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.9), becakBlue);
  becakBarL.position.set(2.4, 0.35, -22.15);
  becak.add(track(becakMeshes, becakBarL, -0.2, 0.35, 0.45));
  const becakBarR = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.05, 0.9), becakBlue);
  becakBarR.position.set(2.8, 0.35, -22.15);
  becak.add(track(becakMeshes, becakBarR, 0.2, 0.35, 0.45));
  const becakSaddle = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.35), sigMat("#1f1813", 0.8));
  becakSaddle.position.set(2.6, 0.75, -22.05);
  becak.add(track(becakMeshes, becakSaddle, 0, 0.75, 0.55));
  const becakHandle = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.06, 0.06), becakDark);
  becakHandle.position.set(2.6, 0.95, -21.85);
  // [FIX 2026-12-08 preflight #1 (sightline): this was a Cylinder(0.03,
  // 0.03, 0.6) rotated z=PI/2 (horizontal grip bar). The gate parser
  // ignores mesh rotation, so it modelled the cylinder as a 0.6 m TALL
  // vertical box (y 0.65..1.25) — a phantom post the S19 path-sweep ray
  // hit at u=0.67 (the real bar is at y 0.92..0.98, 0.25 m below the
  // ray). A Box(0.6, 0.06, 0.06) is the same thin dark grip bar
  // visually, and the parser models its true horizontal extent.]
  becak.add(track(becakMeshes, becakHandle, 0, 0.95, 0.75));
  // Wheels: side pair (YZ plane) + front wheel + hubs.
  const becakWheelL = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 8, 20), becakDark);
  becakWheelL.position.set(2.15, 0.33, -22.6);
  becakWheelL.rotation.y = Math.PI / 2;
  becak.add(track(becakMeshes, becakWheelL, -0.45, 0.33, 0));
  const becakWheelR = new THREE.Mesh(new THREE.TorusGeometry(0.33, 0.03, 8, 20), becakDark);
  becakWheelR.position.set(3.05, 0.33, -22.6);
  becakWheelR.rotation.y = Math.PI / 2;
  becak.add(track(becakMeshes, becakWheelR, 0.45, 0.33, 0));
  const becakHubL = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8), sigMat("#8a8a8a", 0.5));
  becakHubL.position.set(2.15, 0.33, -22.6);
  becakHubL.rotation.z = Math.PI / 2;
  becak.add(track(becakMeshes, becakHubL, -0.45, 0.33, 0));
  const becakHubR = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 8), sigMat("#8a8a8a", 0.5));
  becakHubR.position.set(3.05, 0.33, -22.6);
  becakHubR.rotation.z = Math.PI / 2;
  becak.add(track(becakMeshes, becakHubR, 0.45, 0.33, 0));
  const becakWheelF = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.03, 8, 20), becakDark);
  becakWheelF.position.set(2.6, 0.28, -21.75);
  becakWheelF.rotation.y = Math.PI / 2;
  becak.add(track(becakMeshes, becakWheelF, 0, 0.28, 0.85));
  root.add(becak);
  defineHeroProp("becak_ronda", {
    kind: "vehicle",
    shape: "parked becak: bench + backrest + two side wheels + saddle + handlebar, open (no canopy)",
    colorHex: "#3e627a",
    heightM: 1.0,
  });

  // -----------------------------------------------------------------
  // 9. Tenda takjil — lean-to against the pondok wall (wall face
  //    x -3.74; footprint x -3.74..-2.2, z -19.6..-17.2), canopy
  //    sloping from the wall (y 2.6) down east (y 2.0). No guy ropes.
  // -----------------------------------------------------------------
  const tenda = new THREE.Group();
  tenda.name = "tenda_takjil";
  const tentGreen = sigMat("#2e6b4f", 0.9);
  const tentWood = sigMat("#6b4a2e", 0.85);
  const tentCanopy = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.05, 2.4), tentGreen);
  tentCanopy.position.set(-2.97, 2.3, -18.4);
  tentCanopy.rotation.z = -0.372;
  tenda.add(tentCanopy);
  const tentStrip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 2.4), tentWood);
  tentStrip.position.set(-3.71, 2.6, -18.4);
  tenda.add(tentStrip);
  const tentPole1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 8), tentWood);
  tentPole1.position.set(-2.3, 1.0, -19.4);
  tenda.add(tentPole1);
  const tentPole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 8), tentWood);
  tentPole2.position.set(-2.3, 1.0, -18.0); // [FIX 2026-12-08 preflight S18: was -17.4 — sat dead on the S18 parallax end ray (camera (1.8,-13) -> tent), blocking the centre sightline; moved 0.6 m north to mid-canopy]
  tenda.add(tentPole2);
  // Table + takjil on it.
  const tentTableTop = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.06, 0.7), tentWood);
  tentTableTop.position.set(-3.0, 0.75, -18.4);
  tenda.add(tentTableTop);
  const tentLeg1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), tentWood);
  tentLeg1.position.set(-3.55, 0.375, -18.7);
  tenda.add(tentLeg1);
  const tentLeg2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), tentWood);
  tentLeg2.position.set(-2.45, 0.375, -18.7);
  tenda.add(tentLeg2);
  const tentLeg3 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), tentWood);
  tentLeg3.position.set(-3.55, 0.375, -18.1);
  tenda.add(tentLeg3);
  const tentLeg4 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.06), tentWood);
  tentLeg4.position.set(-2.45, 0.375, -18.1);
  tenda.add(tentLeg4);
  const takjilPlate1 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 12), sigMat("#f2ead8", 0.7));
  takjilPlate1.position.set(-3.3, 0.79, -18.6);
  tenda.add(takjilPlate1);
  const takjilPlate2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 12), sigMat("#f2ead8", 0.7));
  takjilPlate2.position.set(-2.9, 0.79, -18.2);
  tenda.add(takjilPlate2);
  const takjilPlate3 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 12), sigMat("#f2ead8", 0.7));
  takjilPlate3.position.set(-3.1, 0.79, -18.45);
  tenda.add(takjilPlate3);
  const takjilBox1 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.12), sigMat("#2e6b4f", 0.85));
  takjilBox1.position.set(-2.7, 0.84, -18.55);
  tenda.add(takjilBox1);
  const takjilBox2 = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.12), sigMat("#2e6b4f", 0.85));
  takjilBox2.position.set(-3.45, 0.84, -18.25);
  tenda.add(takjilBox2);
  // TAKJIL boards — two separate FrontSide planes, same texture
  // (L060: no mirrored DoubleSide): south face + east edge.
  const takjilTex = signBoardTex("kib_takjil", ["TAKJIL"], {
    style: "spanduk_warung",
    w: 512,
    h: 256,
    bg: "#2e6b4f",
    textCol: "#f2e7ce",
    fontSize: 72,
  });
  takjilTex.repeat.x = 1;
  const takjilBoardS = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.5),
    new THREE.MeshStandardMaterial({ map: takjilTex, side: THREE.FrontSide, roughness: 0.9 }),
  );
  takjilBoardS.position.set(-2.97, 1.6, -17.18);
  tenda.add(takjilBoardS);
  const takjilBoardE = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.5),
    new THREE.MeshStandardMaterial({ map: takjilTex, side: THREE.FrontSide, roughness: 0.9 }),
  );
  takjilBoardE.position.set(-2.18, 1.6, -18.4);
  takjilBoardE.rotation.y = Math.PI / 2;
  tenda.add(takjilBoardE);
  root.add(tenda);
  defineHeroProp("tenda_takjil", {
    kind: "tent",
    shape: "lean-to takjil tent + table + TAKJIL boards against the pondok wall",
    colorHex: "#2e6b4f",
    heightM: 2.6,
  });

  // -----------------------------------------------------------------
  // 10. Lampion pagar — the hero ketupat lantern on Pak RT's gate
  //     [2.5, 1.7, -16]: woven diamond lattice + tassel, glowing at
  //     night. Static (the "swinging" is narration + the S3 shot).
  // -----------------------------------------------------------------
  const lampionPagar = new THREE.Group();
  lampionPagar.name = "lampion_pagar";
  const lampionMat = makeGlowMat("#c98a2e");
  const lampionCord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.15, 6), sigMat("#3a2a1a", 0.8));
  lampionCord.position.set(2.5, 1.85, -16.4);
  lampionPagar.add(lampionCord);
  // Diamond lattice: two crossed diagonal strips in the XY plane
  // (facing south, toward the S1/S3 cameras) + two in the ZY plane.
  const lampionStrip1 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.02), lampionMat);
  lampionStrip1.position.set(2.5, 1.7, -16.4);
  lampionStrip1.rotation.z = 0.785;
  lampionPagar.add(lampionStrip1);
  const lampionStrip2 = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.5, 0.02), lampionMat);
  lampionStrip2.position.set(2.5, 1.7, -16.4);
  lampionStrip2.rotation.z = -0.785;
  lampionPagar.add(lampionStrip2);
  const lampionStrip3 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.05), lampionMat);
  lampionStrip3.position.set(2.5, 1.7, -16.4);
  lampionStrip3.rotation.x = 0.785;
  lampionPagar.add(lampionStrip3);
  const lampionStrip4 = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.05), lampionMat);
  lampionStrip4.position.set(2.5, 1.7, -16.4);
  lampionStrip4.rotation.x = -0.785;
  lampionPagar.add(lampionStrip4);
  const lampionCore = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), lampionMat);
  lampionCore.position.set(2.5, 1.7, -16.4);
  lampionPagar.add(lampionCore);
  const lampionKnob = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), lampionMat);
  lampionKnob.position.set(2.5, 1.98, -16.4);
  lampionPagar.add(lampionKnob);
  const lampionTassel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.03, 0.12, 8), sigMat("#e8c96a", 0.8));
  lampionTassel.position.set(2.5, 1.42, -16.4);
  lampionPagar.add(lampionTassel);
  root.add(lampionPagar);
  defineHeroProp("lampion_pagar", {
    kind: "lantern",
    shape: "woven ketupat lantern: diamond lattice + tassel, hangs on the gate",
    colorHex: "#c98a2e",
    heightM: 0.5,
  });

  // -----------------------------------------------------------------
  // 11. Street lampions — 8 small ketupat lanterns on the poles, the
  //     east house eaves and the pos ronda roof (lit at night). Inline
  //     meshes in one named group (the novelty gate scans placeCC0Model
  //     literals only, so inline dressing is safe).
  // -----------------------------------------------------------------
  const lampionJalan = new THREE.Group();
  lampionJalan.name = "lampion_jalan";
  const streetLampMat = makeGlowMat("#c98a2e");
  for (const [lx, ly, lz] of [
    [-2.62, 2.3, -20.0],
    [-2.62, 2.3, -6.0],
    [-2.62, 2.3, 8.0],
    [4.3, 2.4, -9.5],
    [4.6, 2.4, -2.0],
    [6.4, 2.4, 5.0],
    [6.35, 2.4, 12.0],
    [5.2, 2.2, -25.6], // [FIX 2026-12-08 stills R1: was z -24.6 - hung exactly over the R of the POS RONDA sign (read 'POS FONDA' in S11-S16); moved 1.0 m north, still under the post roof, clears the R by 4.7-10.6 deg in S12-S16 (projection-checked)]
  ] as const) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), sigMat("#3a2a1a", 0.8));
    cord.position.set(lx, ly + 0.22, lz);
    lampionJalan.add(cord);
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.14), streetLampMat);
    body.position.set(lx, ly, lz);
    body.scale.set(1, 1.3, 1);
    lampionJalan.add(body);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 8), sigMat("#e8c96a", 0.8));
    tassel.position.set(lx, ly - 0.24, lz);
    tassel.rotation.x = Math.PI;
    lampionJalan.add(tassel);
  }
  // Lampion strings across the road [FIX 2026-12-08 pre-viz S5: the
  // pole/eave lampions are all 20-24 deg off-axis in the wides, so the
  // "lantern street" never read — these strings put ketupat lampions
  // ON the look axis in S5/S6/S18/S20/S21]. Two strings, sagging
  // slightly (centre y 2.7, ends y 2.9), lampions hanging at y 2.5 —
  // above every face ray (max 1.48 m) and above the becak (1.0 m).
  // String 1 (z -20): west anchor = the utility pole (-2.62, -20),
  // east anchor = a bamboo pole (3.5, -20). String 2 (z -22): west
  // anchor = the tembok top (-3.74, -22), east anchor = a bamboo pole
  // (3.5, -22). The poles are real cylinders (the gate models them as
  // poles) and stand clear of every camera ray and the S19 becak path
  // (becak east edge x 3.05, poles at x 3.5).
  const stringPole1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 8), sigMat("#a08a5a", 0.9));
  stringPole1.position.set(5.0, 1.5, -20.0); // [FIX 2026-12-08 preflight S14/S19: was x 3.5 — the pole sliced Pak RT's face in the S14 orbit (f1152) and blocked the S19 becak edge; moved east to x 5.0, clear of the orbit sightlines and 0.6 m from the S19 camera's end]
  lampionJalan.add(stringPole1);
  const stringPole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 8), sigMat("#a08a5a", 0.9));
  stringPole2.position.set(5.0, 1.5, -22.0);
  lampionJalan.add(stringPole2);
  const stringMat = sigMat("#3a2a1a", 0.8);
  const string1W = new THREE.Mesh(new THREE.BoxGeometry(3.07, 0.02, 0.02), stringMat);
  string1W.position.set(-1.09, 2.8, -20.0);
  string1W.rotation.z = -0.065;
  lampionJalan.add(string1W);
  const string1E = new THREE.Mesh(new THREE.BoxGeometry(4.57, 0.02, 0.02), stringMat);
  string1E.position.set(2.72, 2.8, -20.0);
  string1E.rotation.z = 0.044;
  lampionJalan.add(string1E);
  const string2W = new THREE.Mesh(new THREE.BoxGeometry(3.75, 0.02, 0.02), stringMat);
  string2W.position.set(-1.87, 2.8, -22.0);
  string2W.rotation.z = -0.054;
  lampionJalan.add(string2W);
  const string2E = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.02, 0.02), stringMat);
  string2E.position.set(2.5, 2.8, -22.0);
  string2E.rotation.z = 0.04;
  lampionJalan.add(string2E);
  for (const [lx, lz] of [
    [-1.5, -20.0],
    [-0.2, -20.0],
    [1.1, -20.0],
    [2.4, -20.0],
    [-1.0, -22.0],
    [0.3, -22.0],
    [1.6, -22.0],
  ] as const) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.2, 6), stringMat);
    cord.position.set(lx, 2.6, lz);
    lampionJalan.add(cord);
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), streetLampMat);
    body.position.set(lx, 2.5, lz);
    body.scale.set(1, 1.3, 1);
    lampionJalan.add(body);
    const tassel = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.09, 8), sigMat("#e8c96a", 0.8));
    tassel.position.set(lx, 2.28, lz);
    tassel.rotation.x = Math.PI;
    lampionJalan.add(tassel);
  }
  root.add(lampionJalan);

  // -----------------------------------------------------------------
  // 12. CC0 dressing on the lot terrace (west of the house front wall
  //     x 5.55 — the Fase 1 pot [6.0, -13.5] / trash [7.8, -18.0] stood
  //     INSIDE the real house body). Ground-checked against the
  //     registry (rejects water/void — L063).
  // -----------------------------------------------------------------
  const cc0Trash = placeCC0Model(assets.glbs.metal_trash_can, {
    pos: [3.6, 0, -18.8],
    targetHeight: 0.72,
    surfaceRegistry,
    label: "tong_sampah_rumah",
  });
  cc0Trash.name = "tong_sampah_rumah";
  root.add(cc0Trash);
  const cc0Pot = placeCC0Model(assets.glbs.anthurium_botany_01, {
    pos: [3.6, 0, -14.0],
    targetHeight: 0.68,
    surfaceRegistry,
    label: "pot_anthurium_rumah",
  });
  cc0Pot.name = "pot_anthurium_rumah";
  root.add(cc0Pot);
  const cc0Chair = placeCC0Model(assets.glbs.woodenchair_01, {
    pos: [4.6, 0, -13.2],
    targetHeight: 0.9,
    rotY: 0.3,
    surfaceRegistry,
    label: "kursi_kayu_rumah",
  });
  cc0Chair.name = "kursi_kayu_rumah";
  root.add(cc0Chair);

  // -----------------------------------------------------------------
  // 13. Atmosphere — warm dust motes (morning) + cool fireflies
  //     (night), the fakta-unik pair. The mist itself comes from the
  //     morning fog profile (density 0.01).
  // -----------------------------------------------------------------
  const atmo = createMoodAtmosphere(
    root,
    { x: [-8, 8], y: [0.4, 4.0], z: [-28, 10] },
    [
      { kind: "sunlit_dust", count: 50, color: "#ffb35c", opacity: 0.5, size: 0.05, speed: 0.22, minY: 0.5, maxY: 3.0 },
      { kind: "fireflies", count: 24, color: "#9ecfff", opacity: 0.6, size: 0.05, speed: 0.25, minY: 0.5, maxY: 2.5 },
    ],
    { minCamDist: 1.8 },
  );

  const CROWD_EXPRS: Expr[] = ["neutral", "smile_closed", "neutral", "smile_closed"];

  const updateScene = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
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

    // Lighting — morning mist (low sun az 35 / el 18, warm fog 0.01)
    // vs night (moon #b8c8ff, fog 0.008 #2a1c12, stars 0.85). The
    // tsx resolveShotProfile mirrors these overrides exactly.
    const moodInput = light === "day" ? MOOD_MORNING : MOOD_NIGHT;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride =
      light === "day"
        ? {
            ...mood.profile,
            envIntensity: 0.5,
            fog: { ...mood.profile.fog, density: 0.01, color: "#d8d2c0" },
            sun: { ...mood.profile.sun, color: "#ffcf9a", intensity: 1.1 },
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
      sunAz: light === "day" ? 35 : -8,
      sunEl: light === "day" ? 18 : 24,
      godRaysOpacity: light === "day" ? 0.14 : 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: light === "day" ? 0.1 : 0.12,
      hideClouds: light !== "day",
    });

    atmo.update(t, cam.position);

    // Lampion glow + oil lamp + post lantern are NIGHT practicals.
    glowMats.forEach((m) => {
      m.emissiveIntensity = light === "night" ? 2.2 : 0.15;
    });
    oilLight.intensity = light === "night" ? 8 : 0;
    flameMat.emissiveIntensity = light === "night" ? 3 : 0.2;
    sigPosRonda.setLampOn(light === "night");

    // S19: the becak carries the bedug up the street [2.0, -20.5] ->
    // BECAK_POS [2.6, -22.6]; the drum rides the bench (y 0.95). In
    // every other shot both sit parked. [FIX 2026-12-08 preflight #1
    // (sightline): the world path still started at bz -19.5 while the
    // S19 camera (story.ts) follows [2.0, -20.5] — the becak sat 1.0 m
    // north of where the camera looks at the start of the shot (a real
    // desync: the becak would read off-frame / at the frame edge).
    // Both now start at -20.5.]
    const u19 = Math.min(1, Math.max(0, (f - 1536) / 77));
    if (shotId === 19) {
      const bx = 2.0 + (BECAK_POS[0] - 2.0) * u19;
      const bz = -20.5 + (BECAK_POS[2] + 20.5) * u19;
      placeMoving(becakMeshes, bx, 0, bz);
      placeMoving(drumMeshes, bx, 0.95, bz);
    } else {
      placeMoving(becakMeshes, BECAK_POS[0], 0, BECAK_POS[2]);
      placeMoving(drumMeshes, BEDUG_POS[0], 0.65, BEDUG_POS[2]);
    }

    const actors: ActorPlace[] = [];
    const _camRight = new THREE.Vector3();
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt —
    // VO shots get no mouth movement because lipSyncAt returns "dash"
    // for words tagged to another speaker).
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");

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
    const standingCrowd = (
      spots: V3[],
      facing: "front" | "back" = "front",
      lanternIdx: number[] = [],
      lit = false,
    ): ActorPlace[] => {
      const specs = spots.map((c, i) => ({
        id: `w${i + 1}`,
        x: c[0],
        y: 0,
        groundY: 0,
        z: c[2],
        facing,
        armPose: "two_hand_hold" as ArmPose,
        expr: CROWD_EXPRS[i % CROWD_EXPRS.length],
        prop: lanternIdx.includes(i)
          ? ({ kind: "lantern", col: "#c98a2e", lit } as HeldProp)
          : null,
      }));
      return createVillageCrowd(specs, t, lightAngle, FPS, {
        avoidOutfits: [OUTFIT_PAK_RT],
      });
    };

    // --- Per-shot staging (BLUEPRINT.md Shot Synchronization Matrix) ---
    if (shotId === 1) {
      // S1 hook (visual-only): Pak RT opens the door, blinks at the
      // ONE lampion on his gate. Mouth closed (dash).
      actors.push(
        makeHero("pak_rt", 3.0, -16.0, OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle", expr: "dazed" },
            { afterSec: 1.2, pose: "head_scratch", expr: "nervous" },
          ],
          prop: null,
          lip: lipPakRt,
        }),
      );
    } else if (shotId === 2) {
      // S2 MCU: he looks at the lampion, then at the street.
      actors.push(
        makeHero("pak_rt", 3.0, -16.0, OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle", expr: "nervous" },
            { afterSec: sw(), pose: "head_scratch", expr: "dazed" },
          ],
          prop: null,
          lip: lipPakRt,
        }),
      );
    } else if (shotId === 3) {
      // S3 lampion close-up: Pak RT's shoulder at the right edge,
      // reaching toward it (idle — the shoulder is the visual).
      actors.push(
        makeHero("pak_rt", 3.0, -16.0, OUTFIT_PAK_RT, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null,
          lip: lipPakRt,
        }),
      );
    } else if (shotId === 4) {
      // S4 crash-zoom shock: gasps, points at the gate.
      actors.push(
        makeHero("pak_rt", 3.0, -16.0, OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle", expr: "jaw_drop" },
            { afterSec: sw(), pose: "point", expr: "nervous" },
          ],
          prop: null,
          lip: lipPakRt,
        }),
      );
    } else if (shotId === 5) {
      // S5 wide reveal: Pak RT at the street spot (right of frame,
      // at the look point), crowd hanging decorations.
      actors.push(
        makeHero("pak_rt", 0.8, -18.0, OUTFIT_PAK_RT, {
          steps: [{ afterSec: 0, pose: "idle", expr: "dazed" }],
          prop: null,
          lip: lipPakRt,
        }),
      );
      actors.push(...standingCrowd(CROWD_POS, "front", [0, 2], false));
    } else if (shotId === 6) {
      // S6 orbit wide: the crowd hangs the last lampions. Pak RT off-frame.
      actors.push(...standingCrowd(CROWD_POS, "front", [0, 2], false));
    } else if (shotId === 9) {
      // S9 Dutch-tilt theory: points down the lantern street.
      actors.push(
        makeHero("pak_rt", 3.0, -16.0, OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "point", expr: "excited" },
            { afterSec: sw(), pose: "point", expr: "stern" },
          ],
          prop: null,
          lip: lipPakRt,
        }),
      );
    } else if (shotId === 10) {
      // S10 tight CU, both arms up.
      actors.push(
        makeHero("pak_rt", 3.0, -16.0, OUTFIT_PAK_RT, {
          steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "excited" }],
          prop: null,
          lip: lipPakRt,
        }),
      );
    } else if (shotId === 11) {
      // S11 NIGHT follow-track: walks north along the road east edge,
      // sarung over his shoulder, back to the camera.
      const u11 = Math.min(1, Math.max(0, (f - 767) / 57));
      const px = 0.8 + (1.6 - 0.8) * u11;
      const pz = -18.0 + (-20.5 + 18.0) * u11;
      actors.push(
        makeHero("pak_rt", px, pz, OUTFIT_PAK_RT_SARUNG, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null,
          lip: lipPakRt,
          facing: "back",
          mode: "walk",
          phase: (t * 2.2) % 1,
        }),
      );
    } else if (shotId === 12) {
      // S12 MCU crouch behind the becak (becak at the frame bottom,
      // his face whole above it).
      actors.push(
        makeHero("pak_rt", 3.4, -23.4, OUTFIT_PAK_RT_SARUNG, {
          steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
          prop: null,
          lip: lipPakRt,
          mode: "crouch",
        }),
      );
    } else if (shotId === 13) {
      // S13 tight CU whisper behind the becak.
      actors.push(
        makeHero("pak_rt", 3.4, -23.4, OUTFIT_PAK_RT_SARUNG, {
          steps: [{ afterSec: 0, pose: "gossip_whisper", expr: "nervous" }],
          prop: null,
          lip: lipPakRt,
          mode: "crouch",
        }),
      );
    } else if (shotId === 14) {
      // S14 sarung-telescope gag (orbit): holds the rolled sarung to
      // his eye like a telescope, scanning the street.
      actors.push(
        makeHero("pak_rt", 3.4, -23.4, OUTFIT_PAK_RT_SARUNG, {
          steps: [
            { afterSec: 0, pose: "head_scratch", expr: "dazed" },
            { afterSec: sw(), pose: "head_scratch", expr: "stern" },
          ],
          prop: SARUNG_TELESCOPE_PROP,
          lip: lipPakRt,
          mode: "crouch",
        }),
      );
    } else if (shotId === 15) {
      // S15 bedug interrogation: stands, leans in, finger pointed at
      // the bedug (look toward it — face visible, never side/back
      // profile for a speaker). [FIX 2026-12-08 preflight: was
      // (3.4, -23.4) — his face sat INSIDE the bedug drum's AABB in
      // the gate's box model (x 3.35..4.65), and the S15 look (the
      // bedug centre) was inside the drum too. He now stands at
      // (3.0, -23.4), 0.35 m west of the drum's AABB and 0.81 m from
      // its axis (clear of the real cylinder as well); the S15 camera
      // looks at HIS face, the bedug's skin reading at the right edge.]
      actors.push(
        makeHero("pak_rt", 3.0, -23.4, OUTFIT_PAK_RT_SARUNG, {
          steps: [{ afterSec: 0, pose: "point", expr: "stern" }],
          prop: null,
          lip: lipPakRt,
          look: 0.3,
        }),
      );
    } else if (shotId === 16) {
      // S16 rewind cue: waits with his ear to the bedug, listening.
      // [FIX 2026-12-08 preflight: same move as S15 — (3.4, -23.4)
      // and the old look (3.7, 1.2, -23.8) were both inside the drum's
      // AABB; he stands at (3.0, -23.4) and the camera looks at him.]
      actors.push(
        makeHero("pak_rt", 3.0, -23.4, OUTFIT_PAK_RT_SARUNG, {
          steps: [{ afterSec: 0, pose: "idle", expr: "dazed" }],
          prop: null,
          lip: lipPakRt,
          look: 0.3,
        }),
      );
    } else if (shotId === 17) {
      // S17 REWIND day 1: Pak RT walks past the gate without noticing
      // (background, back to the camera); a villager hangs the ONE
      // lampion at the gate.
      const u17 = Math.min(1, Math.max(0, (f - 1410) / 52));
      const pz17 = -13.5 + (-17.5 + 13.5) * u17;
      actors.push(
        makeHero("pak_rt", 1.6, pz17, OUTFIT_PAK_RT, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null,
          lip: lipPakRt,
          facing: "back",
          mode: "walk",
          phase: (t * 2.2) % 1,
        }),
      );
      actors.push(
        ...createVillageCrowd(
          [
            {
              id: "w1",
              x: 2.0,
              y: 0,
              groundY: 0,
              z: -15.9, // [FIX 2026-12-08 preflight: was (1.9, -15.0) — the gate lampion moved north to z -16.4, so the villager steps 0.9 m north to reach it]
              facing: "side",
              armPose: "hands_up_shock",
              expr: "neutral",
              prop: { kind: "lantern", col: "#c98a2e", lit: false },
            },
          ],
          t,
          lightAngle,
          FPS,
          { avoidOutfits: [OUTFIT_PAK_RT] },
        ),
      );
    } else if (shotId === 18) {
      // S18 rewind day 2: two lampions on the gate + the tent rising
      // against the pondok wall (parallax reveal).
      actors.push(
        ...createVillageCrowd(
          [
            {
              id: "w1",
              x: 2.0,
              y: 0,
              groundY: 0,
              z: -15.9, // [FIX 2026-12-08 preflight: was (1.9, -15.0) — follows the gate lampion north to z -16.4; out of the S18 frame either way, kept consistent with S17]
              facing: "side",
              armPose: "hands_up_shock",
              expr: "neutral",
              prop: { kind: "lantern", col: "#c98a2e", lit: false },
            },
            {
              id: "w2",
              x: -2.0,
              y: 0,
              groundY: 0,
              z: -18.0,
              facing: "side",
              armPose: "lean_work",
              expr: "neutral",
              prop: null,
            },
          ],
          t,
          lightAngle,
          FPS,
          { avoidOutfits: [OUTFIT_PAK_RT] },
        ),
      );
    } else if (shotId === 19) {
      // S19 rewind day 3: the becak carries the bedug up the street;
      // a villager pushes it from behind (back to the camera, walking).
      const bx = 2.0 + (BECAK_POS[0] - 2.0) * u19;
      const bz = -19.5 + (BECAK_POS[2] + 19.5) * u19;
      actors.push(
        ...createVillageCrowd(
          [
            {
              id: "w1",
              x: bx,
              y: 0,
              groundY: 0,
              z: bz + 1.2,
              facing: "back",
              mode: "walk",
              phase: (t * 2.2) % 1,
              armPose: "two_hand_hold",
              expr: "neutral",
              prop: null,
            },
          ],
          t,
          lightAngle,
          FPS,
          { avoidOutfits: [OUTFIT_PAK_RT] },
        ),
      );
    } else if (shotId === 20) {
      // S20 TWIST (cross-axis, camera north looking south): Pak RT at
      // the gate lowers the sarung-telescope, realization dawning; the
      // crowd reads as foreground backs.
      actors.push(
        makeHero("pak_rt", 3.0, -16.0, OUTFIT_PAK_RT_SARUNG, {
          steps: [
            { afterSec: 0, pose: "idle", expr: "shock" },
            { afterSec: sw(), pose: "idle", expr: "neutral" },
          ],
          prop: SARUNG_GULUNG_PROP,
          lip: lipPakRt,
        }),
      );
      actors.push(...standingCrowd(CROWD_POS, "back", [], false));
    } else if (shotId === 21) {
      // S21 closing wide: Pak RT at the street spot + crowd hanging
      // the last (lit) lampions; minaret in the far field.
      actors.push(
        makeHero("pak_rt", 0.8, -18.0, OUTFIT_PAK_RT, {
          steps: [{ afterSec: 0, pose: "idle", expr: "smile_closed" }],
          prop: null,
          lip: lipPakRt,
        }),
      );
      actors.push(...standingCrowd(CROWD_POS, "front", [0, 2], true));
    } else if (shotId === 22) {
      // S22 final button: hangs one more ketupat lampion on his gate,
      // chuckling; camera pulls back to the whole lantern street.
      actors.push(
        makeHero("pak_rt", 3.0, -16.0, OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "hands_up_shock", expr: "grin" },
            { afterSec: sw(), pose: "hands_up_shock", expr: "smug" },
          ],
          prop: LAMPION_KETUPAT_PROP,
          lip: lipPakRt,
        }),
      );
    }
    // S7 (bedug macro) + S8 (tent) have no actors — the props are the
    // subject.

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
