// Story timeline, 22 dynamic Camera Grammar v3.3 shots, rack-focus DoF
// stops & impact kicks for "Mau Uduk Gak"
// (mau-uduk-gak, RETIMED 64.6 s @ 30fps = 1938f).
//
// TIMING — REAL (retimed 2026-12-06 from the real ElevenLabs
// `voice/words.json`: 154 words, last word ends 64.59 s, 2.39 w/s).
// Every shot starts on the first word of its phrase and ends on the next
// shot's first word, so inter-beat pauses ride on the outgoing shot's tail
// (jamu-air-gula retime precedent). Shot starts are round(word.s * 30);
// split lines cut at the phrase boundary (L7 "Helm", L10 "Semua",
// L12 "Kuping", L13 "Itu"/"Warren", L14 "Sambil"). Shortest shots are
// real voice timings, not padding: S8 "Helm saya mana?" = 30f (1.0 s),
// S14 "Namanya mondegreen." = 32f (1.1 s). Longest shot S22 = 172f
// (5.7 s, under the 6.5 s [CHECK SHOTS] cap); mean shot 2.94 s.
//
// ROOT CAUSE — gh_street_mau_uduk_gak_b6 (found by qa_occlusion /
// qa_sightline, 2026-12-06): the e10 street's bend-corner house b6 has a
// SOLID body x -3.81..2.17, z -2.40..1.88, y 0..3.27 — it spans the main
// road at the bend, leaving only a 1.13 m clear lane on the east
// (x 2.17..3.3). The earlier roll checker measured a WRONG house list
// (child13 body x -6.1..-0.2, "2.45 m clear") — the real builder replay
// (which the gates + the render use) shows b6 blocking the road. So:
//   - the motor NEVER rides the main leg at x=1.0 through z -2.4..1.88;
//     it uses the east lane (x=2.7) past b6, on-screen (S10) and
//     off-screen (S3 transit, S9 reposition);
//   - S4/S6 cameras sit SOUTH of Bu Siti (looking north) — a north
//     camera looks straight through b6's south wall;
//   - S11's push-in runs SOUTH-EAST (5.5, 2.4, 12.5)->(3.5, 1.8, 10.0)
//     at fov 64, looking at the side-leg rider-cluster centroid
//     (-8, 1.3, 6.2) so all 7 side-leg riders fit head-to-wheel
//     (FIX 2026-12-06: the old (6,3,12)->(4,2.5,10) fov 55 frame held
//     only 2 riders — the cluster spans ~50 deg but portrait half-FOV
//     is ~16 deg). The north crane stays IMPOSSIBLE: b6's roof
//     (y<=5.86) + b5's east face (x=-4.34, y<=6.46) + the pole (c23)
//     block every north->south ray to the side leg; the south-east ray
//     stays at z>=10 (south of b6's south face z=3.14) and is clear of
//     b5/b6, the pole and the cables.
//   - S12 is re-staged onto the SIDE LEG (over-shoulder west->east);
//     the old anchor (-3.3,-3) sat behind b6's east wall.
// The warung (hero lot left z=-11) is CLEAR; the bend, the lapangan and
// the vista are unchanged — only the bend-corner transit is re-routed.
//
// Scene taxonomy: `scene` encodes the BLUEPRINT's stagings of the ONE
// exterior location — `street_bend` (road / bend / motor shots),
// `warung_front` (confessionals at the warung), `cutaway_lab` (Lab Suara
// diorama), `teras_rt` (terrace callback set) — so the episode's
// mockumentary shape (confessionals interleaved with motor + crowd beats)
// is visible to the gates. L090's "ONE exterior location" is about world
// geometry (one street build, no collapse), not shot taxonomy: the bench
// and the street are different stagings of the same lot. Dissolves follow
// Rule B on the boundaries: 12f on a scene change, 8f where the scene
// stays (S7/S9/S11/S12), `cut` ONLY on S20 (same subject, size change +
// camera movement in the incoming shot).
// Bright-afternoon light (light "day" + midday profile override in
// world.ts; cutaway chamber is "indoor" with its own warm lamps).
// 2D-welded handheld phone only (HeldProp kind "phone", never a 3D
// socket), zero green-white signboards.
//
// Deviations from BLUEPRINT (flagged for the coordinator):
//  - S1 macro: blueprint says "dist ~1.6 m" — the camera sits 1.6 m from
//    the phone (offset [0.5, 0.35, 1.5]), NOT the 0.71 m the breakdown's
//    beat-1 camera implied; a real 0.55 m phone standee would overflow
//    the frame at 0.71 m with fov 34.
//  - S7: blueprint says `followTrackShot` — the camera is FIXED at the
//    bend mouth (2.0, 1.7, 9.0) and only the LOOK tracks Pak Udin's true
//    motor position as he pushes east toward it (a followTrack offset
//    would drag the camera 10 m east onto the lapangan). The look tracks
//    the TRUE position (G1), never +k*u drift.
//  - S9 Dutch tilt: blueprint says `dutchReactionShot` — that helper
//    puts the camera SOUTH of the subject, but the confessional camera
//    is EAST of Pak RT (warung behind him). Implemented as fullCam with
//    roll 8 deg (the roll value is what the gate reads).
//  - S12 over-shoulder: blueprint gives the exact camera (2.2, 2.3, -2)
//    — distBack 4.2 m, height 2.3 m (G4). The overShoulderShot helper
//    puts the camera south-east of the anchor instead, so the shot uses
//    fullCam at the blueprint position (the G4 numbers are what the gate
//    measures).
//  - S15 two-shot: the blueprint's "dist 3.1 m" cannot hold two
//    characters 2.8 m apart in a 9:16 frame (needs ~8.6 m). Staged
//    closer instead: Pak Udin and Bu Siti step toward each other
//    (off-screen during S14) to 1.6 m apart, camera 6.1 m east.
//  - S19 dolly: the blueprint's macro look (0.6, 0.8, 80.0) misses the
//    phone (0.9, 1.05, 79.6) by ~0.5 m — the macro looks AT the phone.
//  - S13 rack focus: fromTarget is the motor row / crowd at (-2.6, 1.2,
//    -2) (8.5 m south), not the bend riders — the crowd behind Pak RT
//    in THIS shot is the parked row, and the rack starts at f911 (the
//    shot start, satisfying G10) and ends f961 (face).
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  crashZoomShot,
  driftCam,
  followTrackShot,
  fullCam,
  glide,
  lerp,
  macroInsertShot,
  parallaxRevealShot,
  rackFocusDof,
  shotAt,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BU_SITI_BASE,
  HP_DOCK_POS,
  HP_TERAS_POS,
  MOTOR_SITI_HOME,
  PAK_RT_BASE,
  PAK_RT_COUNTER,
  PAK_UDIN_BASE,
  PAK_UDIN_S12_POS,
  TERAS_RT_POS,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 1938; // 64.6s @ 30fps (RETIMED from real voice/words.json — last word ends 64.59 s)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (11 beats, 22 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 3, 7: 4, 8: 4, 9: 4, 10: 5,
  11: 6, 12: 6, 13: 6, 14: 7, 15: 7, 16: 8, 17: 8, 18: 9, 19: 10,
  20: 10, 21: 11, 22: 11,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [0, 1.35, 140]). */
