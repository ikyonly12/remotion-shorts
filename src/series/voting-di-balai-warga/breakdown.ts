// breakdown.ts Ep8 balai pagi — lighting_intent front tiap beat
// (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const PAGI = { timeOfDay: "morning", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "balai_pagi",
    name: "Balai Warga — Pagi, Voting Keluarga Laras Kalah",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 2] },
    worldClockTime: "08:30",
    surfaces: [
      { id: "lantai_balai", kind: "ground", topY: 0, xMin: -3.6, xMax: 3.6, zMin: -1.6, zMax: 1.8 },
      { id: "halaman_balai", kind: "ground", topY: 0, xMin: -5, xMax: 5, zMin: 1.8, zMax: 6 },
      { id: "luar_balai", kind: "ground", topY: 0, xMin: -5, xMax: 5, zMin: -3.4, zMax: -1.6 },
    ],
    heroProps: [
      { id: "surat_kuasa", role: "hero", kind: "prop", x: POS.hendra[0], y: 1.0, z: POS.hendra[2], radius: 0.05, height: 0.3, explicitColor: "#f4ecd8", shots: "always" },
      { id: "buku_posyandu", role: "hero", kind: "prop", x: POS.buku[0], y: 0.72, z: POS.buku[2], radius: 0.03, height: 0.24, explicitColor: "#2e6a4a", support: { relation: "on-top-of", targetId: "meja_balai_voting" }, shots: "20..25" },
      { id: "rantang", role: "hero", kind: "prop", x: POS.rantang[0], y: 0.72, z: POS.rantang[2], radius: 0.1, height: 0.18, explicitColor: "#2e6a4a", support: { relation: "on-top-of", targetId: "meja_balai_voting" }, shots: "1..22" },
      { id: "meja_balai_voting", role: "hero", kind: "prop", x: POS.meja[0], y: 0, z: POS.meja[2], radius: 0.45, height: 0.72, explicitColor: "#7a5a3a", shots: "always" },
      { id: "kursi_laras", role: "hero", kind: "prop", x: POS.laras[0], y: 0, z: POS.laras[2], radius: 0.25, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "kursi_bibi", role: "hero", kind: "prop", x: POS.bibi[0], y: 0, z: POS.bibi[2], radius: 0.25, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "kursi_nadia", role: "hero", kind: "prop", x: POS.nadia[0], y: 0, z: POS.nadia[2], radius: 0.25, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "kardus_kedelapan", role: "hero", kind: "prop", x: POS.kardus[0], y: 0, z: POS.kardus[2], radius: 0.4, height: 1.35, explicitColor: "#b98d5a", shots: "always" },
      { id: "tikar_gulung", role: "hero", kind: "prop", x: -3.2, y: 0, z: -0.75, radius: 0.12, height: 0.18, explicitColor: "#c8a86a", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: -2.26, y: 0, z: 1.15, radius: 0.16, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
    ],
    ambientProps: [
      { id: "semak_luar_balai", role: "ambient", kind: "plant", x: 0, y: 0, z: -2.5, radius: 0.8, height: 1.3, explicitColor: "#3f7a3a" },
      { id: "papan_balai_polos", role: "ambient", kind: "prop", x: 0.6, y: 2.2, z: -1.5, radius: 0.5, height: 0.5, explicitColor: "#8a6238" },
      { id: "bendera_kain", role: "ambient", kind: "prop", x: 0, y: 2.62, z: 1.78, radius: 0.08, height: 0.3, explicitColor: "#c0392b" },
      { id: "tiang_balai", role: "ambient", kind: "prop", x: 3.4, y: 0, z: 1.8, radius: 0.08, height: 2.8, explicitColor: "#7a5a3a" },
      { id: "plafon_balai", role: "ambient", kind: "prop", x: 0, y: 3.1, z: 0, radius: 0.08, height: 0.12, explicitColor: "#e8e0cc" },
    ],
    baseMaterialPalette: [
      { id: "plester_balai", albedoHex: "#e8e2cc", roughness: 0.9 },
      { id: "buku_hijau", albedoHex: "#2e6a4a", roughness: 0.9 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
      { id: "genteng", albedoHex: "#a85c40", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Crowd arc sit_chair seat 0,45 kaki lantai jarak >=1,05 — jangan mode sit lesehan di kursi balai, jangan bertumpuk.",
      "Lesehan tikar tidak dicampur kursi balai: tikar tergulung tepi barat tidak diduduki.",
      "Buku grip Bu Wati lalu support meja 0,72; rantang support meja lalu grip Bibi — footprint tidak bertumpuk.",
      "Kardus kedelapan stack tepi timur luar disc + corridor wajah; tiang x+-3,4 luar corridor.",
      "Dinding belakang lubang jendela riil slab-cells muka terbuka — jangan tempelan.",
    ],
    hazardCorridors: [{ id: "jalan_depan", axis: "z", centerCoord: 7.5, halfWidth: 0.4 }],
  },
  {
    id: "rumah_pagi",
    name: "Depan Rumah Emak — Pagi, Kardus Kedelapan Kursi Kosong",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [30, 0, 2] },
    worldClockTime: "09:00",
    surfaces: [
      { id: "halaman_rumah", kind: "ground", topY: 0, xMin: -5, xMax: 5, zMin: -1.6, zMax: 6 },
    ],
    heroProps: [
      { id: "kursi_teras_emak", role: "hero", kind: "prop", x: POS.kursi_teras[0], y: 0, z: POS.kursi_teras[2], radius: 0.25, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "kardus_kedelapan_rumah", role: "hero", kind: "prop", x: POS.kardus_rumah[0], y: 0, z: POS.kardus_rumah[2], radius: 0.4, height: 1.35, explicitColor: "#b98d5a", shots: "always" },
    ],
    ambientProps: [
      { id: "pot_rumah_1", role: "ambient", kind: "plant", x: -2.9, y: 0, z: -0.05, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
    ],
    baseMaterialPalette: [
      { id: "plester_rumah", albedoHex: "#e2d8c0", roughness: 0.9 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Laras berdiri groundY depan rumah, kursi teras Emak kosong seat 0,45, kardus8 tepi halaman luar corridor.",
    ],
    hazardCorridors: [{ id: "jalan_rumah", axis: "z", centerCoord: 7.5, halfWidth: 0.4 }],
  },
];

// Deklarasi atap (spec qa_interior_roof builder E): plafon balai
// mesh plafon_balai world.ts box 7,2x0,12x3,4 @ (0,3,1,0);
// rumah_pagi eksterior atap slope mesh atap_rumah.
export const ROOF_DECLARATION = [
  { locationId: "balai_pagi", kind: "interior", wallTopY: 3.0,
    footprint: { xMin: -3.6, xMax: 3.6, zMin: -1.6, zMax: 1.8 },
    covers: [
      { id: "plafon_balai", min: [-3.6, 3.04, -1.7], max: [3.6, 3.16, 1.7] },
      { id: "atap_balai", min: [-3.9, 3.15, -2.0], max: [3.9, 4.45, 1.8] },
    ],
    openFace: { side: "south", reason: "kamera muka terbuka balai; plafon tetap ada, ray wide nol bocor langit" } },
  { locationId: "rumah_pagi", kind: "exterior", wallTopY: 3.0,
    footprint: { xMin: -3.6, xMax: 3.6, zMin: -1.6, zMax: 1.8 },
    covers: [{ id: "atap_rumah", min: [-3.7, 3.0, -1.6], max: [3.7, 4.2, 1.2] }],
    openFace: { side: "south", reason: "eksterior depan rumah, atap slope terlihat" } },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
  locationId = "balai_pagi",
): StoryBeat => ({
  id, label, locationId, mood: { ...PAGI },
  camera: { pos: cam, look, fov: 46, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  ...(locationId === "rumah_pagi" && id === 15 ? { transition: "dissolve" } : {}),
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook voting", "L1 Hendra berdiri buka voting, Laras duduk sendirian, arc keluarga belakang. Nol tulisan.", "hendra", POS.hendra, [0.1, 1.7, 6.1], [0.1, 0.95, 0.1]),
  beat(2, "Celah Pak RT", "L2 Pak RT celah pengumuman suara terbanyak atau paling tua berdiri ujung arc.", "pak_rt", POS.pak_rt, [2.35, 1.55, 3.4], [2.35, 1.45, -0.15]),
  beat(3, "Bibi setuju jual", "L3 Bibi sit_chair arc mewakili keluarga setuju jual anak sulung tanggung jawab.", "bibi", POS.bibi, [-0.75, 1.3, 3.2], [-0.75, 1.08, -0.85]),
  beat(4, "Emak tidak diajak", "L4 Laras sit_chair sendirian Emak tidak ada kenapa tidak diajak bicara.", "laras", POS.laras, [-1.9, 1.3, 3.2], [-1.9, 1.08, 0.25]),
  beat(5, "Demi Emak", "L5 Hendra memakai demi Emak keputusan buat kebaikan Emak surat grip.", "hendra", POS.hendra, [0.25, 1.55, 3.8], [0.25, 1.45, 0.95]),
  beat(6, "Celah keluarga sepakat", "L6 Hendra celah tantangan keluarga sepakat adik saja belum.", "hendra", POS.hendra, [0.8, 1.6, 4.2], [0.25, 1.4, 0.95]),
  beat(7, "Enam tahun antar", "L7 Laras fakta enam tahun antar Emak posyandu itu aku bukan orang lain.", "laras", POS.laras, [-1.4, 1.3, 3.4], [-1.9, 1.08, 0.25]),
  beat(8, "Kalah suara", "L8 Laras kalah suara tidak apa-apa tapi Emak belum ditanya tetap sopan.", "laras", POS.laras, [-2.4, 1.35, 3.6], [-1.9, 1.08, 0.25]),
  beat(9, "Pengosongan diumumkan", "L9 Hendra umumkan malam Nisfu Syaban rumah dikosongkan keputusan keluarga.", "hendra", POS.hendra, [0.25, 1.55, 3.6], [0.25, 1.45, 0.95]),
  beat(10, "Bu Wati terlambat", "L10 Bu Wati datang ambang buku posyandu grip lihat dulu baru voting tidak dilihat.", "bu_wati", POS.bu_wati, [-2.65, 1.5, 4.0], [-2.65, 1.35, 1.35]),
  beat(11, "Kardus kedelapan", "L11 Hendra kardus kedelapan sudah ditutup tinggal satu lagi macro kardus tepi.", "hendra", POS.hendra, [0.9, 1.5, 4.2], [0.45, 1.25, 1.1]),
  beat(12, "Rantang pemenang", "L12 komedi Bibi berdiri rantang grip buat yang menang voting bingung ke siapa.", "bibi", [POS.bibi[0], 0, 0.05], [-0.75, 1.45, 3.6], [-0.75, 1.3, 0.05]),
  beat(13, "Buku tidak dilihat", "L13 Bu Wati buku support meja tidak dilihat hari ini besok warga lihat rumah.", "bu_wati", POS.bu_wati, [-2.2, 1.5, 4.0], [-2.65, 1.35, 1.35]),
  beat(14, "Buat Emak saja", "L14 Laras terima rantang sopan buat Emak saja terima kasih kalah bermartabat.", "laras", POS.laras, [-1.9, 1.3, 3.2], [-1.9, 1.08, 0.25]),
  beat(15, "Enam hari lagi", "L15 narator celah orientasi enam hari lagi kardus kedelapan ditutup Laras berdiri rumah.", "narrator", [29.4, 0, 0.9], [30.1, 1.75, 7.0], [30.3, 0.95, 0.6], "rumah_pagi"),
  beat(16, "Dilema Laras", "L16 Laras celah dilema keluargamu voting rumah ibumu diajak atau tidak.", "laras", [29.4, 0, 0.9], [29.4, 1.5, 3.6], [29.4, 1.35, 0.9], "rumah_pagi"),
  beat(17, "Kursi kosong", "L17 narator fakta kursi teras Emak kosong rumahnya masih berdiri freeze wide.", "narrator", [30.3, 0, 0.6], [30.0, 1.8, 7.4], [30.3, 0.9, 0.6], "rumah_pagi"),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Voting di Balai Warga",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "balai_warga_muka_terbuka",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "pagi_terang",
    contextualStructures: [
      "Balai warga muka terbuka dinding plester slab-cells lubang jendela riil, atap genteng, tiang x+-3,4",
      "Kursi balai arc sit_chair seat 0,45 crowd keluarga, meja balai topY 0,72 buku+rantang support, tikar tergulung",
      "Kardus kedelapan stack tepi timur, papan polos tanpa tulisan, bendera kain, sandal Mint biru",
      "Depan rumah Emak dissolve: kursi teras kosong, kardus8 tepi halaman, dinding slab pintu+jendela riil",
      "Pagi light: matahari atas-depan sunEl 42, beam cone terbuka muka terbuka ke lantai opacity 0,10",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k HDRI Poly Haven CC0 (preloadAssetPack hdris day)"],
    newAssetsAdded: [
      "Rantang susun enamel support meja lalu grip Bibi/Laras custom2d",
      "Buku posyandu grip Bu Wati lalu support meja halaman nama Laras",
      "Crowd arc kursi balai sit_chair terdaftar relasi jarak >=1,05",
    ],
    surpriseDevices: ["voting_kalah_telak", "buku_tidak_dilihat", "rantang_pemenang_comedy", "kardus_kedelapan_cliffhanger"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "laras", fromState: "duduk_sendirian", toState: "kalah_bermartabat", triggerBeatId: 14 },
    { actorId: "bu_wati", fromState: "datang_terlambat", toState: "buku_tidak_dilihat", triggerBeatId: 13 },
  ],
  propTimelines: [
    { propId: "buku_posyandu", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "rantang", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kardus_kedelapan", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
