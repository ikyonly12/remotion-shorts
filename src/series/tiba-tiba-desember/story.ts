// Story timeline, 25 Camera Grammar v3.3 shots, rack-focus DoF stops &
// impact kicks for "Tiba-Tiba Desember"
// (tiba-tiba-desember, 64.42 s @ 30fps = 1933f).
//
// TIMING — REAL (from the real ElevenLabs `voice/words.json`: 148 kata
// naskah / 148 token alignment, last word ends 64.42 s, 2.34 w/s).
// Every shot starts on the first word of its phrase and ends on the next
// shot's first word, so inter-beat pauses ride on the outgoing shot's
// tail (jamu-air-gula / mau-uduk-gak retime precedent). Shot starts are
// round(word.s * 30); the table is CONTIGUOUS (no gaps — a gap makes
// shotAt() fall back to shot 1). Mean shot 2.58 s (channel band 2.5-3.0 s).
// Longest shot S23 = 90f (3.0 s).
//
// MONTASE (S6-S17): 12 shots, 1 per bulan, SATU kamera locked-off
// (MONTAGE_CAM_POS/LOOK/FOV dari breakdown.ts) — TIDAK ADA gerakan kamera
// di dalam shot bulan. Shot boundaries = kata nama bulan di words.json:
//   S6 Jan f575, S7 Feb f602, S8 Mar f626, S9 Apr f650, S10 Mei f684,
//   S11 Jun f704, S12 Jul f728, S13 Agu f756, S14 Sep f786, S15 Okt f820,
//   S16 Nov f847, S17 Des f876.
// Setiap shot bulan membawa `timeJump: true` + hard `cut` (framing
// identik — cut-nya adalah perangkatnya; narasi + halaman kalender
// menandai bulan, L105). Dissolves follow Rule B: 12f on a scene/subject
// change; `cut` ONLY on same-scene/same-subject pairs (S3, S4, S5, S6-S17
// month cuts, S20, S22, S23) — every cut changes size and/or angle and
// the incoming shot moves (qa_shot_contrast), EXCEPT the montage month
// cuts, which are deliberately identical-framing time jumps (see above).
// Light: "indoor" di semua shot aula/ruang rapat (variasi cahaya bulanan
// dibawa rig jendela world.ts per MONTASE_MONTHS, bukan LightKey); "day"
// di teras sore (S24), "golden" di halaman senja (S25). Waktu maju terus
// (08:00 -> 08:30 -> 16:30 -> 17:00); S24 membawa timeJump: true.
// 2D-welded handheld coffee only (HeldProp kind "coffee", never a 3D
// socket), zero green-white signboards.
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  crashZoomShot,
  cutawayBrollShot,
  glide,
  lerp,
  orbitArcShot,
  parallaxRevealShot,
  rackFocusDof,
  speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BU_SITI_BASE,
  JOKO_TERAS_BASE,
  MONTAGE_CAM_FOV,
  MONTAGE_CAM_LOOK,
  MONTAGE_CAM_POS,
  MONTASE_MONTHS,
  MEJA_TERAS_POS,
  PAK_RT_BASE,
  PAK_RT_HALAMAN_BASE,
  PAK_RT_KALENDER_BASE,
  PAK_RT_RAPAT_BASE,
  PAK_RT_TERAS_BASE,
  PAPAN_TULIS_POS,
  SANDAL_BARU_POS,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 1933; // 64.42s @ 30fps (REAL voice/words.json — last word ends 64.42 s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (8 beats, 25 shots; split halves share
