// Story timeline, 20 Camera Grammar v3.3 shots, DoF stops, impact kicks and
// the rider event table for "HIHU Terakhir — Efek Alarm Palsu"
// (`hihu-standar-alarm-palsu`, 55.66 s @ 30 fps = 1670 f).
//
// TIMING: `voice/words.json` is the REAL ElevenLabs timing (131 words, last
// word ends 55.66 s). Every shot starts on the first word of its phrase and
// ends on the next shot's first word.
//   line 0 narrator  0.00-9.34  -> shots 1-2   (split at "Di jalan tepi sawah")
//   line 1 jaka      9.39-11.27 -> shot 3
//   line 2 narrator 11.37-16.28 -> shots 4-6   (split at "lima", "langsung nunduk")
//   line 3 jaka     16.33-17.39 -> shot 7 (with line 4)
//   line 4 bu_tini  17.51-22.67 -> shots 7-8
//   line 5 narrator 22.77-27.17 -> shots 9-10  (split at "Hari ketiga")
//   line 6 narrator 27.29-41.18 -> shots 11-14 (split at "bikin", "Di banyak", "Hari keempat")
//   line 7 jaka     41.23-43.35 -> shot 15
//   line 8 rafi     43.47-47.20 -> shot 16
//   line 9 rafi     47.25-48.79 -> shot 17
//   line 10 jaka    49.01-50.57 -> shot 18
//   line 11 narrator 50.72-55.66 -> shots 19-20
//
// Format what_if_branches: the SAME pass-and-shout scene is replayed on
// HARI 1 / 2 / 3 / 4, one variable changed (how often the riders were fooled).
// Rule B (L040): `dissolve` (8 f, same location) when the subject changes,
// `cut` only on the same subject with a clear size/angle change.
import {
  Cam,
  DofStop,
  V3,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  craneSweepShot,
  crashZoomShot,
  driftCam,
  fullCam,
  lerp,
  lowRevealShot,
  mixCam,
  orbitArcShot,
  shotAt,
  smooth,
} from "../../core/camera";
import { CalloutItem, WordTiming } from "../../core/Subtitles";
import {
  ALARM_BOARD_POS,
  BUMP_Z,
  JAKA_BASE,
  JAKA_WARN,
  PASS_Z,
  RAFI_PARK_BASE,
} from "./breakdown";
import rawWords from "./voice/words.json";

export const TOTAL = 1670; // 55.66 s @ 30 fps (REAL voice timing)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

/** Shot id -> structural beat id (10 beats, 20 shots). */
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 3, 5: 3, 6: 3, 7: 4, 8: 5, 9: 5, 10: 5,
  11: 6, 12: 6, 13: 7, 14: 8, 15: 8, 16: 9, 17: 9, 18: 10, 19: 10, 20: 10,
};

