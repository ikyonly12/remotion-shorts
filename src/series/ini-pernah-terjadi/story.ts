// Story timeline, 22 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Ini Pernah Terjadi" (Deja Vu)
// (ini-pernah-terjadi, RETIMED 65.3 s @ 30fps = 1959f).
//
// TIMING — REAL (retimed 2026-12-07 from the real ElevenLabs
// `voice/words.json`: 150 words, last word ends 65.32 s, 2.32 w/s).
// Every shot starts on the first word of its phrase and ends on the next
// shot's first word, so inter-beat pauses ride on the outgoing shot's tail
// (jamu-air-gula retime precedent). Shot starts are round(word.s * 30);
// split lines cut at the phrase boundary (L2 "Rute"/"kucing", L6 "Yang",
// L11 "Dan"/"Yang", L12 "Yang pasti", L13 "Bilang", L14 "Itu").
// Longest shots are the edu overlay slices: S16 = 170f (5.7 s), S6 =
// 152f (5.1 s) — both under the 6.5 s [CHECK SHOTS] cap; mean shot
// 2.97 s (format band 2.5-3.0 s). Shortest shots are real voice timings,
// not padding: S4 "kucing yang sama." = 29f (1.0 s), S8 "Mbak Rini tidak
// jatuh." = 49f (1.6 s).
//
// RETIME OPSI A 2026-12-07 20:xx WIB: 3 lines re-voiced (L5/L6/L14,
// Bu Siti -> Mbak Rini, voice id_female); TOTAL 1926 -> 1959f (+33f).
// L5/L6 grow +0.22 s (S7/S8 boundaries shift), L14 grows +0.91 s
// (S21/S22 shift +1.12 s). "kesandung" lands at 25.24 s again by
// coincidence (new L6 is longer but starts earlier) — KICK t unchanged.
//
// GEOMETRY — from SITE_PLAN.md (SitePlan v2 roll, seed 893837), NOT yet
// measured against a built street: the world worker MUST verify every
// base against the real `createVillageStreet` replay before stills
// (see breakdown.ts header). Hero lot RIGHT z=-9.5 (warung centre
// [5.5, 0, -9.5], front faces WEST); road |x| <= 2.4, z -24..24.
// Speakers stand on the road east edge (x=2.0 / 1.5 / 1.0), never behind
// the counter. Mbak Rini stands 1.0 m lateral from Pak RT (never on his
// camera axis, L045).
//
// Scene taxonomy: `scene` encodes the BLUEPRINT's stagings of the TWO
// exterior locations — `street_klaster` (cold open / rewind / trials /
// twist) and `pos_satpam` (the dukun beat S12-S14, staged at the gate
// zone at the north end of the SAME rolled site: portal + pos satpam +
// flag pole, z -17..-20) — plus `cutaway_alarm` (the Alarm Familiaritas
// overlay diorama).
// OPSI A 2026-12-07: the gate zone is a second LOCATION (distinct
// staging, structures, camera grammar), not a second rolled street:
// qa_site_plan validates EVERY createVillageStreet call against the
// single SITE_PLAN (a second seed/layout = [SITE_PLAN_DRIFT]) and
// qa_world_collapse fails duplicate seeds, so a literal second street
// cannot exist in this repo's gates. mau-uduk-gak precedent: 3 scene
// labels inside one rolled site.
// Dissolves follow Rule B: 12f on a scene/subject/time change, 8f where
// the subject stays (S3/S6/S7/S10/S16/S17/S18/S22), `cut` ONLY on S20
// (same subject Pak RT, size change x1.5 + driftCam push in the incoming
// shot). TimeJumps: S2 (BACKWARD late morning -> early morning, said in
// the narration "Tiga jam sebelumnya") and S21 (forward to TOMORROW
// morning, said in L13 "Besok pagi").
// Bright-morning light (light "day" + fresh-green profile override in
// world.ts; cutaway chamber is "indoor" with its own warm lamps).
// No macroInsertShot in this episode (no phone close-up); the closest
// macro is the S4 cat, framed as a low close-up, not a macro rig.
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  driftCam,
  followTrackShot,
  fullCam,
  glide,
  lerp,
  parallaxRevealShot,
  shotAt,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  AYAM_POS,
  MBAK_RINI_BASE,
  KUCING_POS,
  MOTOR_RINI_HOME,
  PAK_RT_BASE,
  PAK_RT_GATE,
  PAK_RT_STOP,
  PAK_UDIN_GATE,
} from "./breakdown";

