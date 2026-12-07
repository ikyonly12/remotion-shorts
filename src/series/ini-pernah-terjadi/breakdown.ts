// Ini Pernah Terjadi (Deja Vu) — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (150 words, retimed total 1959f = 65.3 s @ 30fps;
// 2.32 w/s; shot starts are round(word.s * 30), split lines cut at the
// phrase boundary — see story.ts header). OPSI A 2026-12-07: TOTAL
// 1926 -> 1959f (3 lines re-voiced, Bu Siti -> Mbak Rini).
//
// perumahan_klaster_tua (SitePlan v2, seed 893837, tag ini-pernah-terjadi,
// fingerprint computed by qa_floor_plan) x morning_mist -> late morning:
// warung kopi di lot kanan jalan klaster lurus pagi hari — layout
// "straight", hero lot RIGHT z=-9.5 (front faces WEST toward the street),
// staging north, vista house x=-8 z=-29 (off-centre), light pair warm
// "lampu teras kuning" / cool "langit senja ungu" — the cool label's
// literal meaning (dusk purple) is overridden by the brief: the episode
// is MORNING, so the cool source is built as a BRIGHT MORNING SKY GLOW
// (cool daylight fill from the open sky), NOT dusk, NOT moonlight; the
// object is still named light_cool_* so the gate finds it.
// Far field theme "kampung", landmarks menara_air / tower_bts / baliho.
//
// GEOMETRY (from SITE_PLAN.md — SitePlan v2 roll, NOT measured from a
// built street yet; the world worker MUST verify every base against the
// real `createVillageStreet` replay before stills):
// Hero lot (warung) x 2.4..8.6, z -12.6..-6.4, centre [5.5, 0, -9.5]
// (rotY -PI/2: front faces WEST), terrace x 2.4..8.6, z -12.6..-6.4,
// curb [2.4, 0, -9.5]. Main road x -2.4..2.4, z -24..24; carriageway
// |x| <= 2.4. Vista house (-8, 0, -29). Cluster gate (portal) at
// z=-20, posts at x=+-2.6 (clear of the carriageway), guard post
// [4.0, 0, -20], flag pole [3.5, 0, -18].
// Time: S1 late morning (midday, clear) -> S2-S14 early morning
// (morning, thin mist — the rewind) -> S15-S18 cutaway overlay
// (timeless, exempt) -> S19-S20 late morning again -> S21-S22
// TOMORROW morning (morning, clear). Both backward steps (S2, S21)
// carry timeJump: true in story.ts AND are said in the narration
// ("Tiga jam sebelumnya", "Besok pagi").
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// perumahan_klaster_tua (SitePlan v2): 4.8 m alley (|x| <= 2.4),
// straight 48 m, edgeLeft houses, edgeRight houses, hero lot right
// x 2.4..8.6, z -12.6..-6.4, lot centre [5.5, 0, -9.5] (rotY -PI/2:
// front faces WEST), vista house (-8, 0, -29).
// Speakers stand on the CUSTOMER side (west of the warung, on the road's
// east edge x=2.0), never behind the counter — body rays through the
// counter are an occlusion fail. Pak RT's S1 freeze is AT the door
// (hand on the door frame, x=2.4), not inside the warung.
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [2.0, 0, -9.5];
export const PAK_RT_STOP: V3 = [1.5, 0, -9.5]; // where the morning walk ends, 1.6 m west of the door
export const MBAK_RINI_BASE: V3 = [1.0, 0, -8.0]; // 1.0 m lateral from Pak RT — never on his camera axis (L045)
export const PAK_UDIN_BASE: V3 = [2.0, 0, -11.0];
// Gate zone (second location, OPSI A 2026-12-07): the dukun beat
// S12-S14 is staged at the cluster gate at the north end of the same
// rolled site. Pak RT [0.6, -17.4] and Pak Udin [1.9, -17.0] stand on
// the road clear of the portal posts (x=+-2.6) and the flag pole
// [4.8, -18]; the crowd gathers at the gate, west of the pos satpam.
// Pak RT stands 1.0 m SOUTH of the gate line (not at -18.4): the
// street's west utility pole [-2.82, -19.2] (createVillageStreet,
// poleZs -19.2/-5.2/8.8, poleSide -1) stands exactly on the S13
// camera's sightline at -18.4 — pre-viz pv_1153 proved the pole
// grazes his peci. At -17.4 the pole sits ~28° off the S13 look axis
// (out of the 9:16 frame) and the S12 two-shot tightens to 1.36 m sep
// (camera 4.80 m, speaker 4.65 m — under the 5.8 m cap).
export const PAK_RT_GATE: V3 = [0.6, 0, -17.4];
export const PAK_UDIN_GATE: V3 = [1.9, 0, -17.0];
export const CROWD_GATE_POS: V3[] = [
  [-0.9, 0, -19.4],
  [-1.7, 0, -18.2],
  [0.0, 0, -19.7],
  [1.4, 0, -19.2],
];
export const WARUNG_POS: V3 = [5.5, 0, -9.5];
export const SPANDUK_POS: V3 = [3.1, 2.34, -9.5]; // warung sign on the west face (facing the street)
export const MOTOR_RINI_HOME: V3 = [1.0, 0, -4]; // Mbak Rini's parked motor, east side, kickstand down
export const AYAM_POS: V3 = [4.5, 0, -7.0]; // chicken on the lot
export const KANDANG_POS: V3 = [6.5, 0, -6.8]; // coop, lot east side
export const KUCING_POS: V3 = [-1.5, 0, -14]; // the same cat, west road edge
export const LUBANG_POS: V3 = [0.5, 0, -16]; // pothole, road centre-east
export const GERBANG_POS: V3 = [0, 0, -20]; // cluster gate (portal) at the north end
export const POS_SATPAM_POS: V3 = [4.0, 0, -20]; // small guard post, east of the gate
export const TIANG_BENDERA_POS: V3 = [4.8, 0, -18]; // cluster flag pole — MOVED 2026-12-07 from [3.5, -18]: qa_breakdown [SILHOUETTE] — at 3.5 it merged with pos_satpam_kecil in the S2 wide (ndcDx=0.024 < 0.08); at 4.8 it sits at ndc ~0.92 in S2 (still in frame) with ndcDx ~0.22 vs the post. Stays on tanah_timur, clear of the carriageway.
// G9 macro clearance: no macro prop in this episode (no phone close-up;
// the closest macro is the S4 cat at [-1.5, 0, -14], 2.5 m from the walk
// path — a subject, not a macroInsertShot target).
// Crowd: 4-6 villagers gather on the road east side + lot edge.
export const CROWD_POS: V3[] = [
  [1.0, 0, -11.0],
  [1.5, 0, -7.5],
  [0.5, 0, -10.0],
  [2.0, 0, -7.0],
];
export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.35, 140];