const SUN_AZ = 22; // morning sun ahead / diagonal (L020)
const SUN_EL = 19;

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 150, light: "day", scene: "jalan_sawah", subject: "rafi", sunAz: SUN_AZ, sunEl: SUN_EL },
  { id: 2, a: 150, b: 281, light: "day", scene: "jalan_sawah", subject: "jaka", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 281, b: 340, light: "day", scene: "jalan_sawah", subject: "jaka", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 4, a: 340, b: 390, light: "day", scene: "jalan_sawah", subject: "ibu_belanja", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 390, b: 440, light: "day", scene: "jalan_sawah", subject: "ojek", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 440, b: 490, light: "day", scene: "jalan_sawah", subject: "anak_sma", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 490, b: 600, light: "day", scene: "jalan_sawah", subject: "jaka_bu_tini", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 8, a: 600, b: 681, light: "day", scene: "jalan_sawah", subject: "pengendara_hari2", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 681, b: 765, light: "day", scene: "jalan_sawah", subject: "kakek", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 765, b: 819, light: "day", scene: "jalan_sawah", subject: "pengendara_hari3", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 819, b: 966, light: "day", scene: "jalan_sawah", subject: "papan_alarm", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 966, b: 1025, light: "day", scene: "jalan_sawah", subject: "rafi_pasang_muka", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 1025, b: 1160, light: "day", scene: "jalan_sawah", subject: "standar_motor", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1160, b: 1235, light: "day", scene: "jalan_sawah", subject: "rafi_hari4", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1235, b: 1299, light: "day", scene: "jalan_sawah", subject: "jaka_peringatan", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1299, b: 1417, light: "day", scene: "jalan_sawah", subject: "rafi_sombong", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1417, b: 1470, light: "day", scene: "jalan_sawah", subject: "rafi_sombong", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "cut" },
  { id: 18, a: 1470, b: 1520, light: "day", scene: "jalan_sawah", subject: "jaka_menyesal", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1520, b: 1590, light: "day", scene: "jalan_sawah", subject: "penonton", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1590, b: TOTAL, light: "day", scene: "jalan_sawah", subject: "rafi_akhir", sunAz: SUN_AZ, sunEl: SUN_EL, transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  { t: 9.45, amp: 0.04, dur: 6 }, // Jaka: "Mas!"
  { t: 16.33, amp: 0.04, dur: 6 }, // "Hihu!"
  { t: 40.55, amp: 0.05, dur: 7 }, // the bump jolt: the stand drops
  { t: 47.28, amp: 0.06, dur: 8 }, // "Loh!" engine dies
];

// ---------------------------------------------------------------------------
// Rider event table: ONE pass-by per event. `tPass` = the moment the rider
// is level with Jaka's shout (z = PASS_Z). `segs` = [fromSec, speed m/s]
// piecewise-constant speed profile (integrated by `riderZ`).
// ---------------------------------------------------------------------------
export type RiderId = "ibu" | "ojek" | "sma" | "kakek" | "rafi";
export type Reaction =
  | "kick_big" // HARI 1 ibu: big kick, bag swings
  | "brake_hard" // HARI 1 ojek: brakes, looks down, nearly hits a chicken
  | "stuck_foot" // HARI 1 SMA: foot stuck, covers face
  | "wobble" // HARI 1 Rafi: wobbles toward the channel
  | "hesitant" // HARI 2 ibu: half kick, looks suspicious
  | "hihu_back" // HARI 2 SMA: shouts hihu back (wave + grin)
  | "fake_kick" // HARI 2 kakek: pretends to kick to please Jaka
  | "wave_off" // HARI 3 ojek: lifts one hand, "yaelah"
  | "ignore" // HARI 3 SMA: earphone, nothing
  | "eye_roll" // HARI 3 Rafi: rolls eyes and speeds up
  | "ignore_roll"; // Hook-day-3 closeup Rafi: eye roll, no look down

export type RiderEvent = {
  id: string;
  rider: RiderId;
  day: 1 | 2 | 3;
  shot: number;
  tPass: number;
  lane: number;
  segs: Array<[number, number]>;
  reaction: Reaction;
};

const E = (
  id: string,
  rider: RiderId,
  day: 1 | 2 | 3,
  shot: number,
  tPass: number,
  lane: number,
  v: number,
  reaction: Reaction,
  extra: Array<[number, number]> = [],
): RiderEvent => ({ id, rider, day, shot, tPass, lane, segs: [[0, v], ...extra], reaction });

export const RIDER_EVENTS: RiderEvent[] = [
  E("h1_ibu", "ibu", 1, 4, 12.1, 1.5, 3.0, "kick_big"),
  E("h1_ojek", "ojek", 1, 5, 13.75, 1.1, 3.5, "brake_hard", [[13.35, 0.7], [14.1, 2.6]]),
  E("h1_sma", "sma", 1, 6, 15.3, 1.8, 3.0, "stuck_foot"),
  E("h1_rafi", "rafi", 1, 6, 15.75, 1.0, 2.8, "wobble"),
  E("h2_ibu", "ibu", 2, 8, 20.7, 1.5, 3.0, "hesitant"),
  E("h2_sma", "sma", 2, 8, 21.6, 1.8, 3.0, "hihu_back"),
  E("h2_kakek", "kakek", 2, 9, 23.9, 1.3, 2.2, "fake_kick"),
  E("h3_ojek", "ojek", 3, 10, 26.0, 1.1, 3.2, "wave_off"),
  E("h3_sma", "sma", 3, 10, 26.45, 1.8, 3.0, "ignore"),
  E("h3_rafi", "rafi", 3, 10, 26.85, 1.4, 3.4, "eye_roll", [[27.0, 5.0]]),
  E("h3_rafi_close", "rafi", 3, 12, 33.1, 1.4, 2.8, "ignore_roll"),
];

