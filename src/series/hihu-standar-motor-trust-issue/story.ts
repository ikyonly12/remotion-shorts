// Shot timeline, Camera Grammar v3.3 choreography & real ElevenLabs word timings (`v3.3`).
import rawWords from "./voice/words.json";
import {
  Cam,
  DofStop,
  ShotSpec,
  corridorPerspectiveShot,
  crashZoomShot,
  craneSweepShot,
  cutawayBrollShot,
  driftCam,
  dutchActionShot,
  followTrackShot,
  fullCam,
  lowRevealShot,
  macroInsertShot,
  orbitArcShot,
  overShoulderShot,
  parallaxRevealShot,
  rackFocusDof,
  smooth,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";
import {
  BAGAS_WARUNG_BASE,
  BANG_RIO_BASE,
  DANI_CHECK_STOP_BASE,
  DANI_CRASH_STOP_BASE,
  KICKSTAND_PRANK_UP_POS,
} from "./breakdown";

export const FPS = 30;
export const TOTAL_FRAMES = 1824; // 60.80s matched exactly to audio/mix.wav

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
const ss = smooth;

export const WORDS: WordTiming[] = (rawWords as Array<{ word: string; s: number; e: number }>).map((w) => ({
  word: w.word,
  s: w.s,
  e: w.e,
}));

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 75, scene: "street_main", subject: "dani_moto", light: "golden" }, // Follow
  { id: 2, a: 75, b: 141, scene: "street_main", subject: "dani_moto", light: "golden", transition: "cut" }, // Low
  { id: 3, a: 141, b: 218, scene: "street_main", subject: "bagas_warung", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // MCU
  { id: 4, a: 218, b: 288, scene: "street_main", subject: "dani_check", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // OTS
  { id: 5, a: 288, b: 357, scene: "street_main", subject: "kickstand_up", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // Macro
  { id: 6, a: 357, b: 410, scene: "street_main", subject: "dani_warung_pair", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // TwoShot
  { id: 7, a: 410, b: 447, scene: "street_main", subject: "bagas_hihu", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // Dutch
  { id: 8, a: 447, b: 525, scene: "street_main", subject: "road_repeat", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // Corridor
  { id: 9, a: 525, b: 625, scene: "street_main", subject: "dani_ignore", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // Follow
  { id: 10, a: 625, b: 760, scene: "cutaway_trust", subject: "cutaway_overview", light: "day", transition: "dissolve", dissolveFrames: 12 }, // Cutaway
  { id: 11, a: 760, b: 955, scene: "cutaway_trust", subject: "cutaway_bars", light: "day", transition: "dissolve", dissolveFrames: 6 }, // Parallax
  { id: 12, a: 955, b: 1104, scene: "cutaway_trust", subject: "cutaway_spring", light: "day", transition: "dissolve", dissolveFrames: 6 }, // Orbit
  { id: 13, a: 1104, b: 1223, scene: "cutaway_trust", subject: "cutaway_switch", light: "day", transition: "dissolve", dissolveFrames: 6 }, // CrashZoom
  { id: 14, a: 1223, b: 1300, scene: "street_main", subject: "climax_approach", light: "golden", transition: "dissolve", dissolveFrames: 12 }, // Crane
  { id: 15, a: 1300, b: 1369, scene: "street_main", subject: "kickstand_real_drop", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // Macro
  { id: 16, a: 1369, b: 1462, scene: "street_main", subject: "bang_rio_warn", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // CrashZoom
  { id: 17, a: 1462, b: 1556, scene: "street_main", subject: "dani_smug", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // Follow
  { id: 18, a: 1556, b: 1604, scene: "street_main", subject: "dani_stall", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // Dutch
  { id: 19, a: 1604, b: 1665, scene: "street_main", subject: "callback_trio", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // TwoShot
  { id: 20, a: 1665, b: 1824, scene: "street_main", subject: "outro_street", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // Crane
];

export const SHOT_BEATS: Record<number, number> = Object.fromEntries(SHOTS.map((s) => [s.id, s.id]));

export const DOF_STOPS: DofStop[] = [
  rackFocusDof({ fromTarget: [-0.85, 0.95, -9.0], toTarget: [-0.85, 0.9, -4.5], startF: 0, endF: 141, cInf: 14.0 }),
  { f: 175, cInf: 12.5, focus: () => [BAGAS_WARUNG_BASE[0], 1.35, BAGAS_WARUNG_BASE[2]] },
  { f: 320, cInf: 15.0, focus: () => KICKSTAND_PRANK_UP_POS },
  { f: 428, cInf: 12.0, focus: () => [BAGAS_WARUNG_BASE[0], 1.35, BAGAS_WARUNG_BASE[2]] },
  { f: 485, cInf: 13.0, focus: () => { const m = daniScooterPosAt(485); return [m.x, 1.0, m.z]; } },
  { f: 575, cInf: 12.0, focus: () => [-0.85, 1.0, -3.5] },
  { f: 690, cInf: 14.5, focus: () => [0, 1.35, 0] },
  { f: 860, cInf: 14.0, focus: () => [-0.54, 1.38, 0] },
  { f: 1030, cInf: 14.0, focus: () => [0.54, 1.38, 0] },
  { f: 1165, cInf: 15.0, focus: () => [0.60, 1.56, 0.04] },
  { f: 1335, cInf: 15.5, focus: () => { const m = daniScooterPosAt(1335); return [m.x - 0.16, 0.22, m.z - 0.20]; } },
  { f: 1415, cInf: 12.5, focus: () => [BANG_RIO_BASE[0], 1.35, BANG_RIO_BASE[2]] },
  { f: 1470, cInf: 14.0, focus: (f) => { const m = daniScooterPosAt(f); return [m.x, 1.0, m.z]; } },
  { f: 1545, cInf: 14.0, focus: (f) => { const m = daniScooterPosAt(f); return [m.x, 1.0, m.z]; } },
  { f: 1580, cInf: 13.5, focus: () => [DANI_CRASH_STOP_BASE[0], 1.15, DANI_CRASH_STOP_BASE[2]] },
  { f: 1635, cInf: 12.5, focus: () => [0.45, 1.2, -0.15] },
  { f: 1740, cInf: 12.0, focus: () => [0.6, 1.0, -1.6] },
];

/** Deterministic scooter world Z trajectory across the story timeline (returns meters along +Z road). */
export function daniScooterPosAt(frame: number): { x: number; z: number; yaw: number; steer: number; kickDown01: number; bumpY: number; lampOn: boolean; odemeters: number } {
  // Beat 1-2 (f0..218): riding from z=-12.5 toward Warung Bang Rio (-4.8)
  if (frame < 218) {
    const u = clamp(frame / 218, 0, 1);
    const z = -12.5 + u * 8.3;
    return { x: -0.85, z, yaw: 0, steer: Math.sin(u * 4) * 0.04, kickDown01: 0, bumpY: 0, lampOn: true, odemeters: u * 8.3 };
  }
  // Beat 4-6 (f218..447): halted at -3.95 while Dani steps slightly right looking down at nonexistent down kickstand
  if (frame < 447) {
    const u = clamp((frame - 218) / 40, 0, 1);
    const z = -4.2 + ss(u) * 0.25;
    return { x: -1.05, z, yaw: 0.08, steer: -0.1, kickDown01: 0, bumpY: 0, lampOn: true, odemeters: 8.3 + u * 0.25 };
  }
  // Beat 8-9 (f447..625): next afternoon repeat commute, accelerating past warung ignoring shout!
  if (frame < 625) {
    const u = clamp((frame - 447) / 178, 0, 1);
    const z = -11.0 + u * 11.8;
    return { x: -0.85, z, yaw: 0, steer: 0, kickDown01: 0, bumpY: 0, lampOn: true, odemeters: 10 + u * 11.8 };
  }
  // Beat 14-15 (f1223..1369): climax ride approaching speed bump; loose spring drops kickstand cleanly ahead of bump!
  if (frame < 1369) {
    const u = clamp((frame - 1223) / 146, 0, 1);
    const z = -8.2 + u * 5.15; // lands at z = -3.05 (north of speed bump at -1.6!)
    const kickU = clamp((frame - 1300) / 26, 0, 1);
    return { x: -0.85, z, yaw: 0, steer: 0, kickDown01: 0.05 + ss(kickU) * 0.93, bumpY: 0, lampOn: true, odemeters: 24 + u * 5.15 };
  }
  // Beat 16-17 (f1369..1556): riding over speed bump at z=-1.6 smugly!
  if (frame < 1556) {
    const u = clamp((frame - 1369) / 187, 0, 1);
    const z = -3.05 + u * 2.85; // z = -3.05 -> -0.20
    const dBump = Math.abs(z - -1.6);
    const bumpY = dBump < 0.45 ? Math.cos((dBump / 0.45) * (Math.PI / 2)) * 0.085 : 0;
    return { x: -0.85, z, yaw: 0, steer: Math.sin(u * 5) * 0.03, kickDown01: 0.98, bumpY, lampOn: true, odemeters: 29.15 + u * 2.85 };
  }
  // Beat 18-20 (f1556..1824): Side Stand Switch kills ignition at f1558! Bike wobbles crooked to dead stop at +0.15
  const stopU = clamp((frame - 1556) / 26, 0, 1);
  const s = ss(stopU);
  const z = -0.3 + s * 0.45;
  const wobble = stopU < 1 ? Math.sin(stopU * Math.PI * 3) * 0.06 : 0;
  return { x: -0.85, z, yaw: -0.22 * s + wobble, steer: 0.24 * s, kickDown01: 1.0, bumpY: 0, lampOn: false, odemeters: 34.1 + s * 0.45 };
}

export function cameraFor(shot: ShotSpec, frame: number): Cam {
  const u = clamp((frame - shot.a) / Math.max(1, shot.b - shot.a), 0, 1);
  const t = frame / FPS;
  const moto = daniScooterPosAt(frame);

  switch (shot.id) {
    case 1:
      return followTrackShot({
        actorPos: [moto.x, 0, moto.z],
        t,
        offset: [-1.75, 1.52, 4.4],
        lookOffset: [0.25, 0.95, 0],
        fov: 46,
        swayAmp: 0.03,
      });
    case 2:
      return lowRevealShot({
        subject: [moto.x, 0.25, moto.z],
        camOffset: [-1.85, 0, 2.45],
        height: 0.62,
        fov: 48,
        rollDeg: -2.8,
        progress: u,
      });
    case 3:
      return speakerCloseShot({
        speakerBase: BAGAS_WARUNG_BASE,
        sideOffset: -0.34,
        dist: 2.55,
        fov: 40,
        progress: u,
        push: 0.24,
        t,
      });
    case 4:
      return driftCam(
        fullCam(
          overShoulderShot({
            anchor: [1.25, 0, -2.0],
            subject: [moto.x, 0, moto.z],
            shoulderSide: -1,
            distBack: 2.75,
            height: 1.72,
            fov: 44,
          }),
        ),
        u,
        { push: 0.28, fovDelta: -1.5 },
      );
    case 5:
      return driftCam(
        fullCam(
          macroInsertShot({
            target: KICKSTAND_PRANK_UP_POS,
            offset: [-2.05, 0.34, 1.95],
            fov: 40,
          }),
        ),
        u,
        { push: 0.14, side: 0.06, fovDelta: -1.5 },
      );
    case 6:
      return driftCam(
        twoShotDialogue({
          leftChar: DANI_CHECK_STOP_BASE,
          rightChar: BAGAS_WARUNG_BASE,
          fov: 50,
          minDist: 4.8,
          heightOffset: 1.38,
          t,
        }),
        u,
        { push: 0.3, fovDelta: -1.5 },
      );
    case 7:
      return dutchActionShot({
        subject: [BAGAS_WARUNG_BASE[0], 0.33, BAGAS_WARUNG_BASE[2]],
        offset: [-2.25, 1.15, 1.35],
        rollDeg: 7.5,
        progress: u,
        push: 0.35,
        fov: 40,
        t,
      });
    case 8:
      return fullCam(
        corridorPerspectiveShot({
          target: [-0.35, 0.85, moto.z],
          posOffset: [0.80 - 0.25 * u, 0.63, 2.2 + 0.45 * u - moto.z],
          fov: 50,
        }),
      );
    case 9:
      return followTrackShot({
        actorPos: [moto.x, 0, moto.z],
        t,
        offset: [2.1, 1.55, -4.4],
        lookOffset: [0, 1.0, 0.6],
        fov: 44,
        swayAmp: 0.035,
      });
    case 10:
      return cutawayBrollShot({
        center: [0, 1.05, 0],
        radius: 4.85,
        height: 0.42,
        arcStartRad: -0.18,
        arcEndRad: 0.14,
        progress: u,
        fov: 44,
      });
    case 11:
      return parallaxRevealShot({
        subject: [-0.54, 1.38, 0],
        startPos: [-0.88, 1.44, 3.08],
        endPos: [-0.22, 1.42, 2.98],
        progress: u,
        fov: 40,
      });
    case 12:
      return orbitArcShot({
        center: [0.54, 1.38, 0],
        radius: 2.95,
        startDeg: -12,
        endDeg: 14,
        height: 0.22,
        lookYOffset: 0.05,
        progress: u,
        fov: 42,
      });
    case 13:
      return crashZoomShot({
        target: [0.60, 1.56, 0.04],
        fromPos: [0.56, 1.58, 3.1],
        progress: u,
        fromFov: 44,
        toFov: 38,
        pullFraction: 0.18,
      });
    case 14:
      return craneSweepShot({
        focusPoint: [moto.x, 0.9, moto.z],
        startPos: [2.4, 3.6, 2.2],
        endPos: [1.4, 2.1, 0.8],
        progress: u,
        fovStart: 48,
        fovEnd: 44,
        t,
      });
    case 15:
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [moto.x - 0.16, 0.20, moto.z - 0.22],
            offset: [-1.38, 0.28, 1.28],
            fov: 38,
          }),
        ),
        u,
        { push: 0.12, side: 0.04, fovDelta: -1.5 },
      );
    case 16:
      return crashZoomShot({
        target: [BANG_RIO_BASE[0], 1.34, BANG_RIO_BASE[2]],
        fromPos: [1.55, 1.52, -2.05],
        progress: u,
        fromFov: 46,
        toFov: 38,
        pullFraction: 0.18,
      });
    case 17:
      return followTrackShot({
        actorPos: [moto.x, 0, moto.z],
        t,
        offset: [-1.85, 1.48, 3.8],
        lookOffset: [0.2, 1.05, 0],
        fov: 42,
        swayAmp: 0.03,
      });
    case 18:
      return dutchActionShot({
        subject: [-0.45, 0.15, 0.10],
        offset: [1.55, 1.32, 3.05],
        rollDeg: -8.0,
        progress: u,
        push: 0.45,
        fov: 44,
        t,
      });
    case 19:
      return {
        pos: [0.45 - 0.12 * u, 1.48, 5.20 - 0.20 * u],
        look: [0.35, 1.15, -0.15],
        fov: 54,
        roll: 0,
      };
    default:
      return craneSweepShot({
        focusPoint: [1.1, 1.0, -2.4],
        startPos: [-2.4, 2.1, 5.6],
        endPos: [-2.9, 2.6, 7.1],
        progress: u,
        fovStart: 52,
        fovEnd: 48,
        t,
      });
  }
}
