// breakdown.ts Ep9 gang sore — lighting_intent front tiap beat
// (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const SORE = { timeOfDay: "golden", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "gang_sore",
    name: "Gang Depan Rumah + Teras Rumah Emak — Sore, Atap Ditambal Mesin Diangkut",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 4] },
    worldClockTime: "16:30",
    surfaces: [
      { id: "lantai_teras", kind: "terrace", topY: 0, xMin: -3.4, xMax: 3.4, zMin: 1.4, zMax: 3.2 },
      { id: "gang", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: 3.2, zMax: 9 },
      { id: "lantai_dalam", kind: "ground", topY: 0, xMin: -3.4, xMax: 3.4, zMin: -1.6, zMax: 1.4 },
      { id: "lantai_kamar_mandi", kind: "ground", topY: 0, xMin: -5.2, xMax: -3.4, zMin: 1.4, zMax: 2.6 },
    ],
    heroProps: [
      { id: "mesin_jahit", role: "hero", kind: "prop", x: POS.mesin[0], y: 0.72, z: POS.mesin[2], radius: 0.28, height: 0.3, explicitColor: "#3a3f46", support: { relation: "on-top-of", targetId: "meja_teras_mesin" }, shots: "always" },
      { id: "meja_teras_mesin", role: "hero", kind: "prop", x: POS.meja[0], y: 0, z: POS.meja[2], radius: 0.55, height: 0.72, explicitColor: "#7a5a3a", shots: "always" },
      { id: "kursi_emak", role: "hero", kind: "prop", x: POS.emak_kursi[0], y: 0, z: POS.emak_kursi[2], radius: 0.4, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "kardus_kesembilan", role: "hero", kind: "prop", x: POS.kardus[0], y: 0, z: POS.kardus[2], radius: 0.4, height: 1.35, explicitColor: "#b98d5a", shots: "always" },
      { id: "tangga_bambu", role: "hero", kind: "prop", x: POS.tangga[0], y: 0, z: POS.tangga[2], radius: 0.2, height: 2.55, explicitColor: "#c8a86a", shots: "always" },
      { id: "pegangan_bambu", role: "hero", kind: "prop", x: -4.98, y: 0.89, z: 2.0, radius: 0.3, height: 0.08, explicitColor: "#c8a86a", shots: "always" },
      { id: "tongkat_emak", role: "hero", kind: "prop", x: POS.emak_ambang[0], y: 0, z: POS.emak_ambang[2], radius: 0.08, height: 0.95, explicitColor: "#7a5426", shots: "always" },
      { id: "nampan_gorengan", role: "hero", kind: "prop", x: POS.laras_nampan[0], y: 1.0, z: POS.laras_nampan[2], radius: 0.25, height: 0.1, explicitColor: "#d89a42", shots: "always" },
      { id: "gorengan_nadia", role: "hero", kind: "prop", x: POS.nadia[0], y: 0.9, z: POS.nadia[2], radius: 0.06, height: 0.08, explicitColor: "#d89a42", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: 1.44, y: 0, z: 3.5, radius: 0.16, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
    ],
    ambientProps: [
      { id: "pohon_pisang", role: "ambient", kind: "plant", x: -5.0, y: 0, z: 5.6, radius: 0.9, height: 3.2, explicitColor: "#3f7a3a" },
      { id: "pagar_bambu", role: "ambient", kind: "prop", x: -2.2, y: 0, z: 7.9, radius: 2.2, height: 1.0, explicitColor: "#c8a86a" },
      { id: "tiang_gang", role: "ambient", kind: "prop", x: -3.6, y: 0, z: 5.5, radius: 0.1, height: 5.2, explicitColor: "#6a5a4a" },
      { id: "ember_kamar_mandi", role: "ambient", kind: "prop", x: -4.6, y: 0, z: 2.2, radius: 0.19, height: 0.34, explicitColor: "#3a6a8a" },
      { id: "pot_bunga_1", role: "ambient", kind: "plant", x: -2.9, y: 0, z: 3.6, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_bunga_2", role: "ambient", kind: "plant", x: -2.35, y: 0, z: 3.6, radius: 0.16, height: 0.6, explicitColor: "#3f7d33" },
      { id: "sapu_lidi", role: "ambient", kind: "prop", x: 3.3, y: 0, z: 3.6, radius: 0.12, height: 1.1, explicitColor: "#a8824a" },
    ],
    baseMaterialPalette: [
      { id: "plester_rumah", albedoHex: "#e8dcc4", roughness: 0.9 },
      { id: "mesin_besi", albedoHex: "#3a3f46", roughness: 0.45 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
      { id: "genteng_baru", albedoHex: "#c46a42", roughness: 0.8 },
      { id: "bambu", albedoHex: "#c8a86a", roughness: 0.75 },
    ],
    hazardWatchlist: [
      "Warga atap crouch support genteng topY 3,77 — kaki di genteng, jangan melayang/tembus atap.",
      "Tangga kaki z2,0 = 0,60 dari dinding, ujung di bawah lisplang — jangan tembus atap/aktor.",
      "Mesin jahit support meja topY 0,72 footprint dalam meja, grip Hendra sisi mesin — jangan tembus badan Laras.",
      "Pegangan bambu mount dinding kamar mandi annex muka terbuka.",
      "Kardus 9 tepi timur gang, tiang gang x-3,6 luar corridor wajah.",
      "Emak sit_chair seat 0,45 lalu berdiri ambang tongkat tip lantai via dissolve.",
    ],
    hazardCorridors: [{ id: "jalan_depan", axis: "z", centerCoord: 9.5, halfWidth: 0.4 }],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "gang_sore", mood: { ...SORE },
  camera: { pos: cam, look, fov: 50, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook mesin diangkut", "L1 Hendra angkut mesin jahit Laras ke meja teras depan warga penambal atap. Nol tulisan.", "hendra", POS.hendra, [2.1, 1.9, 7.8], [0.7, 1.1, 2.7]),
  beat(2, "Celah orientasi", "L2 narator hari kesembilan atap baru kardus sembilan, wide gang tangga warga.", "narrator", POS.tangga, [-2.4, 2.2, 8.4], [0.6, 1.6, 2.2]),
  beat(3, "Bukan warisan", "L3 Laras halangi mesinnya jarak aman tangan kontak meja.", "laras", POS.laras, [0, 1.5, 5.8], [0, 1.35, 3.25]),
  beat(4, "Besok tetap kosong", "L4 Hendra panik rumah hidup lagi, warga atap latar.", "hendra", POS.hendra, [0.95, 1.55, 5.9], [0.95, 1.45, 3.25]),
  beat(5, "Pegangan bambu", "L5 Bu Wati pegangan bambu kamar mandi terpasang Emak aman.", "bu_wati", POS.bu_wati, [-1.75, 1.5, 6.4], [-1.75, 1.35, 4.0]),
  beat(6, "Atap selesai", "L6 warga atap selesai hujan Emak tidak pakai ember lagi.", "warga", POS.warga_kiri, [0.6, 1.6, 6.2], [2.2, 1.3, 2.2]),
  beat(7, "Puasa Syaban", "L7 Laras puasa Syaban semampunya nampan gorengan grip dua tangan.", "laras", POS.laras_nampan, [-0.6, 1.5, 6.2], [-0.6, 1.2, 3.7]),
  beat(8, "Emak siapkan buka", "L8 Emak sit_chair mukena pangkuan siapkan buka buat yang puasa.", "emak", POS.emak_kursi, [-1.9, 1.3, 5.2], [-1.9, 1.0, 2.3]),
  beat(9, "Gorengan terakhir", "L9 warga berebut gorengan terakhir buat yang di atap komedi.", "warga", POS.warga_kanan, [0.6, 1.6, 6.2], [2.2, 1.3, 2.2]),
  beat(10, "Selipkan kantong", "L10 Nadia gorengan grip selipkan kantong ayah tidak ditawari.", "nadia", POS.nadia, [1.75, 1.45, 5.7], [1.75, 1.25, 3.25]),
  beat(11, "Emak senyum", "L11 Nadia Emak senyum lihat atap baru ayah lihat tidak.", "nadia", POS.nadia, [0.7, 1.6, 6.6], [1.1, 1.05, 3.0]),
  beat(12, "Celah dilema", "L12 Laras mesin mau dijual sampai mana kamu diam celah moral.", "laras", POS.laras, [0, 1.5, 5.6], [0, 1.35, 3.25]),
  beat(13, "Ke rumah Emak", "L13 Laras besok semua ke rumah Emak bukan balai.", "laras", POS.laras, [-2.4, 2.2, 8.4], [0.6, 1.6, 2.2]),
  beat(14, "Surat kuasa pembeli", "L14 Hendra besok malam bawa surat kuasa dan pembeli selesai.", "hendra", POS.hendra, [0.95, 1.55, 5.9], [0.95, 1.45, 3.25]),
  beat(15, "Emak bicara jernih", "L15 reversal Emak berdiri ambang pintu tongkat tip lantai besok semua ke sini.", "emak", POS.emak_ambang, [-0.4, 1.5, 5.6], [-0.9, 1.05, 1.8]),
  beat(16, "Celah pilihan hati", "L16 Emak besok ibu bicara menurutmu ibu memihak siapa.", "emak", POS.emak_ambang, [-0.1, 1.35, 4.3], [-0.9, 1.25, 1.8]),
  beat(17, "Mesin masih di teras", "L17 narator atap baru mesin masih di teras freeze wide gang sore.", "narrator", POS.mesin, [2.3, 2.0, 8.6], [0.5, 1.3, 2.4]),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Mesin Jahitku Bukan Warisan",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "gang_teras_rumah_kampung",
    villageArchetype: "kampung_jawa_gang",
    primaryTimeMood: "sore_emas",
    contextualStructures: [
      "Rumah Emak dinding plester slab-cells lubang pintu+jendela riil, atap genteng tambalan baru",
      "Gang tanah groundY 0, meja teras topY 0,72 mesin support, tangga bambu, tiang gang luar corridor",
      "Kamar mandi annex barat muka terbuka pegangan bambu support dinding, kardus 9 tepi timur gang",
      "Sore light: matahari miring dari atas atap sunEl 28, beam cone terbuka gang tidak tembus genteng",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "kiara_3_morning_1k HDRI Poly Haven CC0 (preloadAssetPack hdris day)"],
    newAssetsAdded: [
      "Mesin jahit besi bertekstur support meja 0,72 spool roda jarum",
      "Tangga bambu + genteng tambalan baru + pegangan bambu kamar mandi",
      "Nampan gorengan/gorengan/mukena/tongkat/genteng HeldProp custom2d grip wrist",
    ],
    surpriseDevices: ["gorengan_kantong_ayah", "emak_bicara_jernih", "mesin_masih_di_teras_freeze"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "laras", fromState: "halangi_mesin", toState: "pindah_finale_ke_rumah", triggerBeatId: 13 },
    { actorId: "emak", fromState: "diam_duduk", toState: "bicara_jernih_berdiri", triggerBeatId: 15 },
    { actorId: "nadia", fromState: "anak_hendra", toState: "membelot_lembut", triggerBeatId: 10 },
  ],
  propTimelines: [
    { propId: "mesin_jahit", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "meja_teras_mesin", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kardus_kesembilan", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tangga_bambu", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
