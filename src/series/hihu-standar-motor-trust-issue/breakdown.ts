// StoryBreakdown for "Tragedi HIHU: Prank Standar Motor yang Bikin Trust Issue" (`v3.3`).
// Bespoke roadside setting (`simpang_aspal_niaga`, L089) + strictly shot-isolated 3D cutaway (L090).
import { V3 } from "../../core/camera";
import { LocationBible, StoryBeat, StoryBreakdown, validateStoryBreakdown } from "../../core/sceneBlueprint";
import { createSeedFromStoryTag } from "../../core/storyWorldSettings";

export const HIHU_BESPOKE_ARCHETYPE = "simpang_aspal_niaga" as const;
export const HIHU_STREET_SEED = createSeedFromStoryTag("hihu-standar-motor-trust-issue-simpang-v1"); // 497667

// Audited ground-truth actor staging bases (exported for qa_world_audit & qa_camera corroboration)
export const BAGAS_WARUNG_BASE: V3 = [3.55, 0, -4.55];
export const BANG_RIO_BASE: V3 = [3.75, 0, -3.15];
export const DANI_CHECK_STOP_BASE: V3 = [0.25, 0, -3.75];
export const DANI_CRASH_STOP_BASE: V3 = [-0.08, 0, 0.05];
export const MOTO_DANI_CRASH_POS: V3 = [-0.85, 0, 0.15];
export const BAGAS_CALLBACK_BASE: V3 = [0.95, 0, -0.45];
export const BANG_RIO_CALLBACK_BASE: V3 = [1.45, 0, -0.35];

// Standalone 3D macro targets (>= 0.5m from any static *_BASE per L041)
export const KICKSTAND_PRANK_UP_POS: V3 = [-1.22, 0.22, -4.15];
export const KICKSTAND_DROP_MACRO_POS: V3 = [-1.05, 0.20, -3.45];
export const POLISI_TIDUR_POS: V3 = [0, 0, -1.6];

// Hero warung lot anchor (`computeStreetSurfaceZones` for alleyWidthM=5.2 -> wallFaceDist=4.75 -> lotX=5.95)
export const WARUNG_LOT_POS: V3 = [5.95, 0, -5.0];
export const MOTO_PARKIR_POS: V3 = [4.55, 0, -7.45];
export const SIGN_POLISI_TIDUR_POS: V3 = [-3.75, 0, -0.35];

// Audited literal dressing coordinates on east/west road shoulders (all pairs >= 1.00m apart, clear of lot edge)
export const STOOL_WARUNG_A_POS: V3 = [4.25, 0, -0.45];
export const STOOL_WARUNG_B_POS: V3 = [4.25, 0, -1.55];
export const TABLE_WARUNG_POS: V3 = [5.1, 0, -1.0];
export const TRASH_WARUNG_POS: V3 = [3.85, 0, -9.15];
export const POT_ANTHURIUM_WEST_POS: V3 = [-3.95, 0, -5.2];
export const POT_FERN_EAST_POS: V3 = [3.95, 0, 2.2];
export const OLD_TYRE_WEST_POS: V3 = [-3.85, 0, -1.8];
export const POT_ANTHURIUM_SOUTH_POS: V3 = [3.85, 0, -11.4];

export const CUTAWAY_RIG_POS: V3 = [0, 0, 0];

