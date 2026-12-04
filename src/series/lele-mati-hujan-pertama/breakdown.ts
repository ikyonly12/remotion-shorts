// Lele Mati Hujan Pertama — StoryBreakdown (v3.3).
// World + shot plan only; final frame timing lives in `story.ts` (locked to
// the REAL `voice/words.json`, 153 words, 62.98 s, TOTAL 1890f).
//
// Bespoke setting (L089): `kampung_kolam_hujan` — a narrow kampung lane with
// Pak Bambang's terpal kolam on the reserved right lot (seed from the story
// tag), Mbah Karto's concrete kolam + "jimat" kipas in his own yard (z = 70,
// mutually exclusive per-shot visibility, L090) and an isolated 3D kolam
// cross-section cutaway chamber (z = 140).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (world.ts + story.ts import these).
// ---------------------------------------------------------------------------
export const BAMBANG_BASE: V3 = [3.05, 0, -3.7];
export const JALI_BASE: V3 = [2.9, 0, -2.3];
export const BU_NARTI_BASE: V3 = [1.0, 0, -1.4];
export const DUKUN_BASE: V3 = [3.05, 0, -6.0];
export const WARGA_A_BASE: V3 = [-0.9, 0, -3.4];
export const WARGA_B_BASE: V3 = [0.4, 0, -5.4];
export const WARGA_C_BASE: V3 = [-1.2, 0, -6.6];
export const GOSIP_A_BASE: V3 = [-1.0, 0, -9.0];
export const GOSIP_C_BASE: V3 = [1.2, 0, -10.4];
// Pak Bambang's pond centre (hero lot, right side) — rim half-extent 1.85 x 2.4.
export const KOLAM_BAMBANG_POS: V3 = [5.55, 0, -4.0];

export const YARD_Z = 70;
export const MBAH_KARTO_BASE: V3 = [-0.9, 0, 69.2];
export const BU_NARTI_YARD_BASE: V3 = [-2.5, 0, 71.0];
export const KOLAM_KARTO_POS: V3 = [2.4, 0, 67.6];
export const KIPAS_POS: V3 = [2.6, 0, 64.9];

export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.8, 140];

export const KAMPUNG_ARCHETYPE = "kampung_kolam_hujan";
export const KAMPUNG_SEED_TAG = "lele-mati-hujan-pertama-kampung-v1";