export const CUTAWAY_Z = 140;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 38, light: "day", scene: "warung_front", subject: "hp_pak_rt" },
  { id: 2, a: 38, b: 80, light: "day", scene: "street_bend", subject: "bu_siti_moto", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 80, b: 172, light: "day", scene: "warung_front", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 172, b: 261, light: "day", scene: "street_bend", subject: "bu_siti", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 261, b: 356, light: "day", scene: "warung_front", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 356, b: 417, light: "day", scene: "street_bend", subject: "bu_siti", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 417, b: 497, light: "day", scene: "street_bend", subject: "pak_udin_moto", transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 497, b: 527, light: "day", scene: "warung_front", subject: "pak_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 527, b: 595, light: "day", scene: "warung_front", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 595, b: 715, light: "day", scene: "street_bend", subject: "bu_siti_moto", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 715, b: 801, light: "day", scene: "street_bend", subject: "crowd", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 801, b: 911, light: "day", scene: "street_bend", subject: "pak_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 911, b: 1056, light: "day", scene: "warung_front", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1056, b: 1088, light: "indoor", scene: "cutaway_lab", subject: "rig_lab_suara", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1088, b: 1190, light: "day", scene: "warung_front", subject: "pak_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1190, b: 1273, light: "indoor", scene: "cutaway_lab", subject: "rig_lab_suara", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1273, b: 1387, light: "day", scene: "warung_front", subject: "bu_siti", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1387, b: 1475, light: "indoor", scene: "cutaway_lab", subject: "rig_lab_suara", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1475, b: 1539, light: "day", scene: "teras_rt", subject: "hp_pak_rt_teras", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 20, a: 1539, b: 1668, light: "day", scene: "teras_rt", subject: "pak_rt", transition: "cut" },
  { id: 21, a: 1668, b: 1766, light: "day", scene: "street_bend", subject: "bu_siti", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1766, b: TOTAL, light: "day", scene: "warung_front", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
];

export const KICKS: Kick[] = [
  { t: 0.5, amp: 0.04, dur: 6 }, // Hook punch: "Mau uduk nggak?" — S1 macro HP (f0)
  { t: 23.83, amp: 0.05, dur: 7 }, // Crowd arrival: "Lima menit kemudian, sekampung datang" — S11 wide (f715)
  { t: 51.3, amp: 0.045, dur: 7 }, // Callback spelling: "U, D, U, K!" — S20 (f1539)
  { t: 55.6, amp: 0.05, dur: 7 }, // CrashZoom punch: "Oh, uduk! Dari tadi kek!" — S21 (f1668)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.5, focus: () => [HP_DOCK_POS[0], HP_DOCK_POS[1] + 0.28, HP_DOCK_POS[2]] },
  { f: 38, cInf: 12.5, focus: (f) => { const m = buSitiMotorPosAt(f); return [m.x, 1.15, m.z]; } },
  { f: 80, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 172, cInf: 12.5, focus: () => [MOTOR_SITI_HOME[0], 1.45, MOTOR_SITI_HOME[2]] },
  { f: 261, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 356, cInf: 12.5, focus: () => [MOTOR_SITI_HOME[0], 1.45, MOTOR_SITI_HOME[2]] },
  { f: 417, cInf: 12.5, focus: (f) => { const m = pakUdinMotorPosAt(f); return [m.x - 0.6, 1.48, m.z]; } },
  { f: 497, cInf: 14.0, focus: () => [PAK_UDIN_BASE[0], 1.45, PAK_UDIN_BASE[2]] },
  { f: 527, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 595, cInf: 12.5, focus: (f) => { const m = buSitiMotorPosAt(f); return [m.x, 1.15, m.z]; } },
  { f: 715, cInf: 11.0, focus: () => [-8.0, 1.3, 6.2] }, // S11 subject (rider-cluster centroid, FIX 2026-12-06)
  { f: 801, cInf: 12.0, focus: () => [PAK_UDIN_S12_POS[0], 1.45, PAK_UDIN_S12_POS[2]] },
  // S13 rack focus: crowd (motor row, 8.5 m south) -> Pak RT face.
  { f: 911, cInf: 14.0, focus: () => [-2.6, 1.2, -2] },
  rackFocusDof({ fromTarget: [-2.6, 1.2, -2], toTarget: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], startF: 916, endF: 961, cInf: 14.0 }),
  { f: 1056, cInf: 10.5, focus: () => [-0.95, 1.4, CUTAWAY_Z] },
  { f: 1088, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1190, cInf: 10.5, focus: () => [0.3, 1.3, CUTAWAY_Z] },
  { f: 1273, cInf: 14.0, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 1387, cInf: 10.5, focus: () => [1.28, 1.2, CUTAWAY_Z] },
  { f: 1475, cInf: 10.5, focus: () => [HP_TERAS_POS[0], HP_TERAS_POS[1], HP_TERAS_POS[2] - 0.05] },
  // S19 dolly: focus pulls phone -> Pak RT face as the camera dollies out.
  rackFocusDof({ fromTarget: [HP_TERAS_POS[0], HP_TERAS_POS[1], HP_TERAS_POS[2] - 0.05], toTarget: [TERAS_RT_POS[0], 1.45, TERAS_RT_POS[2]], startF: 1485, endF: 1525, cInf: 12.0 }),
  { f: 1539, cInf: 14.0, focus: () => [TERAS_RT_POS[0], 1.45, TERAS_RT_POS[2]] },
  { f: 1668, cInf: 13.0, focus: () => [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]] },
  { f: 1766, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1836, cInf: 11.0, focus: () => [-5.7, 1.5, -11] },
];