import rawWords from "./voice/words.json";

export const TOTAL = 1959; // 65.3s @ 30fps (RETIMED from real voice/words.json — last word ends 65.32 s; OPSI A re-voice 2026-12-07)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (13 beats, 22 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 2, 5: 3, 6: 4, 7: 5, 8: 5, 9: 5, 10: 6,
  11: 7, 12: 8, 13: 9, 14: 9, 15: 10, 16: 10, 17: 11, 18: 11, 19: 12,
  20: 12, 21: 13, 22: 13,
};

/** Cutaway chamber centre (breakdown CUTAWAY_CORE = [0, 1.35, 140]). */
export const CUTAWAY_Z = 140;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 101, light: "day", scene: "street_klaster", subject: "pak_rt" },
  { id: 2, a: 101, b: 188, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 3, a: 188, b: 313, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 313, b: 342, light: "day", scene: "street_klaster", subject: "kucing", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 342, b: 443, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 443, b: 595, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 595, b: 657, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 657, b: 706, light: "day", scene: "street_klaster", subject: "mbak_rini_moto", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 706, b: 809, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 809, b: 874, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 874, b: 1011, light: "day", scene: "street_klaster", subject: "ayam", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 1011, b: 1117, light: "day", scene: "pos_satpam", subject: "pak_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1117, b: 1189, light: "day", scene: "pos_satpam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1189, b: 1230, light: "day", scene: "pos_satpam", subject: "crowd", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1230, b: 1280, light: "indoor", scene: "cutaway_alarm", subject: "rig_alarm_familiaritas", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1280, b: 1450, light: "indoor", scene: "cutaway_alarm", subject: "rig_alarm_familiaritas", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1450, b: 1537, light: "indoor", scene: "cutaway_alarm", subject: "rig_alarm_familiaritas", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1537, b: 1674, light: "indoor", scene: "cutaway_alarm", subject: "rig_alarm_familiaritas", transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1674, b: 1783, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1783, b: 1854, light: "day", scene: "street_klaster", subject: "pak_rt", transition: "cut" },
  { id: 21, a: 1854, b: 1917, light: "day", scene: "street_klaster", subject: "mbak_rini", transition: "dissolve", dissolveFrames: 12, timeJump: true },
  { id: 22, a: 1917, b: TOTAL, light: "day", scene: "street_klaster", subject: "mbak_rini", transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 0.68, amp: 0.04, dur: 6 }, // Hook punch: "Ini... pernah terjadi." — S1 freeze (f20)
  { t: 25.24, amp: 0.04, dur: 6 }, // Trip: "kesandung" — S9 (f757)
  { t: 33.69, amp: 0.05, dur: 7 }, // Crowd: "Pak RT dukun!" — S12 (f1011)
  { t: 61.8, amp: 0.05, dur: 7 }, // Twist: "Itu bukan ramalan, Pak." — S21 (f1854)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 101, cInf: 12.5, focus: (f) => { const m = pakRTWalkPosAt(f); return [m.x, 1.45, m.z]; } },
  { f: 188, cInf: 12.5, focus: (f) => { const m = pakRTWalkPosAt(f); return [m.x, 1.45, m.z]; } },
  { f: 313, cInf: 10.5, focus: () => [KUCING_POS[0], 0.5, KUCING_POS[2]] },
  { f: 342, cInf: 14.0, focus: () => [PAK_RT_STOP[0], 1.45, PAK_RT_STOP[2]] },
  { f: 443, cInf: 14.0, focus: () => [PAK_RT_STOP[0], 1.45, PAK_RT_STOP[2]] },
  { f: 595, cInf: 14.0, focus: () => [PAK_RT_STOP[0], 1.45, PAK_RT_STOP[2]] },
  { f: 657, cInf: 12.5, focus: (f) => { const m = mbakRiniMotorPosAt(f); return [m.x, 1.15, m.z]; } },
  { f: 706, cInf: 12.5, focus: () => [PAK_RT_BASE[0], 1.0, PAK_RT_BASE[2]] },
  { f: 809, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 874, cInf: 10.5, focus: (f) => { const m = ayamPosAt(f); return [m.x, 0.6, m.z]; } },
  { f: 1011, cInf: 14.0, focus: () => [PAK_UDIN_GATE[0], 1.45, PAK_UDIN_GATE[2]] },
  { f: 1117, cInf: 14.0, focus: () => [PAK_RT_GATE[0], 1.6, PAK_RT_GATE[2]] },
  { f: 1189, cInf: 12.0, focus: () => [0.5, 2.0, -18.5] },
  { f: 1230, cInf: 10.5, focus: () => [0, 1.35, CUTAWAY_Z] },
  { f: 1280, cInf: 10.5, focus: () => [0.3, 1.3, CUTAWAY_Z] },
  { f: 1450, cInf: 10.5, focus: () => [0.9, 1.25, CUTAWAY_Z] },
  { f: 1537, cInf: 10.5, focus: () => [-0.5, 1.4, CUTAWAY_Z] },
  { f: 1674, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1783, cInf: 14.0, focus: () => [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]] },
  { f: 1854, cInf: 13.0, focus: () => [MBAK_RINI_BASE[0], 1.45, MBAK_RINI_BASE[2]] },
  { f: 1917, cInf: 13.0, focus: () => [MBAK_RINI_BASE[0], 1.45, MBAK_RINI_BASE[2]] },
];

