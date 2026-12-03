// Reusable camera grammar & timeline helpers:
// - Smooth ease-out & symmetric smootherstep glides (same location continuity)
// - Fast cross-dissolves (location/time shifts) & optional impact flash/kicks
// - Subtle continuous push-ins so holds never freeze
import * as THREE from "three";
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
  /**
   * Rule B (user 2026-12-03 22:44 WIB) — declared per-cut transition.
   * - `"dissolve"`: cross-dissolve into this shot (location/subject change).
   *   Length is `dissolveFrames ?? RULE_B_DEFAULT_DISSOLVE_FRAMES`.
   * - `"cut"`: hard cut into this shot, paired with camera movement inside
   *   the shot itself (same subject, only shot size and/or angle changes).
   * Absent = legacy: the explicit `xfade` (if any) decides, exactly as
   * before — old episodes render identically without this field.
   */
  transition?: ShotTransition;
  /** Cross-dissolve length in frames for `transition: "dissolve"` (4–30 sane). */
  dissolveFrames?: number;
  /**
   * Main subject of the shot (free label, e.g. `"pak_rt"`). Used ONLY by
   * the Rule B QA gate (`scripts/qa_transitions.mjs`): a subject change
   * between consecutive shots requires a dissolve even when `scene` is
   * unchanged. Leave unset when the shot has no single main subject.
   */
  subject?: string;
};

/** Rule B (user 2026-12-03 22:44 WIB) — per-cut transition declaration. */
export type ShotTransition = "dissolve" | "cut";

/** Default cross-dissolve length (frames @30fps = 0.4s), matching the 8–12f dissolves already used by shipped episodes. */
export const RULE_B_DEFAULT_DISSOLVE_FRAMES = 12;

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

/** Frame-based dolly multiplier from frame f0 (for camera position push, NOT FOV interpolation — use driftCam for per-shot FOV ramps). */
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

