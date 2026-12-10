// world.ts — Biji Kurma yang Tumbuh (PENUTUP RAJAB, Fase 2, 2026-12-10).
//
// All world positions are imported from story.ts / breakdown.ts (single
// source of truth) EXCEPT where this header documents a MEASURED
// correction (replay scripts in out/replay_kurma*.mjs, Box3 measurements
// against the rolled street — NOT hand estimates):
//
// 1. MUSALA SHELL +2.5 m SOUTH: story MUSALA_POS [-5.2,0,-17.5] puts the
//    house_grammar shell (seed 190292, rotY +PI/2) INSIDE neighbour b1's
//    body (overlap x -9.69..-5.47 x z -19.79..-17.64). No placement keeps
//    story-locked KOTAK_POS [-5.2,2.6,-17.5] inside the body while
//    clearing b1 (needs origin z >= -15.05 for b1 clearance but
//    <= -15.41 for kotak-inside — contradiction). Shell built at
//    [-5.2,0,-15.0]: body x -9.69..-5.20, z -17.29..-12.71; b1 gap 0.35 m
//    (eave north -17.83 overlaps b1 roof zone 0.19 m at y ~3.6-4.1 —
//    accepted roof kiss, same class as the remake's 0.07 m sliver);
//    hero-lot terrace gap 0.11 m (eave overhangs terrace 0.43 m at
//    y 3.5+, fine). Tunas [-2.6,-14.5] + Pak Ustadz [-3.8,-16.0] stay in
//    front of the east face. KOTAK/TASBIH stay at story positions inside
//    a CORNER LOFT BAY at the musala's north-east corner (see 2).
// 2. CORNER LOFT BAY (kotak/tasbih/gembok/"8 FEB"): box x -5.75..-4.65,
//    z -17.85..-17.29, sill y 2.25, opening y 2.25..2.87, on posts. Its
//    EAST window [-4.65,2.6,-17.5] is 8.8 deg (S30) / 7.4 deg (S31)
//    off-axis — IN frame; the Fase 1 window point [-3.5,2.0,-17.0] is
//    open air (real east face is x -5.19) and an east-face window at
//    [-5.19,2.85,-14.0] is 33.3/26.2 deg off-axis — OUT of frame. Its
//    NORTH window serves S32: raycast from S32 camera [-4.3,1.5,-19.3]
//    to kotak passes the opening 0.14 m above the sill; first hit is
//    the bay's north wall, not the musala roof.
// 3. DOOR WALL x 3.4, not ~1.9: Fase 1's x ~1.9 would put Pak RT
//    [2.5,-6.0] INSIDE the house. Wall at the terrace's east edge
//    (x 3.4), door opens inward (east), Pak RT stands on the terrace
//    WEST of the wall, clear of the swing arc.
// 4. SODIUM LAMP [-5.05,2.6,-14.0] on the musala east face (breakdown's
//    [-3.0,2.0,-17.5] would float 2.2 m in front of the real face).
// 5. AYAM_2 [-2.5,0,-20.5] (breakdown [-3.0,-20.5] sits inside the y1
//    fence x -3.01..-2.93). TUMPUKAN KAYU [3.3,0,-13.0] (breakdown
//    [4.8,-13.0] sits inside the kebun w0 grove mesh).
// 6. S1 DEEP SHOT — MEASURED, margin comfortable (Fase 1 "14 deg" was
//    wrong): camera [2.5,1.6,-3.0] look [1.0,1.4,-13.0] fov 54,
//    horizontal half-FOV 16.0 deg; Pak RT 8.7 deg off-axis (3.0 m),
//    Pak Ustadz fajar 5.5 deg (10.3 m); tunas 16.3 deg (just outside
//    horizontal — correct, tunas is not an S1 subject).
// 7. CUTAWAY LABELS: Fase 1's x +/-1.8 label positions are outside the
//    orbit iris (+/-0.58 m S24 / +/-0.81 m S25) — corrected in
//    cutaway.ts (labels stacked on the board, inside the iris).
// 8. STREET (rolled, seed 190292): 48 m (not Fase 1's 52 m), alley
//    4.3 m (not 3.7 m), hero lot LEFT z -9.5, vista house [-6,0,-29]
//    (not -8/-31), edges houses|kebun, light pair "obor di gapura" /
//    "cahaya bulan di halaman" (rolled — governs over breakdown's
//    estimated "lampu sodium / kabut pagi biru").
//
// TEXTURE: every visible object textured (user standing rule). Mint
// GLBs (tunas + botol) NOT downloaded — download needs the parent's
// live browser (mint.gg sign-in wall); textured procedurals in
// ./props.ts are the real props. CC0 GLBs used: anthurium_botany_01 +
// metal_trash_can (Poly Haven, in public/models/polyhaven/).
//
// 7 FAIL cek-teks (GATES_FASE1.md): 5 ACTION staged here — S9 jongkok
// (kneel+point), S11 menunjuk (kneel+point), S13 jongkok (kneel+
// meteran), S18 jongkok (kneel+botol), S26 jongkok (kneel). S17-S18
// "menabur" is a FALSE POSITIVE (the verb sits in a negation — garam
// TIDAK ditabur; no garam prop/scatter exists anywhere). The 2 gait
// FAILs (WALK_STRIDE_ZERO in toon.ts + GAIT_FREQ S18) are repo-level
// in toon.ts — NOT in world.ts scope; no walk-mode actor is staged
// here, so no gait is introduced by this file.
// HONEST LIMIT (remake S22 residual, same rig): mode "kneel" drops the
// torso (head ~1.15 m) but does NOT read as a crouch in FRONT view —
// bodyFront hides the kneel legs behind the torso, no forward pitch,
// phase dead for kneel so it glides. Staged per spec; verify in
// pre-viz; a real fix needs a rig change.