// ---------------------------------------------------------------------------
// Trajectories (deterministic, frame-indexed). world.ts imports these
// for the actor/motor/chicken placement; cameraFor uses them for
// followTrack. L120: riders stay SEATED on the bike, never teleport to
// stand mid-ride (dismounts happen OFF-SCREEN between shots, next to the
// stopped bike).
// ---------------------------------------------------------------------------
const ss = (u: number): number => {
  const x = clamp01(u);
  return x * x * (3 - 2 * x);
};

/** Pak RT's morning walk: south on the road east side (x=1.0->1.5),
 * z -20 (gate) -> -9.5 (warung door), f101..f342, ~1.3 m/s. He STOPS at
 * PAK_RT_STOP and turns east to face the door (yaw PI/2). */
export function pakRTWalkPosAt(frame: number): {
  x: number; z: number; yaw: number;
} {
  if (frame < 101) {
    return { x: 1.0, z: -20, yaw: 0 };
  }
  if (frame < 342) {
    const u = clamp01((frame - 101) / 241);
    return { x: 1.0 + u * 0.5, z: -20 + u * 10.5, yaw: 0 };
  }
  return { x: 1.5, z: -9.5, yaw: Math.PI / 2 };
}

/** Mbak Rini's motor: rides SOUTH on the road east side (x=1.0),
 * z -14 -> -6, during S8 only (f657..f706, ~6 m/s). Before that she
 * approaches from the north off-screen; after that she parks at
 * MOTOR_RINI_HOME off-screen (f706..f809) and stays parked — she
 * dismounts OFF-SCREEN between S8 and S21 and stands at MBAK_RINI_BASE. */
