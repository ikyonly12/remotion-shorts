// Stage 1 scratch breakdown (S2/S3/S6 proof fixture — NOT an episode).
// Declares the two scratch streets EXACTLY as computeStreetSurfaceZones
// builds them (see world.ts), including the real water zone of street B
// and ground zones split around it — the anti-pattern the old episodes
// shipped was a 50x60 m blanket ground zone swallowing the gutter.
// This pair MUST pass both validateStoryBreakdown and qa_world_audit:
// it is the proof that the new gates are satisfiable (the jamu/gosip
// pairs fail them, as documented in the Stage 1 report).
import { LocationBible, MoodInput, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../../core/sceneBlueprint";

const MORNING_MIST: MoodInput = { timeOfDay: "morning", weather: "mist", tone: "hopeful", hasWarmSource: true };

// Street A (z = 0): default build, NO gutter. Road is one solid strip.
const LOC_STREET_A: LocationBible = {
  id: "street_a",
  name: "Scratch Street A — no gutter (default)",
  horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -4] },
  surfaces: [
    { id: "sc_a_road", kind: "road", xMin: -2.85, xMax: 2.85, zMin: -20, zMax: 20, topY: 0.006 },
    { id: "sc_a_ground_west", kind: "ground", xMin: -13, xMax: -2.85, zMin: -22, zMax: 22, topY: -0.02 },
    { id: "sc_a_ground_east", kind: "ground", xMin: 2.85, xMax: 13, zMin: -22, zMax: 22, topY: -0.02 },
    { id: "sc_a_lot_right", kind: "terrace", xMin: 3.2, xMax: 7.4, zMin: -7, zMax: -1, topY: 0 },
  ],
  hazardCorridors: [
    // axis "x": the road runs along z, so the cross-axis distance is |x|.
    { id: "sc_a_road", axis: "x", centerCoord: 0, halfWidth: 1.95, structureSetback: 0.45 },
  ],
  heroProps: [
    { id: "warung_a", role: "hero", kind: "shop", x: 5.3, y: 0, z: -4, radius: 1.3, height: 3.9, explicitColor: "#a85a3a" },
    { id: "meja_warung_a", role: "hero", kind: "table", x: 4.2, y: 0, z: -2.2, radius: 0.3, height: 0.72, explicitColor: "#7a5838" },
  ],
  ambientProps: [
    { id: "kursi_warung_a", role: "ambient", kind: "chair", x: 5.2, y: 0, z: -2, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
    { id: "trash_can_a", role: "ambient", kind: "bin", x: 2.6, y: 0, z: -8.8, radius: 0.2, height: 0.72, explicitColor: "#5c6670" },
    // z=-0.5 keeps the pot fully on the ground strip, off the lot terrace edge (no DECK_OVERHANG).
    { id: "pot_anthurium_a", role: "ambient", kind: "plant", x: 3.3, y: 0, z: -0.5, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
  ],
  baseMaterialPalette: [
    { id: "clay_plaster", albedoHex: "#c8a887", roughness: 0.9 },
    { id: "asphalt_road", albedoHex: "#6a6660", roughness: 0.94 },
    { id: "clay_roof", albedoHex: "#a85a3a", roughness: 0.88 },
  ],
  hazardWatchlist: ["Street A must have NO water zone — withDrainGutter defaults to false", "Keep the warung frontage dry ground"],
};

// Street B (world z = -70): gutter OPTED IN, hero lot on the RIGHT —
// the gutter is on the LEFT: water x [-2.51,-2.07], road split in two.
// Ground zones stop at the road edge; they do NOT swallow the gutter.
const LOC_STREET_B: LocationBible = {
  id: "street_b",
  name: "Scratch Street B — gutter on, far side from hero lot",
  horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -74] },
  surfaces: [
    { id: "sc_b_road_a", kind: "road", xMin: -2.85, xMax: -2.63, zMin: -90, zMax: -50, topY: 0.006 },
    { id: "sc_b_road_b", kind: "road", xMin: -1.95, xMax: 2.85, zMin: -90, zMax: -50, topY: 0.006 },
    { id: "sc_b_gutter_water", kind: "water", xMin: -2.51, xMax: -2.07, zMin: -90, zMax: -50, topY: 0.025 },
    { id: "sc_b_ground_west", kind: "ground", xMin: -13, xMax: -2.85, zMin: -92, zMax: -48, topY: -0.02 },
    { id: "sc_b_ground_east", kind: "ground", xMin: 2.85, xMax: 13, zMin: -92, zMax: -48, topY: -0.02 },
    { id: "sc_b_lot_right", kind: "terrace", xMin: 3.2, xMax: 7.4, zMin: -77, zMax: -71, topY: 0 },
  ],
  hazardCorridors: [
    { id: "sc_b_road", axis: "x", centerCoord: 0, halfWidth: 1.95, structureSetback: 0.45 },
  ],
  heroProps: [
    { id: "warung_b", role: "hero", kind: "shop", x: 5.3, y: 0, z: -74, radius: 1.3, height: 3.9, explicitColor: "#a85a3a" },
    { id: "meja_warung_b", role: "hero", kind: "table", x: 4.2, y: 0, z: -72.2, radius: 0.3, height: 0.72, explicitColor: "#7a5838" },
  ],
  ambientProps: [
    { id: "kursi_warung_b", role: "ambient", kind: "chair", x: 5.2, y: 0, z: -72, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
    { id: "trash_can_b", role: "ambient", kind: "bin", x: 2.6, y: 0, z: -78.8, radius: 0.2, height: 0.72, explicitColor: "#5c6670" },
    { id: "pot_anthurium_b", role: "ambient", kind: "plant", x: 3.3, y: 0, z: -70.5, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
  ],
  baseMaterialPalette: [
    { id: "clay_plaster", albedoHex: "#c8a887", roughness: 0.9 },
    { id: "asphalt_road", albedoHex: "#6a6660", roughness: 0.94 },
    { id: "clay_roof", albedoHex: "#a85a3a", roughness: 0.88 },
  ],
  hazardWatchlist: ["Gutter is on the LEFT (far side from the right hero lot)", "No dressing on the gutter side — the old fern coords would sit in water"],
};

const BEATS: StoryBeat[] = [
  {
    id: 1,
    label: "Street A — no gutter, dry warung frontage",
    locationId: "street_a",
    camera: { pos: [0.2, 2.6, 10.5], look: [4.8, 1.5, -4], fov: 42, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: ["warung_a"],
  },
  {
    id: 2,
    label: "Street B — gutter opted in, far side from hero lot",
    locationId: "street_b",
    camera: { pos: [-0.8, 2.4, -60.5], look: [3.5, 1.2, -74], fov: 42, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: ["warung_b"],
  },
];

export const SCRATCH_BREAKDOWN: StoryBreakdown = {
  title: "Scratch Stage 1 — ditch opt-in + surface registry",
  locations: [LOC_STREET_A, LOC_STREET_B],
  beats: BEATS,
  worldContext: {
    settingType: "kampung",
    villageArchetype: "kampung_jawa_tradisional",
    primaryTimeMood: "morning_mist",
    contextualStructures: ["warung"],
    cc0AssetsUsed: ["woodentable_01", "woodenchair_01", "metal_trash_can", "anthurium_botany_01"],
    newAssetsAdded: ["scratch_stage1_streets"],
    surpriseDevices: ["scratch_two_street_compare"],
    signStylesUsed: ["spanduk_warung"],
    roadZoningApplied: true,
  },
};

export const SCRATCH_AUDIT = validateStoryBreakdown(SCRATCH_BREAKDOWN);

// Alias under the canonical name the QA scripts load (qa_breakdown.mjs,
// qa_world_audit.mjs) — same pattern as the shipped episode breakdowns.
export const STORY_BREAKDOWN = SCRATCH_BREAKDOWN;