// their parent shot's beat; S6-S17 share beat 4 = the 12-month montage).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 3,
  6: 4, 7: 4, 8: 4, 9: 4, 10: 4, 11: 4, 12: 4, 13: 4, 14: 4, 15: 4, 16: 4, 17: 4,
  18: 5, 19: 6, 20: 6, 21: 7, 22: 7, 23: 7, 24: 8, 25: 8,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 110, light: "indoor", scene: "balai_desa", subject: "pak_rt" },
  { id: 2, a: 110, b: 199, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 199, b: 344, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut" },
  { id: 4, a: 344, b: 463, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut" },
  { id: 5, a: 463, b: 575, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut" },
  { id: 6, a: 575, b: 602, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 7, a: 602, b: 626, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 8, a: 626, b: 650, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 9, a: 650, b: 684, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 10, a: 684, b: 704, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 11, a: 704, b: 728, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 12, a: 728, b: 756, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 13, a: 756, b: 786, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 14, a: 786, b: 820, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 15, a: 820, b: 847, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 16, a: 847, b: 876, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 17, a: 876, b: 924, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "cut", timeJump: true },
  { id: 18, a: 924, b: 1087, light: "indoor", scene: "balai_desa", subject: "bu_siti", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1087, b: 1165, light: "indoor", scene: "balai_desa", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1165, b: 1285, light: "indoor", scene: "balai_desa", subject: "sandal_baru", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1285, b: 1452, light: "indoor", scene: "ruang_rapat", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1452, b: 1550, light: "indoor", scene: "ruang_rapat", subject: "pak_rt", transition: "cut" },
  { id: 23, a: 1550, b: 1640, light: "indoor", scene: "ruang_rapat", subject: "papan_tulis_edu", transition: "dissolve", dissolveFrames: 12 }, // [FIX 2026-12-07] subject pak_rt -> papan_tulis_edu: S23 is an actor-free board cutaway (ITEM 9.3); the board IS the subject. The old subject made the stills checklist demand a whole face in an actor-free shot (hero_visible, always FAIL). Transition cut -> dissolve 12f: Rule B + user rule — S22 (pak_rt) -> S23 (board) is a SUBJECT change, so it must dissolve, not cut (qa_transitions [TRANSITION_JUMP_CUT] failed the cut). Frame ranges/words/total unchanged — a dissolve blends within the existing ranges.
  { id: 24, a: 1640, b: 1770, light: "day", scene: "teras_balai", subject: "joko", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 25, a: 1770, b: TOTAL, light: "golden", scene: "halaman_balai", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
];

export const KICKS: Kick[] = [
  { t: 0.7, amp: 0.04, dur: 6 }, // Hook punch: "tiba-tiba Desember!" — S1 (f0)
  { t: 11.5, amp: 0.05, dur: 7 }, // Resolutions list starts — S4 (f344)
  { t: 29.2, amp: 0.045, dur: 7 }, // Desember... rapat lagi — S17 (f876)
  { t: 38.8, amp: 0.045, dur: 7 }, // Twist: "Beli sandal baru" — S20 (f1165)
  { t: 54.7, amp: 0.05, dur: 7 }, // Callback: Joko reports the same list — S24 (f1640)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 14.0, focus: () => [PAK_RT_KALENDER_BASE[0], 1.45, PAK_RT_KALENDER_BASE[2]] },
  { f: 110, cInf: 14.0, focus: () => [0, 1.3, -3.0] },
  { f: 199, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 344, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 463, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 575, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 602, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 626, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 650, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 684, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 704, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 728, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 756, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 786, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 820, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 847, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 876, cInf: 12.0, focus: () => [0, 1.3, -2.8] },
  { f: 924, cInf: 14.0, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 1087, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1165, cInf: 12.0, focus: () => [SANDAL_BARU_POS[0], 0.85, SANDAL_BARU_POS[2]] },
  { f: 1285, cInf: 6.0, focus: () => [PAPAN_TULIS_POS[0], 1.5, PAPAN_TULIS_POS[2]] }, // [FIX 2026-12-07] cInf 14 -> 6: the board is the focus (7.4 m) but Pak RT (4.8 m) must stay readable — at cInf 14 his blur disc was 7.6 px (R1 f1293 "blur berat"); at 6 it is 3.2 px. (Auto floor is 4.9 in PBR mode, so 6 takes effect.)
  // S22 rack focus: board headline -> Pak RT listening.
  rackFocusDof({ fromTarget: [PAPAN_TULIS_POS[0], 1.6, PAPAN_TULIS_POS[2]], toTarget: [PAK_RT_RAPAT_BASE[0], 1.45, PAK_RT_RAPAT_BASE[2]], startF: 1460, endF: 1520, cInf: 14.0 }),
  { f: 1452, cInf: 14.0, focus: () => [PAK_RT_RAPAT_BASE[0], 1.45, PAK_RT_RAPAT_BASE[2]] },
  { f: 1550, cInf: 12.0, focus: () => [PAPAN_TULIS_POS[0], 1.4, PAPAN_TULIS_POS[2]] },
  { f: 1640, cInf: 14.0, focus: () => [PAK_RT_TERAS_BASE[0], 1.3, PAK_RT_TERAS_BASE[2]] },
  { f: 1770, cInf: 14.0, focus: () => [PAK_RT_HALAMAN_BASE[0], 1.3, PAK_RT_HALAMAN_BASE[2]] },
];

// ---------------------------------------------------------------------------
// Montage month lookup (world.ts keys the month deltas off the shot id).
// S6 = Januari ... S17 = Desember (MONTASE_MONTHS[shotId - 6]).
// ---------------------------------------------------------------------------
export const MONTAGE_SHOT_IDS = [6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17];
export function monthForShot(shotId: number): (typeof MONTASE_MONTHS)[number] | null {
  if (shotId < 6 || shotId > 17) return null;
  return MONTASE_MONTHS[shotId - 6];
}

// SHOT CONTRAST WAIVERS (qa_shot_contrast.mjs, L-MUS-017) — the 11
// montage month cuts S6→S7 … S16→S17 are a user-approved locked-off
// concept (item 8, koordinator waiver 2026-12-07), NOT a defect: one
// fixed camera, one month per shot, the hard cut IS the device. The
// gate honours a waiver ONLY when the incoming shot has timeJump: true;
// a waiver on a non-timeJump pair is ignored and the pair is judged
// normally. CONDITION: each month's readability MUST be verified at
// stills QA; if a still shows a month unreadable, this waiver is VOID
// and the montage must be fixed.
export interface ShotContrastWaiver {
  from: number;
  to: number;
  reason: string;
}
const MONTAGE_WAIVER_REASON =
  "montase locked-off 12 bulan, timeJump, disetujui user; syarat: readability tiap bulan terverifikasi di stills QA";
export const SHOT_CONTRAST_WAIVERS: ShotContrastWaiver[] = [
  { from: 6, to: 7, reason: MONTAGE_WAIVER_REASON },
  { from: 7, to: 8, reason: MONTAGE_WAIVER_REASON },
  { from: 8, to: 9, reason: MONTAGE_WAIVER_REASON },
  { from: 9, to: 10, reason: MONTAGE_WAIVER_REASON },
  { from: 10, to: 11, reason: MONTAGE_WAIVER_REASON },
  { from: 11, to: 12, reason: MONTAGE_WAIVER_REASON },
  { from: 12, to: 13, reason: MONTAGE_WAIVER_REASON },
  { from: 13, to: 14, reason: MONTAGE_WAIVER_REASON },
  { from: 14, to: 15, reason: MONTAGE_WAIVER_REASON },
  { from: 15, to: 16, reason: MONTAGE_WAIVER_REASON },
  { from: 16, to: 17, reason: MONTAGE_WAIVER_REASON },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1: {
      // S1 hook: crash zoom onto Pak RT staring at the "1 DESEMBER"
      // calendar, then turning to camera. [FIX 2026-12-07] fromPos x
      // 0.6 -> -1.18, toFov 36 -> 42: the old end framed the calendar
      // centre at x -1.6, so "1 DESEMBER" was cut at the left edge
      // (read "EM", R1 f55); the calendar now sits at x -0.8 and the
      // wider end fov keeps the whole "1 DESEMBER" band in frame
      // (probe-verified worst |ndc| 0.89 at u=0.5/1). L025 (whole face
      // in frame at u=1) still holds — Pak RT head worst |ndc| 0.73.
      // [FIX 2026-12-07 R2] fromPos [-1.18,1.6,-2.4] -> [-0.9,1.6,-2.0],
      // toFov 42 -> 48: the band text is WIDER than the old probe
      // assumed — headless render falls back from Inter to a wider
      // system font (DejaVu Bold: "1 DESEMBER" 710 px / 0.97 m, box
      // x -1.285..-0.315, "1" glyph -1.285..-1.191; measured from the
      // R2 montage still "1 JANUARI" px 90..373). At the old end the
      // "1" sat ~95% out of frame (R2 f55/f103 — only slivers); moving
      // the camera east alone would clip the "R" instead (the band is
      // 0.97 m wide, the close-up frame is narrow), so the camera also
      // pulls back 0.3 m (end z -3.02 -> -2.73) + fov 48: whole band
      // NDC -0.65..+0.87 incl. roll, "1" at -0.65..-0.56. The calendar
      // is NOT moved (moving it east would shift its montage column
      // into the cangkir, breaking [SILHOUETTE] ndcDx >= 0.08). Pak RT
      // head worst |ndc| 0.54 at fov 48 — still a big close-up.
      return crashZoomShot({ target: [PAK_RT_KALENDER_BASE[0], 1.45, PAK_RT_KALENDER_BASE[2]], fromPos: [-0.9, 1.6, -2.0], fromFov: 54, toFov: 48, progress: u, t });
    }
    case 2:
      // S2 setup wide: cross-axis lateral slide along the west wall,
      // looking EAST across the rapat table (qa_floor_plan cross-axis
      // sample — the only south/east-west look in the episode; all other
      // shots look north). Aim [0.3,1.25,-2.9] is the midpoint between
      // the table centre and Pak RT, so both stay in the 9:16 frame at
      // every slide position (probe-verified worst |ndc| 0.76).
      return parallaxRevealShot({ subject: [0.3, 1.25, -2.9], startPos: [-3.4, 1.7, -0.8], endPos: [-3.4, 1.7, -3.6], progress: u, t });
    case 3: {
      // S3 setup MCU: slow push-in on Pak RT opening the resolution book.
      // [FIX 2026-12-07] Aim at the SEATED head (look y 1.4 -> 1.24:
      // mode "sit" + SEAT_LIFT 0.20 puts the head centre at 1.24, not
      // the standing 1.48) and pull the camera back (pos z -1.2..-1.8 ->
      // -0.3..-0.8, ~2.8 m from the head): the old camera sat ~1.8 m
      // from the head and aimed at 1.4, so half the face fell below the
      // bottom edge (R1 f271). Probe-verified worst |ndc| 0.47.
      const k = glide(u);
      return {
        pos: [lerp(1.5, 1.1, k), lerp(1.7, 1.65, k), lerp(-0.3, -0.8, k)],
        look: [PAK_RT_BASE[0], 1.24, PAK_RT_BASE[2]],
        fov: lerp(40, 38, k),
        roll: 0,
      };
    }
    case 4:
      // S4 resolutions A: speaker close-up on Pak RT reading the list
      // aloud (L3, v3 excited) — the list-reading IS the dialogue beat,
      // so the speakerCloseShot MCU is the honest grammar here, not a
      // second crash zoom (S1 already owns whip_pan). [ITEM 9.2
      // 2026-12-07]: this re-frame adds the 4th camera family
      // (speaker_mcu) for [V3_CRAFT_HARD_GATE:CAMERA_ENTROPY]; framing
      // only — words/timing/frames untouched.
      // [FIX 2026-12-07] headHeight 1.24 (seated, was the 1.48 default)
      // + dist 2.65 -> 3.4: the old MCU aimed at standing-head height
      // from 2.65 m, so the chin sat at the bottom edge (R1 f403).
      // Probe-verified worst |ndc| 0.46, head centre y +0.13..+0.15.
      return speakerCloseShot({ speakerBase: PAK_RT_BASE, headHeight: 1.24, dist: 3.4, progress: u, t });
    case 5:
      // S5 resolutions B: closer lateral parallax (different azimuth from
      // S4 — the cut clears the angle axis).
      return parallaxRevealShot({ subject: [PAK_RT_BASE[0], 1.35, PAK_RT_BASE[2]], startPos: [-1.4, 1.5, -1.6], endPos: [1.6, 1.5, -1.6], progress: u, t });
    case 6:
    case 7:
    case 8:
    case 9:
    case 10:
    case 11:
    case 12:
    case 13:
    case 14:
    case 15:
    case 16:
    case 17: {
      // S6-S17 MONTAGE: ONE locked-off camera, identical framing every
      // month. NO movement, NO drift, NO sway — u is deliberately
      // ignored. The hard cut between months IS the device; the month
      // changes via narration + the flipped calendar page + MONTASE_MONTHS
      // deltas in world.ts. Never "fix" this with a drift.
      // [WAIVER qa_shot_contrast 2026-12-07, koordinator]: the 11 weak
      // S6→S17 cuts are this user-approved locked-off concept, NOT a
      // defect — DO NOT convert to dissolve/camera movement. Declared in
      // SHOT_CONTRAST_WAIVERS above (L-MUS-017); the gate honours it
      // only because each month shot carries timeJump: true. CONDITION:
      // each month's readability MUST be verified at stills QA; if a
      // still shows a month unreadable, this waiver is VOID and the
      // montage must be fixed.
      return {
        pos: [MONTAGE_CAM_POS[0], MONTAGE_CAM_POS[1], MONTAGE_CAM_POS[2]],
        look: [MONTAGE_CAM_LOOK[0], MONTAGE_CAM_LOOK[1], MONTAGE_CAM_LOOK[2]],
        fov: MONTAGE_CAM_FOV,
        roll: 0,
      };
    }
    case 18: {
      // S18 Bu Siti MCU: slow push-in on the "nol besar!" sneer.
      // [FIX 2026-12-07] Aim at the SEATED head (look y 1.4 -> 1.24)
      // from the east side (pos x -0.4..-0.8 -> 0.4..0.0, z -0.4..-0.9
      // -> 0.2..-0.3) and open the fov (42 -> 38 end): the old camera
      // sat west of Bu Siti and aimed at 1.4, so her chin was cropped
      // at the bottom edge while she faced the camera (R1 f1005).
      // Probe-verified worst |ndc| 0.47.
      const k = glide(u);
      return {
        pos: [lerp(0.4, 0.0, k), lerp(1.65, 1.6, k), lerp(0.2, -0.3, k)],
        look: [BU_SITI_BASE[0], 1.24, BU_SITI_BASE[2]],
        fov: lerp(42, 38, k),
        roll: 0,
      };
    }
    case 19: {
      // S19 twist A: MCU Pak RT realising ("Eh, tunggu...").
      // [FIX 2026-12-07] Aim at the SEATED head (look y 1.4 -> 1.24)
      // and pull back (pos z -1.4..-1.9 -> -0.5..-1.0): the old camera
      // was ~2.2 m from the head and aimed at 1.4, so the head's side
      // edges hit |ndc| 0.93 at u=1 (R1 f1126, half face).
      // Probe-verified worst |ndc| 0.57.
      const k = glide(u);
      return {
        pos: [lerp(1.3, 0.9, k), lerp(1.7, 1.65, k), lerp(-0.5, -1.0, k)],
        look: [PAK_RT_BASE[0], 1.24, PAK_RT_BASE[2]],
        fov: lerp(40, 37, k),
        roll: 0,
      };
    }
    case 20:
      // S20 twist B: high-angle close-up of the NEW sandal on the
      // table — the one resolution that actually happened (macro on a
      // prop, L041: the sandal is a standalone 3D prop, never an actor
      // body point). [FIX 2026-12-07] Camera y 1.0 -> 1.6 (looking
      // down ~35 deg): the old near-level camera (y 1.0, 0.2 m above
      // the table) saw the 0.02 m sole edge-on as a flat pale sliver
      // (R1 f1225); from above, the rebuilt sole (0.30 x 0.11 m) reads
      // 698 px wide x 293 px tall in projection.
      return {
        pos: [0.9, 1.6, -1.2],
        look: [SANDAL_BARU_POS[0], 0.82, SANDAL_BARU_POS[2]],
        fov: 40,
        roll: 0,
      };
    case 21:
      // S21 edu A: wide of the chalk board in the meeting room.
      // [FIX 2026-12-07] Subject is the board's CENTRE-LEFT half
      // ([8.3,1.3,-4.5], not the board centre [9,1.4,-5.85]) with a
      // short slide (8.1 -> 8.5 at z 1.5, fov 65): the old wide slide
      // (7.2 -> 10.8 at z 0.5) put the board ~25 deg off the look axis
      // at u=0, so it never entered the frame (R1 f1293: only Pak RT's
      // peci + eyes). Probe-verified worst |ndc| 0.59 (board 0.59,
      // Pak RT head 0.58). fov 48 -> 65: qa_shot_contrast
      // [SHOT_TOO_SIMILAR] 21->22 failed at fov 48 (S21 and the S22
      // two-shot were the same framing, size x1.00) — at fov 65 S21 is
      // a true edu WIDE (size ratio vs S22 1.43 >= 1.35) while the board
      // stays readable (346 px wide, text ~80 px/line). DoF cInf 14 -> 6
      // at f1285 (see DOF_STOPS): the board is the focus (7.4 m) but
      // Pak RT (4.8 m) must stay readable, not a heavy blur.
      return parallaxRevealShot({ subject: [8.3, 1.3, -4.5], startPos: [8.1, 1.6, 1.5], endPos: [8.5, 1.6, 1.5], fov: 65, progress: u, t });
    case 22: {
      // S22 edu B: MCU Pak RT listening (rack focus board -> Pak RT).
      // [FIX 2026-12-07] Two-shot, not an MCU: the camera slides
      // (8.0 -> 8.6 at z 1.5, fov 48) looking at the board's centre-left
      // ([8.3,1.3,-4.5]) so BOTH the board and Pak RT (seated at
      // [7.6,-3.2], head 1.24) are in frame — the old MCU (look at Pak
      // RT, fov 40->37) never showed the board (R1 f1501: peci + eyes
      // only). Probe-verified worst |ndc| 0.86 (board 0.86, head 0.85).
      const k = glide(u);
      return {
        pos: [lerp(8.0, 8.6, k), lerp(1.6, 1.55, k), lerp(1.5, 1.5, k)],
        look: [8.3, 1.3, -4.5],
        fov: 48,
        roll: 0,
      };
    }
    case 23:
      // S23 edu C: CUTAWAY B-roll of the mechanism — a slow arc around
      // the edu board's "1 JANUARI = HALAMAN BARU" line. The fresh page
      // IS the visualisation of the fresh-start effect (a new page =
      // no memory trace of the old year), and the shot already functioned
      // as actor-free B-roll under narrator VO (BLUEPRINT: no actor in
      // frame); only its grammar was parallax. [ITEM 9.3 2026-12-07]:
      // re-typed to cutawayBrollShot for [V3_CRAFT_HARD_GATE:CUTAWAY] —
      // no new shot, no timing change. Arc r3.5 / fov 50 keeps the whole
      // 1.6 m board in the 9:16 frame (1.84 m horizontal extent) at the
      // same ~37% frame-height readability as the old parallax; the arc
      // stays east of Pak RT (x 7.6) so he never intrudes.
      return cutawayBrollShot({ center: [PAPAN_TULIS_POS[0], 1.05, PAPAN_TULIS_POS[2]], radius: 3.5, height: 1.05, arcStartRad: -0.2, arcEndRad: 0.2, fov: 50, progress: u });
    case 24:
      // S24 payoff: small orbit around Pak RT writing the new list on
      // the terrace (timeJump sore — afternoon light, different staging).
      // Orbit centre is the MIDPOINT of the two actors + table (not the
      // table alone): with the old centre [0, 3.5] Joko stood 1.5 m off
      // the orbit axis and his head left the 9:16 frame at every u
      // (ndc x 1.46->2.52, qa_camera G11). Joko now stands beside Pak RT
      // on the table's north side (JOKO_TERAS_BASE [0.7, 2.9]) and the
      // orbit circles their midpoint, radius 3.0 — both heads + the book
      // stay in frame at u=0/0.5/1 (worst head-box |ndc| 0.76).
      // [FIX 2026-12-07] height 1.6 -> 0.5 (camera y 2.7 -> 1.6),
      // arc -30..25 -> -15..+20, fov 44 -> 48: the old camera flew at
      // y 2.7 looking down at y 0.8, so every sightline to the actors
      // dived THROUGH the teras roof slab (box 8.6x0.08x4.0 at
      // (0,2.75,3.75), top y ~2.51 at the south edge) — R1 f1646 was
      // 100% flat orange (the slab) and f1705 a mouth sliver. The old
      // comment claiming the camera "stays OUTSIDE the roof (south of
      // edge z=5.5)" was wrong: being outside the footprint does not
      // help when the LOOK RAY crosses the slab. At y 1.6 the sightline
      // to the heads runs 0.9 m BELOW the slab (roof ray y 1.55-1.57
      // vs slab 2.47, probe-verified CLEAR at every u); the narrower arc
      // also keeps the meeting-room board out of frame at u=0.
      // lookYOffset -0.3 (look slightly down at the table) is kept.
      return orbitArcShot({ center: [(PAK_RT_TERAS_BASE[0] + JOKO_TERAS_BASE[0]) / 2, 1.1, (PAK_RT_TERAS_BASE[2] + MEJA_TERAS_POS[2]) / 2], radius: 3.0, height: 0.5, startDeg: -15, endDeg: 20, lookYOffset: -0.3, fov: 48, progress: u, t });
    case 25:
      // S25 open question: wide lateral across the halaman at dusk —
      // Pak RT + Joko + Bu Siti facing camera (south).
      // [FIX 2026-12-07] Travel +-3.0 -> +-1.5, fov 44 -> 50: the old
      // slide put the trio (2.4 m wide at 4.5 m) at |ndc| 1.46 at u=0
      // (Bu Siti half-cropped at the left edge, R1 f1778); with the
      // trio narrowed to 1.4 m (JOKO/BU_SITI_HALAMAN_BASE +-0.7) and
      // the shorter slide, worst |ndc| is 0.84. The wider fov also
      // brings the bale bambu's east edge into frame at u~0.5 (the one
      // SitePlan signature filmed in the episode).
      // [FIX 2026-12-07 R2-micro] look [0,1.3,10] -> [-0.3,1.3,10],
      // fov 50 -> 58, travel +-1.5 -> +-0.75: the bale (x -3.5..-1.5,
      // z 7.5) sat ~25-30 deg off the old sightline, so R2 stills showed
      // only a sliver and the halaman failed site_reads +
      // signatures_visible. Probe-verified variants (ndc_check.mjs):
      // look -0.6 cropped Joko (1.13); travel +-1.0 left the edu board
      // half-in at u=0 (board left edge 0.89, [BOARD_CLIPPED] 45%).
      // Final K+N wins — trio heads worst 0.86/0.90/0.90 at u=0/0.5/1
      // (limit 0.90), bale spans NDC x -0.46..-1.32 at u=0.5 (east ~60%
      // in) and fully in at u=1, board left edge 1.05 at u=0 (fully out).
      return parallaxRevealShot({ subject: [-0.3, 1.3, 10], startPos: [-0.75, 1.9, 14.5], endPos: [0.75, 1.9, 14.5], fov: 58, progress: u, t });
    default:
      return {
        pos: [MONTAGE_CAM_POS[0], MONTAGE_CAM_POS[1], MONTAGE_CAM_POS[2]],
        look: [MONTAGE_CAM_LOOK[0], MONTAGE_CAM_LOOK[1], MONTAGE_CAM_LOOK[2]],
        fov: MONTAGE_CAM_FOV,
        roll: 0,
      };
  }
}