export function mbakRiniMotorPosAt(frame: number): {
  x: number; z: number; yaw: number; steer: number; kickDown01: number; bumpY: number; lampOn: boolean; odemeters: number;
} {
  // f0..657 (S1-S7): approaching from the north, off-screen.
  if (frame < 657) {
    return { x: 1.0, z: -18, yaw: 0, steer: 0, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: 0 };
  }
  // S8 (f657..706): rides SOUTH toward camera, z -14 -> -6, yaw 0 (facing +Z / south).
  if (frame < 706) {
    const u = clamp01((frame - 657) / 49);
    const z = -14 + u * 8;
    return { x: 1.0, z, yaw: 0, steer: Math.sin(u * 4) * 0.03, kickDown01: 0, bumpY: 0, lampOn: false, odemeters: u * 8 };
  }
  // f706..809 (S9, off-screen): continues south to the park spot, stops.
  if (frame < 809) {
    const u = clamp01((frame - 706) / 103);
    const z = -6 + ss(u) * 2;
    return { x: 1.0, z, yaw: 0, steer: 0, kickDown01: ss(clamp01((u - 0.7) / 0.3)), bumpY: 0, lampOn: false, odemeters: 8 + ss(u) * 2 };
  }
  // f809+: parked at MOTOR_RINI_HOME, kickstand down.
  return { x: MOTOR_RINI_HOME[0], z: MOTOR_RINI_HOME[2], yaw: 0, steer: 0, kickDown01: 1, bumpY: 0, lampOn: false, odemeters: 10 };
}

/** The chicken: waddles EAST across the lot into the coop,
 * [4.5, -7.0] -> [6.5, -6.8], during S11 (f874..f1011, ~0.4 m/s —
 * "pelan-pelan"). Before that it pecks on the lot; after that it is
 * inside the coop. */
