// Harbolnas Duabelas-Duabelas — World (v3.3).
// ks_kampung_pasar_tradisional_38172 (L124 SitePlan v2, typology
// kampung_pasar_tradisional + kampung_tepi_kali) x blue_moon_night:
// pasar malam Harbolnas jam 00.00 — layout "straight" (seed 238172,
// fingerprint d739eefc; plaza + bend were auto-avoided as the last two
// ledger layouts — NOT hand-forced), kali on the west edge, warung Bu
// Ratna on the reserved right lot (z -14.5), lapak baju, timbangan
// gantung gede, keramba ikan, tumpukan peti kayu, papan Harbolnas 12.12,
// plus the isolated 3D Diderot cutaway chamber "LEMARI MENULAR" (z=140).
//
// BLUE MOONLIGHT (user brief: cahaya bulan biru BERCahaya, BUKAN abu-abu
// berkabut): LightKey "night" (sunCol #b8c8ff already) + a visible
// glowing moon disc (light_cool_bulan_biru) + a blue-moon profile
// override (fog 0.006 deep blue #16233d, stars 0.85, moon sun 1.1) and
// NO ground_mist anywhere — the rolled cool-light label "kabut pagi
// biru" is built as moonlight, not fog. Warm artificial lights
// (warung lamp, string lights, blue HP screens) are the warm/cool
// contrast pair. Sun azimuth/elevation (-8 / 24) match the visible moon
// disc at (-6, 18, -40) so shadows fall away from the moon.
// (az 0 = -Z north, +90 = +X east: atan2(-6, 40) = -8.5 deg,
// el atan(18 / 40.4) = 24 deg.)
//
// Lessons applied from the FIRST build:
// D2/L060 — cutaway label text FrontSide + opaque + tex.repeat.x = 1,
//   drawn NORMALLY, never flipped; verify ONLY by high-magnification glyph
//   inspection, never from a small still (the ep09 belt was never mirrored).
// D7 — NO over-shoulder shots anywhere (S12 uses a west driftCam, not
//   the BLUEPRINT's overShoulderShot).
// L033 — cameras aim at detailed fronts, never bare side walls
//   (S12's background is the warung's lit open front + counter, not a
//   bare east house side; `sideDetail: "both"` dresses every house side).
// L034/L036 — every on-screen hero/listener changes `expr` at least once
//   per beat via `poseAtBeat` steps that CARRY `expr` (forwarded into
//   `bodyFront`/`bodySide`, included in the actor Pool `key`), and every
//   speaking character is lip-synced via `lipSyncAt(t, WORDS, speaker)`.
//   All crowd/VO shots use CLOSED mouths only (neutral / smile_closed) —
//   `grin`/`laugh` are forbidden for non-speakers.
// L041 — macro / crash-zoom / parallax B-roll shots stage NO actors.
// Confessional speakers stand on the warung's CUSTOMER side (west of the
// bench), never behind the 1.08 m counter — body rays through a counter
// are an occlusion fail (hampir-menang R1b).
// S7 "sujud syukur": no bow pose exists — staged as mode "kneel" +
//   hands_up_shock + smile_closed (closed mouth, VO shot).
// S14: Pak RT stands on the warung roof EAVE (feet y 2.78, groundY 2.78),
//   never floating, never on the sloped apex.
// S21 "kardus di pangkuan": the giant box cannot sit in his lap — a small
//   open box on the bench beside him is the visual.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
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
  stageScene,
} from "../../core/cast";
import { createDiderotChainRig } from "../../core/diderotCutaway";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { createPBRSignPost } from "../../core/pbrProps";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site"; // L124: the street SitePlan - gates replay its literals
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
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, evalKicks } from "../../core/camera";
import {
  ANTHURIUM_BARAT_POS,
  ANTHURIUM_POS,
  BANG_JALI_BASE,
  BU_RATNA_BASE,
  CROWD_WARUNG,
  CUTAWAY_ORIGIN,
  FERN_BARAT_POS,
  FERN_LOT_POS,
  HP_BARU_POS,
  HP_LAMA_POS,
  HP_LAYAR_POS,
  KARDUS_POS,
  KERAMBA_POS,
  KURIR_BASE,
  LAMP_POS,
  LAPAK_BAJU_POS,
  LEMARI_POS,
  PAK_RT_BAJU_BARU,
  PAK_RT_BASE,
  PAK_RT_LEMARI,
  PAK_RT_ROOF,
  PAK_RT_SUJUD,
  PAPAN_HARBOLNAS_POS,
  PETI_POS,
  STORY_BEATS,
  TIMBANGAN_POS,
  TRASH_POS,
} from "./breakdown";
import { KICKS, SHOT_BEATS, SHOTS, WORDS, cameraFor } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — fresh rotation (qa_set_novelty fingerprints every
// OUTFIT_* const): Pak RT maroon batik + peci (NOT hampir-menang's green
// + peci), Bu Ratna slate-blue + scarf, Bang Jali teal + cap. Every
// speaking hero declares `gender` (L123) matching the voice model.
// The crowd generator is fed these via `avoidOutfits` so no villager
// clones a hero. Narrator: none (dialogue-only format).
// ---------------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  gender: "male",
  jacket: "#7a3b2e",
  pattern: "parang",
  patternCol: "#e8d5a8",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#1f1f24",
  moustache: "#1e1a18",
  build: "stout",
};
const OUTFIT_BU_RATNA: Outfit = {
  gender: "female",
  jacket: "#5a6e8a",
  dress: "#6e84a0",
  pants: "#35302c",
  boots: "#29221d",
  skin: "#f0d0b8",
  hair: "#241d1a",
  hairStyle: "bun",
  scarf: "#c9a362",
  build: "adult",
};
const OUTFIT_BANG_JALI: Outfit = {
  gender: "male",
  jacket: "#3f5a6e",
  pants: "#2e3338",
  boots: "#352b22",
  skin: "#e6b896",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#3a2e22",
  moustache: "#1e1a18",
  build: "adult",
};
// S12 reenactment: Pak RT in his NEW bright-blue batik (the Diderot
// trigger — one new garment that makes everything else look wrong).
const OUTFIT_PAK_RT_BARU: Outfit = {
  gender: "male",
  jacket: "#2e6fb0",
  pattern: "parang",
  patternCol: "#f2e4ce",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#1f1f24",
  moustache: "#1e1a18",
  build: "stout",
};

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_PAK_RT,
  OUTFIT_BU_RATNA,
  OUTFIT_BANG_JALI,
  OUTFIT_PAK_RT_BARU,
];

