// Camera timeline, smooth cross-dissolves, kicks, and subtitle word timings for KampungNyiramAspalSubuh (1995f = 66.5s).
import {
  Cam,
  DofStop,
  FPS,
  Kick,
  ShotSpec,
  V3,
  clamp01,
  driftCam,
  evalKicks,
  handheldSway,
  lowRevealShot,
  smoothDissolveShots,
  speakerCloseShot,
} from "../../core/camera";
import { SpokenWord } from "../../core/toon";
import rawWords from "./voice/words.json";
import { STORY_BEATS } from "./breakdown";

export const TOTAL_FRAMES = 1995; // 66.50s at 30 fps
export const WORDS = rawWords as SpokenWord[];

// 12 cohesive macro-shots with smooth optical cross-dissolves (xfade: 8-12f, eliminating rapid jump-cut pops)
export const SHOTS: ShotSpec[] = smoothDissolveShots(
  [
    { id: 1, a: 0, b: 209, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32 },
    { id: 2, a: 209, b: 397, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 10 },
    { id: 3, a: 397, b: 459, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 8 },
    { id: 4, a: 459, b: 713, light: "golden", scene: "loc_warung_pagi", sunAz: 38, sunEl: 28, xfade: 12 },
    { id: 5, a: 713, b: 891, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 12 },
    { id: 6, a: 891, b: 984, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 8 },
    { id: 7, a: 984, b: 1117, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 10 },
    { id: 8, a: 1117, b: 1211, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 8 },
    { id: 9, a: 1211, b: 1461, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 8 },
    { id: 10, a: 1461, b: 1668, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 10 },
    { id: 11, a: 1668, b: 1802, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 12 },
    { id: 12, a: 1802, b: TOTAL_FRAMES, light: "night", scene: "loc_tikungan_darman", sunAz: -42, sunEl: 32, xfade: 8 },
  ],
  10,
);

// Dynamic optical DoF stops locking focus directly onto active hero / speaking character (portrait bokeh cInf 12-14.5)
export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 13.0, focus: () => [-1.2, 0.85, 0.45] },
  { f: 209, cInf: 13.5, focus: (f) => [1.15, 1.35, rakaZ(f)] },
  { f: 397, cInf: 14.5, focus: () => [-2.05, 1.35, 0.7] },
  { f: 459, cInf: 12.5, focus: () => [-0.35, 1.32, 70.6] },
  { f: 713, cInf: 13.5, focus: (f) => [pakRtInspectX(f), 1.38, pakRtInspectZ(f)] },
  { f: 891, cInf: 14.5, focus: () => [-1.95, 1.36, 0.75] },
  { f: 984, cInf: 12.5, focus: () => [5.15, 1.6, -4.3] },
  { f: 1117, cInf: 11.5, focus: (f) => [-0.6, 0.95, racer1Z(f)] },
  { f: 1211, cInf: 13.0, focus: (f) => [-0.45, 0.85, Math.min(4.2, Math.max(-2.5, racer1Z(f)))] },
  { f: 1461, cInf: 13.8, focus: (f) => (f < 1524 ? [4.81, 1.62, -4.68] : [5.59, 1.62, -4.0]) },
  { f: 1668, cInf: 12.0, focus: () => [-0.35, 1.1, 0.75] },
  { f: 1802, cInf: 13.5, focus: () => [-0.15, 1.24, 0.78] },
];

export const KICKS: Kick[] = [
  { t: 9.85, amp: 0.025, dur: 6 },  // Mas Raka sudden brake
  { t: 34.45, amp: 0.022, dur: 7 }, // Distant knalpot brong startle at Pos Ronda
  { t: 45.25, amp: 0.048, dur: 10 }, // Racers slam brakes before wet speed bump!
];

// Shared deterministic locomotion trajectories (used by BOTH camera focus AND world.ts rigs — zero desync!)
export const rakaZ = (f: number): number => {
  const u = clamp01((f - 209) / 92);
  const eased = 1 - (1 - u) ** 2.4;
  return 14.5 + (3.6 - 14.5) * eased;
};

export const pakRtInspectX = (f: number): number => {
  const u = clamp01((f - 713) / 72);
  return 2.1 + (0.45 - 2.1) * (u * u * (3 - 2 * u));
};
export const pakRtInspectZ = (f: number): number => {
  const u = clamp01((f - 713) / 72);
  return 3.6 + (1.45 - 3.6) * (u * u * (3 - 2 * u));
};

export const racer1Z = (f: number): number => {
  if (f < 1117) return 18.0;
  if (f < 1211) {
    // Shot 8: high-speed roar through lit kampung corridor z = 17.2 -> 6.8
    const u = clamp01((f - 1117) / 94);
    return 17.2 + (6.8 - 17.2) * u;
  }
  if (f < 1345) {
    // Shot 9 first half: speeding into glare z = 6.8 -> 2.35 then slamming brakes!
    const u = clamp01((f - 1211) / 134);
    const brakeEase = 1 - (1 - u) ** 2.2;
    return 6.8 + (2.35 - 6.8) * brakeEase;
  }
  // Shot 9 second half: crawling slowly & politely across the wet bump z = 2.35 -> -3.2
  const u = clamp01((f - 1345) / 116);
  return 2.35 + (-3.2 - 2.35) * u;
};

export const racer2Z = (f: number): number => racer1Z(Math.max(1117, f - 16)) + 2.4;

