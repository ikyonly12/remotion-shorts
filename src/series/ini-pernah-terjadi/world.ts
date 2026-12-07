// Ini Pernah Terjadi (Deja Vu) — World (v3.3).
// perumahan_klaster_tua (L124 SitePlan v2, typology perumahan_klaster_tua,
// seed 893837, tag ini-pernah-terjadi) x bright morning: warung kopi di
// lot kanan jalan klaster lurus pagi hari — layout "straight", hero lot
// RIGHT z -9.5 (front faces WEST toward the street), staging north, vista
// house x -8 z -29 (off-centre), light pair warm "lampu teras kuning" /
// cool "langit senja ungu" — the cool label's literal meaning (dusk
// purple) is overridden by the brief: the episode is MORNING, so the cool
// source is built as a BRIGHT MORNING SKY GLOW (cool daylight fill from
// the open sky), NOT dusk, NOT moonlight; the object is still named
// light_cool_* so the gate finds it. Far field kampung (menara_air /
// tower_bts / baliho). Plus the isolated 3D Alarm Familiaritas cutaway
// chamber "ALARM FAMILIARITAS" (z=140).
//
// BRIGHT MORNING (user brief + BLUEPRINT): LightKey "day" + a morning
// profile override (sun az 35 / el 32 — north-east morning sun, crisp
// shadows, sunlit_dust over the road). The warm source is the warung
// terrace lamp + the warung bulb; the cool source is the bright-sky glow.
// Sun az/el match the visible sky-glow disc at (11.5, 13, -16) so
// shadows fall away from it (westward).
//
// GEOMETRY — VERIFIED against the `createVillageStreet` replay
// (architecture.ts: hero-lot centre = side * (halfWidth + 2.15 + 1.2)):
// alley 4.8 -> halfWidth 2.4 -> lotX = 5.75 (breakdown claims 5.5 —
// 0.25 m off, inside the 1.4 m hero radius, harmless); lot zone
// x 3.65..7.85, z -12.6..-6.4; rotY -PI/2 (front faces WEST); curb
// [3.05, 0, -9.5] (breakdown claims 2.4 — same 0.65 m story, the real
// curb is where the builder puts it). Warung local +Z is the front:
// front beam world x = 5.75-1.34 = 4.41, roof west edge 5.75-1.82 =
// 3.93, sign plane 5.75-1.44 = 4.31 (breakdown SPANDUK_POS 3.1 is the
// *door* plane the story imagines, not the builder's sign — the sign
// is part of the warung builder, not a separate prop). House fronts sit
// at x = +/-(4.55 + setback 1.1..2.7) = 5.65..7.25 with the front wall
// AT the placement point (body spans local z -d..0) — the guard post
// [4.0,-20] and flag pole [4.8,-18] clear every house wall by >= 0.85 m;
// yard fences run at x ~= 3.70 (frontage.ts: fence line = setback +
// 0.85 in front of the house front) so the post may meet a fence line
// — verify in the S2 pre-viz frame, it reads as a fence terminating at
// a post, not a clip.
// The warung's own bench (lincak) occupies world x 3.97..4.37,
// z -11.05..-8.15. [CUT Fase 2] the plastic chair that used to sit at
// [4.0,-8.0] is removed (overlapped the bench, never visible in any frame).
//
// Lessons applied:
// L033 — cameras aim at detailed fronts, never bare side walls
//   (`sideDetail: "both"` dresses every house side the cameras see).
// L034/L036 — every on-screen hero/listener changes `expr` at least
//   once per beat via `poseAtBeat` steps that CARRY `expr` (forwarded
//   into `bodyFront`/`bodySide`, included in the actor Pool `key`), and
//   every speaking character is lip-synced via `lipSyncAt(t, WORDS,
//   speaker)` (the call returns "dash" while silent — wiring a
//   non-speaking appearance is safe and required). All crowd/VO shots
//   use CLOSED mouths only (neutral / smile_closed) — `grin`/`laugh`
//   are forbidden for non-speakers (the speaker may laugh).
// L060 — cutaway label text FrontSide + opaque + tex.repeat.x = 1,
//   drawn NORMALLY, never flipped; verify ONLY by high-magnification
//   glyph inspection, never from a small still.
// L120 — riders stay SEATED on the bike (mode "ride_moto"), never
//   teleport to stand mid-ride; dismounts happen OFF-SCREEN between
//   shots, next to the stopped bike. Mbak Rini's motor is hidden
//   (visible=false) until f657 — before that she approaches from the
//   north off-screen; a parked motor at the gate in S2 would break
//   continuity.
// L152-L156 — the cutaway is a NEW diorama (wall bell + FAMILIAR /
//   INGATAN lamps + sliding drawer that opens EMPTY on a warm green
//   panel + warm hanging lamp), never the old plinth/belt/brain rig.
//   The mechanism MUST visibly move (bell swings, lamp lights green,
//   drawer slides) and labels are >= 0.5 m, fontSize >= 40.
// L-MUS-019 — seated heads are NOT 1.48 m: Mbak Rini rides seated
//   (head ~1.1 m, blueprint) and Pak RT lands seated in S9 (head
//   ~1.24 m, DOF focus y 1.0) — verify whole heads in pre-viz, the
//   gates assume 1.48 m for the standing beats and skip the moving
//   rider (subject "mbak_rini_moto" has no static beat pos).
// Speakers stand on the warung's CUSTOMER side (road east edge
// x=1.5-2.0), never behind the 1.08 m counter — body rays through a
// counter are an occlusion fail. Pak RT's S1 freeze is AT the door
// (x=2.0), not inside the warung.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createKampungCat } from "../../core/ambientLife";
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
import { createLaundryLine } from "../../core/props";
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
import { createMotorbikeRig } from "../../core/vehicles";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import {
  AYAM_POS,
  MBAK_RINI_BASE,
  CROWD_GATE_POS,
  CUTAWAY_ORIGIN,
  GERBANG_POS,
  KANDANG_POS,
  KUCING_POS,
  LUBANG_POS,
  MOTOR_RINI_HOME,
  PAK_RT_BASE,
  PAK_RT_GATE,
  PAK_RT_STOP,
  PAK_UDIN_GATE,
  POS_SATPAM_POS,
  STORY_BEATS,
  TIANG_BENDERA_POS,
} from "./breakdown";
import { KICKS, SHOT_BEATS, SHOTS, WORDS, ayamPosAt, mbakRiniMotorPosAt, cameraFor, pakRTWalkPosAt } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — FULL LITERALS (not presets) so qa_set_novelty
// fingerprints and compares them with the last 3 episodes. Fresh rotation
// vs tiba-tiba-desember (Pak RT green #4a6b4f + black peci + parang; Bu
// Siti pink #a85a6e + hijab; Joko teal #2e6e6a + headband), harbolnas
// (Pak RT maroon #7a3b2e; Bu Ratna blue-slate #5a6e8a; Bang Jali
// #3f5a6e + topi) and adu-sawer (Pak RT #5a2e3a; Joko #8a3a2e +
// headband). Every speaking hero declares `gender` (L123) matching
// the voice model. The crowd generator is fed these via `avoidOutfits`
// so no villager clones a hero.
// ---------------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  gender: "male", jacket: "#6e5233", pattern: "parang", patternCol: "#d8c49a", collar: "#ede3ce",
  pants: "#2e2a26", boots: "#241d18", skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart",
  hat: "peci", hatCol: "#e8e2d2", moustache: "#1e1a18", stubble: true, build: "stout",
};
const OUTFIT_MBAK_RINI: Outfit = {
  // OPSI A 2026-12-07: Bu Siti REPLACED by the new character Mbak Rini
  // (voice id_female, Anjani) — new outfit, no hijab (Bu Siti wore a
  // purple hijab outfit #6e4a7a/#8a6a9a/#4a2e5a + dots): mustard-amber
  // jacket, cream dress, bob hair, no hat — a fresh qa_set_novelty
  // fingerprint vs every previous episode.
  gender: "female", jacket: "#c08a2e", dress: "#f0e0c0", pants: "#35302c", boots: "#29221d",
  skin: "#e6b896", hair: "#241a12", hairStyle: "bob", hat: "hair",
  build: "adult",
};
const OUTFIT_PAK_UDIN: Outfit = {
  gender: "male", jacket: "#7a6a2e", pattern: "stripes", patternCol: "#d8e0c8",
  pants: "#2e2a26", boots: "#241d18", skin: "#e8b98d", hair: "#1c191d", hairStyle: "wavy",
  hat: "cap", hatCol: "#3a3a3a", glasses: "round", build: "adult",
};

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_PAK_RT,
  OUTFIT_MBAK_RINI,
  OUTFIT_PAK_UDIN,
];

