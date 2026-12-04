// Gorengan Naik Rp500 — World (v3.3).
// Kampung Jawa Tradisional x Dusk Twilight: warung gorengan Bu Siti on a
// PLAZA street (layout "plaza", seed 20261205), warga berkerumun bawa
// kalkulator, rapat darurat RT di plaza — plus the isolated 3D
// loss-aversion balance-scale cutaway chamber (z = 140).
//
// L034 / L036 (ep07 root causes — fixed here from the FIRST build, not
// patched later): every on-screen hero/listener changes `expr` at least
// once per beat via `poseAtBeat` steps that CARRY `expr` (forwarded into
// `bodyFront`/`bodySide`, and included in the actor Pool `key`), and every
// speaking character is lip-synced via `lipSyncAt(t, WORDS, speaker)`.
// Narrator is voice-only and exempt.
//
// Ep08/ep09 lessons applied from the FIRST build:
// D2/L060 — cutaway label text FrontSide + opaque + tex.repeat.x = 1,
//   drawn NORMALLY, never flipped; verify ONLY by high-magnification glyph
//   inspection, never from a small still (the ep09 belt was never mirrored).
// D7 — NO over-shoulder shots anywhere, rapat dialogue uses twoShotDialogue;
// D5 — crowd heroes >= 0.8 m lateral; D6 — kalkulator + price sign framed
//   whole with margin; M1 — RUGI / UNTUNG / x2 labels centred with edge
//   margin; L033 — cameras aim at detailed fronts, never bare side walls.
// L087 — cast rotation N=3: Bu Siti / Pak RT / Mas Bagus wear NEW bank
//   presets (bu_rt_kebaya_kuning / pak_dhe_kumis_batik /
//   mas_bagus_headband), none worn in ep08/ep09.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createKampungCat, createSwayingLaundry } from "../../core/ambientLife";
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
  BU_SITI_BASE,
  CUTAWAY_ORIGIN,
  GORENGAN_PLATE_POS,
  HARGA_SIGN_POS,
  MAS_BAGUS_BASE,
  PAK_RT_RAPAT_BASE,
  PAK_RT_WARUNG_BASE,
  STORY_BEATS,
  WARGA_LEGA2_BASE,
  WARGA_LEGA_BASE,
  WARGA_MOGOK_BASE,
  WARGA_RAPAT2_BASE,
  WARGA_RAPAT_BASE,
} from "./breakdown";
import { KICKS, SHOT_BEATS, SHOTS, WORDS, cameraFor } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — ROTATION N=3 (L087): the three speaking heroes wear NEW
// bank presets, none worn in ep08/ep09. The crowd generator is fed these
// via `avoidOutfits` so no villager clones a hero. Narrator has no body.
// ---------------------------------------------------------------------------
const OUTFIT_BU_SITI: Outfit = heroOutfitPreset("bu_rt_kebaya_kuning");
const OUTFIT_PAK_RT: Outfit = heroOutfitPreset("pak_dhe_kumis_batik");
const OUTFIT_MAS_BAGUS: Outfit = heroOutfitPreset("mas_bagus_headband");

const OUTFIT_WARGA_MOGOK: Outfit = {
  jacket: "#5a6e8a",
  pants: "#2e2a26",
  boots: "#2a231f",
  skin: "#e6b896",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "caping",
  hatCol: "#caa566",
  scarf: "#c9a362",
  build: "stout",
};

const OUTFIT_WARGA_RAPAT: Outfit = {
  jacket: "#8a5a2e",
  pattern: "stripes",
  patternCol: "#d8e0e8",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#dfb189",
  hair: "#221a16",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#3c5c75",
  build: "adult",
};

const OUTFIT_WARGA_LEGA: Outfit = {
  jacket: "#6b7a4a",
  pants: "#2e3338",
  boots: "#352b22",
  skin: "#e6b896",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#394e68",
  build: "adult",
};

const OUTFIT_WARGA_LEGA2: Outfit = {
  jacket: "#4f6d82",
  pants: "#2c3138",
  boots: "#362b22",
  skin: "#e6b896",
  hair: "#26211e",
  hairStyle: "bun",
  hat: "hijab",
  hatCol: "#486b7a",
  dress: "#c27d55",
  build: "adult",
};

