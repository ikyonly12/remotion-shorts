// Orthogonal v3.3 StoryBreakdown for "Wrapped Akun Patungan RT 05" (`wrapped-akun-patungan-rt05`).
// Enforces LocationBible (perumahan_lama_80an + 3D Micro-World Cutaway) x MoodRecipe (golden_afternoon),
// roadside zoning (hazardCorridors), zero green-white signboards, speaker framing, locomotion & continuity!
import { LocationBible, MoodInput, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../../core/sceneBlueprint";
import {
  BOOMBOX_POS,
  BU_LILIS_POS,
  CUTAWAY_Z,
  DIMAS_HOME_POS,
  MAS_AGUNG_POS,
  MBAK_RINA_POS,
  PAK_RT_ANGRY_POS,
  PHONE_DOCK_POS,
  SHOTS,
  WARUNG_POS,
  cameraFor,
} from "./story";

const GOLDEN_BREEZE: MoodInput = {
  timeOfDay: "golden",
  weather: "breeze",
  tone: "warm",
  hasSteamCue: true,
};

const ALGO_CYBER: MoodInput = {
  timeOfDay: "night",
  weather: "clear",
  tone: "wonder" === ("wonder" as string) ? "warm" : "mystery",
  indoor: true,
  hasWarmSource: true,
};

export const LOCATIONS: LocationBible[] = [
  {
    id: "loc_perumahan_rt05",
    name: "Jalan Perumahan Lama 80-an RT 05 & Warung Kopi Teras Mas Agung",
    horizon: { biome: "urban_district", terrainRadiusM: 220, center: [0, 0, -5] },
    worldClockTime: "16:35",
    surfaces: [
      { id: "road_perumahan", kind: "ground", xMin: -28, xMax: 28, zMin: -40, zMax: 25, topY: 0 },
      { id: "warung_lot", kind: "ground", xMin: 2.8, xMax: 9.0, zMin: -8.0, zMax: -0.5, topY: 0 },
    ],
    hazardCorridors: [
      { id: "road_wp_st", axis: "x", centerCoord: 0, halfWidth: 2.3, structureSetback: 0.55 },
    ],
    heroProps: [
      { id: "warung_mas_agung", role: "hero", kind: "warung", x: WARUNG_POS[0], z: WARUNG_POS[2], radius: 1.5, height: 3.1, explicitColor: "#8c5c38" },
      { id: "wrapped_phone_dock", role: "hero", kind: "prop", x: PHONE_DOCK_POS[0], y: PHONE_DOCK_POS[1], z: PHONE_DOCK_POS[2], radius: 0.35, height: 0.48, explicitColor: "#232830" },
      { id: "warung_boombox", role: "hero", kind: "prop", x: BOOMBOX_POS[0], y: BOOMBOX_POS[1], z: BOOMBOX_POS[2], radius: 0.32, height: 0.28, explicitColor: "#2b2f38" },
    ],
    ambientProps: [
      { id: "classic_sedan_left", role: "ambient", kind: "vehicle", x: -1.95, z: -10.8, radius: 0.9, height: 1.38, explicitColor: "#3c5f7a" },
      { id: "warung_chair_1", role: "ambient", kind: "chair", x: 2.55, z: -3.55, radius: 0.28, height: 0.85, explicitColor: "#754f30" },
      { id: "warung_chair_2", role: "ambient", kind: "chair", x: 3.25, z: -5.85, radius: 0.28, height: 0.85, explicitColor: "#754f30" },
    ],
    baseMaterialPalette: [
      { id: "pastel_cream_plaster", albedoHex: "#f0e8d8", roughness: 0.9 },
      { id: "perumahan_concrete", albedoHex: "#a6a298", roughness: 0.86 },
      { id: "terracotta_tiles", albedoHex: "#b05f40", roughness: 0.84 },
      { id: "teak_warung", albedoHex: "#754f30", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "All perumahan kluster carports & fences stay strictly outside road corridor [-2.30..+2.30]",
      "Warung Mas Agung sits cleanly on reserved right-side lot (x=5.45) with zero carriageway intrusion",
      "ALL character handheld props (phone, coffee, tray, broom, plastic_bag) are 2D-welded in toon.ts",
    ],
  },
  {
    id: "loc_algo_cutaway",
    name: "Server Algoritma Wrapped RT 05 (3D Micro-World Cutaway)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 18, center: [0, 0, CUTAWAY_Z] },
    surfaces: [
      { id: "cyber_floor", kind: "interior_floor", xMin: -8, xMax: 8, zMin: CUTAWAY_Z - 7, zMax: CUTAWAY_Z + 7, topY: 0 },
    ],
    heroProps: [
      { id: "family_plan_router", role: "hero", kind: "prop", x: 0, z: CUTAWAY_Z, radius: 0.78, height: 2.0, explicitColor: "#1ed760" },
      { id: "hours_bar_chart", role: "hero", kind: "prop", x: -1.35, z: CUTAWAY_Z - 3.25, radius: 0.45, height: 2.0, explicitColor: "#ff4f87" },
    ],
    ambientProps: [
      { id: "node_warung", role: "ambient", kind: "prop", x: -1.35, z: CUTAWAY_Z - 1.05, radius: 0.32, height: 1.1, explicitColor: "#ff4f87" },
      { id: "node_lilis", role: "ambient", kind: "prop", x: 1.35, z: CUTAWAY_Z - 1.05, radius: 0.32, height: 1.1, explicitColor: "#38bdf8" },
    ],
    baseMaterialPalette: [
      { id: "cyber_indigo", albedoHex: "#0b1426", roughness: 0.92 },
      { id: "neon_wrapped_green", albedoHex: "#1ed760", roughness: 0.35 },
      { id: "koplo_magenta", albedoHex: "#ff4f87", roughness: 0.35 },
    ],
    hazardWatchlist: [
      "Enclosed dark cyber-chamber at z=80 isolated from sunlit exterior with hard cut (xfade: 0)",
    ],
  },
];

const midF = (id: number) => {
  const s = SHOTS.find((x) => x.id === id) ?? SHOTS[0];
  return Math.round((s.a + s.b) * 0.5);
};

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1,
    label: "Hook & Golden Silhouette Strut",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(1, midF(1)),
    actorMotions: [{ id: "dimas", mode: "walk", from: [-2.65, 0, -1.65], to: DIMAS_HOME_POS, durationSec: 4.1 }],
  },
  {
    id: 2,
    label: "Dimas Brags Top 1% Indie",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(2, midF(2)),
    speakingActor: { id: "dimas", pos: DIMAS_HOME_POS, isDialogue: true },
    maxSinglePoseSec: 1.8,
  },
  {
    id: 3,
    label: "Crowd Gathers Orbit Arc",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(3, midF(3)),
    requiredInFrameProps: ["warung_mas_agung"],
  },
  {
    id: 4,
    label: "Macro Phone Reveal Slide 0",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(4, midF(4)),
    requiredInFrameProps: ["wrapped_phone_dock"],
    audioCueFrame: 324,
    visualCueFrame: 325,
  },
  {
    id: 5,
    label: "Crash Zoom Dimas Shock",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(5, midF(5)),
    speakingActor: { id: "dimas", pos: DIMAS_HOME_POS, isDialogue: true },
    maxSinglePoseSec: 1.5,
  },
  {
    id: 6,
    label: "Macro Slide 1 Koplo 412 Jam",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(6, midF(6)),
    requiredInFrameProps: ["wrapped_phone_dock"],
    audioCueFrame: 476,
    visualCueFrame: 476,
  },
  {
    id: 7,
    label: "Parallax Reveal Mbak Rina Laughs",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(7, midF(7)),
    speakingActor: { id: "mbak_rina", pos: MBAK_RINA_POS, isDialogue: true },
    maxSinglePoseSec: 1.8,
  },
  {
    id: 8,
    label: "Dimas Blames Algorithm Dutch",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(8, midF(8)),
    speakingActor: { id: "dimas", pos: DIMAS_HOME_POS, isDialogue: true },
    maxSinglePoseSec: 1.9,
  },
  {
    id: 9,
    label: "Mas Agung Confesses Warung Speaker",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(9, midF(9)),
    speakingActor: { id: "mas_agung", pos: MAS_AGUNG_POS, isDialogue: true },
    maxSinglePoseSec: 2.0,
  },
  {
    id: 10,
    label: "Macro Slide 2 Rain Baby + Rack Focus",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(10, midF(10)),
    requiredInFrameProps: ["wrapped_phone_dock"],
  },
  {
    id: 11,
    label: "Bu Lilis Confesses Rp15rb Share",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(11, midF(11)),
    speakingActor: { id: "bu_lilis", pos: BU_LILIS_POS, isDialogue: true },
    maxSinglePoseSec: 2.1,
  },
  {
    id: 12,
    label: "Golden Hour Crane Sweep Perumahan",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(12, midF(12)),
  },
  {
    id: 13,
    label: "Cutaway A: 6 Neighbor Nodes Server",
    locationId: "loc_algo_cutaway",
    mood: ALGO_CYBER,
    camera: cameraFor(13, midF(13)),
    requiredInFrameProps: ["family_plan_router"],
    xfade: 0,
  },
  {
    id: 14,
    label: "Cutaway B: Orbit Koplo vs Indie Bars",
    locationId: "loc_algo_cutaway",
    mood: ALGO_CYBER,
    camera: cameraFor(14, midF(14)),
    requiredInFrameProps: ["hours_bar_chart"],
  },
  {
    id: 15,
    label: "Dimas Acts Wise Ikhlas",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(15, midF(15)),
    speakingActor: { id: "dimas", pos: DIMAS_HOME_POS, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
  },
  {
    id: 16,
    label: "OTS Phone Chime Tension",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(16, midF(16)),
  },
  {
    id: 17,
    label: "Macro Slide 3 Murottal & Crickets 98d",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(17, midF(17)),
    requiredInFrameProps: ["wrapped_phone_dock"],
    audioCueFrame: 1763,
    visualCueFrame: 1763,
  },
  {
    id: 18,
    label: "Pak RT Furious Ronda Callback",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(18, midF(18)),
    speakingActor: { id: "pak_rt", pos: PAK_RT_ANGRY_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
  },
  {
    id: 19,
    label: "Follow Track Dimas Sprints Away",
    locationId: "loc_perumahan_rt05",
    mood: GOLDEN_BREEZE,
    camera: cameraFor(19, midF(19)),
    actorMotions: [{ id: "dimas", mode: "run", from: DIMAS_HOME_POS, to: [-0.35, 0, -14.2], durationSec: 3.9 }],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Wrapped Akun Patungan RT 05 (Sok Indie, Aslinya Patungan Sekampung)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "perumahan_warung_kopi_teras",
    villageArchetype: "perumahan_lama_80an",
    primaryTimeMood: "golden_afternoon",
    contextualStructures: [
      "house_perumahan_kluster",
      "house_2f_balkon",
      "warung_kopi_teras_mas_agung",
      "server_algoritma_wrapped_cutaway",
    ],
    cc0AssetsUsed: [
      "boombox",
      "wooden_stool_01",
      "woodentable_01",
      "woodentable_02",
      "vintage_electric_kettle",
      "anthurium_botany_01",
      "calathea_orbifolia_01",
      "fern_02",
      "exterior_aircon_unit",
      "utility_box_01",
      "metal_trash_can",
      "water_manhole_cover",
    ],
    newAssetsAdded: [
      "src/core/wrappedProps.ts:createWrappedPhoneDisplayRig",
      "src/core/wrappedProps.ts:createAlgorithmCutawayRig",
      "src/core/architecture.ts:house_perumahan_kluster",
      "src/core/architecture.ts:house_2f_balkon",
      "src/core/cast.ts:createVillageCrowd",
    ],
    surpriseDevices: [
      "silhouette_or_reflection_reveal",
      "whip_pan_reaction_cut",
      "creative_world_cutaway",
      "foreground_vehicle_or_fence_frame",
    ],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "plat_nomor_rumah", "poster_kertas"],
    roadZoningApplied: true,
  },
};

export const BREAKDOWN_AUDIT = validateStoryBreakdown(STORY_BREAKDOWN);
