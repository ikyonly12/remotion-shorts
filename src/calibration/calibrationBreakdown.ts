// Declarative StoryBreakdown for CalibrationPBR (Iter 6 — Anti-Overfit Verification):
// Uses 5 completely unseen Location x Mood x Camera Shot Grammars (zero overlap with Iter 5 bridges/living room/market/underwater/pier).
import { CANONICAL_PROP_SCALE } from "../core/toon";
import { LocationBible, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../core/sceneBlueprint";
import { snapOnSurface } from "../core/propContract";

// 1. Forest Botanical Park Trail (centered at world z = -10, x = -18..18)
const parkLawnZone = { id: "park_lawn", kind: "ground" as const, xMin: -16, xMax: 16, zMin: -25, zMax: 8, topY: 0 };
const parkSignAnchor = snapOnSurface(parkLawnZone, 2.18, -10.4, 0.42, 0.15);

const LOC_PARK: LocationBible = {
  id: "loc_park_trail",
  name: "Botanical Forest Park Trail",
  surfaces: [
    parkLawnZone,
    { id: "park_path", kind: "deck", xMin: -1.45, xMax: 1.45, zMin: -25, zMax: 8, topY: 0.02 },
  ],
  heroProps: [
    { id: "park_sign", role: "hero", kind: "sign", x: parkSignAnchor.x, y: 0, z: parkSignAnchor.z, radius: 0.42, height: 1.5, explicitColor: "#b0a388" },
    { id: "park_gazebo", role: "hero", kind: "gazebo", x: -3.1, y: 0, z: -18.5, radius: 1.65, height: 3.4, explicitColor: "#8c4e38" },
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
  hazardWatchlist: ["Keep signs & benches outside curb corridor x=[-1.65..1.65]", "Preserve sightline past overhanging oak boughs in crane reveal"],
};

// 2. Traditional School Classroom Interior (centered at world z = 26)
const LOC_CLASSROOM: LocationBible = {
  id: "loc_classroom",
  name: "Traditional School Classroom",
  surfaces: [{ id: "class_floor", kind: "interior_floor", xMin: -2.9, xMax: 2.9, zMin: 22.5, zMax: 29.5, topY: 0 }],
  heroProps: [
    { id: "chalkboard", role: "hero", kind: "chalkboard", x: 0, y: 1.3, z: 22.58, radius: 0.4, height: 1.5, explicitColor: "#263d33" },
    { id: "teacher_globe", role: "hero", kind: "globe", x: -1.32, y: 0.78, z: 23.6, radius: 0.35, height: 0.5, explicitColor: "#3d7894" },
    { id: "student_book", role: "hero", kind: "book", x: 1.42, y: 1.0, z: 25.45, radius: 0.25, height: 0.3, scaleVsHead: CANONICAL_PROP_SCALE.bookW / CANONICAL_PROP_SCALE.headWidthU, explicitColor: "#3d5e82" },
  ],
  ambientProps: [
    { id: "desk_row0_l", role: "ambient", kind: "desk", x: -1.15, y: 0, z: 25.25, radius: 0.45, height: 0.76, explicitColor: "#7a5337" },
    { id: "desk_row1_r", role: "ambient", kind: "desk", x: 0.85, y: 0, z: 26.9, radius: 0.45, height: 0.76, explicitColor: "#7a5337" },
  ],
  baseMaterialPalette: [
    { id: "sage_dado", albedoHex: "#4d6657", roughness: 0.88 },
    { id: "cream_plaster", albedoHex: "#d4cbb8", roughness: 0.9 },
    { id: "slate_board", albedoHex: "#263d33", roughness: 0.92 },
  ],
  hazardWatchlist: ["Place actors beside desks (never intersecting desktop box Y=0.7..0.76)", "Keep camera inside room bounds |x|<2.8, z<29.2"],
};

// 3. Railroad Track Crossing & Signal Post (group positioned at world z = 88 -> local z + 88)
const LOC_RAILROAD: LocationBible = {
  id: "loc_rail_crossing",
  name: "Railroad Crossing & Signal Post",
  surfaces: [
    { id: "rail_apron", kind: "ground", xMin: -14, xMax: 14, zMin: 62, zMax: 98, topY: 0 },
    { id: "rail_ballast", kind: "deck", xMin: -1.35, xMax: 1.35, zMin: 62, zMax: 98, topY: 0.14 },
  ],
  heroProps: [
    { id: "crossbuck_sign", role: "hero", kind: "sign", x: -1.72, y: 0, z: 82.8, radius: 0.38, height: 2.5, explicitColor: "#b0a388" },
    { id: "crossing_gate", role: "hero", kind: "barrier", x: 1.82, y: 0, z: 84.2, radius: 0.32, height: 1.2, explicitColor: "#c9972c" },
    {
      id: "commuter_umbrella",
      role: "hero",
      kind: "umbrella",
      x: -2.02,
      y: 0,
      z: 85.4,
      radius: 0.35,
      height: 1.65,
      scaleVsHead: CANONICAL_PROP_SCALE.umbrellaSpanU / CANONICAL_PROP_SCALE.headWidthU,
      explicitColor: "#2d4c68",
    },
  ],
  ambientProps: [
    { id: "guard_hut", role: "ambient", kind: "structure", x: 3.65, y: 0, z: 80.0, radius: 1.15, height: 2.8, explicitColor: "#c2ab7e" },
  ],
  baseMaterialPalette: [
    { id: "wet_asphalt", albedoHex: "#6b6d72", roughness: 0.88 },
    { id: "granite_ballast", albedoHex: "#7c756c", roughness: 0.96 },
    { id: "steel_rail", albedoHex: "#8e969e", roughness: 0.3, metalness: 0.85 },
  ],
  hazardWatchlist: ["Active steel rail corridor x=[-1.35..1.35]: keep waiting actors & worm's-eye rig clear |x|>=1.15", "Diagonal striped barrier swings near z=84.2"],
};

// 4. Hilltop Starlit Camp Clearing (group positioned at world z = 52 -> local z + 52)
const LOC_CAMP: LocationBible = {
  id: "loc_camp_clearing",
  name: "Hilltop Starlit Camp Clearing",
  surfaces: [{ id: "camp_earth", kind: "ground", xMin: -14, xMax: 14, zMin: 32, zMax: 60, topY: 0 }],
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
  hazardWatchlist: ["Keep camera outside fire pit embers radius 0.65m", "Avoid clipping canvas tent ridge pole at x=-1.65, z=46.6"],
};

// 5. Urban Breeze-Block Rooftop Terrace (group positioned at world z = 131 -> terrace [x:-3.4..3.4, z:121.5..134.5, y:0])
const roofTerraceZone = { id: "roof_terrace", kind: "terrace" as const, xMin: -3.22, xMax: 3.22, zMin: 121.7, zMax: 134.3, topY: 0 };
export const ROOF_STALL_ANCHOR = snapOnSurface(roofTerraceZone, -2.05, 127.8, 0.78, 0.12);
export const ROOF_SIGN_ANCHOR = snapOnSurface(roofTerraceZone, 0.25, 124.2, 0.42, 0.15);

const LOC_ROOFTOP: LocationBible = {
  id: "loc_rooftop",
  name: "Urban Breeze-Block Rooftop Terrace",
  surfaces: [roofTerraceZone],
  heroProps: [
    { id: "rooftop_stall", role: "hero", kind: "stall", x: ROOF_STALL_ANCHOR.x, y: 0, z: ROOF_STALL_ANCHOR.z, radius: 0.78, height: 2.15, explicitColor: "#b2a489" },
    { id: "rooftop_sign", role: "hero", kind: "sign", x: ROOF_SIGN_ANCHOR.x, y: 0, z: ROOF_SIGN_ANCHOR.z, radius: 0.42, height: 1.5, explicitColor: "#b0a388" },
    { id: "water_toren", role: "hero", kind: "tower", x: -2.35, y: 0, z: 122.9, radius: 0.6, height: 2.8, explicitColor: "#2d4c68" },
  ],
  ambientProps: [
    { id: "roof_bulkhead", role: "ambient", kind: "structure", x: 2.1, y: 0, z: 122.75, radius: 0.85, height: 2.25, explicitColor: "#98968f" },
    { id: "roof_planter", role: "ambient", kind: "planter", x: 2.75, y: 0, z: 129.4, radius: 0.38, height: 0.46, explicitColor: "#9e5c48" },
  ],
  baseMaterialPalette: [
    { id: "terrace_concrete", albedoHex: "#98968f", roughness: 0.92 },
    { id: "terracotta_brick", albedoHex: "#9e5c48", roughness: 0.88 },
    { id: "tank_steel", albedoHex: "#2d4c68", roughness: 0.42, metalness: 0.2 },
  ],
  hazardWatchlist: ["Terrace edge drop-off beyond |x|>3.22: all stalls/signs must snap inside roof_terrace", "Keep parapet wall x=±3.25 visible framing foreground OTS cleanly"],
};

export const CALIBRATION_BEATS: StoryBeat[] = [
  // World A: Misty Dawn Botanical Park
  {
    id: 1,
    label: "Crane Mist Establish",
    locationId: "loc_park_trail",
    mood: { timeOfDay: "dawn", weather: "mist", tone: "hopeful" },
    camera: { pos: [2.45, 3.15, 2.0], look: [-0.25, 0.9, -9.0], fov: 56, roll: 0 },
    beatIntent: "Elevated bird's-eye morning mist sweeping over cobblestone park trail",
  },
  {
    id: 2,
    label: "Bench OTS & Park Sign",
    locationId: "loc_park_trail",
    mood: { timeOfDay: "dawn", weather: "mist", tone: "hopeful" },
    camera: { pos: [-1.15, 1.34, -2.55], look: [-0.05, 1.18, -8.4], fov: 48, roll: 0 },
    beatIntent: "Conversational OTS past jogger & botanist with snapped park plaque",
  },
  // World B: Rainy Morning Classroom Interior
  {
    id: 3,
    label: "Classroom Window Wide",
    locationId: "loc_classroom",
    mood: { timeOfDay: "morning", weather: "rain", tone: "melancholy", indoor: true },
    camera: { pos: [-2.3, 2.02, 28.55], look: [0.5, 1.38, 23.6], fov: 60, roll: 0 },
    beatIntent: "Corner wide showing wainscoting, chalkboard, desks & tall rain window",
  },
  {
    id: 4,
    label: "Student Book Shallow CU",
    locationId: "loc_classroom",
    mood: { timeOfDay: "morning", weather: "rain", tone: "melancholy", indoor: true },
    camera: { pos: [0.35, 1.34, 27.5], look: [1.35, 1.3, 25.45], fov: 38, roll: 0 },
    beatIntent: "Shallow-DOF CU on student holding canonical book beside chalkboard",
  },
  // World C: Stormy Dusk Railroad Crossing
  {
    id: 5,
    label: "Worm's-Eye Rail Crossing",
    locationId: "loc_rail_crossing",
    mood: { timeOfDay: "dusk", weather: "storm", tone: "tense" },
    camera: { pos: [-1.18, 0.34, 92.0], look: [0.15, 1.52, 82.5], fov: 68, roll: 0 },
    beatIntent: "Low trackside wide along wet steel rails toward barrier & signal mast",
  },
  {
    id: 6,
    label: "Storm Dutch Umbrella 2-Shot",
    locationId: "loc_rail_crossing",
    mood: { timeOfDay: "dusk", weather: "storm", tone: "tense" },
    camera: { pos: [-3.1, 1.38, 88.9], look: [0.0, 1.32, 83.8], fov: 54, roll: 0.08 },
    beatIntent: "Dutch diagonal 2-shot verifying canonical 214u umbrella over head & railway guard",
  },
  // World D: Clear Starlit Night Campfire Clearing
  {
    id: 7,
    label: "Starlit Camp Wide",
    locationId: "loc_camp_clearing",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [1.95, 1.48, 55.4], look: [-0.45, 1.28, 47.2], fov: 58, roll: 0 },
    beatIntent: "Wide camp clearing uniting starry night sky, tent, logs, fireflies & warm fire",
  },
  {
    id: 8,
    label: "Fireside Embers CU",
    locationId: "loc_camp_clearing",
    mood: { timeOfDay: "night", weather: "clear", tone: "warm", hasWarmSource: true },
    camera: { pos: [-1.45, 1.02, 50.65], look: [0.85, 1.05, 47.65], fov: 42, roll: 0 },
    beatIntent: "Intimate warm fireside close-up with rising embers and campfire bounce",
  },
  // World E: Golden Breeze Rooftop Terrace
  {
    id: 9,
    label: "Rooftop Breezeway OTS",
    locationId: "loc_rooftop",
    mood: { timeOfDay: "golden", weather: "breeze", tone: "cozy", hasSteamCue: true },
    camera: { pos: [2.35, 1.44, 133.6], look: [-0.45, 1.24, 127.6], fov: 54, roll: 0 },
    beatIntent: "Parapet OTS framing snapped stall, barista, rooftop sign & water tower cleanly inside frame",
  },
  {
    id: 10,
    label: "High Rooftop Skyline Reveal",
    locationId: "loc_rooftop",
    mood: { timeOfDay: "golden", weather: "breeze", tone: "cozy", hasSteamCue: true },
    camera: { pos: [2.45, 2.65, 133.25], look: [-0.75, 0.85, 125.0], fov: 54, roll: 0 },
    beatIntent: "Elevated rooftop reveal showing snapped stall inside terrace & golden city skyline",
  },
];

export const CALIBRATION_BREAKDOWN: StoryBreakdown = {
  title: "Anti-Overfit Five-World Calibration Breakdown",
  locations: [LOC_PARK, LOC_CLASSROOM, LOC_RAILROAD, LOC_CAMP, LOC_ROOFTOP],
  beats: CALIBRATION_BEATS,
};

export const CALIBRATION_AUDIT = validateStoryBreakdown(CALIBRATION_BREAKDOWN);
