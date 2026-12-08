// Story timeline, 22 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Fakta Unik Pak RT" (Illusory Truth Effect)
// (fakta-unik-pak-rt, RETIMED 2026-12-08 from the real ElevenLabs
// `voice/words.json`: 165 words per aligner (164 per script — "Satu-satu"
// counts as 2 tokens), last word ends 66.89 s, 2.47 w/s).
//
// TIMING — REAL (retimed 2026-12-08 from the real ElevenLabs
// `voice/words.json`). Every shot starts on the first word of its phrase
// and ends on the next shot's first word, so inter-beat pauses ride on
// the outgoing shot's tail (jamu-air-gula retime precedent). Shot starts
// are round(word.s * 30); split lines cut at the phrase boundary (L1
// "Semuanya", L2 "Satu-satu", L3 "lemak", L4 "Yang", L5 "belum", L7
// "semalaman", L8 "Bangun", L9 "Karena", L10 "Hasher", L11 "Eh",
// L12 "Cek"). Longest shots are the edu overlay slices: S18 = 158f
// (5.3 s), S15 = 141f (4.7 s) — both under the 6.5 s [CHECK SHOTS] cap;
// mean shot 91.2f (3.04 s, format band 2.5-3.0 s + 0.2 tol). Shortest
// shots are real voice timings, not padding: S4 = 56f (1.9 s), S8 =
// 57f (1.9 s).
//
// GEOMETRY — from SITE_PLAN.md (SitePlan v2 roll, seed 120742), NOT yet
// measured against a built street: the world worker MUST verify every
// base against the real `createVillageStreet` replay before stills
// (see breakdown.ts header). Hero lot RIGHT z=-9 (pos ronda centre
// [5.0, 0, -9.0], front faces WEST); road |x| <= 2.4, z -22..22.
// Speakers stand on the road east edge (x=2.0), never behind the ronda
// table. Pak Darto stands 1.6 m EAST + 1.5 m south of Pak RT, so the
// pair is diagonal — never on his camera axis (L045; the old "1.5 m
// south" base [2.0, -10.5] sat dead on the south cameras' ray and hid
// ~70% of him — fixed in pre-viz 2026-12-08, see breakdown.ts).
//
// Scene taxonomy: `scene` encodes the BLUEPRINT's stagings of the TWO
// exterior locations — `pos_ronda` (hook / hypothesis / trials 1+3 /
// twist, staged at the hero lot) and `jalan_kampung` (trial 2: the rice
// falls on the asphalt south of the post, S10-S11) — plus
// `cutaway_papan_uji` (the scoreboard inserts, S9/S12 — a PHYSICAL
// chalkboard at the lot's south edge [2.9, 0, -6.2], filmed as an
// insert; hampir-menang precedent: subject papan_skor, speaker
// off-camera) and `cutaway_ilusi` (the Efek Kebenaran Ilusi overlay
// diorama, S16-S19).
// Dissolves follow Rule B: 12f on a scene/subject/time change, 8f where
// the subject stays (S4/S6/S8/S14/S17/S18/S19), `cut` ONLY on S2 (same
// subject Pak RT, size change x1.5 + driftCam push in the incoming
// shot). TimeJump: S15 (night -> MORNING, said in the narration
// "Bangun pagi").
// Night light ("night" + sodium-vapor profile in world.ts) for S1-S14;
// morning light ("day") for S15 + S20-S22 (the morning after); cutaway
// chamber is "indoor" with its own warm lamps.
// Pak RT walks from the post [2.0, -9.0] to the street spot [1.0, -5.0]
// OFF-SCREEN during the S9 cutaway (hampir-menang/ini-pernah-terjadi
// precedent: repositioning happens off-screen between shots, never as
// a visible teleport mid-shot).
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  corridorPerspectiveShot,
  driftCam,
  fullCam,
  glide,
  lerp,
  macroInsertShot,
  parallaxRevealShot,
  shotAt,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  NASI_POS,
  PAK_DARTO_BASE,
  PAK_DARTO_S22,
  PAK_DARTO_SOLO,
  PAK_RT_BASE,
  PAK_RT_JALAN,
  PAK_RT_SLEEP,
  PAPAN_UJI_POS,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 2007; // 66.89s @ 30fps (RETIMED from real voice/words.json — last word ends 66.89 s; 165 aligner words, 2.47 w/s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (12 beats = 12 voice lines, 22 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 5, 10: 5,
  11: 6, 12: 6, 13: 7, 14: 8, 15: 8, 16: 9, 17: 9, 18: 10, 19: 10,
  20: 11, 21: 12, 22: 12,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [0, 1.35, 140]). */
