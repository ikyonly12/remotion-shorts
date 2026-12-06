// Mau Uduk Gak — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (154 words, retimed total 1938f = 64.6 s @ 30fps;
// 2.39 w/s; shot starts are round(word.s * 30), split lines cut at the
// phrase boundary — see story.ts header).
//
// kampung_lapangan_voli (SitePlan v2, seed 895164, tag mau-uduk-gak-e10,
// fingerprint computed by qa_floor_plan) x bright_afternoon: warung nasi
// uduk di tikungan jalan kampung yang menikung — layout "bend" (bendDir
// left), hero lot LEFT z=-11 (front faces EAST toward the street),
// staging north, vista house x=-8 z=-32 (off-centre), light pair warm
// "lampu sorot lapangan" / cool "cahaya bulan di lapangan" — the cool
// label's literal meaning (moonlight) is overridden by the brief: the
// episode is BRIGHT AFTERNOON (siang cerah, parent brief wins over the
// breakdown.md "pagi" wording), so the cool source is built as a BRIGHT
// SKY GLOW (cool daylight fill from the open sky), NOT moonlight; the
// object is still named light_cool_* so the gate finds it.
// Far field theme "kampung", landmarks menara_air / tower_bts / kelapa.
//
// GEOMETRY (measured headlessly, seed 895164 — see SITE_PLAN.md):
// Hero lot (warung) centre [-5.7, 0, -11], rotY +PI/2 (front faces EAST),
// terrace x -7.8..-3.6, z -14.1..-7.9, curb [-3.0, 0, -11].
// Main leg road x -3.3..3.3, z -27..6.4; carriageway |x| <= 2.35.
// Side leg road x -17.8..-1.5, z 3.1..9.6, centre z ~6.35, bendAt ~6.4.
// Vista house (-8, 0, -32). Lapangan east edge group x 3.7..15.1,
// z -26.4..5.4.
// Bend-corner houses (residual quirk): child9 pos (-4.5, 1.4), body
// x -9.7..-4.5, z -0.8..3.7; child13 pos (-3.2, 1.9), body x -6.1..-0.2,
// z -3.2..1.9, 2 storeys, 7.9 m tall. They OVERLAP in plan
// (x -6.1..-4.5, z -0.8..1.9) — two adjoining houses sharing a wall;
// child9's windows on that stretch are buried inside child13. NEVER
// frame a tight shot of the merge line (-4.5, z -0.8..1.9). The warung
// is CLEAR and the main road stays passable east of child13 (2.45 m
// clear lane) — warung segment and bend segment are ONE continuous space.
// Utility poles at x ~-2.8, z -21.6 / -7.6, height 6.4; bend-mouth pole
// at (-4.0, 3.6); cables x=-2.8, z -21.6..-7.6, y 4.6..5.9.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// ks_kampung_lapangan_voli_95164 (SitePlan v2): 4.7 m alley (|x| <= 2.35),
// bend 54 m, edgeLeft houses, edgeRight lapangan, hero lot left terrace
// x -7.8..-3.6, z -14.1..-7.9, lot centre [-5.7, 0, -11] (rotY +PI/2:
// front faces EAST), vista house (-8, 0, -32).
// Confessional speakers stand on the CUSTOMER side (east of the warung,
// on the road's east edge x=-3.3), never behind the 1.08 m counter —
// body rays through the counter are an occlusion fail. Pak RT's S1
// position [-5.6, 0, -10.5] is BEHIND the counter (blurred, on
// speakerphone) — the only behind-counter staging, and S1 is a macro on
// the phone, not on him.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [-3.3, 0, -11];
export const PAK_RT_COUNTER: V3 = [-6.5, 0, -10.5]; // S1 only: inside the warung, 1.65 m west of the phone — OFF-FRAME, voice-only (speakerphone). The old (-5.6, -10.5) put him centred behind the phone with his waist (y=0.9) hidden by the 1.08 m counter (O2 [HERO_OCCLUSION] S1 f0..f59); the lip call is kept so the blueprint gate sees the speaker staged.
export const BU_SITI_BASE: V3 = [-3.3, 0, -9.6];
export const PAK_UDIN_BASE: V3 = [-3.3, 0, -12.4];
export const WARUNG_POS: V3 = [-5.7, 0, -11];
export const HP_DOCK_POS: V3 = [-4.85, 1.15, -10.2]; // phone propped on warung counter east edge (S1 macro)
// G9 macro clearance: HP dock is 1.74 m from PAK_RT_BASE, 1.66 m from
// BU_SITI_BASE, 2.83 m from PAK_UDIN_BASE — all >= 0.5 m, safe.
export const SPANDUK_POS: V3 = [-4.26, 2.34, -11]; // warung sign (builder local (0, 2.34, 1.44) + rotY +PI/2)
export const MOTOR_SITI_HOME: V3 = [1.0, 0, 2.5]; // Bu Siti's parked motor (S4/S6), east side, kickstand down
// Bu Siti's S10 start: she walks the bike east to the clear lane (x=2.7)
// off-screen during S9, then rides north past b6 (body x -3.81..2.17).
export const BU_SITI_S10_START: V3 = [2.7, 0, 2.5];
// Pangkalan motor (parked motor row, west road shoulder x=-2.6, z -6..2).
export const MOTOR_ROW_POS: V3[] = [
  [-2.6, 0, -6],
  [-2.6, 0, -4],
  [-2.6, 0, -2],
  [-2.6, 0, 0],
  [-2.6, 0, 2],
];
// S12 over-shoulder anchor (crowd villager, back to camera, CLOSED mouth)
// + Pak Udin mid-ground (speaks L10 pt2) — BOTH ON THE SIDE LEG, south of
// the riders' lane (z 5.0..7.0). The old anchor (-3.3, -3) stood behind b6's
// east wall (house body x -3.81..2.17, z -2.40..1.88) — the S12 camera sat
// 0.03 m from that wall and Pak Udin was hidden 5/5 rays (O2).
// FIX 2026-12-06 (S12 hero_visible f856): the anchor at (-7.5, 8.0) sat
// almost exactly ON the camera->Udin sightline (centre separation 0.7 deg
// vs 8.4 deg needed for two ~0.55 m toon heads) — Udin's mouth+chin were
// covered in ALL S12 stills. Moving the anchor alone CANNOT fix it: the
// portrait half-FOV is only 11.4 deg, Udin sits at +6.5 deg, so the anchor
// can move at most ~4.5 deg away from him (still overlapping). Udin
// therefore steps 1.2 m east of his parked bike to (-6.8, 6.8) (angle
// -4.4 deg, face fully in frame) — centre separation 11.4 deg, clear with
// 2.7 deg margin. Camera + anchor UNCHANGED.
export const S12_ANCHOR_POS: V3 = [-7.5, 0, 8.0];
export const PAK_UDIN_S12_POS: V3 = [-6.8, 0, 6.8];
// S11 crowd: 7 riders on the side leg (z 5.0..7.6) + 2 down the main leg.
// Pak Udin rides the WEST lane (x=-8) so his sightline from the S11
// high camera clears the bend-mouth pole at (-4.0, 3.6) by ~1.1 m.
export const CROWD_SIDE_LEG_POS: V3[] = [
  [-8, 0, 6.5], // Pak Udin (anchor rider, west lane)
  [-6, 0, 5.2],
  [-4, 0, 7.0],
  [-10, 0, 5.5],
  [-12, 0, 6.8],
  [-14, 0, 5.8],
  [-2, 0, 6.0],
];
export const CROWD_MAIN_LEG_POS: V3[] = [
  [1.5, 0, -2],
  [-1.5, 0, 0.5],
];
// Teras RT set (S19-S20 callback "Besoknya", next morning, separate set
// at z=80 — mutually exclusive visibility with the street).
export const TERAS_RT_POS: V3 = [0, 0, 80.5];
export const TERAS_RT_TABLE_POS: V3 = [0.9, 0, 79.6]; // terrace table (HP macro S19)
export const HP_TERAS_POS: V3 = [0.9, 1.05, 79.6]; // phone on the terrace table
// CC0 dressing positions (declared in breakdown; world.ts places them literally).
export const LAMP_POS: V3 = [3.4, 0, 1.5]; // street lamp, east road edge near the bend mouth
export const TRASH_POS: V3 = [-6.8, 0, -8.2]; // trash can, warung lot south-east corner
export const ANTHURIUM_POS: V3 = [-7.6, 0, -13.8]; // potted plant, warung lot north-west corner
export const FERN_WARUNG_POS: V3 = [-7.6, 0, -8.6]; // fern, warung lot south-west corner
export const ANTHURIUM_TERAS_POS: V3 = [-1.2, 0, 83.0]; // terrace pot flanking Pak RT against the house front (2.77 m from the house centre — clear of the 2.0 m house radius; was [-3.2, 0, 78.6], out of frame in every S19/S20 still)
export const FERN_TERAS_POS: V3 = [1.2, 0, 83.0]; // terrace pot flanking Pak RT against the house front, below window1 (was [3.2, 0, 78.6], out of frame in every S19/S20 still)
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.35, 140];