export const LOCATIONS: LocationBible[] = [
  {
    id: "jalan_kolam",
    name: "Gang Kampung & Kolam Terpal Pak Bambang",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "05:20",
    surfaces: [
      { id: "tanah_gang", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "kolam_bambang_lot", kind: "terrace", topY: 0.02, xMin: 3.45, xMax: 7.65, zMin: -7.0, zMax: -1.0 },
    ],
    heroProps: [
      { id: "kolam_terpal_bambang", role: "hero", kind: "prop", x: KOLAM_BAMBANG_POS[0], y: 0, z: KOLAM_BAMBANG_POS[2], radius: 1.9, height: 0.5, explicitColor: "#4f6a5a" },
    ],
    ambientProps: [
      { id: "pot_anthurium_gang", role: "ambient", kind: "potted_plant", x: -3.2, y: 0, z: -1.8, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "trash_can_gang", role: "ambient", kind: "trash_can", x: -3.2, y: 0, z: -12.5, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "fern_gang", role: "ambient", kind: "potted_plant", x: 3.3, y: 0, z: -11.5, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "tanah_gang_basah", albedoHex: "#6f6656", roughness: 0.92 },
      { id: "dinding_kapur", albedoHex: "#d9d2c0", roughness: 0.86 },
      { id: "terpal_biru_hijau", albedoHex: "#4f6a5a", roughness: 0.55 },
    ],
    hazardWatchlist: [
      "Kolam terpal sits on the reserved right lot (x 3.45..7.65), never on the 4.4 m lane",
      "Heroes stand on the shoulder (x 2.9..3.05) in front of the rim, never inside the pond footprint",
      "Dead / gasping lele are dressing meshes on the water surface inside the rim only",
      "Mist, rain and smoke volumes keep minCamDist so nothing fills a close-up lens",
    ],
    hazardCorridors: [{ id: "gang_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.2 }],
  },
  {
    id: "halaman_karto",
    name: "Halaman Mbah Karto — Kolam Semen + Kipas Jimat",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, YARD_Z - 4] },
    worldClockTime: "06:40",
    surfaces: [
      { id: "halaman_tanah", kind: "ground", topY: 0, xMin: -14, xMax: 14, zMin: YARD_Z - 14, zMax: YARD_Z + 12 },
    ],
    heroProps: [
      { id: "kolam_semen_karto", role: "hero", kind: "prop", x: KOLAM_KARTO_POS[0], y: 0, z: KOLAM_KARTO_POS[2], radius: 2.8, height: 0.5, explicitColor: "#8a8f90" },
      { id: "kipas_jimat", role: "hero", kind: "prop", x: KIPAS_POS[0], y: 0, z: KIPAS_POS[2], radius: 0.5, height: 1.3, explicitColor: "#d9d6c8", macro: true, support: { relation: "inside", targetId: "kolam_semen_karto" } },
    ],
    ambientProps: [
      { id: "pot_anthurium_karto", role: "ambient", kind: "potted_plant", x: -5.0, y: 0, z: YARD_Z - 0.5, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "fern_karto", role: "ambient", kind: "potted_plant", x: -5.6, y: 0, z: YARD_Z + 2.4, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
      { id: "trash_can_karto", role: "ambient", kind: "trash_can", x: 5.4, y: 0, z: YARD_Z + 1.5, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "tanah_halaman", albedoHex: "#7a6d58", roughness: 0.93 },
      { id: "semen_kolam", albedoHex: "#8a8f90", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Kipas jimat stands on the north apron (tripod bambu) beside the rim, cable inside a PVC pipe, never touching the water",
      "Mbah Karto and Bu Narti stand west of the pond with >= 0.8 m separation (D5)",
    ],
    hazardCorridors: [{ id: "jalan_depan_halaman", axis: "z", centerCoord: YARD_Z + 9, halfWidth: 1.5 }],
  },
  {
    id: "cutaway_kolam",
    name: "Cutaway 3D — Irisan Kolam: Air Dingin Tenggelam, Air Dasar Naik",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [{ id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 }],
    heroProps: [
      { id: "irisan_kolam_rig", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.8, height: 3.4, explicitColor: "#2e6b7a" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "kaca_kolam", albedoHex: "#2e6b7a", roughness: 0.2 },
      { id: "lumpur_dasar", albedoHex: "#2b1f17", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Cutaway tank + gauge + labels are grounded on the plinth at y = 0; labels are FrontSide, opaque, tex.repeat.x = 1 (L060)",
      "Water layers are transparent volumes inside the glass frame; gauge sits in front of the glass, clear of fish sweeps",
    ],
  },
];

const DAWN = { timeOfDay: "dawn" as const, weather: "mist" as const, tone: "mystery" as const };
const DAWN_TENSE = { timeOfDay: "dawn" as const, weather: "mist" as const, tone: "tense" as const };
const NIGHT_RAIN = { timeOfDay: "night" as const, weather: "rain" as const, tone: "melancholy" as const, hasWarmSource: true };
const MORNING = { timeOfDay: "morning" as const, weather: "overcast" as const, tone: "tense" as const };
const MORNING_WARM = { timeOfDay: "morning" as const, weather: "overcast" as const, tone: "warm" as const };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — 700 Lele Terapung di Kolam Subuh", locationId: "jalan_kolam", mood: DAWN,
    camera: { pos: [3.0, 0.62, -0.6], look: [5.7, 0.4, -4.6], fov: 58, roll: 0 },
    beatIntent: "Narrator hook: tujuh ratus lele Pak Bambang terapung perut ke atas, satu kampung bilang santet",
    requiredInFrameProps: ["kolam_terpal_bambang"],
    passiveActors: [{ id: "pak_bambang", pos: BAMBANG_BASE }],
    xfade: 0,
    characterStates: { pak_bambang: "panik_pegang_kepala" },
  },
  {
    id: 2, label: "Bu Narti Menuduh — Lirikannya Jahat", locationId: "jalan_kolam", mood: DAWN_TENSE,
    camera: { pos: [-0.6, 1.48, 1.0], look: [1.0, 1.45, -1.4], fov: 36, roll: 0 },
    beatIntent: "Bu Narti menuduh orang lewat yang melirik kolam",
    speakingActor: { id: "bu_narti", pos: BU_NARTI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_narti: "menuduh" },
  },
  {
    id: 3, label: "Pak Bambang Memelas — Tabungan Sekolah Anak", locationId: "jalan_kolam", mood: DAWN_TENSE,
    camera: { pos: [1.4, 1.55, -1.2], look: [3.05, 1.45, -3.7], fov: 34, roll: 0 },
    beatIntent: "Pak Bambang memelas: tujuh ratus ekor itu tabungan sekolah anaknya",
    speakingActor: { id: "pak_bambang", pos: BAMBANG_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_bambang: "memelas" },
  },
  {
    id: 4, label: "Dukun, Kemenyan, Lele Tetap Mengambang", locationId: "jalan_kolam", mood: DAWN,
    camera: { pos: [1.2, 1.5, -3.6], look: [3.05, 1.3, -6.0], fov: 42, roll: 0 },
    beatIntent: "Dukun memutar dupa kemenyan di tepi kolam, lele tetap mengambang",
    passiveActors: [{ id: "dukun", pos: DUKUN_BASE }],
    xfade: 0,
    characterStates: { dukun: "baca_mantra" },
  },
  {
    id: 5, label: "Rewind — Hujan Pertama Setelah Empat Bulan", locationId: "jalan_kolam", mood: NIGHT_RAIN,
    camera: { pos: [0.8, 1.2, -3.7], look: [3.0, 0.9, -3.7], fov: 44, roll: 0 },
    beatIntent: "Flashback malam: hujan deras, Pak Bambang tidur nyenyak di bale, kolamnya tidak (lele megap-megap)",
    passiveActors: [{ id: "pak_bambang", pos: BAMBANG_BASE }],
    xfade: 0,
    characterStates: { pak_bambang: "tidur_di_bale" },
  },
  {
    id: 6, label: "Gosip Menyebar Lebih Cepat dari Air Hujan", locationId: "jalan_kolam", mood: MORNING,
    camera: { pos: [-1.0, 1.45, -6.0], look: [-1.0, 1.2, -9.0], fov: 46, roll: 0 },
    beatIntent: "Tiga warga berbisik berantai di gang pagi hari",
    passiveActors: [{ id: "gosip_a", pos: GOSIP_A_BASE }],
    xfade: 0,
    characterStates: { gosip_a: "bisik_berantai" },
  },
  {
    id: 7, label: "Tersangka Utama: Mbah Karto, Kolamnya Selamat", locationId: "halaman_karto", mood: MORNING,
    camera: { pos: [-2.2, 1.35, 72.2], look: [-0.9, 1.3, 69.2], fov: 44, roll: 0 },
    beatIntent: "Mbah Karto duduk tenang; kolam semennya jernih, lele sehat berenang",
    passiveActors: [{ id: "mbah_karto", pos: MBAH_KARTO_BASE }],
    xfade: 0,
    characterStates: { mbah_karto: "tenang" },
  },
  {
    id: 8, label: "Bu Narti vs Mbah Karto — Jimatnya di Kolam Saya", locationId: "halaman_karto", mood: MORNING,
    camera: { pos: [-1.6, 1.48, 73.5], look: [-2.5, 1.45, 71.0], fov: 36, roll: 0 },
    beatIntent: "Bu Narti menuding jimat; Mbah Karto menjawab tenang dan menunjuk kolamnya",
    speakingActor: { id: "bu_narti", pos: BU_NARTI_YARD_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_narti: "menuduh", mbah_karto: "tenang" },
  },
  {
    id: 9, label: "Cutaway 3D — Air Dingin Tenggelam", locationId: "cutaway_kolam", mood: CUTAWAY_MOOD,
    camera: { pos: [0.5, 2.1, 145.4], look: [0, 1.8, 140], fov: 54, roll: 0 },
    beatIntent: "Cutaway irisan kolam: hujan dingin mendinginkan permukaan, gumpalan dingin lebih berat dan tenggelam",
    requiredInFrameProps: ["irisan_kolam_rig"],
    requiredCoreAssets: [{ actionKeyword: "irisan kolam turnover", assetKind: "cutaway_rig", propId: "irisan_kolam_rig" }],
    xfade: 0,
    characterStates: {},
  },
  {
    id: 10, label: "Cutaway 3D — Air Dasar Naik, Lele Kehabisan Napas", locationId: "cutaway_kolam", mood: CUTAWAY_MOOD,
    camera: { pos: [0.3, 2.0, 143.2], look: [0.2, 2.1, 140], fov: 46, roll: 0 },
    beatIntent: "Air dasar miskin oksigen naik, lele megap-megap, meter oksigen jatuh ke zona merah",
    requiredInFrameProps: ["irisan_kolam_rig"],
    xfade: 0,
    characterStates: {},
  },
  {
    id: 11, label: "Mas Jali Menjelaskan Turnover", locationId: "jalan_kolam", mood: MORNING_WARM,
    camera: { pos: [-1.7, 1.5, -3.0], look: [3.0, 1.3, -3.0], fov: 50, roll: 0 },
    beatIntent: "Mas Jali menjelaskan turnover dan solusinya: putar airnya; Pak Bambang tertegun lalu lega",
    speakingActor: { id: "mas_jali", pos: JALI_BASE, isDialogue: true },
    passiveActors: [{ id: "pak_bambang", pos: BAMBANG_BASE }],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { mas_jali: "menjelaskan", pak_bambang: "tertegun" },
  },
  {
    id: 12, label: "Twist — Jimat Mbah Karto Cuma Kipas Rp85.000", locationId: "halaman_karto", mood: MORNING_WARM,
    camera: { pos: [4.6, 1.0, 71.5], look: [2.6, 1.0, 64.9], fov: 46, roll: 0 },
    beatIntent: "Reveal kipas angin bekas di tripod bambu memutar air semalaman, label harga Rp85.000",
    requiredInFrameProps: ["kipas_jimat"],
    xfade: 0,
    characterStates: {},
  },
  {
    id: 13, label: "Penutup — Bu Narti: Beli Kipasnya di Mana?", locationId: "halaman_karto", mood: MORNING_WARM,
    camera: { pos: [-1.6, 1.48, 73.5], look: [-2.5, 1.45, 71.0], fov: 36, roll: 0 },
    beatIntent: "Bu Narti ceria bertanya di mana beli kipasnya; Mbah Karto melirik datar",
    speakingActor: { id: "bu_narti", pos: BU_NARTI_YARD_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_narti: "ceria", mbah_karto: "lirik_datar" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Tujuh Ratus Lele Mati Subuh Itu, Satu Kampung Bilang Santet",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_bambang", fromState: "panik_pegang_kepala", toState: "memelas", triggerBeatId: 3 },
    { actorId: "pak_bambang", fromState: "memelas", toState: "tidur_di_bale", triggerBeatId: 5 },
    { actorId: "pak_bambang", fromState: "tidur_di_bale", toState: "tertegun", triggerBeatId: 11 },
    { actorId: "bu_narti", fromState: "menuduh", toState: "ceria", triggerBeatId: 13 },
    { actorId: "mbah_karto", fromState: "tenang", toState: "lirik_datar", triggerBeatId: 13 },
  ],
  propTimelines: [
    { propId: "kolam_terpal_bambang", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kolam_semen_karto", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kipas_jimat", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "irisan_kolam_rig", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: KAMPUNG_ARCHETYPE,
    villageArchetype: KAMPUNG_ARCHETYPE,
    primaryTimeMood: "dawn_rain",
    contextualStructures: [
      "kampung_kolam_hujan 4.4 m lane (house_1f_classic + house_limasan + corner_kiosk, sideDetail both) with a reserved right lot holding Pak Bambang's terpal kolam (bamboo/plank rim, 150 dressing lele, mist + night rain + kemenyan smoke)",
      "Halaman Mbah Karto (z = 70): concrete kolam with healthy lele, bamboo tripod kipas jimat, limasan back house, separate visibility group (L090)",
      "3D kolam cross-section cutaway chamber (z = 140): glass tank with cold surface film, sinking cold blob, rising dark bottom layer, gasping lele, oxygen gauge",
    ],
    cc0AssetsUsed: ["metal_trash_can", "anthurium_botany_01", "fern_02"],
    newAssetsAdded: [
      "createKolamTerpalRig (bespoke pond + dead / gasping lele instances)",
      "createKolamSliceRig (bespoke turnover cutaway: layers, arrows, lele, gauge, labels)",
      "createKipasJimatRig (bamboo tripod fan with price tag, spinning blades, ripple rings)",
      "DUPA_PROP / TONGKAT_PROP (2D-welded HeldProp customs)",
    ],
    surpriseDevices: ["rack_focus_punchline", "creative_world_cutaway", "macro_prop_insert_closeup", "visual_twist_reveal"],
    signStylesUsed: ["papan_kapur", "poster_kertas"],
    roadZoningApplied: true,
  },
};
