// Harbolnas Duabelas-Duabelas — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is locked to the
// BLUEPRINT's PRE-VOICE estimates (f0–f2105, ~70.2 s) — `voice/words.json`
// does NOT exist yet (ElevenLabs billing blocked), so every frame number
// in story.ts is an estimate to be re-locked from the real words.json.
//
// kampung_pasar_tradisional + kampung_tepi_kali (SitePlan v2, seed 238172,
// fingerprint d739eefc) x blue_moon_night: pasar malam Harbolnas jam 00.00
// — layout "straight" (plaza + bend were auto-avoided: the last two ledger
// layouts; NOT hand-forced), kali on the west edge, hero lot right at
// z=-14.5 (north-mid, NOT the far north end — the roll decides, the brief
// asked for the north end), staging mid, vista house x=-8 z=-27, light pair
// warm "lampu warung kuning" / cool "kabut pagi biru" — the cool light is
// built as BLUE MOONLIGHT (a glowing moon disc + cool blue fill), NOT fog:
// the user brief forbids mist/fog outright, so the rolled label's literal
// meaning is overridden by the brief; the object is still named
// light_cool_* so the gate finds it.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// ks_kampung_pasar_tradisional_38172 (SitePlan v2): 4.5 m carriageway
// (|x| <= 2.25), straight 44 m, edgeLeft kali (water x -6.30..-4.10,
// footbridge deck z -7.74..-6.34), edgeRight houses, hero lot right
// terrace x 3.50..7.70, z -17.6..-11.4, lot centre [5.60, 0, -14.5]
// (halfWidth 2.25 + 2.15 + 1.2), vista house (-8, 0, -27).
// The warung saung sits on the lot (rotY -PI/2: its front faces WEST,
// toward the street). Counter world x 4.68..5.28, z -16.22..-13.12;
// bench world x 3.82..4.22, z -16.05..-13.15. Confessional speakers
// stand on the CUSTOMER side (west of the bench), never behind the
// counter — body rays through a 1.08 m counter are an occlusion fail.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [3.3, 0, -14.5];
export const PAK_RT_ROOF: V3 = [4.0, 2.78, -14.5]; // feet on the warung roof eave (S14); head y 4.26
export const PAK_RT_BAJU_BARU: V3 = [1.6, 0, -15.5];
export const PAK_RT_SUJUD: V3 = [0.4, 0, -17.0];
export const PAK_RT_LEMARI: V3 = [4.7, 0, -12.2];
export const BU_RATNA_BASE: V3 = [3.2, 0, -12.7]; // moved west from 3.55 (occlusion R1): at 3.55 the warung's south column (4.34,-12.54) cut Bu Ratna's +0.7m edge ray from the east-side cameras (S10/S18), and the east house's porch post (3.37,-10.80) cut S2's +0.7m edge ray; at 3.2 both clear
export const BANG_JALI_BASE: V3 = [1.6, 0, -11.3];
export const KURIR_BASE: V3 = [0.95, 0, -8.0];
export const WARUNG_POS: V3 = [5.6, 0, -14.5];
export const LAPAK_BAJU_POS: V3 = [6.7, 0, -16.9];
export const TIMBANGAN_POS: V3 = [3.2, 0, -18.8];
export const KERAMBA_POS: V3 = [-4.4, 0, -9.0];
export const PETI_POS: V3 = [4.0, 0, -11.9];
export const PAPAN_HARBOLNAS_POS: V3 = [6.9, 0, -11.9];
export const LEMARI_POS: V3 = [6.3, 0, -11.95];
export const KARDUS_POS: V3 = [0.0, 0, -8.0];
export const HP_LAYAR_POS: V3 = [4.95, 1.1, -14.6];
export const HP_BARU_POS: V3 = [4.02, 0.56, -14.6];
export const HP_LAMA_POS: V3 = [4.02, 0.56, -13.8];
// Warung B-roll crowd (S3): west road shoulder, clear of every confessional
// sightline (all of which run east of x -1.5).
export const CROWD_WARUNG: V3[] = [
  [-2.2, 0, -12.6],
  [-2.2, 0, -13.5],
  [-2.2, 0, -14.4],
  [-2.2, 0, -15.3],
  [-2.2, 0, -16.2],
  [-2.2, 0, -17.1],
];
// CC0 dressing positions (declared in breakdown; world.ts places them literally).
export const LAMP_POS: V3 = [4.3, 0, -9.0];
export const TRASH_POS: V3 = [2.9, 0, -10.2];
export const ANTHURIUM_POS: V3 = [3.6, 0, -10.6];
export const ANTHURIUM_BARAT_POS: V3 = [-2.6, 0, -10.5];
export const FERN_BARAT_POS: V3 = [-2.8, 0, -18.0];
export const FERN_LOT_POS: V3 = [4.3, 0, -17.5];
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.35, 140];
export const CUTAWAY_RACK: V3 = [0, 1.5, 140];
export const CUTAWAY_MIRROR: V3 = [1.95, 1.35, 140];

