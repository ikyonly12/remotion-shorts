// HIHU Terakhir — Efek Alarm Palsu (Standar Motor) — StoryBreakdown (v3.3 + L124 SitePlan).
// World + shot plan only. NO frame timing here: `story.ts` is locked to the
// REAL `voice/words.json` (131 words, 55.66 s, TOTAL 1670f).
//
// Place (SitePlan, site.ts): kampung_sawah_pematang + kampung_pinggir_hutan_kebun.
// Jalan desa `variable_width` 52 m: carriageway half-width 2.70 m at the
// ends, 3.44 m in the middle (z -8.67 .. 8.67) where all the action is.
// Edge LEFT = sawah (open paddies + irrigation flume + scarecrow), edge
// RIGHT = houses; the warung of Bu Tini stands on the hero lot (right,
// x 3.79..7.99, z -7.10..-0.90). The polisi tidur crosses the road at z = -7.4.
//
// Format what_if_branches: the SAME 8-second scene (a rider passes Jaka and
// is shouted at) is replayed on HARI 1 / 2 / 3 / 4 with ONE variable
// changed — how many times the riders were already fooled.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// ---------------------------------------------------------------------------
export const JAKA_BASE: V3 = [4.3, 0, -2.2];
export const BU_TINI_BASE: V3 = [5.7, 0, -3.6];
export const RAFI_PARK_BASE: V3 = [1.4, 0, -2.4];
export const RAFI_STOP_BASE: V3 = [1.4, 0, -1.7];
/** Alarm board (papan skor kapur) — standalone 3D macro subject (NOT *_BASE: G9 only treats *_BASE as heroes). */
export const ALARM_BOARD_POS: V3 = [4.15, 0, -5.4];
/** Jaka after the HARI 4 dash to the road edge (speaking actor of beats 8 and 10). */
export const JAKA_WARN: V3 = [3.65, 0, -2.5];
export const BUMP_Z = -7.4;
export const PASS_Z = -3.0;