// R3: second rapat villager (S13 close-up subject) — terracotta + peci,
// distinct from warga_rapat (brown stripes + cap) and all heroes.
const OUTFIT_WARGA_RAPAT2: Outfit = {
  jacket: "#a85a4a",
  pattern: "dots",
  patternCol: "#f2e4ce",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#e6b896",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#1f1f24",
  build: "adult",
};

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_BU_SITI,
  OUTFIT_PAK_RT,
  OUTFIT_MAS_BAGUS,
  OUTFIT_WARGA_MOGOK,
  OUTFIT_WARGA_RAPAT,
  OUTFIT_WARGA_RAPAT2,
  OUTFIT_WARGA_LEGA,
  OUTFIT_WARGA_LEGA2,
];

// ---------------------------------------------------------------------------
// 2D-welded handheld props (L019): the kalkulator and the bungkusan have no
// built-in `HeldProp` kind, so they are drawn as `custom` props welded to
// the wrist — never a 3D socket prop. Hero props are drawn ~2x the
// first-guess size so they read at MCU/two-shot distance.
// ---------------------------------------------------------------------------
const KALKULATOR_PROP: HeldProp = {
  // Grey pocket calculator, display on top, 3x3 button grid — reads at MCU.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 16 * u, hy - 26 * u], [hx + 16 * u, hy - 26 * u], [hx + 16 * u, hy + 26 * u], [hx - 16 * u, hy + 26 * u]],
      "#3a4048",
      2 * u,
    );
    p.poly(
      [[hx - 12 * u, hy - 22 * u], [hx + 12 * u, hy - 22 * u], [hx + 12 * u, hy - 8 * u], [hx - 12 * u, hy - 8 * u]],
      "#bfe3c8",
      1 * u,
    );
    p.stroke([[hx - 8 * u, hy - 15 * u], [hx + 8 * u, hy - 15 * u]], 2 * u, "#1d2229");
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        p.dot(hx + (c - 1) * 9 * u, hy + (r * 9 - 1) * u, 2.6 * u, r === 0 && c === 2 ? "#c63d28" : "#d8dee6");
      }
    }
  },
};

const BUNGKUS_PROP: HeldProp = {
  // Brown paper bungkus with gorengan sticking out the top, clutched tight.
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    p.poly(
      [[hx - 18 * u, hy - 10 * u], [hx + 18 * u, hy - 10 * u], [hx + 13 * u, hy + 26 * u], [hx - 13 * u, hy + 26 * u]],
      "#b98d54",
      2 * u,
    );
    p.poly(
      [[hx - 18 * u, hy - 10 * u], [hx + 18 * u, hy - 10 * u], [hx + 14 * u, hy - 2 * u], [hx - 14 * u, hy - 2 * u]],
      "#8a6a3e",
      1.5 * u,
    );
    p.arc(hx - 6 * u, hy - 16 * u, 7 * u, 7 * u, 0, 360, 1.5 * u);
    p.arc(hx + 7 * u, hy - 15 * u, 6 * u, 6 * u, 0, 360, 1.5 * u);
    p.poly(
      [[hx - 13 * u, hy - 23 * u], [hx + 1 * u, hy - 23 * u], [hx + 1 * u, hy - 9 * u], [hx - 13 * u, hy - 9 * u]],
      "#c98a2e",
      1 * u,
    );
    p.poly(
      [[hx + 2 * u, hy - 21 * u], [hx + 14 * u, hy - 21 * u], [hx + 14 * u, hy - 9 * u], [hx + 2 * u, hy - 9 * u]],
      "#b57722",
      1 * u,
    );
  },
};

// ---------------------------------------------------------------------------
// Bespoke 3D rigs (sculpted, never raw BoxGeometry slabs — L003).
// ---------------------------------------------------------------------------

/** Gorengan plate on the warung counter (S4 macro subject, L102: ONE
 *  definition via `defineHeroProp` — the rig reads the same spec). */
