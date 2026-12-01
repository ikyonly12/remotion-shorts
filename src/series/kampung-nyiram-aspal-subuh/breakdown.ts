// Orthogonal L1 v2.1 Story Breakdown: "Kenapa Pak Darman Tiap Jam 2 Pagi Selalu Nyiram Aspal Depan Rumahnya?"
// 2 distinct grounded locations (`loc_tikungan_darman` @ z=0, `loc_warung_pagi` @ z=72) x 12 cohesive cross-dissolved beats.
import {
  LocationBible,
  StoryBeat,
  StoryBreakdown,
  validateStoryBreakdown,
} from "../../core/sceneBlueprint";
import { snapOnSurface } from "../../core/propContract";

// =========================================================================
// AXIS A — LOCATION BIBLES (Physical spatial truth + aligned horizon.center)
// =========================================================================

const ROAD_DARMAN = { id: "road_darman", kind: "ground" as const, xMin: -2.7, xMax: 2.7, zMin: -42, zMax: 38, topY: 0 };
const VERGE_LEFT = { id: "verge_left", kind: "ground" as const, xMin: -12, xMax: -2.7, zMin: -42, zMax: 38, topY: 0 };
const VERGE_RIGHT = { id: "verge_right", kind: "ground" as const, xMin: 2.7, xMax: 12, zMin: -42, zMax: 38, topY: 0 };

const pBump = snapOnSurface(ROAD_DARMAN, 0.0, 0.0, 0.45);
const pWaterRig = snapOnSurface(ROAD_DARMAN, -2.15, 0.82, 0.35);
const pRonda = snapOnSurface(VERGE_RIGHT, 4.9, -4.0, 1.15);
const pLampMain = snapOnSurface(VERGE_RIGHT, 3.35, 0.65, 0.25);

export const LOC_TIKUNGAN_DARMAN: LocationBible = {
  id: "loc_tikungan_darman",
  name: "Tikungan Kampung & Pos Ronda RT 04",
  horizon: { biome: "urban_district", terrainRadiusM: 220, center: [0, 0, 0] },
  surfaces: [ROAD_DARMAN, VERGE_LEFT, VERGE_RIGHT],
  hazardCorridors: [],
  baseMaterialPalette: [
    { id: "wet_asphalt", albedoHex: "#31363d", roughness: 0.32 },
    { id: "darman_plaster", albedoHex: "#cfc9b8", roughness: 0.9 },
    { id: "ronda_timber", albedoHex: "#6b4a30", roughness: 0.82 },
    { id: "hazard_yellow", albedoHex: "#d8a836", roughness: 0.72 },
  ],
  heroProps: [
    { id: "speed_bump_hero", role: "hero", kind: "speed_bump", x: pBump.x, y: 0, z: pBump.z, radius: 0.45, height: 0.25, explicitColor: "#d8a836" },
    { id: "darman_water_rig", role: "hero", kind: "water_rig", x: pWaterRig.x, y: 0, z: pWaterRig.z, radius: 0.35, height: 0.95, explicitColor: "#2c6b8c" },
    { id: "pos_ronda", role: "hero", kind: "ronda_post", x: pRonda.x, y: 0, z: pRonda.z, radius: 1.15, height: 3.1, explicitColor: "#6b4a30" },
  ],
  ambientProps: [
    { id: "moto_raka", role: "ambient", kind: "motorbike", x: 1.15, y: 0, z: 3.6, radius: 0.55, height: 1.25, explicitColor: "#2b4f78" },
    { id: "moto_racer_1", role: "ambient", kind: "motorbike", x: -0.78, y: 0, z: 2.6, radius: 0.55, height: 1.25, explicitColor: "#b53528" },
    { id: "darman_house", role: "ambient", kind: "house", x: -5.8, y: 0, z: -1.4, radius: 1.9, height: 4.2, explicitColor: "#cfc9b8" },
    { id: "lamp_main", role: "ambient", kind: "street_lamp", x: pLampMain.x, y: 0, z: pLampMain.z, radius: 0.25, height: 4.6, explicitColor: "#3c434a" },
    { id: "neighbor_left_far", role: "ambient", kind: "house", x: -6.0, y: 0, z: -10.8, radius: 1.9, height: 4.0, explicitColor: "#c8b79e" },
    { id: "neighbor_right_near", role: "ambient", kind: "house", x: 6.1, y: 0, z: 4.8, radius: 1.9, height: 4.1, explicitColor: "#d2c3a8" },
  ],
  hazardWatchlist: [
    "Keep Pak Darman and Pak RT >= 1.2m clear of house veranda doors",
    "Keep streetlamp poles strictly on verge (|x| >= 3.2m) clear of motorbike lanes",
    "Illuminate night road via string bokeh lights + sodium lamps so dark<28 stays <= 8%",
  ],
};

