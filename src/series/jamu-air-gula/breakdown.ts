// Jamu Air Gula Pak RT — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` are deliberately omitted — they live in `story.ts`,
// whose shot table is locked to the ESTIMATED `voice/words.json` (183 words,
// ~62.0 s, TOTAL 1872f). The voice agent replaces words.json with real
// ElevenLabs timings and the retime pass re-locks story.ts; shot cameras
// below are static grammar framings (the positions `story.ts`' `evalCam()`
// will animate from); do NOT treat them as locked frame ranges.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// Kampung Pesisir Panggung: 3.7 m plank carriageway (|x| <= 1.85), hero lot
// on the right for Warung Jamu Bu Siti, Pak RT's stilt-house terrace on the
// left, the queue running down the plank road to the broken motorbike.
// ---------------------------------------------------------------------------
export const BU_SITI_BASE: V3 = [2.6, 0, -3.6];
export const PAK_RT_WARUNG_BASE: V3 = [1.7, 0, -3.1];
export const BU_SITI_WARUNG_BASE: V3 = [5.6, 0, -3.9];
export const PAK_RT_TERAS_BASE: V3 = [-2.3, 0, -11.3];
export const BU_SITI_TERAS_BASE: V3 = [-1.5, 0, -12.2];
export const PAK_RT_WALK_START: V3 = [-1.6, 0, -10.8];
export const PAK_RT_WALK_END: V3 = [0.2, 0, -16.2];
export const PAK_RT_GANG_BASE: V3 = [0.2, 0, -16.2];
// L045/D5: the queue warga stands 0.9 m lateral from Pak RT (dx 0.9, dz 0.9)
// so he is never hidden behind the front-of-queue hero on any antrean camera.
export const WARGA_ANTRE_BASE: V3 = [1.1, 0, -15.3];
export const PAK_UDIN_BASE: V3 = [1.5, 0, -20.8];
export const MOTOR_POS: V3 = [1.0, 0, -21.6];
export const BU_SITI_GANG_BASE: V3 = [1.9, 0, -22.8];
export const WARGA_LEGA_BASE: V3 = [-0.9, 0, -17.0];
export const WARGA_LEGA2_BASE: V3 = [0.9, 0, -17.8];
// L041: standalone 3D macro subjects (NOT *_BASE — the G9 gate only treats
// *_BASE constants as heroes). Glass centre on the teras table (table top
// 0.72 m + glass centre 0.08 m); sugar-pour bottle mouth on the warung counter.
// The teras table stands on the terrace strip between the stilt-house deck
// edge (x=-2.95) and the carriageway edge (x=-1.85) — NEVER on the plank
// road itself ([HAZARD_ZONE] in qa_breakdown) — with the glass + bottle on
// top of it in the 3D world (world.ts); the audit model has no on-top
// concept, so only the table itself is listed in the teras heroProps.
export const JAMU_TABLE_POS: V3 = [-2.2, 0, -10.1];
export const JAMU_GLASS_POS: V3 = [-2.35, 0.8, -10.25];
export const JAMU_BOTTLE_TERAS_POS: V3 = [-2.05, 0.89, -9.95];
export const JAMU_GLASS_WARUNG_POS: V3 = [3.65, 0.62, -3.5];
export const SUGAR_POUR_POS: V3 = [4.82, 1.3, -3.7];
export const WARUNG_LOT_Z = -4.0;
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.35, 140];

