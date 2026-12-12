// breakdown.ts Ep3 halaman siang — lighting_intent front tiap beat
// (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const SIANG = { timeOfDay: "morning", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "halaman_siang",
    name: "Halaman + Meja Teras Rumah Emak — Siang, Amplop Uang Pindah",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 4] },
    worldClockTime: "11:00",
    surfaces: [
      { id: "lantai_teras", kind: "terrace", topY: 0, xMin: -3.4, xMax: 3.4, zMin: 1.4, zMax: 3.2 },
      { id: "halaman", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: 3.2, zMax: 9 },
      { id: "lantai_dalam", kind: "ground", topY: 0, xMin: -3.4, xMax: 3.4, zMin: -1.6, zMax: 1.4 },
    ],
    heroProps: [
      { id: "amplop_uang_pindah", role: "hero", kind: "prop", x: POS.amplop[0], y: 0.72, z: POS.amplop[2], radius: 0.14, height: 0.015, explicitColor: "#d8b878", support: { relation: "on-top-of", targetId: "meja_teras_amplop" }, shots: ">=8" },
      { id: "meja_teras_amplop", role: "hero", kind: "prop", x: POS.meja[0], y: 0, z: POS.meja[2], radius: 0.55, height: 0.72, explicitColor: "#7a5a3a", shots: "always" },
      { id: "kursi_emak", role: "hero", kind: "prop", x: POS.emak[0], y: 0, z: POS.emak[2], radius: 0.4, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "kardus_ketiga", role: "hero", kind: "prop", x: POS.kardus[0], y: 0, z: POS.kardus[2], radius: 0.4, height: 0.9, explicitColor: "#b98d5a", shots: "always" },
      { id: "tongkat_emak", role: "hero", kind: "prop", x: POS.emak[0] + 0.75, y: 0, z: POS.emak[2] + 0.2, radius: 0.08, height: 0.95, explicitColor: "#7a5426", shots: "always" },
      { id: "daster_permak", role: "hero", kind: "prop", x: POS.laras[0], y: 0.9, z: POS.laras[2], radius: 0.06, height: 0.1, explicitColor: "#4a7a5a", shots: "always" },
      { id: "hp_nadia", role: "hero", kind: "prop", x: POS.hendra[0], y: 1.15, z: POS.hendra[2], radius: 0.08, height: 0.16, explicitColor: "#22262c", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: 1.64, y: 0, z: 3.35, radius: 0.16, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
    ],
    ambientProps: [
      { id: "pot_toga_1", role: "ambient", kind: "plant", x: -2.6, y: 0, z: 3.55, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_toga_2", role: "ambient", kind: "plant", x: -2.05, y: 0, z: 3.55, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_toga_3", role: "ambient", kind: "plant", x: -1.5, y: 0, z: 3.55, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_toga_4", role: "ambient", kind: "plant", x: -0.95, y: 0, z: 3.55, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pohon_mangga", role: "ambient", kind: "plant", x: 4.6, y: 0, z: 5.2, radius: 1.4, height: 4.2, explicitColor: "#3f7a3a" },
      { id: "pagar_bambu", role: "ambient", kind: "prop", x: -2.2, y: 0, z: 7.6, radius: 2.2, height: 1.0, explicitColor: "#c8a86a" },
    ],
    baseMaterialPalette: [
      { id: "plester_rumah", albedoHex: "#e8dcc4", roughness: 0.9 },
      { id: "amplop_coklat", albedoHex: "#d8b878", roughness: 0.9 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
      { id: "genteng", albedoHex: "#a85c40", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Tiang teras x+-3,1 z3,0 tepi frame, corridor wajah >1,4 m — jangan geser ke sumbu aktor.",
      "Amplop support meja topY 0,72 bottom persis, footprint di dalam meja — jangan melayang/coplanar.",
      "Emak sit_chair seat 0,45 kaki lantai di dalam lubang pintu riil — jangan mode sit lesehan di kursi.",
      "Kardus 3 tepi timur zona kardus, di luar disc akting + corridor wajah.",
    ],
    hazardCorridors: [{ id: "jalan_depan", axis: "z", centerCoord: 9.5, halfWidth: 0.4 }],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "halaman_siang", mood: { ...SIANG },
  camera: { pos: cam, look, fov: 46, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook amplop", "L1 Hendra letakkan amplop uang pindah di meja teras depan Laras daster permak. Nol tulisan.", "hendra", POS.hendra, [0.45, 1.7, 6.8], [0.35, 0.95, 2.7]),
  beat(2, "Celah tantangan", "L2 Hendra celah ambil atau tidak ke penonton.", "hendra", POS.hendra, [0.95, 1.55, 5.9], [0.95, 1.45, 3.25]),
  beat(3, "Jauh dari Emak", "L3 Laras bertanya tergoda.", "laras", POS.laras, [-0.05, 1.5, 5.8], [-0.05, 1.35, 3.25]),
  beat(4, "Hidupmu sendiri", "L4 Hendra membujuk di luka Laras, macro amplop.", "hendra", POS.hendra, [0.95, 1.55, 5.8], [0.6, 1.1, 2.9]),
  beat(5, "Umur dua sembilan", "L5 Hendra menekan umur.", "hendra", POS.hendra, [2.2, 1.7, 5.9], [0.95, 1.45, 3.25]),
  beat(6, "Celah dilema", "L6 Laras dilema moral, amplop sudah di meja.", "laras", POS.laras, [-0.05, 1.5, 5.6], [0.1, 1.1, 3.0]),
  beat(7, "Tidak jadi apa-apa", "L7 Hendra meremehkan, HP Nadia di tangan.", "hendra", POS.hendra, [0.95, 1.55, 5.9], [0.95, 1.4, 3.25]),
  beat(8, "Jam dua pagi", "L8 Laras taruhan perawatan malam.", "laras", POS.laras, [-0.05, 1.5, 5.5], [-0.05, 1.35, 3.25]),
  beat(9, "Emak makan tiap hari", "L9 Laras membela tanpa marah.", "laras", POS.laras, [-2.2, 1.7, 5.4], [-0.05, 1.35, 3.25]),
  beat(10, "Latihan tiga kali", "L10 Nadia via HP komedi bocorkan ayahnya.", "nadia", POS.hendra, [0.95, 1.55, 5.5], [0.95, 1.4, 3.25]),
  beat(11, "Matikan Nadia", "L11 Hendra malu ketahuan latihan.", "hendra", POS.hendra, [0.2, 1.4, 5.2], [0.95, 1.45, 3.25]),
  beat(12, "Panggilan Emak", "L12 reversal Emak memanggil dari lubang pintu, sit_chair tongkat.", "emak", POS.emak, [-0.55, 1.45, 5.4], [-0.9, 1.0, 1.1]),
  beat(13, "Tidak dibawa pulang", "L13 Hendra amplop ditinggal tekanan.", "hendra", POS.hendra, [0.95, 1.55, 5.9], [0.6, 1.1, 2.9]),
  beat(14, "Aku pegangi Mak", "L14 Laras ambang pintu berbalik ke Emak.", "laras", POS.laras_ambang, [0.1, 1.5, 4.6], [0.1, 1.3, 1.85]),
  beat(15, "Ambil dulu", "L15 Hendra memanggil Laras di ambang.", "hendra", POS.hendra, [0.95, 1.55, 5.8], [0.95, 1.45, 3.25]),
  beat(16, "Belum diambil", "L16 narator fakta+celah, macro amplop di meja.", "narrator", POS.amplop, [0.65, 1.2, 4.2], [0.35, 0.78, 2.5]),
  beat(17, "Keluarga besar", "L17 cliffhanger ancaman Hendra, freeze wide amplop.", "hendra", POS.hendra, [0.95, 1.55, 5.6], [0.5, 1.1, 2.9]),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Amplop di Meja Teras",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "halaman_teras_rumah_kampung",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "siang_terang",
    contextualStructures: [
      "Rumah Emak dinding plester slab-cells lubang pintu+jendela riil, atap genteng + atap teras",
      "Halaman tanah groundY 0, meja teras topY 0,72, tiang tepi x+-3,1, kursi Emak di dalam dekat pintu",
      "Kardus 3 tepi timur, pot toga, pohon mangga, pagar bambu, sandal Mint biru",
      "Siang light: matahari tinggi dari atas sunEl 55, beam cone terbuka celah atap teras ke lantai opacity 0,10",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k HDRI Poly Haven CC0 (preloadAssetPack hdris day)"],
    newAssetsAdded: [
      "Amplop uang pindah bertekstur + segel merah support meja topY 0,72",
      "Meja teras baku createMejaBaku core topY 0,72 + kursi Emak createKursiTeras seat 0,45",
      "Amplop/daster+meteran/HP Nadia/tongkat HeldProp custom2d grip wrist",
    ],
    surpriseDevices: ["nadia_video_call_comedy", "emak_call_reversal", "amplop_undecided_freeze"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "laras", fromState: "tergoda", toState: "memilih_emak", triggerBeatId: 14 },
    { actorId: "hendra", fromState: "membujuk", toState: "mengancam_keluarga", triggerBeatId: 17 },
  ],
  propTimelines: [
    { propId: "amplop_uang_pindah", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "meja_teras_amplop", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kardus_ketiga", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
