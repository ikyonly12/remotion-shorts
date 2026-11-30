// Declarative StoryBreakdown for CalibrationPBR (Iter 7 — Infinite Horizon Grounding, Real-World Spatial Logic, & Rich Atmosphere):
// Enforces >= 220m exterior horizon continuity, rail corridor setbacks, script-to-visual frustum matching, and 5 unseen stories.
import { CANONICAL_PROP_SCALE } from "../core/toon";
import { LocationBible, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../core/sceneBlueprint";
import { snapOnSurface } from "../core/propContract";

// 1. Forest Botanical Park Trail (centered at world z = -10, terrainRadiusM = 220m woodland valley)
const parkLawnZone = { id: "park_lawn", kind: "ground" as const, xMin: -24, xMax: 24, zMin: -76, zMax: 20, topY: 0 };
const parkSignAnchor = snapOnSurface(parkLawnZone, 1.82, -10.6, 0.42, 0.15);

const LOC_PARK: LocationBible = {
  id: "loc_park_trail",
  name: "Botanical Forest Park Trail",
  horizon: { biome: "forest_valley", terrainRadiusM: 220 },
  surfaces: [
    parkLawnZone,
    { id: "park_path", kind: "deck", xMin: -1.45, xMax: 1.45, zMin: -76, zMax: 20, topY: 0.02 },
  ],
  heroProps: [
    { id: "park_sign", role: "hero", kind: "sign", x: parkSignAnchor.x, y: 0, z: parkSignAnchor.z, radius: 0.42, height: 1.5, explicitColor: "#b0a388" },
    { id: "park_gazebo", role: "hero", kind: "gazebo", x: -2.9, y: 0, z: -18.5, radius: 1.65, height: 3.4, explicitColor: "#8c4e38" },
  ],
  ambientProps: [
    { id: "park_bench_w", role: "ambient", kind: "bench", x: -1.98, y: 0, z: -6.2, radius: 0.55, height: 0.85, explicitColor: "#7a5338" },
    { id: "park_bench_e", role: "ambient", kind: "bench", x: 1.98, y: 0, z: -13.5, radius: 0.55, height: 0.85, explicitColor: "#7a5338" },
  ],
  baseMaterialPalette: [
    { id: "moss_lawn", albedoHex: "#5b7444", roughness: 0.96 },
    { id: "cobble_path", albedoHex: "#8e877a", roughness: 0.92 },
    { id: "aged_teak", albedoHex: "#7a5338", roughness: 0.84 },
  ],
  hazardWatchlist: ["Keep signs & benches outside curb corridor x=[-1.65..1.65]", "Gaze horizon closes naturally into 220m woodland hills"],
};

// 2. Traditional School Classroom Interior (centered at world z = 26, real open rain window onto tree courtyard)
const LOC_CLASSROOM: LocationBible = {
  id: "loc_classroom",
  name: "Traditional School Classroom",
  horizon: { biome: "indoor_enclosed", terrainRadiusM: 220 },
  surfaces: [{ id: "class_floor", kind: "interior_floor", xMin: -3.1, xMax: 3.1, zMin: 22.5, zMax: 29.5, topY: 0 }],
  heroProps: [
    { id: "chalkboard", role: "hero", kind: "chalkboard", x: 0, y: 1.3, z: 22.58, radius: 0.4, height: 1.5, explicitColor: "#263d33" },
    { id: "rain_window", role: "hero", kind: "window", x: 2.96, y: 1.32, z: 25.65, radius: 0.25, height: 1.66, explicitColor: "#7d9ab5" },
    { id: "student_book", role: "hero", kind: "book", x: 1.58, y: 1.0, z: 26.2, radius: 0.25, height: 0.3, scaleVsHead: CANONICAL_PROP_SCALE.bookW / CANONICAL_PROP_SCALE.headWidthU, explicitColor: "#3d5e82" },
  ],
  ambientProps: [
    { id: "teacher_globe", role: "ambient", kind: "globe", x: -1.32, y: 0.78, z: 23.6, radius: 0.35, height: 0.5, explicitColor: "#3d7894" },
    { id: "desk_row0_l", role: "ambient", kind: "desk", x: -1.15, y: 0, z: 25.25, radius: 0.45, height: 0.76, explicitColor: "#7a5337" },
    { id: "desk_row1_r", role: "ambient", kind: "desk", x: 0.85, y: 0, z: 26.9, radius: 0.45, height: 0.76, explicitColor: "#7a5337" },
  ],
  baseMaterialPalette: [
    { id: "sage_dado", albedoHex: "#4d6657", roughness: 0.88 },
    { id: "cream_plaster", albedoHex: "#d4cbb8", roughness: 0.9 },
    { id: "slate_board", albedoHex: "#263d33", roughness: 0.92 },
  ],
  hazardWatchlist: ["Place actors beside desks (never intersecting desktop box Y=0.7..0.76)", "Frame open rain window when narration cues window view"],
};

// 3. Railroad Level Crossing (centered at z = 88: perpendicular paved road at z=88, tracks along Z, PJL hut at safe >=5.2m setback)
const LOC_RAILROAD: LocationBible = {
  id: "loc_rail_crossing",
  name: "Railroad Level Crossing & Guard Post",
  horizon: { biome: "suburban_rail", terrainRadiusM: 220 },
  surfaces: [
    { id: "rail_apron", kind: "ground", xMin: -28, xMax: 28, zMin: 20, zMax: 112, topY: 0 },
    { id: "rail_ballast", kind: "deck", xMin: -1.35, xMax: 1.35, zMin: 20, zMax: 112, topY: 0.14 },
  ],
  hazardCorridors: [
    { id: "active_rail_track", axis: "x", centerCoord: 0, halfWidth: 1.45, structureSetback: 3.8 },
  ],
  heroProps: [
    { id: "crossbuck_sign", role: "hero", kind: "sign", x: -2.45, y: 0, z: 84.5, radius: 0.35, height: 2.5, explicitColor: "#b0a388" },
    { id: "crossing_gate", role: "hero", kind: "barrier", x: 2.35, y: 0, z: 90.75, radius: 0.28, height: 1.2, explicitColor: "#c9972c" },
    {
      id: "commuter_umbrella",
      role: "hero",
      kind: "umbrella",
      x: -1.95,
      y: 0.14,
      z: 90.2,
      radius: 0.35,
      height: 1.65,
      scaleVsHead: CANONICAL_PROP_SCALE.umbrellaSpanU / CANONICAL_PROP_SCALE.headWidthU,
      explicitColor: "#2d4c68",
    },
  ],
  ambientProps: [
    { id: "pjl_guard_hut", role: "ambient", kind: "structure", x: 6.9, y: 0, z: 82.95, radius: 1.15, height: 2.8, explicitColor: "#c2ab7e" },
  ],
  baseMaterialPalette: [
    { id: "wet_asphalt", albedoHex: "#60646b", roughness: 0.86 },
    { id: "granite_ballast", albedoHex: "#7a736a", roughness: 0.96 },
    { id: "steel_rail", albedoHex: "#8e969e", roughness: 0.3, metalness: 0.85 },
  ],
  hazardWatchlist: [
    "Inhabited buildings strictly clear >= 5.25m setback from active steel rails",
    "Pedestrians & guard wait cleanly behind road STOP line outside barrier & pedestal footprint",
  ],
};

// 4. Hilltop Starlit Camp Clearing (group positioned at world z = 52, surrounded 360° by 220m forest hills)
const LOC_CAMP: LocationBible = {
  id: "loc_camp_clearing",
  name: "Hilltop Starlit Camp Clearing",
  horizon: { biome: "forest_valley", terrainRadiusM: 220 },
  surfaces: [{ id: "camp_earth", kind: "ground", xMin: -20, xMax: 20, zMin: 28, zMax: 65, topY: 0 }],
  heroProps: [
    { id: "campfire_pit", role: "hero", kind: "campfire", x: 0.45, y: 0, z: 48.5, radius: 0.52, height: 0.45, explicitColor: "#7a7772" },
    { id: "canvas_tent", role: "hero", kind: "tent", x: -1.65, y: 0, z: 46.6, radius: 1.12, height: 1.45, explicitColor: "#5a6e4c" },
    { id: "camp_skewer", role: "hero", kind: "skewer", x: 1.18, y: 0, z: 47.25, radius: 0.25, height: 1.25, explicitColor: "#8c613e" },
  ],
  ambientProps: [
    { id: "camp_log_w", role: "ambient", kind: "bench", x: -0.5, y: 0, z: 49.65, radius: 0.3, height: 0.34, explicitColor: "#6b472f" },
    { id: "camp_log_e", role: "ambient", kind: "bench", x: 1.65, y: 0, z: 48.35, radius: 0.3, height: 0.34, explicitColor: "#6b472f" },
  ],
  baseMaterialPalette: [
    { id: "woodland_earth", albedoHex: "#525e3c", roughness: 0.96 },
    { id: "canvas_olive", albedoHex: "#5a6e4c", roughness: 0.9 },
    { id: "ember_glow", albedoHex: "#b84414", roughness: 0.7 },
  ],
  hazardWatchlist: ["Keep camera outside fire pit embers radius 0.65m", "Ring clearing 360° with deep forest hills so night horizon stays grounded"],
};

// 5. Urban Breeze-Block Rooftop Terrace (group positioned at z = 131, grounded on 220m 54-building urban district)
const roofTerraceZone = { id: "roof_terrace", kind: "terrace" as const, xMin: -3.22, xMax: 3.22, zMin: 121.7, zMax: 134.3, topY: 0 };
export const ROOF_STALL_ANCHOR = snapOnSurface(roofTerraceZone, -2.05, 127.8, 0.78, 0.12);
export const ROOF_SIGN_ANCHOR = snapOnSurface(roofTerraceZone, 0.25, 124.2, 0.42, 0.15);

const LOC_ROOFTOP: LocationBible = {
  id: "loc_rooftop",
  name: "Urban Breeze-Block Rooftop Terrace",
  horizon: { biome: "urban_district", terrainRadiusM: 220 },
  surfaces: [roofTerraceZone],
  heroProps: [
    { id: "rooftop_stall", role: "hero", kind: "stall", x: ROOF_STALL_ANCHOR.x, y: 0, z: ROOF_STALL_ANCHOR.z, radius: 0.78, height: 2.15, explicitColor: "#b2a489" },
    { id: "rooftop_sign", role: "hero", kind: "sign", x: ROOF_SIGN_ANCHOR.x, y: 0, z: ROOF_SIGN_ANCHOR.z, radius: 0.42, height: 1.5, explicitColor: "#b0a388" },
    { id: "water_toren", role: "hero", kind: "tower", x: -2.35, y: 0, z: 122.9, radius: 0.6, height: 2.8, explicitColor: "#2d4c68" },
  ],
  ambientProps: [
    { id: "roof_bulkhead", role: "ambient", kind: "structure", x: 2.1, y: 0, z: 122.75, radius: 0.85, height: 2.25, explicitColor: "#98968f" },
    { id: "roof_planter", role: "ambient", kind: "planter", x: 2.75, y: 0, z: 129.4, radius: 0.38, height: 0.46, explicitColor: "#9e5c48" },
    { id: "bistro_table", role: "ambient", kind: "table", x: 1.05, y: 0, z: 129.45, radius: 0.45, height: 0.78, explicitColor: "#754f34" },
  ],
  baseMaterialPalette: [
    { id: "terrace_concrete", albedoHex: "#98968f", roughness: 0.92 },
    { id: "terracotta_brick", albedoHex: "#9e5c48", roughness: 0.88 },
    { id: "tank_steel", albedoHex: "#2d4c68", roughness: 0.42, metalness: 0.2 },
  ],
  hazardWatchlist: ["Terrace slab grounded on full 9m building shaft + 220m city blocks below", "All stalls/signs snap strictly inside roof_terrace"],
};

export const CALIBRATION_BEATS: StoryBeat[] = [
  // World A: Misty Dawn Botanical Park
  {
    id: 1,
    label: "Crane Mist Establish",
    locationId: "loc_park_trail",
    mood: { timeOfDay: "dawn", weather: "mist", tone: "hopeful" },
    camera: { pos: [2.45, 3.15, 2.0], look: [-0.25, 0.9, -9.0], fov: 56, roll: 0 },
    beatIntent: "Elevated bird's-eye mist gliding over park trail backed by deep forest valley",
    requiredInFrameProps: ["park_gazebo", "park_sign"],
  },
  {
    id: 2,
    label: "Bench OTS & Park Sign",
    locationId: "loc_park_trail",
    mood: { timeOfDay: "dawn", weather: "mist", tone: "hopeful" },
    camera: { pos: [-1.1, 1.34, -2.1], look: [0.15, 1.18, -8.4], fov: 50, roll: 0 },
    beatIntent: "Conversational OTS past jogger & botanist with snapped park plaque & deep treeline",
    requiredInFrameProps: ["park_sign"],
  },
  // World B: Rainy Morning Classroom Interior ("Di balik jendela" frames real open rainy window!)
  {
    id: 3,
    label: "Classroom Rain Window Wide",
    locationId: "loc_classroom",
    mood: { timeOfDay: "morning", weather: "rain", tone: "melancholy", indoor: true },
    camera: { pos: [-2.1, 1.54, 29.1], look: [1.45, 1.52, 24.7], fov: 64, roll: 0 },
    beatIntent: "Corner classroom shot explicitly framing rain window onto green courtyard trees & rain",
    requiredInFrameProps: ["rain_window", "student_book"],
  },
  {
    id: 4,
    label: "Student Book Shallow CU",
    locationId: "loc_classroom",
    mood: { timeOfDay: "morning", weather: "rain", tone: "melancholy", indoor: true },
    camera: { pos: [0.35, 1.34, 28.1], look: [1.55, 1.3, 26.2], fov: 38, roll: 0 },
    beatIntent: "Shallow-DOF CU on student holding canonical book beside chalkboard",
    requiredInFrameProps: ["student_book"],
  },
  // World C: Stormy Dusk Railroad Level Crossing
  {
    id: 5,
    label: "Worm's-Eye Rail Crossing",
    locationId: "loc_rail_crossing",
    mood: { timeOfDay: "dusk", weather: "storm", tone: "tense" },
    camera: { pos: [-0.85, 0.36, 97.0], look: [-0.25, 1.45, 84.5], fov: 66, roll: 0 },
    beatIntent: "Low trackside wide along rails & perpendicular crossing road into distant storm forest",
    requiredInFrameProps: ["crossbuck_sign", "commuter_umbrella"],
  },
  {
    id: 6,
    label: "Storm Road Crossing 2-Shot",
    locationId: "loc_rail_crossing",
    mood: { timeOfDay: "dusk", weather: "storm", tone: "tense" },
    camera: { pos: [-0.15, 1.44, 99.0], look: [-0.05, 1.32, 87.5], fov: 58, roll: 0.05 },
    beatIntent: "Dutch 2-shot behind perpendicular road STOP bars with commuter 214u umbrella & clear PJL guard",
    requiredInFrameProps: ["commuter_umbrella", "crossing_gate", "crossbuck_sign"],
  },
  // World D: Clear Starlit Night Campfire Clearing
  {
    id: 7,
    label: "Starlit Camp Wide",
    locationId: "loc_camp_clearing",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [1.95, 1.48, 55.4], look: [-0.45, 1.28, 47.2], fov: 58, roll: 0 },
    beatIntent: "Wide camp clearing uniting starry night sky, tent, logs, fireflies, embers & 360 forest ridge",
    requiredInFrameProps: ["canvas_tent", "campfire_pit"],
  },
  {
    id: 8,
    label: "Fireside Embers CU",
    locationId: "loc_camp_clearing",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [-1.45, 1.02, 50.65], look: [0.85, 1.05, 47.65], fov: 42, roll: 0 },
    beatIntent: "Intimate warm fireside close-up with bright rising embers & woodland fireflies",
    requiredInFrameProps: ["camp_skewer", "campfire_pit"],
  },
  // World E: Golden Breeze Rooftop Terrace
  {
    id: 9,
    label: "Rooftop Breezeway OTS",
    locationId: "loc_rooftop",
    mood: { timeOfDay: "golden", weather: "breeze", tone: "cozy", hasSteamCue: true },
    camera: { pos: [2.35, 1.44, 133.6], look: [-0.45, 1.24, 127.6], fov: 54, roll: 0 },
    beatIntent: "Parapet OTS framing snapped stall, barista, rooftop sign, water tower & steam over city skyline",
    requiredInFrameProps: ["rooftop_stall", "rooftop_sign", "water_toren"],
  },
  {
    id: 10,
    label: "High Rooftop City Reveal",
    locationId: "loc_rooftop",
    mood: { timeOfDay: "golden", weather: "breeze", tone: "cozy", hasSteamCue: true },
    camera: { pos: [2.75, 2.72, 134.1], look: [-0.85, 0.85, 125.0], fov: 58, roll: 0 },
    beatIntent: "Elevated rooftop corner reveal overlooking dense lower urban district & warm sunset haze",
    requiredInFrameProps: ["rooftop_stall", "water_toren"],
  },
];

export const CALIBRATION_BREAKDOWN: StoryBreakdown = {
  title: "Anti-Overfit Five-World Grounded Horizon & Logic Breakdown",
  locations: [LOC_PARK, LOC_CLASSROOM, LOC_RAILROAD, LOC_CAMP, LOC_ROOFTOP],
  beats: CALIBRATION_BEATS,
};

export const CALIBRATION_AUDIT = validateStoryBreakdown(CALIBRATION_BREAKDOWN);
