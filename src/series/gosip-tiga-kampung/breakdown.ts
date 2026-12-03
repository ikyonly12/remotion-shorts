// Gosip Tiga Kampung — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` are deliberately omitted — they live in `story.ts`,
// whose shot table is locked to `voice/words.json` (171 words, 57.22s,
// TOTAL 1717f). Shot cameras below are static grammar framings (the
// positions `story.ts`' `evalCam()` will animate from); do NOT treat them
// as locked frame ranges.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// Gang Padat Kota: 3.6 m carriageway (|x| <= 1.8), hero lot on the right.
// ---------------------------------------------------------------------------
export const BU_SITI_BASE: V3 = [2.6, 0, -3.6];
export const IBU2_BASE: V3 = [1.2, 0, -4.8];
export const PAK_UDIN_WALK_START: V3 = [0.2, 0, -10.5];
export const PAK_UDIN_WALK_END: V3 = [-0.6, 0, -18.2];
export const PAK_UDIN_RONDA_BASE: V3 = [-0.6, 0, -18.2];
export const WARGA_RONDA_BASE: V3 = [0.6, 0, -18.9];
export const WARGA2_RONDA_BASE: V3 = [0.2, 0, -20.2];
export const PAK_RT_TERAS_BASE: V3 = [-2.3, 0, -11.3];
export const PAK_RT_BALAI_BASE: V3 = [0, 0, -22.9];
export const BU_SITI_BALAI_BASE: V3 = [-0.7, 0, -22.5];
export const PAK_UDIN_BALAI_BASE: V3 = [0.7, 0, -22.5];
export const WARGA_LOTRE_BASE: V3 = [0.3, 0, -23.6];
export const KENTONGAN_POS: V3 = [-2.75, 0, -20.6];
export const WARUNG_LOT_Z = -4.0;
export const CAT_POS: V3 = [3.3, 0, -2.2];
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.35, 140];