export function ayamPosAt(frame: number): {
  x: number; z: number; yaw: number;
} {
  if (frame < 874) {
    return { x: AYAM_POS[0], z: AYAM_POS[2], yaw: Math.PI / 2 };
  }
  if (frame < 1011) {
    // S11: the chicken waddles east across the lot and stops AT the coop
    // door [5.6, -6.8] (0.34 m west of the doorway at x 5.94) — it does
    // NOT walk inside the solid coop box. [FIX Fase 2] the first build
    // walked it to KANDANG_POS [6.5, -6.8], inside the coop: the S11
    // camera's look point (+0.3 m ahead of the bird) and its ±0.35/±0.7 m
    // edge rays all entered the coop box, so qa_occlusion failed
    // [OCCLUSION_FACE] / [CHARACTER_VISIBILITY] at f936/f970/f1004.
    // Stopping at the door keeps the bird + the dark doorway in frame
    // together and the "masuk kandang" reads as arrival at the door.
    const u = clamp01((frame - 874) / 137);
    return { x: AYAM_POS[0] + u * 1.1, z: AYAM_POS[2] + u * 0.2, yaw: Math.PI / 2 };
  }
  return { x: 5.6, z: -6.8, yaw: Math.PI / 2 };
}

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // S1 cold open: Pak RT FROZEN at the warung door, hand on the
      // frame. Camera DUE WEST of him on the sign's centreline (z -9.5),
      // looking east — the spanduk sits WHOLE behind him.
      // [FIX Fase 2] the camera used to sit south-west ([-1.2,1.55,-8.2]):
      // the 2.55 m north-south spanduk was seen obliquely, its south end
      // 22° off-axis, so the sign read "WARU…" cut mid-word (pre-viz
      // pv_50 + qa_prop_readability [BOARD_CLIPPED] 57%). On the
      // centreline the sign spans ±11.4° (fov 44) — whole. The street
      // lamp moved 0.5 m north ([3.1,-10.0]) so it is not a pole growing
      // out of his head on this axis.
      return driftCam(
        fullCam({ pos: [-2.0, 1.55, -9.5], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 rewind wide: the street in thin morning mist, Pak RT walks
      // south from the cluster gate toward camera; portal + pos satpam +
      // flag pole in frame.
      return driftCam(
        fullCam({ pos: [0, 1.8, 2.0], look: [0, 1.2, -14], fov: 50 }),
        u,
        { push: 0.15, fovDelta: -1.0 },
      );
    case 3: {
      // S3 followTrack: Pak RT walks SOUTH past the gate; camera tracks
      // from the south-east, staying with his TRUE position (G1).
      const m = pakRTWalkPosAt(f);
      return followTrackShot({
        actorPos: [m.x, 0, m.z],
        offset: [2.0, 1.6, 1.5],
        lookOffset: [0, 1.15, 0],
        fov: 44,
        t,
      });
    }
    case 4:
      // S4 low close on THE CAT at the west road edge; Pak RT's legs pass
      // in the background. The cat is the subject, not a macro rig.
      return driftCam(
        fullCam({ pos: [0.5, 1.0, -11.5], look: [KUCING_POS[0], 0.5, KUCING_POS[2]], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 Pak RT STOPS mid-step at the door; camera south-east, warung
      // door 1.6 m east of him in the background.
      return driftCam(
        fullCam({ pos: [3.5, 1.55, -6.5], look: [PAK_RT_STOP[0], 1.45, PAK_RT_STOP[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 6:
      // S6 tight CU: his face LIGHTS UP. Different ray from S5 (south,
      // not south-east) + size x1.7, so the cut is felt.
      return driftCam(
        fullCam({ pos: [0, 1.45, -7.5], look: [PAK_RT_STOP[0], 1.45, PAK_RT_STOP[2]], fov: 36 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 7:
      // S7 Pak RT POINTS north up the road (Mbak Rini off-frame north,
      // riding toward him). Camera SOUTH of him (different ray from S5/S6).
      return driftCam(
        fullCam({ pos: [2.0, 1.5, -5.0], look: [PAK_RT_STOP[0], 1.45, PAK_RT_STOP[2]], fov: 44 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 8: {
      // S8 followTrack: Mbak Rini rides SOUTH toward camera on the east
      // side; camera 2.2 m WEST of her (road centre), tracking south
      // with her — the warung + spanduk pass in the background EAST.
      // [FIX R2 L-MUS-028] the rider is drawn side-profile (world.ts):
      // from the west the bike is in profile, and a front-drawn rider
      // kept both hands in mid-air off the grips (R1 fail) because the
      // 3D grips both project screen-right of the seat.
      // [FIX pre-viz pv_681] the camera used to track from the SOUTH-EAST
      // (offset [2.2,1.6,2.0]): Pak RT stands at [1.5,-9.5] on that
      // sightline, so his giant head filled the foreground and Mbak Rini
      // was cropped + occluded behind him for the whole second half of
      // the shot. From the west Pak RT is 19° off-axis (out of the 9:16
      // frame) and the rider stays whole and centred.
      const m = mbakRiniMotorPosAt(f);
      return followTrackShot({
        actorPos: [m.x, 0, m.z],
        offset: [-2.2, 1.6, 2.0],
        lookOffset: [0, 1.15, -0.35],
        fov: 44,
        t,
      });
    }
    case 9:
      // S9 the TRIP: Pak RT stumbles over the curb. CROSS-AXIS shot —
      // camera on the lot north edge looking south-west at the curb.
      // The camera sits north of the warung (z=-5.5 > -6.4), never inside
      // the warung footprint.
      return driftCam(
        fullCam({ pos: [5.0, 1.4, -5.5], look: [1.8, 0.9, -9.5], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 Pak RT POINTS south-east at the chicken. Camera SOUTH-WEST
      // of him (third distinct ray for his MCUs: SE in S5, S in S7, SW
      // here) — his face stays visible while the pointing arm leads
      // toward the lot.
      // [FIX Fase 2] camera was [-0.5,1.55,-6.0]: the spanduk's north
      // edge sat 9% in frame ([BOARD_CLIPPED] f805). 1 m east puts the
      // whole sign out of frame.
      return driftCam(
        fullCam({ pos: [0.5, 1.55, -6.0], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 11: {
      // S11 low close: the CHICKEN waddles east into the coop, slow and
      // deliberate. The camera tracks the chicken's TRUE position from
      // the WEST (profile view: the bird walks left-to-right toward the
      // coop door on the right of frame).
      // [FIX Fase 2] the first build tracked from the SOUTH (camera 2.4 m
      // south of the bird, look 1.0 m east of it): the bird was 24°
      // off-axis and OUT of frame at f936/f950 (pre-viz proved it), and
      // the yard-tree trunk at [4.55, -5.5] sat exactly on the
      // camera→bird sightline at f874 (qa_occlusion [OCCLUSION_FACE]).
      // The western track dodges the trunk (it stands south of the
      // sightline) and the edge rays run north–south, clear of the coop.
      const m = ayamPosAt(f);
      return driftCam(
        fullCam({ pos: [m.x - 2.4, 0.9, m.z], look: [m.x + 0.15, 0.35, m.z], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    }
    case 12: {
      // S12 OPSI A — the dukun beat moves to the GATE ZONE (scene
      // pos_satpam): Pak Udin spreads the rumor at the portal, Pak RT
      // beside him. twoShotDialogue puts the camera SOUTH on the road
      // (z -12.4) looking NORTH up the street: both men whole, the
      // portal board centred behind them, flag pole + pos satpam out of
      // the 9:16 frame (x 4.0-4.8 vs frame edge ~2.9 at that depth).
      // Crowd stands at the gate behind them (CROWD_GATE_POS).
      // fov 50 (not 44): at fov 44 the helper's reqDist is 6.75 m and
      // the speaker sits 6.09 m away — over the 5.8 m [SPEAKER_FRAMING]
      // cap (qa_breakdown). At fov 50 reqDist is 4.80 m, speaker
      // 4.65 m; the framed span is identical by construction.
      // [FIX pre-viz pv_1153] Pak RT stands 1.0 m south of the gate
      // line (-17.4, not -18.4): the west utility pole [-2.82,-19.2]
      // stands on the S13 sightline at -18.4 and grazed his peci.
      return twoShotDialogue({
        leftChar: [PAK_RT_GATE[0], 0, PAK_RT_GATE[2]],
        rightChar: [PAK_UDIN_GATE[0], 0, PAK_UDIN_GATE[2]],
        fov: 50,
        t,
      });
    }
    case 13:
      // S13 OPSI A — Pak RT declares at the SKY at the gate, both arms
      // up; LOW angle from the EAST looking WEST (cross-axis vs S12's
      // north look): bright clear sky behind him (the "hujan" that
      // never comes). Camera 0.7 m west of the fence line (x 3.70),
      // clear of the flag pole [4.8,-18] and the pos satpam [4.0,-20].
      return driftCam(
        fullCam({ pos: [3.0, 1.05, -18.2], look: [PAK_RT_GATE[0], 1.6, PAK_RT_GATE[2]], fov: 44 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 14:
      // S14 OPSI A — wide from the SOUTH looking NORTH up the whole
      // gate zone: the crowd looks UP at a bright clear sky — no cloud,
      // no rain; Pak RT lowers his arms. Portal centred behind the
      // crowd, flag pole at the frame's right edge.
      return driftCam(
        fullCam({ pos: [0, 1.7, -13.5], look: [0.7, 1.9, -18.0], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 15:
      // S15 cutaway Alarm Familiaritas block 1: the wall bell starts
      // swinging; "Dan tidak ada ramalan."
      // [FIX Fase 2] was startPos [-3.0,1.7,144.6] → endPos
      // [-2.5,1.65,143.8], fov 48 (4.55 m): the S15→S16 cut was not felt
      // ([SHOT_TOO_SIMILAR] size x1.09, angle 2°). S15 is now the WIDE
      // establishing (5.56 m, fov 52) so the cut into the S16 medium
      // reads (size x1.62).
      return parallaxRevealShot({
        subject: [0, 1.35, CUTAWAY_Z],
        startPos: [-3.6, 1.7, 145.4],
        endPos: [-3.1, 1.65, 144.6],
        progress: u,
        fov: 52,
        t,
      });
    case 16:
      // S16 cutaway block 2: the bell RINGS, the FAMILIAR lamp lights
      // green, the drawer slides open EMPTY; label "ALARM FAMILIARITAS".
      // [FIX Fase 2] was subject [0.3,1.3,140], startPos [-2.3,1.6,144.2]
      // → endPos [-1.9,1.55,143.6], fov 48 (4.94 m) — same size as S15.
      // Now the MEDIUM on the lamps + drawer (subject [0,1.0,140],
      // 3.75 m, fov 48): both lamps stay in frame (±8.4°) and the drawer
      // reads at the right (13.5°); the bell drops out of frame left
      // here (it is established in S15 and returns in S18).
      return parallaxRevealShot({
        subject: [0, 1.0, CUTAWAY_Z],
        startPos: [-1.5, 1.5, 143.4],
        endPos: [-1.2, 1.45, 143.0],
        progress: u,
        fov: 48,
        t,
      });
    case 17:
      // S17 cutaway block 3: close on the open EMPTY drawer; label
      // "INGATAN: KOSONG".
      return parallaxRevealShot({
        subject: [0.9, 1.25, CUTAWAY_Z],
        startPos: [-2.2, 1.6, 145.2],
        endPos: [-1.8, 1.55, 144.4],
        progress: u,
        fov: 48,
        t,
      });
    case 18:
      // S18 cutaway block 4: wider slice — bell + both lamps + empty
      // drawer together; caption "Mekanisme masih diperdebatkan".
      // [FIX Fase 2] was startPos [-3.2,1.7,144.8] → endPos [-2.7,1.65,
      // 144.0], fov 48 (5.51 m): the S17→S18 cut was not felt
      // ([SHOT_TOO_SIMILAR] size x1.07, angle 2°). S18 is now the
      // WIDEST slice (7.30 m, fov 56) so the cut out of the S17
      // medium reads (size x1.69); bell + lamps + drawer + title all
      // in frame.
      return parallaxRevealShot({
        subject: [-0.5, 1.4, CUTAWAY_Z],
        startPos: [-3.8, 1.7, 146.5],
        endPos: [-3.3, 1.65, 145.8],
        progress: u,
        fov: 56,
        t,
      });
    case 19:
      // S19 back to the street, LATE MORNING: Pak RT at the door again,
      // calm and certain; the crowd has gone.
      return driftCam(
        fullCam({ pos: [4.0, 1.55, -5.8], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 44 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 20:
      // S20 tight CU after the [beat 0.4]: "Bilang kalimat yang sama."
      // CUT from S19 (same subject, size x1.5 + driftCam push).
      return driftCam(
        fullCam({ pos: [3.0, 1.5, -7.5], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 38 }),
        u,
        { push: 0.15, fovDelta: -0.5 },
      );
    case 21:
      // S21 BESOK PAGI: same door, same freeze as S1 — Pak RT frozen,
      // Mbak Rini foreground-left laughing. CROSS-AXIS (north camera
      // looking SOUTH down the street, under the gate portal).
      return driftCam(
        fullCam({ pos: [1.0, 1.8, -18], look: [1.5, 1.3, -9.0], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 22: {
      // S22 two-shot pull-back: Mbak Rini + frozen Pak RT, the whole warung
      // + street + the same cat crossing in the background. Last frame =
      // the street, NO fade.
      // [FIX Fase 2] the pull-back used to run [4.0,1.7,-5.0] → [5.0,2.1,
      // -3.5] (south-east): the end sat 0.04 m south of the yard-tree
      // canopy's south face (canopy x 2.96..6.38, z -7.15..-3.54, y
      // 1.51..4.2), so the canopy's south face filled the frame and
      // qa_occlusion failed [HERO_OCCLUSION] / [OCCLUSION_FACE] at f1925
      // (both heroes hidden). The pull-back now runs down the WEST side
      // of the road, clear of the canopy's west edge (x 2.96).
      const k = glide(u);
      return {
        pos: [lerp(2.5, 1.5, k), lerp(1.7, 2.1, k), lerp(-5.0, -3.0, k)],
        look: [1.2, 1.35, -8.5],
        fov: lerp(50, 55, k),
        roll: 0,
      };
    }
    default:
      return fullCam({ pos: [4.5, 1.55, -5.5], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 42 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [-2.0, 1.55, -9.5], look: [PAK_RT_BASE[0], 1.45, PAK_RT_BASE[2]], fov: 44 });
}
