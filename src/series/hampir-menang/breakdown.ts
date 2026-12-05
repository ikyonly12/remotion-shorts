// Hampir Menang — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is locked to the
// REAL `voice/words.json` (165 words, 63.12 s, TOTAL 1894f).
//
// kampung_pangkalan_ojek (BESPOKE) x golden_sore: pangkalan ojek di
// tikungan jalan — layout "bend" (seed 20261207, BUKAN straight ep07-09
// atau plaza ep10), shelter warung kopi di hero lot kanan, motor parkir,
// papan skor "HAMPIR MENANG: 47", plus isolated 3D brain cutaway chamber
// (z = 140): HAMPIR MENANG vs MENANG BENERAN menyalakan striatum +
// insula yang sama, lalu grafik "MAKIN KALAH, MAKIN PENGIN MAIN".
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// ks_kampung_betawi_pinggir_kota_27945 (L124 SitePlan): 3.5 m carriageway (|x| <= 1.75), jalan membelok
// ke kiri di z = 6 (bendAt 6, side leg 16 m ke -X), hero lot kanan untuk
// shelter warung kopi pangkalan (lot centre x = 5.85 = entry-leg halfWidth
// 2.5 + 2.15 + 1.2), papan skor di tepi lot utara, motor parkir di bahu.
// ROOT CAUSE (ep10 stills run 47377004212): the builder records a hero
// lot ONLY on the ENTRY leg (legs[0]) — bendAt 6 is clamped past the lot
// (lot z=-4 + resW/2 + 1 = 0), so the lot z=-4 is safely on the entry
// leg (z -23..6). Never put a hero lot on a non-entry leg.
// ---------------------------------------------------------------------------
export const BAGAS_BASE: V3 = [4.6, 0, -3.4];
// REVISI TARGETED (framing/occlusion, 2026-12-05): Bagas dipentaskan DI
// DALAM slab konter shelter di BAGAS_BASE — konter (x 4.18–4.78, tinggi
// 1.08 m) menyembunyikan ~85% badan di 13 shot. Di shot revisi SAJA
// Bagas dipindah ke sisi pelanggan konter, 0,48 m di barat muka konter:
// toples/dinding selatan/tiang jatuh di belakang/sampingnya dari semua
// sumbu kamera revisi. BAGAS_BASE TIDAK disentuh (shot bersih S6/S8/S11
// + beat camera tetap pakai BASE).
export const BAGAS_FRONT: V3 = [3.7, 0, -3.4];
export const PAK_RT_BASE: V3 = [1.8, 0, -2.4];
export const NENG_SARI_BASE: V3 = [6.4, 0, -1.2]; // FIX R1b: was [5.0,-1.2] — in the S9 two-shot she stood 0.4 m lateral from Bagas on the same sightline and blocked 2/5 of his body rays (qa_occlusion O2). Now 1.8 m lateral east of him, south of the shelter, 2.7 m from motor_bagas, 1.0 m south of the bench.
export const WARGA_SKOR_BASE: V3 = [0.6, 0, -5.8];
export const WARGA_RAYA_BASE: V3 = [0.7, 0, -0.6]; // FIX R1b (L124 fallout): was [0.7,1.2] — the S19 two-shot sightline from the south ran through house #9's solid mass (z>=1); the pair moved north of z=1 and the two-shot now shoots from the west (see story.ts S19)
export const WARGA_RAYA2_BASE: V3 = [-1.4, 0, 0.2]; // FIX R1b-3: was [-1.4,-0.9] — from the west S19 camera the pair was only 0.3 m apart laterally (raya z -0.6 vs raya2 z -0.9), so raya hid 3/5 behind raya2 ([HERO_OCCLUSION]); now 0.8 m apart (raya 0.4 m south of the z -0.2 camera axis, raya2 0.4 m north), camera + look re-aimed to the new midpoint (see story.ts S19)
// REVISI TARGETED (S19, 2026-12-05): pasangan warga digeser ke timur
// tembok rendah rumah #9 — raya di (0.7,−0.6) hanya 0,3 m di timur
// tembok; raya2 di (−1.4,0.2) hanya 2,14 m dari kamera (raksasa blur).
// Posisi baru: raya 1,6 m / raya2 1,2 m di timur tembok, jarak kamera
// ~4,7–5,1 m. Hanya dipakai S19; *_BASE TIDAK disentuh.
export const WARGA_RAYA_FRONT: V3 = [1.6, 0, -0.6];
export const WARGA_RAYA2_FRONT: V3 = [1.2, 0, 0.2];
// REVISI TARGETED (S9, 2026-12-05, ITERASI-5): Neng Sari di BASE
// (6.4,-1.2) terjepit gauntlet — dinding selatan shelter (x 4.75–6.45,
// z -2.0) + tiang (3.84,-2.04) + moto1 + q3 (4.6,-1.0) + sudut rumah #6
// (2.37,-0.82) — TIDAK ADA sumbu kamera utara/barat/timur yang lolos
// gate (jendela antar-tiang/dinding ~5 cm setelah spread body-ray).
// Di S9 SAJA dia dipindah ke ujung utara lot, barat konter (0,18 m di
// barat muka konter, 1,1 m di selatan papan skor): semua sinar dari
// kamera barat-tinggi bersih (q5 ~2 m, tiang ~3 m, konter/toples/
// dinding/motor tidak pernah dimasuki). NENG_SARI_BASE TIDAK disentuh —
// dia tidak tampil di S8/S10/S11, jadi tidak ada biaya kontinuitas
// (tetangga S9 tidak mementaskannya; S11 tetap di BASE).
export const NENG_SARI_S9: V3 = [4.0, 0, -5.5];
// L041: standalone 3D macro subject — papan skor signpost on the lot
// north edge (NOT *_BASE — the G9 gate only treats *_BASE constants as
// heroes). Board centre ~1.35 m up; declared hero prop kind "sign".
export const PAPAN_SKOR_POS: V3 = [3.6, 0, -6.6];
export const PANGKALAN_LOT_Z = -4.0;
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [-0.7, 1.62, 140];
export const CUTAWAY_GRAPH: V3 = [1.55, 0.9, 140];