export const LOCATIONS: LocationBible[] = [
  {
    // ONE exterior location for the whole street (L090): the warung lot,
    // the kali bank and the road are adjacent areas of a single
    // kampung_pasar_tradisional street, not two distinct settings.
    id: "pasar_malam",
    name: "Pasar Malam Harbolnas & Kali — Kampung Jam 00.00",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "00:00",
    surfaces: [
      // Road + shoulders, split around the kali water (L064): the ground
      // never swallows the canal (water x -6.30..-4.10).
      { id: "jalan_pasar", kind: "ground", topY: 0, xMin: -3.15, xMax: 4.4, zMin: -22, zMax: 22 },
      { id: "lot_warung", kind: "terrace", topY: 0, xMin: 3.5, xMax: 7.7, zMin: -17.6, zMax: -11.4 },
      { id: "bank_kali", kind: "ground", topY: 0, xMin: -4.1, xMax: -3.15, zMin: -22, zMax: 22 },
      { id: "bank_jauh_kali", kind: "ground", topY: 0, xMin: -13, xMax: -6.3, zMin: -22, zMax: 22 },
      { id: "kali_barat", kind: "water", topY: -0.06, xMin: -6.3, xMax: -4.1, zMin: -22, zMax: 22 },
      { id: "jembatan_kali", kind: "deck", topY: 0.16, xMin: -6.55, xMax: -3.85, zMin: -7.74, zMax: -6.34 },
      { id: "deck_keramba", kind: "deck", topY: 0.16, xMin: -5.2, xMax: -3.6, zMin: -9.8, zMax: -8.2 },
    ],
    heroProps: [
      { id: "warung_bu_ratna", role: "hero", kind: "shop", x: WARUNG_POS[0], y: 0, z: WARUNG_POS[2], radius: 1.4, height: 3.9, explicitColor: "#7a4a34" },
      { id: "lapak_baju", role: "hero", kind: "stall", x: LAPAK_BAJU_POS[0], y: 0, z: LAPAK_BAJU_POS[2], radius: 0.9, height: 2.2, explicitColor: "#2e5a8a" },
    ],
    ambientProps: [
      { id: "timbangan_gantung", role: "ambient", kind: "scale", x: TIMBANGAN_POS[0], y: 0, z: TIMBANGAN_POS[2], radius: 0.4, height: 2.4, explicitColor: "#8a6a45" },
      { id: "keramba_ikan", role: "ambient", kind: "water_feature", x: KERAMBA_POS[0], y: 0, z: KERAMBA_POS[2], radius: 0.6, height: 0.5, explicitColor: "#7a5c3e", onWater: true },
      { id: "tumpukan_peti_kayu", role: "ambient", kind: "crates", x: PETI_POS[0], y: 0, z: PETI_POS[2], radius: 0.5, height: 0.8, explicitColor: "#8a6a45" },
      { id: "papan_harbolnas", role: "ambient", kind: "sign", x: PAPAN_HARBOLNAS_POS[0], y: 0, z: PAPAN_HARBOLNAS_POS[2], radius: 0.3, height: 1.9, explicitColor: "#5c3f28" },
      { id: "lampu_jalan_pasar", role: "ambient", kind: "street_lamp", x: LAMP_POS[0], y: 0, z: LAMP_POS[2], radius: 0.18, height: 3.4, explicitColor: "#3a4048" },
      { id: "tong_sampah_pasar", role: "ambient", kind: "trash_can", x: TRASH_POS[0], y: 0, z: TRASH_POS[2], radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "pot_anthurium_pasar", role: "ambient", kind: "potted_plant", x: ANTHURIUM_POS[0], y: 0, z: ANTHURIUM_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_anthurium_barat", role: "ambient", kind: "potted_plant", x: ANTHURIUM_BARAT_POS[0], y: 0, z: ANTHURIUM_BARAT_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_fern_barat", role: "ambient", kind: "potted_plant", x: FERN_BARAT_POS[0], y: 0, z: FERN_BARAT_POS[2], radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
      { id: "pot_fern_lot", role: "ambient", kind: "potted_plant", x: FERN_LOT_POS[0], y: 0, z: FERN_LOT_POS[2], radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "asphalt_pasar", albedoHex: "#696761", roughness: 0.86 },
      { id: "kayu_warung", albedoHex: "#7a5838", roughness: 0.88 },
      { id: "plaster_pasar", albedoHex: "#becfd3", roughness: 0.85 },
      { id: "terpal_biru", albedoHex: "#2e5a8a", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Kali water runs the whole west edge (x -6.30..-4.10) — no prop, actor or camera stands in it; the keramba floats on it (onWater) from its bamboo deck",
      "Warung + lapak stand on the reserved right lot terrace (x 3.50..7.70, z -17.6..-11.4), never on the 4.5 m carriageway",
      "Confessional speakers stand on the warung's CUSTOMER side (west of the bench), never behind the 1.08 m counter — body rays through the counter are an occlusion fail",
      "S14 stages Pak RT ON the warung roof eave (feet y 2.78, blob shadow groundY 2.78) — never floating, never on the sloped apex",
      "B-roll crowd stands on the west road shoulder (x -2.2), clear of every confessional sightline (all run east of x -1.5)",
      "String-light strands hang at y ~3.1-3.8 across the street — above every head sightline, clear of the S14 roof camera (y 4.3)",
      "Kardus raksasa (S20) sits on the carriageway edge as a carried-then-set-down delivery box, with the kurir beside it — not a parked structure",
    ],
    hazardCorridors: [{ id: "asphalt_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.25 }],
  },
  {
    id: "cutaway_diderot",
    name: "Cutaway 3D — Lemari Menular: Efek Diderot (Kios Baju Pasar Malam)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "rig_diderot", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#4a3423" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "chamber_teak", albedoHex: "#4a3423", roughness: 0.78 },
      { id: "denim_baru", albedoHex: "#2e5a8a", roughness: 0.82 },
      { id: "langit_malam", albedoHex: "#0d1e33", roughness: 0.9 },
    ],
    hazardWatchlist: [
      "Cutaway rig plinth is grounded at y=0; rack, counter, mirror and string lights all clear each other's swept volumes",
      "Only 2 floating labels (1 BARANG BARU / SEMUA JADI KELIHATAN SALAH), both >= 1.7 m wide, fontSize 50, y 2.85 — above the subtitle band; all other text is physical (price tags, research card)",
      "No brain, no belt text, no small wooden plaques (L152-L156); price tags are diegetic objects read in the E2 close-up",
      "Cascade moves visibly: lamps cold->warm, tags flip, hangers sway >= 0.05 rad, glow pulse travels the rail",
    ],
  },
];

// Blue-moon night moods (never mist/fog): night + clear + warm source.
// The blue comes from the LightKey "night" base + the world.ts profile
// override (moon #b8c8ff, fog 0.006 deep blue, stars 0.85).
const NIGHT_BLUE = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, hasWarmSource: true };
const NIGHT_TENSE = { timeOfDay: "night" as const, weather: "clear" as const, tone: "tense" as const, hasWarmSource: true };
const NIGHT_WARM = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Jam Dua Belas Malam, Sekampung Begadang", locationId: "pasar_malam", mood: NIGHT_TENSE,
    camera: { pos: [2.7, 1.4, -11.9], look: [3.23, 1.32, -14.5], fov: 36, roll: 0 },
    beatIntent: "Hook cold dialogue: Pak RT menatap kamera, wajah diterangi cahaya biru layar HP — diskon sembilan puluh sembilan persen",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "hook_diskon" },
  },
  {
    id: 2, label: "Validasi Hook + Incar Casing — Warung Penuh, Jari Gemetar", locationId: "pasar_malam", mood: NIGHT_BLUE,
    camera: { pos: [2.6, 1.4, -9.9], look: [3.13, 1.32, -12.7], fov: 38, roll: 0 },
    beatIntent: "Bu Ratna membenarkan hook (warung penuh, yang beli kopi nol) lalu Pak RT mengincar casing — macro layar HP 'tinggal satu persen'",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "benarkan_hook", pak_rt: "incar_casing" },
  },
  {
    id: 3, label: "Versi Bang Jali — Bayar Sambil Sujud Syukur", locationId: "pasar_malam", mood: NIGHT_WARM,
    camera: { pos: [1.0, 1.4, -8.7], look: [1.53, 1.32, -11.3], fov: 36, roll: 0 },
    beatIntent: "Bang Jali membesar-besarkan versi sendiri (setengah berbisik), lalu reenactment Pak RT berlutut syukur di tengah jalan",
    speakingActor: { id: "bang_jali", pos: BANG_JALI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bang_jali: "gosip_lebay", pak_rt: "sujud_syukur" },
  },
  {
    id: 4, label: "HP Mendadak Tua — Mata Pindah Standar", locationId: "pasar_malam", mood: NIGHT_TENSE,
    camera: { pos: [2.7, 1.4, -11.7], look: [3.23, 1.32, -14.5], fov: 38, roll: 0 },
    beatIntent: "Casing terpasang, HP mendadak terlihat tua (crash-zoom kontras) — Bu Ratna: mata sudah pindah standar",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sadar_hp_tua", bu_ratna: "jelas_standar" },
  },
  {
    id: 5, label: "Baju Baru, Rumah Kusam", locationId: "pasar_malam", mood: NIGHT_BLUE,
    camera: { pos: [3.9, 1.4, -11.5], look: [3.37, 1.32, -14.5], fov: 40, roll: 0 },
    beatIntent: "Pak RT merapikan kerah baju barunya, lalu reenactment: baju baru rapi di depan, rumah kusam di belakang (kamera dari barat)",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "pamer_baju_baru" },
  },
  {
    id: 6, label: "Jam Tiga Pagi — Ngukur Atap Balai Desa", locationId: "pasar_malam", mood: NIGHT_TENSE,
    camera: { pos: [2.2, 1.4, -8.5], look: [1.67, 1.32, -11.3], fov: 38, roll: 0 },
    beatIntent: "Bang Jali melotot menunjuk balai desa, lalu Dutch tilt: Pak RT di atap warung jam tiga pagi, meteran terulur, string lights miring",
    speakingActor: { id: "bang_jali", pos: BANG_JALI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bang_jali: "tunjuk_atap", pak_rt: "ukur_atap" },
  },
  {
    id: 7, label: "Renovasi Pakai Voucher — Balai Desa Wajah Kampung", locationId: "pasar_malam", mood: NIGHT_WARM,
    camera: { pos: [2.7, 1.4, -11.5], look: [3.23, 1.32, -14.5], fov: 40, roll: 0 },
    beatIntent: "Pak RT membela diri (dada tegak), lalu parallax reveal: warung/balai dipasang cat + spanduk voucher Harbolnas",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "bela_renovasi" },
  },
  {
    id: 8, label: "Edukasi — Efek Diderot: Lemari Menular", locationId: "cutaway_diderot", mood: CUTAWAY_MOOD,
    camera: { pos: [-3.4, 1.9, 145.2], look: [-1.1, 1.5, 140], fov: 48, roll: 0 },
    beatIntent: "Cutaway diorama LEMARI MENULAR: jaket baru hangat, 4 barang lama tertular satu per satu (lampu menyala + harga flip), cermin before/after — Bu Ratna VO menjelaskan Diderot 1769",
    requiredInFrameProps: ["rig_diderot"],
    xfade: 0,
    characterStates: { bu_ratna: "jelas_diderot" },
  },
  {
    id: 9, label: "Kurir Datang — Kardus Segede Lemari", locationId: "pasar_malam", mood: NIGHT_TENSE,
    camera: { pos: [1.6, 1.5, -12.2], look: [3.7, 1.1, -14.3], fov: 48, roll: 0 },
    beatIntent: "Low reveal: kurir masuk plaza dari balik kardus raksasa, lalu Pak RT membuka kardus kecil di bangku — beat sunyi 0.4 dtk, semua ukuran salah",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "buka_kardus_diam" },
  },
  {
    id: 10, label: "Callback + Button — Pink! Cek Lemari Kalian", locationId: "pasar_malam", mood: NIGHT_WARM,
    camera: { pos: [4.2, 1.6, -11.3], look: [1.6, 1.45, -11.3], fov: 40, roll: 0 },
    beatIntent: "Bang Jali tertawa mendaftar ukuran salah (puncaknya 'Pink!'), lalu Pak RT menutup lemari dan slow push-in: cek lemari kalian — alasan re-watch, tanpa fade",
    speakingActor: { id: "bang_jali", pos: BANG_JALI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bang_jali: "daftar_salah_ukuran", pak_rt: "tutup_lemari" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Harbolnas Duabelas-Duabelas (Efek Diderot)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "hook_diskon", toState: "incar_casing", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "incar_casing", toState: "sujud_syukur", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "sujud_syukur", toState: "sadar_hp_tua", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "sadar_hp_tua", toState: "pamer_baju_baru", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "pamer_baju_baru", toState: "ukur_atap", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "ukur_atap", toState: "bela_renovasi", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "bela_renovasi", toState: "buka_kardus_diam", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "buka_kardus_diam", toState: "tutup_lemari", triggerBeatId: 10 },
    { actorId: "bu_ratna", fromState: "benarkan_hook", toState: "jelas_standar", triggerBeatId: 4 },
    { actorId: "bu_ratna", fromState: "jelas_standar", toState: "jelas_diderot", triggerBeatId: 8 },
    { actorId: "bang_jali", fromState: "gosip_lebay", toState: "tunjuk_atap", triggerBeatId: 6 },
    { actorId: "bang_jali", fromState: "tunjuk_atap", toState: "daftar_salah_ukuran", triggerBeatId: 10 },
  ],
  propTimelines: [
    { propId: "warung_bu_ratna", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "lapak_baju", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "rig_diderot", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "ks_kampung_pasar_tradisional_38172", // SitePlan v2 (seed 238172, fingerprint d739eefc)
    villageArchetype: "ks_kampung_pasar_tradisional_38172",
    primaryTimeMood: "blue_moon_night",
    contextualStructures: [
      "ks_kampung_pasar_tradisional_38172 STRAIGHT street (4.5 m asphalt carriageway, 44 m; kali on the west edge with footbridge deck z -7.74..-6.34; ruko_rolling + kios facades, sideDetail both; SitePlan v2 seed 238172, edges kali|houses, hero lot right z -14.5, staging mid, vista house x -8 z -27)",
      "Warung Bu Ratna on the reserved right lot (Javanese saung warung kopi + spanduk_warung banner 'WARUNG BU RATNA' + bench + kerupuk jars + display case pisang goreng/bakwan)",
      "Lapak baju 12.12 on the lot north-east corner (clothing rack + folded clothes + 'BAJU 12.12' sign)",
      "Signature set pieces: tumpukan peti kayu (lot south-west corner), timbangan gantung gede (A-frame scale, road north edge), keramba ikan kecil (bamboo deck + fish cage on the kali)",
      "Papan Harbolnas 12.12 signpost on the lot south-east corner + voucher banner + paint buckets + ladder (renovasi S16)",
      "3D Diderot Cutaway Chamber 'LEMARI MENULAR' (kios baju: hero jacket + 4 old items with flipping price tags, cascade lamps, mirror before/after, night-sky backdrop + string lights)",
      "Blue moonlight (glowing moon disc north-west + cool blue fill #b8c8ff) vs warm artificial lights (warung lamps, string lights, blue HP screens) — no mist, no fog",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
    ],
    newAssetsAdded: [
      "createDiderotChainRig (in-world bespoke rig: 5 garments with real content + flipping price tags + cascade lamps + mirror + night-sky backdrop + string lights, L152-L156)",
      "HP screen props (macro HP 'TINGGAL 1%' on the counter + new/old phone pair on the bench, S5/S9)",
      "Kardus raksasa 12.12 + lemari + voucher banner (raw-mesh set pieces, S20/S23/S16)",
    ],
    surpriseDevices: ["creative_world_cutaway", "macro_prop_insert_closeup", "dutch_action_snap_punch", "moonlit_night_market"],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "poster_kertas"],
    roadZoningApplied: true,
  },
};
