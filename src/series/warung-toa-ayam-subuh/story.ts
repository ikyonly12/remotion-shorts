// Episode #3 — "Kenapa Mbah Karto Tiap Subuh Nyetel Suara Ayam Pakai Toa di Warungnya Padahal Nggak Punya Ayam?"
// 19-shot Cinema Grammar v3 choreography locked strictly to ElevenLabs `words.json` (69.00s, 2070 frames @ 30fps).
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  V3,
  clamp01,
  corridorPerspectiveShot,
  craneSweepShot,
  cutawayBrollShot,
  driftCam,
  dutchActionShot,
  dutchReactionShot,
  evalKicks,
  foregroundFrameShot,
  fullCam,
  glide,
  lowRevealShot,
  macroInsertShot,
  overShoulderShot,
  smoothDissolveShots,
  speakerCloseShot,
  twoShotDialogue,
  whipPanMix,
} from "../../core/camera";
import { SpokenWord } from "../../core/toon";
import rawWords from "./voice/words.json";

export const TOTAL_FRAMES = 2070; // 69.00s at 30 fps
export const TOTAL = TOTAL_FRAMES;
export const WORDS = rawWords as SpokenWord[];

// Canonical shared world anchors (Location A: loc_warung_jawa @ z=0 | Location B: loc_kamar_warga @ z=82)
export const POS = {
  warungCenter: [-0.6, 0, -5.8] as V3,
  warungSign: [-0.6, 2.52, -4.43] as V3,
  toaBase: [1.85, 0, -4.15] as V3,
  toaHorn: [1.85, 3.22, -3.95] as V3,
  boombox: [0.65, 1.12, -5.18] as V3,
  coffeeCart: [-3.05, 0, -3.55] as V3,
  kettle: [-1.18, 1.12, -5.18] as V3,
  catBench: [-1.65, 0.54, -4.22] as V3,
  parkedMoto: [2.05, 0, 1.2] as V3,
  // Characters in Location A (exterior)
  mbahBehindCounter: [-0.45, 0.24, -5.52] as V3,
  buSriTalk: [-0.35, 0, -2.15] as V3,
  pakWargaTalk: [0.92, 0, -1.95] as V3,
  bagasWarung: [-1.42, 0, -2.55] as V3,
  // Location B: Cozy Indonesian Bedroom Cutaway (`loc_kamar_warga` centered @ z=82)
  roomCenter: [0, 0, 81.2] as V3,
  bagasBed: [-0.72, 0, 80.95] as V3,
  alarmClock: [0.48, 0.54, 81.1] as V3,
  roomWindow: [2.72, 1.85, 80.9] as V3,
};

// Shared deterministic locomotion helpers (strictly synced between cameras, breakdown.ts & world.ts!)
export const motoArriveZ = (f: number): number => {
  const u = glide(clamp01((f - 996) / 140));
  return 11.2 - 9.8 * u; // rides from z=+11.2 -> z=+1.4 along x=+0.82
};

export const bagasMarchZ = (f: number): number => {
  const u = glide(clamp01((f - 1606) / 110));
  return 4.8 - 6.35 * u; // marches from z=+4.8 -> z=-1.55
};

export const buSriApproachX = (f: number): number => {
  const u = glide(clamp01((f - 332) / 55));
  return -1.45 + 1.1 * u; // walks -1.45 -> -0.35
};

