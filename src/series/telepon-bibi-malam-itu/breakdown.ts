// breakdown.ts Ep4 kamar Emak malam — lighting_intent front tiap
// beat (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const MALAM = { timeOfDay: "night", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "kamar_emak_malam",
    name: "Kamar Emak — Malam, Telepon Bibi",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [1.8, 0, -3] },
    worldClockTime: "21:30",
    surfaces: [
      { id: "lantai_kamar", kind: "interior_floor", topY: 0, xMin: 0.2, xMax: 3.4, zMin: -4.4, zMax: -1.6 },
    ],
    heroProps: [
      { id: "kasur_emak", role: "hero", kind: "prop", x: POS.kasur[0], y: 0, z: POS.kasur[2], radius: 0.55, height: 0.47, explicitColor: "#8a6a7a", shots: "always" },
      { id: "kursi_laras", role: "hero", kind: "prop", x: POS.laras_kursi[0], y: 0, z: POS.laras_kursi[2], radius: 0.4, height: 0.9, explicitColor: "#a8825a", shots: "always" },
      { id: "mukena", role: "hero", kind: "prop", x: 0.68, y: 0.6, z: POS.mukena_meja[2], radius: 0.08, height: 0.08, explicitColor: "#f2ead8", support: { relation: "on-top-of", targetId: "meja_samping" }, shots: "always" },
      { id: "hp_meja", role: "hero", kind: "prop", x: 0.34, y: 0.6, z: POS.hp_meja[2], radius: 0.04, height: 0.02, explicitColor: "#2a2d36", support: { relation: "on-top-of", targetId: "meja_samping" }, shots: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26] },
      { id: "meja_samping", role: "hero", kind: "prop", x: POS.meja_samping[0], y: 0, z: POS.meja_samping[2], radius: 0.3, height: 0.6, explicitColor: "#7a5a3a", shots: "always" },
      { id: "kardus_keempat", role: "hero", kind: "prop", x: POS.kardus_se[0], y: 0, z: POS.kardus_se[2], radius: 0.4, height: 0.9, explicitColor: "#b98d5a", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: 0.55, y: 0, z: -1.85, radius: 0.16, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
    ],
    ambientProps: [
      { id: "lemari_emak", role: "ambient", kind: "prop", x: 3.15, y: 0, z: -3.6, radius: 0.4, height: 1.8, explicitColor: "#6a4a2c" },
      { id: "gorden_jendela", role: "ambient", kind: "prop", x: 2.38, y: 1.0, z: -4.28, radius: 0.25, height: 1.15, explicitColor: "#7a4a5a" },
    ],
    baseMaterialPalette: [
      { id: "plester_kamar", albedoHex: "#d8c8a8", roughness: 0.9 },
      { id: "kasur_batik", albedoHex: "#8a6a7a", roughness: 0.95 },
      { id: "mukena_krem", albedoHex: "#f2ead8", roughness: 0.95 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Emak sleep_lying actorY 0,35 = kasurTop fondasi, kepala bantal 0,47, kamera tegak lurus sumbu kasur +-25deg.",
      "Laras sit_chair seat 0,414 skala 0,92 kaki lantai, jarak sumbu ke kasur 0,75, jarak aktor 1,36.",
      "Kardus keempat tepi set luar acting disc, tidak di belakang kursi Laras, luar corridor kamera-wajah.",
      "HP grip telinga S1-S7 lalu support meja 0,60; mukena meja S1-S7 lalu grip pangkuan — jangan dua-duanya melayang.",
    ],
    hazardCorridors: [],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "kamar_emak_malam", mood: { ...MALAM },
  camera: { pos: cam, look, fov: 46, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook telepon bibi", "L1 bibi keras dari speaker HP, Laras duduk samping kasur, Emak pura tidur. Nol tulisan.", "laras", [2.05, 0, -2.175], [1.35, 1.55, -0.35], [1.9, 0.8, -2.6]),
  beat(2, "Hari keempat", "L2 narator fakta hitung mundur, two-shot kasur+kursi.", "narrator", [1.65, 0.8, -3.0], [1.0, 1.6, -0.2], [1.65, 0.7, -3.0]),
  beat(3, "Emak ditanya dulu", "L3 Laras meminta tolong sopan HP telinga.", "laras", [2.05, 0, -2.175], [1.15, 1.2, -0.2], [2.05, 1.05, -2.175]),
  beat(4, "Serakah warisan", "L4 bibi menuduh, reaksi Laras + Emak diam.", "laras", [2.05, 0, -2.175], [3.0, 1.2, -0.2], [2.05, 1.05, -2.175]),
  beat(5, "Tidak minta bagian", "L5 Laras menangis tertahan, HP ke meja, mukena pangkuan.", "laras", [2.05, 0, -2.175], [1.1, 1.25, -0.1], [2.05, 1.0, -2.175]),
  beat(6, "Enam tahun", "L6 Laras membela fakta perawatan.", "laras", [2.05, 0, -2.175], [3.0, 1.25, -0.1], [2.05, 1.05, -2.175]),
  beat(7, "Hendra sudah cerita", "L7 bibi serangan keluarga, Emak pura tidur.", "laras", [2.05, 0, -2.175], [1.2, 1.45, -0.45], [2.05, 1.05, -2.175]),
  beat(8, "Celah dilema", "L8 Laras dilema moral ke penonton.", "laras", [2.05, 0, -2.175], [1.15, 1.2, -0.2], [2.05, 1.05, -2.175]),
  beat(9, "Perkataan mulia", "L9 Laras menahan kata kasar, terima kasih sopan.", "laras", [2.05, 0, -2.175], [2.9, 1.35, -0.35], [2.05, 1.0, -2.175]),
  beat(10, "Emak tidur saja", "L10 Laras lembut ke Emak, two-shot tenang.", "laras", [2.05, 0, -2.175], [2.15, 1.4, -0.55], [1.65, 0.7, -3.0]),
  beat(11, "Bubur pakai santan", "L11 bibi telepon balik komedi resep, macro HP meja.", "laras", [2.05, 0, -2.175], [1.1, 1.25, -0.1], [2.05, 1.0, -2.175]),
  beat(12, "Minta tolong ke siapa", "L12 Laras usaha pertama gagal total.", "laras", [2.05, 0, -2.175], [3.0, 1.2, -0.2], [2.05, 1.05, -2.175]),
  beat(13, "Garam sedikit saja", "L13 Laras tetap sopan komedi pahit.", "laras", [2.05, 0, -2.175], [1.1, 1.25, -0.1], [2.05, 1.0, -2.175]),
  beat(14, "Celah pilihan hati", "L14 Emak bicara mata tertutup, tangan mencari tangan Laras.", "emak", [1.2, 0.35, -3.4], [3.0, 1.25, -0.1], [2.05, 1.05, -2.175]),
  beat(15, "Besok posyandu", "L15 Laras melipat mukena menangis diam.", "laras", [2.05, 0, -2.175], [1.15, 1.3, -0.25], [2.05, 1.0, -2.175]),
  beat(16, "Tangannya dicari", "L16 narator fakta terlihat, macro genggaman selimut.", "narrator", [1.92, 0.5, -3.05], [2.3, 1.0, -1.7], [1.95, 0.55, -2.95]),
  beat(17, "Surat kuasa besok", "L17 voice note Hendra HP meja, freeze wide kamar.", "laras", [2.05, 0, -2.175], [2.9, 1.35, -0.3], [2.05, 1.05, -2.175]),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Telepon Bibi Malam Itu",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "kamar_tidur_kampung_malam",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "malam_lampu_kamar",
    contextualStructures: [
      "Kamar Emak muka selatan terbuka, dinding slab-cells pintu barat + jendela utara lubang riil, plafon + lampu gantung dari atas",
      "Kasur fondasi topY 0,35 bantal 0,47 selimut batik, kursi rotan Laras seat 0,414, meja samping 0,60, lemari, kardus keempat tepi set",
      "Malam: lampu kamar hangat dari atas, jendela gelap, nol cahaya bawah lantai, nol beam kotak",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k.hdr (HDRI Poly Haven preloadAssetPack)", "clay_plaster + brown_planks_05 (PBR AmbientCG preloadAssetPack)"],
    newAssetsAdded: [
      "Kasur Emak set (createKasurEmak core + selimut batik bertekstur)",
      "Kursi samping kasur seat 0,414 skala Laras 0,92",
      "HP + mukena HeldProp custom2d grip wrist / support meja 0,60",
    ],
    surpriseDevices: ["bubur_comedy", "emak_hand_reversal", "kardus_countdown"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: false,
  },
  stateTransitions: [
    { actorId: "laras", fromState: "meminta_tolong", toState: "gagal_tetap_sopan", triggerBeatId: 13 },
    { actorId: "emak", fromState: "pura_tidur", toState: "menggenggam_tangan", triggerBeatId: 14 },
  ],
  propTimelines: [
    { propId: "kasur_emak", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kursi_laras", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "mukena", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
