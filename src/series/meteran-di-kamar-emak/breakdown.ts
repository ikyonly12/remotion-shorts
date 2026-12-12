// breakdown.ts Ep2 dapur pagi — lighting_intent front tiap beat
// (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const PAGI = { timeOfDay: "morning", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "dapur_pagi",
    name: "Dapur Rumah Emak — Pagi, Meteran sampai Kamar Emak",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [-2, 0, -2] },
    worldClockTime: "07:00",
    surfaces: [
      { id: "lantai_dapur", kind: "interior_floor", topY: 0, xMin: -4.2, xMax: 0.2, zMin: -4.4, zMax: 1.4 },
    ],
    heroProps: [
      { id: "meteran_jahit", role: "hero", kind: "prop", x: POS.emak_kursi_kamar[0], y: 0.75, z: POS.emak_kursi_kamar[2], radius: 0.18, actualFootprint: { width: 0.3, depth: 0.05 }, height: 0.05, explicitColor: "#f2e8c8", shots: "always" },
      { id: "meteran_tanah", role: "hero", kind: "prop", x: POS.makelar_ukur[0], y: 1.0, z: POS.makelar_ukur[2], radius: 0.1, actualFootprint: { width: 0.14, depth: 0.1 }, height: 0.12, explicitColor: "#d8a028", shots: "always" },
      { id: "panci_bubur", role: "hero", kind: "prop", x: -3.3, y: 0.91, z: -4.02, radius: 0.16, actualFootprint: { width: 0.32, depth: 0.32 }, height: 0.18, explicitColor: "#9aa0a8", support: { relation: "on-top-of", targetId: "kompor" }, shots: "always" },
      { id: "kompor", role: "hero", kind: "prop", x: -3.3, y: 0.85, z: -4.02, radius: 0.3, actualFootprint: { width: 0.54, depth: 0.54 }, height: 0.06, explicitColor: "#3a3f44", support: { relation: "on-top-of", targetId: "counter_dapur" }, shots: "always" },
      { id: "counter_dapur", role: "hero", kind: "prop", x: -3.3, y: 0, z: -4.02, radius: 0.8, actualFootprint: { width: 1.5, depth: 0.6 }, height: 0.85, explicitColor: "#c8d4c0", shots: "always" },
      { id: "daster_permak", role: "hero", kind: "prop", x: -3.85, y: 0.72, z: -2.45, radius: 0.25, actualFootprint: { width: 0.36, depth: 0.5 }, height: 0.04, explicitColor: "#a85c7a", support: { relation: "on-top-of", targetId: "meja_permak" }, shots: "always" },
      { id: "mesin_jahit", role: "hero", kind: "prop", x: -3.85, y: 0.72, z: -2.95, radius: 0.22, actualFootprint: { width: 0.42, depth: 0.2 }, height: 0.3, explicitColor: "#3a3f44", support: { relation: "on-top-of", targetId: "meja_permak" }, shots: "always" },
      { id: "meja_permak", role: "hero", kind: "prop", x: -3.85, y: 0, z: -2.6, radius: 0.55, actualFootprint: { width: 0.55, depth: 1.0 }, height: 0.72, explicitColor: "#6a4a2c", shots: "always" },
      { id: "meja_kecil_emak", role: "hero", kind: "prop", x: -2.5, y: 0, z: -2.0, radius: 0.45, actualFootprint: { width: 0.85, depth: 0.55 }, height: 0.72, explicitColor: "#7a5a3a", shots: "always" },
      { id: "kursi_dapur_emak", role: "hero", kind: "prop", x: POS.emak_kursi_dapur[0], y: 0, z: POS.emak_kursi_dapur[2], radius: 0.4, actualFootprint: { width: 0.72, depth: 0.55 }, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "kardus_kedua", role: "hero", kind: "prop", x: -1.45, y: 0, z: -1.85, radius: 0.4, actualFootprint: { width: 0.55, depth: 0.55 }, height: 0.45, explicitColor: "#b98d5a", shots: "always" },
      { id: "tongkat_emak", role: "hero", kind: "prop", x: -2.02, y: 0, z: -2.35, radius: 0.08, actualFootprint: { width: 0.06, depth: 0.06 }, height: 0.95, explicitColor: "#7a5426", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: -2.26, y: 0, z: -1.55, radius: 0.16, actualFootprint: { width: 0.24, depth: 0.3 }, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
    ],
    ambientProps: [
      { id: "rak_bumbu", role: "ambient", kind: "prop", x: -4.08, y: 1.55, z: -3.2, radius: 0.55, actualFootprint: { width: 0.08, depth: 1.1 }, support: { relation: "attached-to", targetId: "meja_permak" }, height: 0.2, explicitColor: "#7a5a3a" },
      { id: "pot_dapur", role: "ambient", kind: "plant", x: -3.95, y: 0, z: -1.85, radius: 0.25, actualFootprint: { width: 0.3, depth: 0.3 }, height: 0.6, explicitColor: "#3f7d33" },
      { id: "kasur_kamar", role: "ambient", kind: "prop", x: -0.7, y: 0, z: -3.85, radius: 0.9, actualFootprint: { width: 1.6, depth: 0.9 }, height: 0.35, explicitColor: "#8aa888" },
      { id: "toples_bumbu", role: "ambient", kind: "prop", x: -2.75, y: 0.85, z: -4.15, radius: 0.07, actualFootprint: { width: 0.14, depth: 0.14 }, height: 0.16, explicitColor: "#c28642", support: { relation: "on-top-of", targetId: "counter_dapur" } },
      { id: "gelas_teh", role: "ambient", kind: "prop", x: -2.95, y: 0.85, z: -3.9, radius: 0.04, actualFootprint: { width: 0.08, depth: 0.08 }, height: 0.09, explicitColor: "#d8e2e8", support: { relation: "on-top-of", targetId: "counter_dapur" } },
      { id: "talenan", role: "ambient", kind: "prop", x: -3.85, y: 0.85, z: -3.95, radius: 0.15, actualFootprint: { width: 0.3, depth: 0.2 }, height: 0.025, explicitColor: "#c8a86a", support: { relation: "on-top-of", targetId: "counter_dapur" } },
      { id: "mangkuk_bubur", role: "ambient", kind: "prop", x: -2.5, y: 0.72, z: -2.205, radius: 0.09, actualFootprint: { width: 0.18, depth: 0.18 }, height: 0.07, explicitColor: "#e8e0cc", support: { relation: "on-top-of", targetId: "meja_kecil_emak" } },
      { id: "bantal_kamar", role: "ambient", kind: "prop", x: -1.25, y: 0.35, z: -3.85, radius: 0.28, actualFootprint: { width: 0.5, depth: 0.55 }, height: 0.12, explicitColor: "#f2ead8", support: { relation: "on-top-of", targetId: "kasur_kamar" } },
    ],
    baseMaterialPalette: [
      { id: "plester_dapur", albedoHex: "#e8dcc4", roughness: 0.9 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
      { id: "counter_ubin", albedoHex: "#c8d4c0", roughness: 0.85 },
      { id: "daster_batik", albedoHex: "#a85c7a", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Lubang pintu kamar riil partisi x=-1.8 z[-3.4,-2.5]; Laras halangi di (-2.2,-2.95), makelar berhenti 0.95m.",
      "Emak sit_chair seat0.45 kaki lantai dapur+kamar; jangan mode sit lesehan di kursi.",
      "Meteran held custom2d wrist; ujung lantai (-2.85,0.02,-2.45) tidak lintasi kaki/wajah.",
      "Kardus kedua tepi timur luar acting disc + corridor pintu.",
    ],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: readonly [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "dapur_pagi", mood: { ...PAGI },
  camera: { pos: cam, look, fov: 44, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos: [pos[0], pos[1], pos[2]], isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Ukur semua", "L1 hook Hendra perintah makelar, meteran melintasi dapur, Laras pegang panci. Nol tulisan.", "hendra", POS.hendra_ambang, [-2.6, 1.7, 1.8], [-2.35, 1.2, -1.7]),
  beat(2, "Kardus kedua", "L2 narator fakta hitung mundur.", "narrator", [-1.45, 0, -1.85], [-2.2, 1.5, 0.8], [-1.8, 0.8, -2.0]),
  beat(3, "Bubur Emak", "L3 Laras masak bubur sendok grip, Emak duduk mangkuk meja.", "laras", POS.laras_kompor, [-2.7, 1.5, -1.2], [-3.2, 1.1, -3.6]),
  beat(4, "Kerupuk renyah", "L4 Emak ceplas-ceplos kursi dapur.", "emak", POS.emak_kursi_dapur, [-2.2, 1.35, -0.6], [-2.5, 1.0, -2.7]),
  beat(5, "Foto kamar", "L5 makelar meteran dua tangan tanya foto kamar.", "makelar", POS.makelar_ukur, [-2.5, 1.5, -0.4], [-3.25, 1.2, -2.15]),
  beat(6, "Foto saja", "L6 Hendra datar abaikan Laras.", "hendra", POS.hendra_ambang, [-2.0, 1.55, 0.6], [-2.2, 1.3, -1.25]),
  beat(7, "Daster Bu RT", "L7 daster permak meja support, uang obat Emak.", "laras", POS.laras_kompor, [-3.0, 1.45, -1.0], [-3.3, 1.2, -3.32]),
  beat(8, "Jangan dimasuki", "L8 Laras menahan sendok berhenti.", "laras", POS.laras_kompor, [-2.8, 1.5, -1.4], [-3.3, 1.25, -3.32]),
  beat(9, "Percaya yang mana", "L9 Bu Wati celah kepercayaan pintu dapur.", "bu_wati", POS.bu_wati_pintu, [-3.0, 1.5, 0.7], [-3.6, 1.3, -1.25]),
  beat(10, "Bantu jual rumah", "L10 Hendra meremehkan di ambang kamar.", "hendra", POS.hendra_pintu, [-2.9, 1.55, -0.5], [-3.3, 1.3, -1.7]),
  beat(11, "Berhenti", "L11 Laras keras halangi lubang pintu, makelar berhenti 0.95m.", "laras", POS.laras_pintu, [-3.1, 1.5, -1.2], [-2.2, 1.25, -2.95]),
  beat(12, "Maaf Mak", "L12 Laras menyesal menunduk ke Emak di kamar.", "laras", POS.laras_pintu, [-2.55, 1.35, -1.25], [-2.2, 1.25, -2.95]),
  beat(13, "Harga tanah", "L13 Hendra serangan belum selesai.", "hendra", POS.hendra_pintu, [-2.9, 1.55, -0.6], [-3.3, 1.3, -1.7]),
  beat(14, "Kamu juga diukur", "L14 Emak ukur balik pinggang makelar meteran jahit gag tanpa kontak.", "emak", POS.emak_kursi_kamar, [-2.9, 1.4, -1.6], [-1.4, 1.0, -2.95]),
  beat(15, "Bukan sertifikat", "L15 makelar kaget mundur selangkah.", "makelar", POS.makelar_pintu, [-2.7, 1.5, -1.3], [-3.15, 1.3, -2.95]),
  beat(16, "Besok datang lagi", "L16 Hendra janji tawaran berikut.", "hendra", POS.hendra_pintu, [-2.8, 1.55, -0.4], [-3.3, 1.3, -1.7]),
  beat(17, "Diam atau tanya", "L17 Emak celah pilihan hati via voice.", "emak", POS.emak_kursi_kamar, [-2.8, 1.4, -1.7], [-1.05, 1.0, -2.95]),
  beat(18, "Kardus belum ditutup", "L18 narator fakta penutup wide kardus kedua.", "narrator", [-1.45, 0, -1.85], [-2.4, 1.65, 1.2], [-2.2, 0.8, -2.4]),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Meteran di Kamar Emak",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "dapur_rumah_kampung",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "pagi_terang",
    contextualStructures: [
      "Dapur muka terbuka dinding plester slab-cells jendela belakang riil, partisi kamar lubang pintu riil",
      "Counter+kompor+panci, meja kecil Emak, meja permak+mesin jahit, kursi sit_chair, kardus kedua tepi set",
      "Pagi light: beam cone terbuka jendela dapur ke lantai opacity 0,10, wajah front-lit",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k HDRI Poly Haven CC0 (preloadAssetPack hdris day)"],
    newAssetsAdded: [
      "Meteran tanah + meteran jahit HeldProp custom2d grip wrist",
      "Panci bubur + daster permak + mesin jahit support meja/counter terdaftar",
    ],
    surpriseDevices: ["ukur_balik_pinggang", "laras_bersuara_keras", "kardus_countdown"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: false,
  },
  stateTransitions: [
    { actorId: "laras", fromState: "diam", toState: "melawan", triggerBeatId: 11 },
    { actorId: "emak", fromState: "sarapan", toState: "ukur_balik", triggerBeatId: 14 },
  ],
  propTimelines: [
    { propId: "kardus_kedua", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "meteran_jahit", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "panci_bubur", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