// ---------------------------------------------------------------------------
// Motor trajectories (deterministic, frame-indexed). world.ts imports these
// for the motorbike rigs + riders; cameraFor uses them for followTrack.
// L120: riders stay SEATED on the bike, never teleport to stand mid-ride
// (dismounts happen OFF-SCREEN between shots, next to the stopped bike).
// ---------------------------------------------------------------------------
const ss = (u: number): number => {
  const x = clamp01(u);
  return x * x * (3 - 2 * x);
};

/** Bu Siti's motor: uses the EAST LANE (x=2.7) past b6 — the bend-corner
 * house b6 (body x -3.81..2.17, z -2.40..1.88) blocks the main leg at x=1.0,
 * leaving only x 2.17..3.3 (1.13 m) clear. The motor NEVER rides x=1.0
 * through z -2.4..1.88, on-screen or off: S3 transit + S9 reposition +
 * S10 ride all swing east to x=2.7 before passing b6's latitude. */
export function buSitiMotorPosAt(frame: number): {
  x: number; z: number; yaw: number; steer: number; kickDown01: number; bumpY: number; lampOn: boolean; odemeters: number;
} {
  // f0..38 (S1 macro): approaching from the north, off-screen.
  if (frame < 38) {
    return { x: 1.0, z: -14, yaw: 0, steer: 0, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: 0 };
  }
  // S2 (f38..80): rides SOUTH toward camera, z -14 -> -4, yaw 0 (facing +Z / south).
  if (frame < 80) {
    const u = clamp01((frame - 38) / 42);
    const z = -14 + u * 10;
    return { x: 1.0, z, yaw: 0, steer: Math.sin(u * 4) * 0.03, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: u * 10 };
  }
  // f80..142 (S3, off-screen): continues south via the EAST LANE —
  // east to x=2.7, south past b6, west back to (1.0, 2.5), then stops.
  if (frame < 142) {
    const u = clamp01((frame - 80) / 62);
    let x = 1.0;
    let z = -4;
    if (u < 0.3125) {
      const v = ss(u / 0.3125);
      x = 1.0 + v * 1.7;
    } else if (u < 0.8125) {
      const v = (u - 0.3125) / 0.5;
      x = 2.7;
      z = -4 + v * 6.5;
    } else {
      const v = ss((u - 0.8125) / 0.1875);
      x = 2.7 - v * 1.7;
      z = 2.5;
    }
    return { x, z, yaw: 0, steer: 0, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: 10 + u * 6.5 };
  }
  // f142..172: parked at (1.0, 2.5), kickstand deploys.
  if (frame < 172) {
    const u = clamp01((frame - 142) / 30);
    return { x: 1.0, z: 2.5, yaw: 0, steer: 0, kickDown01: ss(u), bumpY: 0, lampOn: false, odemeters: 16.5 };
  }
  // S4/S6/S7/S8 (f172..527): parked at MOTOR_SITI_HOME, kickstand down, rider seated.
  if (frame < 527) {
    return { x: 1.0, z: 2.5, yaw: 0, steer: 0, kickDown01: 1, bumpY: 0, lampOn: false, odemeters: 16.5 };
  }
  // f527..595 (S9, off-screen): walks the bike EAST to the clear lane (2.7, 2.5)
  // so S10 can ride north past b6 without crossing its body.
  if (frame < 595) {
    const u = clamp01((frame - 527) / 68);
    const x = 1.0 + ss(u) * 1.7;
    return { x, z: 2.5, yaw: 0, steer: 0, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: 16.5 + ss(u) * 1.7 };
  }
  // S10 (f595..715): rides NORTH up the east lane (x=2.7), z 2.5 -> -5.7,
  // yaw PI (facing -Z / north) — a slow, resigned 2.05 m/s ride ("ya sudah").
  // She STOPS at (2.7, -5.7), north of b6; the turn NW to the warung curb
  // (-2.6, -11) happens OFF-SCREEN during the S10->S11 dissolve (12f).
  // The old in-shot turn (f885..940) is gone: the sightline gate's path
  // sweep interpolates camera/look LINEARLY first->last, and a turn across
  // b6 in one shot makes that straight line cut through b6's body
  // (O2 S10 path u=0.11/0.22). The ride is one straight north run, so the
  // sweep is a north-south line at x=2.7 (east of b6, clear).
  if (frame < 715) {
    const u = clamp01((frame - 595) / 120);
    const z = 2.5 - u * 8.2;
    return { x: 2.7, z, yaw: Math.PI, steer: 0, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: 18.2 + u * 8.2 };
  }
  // f715+ (S11..S22): parked at the warung curb (-2.6, -11), facing north, kickstand down.
  // Bu Siti dismounts OFF-SCREEN between S10 and S11 and stands at BU_SITI_BASE.
  return { x: -2.6, z: -11, yaw: Math.PI, steer: 0, kickDown01: 1, bumpY: 0, lampOn: false, odemeters: 30.7 };
}

