/**
 * cameraGrammar.ts — measured camera grammar for vertical 1080x1920 shorts.
 *
 * Technique absorbed from the Stikman-3D analysis
 * (~/workspace/viral-kampung/stikman-parts/1-kamera-set.md §1 + §4.2–4.4):
 * shot-size presets, beat/creep motion numbers, 8/11-frame dissolves and
 * screen<->world projection as a framing check in code. No external code or
 * assets are copied; every number below is re-derived for our renderer.
 *
 * ADAPTATION, NOT TRANSPLANT: their presets pair 12–18 mm lenses
 * (vertical FOV 67–90°) with a 1.6 m character. Our actor card is 2.16 m
 * and our FOV band is 34–50° (src/core/camera.ts), so their lens/distance
 * pairs cannot be pasted — at our FOV they would put the camera inside
 * walls. What transfers is the FRAMING RATIO: subject height as a fraction
 * of frame height, recovered from their table as
 *   fraction = H / (2 * dist * tan(vfov/2)),  H = 1.6 m
 * (macro 2.67, cu 1.26, mcu 0.82, medium 0.50, full 0.36, wide 0.22,
 * set 0.07). Each preset below keeps that fraction, picks an FOV inside
 * our 34–50° band, and DERIVES the distance:
 *   dist = subjectHeight / (2 * fraction * tan(fov/2))
 * so preset, FOV and distance can never disagree with each other.
 *
 * ZERO SHAKE (standing user rule): creep is a smooth monotonic log-distance
 * push, NOT shake. There is deliberately no sway/handheld term anywhere in
 * this module; validateCameraGrammar fails any spec that declares one.
 * The punch that shake used to fake is a snap/beat move, not jitter.
 *
 * Pure math only — no three.js, no React — so gates can load this file
 * headlessly (scripts/qa_camera_grammar.mjs) and unit-check framing
 * without rendering a frame.
 */

export type V3 = [number, number, number];

/** Structurally identical to `Cam` in src/core/camera.ts (pos/look/fov/roll),
 *  so a Cam can be passed wherever a CamPose is expected. */
export type CamPose = {
  pos: V3;
  look: V3;
  /** Vertical FOV in degrees. */
  fov: number;
  /** Static Dutch cant in degrees; positive = camera rolled clockwise. */
  roll?: number;
};

export type GrammarVerdict = { violations: string[]; warnings: string[] };

const DEG = Math.PI / 180;
export const clamp01 = (x: number): number => Math.max(0, Math.min(1, x));

// ---------------------------------------------------------------------------
// Shot-size presets
// ---------------------------------------------------------------------------

export type ShotSize = "macro" | "cu" | "mcu" | "medium" | "full" | "wide" | "set";

export type ShotSizePreset = {
  size: ShotSize;
  /** Subject height as a fraction of frame height at the preset distance.
   *  >1 means the subject overflows the frame (macro/cu by construction). */
  subjectFrameFraction: number;
  /** Vertical FOV (deg) inside our 34–50 band. */
  fov: number;
  /** Where the aim point sits on screen, (x from left, y from top), 0–1.
   *  Their studied default is (0.5, 0.45); the caption band lives ~0.70,
   *  so the face stays in the upper half. */
  aimScreen: { x: number; y: number };
  /** Provenance: the analysed preset this fraction was recovered from. */
  stikmanRef: { lensMm: number; distM: number; vfovDeg: number };
};

const AIM = { x: 0.5, y: 0.45 } as const;

