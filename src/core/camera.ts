// Reusable camera grammar & timeline helpers:
// - Smooth ease-out & symmetric smootherstep glides (same location continuity)
// - Fast cross-dissolves (location/time shifts) & optional impact flash/kicks
// - Subtle continuous push-ins so holds never freeze
import { LightKey } from "./lights";

export type V3 = [number, number, number];
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
export type CamPatch = Partial<Cam> & { pos: V3; look: V3 };
export type CamKey = { f: number; dur?: number; cut?: boolean; s: (f: number) => CamPatch };
export type DofStop = { f: number; cInf: number; focus?: (f: number) => V3 };
export type Kick = { t: number; amp: number; dur?: number };
export type ShotSpec = {
  id: number;
  a: number;
  b: number;
  light: LightKey;
  scene?: string;
  sunAz?: number;
  sunEl?: number;
  xfade?: number;
};

export const FPS = 30;
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const glide = (u: number) => { const x = clamp01(u); return x * x * x * (x * (6 * x - 15) + 10); };

export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: [lerp(a.pos[0], b.pos[0], k), lerp(a.pos[1], b.pos[1], k), lerp(a.pos[2], b.pos[2], k)],
  look: [lerp(a.look[0], b.look[0], k), lerp(a.look[1], b.look[1], k), lerp(a.look[2], b.look[2], k)],
  fov: lerp(a.fov, b.fov, k),
  roll: lerp(a.roll, b.roll, k),
});

export const fullCam = (c: CamPatch): Cam => ({ fov: 40, roll: 0, ...c });

export const evalCamKeys = (keys: CamKey[], f: number): Cam => {
  let cur = fullCam(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? fullCam(k.s(f)) : mixCam(cur, fullCam(k.s(f)), glide((f - k.f) / (k.dur ?? 22)));
  }
  return cur;
};

/** Continuous gentle push-in factor from frame f0; optional punch rate for the first n frames. */
export const pushK = (f: number, f0: number, rate = 0.002, punch = 0, n = 30) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) {
    for (let i = 0; i < Math.min(x, n); i++) {
      s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
    }
  }
  return s;
};

/** Dolly camera position toward look target by fraction k (0 = start, 0.2 = 20% closer). */
export const dollyTo = (pos: V3, look: V3, k: number): V3 => [
  lerp(pos[0], look[0], k),
  lerp(pos[1], look[1], k),
  lerp(pos[2], look[2], k),
];

/** Flip-sign decaying camera impact shake (default 7 frames). */
export const evalKicks = (kicks: Kick[], f: number, fps = FPS): [number, number] => {
  const t = f / fps;
  let dx = 0, dy = 0;
  for (const k of kicks) {
    const df = Math.round((t - k.t) * fps);
    const dur = k.dur ?? 7;
    if (df >= 0 && df < dur) {
      const env = k.amp * (1 - df / dur) ** 2;
      const sign = df % 2 ? -1 : 1;
      dx += env * sign * 0.7;
      dy += env * sign;
    }
  }
  return [dx, dy];
};

export const shotAt = (shots: ShotSpec[], f: number): ShotSpec =>
  shots.find((s) => f >= s.a && f < s.b) ?? shots[shots.length - 1];

/** Returns base shot layer + optional cross-dissolve incoming layer when shot.xfade is set. */
export const layersAt = (shots: ShotSpec[], f: number): { id: number; alpha: number }[] => {
  for (let i = 1; i < shots.length; i++) {
    const s = shots[i];
    const x = s.xfade ?? 0;
    if (x > 0 && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [
        { id: shots[i - 1].id, alpha: 1 },
        { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) },
      ];
    }
  }
  return [{ id: shotAt(shots, f).id, alpha: 1 }];
};

export const evalDof = (stops: DofStop[], f: number): { cInf: number; focus?: (f: number) => V3 } => {
  let active = stops[0];
  for (const s of stops) {
    if (f >= s.f) active = s;
    else break;
  }
  return { cInf: active.cInf, focus: active.focus };
};

// ---------------- Semantic Perspective & Shot Diversity Builders ----------------
// Encourages 3-layer corridor depth (foreground frame, hero midground, vanishing background) instead of flat wall-facing shots.

export function corridorPerspectiveShot(opts: {
  target: V3;
  posOffset: V3;
  lookOffset?: V3;
  fov?: number;
  roll?: number;
}): CamPatch {
  const { target, posOffset, lookOffset = [0, 0, 0], fov = 50, roll = 0 } = opts;
  return {
    pos: [target[0] + posOffset[0], target[1] + posOffset[1], target[2] + posOffset[2]],
    look: [target[0] + lookOffset[0], target[1] + lookOffset[1], target[2] + lookOffset[2]],
    fov,
    roll,
  };
}

export function lowForegroundShot(opts: {
  target: V3;
  sideX?: number;
  height?: number;
  distZ?: number;
  fov?: number;
  roll?: number;
}): CamPatch {
  const { target, sideX = -0.75, height = 0.78, distZ = 3.2, fov = 48, roll = 0 } = opts;
  return {
    pos: [target[0] + sideX, height, target[2] + distZ],
    look: [target[0], target[1] + 0.85, target[2] - 1.5],
    fov,
    roll,
  };
}

export function overShoulderShot(opts: {
  anchor: V3;
  subject: V3;
  shoulderSide?: 1 | -1;
  distBack?: number;
  height?: number;
  fov?: number;
}): CamPatch {
  const { anchor, subject, shoulderSide = -1, distBack = 1.15, height = 1.48, fov = 42 } = opts;
  const dx = subject[0] - anchor[0];
  const dz = subject[2] - anchor[2];
  const len = Math.hypot(dx, dz) || 1;
  const fx = dx / len;
  const fz = dz / len;
  const rx = -fz * shoulderSide;
  const rz = fx * shoulderSide;
  return {
    pos: [anchor[0] - fx * distBack + rx * 0.42, height, anchor[2] - fz * distBack + rz * 0.42],
    look: [subject[0], Math.max(0.9, subject[1] + 1.05), subject[2]],
    fov,
  };
}

export function macroInsertShot(opts: { target: V3; offset?: V3; fov?: number; roll?: number }): CamPatch {
  const { target, offset = [-0.65, 0.35, 1.35], fov = 34, roll = 0 } = opts;
  return {
    pos: [target[0] + offset[0], target[1] + offset[1], target[2] + offset[2]],
    look: target,
    fov,
    roll,
  };
}
