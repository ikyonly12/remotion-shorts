// Gorengan Naik Rp500 — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is locked to the
// REAL `voice/words.json` (183 words, 61.40 s, TOTAL 1844f).
//
// Kampung Jawa Tradisional x Dusk Twilight: warung gorengan Bu Siti on a
// PLAZA street (layout "plaza", seed 20261205 — NOT the straight
// gang_padat_kota of ep08/ep09), warga berkerumun bawa kalkulator, rapat
// darurat RT di plaza, plus the isolated 3D loss-aversion balance-scale
// cutaway chamber (z = 140): RUGI Rp500 (2 balok) vs UNTUNG Rp500 (1 balok).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// Kampung Jawa Tradisional: 5.0 m carriageway (|x| <= 2.5), plaza widened
// to |x| <= 3.9 at z 2..14, hero lot on the right for Warung Gorengan
// Bu Siti (lot centre x = 5.85 = entry-leg halfWidth 2.5 + 2.15 + 1.2),
// rapat darurat circle in the plaza, price sign on the lot edge.
// ROOT CAUSE (stills run 47377004212): the builder records a hero lot ONLY
// on the ENTRY leg (legs[0]) — with plazaAt -14 the lot z=-4 sat on leg_b,
// heroLots[0] was undefined and the cloud render crashed reading
// `.pos`, AND street houses could have been built inside the lot. The
// plaza now sits SOUTH (plazaAt +8, z 2..14) so the lot z=-4 is on the
// entry leg (z -23..2) and the reservation fires. Never put a hero lot on
// a non-entry leg of a multi-leg street.
// ---------------------------------------------------------------------------
export const BU_SITI_BASE: V3 = [4.2, 0, -3.6];
export const PAK_RT_WARUNG_BASE: V3 = [1.7, 0, -3.1];
export const MAS_BAGUS_BASE: V3 = [0.9, 0, -5.2];
export const WARGA_MOGOK_BASE: V3 = [-2.6, 0, -6.5];
export const PAK_RT_RAPAT_BASE: V3 = [0.5, 0, 8.0];
export const WARGA_RAPAT_BASE: V3 = [-0.7, 0, 9.0];
export const WARGA_RAPAT2_BASE: V3 = [2.1, 0, 9.3];
export const WARGA_LEGA_BASE: V3 = [-0.9, 0, 6.5];
export const WARGA_LEGA2_BASE: V3 = [0.9, 0, 5.8];
// L041: standalone 3D macro subject (NOT *_BASE — the G9 gate only treats
// *_BASE constants as heroes). Gorengan plate centre on the warung counter
// (counter top 1.08 m + plate centre 0.03 m); declared macro:true with
// support on-top-of the warung in the location below (L101).
export const GORENGAN_PLATE_POS: V3 = [5.47, 1.11, -3.7];
export const HARGA_SIGN_POS: V3 = [4.2, 0, -6.8];
export const WARUNG_LOT_Z = -4.0;
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.35, 140];

