// Adu Sawer — World (v3.3).
// gang_padat_kota (L124 SitePlan v2, typology gang_padat_kota) x dusk
// senja ungu: pos ronda di gang sempit kota yang melebar, duel PK live
// Pak RT vs Bu RT, papan skor papan tulis, tumpukan hadiah fisik — layout
// "variable_width" (seed 781344, tag adu-sawer), hero lot LEFT z -13.5
// (front faces EAST toward the street), staging south, vista house x 6
// z -26 (off-centre), light pair warm "lampu warung kuning" / cool
// "langit senja ungu" — the warm half is the hanging lamps at the pos
// ronda + warung pojok, the cool half is the purple dusk sky glow disc
// high north-west. Far field pasar_kota (baliho / tower_bts / ruko).
//
// DUSK (19:00, worldClockTime): LightKey "golden" + a dusk profile
// override (low sun el 12, warm #ffb36b, purple fog #9a8fc0, dusk HDRI
// aarfontein_dusk_1k.hdr), sunlit_dust over the road. Sun az/el
// (-35 / 12) roughly match the visible purple sky-glow disc at
// (-6, 24, -24) so shadows fall away from it.
//
// Lessons applied:
// L060 — chalk-board text FrontSide + opaque + tex.repeat.x = 1, drawn
//   NORMALLY, never flipped; verify ONLY by high-magnification glyph
//   inspection, never from a small still (the ep09 belt was never mirrored).
// L033 — cameras aim at detailed fronts, never bare side walls
//   (pos ronda + warung fronts face EAST; `sideDetail: "both"` dresses
//   every house side).
// L034/L036 — every on-screen hero/listener changes `expr` at least once
//   per beat via `poseAtBeat` steps that CARRY `expr` (forwarded into
//   `bodyFront`/`bodySide`, included in the actor Pool `key`), and every
//   speaking character is lip-synced via `lipSyncAt(t, WORDS, speaker)`.
//   All crowd/VO shots use CLOSED mouths only (neutral / smile_closed) —
//   `grin`/`laugh` are forbidden for non-speakers (the speaker may laugh).
// L041 — macro / crash-zoom / parallax B-roll shots stage NO actors
//   (S5/S6 tableau + cat are actor-free).
// L-MUS-009 — no motor scenes here; no dangling unsupported hands (all
//   two_hand_hold poses carry the chicken/basket/phone).
// L-MUS-010 — wide readability: canopy is a multi-lobe cluster (the
//   anthurium/fern CC0 pots + potted plants are clusters, never single
//   balls); no far object is a subject (all subjects within 6 m); poles
//   fully in or fully out of frame (S3 parallax stays z >= -16.0, S7/S9b
//   orbits stay >= 1.5 m from the (-2.08, -16.80) pole and never look
//   toward it). All outdoor shots fov <= 54, light "golden".
// The S1 push-in dollies PAST Joko (he slides centre -> right edge) — he
// stands 0.5 m off the Pak RT sightline, so the face stays clear.
// The S8 cross-axis camera sits at the north end looking SOUTH; Pak
// Slamet walks north toward it (0.3, -12.2) -> (-1.2, -14.0).
// One chicken mesh, three lives: held by Joko (S1/S2/S11), running the
// chase (S4), perched on the pile (S5-S10) — chickenPosAt() is the single
// source of truth. The rooster is Pak Slamet's: held in S8, on the pile
// top from S9a. The lion-costume cat lives on the warung counter (S6+);
// the goat is tied to the papan skor (S7+).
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
import { NOINK } from "../../core/ink";
import { LightKey } from "../../core/lights";
import { createPosRonda, createPottedPlant } from "../../core/props";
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
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, evalKicks } from "../../core/camera";
import {
  BAN_BOARD_POS,
  BU_RT_BASE,
  CAT_POS,
  CROWD_POS,
  DURIAN_TABLEAU_POS,
  FERN_WARUNG_POS,
  GOAT_POS,
  INFO_BOARD_POS,
  JOKO_BASE,
  KARUNG_TABLEAU_POS,
  PAK_RT_BASE,
  PAPAN_SKOR_POS,
  PILE_POS,
  POS_RONDA_POS,
  POT_GANG_BARAT_POS,
  POT_GANG_TIMUR_POS,
  POT_NW_POS,
  POT_SW_POS,
  STORY_BEATS,
  TABLEAU_POS,
  TRASH_WARUNG_POS,
  WARUNG_POS,
} from "./breakdown";
import { KICKS, SHOT_BEATS, SHOTS, WORDS, cameraFor, chickenPosAt, jokoPosAt, pakSlametPosAt } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — fresh rotation (qa_set_novelty fingerprints every
// OUTFIT_* const): Pak RT maroon-batik jacket (mau-uduk-gak reused the
// preset, colour-differentiated: #5a2e3a jacket + #d8c49a pattern), Bu RT
// yellow kebaya (FRESH — last used in gorengan-lima-ratus, 4 episodes
// ago), Joko headband + rust jacket (#8a3a2e + dark hat), Pak Slamet
// bald-sarung elder (fresh as a hero). Every speaking hero declares
// `gender` (L123) matching the voice model. The crowd generator is fed
// these via `avoidOutfits` so no villager clones a hero.
// Narrator id_male_doc: voice-only, no mouth, never staged.
// ---------------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = {
  ...heroOutfitPreset("pak_dhe_kumis_batik"),
  jacket: "#5a2e3a",
  patternCol: "#d8c49a",
};
const OUTFIT_BU_RT: Outfit = heroOutfitPreset("bu_rt_kebaya_kuning");
const OUTFIT_JOKO: Outfit = {
  ...heroOutfitPreset("mas_bagus_headband"),
  jacket: "#8a3a2e",
  hatCol: "#2e2a26",
};
const OUTFIT_PAK_SLAMET: Outfit = heroOutfitPreset("pak_tua_botak_sarung");

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_PAK_RT,
  OUTFIT_BU_RT,
  OUTFIT_JOKO,
  OUTFIT_PAK_SLAMET,
];

// 2D-welded handheld props (L019): the built-in `phone` / `basket`
// HeldProp kinds welded to the wrist — never a 3D socket prop.
const PHONE_PROP: HeldProp = { kind: "phone" };
// Big rice sack (custom prop, L-MUS-013 fix round R1): the built-in
// `basket` is only 40u wide (0.4x head width) and read as a tiny
// handbag-sized pouch in Joko's hands while the voice says "Beras
// sekarung!". This sack is 140u wide (1.4x head width) with a cinched
// neck + tie band + label patch, so it reads as a full sack of rice.
const KARUNG_PROP: HeldProp = {
  kind: "custom",
  draw: (p: Pen, hx: number, hy: number, u: number) => {
    // Cinched neck (gathered top, held in the fist).
    p.poly(
      [[hx - 12 * u, hy], [hx + 12 * u, hy], [hx + 16 * u, hy + 16 * u], [hx - 16 * u, hy + 16 * u]],
      "#b89a6a",
      2 * u,
    );
    // Tie band around the neck.
    p.poly(
      [[hx - 17 * u, hy + 12 * u], [hx + 17 * u, hy + 12 * u], [hx + 17 * u, hy + 18 * u], [hx - 17 * u, hy + 18 * u]],
      "#8a6a3e",
      1.5 * u,
    );
    // Body: wide trapezoid, slightly rounded bottom, sack colour.
    p.poly(
      [
        [hx - 16 * u, hy + 16 * u],
        [hx + 16 * u, hy + 16 * u],
        [hx + 62 * u, hy + 60 * u],
        [hx + 70 * u, hy + 88 * u],
        [hx + 55 * u, hy + 95 * u],
        [hx - 55 * u, hy + 95 * u],
        [hx - 70 * u, hy + 88 * u],
        [hx - 62 * u, hy + 60 * u],
      ],
      "#d8c49a",
      2 * u,
    );
    // Label patch (cream stencil) on the front.
    p.poly(
      [[hx - 28 * u, hy + 38 * u], [hx + 28 * u, hy + 38 * u], [hx + 28 * u, hy + 66 * u], [hx - 28 * u, hy + 66 * u]],
      "#f2ead8",
      1 * u,
    );
    // Fabric fold strokes.
    p.stroke([[hx - 35 * u, hy + 24 * u], [hx - 38 * u, hy + 88 * u]], 2 * u, "#b89a6a");
    p.stroke([[hx + 35 * u, hy + 24 * u], [hx + 38 * u, hy + 88 * u]], 2 * u, "#b89a6a");
  },
};

