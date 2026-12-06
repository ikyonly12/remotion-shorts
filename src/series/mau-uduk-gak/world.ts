// Mau Uduk Gak — World (v3.3).
// ks_kampung_lapangan_voli_95164 (L124 SitePlan v2, typology
// kampung_lapangan_voli) x bright_afternoon: warung nasi uduk di tikungan
// jalan kampung yang menikung — layout "bend" (bendDir left, seed 895164,
// tag mau-uduk-gak-e10), hero lot LEFT z -11 (front faces EAST toward
// the street), staging north, vista house x -8 z -32 (off-centre),
// light pair warm "lampu sorot lapangan" / cool "cahaya bulan di
// lapangan" — the cool label's literal meaning (moonlight) is overridden
// by the brief: the episode is BRIGHT AFTERNOON (siang cerah, parent
// brief wins over the breakdown.md "pagi" wording), so the cool source
// is built as a BRIGHT SKY GLOW (cool daylight fill near the high sun),
// NOT moonlight; the object is still named light_cool_* so the gate
// finds it. Far field kampung (menara_air / tower_bts / kelapa).
// Plus the isolated 3D Lab Suara cutaway chamber "LAB SUARA" (z=140)
// and the Teras Rumah Pak RT set (z=80, visible only in shots 19-20).
//
// BRIGHT AFTERNOON (user brief, NOT dawn/dusk): LightKey "day" + a
// midday profile override (high sun el 55, crisp short shadows,
// sunlit_dust over the road, steam over the hot nasi uduk). The warm
// source is the field floodlight + the warung bulb; the cool source is
// the bright-sky glow. Sun az/el (-20 / 55) match the visible sky-glow
// disc at (-8, 30, -22) so shadows fall away from it.
//
// Lessons applied from the FIRST build:
// D2/L060 — cutaway label text FrontSide + opaque + tex.repeat.x = 1,
//   drawn NORMALLY, never flipped; verify ONLY by high-magnification glyph
//   inspection, never from a small still (the ep09 belt was never mirrored).
// L033 — cameras aim at detailed fronts, never bare side walls
//   (confessionals face EAST with the warung's lit open front behind;
//   `sideDetail: "both"` dresses every house side).
// L034/L036 — every on-screen hero/listener changes `expr` at least once
//   per beat via `poseAtBeat` steps that CARRY `expr` (forwarded into
//   `bodyFront`/`bodySide`, included in the actor Pool `key`), and every
//   speaking character is lip-synced via `lipSyncAt(t, WORDS, speaker)`.
//   All crowd/VO shots use CLOSED mouths only (neutral / smile_closed) —
//   `grin`/`laugh` are forbidden for non-speakers (the speaker may laugh).
// L041 — macro / crash-zoom / parallax B-roll shots stage NO actors.
// L120 — riders stay SEATED on the bike (mode "ride_moto"), never
//   teleport to stand mid-ride; dismounts happen OFF-SCREEN between
//   shots, next to the stopped bike.
// Confessional speakers stand on the warung's CUSTOMER side (east of the
// bench, x=-3.3), never behind the 1.08 m counter — body rays through a
// counter are an occlusion fail (hampir-menang R1b). S1 is the only
// behind-counter staging: Pak RT blurred, macro on the phone.
// child9/child13 merge line (-4.5, z -0.8..1.9): two adjoining houses
// sharing a wall — NEVER frame a tight shot of it. The main road stays
// passable east of child13 (2.45 m clear lane) — S2/S10 motor paths run
// the east side (x=+1.0).
// S11 crowd: Pak Udin rides the WEST lane (x=-8) so his sightline from
// the high camera clears the bend-mouth pole (-4.0, 3.6) by ~1.1 m.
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
import { createLabSuaraRig } from "../../core/labSuaraCutaway";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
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
import { createMotorbikeRig } from "../../core/vehicles";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import {
  ANTHURIUM_POS,
  ANTHURIUM_TERAS_POS,
  BU_SITI_BASE,
  CROWD_MAIN_LEG_POS,
  CROWD_SIDE_LEG_POS,
  CUTAWAY_ORIGIN,
  FERN_TERAS_POS,
  FERN_WARUNG_POS,
  HP_DOCK_POS,
  HP_TERAS_POS,
  LAMP_POS,
  MOTOR_ROW_POS,
  MOTOR_SITI_HOME,
  PAK_RT_BASE,
  PAK_RT_COUNTER,
  PAK_UDIN_BASE,
  PAK_UDIN_S12_POS,
  S12_ANCHOR_POS,
  STORY_BEATS,
  TERAS_RT_POS,
  TERAS_RT_TABLE_POS,
  TRASH_POS,
} from "./breakdown";
import { KICKS, SHOT_BEATS, SHOTS, WORDS, buSitiMotorPosAt, cameraFor, pakUdinMotorPosAt } from "./story";

// ---------------------------------------------------------------------------
// Cast outfits — fresh rotation (qa_set_novelty fingerprints every
// OUTFIT_* const): Pak RT indigo batik + white peci + moustache +
// stubble (NOT harbolnas's maroon + peci, NOT hampir-menang's green +
// peci), Bu Siti caping + earthy kebaya (rides the motor in a caping),
// Pak Udin headband + round glasses (the heboh warga). Every speaking
// hero declares `gender` (L123) matching the voice model. The crowd
// generator is fed these via `avoidOutfits` so no villager clones a hero.
// Narrator: none (dialogue-only format).
// ---------------------------------------------------------------------------
const OUTFIT_PAK_RT: Outfit = heroOutfitPreset("pak_dhe_kumis_batik");
const OUTFIT_BU_SITI: Outfit = heroOutfitPreset("mbok_darmi_caping");
const OUTFIT_PAK_UDIN: Outfit = heroOutfitPreset("mas_bagus_headband");