export const LOC_SIMPANG_POLISI_TIDUR: LocationBible = {
  id: "loc_simpang_polisi_tidur",
  name: "Simpang Jalan Niaga & Polisi Tidur Bang Rio",
  horizon: { biome: "urban_district", terrainRadiusM: 220, center: [0, 0, 0] },
  worldClockTime: "16:35",
  surfaces: [
    { id: "hihu_road", kind: "road", xMin: -3.5, xMax: 3.5, zMin: -28, zMax: 28, topY: 0.006 },
    { id: "hihu_ground_west", kind: "ground", xMin: -13, xMax: -3.5, zMin: -30, zMax: 30, topY: -0.02 },
    { id: "hihu_ground_east", kind: "ground", xMin: 3.5, xMax: 13, zMin: -30, zMax: 30, topY: -0.02 },
    { id: "hihu_lot_right", kind: "terrace", xMin: 3.85, xMax: 8.05, zMin: -8.2, zMax: -1.8, topY: 0 },
  ],
  hazardCorridors: [
    {
      id: "road_hihu_st",
      axis: "x",
      centerCoord: 0,
      halfWidth: 2.6,
      structureSetback: 0.35,
    },
  ],
  heroProps: [
    {
      id: "warung_bang_rio",
      role: "hero",
      kind: "warung",
      x: WARUNG_LOT_POS[0],
      y: 0,
      z: WARUNG_LOT_POS[2],
      radius: 1.5,
      explicitColor: "#8c5338",
      scaleVsHead: 4.5,
    },
    {
      id: "polisi_tidur",
      role: "hero",
      kind: "barrier",
      x: POLISI_TIDUR_POS[0],
      y: 0,
      z: POLISI_TIDUR_POS[2],
      radius: 0.35,
      height: 0.1,
      explicitColor: "#d49c24",
      scaleVsHead: 2.2,
    },
    {
      id: "sign_polisi_tidur",
      role: "hero",
      kind: "sign",
      x: SIGN_POLISI_TIDUR_POS[0],
      y: 0,
      z: SIGN_POLISI_TIDUR_POS[2],
      radius: 0.25,
      height: 1.5,
      explicitColor: "#2e465c",
    },
    {
      id: "moto_dani",
      role: "hero",
      kind: "vehicle",
      x: MOTO_DANI_CRASH_POS[0],
      y: 0,
      z: MOTO_DANI_CRASH_POS[2],
      radius: 0.55,
      height: 1.05,
      explicitColor: "#c43e2d",
    },
    {
      id: "moto_parkir",
      role: "ambient",
      kind: "vehicle",
      x: MOTO_PARKIR_POS[0],
      y: 0,
      z: MOTO_PARKIR_POS[2],
      radius: 0.52,
      height: 1.05,
      explicitColor: "#2b526e",
    },
  ],
  ambientProps: [
    {
      id: "bangku_warung_a",
      role: "ambient",
      kind: "chair",
      x: STOOL_WARUNG_A_POS[0],
      y: 0,
      z: STOOL_WARUNG_A_POS[2],
      radius: 0.25,
      height: 0.48,
      explicitColor: "#755236",
    },
    {
      id: "bangku_warung_b",
      role: "ambient",
      kind: "chair",
      x: STOOL_WARUNG_B_POS[0],
      y: 0,
      z: STOOL_WARUNG_B_POS[2],
      radius: 0.25,
      height: 0.48,
      explicitColor: "#755236",
    },
    {
      id: "meja_warung",
      role: "ambient",
      kind: "table",
      x: TABLE_WARUNG_POS[0],
      y: 0,
      z: TABLE_WARUNG_POS[2],
      radius: 0.45,
      height: 0.72,
      explicitColor: "#6d4c32",
    },
    {
      id: "tong_sampah_warung",
      role: "ambient",
      kind: "bin",
      x: TRASH_WARUNG_POS[0],
      y: 0,
      z: TRASH_WARUNG_POS[2],
      radius: 0.3,
      height: 0.72,
      explicitColor: "#586069",
    },
    {
      id: "pot_anthurium_barat",
      role: "ambient",
      kind: "plant",
      x: POT_ANTHURIUM_WEST_POS[0],
      y: 0,
      z: POT_ANTHURIUM_WEST_POS[2],
      radius: 0.35,
      height: 0.68,
      explicitColor: "#466e3c",
    },
    {
      id: "pot_pakis_timur",
      role: "ambient",
      kind: "plant",
      x: POT_FERN_EAST_POS[0],
      y: 0,
      z: POT_FERN_EAST_POS[2],
      radius: 0.32,
      height: 0.55,
      explicitColor: "#4d7842",
    },
    {
      id: "ban_bekas_bahu",
      role: "ambient",
      kind: "prop",
      x: OLD_TYRE_WEST_POS[0],
      y: 0,
      z: OLD_TYRE_WEST_POS[2],
      radius: 0.36,
      height: 0.3,
      explicitColor: "#2a2d33",
    },
    {
      id: "pot_anthurium_selatan",
      role: "ambient",
      kind: "plant",
      x: POT_ANTHURIUM_SOUTH_POS[0],
      y: 0,
      z: POT_ANTHURIUM_SOUTH_POS[2],
      radius: 0.35,
      height: 0.7,
      explicitColor: "#466e3c",
    },
  ],
  baseMaterialPalette: [
    { id: "road_asphalt", albedoHex: "#4f545c", roughness: 0.86 },
    { id: "shophouse_stucco", albedoHex: "#e5ded0", roughness: 0.84 },
    { id: "shophouse_teal", albedoHex: "#3f586e", roughness: 0.78 },
  ],
  hazardWatchlist: [
    "Keep buildings & warung >= 2.95m off road center",
    "Keep roadside props on shoulder ground/terrace outside asphalt [-3.50..3.50]",
  ],
};