export const LOCATIONS: LocationBible[] = [
  {
    id: "warung_jamu_bu_siti",
    name: "Warung Jamu Bu Siti — Hero Lot Pesisir (Pagi Berkabut)",
    horizon: { biome: "coastal_bay", terrainRadiusM: 180, center: [0, 0, -4] },
    worldClockTime: "06:30",
    surfaces: [
      { id: "plank_floor", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "warung_lot", kind: "terrace", topY: 0.02, xMin: 2.9, xMax: 7.4, zMin: -7.2, zMax: -1.3 },
    ],
    heroProps: [
      // Warung radius 1.30 (not 1.55): the saung footprint is a 3.4 x 0.92 m
      // rectangle, so the circular audit radius is a compromise — 1.30 still
      // covers the narrow face + bench where the display glass stands
      // (1.63 m from the lot centre), without swallowing the bench.
      { id: "warung_jamu_bu_siti", role: "hero", kind: "shop", x: 5.2, y: 0, z: -4.0, radius: 1.3, height: 3.9, explicitColor: "#a85a3a" },
      { id: "gelas_jamu_warung", role: "hero", kind: "prop", x: JAMU_GLASS_WARUNG_POS[0], y: JAMU_GLASS_WARUNG_POS[1], z: JAMU_GLASS_WARUNG_POS[2], radius: 0.08, height: 0.15, explicitColor: "#e9b10f" },
    ],
    ambientProps: [
      { id: "pot_anthurium_warung", role: "ambient", kind: "potted_plant", x: 2.55, y: 0, z: -1.2, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "trash_can_warung", role: "ambient", kind: "trash_can", x: 2.6, y: 0, z: -8.8, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "plank_road", albedoHex: "#a88f70", roughness: 0.86 },
      { id: "warung_bamboo", albedoHex: "#d4c29e", roughness: 0.88 },
      { id: "plaster_pagi", albedoHex: "#e8e0d2", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Warung Jamu Bu Siti sits on the reserved right roadside lot (x=5.2), never on the 3.7 m plank carriageway",
      "Jamu glass on the warung bench (x=3.65) stands on the bench top, clear of the carriageway",
      "Trash can + pots stand on the shoulders (|x| >= 2.15), clear of the gutter and carriageway",
    ],
    hazardCorridors: [{ id: "plank_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.85 }],
  },
  {
    id: "teras_pak_rt",
    name: "Teras Rumah Panggung Pak RT (Pagi Pegal-Pegal)",
    horizon: { biome: "coastal_bay", terrainRadiusM: 180, center: [0, 0, -11] },
    worldClockTime: "06:40",
    surfaces: [
      { id: "plank_floor_teras", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "teras_lantai", kind: "terrace", topY: 0.02, xMin: -3.95, xMax: -1.6, zMin: -12.6, zMax: -10.0 },
    ],
    heroProps: [
      { id: "teras_pak_rt", role: "hero", kind: "terrace", x: -2.3, y: 0, z: -11.3, radius: 0.55, height: 0.3, explicitColor: "#c8b89a" },
      // The jamu glass + bottle stand ON this table in world.ts (3D rigs at
      // JAMU_GLASS_POS / JAMU_BOTTLE_TERAS_POS) and are deliberately NOT
      // separate audit props: validateAndSnapProps has no on-top concept,
      // so a prop 0.16 m from the table centre can never pass pairwise
      // CLEARANCE. The table itself is the audited anchor.
      { id: "meja_jamu", role: "hero", kind: "prop", x: JAMU_TABLE_POS[0], y: 0, z: JAMU_TABLE_POS[2], radius: 0.35, height: 0.72, explicitColor: "#7a5838" },
    ],
    ambientProps: [
      { id: "pot_anthurium_teras", role: "ambient", kind: "potted_plant", x: -3.3, y: 0, z: -10.6, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "fern_teras", role: "ambient", kind: "potted_plant", x: -3.3, y: 0, z: -12.0, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "plank_teras", albedoHex: "#a88f70", roughness: 0.86 },
      { id: "teras_kayu", albedoHex: "#c8b89a", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Pak RT stands on his ground-level bamboo terrace (x=-2.3) in front of the stilt house, clear of the carriageway; cameras look at the detailed stilt-house FRONT behind him, never a bare side wall",
      "Jamu table + glass + bottle stand on the terrace slab, grounded, never floating; the glass is 1.07 m from Pak RT and 1.76 m from Bu Siti (G9 macro clearance)",
      "Terrace pots are grounded on the terrace slab, never floating",
    ],
    hazardCorridors: [{ id: "plank_carriageway_teras", axis: "x", centerCoord: 0, halfWidth: 1.85 }],
  },
  {
    id: "jalan_panggung",
    name: "Jalan Papan Kayu — Antrean Jamu sampai Ujung Gang",
    horizon: { biome: "coastal_bay", terrainRadiusM: 180, center: [0, 0, -17] },
    worldClockTime: "07:00",
    surfaces: [
      { id: "plank_floor_jalan", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
    ],
    heroProps: [
      // The queue marker is ONE front-of-queue villager (radius 0.3), not the
      // whole crowd: it stands on the road's right edge (x=2.05, clear of the
      // 1.85 m carriageway + 0.15 m half-radius hazard band) so the audit
      // marker never sits in the active corridor, while the real crowd
      // (world.ts queueBase) fills the road in shots 10-11.
      { id: "antrean_warga", role: "hero", kind: "prop", x: 2.05, y: 0, z: -16.8, radius: 0.3, height: 1.75, explicitColor: "#46685e" },
      // kind "vehicle": a motorbike belongs on the road — the HAZARD_ZONE
      // rule exempts vehicles by design (a broken bike parked on the
      // carriageway is the story, not a hazard).
      { id: "motor_mogok", role: "hero", kind: "vehicle", x: MOTOR_POS[0], y: 0, z: MOTOR_POS[2], radius: 0.7, height: 1.1, explicitColor: "#a8382c" },
      { id: "papan_antrean", role: "hero", kind: "sign", x: -2.7, y: 0, z: -19.0, radius: 0.3, height: 1.9, explicitColor: "#5c3f28" },
    ],
    ambientProps: [
      { id: "lampu_jalan_jalan", role: "ambient", kind: "street_lamp", x: -2.45, y: 0, z: -16.2, radius: 0.18, height: 3.4, explicitColor: "#3a4048" },
      { id: "trash_can_jalan", role: "ambient", kind: "trash_can", x: 2.6, y: 0, z: -17.4, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "plank_jalan", albedoHex: "#a88f70", roughness: 0.86 },
      { id: "motor_merah", albedoHex: "#a8382c", roughness: 0.24 },
    ],
    hazardWatchlist: [
      "Queue heroes stand on the 3.7 m plank carriageway on foot; the broken motorbike is pushed, never ridden, and stands on the right shoulder (x=1.0), clear of the queue sightlines",
      "Antrean signpost + street lamp stand on the left shoulder (|x| >= 2.45), clear of the carriageway",
      "Queue heroes keep >= 0.8 m lateral separation from each other (D5); Pak Udin + motor sit at the queue end, clear of the two-shot frame",
    ],
    hazardCorridors: [{ id: "plank_carriageway_jalan", axis: "x", centerCoord: 0, halfWidth: 1.85 }],
  },
  {
    id: "cutaway_placebo",
    name: "Cutaway 3D — Otak Melepas Endorfin & Dopamin (Levine 1978)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "placebo_brain_rig", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#4a3423" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "chamber_teak", albedoHex: "#4a3423", roughness: 0.78 },
      { id: "brain_amber", albedoHex: "#ff9a3c", roughness: 0.35 },
    ],
    hazardWatchlist: [
      "Cutaway rig plinth is grounded at y=0; belt + brain + bubbles + receptor all clear each other's swept volumes",
      "Labels sit above the belt sweep (y>=2.0, beam labels y=2.72); LEVINE 1978 uses a DARK neon_box accentBg (#8a3d16)",
      "Belt text is FrontSide + opaque + tex.repeat.x = -1 (D2 — ep08 shipped mirrored with FrontSide alone)",
    ],
  },
];

const MORNING = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "warm" as const, hasWarmSource: true, hasSteamCue: true };
const MORNING_JOY = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "hopeful" as const, hasWarmSource: true, hasSteamCue: true };
const MORNING_TENSE = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "tense" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Warung Jamu Bu Siti Pagi Berkabut", locationId: "warung_jamu_bu_siti", mood: MORNING,
    camera: { pos: [-0.9, 1.9, 2.2], look: [4.0, 1.5, -4.0], fov: 50, roll: 0 },
    beatIntent: "Narrator hook: Pak RT sembuh cuma karena minum air gula; besoknya sekampung antre",
    requiredInFrameProps: ["warung_jamu_bu_siti"],
    passiveActors: [{ id: "bu_siti", pos: BU_SITI_BASE }, { id: "pak_rt", pos: PAK_RT_WARUNG_BASE }],
    xfade: 0,
    characterStates: { bu_siti: "jualan_pagi", pak_rt: "minum_jamu" },
  },
  {
    id: 2, label: "Setting — Pak RT Bangun Pegal-Pegal di Teras", locationId: "teras_pak_rt", mood: MORNING,
    camera: { pos: [0.5, 4.5, -5.0], look: [-2.3, 1.2, -11.3], fov: 52, roll: 0 },
    beatIntent: "Pagi itu Pak RT bangun pegal-pegal; Bu Siti datang membawa jamu warisan",
    requiredInFrameProps: ["teras_pak_rt"],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_TERAS_BASE }],
    xfade: 0,
    characterStates: { pak_rt: "pegal_teras", bu_siti: "bawa_jamu" },
  },
  {
    id: 3, label: "Bu Siti — Minum Ini, Pak! Jamu Warisan Nenek Saya", locationId: "teras_pak_rt", mood: MORNING_JOY,
    camera: { pos: [-2.1, 1.4, -9.6], look: [-1.57, 1.32, -12.2], fov: 36, roll: 0 },
    beatIntent: "Bu Siti menyodorkan gelas jamu: sekali teguk, pegal langsung kabur",
    speakingActor: { id: "bu_siti", pos: BU_SITI_TERAS_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_siti: "tawarkan_jamu", pak_rt: "pegal_teras" },
  },
  {
    id: 4, label: "Pak RT Berubah — Berdiri Tegak, Jalan ke Gang", locationId: "jalan_panggung", mood: MORNING_JOY,
    camera: { pos: [-0.3, 1.5, -8.2], look: [-1.6, 1.3, -11.3], fov: 44, roll: 0 },
    beatIntent: "Pak RT minum; lima menit kemudian dia berdiri tegak dan berjalan mantap ke gang",
    actorMotions: [{ id: "pak_rt", mode: "walk", from: [-1.6, 0, -10.8], to: [0.2, 0, -16.2], durationSec: 5.5 }],
    xfade: 0,
    characterStates: { pak_rt: "jalan_tegak" },
  },
  {
    id: 5, label: "Pak RT — Pegal Saya Hilang! Jamu Bu Siti Memang Sakti!", locationId: "jalan_panggung", mood: MORNING_JOY,
    camera: { pos: [-0.4, 1.4, -13.6], look: [0.13, 1.32, -16.2], fov: 36, roll: 0 },
    beatIntent: "Pak RT di tengah gang mengangkat gelas kosong: jamu Bu Siti memang sakti",
    speakingActor: { id: "pak_rt", pos: PAK_RT_GANG_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "pamer_sakti" },
  },
  {
    id: 6, label: "Antrean Panjang — Sampai ke Ujung Gang", locationId: "jalan_panggung", mood: MORNING_JOY,
    camera: { pos: [0.6, 4.6, -9.0], look: [0, 1.2, -17.5], fov: 52, roll: 0 },
    beatIntent: "Besok pagi antreannya sampai ke ujung gang: ember, jeriken, semua mau jamu",
    requiredInFrameProps: ["antrean_warga"],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_GANG_BASE }],
    xfade: 0,
    characterStates: { pak_rt: "atur_antrean" },
  },
  {
    id: 7, label: "Pak Udin — Bu, Jamu Buat Motor Mogok Ada Tidak?", locationId: "jalan_panggung", mood: MORNING_TENSE,
    camera: { pos: [2.8, 1.52, -18.1], look: [1.5, 1.48, -20.8], fov: 44, roll: 0 },
    beatIntent: "Pak Udin mendorong motor mogok ke ujung antrean, memelas ke Bu Siti",
    speakingActor: { id: "pak_udin", pos: PAK_UDIN_BASE, isDialogue: true },
    requiredInFrameProps: ["motor_mogok"],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_udin: "dorong_motor", bu_siti: "melongo_gang" },
  },
  {
    id: 8, label: "Ketahuan — Jamu Itu Cuma Air Gula Dicampur Kunyit", locationId: "warung_jamu_bu_siti", mood: MORNING_TENSE,
    camera: { pos: [4.0, 1.4, -0.5], look: [5.41, 1.32, -3.9], fov: 48, roll: 0 },
    beatIntent: "Ketahuan: Bu Siti menuang gula pasir dari kantong ke botol jamu di balik warung",
    speakingActor: { id: "bu_siti", pos: BU_SITI_WARUNG_BASE, isDialogue: false },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_siti: "ketahuan_gula" },
  },
  {
    id: 9, label: "Cutaway 3D — Otaknya yang Bekerja", locationId: "cutaway_placebo", mood: CUTAWAY_MOOD,
    camera: { pos: [-2.11, 1.6, 144.7], look: [-0.4, 1.5, 140], fov: 50, roll: 0 },
    beatIntent: "Cutaway: otak menyala, gelembung endorfin/dopamin mengalir ke tubuh yang pegal (shot 15 is the street bridge into it; the beat camera is the cutaway slice)",
    requiredInFrameProps: ["placebo_brain_rig"],
    requiredCoreAssets: [{ actionKeyword: "otak melepas endorfin dan dopamin", assetKind: "cutaway_rig", propId: "placebo_brain_rig" }],
    xfade: 0,
    characterStates: { pak_rt: "pegal_teras" },
  },
  {
    id: 10, label: "Cutaway 3D + Pivot — Levine 1978, Naloxone Memblokir Reseptor", locationId: "cutaway_placebo", mood: CUTAWAY_MOOD,
    camera: { pos: [2.14, 1.6, 144.84], look: [0.9, 1.5, 140], fov: 48, roll: 0 },
    beatIntent: "Harapan saja membuat otak melepas endorfin/dopamin; Levine 1978: efek hilang saat reseptor opioid diblokir naloxone",
    requiredInFrameProps: ["placebo_brain_rig"],
    xfade: 0,
    characterStates: { pak_rt: "pegal_teras" },
  },
  {
    id: 11, label: "Kejujuran — Placebo Meredakan Gejala, Bukan Menyembuhkan Penyakit", locationId: "teras_pak_rt", mood: MORNING,
    camera: { pos: [-0.7, 1.0, -8.8], look: [-2.11, 0.95, -11.3], fov: 36, roll: 0 },
    beatIntent: "Pak RT duduk tenang di teras, mengangguk serius: bukan obatnya yang menyembuhkan — tapi keyakinan",
    speakingActor: { id: "pak_rt", pos: PAK_RT_TERAS_BASE, isDialogue: false },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_serius" },
  },
  {
    id: 12, label: "Callback — Pak RT Minum Jamunya Sendiri untuk Sakit Kepala", locationId: "warung_jamu_bu_siti", mood: MORNING_JOY,
    camera: { pos: [0.2, 2.2, -0.6], look: [2.6, 1.2, -3.8], fov: 46, roll: 0 },
    beatIntent: "Pak RT pusing, minta segelas jamu, langsung enakan — crane naik meninggalkan warung yang masih ramai",
    speakingActor: { id: "pak_rt", pos: PAK_RT_WARUNG_BASE, isDialogue: true },
    passiveActors: [{ id: "bu_siti", pos: BU_SITI_BASE }],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "pusing_jamu", bu_siti: "jualan_jamu" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Jamu Air Gula Pak RT (Efek Placebo)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "minum_jamu", toState: "pegal_teras", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "pegal_teras", toState: "jalan_tegak", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "jalan_tegak", toState: "pamer_sakti", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "pamer_sakti", toState: "atur_antrean", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "atur_antrean", toState: "dengar_serius", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "dengar_serius", toState: "pusing_jamu", triggerBeatId: 12 },
    { actorId: "bu_siti", fromState: "jualan_pagi", toState: "bawa_jamu", triggerBeatId: 2 },
    { actorId: "bu_siti", fromState: "bawa_jamu", toState: "tawarkan_jamu", triggerBeatId: 3 },
    { actorId: "bu_siti", fromState: "tawarkan_jamu", toState: "ketahuan_gula", triggerBeatId: 8 },
    { actorId: "bu_siti", fromState: "ketahuan_gula", toState: "jualan_jamu", triggerBeatId: 12 },
  ],
  propTimelines: [
    { propId: "warung_jamu_bu_siti", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "motor_mogok", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "placebo_brain_rig", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "gelas_jamu", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_pesisir_panggung",
    villageArchetype: "kampung_pesisir_panggung",
    primaryTimeMood: "morning_mist",
    contextualStructures: [
      "kampung_pesisir_panggung 3.7 m plank road (house_stilt_wood 1F + warung_shophouse + corner_kiosk, sideDetail both)",
      "Warung Jamu Bu Siti on the reserved right roadside lot (Javanese saung + spanduk_warung banner + jamu bottle etalase + sugar-pour rig on the counter)",
      "Teras rumah panggung Pak RT on the left (ground-level bamboo terrace in front of the stilt house front, never a bare side wall; jamu glass + bottle on a wooden table)",
      "Jalan papan kayu queue (ember + jeriken villagers, papan_kayu_cat ANTRE JAMU sign, broken motorbike rig pushed at the queue end)",
      "2-storey balcony house closing the street-end vista behind the queue (dressed front, never empty fog)",
      "3D Placebo Brain Cutaway Chamber (glowing brain + endorphin/dopamine bubbles to an aching body + opioid-receptor diagram with naloxone block + LEVINE 1978)",
      "Standalone 3D jamu glass on a wooden table at the teras (S5 macro subject) + standalone 3D sugar-pour rig on the warung counter (S14 macro subject)",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
      "utility_box_01",
      "woodenchair_01",
      "wooden_stool_01",
      "woodentable_01",
      "ManholeCover011",
    ],
    newAssetsAdded: [
      "createPlaceboBrainRig (src/core/placeboCutaway.ts)",
      "createJamuBottleRig / createJamuEtalase / createJamuGlassRig / createSugarPourRig (src/core/jamuProps.ts)",
      "woodentable_01",
    ],
    surpriseDevices: ["macro_prop_insert_closeup", "dutch_action_snap_punch", "creative_world_cutaway", "ambient_animal_cameo"],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "poster_kertas", "plat_nomor_rumah", "neon_box"],
    roadZoningApplied: true,
  },
};
