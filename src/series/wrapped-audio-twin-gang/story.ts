import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  clamp01,
  computeAutoDofCInf,
  corridorPerspectiveShot,
  crashZoomShot,
  cutawayBrollShot,
  craneSweepShot,
  driftCam,
  dutchReactionShot,
  followTrackShot,
  foregroundFrameShot,
  fullCam,
  glide,
  handheldSway,
  lowRevealShot,
  macroInsertShot,
  orbitArcShot,
  overShoulderShot,
  parallaxRevealShot,
  rackFocusDof,
  shotAt,
  speakerCloseShot,
} from "../../core/camera";
import { V3 } from "../../core/camera";

export const TOTAL = 1875; // 62.50s @ 30fps

// Key world landmarks aligned strictly with world.ts & breakdown.ts
export const REZA_WARUNG_BASE: V3 = [1.76, 0, -3.55];
export const BIMO_WARUNG_BASE: V3 = [2.82, 0, -4.18];
export const MBA_SARI_BASE: V3 = [3.38, 0, -4.62];
export const PHONE_TABLE_POS: V3 = [2.20, 0.98, -3.72];

export const CUTAWAY_ORIGIN: V3 = [0, 0, 140];
export const CUTAWAY_CORE: V3 = [0, 1.38, 140];
export const CUTAWAY_LEFT_NODE: V3 = [-1.16, 1.18, 140.25];
export const CUTAWAY_RIGHT_NODE: V3 = [1.16, 1.18, 140.25];

export const BU_RATNA_TERAS_BASE: V3 = [-1.62, 0, -11.35];
export const REZA_TERAS_BASE: V3 = [0.22, 0, -10.95];
export const BIMO_TERAS_BASE: V3 = [1.05, 0, -11.55];
export const BANG_OPIK_BASE: V3 = [-0.95, 0, -12.35];

/** Live sprint positions during the climax chase down the urban gang (`f >= 1524`, `t >= 50.8s`). */
export function rezaSprintPos(t: number): V3 {
  if (t < 50.8) return REZA_TERAS_BASE;
  const u = clamp01((t - 50.8) / 11.4);
  const z = -10.95 - u * 13.8;
  const x = 0.22 - Math.sin(u * Math.PI * 1.3) * 0.42;
  return [x, 0, z];
}

export function buRatnaChasePos(t: number): V3 {
  if (t < 51.6) return BU_RATNA_TERAS_BASE;
  const u = clamp01((t - 51.6) / 10.6);
  const z = -11.35 - u * 8.4;
  const x = -1.62 + clamp01(u * 2.2) * 1.48;
  return [x, 0, z];
}

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 135, light: "moody", scene: "warung_gang", sunAz: 22, sunEl: 24, xfade: 0 },
  { id: 2, a: 135, b: 228, light: "moody", scene: "warung_gang", sunAz: 24, sunEl: 24, xfade: 6 },
  { id: 3, a: 228, b: 318, light: "moody", scene: "warung_gang", sunAz: 20, sunEl: 25, xfade: 6 },
  { id: 4, a: 318, b: 430, light: "moody", scene: "warung_gang", sunAz: 22, sunEl: 24, xfade: 6 },
  { id: 5, a: 430, b: 505, light: "moody", scene: "warung_gang", sunAz: 18, sunEl: 26, xfade: 0 },
  { id: 6, a: 505, b: 564, light: "moody", scene: "warung_gang", sunAz: 25, sunEl: 22, xfade: 0 },
  { id: 7, a: 564, b: 638, light: "moody", scene: "warung_gang", sunAz: 22, sunEl: 24, xfade: 6 },
  { id: 8, a: 638, b: 712, light: "moody", scene: "warung_gang", sunAz: 20, sunEl: 25, xfade: 0 },
  { id: 9, a: 712, b: 825, light: "day", scene: "cutaway_audio_twin", sunAz: 0, sunEl: 32, xfade: 0 },
  { id: 10, a: 825, b: 938, light: "day", scene: "cutaway_audio_twin", sunAz: 12, sunEl: 30, xfade: 6 },
  { id: 11, a: 938, b: 1056, light: "day", scene: "cutaway_audio_twin", sunAz: -10, sunEl: 32, xfade: 0 },
  { id: 12, a: 1056, b: 1156, light: "moody", scene: "teras_kos", sunAz: 24, sunEl: 24, xfade: 0 },
  { id: 13, a: 1156, b: 1238, light: "moody", scene: "teras_kos", sunAz: 26, sunEl: 22, xfade: 0 },
  { id: 14, a: 1238, b: 1344, light: "moody", scene: "teras_kos", sunAz: 20, sunEl: 24, xfade: 6 },
  { id: 15, a: 1344, b: 1424, light: "moody", scene: "teras_kos", sunAz: 18, sunEl: 24, xfade: 6 },
  { id: 16, a: 1424, b: 1524, light: "moody", scene: "teras_kos", sunAz: 22, sunEl: 23, xfade: 0 },
  { id: 17, a: 1524, b: 1616, light: "moody", scene: "teras_kos", sunAz: 24, sunEl: 24, xfade: 0 },
  { id: 18, a: 1616, b: 1708, light: "moody", scene: "teras_kos", sunAz: 26, sunEl: 24, xfade: 0 },
  { id: 19, a: 1708, b: 1792, light: "moody", scene: "teras_kos", sunAz: 22, sunEl: 25, xfade: 6 },
  { id: 20, a: 1792, b: TOTAL, light: "moody", scene: "teras_kos", sunAz: 20, sunEl: 26, xfade: 6 },
];

