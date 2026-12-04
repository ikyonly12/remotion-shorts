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
  KICKSTAND_PRANK_UP_POS,
} from "./breakdown";

export const FPS = 30;
export const TOTAL_FRAMES = 1824; // 60.80s matched exactly to audio/mix.wav

const clamp = (x: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, x));
const ss = smooth;

// L119: Preserve speaker tags verbatim so non-speaking characters NEVER flap mouths on narrator/other lines!
export const WORDS: WordTiming[] = rawWords as WordTiming[];

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 70, scene: "street_main", subject: "dani_moto", light: "golden" }, // Follow
  { id: 2, a: 70, b: 141, scene: "street_main", subject: "dani_moto", light: "golden", transition: "cut" }, // Low
  { id: 3, a: 141, b: 218, scene: "street_main", subject: "bagas_warung", light: "golden", transition: "dissolve", dissolveFrames: 6 }, // MCU+Road
  { id: 4, a: 218, b: 292, scene: "street_main", subject: "dani_check", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // OTS seated check
  { id: 5, a: 292, b: 357, scene: "street_main", subject: "kickstand_up", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // Macro boot kick
  { id: 6, a: 357, b: 410, scene: "street_main", subject: "dani_warung_pair", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // TwoShot
  { id: 7, a: 410, b: 447, scene: "street_main", subject: "bagas_hihu", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // Dutch
  { id: 8, a: 447, b: 525, scene: "street_main", subject: "road_repeat", light: "golden", transition: "dissolve", dissolveFrames: 6, timeJump: true }, // Corridor next day
  { id: 9, a: 525, b: 625, scene: "street_main", subject: "dani_ignore", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // Follow tancap gas
  { id: 10, a: 625, b: 760, scene: "cutaway_trust", subject: "cutaway_overview", light: "day", transition: "dissolve", dissolveFrames: 12 }, // Cutaway
  { id: 11, a: 760, b: 955, scene: "cutaway_trust", subject: "cutaway_bars", light: "day", transition: "dissolve", dissolveFrames: 6 }, // Parallax
  { id: 12, a: 955, b: 1104, scene: "cutaway_trust", subject: "cutaway_spring", light: "day", transition: "dissolve", dissolveFrames: 6 }, // Orbit
  { id: 13, a: 1104, b: 1223, scene: "cutaway_trust", subject: "cutaway_switch", light: "day", transition: "dissolve", dissolveFrames: 6 }, // CrashZoom
  { id: 14, a: 1223, b: 1300, scene: "street_main", subject: "climax_approach", light: "golden", transition: "dissolve", dissolveFrames: 12 }, // Crane
  { id: 15, a: 1300, b: 1369, scene: "street_main", subject: "kickstand_real_drop", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // Macro drop
  { id: 16, a: 1369, b: 1462, scene: "street_main", subject: "bang_rio_warn", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // CrashZoom
  { id: 17, a: 1462, b: 1556, scene: "street_main", subject: "dani_smug", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // Follow smug
  { id: 18, a: 1556, b: 1604, scene: "street_main", subject: "dani_stall", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // Dutch shock on bike
  { id: 19, a: 1604, b: 1665, scene: "street_main", subject: "callback_trio", light: "golden", transition: "dissolve", dissolveFrames: 5 }, // Callback trio
  { id: 20, a: 1665, b: 1824, scene: "street_main", subject: "callback_trio", light: "golden", transition: "cut" }, // Same-subject crane cut (0 ghosting!)
];

export const SHOT_BEATS: Record<number, number> = Object.fromEntries(SHOTS.map((s) => [s.id, s.id]));

export const DOF_STOPS: DofStop[] = [
  rackFocusDof({ fromTarget: [-0.85, 0.95, -11.0], toTarget: [-0.85, 0.9, -5.4], startF: 0, endF: 141, cInf: 13.5 }),
  { f: 141, cInf: 12.5, focus: () => [BAGAS_WARUNG_BASE[0], 1.30, BAGAS_WARUNG_BASE[2]] },
  { f: 218, cInf: 14.0, focus: () => [-0.85, 0.92, -4.30] },
  { f: 292, cInf: 15.0, focus: () => KICKSTAND_PRANK_UP_POS },
  { f: 357, cInf: 12.5, focus: () => [1.20, 1.25, -4.30] },
  { f: 410, cInf: 12.5, focus: () => [BAGAS_WARUNG_BASE[0], 1.28, BAGAS_WARUNG_BASE[2]] },
  { f: 447, cInf: 13.0, focus: (f) => { const m = daniScooterPosAt(f); return [m.x, 1.0, m.z]; } },
  { f: 525, cInf: 12.5, focus: (f) => { const m = daniScooterPosAt(f); return [m.x, 1.0, m.z]; } },
  { f: 625, cInf: 14.5, focus: () => [0, 1.28, 0] }, // L121: fresh DofStop exact at scene cut -> cutaway!
  { f: 760, cInf: 14.0, focus: () => [-0.54, 1.35, 0] },
  { f: 955, cInf: 14.0, focus: () => [0.46, 1.22, 0] },
  { f: 1104, cInf: 15.0, focus: () => [0.58, 1.48, 0.05] },
  { f: 1223, cInf: 14.0, focus: (f) => { const m = daniScooterPosAt(f); return [m.x, 0.85, m.z]; } }, // L121: fresh DofStop exact at scene cut -> street!
  { f: 1300, cInf: 15.5, focus: (f) => { const m = daniScooterPosAt(f); return [m.x - 0.16, 0.22, m.z - 0.20]; } },
  { f: 1369, cInf: 12.5, focus: () => [BANG_RIO_BASE[0], 1.34, BANG_RIO_BASE[2]] },
  { f: 1462, cInf: 14.0, focus: (f) => { const m = daniScooterPosAt(f); return [m.x, 1.0, m.z]; } },
  { f: 1556, cInf: 13.5, focus: (f) => { const m = daniScooterPosAt(f); return [m.x, 1.05, m.z]; } },
  { f: 1604, cInf: 12.5, focus: () => [0.20, 1.10, 0.05] },
  { f: 1665, cInf: 12.0, focus: () => [0.45, 1.05, -0.45] },
];

/** Deterministic scooter world Z trajectory across the story timeline (returns meters along +Z road). */
export function daniScooterPosAt(frame: number): { x: number; z: number; yaw: number; steer: number; kickDown01: number; bumpY: number; lampOn: boolean; odemeters: number } {
  // Beat 1-2 (f0..141): riding smoothly toward Warung Bang Rio (-12.5 -> -5.4)
  if (frame < 141) {
    const u = clamp(frame / 141, 0, 1);
    const z = -12.5 + u * 7.1;
    return { x: -0.85, z, yaw: 0, steer: Math.sin(u * 4) * 0.04, kickDown01: 0, bumpY: 0, lampOn: true, odemeters: u * 7.1 };
  }
  // Beat 3-4 (f141..255): continuing & braking gently to stop right opposite warung at z=-4.15
  if (frame < 218) {
    const u = clamp((frame - 141) / 77, 0, 1);
    const z = -5.4 + u * 0.4;
    return { x: -0.85, z, yaw: 0, steer: -0.02, kickDown01: 0, bumpY: 0, lampOn: true, odemeters: 7.1 + u * 0.4 };
  }
  // Beat 4-7 (f218..447): halted cleanly at z=-4.15 with tucked kickstand (kickDown01=0)
  if (frame < 447) {
    const u = clamp((frame - 218) / 36, 0, 1);
    const z = -5.0 + ss(u) * 0.85;
    return { x: -0.85, z, yaw: 0.06, steer: -0.08, kickDown01: 0, bumpY: 0, lampOn: true, odemeters: 7.5 + u * 0.85 };
  }
  // Beat 8-9 (f447..625): next-day commute, then blasting past warung without looking!
  if (frame < 525) {
    const u = clamp((frame - 447) / 78, 0, 1);
    const z = -11.5 + u * 4.7;
    return { x: -0.85, z, yaw: 0, steer: 0, kickDown01: 0, bumpY: 0, lampOn: true, odemeters: 9.0 + u * 4.7 };
  }
  if (frame < 625) {
    const u = clamp((frame - 525) / 100, 0, 1);
    const z = -6.8 + ss(u) * 9.2; // zooms -6.8 -> +2.4 past warung!
    return { x: -0.85, z, yaw: 0, steer: 0, kickDown01: 0, bumpY: 0, lampOn: true, odemeters: 13.7 + u * 9.2 };
  }
  // Beat 14-15 (f1223..1369): climax ride approaching speed bump; loose spring drops kickstand down onto asphalt!
  if (frame < 1300) {
    const u = clamp((frame - 1223) / 77, 0, 1);
    const z = -6.8 + u * 3.4; // -6.8 -> -3.4
    return { x: -0.85, z, yaw: 0, steer: 0, kickDown01: 0.05, bumpY: 0, lampOn: true, odemeters: 24 + u * 3.4 };
  }
  if (frame < 1369) {
    const u = clamp((frame - 1300) / 69, 0, 1);
    const z = -3.4 + u * 1.15; // -3.4 -> -2.25 (just north of speed bump!)
    const kickU = clamp((frame - 1304) / 30, 0, 1);
    return { x: -0.85, z, yaw: 0, steer: 0, kickDown01: 0.05 + ss(kickU) * 0.93, bumpY: 0, lampOn: true, odemeters: 27.4 + u * 1.15 };
  }
  // Beat 16-17 (f1369..1556): riding over speed bump at z=-1.6 smugly with kickstand scraping down!
  if (frame < 1556) {
    const u = clamp((frame - 1369) / 187, 0, 1);
    const z = -2.25 + u * 1.90; // -2.25 -> -0.35
    const dBump = Math.abs(z - -1.6);
    const bumpY = dBump < 0.45 ? Math.cos((dBump / 0.45) * (Math.PI / 2)) * 0.085 : 0;
    return { x: -0.85, z, yaw: 0, steer: Math.sin(u * 5) * 0.03, kickDown01: 0.98, bumpY, lampOn: true, odemeters: 28.55 + u * 1.90 };
  }
  // Beat 18-20 (f1556..1824): Side Stand Switch kills ignition! Bike wobbles crooked to dead stop at +0.15
  const stopU = clamp((frame - 1556) / 26, 0, 1);
  const s = ss(stopU);
  const z = -0.35 + s * 0.50; // ends at +0.15 matching MOTO_DANI_CRASH_POS!
  const wobble = stopU < 1 ? Math.sin(stopU * Math.PI * 3) * 0.07 : 0;
  return { x: -0.85, z, yaw: -0.22 * s + wobble, steer: 0.24 * s, kickDown01: 1.0, bumpY: 0, lampOn: false, odemeters: 30.45 + s * 0.50 };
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
        offset: [-1.75, 1.52, 4.3],
        lookOffset: [0.20, 0.95, 0],
        fov: 46,
        swayAmp: 0.03,
      });
    case 2:
      return lowRevealShot({
        subject: [moto.x, 0.28, moto.z],
        camOffset: [-1.85, 0, 2.45],
        height: 0.62,
        fov: 48,
        rollDeg: -2.8,
        progress: u,
      });
    case 3:
      return speakerCloseShot({
        speakerBase: BAGAS_WARUNG_BASE,
        sideOffset: -0.85,
        dist: 3.15,
        fov: 44,
        progress: u,
        push: 0.20,
        t,
      });
    case 4:
      return driftCam(
        fullCam(
          overShoulderShot({
            anchor: [-2.15, 0, -2.55],
            subject: [moto.x, 0, moto.z],
            shoulderSide: -1,
            distBack: 1.35,
            height: 1.42,
            fov: 42,
          }),
        ),
        u,
        { push: 0.22, fovDelta: -1.5 },
      );
    case 5:
      return driftCam(
        fullCam(
          macroInsertShot({
            target: KICKSTAND_PRANK_UP_POS,
            offset: [-1.42, 0.24, 1.85],
            fov: 40,
          }),
        ),
        u,
        { push: 0.10, side: 0.04, fovDelta: -1.0 },
      );
    case 6:
      return driftCam(
        twoShotDialogue({
          leftChar: DANI_CHECK_STOP_BASE,
          rightChar: BAGAS_WARUNG_BASE,
          fov: 48,
          minDist: 4.5,
          heightOffset: 1.36,
          t,
        }),
        u,
        { push: 0.28, fovDelta: -1.5 },
      );
    case 7:
      return dutchActionShot({
        subject: [BAGAS_WARUNG_BASE[0], 0.30, BAGAS_WARUNG_BASE[2]],
        offset: [-2.40, 1.14, 1.70],
        rollDeg: 6.5,
        progress: u,
        push: 0.28,
        fov: 40,
        t,
      });
    case 8:
      return fullCam(
        corridorPerspectiveShot({
          target: [2.55, 1.18, -5.2],
          posOffset: [-4.35 - 0.15 * u, 0.40, 14.0],
          fov: 52,
        }),
      );
    case 9:
      return followTrackShot({
        actorPos: [moto.x, 0, moto.z],
        t,
        offset: [1.95, 1.50, -3.85],
        lookOffset: [0, 1.05, 0.85],
        fov: 44,
        swayAmp: 0.035,
      });
    case 10:
      return cutawayBrollShot({
        center: [0, 1.28, 0],
        radius: 4.75,
        height: 0.24,
        arcStartRad: -0.16,
        arcEndRad: 0.14,
        progress: u,
        fov: 44,
      });
    case 11:
      return parallaxRevealShot({
        subject: [-0.54, 1.35, 0],
        startPos: [-0.88, 1.44, 3.04],
        endPos: [-0.22, 1.42, 2.96],
        progress: u,
        fov: 40,
      });
    case 12:
      return orbitArcShot({
        center: [0.46, 1.22, 0],
        radius: 2.75,
        startDeg: -14,
        endDeg: 14,
        height: 0.24,
        lookYOffset: 0.02,
        progress: u,
        fov: 42,
      });
    case 13:
      return crashZoomShot({
        target: [0.58, 1.48, 0.05],
        fromPos: [0.56, 1.56, 2.95],
        progress: u,
        fromFov: 44,
        toFov: 36,
        pullFraction: 0.16,
      });
    case 14:
      return craneSweepShot({
        focusPoint: [moto.x, 0.85, moto.z],
        startPos: [2.2, 3.2, 1.8],
        endPos: [1.3, 1.95, 0.65],
        progress: u,
        fovStart: 46,
        fovEnd: 44,
        t,
      });
    case 15:
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [moto.x - 0.16, 0.22, moto.z - 0.20],
            offset: [-1.45, 0.28, 1.75],
            fov: 40,
          }),
        ),
        u,
        { push: 0.10, side: 0.04, fovDelta: -1.0 },
      );
    case 16:
      return crashZoomShot({
        target: [BANG_RIO_BASE[0], 1.34, BANG_RIO_BASE[2]],
        fromPos: [1.55, 1.52, -2.05],
        progress: u,
        fromFov: 44,
        toFov: 38,
        pullFraction: 0.16,
      });
    case 17:
      return followTrackShot({
        actorPos: [moto.x, 0, moto.z],
        t,
        offset: [-1.85, 1.48, 3.65],
        lookOffset: [0.2, 1.05, 0],
        fov: 42,
        swayAmp: 0.03,
      });
    case 18:
      return dutchActionShot({
        subject: [moto.x, 0.18, moto.z],
        offset: [1.55, 1.25, 2.85],
        rollDeg: -7.5,
        progress: u,
        push: 0.35,
        fov: 44,
        t,
      });
    case 19:
      return {
        pos: [0.18 - 0.12 * u, 1.48, 5.15 - 0.20 * u],
        look: [0.20, 1.10, 0.05],
        fov: 54,
        roll: 0,
      };
    default:
      return craneSweepShot({
        focusPoint: [1.6, 1.1, -2.2],
        startPos: [-2.4, 2.2, 6.5],
        endPos: [-3.4, 3.1, 10.2],
        progress: u,
        fovStart: 52,
        fovEnd: 52,
        t,
      });
  }
}
