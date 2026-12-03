// Dangdut Tiga Kampung — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` are deliberately omitted — they are TODO pending
// `voice/words.json` (voice step is blocked on the ElevenLabs key) and the
// `story.ts` shot table that will be built from it. Shot cameras below are
// static grammar framings (the positions `story.ts`' `evalCam()` will animate
// from); do NOT treat them as locked frame ranges.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// Gang Padat Kota: 3.6 m carriageway (|x| <= 1.8), hero lot on the right.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [2.55, 0, -3.7];
export const WARGA_LEAD_BASE: V3 = [-0.35, 0, -18.6];
export const WARGA2_BASE: V3 = [0.85, 0, -19.4];
export const WARGA2_TENT_BASE: V3 = [0.9, 0, -6.8];
export const GOAT_POS: V3 = [2.6, 0, -19.5];
export const TENT_POS: V3 = [5.15, 0, -4.25];
export const SPEAKER_POS: V3 = [2.75, 0, -6.4];
export const TOA_POS: V3 = [3.05, 0, -2.6];
export const GAPURA_Z = -14;
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.35, 140];

export const LOCATIONS: LocationBible[] = [
  {
    id: "hajatan_gang",
    name: "Gang Padat Kota — Tenda Hajatan Pak RT (Senja ke Malam)",
    horizon: { biome: "urban_district", terrainRadiusM: 180, center: [0, 0, -8] },
    worldClockTime: "18:05",
    surfaces: [
      { id: "street_floor", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "tenda_lot", kind: "terrace", topY: 0.02, xMin: 2.9, xMax: 7.4, zMin: -7.2, zMax: -1.3 },
    ],
    heroProps: [
      { id: "tenda_hajatan", role: "hero", kind: "tent", x: 5.15, y: 0, z: -4.25, radius: 1.55, height: 3.4, explicitColor: "#c63d28" },
      { id: "speaker_stack", role: "hero", kind: "speaker_stack", x: 2.75, y: 0, z: -6.4, radius: 0.45, height: 1.98, explicitColor: "#26262c" },
      { id: "gapura_gang", role: "hero", kind: "sign", x: 0, y: 0, z: -14, radius: 0.3, height: 3.4, explicitColor: "#7a4e36" },
    ],
    ambientProps: [
      { id: "toa_pole", role: "ambient", kind: "pole", x: 3.05, y: 0, z: -2.6, radius: 0.12, height: 3.25, explicitColor: "#8a7248" },
      { id: "motor_parkir", role: "ambient", kind: "vehicle", x: -2.6, y: 0, z: -7.5, radius: 0.4, height: 1.1, explicitColor: "#a8382c" },
      { id: "panitia_table", role: "ambient", kind: "wooden_table", x: 3.6, y: 0, z: -1.9, radius: 0.14, height: 0.78, explicitColor: "#6d4c32" },
      { id: "boombox_panitia", role: "ambient", kind: "boombox", x: 4.1, y: 0, z: -1.9, radius: 0.12, height: 0.22, explicitColor: "#2c2c30" },
      { id: "diya_lantern", role: "ambient", kind: "lantern", x: 3.35, y: 0, z: -3.3, radius: 0.12, height: 0.3, explicitColor: "#b08a3e" },
      { id: "flood_tenda", role: "ambient", kind: "flood_light", x: 3.1, y: 0, z: -7.9, radius: 0.25, height: 0.55, explicitColor: "#3a4048" },
      { id: "utility_box", role: "ambient", kind: "utility_box", x: -2.2, y: 0, z: -3.4, radius: 0.22, height: 1.2, explicitColor: "#5b6470" },
      { id: "trash_can", role: "ambient", kind: "trash_can", x: 2.6, y: 0, z: -8.8, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "anthurium_pot", role: "ambient", kind: "potted_plant", x: 2.55, y: 0, z: -1.2, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "fern_pot", role: "ambient", kind: "potted_plant", x: -2.15, y: 0, z: -12.8, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "gang_concrete", albedoHex: "#a8a296", roughness: 0.86 },
      { id: "tenda_canvas", albedoHex: "#c63d28", roughness: 0.8 },
      { id: "plaster_senja", albedoHex: "#e8e0d2", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Tenda hajatan sits on the reserved right roadside lot (x=5.15), never on the 3.6 m carriageway",
      "Speaker stack + TOA pole + flood light on the right shoulder (|x| >= 2.75), clear of the gutter and carriageway",
      "Gang is closed for the hajatan (no vehicle traffic) so dancers may use the carriageway on foot",
      "Gapura posts at x=+/-2.55 stand on the sidewalks; the beam crosses overhead at y>=3.0, road stays clear at ground level",
    ],
    hazardCorridors: [{ id: "gang_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.8 }],
  },
  {
    id: "kampung_sebelah",
    name: "Ujung Gang — Kampung Sebelah (Warga Joget + Kambing)",
    horizon: { biome: "urban_district", terrainRadiusM: 180, center: [0, 0, -18] },
    worldClockTime: "18:40",
    surfaces: [
      { id: "street_floor_jauh", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
    ],
    heroProps: [
      { id: "gapura_gang", role: "hero", kind: "sign", x: 0, y: 0, z: -14, radius: 0.3, height: 3.4, explicitColor: "#7a4e36" },
      { id: "kambing_tetangga", role: "hero", kind: "goat", x: 2.6, y: 0, z: -19.5, radius: 0.35, height: 0.95, explicitColor: "#8a6f4d" },
    ],
    ambientProps: [
      { id: "lampu_jalan_ujung", role: "ambient", kind: "street_lamp", x: -2.45, y: 0, z: -16.2, radius: 0.18, height: 3.4, explicitColor: "#3a4048" },
      { id: "sconce_gapura", role: "ambient", kind: "sconce", x: 2.55, y: 2.0, z: -13.9, radius: 0.12, height: 0.42, explicitColor: "#3a3f45" },
    ],
    baseMaterialPalette: [
      { id: "gang_concrete_jauh", albedoHex: "#8f8a80", roughness: 0.86 },
      { id: "gapura_kayu", albedoHex: "#7a4e36", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Goat pen rails stay on the right shoulder (|x| >= 2.3); the goat itself stands at x=2.6, clear of the carriageway",
      "Dancers occupy the carriageway on foot only — gang closed for the hajatan, no vehicles",
      "Street lamp post at x=-2.45 stands beyond the gutter, clear of the 1.8 m half-width carriageway",
      "Caged sconce is bracket-mounted on the gapura's right post (x=2.55, y=2.0), never floating",
    ],
    hazardCorridors: [{ id: "gang_carriageway_jauh", axis: "x", centerCoord: 0, halfWidth: 1.8 }],
  },
  {
    id: "cutaway_inversi",
    name: "Cutaway 3D — Inversi Suhu & Bass Merambat",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "inversi_cutaway", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#1d2f4a" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "chamber_night", albedoHex: "#1d2f4a", roughness: 0.75 },
      { id: "bass_amber", albedoHex: "#e09a3e", roughness: 0.35 },
    ],
    hazardWatchlist: [
      "Zero brown fog wash over the neon/amber cutaway; camera orbit remains inside chamber walls",
      "Cutaway rig plinth is grounded at y=0; wave tubes arc inside the diorama, never floating free",
    ],
  },
];

const DUSK = { timeOfDay: "dusk" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const DUSK_TENSE = { timeOfDay: "dusk" as const, weather: "clear" as const, tone: "tense" as const, hasWarmSource: true };
const NIGHT_WARM = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const NIGHT_JOY = { timeOfDay: "night" as const, weather: "clear" as const, tone: "hopeful" as const, hasWarmSource: true };
const CUTAWAY_NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Establish Gang Senja, Tenda Hajatan", locationId: "hajatan_gang", mood: DUSK,
    camera: { pos: [-0.9, 1.9, 2.2], look: [3.6, 1.5, -5.2], fov: 50, roll: 0 },
    beatIntent: "Narrator hook: hajatan baru mulai sejam, yang joget duluan warga kampung sebelah",
    requiredInFrameProps: ["tenda_hajatan"],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_BASE }],
    xfade: 0,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 2, label: "Hook — Siluet Warga Joget dari Kejauhan", locationId: "kampung_sebelah", mood: DUSK,
    camera: { pos: [0.4, 0.9, -8.5], look: [-0.3, 1.3, -18.6], fov: 46, roll: 0 },
    beatIntent: "Silhouette reveal: warga kampung sebelah sudah joget di ujung gang (tidak diundang)",
    requiredInFrameProps: ["gapura_gang"],
    xfade: 0,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 3, label: "Setting — Crane di Atas Tenda Hajatan", locationId: "hajatan_gang", mood: DUSK,
    camera: { pos: [0.2, 4.2, 0.5], look: [3.9, 1.2, -4.3], fov: 52, roll: 0 },
    beatIntent: "Senja di gang padat kota; tenda hajatan di depan rumah Pak RT",
    requiredInFrameProps: ["tenda_hajatan"],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_BASE }],
    xfade: 0,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 4, label: "Setting — Macro Tumpukan Speaker Sound System", locationId: "hajatan_gang", mood: DUSK,
    camera: { pos: [0.85, 1.35, -3.5], look: [2.75, 1.0, -6.4], fov: 40, roll: 0 },
    beatIntent: "Sound system sudah dipanaskan sejak magrib — woofer berdenyut ikut bass",
    requiredInFrameProps: ["speaker_stack"],
    requiredCoreAssets: [{ actionKeyword: "sound system dipanaskan", assetKind: "speaker_stack", propId: "speaker_stack" }],
    xfade: 6,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 5, label: "Pak RT — Sound Saya Paling Kencang se-RT", locationId: "hajatan_gang", mood: DUSK_TENSE,
    camera: { pos: [1.35, 1.45, -1.6], look: [2.55, 1.42, -3.7], fov: 36, roll: 0 },
    beatIntent: "Pak RT pamer: bass dijamin nendang sampai ujung gang",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 6,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 6, label: "Crash Zoom — Bass Nendang Sampai Ujung Gang", locationId: "hajatan_gang", mood: DUSK_TENSE,
    camera: { pos: [2.0, 1.5, -0.9], look: [2.55, 1.45, -3.7], fov: 36, roll: 0.05 },
    beatIntent: "Crash zoom menegaskan kesombongan Pak RT soal bass",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.4,
    xfade: 0,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 7, label: "Warga Sebelah — Kok Kedengeran Sampai Sini?", locationId: "kampung_sebelah", mood: NIGHT_JOY,
    camera: { pos: [-1.3, 1.5, -14.8], look: [0.25, 1.35, -19.0], fov: 46, roll: 0 },
    beatIntent: "Warga kampung sebelah kaget lalu joget: gratis, tidak usah kondangan",
    speakingActor: { id: "warga_sebelah", pos: WARGA_LEAD_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 8, label: "Over Shoulder — Warga Menatap ke Arah Hajatan", locationId: "kampung_sebelah", mood: NIGHT_JOY,
    camera: { pos: [-0.1, 2.5, -23.4], look: [0.3, 1.3, -7.5], fov: 42, roll: 0 },
    beatIntent: "Dari bahu warga: suara dangdut datang dari balik gapura, dari hajatan Pak RT",
    requiredInFrameProps: ["gapura_gang"],
    xfade: 6,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 9, label: "Macro — Kambing Mengangguk Ikut Bass", locationId: "kampung_sebelah", mood: NIGHT_JOY,
    camera: { pos: [0.7, 1.05, -16.9], look: [2.6, 0.8, -19.5], fov: 40, roll: 0 },
    beatIntent: "Visual joke: kambing tetangga mengangguk-angguk mengikuti bass",
    requiredInFrameProps: ["kambing_tetangga"],
    requiredCoreAssets: [{ actionKeyword: "kambing mengangguk ikut bass", assetKind: "goat", propId: "kambing_tetangga" }],
    xfade: 0,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 10, label: "Dutch — Warga Ngakak Lihat Kambing Joget", locationId: "kampung_sebelah", mood: NIGHT_JOY,
    camera: { pos: [-2.4, 1.5, -17.6], look: [-0.35, 1.4, -18.6], fov: 38, roll: 0.06 },
    beatIntent: "Reaksi warga: kambing jadi penonton paling setia",
    passiveActors: [{ id: "warga_sebelah", pos: WARGA_LEAD_BASE }],
    xfade: 6,
    characterStates: { pak_rt: "pamer_sound", warga_sebelah: "joget_jauh" },
  },
  {
    id: 11, label: "Pak RT — Kok Tamu Saya Nambah dari Kampung Sebelah?", locationId: "hajatan_gang", mood: DUSK_TENSE,
    camera: { pos: [4.45, 1.42, -1.4], look: [2.55, 1.42, -3.7], fov: 36, roll: 0 },
    beatIntent: "Pak RT bingung: suara dari mana, kok tamu nambah",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "bingung", warga_sebelah: "joget_jauh" },
  },
  {
    id: 12, label: "Follow Track — Warga Joget Minta Hajatan Lagi", locationId: "kampung_sebelah", mood: NIGHT_JOY,
    camera: { pos: [0.1, 1.5, -16.4], look: [0.3, 1.3, -18.8], fov: 44, roll: 0 },
    beatIntent: "Warga: besok hajatan lagi ya, kami siap joget dari rumah saja",
    speakingActor: { id: "warga_sebelah", pos: [0.25, 0, -18.9], isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "bingung", warga_sebelah: "joget_jauh" },
  },
  {
    id: 13, label: "Cutaway 3D — Inversi Suhu Membelokkan Suara", locationId: "cutaway_inversi", mood: CUTAWAY_NIGHT,
    camera: { pos: [-1.85, 1.9, 145.1], look: [0, 1.35, 140], fov: 50, roll: 0 },
    beatIntent: "Cutaway: malam hari, udara dingin di bawah, hangat di atas; gelombang membelok kembali ke tanah",
    requiredInFrameProps: ["inversi_cutaway"],
    requiredCoreAssets: [{ actionKeyword: "gelombang suara membelok karena inversi suhu", assetKind: "cutaway_rig", propId: "inversi_cutaway" }],
    xfade: 0,
    characterStates: { pak_rt: "bingung", warga_sebelah: "joget_jauh" },
  },
  {
    id: 14, label: "Cutaway 3D — Low Reveal Lengkung Gelombang", locationId: "cutaway_inversi", mood: CUTAWAY_NIGHT,
    camera: { pos: [2.5, 0.85, 145.2], look: [-0.3, 1.5, 139.6], fov: 48, roll: -0.04 },
    beatIntent: "Sudut rendah: gelombang naik ke lapisan hangat lalu membelok turun",
    requiredInFrameProps: ["inversi_cutaway"],
    xfade: 6,
    characterStates: { pak_rt: "bingung", warga_sebelah: "joget_jauh" },
  },
  {
    id: 15, label: "Cutaway 3D — Bass Merambat Paling Jauh", locationId: "cutaway_inversi", mood: CUTAWAY_NIGHT,
    camera: { pos: [1.7, 1.6, 145.0], look: [0.2, 1.0, 139.8], fov: 48, roll: 0 },
    beatIntent: "Cutaway: bass (frekuensi rendah) paling sedikit diserap udara, sampai Kampung 3",
    requiredInFrameProps: ["inversi_cutaway"],
    xfade: 0,
    characterStates: { pak_rt: "bingung", warga_sebelah: "joget_jauh" },
  },
  {
    id: 16, label: "Cutaway 3D — Crane di Atas Tiga Kampung", locationId: "cutaway_inversi", mood: CUTAWAY_NIGHT,
    camera: { pos: [-1.6, 3.2, 146.2], look: [0, 1.1, 140], fov: 50, roll: 0 },
    beatIntent: "Crane menutup cutaway: bass bisa terdengar sampai berkilo-kilometer",
    requiredInFrameProps: ["inversi_cutaway"],
    xfade: 6,
    characterStates: { pak_rt: "bingung", warga_sebelah: "joget_jauh" },
  },
  {
    id: 17, label: "Pivot — Orbit Kembali ke Gang Hajatan", locationId: "hajatan_gang", mood: NIGHT_WARM,
    camera: { pos: [-1.4, 2.4, -0.2], look: [3.6, 1.3, -4.0], fov: 48, roll: 0 },
    beatIntent: "Pivot: bukan mistis, bukan undangan gaib — ini inversi suhu",
    requiredInFrameProps: ["tenda_hajatan"],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_BASE }],
    xfade: 0,
    characterStates: { pak_rt: "bingung", warga_sebelah: "joget_jauh" },
  },
  {
    id: 18, label: "Callback — Hajatan Resmi Punya Penonton Tiga Kampung", locationId: "hajatan_gang", mood: NIGHT_WARM,
    camera: { pos: [1.5, 1.45, -1.2], look: [2.55, 1.42, -3.7], fov: 35, roll: 0 },
    beatIntent: "Punchline Pak RT: resmi tiga kampung — yang penting jangan minta berkat dua kali",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.6,
    xfade: 6,
    characterStates: { pak_rt: "pasrah_tertawa", warga_sebelah: "joget_jauh" },
  },
  {
    id: 19, label: "Two Shot — Pak RT & Warga di Depan Tenda", locationId: "hajatan_gang", mood: NIGHT_WARM,
    camera: { pos: [0.9, 1.55, -1.6], look: [1.9, 1.35, -5.6], fov: 42, roll: 0 },
    beatIntent: "Warga sebelah mendekat ke tenda; Pak RT pasrah tertawa",
    passiveActors: [
      { id: "pak_rt", pos: PAK_RT_BASE },
      { id: "warga_sebelah", pos: WARGA2_TENT_BASE },
    ],
    xfade: 6,
    characterStates: { pak_rt: "pasrah_tertawa", warga_sebelah: "mendekat_tenda" },
  },
  {
    id: 20, label: "Moral — Crane Malam di Atas Gang", locationId: "hajatan_gang", mood: NIGHT_WARM,
    camera: { pos: [0.6, 4.6, 1.8], look: [0, 1.1, -12.0], fov: 52, roll: 0 },
    beatIntent: "Moral: suara tidak mengenal batas kampung — bass pasti ikut mengundang tetangga",
    requiredInFrameProps: ["gapura_gang"],
    xfade: 6,
    characterStates: { pak_rt: "pasrah_tertawa", warga_sebelah: "mendekat_tenda" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Kenapa Bass Dangdut Hajatan Kedengeran Sampai Tiga Kampung",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "pamer_sound", toState: "bingung", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "bingung", toState: "pasrah_tertawa", triggerBeatId: 18 },
    { actorId: "warga_sebelah", fromState: "joget_jauh", toState: "mendekat_tenda", triggerBeatId: 19 },
  ],
  propTimelines: [
    { propId: "tenda_hajatan", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "speaker_stack", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "gang_padat_kota",
    villageArchetype: "gang_padat_kota",
    primaryTimeMood: "dusk_twilight",
    contextualStructures: [
      "gang_padat_kota 3.6 m urban alley (house_1f_classic + house_2f_balkon + warung_shophouse + house_2f_kontrakan)",
      "Tenda hajatan Pak RT on the reserved right roadside lot (sculpted striped canopy + bamboo poles + spanduk_warung banner)",
      "Sculpted 3-cabinet sound-system speaker stack with LatheGeometry woofers + TOA horn pole",
      "Gapura Gang Melati RT 05 (papan_kayu_cat sign arch) marking the boundary to Kampung Sebelah",
      "3D Temperature-Inversion Acoustic Cutaway Chamber (cold air below, warm air above, bass reaching Kampung 3)",
    ],
    cc0AssetsUsed: [
      "boombox",
      "brass_diya_lantern",
      "industrial_caged_sconce",
      "classicnightstand_01",
      "street_lamp_02",
      "flood_lights",
      "ManholeCover011",
    ],
    newAssetsAdded: [
      "createInversionCutawayRig (src/core/inversionCutaway.ts)",
      "ClassicNightstand_01",
      "brass_diya_lantern",
      "industrial_caged_sconce",
    ],
    surpriseDevices: ["creative_world_cutaway", "ambient_animal_cameo", "golden_hour_long_shadows", "silhouette_or_reflection_reveal"],
    signStylesUsed: ["papan_kayu_cat", "spanduk_warung", "poster_kertas", "plat_nomor_rumah", "neon_box"],
    roadZoningApplied: true,
  },
};
