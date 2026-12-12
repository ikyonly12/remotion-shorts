// breakdown.ts Ep1 teras sore — lighting_intent front tiap beat
// (qa_light_direction BLOCKING slug baru, checked>0).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { POS } from "./relations";

const SORE = { timeOfDay: "golden", weather: "clear", tone: "warm" } as const;

export const LOCATIONS: LocationBible[] = [
  {
    id: "teras_sore",
    name: "Teras Rumah Emak — Sore, Kardus Pertama",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 4] },
    worldClockTime: "16:30",
    surfaces: [
      { id: "lantai_teras", kind: "terrace", topY: 0, xMin: -3.4, xMax: 3.4, zMin: 1.4, zMax: 3.2 },
      { id: "halaman", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: 3.2, zMax: 9 },
    ],
    heroProps: [
      { id: "kardus_pertama", role: "hero", kind: "prop", x: POS.kardus[0], y: 0, z: POS.kardus[2], radius: 0.28, height: 0.45, explicitColor: "#b98d5a", shots: "always" },
      { id: "kursi_emak", role: "hero", kind: "prop", x: POS.emak[0], y: 0, z: POS.emak[2], radius: 0.3, height: 0.95, explicitColor: "#a8825a", shots: "always" },
      { id: "nampan_obat", role: "hero", kind: "prop", x: POS.meja[0], y: 0.58, z: POS.meja[2], radius: 0.2, height: 0.12, explicitColor: "#8a5a34", support: { relation: "on-top-of", targetId: "meja_teras_kecil" }, shots: [16,17,18,19,20,21,22,23,24,25,26] },
      { id: "meja_teras_kecil", role: "hero", kind: "prop", x: POS.meja[0], y: 0, z: POS.meja[2], radius: 0.35, height: 0.58, explicitColor: "#7a5a3a", shots: "always" },
      { id: "tongkat_emak", role: "hero", kind: "prop", x: POS.tongkat[0], y: 0, z: POS.tongkat[2], radius: 0.05, height: 0.95, explicitColor: "#7a5426", shots: "always" },
      { id: "sandal_mint", role: "hero", kind: "prop", x: 1.64, y: 0, z: 3.35, radius: 0.16, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
    ],
    ambientProps: [
      { id: "pot_toga_1", role: "ambient", kind: "plant", x: -2.6, y: 0, z: 3.55, radius: 0.2, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pot_toga_2", role: "ambient", kind: "plant", x: -1.9, y: 0, z: 3.55, radius: 0.2, height: 0.6, explicitColor: "#3f7d33" },
      { id: "pohon_mangga", role: "ambient", kind: "plant", x: 4.6, y: 0, z: 5.2, radius: 0.8, height: 4.2, explicitColor: "#3f7a3a" },
      { id: "pagar_bambu", role: "ambient", kind: "prop", x: -2.2, y: 0, z: 7.6, radius: 0.5, height: 1.0, explicitColor: "#c8a86a" },
      { id: "pos_ronda_bambu", role: "ambient", kind: "prop", x: -5.2, y: 0, z: 8.6, radius: 0.8, height: 2.3, explicitColor: "#c8a86a" },
      { id: "sumur_timba", role: "ambient", kind: "prop", x: 5.4, y: 0, z: 8.2, radius: 0.6, height: 0.7, explicitColor: "#cbb894" },
    ],
    baseMaterialPalette: [
      { id: "plester_rumah", albedoHex: "#e8dcc4", roughness: 0.9 },
      { id: "kardus", albedoHex: "#b98d5a", roughness: 0.95 },
      { id: "mukena_krem", albedoHex: "#f2ead8", roughness: 0.95 },
      { id: "genteng", albedoHex: "#a85c40", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Tiang teras x+-3,1 z3,0 di tepi frame, corridor wajah >1,4 m — jangan geser ke sumbu aktor.",
      "Kardus depan Emak 0,85 m dari sumbu Emak, di luar corridor wajah kamera-Emak.",
      "Emak sit_chair seat 0,45 kaki lantai, mukena pangkuan — jangan mode sit lesehan di kursi.",
    ],
    hazardCorridors: [{ id: "jalan_selatan_far", axis: "x", centerCoord: 42, halfWidth: 2.15 }],
  },
];

const beat = (
  id: number, label: string, intent: string,
  speaker: string, pos: [number, number, number],
  cam: [number, number, number], look: [number, number, number],
): StoryBeat => ({
  id, label, locationId: "teras_sore", mood: { ...SORE },
  camera: { pos: cam, look, fov: 46, roll: 0 },
  beatIntent: intent,
  lighting_intent: "front",
  speakingActor: { id: speaker, pos, isDialogue: speaker !== "narrator" },
  maxSinglePoseSec: 1.7, xfade: id === 1 ? 0 : 8,
  characterStates: { [speaker]: "bicara" },
} as StoryBeat);

export const STORY_BEATS: StoryBeat[] = [
  beat(1, "Hook ultimatum", "L1 Hendra ultimatum, Emak duduk mukena, Laras ambang pintu nampan, kardus depan Emak. Nol tulisan.", "hendra", POS.hendra_hook, [0, 1.7, 6.6], [0, 1, 2]),
  beat(2, "Ini rumah Emak", "L2 Laras pelan ambang pintu.", "laras", POS.laras_pintu, [-0.9, 1.5, 4.6], [-0.9, 1.3, 1.85]),
  beat(3, "Celah tantangan", "L3 Hendra celah pilih kubu.", "hendra", POS.hendra_hook, [-0.1, 1.55, 5.6], [-0.1, 1.45, 2.9]),
  beat(4, "Emak belum ditanya", "L4 Laras samping kursi.", "laras", POS.laras_samping, [-0.35, 1.5, 4.8], [-0.35, 1.35, 2]),
  beat(5, "Kamar di kota", "L5 Hendra membujuk fasilitas.", "hendra", POS.hendra_hook, [-0.1, 1.55, 5.6], [-0.1, 1.45, 2.9]),
  beat(6, "Gorengan", "L6 Emak komedi dengar gorengan.", "emak", POS.emak, [1.15, 1.45, 4.9], [0.55, 1.15, 1.95]),
  beat(7, "Rumah dijual Mak", "L7 Hendra mengulang keras.", "hendra", POS.hendra_hook, [-0.1, 1.55, 5.5], [-0.1, 1.45, 2.9]),
  beat(8, "Baunya sampai sini", "L8 Emak pura tidak dengar.", "emak", POS.emak, [0.55, 1.3, 4.5], [0.55, 1.15, 1.95]),
  beat(9, "Obatnya dulu", "L9 Laras nampan obat lembut.", "laras", POS.laras_samping, [-0.35, 1.45, 4.9], [0.1, 1, 1.95]),
  beat(10, "Empat puluh tahun", "L10 Laras keinginan puasa di rumah.", "laras", POS.laras_samping, [0.6, 1.6, 5.4], [-0.35, 1.35, 2]),
  beat(11, "Empat belas hari", "L11 Hendra deadline surat.", "hendra", POS.hendra_tepi, [1.7, 1.55, 5.6], [1.7, 1.45, 2.75]),
  beat(12, "Satu kardus", "L12 narator fakta hitung mundur, wide kardus.", "narrator", POS.kardus, [0.4, 1.65, 6.5], [0.3, 0.85, 2.2]),
  beat(13, "Cari kontrakan", "L13 Hendra dingin.", "hendra", POS.hendra_tepi, [1.7, 1.55, 5.5], [1.7, 1.45, 2.75]),
  beat(14, "Besok diukur", "L14 Hendra ancaman ukur rumah.", "hendra", POS.hendra_tepi, [0.7, 1.7, 5.9], [1.7, 1.45, 2.75]),
  beat(15, "Enam tahun merawat", "L15 Laras membela diri.", "laras", POS.laras_samping, [-0.35, 1.5, 4.8], [-0.35, 1.35, 2]),
  beat(16, "Jahit daster", "L16 Hendra mengejek.", "hendra", POS.hendra_tepi, [1.7, 1.55, 5.3], [1.7, 1.45, 2.75]),
  beat(17, "Celah dilema", "L17 Laras celah moral ke penonton.", "laras", POS.laras_samping, [-0.35, 1.5, 4.6], [-0.35, 1.35, 2]),
  beat(18, "Kardusnya jangan ditutup", "L18 reversal Emak mukena pangkuan, freeze wide.", "emak", POS.emak, [0.55, 1.3, 4.4], [0.55, 1.1, 1.95]),
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Kardus Pertama di Teras",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "teras_rumah_kampung",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "sore_hangat",
    contextualStructures: [
      "Rumah Emak dinding plester slab-cells lubang pintu+jendela riil, atap genteng + atap teras",
      "Teras rata groundY 0, tiang tepi x+-3,1, kursi rotan Emak, meja kecil, tongkat bersandar dinding",
      "Halaman tanah, pot toga, pohon mangga, pagar bambu, sandal Mint biru",
      "Sore light: cahaya atas-depan, beam cone terbuka celah atap teras ke lantai opacity 0,10",
    ],
    cc0AssetsUsed: ["mint-rubber-flip-flops (sandal Mint biru CC0, placeCC0Model)", "clay_plaster (AmbientCG PBR, dinding plester rumah Emak)"],
    newAssetsAdded: [
      "Kardus pertama set (kardus bertekstur + lakban, createKardus core)",
      "Kursi teras Emak set (anyaman+kayu, createKursiTeras core seat 0,45)",
      "Mukena pangkuan + nampan obat + lakban HeldProp custom2d grip wrist",
    ],
    surpriseDevices: ["gorengan_comedy", "emak_reversal_mukena", "kardus_countdown"],
    signStylesUsed: ["tanpa_papan_tulisan"],
    roadZoningApplied: true, // street far-field z42 reserveHeroLot right z-4.5 w6.2
  },
  stateTransitions: [
    { actorId: "laras", fromState: "diam", toState: "membela", triggerBeatId: 15 },
    { actorId: "emak", fromState: "diam", toState: "bicara_jernih", triggerBeatId: 18 },
  ],
  propTimelines: [
    { propId: "kardus_pertama", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kursi_emak", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