/** z of an event's rider at time t (piecewise-constant speed profile anchored so z(tPass) = PASS_Z). */
export function riderZ(ev: RiderEvent, t: number): number {
  const F = (tt: number): number => {
    let z = 0;
    let prev = 0;
    let v = ev.segs[0][1];
    for (let i = 1; i < ev.segs.length; i++) {
      const [ts, vs] = ev.segs[i];
      if (ts >= tt) break;
      z += v * (ts - prev);
      prev = ts;
      v = vs;
    }
    return z + v * (tt - prev);
  };
  return PASS_Z + (F(t) - F(ev.tPass));
}

// ---------------------------------------------------------------------------
// HARI 4 — Rafi's pass. Piecewise path; the stand drops at the polisi tidur.
// ---------------------------------------------------------------------------
export const RAFI4_X = 1.4;
export const T_RAFI4_START = 38.67;
export const T_BUMP = 40.55;
export const T_DEATH = 47.3;
export const T_STOP = 49.1;
const V_FAST = 4.9;
const V_SLOW = 0.55;
const T_RAMP = 0.9;
const Z_START = BUMP_Z - V_FAST * (T_BUMP - T_RAFI4_START);
const zRamp = (s: number): number => BUMP_Z + V_FAST * s - (0.5 * (V_FAST - V_SLOW) * s * s) / T_RAMP;
const Z_RAMP_END = zRamp(T_RAMP);
const Z_DEATH = Z_RAMP_END + V_SLOW * (T_DEATH - T_BUMP - T_RAMP);

export type Rafi4State = { z: number; v: number; standDown01: number; lampOn: boolean; engineAlive: boolean };

/** HARI 4: Rafi rides in fast, hits the polisi tidur (stand drops), crawls, then the engine cuts. */
export function rafi4At(t: number): Rafi4State {
  let z: number;
  let v: number;
  if (t <= T_BUMP) {
    v = V_FAST;
    z = Z_START + V_FAST * (t - T_RAFI4_START);
  } else if (t <= T_BUMP + T_RAMP) {
    const s = t - T_BUMP;
    v = V_FAST - ((V_FAST - V_SLOW) * s) / T_RAMP;
    z = zRamp(s);
  } else if (t <= T_DEATH) {
    v = V_SLOW;
    z = Z_RAMP_END + V_SLOW * (t - T_BUMP - T_RAMP);
  } else {
    const u = clamp01((t - T_DEATH) / (T_STOP - T_DEATH));
    v = V_SLOW * (1 - u);
    z = Z_DEATH + V_SLOW * (T_STOP - T_DEATH) * (u - 0.5 * u * u);
  }
  const engineAlive = t < T_DEATH;
  return { z, v, standDown01: smooth((t - T_BUMP) / 0.45), lampOn: engineAlive, engineAlive };
}

/** Where Rafi finally stops (HARI 4). */
export const RAFI_FINAL_Z = rafi4At(T_STOP + 1).z;

/** Jaka stands at JAKA_BASE, then dashes to the road edge to warn Rafi for real (HARI 4). */
export function jakaPosAt(t: number): V3 {
  const k = smooth((t - 41.3) / 0.9);
  return [lerp(JAKA_BASE[0], JAKA_WARN[0], k), 0, lerp(JAKA_BASE[2], JAKA_WARN[2], k)];
}