const ALLEY_WARUNG = { id: "alley_warung", kind: "ground" as const, xMin: -12, xMax: 12, zMin: 56, zMax: 92, topY: 0 };
const pWarung = snapOnSurface(ALLEY_WARUNG, -1.25, 68.8, 1.05);
const pBench = snapOnSurface(ALLEY_WARUNG, 1.85, 70.2, 0.55);

export const LOC_WARUNG_PAGI: LocationBible = {
  id: "loc_warung_pagi",
  name: "Warung Kopi Bu Yati (Pagi Cerah)",
  horizon: { biome: "forest_valley", terrainRadiusM: 220, center: [0, 0, 72] },
  surfaces: [ALLEY_WARUNG],
  hazardCorridors: [],
  baseMaterialPalette: [
    { id: "alley_stone", albedoHex: "#9e988c", roughness: 0.88 },
    { id: "warung_awning", albedoHex: "#b85838", roughness: 0.84 },
    { id: "plaster_warm", albedoHex: "#d8ccb4", roughness: 0.9 },
  ],
  heroProps: [
    { id: "warung_yati", role: "hero", kind: "stall", x: pWarung.x, y: 0, z: pWarung.z, radius: 1.05, height: 2.55, explicitColor: "#b85838" },
    { id: "warung_bench", role: "hero", kind: "bench", x: pBench.x, y: 0, z: pBench.z, radius: 0.55, height: 0.85, explicitColor: "#755438" },
  ],
  ambientProps: [
    { id: "warung_house_left", role: "ambient", kind: "house", x: -5.8, y: 0, z: 72.2, radius: 1.9, height: 4.1, explicitColor: "#d8ccb4" },
    { id: "warung_house_right", role: "ambient", kind: "house", x: 5.5, y: 0, z: 67.5, radius: 1.9, height: 4.0, explicitColor: "#c9bea8" },
  ],
  hazardWatchlist: [
    "Keep Bu Yati & Mas Raka framed cleanly in warm morning sunlight clear of stall awning poles",
  ],
};