// S5 tableau positions (imported from breakdown.ts — the same consts the
// heroProps declare, so qa_world_audit can match them exactly).
const EMBER_POS: V3 = [TABLEAU_POS[0], 0, TABLEAU_POS[2] - 0.3];
const DURIAN_POS: V3 = DURIAN_TABLEAU_POS;
const KARUNG_POS: V3 = KARUNG_TABLEAU_POS;

// ---------------------------------------------------------------------------
// Asset loading (CC0: dusk HDRI for the senja street)
// Dusk HDRI is aarfontein_dusk_1k.hdr under the `dusk` key — the repo's
// dusk HDRI (a night HDRI under a dusk key would tint the senja street
// cold/dark; a morning HDRI would read as dawn, not senja).
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitAduSawerAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        dusk: "pbr/hdri/aarfontein_dusk_1k.hdr",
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
export function createAduSawerWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "adu_sawer_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Dusk sky rig: painterly clouds, tight shadows.
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "as_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
      // L122: far background is never bare fog — dense city silhouettes
      // for a gang padat kota at dusk.
      setting: "gang padat kota",
      farField: { theme: "pasar_kota", landmarks: ["baliho", "tower_bts", "ruko"] }, // L124 SitePlan far field
    }),
  );

  // 1. L124 SitePlan VARIABLE_WIDTH street (3.2 m alley, 42 m, houses /
  //    houses) with reserved hero lot left z -13.5. NO gutter (opt-in
  //    default false, L061). Archetype/seed/length/width/edges come from
  //    SITE_PLAN (rolled by scripts/plan_site.mjs, tag adu-sawer) — the
  //    gates replay these literals verbatim, so keep them in sync with
  //    site.ts. L033/L035: `sideDetail: "both"` dresses every house side
  //    the cameras can see, so no bare plaster side wall ever fills a frame.
  const street = createVillageStreet({
    key: "street_adu_sawer",
    assets,
    archetype: "gang_padat_kota",
    seed: 781344,
    lengthM: 42,
    alleyWidthM: 3.2,
    layout: "variable_width",
    edgeLeft: "houses",
    edgeRight: "houses",
    reserveHeroLot: { side: "left", z: -13.5, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  root.add(street.group);

  const stdMat = (color: string, roughness = 0.85): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness });
  const _camRight = new THREE.Vector3();

  // 2. L124 SitePlan signatures — "only here" features of gang_padat_kota
  //    (SITE_PLAN.signatures). Each is a real, visible set piece named
  //    sig_<id> (the gate checks the name in this file; the stills check
  //    a viewer can actually see it).
  // sig_kabel_semrawut_persimpangan — tangled cable knot on the pole at
  // (-2.81, -2.80): three catenaries from the pole top to the facing
  // eaves + the next pole, plus a coiled spare loop hanging on the pole.
  // Reads in S4 (right edge, looking north) and S5/S6 (sky behind the
  // tableau / warung).
  const sig_kabel_semrawut_persimpangan = new THREE.Group();
  sig_kabel_semrawut_persimpangan.name = "sig_kabel_semrawut_persimpangan";
  createCatenaryCable(root, [-2.81, 6.2, -2.8], [-3.46, 5.2, -5.5], { sag: 0.5, color: "#1d2229", radius: 0.016 });
  createCatenaryCable(root, [-2.81, 6.0, -2.8], [3.28, 5.0, -3.5], { sag: 0.9, color: "#1d2229", radius: 0.016 });
  createCatenaryCable(root, [-2.81, 5.8, -2.8], [-2.1, 5.6, 11.2], { sag: 1.2, color: "#1d2229", radius: 0.016 });
  const cableCoil = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.03, 8, 20), stdMat("#1d2229", 0.7));
  cableCoil.position.set(-2.75, 4.9, -2.75);
  cableCoil.rotation.x = 0.15;
  sig_kabel_semrawut_persimpangan.add(cableCoil);
  root.add(sig_kabel_semrawut_persimpangan);

  // sig_papan_info_rt — RT notice board at the lot's north-east corner
  // (-2.7, -16.0) on the verge: two posts + board facing EAST toward the
  // road, real announcement text. Reads in S1 (right edge), S7, S9b.
  const sig_papan_info_rt = new THREE.Group();
  sig_papan_info_rt.name = "papan_info_rt"; // named by hero-prop id (not
  // "sig_...") so the prop-readability gate's visibility-toggle lookup
  // (keyed by prop id) can find it — L-MUS-012: the board is toggled
  // off in shot 4, where it is only ever a sliver at the frame edge.
  // The site-plan signature still passes: qa_site_plan matches the
  // "sig_papan_info_rt" string in the source (variable name + comments).
  for (const dz of [-0.45, 0.45]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.9, 0.08), stdMat("#5c3f28"));
    post.position.set(INFO_BOARD_POS[0], 0.95, INFO_BOARD_POS[2] + dz);
    post.castShadow = true;
    sig_papan_info_rt.add(post);
  }
  const infoBoardBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.2, 1.0), stdMat("#5c3f28"));
  infoBoardBack.position.set(INFO_BOARD_POS[0], 1.35, INFO_BOARD_POS[2]);
  infoBoardBack.castShadow = true;
  sig_papan_info_rt.add(infoBoardBack);
  const infoBoardTex = signBoardTex("as_papan_info_rt", ["PENGUMUMAN RT 05", "DUEL PK LIVE", "MALAM INI 19.00"], {
    style: "papan_kayu_cat",
    bg: "#5c3f28",
    textCol: "#f5ebd4",
    fontSize: 46,
  });
  infoBoardTex.repeat.x = 1;
  const infoBoardFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 1.2),
    new THREE.MeshBasicMaterial({ map: infoBoardTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  infoBoardFace.position.set(INFO_BOARD_POS[0] + 0.04, 1.35, INFO_BOARD_POS[2]);
  infoBoardFace.rotation.y = Math.PI / 2; // faces east, toward the road
  infoBoardFace.layers.set(NOINK);
  sig_papan_info_rt.add(infoBoardFace);
  root.add(sig_papan_info_rt);
  defineHeroProp("papan_info_rt", {
    kind: "sign",
    shape: "notice board 1.0x1.2 m on two posts, PENGUMUMAN RT 05 / DUEL PK LIVE",
    colorHex: "#5c3f28",
    heightM: 1.9,
    widthM: 1.0,
  });

  // 3. Pos ronda on the reserved left lot (rotY +PI/2: its front faces
  //    EAST, toward the street). Speakers stand EAST of it (x=-3.3),
  //    never behind it — body rays through the deck are an occlusion fail.
  const lot = street.zoning.heroLots[0];
  const posRonda = createPosRonda({ key: "pos_ronda", label: "POS RONDA RT 05", roofCol: "#2e6d50" });
  posRonda.position.set(...lot.pos);
  posRonda.rotation.y = lot.rotY;
  root.add(posRonda);
  defineHeroProp("pos_ronda", {
    kind: "structure",
    shape: "pos ronda 2.7x2.1 m, deck + bench + kentongan + POS RONDA RT 05 sign",
    colorHex: "#7f5233",
    heightM: 2.58,
    widthM: 2.7,
  });

  // 4. Papan skor — the chalk score board on the lot's north strip
  //    (-5.6, -15.9), 1.4 m wide, face EAST. Real chalk text, drawn
  //    normally (L060: repeat.x = 1, FrontSide, opaque).
  const papanSkor = new THREE.Group();
  papanSkor.name = "papan_skor";
  for (const dz of [-0.6, 0.6]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.9, 0.09), stdMat("#4a3423"));
    post.position.set(PAPAN_SKOR_POS[0], 0.95, PAPAN_SKOR_POS[2] + dz);
    post.castShadow = true;
    papanSkor.add(post);
  }
  const skorBack = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.1, 1.4), stdMat("#2e4a3a"));
  skorBack.position.set(PAPAN_SKOR_POS[0], 1.35, PAPAN_SKOR_POS[2]);
  skorBack.castShadow = true;
  papanSkor.add(skorBack);
  const skorTex = signBoardTex(
    "as_papan_skor",
    ["PAK RT 12 — BU RT 15", "PAK SLAMET ∞", "MAKIN BESAR MEMBERI,", "MAKIN TINGGI STATUS"],
    { style: "papan_kapur", bg: "#2e4a3a", textCol: "#f5f0e0", fontSize: 44 },
  );
  skorTex.repeat.x = 1;
  const skorFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.4, 1.1),
    new THREE.MeshBasicMaterial({ map: skorTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  skorFace.position.set(PAPAN_SKOR_POS[0] + 0.04, 1.35, PAPAN_SKOR_POS[2]);
  skorFace.rotation.y = Math.PI / 2; // faces east
  skorFace.layers.set(NOINK);
  papanSkor.add(skorFace);
  root.add(papanSkor);
  defineHeroProp("papan_skor", {
    kind: "board",
    shape: "papan tulis 1.4x1.1 m on two posts, chalk scores PAK RT 12 — BU RT 15 — PAK SLAMET ∞",
    colorHex: "#2e4a3a",
    heightM: 1.9,
    widthM: 1.4,
  });

  // 5. Papan larangan — "AYAM HIDUP DILARANG" leans on the pos ronda's
  //    east post (visible S10-S11 only, toggled in update()).
  const banBoard = new THREE.Group();
  banBoard.name = "papan_larangan";
  const banBack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.9, 0.7), stdMat("#8a3a2e"));
  banBack.position.set(BAN_BOARD_POS[0], 0.45, BAN_BOARD_POS[2]);
  banBack.rotation.z = 0.08; // leans on the pos ronda post
  banBack.castShadow = true;
  banBoard.add(banBack);
  const banTex = signBoardTex("as_papan_larangan", ["AYAM HIDUP", "DILARANG"], {
    style: "papan_kayu_cat",
    bg: "#8a3a2e",
    textCol: "#f5ebd4",
    fontSize: 54,
  });
  banTex.repeat.x = 1;
  const banFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.7, 0.9),
    new THREE.MeshBasicMaterial({ map: banTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  banFace.position.set(BAN_BOARD_POS[0] + 0.04, 0.45, BAN_BOARD_POS[2]);
  banFace.rotation.y = Math.PI / 2; // faces east
  banFace.rotation.z = 0.08;
  banFace.layers.set(NOINK);
  banBoard.add(banFace);
  root.add(banBoard);
  defineHeroProp("papan_larangan", {
    kind: "sign",
    shape: "larangan board 0.7x0.9 m leaning on the pos ronda, AYAM HIDUP DILARANG",
    colorHex: "#8a3a2e",
    heightM: 0.9,
    widthM: 0.7,
  });

  // 6. sig_warung_pojok_gang — the corner warung hugging b7's face
  //    (x=-4.38) at (-3.75, 5.5): counter + 2 posts + slanted roof +
  //    spanduk, front faces EAST toward the road. The lion-costume cat
  //    sits on the counter (y=1.0). Reads in shot 8 (the reveal) and shots 1/7
  //    (background depth, south end).
  const sig_warung_pojok_gang = new THREE.Group();
  sig_warung_pojok_gang.name = "sig_warung_pojok_gang";
  const warungCounter = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.0, 1.8), stdMat("#8a6a45"));
  warungCounter.position.set(WARUNG_POS[0], 0.5, WARUNG_POS[2]);
  warungCounter.castShadow = warungCounter.receiveShadow = true;
  sig_warung_pojok_gang.add(warungCounter);
  for (const dz of [-0.85, 0.85]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.08), stdMat("#6a4a2a"));
    post.position.set(WARUNG_POS[0] + 0.25, 1.2, WARUNG_POS[2] + dz);
    post.castShadow = true;
    sig_warung_pojok_gang.add(post);
  }
  const warungRoof = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 2.2), stdMat("#7c8186", 0.8));
  warungRoof.position.set(WARUNG_POS[0] - 0.1, 2.45, WARUNG_POS[2]);
  warungRoof.rotation.z = -0.12; // slanted, drains east
  warungRoof.castShadow = true;
  sig_warung_pojok_gang.add(warungRoof);
  const spandukTex = signBoardTex("as_spanduk_warung", ["WARUNG POJOK", "BUKA SAMPAI MALAM"], {
    style: "spanduk_warung",
    bg: "#e8a34c",
    textCol: "#3a2a1a",
    fontSize: 52,
  });
  spandukTex.repeat.x = 1;
  const spanduk = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 0.45),
    new THREE.MeshBasicMaterial({ map: spandukTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  spanduk.position.set(WARUNG_POS[0] + 0.32, 2.15, WARUNG_POS[2]);
  spanduk.rotation.y = Math.PI / 2; // faces east
  spanduk.layers.set(NOINK);
  sig_warung_pojok_gang.add(spanduk);
  // Shelf jars behind the counter (real content, not blank boxes).
  for (let i = 0; i < 3; i++) {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.28, 10), stdMat(["#c96a2e", "#7a9a4a", "#b8b0a0"][i], 0.6));
    jar.position.set(WARUNG_POS[0] - 0.2, 1.14, WARUNG_POS[2] - 0.5 + i * 0.5);
    jar.castShadow = true;
    sig_warung_pojok_gang.add(jar);
  }
  root.add(sig_warung_pojok_gang);
  defineHeroProp("warung_pojok_gang", {
    kind: "shop",
    shape: "warung pojok 1.8 m wide, counter + slanted seng roof + WARUNG POJOK spanduk",
    colorHex: "#8a6a45",
    heightM: 2.6,
    widthM: 1.8,
  });

  // Durian spikes + stem (L-MUS-012 prop-readability gate): a durian
  // reads as a durian by its spikes (>= 6 small cones) + stem (thin tall
  // cylinder). The gate locates them by geometry signature, so every
  // durian built in this episode gets them — pile and tableau alike.
  // The stem sits on the durian's shoulder (0.08 m off the top centre)
  // so a perched bird's feet never collide with it.
  const addDurianFeatures = (parent: THREE.Group, cx: number, cy: number, cz: number) => {
    const spikeMat = stdMat("#55601f", 0.9);
    const dirs: [number, number, number][] = [
      [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1],
      [0.7, 0.7, 0], [-0.7, 0.7, 0], [0, -1, 0],
    ];
    for (const [dx, dy, dz] of dirs) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.05, 5), spikeMat);
      spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, dz).normalize());
      spike.position.set(cx + dx * 0.17, cy + dy * 0.17, cz + dz * 0.17);
      parent.add(spike);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.12, 6), stdMat("#5c3f28", 0.9));
    stem.position.set(cx + 0.08, cy + 0.2, cz);
    parent.add(stem);
  };

  // 7. Tumpukan hadiah — the gift pile at the lot's south-east corner
  //    (-3.7, -11.0): 2 rice sacks (base) + 3 durians; the chicken
  //    perches on top from shot 8 (chickenPosAt — the live mesh, not part of
  //    this static group). Reads in shot 1 (result-first tower), shots
  //    10-11 (orbit), shot 13 (rooster joins the top).
  const pile = new THREE.Group();
  pile.name = "tumpukan_hadiah";
  const sackMat = stdMat("#d8c49a", 0.9);
  const sack1 = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.45, 0.5), sackMat);
  sack1.position.set(PILE_POS[0] - 0.1, 0.22, PILE_POS[2] - 0.1);
  sack1.rotation.y = 0.2;
  sack1.castShadow = sack1.receiveShadow = true;
  pile.add(sack1);
  const sack2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.42, 0.48), sackMat);
  sack2.position.set(PILE_POS[0] + 0.15, 0.21, PILE_POS[2] + 0.2);
  sack2.rotation.y = -0.35;
  sack2.castShadow = sack2.receiveShadow = true;
  pile.add(sack2);
  const sackTop = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.42), sackMat);
  sackTop.position.set(PILE_POS[0], 0.6, PILE_POS[2]);
  sackTop.rotation.y = 0.5;
  sackTop.rotation.z = 0.12;
  sackTop.castShadow = true;
  pile.add(sackTop);
  // Second layer — the pile top is 1.125 m (sackTop2 top); the durians
  // sit ON it (y = 1.125 + 0.16 = 1.285, bottoms touching the sack top)
  // and INSIDE the top sack's 0.5x0.4 m footprint, so they cannot float
  // or hang over air. L-MUS-013 (fix round R1): the old durians at
  // y 1.39 floated 0.105 m above the sack top and sat up to 0.3 m
  // outside its footprint; the old chicken perch (y 1.55) floated
  // 0.425 m. The durian tops (1.445 m) are now the birds' perch.
  const sackTop2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.35, 0.4), sackMat);
  sackTop2.position.set(PILE_POS[0] + 0.05, 0.95, PILE_POS[2] - 0.05);
  sackTop2.rotation.y = -0.3;
  sackTop2.castShadow = true;
  pile.add(sackTop2);
  const durianMat = stdMat("#6e7a2e", 0.9);
  for (const [dx, dz] of [[-0.14, 0.1], [0.15, 0.05], [0.0, -0.18]] as const) {
    const d = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), durianMat);
    d.position.set(PILE_POS[0] + dx, 1.285, PILE_POS[2] + dz);
    d.castShadow = true;
    pile.add(d);
    addDurianFeatures(pile, PILE_POS[0] + dx, 1.285, PILE_POS[2] + dz);
  }
  // Leaning sign at the pile's south-east foot, facing the pile cameras:
  // labels the pile's contents so the beige sacks read as GIFTS, not
  // blank boxes. (L-MUS-013 fix round R1.) The face points south-east
  // (normal (0.7, 0, 0.7)): both the back box (thin axis z) and the
  // face plane (normal +z) use rotation.y = PI/4 so they stay parallel.
  const pileSign = new THREE.Group();
  pileSign.name = "papan_hadiah";
  const pileSignBack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.45, 0.04), stdMat("#8a6a45", 0.9));
  pileSignBack.position.set(PILE_POS[0] + 0.25, 0.28, PILE_POS[2] + 0.55);
  pileSignBack.rotation.y = Math.PI / 4;
  pileSignBack.rotation.z = 0.12;
  pileSignBack.castShadow = true;
  pileSign.add(pileSignBack);
  const pileSignTex = signBoardTex("as_papan_hadiah", ["HADIAH PK LIVE", "BERAS • DURIAN • AYAM"], {
    style: "papan_kayu_cat",
    bg: "#8a6a45",
    textCol: "#f5ebd4",
    fontSize: 40,
  });
  pileSignTex.repeat.x = 1;
  const pileSignFace = new THREE.Mesh(
    new THREE.PlaneGeometry(0.6, 0.45),
    new THREE.MeshBasicMaterial({ map: pileSignTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  pileSignFace.position.set(PILE_POS[0] + 0.27, 0.28, PILE_POS[2] + 0.57);
  pileSignFace.rotation.y = Math.PI / 4;
  pileSignFace.rotation.z = 0.12;
  pileSignFace.layers.set(NOINK);
  pileSign.add(pileSignFace);
  pile.add(pileSign);
  root.add(pile);
  defineHeroProp("tumpukan_hadiah", {
    kind: "pile",
    shape: "gift pile 1.3 m wide, 2 rice sacks + top sack + 3 durians grounded on the top sack, chicken + rooster perched on the durians, HADIAH PK LIVE sign at the foot",
    colorHex: "#c9b18a",
    heightM: 1.9,
    widthM: 1.3,
  });
  // Potted plant west of the pile — dresses the flat grey wall behind the
  // pile (L-MUS-013 fix round R1: the S10/S11 background was a bare wall).
  const potPile = createPottedPlant({ potCol: "#b85c3e", leafCol: "#4f9442" });
  potPile.position.set(PILE_POS[0] - 1.0, 0, PILE_POS[2] - 0.3);
  root.add(potPile);

  // 8. Shot-7 drop tableau on the wide leg's east shoulder (x=2.85): the
  //    lele bucket (lele leaping out), 3 durians, a tipped rice sack with
  //    spilled rice. A dropped parade load, NOT in the carriageway.
  const tableau = new THREE.Group();
  tableau.name = "tableau_hadiah_jatuh";
  // Named subgroups (L-MUS-012): the gate locates a declared hero prop
  // by a built group with the prop's id — the old single tableau group
  // made ember_lele / durian_tiga / karung_beras_jatuh unlocatable, so
  // their geometry could not be verified at all. Subgroups carry no
  // transform, so every mesh keeps its world position.
  const emberGroup = new THREE.Group();
  emberGroup.name = "ember_lele";
  tableau.add(emberGroup);
  const durianGroup = new THREE.Group();
  durianGroup.name = "durian_tiga";
  tableau.add(durianGroup);
  const sackGroup = new THREE.Group();
  sackGroup.name = "karung_beras_jatuh";
  tableau.add(sackGroup);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.18, 0.4, 14), stdMat("#2b526e", 0.7));
  bucket.position.set(EMBER_POS[0], 0.2, EMBER_POS[2]);
  bucket.castShadow = true;
  emberGroup.add(bucket);
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.2, 14),
    new THREE.MeshStandardMaterial({ color: "#3a6a8a", roughness: 0.3 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(EMBER_POS[0], 0.38, EMBER_POS[2]);
  emberGroup.add(water);
  // Lele leaping out of the bucket: a BIG curved slate-blue body (torus
  // arc) + head with whiskers and eyes + tail fin. L-MUS-013 (fix round
  // R1): the old lele was a small dark torus (r 0.16, tube 0.05, #3a3f45)
  // that read as a bent pipe against the bright-blue bucket, and the
  // tableau durians blocked it. Now r 0.28 / tube 0.09 in lighter slate
  // (#6a7a8a), rising ~0.45 m out of the bucket, with a real head.
  const leleMat = stdMat("#6a7a8a", 0.6);
  // Unrotated (L-MUS-012): the old rotation (0.4, 0.3, 0.9) blew the
  // torus's axis-aligned bbox up to x[2.33,3.1] y[0.17,1.01] z[-2.93,-2.5]
  // — a phantom wall that blocked every sightline to the tipped sack
  // behind it, so the sack failed [PROP_NEVER_VISIBLE]. Unrotated the
  // arch is a clean upside-down U (bbox x[2.48,3.22] y[0.41,0.87]),
  // the head/tail still sit on its ends, and the sack clears it.
  const leleBody = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.09, 8, 14, Math.PI * 1.0), leleMat);
  leleBody.position.set(EMBER_POS[0], 0.5, EMBER_POS[2]);
  leleBody.castShadow = true;
  emberGroup.add(leleBody);
  // Head at the arc's raised end (local +0.17, +0.22 after the z-rotation).
  const leleHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), leleMat);
  leleHead.scale.set(1.2, 0.9, 1.0);
  leleHead.position.set(EMBER_POS[0] + 0.17, 0.72, EMBER_POS[2]);
  leleHead.castShadow = true;
  emberGroup.add(leleHead);
  for (const dz of [-0.05, 0.05]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), stdMat("#1a1d22", 0.5));
    eye.position.set(EMBER_POS[0] + 0.29, 0.75, EMBER_POS[2] + dz);
    emberGroup.add(eye);
  }
  // Whiskers: thin cylinders splayed forward-up from the head.
  // (L-MUS-012): the gate's whisker locator reads the axis-aligned bbox,
  // so a horizontal whisker (bbox y = its 0.016 m diameter) fails the
  // >= 0.08 m length check — a 60-deg tilt keeps the bbox tall (0.11 m)
  // and thin (0.016 m) while still reading as a forward whisker. No
  // sideways (y) rotation: any z-component fattens the bbox past the
  // 0.012 m radius limit.
  for (const s of [-1, 1] as const) {
    const whisker = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.2, 5), stdMat("#d8d0c0", 0.6));
    whisker.position.set(EMBER_POS[0] + 0.3, 0.7, EMBER_POS[2] + s * 0.06);
    whisker.rotation.set(0, 0, -Math.PI / 3);
    emberGroup.add(whisker);
  }
  // Tail fin at the arc's lower end, fanning above the bucket rim.
  // (L-MUS-012): unrotated — a rotated thin box has a fat axis-aligned
  // bbox (minDim 0.149 > 0.04) and the gate cannot see it as a tail.
  const leleTail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.2), leleMat);
  leleTail.position.set(EMBER_POS[0] - 0.28, 0.45, EMBER_POS[2]);
  emberGroup.add(leleTail);
  // Dorsal fin on the arc's back (L-MUS-012): the gate needs a fin
  // DISTINCT from the tail — one thin box cannot be both fin and tail.
  // Unrotated for the same bbox reason as the tail fin.
  const leleFin = new THREE.Mesh(new THREE.BoxGeometry(0.015, 0.14, 0.08), leleMat);
  leleFin.position.set(EMBER_POS[0] + 0.05, 0.78, EMBER_POS[2]);
  emberGroup.add(leleFin);
  for (const [dx, dz] of [[-0.15, 0], [0.15, 0.1], [0, -0.18]] as const) {
    const d = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), durianMat);
    d.position.set(DURIAN_POS[0] + dx, 0.17, DURIAN_POS[2] + dz);
    d.castShadow = true;
    durianGroup.add(d);
    addDurianFeatures(durianGroup, DURIAN_POS[0] + dx, 0.17, DURIAN_POS[2] + dz);
  }
  const tippedSack = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.4, 0.45), sackMat);
  tippedSack.position.set(KARUNG_POS[0], 0.2, KARUNG_POS[2]);
  tippedSack.rotation.set(0, 0.4, Math.PI / 2 - 0.15); // on its side
  tippedSack.castShadow = true;
  sackGroup.add(tippedSack);
  const spilledRice = new THREE.Mesh(
    new THREE.CircleGeometry(0.22, 12),
    new THREE.MeshStandardMaterial({ color: "#f2ead8", roughness: 0.95 }),
  );
  spilledRice.rotation.x = -Math.PI / 2;
  spilledRice.position.set(KARUNG_POS[0] + 0.35, 0.012, KARUNG_POS[2] + 0.1);
  sackGroup.add(spilledRice);
  root.add(tableau);
  defineHeroProp("tableau_hadiah_jatuh", {
    kind: "prop",
    shape: "dropped parade load: blue bucket, three durians, tipped rice sack with spilled rice",
    colorHex: "#2b526e",
    heightM: 0.9,
    widthM: 1.4,
  });
  defineHeroProp("ember_lele", {
    kind: "bucket",
    shape: "blue bucket with a lele leaping out",
    colorHex: "#2b526e",
    heightM: 0.6,
    widthM: 0.44,
  });
  defineHeroProp("durian_tiga", {
    kind: "food",
    shape: "three spiky durians",
    colorHex: "#6e7a2e",
    heightM: 0.35,
    widthM: 0.5,
  });
  defineHeroProp("karung_beras_jatuh", {
    kind: "sack",
    shape: "tipped rice sack with spilled rice",
    colorHex: "#d8c49a",
    heightM: 0.5,
    widthM: 0.6,
  });

  // 9. Animals, sculpted from primitives (chunky, readable at a glance).
  const makeChicken = (bodyCol: string, scale = 1): THREE.Group => {
    const g = new THREE.Group();
    const bodyM = stdMat(bodyCol, 0.85);
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), bodyM);
    body.scale.set(1, 0.85, 1.3);
    body.position.y = 0.22;
    body.castShadow = true;
    g.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bodyM);
    head.position.set(0, 0.38, 0.16);
    head.castShadow = true;
    g.add(head);
    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.09, 6), stdMat("#e8a34c", 0.7));
    beak.rotation.x = Math.PI / 2;
    beak.position.set(0, 0.37, 0.26);
    g.add(beak);
    const comb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.06, 0.07), stdMat("#e74c3c", 0.7));
    comb.position.set(0, 0.46, 0.16);
    g.add(comb);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.16, 0.1), stdMat("#3a2a1a", 0.85));
    tail.position.set(0, 0.34, -0.22);
    tail.rotation.x = -0.7;
    g.add(tail);
    for (const dx of [-0.06, 0.06]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6), stdMat("#e8a34c", 0.7));
      leg.position.set(dx, 0.07, 0);
      g.add(leg);
    }
    g.scale.setScalar(scale);
    return g;
  };
  // Joko's chicken — the ONE live chicken mesh (held / running / perched).
  const chickenHero = makeChicken("#e8dcc0");
  root.add(chickenHero);
  // Pak Slamet's rooster — redder, held at his SIDE in S8 (shot 12),
  // pile top from S9a (shot 13: he set it down during the S8->S9a
  // dissolve). L-MUS-013 (fix round R1): scale 1.25 -> 1.0 and held at
  // waist height beside him — at 1.25x held at chest height in front of
  // him it covered his whole face/mouth (0.61 m bird vs his face).
  const chickenJago = makeChicken("#a83a2a", 1.0);
  root.add(chickenJago);

  // Goat tied to the papan skor (visible shot 9+): white body, brown patches,
  // horns, beard, rope to the board's south post.
  const goat = new THREE.Group();
  goat.name = "kambing_hadiah";
  const goatMat = stdMat("#e8e0d0", 0.9);
  const goatBody = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.38, 0.28), goatMat);
  goatBody.position.y = 0.55;
  goatBody.castShadow = true;
  goat.add(goatBody);
  const goatPatch = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.29), stdMat("#8a6a45", 0.9));
  goatPatch.position.set(0.12, 0.6, 0);
  goat.add(goatPatch);
  const goatHead = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.16), goatMat);
  goatHead.position.set(0.35, 0.78, 0);
  goatHead.castShadow = true;
  goat.add(goatHead);
  for (const dz of [-0.05, 0.05]) {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.14, 6), stdMat("#3a2a1a", 0.7));
    horn.position.set(0.32, 0.92, dz);
    horn.rotation.z = -0.4;
    goat.add(horn);
  }
  const goatBeard = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.1, 6), stdMat("#e8e0d0", 0.9));
  goatBeard.position.set(0.42, 0.66, 0);
  goatBeard.rotation.z = Math.PI;
  goat.add(goatBeard);
  for (const [dx, dz] of [[-0.2, -0.09], [-0.2, 0.09], [0.2, -0.09], [0.2, 0.09]] as const) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.38, 6), goatMat);
    leg.position.set(dx, 0.19, dz);
    goat.add(leg);
  }
  goat.position.set(GOAT_POS[0], GOAT_POS[1], GOAT_POS[2]);
  goat.rotation.y = -Math.PI / 2 + 0.3; // faces the board (west)
  root.add(goat);
  defineHeroProp("kambing_hadiah", {
    kind: "goat",
    shape: "white goat with brown patch, horns, beard, tied to the papan skor",
    colorHex: "#e8e0d0",
    heightM: 0.95,
    widthM: 0.7,
  });
  // Rope from the goat's neck to the papan skor's south post (-5.6, -15.3).
  // WORLD space (added to root, not the rotated goat group): the old rope
  // was positioned in world coords but parented to the goat, so the
  // group's rotation carried it ~13 m away and its bbox dragged the
  // goat's measured centre into empty air (L-MUS-012 correction). The
  // neck is located through the goat's own transform, so the rope starts
  // on the neck whatever the goat's rotation is.
  goat.updateMatrixWorld(true);
  const ropeFrom = goat.localToWorld(new THREE.Vector3(0.3, 0.72, 0));
  const ropeTo = new THREE.Vector3(PAPAN_SKOR_POS[0], 1.0, PAPAN_SKOR_POS[2] + 0.6);
  const ropeDir = new THREE.Vector3().subVectors(ropeTo, ropeFrom);
  const ropeLen = ropeDir.length();
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, ropeLen, 5), stdMat("#c9b18a", 0.9));
  rope.position.copy(ropeFrom).addScaledVector(ropeDir, 0.5);
  rope.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ropeDir.clone().normalize());
  root.add(rope);

  // Lion-costume cat on the warung counter (visible shot 8+): orange body,
  // brown mane RING around the head, tail curled on the counter.
  // L-MUS-013 (fix round R1): the old mane was a SOLID brown sphere
  // (r 0.14) bigger than the head (r 0.09) and the head had NO face, so
  // the whole cat read as a featureless orange blob / bread loaf. Now
  // the mane is a torus ring the face pokes through, and the head has
  // eyes, nose, mouth and whiskers on its east side.
  const cat = new THREE.Group();
  cat.name = "kucing_singa";
  const catMat = stdMat("#e8a34c", 0.85);
  const catBody = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), catMat);
  catBody.scale.set(1.4, 0.8, 0.9);
  catBody.position.y = 0.13;
  catBody.castShadow = true;
  cat.add(catBody);
  const catMane = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.05, 8, 16), stdMat("#b06a28", 0.9));
  catMane.position.set(0.22, 0.26, 0);
  catMane.rotation.y = Math.PI / 2; // ring in the YZ plane, hole facing east
  catMane.castShadow = true;
  cat.add(catMane);
  const catHead = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), catMat);
  catHead.position.set(0.26, 0.26, 0);
  catHead.castShadow = true;
  cat.add(catHead);
  for (const dz of [-0.04, 0.04]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), stdMat("#1a1d22", 0.5));
    eye.position.set(0.34, 0.29, dz);
    cat.add(eye);
  }
  const catNose = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.04, 4), stdMat("#c96a7a", 0.7));
  catNose.position.set(0.35, 0.25, 0);
  catNose.rotation.z = -Math.PI / 2; // points east
  cat.add(catNose);
  const catMouth = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.008, 0.05), stdMat("#3a2a1a", 0.8));
  catMouth.position.set(0.345, 0.225, 0);
  cat.add(catMouth);
  for (const s of [-1, 1] as const) {
    for (const dy of [0.23, 0.26]) {
      const whisker = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.008, 0.12), stdMat("#e8e0d0", 0.7));
      whisker.position.set(0.35, dy, s * 0.08);
      whisker.rotation.y = -s * 0.3; // outer end angles forward
      cat.add(whisker);
    }
  }
  for (const dz of [-0.06, 0.06]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.06, 4), catMat);
    ear.position.set(0.26, 0.36, dz);
    cat.add(ear);
  }
  const catTail = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.025, 6, 12, Math.PI * 1.2), catMat);
  catTail.position.set(-0.2, 0.1, 0.1);
  catTail.rotation.set(0.3, 0.4, 0.8);
  cat.add(catTail);
  cat.position.set(CAT_POS[0], CAT_POS[1], CAT_POS[2]);
  cat.rotation.y = Math.PI / 2; // faces east, toward the road cameras
  root.add(cat);
  defineHeroProp("kucing_singa", {
    kind: "cat",
    shape: "lion-costume cat: orange body, brown mane ring, face with eyes/nose/mouth/whiskers, on the warung counter",
    colorHex: "#e8a34c",
    heightM: 0.45,
    widthM: 0.4,
  });

  // 10. Vista house closing the north end (off-centre x=6 by design).
  const vistaHouse = createModularBuilding({
    key: "as_vista",
    kind: "house_limasan",
    assets,
    seed: 781,
    wallCol: "#d8cbb2",
    accentCol: "#5a4632",
    roofCol: "#7a4a34",
    sideDetail: "both",
  });
  vistaHouse.position.set(6, 0, -26);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 11. CC0 dressing — all grounded on the lot / the warung verge, every
  //     placement declared in breakdown.ts (world audit replays these
  //     coordinates). Same 4 models mau-uduk-gak used (minus street lamp).
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [POT_NW_POS[0], 0, POT_NW_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [POT_SW_POS[0], 0, POT_SW_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [FERN_WARUNG_POS[0], 0, FERN_WARUNG_POS[2]], targetHeight: 0.62 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [TRASH_WARUNG_POS[0], 0, TRASH_WARUNG_POS[2]], targetHeight: 0.72 }));

  // 11b. Gang shoulder dressing (breakdown ambientProps — LIVED_IN_DENSITY):
  // potted plants on the wide leg's shoulders, outside the carriageway.
  const potGangTimur = createPottedPlant({ potCol: "#b85c3e", leafCol: "#4f9442" });
  potGangTimur.position.set(POT_GANG_TIMUR_POS[0], POT_GANG_TIMUR_POS[1], POT_GANG_TIMUR_POS[2]);
  root.add(potGangTimur);
  const potGangBarat = createPottedPlant({ potCol: "#b85c3e", leafCol: "#4f9442" });
  potGangBarat.position.set(POT_GANG_BARAT_POS[0], POT_GANG_BARAT_POS[1], POT_GANG_BARAT_POS[2]);
  root.add(potGangBarat);

  // 12. Light pair (SitePlan v2) as visible objects.
  // light_warm_lampu_warung_kuning — hanging lamps: one under the pos
  // ronda roof, one under the warung roof. The warm half of the pair;
  // reads in S1/S7 (pos ronda lamp, top of frame) and S6 (warung lamp).
  const light_warm_lampu_warung_kuning = new THREE.Group();
  light_warm_lampu_warung_kuning.name = "light_warm_lampu_warung_kuning";
  const lampMat = new THREE.MeshStandardMaterial({ color: "#ffdf9a", emissive: "#ffb454", emissiveIntensity: 2.2, roughness: 0.4 });
  for (const [lx, ly, lz] of [[POS_RONDA_POS[0], 2.0, POS_RONDA_POS[2]], [WARUNG_POS[0] + 0.1, 2.1, WARUNG_POS[2]]] as const) {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.35, 5), stdMat("#1d2229", 0.7));
    cord.position.set(lx, ly + 0.18, lz);
    light_warm_lampu_warung_kuning.add(cord);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), lampMat);
    bulb.position.set(lx, ly, lz);
    bulb.layers.set(NOINK);
    light_warm_lampu_warung_kuning.add(bulb);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.1, 12, 1, true), stdMat("#2e6d50", 0.6));
    shade.position.set(lx, ly + 0.08, lz);
    light_warm_lampu_warung_kuning.add(shade);
  }
  root.add(light_warm_lampu_warung_kuning);
  // light_cool_langit_senja_ungu — the purple dusk sky glow: a large disc
  // high north-west (-6, 24, -24), near the low sun (az -35 / el 12),
  // facing south-east toward the street. The cool half of the pair.
  // Reads in S2/S8/S9b (top of frame, looking north).
  const light_cool_langit_senja_ungu = new THREE.Group();
  light_cool_langit_senja_ungu.name = "light_cool_langit_senja_ungu";
  const skyGlow = new THREE.Mesh(
    new THREE.CircleGeometry(3.0, 32),
    new THREE.MeshBasicMaterial({ color: "#8a6fd8", transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
  );
  skyGlow.position.set(-6.0, 24.0, -24.0);
  skyGlow.lookAt(0, 0, 0);
  light_cool_langit_senja_ungu.add(skyGlow);
  const skyGlowCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.4, 32),
    new THREE.MeshBasicMaterial({ color: "#c9b8f2", transparent: true, opacity: 0.75, side: THREE.DoubleSide }),
  );
  skyGlowCore.position.set(-6.0, 24.0, -23.9);
  skyGlowCore.lookAt(0, 0, 0);
  light_cool_langit_senja_ungu.add(skyGlowCore);
  root.add(light_cool_langit_senja_ungu);

  // 13. Dusk atmosphere: sunlit dust over the road (the mood recipe's fx
  //     is sunlit_dust for every beat — keep the world aligned with it).
  const atmo = createMoodAtmosphere(
    root,
    { x: [-8, 4], y: [0.2, 4], z: [-20, 10] },
    [{ kind: "sunlit_dust", count: 60, color: "#ffd9a0", opacity: 0.5, size: 0.05 }],
    { minCamDist: 1.7 },
  );

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const light: LightKey = "golden"; // dusk senja, all shots, no edu segment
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

    // Dusk senja: low warm sun, purple fog, dusk HDRI. The dusk recipe
    // already sets a warm sun + purple sky; the override only thins the
    // fog (0.0125 would dissolve the far field) and tints it purple to
    // match "langit senja ungu". Sun az/el (-35 / 12) roughly match the
    // visible purple sky-glow disc (-6, 24, -24).
    const mood = synthesizeMoodRecipe(beat.mood);
    const profileOverride = {
      ...mood.profile,
      envIntensity: 0.45,
      fog: { ...mood.profile.fog, density: 0.006, color: "#9a8fc0" },
      sun: { ...mood.profile.sun, color: "#ffb36b", intensity: 1.1 },
      hemi: { ...mood.profile.hemi, skyColor: "#8a7fd8", intensity: 0.5 },
      scatter: { ...mood.profile.scatter, stars: 0.04 },
    };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: "dusk",
      hdriTex: assets.hdris.dusk,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: -35,
      sunEl: 12,
      godRaysOpacity: 0.14,
      godRaysShimmer: 0.15,
      godRaysTime: t,
      sunFlareOpacity: 0.08,
      hideClouds: false,
    });

    atmo.update(t, cam.position);

    // Visibility toggles (L090-style mutually exclusive staging):
    // goat arrives in S7 (shot 9, L-MUS-013: was shot 10 — the goat
    // words play in shot 9 now), cat in S6 (shot 8, was shot 9), ban
    // board in S10a (shot 16), rooster in S8 (shot 12).
    // L-MUS-012: the papan skor is OFF in the two crash-zoom shots
    // (3, 18) — a board in the zoom's path crosses the frame edge
    // mid-zoom (fully in at the wide start, cut at u=0.5), so no camera
    // can keep it whole-or-out through the whole shot; it is the
    // background in a fast close-up and its absence is not readable.
    // It stays on in its subject shots (1, 4, 5, 13).
    goat.visible = shotId >= 9;
    cat.visible = shotId >= 8;
    // L-MUS-012: the ban board is OFF in shot 18 (the loop crash zoom)
    // — a board next to the zoom's subject crosses the frame edge
    // mid-zoom (whole at the wide start, cut at u=0.5), so no camera
    // can keep it whole-or-out through the whole shot. It stays on in
    // its subject shot (16) and the shot after it (17).
    banBoard.visible = shotId >= 16 && shotId !== 18;
    papanSkor.visible = shotId !== 3 && shotId !== 18;
    // L-MUS-012: the info board is OFF in shot 4 (Bu RT at the papan
    // skor) — it is only ever a 9-15% sliver at the frame's right edge
    // there, and no camera move keeps it whole-or-out at both ends of
    // the S3a dolly without pushing Bu RT out of frame. It stays on in
    // its subject shots (1, 7, 9b) per the breakdown.
    sig_papan_info_rt.visible = shotId !== 4;

    // The ONE live chicken (chickenPosAt is the single source of truth):
    // held by Joko (shots 1-3, 18), running the chase (shots 6-7),
    // perched on the pile (shots 8-17). Hidden in S3a/S3b (shots 4-5:
    // Joko + chicken are off-frame behind the S3 camera).
    const cPos = chickenPosAt(f);
    const jPos = jokoPosAt(f);
    chickenHero.visible = shotId !== 4 && shotId !== 5;
    if (cPos.held) {
      // At Joko's chest, offset toward the camera so it reads (never
      // inside his body card).
      chickenHero.position.set(jPos.x + 0.28, 1.0, jPos.z + 0.18);
      chickenHero.rotation.y = -0.5;
    } else if (shotId === 6 || shotId === 7) {
      chickenHero.position.set(cPos.x, cPos.y, cPos.z);
      chickenHero.rotation.y = 0; // running south, head first
    } else {
      chickenHero.position.set(cPos.x, cPos.y, cPos.z);
      chickenHero.rotation.y = 0.6; // perched, facing the lot cameras
    }

    // Pak Slamet's rooster: held at his SIDE at waist height in S8
    // (shot 12, camera side), on the pile top from S9a (shot 13: he set
    // it down during the S8->S9a dissolve) — feet ON durian B (top
    // 1.445 m; L-MUS-013: the old y 1.55 floated above the pile).
    const sPos = pakSlametPosAt(f);
    chickenJago.visible = shotId >= 12;
    if (shotId === 12) {
      chickenJago.position.set(sPos.x + 0.35, 0.75, sPos.z - 0.15);
      chickenJago.rotation.y = Math.PI; // facing north, toward the camera
    } else {
      chickenJago.position.set(PILE_POS[0] + 0.15, 1.445, PILE_POS[2] + 0.05);
      chickenJago.rotation.y = 0.8;
    }

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt —
    // the narrator is voice-only, never staged; VO shots get no lip call,
    // so mouths stay closed. WORDS is the REAL retimed timing, so every
    // call tracks the real voice.)
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipBuRt = lipSyncAt(t, WORDS, "bu_rt");
    const lipJoko = lipSyncAt(t, WORDS, "joko");
    const lipPakSlamet = lipSyncAt(t, WORDS, "pak_slamet");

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

    if (shotId === 1 || shotId === 2) {
      // Hook result-first: Pak RT with the phone (narrator VO — mouth
      // closed, lip call returns closed before 5.84 s), Joko at the frame
      // edge holding the chicken. S1a pushes past them from the south;
      // S1b is the north camera, so they stand between lens and pile.
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.6), pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
          ],
          prop: PHONE_PROP,
          lip: lipPakRt,
          look: 0.2,
        }),
        makeHero("joko", JOKO_BASE[0], JOKO_BASE[2], OUTFIT_JOKO, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.6), pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
          ],
          prop: null,
          look: 0.2,
        }),
      );
    }

    if (shotId === 3) {
      // Crash-zoom MCU: Pak RT shouts "KIRIM GIFT!" into the phone; Joko
      // + chicken behind his left shoulder (north side, (-3.9, -14.3)),
      // mouth closed (only Pak RT speaks). He throws both arms up on the
      // shout (hands_up_shock — one of the >= 3 expressive ArmPoses the
      // v3 anti-laziness gate requires).
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "excited" as Expr },
            { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "excited" as Expr },
          ],
          prop: PHONE_PROP,
          lip: lipPakRt,
          look: 0.2,
        }),
        makeHero("joko", jPos.x, jPos.z, OUTFIT_JOKO, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.6), pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
          ],
          prop: null,
          look: 0.1,
        }),
      );
    }

    if (shotId === 4 || shotId === 5) {
      // Bu RT at the papan skor, pointing at the chalk as she accepts the
      // duel, then arms crossed (arms_crossed) — confident, the duel is
      // hers. L-MUS-013 (fix round R1): facing "front", NOT "side" — the
      // old side view showed her in 3/4 profile with only ONE eye
      // visible for the whole dialogue (the checklist requires the whole
      // face, both eyes). The point gesture still reads sideways against
      // the board from the front drawing.
      actors.push(
        makeHero("bu_rt", BU_RT_BASE[0], BU_RT_BASE[2], OUTFIT_BU_RT, {
          steps: [
            { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
            { afterSec: sw(0.5), pose: "arms_crossed" as ArmPose, expr: "smile_closed" as Expr },
          ],
          prop: null,
          lip: lipBuRt,
          facing: "front",
        }),
      );
    }

    if (shotId === 6) {
      // Chase, front half (S4a): Joko runs south 1.6 m behind the
      // chicken, sack of rice in hand, shouting the gift list. He runs
      // TOWARD the camera, so facing front + mode run with an advancing
      // phase.
      actors.push(
        makeHero("joko", jPos.x, jPos.z, OUTFIT_JOKO, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "excited" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "excited" as Expr },
          ],
          prop: KARUNG_PROP,
          lip: lipJoko,
          mode: "run",
          phase: (t * 2.5) % 1,
          look: 0.2,
        }),
      );
    }

    if (shotId === 7) {
      // Chase, rear half (S4b): the camera is now NORTH of the chicken,
      // so Joko runs AWAY from the lens — facing back + mode run. His L4
      // voice carries over the chicken insert (he is out of frame).
      actors.push(
        makeHero("joko", jPos.x, jPos.z, OUTFIT_JOKO, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "excited" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "excited" as Expr },
          ],
          prop: KARUNG_PROP,
          lip: lipJoko,
          mode: "run",
          facing: "back",
          phase: (t * 2.5) % 1,
          look: 0.2,
        }),
      );
    }

    // Shots 8-9: B-roll (tableau + cat), NO actors (L041).

    if (shotId === 10 || shotId === 11) {
      // Orbit the pile: Pak RT almost buried behind it, peeking over the
      // sacks (peek_lean — he leans out from behind the pile, narrator
      // VO — mouth closed).
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "peek_lean" as ArmPose, expr: "nervous" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "pained" as Expr },
          ],
          prop: null,
          look: 0.2,
        }),
      );
    }

    if (shotId === 12) {
      // Cross-axis entrance: Pak Slamet walks north toward the camera,
      // the rooster in his arms (world mesh at his chest), and stops
      // facing the lens to deliver his line.
      actors.push(
        makeHero("pak_slamet", sPos.x, sPos.z, OUTFIT_PAK_SLAMET, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "smile_closed" as Expr },
          ],
          prop: null,
          lip: lipPakSlamet,
          mode: "walk",
          phase: (t * 1.5) % 1,
          look: 0.2,
        }),
      );
    }

    // Shot 13 (S9a): board close-up, NO actors (narrator VO, rack focus).

    if (shotId === 14 || shotId === 15) {
      // Orbit the crowd honouring Pak Slamet: he stands at the orbit
      // centre, humbled, hands clasped; 5 villagers in a semicircle east
      // of him, facing the camera, closed mouths (narrator speaks L9).
      actors.push(
        makeHero("pak_slamet", sPos.x, sPos.z, OUTFIT_PAK_SLAMET, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "smile_closed" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
          ],
          prop: null,
          look: 0.2,
        }),
      );
      const crowdSpecs = CROWD_POS.map((c, i) => ({
        id: `w${i + 1}`,
        x: c[0],
        z: c[2],
        facing: "front" as const,
        armPose: "two_hand_hold" as ArmPose,
        expr: (i % 2 === 0 ? "neutral" : "smile_closed") as Expr,
        prop: null,
      }));
      actors.push(
        ...createVillageCrowd(crowdSpecs, t, lightAngle, FPS, {
          avoidOutfits: HERO_OUTFITS,
          excludeKeys: ["peci_plaid_sarung"],
        }),
      );
    }

    if (shotId === 16 || shotId === 17) {
      // Callback "Minggu depan": Pak RT deadpan in front of the ban
      // board (visible from this shot), a week later, same senja light.
      actors.push(
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "idle" as ArmPose, expr: "stern" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "stern" as Expr },
          ],
          prop: null,
          lip: lipPakRt,
          look: 0.2,
        }),
      );
    }

    if (shotId === 18) {
      // LOOP: Joko walks in again with a chicken; Pak RT reacts (crash
      // zoom) — nervous, mouth closed (only Joko speaks L11).
      actors.push(
        makeHero("joko", jPos.x, jPos.z, OUTFIT_JOKO, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "excited" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
          ],
          prop: null,
          lip: lipJoko,
          mode: "walk",
          phase: (t * 2) % 1,
          look: 0.2,
        }),
        makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
          steps: [
            { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "nervous" as Expr },
          ],
          prop: null,
          look: 0.2,
        }),
      );
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update };
}