export const SHOT_SIZE_PRESETS: Record<ShotSize, ShotSizePreset> = {
  macro:  { size: "macro",  subjectFrameFraction: 2.67, fov: 34, aimScreen: AIM, stikmanRef: { lensMm: 18, distM: 0.45, vfovDeg: 67.4 } },
  cu:     { size: "cu",     subjectFrameFraction: 1.26, fov: 38, aimScreen: AIM, stikmanRef: { lensMm: 17, distM: 0.9,  vfovDeg: 70.4 } },
  mcu:    { size: "mcu",    subjectFrameFraction: 0.82, fov: 40, aimScreen: AIM, stikmanRef: { lensMm: 16, distM: 1.3,  vfovDeg: 73.7 } },
  medium: { size: "medium", subjectFrameFraction: 0.50, fov: 44, aimScreen: AIM, stikmanRef: { lensMm: 15, distM: 2.0,  vfovDeg: 77.3 } },
  full:   { size: "full",   subjectFrameFraction: 0.36, fov: 46, aimScreen: AIM, stikmanRef: { lensMm: 14, distM: 2.6,  vfovDeg: 81.2 } },
  wide:   { size: "wide",   subjectFrameFraction: 0.22, fov: 48, aimScreen: AIM, stikmanRef: { lensMm: 14, distM: 4.2,  vfovDeg: 81.2 } },
  set:    { size: "set",    subjectFrameFraction: 0.07, fov: 50, aimScreen: AIM, stikmanRef: { lensMm: 12, distM: 12.0, vfovDeg: 90.0 } },
};

/** Our actor card height; the default subject the presets are sized for.
 *  For a prop insert pass the prop's own height instead. */
export const ACTOR_CARD_HEIGHT_M = 2.16;

/** Camera-to-subject distance (m) that reproduces the preset framing for a
 *  subject of the given height, at the preset FOV. */
export const presetDistanceM = (size: ShotSize, subjectHeightM: number = ACTOR_CARD_HEIGHT_M): number => {
  const p = SHOT_SIZE_PRESETS[size];
  return subjectHeightM / (2 * p.subjectFrameFraction * Math.tan((p.fov / 2) * DEG));
};

/** Distance expressed per unit of subject height — the scale-free form of
 *  the preset, for subjects whose height is not the actor card. */
export const distancePerSubjectHeight = (size: ShotSize): number =>
  presetDistanceM(size, 1);

/** Subject frame fraction a given distance/FOV actually produces; the
 *  inverse of presetDistanceM, for checking hand-authored shots. */
export const frameFractionAt = (distM: number, fovDeg: number, subjectHeightM: number = ACTOR_CARD_HEIGHT_M): number =>
  subjectHeightM / (2 * distM * Math.tan((fovDeg / 2) * DEG));

// ---------------------------------------------------------------------------
// Aim height presets (fractions of subject height, measured from the feet)
// ---------------------------------------------------------------------------

export type AimHeight = "low" | "chest" | "eye" | "high" | "top";

export const AIM_HEIGHT_PRESETS: Record<AimHeight, { heightFraction: number; pitchDeg: number }> = {
  low:   { heightFraction: 0.55, pitchDeg: -15 },
  chest: { heightFraction: 0.80, pitchDeg: -7 },
  eye:   { heightFraction: 0.80, pitchDeg: 3 },
  high:  { heightFraction: 0.50, pitchDeg: 28 },
  top:   { heightFraction: 0.30, pitchDeg: 72 },
};

/** World Y of the aim point for a subject standing at `feetY`. */
export const aimHeightY = (aim: AimHeight, feetY: number, subjectHeightM: number = ACTOR_CARD_HEIGHT_M): number =>
  feetY + AIM_HEIGHT_PRESETS[aim].heightFraction * subjectHeightM;

// ---------------------------------------------------------------------------
// Beat motion: 1.4 s beats, 0.85 overlap, Gaussian-bell velocity
// ---------------------------------------------------------------------------

/** Median beat length from the frame-by-frame study (range 0.9–1.9 s). */
export const BEAT_SEC = 1.4;
export const BEAT_MIN_SEC = 0.9;
export const BEAT_MAX_SEC = 1.9;
/** The next beat starts when 85% of the previous one has elapsed, so the
 *  camera never fully parks between beats (velocity valley ~0.17x peak). */
export const BEAT_OVERLAP = 0.85;
/** First beat is already moving 0.1 s before the shot starts. */
export const BEAT_PREROLL_SEC = 0.1;
/** Gaussian sigma of the bell velocity profile, in beat units. */
export const BELL_SIGMA = 0.31;
/** Studied shot length: median 3.0 s (2.2–4.3), plus one 7–11 s oner. */
export const SHOT_MEDIAN_SEC = 3.0;