export const pakRtPayoffX = (f: number): number => {
  const u = clamp01((f - 1668) / 128);
  return 3.0 + (0.48 - 3.0) * (u * u * (3 - 2 * u));
};
export const pakRtPayoffZ = (f: number): number => {
  const u = clamp01((f - 1668) / 128);
  return 2.2 + (0.85 - 2.2) * (u * u * (3 - 2 * u));
};

export function cameraAt(shotId: number, f: number): Cam {
  const t = f / FPS;
  const spec = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - spec.a) / Math.max(1, spec.b - spec.a));
  const sw = handheldSway(t, 0.007);
  const beat = STORY_BEATS.find((b) => b.id === shotId) ?? STORY_BEATS[0];
  let c: Cam;

  switch (shotId) {
    case 1:
      c = driftCam(beat.camera, u, { push: 1.05, side: -0.55, fovDelta: -4.0, swayDp: sw.dp, swayDl: [sw.dl[0], sw.dl[1]] });
      break;
    case 2: {
      const rz = rakaZ(f);
      const trackPhase = clamp01((f - 209) / 105);
      const talkPhase = clamp01((f - 315) / 80);
      // Dynamic FRONT 3/4 tracking angle — shows scooter headlight, handlebars & Mas Raka talking face-on!
      const camZ = rz - 3.05 + 0.38 * talkPhase;
      const camX = -0.15 + 0.35 * trackPhase;
      c = {
        pos: [camX + sw.dp[0], 1.46 - 0.04 * talkPhase + sw.dp[1], camZ + sw.dp[2]],
        look: [1.15 + sw.dl[0], 1.28 + sw.dl[1], rz],
        fov: 44 - 4 * talkPhase,
        roll: 0,
      };
      break;
    }
    case 3:
      c = speakerCloseShot({ speakerBase: [-2.05, 0, 0.7], headHeight: 1.44, sideOffset: 1.55, dist: 2.65, fov: 40, progress: u, push: 0.28, t });
      break;
    case 4:
      c = driftCam(beat.camera, u, { push: 0.65, side: -0.15, fovDelta: -2.5, swayDp: sw.dp, swayDl: [sw.dl[0], sw.dl[1]] });
      break;
    case 5: {
      const rx = pakRtInspectX(f);
      const rz = pakRtInspectZ(f);
      const talkU = clamp01((f - 785) / 106);
      c = speakerCloseShot({
        speakerBase: [rx, 0, rz],
        headHeight: 1.46,
        sideOffset: -0.75 + 0.25 * talkU,
        dist: 3.15 - 0.35 * talkU,
        fov: 42 - 3 * talkU,
        progress: talkU,
        push: 0.25,
        t,
      });
      break;
    }
    case 6:
      c = speakerCloseShot({ speakerBase: [-1.95, 0, 0.75], headHeight: 1.45, sideOffset: 1.35, dist: 2.35, fov: 38, progress: u, push: 0.25, t });
      break;
    case 7:
      c = driftCam(beat.camera, u, { push: 0.75, side: -0.35 * u, fovDelta: -3.0, swayDp: sw.dp, swayDl: [sw.dl[0], sw.dl[1]] });
      break;
    case 8: {
      const rz = racer1Z(f);
      c = lowRevealShot({
        subject: [-0.35, 0.1, Math.max(4.5, rz - 1.2)],
        camOffset: [2.1, 0, -4.6],
        height: 0.74,
        fov: 54 - 6 * u,
        rollDeg: -2.4,
        progress: u,
      });
      c.pos = [c.pos[0] + sw.dp[0], c.pos[1] + sw.dp[1], Math.max(1.8, rz - 4.8) + sw.dp[2]];
      break;
    }
    case 9: {
      const rz = racer1Z(f);
      const crawlU = clamp01((f - 1345) / 116);
      c = {
        pos: [2.05 - 0.45 * crawlU + sw.dp[0], 0.86 + 0.16 * crawlU + sw.dp[1], -3.95 + 0.75 * u + sw.dp[2]],
        look: [-0.25 + sw.dl[0], 0.78 + 0.15 * crawlU + sw.dl[1], Math.min(3.5, Math.max(-1.8, rz * 0.65))],
        fov: 45 - 4 * u,
        roll: 0,
      };
      break;
    }
    case 10: {
      const panDarman = clamp01((f - 1520) / 34);
      const s = panDarman * panDarman * (3 - 2 * panDarman);
      const lookX = 4.81 + (5.54 - 4.81) * s;
      const lookZ = -4.68 + (-4.04 - -4.68) * s;
      c = {
        pos: [2.56 + 0.56 * s + sw.dp[0], 1.62 + sw.dp[1], -1.33 + 0.41 * s + 0.14 * u + sw.dp[2]],
        look: [lookX + sw.dl[0], 1.56 + sw.dl[1], lookZ],
        fov: 41 - 2.5 * u,
        roll: 0,
      };
      break;
    }
    case 11:
      c = driftCam(beat.camera, u, { push: 0.95, side: -0.45, fovDelta: -4.0, swayDp: sw.dp, swayDl: [sw.dl[0], sw.dl[1]] });
      break;
    case 12:
    default:
      c = driftCam(beat.camera, u, { push: 0.65, side: 0.2, fovDelta: -3.5, swayDp: sw.dp, swayDl: [sw.dl[0], sw.dl[1]] });
      break;
  }

  const [kx, ky] = evalKicks(KICKS, f, FPS);
  if (kx || ky) {
    c = {
      ...c,
      pos: [c.pos[0] + kx, c.pos[1] + ky, c.pos[2]],
      look: [c.look[0] + kx * 0.5, c.look[1] + ky * 0.5, c.look[2]],
    };
  }
  return c;
}

export const shotLook = (c: Cam): V3 => c.look;
