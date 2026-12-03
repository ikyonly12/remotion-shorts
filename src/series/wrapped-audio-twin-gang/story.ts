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
export const CUTAWAY_CORE: V3 = [0, 1.44, 140];
export const CUTAWAY_LEFT_NODE: V3 = [-0.86, 1.24, 140.25];
export const CUTAWAY_RIGHT_NODE: V3 = [0.86, 1.24, 140.25];

export const BU_RATNA_TERAS_BASE: V3 = [-1.62, 0, -11.35];
export const REZA_TERAS_BASE: V3 = [0.22, 0, -10.95];
export const BIMO_TERAS_BASE: V3 = [1.05, 0, -11.55];
export const BANG_OPIK_BASE: V3 = [-0.95, 0, -12.35];

/** Live sprint positions during the climax chase down the urban gang (`f >= 1524`, `t >= 50.8s`). */
export function rezaSprintPos(t: number): V3 {
  if (t < 50.8) return REZA_TERAS_BASE;
  const u = clamp01((t - 50.8) / 11.4);
  const z = -10.95 - u * 13.8;
  // Veers right of center lane so Shot 18 reverse chase angle on left sees Bu Ratna completely unblocked!
  const x = 0.22 + Math.sin(u * Math.PI * 1.1) * 0.58;
  return [x, 0, z];
}