// Abramowitz–Stegun erf approximation (|error| < 1.5e-7) — enough for a
// velocity profile and dependency-free.
const erf = (x: number): number => {
  const s = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return s * y;
};
const normCdf = (x: number): number => 0.5 * (1 + erf(x / Math.SQRT2));

/**
 * Bell progress: normalised Gaussian CDF over u in [0,1], sigma 0.31.
 * Unlike smoothstep it does not park at the ends — endpoint velocity is
 * ~0.27x peak, which is what makes overlapped beats read as one continuous
 * move instead of stop-start.
 */
export const bellProgress = (u: number): number => {
  const lo = normCdf(-0.5 / BELL_SIGMA);
  const hi = normCdf(0.5 / BELL_SIGMA);
  return clamp01((normCdf((clamp01(u) - 0.5) / BELL_SIGMA) - lo) / (hi - lo));
};

/** Bell speed factor, peak-normalised to 1 at u=0.5. */
export const bellSpeedFactor = (u: number): number => {
  const z = (clamp01(u) - 0.5) / BELL_SIGMA;
  return Math.exp(-0.5 * z * z);
};

export type Beat = { startSec: number; durSec: number };

/** Beat starts for a shot: first beat pre-rolled, each next beat starting
 *  at BEAT_OVERLAP of the previous, while the start falls inside the shot. */
export const planBeats = (shotDurSec: number, beatSec: number = BEAT_SEC): Beat[] => {
  const beats: Beat[] = [];
  let start = -BEAT_PREROLL_SEC;
  while (start < shotDurSec) {
    beats.push({ startSec: start, durSec: beatSec });
    start += beatSec * BEAT_OVERLAP;
  }
  return beats;
};

/** Progress of one beat at shot-local time t (bell-shaped, clamped). */
export const beatProgressAt = (beat: Beat, tSec: number): number =>
  bellProgress((tSec - beat.startSec) / beat.durSec);

// ---------------------------------------------------------------------------
// Creep: always-on slow push in log-distance. NOT shake — sway stays 0.
// ---------------------------------------------------------------------------

/** Default creep rate: 3.5%/s of distance. Their studied band is 5–12%/s
 *  at 7% default; the analyst's adaptation for our sets (tighter rooms,
 *  occlusion history) is to START at 3–4%/s and only raise it with proof. */
export const CREEP_DEFAULT_PER_SEC = 0.035;
export const CREEP_MIN_PER_SEC = 0.03;
export const CREEP_MAX_PER_SEC = 0.04;

/** Distance after creeping for tSec at `ratePerSec` (log-distance, so the
 *  relative push speed is constant as the camera closes in). */
export const creepDistanceM = (startDistM: number, tSec: number, ratePerSec: number = CREEP_DEFAULT_PER_SEC): number =>
  startDistM * Math.exp(-ratePerSec * Math.max(0, tSec));

/** Fraction of the starting distance closed by the creep over tSec. */
export const creepPushFraction = (tSec: number, ratePerSec: number = CREEP_DEFAULT_PER_SEC): number =>
  1 - Math.exp(-ratePerSec * Math.max(0, tSec));

export const validateCreep = (ratePerSec: number, shotDurSec?: number): GrammarVerdict => {
  const violations: string[] = [];
  const warnings: string[] = [];
  if (!Number.isFinite(ratePerSec) || ratePerSec < 0) {
    violations.push(`[CAM_CREEP] creep rate ${ratePerSec} is not a finite non-negative rate`);
  } else if (ratePerSec > CREEP_MAX_PER_SEC) {
    violations.push(
      `[CAM_CREEP] creep ${(ratePerSec * 100).toFixed(1)}%/s exceeds the adapted cap ` +
      `${CREEP_MAX_PER_SEC * 100}%/s (start band ${CREEP_MIN_PER_SEC * 100}–${CREEP_MAX_PER_SEC * 100}%/s; ` +
      `the studied 5–12%/s sweeps our tighter sets into occluders)`,
    );
  } else if (ratePerSec > 0 && ratePerSec < CREEP_MIN_PER_SEC) {
    warnings.push(`[CAM_CREEP] creep ${(ratePerSec * 100).toFixed(1)}%/s is below the ${CREEP_MIN_PER_SEC * 100}%/s floor — the move may read as parked`);
  }
  if (shotDurSec !== undefined && ratePerSec > 0) {
    const push = creepPushFraction(shotDurSec, ratePerSec);
    if (push > 0.25) {
      violations.push(`[CAM_CREEP] creep closes ${(push * 100).toFixed(0)}% of the distance over a ${shotDurSec}s shot (>25%) — that is a beat push, declare it as one`);
    }
  }
  return { violations, warnings };
};