function createGorenganPlateRig(opts: { key: string }): { group: THREE.Group } {
  defineHeroProp("piring_gorengan", {
    kind: "plate",
    shape: "round plate + 5 fritters",
    colorHex: "#c98a2e",
    heightM: 0.12,
  });
  const group = new THREE.Group();
  group.name = opts.key;
  const plateMat = new THREE.MeshStandardMaterial({ color: "#e8e0d2", roughness: 0.6 });
  const platePts: THREE.Vector2[] = [];
  for (let i = 0; i <= 10; i++) {
    const r = 0.16 + 0.05 * Math.sin((i / 10) * Math.PI * 0.5);
    platePts.push(new THREE.Vector2(r, 0.005 + 0.02 * (i / 10)));
  }
  const plate = new THREE.Mesh(new THREE.LatheGeometry(platePts, 24), plateMat);
  group.add(plate);
  const fritterCols = ["#c98a2e", "#b57722", "#d99a35", "#b57722", "#c98a2e"];
  const fritterPos: Array<[number, number, number]> = [
    [0, 0.045, 0],
    [0.09, 0.04, 0.05],
    [-0.08, 0.04, 0.06],
    [0.05, 0.04, -0.08],
    [-0.06, 0.04, -0.07],
  ];
  fritterPos.forEach(([x, y, z], i) => {
    const f = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 10),
      new THREE.MeshStandardMaterial({ color: fritterCols[i], roughness: 0.85 }),
    );
    f.scale.set(1, 0.55, 1);
    f.position.set(x, y, z);
    f.rotation.y = i * 1.3;
    group.add(f);
  });
  return { group };
}

/** Loss-aversion balance scale (cutaway rig): brass rod beam tilted toward
 *  the RUGI pan (2 red blocks) while the UNTUNG pan (1 blue block) rides
 *  high; a glowing brain at the fulcrum; FrontSide + opaque labels drawn
 *  NORMALLY with repeat.x = 1 (L060 — never flipped, never judged from a
 *  small still). */
function createLossAversionScaleRig(opts: { key: string }): {
  group: THREE.Group;
  update: (t: number) => void;
} {
  const group = new THREE.Group();
  group.name = opts.key;
  const brass = new THREE.MeshStandardMaterial({ color: "#c9a227", roughness: 0.35, metalness: 0.6 });
  const teak = new THREE.MeshStandardMaterial({ color: "#4a3423", roughness: 0.78 });
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.18, 24), teak);
  plinth.position.set(0, 0.09, 0);
  group.add(plinth);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.2, 16), brass);
  pillar.position.set(0, 1.28, 0);
  group.add(pillar);
  const beamGroup = new THREE.Group();
  beamGroup.position.set(0, 2.38, 0);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 3.0, 12), brass);
  beam.rotation.z = Math.PI / 2;
  beamGroup.add(beam);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), brass);
  finial.position.set(0, 0.12, 0);
  beamGroup.add(finial);
  // Pans hang vertically from the beam ends (strings stay vertical even
  // though the beam tilts — a real balance behaves this way).
  const panGeo = new THREE.LatheGeometry(
    [new THREE.Vector2(0.02, 0), new THREE.Vector2(0.4, 0.02), new THREE.Vector2(0.55, 0.1)],
    20,
  );
  const panMat = new THREE.MeshStandardMaterial({ color: "#8a6a3e", roughness: 0.5, metalness: 0.4 });
  const mkPan = (x: number, y: number): THREE.Group => {
    const pan = new THREE.Group();
    pan.position.set(x, y, 0);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.55, 6), brass);
      str.position.set(Math.cos(a) * 0.28, 0.3, Math.sin(a) * 0.28);
      str.rotation.z = Math.cos(a) * 0.5;
      str.rotation.x = -Math.sin(a) * 0.5;
      pan.add(str);
    }
    const dish = new THREE.Mesh(panGeo, panMat);
    pan.add(dish);
    return pan;
  };
  // Beam tilt: left (RUGI, -x) end DOWN. Beam ends at x = +/-1.5 * cos tilt.
  const tilt = -0.16;
  const endY = Math.sin(Math.abs(tilt)) * 1.5;
  const leftPan = mkPan(-1.48, 2.38 - endY - 0.55);
  const rightPan = mkPan(1.48, 2.38 + endY - 0.55);
  beamGroup.rotation.z = tilt;
  group.add(beamGroup);
  group.add(leftPan);
  group.add(rightPan);
  // Blocks: 2 red on the RUGI pan, 1 blue on the UNTUNG pan.
  const blockGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.22, 10);
  const redBlock = new THREE.MeshStandardMaterial({ color: "#a8382c", roughness: 0.55 });
  const blueBlock = new THREE.MeshStandardMaterial({ color: "#4f6d82", roughness: 0.55 });
  const b1 = new THREE.Mesh(blockGeo, redBlock);
  b1.position.set(-1.48, 2.38 - endY - 0.55 + 0.2, 0);
  const b2 = new THREE.Mesh(blockGeo, redBlock);
  b2.position.set(-1.48, 2.38 - endY - 0.55 + 0.42, 0);
  b2.rotation.y = 0.5;
  const b3 = new THREE.Mesh(blockGeo, blueBlock);
  b3.position.set(1.48, 2.38 + endY - 0.55 + 0.2, 0);
  group.add(b1);
  group.add(b2);
  group.add(b3);
  // Glowing brain at the fulcrum, in front of the pillar (camera side).
  const brainMat = new THREE.MeshStandardMaterial({
    color: "#e87a8a",
    roughness: 0.5,
    emissive: "#ff5a3c",
    emissiveIntensity: 0.7,
  });
  const brain = new THREE.Mesh(new THREE.SphereGeometry(0.34, 20, 16), brainMat);
  brain.scale.set(1, 0.82, 1.05);
  brain.position.set(0, 1.62, 0.42);
  group.add(brain);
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
  mkLabel("gr_lbl_rugi", ["RUGI Rp500"], 1.5, 0.55, -1.48, 1.62, 0.62);
  mkLabel("gr_lbl_untung", ["UNTUNG Rp500"], 1.5, 0.55, 1.48, 2.1, 0.62);
  mkLabel("gr_lbl_x2", ["×2 LEBIH BERAT"], 1.9, 0.62, 0, 3.15, 0.62, "#a8382c");
  mkLabel("gr_lbl_otak", ["OTAK"], 0.8, 0.4, 0, 1.02, 0.62);
  const update = (t: number): void => {
    beamGroup.rotation.z = tilt + Math.sin(t * 0.8) * 0.012;
    brainMat.emissiveIntensity = 0.7 + 0.3 * Math.sin(t * 2.0);
    brain.scale.y = 0.82 + 0.03 * Math.sin(t * 2.0);
  };
  return { group, update };
}

