// Hampir Menang — World (v3.3).
// ks_kampung_betawi_pinggir_kota_27945 (L124 SitePlan, typology
// kampung_betawi_pinggir_kota) x golden_sore: pangkalan ojek di tikungan
// jalan — layout "bend" (seed 527945, SitePlan fingerprint 654ecd27),
// shelter warung kopi di hero lot kanan, 2 motor parkir (kickstand down),
// papan skor "HAMPIR MENANG: 47", plus the isolated 3D near-miss brain
// cutaway chamber (z = 140).
// NOTE (L124, landed 2026-12-05 12:50 WIB mid-production): the archetype is
// rolled by scripts/plan_site.mjs, not hand-picked — the parent task's
// kampung_pangkalan_ojek is superseded by the plan's bespoke archetype
// ks_kampung_betawi_pinggir_kota_27945 (unique per episode, same spirit:
// a bespoke ojek-base setting, never reused).
//
// L034 / L036 (ep07 root causes — fixed here from the FIRST build, not
// patched later): every on-screen hero/listener changes `expr` at least
// once per beat via `poseAtBeat` steps that CARRY `expr` (forwarded into
// `bodyFront`/`bodySide`, and included in the actor Pool `key`), and every
// speaking character is lip-synced via `lipSyncAt(t, WORDS, speaker)`.
// Narrator is voice-only and exempt.
//
// Lessons applied from the FIRST build:
// D2/L060 — cutaway label text FrontSide + opaque + tex.repeat.x = 1,
//   drawn NORMALLY, never flipped; verify ONLY by high-magnification glyph
//   inspection, never from a small still (the ep09 belt was never mirrored).
// D7 — NO over-shoulder shots anywhere, dialogue uses twoShotDialogue;
// D5 — crowd heroes >= 0.8 m lateral; D6 — phone + papan skor framed
//   whole with margin; M1 — HAMPIR MENANG / MENANG BENERAN / STRIATUM +
//   INSULA labels centred with edge margin; L033 — cameras aim at detailed
//   fronts, never bare side walls.
// L037 — god rays WORLD-anchored (godRaysAnchor: "world", shimmer 0.2) so
//   the beams sit on the same rooftop in every still; golden sore sun
//   el 17 deg, godRaysOpacity 0.26 (FIX R1, was 0.18) — rays must be VISIBLE in stills.
// L087 — cast rotation N=3: Bagas (custom ojek-orange + cap) / Pak RT
//   (custom green + peci) / Neng Sari (preset neng_sari_bob_kacamata,
//   NEVER worn before) — none worn in ep08/ep09/ep10.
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
  heroOutfitPreset,
  idleBreath,
  lipSyncAt,
  stageScene,
} from "../../core/cast";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { createPBRSignPost } from "../../core/pbrProps";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { createSeedFromStoryTag, defineBespokeStreetSetting } from "../../core/storyWorldSettings";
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
import { createMotorbikeRig } from "../../core/vehicles";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, evalKicks } from "../../core/camera";
import {
  BAGAS_BASE,
  BAGAS_FRONT,
  CUTAWAY_ORIGIN,
  NENG_SARI_BASE,
  NENG_SARI_S9,
  PAK_RT_BASE,
  PAPAN_SKOR_POS,
  STORY_BEATS,
  WARGA_RAYA2_FRONT,
  WARGA_RAYA_FRONT,
  WARGA_SKOR_BASE,
} from "./breakdown";
import { KICKS, SHOT_BEATS, SHOTS, WORDS, cameraFor } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — ROTATION N=3 (L087): speaking heroes wear outfits unworn
// in ep08/ep09/ep10. Neng Sari wears the NEVER-WORN bank preset
// neng_sari_bob_kacamata; Bagas + Pak RT wear fresh custom outfits (ojek
// orange + cap; green + peci — far from ep10's indigo batik Pak Dhe and
// green headband Mas Bagus). Every speaking hero declares `gender`
// (L123) matching the voice model. The crowd generator is fed these via
// `avoidOutfits` so no villager clones a hero. Narrator has no body.
// ---------------------------------------------------------------------------
const OUTFIT_BAGAS: Outfit = {
  gender: "male",
  jacket: "#c96a2e",
  pants: "#2e2a26",
  boots: "#2a231f",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#2e4a6e",
  build: "adult",
};
const OUTFIT_PAK_RT: Outfit = {
  gender: "male",
  jacket: "#5a6e46",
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
const OUTFIT_NENG_SARI: Outfit = heroOutfitPreset("neng_sari_bob_kacamata");

const OUTFIT_WARGA_SKOR: Outfit = {
  gender: "male",
  jacket: "#7a3a5e",
  pattern: "dots",
  patternCol: "#f2e4ce",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#dfb189",
  hair: "#221a16",
  hairStyle: "sidepart",
  hat: "caping",
  hatCol: "#caa566",
  scarf: "#2b303a",
  build: "adult",
};

const OUTFIT_WARGA_RAYA: Outfit = {
  gender: "male",
  jacket: "#6b7a4a",
  pants: "#2e3338",
  boots: "#352b22",
  skin: "#e6b896",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "caping",
  hatCol: "#caa566",
  scarf: "#c9a362",
  build: "adult",
};

const OUTFIT_WARGA_RAYA2: Outfit = {
  gender: "female",
  jacket: "#7a4a6e",
  dress: "#8a5a7a",
  pants: "#35302c",
  boots: "#29221d",
  skin: "#f0d0b8",
  hair: "#241d1a",
  hairStyle: "bun",
  collar: "#ede3ce",
  build: "adult",
};

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_BAGAS,
  OUTFIT_PAK_RT,
  OUTFIT_NENG_SARI,
  OUTFIT_WARGA_SKOR,
  OUTFIT_WARGA_RAYA,
  OUTFIT_WARGA_RAYA2,
];