export const LOC_CUTAWAY_TRUST_ISSUE: LocationBible = {
  id: "loc_cutaway_trust_issue",
  name: "Studio Cutaway 3D Trust Issue & Side Stand Switch",
  horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0, 0, 0] },
  surfaces: [
    { id: "cutaway_studio_floor", kind: "interior_floor", xMin: -6, xMax: 6, zMin: -6, zMax: 6, topY: 0 },
  ],
  heroProps: [
    {
      id: "standar_cutaway_rig",
      role: "hero",
      kind: "cutaway",
      x: CUTAWAY_RIG_POS[0],
      y: 0,
      z: CUTAWAY_RIG_POS[2],
      radius: 1.65,
      height: 2.65,
      explicitColor: "#2c313a",
    },
    {
      id: "cutaway_trust_bars",
      role: "hero",
      kind: "cutaway_sub",
      x: -0.55,
      y: 0,
      z: 0,
      radius: 0.1,
      height: 1.8,
      explicitColor: "#dc4438",
      support: { relation: "attached-to", targetId: "standar_cutaway_rig" },
    },
    {
      id: "cutaway_switch_pivot",
      role: "hero",
      kind: "cutaway_sub",
      x: 0.56,
      y: 0,
      z: 0,
      radius: 0.1,
      height: 1.8,
      explicitColor: "#d6453a",
      support: { relation: "attached-to", targetId: "standar_cutaway_rig" },
    },
  ],
  ambientProps: [],
  baseMaterialPalette: [
    { id: "studio_slate", albedoHex: "#1c222b", roughness: 0.65 },
    { id: "switch_red", albedoHex: "#d6453a", roughness: 0.42 },
  ],
  hazardWatchlist: ["Isolated via wCutaway.visible = inCutaway (zero overlap with street world)"],
};

