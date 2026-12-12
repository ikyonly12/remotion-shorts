// breakdown.ts Ep5 posyandu pagi — lighting_intent front tiap beat
// (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const PAGI = { timeOfDay: "morning", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "posyandu_pagi",
    name: "Posyandu Lansia Rumah Bu Wati — Pagi, Surat Kuasa + Buku Posyandu",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 2] },
    worldClockTime: "08:00",
    surfaces: [
      { id: "lantai_posyandu", kind: "ground", topY: 0, xMin: -3.4, xMax: 3.4, zMin: -1.6, zMax: 1.6 },
      { id: "teras_depan", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: 1.6, zMax: 7 },
    ],
    heroProps: [
      { id: "buku_posyandu", role: "hero", kind: "prop", x: POS.buku[0], y: 0.75, z: POS.buku[2], radius: 0.03, height: 0.04, explicitColor: "#2e6a4a", support: { relation: "on-top-of", targetId: "meja_posyandu" }, shots: "always" },
      { id: "surat_kuasa", role: "hero", kind: "prop", x: POS.surat[0], y: 0.75, z: POS.surat[2], radius: 0.09, height: 0.012, explicitColor: "#f8f4e8", support: { relation: "on-top-of", targetId: "meja_posyandu" }, shots: "3..17" },
      { id: "bantalan_cap", role: "hero", kind: "prop", x: POS.bantalan[0], y: 0.75, z: POS.bantalan[2], radius: 0.05, height: 0.025, explicitColor: "#2a3a8a", support: { relation: "on-top-of", targetId: "meja_posyandu" }, shots: "always" },
      { id: "tensimeter", role: "hero", kind: "prop", x: -0.45, y: 0.75, z: 1.05, radius: 0.02, height: 0.09, explicitColor: "#3a3f46", support: { relation: "on-top-of", targetId: "meja_posyandu" }, shots: "always" },
      { id: "timbangan", role: "hero", kind: "prop", x: -2.35, y: 0, z: -0.55, radius: 0.22, height: 1.05, explicitColor: "#b8bcc2", shots: "always" },
      { id: "meja_posyandu", role: "hero", kind: "prop", x: POS.meja[0], y: 0, z: POS.meja[2], radius: 0.62, height: 0.75, explicitColor: "#7a5a3a", shots: "always" },
      { id: "kursi_emak", role: "hero", kind: "prop", x: POS.emak[0], y: 0, z: POS.emak[2], radius: 0.25, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "kardus_kelima", role: "hero", kind: "prop", x: POS.kardus[0], y: 0, z: POS.kardus[2], radius: 0.4, height: 1.35, explicitColor: "#b98d5a", shots: "always" },
      { id: "tas_emak", role: "hero", kind: "prop", x: POS.laras[0], y: 0.85, z: POS.laras[2], radius: 0.05, height: 0.3, explicitColor: "#8a6238", shots: "always" },
      { id: "jempol_bertinta", role: "hero", kind: "prop", x: POS.emak[0] + 0.55, y: 0.95, z: POS.emak[2] + 0.2, radius: 0.03, height: 0.09, explicitColor: "#2a3a8a", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: -0.8, y: 0, z: 0.78, radius: 0.05, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
    ],
    ambientProps: [
      { id: "pot_toga_1", role: "ambient", kind: "plant", x: -3.05, y: 0, z: -0.9, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_toga_2", role: "ambient", kind: "plant", x: -3.05, y: 0, z: -0.35, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_toga_3", role: "ambient", kind: "plant", x: -3.05, y: 0, z: 0.2, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_toga_4", role: "ambient", kind: "plant", x: -3.05, y: 0, z: 0.75, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pohon_mangga", role: "ambient", kind: "plant", x: -4.8, y: 0, z: 4.6, radius: 0.9, height: 4.2, explicitColor: "#3f7a3a" },
      { id: "pagar_bambu", role: "ambient", kind: "prop", x: -2.2, y: 0, z: 5.6, radius: 1.2, height: 1.0, explicitColor: "#c8a86a" },
    ],
    baseMaterialPalette: [
      { id: "plester_posyandu", albedoHex: "#e2e8d2", roughness: 0.9 },
      { id: "buku_hijau", albedoHex: "#2e6a4a", roughness: 0.9 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
      { id: "genteng", albedoHex: "#a85c40", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Emak sit_chair seat 0,45 kaki lantai — jangan mode sit lesehan di kursi posyandu.",
      "Buku/surat/bantalan/tensimeter support meja topY 0,75 footprint terpisah — jangan bertumpuk/melayang.",
      "Cap jempol ke permukaan buku top 0,79 bukan surat — surat kotak cap tetap kosong.",
      "Kardus kelima stack tepi timur di luar disc akting + corridor wajah; tiang x+-3,1 tepi frame.",
      "Dinding belakang lubang pintu/jendela riil slab-cells — jangan tempelan.",
    ],
    hazardCorridors: [{ id: "jalan_depan", axis: "z", centerCoord: 7.5, halfWidth: 0.4 }],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "posyandu_pagi", mood: { ...PAGI },
  camera: { pos: cam, look, fov: 46, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook surat kuasa", "L1 Hendra grip surat kuasa disodorkan point mirror ke Emak sit_chair, framing dekat. Nol tulisan.", "hendra", POS.hendra, [0.15, 1.6, 5.4], [0.1, 0.95, 0.5]),
  beat(2, "Celah buku enam tahun", "L2 Bu Wati celah kepercayaan membuka buku posyandu nama pengantar sama.", "bu_wati", POS.bu_wati, [-1.6, 1.5, 3.2], [-1.6, 1.35, -0.2]),
  beat(3, "Tensi bagus", "L3 Bu Wati catat tensi buku support meja, yang antar tetap Laras.", "bu_wati", POS.bu_wati, [-1.1, 1.45, 3.4], [-1.3, 1.1, 0.2]),
  beat(4, "Emak tidak pikun", "L4 Bu Wati saksi kesadaran Emak, Emak sit_chair manset tensi.", "bu_wati", POS.bu_wati, [-1.5, 1.4, 4.4], [-1.05, 1.0, 0.1]),
  beat(5, "Obat masih ada", "L5 Laras tas Emak grip rutin perawatan terlihat.", "laras", POS.laras, [-1.75, 1.5, 3.6], [-1.75, 1.3, 0.75]),
  beat(6, "Celah izin adik", "L6 Hendra celah tantangan cap jempol ibu sendiri masa izin adik.", "hendra", POS.hendra, [1.05, 1.55, 3.4], [1.05, 1.45, 0.2]),
  beat(7, "Emak belum bilang mau", "L7 Laras sisi kursi Emak tidak merebut surat di meja.", "laras", POS.laras, [-1.2, 1.5, 3.8], [-1.4, 1.15, 0.5]),
  beat(8, "Ibumu tiga kali", "L8 Bu Wati pengingat hadits ibu tiga kali lembut, macro surat kosong.", "bu_wati", POS.bu_wati, [-1.1, 1.5, 3.2], [-1.6, 1.35, -0.2]),
  beat(9, "Pak RT saksinya", "L9 Hendra panggil Pak RT otoritas untuk menekan cap.", "hendra", POS.hendra, [1.5, 1.55, 3.6], [1.2, 1.3, 0.3]),
  beat(10, "Saksi kalau mau", "L10 reversal Pak RT menolak saksi tanda tangan paksa groundY ujung meja.", "pak_rt", POS.pak_rt, [2.0, 1.55, 3.6], [2.0, 1.45, 0.75]),
  beat(11, "Bukan stempel", "L11 Laras bela martabat Emak, macro buku+bantalan cap.", "laras", POS.laras, [-1.3, 1.5, 3.6], [-1.75, 1.3, 0.75]),
  beat(12, "Cap di buku", "L12 komedi Emak cap jempol bangga di buku Bu Wati bukan surat.", "emak", POS.emak, [-0.75, 1.3, 3.0], [-0.75, 1.05, 0.2]),
  beat(13, "Suratnya di sebelah", "L13 Hendra frustrasi grip surat kuasa menunjuk sebelah buku.", "hendra", POS.hendra, [1.05, 1.55, 3.5], [1.05, 1.4, 0.2]),
  beat(14, "Yang itu tidak", "L14 Emak jernih singkat menolak surat, jempol bertinta terangkat.", "emak", POS.emak, [-0.3, 1.3, 3.0], [-0.75, 1.05, 0.2]),
  beat(15, "Celah Pak RT", "L15 Pak RT pengumuman celah Emak mau atau tidak ke penonton.", "pak_rt", POS.pak_rt, [1.6, 1.55, 3.8], [1.7, 1.35, 0.6]),
  beat(16, "Kardus kelima", "L16 narator fakta kardus kelima ditutup surat belum ditandatangani; reaction two-shot Pak RT+Hendra grip surat + kardus tepi frame, bukan insert kosong.", "narrator", POS.pak_rt, [2.0, 1.5, 5.7], [2.0, 0.95, 1.1]),
  beat(17, "Besok apa menahan", "L17 Laras dilema midpoint diam Emak menahan hari ini saja.", "laras", POS.laras, [-1.75, 1.5, 3.5], [-1.75, 1.3, 0.75]),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Cap Jempol yang Ditolak",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "posyandu_lansia_rumah_kader",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "pagi_terang",
    contextualStructures: [
      "Posyandu muka terbuka dinding plester slab-cells lubang pintu+jendela riil, atap genteng",
      "Meja posyandu topY 0,75 buku+surat+bantalan+tensimeter support terpisah, kursi Emak sit_chair 0,45",
      "Timbangan berdiri tepi barat, kardus kelima stack tepi timur, tiang x+-3,1, sandal Mint biru",
      "Pagi light: matahari dari atas-depan sunEl 42, beam cone terbuka muka terbuka ke lantai opacity 0,10",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k HDRI Poly Haven CC0 (preloadAssetPack hdris day)"],
    newAssetsAdded: [
      "Buku posyandu bertekstur halaman nama Laras + surat kuasa kotak cap kosong support meja 0,75",
      "Bantalan cap tinta + tensimeter gauge/manset + timbangan dial support terdaftar",
      "Buku+pena/tas/surat/jempol bertinta HeldProp custom2d grip wrist",
    ],
    surpriseDevices: ["cap_jempol_di_buku_comedy", "pak_rt_refuses_forced_witness", "kardus_kelima_cliffhanger"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "emak", fromState: "diam_ditimbang", toState: "menolak_jernih", triggerBeatId: 14 },
    { actorId: "pak_rt", fromState: "dipanggil_saksi", toState: "menolak_saksi_paksa", triggerBeatId: 10 },
  ],
  propTimelines: [
    { propId: "buku_posyandu", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "surat_kuasa", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kardus_kelima", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
