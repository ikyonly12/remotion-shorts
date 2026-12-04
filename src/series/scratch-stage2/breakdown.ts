// Stage 2 scratch breakdown (S7 proof fixture — NOT an episode).
// One street with the gutter OPTED IN and the hero lot on the RIGHT —
// the gutter is on the LEFT (far side), water x [-2.51,-2.07]. The
// breakdown declares the water zone and splits the ground around it
// (the anti-pattern was a blanket ground zone swallowing the gutter),
// and it declares TWO character staging bases: Bu Siti on the lot
// terrace (dry) and Pak RT on the road (dry, 0.8 m from the gutter).
// This pair MUST pass both qa_world_audit and qa_set_logic: it is the
// proof that the S7 gates are satisfiable (the jamu/gosip/dangdut pairs
// fail them, as documented in the Stage 2 report).
import { LocationBible, MoodInput, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

const MORNING_MIST: MoodInput = { timeOfDay: "morning", weather: "mist", tone: "hopeful", hasWarmSource: true };

// Staging positions (S7: the set-logic gate audits these against the
// gutter — a character standing IN the water or ON its concrete lip
// fails [SET_CHARACTER_GUTTER]).
export const BU_SITI_BASE: V3 = [5.3, 0, -2.5];
export const PAK_RT_BASE: V3 = [0, 0, -4];

const LOC_STREET_C: LocationBible = {
  id: "street_c",
  name: "Scratch Street C — gutter on, far side from hero lot",
  horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -4] },
  surfaces: [
    { id: "sc_c_road_a", kind: "road", xMin: -2.85, xMax: -2.63, zMin: -20, zMax: 20, topY: 0.006 },
    { id: "sc_c_road_b", kind: "road", xMin: -1.95, xMax: 2.85, zMin: -20, zMax: 20, topY: 0.006 },
    { id: "sc_c_gutter_water", kind: "water", xMin: -2.51, xMax: -2.07, zMin: -20, zMax: 20, topY: 0.025 },
    { id: "sc_c_ground_west", kind: "ground", xMin: -13, xMax: -2.85, zMin: -22, zMax: 22, topY: -0.02 },
    { id: "sc_c_ground_east", kind: "ground", xMin: 2.85, xMax: 13, zMin: -22, zMax: 22, topY: -0.02 },
    { id: "sc_c_lot_right", kind: "terrace", xMin: 3.2, xMax: 7.4, zMin: -7, zMax: -1, topY: 0 },
  ],
  hazardCorridors: [
    { id: "sc_c_road", axis: "x", centerCoord: 0, halfWidth: 1.95, structureSetback: 0.45 },
  ],
  heroProps: [
    { id: "warung_c", role: "hero", kind: "shop", x: 5.3, y: 0, z: -4, radius: 1.3, height: 3.9, explicitColor: "#a85a3a" },
    { id: "meja_warung_c", role: "hero", kind: "table", x: 4.2, y: 0, z: -2.2, radius: 0.3, height: 0.72, explicitColor: "#7a5838" },
  ],
  ambientProps: [
    { id: "kursi_warung_c", role: "ambient", kind: "chair", x: 5.2, y: 0, z: -2, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
    { id: "trash_can_c", role: "ambient", kind: "bin", x: 2.6, y: 0, z: -8.8, radius: 0.2, height: 0.72, explicitColor: "#5c6670" },
    // Potted anthurium on soil (ground strip, east side) — the S7 plant
    // rule allows any plant on `ground`; the bare-plant-on-deck/road/
    // tile cases are the failures (see qa_set_logic.test.mjs).
    { id: "pot_anthurium_c", role: "ambient", kind: "plant", x: 3.3, y: 0, z: -0.5, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
  ],
  baseMaterialPalette: [
    { id: "clay_plaster", albedoHex: "#c8a887", roughness: 0.9 },
    { id: "asphalt_road", albedoHex: "#6a6660", roughness: 0.94 },
    { id: "clay_roof", albedoHex: "#a85a3a", roughness: 0.88 },
  ],
  hazardWatchlist: ["Gutter is on the LEFT (far side from the right hero lot)", "Staging bases are on dry terrace / road — never in or on the gutter"],
};

const BEATS: StoryBeat[] = [
  {
    id: 1,
    label: "Street C — dry warung frontage, staging on the terrace",
    locationId: "street_c",
    camera: { pos: [3.5, 2.0, 1.5], look: [5.3, 1.6, -4], fov: 42, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: ["warung_c"],
  },
  {
    id: 2,
    label: "Street C — gutter visible on the far (left) side, dry road to the lot",
    locationId: "street_c",
    camera: { pos: [-0.8, 2.4, 1.5], look: [3.5, 1.2, -4], fov: 42, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: ["warung_c"],
  },
];

export const SCRATCH_BREAKDOWN: StoryBreakdown = {
  title: "Scratch Stage 2 — set-logic gate proof",
  locations: [LOC_STREET_C],
  beats: BEATS,
  worldContext: {
    settingType: "kampung",
    villageArchetype: "kampung_jawa_tradisional",
    primaryTimeMood: "morning_mist",
    contextualStructures: ["warung"],
    cc0AssetsUsed: ["woodentable_01", "woodenchair_01", "metal_trash_can", "anthurium_botany_01"],
    newAssetsAdded: ["scratch_stage2_street"],
    surpriseDevices: ["scratch_set_logic_proof"],
    signStylesUsed: ["spanduk_warung"],
    roadZoningApplied: true,
  },
};

export const SCRATCH_AUDIT = validateStoryBreakdown(SCRATCH_BREAKDOWN);

// Alias under the canonical name the QA scripts load (qa_breakdown.mjs,
// qa_world_audit.mjs, qa_set_logic.mjs) — same pattern as the shipped
// episode breakdowns.
export const STORY_BREAKDOWN = SCRATCH_BREAKDOWN;