// ---------------------------------------------------------------------------
// Dissolve: default 8f, calm 11f, moving handles, visibility PAD
// ---------------------------------------------------------------------------

/** Default cross-dissolve length in frames @30fps (0.27 s). Shorter than
 *  our old 12f default: ghosting is avoided by keeping both shots moving
 *  through the blend, not by lengthening it. */
export const DISSOLVE_DEFAULT_FRAMES = 8;
/** Calm/emotional beat dissolve. */
export const DISSOLVE_CALM_FRAMES = 11;
/** Below this a "dissolve" is a cut with ghosting — use a hard cut. */
export const DISSOLVE_MIN_FRAMES = 4;
/** Above this the double image reads as a defect, not a transition. */
export const DISSOLVE_MAX_FRAMES = 15;
/** Each side of the edit is evaluated this many frames beyond the cut so
 *  both images keep moving during the blend. */
export const DISSOLVE_HANDLE_FRAMES = 4;
/** Actors/props entering or leaving through a dissolve are visible this
 *  many frames early/late so nothing pops mid-blend. Teleport only on a
 *  hard cut. */
export const DISSOLVE_VISIBILITY_PAD_FRAMES = 6;
/** Dissolving between two framings of the same subject doubles them for
 *  the whole blend unless the angle changes by more than this. */
export const DISSOLVE_SAME_FRAMING_MIN_ANGLE_DEG = 30;

export type DissolveKind = "default" | "calm" | "cut";

export type FramingRef = {
  subjectId?: string;
  size?: ShotSize;
  /** Camera azimuth around the subject, degrees. */
  angleDeg?: number;
};

export const dissolveFramesFor = (kind: DissolveKind): number =>
  kind === "calm" ? DISSOLVE_CALM_FRAMES : kind === "cut" ? 0 : DISSOLVE_DEFAULT_FRAMES;

const angleDeltaDeg = (a: number, b: number): number => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

export const validateDissolve = (opts: {
  frames: number;
  kind?: DissolveKind;
  prev?: FramingRef;
  next?: FramingRef;
}): GrammarVerdict => {
  const violations: string[] = [];
  const warnings: string[] = [];
  const { frames, kind, prev, next } = opts;
  if (!Number.isInteger(frames) || frames < 0) {
    violations.push(`[DISSOLVE_FRAMES] dissolve length ${frames} is not a non-negative integer frame count`);
    return { violations, warnings };
  }
  if (frames > 0 && frames < DISSOLVE_MIN_FRAMES) {
    violations.push(`[DISSOLVE_FRAMES] ${frames}f dissolve is below the ${DISSOLVE_MIN_FRAMES}f minimum — hard-cut instead of ghosting`);
  }
  if (frames > DISSOLVE_MAX_FRAMES) {
    violations.push(`[DISSOLVE_FRAMES] ${frames}f dissolve exceeds the ${DISSOLVE_MAX_FRAMES}f ghosting cap (default ${DISSOLVE_DEFAULT_FRAMES}f, calm ${DISSOLVE_CALM_FRAMES}f)`);
  } else if (frames > DISSOLVE_CALM_FRAMES) {
    warnings.push(`[DISSOLVE_FRAMES] ${frames}f is longer than the calm ${DISSOLVE_CALM_FRAMES}f — justify it or shorten`);
  }
  if (kind && frames !== dissolveFramesFor(kind)) {
    warnings.push(`[DISSOLVE_FRAMES] declared kind "${kind}" is ${dissolveFramesFor(kind)}f but ${frames}f was given`);
  }
  if (frames > 0 && prev && next && prev.subjectId && prev.subjectId === next.subjectId) {
    const sameSize = prev.size !== undefined && prev.size === next.size;
    const delta = prev.angleDeg !== undefined && next.angleDeg !== undefined
      ? angleDeltaDeg(prev.angleDeg, next.angleDeg)
      : undefined;
    if (sameSize && (delta === undefined || delta <= DISSOLVE_SAME_FRAMING_MIN_ANGLE_DEG)) {
      violations.push(
        `[DISSOLVE_SAME_FRAMING] ${frames}f dissolve between two ${prev.size} framings of "${prev.subjectId}"` +
        (delta === undefined ? " with no declared angle change" : ` only ${delta.toFixed(0)}° apart (need >${DISSOLVE_SAME_FRAMING_MIN_ANGLE_DEG}°)`) +
        ` — the subject doubles for the whole blend; hard-cut or change size/angle`,
      );
    }
  }
  return { violations, warnings };
};