export const LOCATIONS: LocationBible[] = [
  {
    // ONE exterior location for the whole street (L090): the warung lot and
    // the plaza are adjacent areas of a single kampung_jawa_tradisional
    // street, not two distinct settings — splitting them into two
    // LocationBibles with the same ground blanket trips
    // [EXTERIOR_LOCATION_COLLAPSE] in qa_world_collapse.
    id: "warung_dan_plaza",
    name: "Warung Gorengan Bu Siti & Plaza — Kampung Jawa Senja",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "17:30",
    surfaces: [
      { id: "asphalt_ground", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "warung_lot", kind: "terrace", topY: 0.02, xMin: 3.75, xMax: 7.95, zMin: -7.0, zMax: -1.0 },
    ],
    heroProps: [
      { id: "warung_gorengan_bu_siti", role: "hero", kind: "shop", x: 5.85, y: 0, z: -4.0, radius: 1.4, height: 3.9, explicitColor: "#965844" },
      // Macro (L101): the gorengan plate sits on the warung counter,
      // INSIDE the open saung footprint — declared macro:true + support
      // relation "inside" the warung (on-top-of fails: the shop's top y is
      // its 3.9 m roof, not the 1.08 m counter). Never a freestanding
      // monument. (No separate etalase prop: it would sit inside the
      // warung's radius and fail [CLEARANCE].)
      { id: "piring_gorengan", role: "hero", kind: "prop", x: GORENGAN_PLATE_POS[0], y: GORENGAN_PLATE_POS[1], z: GORENGAN_PLATE_POS[2], radius: 0.18, height: 0.12, explicitColor: "#c98a2e", macro: true, support: { relation: "inside", targetId: "warung_gorengan_bu_siti" } },
      { id: "papan_harga", role: "hero", kind: "sign", x: HARGA_SIGN_POS[0], y: 0, z: HARGA_SIGN_POS[2], radius: 0.3, height: 1.9, explicitColor: "#5c3f28" },
    ],
    ambientProps: [
      { id: "pot_anthurium_warung", role: "ambient", kind: "potted_plant", x: 4.3, y: 0, z: -1.6, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "trash_can_warung", role: "ambient", kind: "trash_can", x: 3.1, y: 0, z: -2.0, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "lampu_jalan_plaza", role: "ambient", kind: "street_lamp", x: 4.4, y: 0, z: -10.5, radius: 0.18, height: 3.4, explicitColor: "#3a4048" },
      { id: "trash_can_plaza", role: "ambient", kind: "trash_can", x: 4.4, y: 0, z: -18.6, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "fern_plaza", role: "ambient", kind: "potted_plant", x: 4.4, y: 0, z: -12.5, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
      { id: "pot_anthurium_plaza", role: "ambient", kind: "potted_plant", x: -4.4, y: 0, z: -7.2, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_anthurium_plaza2", role: "ambient", kind: "potted_plant", x: -4.4, y: 0, z: -19.5, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "asphalt_jalan", albedoHex: "#807d75", roughness: 0.9 },
      { id: "warung_kayu", albedoHex: "#d4c29e", roughness: 0.88 },
      { id: "plaster_senja", albedoHex: "#eee4cf", roughness: 0.85 },
      { id: "limasan_kayu", albedoHex: "#e2d3b8", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Warung Gorengan Bu Siti sits on the reserved right roadside lot (x=5.85), never on the 5.0 m carriageway",
      "Price sign + pots stand on the lot / shoulders (|x| >= 3.1), clear of the carriageway and the lot-access corridor",
      "Gorengan plate sits ON the warung counter (macro, supported), never freestanding in the road",
      "Crowd + rapat circle stand IN the widened plaza (|x| <= 3.9 is road here by design — people on foot, no vehicles)",
      "Lamp + pots stand on the plaza shoulders (|x| >= 4.4) or the leg-b shoulder (|x| >= 3.1), clear of the carriageway",
      "Rapat circle keeps >= 0.8 m lateral separation between heroes (D5); nobody blocks Pak RT on the rapat cameras",
    ],
    // ONE corridor entry: the gate checks corridors location-wide on x
    // only, so the plaza's 3.9 m half-width would wrongly flag the leg-b
    // shoulder props (trash_can_warung at |x| 3.1, z -2.0) — the plaza
    // widening is a road widening, and every plaza prop already sits on
    // the |x| >= 4.4 shoulders, clear of both widths.
    hazardCorridors: [{ id: "asphalt_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.5 }],
  },
  {
    id: "cutaway_timbangan",
    name: "Cutaway 3D — Timbangan Otak: Rugi Rp500 vs Untung Rp500",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "timbangan_otak_rig", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#4a3423" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "chamber_teak", albedoHex: "#4a3423", roughness: 0.78 },
      { id: "timbangan_kuningan", albedoHex: "#c9a227", roughness: 0.35 },
    ],
    hazardWatchlist: [
      "Cutaway rig plinth is grounded at y=0; beam + pans + brain + blocks + labels all clear each other's swept volumes",
      "Labels sit above the beam sweep; RUGI / UNTUNG / x2 LEBIH BERAT use FrontSide + opaque + tex.repeat.x = 1, drawn normally (L060 — never judge text from a small still)",
      "Beam tilts toward the RUGI pan (2 blocks) — the UNTUNG pan (1 block) rides high",
    ],
  },
];

const DUSK = { timeOfDay: "dusk" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true, hasSteamCue: true };
const DUSK_JOY = { timeOfDay: "dusk" as const, weather: "clear" as const, tone: "hopeful" as const, hasWarmSource: true, hasSteamCue: true };
const DUSK_TENSE = { timeOfDay: "dusk" as const, weather: "clear" as const, tone: "tense" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Kerumunan Kalkulator di Warung Bu Siti", locationId: "warung_dan_plaza", mood: DUSK_TENSE,
    camera: { pos: [-1.3, 2.0, 3.0], look: [4.6, 1.5, -4.0], fov: 54, roll: 0 },
    beatIntent: "Narrator hook: gorengan naik lima ratus, satu kampung ngamuk ke warung bawa kalkulator",
    requiredInFrameProps: ["warung_gorengan_bu_siti"],
    passiveActors: [{ id: "bu_siti", pos: BU_SITI_BASE }, { id: "mas_bagus", pos: MAS_BAGUS_BASE }],
    xfade: 0,
    characterStates: { bu_siti: "jualan_senja", mas_bagus: "bawa_kalkulator" },
  },
  {
    id: 2, label: "Setting — Harga Baru Rp1.500 di Etalase", locationId: "warung_dan_plaza", mood: DUSK,
    camera: { pos: [1.2, 2.2, 1.4], look: [4.6, 1.3, -4.6], fov: 50, roll: 0 },
    beatIntent: "Bu Siti menempel harga baru: gorengan seribu lima ratus, cabai Rp91.550 sekilo",
    requiredInFrameProps: ["papan_harga"],
    passiveActors: [{ id: "bu_siti", pos: BU_SITI_BASE }],
    xfade: 0,
    characterStates: { bu_siti: "tempel_harga" },
  },
  {
    id: 3, label: "Bu Siti — Maaf Ya, Cabai Lagi Mahal!", locationId: "warung_dan_plaza", mood: DUSK_TENSE,
    camera: { pos: [2.6, 1.4, -0.6], look: [4.2, 1.4, -3.6], fov: 36, roll: 0 },
    beatIntent: "Bu Siti membela diri: cabai mahal, sekilo sembilan puluh satu ribu, dia juga pusing",
    speakingActor: { id: "bu_siti", pos: BU_SITI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_siti: "bela_diri", mas_bagus: "acung_kalkulator" },
  },
  {
    id: 4, label: "Kerumunan Heboh di Plaza", locationId: "warung_dan_plaza", mood: DUSK_TENSE,
    camera: { pos: [3.0, 1.4, 7.2], look: [1.9, 1.45, 4.5], fov: 40, roll: 0 },
    beatIntent: "Warga berkerumun di plaza, kalkulator di tangan, teriak seperti harga naik lima puluh ribu",
    passiveActors: [{ id: "mas_bagus", pos: MAS_BAGUS_BASE }],
    xfade: 0,
    characterStates: { mas_bagus: "teriak_heboh" },
  },
  {
    id: 5, label: "Mas Bagus — Gorengan Apa Emas Batangan?!", locationId: "warung_dan_plaza", mood: DUSK_TENSE,
    camera: { pos: [2.5, 1.5, -2.6], look: [0.9, 1.45, -5.2], fov: 36, roll: 0 },
    beatIntent: "Mas Bagus maju selangkah, kalkulator terangkat: lima ratus?! gorengan apa emas batangan?!",
    speakingActor: { id: "mas_bagus", pos: MAS_BAGUS_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { mas_bagus: "tunjuk_etalase", bu_siti: "melongo" },
  },
  {
    id: 6, label: "Mogok Beli — Diam-Diam Beli Juga", locationId: "warung_dan_plaza", mood: DUSK_JOY,
    camera: { pos: [-0.6, 1.5, -3.8], look: [-2.6, 1.35, -6.5], fov: 44, roll: 0 },
    beatIntent: "Warga mogok beli sumpah tidak jajan seminggu; diam-diam sorenya beli juga dibungkus rapat-rapat",
    speakingActor: { id: "warga_mogok", pos: WARGA_MOGOK_BASE, isDialogue: false },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { warga_mogok: "mogok_lalu_beli" },
  },
  {
    id: 7, label: "Pak RT — Rapat Darurat RT Malam Ini!", locationId: "warung_dan_plaza", mood: DUSK_TENSE,
    camera: { pos: [2.8, 1.5, 10.6], look: [0.5, 1.45, 8.0], fov: 44, roll: 0 },
    beatIntent: "Pak RT berdiri di tengah plaza: tenang! rapat darurat RT malam ini, gara-gara gorengan!",
    speakingActor: { id: "pak_rt", pos: PAK_RT_RAPAT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "pimpin_rapat" },
  },
  {
    id: 8, label: "Rapat Darurat Sampai Tengah Malam", locationId: "warung_dan_plaza", mood: DUSK_TENSE,
    camera: { pos: [1.5, 1.4, 11.9], look: [2.1, 1.45, 9.3], fov: 36, roll: 0 },
    beatIntent: "Rapat darurat digelar: satu kampung membahas lima ratus rupiah sampai tengah malam",
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_RAPAT_BASE }],
    xfade: 0,
    characterStates: { pak_rt: "pimpin_rapat", warga_mogok: "dengar_rapat" },
  },
  {
    id: 9, label: "Cutaway 3D — Otak Memang Begitu", locationId: "cutaway_timbangan", mood: CUTAWAY_MOOD,
    camera: { pos: [-2.11, 1.6, 144.7], look: [-0.4, 1.5, 140], fov: 50, roll: 0 },
    beatIntent: "Cutaway: timbangan otak — rugi lima ratus terasa jauh lebih sakit daripada senang dapat lima ratus (shot 15 is the street bridge into it)",
    requiredInFrameProps: ["timbangan_otak_rig"],
    requiredCoreAssets: [{ actionKeyword: "timbangan otak rugi lima ratus", assetKind: "cutaway_rig", propId: "timbangan_otak_rig" }],
    xfade: 0,
    characterStates: { pak_rt: "pimpin_rapat" },
  },
  {
    id: 10, label: "Cutaway 3D + Sains — Loss Aversion, Sekitar Dua Kali Lipat", locationId: "cutaway_timbangan", mood: CUTAWAY_MOOD,
    camera: { pos: [2.14, 1.6, 144.84], look: [0.9, 1.5, 140], fov: 48, roll: 0 },
    beatIntent: "Loss aversion: rugi terasa sekitar dua kali lipat lebih berat daripada untung yang sama besarnya — label x2 menyala",
    requiredInFrameProps: ["timbangan_otak_rig"],
    xfade: 0,
    characterStates: { pak_rt: "pimpin_rapat" },
  },
  {
    id: 11, label: "Kejujuran — Harga Turun, Tak Ada Terima Kasih", locationId: "warung_dan_plaza", mood: DUSK,
    camera: { pos: [2.2, 1.6, -0.6], look: [4.2, 1.2, -3.8], fov: 42, roll: 0 },
    beatIntent: "Seminggu kemudian cabai turun, Bu Siti menurunkan harga lima ratus — tidak ada yang bilang terima kasih",
    speakingActor: { id: "bu_siti", pos: BU_SITI_BASE, isDialogue: false },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_siti: "senyum_getir" },
  },
  {
    id: 12, label: "Callback — Pak RT Kehilangan Rp500", locationId: "warung_dan_plaza", mood: DUSK_JOY,
    camera: { pos: [0.8, 2.2, 0.6], look: [1.7, 1.3, -3.1], fov: 50, roll: 0 },
    beatIntent: "Pak RT merogoh saku kosong: uang lima ratus hilang, musibah, lapor RT — loh, saya kan RT-nya",
    speakingActor: { id: "pak_rt", pos: PAK_RT_WARUNG_BASE, isDialogue: true },
    passiveActors: [{ id: "bu_siti", pos: BU_SITI_BASE }],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "panik_saku", bu_siti: "tahan_tawa" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Gorengan Naik Rp500, Satu Kampung Ngamuk ke Warung",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "bu_siti", fromState: "jualan_senja", toState: "tempel_harga", triggerBeatId: 2 },
    { actorId: "bu_siti", fromState: "tempel_harga", toState: "bela_diri", triggerBeatId: 3 },
    { actorId: "bu_siti", fromState: "bela_diri", toState: "melongo", triggerBeatId: 5 },
    { actorId: "bu_siti", fromState: "melongo", toState: "senyum_getir", triggerBeatId: 11 },
    { actorId: "bu_siti", fromState: "senyum_getir", toState: "tahan_tawa", triggerBeatId: 12 },
    { actorId: "mas_bagus", fromState: "bawa_kalkulator", toState: "acung_kalkulator", triggerBeatId: 3 },
    { actorId: "mas_bagus", fromState: "acung_kalkulator", toState: "teriak_heboh", triggerBeatId: 4 },
    { actorId: "mas_bagus", fromState: "teriak_heboh", toState: "tunjuk_etalase", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "pimpin_rapat", toState: "panik_saku", triggerBeatId: 12 },
  ],
  propTimelines: [
    { propId: "warung_gorengan_bu_siti", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "piring_gorengan", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "timbangan_otak_rig", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_harga", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_jawa_tradisional",
    villageArchetype: "kampung_jawa_tradisional",
    primaryTimeMood: "dusk_twilight",
    contextualStructures: [
      "kampung_jawa_tradisional 5.0 m asphalt road with a widened PLAZA (z 2..14, |x| <= 3.9) south of the warung (house_limasan + house_1f_classic + warung_shophouse + corner_kiosk, sideDetail both)",
      "Warung Gorengan Bu Siti on the reserved right roadside lot (Javanese saung + spanduk_warung banner + gorengan etalase + standalone 3D gorengan plate macro on the counter + papan_harga Rp1.500 signpost)",
      "Plaza kerumunan warga bawa kalkulator (2D-welded calculator props) + rapat darurat RT circle + warung lamps on at dusk",
      "Vista house_limasan closing the street-end vista behind the plaza (dressed front, never empty fog)",
      "3D Loss-Aversion Balance-Scale Cutaway Chamber (brass balance beam tilted to the RUGI pan with 2 blocks vs 1 block, glowing brain at the fulcrum, RUGI Rp500 / UNTUNG Rp500 / x2 LEBIH BERAT labels)",
      "Standalone 3D gorengan plate on the warung counter (S4 macro subject, macro:true + support on-top-of etalase)",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
    ],
    newAssetsAdded: [
      "createLossAversionScaleRig (in-world bespoke rig: brass balance + brain + RUGI/UNTUNG blocks + labels, FrontSide + opaque + repeat.x = 1)",
      "createGorenganPlateRig (in-world bespoke rig: lathe plate + sculpted fritters, defineHeroProp piring_gorengan)",
      "KALKULATOR_PROP / BUNGKUS_PROP (2D-welded HeldProp customs)",
    ],
    surpriseDevices: ["macro_prop_insert_closeup", "dutch_action_snap_punch", "creative_world_cutaway", "ambient_animal_cameo"],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "poster_kertas", "plat_nomor_rumah", "neon_box"],
    roadZoningApplied: true,
  },
};
