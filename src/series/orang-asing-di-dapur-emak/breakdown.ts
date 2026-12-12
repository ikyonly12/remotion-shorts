// breakdown.ts Ep7 pekarangan siang — lighting_intent front tiap
// beat (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const SIANG = { timeOfDay: "midday", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "pekarangan_siang",
    name: "Pekarangan Belakang Sumur + Dapur Muka Terbuka — Siang, Pembeli Masuk",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 2] },
    worldClockTime: "11:00",
    surfaces: [
      { id: "lantai_dapur", kind: "ground", topY: 0, xMin: -3.6, xMax: 3.6, zMin: -1.6, zMax: 1.6 },
      { id: "lantai_kamar", kind: "ground", topY: 0, xMin: -3.6, xMax: -1.2, zMin: -3.9, zMax: -1.6 },
      { id: "tanah_pekarangan", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: 1.6, zMax: 7 },
    ],
    heroProps: [
      { id: "meteran_pembeli", role: "hero", kind: "prop", x: POS.pembeli[0] + 0.25, y: 0, z: POS.pembeli[2] + 0.3, radius: 0.03, height: 1.0, explicitColor: "#e8c832", shots: "always" },
      { id: "tas_obat", role: "hero", kind: "prop", x: POS.laras[0], y: 0.85, z: POS.laras[2], radius: 0.05, height: 0.3, explicitColor: "#8a6238", shots: "always" },
      { id: "meja_dapur", role: "hero", kind: "prop", x: POS.meja[0], y: 0, z: POS.meja[2], radius: 0.35, height: 0.72, explicitColor: "#7a5a3a", shots: "always" },
      { id: "gelas_teh", role: "hero", kind: "prop", x: POS.gelas[0], y: 0.72, z: POS.gelas[2], radius: 0.04, height: 0.09, explicitColor: "#8a4a1c", support: { relation: "on-top-of", targetId: "meja_dapur" }, shots: "always" },
      { id: "kursi_emak", role: "hero", kind: "prop", x: POS.emak[0], y: 0, z: POS.emak[2], radius: 0.25, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "sumur_pekarangan", role: "hero", kind: "prop", x: POS.sumur[0], y: 0, z: POS.sumur[2], radius: 0.35, height: 0.7, explicitColor: "#8a8578", shots: "always" },
      { id: "ember_sumur", role: "hero", kind: "prop", x: POS.ember[0], y: 0, z: POS.ember[2], radius: 0.12, height: 0.34, explicitColor: "#2a5a8a", shots: "always" },
      { id: "kardus_ketujuh", role: "hero", kind: "prop", x: POS.kardus[0], y: 0, z: POS.kardus[2], radius: 0.4, height: 1.35, explicitColor: "#b98d5a", shots: "always" },
      { id: "buku_posyandu", role: "hero", kind: "prop", x: POS.bu_wati[0], y: 0.9, z: POS.bu_wati[2], radius: 0.05, height: 0.3, explicitColor: "#2e6a4a", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: -1.95, y: 0, z: 1.41, radius: 0.16, height: 0.03, explicitColor: "#1c5fa8", shots: [1, 3, 4, 5, 9, 14, 15, 16, 26] },
    ],
    ambientProps: [
      { id: "kasur_emak", role: "ambient", kind: "prop", x: POS.kasur[0], y: 0, z: POS.kasur[2], radius: 0.28, height: 0.35, explicitColor: "#7a5a6a" },
      { id: "pohon_pisang", role: "ambient", kind: "plant", x: -4.3, y: 0, z: 3.4, radius: 0.8, height: 3.4, explicitColor: "#3f7a3a" },
      { id: "jemuran", role: "ambient", kind: "prop", x: 3.9, y: 0, z: 3.8, radius: 0.9, height: 1.7, explicitColor: "#c8a86a" },
      { id: "pot_cabai_1", role: "ambient", kind: "plant", x: 3.25, y: 0, z: 0.2, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_cabai_2", role: "ambient", kind: "plant", x: 3.25, y: 0, z: -0.35, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pagar_bambu", role: "ambient", kind: "prop", x: 0, y: 0, z: 5.9, radius: 1.4, height: 1.0, explicitColor: "#c8a86a" },
    ],
    baseMaterialPalette: [
      { id: "plester_dapur", albedoHex: "#e8dfc8", roughness: 0.9 },
      { id: "meteran_kuning", albedoHex: "#e8c832", roughness: 0.5 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
      { id: "genteng", albedoHex: "#a85c40", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Emak sit_chair seat 0,45 kaki lantai balik pintu lubang riil — jangan mode sit lesehan, jangan tempelan pintu.",
      "Meteran pembeli grip custom2d ujung support lantai — jangan 3D melayang, jangan tembus badan Laras.",
      "Sumur bibir 0,70 ember support tanah tali terikat tiang — ember jangan melayang di atas lubang.",
      "Kardus ketujuh stack tepi timur di luar disc akting + corridor wajah; tiang x+-3,3 tepi frame.",
      "Laras masuk koridor muka terbuka — jangan tembus kusen/tiang/meja dapur.",
    ],
    hazardCorridors: [{ id: "gang_pekarangan", axis: "z", centerCoord: 7.5, halfWidth: 0.4 }],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "pekarangan_siang", mood: { ...SIANG },
  camera: { pos: cam, look, fov: 46, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook orang asing", "L1 Laras pulang posyandu tas obat grip orang asing ukur dapur Emak. Nol tulisan.", "laras", POS.laras, [-0.2, 1.75, 6.2], [-0.25, 0.95, 0.2]),
  beat(2, "Hari ketujuh", "L2 narator celah orientasi hari ketujuh orang asing di dapur Emak kardus ketujuh.", "narrator", POS.pembeli, [0.6, 1.8, 6.4], [0.0, 0.9, 0.3]),
  beat(3, "Calon pembeli", "L3 pembeli meteran turun kata Hendra rumah sudah kosong.", "pembeli", POS.pembeli, [0.2, 1.55, 3.4], [0.2, 1.45, -0.05]),
  beat(4, "Emak di mana", "L4 Laras mencari Emak tas obat grip jarak pembeli terjaga.", "laras", POS.laras, [-0.75, 1.5, 3.6], [-0.75, 1.3, 0.45]),
  beat(5, "Ada orangnya", "L5 komedi Emak sit_chair balik pintu kamar lubang riil jangan diukur dulu.", "emak", POS.emak, [-2.2, 1.45, 2.9], [-2.2, 1.0, -2.55]),
  beat(6, "Sudah setuju pindah", "L6 pembeli sadar dibohongi mundur groundY meteran turun.", "pembeli", POS.pembeli, [0.2, 1.55, 3.5], [0.2, 1.45, -0.05]),
  beat(7, "Jahat atau dibohongi", "L7 Bu Wati celah kepercayaan pembeli jahat atau juga dibohongi buku grip.", "bu_wati", POS.bu_wati, [0.4, 1.5, 4.2], [0.4, 1.35, 1.35]),
  beat(8, "Minta maaf duluan", "L8 Laras minta maaf duluan walau benar amalan dimainkan.", "laras", POS.laras_gang, [-0.55, 1.5, 4.2], [-0.55, 1.3, 1.35]),
  beat(9, "Buat anak menikah", "L9 motif pembeli rumah buat anak menikah bukan usir ibu orang sumur pekarangan.", "pembeli", POS.pembeli_gang, [-1.2, 1.6, 5.2], [-1.95, 1.2, 1.35]),
  beat(10, "Uang muka sudah bayar", "L10 pembeli ragu pertama kali uang muka sudah dibayar meteran turun.", "pembeli", POS.pembeli_gang, [-1.95, 1.55, 4.2], [-1.95, 1.45, 1.35]),
  beat(11, "Kalah atau menang", "L11 Laras celah dilema minta tolong tetangga kalah atau mulai menang.", "laras", POS.laras_gang, [-0.55, 1.5, 4.2], [-0.55, 1.3, 1.35]),
  beat(12, "Daftar bantuan", "L12 atap bocor pegangan kamar mandi jadwal jaga tarawih itu saja Bu.", "laras", POS.laras_gang, [-0.4, 1.6, 5.0], [-0.1, 1.15, 1.35]),
  beat(13, "Bangun jam dua pagi", "L13 kalimat pembela Bu Wati yang kirim uang anak yang bangun jam dua juga anak.", "bu_wati", POS.bu_wati, [0.4, 1.5, 4.2], [0.4, 1.35, 1.35]),
  beat(14, "Tambal atap Emak", "L14 Laras berani minta bantuan konkret tambal atap bukan dibela.", "laras", POS.laras_gang, [-0.55, 1.5, 4.2], [-0.55, 1.3, 1.35]),
  beat(15, "Ibu-ibu dikumpulkan", "L15 sekutu bergerak Bu Wati besok ibu-ibu saya kumpulkan.", "bu_wati", POS.bu_wati, [0.4, 1.5, 4.2], [0.4, 1.35, 1.35]),
  beat(16, "Kardus ketujuh", "L16 narator fakta pembelinya ragu kardus ketujuh belum ditutup tepi timur.", "narrator", POS.kardus, [1.9, 1.4, 5.0], [2.85, 0.85, 2.0]),
  beat(17, "Musyawarah balai", "L17 voice note Hendra besok musyawarah keluarga di balai semua bibi datang.", "hendra", POS.laras_gang, [-0.55, 1.5, 4.2], [-0.55, 1.3, 1.35]),
];

// Deklarasi atap builder E (qa_interior_roof): pekarangan semi
// + dapur/kamar interior plafon_dapur mesh world.ts.
export const ROOF_DECLARATION = [
  { locationId: "pekarangan_siang", kind: "semi_exterior", wallTopY: 3.0,
    footprint: { xMin: -3.6, xMax: 3.6, zMin: -1.6, zMax: 1.6 },
    covers: [
      { id: "plafon_dapur", min: [-3.6, 3.04, -4.1], max: [3.6, 3.16, 1.5] },
      { id: "atap_rumah", min: [-3.9, 3.2, -1.9], max: [3.9, 4.5, 1.9] },
      { id: "atap_depan", min: [-3.7, 2.7, 1.4], max: [3.7, 3.0, 2.5] },
    ],
    openFace: { side: "south", reason: "pekarangan muka terbuka; dapur+kamar berplafon, atap menutup footprint" } },
  { locationId: "pekarangan_siang", kind: "interior", wallTopY: 3.0,
    footprint: { xMin: -3.6, xMax: 3.6, zMin: -3.9, zMax: 1.6 },
    shotIds: [1, 3, 5, 7, 8, 10, 26],
    covers: [
      { id: "plafon_dapur", min: [-3.6, 3.04, -4.1], max: [3.6, 3.16, 1.5] },
      { id: "atap_rumah", min: [-3.9, 3.2, -1.9], max: [3.9, 4.5, 1.9] },
      { id: "atap_depan", min: [-3.7, 2.7, 1.4], max: [3.7, 3.0, 2.5] },
    ],
    openFace: { side: "south", reason: "kamera muka terbuka; plafon+atap tetap menutup footprint, ray wide kena atap_rumah" } },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Orang Asing di Dapur Emak",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "pekarangan_belakang_sumur_dapur_muka_terbuka",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "siang_terang_bayangan_pohon",
    contextualStructures: [
      "Dapur muka terbuka dinding plester slab-cells lubang pintu kamar+jendela riil, atap genteng",
      "Kamar Emak balik pintu kursi sit_chair 0,45 + kasur topY 0,35 samping, tongkat grip tipToSole",
      "Sumur bibir batu 0,70 ember+tali support, meja dapur 0,72 gelas teh+teko, kardus ketujuh tepi timur",
      "Siang light: matahari dari atas sunEl 58 bayangan pohon, beam cone terbuka muka terbuka ke lantai opacity 0,08",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k HDRI Poly Haven CC0 (preloadAssetPack hdris day)"],
    newAssetsAdded: [
      "Meteran kuning grip custom2d ujung pita support lantai + macro tanda ukur",
      "Sumur bibir batu bertekstur + ember biru + tali terikat tiang support terdaftar",
      "Tas obat/buku posyandu/tongkat/HP HeldProp custom2d grip wrist",
    ],
    surpriseDevices: ["emak_balik_pintu_comedy", "pembeli_also_deceived_reversal", "kardus_ketujuh_musyawarah_cliffhanger"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "pembeli", fromState: "mengukur_yakin", toState: "ragu_dibohongi", triggerBeatId: 10 },
    { actorId: "laras", fromState: "menolak_bantuan", toState: "minta_tolong_tetangga", triggerBeatId: 14 },
  ],
  propTimelines: [
    { propId: "meteran_pembeli", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "ember_sumur", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kardus_ketujuh", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