export const LOCATIONS: LocationBible[] = [
  {
    // TWO exterior stagings on the ONE rolled street (L090): the warung
    // lot, the road, the gate and the cluster front are adjacent areas of
    // a single perumahan_klaster_tua street, not two distinct settings —
    // so there is ONE LocationBible here (a second bible would fail
    // [EXTERIOR_LOCATION_COLLAPSE] on overlapping XZ). story.ts stages
    // the gate zone as its own scene (pos_satpam, OPSI A 2026-12-07):
    // the dukun beat S12-S14 happens at the portal / pos satpam / flag
    // pole at the north end (z -17..-20), a distinct location with its
    // own staging, structures and camera grammar — mau-uduk-gak
    // precedent (3 scene labels inside one rolled site). The cold open,
    // the rewind, the trials and the twist happen on the street; the
    // dukun beat happens at the gate.
    id: "street_klaster",
    name: "Warung Kopi di Jalan Klaster — Perumahan Lama, Pagi",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -8] },
    worldClockTime: "07:30",
    surfaces: [
      { id: "jalan_utama", kind: "ground", topY: 0, xMin: -2.4, xMax: 2.4, zMin: -24, zMax: 24 },
      { id: "tanah_barat", kind: "ground", topY: 0, xMin: -13, xMax: -2.4, zMin: -24, zMax: 24 },
      { id: "tanah_timur", kind: "ground", topY: 0, xMin: 2.4, xMax: 13, zMin: -24, zMax: 24 },
      { id: "tanah_utara", kind: "ground", topY: 0, xMin: -13, xMax: 13, zMin: -29, zMax: -24 },
      { id: "lot_warung", kind: "terrace", topY: 0, xMin: 2.4, xMax: 8.6, zMin: -12.6, zMax: -6.4 },
    ],
    heroProps: [
      // Spanduk "WARUNG KOPI — BUKA 05.30" is part of the warung builder
      // (createJavaneseWarungSaung sign, world pos SPANDUK_POS) — not a
      // separate bible prop (its 2.55 m width would false-trip the
      // deck-overhang + clearance checks as a ground circle).
      // The chicken (AYAM_POS) is a moving animal with a story.ts
      // trajectory (ayamPosAt), like the motors in mau-uduk-gak — a const,
      // not a bible prop.
      { id: "warung_kopi_klaster", role: "hero", kind: "shop", x: WARUNG_POS[0], y: 0, z: WARUNG_POS[2], radius: 1.4, height: 4.7, explicitColor: "#7a4a34" },
      { id: "pos_satpam_kecil", role: "hero", kind: "guard_post", x: POS_SATPAM_POS[0], y: 0, z: POS_SATPAM_POS[2], radius: 0.8, height: 2.6, explicitColor: "#8a6a45" },
      { id: "tiang_bendera_klaster", role: "hero", kind: "flag_pole", x: TIANG_BENDERA_POS[0], y: 0, z: TIANG_BENDERA_POS[2], radius: 0.3, height: 5.0, explicitColor: "#d4a017" },
      // kind "barrier" (not "gate"): a road-spanning portal IS a barrier-class
      // structure — propContract exempts barrier/sign/vehicle from
      // [HAZARD_ZONE], and the precedent is gerbang_halaman (kind barrier)
      // in kampung-bentar-doang. The arch posts stand at x=+-2.6, OUTSIDE
      // the carriageway (|x| <= 2.4); the opening clears the 4.8 m road.
      // world.ts must still build a proper portal ARCH (SitePlan signature
      // portal_satpam_portal), not a generic barrier mesh.
      { id: "portal_satpam", role: "hero", kind: "barrier", x: GERBANG_POS[0], y: 0, z: GERBANG_POS[2], radius: 1.2, height: 3.2, explicitColor: "#3c677d" },
      { id: "kandang_ayam", role: "hero", kind: "coop", x: KANDANG_POS[0], y: 0, z: KANDANG_POS[2], radius: 0.9, height: 1.1, explicitColor: "#8a6a45" },
    ],
    ambientProps: [
      { id: "lampu_teras_warung", role: "ambient", kind: "street_lamp", x: 2.8, y: 0, z: -6.5, radius: 0.18, height: 2.6, explicitColor: "#3a4048" }, // [FIX R2 L-MUS-027] dulu [3.1,-7.5] — tepat di sightline S5/S19 (kepala lampu menutupi wajah Pak RT di semua still R1); kini di tepi selatan lot, 56° off-axis di S5, ~32° di S19, tetap in-frame kiri di S21.
      { id: "pot_anthurium_warung", role: "ambient", kind: "potted_plant", x: 3.4, y: 0, z: -12.2, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_fern_warung", role: "ambient", kind: "potted_plant", x: 3.4, y: 0, z: -6.8, radius: 0.2, height: 0.62, explicitColor: "#4d6646" },
      { id: "tong_sampah_warung", role: "ambient", kind: "trash_can", x: 7.6, y: 0, z: -12.0, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      // MOVED 2026-12-07 from [4.2, -11.5]: qa_breakdown [CLEARANCE] — at
      // 4.2 it overlapped the warung (2.39 < 2.52) AND the anthurium pot
      // (1.06 < 1.32); at [4.8, -12.2] it clears both (2.79 / 1.40) and
      // stays on the lot terrace, near the warung's north face.
      { id: "bangku_warung", role: "ambient", kind: "bench", x: 4.8, y: 0, z: -12.2, radius: 0.9, height: 0.8, explicitColor: "#8a6a45" },
      // [CUT Fase 2] kursi_plastik_warung [4.0, -8.0] REMOVED: it
      // overlapped the bench's south edge by 0.15 m and qa_prop_readability
      // proved it never reads in any still frame ([PROP_NEVER_VISIBLE],
      // best 0 px) — dead dressing no shot uses.
      { id: "jemuran_warga", role: "ambient", kind: "clothesline", x: -4.5, y: 0, z: -14, radius: 0.5, height: 1.8, explicitColor: "#d8c9a8" },
      { id: "pot_tanaman_pagar", role: "ambient", kind: "potted_plant", x: -3.2, y: 0, z: -6.0, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "aspal_klaster", albedoHex: "#8a8a86", roughness: 0.86 },
      { id: "kayu_warung", albedoHex: "#7a5838", roughness: 0.88 },
      { id: "plaster_klaster", albedoHex: "#d2e5ef", roughness: 0.85 },
      { id: "genteng_klaster", albedoHex: "#9e593d", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "Cluster gate (portal) at z=-20 spans the road — posts at x=+-2.6, OUTSIDE the carriageway (|x| <= 2.4); the opening clears the 4.8 m road. Never stage a camera or actor inside a post.",
      "Warung stands on the reserved right lot terrace (x 2.4..8.6, z -12.6..-6.4), never blocking the 4.8 m carriageway; speakers stand on the CUSTOMER side (road east edge x=2.0), never behind the 1.08 m counter.",
      "S9 trip: Pak RT stumbles at the lot curb [2.4, 0, -9.5] — the camera sits on the lot north edge (5.0, 1.4, -5.5), north of the warung (z -6.4), never inside the warung footprint.",
      "S10 camera (-0.5, 1.55, -6.0) stands on the road west side — clear of the warung, the bench (4.8, -12.2) and the crowd.",
      "S21 north camera (1.0, 1.8, -18) looks south down the whole street — the vista house (-8, 0, -29) is behind the camera; the gate portal (z=-20) is 2 m south of the camera, the lens looks UNDER it (portal height 3.2 m, camera 1.8 m).",
      "S12-S14 gate zone (OPSI A): Pak RT stands [0.6, 0, -17.4], Pak Udin [1.9, 0, -17.0], the crowd gathers at the gate (z -18.2..-19.7) — all clear of the portal posts (x=+-2.6) and the flag pole [4.8, -18]; the west utility pole [-2.82, -19.2] stands on the old S13 sightline (Pak RT at -18.4) — he stands 1.0 m south of it now (pre-viz pv_1153); the S13 camera [3.0, 1.05, -18.2] sits 0.7 m west of the fence line (x 3.70), clear of the pole and the pos satpam [4.0, -20]; the S12 two-shot camera [1.25, 1.24, -12.4] looks NORTH up the road — the warung (x 2.4..8.6) is out of the 9:16 frame, the portal board centred behind the speakers.",
      "Mbak Rini (S21/S22) stands at [1.0, 0, -8.0], 1.0 m lateral from Pak RT [2.0, 0, -9.5] — never on his camera axis (L045: a hero directly behind another on the axis is ~70% covered).",
      "The morning walk (S2-S4) stays on the road east side (x=1.0-1.5) — clear of the west plots, the pothole (0.5, -16) is stepped OVER, not through (the walk path passes 0.5 m east of it).",
    ],
    hazardCorridors: [{ id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.4 }],
  },
  {
    id: "cutaway_alarm",
    name: "Cutaway Overlay — Diorama Alarm Familiaritas: Deja Vu",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 14, center: CUTAWAY_ORIGIN },
    surfaces: [
      { id: "cutaway_floor", kind: "interior_floor", topY: 0, xMin: -8, xMax: 8, zMin: 132, zMax: 148 },
    ],
    heroProps: [
      { id: "rig_alarm_familiaritas", role: "hero", kind: "cutaway_rig", x: CUTAWAY_ORIGIN[0], y: 0, z: CUTAWAY_ORIGIN[2], radius: 1.6, height: 3.3, explicitColor: "#4a3423" },
    ],
    ambientProps: [],
    baseMaterialPalette: [
      { id: "panel_hijau_hangat", albedoHex: "#35523a", roughness: 0.9 },
      { id: "kayu_diorama", albedoHex: "#4a3423", roughness: 0.78 },
      { id: "lampu_hangat", albedoHex: "#ffb35c", roughness: 0.6 },
    ],
    hazardWatchlist: [
      "Backdrop REQUIRED (never void) — warm green gradient panel + warm hanging lamp behind the rig; [EDU_VOID_BACKDROP] fails without it",
      "Max 2 big labels per block, each >= 0.5 m wide, fontSize >= 40, away from the subtitle band (bottom 25%) and frame edges: S16 'ALARM FAMILIARITAS', S17 'INGATAN: KOSONG', S18 caption 'Mekanisme masih diperdebatkan'",
      "Mechanism MUST visibly move — S15 the bell starts swinging; S16 the bell RINGS + the FAMILIAR lamp lights green + the drawer slides open EMPTY; S17-S18 the drawer stays open, the bell stills; [EDU_MECHANISM_STATIC] fails on a frozen rig",
      "Slice framing: look at the rig centre ~1.5 m, radius ~5.0, fov 48-50 — never fit the whole rig (L043)",
      "No brain, no belt text, no Diderot rig, no plinth jati — this is a NEW Alarm Familiaritas rig (createAlarmFamiliaritasRig), wall bell + two lamps + sliding drawer on a warm green panel",
    ],
  },
];