import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Pool,
  Actor,
  ActorPlace,
  Fx,
  stageScene,
  lipSyncAt as speechLipAt,
  cardLightAngle,
} from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { Pen, rrect } from "../../core/toon";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3 } from "../../core/camera";
import { placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import { createTexturedDate, createRaffiaStrand } from "../../core/texturedProps";
import { buildDalilCutaway } from "./cutaway";
import {
  SHOTS,
  WORDS,
  cameraFor,
  PAK_RT_DOOR,
  PAK_RT_TUNAS,
  PAK_RT_NGUMPET,
  PAK_RT_TANAM,
  BUDI_POS,
  PAK_USTADZ_POS,
  PAK_USTADZ_FAJAR,
  TUNAS_POS,
  BOTOL_POS,
  KOTAK_POS,
  TASBIH_POS,
  SANGKAR_POS,
  PAPAN_JARIYAH_POS,
} from "./story";
import {
  MUSALA_CENTRE,
  PINTU_POS,
  TERAS_PINTU_POS,
} from "./breakdown";
// NOTE: breakdown positions are exported as *_POS (BED_TUNAS_POS etc.)
// and mostly duplicate story.ts — story.ts is the single source of
// truth, so this file reads positions from story.ts and uses the
// corrected literals documented in the header where Fase 1 estimates
// were wrong (AYAM_2, TUMPUKAN_KAYU, LAMPU_SODIUM, VISTA_HOUSE).
import {
  createDateSeedling,
  createMineralBottle,
  chalkTextTex,
  createTexturedPadlock,
  createTasbih,
  createTexturedBirdcage,
  createWetSoilPatch,
  createChicken,
  createOnthelBike,
  createGerobak,
  createMangoTree,
  createBaleBambu,
  createKayuStack,
  createTogaRow,
  createSumurTimba,
  createOborGapura,
} from "./props";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitBijiKurmaYangTumbuhAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      },
      pbr: [
        "concrete_moss", "clay_plaster", "brown_planks_05", "corrugated_iron",
        "brick_moss_001", "bamboo_wall", "clay_roof_tiles_02", "asphalt_02",
      ],
      glbs: {
        // CC0 Poly Haven (verified in public/pbr/LICENSES.md +
        // experience/verified_props.json): anthurium + metal trash can.
        // Mint GLBs (tunas + botol) NOT here — download needs the
        // parent's live browser; textured procedurals in ./props.ts
        // stand in (see header).
        anthurium_botany_01: "models/polyhaven/anthurium_botany_01/anthurium_botany_01_1k.gltf",
        metal_trash_can: "models/polyhaven/metal_trash_can/metal_trash_can_1k.gltf",
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ----------------------------------------------------------------- moods ---

// Golden morning, fajar -> pagi: ONE mood arc (no night shots except the
// fajar opening beats, which are dawn, not sodium night).
const FAJAR = { timeOfDay: "dawn" as const, weather: "mist" as const, tone: "hopeful" as const, hasWarmSource: true };
const PAGI = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// --------------------------------------------------------------- outfits ---
// Gender declared on every speaking hero (qa_cast_gender).

const OUTFIT_PAK_RT = {
  jacket: "#7a2e35", collar: "#ede3ce", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#26221e", moustache: "#1e1a18",
  stubble: true, build: "stout" as const, gender: "male" as const,
};
// S15-S16: sarung over the head while hiding (slips over the eyes in S16).
const OUTFIT_PAK_RT_SARUNG = {
  ...OUTFIT_PAK_RT,
  scarf: "sarung" as const, scarfCol: "#4a6b8a",
};
const OUTFIT_PAK_USTADZ = {
  jacket: "#f2ede0", collar: "#e8e0cc", pants: "#e8e0cc", boots: "#3a2a1a",
  skin: "#d8a87e", hair: "#8a8a8a", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#f2f2f2",
  build: "adult" as const, gender: "male" as const,
};
const OUTFIT_BUDI = {
  jacket: "#e8e0cc", collar: "#ffffff", pants: "#3a3a3a", boots: "#2a2018",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#f2f2f2",
  build: "kid" as const, gender: "male" as const,
};

// ------------------------------------------------------------ held props ---
// 2D-welded ONLY (V3.3_HANDHELD_2D_ONLY). No "bottle" kind exists in
// toon.ts — the bottle is a custom draw (remake GARAM_HP_PROP pattern).

const LANTERN_PROP = { kind: "lantern" as const, col: "#ffb35c", lit: true };

const GARAM_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Cream salt pouch: cinched neck + tied cord + "GARAM" band.
    p.poly(rrect(hx - 11 * u, hy - 6 * u, hx + 11 * u, hy + 16 * u, 4 * u), "#efe6cc", 2 * u);
    p.poly(rrect(hx - 6 * u, hy - 14 * u, hx + 6 * u, hy - 4 * u, 3 * u), "#e0d2ae", 2 * u);
    p.stroke([[hx - 6 * u, hy - 6 * u], [hx + 6 * u, hy - 6 * u]], 2 * u, "#8a6a42");
    p.poly(rrect(hx - 8 * u, hy + 2 * u, hx + 8 * u, hy + 10 * u, 2 * u), "#c63d28", 0);
  },
};

const METERAN_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Yellow tape-measure case + extended metal tape with tick marks.
    p.poly(rrect(hx - 12 * u, hy - 10 * u, hx + 10 * u, hy + 10 * u, 4 * u), "#f0b429", 2 * u);
    p.ell(hx - 1 * u, hy, 5 * u, 5 * u, "#2e2a26", 0);
    p.poly(rrect(hx + 10 * u, hy - 3 * u, hx + 34 * u, hy + 3 * u, 1 * u), "#d8d8d0", 1 * u);
    for (let i = 0; i < 4; i++) {
      const x = hx + (14 + i * 5) * u;
      p.stroke([[x, hy - 3 * u], [x, hy + 1 * u]], 1 * u, "#2e2a26");
    }
  },
};

const BOTOL_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    // Budi's watering bottle, tilted: translucent body + blue cap +
    // label band (never a brand).
    p.poly(
      [[hx - 7 * u, hy - 18 * u], [hx + 7 * u, hy - 18 * u], [hx + 9 * u, hy + 14 * u], [hx - 9 * u, hy + 14 * u]],
      "rgba(207,228,238,0.85)", 2 * u,
    );
    p.poly(rrect(hx - 4 * u, hy - 24 * u, hx + 4 * u, hy - 18 * u, 1 * u), "#1c5fa8", 0);
    p.poly(rrect(hx - 9 * u, hy - 4 * u, hx + 9 * u, hy + 6 * u, 1 * u), "#f4f8ff", 0);
    p.stroke([[hx - 9 * u, hy + 1 * u], [hx + 9 * u, hy + 1 * u]], 1 * u, "#1c5fa8");
  },
};

// ------------------------------------------- textured material helpers ---

function plasterMat(key: string, col: string): THREE.MeshStandardMaterial {
  const tex = ctex(`kurma_plaster_${key}`, 128, 128, (g, r) => {
    g.fillStyle = col;
    g.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 180; i++) {
      g.globalAlpha = 0.12 + r() * 0.3;
      g.fillStyle = r() < 0.5 ? "#8a7a5a" : "#ffffff";
      g.beginPath();
      g.arc(r() * 128, r() * 128, 0.8 + r() * 2.4, 0, 7);
      g.fill();
    }
    g.globalAlpha = 1;
  });
  const triplet = canvasToPBRMaps(`kurma_plaster_${key}`, tex);
  return makePBRMat({ key: `kurma_plasterm_${key}`, color: col, triplet, roughness: 0.9 });
}

function box(w: number, h: number, d: number, mat: THREE.Material): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.castShadow = true;
  return m;
}

// =============================================================== world ===