// ---------------------------------------------------------------------------
// Asset loading (CC0: dusk HDRI + night HDRI for the chamber)
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitGorenganAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        dusk: "pbr/hdri/aarfontein_dusk_1k.hdr",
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
export function createGorenganWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "gorengan_lima_ratus_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "gr_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
    }),
  );

  // 1. Kampung Jawa Tradisional PLAZA street (5.0 m carriageway, plaza
  //    widened to |x| <= 3.9 at z 2..14) with reserved hero lot for
  //    Warung Gorengan Bu Siti. NO gutter (opt-in default false, L061) —
  //    never a ditch in front of the hero warung lot. The plaza sits
  //    SOUTH (plazaAt +8) so the lot z=-4 is on the ENTRY leg — the
  //    builder records hero lots ONLY on legs[0]; a lot on a later leg
  //    leaves heroLots empty and crashes the render on `.pos` (stills
  //    run 47377004212). L033/L035:
  //    `sideDetail: "both"` dresses every house side the cameras can see
  //    (down-the-plaza shots), so no bare plaster side wall ever fills a frame.
  const street = createVillageStreet({
    key: "gr_jalan",
    archetype: "kampung_jawa_tradisional",
    assets,
    seed: 20261205,
    lengthM: 46,
    alleyWidthM: 5.0,
    layout: "plaza",
    plazaLenM: 12,
    plazaExtraM: 2.8,
    plazaAt: 8,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
  });
  root.add(street.group);

  // Overhead cables anchored eave-to-eave (facades at |x| = 4.65), never mid-air.
  createCatenaryCable(root, [-4.6, 4.6, -2.0], [4.6, 4.55, -3.0], { sag: 0.34, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-4.6, 4.7, -21.0], [4.6, 4.65, -22.0], { sag: 0.38, color: "#1d2229", radius: 0.014 });

  // Swaying laundry strung facade-to-facade above the street.
  const laundry = createSwayingLaundry({
    key: "gr_laundry",
    from: [-4.6, 4.0, -2.5],
    to: [4.6, 3.95, -2.9],
  });
  root.add(laundry.group);
  const laundry2 = createSwayingLaundry({
    key: "gr_laundry2",
    from: [-4.6, 3.9, -21.8],
    to: [4.6, 3.85, -22.2],
  });
  root.add(laundry2.group);

  // Orange kampung cat lounging on the warung lot edge (surprise device).
  const cat = createKampungCat({ key: "gr_cat", furCol: "#c47131" });
  cat.group.position.set(6.5, 0, -2.3);
  cat.group.rotation.y = -2.2;
  root.add(cat.group);

  // 2. Hero Warung Gorengan Bu Siti on the reserved right roadside lot.
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "gr_warung",
    assets,
    title: "WARUNG GORENGAN BU SITI",
    subtitle: "GORENGAN Rp1.500 • CABAI MAHAL",
    signStyle: "spanduk_warung",
    roofCol: "#965844",
  });
  warung.group.position.set(...lot.pos);
  warung.group.rotation.y = lot.rotY;
  warung.setLampOn(true);
  // Gorengan plate on the counter (local (0.3, 1.08, 0.38) -> world
  // (5.47, 1.08, -3.7); plate centre ≈ GORENGAN_PLATE_POS). Shot 4 macro subject.
  const plate = createGorenganPlateRig({ key: "gr_plate" });
  plate.group.position.set(0.3, 1.08, 0.38);
  warung.group.add(plate.group);
  root.add(warung.group);

  // 3. Price signpost (papan_kayu_cat) on the lot edge, facing south
  //    toward the plaza cameras so its FrontSide face reads normally,
  //    never mirrored (L060). (No rapat signpost: no plaza camera axis
  //    passes within frame of a sign at the circle edge in 9:16, and a
  //    mid-plaza sign would sit inside the carriageway — the rapat is
  //    carried by the circle staging + dialogue instead.)
  const hargaSign = createPBRSignPost("gr_harga", ["GORENGAN Rp1.500", "CABAI MAHAL • NAIK 500"], {
    w: 1.5,
    h: 0.7,
    postH: 1.5,
    bg: "#5c3f28",
    accentBg: "#d9a24e",
    textCol: "#f2e7ce",
    fontSize: 40,
  });
  hargaSign.position.set(HARGA_SIGN_POS[0], 0, HARGA_SIGN_POS[2]);
  hargaSign.rotation.y = -0.75;
  root.add(hargaSign);
  // 4. Limasan vista house closing the street-end vista behind the plaza
  //    (L004: the limasan building type; dressed front faces +z toward the
  //    plaza cameras, never empty fog).
  const vistaHouse = createModularBuilding({
    key: "gr_vista",
    kind: "house_limasan",
    assets,
    seed: 777,
    wallCol: "#e2d3b8",
    accentCol: "#694a30",
    roofCol: "#b25e3c",
    posterLines: ["RT 05", "KAMPUNG JAWA"],
    sideDetail: "both",
  });
  vistaHouse.position.set(0, 0, -27);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 5. CC0 dressing — all grounded on shoulders / the lot, every placement
  //    declared in breakdown.ts (world audit replays these coordinates).
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [4.3, 0, -1.6], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [3.1, 0, -2.0], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.street_lamp_02, { pos: [4.4, 0, -10.5], targetHeight: 3.4, rotY: 0.3 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [4.4, 0, -18.6], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [4.4, 0, -12.5], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-4.4, 0, -7.2], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [-4.4, 0, -19.5], targetHeight: 0.68 }));

  // 6. Isolated 3D loss-aversion balance-scale cutaway chamber (z = 140).
  const cutawayRig = createLossAversionScaleRig({ key: "gr_cut" });
  cutawayRig.group.position.set(...CUTAWAY_ORIGIN);
  root.add(cutawayRig.group);

  // Dusk golden dust drifting across the plaza (L020: bright warm dusk,
  // never grey), plus thin steam over the gorengan plate.
  const atmo = createMoodAtmosphere(
    root,
    { x: [-5, 5], y: [0.4, 4.0], z: [-26, 16] },
    [
      { kind: "ground_mist", count: 20, color: "#d8c9a8", opacity: 0.18, size: 2.8, speed: 0.16, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 110, color: "#ffe4ad", opacity: 0.62, size: 0.085, speed: 0.26, minY: 0.4, maxY: 3.6 },
    ],
    { minCamDist: 1.8 },
  );
  const steamWarung = createMoodAtmosphere(
    root,
    { x: [5.0, 6.0], y: [1.1, 1.8], z: [-4.2, -3.2] },
    [{ kind: "steam", count: 10, color: "#ffffff", opacity: 0.16, size: 0.16, speed: 0.3, minY: 1.15, maxY: 1.75 }],
    { minCamDist: 1.8, steamOrigin: [GORENGAN_PLATE_POS[0], GORENGAN_PLATE_POS[1], GORENGAN_PLATE_POS[2]] },
  );

  // Plaza crowd (staged in shots 7, 13-14): kalkulator + bungkusan villagers.
  // D5: every crowd member keeps >= 0.8 m lateral from the hero in front.
  const plazaBase: Array<{
    id: string; x: number; z: number; armPose: ArmPose; facing: "front" | "back" | "side"; prop: HeldProp;
  }> = [
    { id: "q1", x: 1.9, z: 4.5, armPose: "two_hand_hold", facing: "front", prop: KALKULATOR_PROP },
    { id: "q2", x: 1.8, z: 7.5, armPose: "two_hand_hold", facing: "front", prop: KALKULATOR_PROP },
    { id: "q3", x: -1.6, z: 9.5, armPose: "two_hand_hold", facing: "front", prop: { kind: "plastic_bag", contents: "groceries" } },
    { id: "q4", x: -1.3, z: 11.5, armPose: "two_hand_hold", facing: "front", prop: { kind: "bucket", wood: true, water: false } },
    { id: "q5", x: 1.4, z: 12.5, armPose: "two_hand_hold", facing: "front", prop: BUNGKUS_PROP },
  ];
  const PLAZA_EXPRS: Expr[] = ["neutral", "grin", "laugh"];

  // Background villagers near the warung (shots 1, 3, 20).
  const warungBg: Array<{ id: string; x: number; z: number }> = [
    { id: "w1", x: 2.2, z: -6.0 },
    { id: "w2", x: -0.8, z: -6.4 },
    { id: "w3", x: 1.6, z: -7.2 },
  ];

  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const isCutaway = shotId >= 16 && shotId <= 18;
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

    const mood = synthesizeMoodRecipe(beat.mood);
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
      hdriKey: isCutaway ? "night" : "dusk",
      hdriTex: isCutaway ? assets.hdris.night : assets.hdris.dusk,
      profileOverride,
      sunMode: "world",
      sunAz: 18,
      sunEl: 14,
      godRaysOpacity: isCutaway ? 0 : 0.16,
      sunFlareOpacity: isCutaway ? 0.08 : 0.25,
      // L037: world-anchored god-rays on moving dusk cameras + subtle shimmer.
      godRaysAnchor: "world",
      godRaysShimmer: 0.2,
      godRaysTime: t,
      hideClouds: isCutaway,
    });

    cutawayRig.update(t);
    laundry.update(t);
    laundry2.update(t);
    cat.update(t);
    atmo.update(t, cam.position);
    steamWarung.update(t, cam.position);

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt).
    const lipBuSiti = lipSyncAt(t, WORDS, "bu_siti");
    const lipMasBagus = lipSyncAt(t, WORDS, "mas_bagus");
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");

    type Lip = ReturnType<typeof lipSyncAt>;
    const makeHero = (
      id: string,
      x: number,
      z: number,
      outfit: Outfit,
      opts: {
        steps: Array<{ afterSec: number; pose: ArmPose; expr: Expr }>;
        prop: HeldProp;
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
              prop: opts.prop,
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
              prop: opts.prop,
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
              prop: opts.prop,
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
    const plazaCrowd = (): ActorPlace[] => {
      const crowdSpecs = plazaBase.map((c, i) => ({
        id: c.id,
        x: c.x,
        z: c.z,
        facing: c.facing,
        armPose: (["two_hand_hold", "laugh_bounce", "gossip_whisper", "shrug"] as ArmPose[])[
          Math.floor(t * 1.4 + i * 0.7) % 4
        ],
        expr: PLAZA_EXPRS[Math.floor(t / 1.6 + i) % 3],
        prop: c.prop,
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
        prop: KALKULATOR_PROP,
      }));
      return createVillageCrowd(specs, t, lightAngle, FPS, {
        avoidOutfits: HERO_OUTFITS,
        excludeKeys: ["peci_plaid_sarung"],
      });
    };

    if (!isCutaway) {
      if (shotId === 1) {
        // Hook establish: Mas Bagus raises his calculator, Bu Siti behind
        // the etalase, warga crowd behind them with kalkulators.
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            look: 0.3,
          }),
          makeHero("mas_bagus", MAS_BAGUS_BASE[0], MAS_BAGUS_BASE[2], OUTFIT_MAS_BAGUS, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
            ],
            prop: KALKULATOR_PROP,
            look: -0.2,
          }),
        );
        actors.push(...warungBgCrowd(["shock", "grin", "neutral"]));
      }

      if (shotId === 2) {
        // Bu Siti at the etalase, senja — gorengan steaming on the counter.
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "lean_work" as ArmPose, expr: "nervous" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
            ],
            prop: null,
            look: 0.3,
          }),
        );
      }

      if (shotId === 3) {
        // Crane over the warung: Bu Siti tempel harga, Mas Bagus + warga
        // crowd heboh behind her.
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "lean_work" as ArmPose, expr: "nervous" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
            ],
            prop: null,
            look: 0.3,
          }),
          makeHero("mas_bagus", MAS_BAGUS_BASE[0], MAS_BAGUS_BASE[2], OUTFIT_MAS_BAGUS, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "jaw_drop" as Expr },
            ],
            prop: KALKULATOR_PROP,
            look: -0.2,
          }),
        );
        actors.push(...warungBgCrowd(["shock", "laugh", "grin"]));
      }

      if (shotId === 4) {
        // Macro on the papan_harga signpost — no actors staged (L041).
      }

      if (shotId === 5) {
        // Bu Siti defends herself: "Cabai lagi mahal!" — dialogue shot.
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
            ],
            prop: null,
            lip: lipBuSiti,
            look: 0.3,
          }),
        );
      }

      if (shotId === 6) {
        // Mas Bagus reacts, calculator raised high; Bu Siti behind him.
        actors.push(
          makeHero("mas_bagus", MAS_BAGUS_BASE[0], MAS_BAGUS_BASE[2], OUTFIT_MAS_BAGUS, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "jaw_drop" as Expr },
            ],
            prop: KALKULATOR_PROP,
            look: -0.2,
          }),
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.5), pose: "gossip_whisper" as ArmPose, expr: "smug" as Expr },
            ],
            prop: null,
            mirror: true,
            look: 0.25,
          }),
        );
      }

      if (shotId === 7) {
        // Close-up on crowd member q1 (calculator up): the plaza crowd fills
        // the background behind him. R2: wide plaza angles hide mid-tone
        // bodies against shadowed asphalt — only a close-up reads.
        actors.push(
          makeHero("mas_bagus", MAS_BAGUS_BASE[0], MAS_BAGUS_BASE[2], OUTFIT_MAS_BAGUS, {
            steps: [
              { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
              { afterSec: 1.8, pose: "laugh_bounce" as ArmPose, expr: "jaw_drop" as Expr },
            ],
            prop: KALKULATOR_PROP,
            look: 0.2,
          }),
        );
        actors.push(...plazaCrowd());
      }

      if (shotId === 8 || shotId === 9) {
        // Mas Bagus: "Lima ratus?! ... emas batangan?!" — crash-zooms on
        // "emas batangan" (shot 9). L036: both are dialogue shots.
        const steps =
          shotId === 8
            ? [{ afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "jaw_drop" as Expr }]
            : [
                { afterSec: 0, pose: "hands_up_shock" as ArmPose, expr: "jaw_drop" as Expr },
                { afterSec: 1.0, pose: "laugh_bounce" as ArmPose, expr: "shock" as Expr },
              ];
        actors.push(
          makeHero("mas_bagus", MAS_BAGUS_BASE[0], MAS_BAGUS_BASE[2], OUTFIT_MAS_BAGUS, {
            steps,
            prop: KALKULATOR_PROP,
            lip: lipMasBagus,
            look: 0.2,
          }),
        );
      }

      if (shotId === 10) {
        // Warga mogok: back to the warung, arms crossed, stern boycott.
        actors.push(
          makeHero("warga_mogok", WARGA_MOGOK_BASE[0], WARGA_MOGOK_BASE[2], OUTFIT_WARGA_MOGOK, {
            steps: [
              { afterSec: 0, pose: "akimbo" as ArmPose, expr: "stern" as Expr },
              { afterSec: 1.5, pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            look: 0.2,
          }),
        );
      }

      if (shotId === 11) {
        // Dutch gag: the same warga sneaks a bungkusan, glancing left-right.
        actors.push(
          makeHero("warga_mogok", WARGA_MOGOK_BASE[0], WARGA_MOGOK_BASE[2], OUTFIT_WARGA_MOGOK, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
              { afterSec: 1.4, pose: "head_scratch" as ArmPose, expr: "shock" as Expr },
            ],
            prop: BUNGKUS_PROP,
            look: -0.2,
          }),
        );
      }

      if (shotId === 12) {
        // Pak RT calls the emergency meeting — dialogue shot.
        actors.push(
          makeHero("pak_rt", PAK_RT_RAPAT_BASE[0], PAK_RT_RAPAT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
            scale: 1.02,
          }),
        );
      }

      if (shotId === 13) {
        // Rapat circle: Pak RT leads, plaza crowd in a ring, warga_rapat2
        // (R3 close-up subject) nods along beside him.
        actors.push(
          makeHero("pak_rt", PAK_RT_RAPAT_BASE[0], PAK_RT_RAPAT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "grin" as Expr },
              { afterSec: 1.0, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
            ],
            prop: null,
            look: 0.2,
            scale: 1.02,
          }),
          makeHero("warga_rapat2", WARGA_RAPAT2_BASE[0], WARGA_RAPAT2_BASE[2], OUTFIT_WARGA_RAPAT2, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: 0.8, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            look: -0.2,
          }),
        );
        actors.push(...plazaCrowd());
        actors.push(
          ...createVillageCrowd(
            [
              { id: "w6", x: -1.9, z: 5.5, facing: "front", armPose: "two_hand_hold", expr: "neutral" },
              { id: "w7", x: 2.1, z: 6.0, facing: "front", armPose: "laugh_bounce", expr: "grin" },
            ],
            t,
            lightAngle,
            FPS,
            { avoidOutfits: HERO_OUTFITS, excludeKeys: ["peci_plaid_sarung"] },
          ),
        );
      }

      if (shotId === 14) {
        // Two-shot: Pak RT leads the rapat, front warga nods along.
        actors.push(
          makeHero("pak_rt", PAK_RT_RAPAT_BASE[0], PAK_RT_RAPAT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "smug" as Expr },
              { afterSec: 1.5, pose: "shrug" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            look: 0.2,
            scale: 1.02,
          }),
          makeHero("warga_rapat", WARGA_RAPAT_BASE[0], WARGA_RAPAT_BASE[2], OUTFIT_WARGA_RAPAT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: 1.3, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            mirror: true,
            look: -0.2,
          }),
        );
        actors.push(...plazaCrowd());
      }

      if (shotId === 15) {
        // Street bridge: two villagers smile with relief as the narration
        // turns to the brain — the visual bridge into the cutaway.
        actors.push(
          makeHero("warga_lega", WARGA_LEGA_BASE[0], WARGA_LEGA_BASE[2], OUTFIT_WARGA_LEGA, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "relief" as Expr },
              { afterSec: 1.5, pose: "laugh_bounce" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            look: 0.25,
          }),
          makeHero("warga_lega2", WARGA_LEGA2_BASE[0], WARGA_LEGA2_BASE[2], OUTFIT_WARGA_LEGA2, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: 1.5, pose: "two_hand_hold" as ArmPose, expr: "relief" as Expr },
            ],
            prop: null,
            mirror: true,
            look: -0.2,
          }),
        );
      }

      if (shotId === 19) {
        // Honesty beat: Bu Siti at the quiet warung, senyum getir — the
        // price is back down and nobody said thank you.
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
              { afterSec: 2.0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: 4.0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            look: 0.2,
          }),
        );
      }

      if (shotId === 20) {
        // Callback: Pak RT pats his empty pocket in panic; Bu Siti offers
        // a bungkusan with a wry smile; the plaza warga stifle laughs.
        // L036: his dialogue shot — lip-sync wired.
        actors.push(
          makeHero("pak_rt", PAK_RT_WARUNG_BASE[0], PAK_RT_WARUNG_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "head_scratch" as ArmPose, expr: "shock" as Expr },
              { afterSec: 2.2, pose: "hands_up_shock" as ArmPose, expr: "jaw_drop" as Expr },
              { afterSec: 4.0, pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
            scale: 1.02,
          }),
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
              { afterSec: 2.2, pose: "gossip_whisper" as ArmPose, expr: "grin" as Expr },
            ],
            prop: BUNGKUS_PROP,
            mirror: true,
            look: -0.25,
          }),
        );
        actors.push(...warungBgCrowd(["laugh", "grin", "laugh"]));
      }
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}