// ---------------------------------------------------------------------------
// Screen <-> world projection (pure; mirrors a perspective camera, Y-up)
// ---------------------------------------------------------------------------

export const FRAME_ASPECT = 9 / 16;

export type ScreenPoint = {
  /** 0 = left edge, 1 = right edge. (9, 9) when behind the camera. */
  x: number;
  /** 0 = top edge, 1 = bottom edge. */
  y: number;
  /** Distance along the view axis (m); <= 0 means behind. */
  depth: number;
  behind: boolean;
};

type Basis = { forward: V3; right: V3; up: V3 };

const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const norm = (a: V3): V3 => {
  const len = Math.hypot(a[0], a[1], a[2]);
  return len > 1e-12 ? [a[0] / len, a[1] / len, a[2] / len] : [0, 0, 0];
};

const camBasis = (cam: CamPose): Basis => {
  const forward = norm(sub(cam.look, cam.pos));
  // Degenerate straight-down/up views: fall back to a -Z right reference so
  // projection stays finite instead of NaN (top aim preset looks down 72°,
  // close enough to vertical that this guard matters).
  let right = cross(forward, [0, 1, 0]);
  if (Math.hypot(right[0], right[1], right[2]) < 1e-6) right = cross(forward, [0, 0, -1]);
  right = norm(right);
  let up = norm(cross(right, forward));
  const roll = (cam.roll ?? 0) * DEG;
  if (roll !== 0) {
    const c = Math.cos(roll);
    const s = Math.sin(roll);
    const rolledRight: V3 = [
      right[0] * c - up[0] * s,
      right[1] * c - up[1] * s,
      right[2] * c - up[2] * s,
    ];
    up = [
      right[0] * s + up[0] * c,
      right[1] * s + up[1] * c,
      right[2] * s + up[2] * c,
    ];
    right = rolledRight;
  }
  return { forward, right, up };
};

/** Project a world point to screen space. Behind-camera points return the
 *  (9, 9) sentinel so bounds checks fail loudly instead of wrapping. */
export const projectToScreen = (cam: CamPose, point: V3, aspect: number = FRAME_ASPECT): ScreenPoint => {
  const { forward, right, up } = camBasis(cam);
  const d = sub(point, cam.pos);
  const depth = dot(d, forward);
  if (depth <= 1e-9) return { x: 9, y: 9, depth, behind: true };
  const tanV = Math.tan((cam.fov / 2) * DEG);
  const tanH = tanV * aspect;
  const ndcX = dot(d, right) / (depth * tanH);
  const ndcY = dot(d, up) / (depth * tanV);
  return { x: 0.5 + 0.5 * ndcX, y: 0.5 - 0.5 * ndcY, depth, behind: false };
};

/** World point that appears at screen (sx, sy), `distM` along the view
 *  axis from the camera. Inverse of projectToScreen — for placing
 *  foreground props by screen position instead of guessing world coords. */