// 19 dynamic shots (avg 3.63s/shot, ZERO static holds > 5.3s) with silky optical cross-dissolves
export const SHOTS: ShotSpec[] = smoothDissolveShots(
  [
    { id: 1, a: 0, b: 95, light: "golden", scene: "loc_warung_jawa", sunAz: 52, sunEl: 20 },
    { id: 2, a: 95, b: 159, light: "golden", scene: "loc_warung_jawa", sunAz: 52, sunEl: 20, xfade: 6 },
    { id: 3, a: 159, b: 250, light: "golden", scene: "loc_warung_jawa", sunAz: 52, sunEl: 20, xfade: 8 },
    { id: 4, a: 250, b: 332, light: "golden", scene: "loc_warung_jawa", sunAz: 52, sunEl: 20, xfade: 6 },
    { id: 5, a: 332, b: 470, light: "golden", scene: "loc_warung_jawa", sunAz: 50, sunEl: 22, xfade: 6 },
    { id: 6, a: 470, b: 517, light: "golden", scene: "loc_warung_jawa", sunAz: 50, sunEl: 22, xfade: 4 },
    { id: 7, a: 517, b: 638, light: "golden", scene: "loc_warung_jawa", sunAz: 48, sunEl: 24, xfade: 6 },
    // LOCATION B CREATIVE CUTAWAY: Cozy Sunlit Indonesian Bedroom (`loc_kamar_warga`)
    { id: 8, a: 638, b: 750, light: "indoor", scene: "loc_kamar_warga", sunAz: 62, sunEl: 26, xfade: 8 },
    { id: 9, a: 750, b: 863, light: "indoor", scene: "loc_kamar_warga", sunAz: 62, sunEl: 26, xfade: 6 },
    { id: 10, a: 863, b: 996, light: "indoor", scene: "loc_kamar_warga", sunAz: 62, sunEl: 26, xfade: 4 },
    // Back to Exterior Javanese Kampung — Morning Sunlight & Secret Code Reveal
    { id: 11, a: 996, b: 1154, light: "day", scene: "loc_warung_jawa", sunAz: 42, sunEl: 34, xfade: 8 },
    { id: 12, a: 1154, b: 1256, light: "day", scene: "loc_warung_jawa", sunAz: 42, sunEl: 34, xfade: 6 },
    { id: 13, a: 1256, b: 1352, light: "day", scene: "loc_warung_jawa", sunAz: 42, sunEl: 34, xfade: 6 },
    { id: 14, a: 1352, b: 1448, light: "day", scene: "loc_warung_jawa", sunAz: 42, sunEl: 34, xfade: 5 },
    // Quiet Misty Overslept Dawn -> Joyful Golden Kampung Backup Rooster Payoff
    { id: 15, a: 1448, b: 1606, light: "moody", scene: "loc_warung_jawa", sunAz: 68, sunEl: 16, xfade: 10 },
    { id: 16, a: 1606, b: 1720, light: "golden", scene: "loc_warung_jawa", sunAz: 38, sunEl: 28, xfade: 8 },
    { id: 17, a: 1720, b: 1814, light: "golden", scene: "loc_warung_jawa", sunAz: 38, sunEl: 28, xfade: 5 },
    { id: 18, a: 1814, b: 1921, light: "golden", scene: "loc_warung_jawa", sunAz: 38, sunEl: 28, xfade: 0 },
    { id: 19, a: 1921, b: TOTAL_FRAMES, light: "golden", scene: "loc_warung_jawa", sunAz: 35, sunEl: 30, xfade: 8 },
  ],
  6,
);

// Punchy camera impact kicks synced to PA rooster blasts, Bagas wake-up jump & finale shock!
export const KICKS: Kick[] = [
  { t: 3.18, amp: 0.042, dur: 8 },  // Hook TOA rooster blast!
  { t: 13.88, amp: 0.022, dur: 6 }, // Off-key rooster gag hint
  { t: 28.76, amp: 0.052, dur: 9 }, // Off-key blast waking Bagas in bedroom!
  { t: 57.38, amp: 0.036, dur: 8 }, // "Kukuruyuk, Mbah!" crowd megaphone
  { t: 60.52, amp: 0.042, dur: 8 }, // Mbah Karto springs awake!
];

