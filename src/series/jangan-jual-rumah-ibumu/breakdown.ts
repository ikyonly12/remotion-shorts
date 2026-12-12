// breakdown.ts Ep10 halaman malam Nisfu Sya'ban — lighting_intent
// front tiap beat (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const MALAM = { timeOfDay: "night", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "halaman_nisfu_syaban",
    name: "Halaman Rumah Emak — Malam Nisfu Sya'ban, Megengan Kecil Finale",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -6] },
    worldClockTime: "19:45",
    surfaces: [
      { id: "tanah_halaman", kind: "ground", topY: 0, xMin: -4.2, xMax: 4.2, zMin: -2.2, zMax: 3.4 },
      { id: "tikar_megengan", kind: "ground", topY: 0.02, xMin: -2.45, xMax: 2.45, zMin: -0.8, zMax: 1.9 },
    ],
    heroProps: [
      { id: "kursi_emak", role: "hero", kind: "prop", x: POS.emak[0], y: 0, z: POS.emak[2], radius: 0.08, height: 0.95, explicitColor: "#7a5426", shots: "always" },
      { id: "meja_kecil", role: "hero", kind: "prop", x: POS.meja[0], y: 0, z: POS.meja[2], radius: 0.08, height: 0.58, explicitColor: "#7a5a3a", shots: "always" },
      { id: "kardus_terakhir", role: "hero", kind: "prop", x: POS.kardus[0], y: 0, z: POS.kardus[2], radius: 0.08, height: 0.45, explicitColor: "#a87e4e", shots: "always" },
      { id: "lemari", role: "hero", kind: "prop", x: POS.lemari[0], y: 0, z: POS.lemari[2], radius: 0.1, height: 1.9, explicitColor: "#6a4a2c", shots: "always" },
      { id: "tongkat_emak_sandar", role: "hero", kind: "prop", x: 0.48, y: 0, z: -0.86, radius: 0.03, height: 0.98, explicitColor: "#7a5426", shots: "always" },
    ],
    ambientProps: [
      { id: "tikar_megengan", role: "ambient", kind: "prop", x: POS.tikar[0], y: 0, z: POS.tikar[2], radius: 0.05, height: 0.02, explicitColor: "#c8a86a" },
      { id: "buku_posyandu", role: "ambient", kind: "prop", x: POS.buku[0], y: 0.58, z: POS.buku[2], radius: 0.05, height: 0.04, explicitColor: "#2e5a4a" },
      { id: "surat_kuasa", role: "ambient", kind: "prop", x: POS.surat[0], y: 0.58, z: POS.surat[2], radius: 0.05, height: 0.02, explicitColor: "#f6f0e0" },
      { id: "mukena_emak", role: "ambient", kind: "prop", x: 0.3, y: 0.62, z: 0.1, radius: 0.05, height: 0.1, explicitColor: "#f2ead8" },
      { id: "gelas_teh_tikar", role: "ambient", kind: "prop", x: 0.35, y: 0.02, z: 1.0, radius: 0.03, height: 0.12, explicitColor: "#c88a4a" },
      { id: "sandal_mint", role: "ambient", kind: "prop", x: POS.sandal[0], y: 0.02, z: POS.sandal[2], radius: 0.05, height: 0.035, explicitColor: "#1c5fa8" },
      { id: "lampu_teras", role: "ambient", kind: "prop", x: -2.2, y: 2.55, z: -2.0, radius: 0.09, height: 0.18, explicitColor: "#ffb45c" },
      { id: "lampu_gantung_halaman", role: "ambient", kind: "prop", x: 0, y: 2.9, z: 0.55, radius: 0.09, height: 0.18, explicitColor: "#ff9a3c" },
      { id: "saklar_lampu_teras", role: "ambient", kind: "prop", x: POS.saklar[0], y: 1.3, z: POS.saklar[2], radius: 0.06, height: 0.16, explicitColor: "#e8e0cc" },
      { id: "pot_tanaman", role: "ambient", kind: "prop", x: -3.3, y: 0, z: 0.6, radius: 0.2, height: 0.7, explicitColor: "#a85c40" },
      { id: "keranjang_megengan", role: "ambient", kind: "prop", x: 3.25, y: 0, z: 0.35, radius: 0.24, height: 0.36, explicitColor: "#c8a86a" },
      { id: "papan_ayat", role: "ambient", kind: "prop", x: POS.ayat[0], y: 1.85, z: POS.ayat[2], radius: 0.55, height: 0.55, explicitColor: "#20382e" },
    ],
    baseMaterialPalette: [
      { id: "plester_fasad", albedoHex: "#cbb894", roughness: 0.9 },
      { id: "tikar_anyaman", albedoHex: "#c8a86a", roughness: 0.95 },
      { id: "tanah_halaman", albedoHex: "#5d4a36", roughness: 0.98 },
      { id: "kardus", albedoHex: "#a87e4e", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Emak sit_chair kursi tengah seat 0,45 kaki lantai tanah — satu-satunya kursi, jangan mode sit lesehan di kursi.",
      "Warga/keluarga lesehan tikar topY 0,02 arc jarak >=0,75 — jangan campur bangku, jangan aktor dup, tepi tikar >=0,35.",
      "Buku posyandu + surat kuasa support meja kecil 0,58 sisi berlawanan tidak bertumpuk; surat grip Hendra sebelum insert.",
      "Kardus terakhir tanah depan Emak dibuka Emak, mukena grip pangkuan lalu support rak lemari 1,05 — jangan melayang/tembus tepi kardus.",
      "Lampu teras + gantung dari atas sodium-vapor wajah Emak front tidak backlit; ayat insert setelah konflik tahan 3-5 dtk.",
      "Teh/gelas support tikar 0,02 + meja 0,58; tongkat tip tanah sandar kursi; sandal Mint bawah kursi support tikar.",
    ],
    hazardCorridors: [{ id: "jalan_depan", axis: "z", centerCoord: 6, halfWidth: 0.4 }],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "halaman_nisfu_syaban", mood: { ...MALAM },
  camera: { pos: cam, look, fov: 46, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook surat kuasa", "L1 Hendra berdiri seberang tikar megengan surat kuasa grip, Emak sit_chair kursi tengah, warga lesehan arc. Nol tulisan.", "hendra", POS.hendra, [2.0, 1.7, 5.2], [1.9, 1.0, 0.9]),
  beat(2, "Malam kesepuluh", "L2 narator celah orientasi semua datang kardus terakhir belum ditutup wide arc.", "narrator", POS.kardus, [-0.6, 2.1, 6.8], [0, 0.85, 0.2]),
  beat(3, "Bukan sulung bungsu", "L3 Pak RT pengumuman celah yang bicara bukan sulung bukan bungsu melindungi Emak.", "pak_rt", POS.pakRt, [-2.55, 1.55, 4.2], [-2.55, 1.35, 1.35]),
  beat(4, "Buku posyandu", "L4 Bu Wati insert buku support meja kecil nama pengantar Laras enam tahun surat sisi berlawanan.", "bu_wati", POS.buWati, [-1.75, 1.35, 3.2], [-1.75, 0.85, 0.8]),
  beat(5, "Rumah siap Ramadan", "L5 Laras lesehan bukti atap ditambal pegangan kamar mandi ibu-ibu jaga tarawih.", "laras", POS.laras, [-0.85, 1.4, 2.6], [-0.85, 0.95, -0.35]),
  beat(6, "Di kota lebih aman", "L6 Hendra alasan terakhir retak sudah bayar uang muka surat grip.", "hendra", POS.hendra, [2.55, 1.55, 4.2], [2.55, 1.35, 1.35]),
  beat(7, "Rumah ini rumahku", "L7 Emak whisper jernih sit_chair mukena pangkuan mau puasa di sini Laras menemani.", "emak", POS.emak, [0, 1.45, 2.4], [0, 1.2, -0.35]),
  beat(8, "Jangan jual rumah ibumu", "L8 kalimat finale Emak tanpa membentak selagi ibumu masih duduk di terasnya.", "emak", POS.emak, [0.5, 1.45, 2.4], [0, 1.2, -0.35]),
  beat(9, "Pembeli mundur", "L9 pembeli lesehan mundur uang muka tidak kembali dua kali lipat.", "pembeli", POS.pembeli, [1.75, 1.4, 3.4], [1.75, 0.95, 0.55]),
  beat(10, "Saya pamit Bu", "L10 pembeli sopan pamit kabari kalau memang dijual.", "pembeli", POS.pembeli, [1.4, 1.4, 3.4], [1.75, 0.95, 0.55]),
  beat(11, "Uang muka terpakai", "L11 Hendra mengaku uang muka terpakai DP rumahnya maaf Mak maaf Ras.", "hendra", POS.hendra, [2.2, 1.55, 4.0], [2.55, 1.35, 1.35]),
  beat(12, "Tabungan permakku", "L12 Laras menawarkan tabungan permak kecilnya kembalikan uang muka.", "laras", POS.laras, [-0.5, 1.4, 2.6], [-0.85, 0.95, -0.35]),
  beat(13, "Separuh saja", "L13 Hendra menerima separuh pinjaman adikku pertama kali.", "hendra", POS.hendra, [2.55, 1.55, 4.2], [2.55, 1.35, 1.35]),
  beat(14, "Tidak ada penjualan", "L14 Pak RT mengumumkan hasil tidak ada penjualan tidak ada pengosongan sebelum Emak meminta.", "pak_rt", POS.pakRt, [-2.2, 1.55, 4.2], [-2.55, 1.35, 1.35]),
  beat(15, "Puasa di mana", "L15 celah Laras dilema penutup berdiri saklar orang tuamu puasa di mana sudah ditanya mau di mana.", "laras", POS.larasSaklar, [-1.5, 1.55, 1.6], [-1.85, 1.3, -1.65]),
  beat(16, "Sandal bawah kursi", "L16 komedi Emak sandal Mint bawah kursi dari kemarin biar Hendra tidak pulang cepat-cepat, Hendra lesehan.", "emak", POS.emak, [0.5, 1.45, 2.4], [0, 1.2, -0.35]),
  beat(17, "Kardus dibuka Emak", "L17 narator fakta kardus terakhir dibuka Emak sendiri mukena kembali lemari ayat insert setelah konflik.", "narrator", POS.kardus, [0.9, 1.55, 3.7], [0, 0.85, -0.2]),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Jangan Jual Rumah Ibumu",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "halaman_rumah_kampung_malam_nisfu_syaban_megengan",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "malam_nisfu_sodium",
    contextualStructures: [
      "Fasad rumah slab-cells lubang pintu+jendela riil, atap genteng, teras lampu atas, tiang tepi x+-3,4",
      "Tikar megengan 4,9x2,7 arc lesehan, kursi Emak tengah sit_chair, meja kecil buku+surat, kardus terakhir depan Emak",
      "Lemari teras timur mukena support rak, tongkat sandar kursi, sandal Mint bawah kursi, gelas teh tikar+meja, papan ayat insert",
      "Malam Nisfu Sya'ban sodium-vapor lampu teras+gantung halaman dari atas wajah Emak front, shake 0",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k HDRI Poly Haven CC0 (preloadAssetPack hdris day)"],
    newAssetsAdded: [
      "Tikar megengan anyaman bertekstur arc lesehan 6 + kursi Emak sit_chair tengah halaman",
      "Buku posyandu insert halaman nama Laras + surat kuasa belum ditandatangani support meja kecil",
      "Kardus terakhir terbuka mukena+sajadah grip lalu lemari, papan ayat QS Al-Isra 23 insert, gelas teh tikar+meja",
    ],
    surpriseDevices: ["emak_bicara_sekali_finale", "pembeli_mundur_sendiri", "sandal_bawah_kursi_komedi"],
    signStylesUsed: ["papan_ayat_kaligrafi_insert"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "emak", fromState: "diam_sengaja", toState: "bicara_jernih", triggerBeatId: 7 },
    { actorId: "hendra", fromState: "memaksa_jual", toState: "mengaku_menerima", triggerBeatId: 13 },
    { actorId: "laras", fromState: "menahan_sendiri", toState: "ditopang_warga", triggerBeatId: 14 },
  ],
  propTimelines: [
    { propId: "tikar_megengan", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kardus_terakhir", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "buku_posyandu", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