export const CUTAWAY_Z = 140;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 87, light: "night", scene: "pos_ronda", subject: "pak_rt" },
  { id: 2, a: 87, b: 180, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "cut" },
  { id: 3, a: 180, b: 295, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 295, b: 351, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 351, b: 428, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 428, b: 502, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 502, b: 569, light: "night", scene: "pos_ronda", subject: "pak_darto", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 569, b: 626, light: "night", scene: "pos_ronda", subject: "pak_darto", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 626, b: 708, light: "night", scene: "cutaway_papan_uji", subject: "papan_uji", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 708, b: 805, light: "night", scene: "jalan_kampung", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 805, b: 875, light: "night", scene: "jalan_kampung", subject: "nasi_semut", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 875, b: 953, light: "night", scene: "cutaway_papan_uji", subject: "papan_uji", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 953, b: 1043, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1043, b: 1126, light: "night", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1126, b: 1267, light: "day", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 16, a: 1267, b: 1352, light: "indoor", scene: "cutaway_ilusi", subject: "rig_efek_kebenaran_ilusi", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1352, b: 1463, light: "indoor", scene: "cutaway_ilusi", subject: "rig_efek_kebenaran_ilusi", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1463, b: 1621, light: "indoor", scene: "cutaway_ilusi", subject: "rig_efek_kebenaran_ilusi", transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1621, b: 1740, light: "indoor", scene: "cutaway_ilusi", subject: "rig_efek_kebenaran_ilusi", transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1740, b: 1879, light: "day", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1879, b: 1946, light: "day", scene: "pos_ronda", subject: "hp_pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1946, b: TOTAL, light: "day", scene: "pos_ronda", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
];