export const screenPointAt = (cam: CamPose, distM: number, sx: number, sy: number, aspect: number = FRAME_ASPECT): V3 => {
  const { forward, right, up } = camBasis(cam);
  const tanV = Math.tan((cam.fov / 2) * DEG);
  const tanH = tanV * aspect;
  const ox = (2 * sx - 1) * tanH * distM;
  const oy = (1 - 2 * sy) * tanV * distM;
  return [
    cam.pos[0] + forward[0] * distM + right[0] * ox + up[0] * oy,
    cam.pos[1] + forward[1] * distM + right[1] * ox + up[1] * oy,
    cam.pos[2] + forward[2] * distM + right[2] * ox + up[2] * oy,
  ];
};

/** Ground-plane point (y = groundY) that appears at screen (sx, sy), or
 *  null when that screen ray never hits the ground (at/above horizon). */
export const groundAtScreen = (cam: CamPose, sx: number, sy: number, groundY: number = 0, aspect: number = FRAME_ASPECT): V3 | null => {
  const onRay = screenPointAt(cam, 1, sx, sy, aspect);
  const dir = sub(onRay, cam.pos);
  if (Math.abs(dir[1]) < 1e-12) return null;
  const t = (groundY - cam.pos[1]) / dir[1];
  if (t <= 0) return null;
  return [cam.pos[0] + dir[0] * t, groundY, cam.pos[2] + dir[2] * t];
};

// ---------------------------------------------------------------------------
// [FRAME_SUBJECT] — the speaking head must stay in the readable zone
// ---------------------------------------------------------------------------

/** Head bounds on screen: x 0.25–0.75, y 0.18–0.62. The y ceiling keeps
 *  the face above the caption band (~0.70); the floor keeps headroom from
 *  cropping the head; the x band keeps the speaker out of the edge crop
 *  where platform UI sits. Feet are NOT required in frame (mcu/cu crop
 *  them by construction). */
export const FRAME_SUBJECT_BOUNDS = { xMin: 0.25, xMax: 0.75, yMin: 0.18, yMax: 0.62 } as const;

export const checkFrameSubject = (
  cam: CamPose,
  headPoint: V3,
  opts: { label?: string; bounds?: typeof FRAME_SUBJECT_BOUNDS; aspect?: number } = {},
): GrammarVerdict & { screen: ScreenPoint } => {
  const bounds = opts.bounds ?? FRAME_SUBJECT_BOUNDS;
  const screen = projectToScreen(cam, headPoint, opts.aspect);
  const violations: string[] = [];
  const who = opts.label ? ` "${opts.label}"` : "";
  if (screen.behind) {
    violations.push(`[FRAME_SUBJECT] head${who} is behind the camera (depth ${screen.depth.toFixed(2)}m)`);
  } else if (screen.x < bounds.xMin || screen.x > bounds.xMax || screen.y < bounds.yMin || screen.y > bounds.yMax) {
    violations.push(
      `[FRAME_SUBJECT] head${who} at screen (${screen.x.toFixed(2)}, ${screen.y.toFixed(2)}) outside ` +
      `x ${bounds.xMin}–${bounds.xMax}, y ${bounds.yMin}–${bounds.yMax} (caption band ~0.70)`,
    );
  }
  return { violations, warnings: [], screen };
};

export type FrameSubjectSample = { frame: number; cam: CamPose; head: V3; label?: string };

/** Sampled [FRAME_SUBJECT] over a shot (callers sample ~every 3 frames
 *  using the SAME pose evaluation as the render — a static breakdown pose
 *  would make this a false-green gate). Consecutive bad samples collapse
 *  into one violation citing the frame range. */