export const KICKS: Kick[] = [
  { t: 16.05, amp: 0.042, dur: 8 },
  { t: 38.55, amp: 0.048, dur: 9 },
  { t: 51.20, amp: 0.036, dur: 7 },
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: computeAutoDofCInf(4.5, 48, 13.0), focus: () => [2.26, 1.38, -3.95] },
  { f: 135, cInf: computeAutoDofCInf(2.6, 36, 15.5), focus: () => [REZA_WARUNG_BASE[0], 1.46, REZA_WARUNG_BASE[2]] },
  { f: 228, cInf: computeAutoDofCInf(3.0, 38, 14.5), focus: () => [2.26, 1.38, -3.95] },
  { f: 318, cInf: computeAutoDofCInf(2.8, 38, 15.0), focus: () => [BIMO_WARUNG_BASE[0], 1.45, BIMO_WARUNG_BASE[2]] },
  { f: 430, cInf: computeAutoDofCInf(0.95, 33, 18.0), focus: () => PHONE_TABLE_POS },
  { f: 505, cInf: computeAutoDofCInf(2.1, 32, 16.0), focus: () => [REZA_WARUNG_BASE[0], 1.50, REZA_WARUNG_BASE[2]] },
  { f: 564, cInf: computeAutoDofCInf(2.6, 36, 15.5), focus: () => [MBA_SARI_BASE[0], 1.44, MBA_SARI_BASE[2]] },
  { f: 638, cInf: computeAutoDofCInf(3.4, 42, 13.5), focus: () => [2.10, 1.28, -4.65] },
  { f: 712, cInf: computeAutoDofCInf(3.8, 44, 12.5), focus: () => CUTAWAY_CORE },
  { f: 825, cInf: computeAutoDofCInf(2.9, 38, 14.0), focus: () => CUTAWAY_RIGHT_NODE },
  { f: 938, cInf: computeAutoDofCInf(4.2, 42, 12.5), focus: () => [0, 1.55, 139.2] },
  { f: 1056, cInf: computeAutoDofCInf(3.4, 40, 14.5), focus: () => [BU_RATNA_TERAS_BASE[0], 1.42, BU_RATNA_TERAS_BASE[2]] },
  { f: 1156, cInf: computeAutoDofCInf(2.3, 31, 16.0), focus: () => [BU_RATNA_TERAS_BASE[0], 1.44, BU_RATNA_TERAS_BASE[2]] },
  { f: 1238, cInf: computeAutoDofCInf(2.5, 36, 15.5), focus: () => [BIMO_TERAS_BASE[0], 1.46, BIMO_TERAS_BASE[2]] },
  { f: 1344, cInf: computeAutoDofCInf(2.6, 36, 15.5), focus: () => [BANG_OPIK_BASE[0], 1.48, BANG_OPIK_BASE[2]] },
  rackFocusDof({
    fromTarget: [REZA_TERAS_BASE[0] + 0.24, 1.15, REZA_TERAS_BASE[2] + 0.35],
    toTarget: [REZA_TERAS_BASE[0], 1.50, REZA_TERAS_BASE[2]],
    startF: 1424,
    endF: 1500,
    cInf: 16.5,
  }),
  { f: 1524, cInf: computeAutoDofCInf(3.4, 46, 14.0), focus: (f) => { const p = rezaSprintPos(f / FPS); return [p[0], 1.25, p[2]]; } },
  { f: 1616, cInf: computeAutoDofCInf(3.8, 44, 13.5), focus: (f) => { const p = buRatnaChasePos(f / FPS); return [p[0], 1.32, p[2]]; } },
  { f: 1708, cInf: computeAutoDofCInf(4.8, 48, 12.0), focus: (f) => { const p = rezaSprintPos(f / FPS); return [p[0], 1.20, p[2]]; } },
  { f: 1792, cInf: computeAutoDofCInf(6.2, 52, 9.5), focus: () => [0, 1.40, -14.5] },
];

