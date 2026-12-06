// Adu Sawer — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (130 words, retimed total 1650f = 55.0 s @ 30fps;
// shot starts are round(word.s * 30), contiguous tiling — see story.ts header).
//
// gang_padat_kota (SitePlan v2, seed 781344, tag adu-sawer) x dusk_twilight:
// pos ronda di gang padat kota yang lebarnya berubah-ubah — layout
// "variable_width" (ruas sempit 3.2 m di utara/selatan, ruas lebar di tengah),
// hero lot KIRI z=-13.5 (front faces EAST toward the street), staging south,
// vista house x=6 z=-26 (off-centre), light pair warm "lampu warung kuning" /
// cool "langit senja ungu" — senja 19:00, LightKey "golden" di semua shot luar.
// Far field tema "pasar_kota", landmarks baliho / tower_bts / ruko.
//
// GEOMETRY (measured headlessly, seed 781344 — see SITE_PLAN.md + probe):
// Hero lot (pos ronda) centre [-5.01, 0, -13.5], rotY +PI/2 (front faces EAST),
// terrace x -7.11..-2.91, z -16.6..-10.4, curb [-2.31, 0, -13.5].
// Road legs: sempit z -21..-7 (|x| koridor <= 1.66, jalan |x| <= 2.56),
// LEBAR z -7..7 (|x| koridor <= 2.39, jalan |x| <= 3.29),
// sempit z 7..21 (|x| <= 1.68, jalan |x| <= 2.58).
// Staging corridor (keep-out furnitur/tanaman, BOLEH aktor): x -5.01..0, z -14.7..-12.3.
// Houses: b1 west face x=-2.32 (z -10.02..-5.76) — kamera di jalan harus x >= -2.0 di z itu;
// b5/b6 west face x=-3.46 (z -6.86..4.51); b7 west face x=-4.38 (z 4.22..9.97);
// b3 east face x=3.65 (z -15.85..-10.46); b4 x=3.49 (z -10.48..-5.84);
// b8 x=3.28 (z -6.28..-1.06); b10 x=3.65 (z 4.57..9.57).
// Utility poles (6.4 m): (-2.08, -16.80), (-2.81, -2.80), (-2.10, 11.20).
// Vista house (6, 0, -26).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// gang_padat_kota (SitePlan v2): variable_width 42 m, alley 3.2 m,
// hero lot left terrace x -7.11..-2.91, z -16.6..-10.4, lot centre
// [-5.01, 0, -13.5] (rotY +PI/2: front faces EAST), vista house (6, 0, -26).
// Speakers stand on the CUSTOMER side (east of the pos ronda, x=-3.3),
// never behind the 0.42 m deck — body rays through the deck are an
// occlusion fail. The papan skor stands on the lot's NORTH strip
// (z -16.6..-14.7, outside the staging corridor); the gift pile on the
// lot's SOUTH-EAST corner (z -12.3..-10.4, outside the corridor).
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [-3.3, 0, -13.5];
export const BU_RT_BASE: V3 = [-4.5, 0, -15.6];
export const JOKO_BASE: V3 = [-3.5, 0, -14.6]; // S1/S11: frame edge, holds the chicken
// L-MUS-013 (fix round R1): was [-2.0, -12.2] (chicken out of focus, blurred
// across Joko's face). The first retry [-2.6, -13.0] put Joko 0.14 m off the
// Pak RT sightline and HID Pak RT 4-5/5 rays (qa_occlusion). Now [-3.5,
// -14.6]: 0.86 m laterally off the S1 sightline and 1.06 m off the S2
// (north camera) sightline, at Pak RT's depth (chicken in focus), at the
// frame's top edge in S1.
export const PAK_SLAMET_BASE: V3 = [-1.2, 0, -14.0]; // S8 end position (walked north from S8 start)
export const PAK_SLAMET_S8_START: V3 = [0.3, 0, -12.2];
export const POS_RONDA_POS: V3 = [-5.01, 0, -13.5];
export const PAPAN_SKOR_POS: V3 = [-5.6, 0, -15.9]; // board face, north strip of the lot (board 1.4 m wide faces EAST; z-extent -16.6..-15.2 touches the lot's north edge)
// L-MUS-013 (fix round R1): the board STAYS at z -15.9 — a 0.4 m south
// move (to -15.5) fixed the S4/S5 frame-edge cut but FAILED qa_breakdown
// [CLEARANCE] (pos_ronda/papan_skor dist 2.09 m < 2.42 m). The frame-edge
// cut is fixed by the S4/S5 look shift alone; the info-board WARN is
// verified in the re-stills (the ray to "BU RT 15" passes south of it).
export const PILE_POS: V3 = [-3.7, 0, -11.0]; // gift pile, south-east corner of the lot (radius 0.65 keeps it inside the terrace xMax -2.91)
export const GOAT_POS: V3 = [-4.2, 0, -15.0]; // goat tied to the papan skor (visible S7+)
export const TABLEAU_POS: V3 = [2.85, 0, -2.5]; // S5 drop tableau, EAST shoulder of the wide leg (dist 2.85 m from axis > corridor 2.39 + radius*0.5; clear of b8's face x=3.28)
// Exact tableau item positions (exported so qa_world_audit's drift check
// can match the declared heroProps: TABLEAU_POS alone is 0.9 m / 1.4 m
// away from the durians / karung, outside the 0.75 m tolerance).
export const DURIAN_TABLEAU_POS: V3 = [TABLEAU_POS[0] + 0.85, 0, TABLEAU_POS[2] - 0.8]; // L-MUS-013 (fix round R1): was [x, 0, z+0.9] (SOUTH of the bucket, between the S7 arc camera and the lele — the durians blocked the bucket in the stills). Now NORTH-EAST of the bucket (behind it from the arc). The first retry [x+0.45, z-0.9] FAILED qa_breakdown [CLEARANCE] (ember/durian 0.75 m < 0.92 m, durian/sack 0.67 m < 0.92 m); at [x+0.85, z-0.8] the dists are 0.99 m and 1.04 m.
export const KARUNG_TABLEAU_POS: V3 = [TABLEAU_POS[0] - 0.25, 0, TABLEAU_POS[2] - 1.4]; // L-MUS-012 (fix round R1): was [x, 0, z-1.4] (directly NORTH of the bucket, same x — the lele's rotated torus bbox blocked it from every S7 arc angle, so the gate's never-visible check failed it). With the torus unrotated (bbox x-min 2.48) the sack at [x-0.25] is in frame at the arc's west end AND its sightline clears the torus by ~0.06 m. Dists stay legal (sack/ember 1.13 m, sack/durian 1.25 m > 0.92 m). Its west edge sits ~0.05 m over the carriageway line — a dropped load at the road's edge, not a blockage (the S6 chase runs the narrow leg).
export const WARUNG_POS: V3 = [-3.75, 0, 5.5]; // warung pojok, hugging b7's face (x -4.38)
export const CAT_POS: V3 = [-3.6, 1.0, 5.5]; // lion-costume cat on the warung counter
export const BAN_BOARD_POS: V3 = [-4.1, 0, -12.9]; // "AYAM HIDUP DILARANG" (visible S10-S11 only)
// L-MUS-013 (fix round R1): moved from [-4.4, -12.6] — at the old spot the
// board sat at the S16 camera's z-plane and was cut at the frame's left
// edge. Now 0.3 m east + 0.3 m south, inside the S16 frame next to Pak RT.
export const INFO_BOARD_POS: V3 = [-2.7, 0, -16.0]; // sig_papan_info_rt, lot north-east corner on the verge (visible in S1/S7/S9b, clear of the staging corridor z -14.7..-12.3)
export const CABLE_POLE_POS: V3 = [-2.81, 0, -2.8]; // sig_kabel_semrawut pole
// CC0 dressing positions (declared in breakdown; world.ts places them literally).
export const POT_NW_POS: V3 = [-6.8, 0, -16.2]; // anthurium, lot north-west corner (outside staging corridor)
export const POT_SW_POS: V3 = [-6.8, 0, -10.8]; // anthurium, lot south-west corner (outside staging corridor)
export const FERN_WARUNG_POS: V3 = [-4.2, 0, 3.9]; // fern just south of the warung pojok (1.66 m from the warung centre, clear of b7's door keep-out z>=6.5)
export const TRASH_WARUNG_POS: V3 = [-3.3, 0, 7.0]; // trash can east of the warung (road shoulder, clear of b7 door x range)
// Gang shoulder dressing (LIVED_IN_DENSITY: every exterior location needs
// >= 1 ambient prop; the episode needs >= 6 total): potted plants on the
// wide leg's shoulders, OUTSIDE the carriageway (dist 3.0 m from axis >
// corridor 2.39), clear of b8's face (x=3.28) and b5/b6's face (x=-3.46).
export const POT_GANG_TIMUR_POS: V3 = [3.0, 0, 1.0]; // east shoulder, wide leg
export const POT_GANG_BARAT_POS: V3 = [-3.0, 0, 3.0]; // west shoulder, wide leg
// S9b crowd: 5 villagers in a semicircle EAST of Pak Slamet, facing west
// toward him (closed mouths — narrator speaks L9). All on the road/lot,
// clear of the staging corridor (they are actors, not furniture).
export const CROWD_POS: V3[] = [
  [-2.2, 0, -11.6],
  [-1.6, 0, -13.0],
  [-2.2, 0, -14.8],
  [-1.0, 0, -11.2],
  [-1.0, 0, -15.2],
];