export const checkFrameSubjectSamples = (samples: FrameSubjectSample[]): GrammarVerdict => {
  const violations: string[] = [];
  let runStart: number | null = null;
  let runEnd = 0;
  let runMsg = "";
  const flush = () => {
    if (runStart !== null) {
      violations.push(runStart === runEnd ? `f${runStart}: ${runMsg}` : `f${runStart}–f${runEnd}: ${runMsg}`);
      runStart = null;
    }
  };
  for (const s of samples) {
    const r = checkFrameSubject(s.cam, s.head, { label: s.label });
    if (r.violations.length > 0) {
      if (runStart === null) {
        runStart = s.frame;
        runMsg = r.violations[0];
      }
      runEnd = s.frame;
    } else {
      flush();
    }
  }
  flush();
  return { violations, warnings: [] };
};

// ---------------------------------------------------------------------------
// Whole-shot grammar validation
// ---------------------------------------------------------------------------

export type CameraGrammarSpec = {
  size?: ShotSize;
  /** Declared camera-to-subject distance (m); checked against the preset. */
  distanceM?: number;
  subjectHeightM?: number;
  shotDurSec?: number;
  /** Beat length override; must stay in the studied 0.9–1.9 s band. */
  beatSec?: number;
  /** Creep rate (fraction of distance per second). Omit = default creep;
   *  pass 0 only for a shot that declares another move (beat/snap). */
  creepPerSec?: number;
  /** Must be 0/absent. Any nonzero sway is shake by another name. */
  swayAmp?: number;
  dissolve?: Parameters<typeof validateDissolve>[0];
};

/** Relative distance tolerance around a preset before the declared size
 *  stops describing the shot (studied examples override distance freely;
 *  beyond ±35% the size label is fiction). */
export const PRESET_DISTANCE_TOLERANCE = 0.35;

export const validateCameraGrammar = (spec: CameraGrammarSpec): GrammarVerdict => {
  const violations: string[] = [];
  const warnings: string[] = [];
  const merge = (v: GrammarVerdict) => {
    violations.push(...v.violations);
    warnings.push(...v.warnings);
  };

  if (spec.swayAmp !== undefined && spec.swayAmp !== 0) {
    violations.push(`[SHAKE_ZERO] swayAmp ${spec.swayAmp} declared — sway is 0, always; use creep/beat/snap for motion`);
  }

  if (spec.size && spec.distanceM !== undefined) {
    const want = presetDistanceM(spec.size, spec.subjectHeightM);
    const ratio = spec.distanceM / want;
    if (ratio < 1 - PRESET_DISTANCE_TOLERANCE || ratio > 1 + PRESET_DISTANCE_TOLERANCE) {
      violations.push(
        `[CAM_PRESET] declared ${spec.size} at ${spec.distanceM.toFixed(2)}m but the preset distance is ` +
        `${want.toFixed(2)}m (subject ${(spec.subjectHeightM ?? ACTOR_CARD_HEIGHT_M).toFixed(2)}m, ` +
        `fov ${SHOT_SIZE_PRESETS[spec.size].fov}) — relabel the size or move the camera`,
      );
    }
  }

  if (spec.beatSec !== undefined && (spec.beatSec < BEAT_MIN_SEC || spec.beatSec > BEAT_MAX_SEC)) {
    violations.push(`[CAM_BEAT] beat ${spec.beatSec}s outside the studied ${BEAT_MIN_SEC}–${BEAT_MAX_SEC}s band (median ${BEAT_SEC}s)`);
  }
  if (spec.shotDurSec !== undefined) {
    if (spec.shotDurSec <= 0) {
      violations.push(`[CAM_BEAT] shot duration ${spec.shotDurSec}s is not positive`);
    } else if (planBeats(spec.shotDurSec, spec.beatSec).length === 0) {
      violations.push(`[CAM_BEAT] ${spec.shotDurSec}s shot contains no beat and no declared move — the camera parks`);
    } else if (spec.shotDurSec > 11) {
      warnings.push(`[CAM_BEAT] ${spec.shotDurSec}s shot exceeds even the studied 7–11s oner — justify the hold`);
    }
  }

  merge(validateCreep(spec.creepPerSec ?? CREEP_DEFAULT_PER_SEC, spec.shotDurSec));

  if (spec.dissolve) merge(validateDissolve(spec.dissolve));

  return { violations, warnings };
};
