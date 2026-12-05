// scratch-floorplan — minimal StoryBreakdown for the positive-control
// harness (SitePlan v2 + floor-plan gate). NOT an episode: no cast, no
// voice, no CC0 dressing — only the worldContext the novelty gate reads
// (villageArchetype, primaryTimeMood, signStylesUsed) plus one location
// and six beats mirroring story.ts.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";

export const LAPAK_POS: [number, number, number] = [-5.1, 0, -9.5];

export const LOCATIONS: LocationBible[] = [
  {
    id: "gang_buntu_rel",
    name: "Gang Buntu Pinggir Rel — Lapak Terpal Biru, Sore Hari",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "17:30",
    surfaces: [
      { id: "jalan_gang_buntu", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "lapak_lot", kind: "terrace", topY: 0.02, xMin: -7.2, xMax: -3.0, zMin: -12.6, zMax: -6.4 },
    ],
    heroProps: [
      { id: "lapak_terpal_biru", role: "hero", kind: "shop", x: -5.1, y: 0, z: -9.5, radius: 1.4, height: 2.2, explicitColor: "#2f5d8a" },
    ],
    ambientProps: [
      { id: "jemuran_pagar_rel", role: "ambient", kind: "clothesline", x: 5.5, y: 0, z: -4, radius: 0.2, height: 2.2, explicitColor: "#c96a3b" },
      { id: "palang_perlintasan", role: "ambient", kind: "barrier", x: 4.8, y: 0, z: 16.5, radius: 0.2, height: 2.0, explicitColor: "#8e2f26" },
    ],
    baseMaterialPalette: [
      { id: "jalan_aspal", albedoHex: "#807d75", roughness: 0.9 },
      { id: "terpal_biru", albedoHex: "#2f5d8a", roughness: 0.85 },
      { id: "plaster_senja", albedoHex: "#eee4cf", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Lapak terpal biru sits on the reserved left roadside lot (x=-5.1), never on the 3.5 m carriageway",
      "Jemuran + palang stand on the rail shoulder (|x| >= 4.2), clear of the carriageway and every camera path",
      "S4 camera stands in the dead-end turnaround (z=20) — the turnaround square must stay clear of set pieces",
    ],
    hazardCorridors: [{ id: "rel_aktif", axis: "x", centerCoord: 6.5, halfWidth: 2.0 }],
  },
];

const SENJA = { timeOfDay: "dusk" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Establishing cross-axis — dari ujung utara memandang selatan ke lapak", locationId: "gang_buntu_rel", mood: SENJA,
    camera: { pos: [0.8, 2.4, -21], look: [-3.6, 1.35, -9.5], fov: 54, roll: 0 },
    beatIntent: "Positive control S1: cross-axis establishing from the north end looking south — never the shipped S1 camera",
    requiredInFrameProps: ["lapak_terpal_biru"],
    xfade: 0,
  },
  {
    id: 2, label: "Lapak dari bahu jalan tenggara", locationId: "gang_buntu_rel", mood: SENJA,
    camera: { pos: [-1.2, 1.7, -6.5], look: [-3.6, 1.3, -9.5], fov: 46, roll: 0 },
    beatIntent: "Street-level drift onto the hero lapak",
    requiredInFrameProps: ["lapak_terpal_biru"],
    xfade: 0,
  },
  {
    id: 3, label: "Cross street timur-barat — dari sisi rel ke lapak", locationId: "gang_buntu_rel", mood: SENJA,
    camera: { pos: [1.5, 1.7, -9.5], look: [-3.6, 1.4, -9.5], fov: 50, roll: 0 },
    beatIntent: "East-west cross-axis shot across the carriageway",
    requiredInFrameProps: ["lapak_terpal_biru"],
    xfade: 0,
  },
  {
    id: 4, label: "Ujung gang buntu — kamera di turnaround memandang utara", locationId: "gang_buntu_rel", mood: SENJA,
    camera: { pos: [0, 1.8, 20], look: [0, 1.4, -2], fov: 52, roll: 0 },
    beatIntent: "Dead-end feature shot: camera stands in the turnaround looking north up the street",
    xfade: 0,
  },
  {
    id: 5, label: "Lapak dari bahu timur laut", locationId: "gang_buntu_rel", mood: SENJA,
    camera: { pos: [-2.0, 1.6, -12.5], look: [-3.6, 1.3, -9.5], fov: 44, roll: 0 },
    beatIntent: "Closer drift on the lapak from the north-east shoulder",
    requiredInFrameProps: ["lapak_terpal_biru"],
    xfade: 0,
  },
  {
    id: 6, label: "Low drift penutup dari bahu barat", locationId: "gang_buntu_rel", mood: SENJA,
    camera: { pos: [-1.0, 1.2, -7.0], look: [-3.6, 1.5, -9.5], fov: 48, roll: 0 },
    beatIntent: "Low closing drift, lapak with the rail fence behind",
    requiredInFrameProps: ["lapak_terpal_biru"],
    xfade: 0,
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Scratch Floorplan — Gang Buntu Pinggir Rel (positive control)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "ks_kampung_pinggir_rel_12188",
    villageArchetype: "ks_kampung_pinggir_rel_12188",
    primaryTimeMood: "senja_ungu",
    contextualStructures: [
      "ks_kampung_pinggir_rel_12188 DEAD_END street (3.5 m carriageway, dead-end turnaround at the south end z 15..24; houses|rel edges, hero lot left z=-9.5; SitePlan v2 seed 112188)",
      "Lapak terpal biru on the reserved left roadside lot (blue tarp roof + wooden counter)",
      "Jemuran di pagar rel (clothesline along the rail fence, east side)",
      "Palang perlintasan kecil (small crossing barrier by the rail, south end)",
      "Vista house off-centre at x=-8, z=-29 closing the north end",
      "Light pair: warm lampu warung kuning on the lot north edge + cool langit senja ungu lantern on the rail side",
    ],
    cc0AssetsUsed: [],
    newAssetsAdded: [
      "scratch-floorplan harness world (minimal SitePlan v2 street + 3 signatures + light pair, no actors, no CC0 dressing)",
    ],
    surpriseDevices: ["cross_axis_establishing", "dead_end_turnaround_camera"],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat"],
    roadZoningApplied: true,
  },
};