// =========================================================================
// AXIS B — 12 COHESIVE BEATS (All v2.1 Gates Wired & Locked to ElevenLabs Words)
// =========================================================================

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1,
    label: "Hook: 02.00 AM Pak Darman Pouring Water onto Speed Bump",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "mystery", hasWarmSource: true },
    camera: { pos: [1.85, 1.48, 6.1], look: [-1.1, 0.72, 0.35], fov: 48, roll: 0 },
    beatIntent: "Hook: Pak Darman keluar jam 2 pagi bawa ember, menyiram aspal depan rumah hingga basah mengilap.",
    requiredInFrameProps: ["speed_bump_hero", "darman_water_rig"],
    audioCueFrame: 0,
    visualCueFrame: 0,
    doorClearances: [{ actorId: "pak_darman", actorPos: [-2.15, 0, 0.65], doorHinge: [-3.9, 0, -1.4], doorWidth: 0.95 }],
    requiredCoreAssets: [
      { actionKeyword: "nyiram aspal ember", assetKind: "water_rig", propId: "darman_water_rig" },
      { actionKeyword: "polisi tidur", assetKind: "speed_bump", propId: "speed_bump_hero" },
    ],
  },
  {
    id: 2,
    label: "Mas Raka Arrives on Motorbike & Questions Pak Darman",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [0.2, 1.44, 0.9], look: [1.15, 1.28, 3.6], fov: 42, roll: 0 },
    beatIntent: "Mas Raka naik motor kaget melihat aspal basah di malam berbintang lalu bertanya langsung.",
    requiredInFrameProps: ["moto_raka"],
    speakingActor: { id: "raka", pos: [1.15, 0.16, 3.6], isDialogue: true, headHeight: 1.45 },
    audioCueFrame: 210,
    visualCueFrame: 209,
    actorMotions: [{ id: "raka", mode: "ride_moto", from: [1.15, 0, 14.5], to: [1.15, 0, 3.6], durationSec: 3.1 }],
    requiredCoreAssets: [{ actionKeyword: "naik motor", assetKind: "motorbike", propId: "moto_raka" }],
  },
  {
    id: 3,
    label: "MCU Pak Darman: 'Jalanan juga butuh mandi'",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "cozy", hasWarmSource: true },
    camera: { pos: [-0.25, 1.44, 3.35], look: [-2.05, 1.25, 0.72], fov: 40, roll: 0 },
    beatIntent: "Close-up santai Pak Darman menjawab sambil tersenyum memegang ember.",
    requiredInFrameProps: ["darman_water_rig"],
    speakingActor: { id: "pak_darman", pos: [-2.05, 0, 0.7], isDialogue: true, headHeight: 1.45 },
    audioCueFrame: 399,
    visualCueFrame: 397,
  },
  {
    id: 4,
    label: "Morning Gossip at Warung Bu Yati",
    locationId: "loc_warung_pagi",
    mood: { timeOfDay: "morning", weather: "clear", tone: "warm" },
    camera: { pos: [0.35, 1.48, 75.1], look: [-0.65, 1.28, 69.9], fov: 46, roll: 0 },
    beatIntent: "Pagi cerah di depan warung: Bu Yati heboh bergosip soal ritual penglaris.",
    requiredInFrameProps: ["warung_yati"],
    speakingActor: { id: "bu_yati", pos: [-0.35, 0, 70.6], isDialogue: true, headHeight: 1.42 },
    audioCueFrame: 461,
    visualCueFrame: 459,
  },
  {
    id: 5,
    label: "Pak RT Arrives with Flashlight & Scolds Pak Darman",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "tense", hasWarmSource: true },
    camera: { pos: [-0.35, 1.44, 4.45], look: [0.45, 1.38, 1.45], fov: 40, roll: 0 },
    beatIntent: "Malam berikutnya Pak RT berjalan mendekat membawa senter dan menegur soal boros air.",
    requiredInFrameProps: ["speed_bump_hero"],
    speakingActor: { id: "pak_rt", pos: [0.45, 0, 1.45], isDialogue: true, headHeight: 1.48 },
    audioCueFrame: 715,
    visualCueFrame: 713,
    actorMotions: [{ id: "pak_rt", mode: "walk", from: [2.1, 0, 3.6], to: [0.45, 0, 1.45], durationSec: 2.4 }],
  },
  {
    id: 6,
    label: "Pak Darman Points Toward Pos Ronda: 'Tunggu jam tiga'",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "mystery", hasWarmSource: true },
    camera: { pos: [-0.3, 1.46, 3.55], look: [-2.02, 1.28, 0.78], fov: 40, roll: 0 },
    beatIntent: "Pak Darman tenang menunjuk ke arah Pos Ronda mengajak Pak RT menyaksikan sendiri jam tiga.",
    requiredInFrameProps: ["darman_water_rig"],
    speakingActor: { id: "pak_darman", pos: [-1.95, 0, 0.75], isDialogue: true, headHeight: 1.45 },
    audioCueFrame: 893,
    visualCueFrame: 891,
  },
  {
    id: 7,
    label: "Waiting at Pos Ronda — Distant Knalpot Brong Roar!",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "tense", hasWarmSource: true },
    camera: { pos: [1.75, 1.66, -0.45], look: [5.05, 1.62, -4.18], fov: 45, roll: 0 },
    beatIntent: "Pak RT dan Pak Darman menunggu di Pos Ronda lalu kaget mendengar raungan dua motor knalpot brong.",
    requiredInFrameProps: ["pos_ronda"],
    audioCueFrame: 986,
    visualCueFrame: 984,
  },
  {
    id: 8,
    label: "Low Action Tracking: 2 Knalpot Brong Racers Speeding",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "tense", hasWarmSource: true },
    camera: { pos: [1.65, 0.78, 8.8], look: [-0.3, 0.95, 2.6], fov: 54, roll: -0.04 },
    beatIntent: "Dua motor balap liar melaju kencang menuju tikungan polisi tidur tanpa peduli warga tidur.",
    requiredInFrameProps: ["moto_racer_1", "speed_bump_hero"],
    audioCueFrame: 1119,
    visualCueFrame: 1117,
    actorMotions: [{ id: "racer_1", mode: "ride_moto", from: [-0.78, 0, 17.2], to: [-0.78, 0, 6.2], durationSec: 3.1 }],
    requiredCoreAssets: [{ actionKeyword: "dua motor knalpot brong", assetKind: "motorbike", propId: "moto_racer_1" }],
  },
  {
    id: 9,
    label: "Visual Climax Reveal: Mirror Glare on Wet Bump & Sudden Brake",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "hopeful", hasWarmSource: true },
    camera: { pos: [2.05, 0.88, -3.9], look: [-0.3, 0.82, 1.4], fov: 44, roll: 0 },
    beatIntent: "Lampu motor memantul terang di aspal basah depan polisi tidur — kedua pembalap langsung ngerem pelan!",
    requiredInFrameProps: ["speed_bump_hero", "moto_racer_1"],
    audioCueFrame: 1213,
    visualCueFrame: 1211,
    actorMotions: [{ id: "racer_1", mode: "ride_moto", from: [-0.78, 0, 6.2], to: [-0.78, 0, -2.8], durationSec: 8.3 }],
  },
  {
    id: 10,
    label: "Two-Shot Mind-Blown Reaction at Pos Ronda (Pak RT & Pak Darman)",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [2.56, 1.62, -1.33], look: [4.81, 1.56, -4.68], fov: 41, roll: 0 },
    beatIntent: "Pak RT melongo kagum melihat pembalap langsung nurut; Pak Darman menjelaskan trik psikologisnya.",
    requiredInFrameProps: ["pos_ronda"],
    speakingActor: { id: "pak_rt", pos: [4.81, 0.44, -4.68], isDialogue: true, headHeight: 1.42 },
    audioCueFrame: 1463,
    visualCueFrame: 1461,
  },
  {
    id: 11,
    label: "Next Night Payoff: Pak RT Walks Out Holding Garden Hose",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "cozy", hasWarmSource: true },
    camera: { pos: [2.15, 1.85, 6.8], look: [-0.65, 1.05, 0.72], fov: 50, roll: 0 },
    beatIntent: "Malam berikutnya Pak RT tak melarang lagi, malah jalan menghampiri Pak Darman sambil membawa selang.",
    requiredInFrameProps: ["speed_bump_hero", "darman_water_rig"],
    audioCueFrame: 1670,
    visualCueFrame: 1668,
    actorMotions: [{ id: "pak_rt", mode: "walk", from: [3.0, 0, 2.2], to: [0.48, 0, 0.85], durationSec: 4.3 }],
  },
  {
    id: 12,
    label: "Closing Gag: Pak RT & Pak Darman Spraying Glowing Asphalt Together",
    locationId: "loc_tikungan_darman",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [0.05, 1.48, 5.35], look: [-0.12, 1.24, 0.75], fov: 46, roll: 0 },
    beatIntent: "Pak RT bersemangat menyemprot jalan pakai selang bareng Pak Darman di bawah bokeh lampu kampung.",
    requiredInFrameProps: ["speed_bump_hero"],
    speakingActor: { id: "pak_rt", pos: [0.48, 0, 0.85], isDialogue: true, headHeight: 1.48 },
    audioCueFrame: 1804,
    visualCueFrame: 1802,
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Kampung Nyiram Aspal Subuh — Kenapa Pak Darman Tiap Jam 2 Pagi Nyiram Aspal?",
  locations: [LOC_TIKUNGAN_DARMAN, LOC_WARUNG_PAGI],
  beats: STORY_BEATS,
};

export const BREAKDOWN_AUDIT = validateStoryBreakdown(STORY_BREAKDOWN);