// Morning moods: thin mist for the early-morning rewind, clear fresh
// daylight for late morning + tomorrow morning; the cutaway chamber is
// "indoor" with its own warm lamps.
const MORNING_MIST = { timeOfDay: "morning" as const, weather: "mist" as const, tone: "warm" as const, hasWarmSource: true };
const LATE_MORNING = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const MORNING_CLEAR = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, indoor: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Cold Open — Membeku di Pintu Warung", locationId: "street_klaster", mood: LATE_MORNING,
    camera: { pos: [-2.0, 1.55, -9.5], look: [2.0, 1.45, -9.5], fov: 44, roll: 0 }, // [FIX Fase 2] dulu [-1.2,1.55,-8.2] (barat-daya) — spanduk 57% in frame, terpotong mid-word ([BOARD_CLIPPED]); kamera kini di centreline spanduk (due west) jadi spanduk utuh di belakangnya. Lampu jalan CC0 digeser ke [3.1,-7.5] (pv_50: di [3.1,-10.0] lantern head menutupi "ARU" di WARUNG KOPI); [FIX R2 L-MUS-027] lampu kini [2.8,-6.5] (di [3.1,-7.5] menutupi wajah Pak RT di S5/S19).
    beatIntent: "Hook cold dialogue: Pak RT FROZEN at the warung door, hand on the frame — 'Ini... pernah terjadi.' No narrator, no explanation; the warung + spanduk behind him.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "beku_pintu" },
  },
  {
    id: 2, label: "Rewind — Rutinitas Pagi", locationId: "street_klaster", mood: MORNING_MIST,
    camera: { pos: [0, 1.8, 2.0], look: [0, 1.2, -14], fov: 50, roll: 0 },
    beatIntent: "Narrator VO 'Tiga jam sebelumnya...' — wide street in thin morning mist; Pak RT walks south from the cluster gate (portal + pos satpam + flag pole in frame); the same pothole + the same cat pass by.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "jalan_pagi" },
  },
  {
    id: 3, label: "Deja Vu — Berhenti di Tengah Langkah", locationId: "street_klaster", mood: MORNING_MIST,
    camera: { pos: [3.5, 1.55, -6.5], look: [1.5, 1.45, -9.5], fov: 42, roll: 0 },
    beatIntent: "Pak RT STOPS mid-step at the door: 'Tunggu. Ini... sudah pernah terjadi, kan?' — the walk ends exactly at PAK_RT_STOP, 1.6 m west of the door.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_STOP, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "berhenti_deja_vu" },
  },
  {
    id: 4, label: "Merasa Bisa Meramal", locationId: "street_klaster", mood: MORNING_MIST,
    camera: { pos: [0, 1.45, -7.5], look: [1.5, 1.45, -9.5], fov: 36, roll: 0 },
    beatIntent: "Tight CU: Pak RT's face LIGHTS UP — 'Pak RT merasa dia bisa melihat masa depan. Dia coba meramal.' (narrator VO) — he raises one finger, grin.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "yakin_meramal" },
  },
  {
    id: 5, label: "Ramalan 1 — Mbak Rini Bakal Jatuh", locationId: "street_klaster", mood: MORNING_MIST,
    camera: { pos: [2.0, 1.5, -5.0], look: [1.5, 1.45, -9.5], fov: 44, roll: 0 },
    beatIntent: "Pak RT POINTS north up the road: 'Mbak Rini bakal jatuh dari motor!' — then Mbak Rini rides south past the warung, steady, seated (ride_moto, headHeight 1.1): 'Mbak Rini tidak jatuh.' — then Pak RT TRIPS over the curb: 'Yang jatuh... Pak RT sendiri, kesandung trotoar depan warung.' — beat camera is the S7 MCU (the trip is the S9 cross-axis shot).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_STOP, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "jatuh_sendiri", mbak_rini: "naik_motor" },
  },
  {
    id: 6, label: "Ramalan 2 — Ayam Bakal Lepas", locationId: "street_klaster", mood: MORNING_MIST,
    camera: { pos: [0.5, 1.55, -6.0], look: [2.0, 1.45, -9.5], fov: 42, roll: 0 }, // [FIX Fase 2] dulu [-0.5,1.55,-6.0] — spanduk 9% in frame ([BOARD_CLIPPED] f805); 1 m ke timur, spanduk utuh keluar frame.
    beatIntent: "Pak RT (recovered, standing) POINTS south-east at the chicken on the lot: 'Ayam itu bakal lepas dari kandang!' — then the chicken waddles east into the coop by itself: 'Ayamnya masuk kandang sendiri, pelan-pelan, kayak pulang kerja.' — beat camera is the S10 MCU (the chicken is the S11 low shot).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "meramal_ayam" },
  },
  {
    id: 7, label: "Ayam Masuk Kandang Sendiri", locationId: "street_klaster", mood: MORNING_MIST,
    camera: { pos: [4.5, 0.9, -4.5], look: [5.5, 0.6, -6.9], fov: 44, roll: 0 },
    beatIntent: "Low close: the CHICKEN waddles east across the lot to the coop door (5.6, 0, -6.8), slow and deliberate — the second prediction fails backwards on screen. [FIX Fase 2: dulu ke (6.5, 0, -6.8) di DALAM kandang — look/edge rays masuk kotak kandang, occlusion gagal.]",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "gagal_lagi" },
  },
  {
    id: 8, label: "Sekampung Bilang Dukun", locationId: "street_klaster", mood: MORNING_MIST,
    camera: { pos: [1.25, 1.24, -12.4], look: [1.25, 1.18, -17.2], fov: 50, roll: 0 }, // [OPSI A 2026-12-07] dukun beat pindah ke GATE ZONE (scene pos_satpam): two-shot Pak Udin + Pak RT di portal, kamera dari selatan menengok utara; pos satpam + tiang bendera di luar frame 9:16. fov 50: di fov 44 speaker 6.09 m > cap 5.8 m [SPEAKER_FRAMING]; di fov 50 speaker 4.65 m. [FIX pre-viz pv_1153: Pak RT mundur 1 m ke -17.4 (tiang listrik barat [-2.82,-19.2] di sightline S13) — two-shot mengetat, kamera -12.4.]
    beatIntent: "At the cluster gate: Pak Udin spreads the rumor at the portal — 'Pak RT dukun! Ramal saya, Pak! Saya bakal kaya nggak?' — Pak RT beside him, the crowd gathering at the gate behind them; the portal board centred behind the speakers.",
    speakingActor: { id: "pak_udin", pos: PAK_UDIN_GATE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_udin: "ikut_dukun", pak_rt: "dikerumuni" },
  },
  {
    id: 9, label: "Ramalan 3 — Hujan Jam Sepuluh", locationId: "street_klaster", mood: MORNING_MIST,
    camera: { pos: [3.0, 1.05, -18.2], look: [0.6, 1.6, -17.4], fov: 44, roll: 0 }, // [OPSI A 2026-12-07] S13 low angle dari TIMUR menengok barat di gate zone (cross-axis vs S12); kamera 0.7 m barat garis pagar, bebas tiang bendera + pos satpam. [FIX pre-viz pv_1153: look ikut PAK_RT_GATE ke -17.4.]
    beatIntent: "At the gate, Pak RT declares at the SKY, both arms up, low angle from the east, bright clear sky behind him: 'Hujan bakal turun jam sepuluh!' — then the crowd looks up at a cloudless sky: 'Tidak ada hujan.' — beat camera is the S13 low angle.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_GATE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ramal_hujan" },
  },
  {
    id: 10, label: "Edukasi 1 — Alarm Familiaritas", locationId: "cutaway_alarm", mood: CUTAWAY_MOOD,
    camera: { pos: [-3.6, 1.7, 145.4], look: [0, 1.35, 140], fov: 52, roll: 0 }, // [FIX Fase 2] dulu [-3.0,1.7,144.6] fov 48 (4.55 m) — cut S15→S16 tidak terasa ([SHOT_TOO_SIMILAR]); S15 kini wide establishing (5.56 m, fov 52).
    beatIntent: "Cutaway ALARM FAMILIARITAS block 1: the wall bell starts swinging — 'Dan tidak ada ramalan.' — then the bell RINGS, the FAMILIAR lamp lights green, the drawer slides open EMPTY — 'Yang ada cuma deja vu: alarm familiaritas otak menyala, tanpa ingatan yang bisa ditunjuk.' Label 'ALARM FAMILIARITAS' in frame.",
    requiredInFrameProps: ["rig_alarm_familiaritas"],
    xfade: 0,
    characterStates: { pak_rt: "ramal_hujan" },
  },
  {
    id: 11, label: "Edukasi 2 — Laci Kosong", locationId: "cutaway_alarm", mood: CUTAWAY_MOOD,
    camera: { pos: [-2.2, 1.6, 145.2], look: [0.9, 1.25, 140], fov: 48, roll: 0 },
    beatIntent: "Cutaway ALARM FAMILIARITAS block 2: close on the open EMPTY drawer, label 'INGATAN: KOSONG' — 'Ilmuwan masih memperdebatkan mekanismenya.' — then the wider slice (bell + both lamps + drawer) with caption 'Mekanisme masih diperdebatkan' — 'Yang pasti, ini bukan ramalan, dan bukan ingatan kehidupan lalu.'",
    requiredInFrameProps: ["rig_alarm_familiaritas"],
    xfade: 0,
    characterStates: { pak_rt: "ramal_hujan" },
  },
  {
    id: 12, label: "Ramalan 4 — Besok Pagi", locationId: "street_klaster", mood: LATE_MORNING,
    camera: { pos: [4.0, 1.55, -5.8], look: [2.0, 1.45, -9.5], fov: 44, roll: 0 },
    beatIntent: "Back to the street, LATE MORNING (same time as S1): Pak RT at the door again, calm and certain — 'Besok pagi, saya bakal berdiri di pintu warung ini lagi. [beat 0.4] Bilang kalimat yang sama.' — the crowd has gone.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "ramal_besok" },
  },
  {
    id: 13, label: "Twist — Besok Pagi, Pintu yang Sama", locationId: "street_klaster", mood: MORNING_CLEAR,
    camera: { pos: [4.0, 1.7, -5.0], look: [1.2, 1.35, -8.5], fov: 50, roll: 0 },
    beatIntent: "TimeJump (Besok pagi, tomorrow morning, clear): SAME door, SAME freeze as S1 — Pak RT frozen at the door; Mbak Rini foreground-left laughing, 1.0 m lateral from him — 'Itu bukan ramalan, Pak. Itu rutinitas.' — the same cat crosses the road in the background (visual rhyme of the routine). Beat camera is the S22 pull-back (the S21 wide is 10 m from Mbak Rini, over the 5.8 m [SPEAKER_FRAMING] cap).",
    speakingActor: { id: "mbak_rini", pos: MBAK_RINI_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { mbak_rini: "ketawa_rutinitas", pak_rt: "beku_lagi" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Ini Pernah Terjadi (Deja Vu)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "beku_pintu", toState: "jalan_pagi", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "jalan_pagi", toState: "berhenti_deja_vu", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "berhenti_deja_vu", toState: "yakin_meramal", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "yakin_meramal", toState: "jatuh_sendiri", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "jatuh_sendiri", toState: "meramal_ayam", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "meramal_ayam", toState: "gagal_lagi", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "gagal_lagi", toState: "dikerumuni", triggerBeatId: 8 },
    { actorId: "pak_rt", fromState: "dikerumuni", toState: "ramal_hujan", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "ramal_hujan", toState: "ramal_besok", triggerBeatId: 12 },
    { actorId: "pak_rt", fromState: "ramal_besok", toState: "beku_lagi", triggerBeatId: 13 },
    { actorId: "mbak_rini", fromState: "naik_motor", toState: "ketawa_rutinitas", triggerBeatId: 13 },
  ],
  propTimelines: [
    { propId: "warung_kopi_klaster", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pos_satpam_kecil", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tiang_bendera_klaster", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "portal_satpam", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kandang_ayam", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "rig_alarm_familiaritas", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "perumahan_lama_80an", // SitePlan v2 (seed 893837, tag ini-pernah-terjadi)
    villageArchetype: "perumahan_lama_80an",
    primaryTimeMood: "morning_mist",
    contextualStructures: [
      "perumahan_lama_80an STRAIGHT street (4.8 m alley, 48 m; edges houses|houses; hero lot RIGHT z -9.5, staging north, vista house x -8 z -29; SitePlan v2 seed 893837)",
      "Warung kopi on the reserved right lot (Javanese saung warung + spanduk_warung banner 'WARUNG KOPI — BUKA 05.30' + bench + plastic chair + kerupuk jars + terrace lamp 'lampu teras kuning')",
      "Cluster gate (portal_satpam, posts at x=+-2.6 clear of the carriageway) + small guard post (pos_satpam_kecil) + cluster flag pole (tiang_bendera_klaster) at the north end",
      "Gate zone (pos_satpam, second location, OPSI A 2026-12-07): the dukun beat S12-S14 is staged at the cluster gate — Pak Udin spreads the rumor at the portal, Pak RT declares at the sky, the crowd gathers at the gate; portal board centred behind the speakers, flag pole + guard post at the frame edge",
      "Chicken coop (kandang_ayam) on the warung lot east side + the same cat + the same pothole on the morning walk (the routine made visible)",
      "3D Alarm Familiaritas Cutaway Chamber 'ALARM FAMILIARITAS' (wall bell + FAMILIAR/INGATAN lamps + sliding drawer that opens EMPTY + warm green backdrop panel + warm hanging lamp)",
      "Bright-morning light: warm terrace lamp ('lampu teras kuning', visible fixture) vs cool bright-morning sky glow (rolled label 'langit senja ungu' overridden by the brief — no dusk, no moonlight, no fog beyond the thin early mist); far field kampung with menara_air / tower_bts / baliho silhouettes",
    ],
    cc0AssetsUsed: [
      "street_lamp_02",
      "metal_trash_can",
      "anthurium_botany_01",
      "fern_02",
    ],
    newAssetsAdded: [
      "createAlarmFamiliaritasRig (in-world bespoke rig: wall bell + FAMILIAR/INGATAN lamps + sliding drawer that opens EMPTY + warm green backdrop + warm hanging lamp, L152-L156 pattern)",
      "Warung kopi klaster (saung warung + spanduk 'WARUNG KOPI — BUKA 05.30' + bench + plastic chair + terrace lamp)",
      "Cluster gate set (portal_satpam + pos_satpam_kecil + tiang_bendera_klaster — the three SitePlan signatures)",
      "Chicken + coop (ayamPosAt trajectory: lot -> coop, slow waddle) + the same cat + the same pothole (routine markers)",
    ],
    surpriseDevices: ["creative_world_cutaway", "cold_open_rewind", "same_door_twist", "routine_markers_cat_pothole"],
    signStylesUsed: ["spanduk_warung", "papan_kayu_cat", "poster_kertas"],
    roadZoningApplied: true,
  },
};