export const LOCATIONS: LocationBible[] = [
  {
    // ONE exterior location for the whole street (L090): the warung lot,
    // the road, the bend and the lapangan edge are adjacent areas of a
    // single kampung_lapangan_voli street, not two distinct settings.
    // story.ts stages it as two scenes (street_bend + warung_front) —
    // same location, different camera staging.
    id: "street_bend",
    name: "Warung Nasi Uduk di Tikungan — Kampung Lapangan Voli, Siang Cerah",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "13:00",
    surfaces: [
      { id: "jalan_utama", kind: "ground", topY: 0, xMin: -3.3, xMax: 3.3, zMin: -27, zMax: 6.4 },
      { id: "jalan_tikungan", kind: "ground", topY: 0, xMin: -17.8, xMax: -1.5, zMin: 3.1, zMax: 9.6 },
      { id: "tanah_barat", kind: "ground", topY: 0, xMin: -13, xMax: -3.3, zMin: -29, zMax: 8.4 },
      { id: "tanah_timur", kind: "ground", topY: 0, xMin: 3.3, xMax: 13, zMin: -29, zMax: 8.4 },
      { id: "tanah_tikungan_selatan", kind: "ground", topY: 0, xMin: -19.8, xMax: 0.5, zMin: -6.6, zMax: 3.1 },
      { id: "tanah_tikungan_utara", kind: "ground", topY: 0, xMin: -19.8, xMax: 0.5, zMin: 9.6, zMax: 19.4 },
      { id: "lot_warung", kind: "terrace", topY: 0, xMin: -7.8, xMax: -3.6, zMin: -14.1, zMax: -7.9 },
    ],
    heroProps: [
      // Spanduk "WARUNG NASI UDUK — BUKA 05.30" is part of the warung
      // builder (createJavaneseWarungSaung sign, world pos SPANDUK_POS) —
      // not a separate bible prop (its 2.55 m width would false-trip the
      // deck-overhang + clearance checks as a ground circle).
      // HP Pak RT (HP_DOCK_POS) is a macro prop on the counter, and the
      // pangkalan motor row (MOTOR_ROW_POS) is vehicle staging — both are
      // consts, not bible props (harbolnas pattern: crowd + HP consts).
      { id: "warung_nasi_uduk", role: "hero", kind: "shop", x: WARUNG_POS[0], y: 0, z: WARUNG_POS[2], radius: 1.4, height: 4.7, explicitColor: "#7a4a34" },
      { id: "tiang_voli_net", role: "hero", kind: "sport", x: 9.4, y: 0, z: -10.5, radius: 0.5, height: 2.4, explicitColor: "#4a6e8a" },
    ],
    ambientProps: [
      { id: "bangku_penonton_papan", role: "ambient", kind: "bench", x: 4.5, y: 0, z: 7.4, radius: 0.9, height: 0.8, explicitColor: "#8a6a45" },
      { id: "umbul_umbul_lomba", role: "ambient", kind: "decoration", x: 5.0, y: 0, z: -18, radius: 0.3, height: 2.6, explicitColor: "#d4a017" },
      { id: "lampu_jalan_tikungan", role: "ambient", kind: "street_lamp", x: LAMP_POS[0], y: 0, z: LAMP_POS[2], radius: 0.18, height: 3.4, explicitColor: "#3a4048" },
      { id: "tong_sampah_warung", role: "ambient", kind: "trash_can", x: TRASH_POS[0], y: 0, z: TRASH_POS[2], radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "pot_anthurium_warung", role: "ambient", kind: "potted_plant", x: ANTHURIUM_POS[0], y: 0, z: ANTHURIUM_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_fern_warung", role: "ambient", kind: "potted_plant", x: FERN_WARUNG_POS[0], y: 0, z: FERN_WARUNG_POS[2], radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "aspal_tikungan", albedoHex: "#696761", roughness: 0.86 },
      { id: "kayu_warung", albedoHex: "#7a5838", roughness: 0.88 },
      { id: "plaster_lapangan", albedoHex: "#c8b89a", roughness: 0.85 },
      { id: "terpal_oranye", albedoHex: "#c96a2e", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "child9/child13 merge line (-4.5, z -0.8..1.9): two adjoining houses sharing a wall, child9's windows buried inside child13 — NEVER frame a tight shot of the merge line",
      "child13's east face (x ~-0.1, z -3.2..1.9, 7.9 m tall) narrows the main road to a 2.45 m clear lane — S2/S10 motor paths stay on the east side (x=+1.0); S11 push-in runs at x >= 1.0 to keep >= 1.3 m clearance from that face",
      "Utility poles at x ~-2.8, z -21.6 / -7.6 (6.4 m) and bend-mouth pole at (-4.0, 3.6) — sightline hazards for west-side cameras; S11 anchor rider (Pak Udin) rides the west lane x=-8 so his ray clears the bend-mouth pole by ~1.1 m",
      "Warung + pangkalan stand on the reserved left lot terrace (x -7.8..-3.6, z -14.1..-7.9) and the west road shoulder (x=-2.6), never blocking the 4.7 m carriageway",
      "Confessional speakers stand on the warung's CUSTOMER side (east of the bench, x=-3.3), never behind the 1.08 m counter — body rays through the counter are an occlusion fail (S1 is the only behind-counter staging: Pak RT blurred, macro on the phone)",
      "S7 camera (2.0, 1.7, 9.0) sits at the bend mouth on the road corner, looking WEST into the side leg — it films the bend and is the cross-axis shot; Pak Udin pushes east toward it and passes 2.7 m south of it, never through it",
      "S2/S10 motor paths run the east side (x=+1.0) past child13's east face — 2.45 m clear lane; the S2 tracking camera runs at x=3.2 (road east edge), clear of the lapangan group (x >= 3.7)",
      "S12 over-shoulder: anchor villager at (-7.5, 8.0), Pak Udin at (-6.8, 6.8) (FIX 2026-12-06: was (-6, 7.5), on the camera->anchor sightline — mouth+chin covered in all S12 stills); camera (-11, 2.3, 9.0) gives distBack 3.7 m, height 2.3 m (G4)",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.35 }],
  },
  {
    id: "cutaway_lab",
    name: "Cutaway 3D — Lab Suara: Mondegreen & Phonemic Restoration",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "rig_lab_suara", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#4a3423" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "chamber_teak", albedoHex: "#4a3423", roughness: 0.78 },
      { id: "papan_biru_malam", albedoHex: "#1a2a4a", roughness: 0.9 },
      { id: "lampu_hangat", albedoHex: "#ffb35c", roughness: 0.6 },
    ],
    hazardWatchlist: [
      "Backdrop REQUIRED (never void) — blue-night gradient panel + warm hanging lamp behind the table; [EDU_VOID_BACKDROP] fails without it",
      "Max 2 big labels per block, each >= 0.5 m wide, fontSize >= 40, away from the subtitle band (bottom 25%) and frame edges: S14 'MONDEGREEN', S16 'OTAK MENAMBAL SUARA HILANG', S18 bar captions",
      "Mechanism MUST visibly move — S14 sound-wave rings travel horn -> cards and the wrong card lights up; S16 a 2D hand places the 'U' tile into the ribbon gap; S18 bars change height between frames; [EDU_MECHANISM_STATIC] fails on a frozen rig",
      "Slice framing: look at the rig centre ~1.5 m, radius ~5.0, fov 48-50 — never fit the whole rig (L043)",
      "No brain, no belt text, no Diderot rig — this is a NEW Lab Suara rig (createLabSuaraRig), wooden warung table in a warm dark room",
    ],
  },
  {
    id: "teras_rt",
    name: "Teras Rumah Pak RT — Besoknya (Pagi Cerah)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 80] },
    worldClockTime: "08:00",
    surfaces: [
      { id: "lantai_teras", kind: "terrace", topY: 0, xMin: -4, xMax: 4, zMin: 77, zMax: 84 },
      { id: "tanah_teras", kind: "ground", topY: 0, xMin: -8, xMax: 8, zMin: 76, zMax: 86 },
    ],
    heroProps: [
      // HP on the terrace table (HP_TERAS_POS) is a macro prop ON the
      // table — a const, not a bible prop (same on-top pattern as the
      // warung counter phone).
      { id: "teras_rumah_rt", role: "hero", kind: "house", x: TERAS_RT_POS[0], y: 0, z: TERAS_RT_POS[2], radius: 2.0, height: 3.2, explicitColor: "#8a6a45" },
    ],
    ambientProps: [
      // Meja + kursi teras are staging consts (TERAS_RT_TABLE_POS) — the
      // table stands ON the terrace house footprint by design, so it is
      // not a bible prop (would false-trip the clearance check).
      { id: "pot_anthurium_teras", role: "ambient", kind: "potted_plant", x: ANTHURIUM_TERAS_POS[0], y: 0, z: ANTHURIUM_TERAS_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_fern_teras", role: "ambient", kind: "potted_plant", x: FERN_TERAS_POS[0], y: 0, z: FERN_TERAS_POS[2], radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "kayu_teras", albedoHex: "#6a4a2e", roughness: 0.88 },
      { id: "plaster_teras", albedoHex: "#d8c9a8", roughness: 0.85 },
      { id: "daun_hijau", albedoHex: "#4d6646", roughness: 0.82 },
    ],
    hazardCorridors: [{ id: "jalan_depan_teras", axis: "z", centerCoord: 76.5, halfWidth: 1.0 }],
    hazardWatchlist: [
      "Teras set is a SEPARATE small set at z=80 (own coordinates + mutually exclusive .visible group with the street) — never co-visible with the street (L090)",
      "S19 is a timeJump (Besoknya) — macro HP on the terrace table, then dolly-out to a WIDE terrace reveal (HP + table + east pot + windows + wall + eave + Pak RT in frame); S20 is his medium shot on the terrace; the HP is >= 0.5 m from Pak RT's base (G9)",
      "Terrace light is morning (08:00, fresh angle) — distinct from the main midday street light, same bright daylight family",
    ],
  },
];

// Bright-afternoon moods (never dawn/dusk): midday + clear + warm source.
// The warm source is the field floodlight ("lampu sorot lapangan") + the
// warung bulb; the cool source is the bright-sky glow ("cahaya bulan" label
// overridden by the brief — see header).
const MIDDAY_WARM = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const MIDDAY_TENSE = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "tense" as const, hasWarmSource: true };
const MORNING_WARM = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Telepon 'Mau Uduk Nggak?'", locationId: "street_bend", mood: MIDDAY_TENSE,
    camera: { pos: [3.2, 1.6, -12], look: [1.0, 1.3, -14], fov: 44, roll: 0 },
    beatIntent: "Hook cold dialogue: macro layar HP 'MAU UDUK NGGAK?' (S1, Pak RT blurred behind the counter, on speakerphone), cut to Bu Siti riding toward camera (S2, followTrack): 'Enggak, kan bawa motor!' — beat camera is the S2 followTrack start, Bu Siti is the on-camera speaker",
    speakingActor: { id: "bu_siti", pos: [1.0, 0, -14], isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "telepon_uduk", bu_siti: "tolak_dijemput" },
  },
  {
    id: 2, label: "Salah Dengar 1 — Duduk", locationId: "street_bend", mood: MIDDAY_WARM,
    camera: { pos: [-0.6, 1.55, -11], look: [-3.3, 1.45, -11], fov: 42, roll: 0 },
    beatIntent: "Pak RT confessional: 'Bukan dijemput, Bu! Uduk!' — Bu Siti stopped at the bend edge: 'Duduk? Saya kan sudah duduk, di motor!'",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "jelas_bukan_dijemput", bu_siti: "salah_duduk" },
  },
  {
    id: 3, label: "Salah Dengar 2 — Wudhu", locationId: "street_bend", mood: MIDDAY_WARM,
    camera: { pos: [-0.6, 1.5, -13.5], look: [-3.3, 1.45, -11], fov: 42, roll: 0 },
    beatIntent: "Pak RT confessional with the daun-wrapped nasi uduk bundle: 'Bukan duduk! Uduk, yang dibungkus daun, pakai sambal!' — Bu Siti MCU low angle from the SOUTH (camera south of the bike, mirror at the frame edge — a north camera looks through b6's south wall): 'Wudhu? Saya sudah wudhu dari tadi, Pak!'",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "jelas_daun_sambal", bu_siti: "salah_wudhu" },
  },
  {
    id: 4, label: "Pak Udin Ikut — 'Helm Saya Mana?'", locationId: "street_bend", mood: MIDDAY_TENSE,
    camera: { pos: [-0.6, 1.55, -9.8], look: [-3.3, 1.45, -12.4], fov: 42, roll: 0 },
    beatIntent: "Pak Udin enters from the side leg pushing his motor east toward the bend-mouth camera (S7, followTrack): 'Loh, ada yang mau dijemput? Saya ikut, saya bawa motor!' — then confessional (S8, camera from the north-east): 'Helm saya mana?' — Pak RT Dutch tilt 8 deg (S9): 'Bukan dijemput! Saya cuma nawarin nasi uduk!' — beat camera is the S8 confessional",
    speakingActor: { id: "pak_udin", pos: PAK_UDIN_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_udin: "ikut_dijemput", pak_rt: "bantah_dijemput" },
  },
  {
    id: 5, label: "Bu Siti ke Warung", locationId: "street_bend", mood: MIDDAY_WARM,
    camera: { pos: [2.7, 1.7, 5.8], look: [2.7, 1.15, 2.85], fov: 44, roll: 0 },
    beatIntent: "Bu Siti rides away north (bodyBack, rear-track camera south of her) up the EAST LANE (x=2.7) past b6's body, then turns NW to the curb and parks facing north — 'Ya sudah, saya ke warung. Nanti saya duduk di sana, sekalian wudhu.' — beat camera is the S10 rear track at u=0",
    speakingActor: { id: "bu_siti", pos: BU_SITI_S10_START, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_siti: "ke_warung" },
  },
  {
    id: 6, label: "Sekampung Datang — Semua Bawa Motor", locationId: "street_bend", mood: MIDDAY_TENSE,
    camera: { pos: [-11, 2.3, 9.0], look: [-4, 1.2, 6.0], fov: 40, roll: 0 },
    beatIntent: "WIDE BEND, high camera north pushing in south (S11, parallaxReveal, east-shifted high path): 5-7 warga on motors from the side leg + 2 down the main leg converge on the junction — 'Lima menit kemudian, sekampung datang. Semua bawa motor, semua mau dijemput!' — then over-shoulder crowd ON THE SIDE LEG (S12, west->east, anchor south edge) + rack focus crowd -> Pak RT face (S13): 'Saya cuma mau beli nasi uduk. Sekarang saya harus antar jemput sekampung.' — beat camera is the S12 over-shoulder (Pak Udin at (-6.8, 6.8), 1.4 m from the anchor, 4.8 m from camera — FIX 2026-12-06, was (-6, 7.5) on the camera->anchor sightline)",
    speakingActor: { id: "pak_udin", pos: PAK_UDIN_S12_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_udin: "lapor_sekampung", pak_rt: "pasrah_antar_jemput" },
  },
  {
    id: 7, label: "Edukasi 1 — Mondegreen", locationId: "cutaway_lab", mood: CUTAWAY_MOOD,
    camera: { pos: [-3.55, 1.7, 144.6], look: [-0.95, 1.4, 140], fov: 48, roll: 0 },
    beatIntent: "Cutaway LAB SUARA block 1: 3 giant word cards UDUK/DUDUK/WUDHU on the table, sound-wave rings travel from the old telephone horn to the cards, the DUDUK card lights up (wrong) — Pak Udin VO: 'Namanya mondegreen. Kuping dengar samar, otak menebak kata yang paling familiar.'",
    requiredInFrameProps: ["rig_lab_suara"],
    xfade: 0,
    characterStates: { pak_udin: "jelas_mondegreen" },
  },
  {
    id: 8, label: "Edukasi 2 — Otak Menambal Suara", locationId: "cutaway_lab", mood: CUTAWAY_MOOD,
    camera: { pos: [-2.3, 1.6, 144.2], look: [0.3, 1.3, 140], fov: 48, roll: 0 },
    beatIntent: "Cutaway LAB SUARA block 2: wave ribbon with ONE gap (missing phoneme); a 2D hand places the letter tile 'U' into the gap — 'Sylvia Wright menamainya tahun sembilan belas lima empat. Itu phonemic restoration, otak menambal suara yang hilang.' — then MCU Bu Siti realization at the warung.",
    requiredInFrameProps: ["rig_lab_suara"],
    xfade: 0,
    characterStates: { pak_udin: "jelas_restorasi", bu_siti: "sadar" },
  },
  {
    id: 9, label: "Edukasi 3 — Warren 1970", locationId: "cutaway_lab", mood: CUTAWAY_MOOD,
    camera: { pos: [-2.2, 1.6, 145.2], look: [0.9, 1.25, 140], fov: 48, roll: 0 },
    beatIntent: "Cutaway LAB SUARA block 3: bar graph 'YANG DIUCAPKAN: UDUK' (short) vs 'YANG DIDENGAR: DUDUK' (2x taller), bars change height between frames, caption 'Warren 1970 - Science 167:392-393' — 'Warren membuktikannya tahun sembilan belas tujuh puluh.'",
    requiredInFrameProps: ["rig_lab_suara"],
    xfade: 0,
    characterStates: { pak_udin: "jelas_warren" },
  },
  {
    id: 10, label: "Callback — Besoknya, U-D-U-K!", locationId: "teras_rt", mood: MORNING_WARM,
    camera: { pos: [0, 1.55, 76.3], look: [0, 1.45, 80.5], fov: 40, roll: 0 },
    beatIntent: "TimeJump (Besoknya): macro HP on the terrace table, dolly-out to a wide terrace reveal (table + pot + windows + wall + eave + Pak RT), then medium shot of Pak RT on the terrace — 'Besoknya, saya telepon lagi. Sambil mengeja: U, D, U, K!'",
    speakingActor: { id: "pak_rt", pos: TERAS_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "telepon_eja" },
  },
  {
    id: 11, label: "Button + CTA — Oh, Uduk!", locationId: "street_bend", mood: MIDDAY_WARM,
    camera: { pos: [-1.2, 1.5, -6.8], look: [-3.3, 1.35, -9.6], fov: 34, roll: 0 },
    beatIntent: "crashZoom on Bu Siti: 'Oh, uduk! Dari tadi kek!' — then Pak RT deadpan + CTA, pull-back to wide warung + bend, last frame = whole warung, NO fade: 'Coba telepon tetanggamu sekarang. Tanya: mau uduk nggak? Rekam jawabannya, kirim ke saya.'",
    speakingActor: { id: "bu_siti", pos: BU_SITI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_siti: "oh_uduk", pak_rt: "cta_telepon" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Mau Uduk Gak (Mondegreen)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "telepon_uduk", toState: "jelas_bukan_dijemput", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "jelas_bukan_dijemput", toState: "jelas_daun_sambal", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "jelas_daun_sambal", toState: "bantah_dijemput", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "bantah_dijemput", toState: "pasrah_antar_jemput", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "pasrah_antar_jemput", toState: "telepon_eja", triggerBeatId: 10 },
    { actorId: "pak_rt", fromState: "telepon_eja", toState: "cta_telepon", triggerBeatId: 11 },
    { actorId: "bu_siti", fromState: "tolak_dijemput", toState: "salah_duduk", triggerBeatId: 2 },
    { actorId: "bu_siti", fromState: "salah_duduk", toState: "salah_wudhu", triggerBeatId: 3 },
    { actorId: "bu_siti", fromState: "salah_wudhu", toState: "ke_warung", triggerBeatId: 5 },
    { actorId: "bu_siti", fromState: "ke_warung", toState: "sadar", triggerBeatId: 8 },
    { actorId: "bu_siti", fromState: "sadar", toState: "oh_uduk", triggerBeatId: 11 },
    { actorId: "pak_udin", fromState: "ikut_dijemput", toState: "lapor_sekampung", triggerBeatId: 6 },
    { actorId: "pak_udin", fromState: "lapor_sekampung", toState: "jelas_mondegreen", triggerBeatId: 7 },
    { actorId: "pak_udin", fromState: "jelas_mondegreen", toState: "jelas_restorasi", triggerBeatId: 8 },
    { actorId: "pak_udin", fromState: "jelas_restorasi", toState: "jelas_warren", triggerBeatId: 9 },
  ],
  propTimelines: [
    { propId: "warung_nasi_uduk", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "hp_pak_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "spanduk_uduk", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pangkalan_motor", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "rig_lab_suara", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "teras_rumah_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "ks_kampung_lapangan_voli_95164", // SitePlan v2 (seed 895164, tag mau-uduk-gak-e10)
    villageArchetype: "ks_kampung_lapangan_voli_95164",
    primaryTimeMood: "bright_afternoon",
    contextualStructures: [
      "ks_kampung_lapangan_voli_95164 BEND street (4.7 m alley, 54 m; bendDir left; edges houses|lapangan; hero lot LEFT z -11, staging north, vista house x -8 z -32; SitePlan v2 seed 895164)",
      "Warung nasi uduk on the reserved left lot (Javanese saung warung + spanduk_warung banner 'WARUNG NASI UDUK — BUKA 05.30' + bench + kerupuk jars + display case pisang goreng/bakwan + daun-wrapped nasi uduk bundle)",
      "Pangkalan motor on the west road shoulder (5 parked motors, x=-2.6, z -6..2) + Bu Siti's motor riding the east side (x=+1.0)",
      "Signature set pieces: bangku_penonton_papan (wooden bench, south end of the lapangan by the bend mouth, faces the road), umbul_umbul_lomba (race pennant flags along the lapangan), tiang_voli_net_lapangan (volleyball net + posts on the lapangan)",
      "Bend-corner houses child9/child13 share a wall (merge line -4.5, z -0.8..1.9 — never frame tight); main road passable east of child13 (2.45 m clear lane)",
      "3D Lab Suara Cutaway Chamber 'LAB SUARA' (wooden warung table in a warm dark room: 3 word cards UDUK/DUDUK/WUDHU + travelling sound-wave rings + telephone horn, wave ribbon with a missing-phoneme gap + 'U' tile, bar graph UDUK vs DUDUK + 'Warren 1970 · Science 167:392–393', blue-night backdrop panel + warm hanging lamp)",
      "Teras Rumah Pak RT set at z=80 (separate small set, next morning, own morning light) — callback 'Besoknya' with the HP macro on the terrace table",
      "Bright-afternoon light: warm field floodlight ('lampu sorot lapangan', visible pole + fixture) vs cool bright-sky glow (rolled label 'cahaya bulan di lapangan' overridden by the brief — no moonlight, no fog); far field kampung with menara_air / tower_bts / kelapa silhouettes",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
    ],
    newAssetsAdded: [
      "createLabSuaraRig (in-world bespoke rig: 3 word cards + travelling sound-wave rings + telephone horn + wave ribbon with gap + 'U' tile + bar graph + blue-night backdrop + warm hanging lamp, L152-L156 pattern)",
      "HP macro props (phone on the warung counter 'MAU UDUK NGGAK?' + phone on the terrace table, S1/S19)",
      "Spanduk 'WARUNG NASI UDUK — BUKA 05.30' + daun-wrapped nasi uduk bundle (hero props with real readable content)",
      "Pangkalan motor row (5 motorbike rigs, west shoulder) + crowd rider motors (S11/S12)",
      "Teras Rumah Pak RT set (terrace + table + chair + pots, z=80)",
    ],
    surpriseDevices: ["creative_world_cutaway", "macro_prop_insert_closeup", "cross_axis_bend_reveal", "phone_call_mishearing_escalation"],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "poster_kertas"],
    roadZoningApplied: true,
  },
};