/** Continuous per-shot camera motion helper along normalized progress u in [0, 1]: dolly push-in, lateral drift, FOV ramp, and sway. */
export const driftCam = (
  base: Cam,
  u: number,
  opts: { push?: number; side?: number; fovDelta?: number; swayDp?: [number, number, number]; swayDl?: [number, number] } = {},
): Cam => {
  const { push = 0.55, side = 0, fovDelta = -1.5, swayDp = [0, 0, 0], swayDl = [0, 0] } = opts;
  const k = clamp01(u);
  const dx = base.look[0] - base.pos[0];
  const dy = base.look[1] - base.pos[1];
  const dz = base.look[2] - base.pos[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  const d = push * k;
  return {
    pos: [base.pos[0] + (dx / len) * d + side * k + swayDp[0], base.pos[1] + (dy / len) * d + swayDp[1], base.pos[2] + (dz / len) * d + swayDp[2]],
    look: [base.look[0] + swayDl[0], base.look[1] + swayDl[1], base.look[2]],
    fov: base.fov + fovDelta * k,
    roll: base.roll ?? 0,
  };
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

/** Returns base shot layer + optional cross-dissolve incoming layer when shot.xfade is set (smoothstep alpha). */
export const layersAt = (shots: ShotSpec[], f: number): { id: number; alpha: number }[] => {
  for (let i = 1; i < shots.length; i++) {
    const s = shots[i];
    const x = s.xfade ?? 0;
    if (x > 0 && f >= s.a - x / 2 && f < s.a + x / 2) {
      const u = (f - (s.a - x / 2) + 1) / (x + 1);
      return [
        { id: shots[i - 1].id, alpha: 1 },
        { id: s.id, alpha: smooth(u) },
      ];
    }
  }
  return [{ id: shotAt(shots, f).id, alpha: 1 }];
};

export const evalDof = (stops: DofStop[], f: number): { cInf: number; focus?: (f: number) => V3 } => {
  if (!stops.length) return { cInf: 0 };
  let active = stops[0];
  for (const s of stops) {
    if (f >= s.f) active = s;
    else break;
  }
  return { cInf: active.cInf, focus: active.focus };
};

/** Thin-lens portrait DoF cInf (px at 1080x1920): strong bokeh on MCU/MS (3-5.5m) easing gently on wide establish shots. */
export const computeAutoDofCInf = (focusDist: number, fov: number, baseCInf = 12.0): number => {
  const mcuFactor = clamp01((8.5 - focusDist) / 5.0);
  const fovFactor = clamp01((68 - fov) / 28);
  return Math.round(baseCInf * (0.38 + 0.62 * (0.65 * mcuFactor + 0.35 * fovFactor)) * 10) / 10;
};

/** Injects default optical cross-dissolves (xfade frames) on beat/scene boundaries so transitions flow smoothly instead of hard-popping. */
export const smoothDissolveShots = (shots: ShotSpec[], defaultXfade = 8): ShotSpec[] =>
  shots.map((s, idx) => (idx === 0 || s.xfade !== undefined ? s : { ...s, xfade: defaultXfade }));

// ---------------- Rule B transitions (user 2026-12-03 22:44 WIB) ----------------
// Location/subject change = cross-dissolve; same subject with only a shot-size
// and/or angle change = hard cut + camera movement inside the incoming shot.
// The dissolve itself reuses the existing `xfade`/`layersAt` crossfade — this
// layer only DECLARES which cut gets which treatment, so episodes that never
// declare `transition` (and never call this) render byte-identically to before.

/** True when the boundary into `shot` (from `prev`) changes location or main subject. */
export const isLocationOrSubjectChange = (prev: ShotSpec, shot: ShotSpec): boolean => {
  if (prev.scene !== undefined && shot.scene !== undefined && prev.scene !== shot.scene) return true;
  if (prev.subject !== undefined && shot.subject !== undefined && prev.subject !== shot.subject) return true;
  return false;
};

/** Effective cross-dissolve length (frames) for the boundary into `shot`: > 0 = dissolve, 0 = hard cut. */
export const effectiveXfade = (shot: ShotSpec): number => {
  if (shot.transition === "dissolve") return shot.dissolveFrames ?? RULE_B_DEFAULT_DISSOLVE_FRAMES;
  if (shot.transition === "cut") return 0;
  return shot.xfade ?? 0;
};

/**
 * Resolves declared Rule B transitions into concrete `xfade` values the
 * existing `layersAt` crossfade understands. Pure — returns a new array.
 * Precedence per shot (index 0 has no incoming cut and is left untouched):
 *   1. explicit `transition`: `"dissolve"` -> `dissolveFrames ?? 12`;
 *      `"cut"` -> `0` (camera movement lives in the shot's own camera).
 *   2. explicit legacy `xfade` (kept verbatim — old optical dissolves survive).
 *   3. derived from `scene`/`subject`: location/subject change -> dissolve
 *      (default 12f); same location + subject -> hard cut (`0`).
 * Episodes opt in by passing the result (or `transitionRule="rule-b"` on
 * `ShortComposition`); episodes that never call this are untouched.
 */
export const resolveShotTransitions = (
  shots: ShotSpec[],
  defaultDissolveFrames: number = RULE_B_DEFAULT_DISSOLVE_FRAMES,
): ShotSpec[] =>
  shots.map((s, idx) => {
    if (idx === 0) return { ...s };
    if (s.transition === "dissolve") return { ...s, xfade: s.dissolveFrames ?? defaultDissolveFrames };
    if (s.transition === "cut") return { ...s, xfade: 0 };
    if (s.xfade !== undefined) return { ...s };
    return { ...s, xfade: isLocationOrSubjectChange(shots[idx - 1], s) ? defaultDissolveFrames : 0 };
  });

/**
 * Static Rule B audit of a shot list. A `[TRANSITION_JUMP_CUT]` violation is
 * a location/subject change whose incoming cut is a hard cut (no dissolve);
 * a declared `transition: "cut"` on such a boundary is the same violation,
 * stated explicitly. `dissolveFrames` outside 4–30f and a `transition` on
 * shot 1 (no incoming cut) are warnings only. A legacy `xfade > 0` counts
 * as a dissolve — only hard cuts are flagged.
 */
export const validateShotTransitions = (shots: ShotSpec[]): { violations: string[]; warnings: string[] } => {
  const violations: string[] = [];
  const warnings: string[] = [];
  shots.forEach((s, idx) => {
    if (s.dissolveFrames !== undefined && (s.dissolveFrames < 4 || s.dissolveFrames > 30)) {
      warnings.push(
        `[TRANSITION_DISSOLVE_LENGTH] Shot ${s.id}: dissolveFrames=${s.dissolveFrames} outside the sane 4–30f range — use 12f (0.4s) unless the beat genuinely needs longer/shorter.`,
      );
    }
    if (idx === 0) {
      if (s.transition !== undefined) {
        warnings.push(`[TRANSITION_FIRST_SHOT] Shot ${s.id}: transition "${s.transition}" declared on the first shot — there is no incoming cut, so it is ignored.`);
      }
      return;
    }
    const prev = shots[idx - 1];
    if (!isLocationOrSubjectChange(prev, s)) return;
    const what =
      prev.scene !== undefined && s.scene !== undefined && prev.scene !== s.scene
        ? `location '${prev.scene}' -> '${s.scene}'`
        : `subject '${prev.subject}' -> '${s.subject}'`;
    if (effectiveXfade(s) > 0) return;
    violations.push(
      `[TRANSITION_JUMP_CUT] Shot ${s.id} changes ${what} but cuts in hard (transition: ${s.transition ?? "undeclared"}, xfade: ${s.xfade ?? 0}) — Rule B requires a cross-dissolve here (transition: "dissolve", ${RULE_B_DEFAULT_DISSOLVE_FRAMES}f). A hard cut is only allowed when the camera stays on the SAME subject and only the shot size and/or angle changes.`,
    );
  });
  return { violations, warnings };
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


// ---- Stage 4 L1 Shot Grammar, Handheld Sway, Two-Shot Margin Math & Raycast Anti-Occlusion ----

const _ray = new THREE.Raycaster();
const _vOrig = new THREE.Vector3();
const _vTgt = new THREE.Vector3();
const _vDir = new THREE.Vector3();
const _vRight = new THREE.Vector3();
const _vUp = new THREE.Vector3(0, 1, 0);

/** Deterministic organic micro-handheld drift (position & look offset, strictly continuous in t). */
export function handheldSway(t: number, amp = 0.008): { dp: V3; dl: V3 } {
  return {
    dp: [
      Math.sin(t * 1.73) * amp + Math.sin(t * 3.11) * amp * 0.45,
      Math.cos(t * 1.37) * amp * 0.8 + Math.sin(t * 2.63) * amp * 0.35,
      Math.sin(t * 1.07) * amp * 0.5,
    ],
    dl: [
      Math.cos(t * 1.49) * amp * 0.55,
      Math.sin(t * 1.91) * amp * 0.5,
      0,
    ],
  };
}

/** Dramatic wide establish shot (FOV ~66-70, 1.5x height or low corridor push-in). */
export function establishShot(opts: {
  origin: V3;
  look: V3;
  progress?: number;
  pushDistance?: number;
  fov?: number;
  swayT?: number;
}): Cam {
  const { origin, look, progress = 0, pushDistance = 0.7, fov = 68, swayT } = opts;
  const dx = look[0] - origin[0];
  const dy = look[1] - origin[1];
  const dz = look[2] - origin[2];
  const len = Math.hypot(dx, dy, dz) || 1;
  const k = Math.max(0, Math.min(1, progress)) * pushDistance;
  const base: Cam = {
    pos: [origin[0] + (dx / len) * k, origin[1] + (dy / len) * k, origin[2] + (dz / len) * k],
    look: [...look],
    fov,
    roll: 0,
  };
  if (swayT !== undefined) {
    const sw = handheldSway(swayT, 0.006);
    base.pos = [base.pos[0] + sw.dp[0], base.pos[1] + sw.dp[1], base.pos[2] + sw.dp[2]];
    base.look = [base.look[0] + sw.dl[0], base.look[1] + sw.dl[1], base.look[2] + sw.dl[2]];
  }
  return base;
}

/** Dramatic low-angle wide reveal shot near ground props looking slightly up at subject + sky. */
export function lowRevealShot(opts: {
  subject: V3;
  camOffset?: V3;
  height?: number;
  fov?: number;
  rollDeg?: number;
  progress?: number;
}): Cam {
  const { subject, camOffset = [1.2, 0, 3.0], height = 0.42, fov = 72, rollDeg = -3.5, progress = 0 } = opts;
  const zoom = 1 - Math.max(0, Math.min(1, progress)) * 0.09;
  return {
    pos: [subject[0] + camOffset[0] * zoom, height, subject[2] + camOffset[2] * zoom],
    look: [subject[0], subject[1] + 0.95, subject[2]],
    fov,
    roll: (rollDeg * Math.PI) / 180,
  };
}

/** Tense close-up reaction shot with subtle Dutch cant + smooth handheld drift. */
export function dutchReactionShot(opts: {
  subjectHead: V3;
  sideOffset?: number;
  dist?: number;
  heightOffset?: number;
  fov?: number;
  rollDeg?: number;
  t?: number;
}): Cam {
  const { subjectHead, sideOffset = 0.65, dist = 2.45, heightOffset = 0.04, fov = 42, rollDeg = 5.0, t = 0 } = opts;
  const sw = handheldSway(t, 0.007);
  return {
    pos: [subjectHead[0] + sideOffset + sw.dp[0], subjectHead[1] + heightOffset + sw.dp[1], subjectHead[2] + dist + sw.dp[2]],
    look: [subjectHead[0] + sw.dl[0], subjectHead[1] + sw.dl[1], subjectHead[2]],
    fov,
    roll: (rollDeg * Math.PI) / 180,
  };
}

/**
 * Dialogue Speaker Medium Close-Up (MCU / MS): keeps speaking character clearly centered/offset
 * with face height ~17-21% of 9:16 screen, smooth push-in progress, and natural handheld drift.
 */
export function speakerCloseShot(opts: {
  speakerBase: V3;
  headHeight?: number;
  sideOffset?: number;
  dist?: number;
  fov?: number;
  progress?: number;
  push?: number;
  t?: number;
}): Cam {
  const {
    speakerBase,
    headHeight = 1.48,
    sideOffset = 0.28,
    dist = 2.65,
    fov = 40,
    progress = 0,
    push = 0.28,
    t = 0,
  } = opts;
  const headY = speakerBase[1] + headHeight;
  const sw = handheldSway(t, 0.006);
  const k = clamp01(progress);
  const curDist = Math.max(1.85, dist - push * k);
  return {
    pos: [
      speakerBase[0] + sideOffset * (1 - 0.18 * k) + sw.dp[0],
      headY - 0.08 + sw.dp[1],
      speakerBase[2] + curDist + sw.dp[2],
    ],
    look: [
      speakerBase[0] + sideOffset * 0.12 + sw.dl[0],
      headY - 0.16 + sw.dl[1],
      speakerBase[2],
    ],
    fov: fov - 1.5 * k,
    roll: 0,
  };
}

/** Mathematically framed 9:16 portrait two-character dialogue keeping both heads safely inside [16%..84%] frame width. */
export function twoShotDialogue(opts: {
  leftChar: V3;
  rightChar: V3;
  fov?: number;
  minDist?: number;
  heightOffset?: number;
  aspect?: number;
  t?: number;
}): Cam {
  const { leftChar, rightChar, fov = 44, minDist = 3.2, heightOffset = 1.18, aspect = 9 / 16, t = 0 } = opts;
  const midX = (leftChar[0] + rightChar[0]) * 0.5;
  const midZ = (leftChar[2] + rightChar[2]) * 0.5;
  const sep = Math.hypot(rightChar[0] - leftChar[0], rightChar[2] - leftChar[2]);
  // Portrait horizontal half-width = dist * tan(fov/2) * aspect; keep span within ~56% of frame width (+char body margin)
  const tanHalf = Math.tan(((fov * 0.5) * Math.PI) / 180);
  const reqDist = (sep * 0.5 + 0.58) / Math.max(0.1, tanHalf * aspect);
  const dist = Math.max(minDist, reqDist);
  const sw = handheldSway(t, 0.005);
  return {
    pos: [midX + sw.dp[0], heightOffset + 0.06 + sw.dp[1], midZ + dist + sw.dp[2]],
    look: [midX + sw.dl[0], heightOffset + sw.dl[1], midZ],
    fov,
    roll: 0,
  };
}

/**
 * Dynamic Cinema Camera Grammar v3.0 Builders:
 * Eliminates repetitive flat eye-level pushes with Dutch action tilts, foreground frame-within-frame
 * depth layering, sweeping vertical crane/jib reveals, whip-pan mixes, and creative B-roll cutaways.
 */
export function dutchActionShot(opts: {
  subject: V3;
  offset?: V3;
  rollDeg?: number;
  fov?: number;
  progress?: number;
  push?: number;
  t?: number;
}): Cam {
  const { subject, offset = [1.4, 0.25, 2.8], rollDeg = 6.5, fov = 48, progress = 0, push = 0.65, t = 0 } = opts;
  const k = glide(progress);
  const sw = handheldSway(t, 0.008);
  const base: Cam = {
    pos: [subject[0] + offset[0], subject[1] + offset[1], subject[2] + offset[2]],
    look: [subject[0], subject[1] + 0.95, subject[2]],
    fov: fov - 4.5 * k,
    roll: ((rollDeg * (1 - 0.25 * k)) * Math.PI) / 180,
  };
  return driftCam(base, k, { push, side: offset[0] > 0 ? -0.35 : 0.35, fovDelta: 0, swayDp: sw.dp, swayDl: [sw.dl[0], sw.dl[1]] });
}

export function foregroundFrameShot(opts: {
  foregroundProp: V3;
  subject: V3;
  sideShift?: number;
  height?: number;
  distPastFg?: number;
  fov?: number;
  progress?: number;
  t?: number;
}): Cam {
  const { foregroundProp, subject, sideShift = 0.68, height = 1.25, distPastFg = 1.15, fov = 42, progress = 0, t = 0 } = opts;
  const dx = subject[0] - foregroundProp[0];
  const dz = subject[2] - foregroundProp[2];
  const len = Math.hypot(dx, dz) || 1;
  const fx = dx / len;
  const fz = dz / len;
  const rx = -fz;
  const rz = fx;
  const k = glide(progress);
  const sw = handheldSway(t, 0.005);
  const shift = sideShift * (1 - 0.28 * k);
  return {
    pos: [
      foregroundProp[0] - fx * distPastFg + rx * shift + sw.dp[0],
      height + sw.dp[1],
      foregroundProp[2] - fz * distPastFg + rz * shift + sw.dp[2],
    ],
    look: [subject[0] + sw.dl[0], subject[1] + 1.18 + sw.dl[1], subject[2]],
    fov: fov - 2.5 * k,
    roll: 0,
  };
}

export function craneSweepShot(opts: {
  focusPoint: V3;
  startPos: V3;
  endPos: V3;
  fovStart?: number;
  fovEnd?: number;
  progress: number;
  t?: number;
}): Cam {
  const { focusPoint, startPos, endPos, fovStart = 58, fovEnd = 44, progress, t = 0 } = opts;
  const k = glide(progress);
  const sw = handheldSway(t, 0.005);
  return {
    pos: [lerp(startPos[0], endPos[0], k) + sw.dp[0], lerp(startPos[1], endPos[1], k) + sw.dp[1], lerp(startPos[2], endPos[2], k) + sw.dp[2]],
    look: [focusPoint[0] + sw.dl[0], focusPoint[1] + sw.dl[1], focusPoint[2]],
    fov: lerp(fovStart, fovEnd, k),
    roll: 0,
  };
}

export function whipPanMix(a: Cam, b: Cam, progress: number): Cam {
  const k = clamp01(progress);
  const s = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const blurRoll = Math.sin(k * Math.PI) * 0.075;
  const c = mixCam(a, b, s);
  return { ...c, roll: c.roll + blurRoll };
}

export function cutawayBrollShot(opts: {
  center: V3;
  radius?: number;
  height?: number;
  arcStartRad?: number;
  arcEndRad?: number;
  fov?: number;
  progress: number;
}): Cam {
  const { center, radius = 2.6, height = 1.05, arcStartRad = -0.35, arcEndRad = 0.35, fov = 38, progress } = opts;
  const a = lerp(arcStartRad, arcEndRad, glide(progress));
  return {
    pos: [center[0] + Math.sin(a) * radius, center[1] + height, center[2] + Math.cos(a) * radius],
    look: [center[0], center[1] + 0.45, center[2]],
    fov: fov - 2.0 * progress,
    roll: 0,
  };
}

/**
 * Deterministic Three.js raycast occlusion resolver.
 * Verifies clear sightlines from `camPos` to every critical target (character heads AND signage centers)
 * against blocking 3D geometry AND active character cards (preventing characters standing over signs).
 */
export function resolveCameraOcclusion(
  camPos: V3,
  look: V3,
  targets: V3[],
  blockers: THREE.Object3D[],
  opts: { stepSide?: number; maxTries?: number; actorCards?: V3[]; actorRadius?: number } = {},
): V3 {
  const { stepSide = 0.34, maxTries = 7, actorCards = [], actorRadius = 0.45 } = opts;
  if (!targets.length || (!blockers.length && !actorCards.length)) return camPos;

  _vOrig.set(camPos[0], camPos[1], camPos[2]);
  _vTgt.set(look[0], look[1], look[2]);
  _vDir.subVectors(_vTgt, _vOrig).normalize();
  _vRight.crossVectors(_vDir, _vUp).normalize();
  if (_vRight.lengthSq() < 0.001) _vRight.set(1, 0, 0);

  const offsets: Array<[number, number]> = [[0, 0]];
  for (let k = 1; k <= maxTries; k++) {
    offsets.push([k * stepSide, k * 0.06]);
    offsets.push([-k * stepSide, k * 0.06]);
  }

  let bestPos: V3 = camPos;
  let bestBlockedCount = Infinity;

  for (const [sx, sy] of offsets) {
    const cand = new THREE.Vector3(
      camPos[0] + _vRight.x * sx,
      camPos[1] + sy,
      camPos[2] + _vRight.z * sx,
    );
    let blockedCount = 0;
    for (const t of targets) {
      _vTgt.set(t[0], t[1], t[2]);
      _vDir.subVectors(_vTgt, cand);
      const tgtDist = _vDir.length();
      if (tgtDist < 0.4) continue;
      _vDir.divideScalar(tgtDist);

      let tgtBlocked = false;
      // 1. Check ray vs 3D world blocking meshes
      if (blockers.length) {
        _ray.set(cand, _vDir);
        _ray.far = tgtDist - 0.35;
        const hits = _ray.intersectObjects(blockers, true);
        if (hits.some((h) => h.distance > 0.25 && h.object.visible)) {
          tgtBlocked = true;
        }
      }

      // 2. Check ray vs 2D dynamic character cylinders (skip if ray is targeting that same character!)
      if (!tgtBlocked) {
        for (const ac of actorCards) {
          const dxTarget = t[0] - ac[0];
          const dzTarget = t[2] - ac[2];
          if (dxTarget * dxTarget + dzTarget * dzTarget < 0.36) continue;
          const segX = _vTgt.x - cand.x;
          const segZ = _vTgt.z - cand.z;
          const segLenSq = segX * segX + segZ * segZ;
          if (segLenSq < 1e-4) continue;
          const u = Math.max(0, Math.min(1, ((ac[0] - cand.x) * segX + (ac[2] - cand.z) * segZ) / segLenSq));
          if (u <= 0.05 || u >= 0.94) continue;
          const px = cand.x + segX * u;
          const py = cand.y + (_vTgt.y - cand.y) * u;
          const pz = cand.z + segZ * u;
          const distXZ = Math.hypot(px - ac[0], pz - ac[2]);
          if (distXZ < actorRadius && py >= ac[1] - 0.1 && py <= ac[1] + 2.05) {
            tgtBlocked = true;
            break;
          }
        }
      }
      if (tgtBlocked) blockedCount++;
    }
    if (blockedCount === 0) {
      return [cand.x, cand.y, cand.z];
    }
    if (blockedCount < bestBlockedCount) {
      bestBlockedCount = blockedCount;
      bestPos = [cand.x, cand.y, cand.z];
    }
  }
  return bestPos;
}

// ---------------- Camera Grammar v3.3 — Dynamic Cinematic Motion Primitives ----------------

/**
 * Explosive comedic/shock crash-zoom snap (v3.3): rapidly whips FOV & camera forward onto a reaction face
 * over a short snap window (default 7 frames) with subtle roll punch & elastic settle.
 */
export function crashZoomShot(opts: {
  target: V3;
  fromPos: V3;
  fromFov?: number;
  toFov?: number;
  pullFraction?: number;
  progress: number;
  snapEndU?: number;
  rollDeg?: number;
  t?: number;
}): Cam {
  const {
    target,
    fromPos,
    fromFov = 54,
    toFov = 28,
    pullFraction = 0.28,
    progress,
    snapEndU = 0.24,
    rollDeg = 3.2,
    t = 0,
  } = opts;
  const u = clamp01(progress);
  const snapU = clamp01(u / Math.max(0.05, snapEndU));
  // Fast cubic-out snap + subtle 4% damped overshoot settle
  const overshoot = snapU < 1 ? easeOut(snapU) : 1 + 0.04 * Math.exp(-(u - snapEndU) * 9) * Math.sin((u - snapEndU) * 28);
  const k = clamp01(overshoot);
  const sw = handheldSway(t, 0.005);
  const pos = dollyTo(fromPos, target, pullFraction * k);
  return {
    pos: [pos[0] + sw.dp[0], pos[1] + sw.dp[1], pos[2] + sw.dp[2]],
    look: [target[0] + sw.dl[0], target[1] + sw.dl[1], target[2]],
    fov: lerp(fromFov, toFov, overshoot),
    roll: ((rollDeg * k) * Math.PI) / 180,
  };
}

/**
 * Smooth 3D horizontal arc orbit around a hero subject/crowd (v3.3): breaks static front-on framing
 * with curved spatial parallax around a focal point.
 */
export function orbitArcShot(opts: {
  center: V3;
  radius: number;
  height?: number;
  startDeg: number;
  endDeg: number;
  progress: number;
  fov?: number;
  lookYOffset?: number;
  t?: number;
}): Cam {
  const {
    center,
    radius,
    height = 1.65,
    startDeg,
    endDeg,
    progress,
    fov = 44,
    lookYOffset = 0,
    t = 0,
  } = opts;
  const ang = (lerp(startDeg, endDeg, glide(progress)) * Math.PI) / 180;
  const sw = handheldSway(t, 0.005);
  return {
    pos: [
      center[0] + Math.sin(ang) * radius + sw.dp[0],
      center[1] + height + sw.dp[1],
      center[2] + Math.cos(ang) * radius + sw.dp[2],
    ],
    look: [center[0] + sw.dl[0], center[1] + lookYOffset + sw.dl[1], center[2]],
    fov,
    roll: 0,
  };
}

/**
 * Live actor tracking dolly (v3.3): smoothly tracks alongside, ahead of, or trailing a walking, running,
 * or motorbike-riding actor with natural lead anticipation and handheld motion.
 */
export function followTrackShot(opts: {
  actorPos: V3;
  offset?: V3;
  lookOffset?: V3;
  fov?: number;
  rollDeg?: number;
  swayAmp?: number;
  t?: number;
}): Cam {
  const {
    actorPos,
    offset = [1.45, 1.38, 2.85],
    lookOffset = [0, 1.15, -0.35],
    fov = 46,
    rollDeg = 0,
    swayAmp = 0.011,
    t = 0,
  } = opts;
  const sw = handheldSway(t, swayAmp);
  return {
    pos: [
      actorPos[0] + offset[0] + sw.dp[0],
      actorPos[1] + offset[1] + sw.dp[1],
      actorPos[2] + offset[2] + sw.dp[2],
    ],
    look: [
      actorPos[0] + lookOffset[0] + sw.dl[0],
      actorPos[1] + lookOffset[1] + sw.dl[1],
      actorPos[2] + lookOffset[2],
    ],
    fov,
    roll: (rollDeg * Math.PI) / 180,
  };
}

/**
 * Foreground-occluder lateral parallax reveal (v3.3): slides camera laterally past a foreground pillar,
 * fence, or foliage silhouette while locked onto the midground reveal subject.
 */
export function parallaxRevealShot(opts: {
  subject: V3;
  startPos: V3;
  endPos: V3;
  progress: number;
  fov?: number;
  lookDrift?: V3;
  t?: number;
}): Cam {
  const { subject, startPos, endPos, progress, fov = 44, lookDrift = [0, 0, 0], t = 0 } = opts;
  const k = glide(progress);
  const sw = handheldSway(t, 0.005);
  return {
    pos: [
      lerp(startPos[0], endPos[0], k) + sw.dp[0],
      lerp(startPos[1], endPos[1], k) + sw.dp[1],
      lerp(startPos[2], endPos[2], k) + sw.dp[2],
    ],
    look: [
      subject[0] + lookDrift[0] * k + sw.dl[0],
      subject[1] + lookDrift[1] * k + sw.dl[1],
      subject[2] + lookDrift[2] * k,
    ],
    fov,
    roll: 0,
  };
}

/**
 * Smooth temporal Depth-of-Field Rack Focus (v3.3): pulls sharp focal plane from foreground prop/actor
 * (`fromTarget`) to background reveal (`toTarget`) cleanly between `startF` and `endF`.
 */
export function rackFocusDof(opts: {
  fromTarget: V3;
  toTarget: V3;
  startF: number;
  endF: number;
  cInf?: number;
}): DofStop {
  const { fromTarget, toTarget, startF, endF, cInf = 14.5 } = opts;
  return {
    f: startF,
    cInf,
    focus: (f: number): V3 => {
      const k = glide((f - startF) / Math.max(1, endF - startF));
      return [
        lerp(fromTarget[0], toTarget[0], k),
        lerp(fromTarget[1], toTarget[1], k),
        lerp(fromTarget[2], toTarget[2], k),
      ];
    },
  };
}