// ---------------------------------------------------------------------------
// Asset loading (CC0: day HDRI for the bright-morning street + chamber).
// Day HDRI is kiara_3_morning_1k.hdr — the repo's bright daylight HDRI.
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitIniPernahTerjadiAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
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
        fern_02: CC0_MODELS.fern_02,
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
export function createIniPernahTerjadiWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "ini_pernah_terjadi_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Bright-morning sky rig: painterly clouds, tight shadows.
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "ipt_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
      // L122: far background is never bare fog — kampung silhouettes
      // for a perumahan klaster in the morning.
      setting: "perumahan klaster tua",
      farField: { theme: "kampung", landmarks: ["menara_air", "tower_bts", "baliho"] }, // L124 SitePlan far field
    }),
  );

  // 1. L124 SitePlan STRAIGHT street (4.8 m alley, 48 m, houses | houses)
  //    with reserved hero lot RIGHT z -9.5. NO gutter (opt-in default
  //    false, L061). Archetype/seed/length/width/edges come from
  //    SITE_PLAN (rolled by scripts/plan_site.mjs, tag
  //    ini-pernah-terjadi) — the gates replay these literals verbatim,
  //    so keep them in sync with site.ts. L033/L035: `sideDetail:
  //    "both"` dresses every house side the cameras can see, so no bare
  //    plaster side wall ever fills a frame.
  const street = createVillageStreet({
    key: "street_ini_pernah_terjadi",
    assets,
    archetype: "perumahan_lama_80an",
    seed: 893837,
    lengthM: 48,
    alleyWidthM: 4.8,
    layout: "straight",
    edgeLeft: "houses",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -9.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  root.add(street.group);

  // 2. Hero warung kopi on the reserved right lot (rotY -PI/2: its front
  //    faces WEST, toward the street). Speakers stand on the CUSTOMER
  //    side (road east edge x=1.5-2.0), never behind the counter.
  //    The warung group sits at the BUILDER's lot pos [5.75, 0, -9.5]
  //    (see header — breakdown WARUNG_POS 5.5 is 0.25 m off).
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "ipt_warung",
    assets,
    title: "WARUNG KOPI",
    subtitle: "BUKA 05.30",
    signStyle: "spanduk_warung",
    roofCol: "#7a4a34",
  });
  warung.group.position.set(...lot.pos);
  warung.group.rotation.y = lot.rotY;
  warung.group.name = "warung_kopi_klaster"; // locate it for qa_prop_readability (shared-builder group)
  warung.setLampOn(true);
  root.add(warung.group);
  defineHeroProp("warung_kopi_klaster", {
    kind: "shop",
    shape: "javanese saung warung + spanduk + bench + display case",
    colorHex: "#7a4a34",
    heightM: 4.7,
  });

  // 3. L124 SitePlan signatures — "only here" features of
  //    perumahan_klaster_tua (SITE_PLAN.signatures). Each is a real,
  //    visible set piece named sig_<id> (the gate checks the name in this
  //    file; the stills check a viewer can actually see it).
  const sigMat = (color: string, roughness = 0.85): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness });
  // sig_pos_satpam_kecil — small cluster guard post at the gate
  // [4.0, 0, -20] (POS_SATPAM_POS), front facing WEST toward the road.
  // Proven builder (createRondaGuardPost), no kentongan — a satpam post,
  // not a ronda post. Reads in S2 (right of the portal) and S21
  // (right edge, looking south from the gate).
  const sig_pos_satpam_kecil = createRondaGuardPost({
    key: "ipt_pos_satpam",
    assets,
    title: "POS SATPAM",
    subtitle: "KLASTER",
    woodCol: "#8a6a45",
    roofCol: "#9e593d",
    signStyle: "papan_kayu_cat",
    withBuiltInKentongan: false,
  });
  sig_pos_satpam_kecil.group.name = "sig_pos_satpam_kecil";
  sig_pos_satpam_kecil.group.position.set(POS_SATPAM_POS[0], 0, POS_SATPAM_POS[2]);
  sig_pos_satpam_kecil.group.rotation.y = -Math.PI / 2; // front faces WEST (the road)
  sig_pos_satpam_kecil.setLampOn(true);
  root.add(sig_pos_satpam_kecil.group);
  defineHeroProp("pos_satpam_kecil", {
    kind: "guard_post",
    shape: "small timber guard post + pitched roof + POS SATPAM sign",
    colorHex: "#8a6a45",
    heightM: 2.6,
  });
  // sig_tiang_bendera_klaster — cluster flag pole [4.8, 0, -18]
  // (TIANG_BENDERA_POS): 5.0 m pole + red-white flag flying west toward
  // the street. Reads in S2 (right edge) and S21.
  const sig_tiang_bendera_klaster = new THREE.Group();
  sig_tiang_bendera_klaster.name = "sig_tiang_bendera_klaster";
  const flagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 5.0, 8), sigMat("#d8d8d8", 0.4));
  flagPole.position.set(TIANG_BENDERA_POS[0], 2.5, TIANG_BENDERA_POS[2]);
  sig_tiang_bendera_klaster.add(flagPole);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), sigMat("#d4a017", 0.4));
  finial.position.set(TIANG_BENDERA_POS[0], 5.05, TIANG_BENDERA_POS[2]);
  sig_tiang_bendera_klaster.add(finial);
  const flagRed = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.3),
    new THREE.MeshStandardMaterial({ color: "#c0392b", roughness: 0.85, side: THREE.DoubleSide }),
  );
  flagRed.position.set(TIANG_BENDERA_POS[0] - 0.48, 4.72, TIANG_BENDERA_POS[2]);
  sig_tiang_bendera_klaster.add(flagRed);
  const flagWhite = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.3),
    new THREE.MeshStandardMaterial({ color: "#f2ede2", roughness: 0.85, side: THREE.DoubleSide }),
  );
  flagWhite.position.set(TIANG_BENDERA_POS[0] - 0.48, 4.42, TIANG_BENDERA_POS[2]);
  sig_tiang_bendera_klaster.add(flagWhite);
  root.add(sig_tiang_bendera_klaster);
  defineHeroProp("tiang_bendera_klaster", {
    kind: "flag_pole",
    shape: "5 m pole + red-white flag",
    colorHex: "#d4a017",
    heightM: 5.0,
  });
  // sig_portal_satpam_portal — cluster gate portal over the road at
  // [0, 0, -20] (GERBANG_POS): posts at x=+-2.6 (OUTSIDE the 4.8 m
  // carriageway), top beam + flat roof slab + a "PERUMAHAN KLASTER"
  // board with a backface clone (S2 sees the south face, S21 the north
  // face — a DoubleSide sign would read mirrored from one side, L060).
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
  const portalSignTex = signBoardTex("ipt_portal", ["PERUMAHAN", "KLASTER"], {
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
  portalSignS.position.set(0, 2.7, GERBANG_POS[2] + 0.14); // faces SOUTH (S2 camera)
  sig_portal_satpam_portal.add(portalSignS);
  const portalSignN = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.5), portalSignMat);
  portalSignN.position.set(0, 2.7, GERBANG_POS[2] - 0.14); // faces NORTH (S21 camera)
  portalSignN.rotation.y = Math.PI;
  sig_portal_satpam_portal.add(portalSignN);
  root.add(sig_portal_satpam_portal);
  defineHeroProp("portal_satpam", {
    kind: "barrier",
    shape: "portal arch + beam + roof + PERUMAHAN KLASTER board",
    colorHex: "#3c677d",
    heightM: 3.2,
  });

  // 4. Vista house closing the north end of the street (off-centre by
  //    design, x=-8, z=-29; front faces +z toward the street cameras).
  const vistaHouse = createModularBuilding({
    key: "ipt_vista",
    kind: "house_perumahan_kluster",
    assets,
    seed: 777,
    wallCol: "#d2e5ef",
    accentCol: "#3c677d",
    roofCol: "#9e593d",
    sideDetail: "both",
  });
  vistaHouse.position.set(-8, 0, -29);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 5. CC0 dressing — all grounded on shoulders / the lot, every
  //    placement declared in breakdown.ts (world audit replays these
  //    coordinates).
  // Street lamp (CC0 street_lamp_02) — the warung's terrace lamp, 2 m
  // SOUTH of the door axis so it is clear of the S1 centreline camera
  // and of the spanduk's span (z -10.775..-8.225). [FIX Fase 2] was
  // [3.1, 0, -10.0] (0.5 m north): pv_50 proved it still sat on the
  // sightline and its lantern head covered "ARU" in WARUNG KOPI; the
  // 0.5 m move only cleared Pak RT's face, not the sign. [3.1,-7.5]
  // is 21° off-axis in S1 (out of frame), clear of the S3 track
  // (ends z -9.2) and of the lincak (x 3.97..4.37, z -11.05..-8.15).
  // [FIX R2 L-MUS-027] [3.1,-7.5] sat DEAD on the S5/S19 sightlines
  // (S5 pole axis 12° off-axis, S19 ~2° — dead centre; the fat lantern
  // head + scrolls, ~1 m from the lens, filled ~80% of both frames and
  // hid Pak RT's face in every S5/S19 still). Moving it EAST along
  // z=-7.5 does NOT work: the S11 chicken track looks due east at
  // z=-7.0, so an east lamp parks on the S11 edge, and east also pushes
  // it onto the S21 frame edge. The fix moves it SOUTH-WEST to the
  // lot's south edge [2.8,-6.5]: 56° off-axis in S5, ~32° in S19 (head
  // fully clear in both), 32° in S1, still in-frame left in S21 (9°,
  // as in R1), clear of the S11 track (36°), 0.67 m from the fern
  // [3.4,-6.8], 2.0 m from the yard-tree trunk [4.55,-5.5] and west of
  // its canopy box (x 2.96..6.38).
  root.add(placeCC0Model(assets.glbs.street_lamp_02, { pos: [2.8, 0, -6.5], targetHeight: 2.6, rotY: 0.3 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [7.6, 0, -12.0], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [3.4, 0, -12.2], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [3.4, 0, -6.8], targetHeight: 0.62 }));
  // Second anthurium: the fence pot on the west side [-3.2, -6.0]
  // (same CC0 model, different position — not a clone, L148).
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-3.2, 0, -6.0], targetHeight: 0.68, rotY: 1.2 }));

  // 6. Light pair (SitePlan v2) as visible objects.
  // light_warm_lampu_teras_kuning — the warm terrace lamp: a short pole
  // + warm glowing bulb + shade on the lot's north-west corner
  // [3.35, 0, -11.2], clear of the bench [4.8,-12.2] (1.7 m) and the
  // anthurium pot [3.4,-12.2] (1.0 m) and west of the warung roof edge
  // (3.93). Reads in S1/S5/S19 (left of the door).
  const light_warm_lampu_teras_kuning = new THREE.Group();
  light_warm_lampu_teras_kuning.name = "light_warm_lampu_teras_kuning";
  const warmPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 2.6, 8), sigMat("#3a4048", 0.5));
  warmPole.position.set(3.35, 1.3, -11.2);
  light_warm_lampu_teras_kuning.add(warmPole);
  const warmShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.1, 12), sigMat("#2d5944", 0.4));
  warmShade.position.set(3.35, 2.62, -11.2);
  light_warm_lampu_teras_kuning.add(warmShade);
  const warmBulbMat = new THREE.MeshStandardMaterial({ color: "#ffe29a", emissive: "#ffb454", emissiveIntensity: 1.8, roughness: 0.4 });
  const warmBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), warmBulbMat);
  warmBulb.position.set(3.35, 2.54, -11.2);
  light_warm_lampu_teras_kuning.add(warmBulb);
  root.add(light_warm_lampu_teras_kuning);
  // light_cool_langit_senja_ungu — the BRIGHT MORNING SKY GLOW: a large
  // pale-blue disc high north-east (11.5, 13, -16), near the morning sun
  // (az 35 / el 32), facing the street. The cool half of the pair (the
  // rolled label "langit senja ungu" built as daylight sky glow, NOT
  // dusk — the brief is morning). Reads at the top of north-looking
  // wides (S2/S14).
  const light_cool_langit_senja_ungu = new THREE.Group();
  light_cool_langit_senja_ungu.name = "light_cool_langit_senja_ungu";
  const skyGlow = new THREE.Mesh(
    new THREE.CircleGeometry(3.0, 32),
    new THREE.MeshBasicMaterial({ color: "#cfe0ff", transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
  );
  skyGlow.position.set(11.5, 13.0, -16.0);
  skyGlow.lookAt(0, 0, 0);
  light_cool_langit_senja_ungu.add(skyGlow);
  const skyGlowCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.4, 32),
    new THREE.MeshBasicMaterial({ color: "#eef4ff", transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
  );
  skyGlowCore.position.set(11.5, 13.0, -15.9);
  skyGlowCore.lookAt(0, 0, 0);
  light_cool_langit_senja_ungu.add(skyGlowCore);
  root.add(light_cool_langit_senja_ungu);

  // 7. Lot furniture (inline, breakdown coords — see header for the
  //    chair/bench 0.15 m plan overlap, pre-viz verdict pending).
  // Wooden bench [4.8, -12.2], long axis north-south, sitter faces WEST.
  const bangku_warung = new THREE.Group();
  bangku_warung.name = "bangku_warung";
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 1.8), sigMat("#8a6a45"));
  benchSeat.position.set(4.8, 0.45, -12.2);
  bangku_warung.add(benchSeat);
  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.5, 1.8), sigMat("#8a6a45"));
  benchBack.position.set(5.0, 0.75, -12.2);
  benchBack.rotation.z = -0.1;
  bangku_warung.add(benchBack);
  for (const bz of [-12.9, -11.5]) {
    const bLeg = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.08), sigMat("#6a4a2a"));
    bLeg.position.set(4.8, 0.225, bz);
    bangku_warung.add(bLeg);
  }
  root.add(bangku_warung);
  defineHeroProp("bangku_warung", {
    kind: "bench",
    shape: "wooden lincak bench, long axis north-south, sitter faces west",
    colorHex: "#8a6a45",
    heightM: 0.8,
  });
  // [CUT Fase 2] the blue plastic chair [4.0, -8.0] is REMOVED: it
  // overlapped the bench's south edge by 0.15 m in plan and
  // qa_prop_readability proved it never reads in any still frame
  // ([PROP_NEVER_VISIBLE], best 0 px) — dead dressing no shot uses.
  // Chicken coop [6.5, -6.8] (kandang_ayam): slatted wooden box + shed
  // roof + dark doorway on the WEST face (the chicken enters from the lot).
  const kandang_ayam = new THREE.Group();
  kandang_ayam.name = "kandang_ayam";
  const coopBase = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.7, 0.9), sigMat("#8a6a45"));
  coopBase.position.set(KANDANG_POS[0], 0.35, KANDANG_POS[2]);
  kandang_ayam.add(coopBase);
  const coopRoof = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 1.1), sigMat("#9e593d"));
  coopRoof.position.set(KANDANG_POS[0], 0.78, KANDANG_POS[2]);
  coopRoof.rotation.z = 0.12;
  kandang_ayam.add(coopRoof);
  const coopDoor = new THREE.Mesh(
    new THREE.PlaneGeometry(0.35, 0.45),
    new THREE.MeshStandardMaterial({ color: "#241a12", roughness: 0.95 }),
  );
  coopDoor.position.set(KANDANG_POS[0] - 0.56, 0.32, KANDANG_POS[2]);
  coopDoor.rotation.y = -Math.PI / 2; // faces WEST
  kandang_ayam.add(coopDoor);
  for (const sy of [0.18, 0.52]) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.9), sigMat("#6a4a2a"));
    slat.position.set(KANDANG_POS[0] - 0.56, sy, KANDANG_POS[2]);
    kandang_ayam.add(slat);
  }
  root.add(kandang_ayam);
  defineHeroProp("kandang_ayam", {
    kind: "coop",
    shape: "slatted wooden coop + shed roof + west doorway",
    colorHex: "#8a6a45",
    heightM: 1.1,
  });

  // 8. The same cat (west road edge [-1.5, -14]) + the same pothole
  //    (road centre-east [0.5, -16]) — the routine made visible.
  const kucing = createKampungCat({ key: "ipt_kucing", furCol: "#c47131" });
  kucing.group.position.set(KUCING_POS[0], 0, KUCING_POS[2]);
  kucing.group.rotation.y = Math.PI / 2; // faces EAST (road / cameras)
  root.add(kucing.group);
  const lubang = new THREE.Group();
  lubang.name = "lubang_jalan";
  const holeOuter = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 20),
    new THREE.MeshStandardMaterial({ color: "#4a4642", roughness: 0.95 }),
  );
  holeOuter.rotation.x = -Math.PI / 2;
  holeOuter.scale.set(1, 0.72, 1);
  holeOuter.position.set(LUBANG_POS[0], 0.012, LUBANG_POS[2]);
  lubang.add(holeOuter);
  const holeInner = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 16),
    new THREE.MeshStandardMaterial({ color: "#2a2724", roughness: 1 }),
  );
  holeInner.rotation.x = -Math.PI / 2;
  holeInner.scale.set(1, 0.72, 1);
  holeInner.position.set(LUBANG_POS[0], 0.016, LUBANG_POS[2]);
  lubang.add(holeInner);
  root.add(lubang);

  // Clothesline on the west side [-4.5, -14] (jemuran_warga): bamboo
  // poles + line spanning north-south (parallel to the street).
  const jemuran = createLaundryLine({ span: 2.6, height: 1.95 });
  jemuran.position.set(-4.5, 0, -14);
  jemuran.rotation.y = Math.PI / 2;
  root.add(jemuran);

  // 9. Mbak Rini's motorbike (verified builder createMotorbikeRig,
  //    L-MUS-012) — red body, blue seat. Positioned per-frame from
  //    story.ts (mbakRiniMotorPosAt); hidden until f657 (she approaches
  //    from the north off-screen before S8).
  const motoRini = createMotorbikeRig({
    key: "ipt_moto_rini",
    bodyCol: "#c43e2d",
    seatCol: "#26282e",
    plateText: "B 4712 KPG",
  });
  motoRini.group.position.set(...MOTOR_RINI_HOME);
  motoRini.group.visible = false;
  root.add(motoRini.group);

  // 10. The chicken (inline sculpt — no chicken builder in src/core):
  //     cream hen, built facing local +Z (head at +z); the story
  //     trajectory (ayamPosAt) supplies yaw. Waddles east to the coop
  //     door during S11, pecks on the lot before that, at the door after.
  const ayamGroup = new THREE.Group();
  ayamGroup.name = "ayam";
  const henMat = sigMat("#e8dcc8", 0.9);
  const henWingMat = sigMat("#a8763e", 0.9);
  const henBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 12), henMat);
  henBody.scale.set(1, 0.9, 1.3);
  henBody.position.set(0, 0.22, 0);
  ayamGroup.add(henBody);
  for (const sx of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), henWingMat);
    wing.scale.set(0.4, 1, 1.4);
    wing.position.set(sx * 0.14, 0.22, -0.02);
    ayamGroup.add(wing);
  }
  const henTail = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 8), henWingMat);
  henTail.position.set(0, 0.32, -0.22);
  henTail.rotation.x = -0.9;
  ayamGroup.add(henTail);
  const henHeadGrp = new THREE.Group();
  henHeadGrp.position.set(0, 0.38, 0.16);
  const henHead = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), henMat);
  henHeadGrp.add(henHead);
  const henBeak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 8), sigMat("#d4a017", 0.6));
  henBeak.rotation.x = Math.PI / 2;
  henBeak.position.set(0, -0.01, 0.11);
  henHeadGrp.add(henBeak);
  const henComb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.05, 0.07), sigMat("#c0392b", 0.7));
  henComb.position.set(0, 0.09, 0.01);
  henHeadGrp.add(henComb);
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 6), sigMat("#1a1a1a", 0.4));
    eye.position.set(sx * 0.07, 0.02, 0.06);
    henHeadGrp.add(eye);
  }
  ayamGroup.add(henHeadGrp);
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), sigMat("#d4a017", 0.6));
    leg.position.set(sx * 0.05, 0.07, 0);
    ayamGroup.add(leg);
  }
  ayamGroup.position.set(AYAM_POS[0], 0, AYAM_POS[2]);
  ayamGroup.rotation.y = Math.PI / 2;
  root.add(ayamGroup);
  defineHeroProp("ayam", {
    kind: "chicken",
    shape: "cream hen with red comb, yellow beak, brown tail, yellow legs",
    colorHex: "#e8dcc8",
    heightM: 0.5,
  });

  // 11. Isolated 3D Alarm Familiaritas cutaway chamber (z = 140) —
  //     a NEW diorama (L152-L156): warm green backdrop panel + warm
  //     hanging lamp + wall bell + FAMILIAR / INGATAN lamps + a sliding
  //     drawer that opens EMPTY. Slice framing per shot (L043): the
  //     cameras look at the rig centre ~1.5 m, radius ~5.0, fov 48.
  const cutawayGroup = new THREE.Group();
  cutawayGroup.name = "rig_alarm_familiaritas";
  cutawayGroup.position.set(...CUTAWAY_ORIGIN);
  // Floor (interior_floor surface, x -8..8, z 132..148).
  const cutFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshStandardMaterial({ color: "#5a4232", roughness: 0.9 }),
  );
  cutFloor.rotation.x = -Math.PI / 2;
  cutFloor.position.set(0, 0, 0);
  cutawayGroup.add(cutFloor);
  // Backdrop: darker outer panel + warm green main panel (both face +z,
  // toward the cutaway cameras at z ~144).
  const cutBackOuter = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 4.4),
    new THREE.MeshStandardMaterial({ color: "#2a4230", roughness: 0.92 }),
  );
  cutBackOuter.position.set(0, 1.8, -0.75);
  cutawayGroup.add(cutBackOuter);
  const backPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 3.8),
    new THREE.MeshStandardMaterial({ color: "#35523a", roughness: 0.9 }),
  );
  backPanel.position.set(0, 1.8, -0.65);
  cutawayGroup.add(backPanel);
  // Warm hanging lamp (cord + shade + bulb + real point light).
  const cutLampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6), sigMat("#1d2229", 0.8));
  cutLampCord.position.set(-1.6, 3.15, 0.2);
  cutawayGroup.add(cutLampCord);
  const cutLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.12, 12), sigMat("#2d5944", 0.4));
  cutLampShade.position.set(-1.6, 2.68, 0.2);
  cutawayGroup.add(cutLampShade);
  const cutLampBulbMat = new THREE.MeshStandardMaterial({ color: "#ffe29a", emissive: "#ffb35c", emissiveIntensity: 2.0, roughness: 0.4 });
  const cutLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), cutLampBulbMat);
  cutLampBulb.position.set(-1.6, 2.6, 0.2);
  cutawayGroup.add(cutLampBulb);
  const cutLampLight = new THREE.PointLight("#ffb35c", 8, 12, 1.4);
  cutLampLight.position.set(-1.6, 2.5, 0.4);
  cutawayGroup.add(cutLampLight);
  // Title label "ALARM FAMILIARITAS" (big, >= 0.5 m, fontSize >= 40).
  const alarmTitleTex = signBoardTex("ipt_alarm_title", ["ALARM FAMILIARITAS"], {
    style: "papan_kayu_cat",
    w: 1024,
    h: 224,
    bg: "#2a4230",
    textCol: "#f2e7ce",
    fontSize: 96,
  });
  alarmTitleTex.repeat.x = 1;
  const alarmTitle = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.48),
    new THREE.MeshStandardMaterial({ map: alarmTitleTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  alarmTitle.position.set(0, 2.95, -0.62);
  cutawayGroup.add(alarmTitle);
  // Wall bell (hangs from a bracket, swings around the hang point).
  const bellBracket = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 0.12), sigMat("#3a2a1a", 0.6));
  bellBracket.position.set(-0.9, 2.32, -0.55);
  cutawayGroup.add(bellBracket);
  const bellGroup = new THREE.Group();
  bellGroup.position.set(-0.9, 2.28, -0.45); // hang point (pivot)
  const bellDome = new THREE.Mesh(new THREE.SphereGeometry(0.26, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), sigMat("#c9a227", 0.35));
  bellDome.position.set(0, -0.1, 0);
  bellDome.rotation.x = Math.PI; // dome opening faces DOWN
  bellGroup.add(bellDome);
  const bellSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.1, 16), sigMat("#c9a227", 0.35));
  bellSkirt.position.set(0, -0.2, 0);
  bellGroup.add(bellSkirt);
  const bellClapper = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), sigMat("#3a2a1a", 0.6));
  bellClapper.position.set(0, -0.3, 0);
  bellGroup.add(bellClapper);
  cutawayGroup.add(bellGroup);
  // FAMILIAR / INGATAN lamps on the panel + their tags.
  const familiarLampMat = new THREE.MeshStandardMaterial({ color: "#3a4a3a", emissive: "#1e2e1e", emissiveIntensity: 0.4, roughness: 0.4 });
  const ingatanLampMat = new THREE.MeshStandardMaterial({ color: "#4a3a3a", emissive: "#2e1e1e", emissiveIntensity: 0.4, roughness: 0.4 });
  const lampMount = (x: number, mat: THREE.MeshStandardMaterial): void => {
    const mount = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.06), sigMat("#3a2a1a", 0.6));
    mount.position.set(x, 2.0, -0.58);
    cutawayGroup.add(mount);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), mat);
    bulb.position.set(x, 2.0, -0.5);
    cutawayGroup.add(bulb);
  };
  lampMount(0.5, familiarLampMat);
  lampMount(1.3, ingatanLampMat);
  const lampTag = (x: number, text: string): void => {
    const tex = signBoardTex(`ipt_tag_${text.toLowerCase()}`, [text], {
      style: "poster_kertas",
      w: 512,
      h: 160,
      bg: "#e8dcc0",
      textCol: "#3a2a1a",
      fontSize: 64,
    });
    tex.repeat.x = 1;
    const tag = new THREE.Mesh(
      new THREE.PlaneGeometry(0.45, 0.14),
      new THREE.MeshStandardMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
    );
    tag.position.set(x, 2.26, -0.6);
    cutawayGroup.add(tag);
  };
  lampTag(0.5, "FAMILIAR");
  lampTag(1.3, "INGATAN");
  // Drawer cabinet + sliding drawer (open-top box, EMPTY inside).
  const drawerCabinet = new THREE.Group();
  drawerCabinet.position.set(0.9, 0, -0.1); // cabinet centre; front faces +z
  const cabBox = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.9, 0.5), sigMat("#4a3423", 0.8));
  cabBox.position.set(0, 0.45, 0);
  drawerCabinet.add(cabBox);
  const cabTop = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.56), sigMat("#6a4a2a", 0.8));
  cabTop.position.set(0, 0.92, 0);
  drawerCabinet.add(cabTop);
  cutawayGroup.add(drawerCabinet);
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(0.9, 0.55, 0.18); // closed: front flush with the cabinet face
  const drawerMat = sigMat("#6a4a2a", 0.8);
  const drawerInnerMat = sigMat("#c8a878", 0.85); // pale empty interior
  const drawerBottom = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.04, 0.4), drawerInnerMat);
  drawerBottom.position.set(0, 0, 0);
  drawerGroup.add(drawerBottom);
  const drawerFront = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.3, 0.04), drawerMat);
  drawerFront.position.set(0, 0.1, 0.22);
  drawerGroup.add(drawerFront);
  const drawerKnob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), sigMat("#c9a227", 0.4));
  drawerKnob.position.set(0, 0.1, 0.26);
  drawerGroup.add(drawerKnob);
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.22, 0.4), drawerInnerMat);
    side.position.set(sx * 0.4, 0.11, 0);
    drawerGroup.add(side);
  }
  const drawerBack = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.22, 0.04), drawerInnerMat);
  drawerBack.position.set(0, 0.11, -0.2);
  drawerGroup.add(drawerBack);
  cutawayGroup.add(drawerGroup);
  // "INGATAN: KOSONG" label above the drawer (S17).
  const ingatanKosongTex = signBoardTex("ipt_ingatan_kosong", ["INGATAN: KOSONG"], {
    style: "poster_kertas",
    w: 1024,
    h: 200,
    bg: "#f2e7ce",
    textCol: "#7a1e1e",
    fontSize: 88,
  });
  ingatanKosongTex.repeat.x = 1;
  const ingatanKosong = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 0.2),
    new THREE.MeshStandardMaterial({ map: ingatanKosongTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  ingatanKosong.position.set(0.9, 1.2, -0.6);
  cutawayGroup.add(ingatanKosong);
  // Caption "Mekanisme masih diperdebatkan" (S18, lower-left of the panel,
  // clear of the cabinet, above the subtitle band).
  const captionTex = signBoardTex("ipt_caption", ["Mekanisme masih", "diperdebatkan"], {
    style: "poster_kertas",
    w: 1024,
    h: 256,
    bg: "#e8dcc0",
    textCol: "#3a2a1a",
    fontSize: 64,
  });
  captionTex.repeat.x = 1;
  const caption = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 0.35),
    new THREE.MeshStandardMaterial({ map: captionTex, side: THREE.FrontSide, transparent: false, opacity: 1, roughness: 0.85 }),
  );
  caption.position.set(-0.9, 0.75, -0.6);
  cutawayGroup.add(caption);
  root.add(cutawayGroup);
  defineHeroProp("rig_alarm_familiaritas", {
    kind: "cutaway_rig",
    shape: "wall bell + FAMILIAR/INGATAN lamps + sliding drawer on warm green panel",
    colorHex: "#4a3423",
    heightM: 3.3,
  });

  // Bright-morning atmosphere: sunlit dust over the road. NO ground mist
  // (the thin early mist is fog density in the profileOverride).
  const atmo = createMoodAtmosphere(
    root,
    { x: [-8, 8], y: [0.4, 4.0], z: [-22, 10] },
    [
      { kind: "sunlit_dust", count: 60, color: "#fff2c8", opacity: 0.55, size: 0.05, speed: 0.25, minY: 0.5, maxY: 3.0 },
    ],
    { minCamDist: 1.8 },
  );

  const CROWD_EXPRS: Expr[] = ["neutral", "smile_closed", "neutral", "smile_closed"];
  const _camRight = new THREE.Vector3();

  // Cutaway mechanism state (L156: the mechanism MUST visibly move).
  // S15 the bell starts swinging; S16 it RINGS + the FAMILIAR lamp lights
  // green + the drawer slides open EMPTY; S17-S18 the drawer stays open
  // and the bell stills.
  // Cutaway rig update — the lab-rig pattern (L152-L156): a rig-level
  // `update(t)` that the main per-frame update drives. The bell swing is
  // written sin-first (`Math.sin(...) * amp`) so the mechanism's
  // amplitude is legible; the envelope (which shot, how far into it)
  // comes from build-scope state the main update sets each frame.
  // S15: bell starts swinging (ramp-in); S16: full ring + FAMILIAR
  // lights green + drawer slides open EMPTY; S17: ring decays, drawer
  // stays open; S18: bell still, lamp stays green, drawer open.
  let alarmShotId = 0;
  let alarmFrame = 0;
  const update = (t: number): void => {
    if (alarmShotId === 15) {
      const u = clamp01((alarmFrame - 1230) / 50);
      bellGroup.rotation.z = Math.sin(t * 2 * Math.PI * 1.2) * 0.1 * u;
      familiarLampMat.emissive.set("#1e2e1e");
      familiarLampMat.emissiveIntensity = 0.4;
      drawerGroup.position.z = 0.18;
    } else if (alarmShotId === 16) {
      bellGroup.rotation.z = Math.sin(t * 2 * Math.PI * 2.5) * 0.22;
      familiarLampMat.emissive.set("#39d353");
      familiarLampMat.emissiveIntensity = 2.2;
      const u = clamp01((alarmFrame - 1280) / 170);
      const s = u * u * (3 - 2 * u);
      drawerGroup.position.z = 0.18 + s * 0.45;
    } else if (alarmShotId === 17) {
      const u = clamp01((alarmFrame - 1450) / 20);
      bellGroup.rotation.z = Math.sin(t * 2 * Math.PI * 2.5) * 0.22 * (1 - u);
      familiarLampMat.emissive.set("#39d353");
      familiarLampMat.emissiveIntensity = 2.2;
      drawerGroup.position.z = 0.63;
    } else if (alarmShotId === 18) {
      bellGroup.rotation.z = 0;
      familiarLampMat.emissive.set("#39d353");
      familiarLampMat.emissiveIntensity = 2.2;
      drawerGroup.position.z = 0.63;
    } else {
      bellGroup.rotation.z = 0;
      familiarLampMat.emissive.set("#1e2e1e");
      familiarLampMat.emissiveIntensity = 0.4;
      drawerGroup.position.z = 0.18;
    }
    void ingatanLampMat; // INGATAN stays dark in every block (no memory to show).
  };

  const updateScene = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const isCutaway = shotId >= 15 && shotId <= 18;
    const light: LightKey = isCutaway ? "indoor" : "day";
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

    // Bright morning: north-east sun (az 35 / el 32), crisp shadows,
    // warm golden_warm look on a morning base. Cutaway profile: the
    // chamber's own warm lamps (fog 0.002, gentle bloom). Mist beats
    // (S2-S14, the rewind) get a denser fog than the clear late-morning
    // beats. Sun az/el match the visible sky-glow disc (11.5, 13, -16).
    const isMist = beat.mood.weather === "mist";
    const mood = synthesizeMoodRecipe(beat.mood);
    const profileOverride = isCutaway
      ? { ...mood.profile, fog: { ...mood.profile.fog, density: 0.002 }, post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 } }
      : {
          ...mood.profile,
          envIntensity: 0.5,
          fog: { ...mood.profile.fog, density: isMist ? 0.007 : 0.004, color: "#c8d8e8" },
          sun: { ...mood.profile.sun, color: "#fff2d8", intensity: 1.25 },
          hemi: { ...mood.profile.hemi, skyColor: "#a8c8e8", intensity: 0.55 },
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
      sunEl: 32,
      godRaysOpacity: 0.16,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: 0.1,
      hideClouds: false,
    });

    alarmShotId = shotId;
    alarmFrame = f;
    update(t);
    atmo.update(t, cam.position);
    kucing.update(t);

    // Motor position (deterministic, from story.ts). Hidden until f657:
    // before S8 she approaches from the north off-screen.
    const mSiti = mbakRiniMotorPosAt(f);
    motoRini.group.visible = f >= 657;
    motoRini.group.position.set(mSiti.x, mSiti.bumpY, mSiti.z);
    motoRini.group.rotation.y = mSiti.yaw;
    motoRini.setDistance(mSiti.odemeters, mSiti.steer);
    motoRini.setKickstand?.(mSiti.kickDown01);
    motoRini.setLampOn(false);

    // The chicken: pecks on the lot, waddles east to the coop door during
    // S11, at the door (hidden) after f1011.
    const aPos = ayamPosAt(f);
    ayamGroup.position.set(aPos.x, 0, aPos.z);
    ayamGroup.rotation.y = aPos.yaw;
    ayamGroup.visible = f < 1011;
    if (f >= 874 && f < 1011) {
      const wob = Math.sin(t * 6);
      ayamGroup.rotation.z = wob * 0.06;
      ayamGroup.position.y = Math.abs(wob) * 0.02;
      henHeadGrp.rotation.x = 0;
    } else if (f < 874) {
      ayamGroup.rotation.z = 0;
      ayamGroup.position.y = 0;
      henHeadGrp.rotation.x = 0.15 + 0.35 * Math.max(0, Math.sin(t * 2.2)); // pecking
    }

    // The same cat crosses the road in the background of S22 (visual
    // rhyme of the routine): west edge -> east across the road.
    if (shotId === 22) {
      const u22 = clamp01((f - 1917) / 32);
      kucing.group.position.set(-1.5 + u22 * 2.0, 0, -14);
    } else {
      kucing.group.position.set(KUCING_POS[0], 0, KUCING_POS[2]);
    }

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt —
    // VO shots get no mouth movement because lipSyncAt returns "dash"
    // for words tagged to another speaker; wiring a silent appearance
    // is safe AND required by the lip-sync gate).
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipMbakRini = lipSyncAt(t, WORDS, "mbak_rini");
    const lipPakUdin = lipSyncAt(t, WORDS, "pak_udin");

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
        mode?: "walk" | "run" | "stand" | "sit" | "kneel" | "ride_moto";
        y?: number;
        groundY?: number;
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
      const y = opts.y ?? 0;
      const groundY = opts.groundY ?? 0;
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
              mode: opts.mode === "kneel" ? "stand" : (opts.mode ?? "stand"),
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
            // [FIX R2 L-MUS-028] forward `mode`: the old branch dropped it,
            // so a side-facing rider was drawn WALKING (swing arms, stride
            // legs) instead of riding — bodySide's ride_moto legs + grip
            // hands (both wrists to canvas edge 585) only engage with
            // mode ride_moto. Same latent gap exists in the other
            // episodes' makeHero copies (template-wide); fixed here only.
            bodySide(p, outfit, {
              expr,
              blink,
              mouthOverride: mouth,
              // SideOpts has no sit/kneel: map them to stand like the
              // back branch maps kneel (a seated side profile would draw
              // standing legs otherwise — same latent trap as the mode).
              mode: opts.mode === "kneel" || opts.mode === "sit" ? "stand" : (opts.mode ?? "walk"),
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
            });
          }
        },
      };
    };

    // Pose+expr arcs per shot. `sw` = switch time (mid-shot, <= 2.2 s holds).
    const sw = (frac = 0.55): number => shotLenSec * frac;
    // Rider on a motorbike rig: the rig's getRiderWorldPos gives the seat
    // position (local (0, 0.14, -0.24) -> world, honouring the bike yaw).
    const riderPos = (rig: ReturnType<typeof createMotorbikeRig>): V3 => {
      const wp = rig.getRiderWorldPos();
      return [wp[0], wp[1] + 0.02, wp[2]];
    };
    // Standing crowd: closed mouths only — VO / background beats.
    const standingCrowd = (spots: V3[], facing: "front" | "back" = "front"): ActorPlace[] => {
      const specs = spots.map((c, i) => ({
        id: `w${i + 1}`,
        x: c[0],
        z: c[2],
        facing,
        armPose: "two_hand_hold" as ArmPose,
        expr: CROWD_EXPRS[i % CROWD_EXPRS.length],
        prop: null,
      }));
      return createVillageCrowd(specs, t, lightAngle, FPS, {
        avoidOutfits: HERO_OUTFITS,
        excludeKeys: ["peci_plaid_sarung"],
      });
    };

    if (!isCutaway) {
      if (shotId === 1) {
        // Cold open: Pak RT FROZEN at the warung door, hand on the frame,
        // staring east at the door. One frozen pose the whole shot.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.3,
          }),
        );
      }

      if (shotId === 2 || shotId === 3 || shotId === 4) {
        // Rewind walk: Pak RT walks SOUTH on the road east side from the
        // gate toward the warung (TRUE walk pos, L023). Mouth closed —
        // narrator VO.
        const m = pakRTWalkPosAt(f);
        actors.push(
          makeHero("pak_rt", m.x, m.z, OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            facing: "front",
            mode: "walk",
            look: 0,
          }),
        );
      }

      if (shotId === 5) {
        // STOPS mid-step at the door, turns his head, looks around.
        actors.push(
          makeHero("pak_rt", PAK_RT_STOP[0], PAK_RT_STOP[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.5), pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 6) {
        // Tight CU: his face LIGHTS UP (realization -> grin); he raises
        // one finger. Narrator VO — mouth closed.
        actors.push(
          makeHero("pak_rt", PAK_RT_STOP[0], PAK_RT_STOP[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 7) {
        // POINTS north up the road: "Mbak Rini bakal jatuh dari motor!"
        actors.push(
          makeHero("pak_rt", PAK_RT_STOP[0], PAK_RT_STOP[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "grin" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "excited" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 8) {
        // Mbak Rini rides SOUTH past the warung, steady, SEATED on the bike
        // (ride_moto, head ~1.1 m — NOT the 1.48 m standing head). Pak RT
        // keeps pointing at the roadside (he is in frame at the edge as
        // she passes). Narrator VO — both mouths closed.
        // [FIX R2 L-MUS-028] facing "side", NOT "front": the S8 camera
        // tracks from the WEST, so the bike is in PROFILE to the lens
        // (front fairing screen-right) while a front-drawn rider keeps
        // symmetric hands at +-148 px — but the 3D grips both project
        // to the screen-right of the seat, so both hands hung in mid-air
        // (R1 fail, "no-hands freestyle"). In side view both wrists go
        // to the canvas front edge (585, 503) = the handlebar, and the
        // feet plant forward on the footboard. Torso reads the JACKET
        // (mustard) in side view — bodySide has no dress branch — vs the
        // cream dress standing in S21/S22; that is the system's
        // side-view behaviour for every dress outfit, and the mustard
        // matches the outfit brief's jacket.
        const rp = riderPos(motoRini);
        actors.push(
          makeHero("mbak_rini", rp[0], rp[2], OUTFIT_MBAK_RINI, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            lip: lipMbakRini,
            facing: "side",
            mode: "ride_moto",
            look: 0.2,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_STOP[0], PAK_RT_STOP[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "excited" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 9) {
        // The TRIP: Pak RT stumbles over the curb and lands SEATED on the
        // road edge (mode "sit" — head ~1.24 m, DOF focus y 1.0), arms
        // windmilling, then pained. Narrator VO — mouth closed.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "pained" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            mode: "sit",
            look: 0.2,
          }),
        );
      }

      if (shotId === 10) {
        // Recovered, standing, POINTS south-east at the chicken on the lot.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "grin" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "excited" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 12) {
        // OPSI A — the dukun beat is at the GATE (scene pos_satpam):
        // Pak Udin spreads the rumor at the portal, Pak RT stands
        // 1.3 m west of him, the crowd gathers at the gate behind them.
        actors.push(
          makeHero("pak_udin", PAK_UDIN_GATE[0], PAK_UDIN_GATE[2], OUTFIT_PAK_UDIN, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakUdin,
            look: 0.2,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_GATE[0], PAK_RT_GATE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
        actors.push(...standingCrowd(CROWD_GATE_POS, "front"));
      }

      if (shotId === 13) {
        // OPSI A — Pak RT declares at the SKY at the gate, both arms
        // up, low angle from the east; the crowd stands at the gate
        // behind him, mouths closed.
        actors.push(
          makeHero("pak_rt", PAK_RT_GATE[0], PAK_RT_GATE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
        actors.push(...standingCrowd(CROWD_GATE_POS, "front"));
      }

      if (shotId === 14) {
        // OPSI A — Wide at the gate: the crowd looks UP at a bright
        // clear sky — no cloud, no rain; Pak RT lowers his arms. Backs
        // to camera (they face the sky north of them), mouths closed.
        actors.push(
          makeHero("pak_rt", PAK_RT_GATE[0], PAK_RT_GATE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0,
          }),
        );
        actors.push(...standingCrowd(CROWD_GATE_POS, "back"));
      }

      if (shotId === 19) {
        // Back to the street, LATE MORNING: Pak RT at the door again,
        // calm and certain; the crowd has gone.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 20) {
        // Tight CU after the [beat 0.4]: "Bilang kalimat yang sama."
        // Small certain smile.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "smug" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 21 || shotId === 22) {
        // BESOK PAGI: SAME door, SAME freeze as S1 — Pak RT frozen at
        // the door; Mbak Rini foreground-left laughing, 1.0 m lateral
        // from him (never on his camera axis, L045). The speaker may
        // laugh — lip-sync + laugh expr on Mbak Rini only.
        actors.push(
          makeHero("mbak_rini", MBAK_RINI_BASE[0], MBAK_RINI_BASE[2], OUTFIT_MBAK_RINI, {
            steps: [
              { afterSec: 0, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
              { afterSec: 1.0, pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipMbakRini,
            look: 0.2,
          }),
        );
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.3,
          }),
        );
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
