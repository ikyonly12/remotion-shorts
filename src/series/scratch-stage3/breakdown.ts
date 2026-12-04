// Stage 3 scratch breakdown (S1a layout-grammar proof fixture — NOT an episode).
// Three streets, three layouts, one warung each. Surfaces are the EXACT
// zones `computeStreetSurfaceZones` returns for these seeds (dumped
// headlessly from src/core/architecture.ts), offset by each street-group
// position — so qa_world_audit replays the same geometry and the
// breakdown declares it faithfully. Each street carries a "proof prop"
// that only exists on its layout's geometry: a bin + plant on the bend's
// side leg, a chair on the plaza pad, a chair on the dead-end turnaround.
import { LocationBible, MoodInput, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

const MORNING_MIST: MoodInput = { timeOfDay: "morning", weather: "mist", tone: "hopeful", hasWarmSource: true };

export const WARUNG_A_POS: V3 = [5.3, 0, -4];
export const WARUNG_B_POS: V3 = [5.3, 0, -74];
export const WARUNG_C_POS: V3 = [5.3, 0, -144];

const LOC_STREET_A: LocationBible = {
  id: "street_a_bend",
  name: "Scratch Street A — bend (turns right at z = +6.55, side leg to x = +17.2)",
  horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -4] },
  surfaces: [
    { id: "sc3_a_road_leg_main_a", kind: "road", xMin: -2.85, xMax: -2.63, zMin: -20, zMax: 6.55, topY: 0.006 },
    { id: "sc3_a_road_leg_main_b", kind: "road", xMin: -1.95, xMax: 2.85, zMin: -20, zMax: 6.55, topY: 0.006 },
    { id: "sc3_a_gutter_water_leg_main", kind: "water", xMin: -2.51, xMax: -2.07, zMin: -20, zMax: 6.55, topY: 0.025 },
    { id: "sc3_a_ground_leg_main_west", kind: "ground", xMin: -13, xMax: -2.85, zMin: -22, zMax: 8.55, topY: -0.02 },
    { id: "sc3_a_ground_leg_main_east", kind: "ground", xMin: 2.85, xMax: 13, zMin: -22, zMax: 8.55, topY: -0.02 },
    { id: "sc3_a_road_leg_side", kind: "road", xMin: 1.5, xMax: 17.2, zMin: 3.7, zMax: 9.4, topY: 0.006 },
    { id: "sc3_a_ground_leg_side_south", kind: "ground", xMin: -0.5, xMax: 19.2, zMin: -6.45, zMax: 3.7, topY: -0.02 },
    { id: "sc3_a_ground_leg_side_north", kind: "ground", xMin: -0.5, xMax: 19.2, zMin: 9.4, zMax: 19.55, topY: -0.02 },
    { id: "sc3_a_road_corner", kind: "road", xMin: -2.85, xMax: 2.85, zMin: 3.7, zMax: 9.4, topY: 0.006 },
    { id: "sc3_a_lot_right", kind: "terrace", xMin: 3.2, xMax: 7.4, zMin: -7, zMax: -1, topY: 0 },
  ],
  hazardCorridors: [
    { id: "sc3_a_road", axis: "x", centerCoord: 0, halfWidth: 1.95, structureSetback: 0.45 },
  ],
  heroProps: [
    { id: "warung_a", role: "hero", kind: "shop", x: 5.3, y: 0, z: -4, radius: 1.3, height: 3.9, explicitColor: "#a85a3a" },
    { id: "meja_warung_a", role: "hero", kind: "table", x: 4.2, y: 0, z: -2.2, radius: 0.3, height: 0.72, explicitColor: "#7a5838" },
  ],
  ambientProps: [
    { id: "kursi_warung_a", role: "ambient", kind: "chair", x: 5.2, y: 0, z: -2, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
    { id: "trash_can_a", role: "ambient", kind: "bin", x: 2.6, y: 0, z: -8.8, radius: 0.2, height: 0.72, explicitColor: "#5c6670" },
    { id: "pot_anthurium_a", role: "ambient", kind: "plant", x: 3.3, y: 0, z: -0.5, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
    // Proof props: only exist because the street bends.
    { id: "trash_can_bend", role: "ambient", kind: "bin", x: 10, y: 0, z: 6.5, radius: 0.2, height: 0.72, explicitColor: "#5c6670" },
    { id: "pot_side_leg", role: "ambient", kind: "plant", x: 12, y: 0, z: 1, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
  ],
  baseMaterialPalette: [
    { id: "clay_plaster", albedoHex: "#c8a887", roughness: 0.9 },
    { id: "asphalt_road", albedoHex: "#6a6660", roughness: 0.94 },
    { id: "clay_roof", albedoHex: "#a85a3a", roughness: 0.88 },
  ],
  hazardWatchlist: ["Side leg runs to x = +17.2 — props on it are on real road/ground, not void"],
};

const LOC_STREET_B: LocationBible = {
  id: "street_b_plaza",
  name: "Scratch Street B — plaza (widened z [-70, -58.25], sitting pad on the west side)",
  horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -70] },
  surfaces: [
    { id: "sc3_b_road_leg_a_a", kind: "road", xMin: -2.85, xMax: -2.63, zMin: -90, zMax: -70, topY: 0.006 },
    { id: "sc3_b_road_leg_a_b", kind: "road", xMin: -1.95, xMax: 2.85, zMin: -90, zMax: -70, topY: 0.006 },
    { id: "sc3_b_gutter_water_leg_a", kind: "water", xMin: -2.51, xMax: -2.07, zMin: -90, zMax: -70, topY: 0.025 },
    { id: "sc3_b_ground_leg_a_west", kind: "ground", xMin: -13, xMax: -2.85, zMin: -92, zMax: -70, topY: -0.02 },
    { id: "sc3_b_ground_leg_a_east", kind: "ground", xMin: 2.85, xMax: 13, zMin: -92, zMax: -68, topY: -0.02 },
    { id: "sc3_b_road_leg_plaza_a", kind: "road", xMin: -4.01, xMax: -3.79, zMin: -70, zMax: -58.25, topY: 0.006 },
    { id: "sc3_b_road_leg_plaza_b", kind: "road", xMin: -3.11, xMax: 4.01, zMin: -70, zMax: -58.25, topY: 0.006 },
    { id: "sc3_b_gutter_water_leg_plaza", kind: "water", xMin: -3.67, xMax: -3.23, zMin: -70, zMax: -58.25, topY: 0.025 },
    { id: "sc3_b_ground_leg_plaza_west", kind: "ground", xMin: -13, xMax: -4.01, zMin: -72, zMax: -56.25, topY: -0.02 },
    { id: "sc3_b_ground_leg_plaza_east", kind: "ground", xMin: 4.01, xMax: 13, zMin: -72, zMax: -56.25, topY: -0.02 },
    { id: "sc3_b_road_leg_b_a", kind: "road", xMin: -2.85, xMax: -2.63, zMin: -58.25, zMax: -50, topY: 0.006 },
    { id: "sc3_b_road_leg_b_b", kind: "road", xMin: -1.95, xMax: 2.85, zMin: -58.25, zMax: -50, topY: 0.006 },
    { id: "sc3_b_gutter_water_leg_b", kind: "water", xMin: -2.51, xMax: -2.07, zMin: -58.25, zMax: -50, topY: 0.025 },
    { id: "sc3_b_ground_leg_b_west", kind: "ground", xMin: -13, xMax: -2.85, zMin: -58.25, zMax: -48, topY: -0.02 },
    { id: "sc3_b_ground_leg_b_east", kind: "ground", xMin: 2.85, xMax: 13, zMin: -60.25, zMax: -48, topY: -0.02 },
    { id: "sc3_b_plaza_pad", kind: "terrace", xMin: -5.17, xMax: -4.01, zMin: -70, zMax: -58.25, topY: 0.14 },
    { id: "sc3_b_lot_right", kind: "terrace", xMin: 3.2, xMax: 7.4, zMin: -77, zMax: -71, topY: 0 },
  ],
  hazardCorridors: [
    { id: "sc3_b_road", axis: "x", centerCoord: 0, halfWidth: 1.95, structureSetback: 0.45 },
  ],
  heroProps: [
    { id: "warung_b", role: "hero", kind: "shop", x: 5.3, y: 0, z: -74, radius: 1.3, height: 3.9, explicitColor: "#a85a3a" },
    { id: "meja_warung_b", role: "hero", kind: "table", x: 4.2, y: 0, z: -72.2, radius: 0.3, height: 0.72, explicitColor: "#7a5838" },
  ],
  ambientProps: [
    { id: "kursi_warung_b", role: "ambient", kind: "chair", x: 5.2, y: 0, z: -72, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
    { id: "trash_can_b", role: "ambient", kind: "bin", x: 2.6, y: 0, z: -78.8, radius: 0.2, height: 0.72, explicitColor: "#5c6670" },
    { id: "pot_anthurium_b", role: "ambient", kind: "plant", x: 3.3, y: 0, z: -70.5, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
    // Proof props: only exist because the plaza widens the street.
    { id: "kursi_plaza", role: "ambient", kind: "chair", x: -4.6, y: 0.14, z: -64, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
    { id: "pot_plaza", role: "ambient", kind: "plant", x: 5.5, y: 0, z: -64, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
  ],
  baseMaterialPalette: [
    { id: "clay_plaster", albedoHex: "#c8a887", roughness: 0.9 },
    { id: "asphalt_road", albedoHex: "#6a6660", roughness: 0.94 },
    { id: "clay_roof", albedoHex: "#a85a3a", roughness: 0.88 },
  ],
  hazardWatchlist: ["Plaza pad is a raised terrace (topY 0.14) — the chair stands ON it, not in the gutter"],
};

const LOC_STREET_C: LocationBible = {
  id: "street_c_dead_end",
  name: "Scratch Street C — dead end (turnaround z [-127, -119.5], end-cap building at z = -117.5)",
  horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -140] },
  surfaces: [
    { id: "sc3_c_road_leg_main_a", kind: "road", xMin: -2.85, xMax: -2.63, zMin: -160, zMax: -120, topY: 0.006 },
    { id: "sc3_c_road_leg_main_b", kind: "road", xMin: -1.95, xMax: 2.85, zMin: -160, zMax: -120, topY: 0.006 },
    { id: "sc3_c_gutter_water_leg_main", kind: "water", xMin: -2.51, xMax: -2.07, zMin: -160, zMax: -120, topY: 0.025 },
    { id: "sc3_c_ground_leg_main_west", kind: "ground", xMin: -13, xMax: -2.85, zMin: -162, zMax: -118, topY: -0.02 },
    { id: "sc3_c_ground_leg_main_east", kind: "ground", xMin: 2.85, xMax: 13, zMin: -162, zMax: -118, topY: -0.02 },
    { id: "sc3_c_road_turnaround", kind: "road", xMin: -3.5, xMax: 3.5, zMin: -127, zMax: -119.5, topY: 0.006 },
    { id: "sc3_c_endcap_terrace", kind: "terrace", xMin: -3, xMax: 3, zMin: -119.5, zMax: -115.5, topY: 0 },
    { id: "sc3_c_lot_right", kind: "terrace", xMin: 3.2, xMax: 7.4, zMin: -147, zMax: -141, topY: 0 },
  ],
  hazardCorridors: [
    { id: "sc3_c_road", axis: "x", centerCoord: 0, halfWidth: 1.95, structureSetback: 0.45 },
  ],
  heroProps: [
    { id: "warung_c", role: "hero", kind: "shop", x: 5.3, y: 0, z: -144, radius: 1.3, height: 3.9, explicitColor: "#a85a3a" },
    { id: "meja_warung_c", role: "hero", kind: "table", x: 4.2, y: 0, z: -142.2, radius: 0.3, height: 0.72, explicitColor: "#7a5838" },
  ],
  ambientProps: [
    { id: "kursi_warung_c", role: "ambient", kind: "chair", x: 5.2, y: 0, z: -142, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
    { id: "trash_can_c", role: "ambient", kind: "bin", x: 2.6, y: 0, z: -148.8, radius: 0.2, height: 0.72, explicitColor: "#5c6670" },
    { id: "pot_anthurium_c", role: "ambient", kind: "plant", x: 3.3, y: 0, z: -140.5, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
    // Proof prop: only exists because the street ends in a turnaround.
    { id: "kursi_buntu", role: "ambient", kind: "chair", x: 2.5, y: 0, z: -123, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
  ],
  baseMaterialPalette: [
    { id: "clay_plaster", albedoHex: "#c8a887", roughness: 0.9 },
    { id: "asphalt_road", albedoHex: "#6a6660", roughness: 0.94 },
    { id: "clay_roof", albedoHex: "#a85a3a", roughness: 0.88 },
  ],
  hazardWatchlist: ["End-cap building faces down the street (rotY PI) — the turnaround is a destination, not a wall"],
};

const BEATS: StoryBeat[] = [
  {
    id: 1,
    label: "Street A — bend: warung on the lot, road turning right behind it",
    locationId: "street_a_bend",
    camera: { pos: [0, 11, -20], look: [6, 0, 3], fov: 65, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: ["warung_a"],
  },
  {
    id: 2,
    label: "Street B — plaza: widened road, sitting pad, warung on the right",
    locationId: "street_b_plaza",
    camera: { pos: [0, 10, -92], look: [0.5, 0, -62], fov: 70, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: ["warung_b"],
  },
  {
    id: 3,
    label: "Street C — dead end: turnaround square and end-cap building ahead",
    locationId: "street_c_dead_end",
    camera: { pos: [0, 7, -166], look: [0, 1, -128], fov: 60, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: ["warung_c"],
  },
];

export const SCRATCH_BREAKDOWN: StoryBreakdown = {
  title: "Scratch Stage 3 — layout-grammar proof (bend / plaza / dead end)",
  locations: [LOC_STREET_A, LOC_STREET_B, LOC_STREET_C],
  beats: BEATS,
  worldContext: {
    settingType: "kampung",
    villageArchetype: "kampung_jawa_tradisional",
    primaryTimeMood: "morning_mist",
    contextualStructures: ["warung", "plaza_pad", "endcap_house", "side_leg_houses"],
    cc0AssetsUsed: ["woodentable_01", "woodenchair_01", "metal_trash_can", "anthurium_botany_01"],
    newAssetsAdded: ["scratch_stage3_layouts"],
    surpriseDevices: ["scratch_layout_grammar_proof"],
    signStylesUsed: ["spanduk_warung"],
    roadZoningApplied: true,
  },
};

export const SCRATCH_AUDIT = validateStoryBreakdown(SCRATCH_BREAKDOWN);

// Alias under the canonical name the QA scripts load (qa_breakdown.mjs,
// qa_world_audit.mjs, qa_set_logic.mjs) — same pattern as the shipped
// episode breakdowns.
export const STORY_BREAKDOWN = SCRATCH_BREAKDOWN;