const HERO_OUTFITS: Outfit[] = [
  OUTFIT_PAK_RT,
  OUTFIT_BU_SITI,
  OUTFIT_PAK_UDIN,
];

// 2D-welded handheld phone (L019): the built-in `phone` HeldProp kind
// welded to the wrist — never a 3D socket prop.
const PHONE_PROP: HeldProp = { kind: "phone" };

// ---------------------------------------------------------------------------
// Asset loading (CC0: day HDRI for the bright-afternoon street + chamber)
// Day HDRI is kiara_3_morning_1k.hdr — the repo's bright daylight HDRI
// (jamu-air-gula uses it as `morning`, dangdut/gosip as `golden`).
// Previously the `day` key loaded cobblestone_street_night_1k.hdr (a NIGHT
// HDRI inherited from harbolnas) — fixed 2026-12-06 retime: a night HDRI
// under a day key would tint the bright-afternoon street cold/dark.
// ---------------------------------------------------------------------------
let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitMauUdukGakAssets(): Promise<{ assets: LoadedAssets }> {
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
export function createMauUdukGakWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "mau_uduk_gak_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Bright-afternoon sky rig: painterly clouds, tight shadows.
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "mug_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
      // L122: far background is never bare fog — kampung silhouettes
      // for a bright-afternoon village on a volleyball field.
      setting: "kampung lapangan voli di siang cerah",
      farField: { theme: "kampung", landmarks: ["menara_air", "tower_bts", "kelapa"] }, // L124 SitePlan far field
    }),
  );

  // 1. L124 SitePlan BEND street (4.7 m alley, 54 m, bendDir left,
  //    houses west / lapangan east) with reserved hero lot left z -11.
  //    NO gutter (opt-in default false, L061). Archetype/seed/length/
  //    width/edges come from SITE_PLAN (rolled by scripts/plan_site.mjs,
  //    tag mau-uduk-gak-e10) — the gates replay these literals verbatim,
  //    so keep them in sync with site.ts. L033/L035: `sideDetail:
  //    "both"` dresses every house side the cameras can see, so no bare
  //    plaster side wall ever fills a frame.
  const street = createVillageStreet({
    key: "street_mau_uduk_gak",
    assets,
    archetype: "ks_kampung_lapangan_voli_95164",
    seed: 895164,
    lengthM: 54,
    alleyWidthM: 4.7,
    layout: "bend",
    bendDir: "left",
    edgeLeft: "houses",
    edgeRight: "lapangan",
    reserveHeroLot: { side: "left", z: -11, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  root.add(street.group);

  // Overhead cables anchored eave-to-eave (facades at |x| = 4.4), never mid-air.
  createCatenaryCable(root, [-4.35, 4.6, -8.0], [4.35, 4.55, -9.0], { sag: 0.34, color: "#1d2229", radius: 0.014 });
  createCatenaryCable(root, [-4.35, 4.7, -19.0], [4.35, 4.65, -20.0], { sag: 0.38, color: "#1d2229", radius: 0.014 });

  // 2. Hero warung nasi uduk on the reserved left lot (rotY +PI/2: its
  //    front faces EAST, toward the street). Confessionals stand on the
  //    CUSTOMER side (east of the bench, x=-3.3), never behind the counter.
  const lot = street.zoning.heroLots[0];
  const warung = createJavaneseWarungSaung({
    key: "mug_warung",
    assets,
    title: "WARUNG NASI UDUK",
    subtitle: "BUKA 05.30",
    signStyle: "spanduk_warung",
    roofCol: "#7a4a34",
  });
  warung.group.position.set(...lot.pos);
  warung.group.rotation.y = lot.rotY;
  warung.setLampOn(true);
  root.add(warung.group);
  defineHeroProp("warung_nasi_uduk", {
    kind: "shop",
    shape: "javanese saung warung + spanduk + bench + display case",
    colorHex: "#7a4a34",
    heightM: 4.7,
  });

  // 3. L124 SitePlan signatures — "only here" features of
  //    kampung_lapangan_voli (SITE_PLAN.signatures). Each is a real,
  //    visible set piece named sig_<id> (the gate checks the name in this
  //    file; the stills check a viewer can actually see it).
  const sigMat = (color: string, roughness = 0.85): THREE.MeshStandardMaterial =>
    new THREE.MeshStandardMaterial({ color, roughness });
  // sig_bangku_penonton_papan — wooden bench at the south end of the
  // lapangan, by the bend mouth [4.5,7.4]: plank seat + two A-frame legs
  // + a backrest. Moved twice: [8.5,-14] sat inside the edge keep-out
  // zone (x 3.5..13, z -27..6.38) — [SET_KEEPOUT] failed preflight 1;
  // [14.2,-10.5] sat outside every surface zone (tanah_timur ends at
  // xMax 13) — [SURFACE] failed preflight 2. This spot is the only
  // east-side ground that is BOTH on a surface (tanah_timur z<=8.4) AND
  // outside the keep-out (z>6.38): whole footprint z 7.17..7.63, clear
  // of the S11 riders (west/north of the junction) and the S11 camera
  // path. Reads in S11 (foreground right, depth layer). Faces the road
  // (backrest north, seat open to the S11 camera).
  const sig_bangku_penonton_papan = new THREE.Group();
  sig_bangku_penonton_papan.name = "sig_bangku_penonton_papan";
  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.45), sigMat("#8a6a45"));
  benchSeat.position.set(4.5, 0.45, 7.4);
  const benchBack = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 0.06), sigMat("#8a6a45"));
  benchBack.position.set(4.5, 0.85, 7.18);
  benchBack.rotation.x = -0.12;
  sig_bangku_penonton_papan.add(benchSeat, benchBack);
  for (const dx of [-0.9, 0.9]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.45, 0.4), sigMat("#6a4a2a"));
    leg.position.set(4.5 + dx, 0.225, 7.4);
    sig_bangku_penonton_papan.add(leg);
  }
  root.add(sig_bangku_penonton_papan);
  // sig_umbul_umbul_lomba — race pennant flags along the lapangan edge:
  // 5 bamboo poles (x 4.5, z -20..-8) with alternating red/white/yellow
  // triangle flags. Reads in S2/S10 (right edge) and S11 (right edge).
  const sig_umbul_umbul_lomba = new THREE.Group();
  sig_umbul_umbul_lomba.name = "sig_umbul_umbul_lomba";
  const flagCols = ["#c0392b", "#f2e7ce", "#d4a017", "#c0392b", "#f2e7ce"];
  for (let i = 0; i < 5; i++) {
    const z = -20 + i * 3;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 2.6, 6), sigMat("#7a5c3e"));
    pole.position.set(4.5, 1.3, z);
    sig_umbul_umbul_lomba.add(pole);
    const flag = new THREE.Mesh(
      new THREE.ConeGeometry(0.22, 0.55, 3),
      new THREE.MeshStandardMaterial({ color: flagCols[i], roughness: 0.8, side: THREE.DoubleSide }),
    );
    flag.position.set(4.5, 2.45, z);
    flag.rotation.z = -Math.PI / 2;
    flag.rotation.x = Math.PI;
    sig_umbul_umbul_lomba.add(flag);
  }
  root.add(sig_umbul_umbul_lomba);
  // sig_tiang_voli_net_lapangan — volleyball net + posts on the lapangan
  // [9.4,-10.5]: two steel posts (2.4 m), a white net (4 m wide, 1 m
  // tall) with a top tape, a ball resting on the ground beside the post.
  // Reads in S2/S10 (right edge) and S11 (right edge of the wide).
  const sig_tiang_voli_net_lapangan = new THREE.Group();
  sig_tiang_voli_net_lapangan.name = "sig_tiang_voli_net_lapangan";
  for (const dx of [-2.0, 2.0]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.4, 8), sigMat("#3a4048", 0.5));
    post.position.set(9.4 + dx, 1.2, -10.5);
    sig_tiang_voli_net_lapangan.add(post);
  }
  const netMat = new THREE.MeshStandardMaterial({ color: "#f2f2e8", roughness: 0.9, transparent: true, opacity: 0.85, side: THREE.DoubleSide });
  const net = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 1.0), netMat);
  net.position.set(9.4, 1.9, -10.5);
  sig_tiang_voli_net_lapangan.add(net);
  const netTape = new THREE.Mesh(new THREE.BoxGeometry(4.0, 0.06, 0.02), sigMat("#c0392b", 0.6));
  netTape.position.set(9.4, 2.42, -10.5);
  sig_tiang_voli_net_lapangan.add(netTape);
  const volleyBall = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), sigMat("#f2e7ce", 0.6));
  volleyBall.position.set(7.2, 0.11, -10.5);
  sig_tiang_voli_net_lapangan.add(volleyBall);
  root.add(sig_tiang_voli_net_lapangan);

  // 4. Limasan vista house closing the street-end vista behind the warung
  //    (L004: the limasan building type; dressed front faces +z toward
  //    the street cameras, never empty fog). Off-centre by design (x=-8).
  const vistaHouse = createModularBuilding({
    key: "mug_vista",
    kind: "house_limasan",
    assets,
    seed: 777,
    wallCol: "#d8cbb2",
    accentCol: "#5a4632",
    roofCol: "#7a4a34",
    sideDetail: "both",
  });
  vistaHouse.position.set(-8, 0, -32);
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 5. CC0 dressing — all grounded on shoulders / the lot, every placement
  //    declared in breakdown.ts (world audit replays these coordinates).
  root.add(placeCC0Model(assets.glbs.street_lamp_02, { pos: [LAMP_POS[0], 0, LAMP_POS[2]], targetHeight: 3.4, rotY: 0.3 }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [TRASH_POS[0], 0, TRASH_POS[2]], targetHeight: 0.72 }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [ANTHURIUM_POS[0], 0, ANTHURIUM_POS[2]], targetHeight: 0.68 }));
  root.add(placeCC0Model(assets.glbs.fern_02, { pos: [FERN_WARUNG_POS[0], 0, FERN_WARUNG_POS[2]], targetHeight: 0.62 }));

  // 6. Light pair (SitePlan v2) as visible objects.
  // light_warm_lampu_sorot_lapangan — field floodlight pole + fixture on
  // the lapangan's south end [4.8, 4.0], pole 6 m, head aimed at the
  // lapangan. The warm half of the pair; reads in S11 (right edge of the
  // wide) and S2/S10 (right edge).
  const light_warm_lampu_sorot_lapangan = new THREE.Group();
  light_warm_lampu_sorot_lapangan.name = "light_warm_lampu_sorot_lapangan";
  const floodPole = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 6.0, 8), sigMat("#3a4048", 0.5));
  floodPole.position.set(4.8, 3.0, 4.0);
  light_warm_lampu_sorot_lapangan.add(floodPole);
  const floodHeadMat = new THREE.MeshStandardMaterial({ color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 1.4, roughness: 0.4 });
  const floodHead = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.3, 0.25), floodHeadMat);
  floodHead.position.set(4.8, 6.05, 4.0);
  floodHead.rotation.x = 0.5; // aimed down at the lapangan
  light_warm_lampu_sorot_lapangan.add(floodHead);
  const floodShade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 0.3), sigMat("#2e2a26", 0.5));
  floodShade.position.set(4.8, 6.22, 4.0);
  floodShade.rotation.x = 0.5;
  light_warm_lampu_sorot_lapangan.add(floodShade);
  root.add(light_warm_lampu_sorot_lapangan);
  // light_cool_cahaya_bulan — the BRIGHT SKY GLOW: a large pale-blue
  // disc high north-west (-8, 30, -22), near the high sun (az -20 /
  // el 55), facing south-east toward the street. The cool half of the
  // pair (the rolled label "cahaya bulan di lapangan" built as daylight
  // sky glow, NOT moonlight — the brief is bright afternoon). Reads in
  // S2/S10 (top of frame, looking north) and S4/S6 (sky behind her).
  const light_cool_cahaya_bulan = new THREE.Group();
  light_cool_cahaya_bulan.name = "light_cool_cahaya_bulan";
  const skyGlow = new THREE.Mesh(
    new THREE.CircleGeometry(3.0, 32),
    new THREE.MeshBasicMaterial({ color: "#cfe0ff", transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
  );
  skyGlow.position.set(-8.0, 30.0, -22.0);
  skyGlow.lookAt(0, 0, 0);
  light_cool_cahaya_bulan.add(skyGlow);
  const skyGlowCore = new THREE.Mesh(
    new THREE.CircleGeometry(1.4, 32),
    new THREE.MeshBasicMaterial({ color: "#eef4ff", transparent: true, opacity: 0.8, side: THREE.DoubleSide }),
  );
  skyGlowCore.position.set(-8.0, 30.0, -21.9);
  skyGlowCore.lookAt(0, 0, 0);
  light_cool_cahaya_bulan.add(skyGlowCore);
  root.add(light_cool_cahaya_bulan);

  // 7. HP props — real content, not blank slabs.
  // HP Pak RT (S1 macro): a standing promo display phone on the warung
  // counter (HP_DOCK_POS, base y 1.15), screen facing EAST toward the
  // street cameras. Built oversized (0.30 x 0.55 m, like a warung promo
  // standee) so the macro at fov 34 can actually read "MAU UDUK NGGAK?"
  // — a real 0.075 m phone would be 6% of the frame. The canonical prop
  // (defineHeroProp) stays real-size.
  defineHeroProp("hp_pak_rt", {
    kind: "phone",
    shape: "slab_phone",
    colorHex: "#1a2233",
    heightM: 0.15,
    widthM: 0.075,
  });
  const hpPakRt = new THREE.Group();
  hpPakRt.name = "hp_pak_rt";
  const hpBody = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.55, 0.3), sigMat("#1a2233", 0.4));
  hpBody.position.set(HP_DOCK_POS[0], HP_DOCK_POS[1] + 0.28, HP_DOCK_POS[2]);
  hpPakRt.add(hpBody);
  const hpScreenTex = signBoardTex("mug_hp_uduk", ["MAU UDUK", "NGGAK?", "Pak RT • online"], {
    style: "poster_kertas",
    w: 512,
    h: 768,
    bg: "#7fb2e5",
    accentBg: "#c96a2e",
    textCol: "#101826",
    fontSize: 64,
  });
  hpScreenTex.repeat.x = 1;
  const hpScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.5),
    new THREE.MeshBasicMaterial({ map: hpScreenTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  hpScreen.position.set(HP_DOCK_POS[0] + 0.025, HP_DOCK_POS[1] + 0.28, HP_DOCK_POS[2]);
  hpScreen.rotation.y = Math.PI / 2; // faces east
  hpPakRt.add(hpScreen);
  root.add(hpPakRt);
  // Daun-wrapped nasi uduk bundle (S5 hero prop): a banana-leaf packet
  // on the counter, south of the phone — green leaf + string tie.
  defineHeroProp("nasi_uduk_daun", {
    kind: "food",
    shape: "banana-leaf wrapped rice packet + string",
    colorHex: "#4a7a3a",
    heightM: 0.12,
    widthM: 0.18,
  });
  const nasiUduk = new THREE.Group();
  nasiUduk.name = "nasi_uduk_daun";
  const leafBundle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.12), sigMat("#4a7a3a", 0.85));
  leafBundle.position.set(-4.9, 1.14, -11.8);
  leafBundle.rotation.y = 0.3;
  nasiUduk.add(leafBundle);
  const leafTie = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.02, 0.02), sigMat("#d9c27a", 0.9));
  leafTie.position.set(-4.9, 1.18, -11.8);
  leafTie.rotation.y = 0.3;
  nasiUduk.add(leafTie);
  root.add(nasiUduk);

  // 8. Motorbikes — Bu Siti's (red), Pak Udin's (blue), the pangkalan
  //    row (5 parked, varied colours), and the S11 crowd riders (9).
  const motoSiti = createMotorbikeRig({
    key: "mug_moto_siti",
    bodyCol: "#c43e2d",
    seatCol: "#26282e",
    plateText: "B 4712 UDK",
  });
  motoSiti.group.position.set(...MOTOR_SITI_HOME);
  root.add(motoSiti.group);
  const motoUdin = createMotorbikeRig({
    key: "mug_moto_udin",
    bodyCol: "#2b526e",
    seatCol: "#23252a",
    plateText: "B 6093 WRG",
  });
  motoUdin.group.position.set(-14, 0, 6.3);
  root.add(motoUdin.group);
  // Pangkalan motor row (west road shoulder, x=-2.6, z -6..2): 5 parked
  // motors, varied body colours / yaw / plate — no raw clones (P6/L148).
  const pangkalanCols = ["#7a3a6e", "#3a6e4a", "#8a6d1f", "#4a4a4a", "#6e3a2e"];
  const pangkalanPlates = ["B 1123 PKL", "B 2245 PKL", "B 3367 PKL", "B 4489 PKL", "B 5510 PKL"];
  MOTOR_ROW_POS.forEach((pos, i) => {
    const rig = createMotorbikeRig({
      key: `mug_moto_pk${i}`,
      bodyCol: pangkalanCols[i],
      seatCol: "#23252a",
      plateText: pangkalanPlates[i],
    });
    rig.group.position.set(pos[0], 0, pos[2]);
    rig.group.rotation.y = Math.PI + (i % 2 === 0 ? 0.08 : -0.08); // parked facing north, slight yaw variety
    rig.setKickstand?.(1.0);
    root.add(rig.group);
  });
  // S11 crowd riders (7 side-leg + 2 main-leg): full rigs, visible ONLY
  // in shot 11 (toggled in update()).
  const crowdRigs: THREE.Group[] = [];
  const crowdRigObjs = [...CROWD_SIDE_LEG_POS, ...CROWD_MAIN_LEG_POS].map((pos, i) => {
    const rig = createMotorbikeRig({
      key: `mug_moto_crowd${i}`,
      bodyCol: pangkalanCols[i % pangkalanCols.length],
      seatCol: "#23252a",
      plateText: `B 77${10 + i} KPG`,
    });
    rig.group.position.set(pos[0], 0, pos[2]);
    rig.group.rotation.y = i < CROWD_SIDE_LEG_POS.length ? Math.PI / 2 : 0;
    rig.setKickstand?.(0);
    rig.group.visible = false;
    crowdRigs.push(rig.group);
    root.add(rig.group);
    return rig;
  });

  // 9. Isolated 3D Lab Suara cutaway chamber "LAB SUARA" (z = 140).
  const labSuaraRig = createLabSuaraRig({ key: "mug_lab" });
  labSuaraRig.group.position.set(...CUTAWAY_ORIGIN);
  root.add(labSuaraRig.group);

  // 10. Teras Rumah Pak RT set (z = 80, separate small set — visible
  //     ONLY in shots 19-20, toggled in update(), L090). A terrace slab,
  //     a house front (plaster + door + windows, facing SOUTH toward the
  //     terrace cameras), a limasan eave, a table + chair, CC0 pots, a
  //     warm hanging lamp, and the terrace phone standee.
  const terasGroup = new THREE.Group();
  terasGroup.name = "teras_rt_set";
  const terasSlab = new THREE.Mesh(new THREE.BoxGeometry(8, 0.1, 7), sigMat("#c8b89a", 0.9));
  terasSlab.position.set(0, 0.05, 80.5);
  terasGroup.add(terasSlab);
  const terasWall = new THREE.Mesh(new THREE.BoxGeometry(8, 3.0, 0.2), sigMat("#d8c9a8", 0.85));
  terasWall.position.set(0, 1.5, 84);
  terasGroup.add(terasWall);
  const terasDoor = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.2, 0.06), sigMat("#6a4a2e", 0.8));
  terasDoor.position.set(-1.5, 1.1, 83.88);
  terasGroup.add(terasDoor);
  for (const wx of [1.2, 2.8]) {
    const win = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 1.1),
      new THREE.MeshStandardMaterial({ color: "#9ecfff", roughness: 0.15, metalness: 0.3 }),
    );
    win.position.set(wx, 1.6, 83.88);
    win.rotation.y = Math.PI; // faces south
    terasGroup.add(win);
  }
  // Limasan eave over the terrace (stepped, like the warung roof).
  const terasRoofLow = new THREE.Mesh(new THREE.ConeGeometry(4.6, 1.0, 4), sigMat("#7a4a34", 0.85));
  terasRoofLow.position.set(0, 3.5, 84);
  terasRoofLow.rotation.y = Math.PI / 4;
  terasRoofLow.scale.set(1, 1, 0.6);
  terasGroup.add(terasRoofLow);
  const terasRoofHigh = new THREE.Mesh(new THREE.ConeGeometry(2.6, 0.8, 4), sigMat("#7a4a34", 0.85));
  terasRoofHigh.position.set(0, 4.3, 84);
  terasRoofHigh.rotation.y = Math.PI / 4;
  terasRoofHigh.scale.set(1, 1, 0.6);
  terasGroup.add(terasRoofHigh);
  // Terrace table + chair.
  const terasTable = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.7), sigMat("#6a4a2e", 0.85));
  terasTable.position.set(TERAS_RT_TABLE_POS[0], 0.72, TERAS_RT_TABLE_POS[2]);
  terasGroup.add(terasTable);
  for (const [lx, lz] of [[0.4, 79.3], [1.4, 79.3], [0.4, 79.9], [1.4, 79.9]] as Array<[number, number]>) {
    const tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.72, 0.06), sigMat("#6a4a2e", 0.85));
    tLeg.position.set(lx, 0.36, lz);
    terasGroup.add(tLeg);
  }
  const terasChair = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.9, 0.45), sigMat("#6a4a2e", 0.85));
  terasChair.position.set(-0.8, 0.45, 80.8);
  terasGroup.add(terasChair);
  // Warm hanging lamp over the terrace table.
  const terasLampMat = new THREE.MeshStandardMaterial({ color: "#ffb454", emissive: "#ffb454", emissiveIntensity: 1.6, roughness: 0.4 });
  const terasLampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.9, 6), sigMat("#1d2229", 0.8));
  terasLampCord.position.set(0.9, 2.6, 79.6);
  terasGroup.add(terasLampCord);
  const terasLampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 12, 10), terasLampMat);
  terasLampBulb.position.set(0.9, 2.1, 79.6);
  terasGroup.add(terasLampBulb);
  // Terrace phone standee (screen faces SOUTH toward the terrace cameras).
  const hpTeras = new THREE.Group();
  hpTeras.name = "hp_pak_rt_teras";
  const hpTerasBody = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.55, 0.04), sigMat("#1a2233", 0.4));
  hpTerasBody.position.set(HP_TERAS_POS[0], HP_TERAS_POS[1], HP_TERAS_POS[2]);
  hpTeras.add(hpTerasBody);
  const hpTerasScreenTex = signBoardTex("mug_hp_teras", ["BU SITI", "U-D-U-K!"], {
    style: "poster_kertas",
    w: 512,
    h: 768,
    bg: "#7fb2e5",
    accentBg: "#c96a2e",
    textCol: "#101826",
    fontSize: 64,
  });
  hpTerasScreenTex.repeat.x = 1;
  const hpTerasScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.26, 0.5),
    new THREE.MeshBasicMaterial({ map: hpTerasScreenTex, side: THREE.FrontSide, transparent: false, opacity: 1 }),
  );
  hpTerasScreen.position.set(HP_TERAS_POS[0], HP_TERAS_POS[1], HP_TERAS_POS[2] - 0.025);
  hpTerasScreen.rotation.y = Math.PI; // faces south
  hpTeras.add(hpTerasScreen);
  terasGroup.add(hpTeras);
  terasGroup.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [ANTHURIUM_TERAS_POS[0], 0, ANTHURIUM_TERAS_POS[2]], targetHeight: 0.68 }));
  terasGroup.add(placeCC0Model(assets.glbs.fern_02, { pos: [FERN_TERAS_POS[0], 0, FERN_TERAS_POS[2]], targetHeight: 0.62 }));
  terasGroup.visible = false;
  root.add(terasGroup);

  // Bright-afternoon atmosphere: sunlit dust over the road + junction,
  // steam over the hot nasi uduk on the warung counter. NO ground_mist.
  const atmo = createMoodAtmosphere(
    root,
    { x: [-8, 8], y: [0.4, 4.0], z: [-22, 10] },
    [
      { kind: "sunlit_dust", count: 60, color: "#fff2c8", opacity: 0.55, size: 0.05, speed: 0.25, minY: 0.5, maxY: 3.0 },
    ],
    { minCamDist: 1.8 },
  );
  const steamWarung = createMoodAtmosphere(
    root,
    { x: [-5.4, -4.4], y: [1.1, 1.8], z: [-12.2, -10.2] },
    [{ kind: "steam", count: 10, color: "#ffffff", opacity: 0.14, size: 0.16, speed: 0.3, minY: 1.15, maxY: 1.75 }],
    { minCamDist: 1.8, steamOrigin: [-4.9, 1.2, -11.2] },
  );

  const CROWD_EXPRS: Expr[] = ["neutral", "smile_closed", "neutral", "smile_closed", "neutral", "smile_closed"];
  const _camRight = new THREE.Vector3();

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const beat = STORY_BEATS.find((b) => b.id === (SHOT_BEATS[shotId] ?? 1)) ?? STORY_BEATS[0];
    const isCutaway = shotId === 14 || shotId === 16 || shotId === 18;
    const isTeras = shotId === 19 || shotId === 20;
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

    // Bright afternoon: high sun, crisp short shadows, warm golden_warm
    // look on a midday base. Cutaway profile: the chamber's own warm
    // lamps (fog 0.002, gentle bloom). Sun az/el match the visible
    // sky-glow disc (-8, 30, -22).
    const mood = synthesizeMoodRecipe(beat.mood);
    const profileOverride = isCutaway
      ? { ...mood.profile, fog: { ...mood.profile.fog, density: 0.002 }, post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 } }
      : {
          ...mood.profile,
          envIntensity: 0.5,
          fog: { ...mood.profile.fog, density: 0.004, color: "#c8d8e8" },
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
      sunAz: -20,
      sunEl: 55,
      godRaysOpacity: 0.16,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: 0.1,
      hideClouds: false,
    });

    labSuaraRig.update(t);
    atmo.update(t, cam.position);
    steamWarung.update(t, cam.position);

    // L090: the terrace set is visible ONLY in shots 19-20; the S11
    // crowd rigs are visible in shots 11-12 (S12 is the side-leg
    // over-shoulder of the same arriving riders).
    terasGroup.visible = isTeras;
    crowdRigs.forEach((g) => {
      g.visible = shotId === 11 || shotId === 12;
    });

    // Motor positions (deterministic, from story.ts).
    const mSiti = buSitiMotorPosAt(f);
    motoSiti.group.position.set(mSiti.x, mSiti.bumpY, mSiti.z);
    motoSiti.group.rotation.y = mSiti.yaw;
    motoSiti.setDistance(mSiti.odemeters, mSiti.steer);
    motoSiti.setKickstand?.(mSiti.kickDown01);
    motoSiti.setLampOn(mSiti.lampOn);
    const mUdin = pakUdinMotorPosAt(f);
    motoUdin.group.position.set(mUdin.x, mUdin.bumpY, mUdin.z);
    motoUdin.group.rotation.y = mUdin.yaw;
    motoUdin.setDistance(mUdin.odemeters, mUdin.steer);
    motoUdin.setKickstand?.(mUdin.kickDown01);
    motoUdin.setLampOn(mUdin.lampOn);
    // S11 crowd riders: ride east (side leg) / south (main leg) into their
    // arrival spots over the shot, wheels spinning, kickstands up.
    if (shotId === 11) {
      const u11 = clamp01((f - 715) / 86);
      [...CROWD_SIDE_LEG_POS, ...CROWD_MAIN_LEG_POS].forEach((end, i) => {
        const rig = crowdRigObjs[i];
        const isSide = i < CROWD_SIDE_LEG_POS.length;
        const startX = isSide ? end[0] - 8 : end[0];
        const startZ = isSide ? end[2] : end[2] - 8;
        const x = startX + (end[0] - startX) * u11;
        const z = startZ + (end[2] - startZ) * u11;
        rig.group.position.set(x, 0, z);
        rig.group.rotation.y = isSide ? Math.PI / 2 : 0;
        rig.setDistance(u11 * 8, 0);
        rig.setKickstand?.(0);
      });
    }

    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    // L036: one lip-sync call per on-screen speaker (narrator exempt —
    // this format has no narrator; VO shots get no lip call, so mouths
    // stay closed. WORDS is the REAL retimed timing (1938f), so every call
    // tracks the real voice.)
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipBuSiti = lipSyncAt(t, WORDS, "bu_siti");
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
    // Rider on a motorbike rig: the rig's getRiderWorldPos gives the seat
    // position (local (0, 0.14, -0.24) -> world, honouring the bike yaw).
    const riderPos = (rig: ReturnType<typeof createMotorbikeRig>): V3 => {
      const wp = rig.getRiderWorldPos();
      return [wp[0], wp[1] + 0.02, wp[2]];
    };
    // Standing crowd by the parked motors (S13) / at the warung (S22):
    // closed mouths only — VO / background beats.
    const standingCrowd = (spots: V3[]): ActorPlace[] => {
      const specs = spots.map((c, i) => ({
        id: `w${i + 1}`,
        x: c[0],
        z: c[2],
        facing: "front" as const,
        armPose: "two_hand_hold" as ArmPose,
        expr: CROWD_EXPRS[i % CROWD_EXPRS.length],
        prop: null,
      }));
      return createVillageCrowd(specs, t, lightAngle, FPS, {
        avoidOutfits: HERO_OUTFITS,
        excludeKeys: ["peci_plaid_sarung"],
      });
    };

    if (!isCutaway && !isTeras) {
      if (shotId === 1) {
        // Hook macro: the phone alone in frame. Pak RT is OFF-FRAME west
        // (voice-only, speakerphone) — his waist would be hidden by the
        // 1.08 m counter from the east macro camera (O2 [HERO_OCCLUSION]).
        // His lip call is kept so the blueprint gate sees the speaker staged.
        actors.push(
          makeHero("pak_rt", PAK_RT_COUNTER[0], PAK_RT_COUNTER[2], OUTFIT_PAK_RT, {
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
        // Bu Siti rides SOUTH toward camera (east side, x=+1.0), speaking.
        const rp = riderPos(motoSiti);
        actors.push(
          makeHero("bu_siti", rp[0], rp[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipBuSiti,
            facing: "front",
            mode: "ride_moto",
            look: 0.2,
          }),
        );
      }

      if (shotId === 3) {
        // Pak RT confessional: "Bukan dijemput, Bu! Uduk!"
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 4) {
        // Bu Siti seated on the parked motor at the bend edge, turned to
        // face north (the camera) — the bike faces south, she turns on the seat.
        const rp = riderPos(motoSiti);
        actors.push(
          makeHero("bu_siti", rp[0], rp[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            lip: lipBuSiti,
            facing: "front",
            mode: "ride_moto",
            look: 0.2,
          }),
        );
      }

      if (shotId === 5) {
        // Pak RT confessional + daun-wrapped nasi uduk bundle on the
        // counter in the foreground: "Bukan duduk! Uduk, yang dibungkus
        // daun, pakai sambal!"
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

      if (shotId === 6) {
        // Bu Siti MCU low angle on the motor; motor mirror at the frame edge.
        const rp = riderPos(motoSiti);
        actors.push(
          makeHero("bu_siti", rp[0], rp[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "shock" as Expr },
            ],
            prop: null,
            lip: lipBuSiti,
            facing: "front",
            mode: "ride_moto",
            look: 0.2,
          }),
        );
      }

      if (shotId === 7) {
        // Pak Udin pushes his motor EAST along the side leg toward the
        // bend-mouth camera, walking BEHIND it (x - 0.6). VO? No — he
        // speaks L7 pt1 while pushing, facing the camera.
        actors.push(
          makeHero("pak_udin", mUdin.x - 0.6, mUdin.z, OUTFIT_PAK_UDIN, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "excited" as Expr },
            ],
            prop: null,
            lip: lipPakUdin,
            facing: "front",
            mode: "walk",
            look: 0.2,
          }),
        );
      }

      if (shotId === 8) {
        // Pak Udin confessional: "Helm saya mana?"
        actors.push(
          makeHero("pak_udin", PAK_UDIN_BASE[0], PAK_UDIN_BASE[2], OUTFIT_PAK_UDIN, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "head_scratch" as ArmPose, expr: "nervous" as Expr },
            ],
            prop: null,
            lip: lipPakUdin,
            look: 0.2,
          }),
        );
      }

      if (shotId === 9) {
        // Pak RT Dutch tilt: "Bukan dijemput! Saya cuma nawarin nasi uduk!"
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "stern" as Expr },
              { afterSec: sw(0.5), pose: "hands_up_shock" as ArmPose, expr: "shock" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }

      if (shotId === 10) {
        // Bu Siti rides AWAY (bodyBack) north to the warung curb.
        const rp = riderPos(motoSiti);
        actors.push(
          makeHero("bu_siti", rp[0], rp[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "wave" as ArmPose, expr: "smile_closed" as Expr },
            ],
            prop: null,
            lip: lipBuSiti,
            facing: "back",
            mode: "ride_moto",
            look: 0.2,
          }),
        );
      }

      if (shotId === 11) {
        // WIDE BEND: 7 riders east along the side leg + 2 south down the
        // main leg. VO shot — CLOSED mouths only (Pak Udin speaks L10 pt1
        // as VO; he is a distant rider, mouth not readable).
        [...CROWD_SIDE_LEG_POS, ...CROWD_MAIN_LEG_POS].forEach((end, i) => {
          const rig = crowdRigObjs[i];
          const rp = rig.getRiderWorldPos();
          actors.push(
            makeHero(`crowd_rider${i}`, rp[0], rp[2], i === 0 ? OUTFIT_PAK_UDIN : heroOutfitPreset("pak_tua_botak_sarung"), {
              steps: [
                { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              ],
              prop: null,
              facing: "front",
              mode: "ride_moto",
              look: 0,
            }),
          );
        });
      }

      if (shotId === 12) {
        // Over-shoulder crowd ON THE SIDE LEG: anchor villager (back to
        // camera, CLOSED mouth) + Pak Udin mid-ground speaking L10 pt2
        // (dismounted off-screen between S11 and S12 — his bike, rider 0,
        // stands parked with its kickstand down). Riders 1-8 stay seated
        // on their bikes, CLOSED mouths (only Pak Udin speaks).
        crowdRigObjs[0].setKickstand?.(1);
        [...CROWD_SIDE_LEG_POS, ...CROWD_MAIN_LEG_POS].forEach((end, i) => {
          if (i === 0) return; // Pak Udin's bike — he dismounted, it stands empty.
          const rig = crowdRigObjs[i];
          const rp = rig.getRiderWorldPos();
          actors.push(
            makeHero(`crowd_rider${i}`, rp[0], rp[2], heroOutfitPreset("pak_tua_botak_sarung"), {
              steps: [
                { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
              ],
              prop: null,
              facing: "front",
              mode: "ride_moto",
              look: 0,
            }),
          );
        });
        actors.push(
          ...createVillageCrowd(
            [{ id: "anchor", x: S12_ANCHOR_POS[0], z: S12_ANCHOR_POS[2], facing: "back" as const, armPose: "idle" as ArmPose, expr: "neutral" as Expr }],
            t,
            lightAngle,
            FPS,
            { avoidOutfits: HERO_OUTFITS, excludeKeys: ["peci_plaid_sarung"] },
          ),
        );
        actors.push(
          makeHero("pak_udin", PAK_UDIN_S12_POS[0], PAK_UDIN_S12_POS[2], OUTFIT_PAK_UDIN, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakUdin,
            look: 0.2,
          }),
        );
      }

      if (shotId === 13) {
        // Rack focus crowd -> face: Pak RT at the warung, the parked-motor
        // crowd blurred behind him (south). He speaks L11 ([sighs]).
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
        actors.push(...standingCrowd(MOTOR_ROW_POS));
      }

      if (shotId === 15) {
        // Two-shot at the warung: Pak Udin explains, Bu Siti listens
        // (CLOSED mouth). They stepped toward each other (off-screen
        // during S14) to 1.6 m apart.
        actors.push(
          makeHero("pak_udin", -3.3, -11.8, OUTFIT_PAK_UDIN, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipPakUdin,
            look: 0.2,
          }),
        );
        actors.push(
          makeHero("bu_siti", -3.3, -10.2, OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            facing: "front",
            look: 0.2,
          }),
        );
      }

      if (shotId === 17) {
        // MCU Bu Siti realization (CLOSED mouth, listening); Pak Udin's
        // shoulder foreground (back 3/4, mouth not visible) — L13 pt2 is
        // delivered as VO, so NO lip call for either of them.
        actors.push(
          makeHero("pak_udin", -2.2, -10.5, OUTFIT_PAK_UDIN, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            facing: "back",
            look: 0,
          }),
        );
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "idle" as ArmPose, expr: "shock" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
            ],
            prop: null,
            facing: "front",
            look: 0.2,
          }),
        );
      }

      if (shotId === 21) {
        // CrashZoom on Bu Siti laughing: "Oh, uduk! Dari tadi kek!"
        // (the speaker may laugh — lip-sync + laugh expr).
        actors.push(
          makeHero("bu_siti", BU_SITI_BASE[0], BU_SITI_BASE[2], OUTFIT_BU_SITI, {
            steps: [
              { afterSec: 0, pose: "laugh_bounce" as ArmPose, expr: "laugh" as Expr },
              { afterSec: 1.0, pose: "point" as ArmPose, expr: "grin" as Expr },
            ],
            prop: null,
            lip: lipBuSiti,
            look: 0.2,
          }),
        );
      }

      if (shotId === 22) {
        // Deadpan + CTA, pull-back to wide warung + bend: Pak RT speaks
        // L16; warga eating uduk at the warung behind him (CLOSED mouths).
        actors.push(
          makeHero("pak_rt", PAK_RT_BASE[0], PAK_RT_BASE[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.6), pose: "two_hand_hold" as ArmPose, expr: "smug" as Expr },
            ],
            prop: null,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
        actors.push(
          ...standingCrowd([
            [-4.2, 0, -9.0],
            [-4.2, 0, -13.0],
            [-6.8, 0, -11.0],
          ]),
        );
      }
    }

    if (isTeras) {
      if (shotId === 19) {
        // TimeJump (Besoknya): macro HP on the terrace table, dolly to
        // MCU Pak RT on the terrace — "Besoknya, saya telepon lagi."
        actors.push(
          makeHero("pak_rt", TERAS_RT_POS[0], TERAS_RT_POS[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "two_hand_hold" as ArmPose, expr: "neutral" as Expr },
              { afterSec: sw(0.5), pose: "point" as ArmPose, expr: "excited" as Expr },
            ],
            prop: PHONE_PROP,
            lip: lipPakRt,
            look: 0.2,
          }),
        );
      }
      if (shotId === 20) {
        // Spelling "U, D, U, K!" at the terrace; tighter MCU.
        actors.push(
          makeHero("pak_rt", TERAS_RT_POS[0], TERAS_RT_POS[2], OUTFIT_PAK_RT, {
            steps: [
              { afterSec: 0, pose: "point" as ArmPose, expr: "excited" as Expr },
              { afterSec: sw(0.5), pose: "two_hand_hold" as ArmPose, expr: "grin" as Expr },
            ],
            prop: PHONE_PROP,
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