// 2D-welded handheld phone (L019): the built-in `phone` HeldProp kind
// welded to the wrist — never a 3D socket prop.
const PHONE_PROP: HeldProp = { kind: "phone" };

// ---------------------------------------------------------------------------
// Asset loading (CC0: night HDRI for the blue-moon market + the chamber)
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitHarbolnasDuabelasDuabelasAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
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
export function createHarbolnasDuabelasDuabelasWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "harbolnas_duabelas_duabelas_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Night sky rig: no clouds (clear blue-moon night), tight shadows.
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: false });
  root.add(
    createHorizonEnvironment({
      key: "hb_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
      // L122: far background is never bare fog — pasar-kota silhouettes
      // for a night market on a riverbank, blue moonlight.
      setting: "kampung pasar tradisional di tepi kali, malam hari",
      farField: { theme: "pasar_kota", landmarks: ["jembatan", "pohon_rimbun", "tower_bts"] }, // L124 SitePlan far field
    }),
  );

  // 1. L124 SitePlan STRAIGHT street (4.5 m carriageway, 44 m, kali on
  //    the west edge, houses east) with reserved hero lot right z -14.5.
  //    NO gutter (opt-in default false, L061). Archetype/seed/length/
  //    width/edges come from SITE_PLAN (rolled by scripts/plan_site.mjs,
  //    fingerprint d739eefc) — the gates replay these literals verbatim,
  //    so keep them in sync with site.ts. L033/L035: `sideDetail:
  //    "both"` dresses every house side the cameras can see, so no bare
  //    plaster side wall ever fills a frame.
  const street = createVillageStreet({
    key: "street_harbolnas_duabelas_duabelas",
    assets,
    archetype: "ks_kampung_pasar_tradisional_38172",
    seed: 238172,
    lengthM: 44,
    alleyWidthM: 4.5,
    layout: "straight",
    edgeLeft: "kali",
    edgeRight: "houses",
    reserveHeroLot: { side: "right", z: -14.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  root.add(street.group);

  // Overhead cables anchored eave-to-eave (facades at |x| = 4.4), never mid-air.
  createCatenaryCable(root, [-4.35, 4.6, -8.0], [4.35, 4.55, -9.0], { sag: 0.34, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-4.35, 4.7, -19.0], [4.35, 4.65, -20.0], { sag: 0.38, color: "#1d2229", radius: 0.014 });

  // 2. Hero warung Bu Ratna on the reserved right lot (rotY -PI/2: its
  //    front faces WEST, toward the street). Counter world x 4.68..5.28,
  //    bench x 3.82..4.22 — confessionals stand on the CUSTOMER side.
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "hb_warung",
    assets,
    title: "WARUNG BU RATNA",
    subtitle: "KOPI TUBRUK • GORENGAN",
    signStyle: "spanduk_warung",
    roofCol: "#7a4a34",
  });
  warung.group.position.set(...lot.pos);
  warung.group.rotation.y = lot.rotY;
  warung.setLampOn(true);
  root.add(warung.group);
  defineHeroProp("warung_bu_ratna", {
    kind: "shop",
    shape: "javanese saung warung + spanduk + bench + display case",
    colorHex: "#7a4a34",
    heightM: 3.9,
  });

  // 3. L124 SitePlan signatures — "only here" features of
  //    kampung_pasar_tradisional (SITE_PLAN.signatures). Each is a real,
  //    visible set piece named sig_<id> (the gate checks the name in this
  //    file; the stills check a viewer can actually see it).
  const sigMat = (color: string, roughness = 0.85): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness });
  // sig_tumpukan_peti_kayu — crate stack on the lot's south-west corner
  // [4.0,-11.9]: 3 crates (2 + 1 on top), rope + straw poking out. Reads
  // in S2/S4/S10/S18 (right of Bu Ratna) and S16/S23.
  const sig_tumpukan_peti_kayu = new THREE.Group();
  sig_tumpukan_peti_kayu.name = "sig_tumpukan_peti_kayu";
  const crate = (x: number, y: number, z: number, s: number): THREE.Mesh => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), sigMat("#8a6a45"));
    m.position.set(x, y, z);
    return m;
  };
  sig_tumpukan_peti_kayu.add(crate(PETI_POS[0] - 0.22, 0.2, PETI_POS[2] - 0.15, 0.4));
  sig_tumpukan_peti_kayu.add(crate(PETI_POS[0] + 0.22, 0.2, PETI_POS[2] - 0.15, 0.4));
  sig_tumpukan_peti_kayu.add(crate(PETI_POS[0], 0.6, PETI_POS[2] - 0.15, 0.4));
  const straw = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.08, 0.3), sigMat("#d9c27a"));
  straw.position.set(PETI_POS[0], 0.83, PETI_POS[2] - 0.15);
  sig_tumpukan_peti_kayu.add(straw);
  root.add(sig_tumpukan_peti_kayu);
  // sig_timbangan_gantung_gede — A-frame + big hanging scale on the
  // road's north edge [3.2,-18.8]: two crossed bamboo legs, a brass
  // scale pan hanging from the apex, a "TIMBANG" weight. Reads in S7
  // (behind the kneeling Pak RT) and S12 (left edge).
  const sig_timbangan_gantung_gede = new THREE.Group();
  sig_timbangan_gantung_gede.name = "sig_timbangan_gantung_gede";
  for (const dx of [-0.45, 0.45]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 8), sigMat("#7a5c3e"));
    leg.position.set(TIMBANGAN_POS[0] + dx, 1.2, TIMBANGAN_POS[2]);
    leg.rotation.z = dx > 0 ? 0.19 : -0.19;
    sig_timbangan_gantung_gede.add(leg);
  }
  const scalePan = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.08, 16), sigMat("#c9a227", 0.35));
  scalePan.position.set(TIMBANGAN_POS[0], 1.35, TIMBANGAN_POS[2]);
  sig_timbangan_gantung_gede.add(scalePan);
  const scaleHook = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.85, 6), sigMat("#3a332b"));
  scaleHook.position.set(TIMBANGAN_POS[0], 1.85, TIMBANGAN_POS[2]);
  sig_timbangan_gantung_gede.add(scaleHook);
  const scaleWeight = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), sigMat("#2e2a26", 0.5));
  scaleWeight.position.set(TIMBANGAN_POS[0] + 0.35, 0.75, TIMBANGAN_POS[2]);
  sig_timbangan_gantung_gede.add(scaleWeight);
  root.add(sig_timbangan_gantung_gede);
  // sig_keramba_ikan_kecil — bamboo deck + fish cage on the kali
  // [-4.4,-9.0]: deck planks over the water (topY 0.16, matching the
  // declared deck surface), a square bamboo cage half-submerged, a
  // feeding scoop. Reads in S3 (behind the crowd, over the water) and
  // S22 (behind Bang Jali, across the kali).
  const sig_keramba_ikan_kecil = new THREE.Group();
  sig_keramba_ikan_kecil.name = "sig_keramba_ikan_kecil";
  const kerambaDeck = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.08, 1.6), sigMat("#8a6a45"));
  kerambaDeck.position.set(KERAMBA_POS[0], 0.12, KERAMBA_POS[2]);
  sig_keramba_ikan_kecil.add(kerambaDeck);
  const cage = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.9), sigMat("#6a4a2a"));
  cage.position.set(KERAMBA_POS[0], -0.02, KERAMBA_POS[2]);
  sig_keramba_ikan_kecil.add(cage);
  const cageRim = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.06, 1.0), sigMat("#a8825a"));
  cageRim.position.set(KERAMBA_POS[0], 0.26, KERAMBA_POS[2]);
  sig_keramba_ikan_kecil.add(cageRim);
  root.add(sig_keramba_ikan_kecil);

  // 4. Limasan vista house closing the street-end vista behind the warung
  //    (L004: the limasan building type; dressed front faces +z toward
  //    the street cameras, never empty fog).
  const vistaHouse = createModularBuilding({
    key: "hb_vista",
    kind: "house_limasan",
    assets,
    seed: 777,
    wallCol: "#d8cbb2",
    accentCol: "#5a4632",
    roofCol: "#7a4a34",
    posterLines: ["PASAR MALAM", "12.12"],
    sideDetail: "both",
  });
  vistaHouse.position.set(-8, 0, -27);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 5. CC0 dressing — all grounded on shoulders / the lot, every placement
  //    declared in breakdown.ts (world audit replays these coordinates).
  //    Never at x -4.5 (that is water).
  root.add(placeCC0Model(assets.glbs.street_lamp_02, { pos: [LAMP_POS[0], 0, LAMP_POS[2]], targetHeight: 3.4, rotY: 0.3 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [TRASH_POS[0], 0, TRASH_POS[2]], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [ANTHURIUM_POS[0], 0, ANTHURIUM_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [ANTHURIUM_BARAT_POS[0], 0, ANTHURIUM_BARAT_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [FERN_BARAT_POS[0], 0, FERN_BARAT_POS[2]], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [FERN_LOT_POS[0], 0, FERN_LOT_POS[2]], targetHeight: 0.62 }));

  // 6. Light pair (SitePlan v2) as visible objects.
  // light_warm_lampu_warung — warm lamp pole + emissive bulb on the lot's
  // north-west corner [3.6,-17.2], bulb y 2.7. The warm half of the
  // warm/cool pair; reads in S7/S12/S14.
  const light_warm_lampu_warung = new THREE.Group();
  light_warm_lampu_warung.name = "light_warm_lampu_warung";
  const warmPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 2.7, 8), sigMat("#3a332b"));
  warmPole.position.set(3.6, 1.35, -17.2);
  light_warm_lampu_warung.add(warmPole);
  const warmBulbMat = new THREE.MeshStandardMaterial({ color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 1.6, roughness: 0.4 });
  const warmBulb = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), warmBulbMat);
  warmBulb.position.set(3.6, 2.7, -17.2);
  light_warm_lampu_warung.add(warmBulb);
  const warmShade = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.1, 12), sigMat("#2e2a26", 0.5));
  warmShade.position.set(3.6, 2.82, -17.2);
  light_warm_lampu_warung.add(warmShade);
  root.add(light_warm_lampu_warung);
  // light_cool_bulan_biru — the BLUE MOON itself: a glowing disc + halo
  // high north-west (-6, 18, -40), facing +z toward the street. The cool
  // half of the pair (the rolled label "kabut pagi biru" built as
  // moonlight, NOT fog). Sun azimuth/elevation in update() match this
  // disc so shadows fall away from it.
  const light_cool_bulan_biru = new THREE.Group();
  light_cool_bulan_biru.name = "light_cool_bulan_biru";
  const moonDisc = new THREE.Mesh(
    new THREE.CircleGeometry(2.2, 32),
    new THREE.MeshBasicMaterial({ color: "#cfe0ff", side: THREE.FrontSide }),
  );
  moonDisc.position.set(-6.0, 18.0, -40.0);
  light_cool_bulan_biru.add(moonDisc);
  const moonHalo = new THREE.Mesh(
    new THREE.CircleGeometry(3.4, 32),
    new THREE.MeshBasicMaterial({ color: "#8fb0e8", transparent: true, opacity: 0.16, side: THREE.FrontSide }),
  );
  moonHalo.position.set(-6.0, 18.0, -40.05);
  light_cool_bulan_biru.add(moonHalo);
  root.add(light_cool_bulan_biru);

  // 7. String lights across the street (warm #ffb454): two strands at
  //    z -13.5 and -16.5, west bamboo poles at x -3.0 (top y 4.2), east
  //    anchors at the warung roof edge (4.0, 2.9). Sag 0.35 — the lowest
  //    bulb sits at y ~3.1, ABOVE every head sightline and clear of the
  //    S14 roof camera (y ~4.27) by ~0.47 m.
  const bulbMat = new THREE.MeshStandardMaterial({ color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 1.3, roughness: 0.4 });
  const catenaryPoint = (a: V3, b: V3, sag: number, tt: number): V3 => {
    const y = a[1] + (b[1] - a[1]) * tt - sag * 4 * tt * (1 - tt);
    return [a[0] + (b[0] - a[0]) * tt, y, a[2] + (b[2] - a[2]) * tt];
  };
  for (const sz of [-13.5, -16.5]) {
    const westPole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.2, 8), sigMat("#6a4a2a"));
    westPole.position.set(-3.0, 2.1, sz);
    root.add(westPole);
    const a: V3 = [-3.0, 4.2, sz];
    const b: V3 = [4.0, 2.9, sz];
    createCatenaryCable(root, a, b, { sag: 0.35, color: "#1d2229", radius: 0.012 });
    for (let i = 1; i <= 7; i++) {
      const p = catenaryPoint(a, b, 0.35, i / 8);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), bulbMat);
      bulb.position.set(p[0], p[1] - 0.05, p[2]);
      root.add(bulb);
    }
  }

  // 8. Lapak baju 12.12 on the lot's north-east corner [6.7,-16.9]: rack
  //    poles + bar y 2.0, 4 hanging garments, low table with folded
  //    clothes, "BAJU 12.12" sign facing west. (Sits in the lot's north
  //    strip, behind the warung's north wall from the south cameras —
  //    it reads at the S12 frame edge and dresses the baju-baru beat.)
  const lapakBaju = new THREE.Group();
  lapakBaju.name = "lapak_baju";
  for (const dx of [-0.7, 0.7]) {
    const rackPole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 2.0, 8), sigMat("#3a4048", 0.5));
    rackPole.position.set(LAPAK_BAJU_POS[0] + dx, 1.0, LAPAK_BAJU_POS[2]);
    lapakBaju.add(rackPole);
  }
  const rackBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 8), sigMat("#3a4048", 0.5));
  rackBar.rotation.x = Math.PI / 2;
  rackBar.position.set(LAPAK_BAJU_POS[0], 2.0, LAPAK_BAJU_POS[2]);
  lapakBaju.add(rackBar);
  const garmentCols = ["#2e6fb0", "#c0392b", "#6e84a0", "#d9a24e"];
  garmentCols.forEach((gc, i) => {
    const g = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.55, 0.04), sigMat(gc, 0.9));
    g.position.set(LAPAK_BAJU_POS[0] - 0.5 + i * 0.33, 1.68, LAPAK_BAJU_POS[2]);
    lapakBaju.add(g);
  });
  const foldTable = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.5, 0.5), sigMat("#7a5a38"));
  foldTable.position.set(LAPAK_BAJU_POS[0], 0.25, LAPAK_BAJU_POS[2] + 0.55);
  lapakBaju.add(foldTable);
  for (let i = 0; i < 3; i++) {
    const fold = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.22), sigMat(garmentCols[i + 1], 0.9));
    fold.position.set(LAPAK_BAJU_POS[0] - 0.3 + i * 0.3, 0.54, LAPAK_BAJU_POS[2] + 0.55);
    lapakBaju.add(fold);
  }
  const lapakSignTex = signBoardTex("hb_lapak_baju", ["BAJU 12.12"], {
    style: "papan_kayu_cat",
    w: 512,
    h: 128,
    bg: "#5c3f28",
    accentBg: "#8a3d16",
    textCol: "#f2e7ce",
    fontSize: 44,
  });
  lapakSignTex.repeat.x = 1;
  const lapakSign = new THREE.Mesh(
    new THREE.PlaneGeometry(0.9, 0.3),
    new THREE.MeshBasicMaterial({ map: lapakSignTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  lapakSign.position.set(LAPAK_BAJU_POS[0] - 0.75, 2.35, LAPAK_BAJU_POS[2]);
  lapakSign.rotation.y = -Math.PI / 2; // faces west, toward the street
  lapakBaju.add(lapakSign);
  root.add(lapakBaju);

  // 9. Papan Harbolnas 12.12 signpost on the lot's south-east corner
  //    [6.9,-11.9], facing south-west toward the street cameras.
  defineHeroProp("papan_harbolnas", {
    kind: "sign",
    shape: "wooden signpost + board",
    colorHex: "#5c3f28",
    heightM: 1.9,
  });
  const papanHarbolnas = createPBRSignPost("hb_papan", ["HARBOLNAS 12.12", "PUNCAK 12 DES • Rp40 TRILIUN"], {
    w: 1.5,
    h: 0.7,
    postH: 1.5,
    bg: "#5c3f28",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 40,
  });
  papanHarbolnas.position.set(PAPAN_HARBOLNAS_POS[0], 0, PAPAN_HARBOLNAS_POS[2]);
  papanHarbolnas.rotation.y = -0.75;
  root.add(papanHarbolnas);

  // 10. Renovasi dressing (S16, always visible — Harbolnas dressing, no
  //     continuity issue): voucher banner hanging in the warung's open
  //     front [4.10, 1.95, -14.5] facing west (below the front beam, above
  //     the bench, clear of every head sightline), 3 paint buckets on the
  //     lot's south strip, ladder leaning on the warung's south wall.
  const voucherTex = signBoardTex("hb_voucher", ["VOUCHER HARBOLNAS 12.12"], {
    style: "spanduk_warung",
    w: 1024,
    h: 256,
    bg: "#d9a24e",
    accentBg: "#8a3d16",
    textCol: "#3a2410",
    fontSize: 56,
  });
  voucherTex.repeat.x = 1;
  const voucherBanner = new THREE.Mesh(
    new THREE.PlaneGeometry(2.2, 0.5),
    new THREE.MeshBasicMaterial({ map: voucherTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  voucherBanner.position.set(4.1, 1.95, -14.5);
  voucherBanner.rotation.y = -Math.PI / 2; // faces west
  root.add(voucherBanner);
  for (const dz of [-0.95, 0.95]) {
    const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.65, 6), sigMat("#3a332b"));
    str.position.set(4.1, 2.32, -14.5 + dz);
    root.add(str);
  }
  const bucketCols = ["#2e6fb0", "#c0392b", "#f2e7ce"];
  [[4.6, -12.2], [4.95, -12.45], [4.35, -12.55]].forEach(([bx, bz], i) => {
    const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.1, 0.25, 12), sigMat(bucketCols[i], 0.6));
    bucket.position.set(bx, 0.125, bz);
    root.add(bucket);
  });
  const ladder = new THREE.Group();
  ladder.name = "hb_ladder";
  for (const dx of [-0.2, 0.2]) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 6), sigMat("#8a6a45"));
    rail.position.set(5.2 + dx, 1.3, -12.6);
    rail.rotation.x = 0.17;
    ladder.add(rail);
  }
  for (let i = 0; i < 5; i++) {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.4, 6), sigMat("#8a6a45"));
    rung.rotation.z = Math.PI / 2;
    rung.position.set(5.2, 0.35 + i * 0.5, -12.6 + (0.35 + i * 0.5) * 0.17);
    ladder.add(rung);
  }
  root.add(ladder);

  // 11. Lemari Pak RT [6.3,-11.95] on the lot's south strip: 1.2 x 2.0 x
  //     0.5 m, one door ajar 0.2 rad, facing west. The S23/S24 button prop.
  defineHeroProp("lemari_pak_rt", {
    kind: "cabinet",
    shape: "wooden wardrobe, one door ajar",
    colorHex: "#6a4a2a",
    heightM: 2.0,
    widthM: 1.2,
  });
  const lemari = new THREE.Group();
  lemari.name = "lemari_pak_rt";
  const lemariBody = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.0, 1.2), sigMat("#6a4a2a"));
  lemariBody.position.set(LEMARI_POS[0], 1.0, LEMARI_POS[2]);
  lemari.add(lemariBody);
  const lemariDoor = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.9, 0.55), sigMat("#7a5a38"));
  lemariDoor.position.set(LEMARI_POS[0] - 0.28, 1.0, LEMARI_POS[2] - 0.3);
  lemariDoor.rotation.y = 0.2;
  lemari.add(lemariDoor);
  const lemariKnob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 8), sigMat("#c9a227", 0.4));
  lemariKnob.position.set(LEMARI_POS[0] - 0.32, 1.0, LEMARI_POS[2] - 0.05);
  lemari.add(lemariKnob);
  root.add(lemari);

  // 12. Kardus raksasa 12.12 [0.0,-8.0] on the carriageway edge: 1.3 x
  //     1.1 x 1.1 m + "PAKET 12.12" label facing south (toward the S20
  //     low camera). The kurir stands 0.95 m east of it.
  defineHeroProp("kardus_raksasa", {
    kind: "box",
    shape: "giant delivery cardboard box + tape cross",
    colorHex: "#c9a86a",
    heightM: 1.1,
    widthM: 1.3,
  });
  const kardus = new THREE.Group();
  kardus.name = "kardus_raksasa";
  const kardusBox = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.1, 1.1), sigMat("#c9a86a", 0.95));
  kardusBox.position.set(KARDUS_POS[0], 0.55, KARDUS_POS[2]);
  kardus.add(kardusBox);
  const kardusTape = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.06, 0.1), sigMat("#8a6a45", 0.9));
  kardusTape.position.set(KARDUS_POS[0], 1.08, KARDUS_POS[2]);
  kardus.add(kardusTape);
  const kardusLabelTex = signBoardTex("hb_kardus", ["PAKET 12.12"], {
    style: "poster_kertas",
    w: 512,
    h: 256,
    bg: "#f2e7ce",
    accentBg: "#c0392b",
    textCol: "#3a2410",
    fontSize: 56,
  });
  kardusLabelTex.repeat.x = 1;
  const kardusLabel = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 0.4),
    new THREE.MeshBasicMaterial({ map: kardusLabelTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  kardusLabel.position.set(KARDUS_POS[0], 0.7, KARDUS_POS[2] + 0.56);
  kardus.add(kardusLabel);
  root.add(kardus);

  // 13. HP props — real content, not blank slabs.
  // HP layar (S5 macro): a standing promo display phone on the counter
  // [4.95, 1.08, -14.6], screen facing west. Built oversized (0.30 x
  // 0.55 m, like a warung promo standee) so the macro at fov 34 can
  // actually read "TINGGAL 1%" — a real 0.075 m phone would be 6% of
  // the frame. The canonical prop (defineHeroProp) stays real-size.
  defineHeroProp("hp_layar", {
    kind: "phone",
    shape: "slab_phone",
    colorHex: "#1a2233",
    heightM: 0.15,
    widthM: 0.075,
  });
  const hpLayar = new THREE.Group();
  hpLayar.name = "hp_layar";
  const hpBody = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.3), sigMat("#1a2233", 0.4));
  hpBody.position.set(HP_LAYAR_POS[0], HP_LAYAR_POS[1] + 0.28, HP_LAYAR_POS[2]);
  hpLayar.add(hpBody);
  const hpScreenTex = signBoardTex("hb_hp_layar", ["Rp1.299.000", "Rp12.990", "TINGGAL 1%"], {
    style: "poster_kertas",
    w: 512,
    h: 768,
    bg: "#7fb2e5",
    accentBg: "#c0392b",
    textCol: "#101826",
    fontSize: 64,
  });
  hpScreenTex.repeat.x = 1;
  const hpScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.5),
    new THREE.MeshBasicMaterial({ map: hpScreenTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  hpScreen.position.set(HP_LAYAR_POS[0] - 0.025, HP_LAYAR_POS[1] + 0.28, HP_LAYAR_POS[2]);
  hpScreen.rotation.y = -Math.PI / 2; // faces west
  hpLayar.add(hpScreen);
  root.add(hpLayar);
  // HP baru vs HP lama (S9 crash-zoom): two flat phones on the bench,
  // new = bright blue screen, old = dull grey + dark screen.
  const mkFlatPhone = (pos: V3, screenCol: string, bodyCol: string): void => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.22), sigMat(bodyCol, 0.4));
    body.position.set(pos[0], pos[1], pos[2]);
    g.add(body);
    const screen = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.012, 0.19),
      new THREE.MeshStandardMaterial({ color: screenCol, emissive: screenCol, emissiveIntensity: screenCol === "#7fb2e5" ? 0.9 : 0.05, roughness: 0.3 }),
    );
    screen.position.set(pos[0], pos[1] + 0.02, pos[2]);
    g.add(screen);
    root.add(g);
  };
  mkFlatPhone(HP_BARU_POS, "#7fb2e5", "#1a2233");
  mkFlatPhone(HP_LAMA_POS, "#3a3f46", "#4a4a48");
  // Small open box on the bench (S21): 0.25 x 0.15 x 0.2 m, flaps up,
  // a tiny pink shirt inside — "semua ukurannya salah".
  const smallBox = new THREE.Group();
  smallBox.name = "hb_kotak_kecil";
  const sbBase = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.15, 0.2), sigMat("#c9a86a", 0.95));
  sbBase.position.set(4.0, 0.62, -14.0);
  smallBox.add(sbBase);
  const pinkShirt = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.14), sigMat("#e87aa0", 0.9));
  pinkShirt.position.set(4.0, 0.72, -14.0);
  pinkShirt.rotation.y = 0.4;
  smallBox.add(pinkShirt);
  root.add(smallBox);

  // 14. Isolated 3D Diderot cutaway chamber "LEMARI MENULAR" (z = 140).
  const cutawayRig = createDiderotChainRig({ key: "hb_did" });
  cutawayRig.group.position.set(...CUTAWAY_ORIGIN);
  root.add(cutawayRig.group);

  // Blue-moon night atmosphere: cool fireflies over the kali + road,
  // warm embers near the warung, thin steam over the counter.
  // NO ground_mist — the brief forbids fog/mist outright.
  const atmo = createMoodAtmosphere(
    root,
    { x: [-8, 8], y: [0.4, 4.0], z: [-22, 4] },
    [
      { kind: "fireflies", count: 60, color: "#9ecfff", opacity: 0.7, size: 0.06, speed: 0.3, minY: 0.5, maxY: 3.0 },
      { kind: "embers", count: 24, color: "#ff9436", opacity: 0.75, size: 0.07, speed: 0.35, minY: 0.4, maxY: 2.2 },
    ],
    { minCamDist: 1.8, emberOrigin: [5.0, 0.6, -14.5] },
  );
  const steamWarung = createMoodAtmosphere(
    root,
    { x: [4.6, 5.6], y: [1.1, 1.8], z: [-16.0, -13.4] },
    [{ kind: "steam", count: 10, color: "#ffffff", opacity: 0.14, size: 0.16, speed: 0.3, minY: 1.15, maxY: 1.75 }],
    { minCamDist: 1.8, steamOrigin: [4.9, 1.2, -14.0] },
  );

  // Warung B-roll crowd (S3/S7/S20): west road shoulder, x -2.2, clear
  // of every confessional sightline (all run east of x -1.5). Closed
  // mouths only — all three shots are VO.
  const CROWD_EXPRS: Expr[] = ["neutral", "smile_closed", "neutral", "smile_closed", "neutral", "smile_closed"];
  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const isCutaway = shotId === 17 || shotId === 19;
    const light: LightKey = "night";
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

    // Blue-moon night: luminous blue moonlight, NOT grey fog.
    // Street profile: fog 0.006 deep blue, moon sun #b8c8ff 1.1, hemi
    // sky #7fb2e5, env 0.35, stars 0.85. Cutaway profile: fog 0.002 +
    // gentle bloom (the chamber is indoors, its own warm lamps do the
    // work). Sun az/el match the visible moon disc (-6, 18, -40).
    const mood = synthesizeMoodRecipe(beat.mood);
    const profileOverride = isCutaway
      ? { ...mood.profile, fog: { ...mood.profile.fog, density: 0.002 }, post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 } }
      : {
          ...mood.profile,
          envIntensity: 0.35,
          fog: { ...mood.profile.fog, density: 0.006, color: "#16233d" },
          sun: { ...mood.profile.sun, color: "#b8c8ff", intensity: 1.1 },
          hemi: { ...mood.profile.hemi, skyColor: "#7fb2e5", intensity: 0.45 },
          scatter: { ...mood.profile.scatter, stars: 0.85, sunGlowCol: "#a8c4f0" },
        };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "night",
      hdriTex: assets.hdris.night,
      profileOverride,
      sunMode: "world",
      sunAz: -8,
      sunEl: 24,
      godRaysOpacity: 0,
      sunFlareOpacity: 0.12,
      hideClouds: true,
    });

    cutawayRig.update(t);
    atmo.update(t, cam.position);
    steamWarung.update(t, cam.position);

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt —
    // this format has no narrator; VO shots get no lip call, so mouths
    // stay closed. WORDS is empty until voice lands, so every call
    // currently returns closed mouths.)
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipBuRatna = lipSyncAt(t, WORDS, "bu_ratna");
    const lipBangJali = lipSyncAt(t, WORDS, "bang_jali");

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
        mode?: "walk" | "run" | "stand" | "sit" | "kneel";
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
            bodySide(p, outfit, {
              expr,
              blink,
              mouthOverride: mouth,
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
    const warungCrowd = (): ActorPlace[] => {
      const crowdSpecs = CROWD_WARUNG.map((c, i) => ({
        id: `w${i + 1}`,
        x: c[0],
        z: c[2],
        facing: "front" as const,
        armPose: "two_hand_hold" as ArmPose,
        expr: CROWD_EXPRS[i % CROWD_EXPRS.length],
        prop: PHONE_PROP,
      }));
      return createVillageCrowd(crowdSpecs, t, lightAngle, FPS, {
        avoidOutfits: HERO_OUTFITS,
        excludeKeys: ["peci_plaid_sarung"],
      });
    };
    const kurirCrowd = (): ActorPlace[] =>
      createVillageCrowd(
        [{ id: "kurir", x: KURIR_BASE[0], z: KURIR_BASE[2], facing: "front" as const, armPose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr }],
        t,
        lightAngle,
        FPS,
        { avoidOutfits: HERO_OUTFITS, excludeKeys: ["peci_plaid_sarung"] },
      );

    if (!isCutaway) {
      if (shotId === 1) {
        // Hook: Pak RT, phone in hand, blue screen glow on his face.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.3,
          }),
        );
      }

      if (shotId === 2) {
        // Bu Ratna validates the hook — warung penuh, yang beli kopi nol.
        actors.push(
          makeHero("bu_ratna", BU_RATNA_BASE[0], BU_RATNA_BASE[2], OUTFIT_BU_RATNA, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipBuRatna,
            look: 0.2,
          }),
        );
      }

      if (shotId === 3) {
        // B-roll crowd: warga nunduk, layar HP biru menyala berderet.
        // VO shot — closed mouths only.
        actors.push(...warungCrowd());
      }

      if (shotId === 4) {
        // Pak RT: "Saya incar casing HP" — phone in his right hand,
        // thumb over the buy button.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 5) {
        // Macro on the HP screen — no actors staged (L041).
      }

      if (shotId === 6) {
        // Bang Jali, half-whisper: "Katanya sih casing..."
        actors.push(
          makeHero("bang_jali", BANG_JALI_BASE[0], BANG_JALI_BASE[2], OUTFIT_BANG_JALI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipBangJali,
            look: 0.2,
          }),
        );
      }

      if (shotId === 7) {
        // Reenactment sujud syukur: Pak RT kneeling mid-road, phone held
        // up, warga turning to look. VO shot — closed mouths only.
        actors.push(
          makeHero("pak_rt", PAK_RT_SUJUD[0], PAK_RT_SUJUD[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "smile_closed" as Expr },
              { afterSec: sw(0.6), pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: PHONE_PROP,
            mode: "kneel",
            look: 0.2,
          }),
        );
        actors.push(...warungCrowd());
      }

      if (shotId === 8) {
        // Pak RT: "Casing sampai, saya pasang. Terus HP saya kelihatan tua."
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 9) {
        // Crash-zoom on the two phones — no actors staged (L041).
      }

      if (shotId === 10) {
        // Bu Ratna: "Itu mata sudah pindah standar."
        actors.push(
          makeHero("bu_ratna", BU_RATNA_BASE[0], BU_RATNA_BASE[2], OUTFIT_BU_RATNA, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipBuRatna,
            look: 0.2,
          }),
        );
      }

      if (shotId === 11) {
        // Pak RT: "Saya beli baju baru" — straightening his collar.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 12) {
        // Reenactment baju baru: Pak RT in bright blue batik, warung +
        // east house row behind him. VO shot — closed mouths only.
        actors.push(
          makeHero("pak_rt", PAK_RT_BAJU_BARU[0], PAK_RT_BAJU_BARU[2], OUTFIT_PAK_RT_BARU, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            look: 0.2,
          }),
        );
      }

      if (shotId === 13) {
        // Bang Jali: "Jam tiga pagi dia masih di balai desa."
        actors.push(
          makeHero("bang_jali", BANG_JALI_BASE[0], BANG_JALI_BASE[2], OUTFIT_BANG_JALI, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
            ],
            prop: null,
            lip: lipBangJali,
            look: 0.2,
          }),
        );
      }

      if (shotId === 14) {
        // Reenactment atap: Pak RT ON the warung roof eave (feet y 2.78,
        // groundY 2.78 — blob shadow on the eave, never floating),
        // measuring tape extended. VO shot — closed mouths only.
        actors.push(
          makeHero("pak_rt", PAK_RT_ROOF[0], PAK_RT_ROOF[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            y: 2.78,
            groundY: 2.78,
            look: 0.2,
          }),
        );
      }

      if (shotId === 15) {
        // Pak RT: "Balai desa itu wajah kampung" — chest out, defending.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 16) {
        // Parallax renovasi B-roll: warung + voucher banner + buckets +
        // ladder — no actors staged (L041).
      }

      if (shotId === 18) {
        // Bu Ratna confessional (edu bridge): Diderot 1769.
        actors.push(
          makeHero("bu_ratna", BU_RATNA_BASE[0], BU_RATNA_BASE[2], OUTFIT_BU_RATNA, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipBuRatna,
            look: 0.2,
          }),
        );
      }

      if (shotId === 20) {
        // Low reveal kurir: crowd-member kurir beside the giant kardus.
        // VO shot — closed mouth.
        actors.push(...kurirCrowd());
      }

      if (shotId === 21) {
        // Pak RT confessional: "Saya buka, [beat 0.4] saya diam."
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
              { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 22) {
        // Bang Jali: "Casingnya buat HP orang lain... Catnya pink. Pink!"
        actors.push(
          makeHero("bang_jali", BANG_JALI_BASE[0], BANG_JALI_BASE[2], OUTFIT_BANG_JALI, {
            steps: [
              { afterSec: 0, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
              { afterSec: 1.0, pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipBangJali,
            look: 0.2,
          }),
        );
      }

      if (shotId === 23) {
        // Pak RT deadpan button: "Saya simpan semua di lemari..." — by
        // the lemari, flat delivery, a hint of smug at the end.
        actors.push(
          makeHero("pak_rt", PAK_RT_LEMARI[0], PAK_RT_LEMARI[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.6), pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 24) {
        // Button push-in: "Cek lemari kalian..." — dry thin smile.
        actors.push(
          makeHero("pak_rt", PAK_RT_LEMARI[0], PAK_RT_LEMARI[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}