// ---------------------------------------------------------------------------
// DoF stops (focus follows each shot's subject)
// ---------------------------------------------------------------------------
export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 9.0, focus: () => [1.5, 0.35, RAFI_PARK_BASE[2]] },
  { f: 150, cInf: 12.0, focus: () => [JAKA_BASE[0], 1.4, JAKA_BASE[2]] },
  { f: 281, cInf: 14.5, focus: () => [JAKA_BASE[0], 1.45, JAKA_BASE[2]] },
  { f: 340, cInf: 13.0, focus: () => [1.5, 1.25, PASS_Z] },
  { f: 390, cInf: 13.0, focus: () => [1.1, 1.2, PASS_Z] },
  { f: 440, cInf: 11.5, focus: () => [1.5, 1.1, PASS_Z] },
  { f: 490, cInf: 12.5, focus: () => [5.0, 1.4, -3.9] },
  { f: 600, cInf: 11.0, focus: () => [1.4, 1.1, PASS_Z] },
  { f: 681, cInf: 13.0, focus: () => [1.3, 1.2, PASS_Z] },
  { f: 765, cInf: 11.0, focus: () => [1.4, 1.1, PASS_Z] },
  { f: 819, cInf: 12.0, focus: () => [ALARM_BOARD_POS[0], 1.2, ALARM_BOARD_POS[2]] },
  { f: 966, cInf: 13.0, focus: () => [1.4, 1.3, PASS_Z] },
  { f: 1025, cInf: 11.0, focus: () => [1.5, 0.25, -4.8] },
  { f: 1160, cInf: 9.5, focus: (f) => [1.4, 0.9, rafi4At(f / FPS).z] },
  { f: 1235, cInf: 11.0, focus: (f) => [jakaPosAt(f / FPS)[0], 1.35, jakaPosAt(f / FPS)[2]] },
  { f: 1299, cInf: 13.5, focus: (f) => [1.4, 1.35, rafi4At(f / FPS).z] },
  { f: 1417, cInf: 14.0, focus: (f) => [1.4, 1.35, rafi4At(f / FPS).z] },
  { f: 1470, cInf: 13.5, focus: (f) => [jakaPosAt(f / FPS)[0], 1.4, jakaPosAt(f / FPS)[2]] },
  { f: 1520, cInf: 9.5, focus: () => [0.4, 1.0, -3.0] },
  { f: 1590, cInf: 11.5, focus: () => [1.4, 1.1, RAFI_FINAL_Z] },
];

// ---------------------------------------------------------------------------
// Callouts (in-world day cards, drawn by the Remotion overlay)
// ---------------------------------------------------------------------------
export const CALLOUTS: CalloutItem[] = [
  { id: "hari1", startSec: 9.4, endSec: 11.3, title: "HARI 1", subtitle: "Jaka mulai berteriak", xPct: 50, yPct: 16 },
  { id: "skor1", startSec: 15.4, endSec: 17.3, title: "5 dari 5 menunduk", subtitle: "semua kena", xPct: 50, yPct: 16 },
  { id: "hari2", startSec: 20.1, endSec: 22.6, title: "HARI 2", subtitle: "mulai hafal", xPct: 50, yPct: 16 },
  { id: "skor2", startSec: 23.6, endSec: 25.4, title: "3 dari 5 menunduk", xPct: 50, yPct: 16 },
  { id: "hari3", startSec: 25.6, endSec: 27.2, title: "HARI 3", subtitle: "0 dari 5 menunduk", xPct: 50, yPct: 16 },
  { id: "ilustrasi", startSec: 27.4, endSec: 32.0, title: "EFEK ALARM PALSU", subtitle: "ilustrasi cerita, bukan data penelitian", xPct: 50, yPct: 16 },
  { id: "hari4", startSec: 38.9, endSec: 41.1, title: "HARI 4", subtitle: "standar benar-benar turun", xPct: 50, yPct: 16 },
  { id: "tips", startSec: 53.2, endSec: 55.6, title: "Cek standar sendiri", subtitle: "Jangan nunduk di jalan · Jangan nge-prank", xPct: 50, yPct: 14, accent: "#1d7a46" },
];