export const KICKS: Kick[] = [
  { t: 2.27, amp: 0.04, dur: 6 }, // Hook punch: "HP!" — S1 (f68)
  { t: 20.88, amp: 0.04, dur: 6 }, // Board 1: "ubun-ubun." — S9 (f626)
  { t: 38.61, amp: 0.04, dur: 6 }, // Wake-up: "sehat." — S15 (f1158)
  { t: 57.99, amp: 0.05, dur: 7 }, // Twist: "Eh!" — S20 (f1740)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 87, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 180, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 295, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 351, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 428, cInf: 13.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 502, cInf: 14.0, focus: () => [PAK_DARTO_SOLO[0], 1.45, PAK_DARTO_SOLO[2]] },
  { f: 569, cInf: 13.0, focus: () => [PAK_DARTO_SOLO[0], 1.4, PAK_DARTO_SOLO[2]] },
  { f: 626, cInf: 10.5, focus: () => [PAPAN_UJI_POS[0], 1.5, PAPAN_UJI_POS[2]] },
  { f: 708, cInf: 14.0, focus: () => [PAK_RT_JALAN[0], 1.4, PAK_RT_JALAN[2]] },
  { f: 805, cInf: 10.5, focus: () => [NASI_POS[0], 0.3, NASI_POS[2]] },
  { f: 875, cInf: 10.5, focus: () => [PAPAN_UJI_POS[0], 1.5, PAPAN_UJI_POS[2]] },
  { f: 953, cInf: 14.0, focus: () => [PAK_RT_SLEEP[0], 0.9, PAK_RT_SLEEP[2]] },
  { f: 1043, cInf: 12.5, focus: () => [PAK_RT_SLEEP[0], 0.9, PAK_RT_SLEEP[2]] },
  { f: 1126, cInf: 14.0, focus: () => [PAK_RT_SLEEP[0], 0.9, PAK_RT_SLEEP[2]] },
  { f: 1267, cInf: 10.5, focus: () => [0, 1.35, CUTAWAY_Z] },
  { f: 1352, cInf: 10.5, focus: () => [0, 1.0, CUTAWAY_Z] },
  { f: 1463, cInf: 10.5, focus: () => [0.9, 1.25, CUTAWAY_Z] },
  { f: 1621, cInf: 10.5, focus: () => [-0.5, 1.4, CUTAWAY_Z] },
  { f: 1740, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1879, cInf: 12.0, focus: () => [PAK_RT_BASE[0], 1.7, PAK_RT_BASE[2]] }, // S21 phone close-up: focus between face and raised hand (R1 fix)
  { f: 1946, cInf: 14.0, focus: () => [(PAK_RT_BASE[0] + PAK_DARTO_S22[0]) / 2, 1.4, (PAK_RT_BASE[2] + PAK_DARTO_S22[2]) / 2] }, // S22 pair midpoint, S22 spot (R1 fix)
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // S1 hook: Pak RT at the pos ronda, phone raised high, orange
      // street-lamp light on his face. Camera SOUTH-WEST of him on the
      // road, looking north-east — the ronda post sits whole behind him.
      // Look is 0.25 m WEST of Pak RT: the iuran board's north edge
      // [4.0, 1.69, -9.0] otherwise sits 10% in frame at the right
      // edge (preflight 3 [BOARD_CLIPPED]) — the shift puts it ~2 deg
      // clear of the frame at every drift sample.
      return driftCam(
        fullCam({ pos: [-0.2, 1.55, -6.8], look: [PAK_RT_BASE[0] - 0.25, 1.45, PAK_RT_BASE[2]], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 tight CU after the hook: "Semuanya... katanya sih, bener!"
      // CUT from S1 (same subject, size x1.5 + driftCam push).
      return driftCam(
        fullCam({ pos: [2.0, 1.5, -6.6], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 38 }),
        u,
        { push: 0.15, fovDelta: -0.5 },
      );
    case 3:
      // S3 wide pos ronda night: the post, the bench + table, the
      // portal at the north end, the orange street lamp, the ronda
      // crowd at the lot edge. Camera on the road south, looking north.
      return driftCam(
        fullCam({ pos: [0, 1.8, 2.0], look: [2.5, 1.2, -9.0], fov: 50 }),
        u,
        { push: 0.15, fovDelta: -1.0 },
      );
    case 4:
      // S4 two-shot: Pak RT + Pak Darto side by side on the road east
      // edge — the pair is DIAGONAL (1.6 m east, 1.5 m south), so the
      // twoShotDialogue camera standing SOUTH on the road (midZ + dist)
      // looking north sees them side by side, both whole, the ronda
      // post at the frame's right edge. (A north-south pair would stack
      // on this camera — the old [2.0, -10.5] Darto base hid ~70% of
      // him behind Pak RT; fixed in pre-viz 2026-12-08.)
      return twoShotDialogue({
        leftChar: [PAK_RT_BASE[0], 0, PAK_RT_BASE[2]],
        rightChar: [PAK_DARTO_BASE[0], 0, PAK_DARTO_BASE[2]],
        fov: 50,
        t,
      });
    case 5:
      // S5 Pak RT points at the glass of iced tea on the ronda table:
      // "Fakta satu! Minum air es habis makan," — camera SOUTH-EAST.
      // The pointing arm indicates the table (north-east of him); the
      // table itself sits just below the frame in this MCU — an MCU
      // centred on his face cannot also hold a table 0.8 m below the
      // lens at 1.3 m (pre-viz S5 f390, 2026-12-08). The table+glass
      // are established in the S3/S4 wides and the S7 close-up.
      // Camera at [4.0, 1.55, -7.0] — NOT [3.5, -6.5]: that spot is 0.34 m from the papan
      // uji board [3.3, -6.2] and the sightline to Pak RT crosses the
      // board (preflight 2, 15x [HERO_OCCLUSION]). From [4.0, -7.0]
      // the sightline crosses the board plane (x=3.3) at z=-7.7, 0.85 m
      // clear of the board's south edge, and the board sits ~94 deg
      // off-axis (out of frame). The anthurium [4.6, -6.4] is 0.85 m
      // away, 135 deg off-axis (behind the lens).
      return driftCam(
        fullCam({ pos: [4.0, 1.55, -7.0], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 6:
      // S6 tight CU: both arms up, "lemak di perut langsung membeku!"
      // Different ray from S5 (south, not south-east) + size x1.7, so
      // the cut is felt.
      return driftCam(
        fullCam({ pos: [0, 1.45, -7.0], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 36 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 7:
      // S7 close: Pak Darto lifts the glass and drinks the iced tea.
      // Camera WEST of him on the road, the ronda post behind him.
      // Darto stands at the SOLO spot [2.0, -10.5] here (not the group
      // base [3.6, -10.5] — that puts the bench in the foreground of
      // this close-up; see breakdown.ts PAK_DARTO_SOLO).
      return driftCam(
        fullCam({ pos: [0.5, 1.5, -8.5], look: [PAK_DARTO_SOLO[0], 1.4, PAK_DARTO_SOLO[2]], fov: 42 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 CU: Pak Darto clutches his jaw — "Yang beku cuma giginya,
      // ngilu sampai ke ubun-ubun." Camera SOUTH-WEST (third distinct
      // ray for his close-ups), the fan + bench out of frame. Same SOLO
      // spot as S7 ([2.0, -10.5]).
      return driftCam(
        fullCam({ pos: [0.2, 1.5, -11.8], look: [PAK_DARTO_SOLO[0], 1.4, PAK_DARTO_SOLO[2]], fov: 38 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 9:
      // S9 cutaway papan uji block 1: the chalkboard reads
      // "FAKTA 1 — SALAH". The board stands at the lot's south edge
      // facing west; camera due WEST on the road centre, the board
      // whole in frame (hampir-menang papan_skor precedent). fov 50
      // (not 44): at fov 44 the 1.3 m board frame overflows the 9:16
      // frame and the outer letters clip — pre-viz S9 f670, 2026-12-08.
      return driftCam(
        fullCam({ pos: [0.6, 1.6, -6.2], look: [PAPAN_UJI_POS[0], 1.5, PAPAN_UJI_POS[2]], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 on the street: Pak RT holds the plate of rice, "belum lima
      // detik, masih bersih, boleh dimakan!" — a corridor-perspective
      // shot down the alley (camera on the road WEST side looking
      // south-east, never on a house plot). corridorPerspectiveShot
      // with target = the look point reproduces the staged camera
      // exactly (pos [-1.5, 1.55, -3.0], look [1.0, 1.4, -5.0]).
      return driftCam(
        fullCam(corridorPerspectiveShot({ target: [PAK_RT_JALAN[0], 1.4, PAK_RT_JALAN[2]], posOffset: [-2.5, 0.15, 2.0], fov: 44 })),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 11:
      // S11 macro insert: the rice on the asphalt, ants queueing up.
      // CROSS-AXIS shot — camera NORTH of the rice looking SOUTH down
      // the road (the bend/junction reads behind the rice).
      // macroInsertShot with target = the rice mound reproduces the
      // staged camera exactly (pos [0.5, 0.9, -7.5], look [0.5, 0.3, -5.0]).
      return driftCam(
        fullCam(macroInsertShot({ target: [NASI_POS[0], 0.3, NASI_POS[2]], offset: [0, 0.6, -2.5], fov: 44 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S12 cutaway papan uji block 2: the board now reads
      // "FAKTA 1 — SALAH / FAKTA 2 — SALAH". Parallax reveal (not the
      // S9 driftCam) + fov 48 so the cut out of S11 reads (size +
      // motion change).
      return parallaxRevealShot({
        subject: [PAPAN_UJI_POS[0], 1.5, PAPAN_UJI_POS[2]],
        startPos: [0.2, 1.7, -6.2],
        endPos: [0.6, 1.6, -6.2],
        progress: u,
        fov: 48,
        t,
      });
    case 13:
      // S13 wide: Pak RT lies down on the ronda bench, the fan
      // spinning beside him — "semalaman, angin masuk badan, bisa
      // gawat!" Camera on the road looking south-east at the bench.
      // Look is 0.45 m WEST of his sleep spot: the iuran board's
      // north edge [4.0, 1.69, -9.0] otherwise sits 15% in frame at
      // the right edge (preflight 3 [BOARD_CLIPPED]) — the shift puts
      // it ~1.6 deg clear at every drift sample; the fan stays in
      // frame (~6 deg right of centre).
      return driftCam(
        fullCam({ pos: [0, 1.7, -6.0], look: [PAK_RT_SLEEP[0] - 0.45, 0.9, PAK_RT_SLEEP[2]], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 14:
      // S14 close: Pak RT ASLEEP on the bench, fan blades turning.
      // Camera NORTH-WEST of the bench, low.
      return driftCam(
        fullCam({ pos: [1.2, 1.3, -8.5], look: [PAK_RT_SLEEP[0], 0.9, PAK_RT_SLEEP[2]], fov: 42 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15:
      // S15 MORNING (timeJump): Pak RT wakes up shivering on the
      // bench, blanket missing. CROSS-AXIS — camera NORTH looking
      // SOUTH down the whole street; the portal is behind the camera,
      // the t-junction mouth ahead to the south in the morning light.
      return driftCam(
        fullCam({ pos: [1.0, 1.8, -18.0], look: [2.5, 1.0, -10.0], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 16:
      // S16 cutaway Efek Kebenaran Ilusi slice 1: the "FAKTA" stamp
      // presses down again and again, each press lighting one dot.
      return parallaxRevealShot({
        subject: [0, 1.35, CUTAWAY_Z],
        startPos: [-3.6, 1.7, 145.4],
        endPos: [-3.1, 1.65, 144.6],
        progress: u,
        fov: 52,
        t,
      });
    case 17:
      // S17 cutaway slice 2: the "TERASA BENAR" lamp lights brighter
      // with every stamp; label "EFEK KEBENARAN ILUSI".
      return parallaxRevealShot({
        subject: [0, 1.0, CUTAWAY_Z],
        startPos: [-1.5, 1.5, 143.4],
        endPos: [-1.2, 1.45, 143.0],
        progress: u,
        fov: 48,
        t,
      });
    case 18:
      // S18 cutaway slice 3: close on the balance scale — the
      // "SERING DIDENGAR" pan sinks heavy, the "BUKTI" pan floats
      // empty; caption "FAMILIAR ≠ BENAR".
      return parallaxRevealShot({
        subject: [0.9, 1.25, CUTAWAY_Z],
        startPos: [-2.2, 1.6, 145.2],
        endPos: [-1.8, 1.55, 144.4],
        progress: u,
        fov: 48,
        t,
      });
    case 19:
      // S19 cutaway slice 4: the WIDEST slice — stamp + lamp + scale
      // together; caption "Pengulangan ≠ kebenaran".
      return parallaxRevealShot({
        subject: [-0.5, 1.4, CUTAWAY_Z],
        startPos: [-3.8, 1.7, 146.5],
        endPos: [-3.3, 1.65, 145.8],
        progress: u,
        fov: 56,
        t,
      });
    case 20:
      // S20 morning two-shot: the phone BUZZES in Pak RT's hand —
      // "Eh! Grup WA ngirim fakta baru!" Pak Darto beside him, already
      // suspicious. Same twoShotDialogue as S4 (camera south looking
      // north), morning light.
      return twoShotDialogue({
        leftChar: [PAK_RT_BASE[0], 0, PAK_RT_BASE[2]],
        rightChar: [PAK_DARTO_BASE[0], 0, PAK_DARTO_BASE[2]],
        fov: 50,
        t,
      });
    case 21:
      // S21 phone close-up: Pak RT holds the phone HIGH, grinning —
      // the same group that sent the first three facts ("Dan sumber
      // ketiga fakta itu? Grup yang sama."). Camera SOUTH-WEST, look
      // raised to [base+0.25, 1.75] so the raised hand + phone AND the
      // face share the frame (R1 FIX 2026-12-08: look was [base, 1.2]
      // at fov 40 — torso/face only, hands + phone out of frame in
      // f1882/1912/1942; pre-viz pv_1912 then showed the phone in
      // frame but the face's left edge cropped at look x base+0.25 /
      // fov 44 — widened to fov 50; look x back to base (2.0) so the
      // face is centred and the iuran board's far edge (12% in frame
      // at f1882 with look x 2.25, [BOARD_CLIPPED]) swings out of
      // frame. Phone sits ~0.85w, face centred, both in frame.) The
      // phone is a 2D HeldProp welded to the wrist (L041) with a plain
      // blue screen — NO screen text is rendered (no text channel;
      // toon.ts off-limits), so the blueprint must not claim "Grup WA:
      // FAKTA UNIK" on screen; the group identity is carried by the
      // narration + S20 ("Grup WA ngirim fakta baru!").
      return driftCam(
        fullCam({ pos: [0.8, 1.4, -7.6], look: [PAK_RT_BASE[0], 1.75, PAK_RT_BASE[2]], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 22: {
      // S22 final button, pull-back: Pak RT grinning with the phone,
      // Pak Darto facepalming beside him — the whole pos ronda + street
      // + portal in the morning light. Last frame = the street, NO fade.
      // R1 FIX 2026-12-08: look was [1.2, 1.35, -8.5] with pos x
      // 2.5->1.5 — the pair was pushed right and Darto (x=3.6) fell
      // beyond half-hfov, entirely out of frame in f1976. Look is now
      // [1.8, 1.35, -9.75] and Darto stands at the S22 spot [2.9,
      // -10.2] (breakdown.ts PAK_DARTO_S22, not the group base):
      // pair-midpoint look [2.8, ...] clipped the iuran board (79%,
      // f1977) and papan uji (24%, f2004) — [BOARD_CLIPPED] — and
      // the east camera glide put the papan uji on the camera->Darto
      // ray (qa_occlusion fail). Camera pos stays on the original
      // west glide (x 2.5->1.5).
      const k = glide(u);
      return {
        pos: [lerp(2.5, 1.5, k), lerp(1.7, 2.1, k), lerp(-5.0, -3.0, k)],
        look: [1.8, 1.35, -9.75],
        fov: lerp(50, 55, k),
        roll: 0,
      };
    }
    default:
      return fullCam({ pos: [0, 1.55, -6.8], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 44 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [-0.2, 1.55, -6.8], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 44 });
}