/** Evaluates base Cinema Grammar v3 camera for shotId at frame f (11 distinct shot families!). */
export function baseCameraAt(shotId: number, f: number): Cam {
  const t = f / FPS;
  switch (shotId) {
    case 1:
      return craneSweepShot({
        focusPoint: [-0.2, 1.85, -4.8],
        startPos: [0.45, 4.45, 9.2],
        endPos: [0.95, 2.35, 3.6],
        fovStart: 58,
        fovEnd: 48,
        progress: clamp01(f / 95),
        t,
      });
    case 2:
      return driftCam(
        fullCam(macroInsertShot({ target: [POS.toaHorn[0], 2.55, POS.toaHorn[2]], offset: [-0.72, -0.32, 2.65], fov: 48 })),
        clamp01((f - 95) / 64),
        { push: 0.25, fovDelta: -2.0 },
      );
    case 3:
      return foregroundFrameShot({
        foregroundProp: [POS.parkedMoto[0], 0.9, POS.parkedMoto[2]],
        subject: [-0.45, 0.35, -5.2],
        sideShift: 0.72,
        height: 1.24,
        distPastFg: 1.45,
        fov: 44,
        progress: clamp01((f - 159) / 91),
        t,
      });
    case 4:
      return lowRevealShot({
        subject: [-0.2, 0.55, -5.25],
        camOffset: [1.35, 0, 3.25],
        height: 0.68,
        fov: 54,
        rollDeg: -2.4,
        progress: clamp01((f - 250) / 82),
      });
    case 5:
      return speakerCloseShot({
        speakerBase: [buSriApproachX(f), 0, -2.15],
        headHeight: 1.44,
        sideOffset: -0.32,
        dist: 2.45,
        fov: 40,
        progress: clamp01((f - 332) / 138),
        push: 0.22,
        t,
      });
    case 6:
      return dutchReactionShot({
        subjectHead: [POS.pakWargaTalk[0], 1.46, POS.pakWargaTalk[2]],
        sideOffset: 0.42,
        dist: 2.32,
        heightOffset: -0.04,
        fov: 40,
        rollDeg: 4.5,
        t,
      });
    case 7:
      return driftCam(
        fullCam(
          overShoulderShot({
            anchor: [POS.buSriTalk[0] - 0.55, 0, POS.buSriTalk[2] + 0.15],
            subject: [POS.mbahBehindCounter[0], 0.32, POS.mbahBehindCounter[2]],
            shoulderSide: 1,
            distBack: 0.95,
            height: 1.46,
            fov: 42,
          }),
        ),
        clamp01((f - 517) / 121),
        { push: 0.25 },
      );
    case 8:
      return cutawayBrollShot({
        center: [-0.25, 0.62, 80.35],
        radius: 3.45,
        height: 1.15,
        arcStartRad: -0.26,
        arcEndRad: 0.2,
        fov: 56,
        progress: clamp01((f - 638) / 112),
      });
    case 9:
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [POS.alarmClock[0] - 0.12, POS.alarmClock[1] + 0.16, POS.alarmClock[2]],
            offset: [0.32, 0.24, 1.38],
            fov: 38,
          }),
        ),
        clamp01((f - 750) / 113),
        { push: 0.22, fovDelta: -2.0 },
      );
    case 10:
      return dutchActionShot({
        subject: [POS.bagasBed[0], 0.18, POS.bagasBed[2]],
        offset: [0.85, 1.15, 2.38],
        rollDeg: -5.8,
        fov: 44,
        progress: clamp01((f - 863) / 133),
        push: 0.28,
        t,
      });
    case 11: {
      const mz = motoArriveZ(f);
      return driftCam(
        fullCam(
          corridorPerspectiveShot({
            target: [0.45, 1.15, mz],
            posOffset: [-1.85, 0.35, 4.45],
            lookOffset: [-0.45, 0.15, -4.4],
            fov: 54,
          }),
        ),
        clamp01((f - 996) / 158),
        { push: 0.65 },
      );
    }
    case 12:
      return driftCam(
        fullCam(
          macroInsertShot({
            target: [-1.18, 1.25, -5.12],
            offset: [-0.72, 0.28, 1.85],
            fov: 40,
          }),
        ),
        clamp01((f - 1154) / 102),
        { push: 0.24, fovDelta: -2.0 },
      );
    case 13:
      return twoShotDialogue({
        leftChar: [POS.bagasWarung[0] + 0.15, 0, -3.55],
        rightChar: [POS.mbahBehindCounter[0] + 0.45, 0.24, -4.95],
        fov: 44,
        minDist: 3.35,
        heightOffset: 1.32,
        t,
      });
    case 14:
      return speakerCloseShot({
        speakerBase: [1.05, 0, -2.15],
        headHeight: 1.46,
        sideOffset: 0.24,
        dist: 2.38,
        fov: 40,
        progress: clamp01((f - 1352) / 96),
        push: 0.24,
        t,
      });
    case 15:
      return foregroundFrameShot({
        foregroundProp: [POS.catBench[0], POS.catBench[1] + 0.18, POS.catBench[2]],
        subject: [-0.55, 0.45, -5.6],
        sideShift: -0.22,
        height: 1.26,
        distPastFg: 2.35,
        fov: 54,
        progress: clamp01((f - 1448) / 158),
        t,
      });
    case 16: {
      const cz = bagasMarchZ(f);
      return dutchActionShot({
        subject: [0.0, 0.15, cz],
        offset: [1.18, 0.92, 3.15],
        rollDeg: 4.8,
        fov: 50,
        progress: clamp01((f - 1606) / 114),
        push: 0.45,
        t,
      });
    }
    case 17:
      return speakerCloseShot({
        speakerBase: [-0.05, 0, -1.55],
        headHeight: 1.48,
        sideOffset: -0.26,
        dist: 2.38,
        fov: 40,
        progress: clamp01((f - 1720) / 94),
        push: 0.26,
        t,
      });
    case 18: {
      const fromCam = speakerCloseShot({
        speakerBase: [-0.05, 0, -1.55],
        headHeight: 1.48,
        sideOffset: -0.26,
        dist: 2.38,
        fov: 40,
        progress: 1,
        t,
      });
      const toCam = dutchReactionShot({
        subjectHead: [POS.mbahBehindCounter[0], 1.66, POS.mbahBehindCounter[2]],
        sideOffset: 0.36,
        dist: 2.45,
        heightOffset: -0.06,
        fov: 40,
        rollDeg: -4.2,
        t,
      });
      const u = clamp01((f - 1814) / 14);
      return u < 1 ? whipPanMix(fromCam, toCam, u) : toCam;
    }
    default:
      return craneSweepShot({
        focusPoint: [-0.25, 1.45, -3.6],
        startPos: [0.35, 1.55, 1.35],
        endPos: [-0.45, 3.65, 6.85],
        fovStart: 48,
        fovEnd: 58,
        progress: clamp01((f - 1921) / (TOTAL_FRAMES - 1921)),
        t,
      });
  }
}