const GOLDEN_MOOD = { timeOfDay: "golden" as const, weather: "breeze" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "tense" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1,
    label: "Hook — Dani Melaju Santai di Simpang Niaga",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [-2.6, 1.55, -7.2], look: [-0.85, 0.95, -10.5], fov: 46, roll: 0 },
    beatIntent: "Establishing follow tracking Dani's red scooter rolling along bespoke commercial avenue",
    requiredInFrameProps: [],
    actorMotions: [{ id: "dani", mode: "ride_moto", from: [-0.85, 0, -12.5], to: [-0.85, 0, -8.2], durationSec: 2.5 }],
    transition: "dissolve",
  },
  {
    id: 2,
    label: "Low Road Approach ke Polisi Tidur",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [-2.1, 0.62, 1.4], look: [0, 0.6, -2.5], fov: 50, roll: 0 },
    beatIntent: "Low road-level reveal showing speed bump in foreground as Dani cruises closer",
    requiredInFrameProps: ["polisi_tidur"],
    actorMotions: [{ id: "dani", mode: "ride_moto", from: [-0.85, 0, -8.2], to: [-0.85, 0, -4.8], durationSec: 2.0 }],
    transition: "cut",
  },
  {
    id: 3,
    label: "Bagas Berteriak Menunjuk Standar dari Warung",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [1.35, 1.48, -4.4], look: [3.75, 1.32, -4.9], fov: 40, roll: 0 },
    beatIntent: "Speaker close-up on Bagas pointing toward road while Bang Rio stays clearly separated",
    requiredInFrameProps: ["warung_bang_rio"],
    speakingActor: { id: "bagas", pos: BAGAS_WARUNG_BASE, isDialogue: true },
    passiveActors: [{ id: "bang_rio", pos: BANG_RIO_BASE }],
    maxSinglePoseSec: 1.8,
    transition: "dissolve",
  },
  {
    id: 4,
    label: "OTS Dani Kaget Mengerem & Menoleh",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [1.45, 1.82, -1.6], look: [-0.85, 1.1, -3.8], fov: 44, roll: 0 },
    beatIntent: "Over-shoulder angle from curb flank catching Dani halting his scooter and checking down",
    requiredInFrameProps: [],
    passiveActors: [{ id: "dani", pos: DANI_CHECK_STOP_BASE }],
    transition: "dissolve",
  },
  {
    id: 5,
    label: "Macro Standar Ternyata Sudah Rapat Naik",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [-2.85, 0.54, -2.1], look: KICKSTAND_PRANK_UP_POS, fov: 38, roll: 0 },
    beatIntent: "Extreme macro showing kickstand already retracted while rider foot kicks air",
    requiredInFrameProps: [],
    transition: "dissolve",
  },
  {
    id: 6,
    label: "Two-Shot Canggung Setelah Cek Kosong",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [1.9, 1.44, 5.65], look: [1.9, 1.38, -4.15], fov: 50, roll: 0 },
    beatIntent: "Balanced wide framing connecting Dani on road with pranksters across at warung",
    requiredInFrameProps: [],
    passiveActors: [{ id: "dani", pos: DANI_CHECK_STOP_BASE }, { id: "bagas", pos: BAGAS_WARUNG_BASE }],
    transition: "dissolve",
  },
  {
    id: 7,
    label: "Dutch Punchline: HIHUUU! Kena Prank!",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [1.2, 1.48, -3.6], look: [3.75, 1.32, -4.9], fov: 39, roll: 0.12 },
    beatIntent: "Tilted comedic snap on Bagas laughing loudly at the warung shoulder",
    speakingActor: { id: "bagas", pos: BAGAS_WARUNG_BASE, isDialogue: true },
    maxSinglePoseSec: 1.5,
    transition: "dissolve",
  },
  {
    id: 8,
    label: "Eskalasi Sore Lain — Prank Diulang Lagi",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [0.45, 1.48, 2.2], look: [-0.35, 0.85, -6.5], fov: 50, roll: 0 },
    beatIntent: "High corridor perspective tracking repeat scooter commute past warung",
    requiredInFrameProps: ["polisi_tidur"],
    actorMotions: [{ id: "dani", mode: "ride_moto", from: [-0.85, 0, -11.0], to: [-0.85, 0, -6.8], durationSec: 2.8 }],
    transition: "dissolve",
  },
  {
    id: 9,
    label: "Dani Cuek & Tancap Gas Mengabaikan Peringatan",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [1.45, 1.52, -7.8], look: [-0.6, 1.05, -2.0], fov: 44, roll: 0 },
    beatIntent: "Rear follow-track showing Dani accelerating down road ignoring shouts (bodyBack + helmet)",
    requiredInFrameProps: [],
    actorMotions: [{ id: "dani", mode: "ride_moto", from: [-0.85, 0, -6.8], to: [-0.85, 0, 0.8], durationSec: 3.1 }],
    transition: "dissolve",
  },
  {
    id: 10,
    label: "Cutaway 3D — Jebakan Trust Issue Alarm Palsu",
    locationId: "loc_cutaway_trust_issue",
    mood: CUTAWAY_MOOD,
    camera: { pos: [-0.6, 1.52, 4.15], look: [0, 1.25, 0], fov: 42, roll: 0 },
    beatIntent: "Overview of isolated 3D trust-decay + side-stand switch cutaway rig",
    requiredInFrameProps: ["standar_cutaway_rig"],
    transition: "dissolve",
  },
  {
    id: 11,
    label: "Cutaway Left Bay — Grafik Alarm Palsu 1x -> 3x Abai",
    locationId: "loc_cutaway_trust_issue",
    mood: CUTAWAY_MOOD,
    camera: { pos: [-0.55, 1.43, 3.0], look: [-0.54, 1.38, 0], fov: 40, roll: 0 },
    beatIntent: "Parallax focus on false-alarm desensitization bars decaying into red",
    requiredInFrameProps: ["cutaway_trust_bars"],
    transition: "dissolve",
  },
  {
    id: 12,
    label: "Cutaway Right Bay — Per Kendor & Standar Jatuh",
    locationId: "loc_cutaway_trust_issue",
    mood: CUTAWAY_MOOD,
    camera: { pos: [0.56, 1.60, 2.95], look: [0.54, 1.43, 0], fov: 42, roll: 0 },
    beatIntent: "Orbital arc revealing stretched coil spring and dropping steel kickstand pivot",
    requiredInFrameProps: ["cutaway_switch_pivot"],
    transition: "dissolve",
  },
  {
    id: 13,
    label: "Cutaway Switch — Sensor Side Stand Switch Cut Off",
    locationId: "loc_cutaway_trust_issue",
    mood: CUTAWAY_MOOD,
    camera: { pos: [0.58, 1.58, 3.1], look: [0.60, 1.56, 0.04], fov: 38, roll: 0 },
    beatIntent: "Crash-zoom highlight on red Side Stand Switch cutting ignition orb red",
    requiredInFrameProps: ["cutaway_switch_pivot"],
    transition: "dissolve",
  },
  {
    id: 14,
    label: "Kembali ke Jalan — Dani Mendekati Polisi Tidur",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [2.2, 3.4, 2.0], look: [-0.5, 0.9, -4.8], fov: 46, roll: 0 },
    beatIntent: "Crane sweep back into street world as Dani approaches speed bump",
    requiredInFrameProps: ["polisi_tidur"],
    actorMotions: [{ id: "dani", mode: "ride_moto", from: [-0.85, 0, -8.2], to: [-0.85, 0, -4.2], durationSec: 2.7 }],
    transition: "dissolve",
  },
  {
    id: 15,
    label: "Macro Klimaks — Standar Beneran Jatuh Sebelum Polisi Tidur",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [-2.55, 0.42, -2.05], look: KICKSTAND_DROP_MACRO_POS, fov: 40, roll: 0 },
    beatIntent: "Extreme macro tracking kickstand arm dropping toward asphalt north of speed bump",
    requiredInFrameProps: [],
    transition: "dissolve",
  },
  {
    id: 16,
    label: "Bang Rio Teriak Peringatan Asli dari Warung",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [1.55, 1.52, -2.05], look: [3.75, 1.32, -3.15], fov: 38, roll: 0 },
    beatIntent: "Crash-zoom on Bang Rio waving frantically with urgent genuine warning",
    speakingActor: { id: "bang_rio", pos: BANG_RIO_BASE, isDialogue: true },
    maxSinglePoseSec: 1.8,
    transition: "dissolve",
  },
  {
    id: 17,
    label: "Dani Senyum Pede Mengira HIHU Lagi",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [-2.65, 1.48, 2.15], look: [-0.85, 1.12, -2.0], fov: 44, roll: 0 },
    beatIntent: "Follow-track Dani smiling smugly and waving right before speed bump impact",
    requiredInFrameProps: ["polisi_tidur"],
    actorMotions: [{ id: "dani", mode: "ride_moto", from: [-0.85, 0, -3.2], to: [-0.85, 0, -1.2], durationSec: 3.5 }],
    transition: "dissolve",
  },
  {
    id: 18,
    label: "Klak! Standar Nyangkut & Mesin Mati Mendadak",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [1.10, 1.47, 3.15], look: [-0.45, 1.10, 0.10], fov: 44, roll: -0.14 },
    beatIntent: "Dutch snap as scooter dies past speed bump and Dani drops jaw in shock",
    requiredInFrameProps: ["moto_dani"],
    speakingActor: { id: "dani", pos: DANI_CRASH_STOP_BASE, isDialogue: true },
    maxSinglePoseSec: 1.5,
    transition: "dissolve",
  },
  {
    id: 19,
    label: "Callback: Bukan HIHU Beneran Bang!",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [0.45, 1.48, 5.20], look: [0.35, 1.15, -0.15], fov: 54, roll: 0 },
    beatIntent: "Two-shot framing Dani slumped beside stalled bike and Bagas + Bang Rio running over",
    requiredInFrameProps: ["moto_dani"],
    speakingActor: { id: "bagas", pos: BAGAS_CALLBACK_BASE, isDialogue: true },
    passiveActors: [{ id: "dani", pos: DANI_CRASH_STOP_BASE }, { id: "bang_rio", pos: BANG_RIO_CALLBACK_BASE }],
    maxSinglePoseSec: 1.8,
    transition: "dissolve",
  },
  {
    id: 20,
    label: "Penutup — Moral Alarm Palsu & Golden Wide",
    locationId: "loc_simpang_polisi_tidur",
    mood: GOLDEN_MOOD,
    camera: { pos: [-3.2, 2.9, 7.6], look: [1.4, 1.0, -2.5], fov: 52, roll: 0 },
    beatIntent: "Golden afternoon crane pull-out over road, speed bump, stalled scooter and warung",
    requiredInFrameProps: ["moto_dani", "polisi_tidur", "warung_bang_rio"],
    passiveActors: [{ id: "dani", pos: DANI_CRASH_STOP_BASE }],
    transition: "dissolve",
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Tragedi HIHU: Prank Standar Motor yang Bikin Trust Issue",
  locations: [LOC_SIMPANG_POLISI_TIDUR, LOC_CUTAWAY_TRUST_ISSUE],
  beats: STORY_BEATS,
  propTimelines: [
    {
      propId: "moto_dani",
      statesByBeat: {
        14: "arriving",
        18: "parked",
        20: "parked",
      },
    },
  ],
  worldContext: {
    settingType: "jalan_penghubung_simpang_niaga_polisi_tidur",
    villageArchetype: HIHU_BESPOKE_ARCHETYPE,
    primaryTimeMood: "golden_afternoon",
    contextualStructures: [
      "warung_shophouse",
      "corner_kiosk",
      "house_2f_balkon",
      "polisi_tidur_karet",
    ],
    cc0AssetsUsed: [
      "woodentable_01",
      "woodenchair_01",
      "wooden_stool_01",
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
      "old_tyre",
    ],
    newAssetsAdded: ["storyWorldSettings.ts", "standarCutaway.ts", "createMotorbikeRig.setKickstand"],
    surpriseDevices: [
      "macro_prop_insert_closeup",
      "dutch_action_snap_punch",
      "golden_hour_long_shadows",
      "creative_world_cutaway",
    ],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "neon_box", "seng_jadul"],
    roadZoningApplied: true,
  },
};

export const STORY_AUDIT = validateStoryBreakdown(STORY_BREAKDOWN);