export const LOCATIONS: LocationBible[] = [
  {
    id: "warung_bu_siti",
    name: "Gang Padat Kota — Warung Bu Siti (Sore Keemasan)",
    horizon: { biome: "urban_district", terrainRadiusM: 180, center: [0, 0, -4] },
    worldClockTime: "16:40",
    surfaces: [
      { id: "street_floor", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "warung_lot", kind: "terrace", topY: 0.02, xMin: 2.9, xMax: 7.4, zMin: -7.2, zMax: -1.3 },
    ],
    heroProps: [
      { id: "warung_bu_siti", role: "hero", kind: "shop", x: 5.15, y: 0, z: -4.0, radius: 1.55, height: 3.9, explicitColor: "#a85a3a" },
    ],
    ambientProps: [
      { id: "utility_box", role: "ambient", kind: "utility_box", x: -2.2, y: 0, z: -3.4, radius: 0.22, height: 1.2, explicitColor: "#5b6470" },
      { id: "trash_can", role: "ambient", kind: "trash_can", x: 2.6, y: 0, z: -8.8, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "anthurium_pot", role: "ambient", kind: "potted_plant", x: 2.55, y: 0, z: -1.2, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "fern_pot", role: "ambient", kind: "potted_plant", x: -2.15, y: 0, z: -12.8, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "gang_concrete", albedoHex: "#a8a296", roughness: 0.86 },
      { id: "warung_bamboo", albedoHex: "#d4c29e", roughness: 0.88 },
      { id: "plaster_sore", albedoHex: "#e8e0d2", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Warung Bu Siti sits on the reserved right roadside lot (x=5.15), never on the 3.6 m carriageway",
      "Kucing oranye lounges on the warung terrace edge (x=3.3), clear of the carriageway",
      "Utility box + trash can + pots all stand on the shoulders (|x| >= 2.15), clear of the gutter and carriageway",
    ],
    hazardCorridors: [{ id: "gang_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.8 }],
  },
  {
    id: "pos_ronda",
    name: "Ujung Gang — Pos Ronda (Kentongan + Warga Heboh)",
    horizon: { biome: "urban_district", terrainRadiusM: 180, center: [0, 0, -18] },
    worldClockTime: "17:10",
    surfaces: [
      { id: "street_floor_jauh", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
    ],
    heroProps: [
      { id: "kentongan_pos", role: "hero", kind: "instrument", x: -2.75, y: 0, z: -20.6, radius: 0.35, height: 1.6, explicitColor: "#b89a5a" },
      { id: "papan_pos_ronda", role: "hero", kind: "sign", x: -2.7, y: 0, z: -18.2, radius: 0.3, height: 1.9, explicitColor: "#5c3f28" },
    ],
    ambientProps: [
      { id: "lampu_jalan_ujung", role: "ambient", kind: "street_lamp", x: -2.45, y: 0, z: -16.2, radius: 0.18, height: 3.4, explicitColor: "#3a4048" },
      { id: "trash_can_ronda", role: "ambient", kind: "trash_can", x: 2.6, y: 0, z: -17.4, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "gang_concrete_jauh", albedoHex: "#8f8a80", roughness: 0.86 },
      { id: "kentongan_bamboo", albedoHex: "#b89a5a", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Kentongan rig + papan pos ronda stand on the left shoulder (|x| >= 2.45), clear of the 1.8 m half-width carriageway",
      "Street lamp post at x=-2.45 stands beyond the gutter, clear of the carriageway",
      "Pak Udin walks the carriageway on foot only — gang closed to vehicles during gossip hour",
    ],
    hazardCorridors: [{ id: "gang_carriageway_jauh", axis: "x", centerCoord: 0, halfWidth: 1.8 }],
  },
  {
    id: "teras_pak_rt",
    name: "Teras Rumah Pak RT (Siluet Bayangan -> Wajah Bingung)",
    horizon: { biome: "urban_district", terrainRadiusM: 180, center: [0, 0, -11] },
    worldClockTime: "17:25",
    surfaces: [
      { id: "street_floor_teras", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "teras_lantai", kind: "terrace", topY: 0.02, xMin: -3.95, xMax: -1.6, zMin: -12.6, zMax: -10.0 },
    ],
    heroProps: [
      { id: "teras_pak_rt", role: "hero", kind: "terrace", x: -2.3, y: 0, z: -11.3, radius: 0.55, height: 0.3, explicitColor: "#c8b89a" },
      { id: "pot_anthurium_teras", role: "hero", kind: "potted_plant", x: -3.3, y: 0, z: -10.6, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
    ],
    ambientProps: [
      { id: "fern_teras", role: "ambient", kind: "potted_plant", x: -3.3, y: 0, z: -12.0, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "gang_concrete_teras", albedoHex: "#a8a296", roughness: 0.86 },
      { id: "teras_keramik", albedoHex: "#c8b89a", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Pak RT stands on his own terrace (x=-2.3), clear of the carriageway; camera looks at the detailed house FRONT behind him, never a bare side wall",
      "Terrace pots are grounded on the terrace slab, never floating",
    ],
    hazardCorridors: [{ id: "gang_carriageway_teras", axis: "x", centerCoord: 0, halfWidth: 1.8 }],
  },
  {
    id: "balai_warga",
    name: "Balai Warga RT 05 (Konfrontasi + Callback)",
    horizon: { biome: "urban_district", terrainRadiusM: 180, center: [0, 0, -23] },
    worldClockTime: "17:40",
    surfaces: [
      { id: "street_floor_balai", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
    ],
    // No "balai building" prop: the confrontation happens in the open
    // street-end plaza, and any structure-kind prop at x~0 would intrude
    // into the carriageway corridor (the plaza IS the location anchor).
    heroProps: [
      { id: "papan_balai", role: "hero", kind: "sign", x: 2.6, y: 0, z: -23.6, radius: 0.3, height: 1.9, explicitColor: "#5c3f28" },
    ],
    ambientProps: [
      { id: "kursi_balai_1", role: "ambient", kind: "chair", x: 2.2, y: 0, z: -22.2, radius: 0.25, height: 0.9, explicitColor: "#7a5838" },
      { id: "kursi_balai_2", role: "ambient", kind: "chair", x: -2.5, y: 0, z: -23.4, radius: 0.25, height: 0.9, explicitColor: "#7a5838" },
    ],
    baseMaterialPalette: [
      { id: "gang_concrete_balai", albedoHex: "#8f8a80", roughness: 0.86 },
      { id: "balai_kayu", albedoHex: "#7a4e36", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Balai group stands in the street-end plaza (z=-22.5..-23.6), clear of the carriageway; cameras look at the group against the street-end vista, never a bare side wall",
      "Balai signpost + chairs stand on the shoulders/plaza edge (|x| >= 2.4), clear of the group sightline",
    ],
    hazardCorridors: [{ id: "gang_carriageway_balai", axis: "x", centerCoord: 0, halfWidth: 1.8 }],
  },
  {
    id: "cutaway_gosip",
    name: "Cutaway 3D — Meter Kebenaran Gosip (Hasher 1977)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "gossip_truth_meter", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#4a3423" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "chamber_teak", albedoHex: "#4a3423", roughness: 0.78 },
      { id: "meter_amber", albedoHex: "#ffb454", roughness: 0.35 },
    ],
    hazardWatchlist: [
      "Cutaway rig plinth is grounded at y=0; belt + meter + graph all clear each other's swept volumes",
      "Labels sit above the belt sweep (y>=2.5); HASHER 1977 uses a DARK neon_box accentBg (#8a3d16)",
    ],
  },
];

const GOLDEN = { timeOfDay: "golden" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const GOLDEN_TENSE = { timeOfDay: "golden" as const, weather: "clear" as const, tone: "tense" as const, hasWarmSource: true };
const GOLDEN_JOY = { timeOfDay: "golden" as const, weather: "clear" as const, tone: "hopeful" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Establish Gang Sore, Warung Bu Siti", locationId: "warung_bu_siti", mood: GOLDEN,
    camera: { pos: [-0.9, 1.9, 2.2], look: [3.2, 1.5, -4.2], fov: 50, roll: 0 },
    beatIntent: "Narrator hook: gosip tidak perlu benar, cukup diulang tiga kali",
    requiredInFrameProps: ["warung_bu_siti"],
    passiveActors: [{ id: "bu_siti", pos: BU_SITI_BASE }],
    xfade: 0,
    characterStates: { bu_siti: "gosip_warung" },
  },
  {
    id: 2, label: "Setting — Crane di Atas Warung, Sarung Baru Lahir", locationId: "warung_bu_siti", mood: GOLDEN,
    camera: { pos: [0.2, 4.2, 0.5], look: [3.2, 1.2, -4.0], fov: 52, roll: 0 },
    beatIntent: "Siang itu di warung Bu Siti, gosip kecil lahir: Pak RT beli sarung baru",
    requiredInFrameProps: ["warung_bu_siti"],
    passiveActors: [{ id: "bu_siti", pos: BU_SITI_BASE }],
    xfade: 0,
    characterStates: { bu_siti: "gosip_warung" },
  },
  {
    id: 3, label: "Bu Siti — Pak RT Beli Sarung Baru, Mahal Katanya!", locationId: "warung_bu_siti", mood: GOLDEN_TENSE,
    camera: { pos: [1.4, 1.4, -1.1], look: [2.46, 1.32, -3.6], fov: 36, roll: 0 },
    beatIntent: "Bu Siti pamer sarung: beli sarung baru, mahal, dari pasar kota",
    speakingActor: { id: "bu_siti", pos: BU_SITI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_siti: "gosip_warung" },
  },
  {
    id: 4, label: "Telepon Rusak 1 — Pak Udin Jalan ke Pos Ronda, Sarung Jadi Mobil", locationId: "pos_ronda", mood: GOLDEN,
    camera: { pos: [1.5, 1.5, -7.9], look: [0.2, 1.3, -11.0], fov: 44, roll: 0 },
    beatIntent: "Besoknya gosip sampai ke pos ronda, tapi sarungnya sudah berubah jadi mobil",
    requiredInFrameProps: ["papan_pos_ronda"],
    actorMotions: [{ id: "pak_udin", mode: "walk", from: [0.2, 0, -10.5], to: [-0.6, 0, -18.2], durationSec: 4.4 }],
    xfade: 0,
    characterStates: { pak_udin: "jalan_ke_ronda" },
  },
  {
    id: 5, label: "Pak Udin — Pak RT Beli Mobil, Cash, Kaya Mendadak!", locationId: "pos_ronda", mood: GOLDEN_JOY,
    camera: { pos: [-1.3, 1.5, -14.6], look: [-0.15, 1.35, -18.45], fov: 46, roll: 0 },
    beatIntent: "Pak Udin mengacungkan kunci mobil ke warga pos ronda",
    speakingActor: { id: "pak_udin", pos: PAK_UDIN_RONDA_BASE, isDialogue: true },
    passiveActors: [{ id: "warga_ronda", pos: WARGA_RONDA_BASE }],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_udin: "heboh_ronda" },
  },
  {
    id: 6, label: "Telepon Rusak 2 — Macro HP Grup RT, Mobil Jadi Lotre", locationId: "pos_ronda", mood: GOLDEN,
    camera: { pos: [-1.15, 1.45, -17.25], look: [-0.6, 1.15, -18.2], fov: 38, roll: 0 },
    beatIntent: "Macro layar HP: chat grup RT, teks 'mobil' terhapus lalu tertulis 'LOTRE'",
    xfade: 0,
    characterStates: { pak_udin: "heboh_ronda" },
  },
  {
    id: 7, label: "Pak Udin — Pak RT Menang Lotre, Mau Nikah Lagi!", locationId: "pos_ronda", mood: GOLDEN_TENSE,
    camera: { pos: [0.6, 1.4, -15.7], look: [-0.46, 1.32, -18.2], fov: 36, roll: 0 },
    beatIntent: "Pak Udin membacakan HP ke warga: menang lotre, makanya mau nikah lagi",
    speakingActor: { id: "pak_udin", pos: PAK_UDIN_RONDA_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_udin: "heboh_ronda" },
  },
  {
    id: 8, label: "Pak RT — Masa Sih Saya Menang Lotre?", locationId: "teras_pak_rt", mood: GOLDEN_TENSE,
    camera: { pos: [-0.7, 1.4, -8.8], look: [-2.11, 1.32, -11.3], fov: 36, roll: 0 },
    beatIntent: "Pak RT di teras rumahnya, garuk kepala, menatap dompet kosongnya",
    speakingActor: { id: "pak_rt", pos: PAK_RT_TERAS_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "di_teras" },
  },
  {
    id: 9, label: "Cutaway 3D — Kalimat Diulang, Meter Kebenaran Naik", locationId: "cutaway_gosip", mood: CUTAWAY_MOOD,
    camera: { pos: [-1.85, 1.9, 145.1], look: [0, 1.35, 140], fov: 50, roll: 0 },
    beatIntent: "Cutaway: kalimat yang sama diulang tiga kali, meter kebenarannya naik terus",
    requiredInFrameProps: ["gossip_truth_meter"],
    requiredCoreAssets: [{ actionKeyword: "meter kebenaran naik tiap pengulangan", assetKind: "cutaway_rig", propId: "gossip_truth_meter" }],
    xfade: 0,
    characterStates: { pak_rt: "di_teras" },
  },
  {
    id: 10, label: "Cutaway 3D + Pivot — Hasher 1977, 4,2 ke 4,7", locationId: "cutaway_gosip", mood: CUTAWAY_MOOD,
    camera: { pos: [1.7, 1.6, 145.0], look: [0.2, 1.0, 139.8], fov: 48, roll: 0 },
    beatIntent: "Penelitian 1977: kalimat yang diulang dinilai makin benar, 4,2 ke 4,7",
    requiredInFrameProps: ["gossip_truth_meter"],
    xfade: 0,
    characterStates: { pak_rt: "di_teras" },
  },
  {
    id: 11, label: "Konfrontasi — Seminggu Kemudian, Tiga Tuduhan Sekaligus", locationId: "balai_warga", mood: GOLDEN_TENSE,
    camera: { pos: [-0.9, 1.55, -19.6], look: [-0.2, 1.35, -22.8], fov: 44, roll: 0 },
    beatIntent: "Pak RT dituduh menang lotre, beli mobil, mau nikah lagi — padahal tidak satu pun benar",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BALAI_BASE, isDialogue: true },
    passiveActors: [{ id: "bu_siti", pos: BU_SITI_BALAI_BASE }],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dibantah_balai", bu_siti: "protes_balai", pak_udin: "pegang_kunci_balai" },
  },
  {
    id: 12, label: "Callback — Gosip Berbalik ke Si Penyebar", locationId: "balai_warga", mood: GOLDEN,
    camera: { pos: [0.2, 2.2, -18.6], look: [0, 1.1, -22.5], fov: 46, roll: 0 },
    beatIntent: "Bu Siti protes: itu tidak benar! Warga menjawab: tapi katanya...",
    passiveActors: [
      { id: "bu_siti", pos: BU_SITI_BALAI_BASE },
      { id: "pak_udin", pos: PAK_UDIN_BALAI_BASE },
    ],
    xfade: 0,
    characterStates: { pak_rt: "dibantah_balai", bu_siti: "protes_balai", pak_udin: "pegang_kunci_balai" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Gosip yang Diulang Tiga Kali Jadi Terasa Benar",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_udin", fromState: "jalan_ke_ronda", toState: "heboh_ronda", triggerBeatId: 5 },
    { actorId: "pak_udin", fromState: "heboh_ronda", toState: "pegang_kunci_balai", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "di_teras", toState: "dibantah_balai", triggerBeatId: 11 },
    { actorId: "bu_siti", fromState: "gosip_warung", toState: "protes_balai", triggerBeatId: 11 },
  ],
  propTimelines: [
    { propId: "warung_bu_siti", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kentongan_pos", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "gossip_truth_meter", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "gang_padat_kota",
    villageArchetype: "gang_padat_kota",
    primaryTimeMood: "golden_afternoon",
    contextualStructures: [
      "gang_padat_kota 3.6 m urban alley (house_1f_classic + house_2f_balkon + warung_shophouse + house_2f_kontrakan)",
      "Warung Bu Siti on the reserved right roadside lot (Javanese saung + spanduk_warung banner + kerupuk jars + etalase)",
      "Pos ronda at the far end of the gang (sculpted kentongan rig + papan_kayu_cat sign)",
      "Teras rumah Pak RT on the left terrace (detailed house front behind the speaker, never a bare side wall)",
      "Balai Warga RT 05 street-end plaza (confrontation group + papan_kayu_cat sign + wooden chairs)",
      "3D Gossip Truth Meter Cutaway Chamber (rotating sentence belt + 3-level truth meter + Hasher 1977 score graph 4,2 -> 4,6 -> 4,7)",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
      "utility_box_01",
      "woodenchair_01",
      "ManholeCover011",
    ],
    newAssetsAdded: [
      "createGossipTruthMeterRig (src/core/gossipTruthMeter.ts)",
      "woodenchair_01",
    ],
    surpriseDevices: ["creative_world_cutaway", "ambient_animal_cameo", "golden_hour_long_shadows", "silhouette_or_reflection_reveal"],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "poster_kertas", "plat_nomor_rumah", "neon_box"],
    roadZoningApplied: true,
  },
};