/** Final camera with synchronized comedic impact kicks applied. */
export function cameraAt(shotId: number, f: number): Cam {
  const c = baseCameraAt(shotId, f);
  const [kx, ky] = evalKicks(KICKS, f);
  return {
    pos: [c.pos[0] + kx, c.pos[1] + ky, c.pos[2]],
    look: [c.look[0] + kx * 0.4, c.look[1] + ky * 0.4, c.look[2]],
    fov: c.fov,
    roll: c.roll + kx * 0.35,
  };
}

export const shotLook = (c: Cam): V3 => c.look;

// Exact midpoint camera snapshots exported for static `breakdown.ts` frustum & speaker audits!
export const STORY_CAM_SNAPSHOTS: Record<number, Cam> = Object.fromEntries(
  SHOTS.map((s) => [s.id, baseCameraAt(s.id, Math.round((s.a + s.b) * 0.5))]),
);

// Dynamic optical DoF focus targets & bokeh blur strength (`cInf`: 12–21 for cinema-grade depth separation!)
export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 11.0, focus: () => [-0.2, 1.85, -4.8] },
  { f: 95, cInf: 20.0, focus: () => POS.toaHorn },
  { f: 159, cInf: 15.0, focus: () => [-0.45, 1.3, -5.2] },
  { f: 250, cInf: 13.5, focus: () => [-0.2, 1.25, -5.25] },
  { f: 332, cInf: 18.0, focus: (f) => [buSriApproachX(f), 1.44, -2.15] },
  { f: 470, cInf: 18.5, focus: () => [POS.pakWargaTalk[0], 1.46, POS.pakWargaTalk[2]] },
  { f: 517, cInf: 16.5, focus: () => [POS.mbahBehindCounter[0], 1.48, POS.mbahBehindCounter[2]] },
  { f: 638, cInf: 15.0, focus: () => [0.05, 0.95, 81.05] },
  { f: 750, cInf: 21.0, focus: () => [POS.alarmClock[0], POS.alarmClock[1] + 0.14, POS.alarmClock[2]] },
  { f: 863, cInf: 17.5, focus: () => [POS.bagasBed[0], 1.42, POS.bagasBed[2]] },
  { f: 996, cInf: 12.5, focus: (f) => [0.82, 1.05, motoArriveZ(f)] },
  { f: 1154, cInf: 19.5, focus: () => [-0.85, 1.28, -5.05] },
  { f: 1256, cInf: 15.0, focus: () => [-0.65, 1.38, -4.2] },
  { f: 1352, cInf: 18.0, focus: () => [1.05, 1.46, -2.15] },
  { f: 1448, cInf: 16.0, focus: () => [POS.mbahBehindCounter[0], 1.15, POS.mbahBehindCounter[2]] },
  { f: 1606, cInf: 14.5, focus: (f) => [0.0, 1.3, bagasMarchZ(f)] },
  { f: 1720, cInf: 18.5, focus: () => [-0.05, 1.48, -1.55] },
  { f: 1814, cInf: 18.0, focus: () => [POS.mbahBehindCounter[0], 1.56, POS.mbahBehindCounter[2]] },
  { f: 1921, cInf: 11.5, focus: () => [-0.25, 1.45, -3.6] },
];