// 2D-welded handheld phone (L019): Bagas's HP is the built-in `phone`
// HeldProp kind welded to the wrist — never a 3D socket prop.
const PHONE_PROP: HeldProp = { kind: "phone" };

// ---------------------------------------------------------------------------
// Bespoke 3D rigs (sculpted, never raw BoxGeometry slabs — L003).
// ---------------------------------------------------------------------------

/** Near-miss brain cutaway rig: glowing brain at the fulcrum, two
 * emissive light-path tubes (HAMPIR MENANG / MENANG BENERAN) converging
 * on the same STRIATUM + INSULA reward centre, plus stepped desire bars
 * (0.55 / 0.85 / 1.15 — last >= 2x first, L047). Labels FrontSide +
 * opaque + repeat.x = 1, drawn NORMALLY (L060). */
function createNearMissBrainRig(opts: { key: string }): {
  group: THREE.Group;
  update: (t: number) => void;
} {
  const group = new THREE.Group();
  group.name = opts.key;
  const teak = new THREE.MeshStandardMaterial({ color: "#4a3423", roughness: 0.78 });
  const brass = new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.6 });
  // Wide elliptical plinth so brain + graph bars share one grounded base.
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.1, 0.18, 24), teak);
  plinth.scale.set(2.2, 1, 0.85);
  plinth.position.set(0.4, 0.09, 0);
  group.add(plinth);
  // Glowing brain at the fulcrum, camera side.
  const brainMat = new THREE.MeshStandardMaterial({
    color: "#e87a8a",
    roughness: 0.5,
    emissive: "#ff5a3c",
    emissiveIntensity: 0.7,
  });
  const brain = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16), brainMat);
  brain.scale.set(1, 0.82, 1.05);
  brain.position.set(-0.7, 1.62, 0.42);
  group.add(brain);
  // Brain stem + pedestal.
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 1.1, 16), brass);
  stem.position.set(-0.7, 0.75, 0.42);
  group.add(stem);
  // Two light-path tubes converging on the brain: HAMPIR MENANG (left,
  // amber) and MENANG BENERAN (right, teal) — same target, same glow.
  const mkTube = (from: THREE.Vector3, color: string): THREE.Mesh => {
    const curve = new THREE.CatmullRomCurve3([
      from,
      new THREE.Vector3((from.x - 0.7) / 2, 2.3, 0.5),
      new THREE.Vector3(-0.7, 1.85, 0.45),
    ]);
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: 0.4,
      emissive: color,
      emissiveIntensity: 0.9,
    });
    return new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.045, 8), mat);
  };
  group.add(mkTube(new THREE.Vector3(-1.3, 2.55, 0.5), "#ffb03a")); // FIX R1: tube starts follow the plaques inward
  group.add(mkTube(new THREE.Vector3(0.25, 2.55, 0.5), "#3ab8a0")); // FIX R1: tube starts follow the plaques inward
  // Stepped desire bars (L047): 0.55 / 0.85 / 1.15 — last >= 2x first.
  const barCols = ["#4f6d82", "#c96a2e", "#a8382c"];
  const barHeights = [0.55, 0.85, 1.15];
  barHeights.forEach((h, i) => {
    const bar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.16, h, 12),
      new THREE.MeshStandardMaterial({ color: barCols[i], roughness: 0.55 }),
    );
    bar.position.set(1.1 + i * 0.45, 0.18 + h / 2, 0);
    group.add(bar);
  });
  // Labels — FrontSide + opaque + repeat.x = 1, drawn normally (L060).
  const mkLabel = (key: string, lines: string[], w: number, h: number, x: number, y: number, z: number, accentBg?: string): void => {
    const tex = signBoardTex(key, lines, {
      style: "papan_kayu_cat",
      w: 512,
      h: 256,
      bg: "#5c3f28",
      accentBg: accentBg ?? "#8a3d16",
      textCol: "#f2e7ce",
      fontSize: 44,
    });
    tex.repeat.x = 1;
    const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.FrontSide, transparent: false, opacity: 1 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    group.add(mesh);
  };
  mkLabel("hm_lbl_hampir", ["HAMPIR MENANG"], 1.3, 0.62, -1.3, 3.0, 0.62); // FIX R1: was w 1.9 @ x -1.9 — cut at the left frame edge
  mkLabel("hm_lbl_menang", ["MENANG BENERAN"], 1.3, 0.62, 0.25, 3.0, 0.62); // FIX R1: was w 1.9 @ x 0.6 — cut at the right frame edge
  mkLabel("hm_lbl_striatum", ["STRIATUM + INSULA"], 1.3, 0.55, -0.35, 0.95, 0.62, "#a8382c"); // FIX R1: was w 1.9 @ x -0.7 — subtitle sat on the plaque text
  mkLabel("hm_lbl_grafik", ["MAKIN KALAH,", "MAKIN PENGIN MAIN"], 1.4, 0.62, 1.45, 2.05, 0.62); // FIX R1: was w 1.9 @ x 1.55 — right edge cut
  const update = (t: number): void => {
    brainMat.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 2.0);
    brain.scale.y = 0.82 + 0.03 * Math.sin(t * 2.0);
  };
  return { group, update };
}