export const LOCATIONS: LocationBible[] = [
  {
    // ONE exterior location for the whole episode (L090): the road, the
    // warung lot and the bump are areas of ONE kampung_sawah_pematang street.
    id: "jalan_sawah",
    name: "Jalan Desa Tepi Sawah — Warung Bu Tini & Polisi Tidur (pagi)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -4] },
    worldClockTime: "07:10",
    surfaces: [
      { id: "ground_desa", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: -26, zMax: 26 },
      { id: "warung_lot", kind: "terrace", topY: 0, xMin: 3.79, xMax: 7.99, zMin: -7.1, zMax: -0.9 },
    ],
    heroProps: [
      { id: "warung_bu_tini", role: "hero", kind: "shop", x: 5.85, y: 0, z: -4.0, radius: 1.4, height: 3.9, explicitColor: "#7a4a34" },
      { id: "papan_alarm", role: "hero", kind: "sign", x: ALARM_BOARD_POS[0], y: 0, z: ALARM_BOARD_POS[2], radius: 0.35, height: 1.9, explicitColor: "#3d3a34" },
    ],
    ambientProps: [
      { id: "pot_anthurium_warung", role: "ambient", kind: "potted_plant", x: 4.4, y: 0, z: -0.3, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "trash_can_warung", role: "ambient", kind: "trash_can", x: 7.2, y: 0, z: -0.5, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "beton_desa", albedoHex: "#948f81", roughness: 0.9 },
      { id: "kayu_warung", albedoHex: "#d4c29e", roughness: 0.88 },
      { id: "plester_pagi", albedoHex: "#e0ccb4", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Warung + alarm board + pots stand on the right lot / shoulder (x >= 3.79), clear of the 6.9 m carriageway (|x| <= 3.44)",
      "Jaka + Bu Tini stand on the lot edge (x >= 4.3); riders only ever travel the carriageway (|x| <= 2.0) — no actor stands in a rider's lane while a bike passes",
      "Spectator riders in the closing beats are seated on parked bikes on the carriageway shoulders, mouths closed; nobody blocks Rafi's stop point",
      "Irrigation flume + scarecrow + firewood stack stand on the sawah / house flanks, never on the carriageway",
    ],
    hazardCorridors: [{ id: "carriageway", axis: "x", centerCoord: 0, halfWidth: 3.44 }],
  },
];

const MORNING = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const };
const MORNING_HOPE = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "hopeful" as const };
const MORNING_TENSE = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "tense" as const };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook + Setting — Standar Terlipat, Rafi Menunduk, Jalan Tepi Sawah", locationId: "jalan_sawah", mood: MORNING,
    camera: { pos: [2.9, 1.4, 0.4], look: [1.4, 1.3, -2.4], fov: 40, roll: 0 },
    beatIntent: "Pertanyaan ke penonton: standar motor belum naik, kamu nunduk ngecek kan? Rafi menunduk di motornya; lalu establishing jalan tepi sawah + Jaka mengintai di warung Bu Tini",
    passiveActors: [{ id: "rafi", pos: [1.4, 0, -2.64] }],
    xfade: 0,
    characterStates: { rafi: "berhenti_menunggu", jaka: "mengintai" },
  },
  {
    id: 2, label: "HARI 1 — Jaka Berteriak", locationId: "jalan_sawah", mood: MORNING_HOPE,
    camera: { pos: [1.2, 1.55, 1.4], look: [JAKA_BASE[0], 1.45, JAKA_BASE[2]], fov: 36, roll: 0 },
    beatIntent: "Jaka berteriak pura-pura panik: Mas! Standar motornya belum naik tuh!",
    speakingActor: { id: "jaka", pos: JAKA_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { jaka: "teriak" },
  },
  {
    id: 3, label: "HARI 1 — Lima dari Lima Menendang Angin", locationId: "jalan_sawah", mood: MORNING_HOPE,
    camera: { pos: [-0.6, 1.1, 1.0], look: [1.5, 1.15, -3.0], fov: 38, roll: 0 },
    beatIntent: "Ibu belanja, driver ojek, anak SMA dan Rafi menunduk dan menendang angin dengan gaya masing-masing",
    passiveActors: [{ id: "ibu_belanja", pos: [1.5, 0, -3.0] }],
    xfade: 0,
    characterStates: { ibu_belanja: "kaget", ojek: "rem_mendadak", anak_sma: "malu", rafi: "oleng" },
  },
  {
    id: 4, label: "Hihu! + Bu Tini Menyindir", locationId: "jalan_sawah", mood: MORNING_HOPE,
    camera: { pos: [1.7, 1.5, -0.2], look: [5.0, 1.3, -2.9], fov: 40, roll: 0 },
    beatIntent: "Jaka tertawa: Hihu! Kena semua! Bu Tini menyindir kalem: orang-orang mulai hafal",
    speakingActor: { id: "bu_tini", pos: BU_TINI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { jaka: "ketawa", bu_tini: "menyindir" },
  },
  {
    id: 5, label: "HARI 2 & 3 — Tinggal Tiga, Lalu Nol", locationId: "jalan_sawah", mood: MORNING,
    camera: { pos: [-2.6, 1.9, 2.4], look: [1.2, 1.2, -3.4], fov: 50, roll: 0 },
    beatIntent: "Hari kedua ibu ragu dan anak SMA membalas hihu, kakek pura-pura menendang (3 dari 5); hari ketiga semua cuek (0 dari 5)",
    passiveActors: [{ id: "ibu_belanja", pos: [1.5, 0, -3.0] }, { id: "anak_sma", pos: [1.8, 0, -4.4] }],
    xfade: 0,
    characterStates: { ibu_belanja: "ragu", anak_sma: "balas_hihu", kakek: "pura_pura", ojek: "cuek" },
  },
  {
    id: 6, label: "Efek Alarm Palsu — Papan Skor 5 → 3 → 0", locationId: "jalan_sawah", mood: MORNING,
    camera: { pos: [1.3, 1.3, -2.2], look: [ALARM_BOARD_POS[0], 1.2, ALARM_BOARD_POS[2]], fov: 34, roll: 0 },
    beatIntent: "Efek alarm palsu: alarm yang terlalu sering bunyi tanpa bahaya bikin otak berhenti percaya; papan skor kapur 5 → 3 → 0 (ILUSTRASI)",
    requiredInFrameProps: ["papan_alarm"],
    xfade: 0,
    characterStates: { rafi: "memutar_mata" },
  },
  {
    id: 7, label: "Standar Samping Turun → Sensor Memutus Mesin", locationId: "jalan_sawah", mood: MORNING_TENSE,
    camera: { pos: [2.5, 0.5, -3.9], look: [1.5, 0.25, -4.8], fov: 32, roll: 0 },
    beatIntent: "Macro: di banyak motor, standar samping yang turun langsung memutus mesin — standar menekuk turun, lampu mati",
    xfade: 0,
    characterStates: { rafi: "standar_siap_turun" },
  },
  {
    id: 8, label: "HARI 4 — Peringatan Asli", locationId: "jalan_sawah", mood: MORNING_TENSE,
    camera: { pos: [1.2, 1.5, 0.4], look: [JAKA_WARN[0], 1.3, JAKA_WARN[2]], fov: 44, roll: 0 },
    beatIntent: "Hari keempat, standar motor Rafi benar-benar turun di polisi tidur; Jaka berlari ke tepi jalan: Rafi! Standar motormu turun, beneran!",
    speakingActor: { id: "jaka", pos: JAKA_WARN, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { jaka: "panik_asli", rafi: "melaju_pelan" },
  },
  {
    id: 9, label: "Rafi Tak Percaya → Mesin Mati", locationId: "jalan_sawah", mood: MORNING_TENSE,
    camera: { pos: [0.2, 1.45, 0.9], look: [1.4, 1.3, -2.0], fov: 36, roll: 0 },
    beatIntent: "Rafi: Hihu lagi, kan? Nggak mempan! — lalu mesinnya mati sendiri: Loh! Kok mati?!",
    speakingActor: { id: "rafi", pos: RAFI_STOP_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { rafi: "mesin_mati" },
  },
  {
    id: 10, label: "Penyesalan Jaka + Penutup Pertanyaan Terbuka", locationId: "jalan_sawah", mood: MORNING_HOPE,
    camera: { pos: [2.2, 1.42, -0.5], look: [JAKA_WARN[0], 1.38, JAKA_WARN[2]], fov: 34, roll: 0 },
    beatIntent: "Jaka getir: Itu tadi bukan hihu, Bang. Penonton ditanya: kalau besok ada yang meneriaki standar motormu, kamu nengok nggak?",
    speakingActor: { id: "jaka", pos: JAKA_WARN, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { jaka: "menyesal", rafi: "mesin_mati" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "HIHU Terakhir — Efek Alarm Palsu (Standar Motor)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "jaka", fromState: "mengintai", toState: "teriak", triggerBeatId: 2 },
    { actorId: "jaka", fromState: "teriak", toState: "ketawa", triggerBeatId: 4 },
    { actorId: "jaka", fromState: "ketawa", toState: "panik_asli", triggerBeatId: 8 },
    { actorId: "jaka", fromState: "panik_asli", toState: "menyesal", triggerBeatId: 10 },
    { actorId: "rafi", fromState: "berhenti_menunggu", toState: "oleng", triggerBeatId: 3 },
    { actorId: "rafi", fromState: "oleng", toState: "memutar_mata", triggerBeatId: 6 },
    { actorId: "rafi", fromState: "memutar_mata", toState: "standar_siap_turun", triggerBeatId: 7 },
    { actorId: "rafi", fromState: "standar_siap_turun", toState: "melaju_pelan", triggerBeatId: 8 },
    { actorId: "rafi", fromState: "melaju_pelan", toState: "mesin_mati", triggerBeatId: 9 },
  ],
  propTimelines: [
    { propId: "warung_bu_tini", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_alarm", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_sawah_pematang",
    villageArchetype: "ks_kampung_sawah_pematang_62402",
    primaryTimeMood: "morning_mist",
    contextualStructures: [
      "kampung_sawah_pematang + pinggir kebun street (SitePlan L124): variable_width 52 m, sawah on the left edge, house grammar (limasan / papan kayu) on the right, warung Bu Tini on the hero lot",
      "Polisi tidur karet kuning-hitam across the carriageway at z = -7.4 (where Rafi's side stand finally drops)",
      "Papan skor kapur 'SKOR HIHU JAKA' with bars 5 / 3 / 0 labelled ILUSTRASI (in-world, no cutaway block)",
      "Signatures: saluran irigasi kecil (flume), orang-orangan sawah, tumpukan kayu bakar tinggi",
    ],
    cc0AssetsUsed: ["metal_trash_can", "anthurium_botany_01", "fern_02"],
    newAssetsAdded: [
      "createAlarmBoard (in-world chalk score board with 3 bars 5/3/0 + ILUSTRASI plate, FrontSide + opaque + repeat.x = 1)",
      "sig_* set pieces: irrigation flume, scarecrow, firewood stack",
    ],
    surpriseDevices: ["macro_prop_insert_closeup", "dutch_action_snap_punch", "low_morning_sun_long_shadows"],
    signStylesUsed: ["spanduk_warung", "papan_kapur", "plat_nomor_rumah"],
    roadZoningApplied: true,
  },
};