export function buRatnaChasePos(t: number): V3 {
  if (t < 51.6) return BU_RATNA_TERAS_BASE;
  const u = clamp01((t - 51.6) / 10.6);
  const z = -11.35 - u * 8.4;
  const x = -1.62 + clamp01(u * 2.2) * 1.24;
  return [x, 0, z];
}

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 135, light: "day", scene: "warung_gang", subject: "warung_group", sunAz: 10, sunEl: 22, xfade: 0 },
  { id: 2, a: 135, b: 228, light: "day", scene: "warung_gang", subject: "reza", transition: "dissolve", dissolveFrames: 10, sunAz: 12, sunEl: 22 },
  { id: 3, a: 228, b: 318, light: "day", scene: "warung_gang", subject: "reza", transition: "cut", sunAz: 10, sunEl: 23 },
  { id: 4, a: 318, b: 430, light: "day", scene: "warung_gang", subject: "bimo", transition: "dissolve", dissolveFrames: 10, sunAz: 12, sunEl: 22 },
  { id: 5, a: 430, b: 505, light: "day", scene: "warung_gang", subject: "wrapped_phone", transition: "dissolve", dissolveFrames: 10, sunAz: 8, sunEl: 24 },
  { id: 6, a: 505, b: 564, light: "day", scene: "warung_gang", subject: "reza", transition: "dissolve", dissolveFrames: 8, sunAz: 14, sunEl: 21 },
  { id: 7, a: 564, b: 638, light: "day", scene: "warung_gang", subject: "mba_sari", transition: "dissolve", dissolveFrames: 10, sunAz: 12, sunEl: 22 },
  { id: 8, a: 638, b: 712, light: "day", scene: "warung_gang", subject: "mba_sari", transition: "cut", sunAz: 10, sunEl: 23 },
  { id: 9, a: 712, b: 825, light: "day", scene: "cutaway_audio_twin", subject: "cutaway", transition: "dissolve", dissolveFrames: 12, sunAz: 0, sunEl: 32 },
  { id: 10, a: 825, b: 938, light: "day", scene: "cutaway_audio_twin", subject: "cutaway", transition: "cut", sunAz: 10, sunEl: 30 },
  { id: 11, a: 938, b: 1056, light: "day", scene: "cutaway_audio_twin", subject: "cutaway", transition: "cut", sunAz: -10, sunEl: 32 },
  { id: 12, a: 1056, b: 1156, light: "day", scene: "teras_kos", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12, sunAz: 12, sunEl: 22 },
  { id: 13, a: 1156, b: 1238, light: "day", scene: "teras_kos", subject: "bu_ratna", transition: "cut", sunAz: 14, sunEl: 21 },
  { id: 14, a: 1238, b: 1344, light: "day", scene: "teras_kos", subject: "bimo", transition: "dissolve", dissolveFrames: 10, sunAz: 10, sunEl: 22 },
  { id: 15, a: 1344, b: 1424, light: "day", scene: "teras_kos", subject: "bang_opik", transition: "dissolve", dissolveFrames: 10, sunAz: 8, sunEl: 22 },
  { id: 16, a: 1424, b: 1524, light: "day", scene: "teras_kos", subject: "reza", transition: "dissolve", dissolveFrames: 8, sunAz: 12, sunEl: 22 },
  { id: 17, a: 1524, b: 1616, light: "day", scene: "teras_kos", subject: "reza", transition: "cut", sunAz: 10, sunEl: 22 },
  { id: 18, a: 1616, b: 1708, light: "day", scene: "teras_kos", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8, sunAz: 16, sunEl: 24 },
  { id: 19, a: 1708, b: 1792, light: "day", scene: "teras_kos", subject: "gang_chase", transition: "dissolve", dissolveFrames: 10, sunAz: 10, sunEl: 23 },
  { id: 20, a: 1792, b: TOTAL, light: "day", scene: "teras_kos", subject: "gang_chase", transition: "cut", sunAz: 10, sunEl: 24 },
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
  { f: 638, cInf: computeAutoDofCInf(3.2, 46, 13.5), focus: () => [3.22, 1.25, -4.62] },
  { f: 712, cInf: computeAutoDofCInf(5.8, 52, 11.0), focus: () => CUTAWAY_CORE },
  { f: 825, cInf: computeAutoDofCInf(5.5, 52, 11.5), focus: () => CUTAWAY_CORE },
  { f: 938, cInf: computeAutoDofCInf(5.6, 52, 11.5), focus: () => [0, 1.50, 139.6] },
  { f: 1056, cInf: computeAutoDofCInf(3.8, 50, 13.5), focus: () => [BU_RATNA_TERAS_BASE[0] + 0.35, 1.38, BU_RATNA_TERAS_BASE[2]] },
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
        center: [2.16, 1.36, -3.86],
        radius: 2.35,
        height: 0.24,
        startDeg: -22,
        endDeg: 10,
        progress: u,
        fov: 40,
        lookYOffset: 0.02,
        t,
      });
    case 4:
      return fullCam(
        overShoulderShot({
          anchor: REZA_WARUNG_BASE,
          subject: BIMO_WARUNG_BASE,
          shoulderSide: -1,
          distBack: 2.15 - glide(u) * 0.25,
          height: 1.62,
          fov: 40,
        }),
      );
    case 5:
      return driftCam(
        fullCam(
          macroInsertShot({
            target: PHONE_TABLE_POS,
            offset: [0.06, 0.26, 0.96],
            fov: 35,
          }),
        ),
        u,
        { push: 0.14, fovDelta: -1.8, swayDp: sw.dp, swayDl: [sw.dl[0], sw.dl[1]] },
      );
    case 6:
      return crashZoomShot({
        target: [REZA_WARUNG_BASE[0], 1.48, REZA_WARUNG_BASE[2]],
        fromPos: [REZA_WARUNG_BASE[0] - 0.35, 1.44, REZA_WARUNG_BASE[2] + 2.65],
        fromFov: 50,
        toFov: 36,
        pullFraction: 0.20,
        progress: u,
        snapEndU: 0.25,
        rollDeg: 3.5,
        t,
      });
    case 7:
      return speakerCloseShot({
        speakerBase: MBA_SARI_BASE,
        headHeight: 1.44,
        sideOffset: -0.45,
        dist: 2.65,
        fov: 38,
        progress: u,
        push: 0.22,
        t,
      });
    case 8:
      return lowRevealShot({
        subject: [3.22, 1.18, -4.62],
        camOffset: [-0.82, 0, 2.85],
        height: 0.90,
        fov: 46,
        rollDeg: -2.0,
        progress: u,
      });
    case 9:
      return fullCam(
        cutawayBrollShot({
          center: [0, 1.50, 139.8],
          radius: 5.8,
          height: 1.95,
          arcStartRad: -0.26,
          arcEndRad: 0.30,
          fov: 52,
          progress: u,
        }),
      );
    case 10:
      return dutchReactionShot({
        subjectHead: [0.06, 1.46, 140.15],
        sideOffset: -0.42,
        dist: 5.75 - glide(u) * 0.32,
        heightOffset: 0.14,
        fov: 52,
        rollDeg: -2.6,
        t,
      });
    case 11:
      return craneSweepShot({
        focusPoint: [0, 1.45, 139.6],
        startPos: [1.18, 1.42, 145.35],
        endPos: [-0.58, 2.55, 145.75],
        fovStart: 50,
        fovEnd: 52,
        progress: u,
        t,
      });
    case 12:
      return foregroundFrameShot({
        foregroundProp: [-1.25, 1.12, -8.55],
        subject: [-1.18, 1.24, -11.35],
        sideShift: 0.38,
        height: 1.38,
        distPastFg: 2.75,
        fov: 54,
        progress: u,
        t,
      });
    case 13:
      return crashZoomShot({
        target: [BU_RATNA_TERAS_BASE[0], 1.45, BU_RATNA_TERAS_BASE[2]],
        fromPos: [BU_RATNA_TERAS_BASE[0] + 0.52, 1.42, BU_RATNA_TERAS_BASE[2] + 2.65],
        fromFov: 48,
        toFov: 36,
        pullFraction: 0.20,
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
        dist: 2.65,
        fov: 36,
        progress: u,
        push: 0.26,
        t,
      });
    case 17: {
      const rp = rezaSprintPos(t);
      return followTrackShot({
        actorPos: rp,
        offset: [-0.35, 1.52, 3.25],
        lookOffset: [0.05, 1.15, -0.85],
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
          target: [bp[0], 0, bp[2]],
          posOffset: [-0.96, 1.40, -4.45],
          lookOffset: [0.18, 1.18, 0.35],
          fov: 48,
          roll: -0.024,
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
