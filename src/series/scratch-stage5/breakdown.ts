// Stage 5 scratch breakdown (S9/S10 proof fixture — NOT an episode).
// Three sub-worlds, one per structural archetype, with zones copied from
// the headless replay (computeStreetSurfaceZones) — the numbers below are
// the builder's own plan, not hand guesses:
//   street_coast (z=0): pesisir street — road + ground strips + SEA
//     (water x -60..-13) + pier deck + hero-lot terrace. The sea is a
//     REAL water zone: a prop on it fails [WATER_CLIP] by design.
//   street_kota (z=-70): gang kota — the 4.6 m alleyWidthM passed to the
//     builder is CLAMPED to 3.2 m (road x ±2.5, lot x 4.95); the zones
//     below are the clamped plan, not the requested width.
//   pasar (z=-140): market row — yard + stall pad.
// The jamu glass is the S10 positive example: macro: true + support
// on-top-of the lot table (never freestanding, never in the carriageway),
// and ONE hero-prop definition (defineHeroProp in world.ts, called once).
// This pair MUST pass qa_world_audit, qa_set_logic, qa_archetype and
// qa_scale: it is the proof that the S9/S10 gates are satisfiable (the
// jamu/gosip/dangdut pairs fail them, as documented in the Stage 5 report).
import { LocationBible, MoodInput, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

const MORNING_MIST: MoodInput = { timeOfDay: "morning", weather: "mist", tone: "hopeful", hasWarmSource: true };

export const BU_SITI_BASE: V3 = [5.2, 0, -4];
export const PAK_RT_BASE: V3 = [0, 0, -4];

// The glass's world position, exported so world.ts imports it by name and
// the world audit can corroborate the declared prop (it is built by
// createJamuGlassRig, not placeCC0Model). Off-centre on the tabletop:
// 0.29 m from the table centre, inside the 0.4 m radius with margin.
export const GELAS_JAMU_POS: V3 = [4.45, 0.72, -2.05];

const LOC_STREET_COAST: LocationBible = {
  id: "street_coast",
  name: "Scratch Street Coast — pesisir: sea + pier + stilt houses",
  horizon: { biome: "coastal_bay", terrainRadiusM: 200, center: [0, 0, -4] },
  surfaces: [
    { id: "s5_coast_road_leg_main", kind: "road", xMin: -2.75, xMax: 2.75, zMin: -20, zMax: 20, topY: 0.006 },
    { id: "s5_coast_ground_leg_main_west", kind: "ground", xMin: -13, xMax: -2.75, zMin: -22, zMax: 22, topY: -0.02 },
    { id: "s5_coast_ground_leg_main_east", kind: "ground", xMin: 2.75, xMax: 13, zMin: -22, zMax: 22, topY: -0.02 },
    { id: "s5_coast_sea", kind: "water", xMin: -60, xMax: -13, zMin: -30, zMax: 30, topY: -0.1 },
    { id: "s5_coast_pier_deck", kind: "deck", xMin: -20, xMax: -2.75, zMin: 10.8, zMax: 13.2, topY: 0.35 },
    { id: "s5_coast_lot_right", kind: "terrace", xMin: 3.1, xMax: 7.3, zMin: -7, zMax: -1, topY: 0 },
  ],
  hazardCorridors: [
    { id: "s5_coast_road", axis: "x", centerCoord: 0, halfWidth: 1.85, structureSetback: 0.45 },
  ],
  heroProps: [
    { id: "meja_lot_a", role: "hero", kind: "table", x: 4.2, y: 0, z: -2.2, radius: 0.4, height: 0.72, explicitColor: "#7a5838" },
    // S10a/S10b positive example: the glass IS a macro model (macro: true),
    // it sits ON the table (support), off the carriageway — and it has
    // exactly one definition (defineHeroProp("gelas_jamu") in world.ts).
    { id: "gelas_jamu", role: "hero", kind: "glass", x: 4.45, y: 0.72, z: -2.05, radius: 0.08, height: 0.12, explicitColor: "#e8c832", macro: true, support: { relation: "on-top-of", targetId: "meja_lot_a" } },
  ],
  ambientProps: [],
  baseMaterialPalette: [
    { id: "brown_planks_05", albedoHex: "#a88f70", roughness: 0.86 },
    { id: "sea_water", albedoHex: "#2e6b7a", roughness: 0.22 },
    { id: "stilt_wood", albedoHex: "#dfd0b4", roughness: 0.9 },
  ],
  hazardWatchlist: ["Sea is WEST of the street (x -60..-13) — nothing stands in it except boats", "Macro glass is ON the table, never in the carriageway"],
};

const LOC_STREET_KOTA: LocationBible = {
  id: "street_kota",
  name: "Scratch Street Kota — gang kota: 3.2 m alley, two-storey ruko",
  horizon: { biome: "coastal_bay", terrainRadiusM: 200, center: [0, 0, -74] },
  surfaces: [
    { id: "s5_kota_road_leg_main", kind: "road", xMin: -2.5, xMax: 2.5, zMin: -90, zMax: -50, topY: 0.006 },
    { id: "s5_kota_ground_leg_main_west", kind: "ground", xMin: -13, xMax: -2.5, zMin: -92, zMax: -48, topY: -0.02 },
    { id: "s5_kota_ground_leg_main_east", kind: "ground", xMin: 2.5, xMax: 13, zMin: -92, zMax: -48, topY: -0.02 },
    { id: "s5_kota_lot_right", kind: "terrace", xMin: 2.85, xMax: 7.05, zMin: -77, zMax: -71, topY: 0 },
  ],
  hazardCorridors: [
    { id: "s5_kota_road", axis: "x", centerCoord: 0, halfWidth: 1.6, structureSetback: 0.45 },
  ],
  heroProps: [],
  ambientProps: [],
  baseMaterialPalette: [
    { id: "concrete_floor_damaged_01", albedoHex: "#a8a296", roughness: 0.86 },
    { id: "ruko_wall", albedoHex: "#e8e0d2", roughness: 0.9 },
  ],
  hazardWatchlist: ["Alley is 3.2 m (clamped from 4.6 m) — a gang, not a road"],
};

const LOC_PASAR: LocationBible = {
  id: "pasar",
  name: "Scratch Pasar — market row (S9c location, 3 stalls)",
  horizon: { biome: "coastal_bay", terrainRadiusM: 200, center: [0, 0, -144] },
  surfaces: [
    { id: "s5_pasar_yard", kind: "ground", xMin: -8.3, xMax: 8.3, zMin: -144.5, zMax: -135.5, topY: -0.02 },
    { id: "s5_pasar_stall_pad", kind: "terrace", xMin: -7.8, xMax: 7.8, zMin: -141.4, zMax: -138.6, topY: 0.02 },
  ],
  hazardCorridors: [
    // Pedestrian aisle in front of the stalls (runs along X at z≈-137.5):
    // not a road, but the market's right-of-way — every exterior location
    // declares its corridor (see the [ROAD_RIGHT_OF_WAY] contract check).
    { id: "s5_pasar_aisle", axis: "z", centerCoord: -137.5, halfWidth: 0.9, structureSetback: 0.3 },
  ],
  heroProps: [],
  ambientProps: [],
  baseMaterialPalette: [
    { id: "pasar_yard", albedoHex: "#8a7a5c", roughness: 0.96 },
    { id: "stall_canopy", albedoHex: "#b3543e", roughness: 0.85 },
  ],
  hazardWatchlist: ["Stalls are open-fronted — no closed shop boxes"],
};

const BEATS: StoryBeat[] = [
  {
    id: 1,
    label: "Street Coast — sea + pier + stilt houses across the plank street",
    locationId: "street_coast",
    camera: { pos: [2, 2.6, 16], look: [-16, 0.3, -2], fov: 42, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: [],
  },
  {
    id: 2,
    label: "Street Coast — pier deck + moored boats on the sea",
    locationId: "street_coast",
    camera: { pos: [-4, 1.9, 15], look: [-20, 0.1, 11], fov: 42, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: [],
  },
  {
    id: 3,
    label: "Street Kota — down the narrow 3.2 m alley, ruko both sides",
    locationId: "street_kota",
    camera: { pos: [0, 2.2, -58], look: [0, 2.2, -82], fov: 42, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: [],
  },
  {
    id: 4,
    label: "Pasar — three stall canopies in a row",
    locationId: "pasar",
    camera: { pos: [0, 2.4, -130], look: [0, 1.2, -140], fov: 42, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: [],
  },
  {
    id: 5,
    label: "Street Coast — macro close-up: the glass on the lot table",
    locationId: "street_coast",
    camera: { pos: [3.8, 1.15, -0.7], look: [4.45, 0.8, -2.05], fov: 34, roll: 0 },
    mood: MORNING_MIST,
    requiredInFrameProps: ["gelas_jamu"],
  },
];

export const SCRATCH_BREAKDOWN: StoryBreakdown = {
  title: "Scratch Stage 5 — archetype structure + scale proof",
  locations: [LOC_STREET_COAST, LOC_STREET_KOTA, LOC_PASAR],
  beats: BEATS,
  worldContext: {
    settingType: "kampung",
    villageArchetype: "kampung_pesisir_panggung",
    primaryTimeMood: "morning_mist",
    contextualStructures: ["warung", "pasar"],
    cc0AssetsUsed: ["woodentable_01", "anthurium_botany_01", "fern_02", "metal_trash_can", "woodenchair_01"],
    newAssetsAdded: ["scratch_stage5_streets", "scratch_stage5_market"],
    surpriseDevices: ["scratch_archetype_scale_proof"],
    signStylesUsed: ["papan_kayu_cat"],
    roadZoningApplied: true,
  },
};

export const SCRATCH_AUDIT = validateStoryBreakdown(SCRATCH_BREAKDOWN);

// Alias under the canonical name the QA scripts load (qa_breakdown.mjs,
// qa_world_audit.mjs, qa_set_logic.mjs) — same pattern as the shipped
// episode breakdowns.
export const STORY_BREAKDOWN = SCRATCH_BREAKDOWN;
