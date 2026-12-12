// breakdown.ts Ep6 ruang jahit malam hujan — lighting_intent front
// tiap beat (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const MALAM = { timeOfDay: "night", weather: "rain", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "ruang_jahit_malam_hujan",
    name: "Ruang Tengah / Ruang Jahit Rumah Emak — Malam Hujan, Listrik Mati",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -4] },
    worldClockTime: "20:30",
    surfaces: [
      { id: "lantai_ruang_jahit", kind: "ground", topY: 0, xMin: -3.4, xMax: 3.4, zMin: -1.8, zMax: 2.2 },
    ],
    heroProps: [
      { id: "mesin_jahit", role: "hero", kind: "prop", x: POS.mesin[0], y: 0.78, z: POS.mesin[2], radius: 0.05, height: 0.3, explicitColor: "#3a3f46", support: { relation: "on-top-of", targetId: "meja_jahit" }, shots: "always" },
      { id: "meja_jahit", role: "hero", kind: "prop", x: POS.meja[0], y: 0, z: POS.meja[2], radius: 0.52, height: 0.78, explicitColor: "#7a5a3a", shots: "always" },
      { id: "ember_bocor", role: "hero", kind: "prop", x: POS.emberGeser[0], y: 0, z: POS.emberGeser[2], radius: 0.12, height: 0.32, explicitColor: "#3a6a8a", shots: "always" },
      { id: "gembok_gudang", role: "hero", kind: "prop", x: POS.gembok[0], y: 1.05, z: POS.gembok[2], radius: 0.08, height: 0.16, explicitColor: "#c8a84a", shots: "always" },
      { id: "token_listrik", role: "hero", kind: "prop", x: POS.token[0], y: 1.55, z: POS.token[2], radius: 0.12, height: 0.26, explicitColor: "#d8d4c8", shots: "always" },
      { id: "kardus_keenam", role: "hero", kind: "prop", x: POS.kardus[0], y: 0, z: POS.kardus[2], radius: 0.4, height: 0.9, explicitColor: "#a87e4e", shots: "always" },
      { id: "hp_lampu", role: "hero", kind: "prop", x: POS.hpMeja[0], y: 0.78, z: POS.hpMeja[2], radius: 0.08, height: 0.16, explicitColor: "#fff2c8", support: { relation: "on-top-of", targetId: "meja_jahit" }, shots: "always" },
      { id: "kain_daster", role: "hero", kind: "prop", x: POS.kain[0], y: 0.78, z: 0.48, radius: 0.02, height: 0.04, explicitColor: "#7a4a6a", support: { relation: "on-top-of", targetId: "meja_jahit" }, shots: "always" },
      { id: "mukena_emak", role: "hero", kind: "prop", x: POS.emak[0], y: 0.62, z: POS.emak[2], radius: 0.16, height: 0.1, explicitColor: "#f2ead8", shots: "always" },
      { id: "kunci_gembok", role: "hero", kind: "prop", x: POS.hendra[0], y: 1.0, z: POS.hendra[2], radius: 0.06, height: 0.12, explicitColor: "#c8a84a", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: -1.36, y: 0, z: 1.45, radius: 0.16, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
    ],
    ambientProps: [
      { id: "rak_kain", role: "ambient", kind: "prop", x: 3.05, y: 0, z: 0.2, radius: 0.6, height: 1.7, explicitColor: "#7a5a3a" },
      { id: "tongkat_emak_sandar", role: "ambient", kind: "prop", x: 1.54, y: 0, z: -0.24, radius: 0.05, height: 1.0, explicitColor: "#7a5426" },
      { id: "lampu_ruang_jahit_mati", role: "ambient", kind: "prop", x: -0.4, y: 2.36, z: 0.5, radius: 0.06, height: 0.12, explicitColor: "#6a6f76" },
      { id: "keranjang_kain", role: "ambient", kind: "prop", x: -2.9, y: 0, z: 1.6, radius: 0.24, height: 0.4, explicitColor: "#c8a86a" },
      { id: "pot_tanaman", role: "ambient", kind: "prop", x: 2.9, y: 0, z: 1.7, radius: 0.2, height: 0.7, explicitColor: "#a85c40" },
      { id: "sapu_sandar", role: "ambient", kind: "prop", x: -3.22, y: 0, z: 0.9, radius: 0.06, height: 1.25, explicitColor: "#a8824a" },
      { id: "jam_dinding", role: "ambient", kind: "prop", x: 0.4, y: 2.25, z: -1.68, radius: 0.17, height: 0.34, explicitColor: "#e8e0cc" },
    ],
    baseMaterialPalette: [
      { id: "plester_dinding", albedoHex: "#cbb894", roughness: 0.9 },
      { id: "mesin_besi", albedoHex: "#3a3f46", roughness: 0.45 },
      { id: "ember_enamel", albedoHex: "#3a6a8a", roughness: 0.5 },
      { id: "kardus", albedoHex: "#a87e4e", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Mesin jahit support meja topY 0,78 footprint dalam meja, jarum z0,15 kain z0,42 aman — jangan melayang/keluar meja.",
      "Laras+Emak sit_chair seat 0,45 kaki lantai — jangan mode sit lesehan di kursi.",
      "Ember lantai tetesan ke mulut ember, geser kiri jarak Laras 0,71 kaki meja 0,33 — jangan di bawah kaki aktor.",
      "Beam sodium hanya lewat lubang jendela riil ke lantai, tidak tembus atap/dinding; HP lampu titik grip Laras.",
      "Kardus 6 tepi barat di luar disc akting + corridor wajah; nol tiang interior.",
    ],
    hazardCorridors: [{ id: "jalan_belakang", axis: "z", centerCoord: -6, halfWidth: 0.4 }],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "ruang_jahit_malam_hujan", mood: { ...MALAM },
  camera: { pos: cam, look, fov: 46, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook listrik mati", "L1 Hendra ambang gudang matikan listrik ruang jahit, Laras sit_chair mesin, Emak sit_chair, ember menetes. Nol tulisan.", "hendra", POS.hendra, [1.2, 1.65, 3.6], [1.75, 1.1, -0.6]),
  beat(2, "Hari keenam", "L2 narator celah orientasi hujan ember ketiga wide ruang.", "narrator", POS.emberAwal, [-0.8, 1.8, 5.4], [0, 0.95, 0.2]),
  beat(3, "Pesanan orang", "L3 Laras panik pesanan besok selesai kain berhenti di mesin.", "laras", POS.laras, [-1.0, 1.5, 3.6], [-1.0, 1.15, 0.95]),
  beat(4, "Gudang digembok", "L4 Hendra datar gudang digembok barang dipacking kunci grip.", "hendra", POS.hendra, [2.2, 1.55, 2.7], [2.2, 1.35, -0.95]),
  beat(5, "Tetesan pindah", "L5 Emak tebak tetesan pindah ember geser kiri.", "emak", POS.emak, [0.9, 1.5, 3.6], [0.9, 1.15, 0.9]),
  beat(6, "Pesanan lebaran", "L6 Laras taruhan penghasilan pesanan lebaran telat tidak dipercaya.", "laras", POS.laras, [-1.0, 1.5, 3.4], [-1.0, 1.15, 0.95]),
  beat(7, "Emak tahu tetesan", "L7 komedi Laras geser ember kaki heran Emak tahu.", "laras", POS.laras, [-0.55, 1.55, 4.4], [-0.65, 0.85, 0.85]),
  beat(8, "Hafal bunyinya", "L8 Emak bangga empat puluh tahun hafal bunyi bocor.", "emak", POS.emak, [0.9, 1.5, 3.4], [0.9, 1.15, 0.9]),
  beat(9, "Durhaka atau jujur", "L9 celah Laras dilema moral bilang capek durhaka atau jujur.", "laras", POS.laras, [-1.0, 1.5, 3.4], [-1.0, 1.15, 0.95]),
  beat(10, "Voice note Nadia", "L10 celah Nadia via HP support meja tegur atau diam.", "nadia", POS.laras, [-0.4, 1.45, 3.3], [-0.8, 1.05, 0.7]),
  beat(11, "Bapak bilang capek", "L11 Emak kenangan Bapak minta tolong mengizinkan Laras.", "emak", POS.emak, [0.9, 1.5, 3.6], [0.9, 1.15, 0.9]),
  beat(12, "Lampu HP saja", "L12 Laras jahit lampu HP grip Emak tidur duluan.", "laras", POS.laras, [-1.0, 1.5, 3.6], [-1.0, 1.15, 0.95]),
  beat(13, "Emak temani ngaji", "L13 Emak temani ngaji pelan mukena pangkuan sit_chair.", "emak", POS.emak, [0.45, 1.6, 4.6], [0.35, 0.95, 0.7]),
  beat(14, "Ke Bu Wati", "L14 Laras keputusan besok ke Bu Wati butuh bantuan warga.", "laras", POS.laras, [-1.0, 1.5, 3.6], [-1.0, 1.15, 0.95]),
  beat(15, "Aku capek Mak", "L15 reversal Laras pertama jujur aku capek sekali.", "laras", POS.laras, [-0.15, 1.65, 3.9], [-0.85, 1.1, 0.9]),
  beat(16, "Minta tolong bukan kalah", "L16 Emak jernih minta tolong itu bukan kalah.", "emak", POS.emak, [0.9, 1.5, 3.4], [0.9, 1.15, 0.9]),
  beat(17, "Kardus keenam", "L17 narator fakta atap bocor lampu mati kardus keenam tepi.", "narrator", POS.kardus, [-1.5, 1.25, 1.9], [-2.85, 0.6, -0.55]),
  beat(18, "Pembeli besok", "L18 voice note Hendra besok pembeli lihat rumah, freeze Laras lampu HP Emak ngaji.", "hendra", POS.laras, [-0.3, 1.5, 3.5], [-0.85, 1.05, 0.7]),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Listrik Ruang Jahit Mati",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "ruang_jahit_rumah_kampung_malam_hujan",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "malam_hujan_sodium",
    contextualStructures: [
      "Ruang jahit muka terbuka selatan, dinding belakang slab-cells lubang jendela+pintu gudang riil, atap genteng balok plafon",
      "Meja jahit topY 0,78 mesin support, kursi sit_chair Laras+Emak seat 0,45, ember bocor lantai, kardus 6 tepi barat",
      "Gembok daun pintu gudang, token listrik dinding mati, lampu gantung mati, rak kain timur, sandal Mint biru",
      "Malam hujan sodium-vapor beam lubang jendela ke lantai + lampu HP titik grip Laras, shake 0",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k HDRI Poly Haven CC0 (preloadAssetPack hdris day)"],
    newAssetsAdded: [
      "Mesin jahit besi bertekstur support meja 0,78 jarum aman kain + spool + roda",
      "Ember enamel bocor + tetesan plafon ke mulut ember + splash",
      "Gembok gudang + token listrik mati dinding + kain/mukena/HP lampu/kunci HeldProp custom2d grip wrist",
    ],
    surpriseDevices: ["ember_bocor_komedi_catur", "emak_hafal_bunyi_bocor", "laras_aku_capek_reversal"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "laras", fromState: "menolak_bantuan", toState: "minta_tolong", triggerBeatId: 15 },
    { actorId: "emak", fromState: "menemani_diam", toState: "mengizinkan_capek", triggerBeatId: 16 },
  ],
  propTimelines: [
    { propId: "mesin_jahit", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "ember_bocor", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kardus_keenam", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