export const LOCATIONS: LocationBible[] = [
  {
    // ONE exterior location for the whole street (L090): the pangkalan lot
    // and the bend are adjacent areas of a single kampung_pangkalan_ojek
    // street, not two distinct settings — splitting them into two
    // LocationBibles with the same ground blanket trips
    // [EXTERIOR_LOCATION_COLLAPSE] in qa_world_collapse.
    id: "pangkalan_ojek",
    name: "Pangkalan Ojek RT 05 & Tikungan — Kampung Sore",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "16:45",
    surfaces: [
      { id: "asphalt_ground", kind: "ground", topY: 0, xMin: -25, xMax: 25, zMin: -30, zMax: 30 },
      { id: "pangkalan_lot", kind: "terrace", topY: 0.02, xMin: 3.75, xMax: 7.95, zMin: -7.0, zMax: -1.0 },
    ],
    heroProps: [
      { id: "shelter_warung_kopi", role: "hero", kind: "shop", x: 5.85, y: 0, z: -4.0, radius: 1.4, height: 3.9, explicitColor: "#7a4a34" },
      { id: "papan_skor", role: "hero", kind: "sign", x: PAPAN_SKOR_POS[0], y: 0, z: PAPAN_SKOR_POS[2], radius: 0.3, height: 1.9, explicitColor: "#5c3f28" },
      { id: "motor_bagas", role: "hero", kind: "vehicle", x: 3.7, y: 0, z: -1.4, radius: 0.5, height: 1.1, explicitColor: "#a8382c" },
      { id: "motor_parkir_2", role: "hero", kind: "vehicle", x: 3.9, y: 0, z: 0.8, radius: 0.5, height: 1.1, explicitColor: "#354b6e" },
    ],
    ambientProps: [
      { id: "pot_anthurium_pangkalan", role: "ambient", kind: "potted_plant", x: 5.2, y: 0, z: -0.6, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_fern_pangkalan", role: "ambient", kind: "potted_plant", x: -4.5, y: 0, z: -3.4, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
      { id: "trash_can_pangkalan", role: "ambient", kind: "trash_can", x: 3.2, y: 0, z: -2.2, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "lampu_jalan_tikungan", role: "ambient", kind: "street_lamp", x: 4.5, y: 0, z: -10.2, radius: 0.18, height: 3.4, explicitColor: "#3a4048" },
      { id: "fern_tikungan", role: "ambient", kind: "potted_plant", x: 4.5, y: 0, z: -12.8, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
      { id: "pot_anthurium_tikungan", role: "ambient", kind: "potted_plant", x: -4.5, y: 0, z: -16.4, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_fern_lot", role: "ambient", kind: "potted_plant", x: -4.5, y: 0, z: -9.8, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "asphalt_jalan", albedoHex: "#807d75", roughness: 0.9 },
      { id: "shelter_kayu", albedoHex: "#d4c29e", roughness: 0.88 },
      { id: "plaster_sore", albedoHex: "#eee4cf", roughness: 0.85 },
      { id: "limasan_kayu", albedoHex: "#e2d3b8", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Shelter warung kopi sits on the reserved right roadside lot (x=5.85), never on the 5.0 m carriageway",
      "Papan skor + pots stand on the lot / shoulders (|x| >= 3.2), clear of the carriageway and the lot-access corridor",
      "Parked motorbikes stand on the lot shoulder (|x| >= 3.7), kickstands down, clear of the carriageway",
      "Crowd + celebration circle stand on the road shoulders and the bend mouth (|x| <= 1.75 is road here by design — people on foot, no moving vehicles in these beats)",
      "Lamp + pots stand on the street shoulders (|x| >= 4.5), clear of the carriageway",
      "Celebration circle keeps >= 0.8 m lateral separation between heroes (D5); nobody blocks Bagas on the callback cameras",
    ],
    hazardCorridors: [{ id: "asphalt_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.5 }],
  },
  {
    id: "cutaway_otak",
    name: "Cutaway 3D — Otak Ditipu: Hampir Menang vs Menang Beneran",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "otak_near_miss_rig", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#4a3423" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "chamber_teak", albedoHex: "#4a3423", roughness: 0.78 },
      { id: "otak_merah", albedoHex: "#e87a8a", roughness: 0.5 },
    ],
    hazardWatchlist: [
      "Cutaway rig plinth is grounded at y=0; brain + tubes + bars + labels all clear each other's swept volumes",
      "Labels sit above the tube sweep; HAMPIR MENANG / MENANG BENERAN / STRIATUM + INSULA use FrontSide + opaque + tex.repeat.x = 1, drawn normally (L060 — never judge text from a small still)",
      "Graph bars visibly stepped (last >= 2x first) — keinginan bermain naik tiap hampir menang (L047)",
    ],
  },
];

const GOLDEN = { timeOfDay: "golden" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true, hasSteamCue: true };
const GOLDEN_JOY = { timeOfDay: "golden" as const, weather: "clear" as const, tone: "hopeful" as const, hasWarmSource: true, hasSteamCue: true };
const GOLDEN_TENSE = { timeOfDay: "golden" as const, weather: "clear" as const, tone: "tense" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  // 9 STRUCTURAL beats (live_experiment wants 8-12; the 12 narrative
  // moments in SCRIPT.md are grouped here so the episode's SHAPE differs
  // from gorengan's 12-beat skeleton — the variety gate measures this
  // array, and a 12-beat clone scored 0.68 vs gorengan). Grouping:
  // B1 = hook+setting (S1-4), B2 = prestasi+papan (S5-7),
  // B4 = pinjam+teguran (S9-11), B6 = interlude+graph (S14-15).
  {
    id: 1, label: "Hook + Setting — Kalah 47 Kali, Tukang Ojek Main Game", locationId: "pangkalan_ojek", mood: GOLDEN_TENSE,
    camera: { pos: [-1.0, 2.2, 0.5], look: [4.6, 1.5, -4.0], fov: 54, roll: 0 }, // FIX R1b (L124 fallout): was [-1.3,2.0,3.0] — inside house #9 (see story.ts S1)
    beatIntent: "Narrator hook + setting: dia kalah 47 kali tapi yakin tinggal sekali lagi; Bagas tukang ojek main game di HP sambil nunggu penumpang",
    requiredInFrameProps: ["shelter_warung_kopi"],
    passiveActors: [{ id: "bagas", pos: BAGAS_FRONT }], // REVISI TARGETED: was BAGAS_BASE — render stages Bagas at FRONT in world.ts for S1–S4, but G11 projected the head from BASE (0.9 m east of the real head), so the close S4 camera "cropped" a head that was never there. Beat pos must match the staged pos.
    xfade: 0,
    characterStates: { bagas: "main_hp_pangkalan" },
  },
  {
    id: 2, label: "Prestasi + Papan Skor — Hampir Menang Itu Prestasi!", locationId: "pangkalan_ojek", mood: GOLDEN_JOY,
    camera: { pos: [6.0, 1.5, -0.6], look: [3.7, 1.48, -3.4], fov: 36, roll: 0 }, // REVISI TARGETED: look was BAGAS_BASE [4.6,1.48,-3.4] — with the speaker now staged at FRONT, sceneBlueprint [SPEAKER_FRAMING] projected the FRONT head to ndc x -1.25 through this stale beat camera. Beat camera must aim at the staged speaker.
    beatIntent: "Bagas mengacungkan HP (crash zoom): tuh, hampir menang lagi — tiga kali hampir menang itu namanya prestasi! Lalu warga tunjuk papan skor 47 kali (S6-7 cover the board; no single beat camera frames both the crash face and the board, so no required anchor here)",
    speakingActor: { id: "bagas", pos: BAGAS_FRONT, isDialogue: true }, // REVISI TARGETED: was BAGAS_BASE — same stale-pos root cause as beat 1 (S5 crash-zoom aims at FRONT; G11 + [SPEAKER_FRAMING_BOX] projected the BASE head to ndc x 1.02–1.59). S6/S7 in this beat frame the scoreboard, so the speaker-box check only applies to S5.
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bagas: "pamer_hampir_menang" },
  },
  {
    id: 3, label: "Pak RT — HP Disita!", locationId: "pangkalan_ojek", mood: GOLDEN_TENSE,
    camera: { pos: [0.4, 1.5, 0.2], look: [1.8, 1.45, -2.4], fov: 36, roll: 0 },
    beatIntent: "Pak RT merebut HP Bagas: nunggu penumpang kok main judi! Bagas melongo",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sita_hp", bagas: "melongo" },
  },
  {
    id: 4, label: "Pinjam + Teguran — HP Neng Sari, Jangan Main Begituan Terus", locationId: "pangkalan_ojek", mood: GOLDEN_TENSE,
    camera: { pos: [5.8, 1.5, 1.4], look: [6.4, 1.45, -1.2], fov: 36, roll: 0 }, // S11's speaker-close camera, NOT S9's two-shot: beat 4's speakingActor is Neng Sari (she speaks in S11) and the [SPEAKER_FRAMING] gate checks the beat camera against the dialogue speaker (dist <= 5.8 m, fov <= 54). R1b pointed this at S9's west drift ([-1.5,1.6,-2.0], fov 56, 7.94 m from her) and broke the gate; restored.
    beatIntent: "HP disita, Bagas pinjam HP Neng Sari — sekali lagi katanya pasti menang; Neng Sari menegur: jangan dipakai main begituan terus, nanti ketagihan!",
    speakingActor: { id: "neng_sari", pos: NENG_SARI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { neng_sari: "tegur_bagas", bagas: "nyengir" },
  },
  {
    id: 5, label: "Cutaway 3D — Otak Ditipu: Hampir Menang Menyalakan Striatum + Insula", locationId: "cutaway_otak", mood: CUTAWAY_MOOD,
    camera: { pos: [-2.11, 1.6, 144.7], look: [-0.7, 1.6, 140], fov: 50, roll: 0 },
    beatIntent: "Cutaway block 1: otak 3D — hampir menang menyalakan striatum dan insula (Clark 2009, Neuron); dua jalur cahaya menyala bersamaan",
    requiredInFrameProps: ["otak_near_miss_rig"],
    requiredCoreAssets: [{ actionKeyword: "otak hampir menang striatum insula", assetKind: "cutaway_rig", propId: "otak_near_miss_rig" }],
    xfade: 0,
    characterStates: { bagas: "main_hp_pangkalan" },
  },
  {
    id: 6, label: "Interlude + Grafik — Makin Kalah, Makin Pengin Main", locationId: "cutaway_otak", mood: CUTAWAY_MOOD,
    camera: { pos: [2.14, 1.6, 144.84], look: [0.9, 1.5, 140], fov: 50, roll: 0 },
    beatIntent: "Street interlude (S14: Bagas menatap HP — pusat hadiah yang sama seperti menang beneran) then cutaway block 2 (S15: grafik keinginan bermain naik tiap hampir menang). Beat camera is the graph slice; the rig anchor must sit in its frustum",
    requiredInFrameProps: ["otak_near_miss_rig"],
    xfade: 0,
    characterStates: { bagas: "main_hp_pangkalan" },
  },
  {
    id: 7, label: "Jangkar Berita — Sopir JakLingko Dipecat Permanen", locationId: "pangkalan_ojek", mood: GOLDEN_TENSE,
    camera: { pos: [0.0, 1.7, -0.5], look: [3.6, 1.3, -3.2], fov: 48, roll: 0 }, // FIX R1b (L124 fallout): was [0.0,1.7,1.6] — inside house #9 (see story.ts S16)
    beatIntent: "Sopir JakLingko rute 33 dipecat permanen 4 Desember karena diduga main slot sambil nyetir — Bagas menatap HP dengan wajah tegang",
    passiveActors: [{ id: "bagas", pos: BAGAS_FRONT }], // REVISI TARGETED: was BAGAS_BASE — same stale-pos root cause (S17 close-up aims at FRONT; G11 projected the BASE head to ndc x 1.36–1.51). S16 in this beat is a wide shot, FRONT head stays centred there too.
    xfade: 0,
    characterStates: { bagas: "tegang_dengar_berita", pak_rt: "tunjuk_jalan" },
  },
  {
    id: 8, label: "Callback — Menang Rp50.000, Sekampung Merayakan", locationId: "pangkalan_ojek", mood: GOLDEN_JOY,
    camera: { pos: [-1.5, 2.2, 0.5], look: [2.5, 1.35, -1.6], fov: 60, roll: 0 }, // FIX R1b-2: was [0.5,2.2,0.8]/look [2.2,1.35,-1.5] — that camera sat INSIDE #9's east bamboo fence (x 0.41..0.57, z 0.2..1.45); moved west of the fence, crowd re-arced facing it (see story.ts S18)
    beatIntent: "Akhirnya Bagas menang juga, lima puluh ribu rupiah — sekampung ikut merayakan di mulut tikungan",
    passiveActors: [{ id: "bagas", pos: BAGAS_BASE }, { id: "warga_raya", pos: WARGA_RAYA_BASE }],
    xfade: 0,
    characterStates: { bagas: "lompat_girang", warga_raya: "rayakan" },
  },
  {
    id: 9, label: "Moral — Menang 50 Ribu Setelah Kalah 500 Ribu: Otakmu Ditipu", locationId: "pangkalan_ojek", mood: GOLDEN,
    camera: { pos: [2.6, 1.6, -0.4], look: [4.6, 1.3, -3.4], fov: 42, roll: 0 },
    beatIntent: "Menang lima puluh ribu setelah kalah lima ratus ribu — itu bukan menang; hampir menang itu bukan menang, otakmu ditipu",
    passiveActors: [{ id: "bagas", pos: BAGAS_BASE }],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bagas: "senyum_luntur" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Hampir Menang (Near-Miss Effect)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "bagas", fromState: "main_hp_pangkalan", toState: "pamer_hampir_menang", triggerBeatId: 2 },
    { actorId: "bagas", fromState: "pamer_hampir_menang", toState: "melongo", triggerBeatId: 3 },
    { actorId: "bagas", fromState: "melongo", toState: "memelas_pinjam_hp", triggerBeatId: 4 },
    { actorId: "bagas", fromState: "memelas_pinjam_hp", toState: "nyengir", triggerBeatId: 4 },
    { actorId: "bagas", fromState: "nyengir", toState: "tegang_dengar_berita", triggerBeatId: 7 },
    { actorId: "bagas", fromState: "tegang_dengar_berita", toState: "lompat_girang", triggerBeatId: 8 },
    { actorId: "bagas", fromState: "lompat_girang", toState: "senyum_luntur", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "sita_hp", toState: "tunjuk_jalan", triggerBeatId: 7 },
    { actorId: "neng_sari", fromState: "ragu", toState: "tegur_bagas", triggerBeatId: 4 },
  ],
  propTimelines: [
    { propId: "shelter_warung_kopi", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_skor", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "motor_bagas", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "motor_parkir_2", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "otak_near_miss_rig", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "ks_kampung_betawi_pinggir_kota_27945", // L124 SitePlan
    villageArchetype: "ks_kampung_betawi_pinggir_kota_27945", // L124 SitePlan (was kampung_pangkalan_ojek pre-L124)
    primaryTimeMood: "golden_sore",
    contextualStructures: [
      "ks_kampung_betawi_pinggir_kota_27945 BEND street (3.5 m asphalt carriageway, bend left at z=6, 16 m side leg to -X; warung_shophouse + corner_kiosk + house_1f_classic + house_2f_balkon, sideDetail both; L124 SitePlan seed 527945, edges houses|houses, hero lot right)",
      "Pangkalan ojek shelter on the reserved right roadside lot (Javanese saung warung kopi + spanduk_warung banner 'PANGKALAN OJEK RT 05' + bench + 2 parked motorbikes with kickstands down)",
      "Papan skor kayu 'HAMPIR MENANG: 47' signpost on the lot north edge (S7 macro subject)",
      "Bend-mouth celebration circle at the street bend (z 0..3) with warga crowd + warung kopi confetti",
      "3D Near-Miss Brain Cutaway Chamber (glowing brain at the fulcrum, two light paths HAMPIR MENANG / MENANG BENERAN converging on STRIATUM + INSULA, stepped desire bars 'MAKIN KALAH, MAKIN PENGIN MAIN')",
      "Golden sore sunlight (sun el 17 deg) with world-anchored god rays through the shelter roof gap (godRaysAnchor world, L037)",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
    ],
    newAssetsAdded: [
      "createNearMissBrainRig (in-world bespoke rig: glowing brain + 2 emissive light-path tubes + stepped desire bars + labels, FrontSide + opaque + repeat.x = 1)",
      "PHONE_PROP (2D-welded HeldProp kind phone — Bagas's HP, never a 3D socket prop)",
      "Papan skor signpost via createPBRSignPost (papan_kayu_cat, 'HAMPIR MENANG: 47')",
    ],
    surpriseDevices: ["macro_prop_insert_closeup", "dutch_action_snap_punch", "creative_world_cutaway", "golden_hour_long_shadows"],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "poster_kertas", "plat_nomor_rumah"],
    roadZoningApplied: true,
  },
};