export function evalCam(f: number): Cam {
  const s = shotAt(SHOTS, f);
  const t = f / FPS;
  const u = (f - s.a) / Math.max(1, s.b - s.a);
  const sw = handheldSway(t, 0.006);

  switch (s.id) {
    case 1:
      return parallaxRevealShot({
        subject: [2.26, 1.36, -3.95],
        startPos: [-0.20, 1.34, -0.45],
        endPos: [1.35, 1.52, -0.95],
        progress: u,
        fov: 48,
        t,
      });
    case 2:
      return speakerCloseShot({
        speakerBase: REZA_WARUNG_BASE,
        headHeight: 1.48,
        sideOffset: 0.24,
        dist: 2.55,
        fov: 36,
        progress: u,
        push: 0.25,
        t,
      });
    case 3:
      return orbitArcShot({
        center: [2.22, 1.36, -3.92],
        radius: 3.1,
        height: 0.28,
        startDeg: -16,
        endDeg: 20,
        progress: u,
        fov: 38,
        lookYOffset: 0.02,
        t,
      });
    case 4:
      return fullCam(
        overShoulderShot({
          anchor: REZA_WARUNG_BASE,
          subject: BIMO_WARUNG_BASE,
          shoulderSide: -1,
          distBack: 1.05 - glide(u) * 0.16,
          height: 1.56,
          fov: 38,
        }),
      );
    case 5:
      return driftCam(
        fullCam(
          macroInsertShot({
            target: PHONE_TABLE_POS,
            offset: [0.06, 0.24, 0.88],
            fov: 33,
          }),
        ),
        u,
        { push: 0.16, fovDelta: -2.0, swayDp: sw.dp, swayDl: [sw.dl[0], sw.dl[1]] },
      );
    case 6:
      return crashZoomShot({
        target: [REZA_WARUNG_BASE[0], 1.48, REZA_WARUNG_BASE[2]],
        fromPos: [REZA_WARUNG_BASE[0] - 0.35, 1.44, REZA_WARUNG_BASE[2] + 2.65],
        fromFov: 50,
        toFov: 30,
        pullFraction: 0.28,
        progress: u,
        snapEndU: 0.25,
        rollDeg: 3.5,
        t,
      });
    case 7:
      return speakerCloseShot({
        speakerBase: MBA_SARI_BASE,
        headHeight: 1.44,
        sideOffset: -0.35,
        dist: 2.6,
        fov: 36,
        progress: u,
        push: 0.24,
        t,
      });
    case 8:
      return lowRevealShot({
        subject: [3.05, 1.0, -4.85],
        camOffset: [-0.92, 0, 3.85],
        height: 0.78,
        fov: 46,
        rollDeg: -2.0,
        progress: u,
      });
    case 9:
      return fullCam(
        cutawayBrollShot({
          center: CUTAWAY_CORE,
          radius: 4.1,
          height: 1.85,
          arcStartRad: -0.35,
          arcEndRad: 0.45,
          fov: 46,
          progress: u,
        }),
      );
    case 10:
      return dutchReactionShot({
        subjectHead: [0.45, 1.38, 140.15],
        sideOffset: -0.92,
        dist: 3.45 - glide(u) * 0.35,
        heightOffset: 0.16,
        fov: 44,
        rollDeg: -3.2,
        t,
      });
    case 11:
      return craneSweepShot({
        focusPoint: [0, 1.32, 139.5],
        startPos: [1.55, 1.25, 143.6],
        endPos: [-0.72, 2.75, 144.2],
        fovStart: 42,
        fovEnd: 40,
        progress: u,
        t,
      });
    case 12:
      return foregroundFrameShot({
        foregroundProp: [-1.35, 1.10, -8.55],
        subject: [BU_RATNA_TERAS_BASE[0] + 0.14, 1.15, BU_RATNA_TERAS_BASE[2]],
        sideShift: 0.45,
        height: 1.38,
        distPastFg: 2.95,
        fov: 44,
        progress: u,
        t,
      });
    case 13:
      return crashZoomShot({
        target: [BU_RATNA_TERAS_BASE[0], 1.45, BU_RATNA_TERAS_BASE[2]],
        fromPos: [BU_RATNA_TERAS_BASE[0] + 0.52, 1.42, BU_RATNA_TERAS_BASE[2] + 2.55],
        fromFov: 46,
        toFov: 31,
        pullFraction: 0.25,
        progress: u,
        snapEndU: 0.24,
        rollDeg: -2.8,
        t,
      });
    case 14:
      return dutchReactionShot({
        subjectHead: [BIMO_TERAS_BASE[0], 1.46, BIMO_TERAS_BASE[2]],
        sideOffset: -0.32,
        dist: 2.38 - glide(u) * 0.18,
        heightOffset: 0.04,
        fov: 36,
        rollDeg: 4.0,
        t,
      });
    case 15:
      return speakerCloseShot({
        speakerBase: BANG_OPIK_BASE,
        headHeight: 1.48,
        sideOffset: 0.34,
        dist: 2.45,
        fov: 36,
        progress: u,
        push: 0.24,
        t,
      });
    case 16:
      return speakerCloseShot({
        speakerBase: REZA_TERAS_BASE,
        headHeight: 1.46,
        sideOffset: -0.24,
        dist: 2.35,
        fov: 35,
        progress: u,
        push: 0.32,
        t,
      });
    case 17: {
      const rp = rezaSprintPos(t);
      return followTrackShot({
        actorPos: rp,
        offset: [0.85, 1.42, 3.35],
        lookOffset: [-0.15, 1.15, -0.85],
        fov: 46,
        rollDeg: 1.5,
        swayAmp: 0.014,
        t,
      });
    }
    case 18: {
      const bp = buRatnaChasePos(t);
      return fullCam(
        corridorPerspectiveShot({
          target: bp,
          posOffset: [0.65, 0.92, -3.45],
          lookOffset: [0.15, 1.12, 0.45],
          fov: 44,
          roll: -0.025,
        }),
      );
    }
    case 19:
      return orbitArcShot({
        center: [0.15, 1.25, -13.5],
        radius: 4.4,
        height: 1.55,
        startDeg: 14,
        endDeg: -22,
        progress: u,
        fov: 48,
        lookYOffset: 0.05,
        t,
      });
    case 20:
    default:
      return craneSweepShot({
        focusPoint: [0, 1.2, -16.5],
        startPos: [1.15, 2.25, -8.5],
        endPos: [-0.45, 4.35, -7.8],
        fovStart: 50,
        fovEnd: 54,
        progress: u,
        t,
      });
  }
}