/** Pak Udin's motor: pushed EAST along the side leg (z=6.3), then parked at the bend's north edge. */
export function pakUdinMotorPosAt(frame: number): {
  x: number; z: number; yaw: number; steer: number; kickDown01: number; bumpY: number; lampOn: boolean; odemeters: number;
} {
  // f0..417: waiting off-screen at the side leg's west end.
  if (frame < 417) {
    return { x: -14, z: 6.3, yaw: Math.PI / 2, steer: 0, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: 0 };
  }
  // S7 (f417..497): pushes EAST, x -14 -> -4, z 6.3, yaw PI/2 (facing +X / east).
  if (frame < 497) {
    const u = clamp01((frame - 417) / 80);
    const x = -14 + u * 10;
    return { x, z: 6.3, yaw: Math.PI / 2, steer: 0, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: u * 10 };
  }
  // f497..527 (S8, off-screen): pushes NORTH to the bend's north edge, parks at (-4, 8.8)
  // — clear of the S11 crowd lanes (z 5.0..7.6) and of child16 (z >= 9.4).
  if (frame < 527) {
    const u = clamp01((frame - 497) / 30);
    const s = ss(u);
    const z = 6.3 + s * 2.5;
    return { x: -4, z, yaw: Math.PI / 2, steer: 0, kickDown01: ss(clamp01((u - 0.7) / 0.3)), bumpY: 0, lampOn: false, odemeters: 10 + s * 2.5 };
  }
  // f527+: parked at (-4, 8.8), kickstand down.
  return { x: -4, z: 8.8, yaw: Math.PI / 2, steer: 0, kickDown01: 1, bumpY: 0, lampOn: false, odemeters: 12.5 };
}

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // S1 macro HP on the counter: "MAU UDUK NGGAK?" fills the frame.
      // Pak RT is voice-only (speakerphone) — he stands 1.65 m west of the
      // phone, OFF-FRAME: a shopkeeper behind the 1.08 m counter has his
      // waist (y=0.9) hidden by the counter from any east camera, which
      // the gate reads as [HERO_OCCLUSION] (O2 S1 f0..f59). Camera 1.6 m
      // EAST of the phone (offset [1.5, 0.35, 0.5]) — the old south-east
      // offset put the warung's NE teak column (-4.44, -9.04) 0.28 m in
      // front of the lens, slicing the frame (O2 [CHARACTER_VISIBILITY] +
      // [OCCLUSION_FACE]).
      return driftCam(
        fullCam(macroInsertShot({ target: [HP_DOCK_POS[0], HP_DOCK_POS[1] + 0.28, HP_DOCK_POS[2]], offset: [1.5, 0.35, 0.5], fov: 34 })),
        u,
        { push: 0.02, fovDelta: -0.5 },
      );
    case 2: {
      // S2 followTrack: Bu Siti rides SOUTH toward camera on the east side;
      // camera 3 m south-east of her, retreating as she approaches.
      const m = buSitiMotorPosAt(f);
      return followTrackShot({
        actorPos: [m.x, 0, m.z],
        offset: [2.2, 1.6, 2.0],
        lookOffset: [0, 1.15, -0.35],
        fov: 44,
        t,
      });
    }
    case 3:
      // S3 confessional Pak RT: camera EAST of him, warung front behind.
      return driftCam(
        fullCam({ pos: [-0.6, 1.55, -11], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 }),
        u,
        { push: 0.2, fovDelta: -1.0 },
      );
    case 4:
      // S4 Bu Siti parked at the bend edge, faces north (camera). Camera
      // SOUTH of her (1.5, 1.5, 6.0), looking north — a north camera looks
      // straight through b6's south wall (she parks 0.6 m south of it).
      // Background: b6's windowed south face + the main leg north.
      return driftCam(
        fullCam({ pos: [1.5, 1.5, 6.0], look: [MOTOR_SITI_HOME[0], 1.45, MOTOR_SITI_HOME[2]], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 5:
      // S5 confessional Pak RT from the SOUTH-EAST (diversity vs S3/S8),
      // daun-wrapped nasi uduk bundle on the counter in the foreground.
      return driftCam(
        fullCam({ pos: [-0.6, 1.5, -13.5], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 }),
        u,
        { push: 0.2, fovDelta: -1.0 },
      );
    case 6:
      // S6 MCU low angle on the motor; motor mirror (spion) at the frame
      // edge. Camera SOUTH of the bike (1.6, 1.35, 4.5), looking north-west
      // — the old north-east low camera looked through the bike's own box
      // (motor:motoSiti, top y=1.22) and through b6's south wall.
      return driftCam(
        fullCam({ pos: [1.6, 1.35, 4.5], look: [MOTOR_SITI_HOME[0], 1.45, MOTOR_SITI_HOME[2]], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 7: {
      // S7 Pak Udin pushes his motor EAST along the side leg toward the
      // bend-mouth camera. The camera is FIXED at the bend mouth (it must
      // not be dragged east by a followTrack offset); only the LOOK tracks
      // his TRUE motor position (G1) as he walks toward it and grows in frame.
      const m = pakUdinMotorPosAt(f);
      // Look tracks PAK UDIN's head (he walks 0.6 m WEST of / behind his
      // motor) — the old look tracked the motor itself, so the centre ray
      // hit the motor's own box 0.48 m before the look point (O2).
      return {
        pos: [2.0 - 0.5 * u, 1.7, 9.0],
        look: [m.x - 0.6, 1.48, m.z],
        fov: 48,
        roll: 0,
      };
    }
    case 8:
      // S8 confessional Pak Udin from the NORTH-EAST (diversity vs S3/S5).
      return driftCam(
        fullCam({ pos: [-0.6, 1.55, -9.8], look: [PAK_UDIN_BASE[0], 1.45, PAK_UDIN_BASE[2]], fov: 42 }),
        u,
        { push: 0.2, fovDelta: -1.0 },
      );
    case 9:
      // S9 Dutch tilt 8 deg confessional Pak RT (camera EAST, warung behind).
      // CU PUNCH-IN (shot-contrast fix, preflight run 4): the old camera
      // (-0.6, 1.55, -9.5, dist 2.9 m) framed Pak RT almost identically to
      // S8's Pak Udin MCU (size x1.12, angle 15 deg — the cut was not
      // felt). The camera now sits 1.35 m closer ALONG THE SAME RAY toward
      // Pak RT (dist 1.74 m, framing width 1.34 m vs S8's 2.66 m: size
      // x1.99, aim 1.05) — a real dolly punch-in on his correction
      // "Bukan dijemput! Saya cuma nawarin nasi uduk!". Same ray, so the
      // sightline can only be clearer than the proven S3/S9 line; the
      // counter/display case sit WEST of Pak RT, the camera stays east.
      return driftCam(
        fullCam({ pos: [-1.78, 1.51, -10.16], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42, roll: (8 * Math.PI) / 180 }),
        u,
        { push: 0.2, fovDelta: -1.0 },
      );
    case 10: {
      // S10 followTrack: Bu Siti rides AWAY (bodyBack) north to the warung
      // curb via the east lane (x=2.7) past b6. REAR TRACK — camera directly
      // SOUTH of her (offset [0, 1.7, 3.3]), looking north at her back:
      // the old north-east offset put the camera east of b6's wall while
      // the motor was west of it, so the wall cut the sightline, and the
      // camera (3.3 m behind her) would have clipped through b6 as she
      // rode north. Rear track keeps camera + motor in the same lane.
      const m = buSitiMotorPosAt(f);
      return followTrackShot({
        actorPos: [m.x, 0, m.z],
        offset: [0, 1.7, 3.3],
        lookOffset: [0, 1.15, 0.35],
        fov: 44,
        t,
      });
    }
    case 11:
      // S11 WIDE BEND: push-in from the SOUTH-EAST (5.5, 12.5) to
      // (3.5, 10.0), looking north-west at the side-leg rider cluster
      // (subject = cluster centroid (-8, 1.3, 6.2)), fov 64.
      // FIX 2026-12-06 (S11 subject_visible f796): the old push-in
      // (6, 3, 12)->(4, 2.5, 10) at fov 55 looked at (-4, 1.2, 4) — the
      // 7 side-leg riders span ~50 deg of azimuth from there but the
      // portrait half-FOV is only ~16 deg, so only 2 riders (the
      // easternmost) were in frame, the leftmost cut at the edge, and
      // the shadowed near road filled ~45% of the frame. The new frame
      // fits ALL 7 side-leg riders head-to-wheel at u=0/0.5/0.94
      // (projection-verified: 7 FULL at every sample; the 2 main-leg
      // riders stay out of frame, which is fine — the brief needs >= 5).
      // Camera is lower (2.4->1.8 m, near rider eye level) and the look
      // is near-level (pitch -2.4 deg vs -7.4 deg), so the horizon rises
      // and the riders sit in the frame's middle band instead of above
      // a black wedge. Bend-mouth pole (-4, 3.6) stays out of frame
      // (ndc x ~1.15); path stays x >= 3.5, z >= 10, clear of b6
      // (z <= 1.88), the bench (4.5, 7.4) and every horizon tree
      // (none within 10 m of the path).
      return parallaxRevealShot({
        subject: [-8.0, 1.3, 6.2],
        startPos: [5.5, 2.4, 12.5],
        endPos: [3.5, 1.8, 10.0],
        progress: u,
        fov: 64,
        t,
      });
    case 12:
      // S12 over-shoulder crowd, re-staged onto the SIDE LEG (west -> east):
      // camera (-11, 2.3, 9.0), anchor villager's shoulder at the frame edge
      // (south edge of the side leg), Pak Udin mid-ground speaking, riders
      // beyond. The old camera (2.2, 2.3, -2) sat 0.03 m from b6's east wall
      // and its anchor (-3.3, -3) stood behind that wall (O2 [HERO_OCCLUSION]
      // 5/5 rays). distBack ~3.7 m, height 2.3 m (moved 1 m east so the beat-6 speaker distance to Pak Udin is 4.8 m, under the 5.8 m [SPEAKER_FRAMING] cap).
      // FIX 2026-12-06 (S12 hero_visible f856): Pak Udin moved
      // (-6, 7.5)->(-6.8, 6.8) — he now stands 1.2 m east of his parked
      // bike, at -4.4 deg off the look axis while the anchor sits at
      // +7.2 deg: 11.4 deg centre separation vs 8.7 deg needed for two
      // ~0.55 m toon heads, so his whole face (eyes + mouth + chin) is
      // clear of the anchor's head at every frame of the shot.
      // Camera + anchor UNCHANGED.
      return driftCam(
        fullCam({ pos: [-11, 2.3, 9.0], look: [-4, 1.2, 6.0], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 13:
      // S13 rack focus crowd -> face: camera NORTH of Pak RT looking SOUTH
      // (cross-axis); parked motors + crowd blurred behind him (south).
      return driftCam(
        fullCam({ pos: [-0.6, 1.6, -14.5], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 14:
      // S14 cutaway Lab Suara block 1: word cards UDUK/DUDUK/WUDHU + rings.
      return parallaxRevealShot({
        subject: [-0.95, 1.4, CUTAWAY_Z],
        startPos: [-3.55, 1.7, 144.6],
        endPos: [-3.0, 1.65, 143.8],
        progress: u,
        fov: 48,
        t,
      });
    case 15:
      // S15 two-shot at the warung: Pak Udin + Bu Siti stepped toward each
      // other (1.6 m apart, off-screen during S14); camera 6.1 m east.
      return driftCam(
        fullCam({ pos: [2.8, 1.55, -11], look: [-3.3, 1.45, -11], fov: 44 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 16:
      // S16 cutaway Lab Suara block 2: wave ribbon + "U" tile in the gap.
      return parallaxRevealShot({
        subject: [0.3, 1.3, CUTAWAY_Z],
        startPos: [-2.3, 1.6, 144.2],
        endPos: [-1.9, 1.55, 143.6],
        progress: u,
        fov: 48,
        t,
      });
    case 17:
      // S17 MCU Bu Siti realization; Pak Udin's shoulder foreground (back 3/4).
      return driftCam(
        fullCam({ pos: [-0.8, 1.55, -9.6], look: [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 18:
      // S18 cutaway Lab Suara block 3: bar graph UDUK vs DUDUK + Warren caption.
      return parallaxRevealShot({
        subject: [0.9, 1.25, CUTAWAY_Z],
        startPos: [-2.2, 1.6, 145.2],
        endPos: [-1.8, 1.55, 144.4],
        progress: u,
        fov: 48,
        t,
      });
    case 19: {
      // S19 Teras RT, timeJump (Besoknya): macro HP on the terrace table,
      // pull-back reveal — FIXED look on the phone's SCREEN surface
      // (z = HP z - 0.05, just north of the phone's north face), camera
      // pulls back north + fov widens 34->54, DoF racks phone -> face, and
      // Pak RT is revealed in the background (south-west). The WIDE end
      // (cam (0,1.55,75.5), fov 54) frames the whole terrace table, the
      // east pot, both windows, the wall + limasan eave, the hanging lamp
      // and Pak RT at the frame edge — the terrace finally reads as a
      // place, not a flat wall (stills f1507/f1545). The old end
      // (0,1.55,77.5, fov 42) framed only the phone against bare plaster.
      // S20 is his medium shot on the terrace, so the reveal lands there.
      // The old dolly (look macro -> MCU) is dropped: the sightline gate's
      // path sweep interpolates look LINEARLY first->last, and the straight
      // line from the screen (on the phone's north face) to Pak RT's face
      // (south of the phone) passes THROUGH the phone's body (hpTerasBody)
      // — no look endpoint fixes it, and the eased-look arc only fixes the
      // actual path, not the gate's linear sweep (O2 S19 path u=0.22).
      const k = glide(u);
      const screenZ = HP_TERAS_POS[2] - 0.05;
      return {
        pos: [lerp(1.5, 0, k), lerp(1.2, 1.55, k), lerp(78.6, 75.5, k)],
        look: [HP_TERAS_POS[0], HP_TERAS_POS[1], screenZ],
        fov: lerp(34, 54, k),
        roll: 0,
      };
    }
    case 20:
      // S20 spelling "U, D, U, K!" at the terrace — MEDIUM shot on the
      // terrace, NOT a tight CU. The old telephoto CU (fov 24 at dist
      // 2.7 m, framing width 1.15 m) framed only Pak RT's face against a
      // flat bare wall: no depth layers, no terrace read (stills f1507/
      // f1545). The camera now sits 4.2 m out (0,1.55,76.3), fov 40
      // (framing width 3.06 m at Pak RT, ~50% frame height): Pak RT
      // medium with the house wall + door edge + window + limasan eave
      // behind him, the chair + table edge + both terrace pots flanking
      // him — 3 depth layers. Same south ray as the proven S20 line
      // (x=0, look at Pak RT), only further back, so the sightline +
      // occlusion rays are the same line. Shot contrast vs S19 end
      // (width 4.26 m): size x1.39, so the cut is still felt.
      return driftCam(
        fullCam({ pos: [0, 1.55, 76.3], look: [TERAS_RT_POS[0], 1.45, TERAS_RT_POS[2]], fov: 40 }),
        u,
        { push: 0.25, fovDelta: -1.0 },
      );
    case 21:
      // S21 crashZoom on Bu Siti laughing: toFov 36 (>= 34, G3), face whole at u=1.
      return crashZoomShot({
        target: [BU_SITI_BASE[0], 1.45, BU_SITI_BASE[2]],
        fromPos: [-0.5, 1.55, -9.6],
        fromFov: 50,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.8,
        t,
      });
    case 22: {
      // S22 deadpan + CTA: pull-back dolly MCU -> wide, whole warung + bend.
      // Last frame = whole warung, NO fade. Look STAYS on Pak RT (he stays
      // centred; the warung + bend are revealed behind him). The old end
      // look (-5.7, -11, inside the warung behind the counter) made the
      // gate treat it as the speaker's face: the face-edge ray hit the
      // counter/display case (O2 S22 f2044) and the crown ray hit the
      // sachet strip at sx=-0.87 (O2 S22 f2044/f2011 crown). End is EAST
      // (x=6.0, lapangan's south-west corner, clear of the umbul-umbul
      // poles at x=4.5/z<=-8 and the bench at (8.5, -14)).
      const k = glide(u);
      return {
        pos: [lerp(-0.6, 6.0, k), lerp(1.55, 2.8, k), lerp(-11, -4, k)],
        look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]],
        fov: lerp(42, 55, k),
        roll: 0,
      };
    }
    default:
      return fullCam({ pos: [-0.6, 1.55, -11], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [-0.6, 1.55, -11], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 });
}

// Re-export for world.ts staging convenience.
export { PAK_RT_COUNTER };