// ---------------------------------------------------------------------------
// Asset loading (CC0: golden sunset HDRI + night HDRI for the chamber)
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitHampirMenangAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        golden: "pbr/hdri/bambanani_sunset_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      },
      pbr: [
        "asphalt_02",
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
export function createHampirMenangWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "hampir_menang_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "hm_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
      // L122: far background is never bare fog — kampung silhouettes for
      // a pangkalan ojek at a street bend, golden sore.
      setting: "pangkalan ojek kampung di tikungan jalan, sore hari",
      farField: { theme: "kampung", landmarks: ["kelapa", "minaret", "tower_bts"] }, // L124 SitePlan far field
    }),
  );

  // 1. L124 SitePlan BEND street (3.5 m carriageway, bend left at z=6,
  //    16 m side leg to -X) with reserved hero lot for the pangkalan
  //    shelter. NO gutter (opt-in default false, L061) — never a ditch
  //    in front of the hero lot (the selokan signature runs along the
  //    road's EAST edge, north leg only, clear of every staging spot).
  //    Archetype/seed/length/width/edges come from SITE_PLAN (rolled by
  //    scripts/plan_site.mjs, fingerprint 654ecd27) — the gates replay
  //    these literals verbatim, so keep them in sync with site.ts.
  //    L033/L035: `sideDetail: "both"` dresses every house side the
  //    cameras can see (down-the-bend shots), so no bare plaster side
  //    wall ever fills a frame.
  const bespokePal = defineBespokeStreetSetting({
    id: "ks_kampung_betawi_pinggir_kota_27945",
    description: "Pangkalan ojek sore hari: shelter warung kopi + motor parkir di tikungan jalan kampung",
    walls: ["#e8dcc8", "#d9c9a8", "#e4cfb8", "#d2dbd0"],
    accents: ["#3f586e", "#874b34", "#4a6656"],
    roofs: ["#5f676e", "#94543b", "#78533f"],
    kinds: ["warung_shophouse", "corner_kiosk", "house_1f_classic", "house_2f_balkon"],
    roadPbr: "asphalt_02",
    roadCol: "#52565c",
    defaultWidthM: 3.5, // L124: SitePlan alley width
    openGardenChance: 0.06,
    posterLines: ["PANGKALAN OJEK", "RT 05"],
  });
  const _seedCheck = createSeedFromStoryTag("hampir-menang-pangkalan");
  void _seedCheck;
  const street = createVillageStreet({
    key: "hm_jalan",
    archetype: "ks_kampung_betawi_pinggir_kota_27945", // L124 SitePlan (typology kampung_betawi_pinggir_kota)
    customPalette: bespokePal,
    assets,
    seed: 527945, // L124 SitePlan
    lengthM: 44, // L124 SitePlan
    alleyWidthM: 3.5, // L124 SitePlan
    layout: "bend", // L124 SitePlan
    bendDir: "left", // L124 SitePlan
    edgeLeft: "houses", // L124 SitePlan
    edgeRight: "houses", // L124 SitePlan
    bendAt: 6,
    bendLegM: 16,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.2 }, // L124 SitePlan (hero on the houses side)
    site: SITE_PLAN, // L124: palette/grammar/plot rhythm come from the plan
    sideDetail: "both",
  });
  root.add(street.group);

  // Overhead cables anchored eave-to-eave (facades at |x| = 4.65), never mid-air.
  createCatenaryCable(root, [-4.6, 4.6, -1.0], [4.6, 4.55, -2.0], { sag: 0.34, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-4.6, 4.7, -19.0], [4.6, 4.65, -20.0], { sag: 0.38, color: "#1d2229", radius: 0.014 });

  // 2. Hero shelter warung kopi pangkalan on the reserved right roadside lot.
  const lot = street.zoning.heroLots[0];
  const shelter = createJavaneseWarungSaung({
    key: "hm_shelter",
    assets,
    title: "PANGKALAN OJEK RT 05",
    subtitle: "WARUNG KOPI • OJEK SIAGA",
    signStyle: "spanduk_warung",
    roofCol: "#7a4a34",
  });
  shelter.group.position.set(...lot.pos);
  shelter.group.rotation.y = lot.rotY;
  shelter.setLampOn(true);
  root.add(shelter.group);

  // 3. Papan skor signpost (papan_kayu_cat) on the lot north edge, facing
  //    south-west toward the street cameras so its FrontSide face reads
  //    normally, never mirrored (L060). One definition (L102).
  defineHeroProp("papan_skor", {
    kind: "sign",
    shape: "wooden signpost + board",
    colorHex: "#5c3f28",
    heightM: 1.9,
  });
  const skorSign = createPBRSignPost("hm_papan", ["HAMPIR MENANG: 47", "BAGAS • 47 KALI"], {
    w: 1.5,
    h: 0.7,
    postH: 1.5,
    bg: "#5c3f28",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 40,
  });
  skorSign.position.set(PAPAN_SKOR_POS[0], 0, PAPAN_SKOR_POS[2]);
  skorSign.rotation.y = -0.75;
  root.add(skorSign);

  // 4. Parked motorbikes on the lot shoulder, kickstands DOWN (down01=1;
  //    the Antigravity setKickstand fix: down01=0 tucks the stand UP).
  const moto1 = createMotorbikeRig({ key: "hm_m1", bodyCol: "#a8382c", plateText: "B 4712 KPG" });
  moto1.group.position.set(3.7, 0, -1.4);
  moto1.group.rotation.y = 0.1;
  moto1.setKickstand?.(1);
  root.add(moto1.group);
  const moto2 = createMotorbikeRig({ key: "hm_m2", bodyCol: "#354b6e", plateText: "B 3305 KPG" });
  moto2.group.position.set(3.9, 0, 0.8);
  moto2.group.rotation.y = -0.15;
  moto2.setKickstand?.(1);
  root.add(moto2.group);

  // 4b. L124 SitePlan signatures — "only here" features of
  //    kampung_betawi_pinggir_kota (SITE_PLAN.signatures). Each is a real,
  //    visible set piece named sig_<id> (the gate checks the name in this
  //    file; the stills check a viewer can actually see it). All three sit
  //    on the road's EAST edge / the lot's west strip, where the south
  //    cameras look — never on the west side, which no shot frames.
  const sigMat = (color: string, roughness = 0.85): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness });
  // sig_selokan_terbuka_papan — open roadside ditch with plank crossings,
  // along the road's east edge (x 1.95..2.65), north leg z -12..-3 only:
  // it never reaches the S2 camera [2.2,-1.8], the motors, or the lot's
  // south strip. Two concrete lips + a dark water strip + planks at
  // z -4.5 / -8.5. Reads in S6 (right of the papan) and S1/S3.
  const sig_selokan_terbuka_papan = new THREE.Group();
  sig_selokan_terbuka_papan.name = "sig_selokan_terbuka_papan";
  const ditchWater = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.04, 9), sigMat("#2c3326", 0.35));
  ditchWater.position.set(2.3, 0.03, -7.5);
  sig_selokan_terbuka_papan.add(ditchWater);
  for (const lx of [1.95, 2.65]) {
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.18, 9), sigMat("#6b6f66"));
    lip.position.set(lx, 0.09, -7.5);
    sig_selokan_terbuka_papan.add(lip);
  }
  for (const pz of [-4.5, -8.5]) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.06, 0.4), sigMat("#8a6a45"));
    plank.position.set(2.3, 0.2, pz);
    sig_selokan_terbuka_papan.add(plank);
  }
  root.add(sig_selokan_terbuka_papan);
  // sig_tiang_listrik_kabel_penuh — electric pole choked with cables at
  // the road's east edge [2.0,-9.0]; reads in S6 (left of the papan skor,
  // ~17 deg clear of it) without ever blocking a hero or the papan.
  const sig_tiang_listrik_kabel_penuh = new THREE.Group();
  sig_tiang_listrik_kabel_penuh.name = "sig_tiang_listrik_kabel_penuh";
  const tiangPole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 7.0, 10), sigMat("#3a332b"));
  tiangPole.position.set(2.0, 3.5, -9.0);
  sig_tiang_listrik_kabel_penuh.add(tiangPole);
  const tiangArm = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.1, 0.1), sigMat("#4a3f30"));
  tiangArm.position.set(2.0, 6.4, -9.0);
  sig_tiang_listrik_kabel_penuh.add(tiangArm);
  for (const dx of [-0.7, -0.25, 0.25, 0.7]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.12, 8), sigMat("#d8d3c8"));
    knob.position.set(2.0 + dx, 6.5, -9.0);
    sig_tiang_listrik_kabel_penuh.add(knob);
  }
  root.add(sig_tiang_listrik_kabel_penuh);
  createCatenaryCable(root, [2.0, 6.4, -9.0], [7.5, 4.2, -4.0], { sag: 0.5, color: "#1d2229", radius: 0.012 });
  createCatenaryCable(root, [2.0, 6.4, -9.0], [-2.5, 4.5, -9.5], { sag: 0.4, color: "#1d2229", radius: 0.012 });
  // sig_warung_rokok_pinggir — small roadside cigarette kiosk on the lot's
  // west strip [1.4,-6.6]: counter + slanted roof + WARUNG ROKOK sign +
  // coloured pack boxes. Reads in S6 (left of the papan, ~7 deg clear of
  // it) and S3; 4.8 m north of the S2 camera [2.2,-1.8], so it never
  // crowds the low-reveal lens.
  const sig_warung_rokok_pinggir = new THREE.Group();
  sig_warung_rokok_pinggir.name = "sig_warung_rokok_pinggir";
  const kioskCounter = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.9, 0.8), sigMat("#7a5a38"));
  kioskCounter.position.set(1.4, 0.45, -6.6);
  sig_warung_rokok_pinggir.add(kioskCounter);
  const kioskRoof = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.1), sigMat("#94543b"));
  kioskRoof.position.set(1.4, 1.05, -6.6);
  kioskRoof.rotation.z = 0.12;
  sig_warung_rokok_pinggir.add(kioskRoof);
  const kioskSignTex = signBoardTex("hm_warung_rokok", ["WARUNG ROKOK"], {
    style: "papan_kayu_cat",
    w: 512,
    h: 128,
    bg: "#5c3f28",
    accentBg: "#8a3d16",
    textCol: "#f2e7ce",
    fontSize: 44,
  });
  kioskSignTex.repeat.x = 1;
  const kioskSign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.1, 0.28),
    new THREE.MeshBasicMaterial({ map: kioskSignTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  kioskSign.position.set(1.4, 0.55, -6.19);
  sig_warung_rokok_pinggir.add(kioskSign);
  for (const [i, pc] of ["#c0392b", "#2e86c1", "#f1c40f", "#27ae60"].entries()) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.1), sigMat(pc, 0.5));
    pack.position.set(1.05 + i * 0.24, 0.95, -6.6);
    sig_warung_rokok_pinggir.add(pack);
  }
  root.add(sig_warung_rokok_pinggir);

  // 5. Limasan vista house closing the street-end vista behind the
  //    pangkalan (L004: the limasan building type; dressed front faces
  //    +z toward the street cameras, never empty fog).
  const vistaHouse = createModularBuilding({
    key: "hm_vista",
    kind: "house_limasan",
    assets,
    seed: 777,
    wallCol: "#e2d3b8",
    accentCol: "#694a30",
    roofCol: "#b25e3c",
    posterLines: ["RT 05", "PANGKALAN OJEK"],
    sideDetail: "both",
  });
  vistaHouse.position.set(0, 0, -27);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 6. CC0 dressing — all grounded on shoulders / the lot, every placement
  //    declared in breakdown.ts (world audit replays these coordinates).
  //    Fresh coordinates generated for seed 527945 — never copied.
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [5.2, 0, -0.6], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [-4.5, 0, -3.4], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [3.2, 0, -2.2], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.street_lamp_02, { pos: [4.5, 0, -10.2], targetHeight: 3.4, rotY: 0.3 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [4.5, 0, -12.8], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-4.5, 0, -16.4], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [-4.5, 0, -9.8], targetHeight: 0.62 }));

  // 7. Isolated 3D near-miss brain cutaway chamber (z = 140).
  const cutawayRig = createNearMissBrainRig({ key: "hm_cut" });
  cutawayRig.group.position.set(...CUTAWAY_ORIGIN);
  root.add(cutawayRig.group);

  // Golden sore dust drifting across the pangkalan (L020: bright warm
  // golden, never grey), plus thin steam over the warung kopi.
  const atmo = createMoodAtmosphere(
    root,
    { x: [-5, 5], y: [0.4, 4.0], z: [-26, 16] },
    [
      { kind: "ground_mist", count: 20, color: "#d8c9a8", opacity: 0.18, size: 2.8, speed: 0.16, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 120, color: "#ffe4ad", opacity: 0.62, size: 0.085, speed: 0.26, minY: 0.4, maxY: 3.6 },
    ],
    { minCamDist: 1.8 },
  );
  const steamWarung = createMoodAtmosphere(
    root,
    { x: [5.0, 6.6], y: [1.1, 1.8], z: [-4.6, -3.4] },
    [{ kind: "steam", count: 10, color: "#ffffff", opacity: 0.16, size: 0.16, speed: 0.3, minY: 1.15, maxY: 1.75 }],
    { minCamDist: 1.8, steamOrigin: [5.85, 1.2, -4.0] },
  );

  // Bend-mouth celebration crowd (shot 18 only) + warung background crowd.
  // D5: every crowd member keeps >= 0.8 m lateral from the hero in front.
  // FIX R1b-3 (crowd pocket): the R1b-2 arc (x 0.5..3.12, z -1.8..-0.38)
  // sat ON the centre sightlines of S8/S14/S20/S21 — qa_occlusion tests
  // crowd cards against EVERY shot, so the arc failed 11 centre checks
  // (q3 blocked S8+S14, q5 blocked S20, q1 blocked S21). The new pocket
  // is the lot's north edge + ditch mouth, computed clear of ALL 54 street
  // centre segments (min clearance per member, qa_occlusion card half-width
  // is 0.275 m): q1 0.71 m, q2 1.11 m, q3 0.45 m, q4 0.50 m, q5 0.55 m.
  // All five stay out of the shelter plinth (x 2.95..7.25, z -5.45..-2.55),
  // the ditch water (x 1.95..2.65, z -12..-3; q5 stands 0.1 m north of its
  // end, on dry ground), the motors and the counter. In S18 they read as
  // a spread cluster: Bagas at ndcX -0.26, crowd at -0.84 / +0.42 / +0.63 /
  // +0.74 / +0.82 (q5 far left by the ditch, the rest along the warung's
  // north edge). Residual: the right-hand three overlap bodies somewhat
  // (a real crowd cluster); q4/q5 still trip edge-only warns in S3/S18.
  const bendBase: Array<{
    id: string; x: number; z: number; armPose: ArmPose; facing: "front" | "back" | "side"; prop: HeldProp | null;
  }> = [
    { id: "q1", x: 6.0, z: -2.2, armPose: "two_hand_hold", facing: "front", prop: null }, // FIX R1b-3: was [1.0,-1.8] — dead on the S21 centre sightline (and S2/S16 edges); now lot north edge, 0.71 m clear of every centre ray, 1.02 m from q2
    { id: "q2", x: 7.1, z: -2.0, armPose: "two_hand_hold", facing: "front", prop: { kind: "plastic_bag", contents: "groceries" } }, // FIX R1b-3: was [0.5,-1.0] — on the S2 edge ray; now lot north-east corner, 1.11 m clear, 1.0 m from Neng Sari's base (she is not in S18)
    { id: "q3", x: 4.6, z: -1.0, armPose: "two_hand_hold", facing: "front", prop: null }, // FIX R1b-3: was [1.46,-0.38] — blocked the S8 + S14 centre sightlines; now lot north strip, 0.45 m clear, 0.72 m from the anthurium, 0.98 m from moto1
    { id: "q4", x: 3.5, z: -0.6, armPose: "two_hand_hold", facing: "front", prop: { kind: "bucket", wood: true, water: false } }, // FIX R1b-3: was [2.34,-0.38] — same re-pocketing; now in the gap between the lot's north edge and house #6, 0.50 m clear, 1.17 m from q3
    { id: "q5", x: 2.1, z: -2.9, armPose: "two_hand_hold", facing: "front", prop: PHONE_PROP }, // FIX R1b-3: was [3.12,-1.16] — dead on the S20 centre sightline; now at the ditch mouth (0.1 m north of the water's end, dry ground), 0.55 m clear, far-left in the S18 frame (ndcX -0.84)
  ];
  const BEND_EXPRS: Expr[] = ["neutral", "grin", "laugh"];

  // Background villagers near the shelter (shots 1, 3, 20).
  const warungBg: Array<{ id: string; x: number; z: number }> = [
    { id: "w1", x: -2.6, z: -5.2 },
    { id: "w2", x: -1.1, z: -6.8 },
    { id: "w3", x: 1.9, z: -7.6 },
  ];

  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const isCutaway = shotId === 12 || shotId === 13 || shotId === 15;
    const light: LightKey = isCutaway ? "night" : "golden";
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

    // Beat 9 mixes a street interlude (S14) with the cutaway graph (S15):
    // the mood follows the SHOT's scene, not the beat — a street shot
    // never renders under the night-indoor cutaway recipe.
    const mood = synthesizeMoodRecipe(
      !isCutaway && beat.mood.indoor
        ? { timeOfDay: "golden" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true, hasSteamCue: true }
        : beat.mood,
    );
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
      hdriKey: isCutaway ? "night" : "golden",
      hdriTex: isCutaway ? assets.hdris.night : assets.hdris.golden,
      profileOverride,
      sunMode: "world",
      sunAz: 18,
      sunEl: 17,
      godRaysOpacity: isCutaway ? 0 : 0.26, // FIX R1: was 0.18 — rays read as a warm wash only in s_24/s_161; user rule wants them CLEARLY visible
      sunFlareOpacity: isCutaway ? 0.08 : 0.25,
      // L037: world-anchored god-rays on moving golden cameras + subtle shimmer.
      godRaysAnchor: "world",
      godRaysShimmer: 0.2,
      godRaysTime: t,
      hideClouds: isCutaway,
    });

    cutawayRig.update(t);
    atmo.update(t, cam.position);
    steamWarung.update(t, cam.position);

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt).
    const lipBagas = lipSyncAt(t, WORDS, "bagas");
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipNengSari = lipSyncAt(t, WORDS, "neng_sari");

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
    const bendCrowd = (): ActorPlace[] => {
      const crowdSpecs = bendBase.map((c, i) => ({
        id: c.id,
        x: c.x,
        z: c.z,
        facing: c.facing,
        armPose: (["two_hand_hold", "laugh_bounce", "gossip_whisper", "shrug"] as ArmPose[])[
          Math.floor(t * 1.4 + i * 0.7) % 4
        ],
        expr: BEND_EXPRS[Math.floor(t / 1.6 + i) % 3],
        prop: c.prop ?? undefined,
      }));
      return createVillageCrowd(crowdSpecs, t, lightAngle, FPS, {
        avoidOutfits: HERO_OUTFITS,
        excludeKeys: ["peci_plaid_sarung"],
      });
    };
    const warungBgCrowd = (exprs: Expr[]): ActorPlace[] => {
      const specs = warungBg.map((c, i) => ({
        id: c.id,
        x: c.x,
        z: c.z,
        facing: "front" as const,
        armPose: "two_hand_hold" as ArmPose,
        expr: exprs[i % exprs.length],
        prop: PHONE_PROP,
      }));
      return createVillageCrowd(specs, t, lightAngle, FPS, {
        avoidOutfits: HERO_OUTFITS,
        excludeKeys: ["peci_plaid_sarung"],
      });
    };

    // REVISI TARGETED (framing/occlusion, 2026-12-05): Bagas dipentaskan
    // di BAGAS_FRONT (sisi pelanggan konter, [3.7,-3.4]) di shot revisi
    // SAJA (S1–S5, S9, S10, S14, S16–S18, S20, S21) + pasangan warga S19
    // di *_FRONT. Shot bersih / di luar scope (S6, S8, S11) tetap di
    // BAGAS_BASE. Kamera di story.ts mengikuti posisi FRONT yang sama.
    if (!isCutaway) {
      if (shotId === 1) {
        // Hook establish: Bagas at the pangkalan with his phone, shelter
        // + parked motors behind him, golden rays through the roof gap.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: PHONE_PROP,
            look: 0.3,
          }),
        );
        actors.push(...warungBgCrowd(["shock", "grin", "neutral"]));
      }

      if (shotId === 2) {
        // Bagas at the pangkalan, golden sore — phone in hand, motor idle.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr },
            ],
            prop: PHONE_PROP,
            look: 0.3,
          }),
        );
      }

      if (shotId === 3) {
        // Crane over the pangkalan: Bagas waiting, shelter + motors, warga
        // crowd heboh behind him.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: PHONE_PROP,
            look: 0.3,
          }),
        );
        actors.push(...warungBgCrowd(["shock", "laugh", "grin"]));
      }

      if (shotId === 4) {
        // Bagas MCU: "Sambil nunggu penumpang, dia main game di HP."
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "lean_work" as ArmPose, expr: "grin" as Expr },
            ],
            prop: PHONE_PROP,
            look: 0.2,
          }),
        );
      }

      if (shotId === 5) {
        // Bagas dialogue: "Tuh! Hampir menang lagi!" — crash-zooms on
        // "Tuh!". L036: dialogue shot — lip-sync wired.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "jaw_drop" as Expr },
              { afterSec: 1.0, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipBagas,
            look: 0.2,
          }),
        );
      }

      if (shotId === 6) {
        // Warga_skor points at the papan skor; Bagas beams behind him.
        // FIX OPSI-A (S6, narrator_mouth_closed): S6 is narrator-voiced
        // (BLUEPRINT: "Both: closed") but warga_skor ran grin -> laugh and
        // Bagas smug -> grin — open dmouth mouths (grin/laugh) that read as
        // talking/laughing during narration in s_404. Both now use
        // smile_closed (mouth "smile" = closed arc) the whole shot; the
        // laugh_bounce body motion stays, so the chuckle energy survives
        // with a strictly closed mouth. No gate touched — the rule was
        // already correct, the staging violated it.
        actors.push(
          makeHero("warga_skor", WARGA_SKOR_BASE[0], WARGA_SKOR_BASE[2], OUTFIT_WARGA_SKOR, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "smile_closed" as Expr },
              { afterSec: 1.0, pose: "laugh_bounce" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: null,
            look: -0.2,
          }),
          makeHero("bagas", BAGAS_BASE[0], BAGAS_BASE[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
              { afterSec: 1.2, pose: "hands_up_shock" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: PHONE_PROP,
            mirror: true,
            look: -0.25,
          }),
        );
      }

      if (shotId === 7) {
        // Macro on the papan_skor signpost — no actors staged (L041).
      }

      if (shotId === 8) {
        // Pak RT snatches the phone: "Bagas! HP-nya saya sita!" —
        // dialogue shot. Bagas flinches behind him, mouth closed.
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
            scale: 1.02,
          }),
          makeHero("bagas", BAGAS_BASE[0], BAGAS_BASE[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
              { afterSec: 1.2, pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            mirror: true,
            look: -0.2,
          }),
        );
      }

      if (shotId === 9) {
        // Two-shot: Bagas pleads to Neng Sari for her phone.
        // (ITERASI-5: Neng Sari per-shot ke NENG_SARI_S9 — lihat
        // breakdown.ts: BASE (6.4,-1.2) terjepit gauntlet dinding
        // selatan/tiang/moto1/q3/rumah #6; BASE TIDAK disentuh.)
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
              { afterSec: 1.2, pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            look: 0.25,
          }),
          makeHero("neng_sari", NENG_SARI_S9[0], NENG_SARI_S9[2], OUTFIT_NENG_SARI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: 1.2, pose: "shrug" as ArmPose, expr: "smug" as Expr },
            ],
            prop: PHONE_PROP,
            mirror: true,
            look: -0.2,
          }),
        );
      }

      if (shotId === 10) {
        // Bagas MCU, phone #2 raised — "Sekali lagi, katanya, pasti menang."
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
              { afterSec: 1.0, pose: "hands_up_shock" as ArmPose, expr: "smug" as Expr },
            ],
            prop: PHONE_PROP,
            look: 0.2,
          }),
        );
      }

      if (shotId === 11) {
        // Neng Sari scolds: "Mas, HP saya jangan dipakai main begituan
        // terus!" — dialogue shot. Bagas grins, unrepentant, mouth closed.
        actors.push(
          makeHero("neng_sari", NENG_SARI_BASE[0], NENG_SARI_BASE[2], OUTFIT_NENG_SARI, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipNengSari,
            look: 0.2,
          }),
          makeHero("bagas", BAGAS_BASE[0], BAGAS_BASE[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
              { afterSec: 1.2, pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: PHONE_PROP,
            mirror: true,
            look: -0.2,
          }),
        );
      }

      if (shotId === 14) {
        // Street interlude: Bagas stares at his phone as the mechanism
        // lands — "pusat hadiah yang sama seperti menang beneran".
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: 1.2, pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: PHONE_PROP,
            look: 0.2,
          }),
        );
      }

      if (shotId === 16) {
        // Wide drift: Bagas tense at the shelter, phone down, motor idle;
        // Pak RT points at the road behind him.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
              { afterSec: 1.8, pose: "head_scratch" as ArmPose, expr: "pained" as Expr },
            ],
            prop: null,
            look: 0.2,
          }),
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: 1.8, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            mirror: true,
            look: -0.2,
            scale: 1.02,
          }),
        );
      }

      if (shotId === 17) {
        // Bagas MCU hears the JakLingko news — nervous to pained.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
              { afterSec: 1.2, pose: "head_scratch" as ArmPose, expr: "pained" as Expr },
            ],
            prop: null,
            look: 0.2,
          }),
        );
      }

      if (shotId === 18) {
        // Celebration drift (was crane): Bagas jumps with his phone, the
        // pangkalan crowd cheers — FIX R1b (L124 fallout): the crane's south
        // path could not see Bagas through the #9/#6 house corridor.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "jaw_drop" as Expr },
              { afterSec: 1.2, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
            ],
            prop: PHONE_PROP,
            look: 0.2,
          }),
        );
        actors.push(...bendCrowd());
      }

      if (shotId === 19) {
        // Two-shot: the celebrating warga laugh along.
        actors.push(
          makeHero("warga_raya", WARGA_RAYA_FRONT[0], WARGA_RAYA_FRONT[2], OUTFIT_WARGA_RAYA, {
            steps: [
              { afterSec: 0, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
              { afterSec: 1.2, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            look: 0.25,
          }),
          makeHero("warga_raya2", WARGA_RAYA2_FRONT[0], WARGA_RAYA2_FRONT[2], OUTFIT_WARGA_RAYA2, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
              { afterSec: 1.2, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
            ],
            prop: null,
            mirror: true,
            look: -0.2,
          }),
        );
      }

      if (shotId === 20) {
        // Moral drift: Bagas stares at his empty wallet, grin fading —
        // the papan skor behind him.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
              { afterSec: 1.8, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            look: 0.2,
          }),
        );
        actors.push(...warungBgCrowd(["neutral", "grin", "neutral"]));
      }

      if (shotId === 21) {
        // Drift (was low reveal): Bagas + scoreboard as the sun drops
        // behind the bend — FIX R1b (L124 fallout): the low reveal's
        // sightline ran through the shelter counter + kerupuk jars.
        actors.push(
          makeHero("bagas", BAGAS_FRONT[0], BAGAS_FRONT[2], OUTFIT_BAGAS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
              { afterSec: 2.0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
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