// ---------------------------------------------------------------------------
// Cameras
// ---------------------------------------------------------------------------
export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1: {
      // Macro on Rafi's TUCKED side stand, then a rise up to Rafi looking
      // down at his own foot ("nunduk ngecek"). Same subject all shot.
      const macro = fullCam({ pos: [2.55, 0.42, -2.0], look: [1.52, 0.24, -2.46], fov: 32 });
      const mcu = fullCam({ pos: [3.0, 1.42, 0.5], look: [1.4, 1.28, -2.5], fov: 40 });
      return mixCam(macro, mcu, smooth((u - 0.2) / 0.7));
    }
    case 2:
      // Establishing crane: the road, the sawah on the left, the warung —
      // settles on Jaka watching from the lot edge.
      return craneSweepShot({
        focusPoint: [JAKA_BASE[0], 1.3, JAKA_BASE[2]],
        startPos: [-3.8, 3.4, 5.2],
        endPos: [1.9, 1.8, 2.6],
        progress: u,
        fovStart: 60,
        fovEnd: 46,
        t,
      });
    case 3:
      // Crash zoom on Jaka shouting "Mas! Standar motornya belum naik tuh!"
      return crashZoomShot({
        target: [JAKA_BASE[0], 1.45, JAKA_BASE[2]],
        fromPos: [1.2, 1.55, 1.4],
        fromFov: 52,
        toFov: 36,
        pullFraction: 0.2,
        progress: u,
        snapEndU: 0.22,
        rollDeg: 3.5,
        t,
      });
    case 4:
      // HARI 1 ibu belanja — MCU, rider approaches the lens, kicks at the pass.
      return driftCam(fullCam({ pos: [-0.6, 1.1, 1.0], look: [1.5, 1.15, -3.0], fov: 38 }), u, { push: 0.1, fovDelta: -0.6 });
    case 5:
      // HARI 1 ojek — low angle from Jaka's side of the road.
      return driftCam(fullCam({ pos: [3.5, 0.55, 0.5], look: [1.1, 1.0, -3.0], fov: 46 }), u, { push: 0.1, fovDelta: -0.6 });
    case 6:
      // HARI 1 SMA + Rafi — high wide angle: two bikes, two different gags.
      return driftCam(fullCam({ pos: [-1.6, 2.7, 2.6], look: [1.5, 0.9, -3.0], fov: 56 }), u, { push: 0.15, fovDelta: -1.0 });
    case 7:
      // Road-side 3/4 two-shot: Jaka laughing "Hihu!" / Bu Tini deadpan behind her counter.
      return driftCam(fullCam({ pos: [1.7, 1.5, -0.2], look: [5.0, 1.3, -2.9], fov: 40 }), u, { push: 0.15, fovDelta: -0.8 });
    case 8:
      // HARI 2 wide: ibu hesitates, SMA shouts hihu back.
      return driftCam(fullCam({ pos: [-2.6, 1.9, 2.4], look: [1.2, 1.2, -3.4], fov: 50 }), u, { push: 0.15, fovDelta: -1.0 });
    case 9: {
      // HARI 2 kakek — pretends to kick; camera on Jaka's side tracks him (pan clamped so it never whips).
      const ev = RIDER_EVENTS.find((e) => e.id === "h2_kakek") as RiderEvent;
      const rz = Math.max(-6.5, Math.min(-1.9, riderZ(ev, t)));
      return driftCam(fullCam({ pos: [3.3, 1.45, -0.4], look: [ev.lane, 1.25, rz], fov: 40 }), u, { push: 0.1, fovDelta: -0.5 });
    }
    case 10:
      // HARI 3 wide crane: nobody turns their head any more.
      return craneSweepShot({
        focusPoint: [1.3, 0.95, -3.6],
        startPos: [-3.0, 2.9, 1.9],
        endPos: [-2.4, 2.3, 2.4],
        progress: u,
        fovStart: 56,
        fovEnd: 54,
        t,
      });
    case 11:
      // Macro-ish on the chalk alarm board (5 / 3 / 0, ILUSTRASI).
      return driftCam(fullCam({ pos: [1.3, 1.3, -2.2], look: [ALARM_BOARD_POS[0], 1.2, ALARM_BOARD_POS[2]], fov: 34 }), u, { push: 0.35, fovDelta: -1.5 });
    case 12: {
      // Rafi MCU (HARI 3 close-up): the camera tracks him along the road so the eye-roll
      // stays framed while the background slides past.
      const ev = RIDER_EVENTS.find((e) => e.id === "h3_rafi_close") as RiderEvent;
      const rz = riderZ(ev, t);
      return fullCam({ pos: [-0.35, 1.4, rz + 2.7], look: [ev.lane, 1.32, rz], fov: 36 - 1.0 * u });
    }
    case 13: {
      // Macro: the side stand of a parked bike droops down, the lamp dies.
      const a = fullCam({ pos: [2.55, 0.52, -3.9], look: [1.5, 0.26, -4.8], fov: 32 });
      const b = fullCam({ pos: [2.35, 0.4, -3.95], look: [1.5, 0.2, -4.8], fov: 28 });
      return mixCam(a, b, smooth(u));
    }
    case 14: {
      // HARI 4 wide: Rafi rides fast toward the polisi tidur; the camera eases in on the road
      // as the stand drops at the bump (look target follows his z).
      const rz = rafi4At(t).z;
      const start = fullCam({ pos: [-3.2, 1.7, 3.2], look: [1.4, 1.0, lerp(-9.5, rz, 0.6)], fov: 52 });
      const end = fullCam({ pos: [-1.6, 1.25, 0.6], look: [1.4, 0.85, lerp(-9.5, rz, 0.85)], fov: 46 });
      return mixCam(start, end, smooth(u));
    }
    case 15:
      // Jaka sees the REAL fallen stand and dashes to the road edge, shouting the warning.
      return driftCam(fullCam({ pos: [1.2, 1.5, 0.4], look: [JAKA_WARN[0], 1.3, JAKA_WARN[2]], fov: 44 }), u, { push: 0.25, fovDelta: -1.5 });
    case 16:
      // Rafi, smug: "Hihu lagi, kan? Nggak mempan, Jak!" — MCU, passes the lens.
      return speakerCloseShotRider(u, t);
    case 17:
      // Rafi panic as the engine dies — same subject, closer + tilted (cut).
      return crashZoomShot({
        target: [1.4, 1.3, rafi4At(t).z],
        fromPos: [-0.4, 1.55, rafi4At(t).z + 3.2],
        fromFov: 44,
        toFov: 34,
        pullFraction: 0.15,
        progress: u,
        snapEndU: 0.3,
        rollDeg: -3.0,
        t,
      });
    case 18:
      // Jaka MCU: rueful "Itu tadi... bukan hihu, Bang."
      return driftCam(fullCam({ pos: [2.2, 1.42, -0.5], look: [jakaPosAt(t)[0], 1.38, jakaPosAt(t)[2]], fov: 34 }), u, { push: 0.2, fovDelta: -0.8 });
    case 19:
      // The earlier riders sit on their parked bikes watching Rafi; orbit around the group.
      return orbitArcShot({
        center: [0.4, 0.9, -2.8],
        radius: 7.2,
        height: 1.7,
        startDeg: 200,
        endDeg: 238,
        progress: u,
        fov: 60,
        lookYOffset: 0,
        t,
      });
    default:
      // Close: low reveal up at Rafi + the warung while the question hangs.
      return lowRevealShot({
        subject: [1.4, 0, RAFI_FINAL_Z],
        camOffset: [-1.9, 0, 3.0],
        height: 0.8,
        fov: 52,
        rollDeg: 0,
        progress: u,
      });
  }
}

function speakerCloseShotRider(u: number, t: number): Cam {
  // Rafi crawls forward during the line; the camera sits on his left shoulder
  // and tracks him so his face stays framed (MCU).
  const z = rafi4At(t).z;
  const sw = Math.sin(t * 1.3) * 0.02;
  return fullCam({ pos: [-0.4 + sw, 1.45, z + 2.2], look: [1.4, 1.35, z], fov: 36 - 1.5 * u });
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