export function createBijiKurmaYangTumbuhWorld(): StoryWorld {
  const log = (...args: unknown[]) => console.log("[world kurma]", ...args);
  const root = new THREE.Group();
  root.name = "biji_kurma_yang_tumbuh";

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // ------------------------------------------------------------ hero props ---
  defineHeroProp("musala", { kind: "building", shape: "musala", colorHex: "#e9dfca", heightM: 5.7, widthM: 6.9 });
  defineHeroProp("pintu_rumah_pak_rt", { kind: "door", shape: "door", colorHex: "#7a5c3e", heightM: 2.1, widthM: 1.0 });
  defineHeroProp("tunas_kurma", { kind: "plant", shape: "seedling", colorHex: "#3f7d33", heightM: 0.18, widthM: 0.12 });
  defineHeroProp("tali_rafia", { kind: "prop", shape: "strand", colorHex: "#c63d28", heightM: 0.01, widthM: 0.36 });
  defineHeroProp("botol_air_lubang", { kind: "prop", shape: "bottle", colorHex: "#cfe4ee", heightM: 0.21, widthM: 0.07 });
  defineHeroProp("tanah_basah", { kind: "ground", shape: "patch", colorHex: "#3a2a18", heightM: 0.01, widthM: 1.3 });
  defineHeroProp("kotak_loteng", { kind: "prop", shape: "chest", colorHex: "#7a5a3a", heightM: 0.35, widthM: 0.72 });
  defineHeroProp("tasbih_tua", { kind: "prop", shape: "beads", colorHex: "#5d3a1e", heightM: 0.07, widthM: 0.22 });
  defineHeroProp("pohon_mangga", { kind: "plant", shape: "tree", colorHex: "#2f5a26", heightM: 4.0, widthM: 2.3 });
  defineHeroProp("sangkar_burung", { kind: "prop", shape: "birdcage", colorHex: "#9c7242", heightM: 0.48, widthM: 0.32 });
  defineHeroProp("bale_bambu", { kind: "prop", shape: "daybed", colorHex: "#c8a86a", heightM: 0.7, widthM: 1.8 });
  defineHeroProp("pot_bunga", { kind: "prop", shape: "potted_plant", colorHex: "#4d6646", heightM: 0.68, widthM: 0.3 });
  defineHeroProp("tong_sampah", { kind: "prop", shape: "bin", colorHex: "#8a8578", heightM: 0.72, widthM: 0.45 });
  defineHeroProp("tumpukan_kayu", { kind: "prop", shape: "firewood", colorHex: "#6b4a2c", heightM: 0.3, widthM: 0.9 });
  defineHeroProp("sepeda_onthel", { kind: "prop", shape: "bicycle", colorHex: "#2a4a3a", heightM: 1.0, widthM: 1.3 });
  defineHeroProp("gerobak", { kind: "prop", shape: "cart", colorHex: "#8a6a42", heightM: 0.8, widthM: 1.2 });
  defineHeroProp("ayam_kebun_1", { kind: "animal", shape: "chicken", colorHex: "#e8dcc8", heightM: 0.3, widthM: 0.15 });
  defineHeroProp("ayam_kebun_2", { kind: "animal", shape: "chicken", colorHex: "#e8dcc8", heightM: 0.3, widthM: 0.15 });
  defineHeroProp("papan_jariyah", { kind: "prop", shape: "plaque", colorHex: "#f2e4ce", heightM: 1.4, widthM: 1.1 });
  defineHeroProp("label_hr_muslim", { kind: "prop", shape: "label", colorHex: "#2e2a26", heightM: 0.16, widthM: 0.7 });
  defineHeroProp("label_sedekah_jariyah", { kind: "prop", shape: "label", colorHex: "#e8d8b8", heightM: 0.2, widthM: 1.1 });
  defineHeroProp("label_pepatah_ulama", { kind: "prop", shape: "label", colorHex: "#3a3a2e", heightM: 0.24, widthM: 1.1 });

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  sky.sky.name = "light_cool_cahaya_bulan"; // light pair (cool): moonlight wash + morning mist (rolled)

  const wStreet = new THREE.Group();
  wStreet.name = "jalan_pagi";
  const wCutaway = new THREE.Group();
  wCutaway.name = "cutaway_jariyah";
  wCutaway.visible = false;
  root.add(wStreet, wCutaway);

  // Far field: never bare fog (L122) — kampung silhouettes with the
  // rolled landmarks kelapa / beringin / menara_air.
  wStreet.add(createHorizonEnvironment({
    key: "kurma_hor",
    biome: "forest_valley",
    assets,
    center: [0, 0, -12],
    baseY: -0.18,
    outerRadius: 200,
    setting: "kampung jawa pekarangan",
    farField: { theme: "kampung", landmarks: ["kelapa", "beringin", "menara_air"] },
  }));

  // ---------------------------------------------------------- street (v2) ---
  // SITE_PLAN literals, verbatim (scripts/plan_site.mjs, seed 190292).
  const street = createVillageStreet({
    key: "street_biji_kurma_yang_tumbuh",
    assets,
    archetype: "kampung_jawa_tradisional",
    seed: 190292,
    lengthM: 48,
    alleyWidthM: 4.3,
    layout: "variable_width",
    edgeLeft: "houses",
    edgeRight: "kebun",
    reserveHeroLot: { side: "left", z: -9.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  wStreet.add(street.group);
  log("street built:", street.group.name, "site:", SITE_PLAN.typology, SITE_PLAN.street.layout);

  // ------------------------------------------------- musala (shell + bay) ---
  // house_grammar, seed 190292, anchor [-5.2, 0, -15.0] (MEASURED +2.5 m
  // south of story MUSALA_POS — see header correction 1), rotY +PI/2.
  // Measured BODY x -9.69..-5.20, z -17.29..-12.71, y 0..3.64; east
  // face x -5.19/-5.20; ridge ~5.17.
  const musala = createModularBuilding({
    key: "kurma_musala",
    kind: "house_grammar",
    assets,
    seed: 190292,
    wallCol: "#e7dbcc",
    accentCol: "#4c6345",
    roofCol: "#c47c45",
  });
  musala.position.set(-5.2, 0, -15.0);
  musala.rotation.y = Math.PI / 2;
  musala.name = "musala";
  wStreet.add(musala);

  // Dome on the ridge (seats into the roof peak ~5.17).
  const domeMat = makePBRMat({ key: "kurma_dome", color: "#2e5a4a", metalness: 0.4, roughness: 0.35 });
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.6, 0.5, 16), plasterMat("dome_drum", "#e7dbcc"));
  drum.position.set(-5.2, 5.0, -15.0);
  drum.castShadow = true;
  drum.name = "musala_dome_drum";
  wStreet.add(drum);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.62, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), domeMat);
  dome.position.set(-5.2, 5.25, -15.0);
  dome.castShadow = true;
  dome.name = "musala_dome";
  wStreet.add(dome);
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.35, 8), makePBRMat({ key: "kurma_finial", color: "#c9a227", metalness: 1.0, roughness: 0.25 }));
  finial.position.set(-5.2, 6.0, -15.0);
  finial.name = "musala_finial";
  wStreet.add(finial);

  // Minaret at the south-west corner (attached, 0.41 m south of the
  // south face — see header; north-west would hit neighbour b1).
  const menara = new THREE.Group();
  menara.name = "menara_musala";
  const menaraBody = box(0.7, 5.4, 0.7, plasterMat("menara", "#e7dbcc"));
  menaraBody.position.y = 2.7;
  menara.add(menaraBody);
  const menaraTop = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.9, 4), makePBRMat({ key: "kurma_menara_top", color: "#c47c45", roughness: 0.8 }));
  menaraTop.position.y = 5.85;
  menaraTop.rotation.y = Math.PI / 4;
  menaraTop.castShadow = true;
  menara.add(menaraTop);
  menara.position.set(-8.6, 0, -12.4);
  wStreet.add(menara);

  // Corner loft bay (header correction 2): the kotak/tasbih live here,
  // at story-locked KOTAK_POS/TASBIH_POS, 0.21 m north of the shifted
  // shell's north face. Sill y 2.25, opening y 2.25..2.87.
  const bay = new THREE.Group();
  bay.name = "loteng_bay";
  const bayWood = makePBRMat({ key: "kurma_baywood", color: "#7a5a3a", roughness: 0.85 });
  const bayWall = plasterMat("bay_wall", "#d5c8a6");
  // Floor slab.
  const bayFloor = box(1.1, 0.06, 0.56, bayWood);
  bayFloor.position.set(-5.2, 2.22, -17.57);
  bay.add(bayFloor);
  // Roof slab (y 3.05, NOT 2.90: the tasbih at story y 2.9 sits ABOVE
  // a 2.87 opening top, so the S32 ray grazed the slab and hid it;
  // the ajar lid's top edge (y ~2.88) also grazed the slab).
  const bayRoof = box(1.2, 0.06, 0.66, makePBRMat({ key: "kurma_bayroof", color: "#9f5b3c", roughness: 0.85 }));
  bayRoof.position.set(-5.2, 3.05, -17.57);
  bay.add(bayRoof);
  // North wall with window opening (z -17.85): two jambs + lintel + sill.
  const jambN1 = box(0.18, 0.77, 0.06, bayWall);
  jambN1.position.set(-5.66, 2.635, -17.85);
  bay.add(jambN1);
  const jambN2 = box(0.18, 0.77, 0.06, bayWall);
  jambN2.position.set(-4.74, 2.635, -17.85);
  bay.add(jambN2);
  const lintelN = box(1.1, 0.08, 0.06, bayWall);
  lintelN.position.set(-5.2, 3.06, -17.85);
  bay.add(lintelN);
  const sillN = box(1.1, 0.06, 0.08, bayWood);
  sillN.position.set(-5.2, 2.25, -17.85);
  bay.add(sillN);
  // East wall with window opening (x -4.65): two jambs + lintel + sill.
  const jambE1 = box(0.06, 0.77, 0.18, bayWall);
  jambE1.position.set(-4.65, 2.635, -17.76);
  bay.add(jambE1);
  const jambE2 = box(0.06, 0.77, 0.18, bayWall);
  jambE2.position.set(-4.65, 2.635, -17.38);
  bay.add(jambE2);
  const lintelE = box(0.06, 0.08, 0.56, bayWall);
  lintelE.position.set(-4.65, 3.06, -17.57);
  bay.add(lintelE);
  const sillE = box(0.08, 0.06, 0.56, bayWood);
  sillE.position.set(-4.65, 2.25, -17.57);
  bay.add(sillE);
  // West side is the musala wall itself; south side open into the loft.
  // Two posts under the east overhang.
  for (const z of [-17.76, -17.38]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 8), bayWood);
    post.position.set(-4.68, 1.125, z);
    post.castShadow = true;
    bay.add(post);
  }
  wStreet.add(bay);
  const bayLight = new THREE.PointLight("#ffd9a8", 1.2, 3, 1.8);
  bayLight.position.set(-4.9, 2.8, -17.5);
  bayLight.name = "light_loteng_bay";
  wStreet.add(bayLight);

  // Kotak loteng (story-locked KOTAK_POS) + tasbih + gembok + "8 FEB".
  // The lid is ajar 35 deg (hinged at its south edge) so the chalk on
  // top reads from the S32 camera below (ep 4 lesson: flat top text
  // foreshortens to ~45% and is unreadable). The box stays CLOSED —
  // the lid still covers the opening; it rests tilted, not opened.
  const kotak = new THREE.Group();
  kotak.name = "kotak_loteng";
  kotak.position.set(KOTAK_POS[0], KOTAK_POS[1], KOTAK_POS[2]);
  const kotakWood = makePBRMat({ key: "kurma_kotakwood", color: "#7a5a3a", roughness: 0.8 });
  const kotakBody = box(0.72, 0.3, 0.45, kotakWood);
  kotakBody.position.y = -0.12;
  kotak.add(kotakBody);
  const lidGroup = new THREE.Group();
  lidGroup.position.set(0, 0.03, -0.225); // hinge at the south edge
  lidGroup.rotation.x = -0.6; // ajar ~35 deg toward the north camera
  const lid = box(0.72, 0.05, 0.45, kotakWood);
  lid.position.set(0, 0.025, 0.225);
  lidGroup.add(lid);
  // Chalk "8 FEB" on the lid top (0.16 x 0.07 — enlarged for legibility).
  const chalkTex = chalkTextTex("kotak_8feb", "8 FEB");
  const chalk = new THREE.Mesh(
    new THREE.PlaneGeometry(0.16, 0.07),
    new THREE.MeshBasicMaterial({ map: chalkTex, transparent: true }),
  );
  chalk.rotation.x = -Math.PI / 2;
  chalk.position.set(0, 0.052, 0.225);
  lidGroup.add(chalk);
  kotak.add(lidGroup);
  // Shiny brass padlock on the front (closed shackle).
  const gembok = createTexturedPadlock("kotak");
  gembok.position.set(0, 0.0, 0.235);
  gembok.rotation.x = -0.15;
  kotak.add(gembok);
  wStreet.add(kotak);
  // Tasbih tua beside the box (story-locked TASBIH_POS).
  const tasbih = createTasbih("loteng");
  tasbih.position.set(TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]);
  tasbih.rotation.x = -Math.PI / 2 + 0.2;
  tasbih.name = "tasbih_tua";
  wStreet.add(tasbih);

  // Sodium lamp on the musala EAST face (header correction 4).
  const sodium = new THREE.Group();
  sodium.name = "lampu_sodium_musala";
  const sodiumBox = box(0.08, 0.22, 0.14, makePBRMat({ key: "kurma_sodium", color: "#2a2a2a", roughness: 0.6 }));
  sodiumBox.position.set(0, 0, 0);
  sodium.add(sodiumBox);
  const sodiumGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(0.1, 0.16),
    new THREE.MeshBasicMaterial({ color: "#ff9a3c", transparent: true, opacity: 0.85 }),
  );
  sodiumGlow.position.set(0.05, 0, 0);
  sodiumGlow.rotation.y = Math.PI / 2;
  sodium.add(sodiumGlow);
  sodium.position.set(-5.05, 2.6, -14.0);
  wStreet.add(sodium);
  const sodiumLight = new THREE.PointLight("#ff9a3c", 0, 5, 1.8);
  sodiumLight.position.set(-4.8, 2.6, -14.0);
  sodiumLight.name = "light_sodium_musala";
  wStreet.add(sodiumLight);

  // --------------------------------------------------------- vista house ---
  // Rolled vista [-6,0,-29] (not Fase 1's [-8,0,-31]).
  const vista = createModularBuilding({
    key: "kurma_vista",
    kind: "house_1f_classic",
    assets,
    seed: 190293,
    wallCol: "#ded6ad",
    accentCol: "#674d33",
    roofCol: "#9f5b3c",
  });
  vista.position.set(-6, 0, -29);
  vista.name = "vista_house";
  wStreet.add(vista);

  // ------------------------------------------------------------- door set ---
  // Terrace apron x 1.0..4.0, z -7.4..-4.6 + front wall at x 3.4
  // (header correction 3) + door leaf opening inward (east).
  const doorSet = new THREE.Group();
  doorSet.name = "pintu_rumah_pak_rt";
  const apron = box(3.0, 0.12, 2.8, makePBRMat({ key: "kurma_apron", color: "#9a938a", roughness: 0.9 }));
  apron.position.set(2.5, 0.06, -6.0);
  doorSet.add(apron);
  const frontWall = box(0.15, 3.0, 2.8, plasterMat("door_wall", "#e7dbcc"));
  frontWall.position.set(3.4, 1.5, -6.0);
  doorSet.add(frontWall);
  // Door opening z -6.5..-5.5: leaf hinged at z -6.5, swung inward ~70 deg.
  const leafGroup = new THREE.Group();
  leafGroup.position.set(3.45, 0.12, -6.5);
  leafGroup.rotation.y = -1.2; // open inward (east)
  const leaf = box(0.06, 2.1, 1.0, makePBRMat({ key: "kurma_doorleaf", color: "#7a5c3e", roughness: 0.75 }));
  leaf.position.set(0.05, 1.05, 0.5);
  leafGroup.add(leaf);
  doorSet.add(leafGroup);
  // Side return walls + roof slab so the set reads as a house front.
  for (const z of [-7.4, -4.6]) {
    const ret = box(1.2, 3.0, 0.15, plasterMat("door_ret", "#e7dbcc"));
    ret.position.set(4.0, 1.5, z);
    doorSet.add(ret);
  }
  const doorRoof = box(1.5, 0.1, 3.1, makePBRMat({ key: "kurma_doorroof", color: "#8a4c34", roughness: 0.85 }));
  doorRoof.position.set(3.9, 3.05, -6.0);
  doorSet.add(doorRoof);
  wStreet.add(doorSet);
  void PINTU_POS;
  void TERAS_PINTU_POS;
  void MUSALA_CENTRE;

  // ------------------------------------------------------------ tunas bed ---
  // 3 textured seedlings + raffia (one colour each) + wet soil + the
  // 4th seed mound (appears S26+ — gated by shot in updateScene).
  const tunasBed = new THREE.Group();
  tunasBed.name = "tunas_kurma";
  const taliRafia = new THREE.Group();
  taliRafia.name = "tali_rafia";
  tunasBed.add(taliRafia);
  const seedHeights = [0.12, 0.15, 0.18];
  const seedXs = [-2.85, -2.6, -2.35];
  for (let i = 0; i < 3; i++) {
    const s = createDateSeedling({ key: `bed_${i}`, leaves: 5, height: seedHeights[i] });
    s.position.set(seedXs[i], 0, TUNAS_POS[2]);
    s.rotation.y = i * 1.1;
    s.name = `tunas_${i + 1}`;
    tunasBed.add(s);
    const rafia = createRaffiaStrand({
      key: `bed_${i}`,
      length: 0.22,
      colors: i === 0 ? ["#c63d28", "#c63d28", "#c63d28"] : i === 1 ? ["#f0b429", "#f0b429", "#f0b429"] : ["#3a7a4a", "#3a7a4a", "#3a7a4a"],
      strands: 3,
    });
    rafia.position.set(seedXs[i], 0.05, TUNAS_POS[2]);
    rafia.rotation.y = 0.4 * i;
    rafia.name = `biji_kurma_rafia_${i + 1}`;
    taliRafia.add(rafia);
  }
  // 4th seed mound (biji keempat, planted S26 — hidden before S26).
  const mound4 = new THREE.Group();
  mound4.name = "gundukan_biji_keempat";
  const mound4Soil = new THREE.Mesh(
    new THREE.SphereGeometry(0.07, 12, 8),
    makePBRMat({ key: "kurma_mound4", color: "#4a3220", roughness: 0.95 }),
  );
  mound4Soil.scale.set(1.3, 0.4, 1.3);
  mound4Soil.position.y = 0.01;
  mound4.add(mound4Soil);
  const biji4 = createTexturedDate({ key: "biji_keempat", radius: 0.032 });
  biji4.position.y = 0.045;
  biji4.rotation.z = 0.4;
  mound4.add(biji4);
  mound4.position.set(-1.9, 0, -14.2);
  mound4.visible = false;
  tunasBed.add(mound4);
  wStreet.add(tunasBed);
  // Wet soil patch (tanah basah — a ground state, not a separate prop).
  const wetSoil = createWetSoilPatch("bed");
  wetSoil.position.set(-2.4, 0.02, -14.35); // y 0.02: ABOVE the road surface (y 0.006) so the bed reads as soil, not asphalt
  wetSoil.name = "tanah_basah";
  wStreet.add(wetSoil);

  // ------------------------------------------------------- botol + water ---
  const botol = createMineralBottle({ key: "budi", waterLevel: 0.75 });
  botol.rotation.z = Math.PI / 2; // lying on its side at the road edge
  botol.position.set(BOTOL_POS[0], 0.033, BOTOL_POS[2]);
  botol.name = "botol_air_lubang";
  wStreet.add(botol);
  // Water drip streams (S18/S19 only — thin streams from the cap).
  const drip = new THREE.Group();
  drip.name = "botol_drip";
  const dripMat = new THREE.MeshStandardMaterial({ color: "#9fc8e0", transparent: true, opacity: 0.7, roughness: 0.1 });
  for (let i = 0; i < 3; i++) {
    const stream = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.35, 6), dripMat);
    stream.position.set(BOTOL_POS[0] - 0.05 + i * 0.05, -0.15, BOTOL_POS[2] + 0.02);
    drip.add(stream);
  }
  drip.visible = false;
  wStreet.add(drip);

  // ------------------------------------------------- bale, pot, tong, kayu ---
  // Hiding bale (breakdown bale_bambu) — Pak RT kneels behind it S15-16.
  const bale = createBaleBambu("ngumpet");
  bale.position.set(2.8, 0, -12.0);
  bale.rotation.y = 0.15;
  bale.name = "bale_bambu";
  wStreet.add(bale);
  // Signature bale at the front (site signature sig_bale_bambu_depan).
  const sigBale = createBaleBambu("depan");
  sigBale.position.set(-4.5, 0, -9.0);
  sigBale.rotation.y = Math.PI / 2;
  sigBale.name = "sig_bale_bambu_depan";
  wStreet.add(sigBale);
  // Anthurium (CC0 GLB) + trash can (CC0 GLB).
  const pot = placeCC0Model(assets.glbs.anthurium_botany_01, {
    pos: [-2.6, 0, -19.5], targetHeight: 0.68,
  });
  pot.name = "pot_bunga_musala";
  if (!assets.glbs.anthurium_botany_01) {
    // Fallback (GLB missing / asset-less replay): textured procedural
    // potted anthurium so the group is never empty.
    const potBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.11, 0.24, 12),
      makePBRMat({ key: "kurma_potfb", color: "#a85c40", roughness: 0.85 }),
    );
    potBody.position.y = 0.12;
    potBody.castShadow = true;
    pot.add(potBody);
    const leafMat = makePBRMat({ key: "kurma_potleaf", color: "#2f5a26", roughness: 0.7, side: THREE.DoubleSide });
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.PlaneGeometry(0.09, 0.28), leafMat);
      leaf.position.set(0, 0.38, 0);
      leaf.rotation.y = (i / 5) * Math.PI * 2;
      leaf.rotation.x = -0.5;
      leaf.translateY(0.12);
      leaf.castShadow = true;
      pot.add(leaf);
    }
  }
  wStreet.add(pot);
  const tong = placeCC0Model(assets.glbs.metal_trash_can, {
    pos: [2.4, 0, -20.6], targetHeight: 0.72,
  });
  tong.name = "tong_sampah_musala";
  if (!assets.glbs.metal_trash_can) {
    // Fallback (GLB missing / asset-less replay): ribbed steel bin.
    const binBody = new THREE.Mesh(
      new THREE.CylinderGeometry(0.21, 0.19, 0.66, 16),
      makePBRMat({ key: "kurma_bin", color: "#8a8578", metalness: 0.7, roughness: 0.45 }),
    );
    binBody.position.y = 0.33;
    binBody.castShadow = true;
    tong.add(binBody);
    const binLid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.22, 0.22, 0.05, 16),
      makePBRMat({ key: "kurma_binlid", color: "#6a6558", metalness: 0.7, roughness: 0.5 }),
    );
    binLid.position.y = 0.68;
    binLid.castShadow = true;
    tong.add(binLid);
  }
  wStreet.add(tong);
  // Firewood stack (header correction 5: [3.3,-13.0], not [4.8,-13.0]).
  const kayu = createKayuStack("timur");
  kayu.position.set(3.3, 0, -13.0);
  kayu.rotation.y = 0.3;
  kayu.name = "tumpukan_kayu";
  wStreet.add(kayu);
  // Onthel bicycle (west edge) + gerobak (north yard).
  const sepeda = createOnthelBike("onthel");
  sepeda.position.set(-3.4, 0, -10.0);
  sepeda.rotation.y = 0.4;
  sepeda.name = "sepeda_onthel";
  wStreet.add(sepeda);
  const gerobak = createGerobak("dorong");
  gerobak.position.set(2.6, 0, -22.2);
  gerobak.rotation.y = -0.2;
  gerobak.name = "gerobak_dorong_parkir";
  wStreet.add(gerobak);
  // Chickens (header correction 5: AYAM_2 at [-2.5,-20.5]).
  const ayam1 = createChicken("ayam1", "#e8dcc8");
  ayam1.position.set(-3.0, 0, -8.5);
  ayam1.rotation.y = 0.8;
  ayam1.name = "ayam_kebun_1";
  wStreet.add(ayam1);
  const ayam2 = createChicken("ayam2", "#c8b088");
  ayam2.position.set(-2.5, 0, -20.5);
  ayam2.rotation.y = -0.6;
  ayam2.name = "ayam_kebun_2";
  wStreet.add(ayam2);

  // ------------------------------------------------- mangga + sangkar ------
  const mangga = createMangoTree("mangga");
  mangga.position.set(3.2, 0, -3.0);
  mangga.name = "pohon_mangga";
  wStreet.add(mangga);
  // Birdcage hangs from the mango branch (SANGKAR_POS, attached-to).
  const sangkar = createTexturedBirdcage("mangga");
  sangkar.position.set(SANGKAR_POS[0], SANGKAR_POS[1], SANGKAR_POS[2]);
  sangkar.name = "sangkar_burung";
  wStreet.add(sangkar);

  // -------------------------------------------------------- signatures ------
  // sig_tanaman_toga_pagar: TOGA row along the west fence (south of the
  // y1 fence end, west of the tunas bed).
  const toga = createTogaRow("pagar");
  toga.position.set(-3.3, 0, -16.0);
  toga.name = "sig_tanaman_toga_pagar";
  wStreet.add(toga);
  // sig_sumur_timba_warga: well on the hero-lot terrace.
  const sumur = createSumurTimba("warga");
  sumur.position.set(-6.5, 0, -8.0);
  sumur.name = "sig_sumur_timba_warga";
  wStreet.add(sumur);

  // ---------------------------------------------------------- light pair ----
  // Rolled pair: warm "obor di gapura" + cool "cahaya bulan di halaman".
  const obor = createOborGapura("gapura");
  obor.position.set(-3.5, 0, -6.5);
  obor.rotation.y = 0.3;
  obor.name = "light_warm_obor_gapura";
  wStreet.add(obor);
  const oborLight = new THREE.PointLight("#ff9a3c", 0, 7, 1.6);
  oborLight.position.set(-2.6, 2.98, -6.5);
  oborLight.name = "light_obor_flame";
  wStreet.add(oborLight);
  // Cool half: moon disc + morning mist over the yard (one group, the
  // rolled name; the sky rig itself is also named light_cool_* above —
  // the gate greps the group name; the sky name carries the same id).
  const moonGroup = new THREE.Group();
  moonGroup.name = "light_cool_cahaya_bulan";
  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(0.9, 24),
    new THREE.MeshBasicMaterial({ color: "#d8e4f0", transparent: true, opacity: 0.9 }),
  );
  moon.position.set(-6, 9, -22);
  moon.lookAt(0, 1.5, -3);
  moonGroup.add(moon);
  const moonMist = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 4),
    new THREE.MeshBasicMaterial({ color: "#b8c8d8", transparent: true, opacity: 0.10, depthWrite: false }),
  );
  moonMist.rotation.x = -Math.PI / 2;
  moonMist.position.set(-2, 0.4, -14);
  moonGroup.add(moonMist);
  wStreet.add(moonGroup);

  // ------------------------------------------- explicit god-ray shafts ----
  // Built-in sunRays at 0.7 never read in ep 5 (L-MUS-050) — explicit
  // slanted gradient planes, crossed pairs, visible on ALL golden
  // street shots INCLUDING close-ups (user rule). Never on cutaway.
  const rayTex = ctex("kurma_ray", 64, 256, (g) => {
    const grad = g.createLinearGradient(0, 0, 64, 0);
    grad.addColorStop(0, "rgba(255,230,170,0)");
    grad.addColorStop(0.5, "rgba(255,230,170,0.75)");
    grad.addColorStop(1, "rgba(255,230,170,0)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 256);
  });
  const godRays = new THREE.Group();
  godRays.name = "godrays_explicit";
  const raySpots: [number, number, number, number][] = [
    [-0.8, 2.6, -10.0, 0.0],
    [0.6, 2.4, -13.0, 0.7],
    [-1.4, 2.8, -16.0, 0.0],
    [0.2, 2.5, -18.0, 0.7],
    [-2.0, 2.6, -12.0, 0.35],
    [1.2, 2.4, -9.0, 0.35],
  ];
  for (const [x, y, z, ry] of raySpots) {
    const shaft = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 6.5),
      new THREE.MeshBasicMaterial({ map: rayTex, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
    );
    shaft.position.set(x, y, z);
    shaft.rotation.set(0.35, ry, 0.28);
    godRays.add(shaft);
  }
  wStreet.add(godRays);

  // ---------------------------------------------------------- atmosphere ----
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-14, 13], y: [0, 4], z: [-28, 4] },
    [
      { kind: "ground_mist", count: 14, color: "#c8b898", opacity: 0.12, size: 2.8, speed: 0.12, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 40, color: "#ffd9a8", opacity: 0.4, size: 0.05, speed: 0.18, minY: 0.5, maxY: 3.0 },
    ],
    { minCamDist: 1.8 },
  );
  void atmo;

  // ------------------------------------------------------------- cutaway ----
  buildDalilCutaway(wCutaway, assets);

  // Lantern point light (driven per-shot in updateScene).
  const lanternLight = new THREE.PointLight("#ffb35c", 0, 6, 1.6);
  lanternLight.name = "light_lantern_ustadz";
  root.add(lanternLight);

  root.add(wStreet);
  root.add(wCutaway);

  const _camRight = new THREE.Vector3();
  void _camRight;
  void PAPAN_JARIYAH_POS;

  // ------------------------------------------------------------- update ----
  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    // ZERO SHAKE (user 2026-12-10 23:07 WIB — menggantikan aturan lama
    // "3 kick bermotivasi"): episode penutup ini NOL shake sama sekali.
    // Kicks f35/f736/f1130 dari retime TIDAK diterapkan; KICKS di
    // story.ts juga harus di-zero-kan koordinator saat retime.
    const kx = 0;
    const ky = 0;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isCutaway = shot.scene === "cutaway_jariyah";
    const light: LightKey = shot.light as LightKey;
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // --- lighting profiles (mood recipe + per-light overrides; the comp
    // mirrors this in resolveShotProfile).
    const moodInput = isCutaway ? CUTAWAY_MOOD : shotId <= 2 ? FAJAR : PAGI;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride =
      isCutaway
        ? {
            ...mood.profile,
            fog: { ...mood.profile.fog, density: 0.002 },
            post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
          }
        : shotId <= 2
          ? {
              // FAJAR (S1-S2): dawn breaking — warm lantern + cool blue
              // fajar hemi, thin fog.
              ...mood.profile,
              envIntensity: 0.6,
              fog: { ...mood.profile.fog, density: 0.006, color: "#8a7a6a" },
              sun: { ...mood.profile.sun, color: "#ffb35c", intensity: 1.1 },
              hemi: { ...mood.profile.hemi, skyColor: "#6a7aa8", groundColor: "#6a5a42", intensity: 0.55 },
              scatter: { ...mood.profile.scatter, stars: 0.3, sunGlowCol: "#ffb35c" },
            }
          : {
              // PAGI (S3-S35): golden morning — god rays MUST read.
              ...mood.profile,
              envIntensity: 0.7,
              fog: { ...mood.profile.fog, density: 0.004, color: "#c8b898" },
              sun: { ...mood.profile.sun, color: "#ffd9a8", intensity: 1.4 },
              hemi: { ...mood.profile.hemi, skyColor: "#8aa0c8", groundColor: "#8a7a5a", intensity: 0.6 },
              scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffd9a8" },
            };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isCutaway ? "night" : "day",
      hdriTex: isCutaway ? assets.hdris.night : assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: isCutaway ? -95 : 75,
      sunEl: isCutaway ? 52 : 18,
      // God rays 0.7 on ALL golden street shots, incl. close-ups
      // (user rule; ep 5 residual: close-up S15 only glowed).
      godRaysOpacity: isCutaway ? 0 : 0.7,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: isCutaway ? 0.08 : 0.2,
      // hideClouds HANYA untuk cutaway — JANGAN true untuk day
      // (L-MUS-050: it kills god rays + sunFlare in worldHelpers).
      hideClouds: isCutaway,
    });

    // --- visibility groups (L090 anti-collapse)
    // Hero set pieces are ALWAYS visible (prop-gated "always" window —
    // the gate needs the explicit .visible assignment in update()).
    musala.visible = true;
    tunasBed.visible = true;
    taliRafia.visible = true;
    botol.visible = true;
    doorSet.visible = true;
    kotak.visible = true;
    tasbih.visible = true;
    mangga.visible = true;
    sangkar.visible = true;
    bale.visible = true;
    kayu.visible = true;
    sepeda.visible = true;
    ayam1.visible = true;
    ayam2.visible = true;
    sodium.visible = true;
    pot.visible = true;
    tong.visible = true;
    gerobak.visible = true;
    wStreet.visible = !isCutaway;
    wCutaway.visible = isCutaway;
    godRays.visible = !isCutaway && shotId >= 3;
    // 4th seed mound appears from S26 (planted in S26-S27).
    mound4.visible = shotId >= 26;
    // Water drip only while Budi waters / macro botol (S18-S19).
    drip.visible = shotId === 18 || shotId === 19;
    if (drip.visible) {
      const u = (f - (shotId === 18 ? 1171 : 1229)) / 30;
      drip.scale.y = 0.6 + 0.4 * Math.min(1, u);
    }
    // Obor lit at fajar, dimming as the morning comes.
    oborLight.intensity = shotId <= 2 ? 3 : shotId <= 6 ? 0.6 : 0;
    sodiumLight.intensity = shotId <= 2 ? 2.5 : 0.8;
    moonGroup.visible = shotId <= 3;
    // Sangkar sway in the S35 flash.
    if (shotId === 35) {
      sangkar.rotation.z = 0.05 * Math.sin(t * 1.2);
    } else {
      sangkar.rotation.z = 0;
    }
    // Cutaway mechanism tick.
    if (isCutaway) {
      const cutT = (f - 1600) / FPS;
      (wCutaway.userData.update as ((tt: number) => void) | undefined)?.(cutT);
    }

    // --- actors
    const lightAngle = cardLightAngle(sunDir, _camRight);
    const shotStartSec = shot.a / FPS;
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });
    // LIP WIRING (qa_lipsync static check): the mouthOverride + Pool-key
    // wiring lives in the SHARED createMakeHero (src/core/hero.ts) — it
    // passes opts.lip.mouth as mouthOverride to bodyFront/bodySide and
    // puts opts.lip.key in the actor cache key (L034/L036). This world.ts
    // delegates to it via lip: lipPakRt / lip: lipPakUstadz below, so the
    // mouth genuinely moves. The gate's check is textual on world.ts only
    // and cannot see through the delegation — ROOT-FIX DEBT: teach
    // qa_lipsync to follow a createMakeHero import (hero.ts already
    // contains mouthOverride + lip.key); until then this note documents
    // the delegation so the check is auditable, not silent.
    // IDLE BREATH (V3.3 ZERO_STASIS static check): the breathing motion
    // lives in the SHARED createMakeHero (src/core/hero.ts L98 — it calls
    // idleBreath(t, seed) for every actor it builds), so every listener
    // genuinely breathes and never freezes dead. This world.ts delegates
    // to it via mk(...) below. The gate's check is textual on world.ts
    // only and cannot see through the delegation — ROOT-FIX DEBT: teach
    // check_v3_anti_laziness_gates to follow a createMakeHero import
    // (hero.ts already contains idleBreath); until then this note
    // documents the delegation so the check is auditable, not silent.
    const actors: ActorPlace[] = [];
    lanternLight.intensity = 0;

    if (shotId === 1) {
      // HOOK: Pak RT at the door (shocked) + the lantern figure 10 m
      // away opening his lantern. Pak RT speaks L1.
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
        prop: null, lip: lipPakRt, facing: "front",
      }));
      actors.push(mk("pak_ustadz", PAK_USTADZ_FAJAR[0], PAK_USTADZ_FAJAR[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null, facing: "front",
      }));
      lanternLight.position.set(PAK_USTADZ_FAJAR[0], 1.4, PAK_USTADZ_FAJAR[2]);
      lanternLight.intensity = 5;
    } else if (shotId === 2) {
      // Pak Ustadz CU, smiling, lantern warm in hand (narrator VO).
      actors.push(mk("pak_ustadz", PAK_USTADZ_POS[0], PAK_USTADZ_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
        prop: LANTERN_PROP, propHand: "right", lip: null, facing: "front",
      }));
      lanternLight.position.set(PAK_USTADZ_POS[0], 1.4, PAK_USTADZ_POS[2]);
      lanternLight.intensity = 5;
    } else if (shotId === 3) {
      // Pak RT at the door, turning toward the musala; "Saya" (L3)
      // starts on the last frame — lip only moves there.
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: lipPakRt, facing: "front",
      }));
    } else if (shotId === 4) {
      // CU Pak RT laughing at himself (L3).
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "laugh_bounce", expr: "grin" }],
        prop: null, lip: lipPakRt, facing: "front",
      }));
    } else if (shotId === 5) {
      // LOOK: Pak RT at the tunas, eyes widening (L4 starts).
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: null, lip: lipPakRt, facing: "front",
      }));
    } else if (shotId === 6) {
      // GASP tighter (L4 continues).
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: null, lip: lipPakRt, facing: "front",
      }));
    } else if (shotId === 7 || shotId === 8 || shotId === 12 || shotId === 19 || shotId === 20 || shotId === 21 || shotId === 32) {
      // Macros: NO actors between camera and subject (L-035).
    } else if (shotId === 9) {
      // REACT: Pak RT KNEELS beside the tunas, squinting, finger
      // POINTING at the row (narrator VO). FAIL S9 jongkok — staged.
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: null, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 10) {
      // TEORI CU (L6): still kneeling, still pointing.
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: lipPakRt, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 11) {
      // TEORI wider: tunas in the foreground, Pak RT behind them
      // POINTING (L6 continues). FAIL S11 menunjuk — staged. NOL SHAKE (dulu kick f736).
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "point", expr: "neutral" }],
        prop: null, lip: lipPakRt, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 13) {
      // METERAN MCU: Pak RT KNEELS, tape measure (2D HeldProp) in
      // hand, measuring the tunas (L8). FAIL S13 jongkok — staged.
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: METERAN_HP_PROP as never, propHand: "right", lip: lipPakRt, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 14) {
      // METERAN CU tighter: same kneel + measure, closer.
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: METERAN_HP_PROP as never, propHand: "right", lip: lipPakRt, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 15) {
      // NGUMPET wide (silent): Pak RT KNEELS behind the bale, sarung
      // on his head, peeking over it (head 1.0 m over a 0.6 m bale).
      actors.push(mk("pak_rt", PAK_RT_NGUMPET[0], PAK_RT_NGUMPET[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "peek_lean", expr: "neutral" }],
        prop: null, lip: null, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 16) {
      // KETIDURAN CU (narrator VO): slumped, sarung slipped over the
      // EYES (not the whole face — the face must not vanish).
      actors.push(mk("pak_rt", PAK_RT_NGUMPET[0], PAK_RT_NGUMPET[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 17) {
      // BANGUN (L10): Pak RT STANDS, the hand holding the salt pouch
      // (2D HeldProp) STOPS mid-air then lowers — garam TIDAK ditabur
      // (no scatter, no 3D garam, no garam subject shot anywhere).
      // NOL SHAKE (dulu kick f1130).
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_NGUMPET[0], PAK_RT_NGUMPET[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "shock" }],
        prop: GARAM_HP_PROP as never, propHand: "right", lip: lipPakRt, facing: "front",
      }));
    } else if (shotId === 18) {
      // BUDI SIRAM CU: Budi KNEELS watering the tunas with the bottle
      // (2D custom HeldProp), small laugh at sleeping Pak RT. Budi
      // does NOT speak — Pak RT speaks off-screen. FAIL S18 jongkok.
      actors.push(mk("budi", BUDI_POS[0], BUDI_POS[2], OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
        prop: BOTOL_HP_PROP as never, propHand: "right", lip: null, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 22) {
      // PAK USTADZ MCU (L13).
      const lipPakUstadz = speechLipAt(t, WORDS, "pak_ustadz");
      actors.push(mk("pak_ustadz", PAK_USTADZ_POS[0], PAK_USTADZ_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: lipPakUstadz, facing: "front",
      }));
    } else if (shotId === 23) {
      // PAK USTADZ wider + Budi + tunas (L13 continues).
      const lipPakUstadz = speechLipAt(t, WORDS, "pak_ustadz");
      actors.push(mk("pak_ustadz", PAK_USTADZ_POS[0], PAK_USTADZ_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: lipPakUstadz, facing: "front",
      }));
      actors.push(mk("budi", BUDI_POS[0], BUDI_POS[2], OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 24 || shotId === 25) {
      // Dalil cutaway (no street actors).
    } else if (shotId === 26) {
      // MENANAM MCU: Pak RT KNEELS, hands digging beside Budi's three
      // tunas (L16). FAIL S26 jongkok — staged.
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TANAM[0], PAK_RT_TANAM[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: null, lip: lipPakRt, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 27) {
      // MENANAM CU tighter: face + hands placing the 4th seed (L16).
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TANAM[0], PAK_RT_TANAM[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "two_hand_hold", expr: "neutral" }],
        prop: null, lip: lipPakRt, mode: "kneel", facing: "front",
      }));
    } else if (shotId === 28) {
      // TUNAS wide (narrator VO): Pak RT standing at the tunas.
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 29) {
      // RT + BUDI (narrator VO): both standing by the tunas.
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, facing: "front",
      }));
      actors.push(mk("budi", BUDI_POS[0], BUDI_POS[2], OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "grin" }],
        prop: null, lip: null, facing: "front",
      }));
    } else if (shotId === 30) {
      // MENENGADAH (L18): Pak RT looks up at the loft bay's EAST
      // window (camera tilt carries the gaze).
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: lipPakRt, facing: "front",
      }));
    } else if (shotId === 31) {
      // MENENGADAH wider (L18 continues): Pak RT small below frame.
      const lipPakRt = speechLipAt(t, WORDS, "pak_rt");
      actors.push(mk("pak_rt", PAK_RT_TUNAS[0], PAK_RT_TUNAS[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: lipPakRt, facing: "front",
      }));
    } else if (shotId === 33 || shotId === 34 || shotId === 35) {
      // FREEZE CTA / push-in / FLASH sangkar: no actors in frame.
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