export const LOCATIONS: LocationBible[] = [
  {
    // ONE exterior location for the whole street (L090): the pos ronda lot,
    // the narrow/wide legs and the warung pojok are adjacent areas of a
    // single gang_padat_kota street, not distinct settings. story.ts stages
    // it as four scenes (pos_ronda / gang_sempit / gang_lebar / warung_pojok)
    // — same location, different camera staging.
    id: "pos_ronda",
    name: "Pos Ronda RT 05 — Gang Padat Kota, Senja Ungu",
    horizon: { biome: "urban_district", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "19:00",
    surfaces: [
      { id: "jalan_utara", kind: "ground", topY: 0.006, xMin: -2.56, xMax: 2.56, zMin: -21, zMax: -7 },
      { id: "lot_pos_ronda", kind: "terrace", topY: 0, xMin: -7.11, xMax: -2.91, zMin: -16.6, zMax: -10.4 },
      { id: "tanah_barat_utara", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.56, zMin: -23, zMax: -5 },
      { id: "tanah_timur_utara", kind: "ground", topY: -0.02, xMin: 2.56, xMax: 13, zMin: -23, zMax: -5 },
    ],
    heroProps: [
      { id: "pos_ronda", role: "hero", kind: "structure", x: POS_RONDA_POS[0], y: 0, z: POS_RONDA_POS[2], radius: 1.6, height: 2.58, explicitColor: "#7f5233" },
      { id: "papan_skor", role: "hero", kind: "board", x: PAPAN_SKOR_POS[0], y: 0, z: PAPAN_SKOR_POS[2], radius: 0.6, height: 1.9, explicitColor: "#2e4a3a" },
      { id: "tumpukan_hadiah", role: "hero", kind: "pile", x: PILE_POS[0], y: 0, z: PILE_POS[2], radius: 0.65, height: 1.6, explicitColor: "#c9b18a" },
      { id: "papan_larangan", role: "hero", kind: "sign", x: BAN_BOARD_POS[0], y: 0, z: BAN_BOARD_POS[2], radius: 0.5, height: 0.9, explicitColor: "#8a3a2e", support: { relation: "attached-to", targetId: "pos_ronda" } },
      { id: "papan_info_rt", role: "hero", kind: "sign", x: INFO_BOARD_POS[0], y: 0, z: INFO_BOARD_POS[2], radius: 0.5, height: 1.8, explicitColor: "#5c3f28" },
    ],
    ambientProps: [
      { id: "pot_anthurium_nw", role: "ambient", kind: "potted_plant", x: POT_NW_POS[0], y: 0, z: POT_NW_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_anthurium_sw", role: "ambient", kind: "potted_plant", x: POT_SW_POS[0], y: 0, z: POT_SW_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "aspal_gang", albedoHex: "#696761", roughness: 0.86 },
      { id: "kayu_pos_ronda", albedoHex: "#7f5233", roughness: 0.88 },
      { id: "plaster_kota", albedoHex: "#e6d1bd", roughness: 0.85 },
      { id: "seng_hijau", albedoHex: "#2e6d50", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "b1 west face (x=-2.32, z -10.02..-5.76) protrudes 0.24 m past the road surface edge — cameras on the road must stay x >= -2.0 in that z band",
      "Utility pole at (-2.08, -16.80), 6.4 m — S3a parallax stays z >= -14.2 and S3b z >= -14.8 (both south-east of the sig_papan_info_rt at (-2.7, -16.0), which blocked Bu RT's face on the old northward path — O2), S7/S9b orbits stay >= 1.5 m away and never look toward it; a pole tip at the frame edge is a stills fail (L-MUS-010)",
      "Staging corridor x -5.01..0, z -14.7..-12.3 is keep-out for furniture/plants (actors OK) — papan skor (north strip) + gift pile (south-east corner) sit outside it",
      "Pos ronda deck is 0.42 m high with posts at the corners — speakers stand EAST of it (x=-3.3), never behind it; body rays through the deck are an occlusion fail",
      "S8 cross-axis: camera at the north end (z -18.5) looking south — the vista house (6, -26) is BEHIND the camera, never in frame",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.66 }],
  },
  {
    id: "gang",
    name: "Gang Sempit -> Ruas Lebar — Jalur Parade Hadiah",
    horizon: { biome: "urban_district", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "19:00",
    surfaces: [
      { id: "jalan_lebar", kind: "ground", topY: 0.006, xMin: -3.29, xMax: 3.29, zMin: -7, zMax: 7 },
      { id: "jalan_selatan", kind: "ground", topY: 0.006, xMin: -2.58, xMax: 2.58, zMin: 7, zMax: 21 },
      { id: "tanah_barat_tengah", kind: "ground", topY: -0.02, xMin: -13, xMax: -3.29, zMin: -9, zMax: 9 },
      { id: "tanah_timur_tengah", kind: "ground", topY: -0.02, xMin: 3.29, xMax: 13, zMin: -9, zMax: 9 },
      { id: "tanah_barat_selatan", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.58, zMin: 5, zMax: 23 },
      { id: "tanah_timur_selatan", kind: "ground", topY: -0.02, xMin: 2.58, xMax: 13, zMin: 5, zMax: 23 },
    ],
    heroProps: [
      { id: "ember_lele", role: "hero", kind: "bucket", x: TABLEAU_POS[0], y: 0, z: TABLEAU_POS[2] - 0.3, radius: 0.35, height: 0.5, explicitColor: "#2b526e" },
      { id: "durian_tiga", role: "hero", kind: "food", x: DURIAN_TABLEAU_POS[0], y: 0, z: DURIAN_TABLEAU_POS[2], radius: 0.35, height: 0.35, explicitColor: "#6e7a2e" },
      { id: "karung_beras_jatuh", role: "hero", kind: "sack", x: KARUNG_TABLEAU_POS[0], y: 0, z: KARUNG_TABLEAU_POS[2], radius: 0.35, height: 0.5, explicitColor: "#d8c49a" },
    ],
    ambientProps: [
      { id: "pot_gang_timur", role: "ambient", kind: "potted_plant", x: POT_GANG_TIMUR_POS[0], y: 0, z: POT_GANG_TIMUR_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_gang_barat", role: "ambient", kind: "potted_plant", x: POT_GANG_BARAT_POS[0], y: 0, z: POT_GANG_BARAT_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "aspal_gang", albedoHex: "#696761", roughness: 0.86 },
      { id: "kabel_hitam", albedoHex: "#1d2229", roughness: 0.8 },
      { id: "plaster_kota", albedoHex: "#e6d1bd", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "S4 chase runs the NARROW north leg (z -14..-8.5, corridor |x| <= 1.66) — camera offset east-south (x=1.5) stays clear of b3's face (x=3.65) and b1's face (x=-2.32)",
      "Utility pole at (-2.81, -2.80) carries the sig_kabel_semrawut knot — S5 crash-zoom look stays south of it, S6 parallax path (x=2.0) stays east of it",
      "The S5 tableau sits on the road's EAST SHOULDER (x=2.85, dist 2.85 m from axis > corridor 2.39 + radius*0.5) — a dropped load mid-parade, NOT in the carriageway proper ([HAZARD_ZONE] forbids any non-sign prop inside the corridor); clear of b8's face (x=3.28) by 0.08 m",
      "S4/S5 cameras never frame a bare house side wall (L033) — all looks run along the road axis or at dressed fronts",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.39 }],
  },
  {
    id: "warung_pojok",
    name: "Warung Pojok Gang — Depan Fasad b7",
    horizon: { biome: "urban_district", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "19:00",
    surfaces: [
      { id: "tanah_warung", kind: "ground", topY: -0.02, xMin: -4.4, xMax: -3.29, zMin: 3.8, zMax: 7.0 },
    ],
    heroProps: [
      { id: "warung_pojok_gang", role: "hero", kind: "shop", x: WARUNG_POS[0], y: 0, z: WARUNG_POS[2], radius: 0.8, height: 2.6, explicitColor: "#8a6a45" },
      { id: "kucing_singa", role: "hero", kind: "animal", x: CAT_POS[0], y: 1.0, z: CAT_POS[2], radius: 0.3, height: 0.45, explicitColor: "#e8a34c", support: { relation: "attached-to", targetId: "warung_pojok_gang" } },
    ],
    ambientProps: [
      { id: "pot_fern_warung", role: "ambient", kind: "potted_plant", x: FERN_WARUNG_POS[0], y: 0, z: FERN_WARUNG_POS[2], radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
      { id: "tong_sampah_warung", role: "ambient", kind: "trash_can", x: TRASH_WARUNG_POS[0], y: 0, z: TRASH_WARUNG_POS[2], radius: 0.2, height: 0.72, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "kayu_warung", albedoHex: "#8a6a45", roughness: 0.88 },
      { id: "seng_warung", albedoHex: "#7c8186", roughness: 0.8 },
      { id: "plaster_kota", albedoHex: "#e6d1bd", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Warung hugs b7's face (x=-4.38) with 0.13 m clearance — roof overhang stays inside x -4.3; the stall must NOT overlap b7's Box3 (collision fail)",
      "b7 door keep-out (x -4.54..-3.64, z 6.50..7.70): the fern sits at (-4.2, 3.9), south of the warung and clear of the door swing",
      "S6 parallax camera runs x=2.0, z 1.0..8.5 on the road — clear of b10's face (x=3.65) and the pole (-2.10, 11.20), which stays behind the camera's look direction",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.39 }],
  },
];

// Dusk moods (never dawn/midday): senja ungu + lampu warung kuning.
const DUSK_TENSE = { timeOfDay: "dusk" as const, weather: "clear" as const, tone: "tense" as const, hasWarmSource: true };
const DUSK_WARM = { timeOfDay: "dusk" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Result First: Tumpukan Sudah Menjulang", locationId: "pos_ronda", mood: DUSK_TENSE,
    camera: { pos: [0.4, 1.6, -12.2], look: [-3.5, 1.3, -13.0], fov: 44, roll: 0 },
    beatIntent: "Hook result_first: medium pos ronda — Pak RT pegang HP, Joko masuk bawa ayam di tepi frame, tumpukan hadiah di latar (lihat catatan S1 di story.ts: kamera lebar dari (2.0, -7.5) dengan pile di tengah frame dicoba dan dibatalkan karena Joko menutupi Pak RT (O2); reveal tumpukan dibawa orbit S7). Narator VO setup duel PK + taruhan cuci pos ronda.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "teriak_hp", joko: "masuk_ayam" },
  },
  {
    id: 2, label: "KIRIM GIFT!", locationId: "pos_ronda", mood: DUSK_TENSE,
    camera: { pos: [0.2, 1.55, -12.0], look: [-3.3, 1.45, -13.5], fov: 36, roll: 0 },
    beatIntent: "Crash zoom MCU Pak RT teriak 'KIRIM GIFT!' ke HP; Joko + ayam di belakang bahunya. Beat camera is the S2 crash-zoom end.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "teriak_gift" },
  },
  {
    id: 3, label: "Bu RT Terima Duel di Papan Skor", locationId: "pos_ronda", mood: DUSK_WARM,
    camera: { pos: [0.1, 1.58, -14.1], look: [-4.7, 1.4, -15.6], fov: 44, roll: 0 },
    beatIntent: "Bu RT di papan skor terima duel ('gift di sini nyata'), kapur di tangan; parallax lateral menyingkap papan tulis di belakang bahunya. Beat camera is the S3 parallax MID (path dollies south-east, never north past z -14.2, so the sig_papan_info_rt at (-2.7, -16.0) never crosses the sightline).",
    speakingActor: { id: "bu_rt", pos: BU_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_rt: "terima_duel" },
  },
  {
    id: 4, label: "Kejar Ayam di Gang Sempit", locationId: "gang", mood: DUSK_TENSE,
    camera: { pos: [1.5, 1.8, -10.8], look: [0.3, 0.9, -13.7], fov: 46, roll: 0 },
    beatIntent: "Follow-track kejar AYAM lari ke selatan di ruas sempit; Joko kejar 1.6 m di belakang bawa karung, sambil teriak daftar hadiah. Beat camera is the S4 follow-track start (offset [1.2,1.8,3.2], lookOffset [0,0.9,0.3]: Joko sits 5.4 deg horizontal / 12.4 deg vertical off the look axis — ndc about (0.40, 0.52), inside the [SPEAKER_FRAMING] safe zone; 5.04 m from the lens, inside the 5.8 m cap).",
    speakingActor: { id: "joko", pos: [0, 0, -15.6], isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { joko: "kejar_ayam" },
  },
  {
    id: 5, label: "Gift Paus — Lele Raksasa", locationId: "gang", mood: DUSK_WARM,
    camera: { pos: [0.0, 1.6, 1.0], look: [2.85, 0.9, -2.7], fov: 36, roll: 0 },
    beatIntent: "B-roll ruas lebar: crash zoom ember lele + durian (tableau transit di bahu timur jalan); Bu RT VO 'Gift singa! Saya masih unggul!' — tanpa aktor di frame (L041).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_rt: "pamer_singa" },
  },
  {
    id: 6, label: "Kucing Kostum Singa di Warung Pojok", locationId: "warung_pojok", mood: DUSK_WARM,
    camera: { pos: [2.0, 1.6, 4.5], look: [-3.6, 1.35, 5.5], fov: 46, roll: 0 },
    beatIntent: "B-roll warung pojok: parallax reveal kucing kostum singa di konter; Joko VO 'Ada yang kirim kambing!' — tanpa aktor di frame (L041).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { joko: "lapor_kambing" },
  },
  {
    id: 7, label: "Orbit Tumpukan — Juara Hampir Tertimbun", locationId: "pos_ronda", mood: DUSK_TENSE,
    camera: { pos: [-0.96, 1.7, -10.3], look: [-4.6, 1.1, -11.8], fov: 48, roll: 0 },
    beatIntent: "Orbit mengelilingi tumpukan hadiah: Pak RT hampir tertimbun, kambing kini terikat di papan skor; narator VO menahan napas sebelum twist. Beat camera is the S7 orbit start.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tertimbun" },
  },
  {
    id: 8, label: "Twist — Ayam Jago Satu-satunya", locationId: "pos_ronda", mood: DUSK_WARM,
    camera: { pos: [1.0, 1.7, -18.5], look: [-1.2, 1.45, -14.0], fov: 46, roll: 0 },
    beatIntent: "Cross-axis: kamera ujung utara memandang selatan; Pak Slamet masuk pelan dari selatan (0.3, -12.2) ke utara (-1.2, -14.0) bawa ayam jago, berhenti menghadap kamera (5.01 m dari lensa, dalam cap [SPEAKER_FRAMING] 5.8 m): 'Ini ayam jago saya. Satu-satunya yang saya punya.' Lalu orbit kerumunan menghormatinya + rack focus papan skor (narator menjelaskan competitive altruism). Beat camera is the S8 parallax start.",
    speakingActor: { id: "pak_slamet", pos: PAK_SLAMET_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_slamet: "serah_ayam" },
  },
  {
    id: 9, label: "Callback Minggu Depan + Loop", locationId: "pos_ronda", mood: DUSK_WARM,
    camera: { pos: [0.2, 1.55, -12.6], look: [-3.8, 1.4, -13.2], fov: 42, roll: 0 },
    beatIntent: "TimeJump (Minggu depan): Pak RT deadpan di depan papan larangan 'AYAM HIDUP DILARANG'; lalu Joko masuk lagi bawa ayam — loop ke hook. Beat camera is the S10 medium.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "larang_ayam", joko: "ayam_lagi" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Adu Sawer (Competitive Altruism)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "teriak_hp", toState: "teriak_gift", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "teriak_gift", toState: "tertimbun", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "tertimbun", toState: "larang_ayam", triggerBeatId: 9 },
    { actorId: "joko", fromState: "masuk_ayam", toState: "kejar_ayam", triggerBeatId: 4 },
    { actorId: "joko", fromState: "kejar_ayam", toState: "lapor_kambing", triggerBeatId: 6 },
    { actorId: "joko", fromState: "lapor_kambing", toState: "ayam_lagi", triggerBeatId: 9 },
    { actorId: "bu_rt", fromState: "terima_duel", toState: "pamer_singa", triggerBeatId: 5 },
  ],
  propTimelines: [
    { propId: "pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_skor", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tumpukan_hadiah", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "ember_lele", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "durian_tiga", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "warung_pojok_gang", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kucing_singa", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "gang_padat_kota",
    villageArchetype: "gang_padat_kota",
    primaryTimeMood: "dusk_twilight",
    contextualStructures: [
      "gang_padat_kota variable_width street (42 m, alley 3.2 m, narrow legs z -21..-7 and 7..21, WIDE leg z -7..7; edges houses|houses; hero lot LEFT z -13.5, staging south, vista house x 6 z -26; SitePlan v2 seed 781344)",
      "Pos ronda RT 05 on the reserved left lot (procedural pos ronda + kentongan + sign 'POS RONDA RT 05' + hanging warung lamp, front faces EAST toward the street)",
      "Papan skor papan tulis on the lot's north strip (chalk: 'PAK RT 12 — BU RT 15 — PAK SLAMET ∞' + 'MAKIN BESAR MEMBERI, MAKIN TINGGI STATUS') + goat tied to it (from S7)",
      "Gift pile on the lot's south-east corner (2 rice sacks + perched chicken + lion-costume cat beside it; Pak Slamet's rooster joins the top from S9b)",
      "Mid-parade drop tableau on the wide leg (ember lele + 3 durian + tipped rice sack, S5 B-roll)",
      "Warung pojok hugging b7's face at (-3.75, 5.5) (counter + roof + spanduk 'WARUNG POJOK' + lion-costume cat on the counter, S6)",
      "Signature set pieces: sig_kabel_semrawut_persimpangan (tangled cable knot on the pole at (-2.81, -2.80)), sig_papan_info_rt (RT notice board at the lot's south-east edge), sig_warung_pojok_gang (the corner warung)",
      "Dusk light: warm warung lamps ('lampu warung kuning', visible fixtures) vs cool purple dusk sky ('langit senja ungu', visible sky disc north); far field pasar_kota with baliho / tower_bts / ruko silhouettes",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
    ],
    newAssetsAdded: [
      "createPosRonda staging (procedural pos ronda as the hero structure, not a warung)",
      "Papan skor chalk board (signBoardTex papan_kapur, real readable chalk scores + motto)",
      "Gift pile rig (rice sacks + perched chicken + lion-costume cat + goat tied to the board)",
      "Sculpted animals from primitives (chicken, goat, lion-costume cat, lele in a bucket, durians)",
      "Warung pojok kiosk (counter + roof + spanduk, hugging b7's face with 0.13 m clearance)",
      "Tangled cable knot signature (catenary cables + fiber coil on the wide-leg pole)",
      "Papan larangan 'AYAM HIDUP DILARANG' (visible S10-S11 only, timeJump prop)",
    ],
    surpriseDevices: ["result_first_pile", "chicken_chase_follow_track", "cross_axis_slamet_entrance", "gift_parade_b_roll", "loop_to_hook"],
    signStylesUsed: ["papan_kapur", "papan_kayu_cat", "spanduk_warung"],
    roadZoningApplied: true,
  },
};
