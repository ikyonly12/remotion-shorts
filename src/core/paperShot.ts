// Paper-world shot grammar (MASTER_PLAN phase 8, findings B2 D6 F1 F3 F5 F6 F7): one shot = a size, an anchor, one
// committed move, a tier and a subject, all data (config/paper_shot_grammar.json). Two halves:
//   shotCamera     GENERATES the lens for a shot from that data and the subject's box (story shots, any LLM's beat
//                  sheet): size -> distance from the fov, anchor -> the subject on a third, tier -> pitch band,
//                  giant -> low angle, move -> a path whose screen pace is a share of the reference pace
//   measureShot    MEASURES any lens path (generated here or by paperTravel's plan) in camera space and says which
//                  move it really is, how committed, how fast, where the subject sits and from how low
// The gate (checkShot) compares what a shot declares with what its lens measures, so a shot list cannot claim a push-in
// the camera never makes. shotSelfTest generates every move / anchor / size / giant case and measures it back.
import * as THREE from "three";
import GRAMMAR_JSON from "../../config/paper_shot_grammar.json";
import { TIERS, type TierId } from "./paperTiers";

export type SizeName = "extreme_wide" | "wide" | "medium" | "close";
export type AnchorName = "left_third" | "center" | "right_third";
export type MoveAxis = "dolly" | "truck" | "pedestal" | "pan" | "tilt" | "orbit";
export type MoveDef = { axis: MoveAxis | "follow" | null; sign: number; amp: number; vertical9x16?: boolean };
export type TransitionDef = { kind: "wipe" | "move" | "card" | "cut"; sweep_s?: [number, number]; layers_min?: number; same_map?: boolean };
export type ShotGrammar = {
  sizes: Record<string, { subject_h: number | null; landscape?: boolean }>;
  anchors: Record<string, { x: number; y: number }>;
  composition: { tol: number; centered_tol: number; default_anchor: AnchorName };
  views: { default_view: string; deg: Record<string, number> };
  dialogue: { words_per_s: number; lead_in_s: number; gap_s: number; narrator: string; narrator_words_per_s: number };
  moves: Record<string, MoveDef>;
  move_rules: { dominant_min: number; flip_max: number; weak_ratio: number; hold_max_ratio: number; pan_9x16_max: number; follow_drift_max: number };
  giant: { ratio_min: number; look_up_deg: number; lens_h_frac: number };
  transitions: Record<string, TransitionDef>;
  beats: { shot_s: number; rhythm_ratio_max: number; board_key: number };
};
const strip = <T>(o: T): T => JSON.parse(JSON.stringify(o, (k, v) => (k.startsWith("_") ? undefined : v)));
export const GRAMMAR = strip(GRAMMAR_JSON) as unknown as ShotGrammar;

/** What a shot declares (a beat sheet row). */
export type ShotSpec = {
  id: string;
  size: SizeName;
  move: string;
  tier?: TierId;
  anchor?: AnchorName;
  /** the subject is a giant (taller than giant.ratio_min x the lead): shot from below */
  giant?: boolean;
  /** where in its tier's pitch band the lens sits: low = the band's floor (near eye level, the far field shows),
   * mid (default) = its middle, high = its ceiling (more ground, less horizon) */
  angle?: AngleName;
  /** where the lens stands around the subject (grammar views.deg; default views.default_view) */
  view?: string;
  /** map shots: which way the lens turns around the plane for a side / 3-4 view (default left) */
  view_side?: "left" | "right";
};
export type AngleName = "low" | "mid" | "high";
export const ANGLES: Record<AngleName, number> = { low: 0, mid: 0.5, high: 1 };
/** The subject's box at a frame: centre, height, and (optional) the direction it faces. */
export type SubjectBox = { center: THREE.Vector3; height: number; facing?: THREE.Vector3 };
export type Lens = { pos: THREE.Vector3; look: THREE.Vector3; fov: number };
/** Pace reference: % of the frame width per second (reference bench motion.camera_tex_pct_w_s) + the clip band. */
export type Pace = { ref_pct_w_s: number; ratio: [number, number] };

const deg = THREE.MathUtils.degToRad;
const UP = new THREE.Vector3(0, 1, 0);

/** Lens distance that makes a subject `height` tall fill `frac` of the frame height (vertical fov). */
export function framingDistance(height: number, frac: number, fovDeg: number): number {
  return height / (2 * Math.tan(deg(fovDeg / 2)) * frac);
}
/** Frame width in world units at distance d (vertical fov + aspect w/h). */
export function frameWidthAt(d: number, fovDeg: number, aspect: number): number {
  return 2 * d * Math.tan(deg(fovDeg / 2)) * aspect;
}
/** The pitch a tier's camera looks down at (mid of its band in config/paper_tiers.json); C = eye level. */
export function tierPitchDeg(tier: TierId | undefined, doc = TIERS, angle: AngleName = "mid"): number {
  const band = tier ? (doc.tiers[tier]?.camera?.pitch_deg as [number, number] | undefined) : undefined;
  return band ? band[0] + (band[1] - band[0]) * ANGLES[angle] : 0;
}

/**
 * The lens for shot `spec` at u (0..1 through the shot, `secs` long), around `subj`.
 * aspect = frame w/h (9:16 = 0.5625). pace: the move's speed is move.amp x pace.ref_pct_w_s (% of the frame width per s).
 */
export function shotCamera(spec: ShotSpec, subj: SubjectBox, u: number, secs: number, fovDeg: number, aspect: number, pace: Pace, g = GRAMMAR): Lens {
  const size = g.sizes[spec.size];
  if (!size) throw new Error(`[PAPER_SHOT_SCHEMA] shot ${spec.id}: unknown size "${spec.size}" — FIX: one of ${Object.keys(g.sizes).join(", ")}`);
  const mv = g.moves[spec.move];
  if (!mv) throw new Error(`[PAPER_SHOT_SCHEMA] shot ${spec.id}: unknown move "${spec.move}" — FIX: one of ${Object.keys(g.moves).join(", ")}`);
  const frac = size.subject_h ?? (g.sizes.wide.subject_h as number) * 0.5;
  const d0 = framingDistance(subj.height, frac, fovDeg);
  // base direction: from the subject's front (or +z), pitched down by the tier band; a giant is shot from below
  const viewDeg = g.views.deg[spec.view ?? g.views.default_view];
  if (viewDeg === undefined) throw new Error(`[PAPER_SHOT_SCHEMA] shot ${spec.id}: unknown view "${spec.view}" — FIX: one of ${Object.keys(g.views.deg).join(", ")}`);
  const front = (subj.facing ?? new THREE.Vector3(0, 0, 1)).clone().setY(0).normalize().applyAxisAngle(UP, deg(viewDeg));
  let pitch = deg(tierPitchDeg(spec.tier, TIERS, spec.angle ?? "mid"));
  let lensY = 0;
  if (spec.giant) { pitch = -deg(g.giant.look_up_deg + 2); lensY = -subj.height * (0.5 - g.giant.lens_h_frac); }
  const anchor = g.anchors[spec.anchor ?? (size.landscape ? "center" : g.composition.default_anchor)];
  // the move, as a displacement along its axis over the shot: pace % of the frame width per second at the subject
  const w0 = frameWidthAt(d0, fovDeg, aspect);
  const v = (mv.amp * pace.ref_pct_w_s / 100) * w0;          // world units / s at the subject's distance
  const s = (u - 0.5) * secs * mv.sign;                      // centred on the shot's middle (the board still)
  let d = d0, side = 0, rise = 0, yaw = 0, tilt = 0, orbit = 0;
  switch (mv.axis) {
    case "dolly": d = d0 - v * s * 2; break;                  // screen growth ~ 2x the dolly step / d at the edges
    case "truck": side = v * s; break;
    case "pedestal": rise = v * s; break;
    case "pan": yaw = (v * s) / d0; break;
    case "tilt": tilt = (v * s) / d0; break;
    case "orbit": orbit = (v * s) / d0; break;
    // follow: no move of its own; the lens keeps its offset from the subject, whose box moves frame by frame
  }
  d = Math.max(d, d0 * 0.35);
  const dir = front.clone().applyAxisAngle(UP, orbit);
  const right = new THREE.Vector3().crossVectors(dir, UP).normalize().negate();   // camera right when looking at -dir
  const pos = subj.center.clone()
    .addScaledVector(dir, d * Math.cos(pitch))
    .addScaledVector(UP, d * Math.sin(pitch) + lensY)
    .addScaledVector(right, side)
    .addScaledVector(UP, rise);
  // aim so the subject lands on the anchor: shift the look point opposite to the anchor, at the subject's distance
  const halfW = frameWidthAt(d, fovDeg, aspect) / 2, halfH = halfW / aspect;
  const look = subj.center.clone()
    .addScaledVector(right, side - anchor.x * halfW)
    .addScaledVector(UP, rise - anchor.y * halfH);
  if (yaw || tilt) {
    const f = look.clone().sub(pos);
    f.applyAxisAngle(UP, -yaw);
    f.applyAxisAngle(new THREE.Vector3().crossVectors(f, UP).normalize(), tilt);
    look.copy(pos).add(f);
  }
  return { pos, look, fov: fovDeg };
}

/** One shot's lens path, measured in camera space. Components are in % of the frame width at the look distance. */
export type MoveMeasure = {
  /** signed totals per axis over the shot */
  totals: Record<MoveAxis, number>;
  axis: MoveAxis | null;
  sign: number;
  share: number;
  /** share of steps that run against the dominant sign */
  flips: number;
  /** % of the frame width per second, all axes */
  pace: number;
};
const AXES: MoveAxis[] = ["dolly", "truck", "pedestal", "pan", "tilt", "orbit"];

/** Decompose a lens path (one entry per frame) into dolly / truck / pedestal / pan / tilt / orbit. */
export function measureMove(lenses: Lens[], fps: number, aspect: number): MoveMeasure {
  const totals = Object.fromEntries(AXES.map((a) => [a, 0])) as Record<MoveAxis, number>;
  const steps: Record<MoveAxis, number>[] = [];
  for (let i = 1; i < lenses.length; i++) {
    const a = lenses[i - 1], b = lenses[i];
    const fwd = a.look.clone().sub(a.pos); const dist = fwd.length(); fwd.normalize();
    const right = new THREE.Vector3().crossVectors(fwd, UP).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    const w = frameWidthAt(dist, a.fov, aspect);
    const dp = b.pos.clone().sub(a.pos);
    const dl = b.look.clone().sub(a.look);
    const fb = b.look.clone().sub(b.pos).normalize();
    // rotation of the view (pan = yaw, tilt = pitch), as screen width the view sweeps at the look distance
    const yawA = Math.atan2(fwd.x, fwd.z), yawB = Math.atan2(fb.x, fb.z);
    let dyaw = yawB - yawA; if (dyaw > Math.PI) dyaw -= 2 * Math.PI; if (dyaw < -Math.PI) dyaw += 2 * Math.PI;
    const dpitch = Math.asin(THREE.MathUtils.clamp(fb.y, -1, 1)) - Math.asin(THREE.MathUtils.clamp(fwd.y, -1, 1));
    const truck = dp.dot(right), ped = dp.dot(up), dolly = dp.dot(fwd);
    const lookSide = dl.dot(right);
    const st = Object.fromEntries(AXES.map((x) => [x, 0])) as Record<MoveAxis, number>;
    // an orbit swings the lens sideways while the look point stays put: the sideways part that the look does not share
    const shared = Math.abs(truck) > 1e-9 ? THREE.MathUtils.clamp(lookSide / truck, 0, 1) : 1;
    st.truck = (truck * shared) / w * 100;
    st.orbit = (truck * (1 - shared)) / w * 100;
    st.pedestal = ped / w * 100;
    st.dolly = dolly / dist * 50;                  // points at the frame edge move by ~ dolly/dist of half the width
    // the yaw an orbit makes to keep its look point is part of the orbit, not a pan
    const orbitYaw = Math.abs(truck * (1 - shared)) / dist;
    const pan = Math.sign(dyaw) * Math.max(0, Math.abs(dyaw) - orbitYaw);
    const hfov = 2 * Math.atan(Math.tan(deg(a.fov / 2)) * aspect);
    st.pan = -pan / hfov * 100;                    // + = the view turns right
    // a pedestal that keeps its look point also changes the pitch: count only what the look point does not follow
    const lookUp = dl.dot(up);
    const tiltOwn = Math.abs(ped) > 1e-9 ? dpitch * (1 - THREE.MathUtils.clamp(lookUp / ped, 0, 1)) : dpitch;
    st.tilt = Math.abs(ped) > 1e-9 && Math.abs(lookUp - ped) < Math.abs(ped) * 0.5 ? 0 : (tiltOwn / (hfov / aspect)) * 100;
    for (const x of AXES) totals[x] += st[x];
    steps.push(st);
  }
  const mag = AXES.reduce((s, x) => s + Math.abs(totals[x]), 0);
  const axis = mag > 1e-6 ? AXES.reduce((best, x) => (Math.abs(totals[x]) > Math.abs(totals[best]) ? x : best), AXES[0]) : null;
  const sign = axis ? Math.sign(totals[axis]) : 0;
  const share = axis && mag ? Math.abs(totals[axis]) / mag : 0;
  const moving = axis ? steps.filter((s) => Math.abs(s[axis]) > 1e-6) : [];
  const flips = axis && moving.length ? moving.filter((s) => Math.sign(s[axis]) !== sign).length / moving.length : 0;
  const secs = Math.max(1, lenses.length - 1) / fps;
  const path = steps.reduce((s, st) => s + Math.hypot(...AXES.map((x) => st[x])), 0);
  return { totals, axis, sign, share, flips, pace: path / secs };
}

/** Where a world point lands in NDC for a lens (x right, y up, -1..1). */
export function ndcOf(p: THREE.Vector3, lens: Lens, aspect: number): THREE.Vector2 {
  const cam = new THREE.PerspectiveCamera(lens.fov, aspect, 0.01, 1e6);
  cam.position.copy(lens.pos); cam.lookAt(lens.look); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
  const v = p.clone().project(cam);
  return new THREE.Vector2(v.x, v.y);
}

export type ShotMeasure = {
  id: string;
  move: MoveMeasure;
  /** subject centre at the key frame, NDC */
  at: THREE.Vector2 | null;
  /** subject projected height / frame height at the key frame */
  subjectH: number | null;
  /** degrees the lens looks up at the subject's centre (+ = up), and lens height vs the subject's centre */
  lookUpDeg: number | null;
  lensBelow: boolean | null;
  /** furthest the subject drifts across the frame during the shot (NDC), null if it is not in every frame */
  drift: number | null;
};

/** Measure one shot: its lens path per frame + its subject per frame (null = landscape shot). */
export function measureShot(id: string, lenses: Lens[], subjects: (SubjectBox | null)[], fps: number, aspect: number, key = GRAMMAR.beats.board_key): ShotMeasure {
  const move = measureMove(lenses, fps, aspect);
  const k = Math.min(lenses.length - 1, Math.max(0, Math.round(key * (lenses.length - 1))));
  const sb = subjects[k], lens = lenses[k];
  let drift: number | null = null;
  if (subjects.every((x) => x)) {
    const p0 = ndcOf(subjects[0]!.center, lenses[0], aspect);
    drift = Math.max(...subjects.map((x, i) => ndcOf(x!.center, lenses[i], aspect).distanceTo(p0)));
  }
  if (!sb) return { id, move, at: null, subjectH: null, lookUpDeg: null, lensBelow: null, drift };
  const at = ndcOf(sb.center, lens, aspect);
  const top = ndcOf(sb.center.clone().addScaledVector(UP, sb.height / 2), lens, aspect);
  const bot = ndcOf(sb.center.clone().addScaledVector(UP, -sb.height / 2), lens, aspect);
  const toSubj = sb.center.clone().sub(lens.pos).normalize();
  return { id, move, at, subjectH: Math.abs(top.y - bot.y) / 2, lookUpDeg: THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(toSubj.y, -1, 1))), lensBelow: lens.pos.y < sb.center.y, drift };
}

export type ShotIssue = { code: string; finding: string[]; msg: string; shot?: string };

/** Declared vs measured: one committed move (F3), no horizontal pan in 9:16 (F6), composition (F5), giant low (F7). */
export function checkShot(spec: ShotSpec, m: ShotMeasure, pace: Pace, g = GRAMMAR): ShotIssue[] {
  const out: ShotIssue[] = [];
  const r = g.move_rules, mv = g.moves[spec.move];
  const tag = `shot ${spec.id} (${spec.size} ${spec.move})`;
  if (!mv) return [{ code: "PAPER_SHOT_SCHEMA", finding: ["F3"], shot: spec.id, msg: `${tag}: unknown move — FIX: one of ${Object.keys(g.moves).join(", ")}` }];
  const ratio = m.move.pace / pace.ref_pct_w_s;
  if (mv.axis === "follow") {
    if (m.drift === null) out.push({ code: "PAPER_SHOT_MOVE_MUDDY", finding: ["F3"], shot: spec.id, msg: `${tag}: a follow shot loses its subject (not in every frame) — FIX: keep the subject in frame, or declare the move the lens makes` });
    else if (m.drift > r.follow_drift_max) out.push({ code: "PAPER_SHOT_MOVE_MUDDY", finding: ["F3"], shot: spec.id, msg: `${tag}: the followed subject drifts ${m.drift.toFixed(2)} NDC across the frame (<= ${r.follow_drift_max}) — FIX: lock the lens to the subject, or declare the move it makes` });
    else if (ratio < r.weak_ratio) out.push({ code: "PAPER_SHOT_MOVE_WEAK", finding: ["F3", "F4"], shot: spec.id, msg: `${tag}: the world flows past at ${m.move.pace.toFixed(1)} %w/s, ${(ratio * 100).toFixed(0)} % of the reference ${pace.ref_pct_w_s} (< ${r.weak_ratio * 100} %): a follow that barely moves is a hold — FIX: faster travel or declare hold` });
  } else if (mv.axis === null) {
    if (ratio > r.hold_max_ratio) out.push({ code: "PAPER_SHOT_MOVE_MUDDY", finding: ["F3"], shot: spec.id, msg: `${tag}: declared a hold but the lens moves ${m.move.pace.toFixed(1)} %w/s (${(ratio * 100).toFixed(0)} % of the reference, hold <= ${r.hold_max_ratio * 100} %), mostly ${m.move.axis} — FIX: lock the lens, or declare the move it makes` });
  } else {
    const own = Math.abs(m.move.totals[mv.axis]);
    const mag = (Object.values(m.move.totals) as number[]).reduce((s, x) => s + Math.abs(x), 0);
    const share = mag ? own / mag : 0;
    const wrongWay = Math.sign(m.move.totals[mv.axis]) !== mv.sign;
    if (ratio < r.weak_ratio) out.push({ code: "PAPER_SHOT_MOVE_WEAK", finding: ["F3", "F4"], shot: spec.id, msg: `${tag}: the move runs at ${m.move.pace.toFixed(1)} %w/s, ${(ratio * 100).toFixed(0)} % of the reference ${pace.ref_pct_w_s} (< ${r.weak_ratio * 100} %): it reads as a hold — FIX: commit to the move (grammar moves.${spec.move}.amp) or declare hold` });
    else if (share < r.dominant_min || wrongWay || m.move.flips > r.flip_max) out.push({ code: "PAPER_SHOT_MOVE_MUDDY", finding: ["F3"], shot: spec.id, msg: `${tag}: ${mv.axis} carries ${(share * 100).toFixed(0)} % of the motion (>= ${r.dominant_min * 100} %)${wrongWay ? ", the wrong way" : ""}${m.move.flips > r.flip_max ? `, ${(m.move.flips * 100).toFixed(0)} % of steps go back` : ""}; the lens mostly ${m.move.axis} — FIX: one committed move per shot, or declare the move it makes` });
  }
  if (m.move.axis === "pan") {
    const mag = (Object.values(m.move.totals) as number[]).reduce((s, x) => s + Math.abs(x), 0);
    const panShare = mag ? Math.abs(m.move.totals.pan) / mag : 0;
    if (panShare > r.pan_9x16_max) out.push({ code: "PAPER_SHOT_PAN_9X16", finding: ["F6"], shot: spec.id, msg: `${tag}: a horizontal pan carries ${(panShare * 100).toFixed(0)} % of a 9:16 shot (<= ${r.pan_9x16_max * 100} %) — FIX: crane / tilt instead (moves with vertical9x16)` });
  }
  const size = g.sizes[spec.size];
  if (size && !size.landscape && m.at) {
    const a = spec.anchor ? g.anchors[spec.anchor] : null;
    if (a && Math.abs(m.at.x - a.x) > g.composition.tol) out.push({ code: "PAPER_COMPOSITION_OFF", finding: ["F5"], shot: spec.id, msg: `${tag}: the subject sits at x ${m.at.x.toFixed(2)}, its anchor ${spec.anchor} is ${a.x.toFixed(2)} (tol ${g.composition.tol}) — FIX: aim with paperShot.shotCamera anchor` });
    if (!a && (spec.size === "medium" || spec.size === "close") && Math.abs(m.at.x) < g.composition.centered_tol) out.push({ code: "PAPER_COMPOSITION_CENTERED", finding: ["F5"], shot: spec.id, msg: `${tag}: the subject sits dead centre (x ${m.at.x.toFixed(2)}) with no anchor — FIX: anchor left_third / right_third (or declare center on purpose)` });
  }
  if (spec.giant && m.lookUpDeg !== null && (m.lookUpDeg < g.giant.look_up_deg || !m.lensBelow)) out.push({ code: "PAPER_GIANT_NOT_LOW", finding: ["F7"], shot: spec.id, msg: `${tag}: a giant shot from ${m.lensBelow ? "below" : "above"} its centre, looking ${m.lookUpDeg.toFixed(0)} deg up (>= ${g.giant.look_up_deg}) — FIX: low angle (paperShot giant: lens under the subject's centre, looking up)` });
  return out;
}

/** Generate every move / anchor / size / giant case with shotCamera, measure it back, and break a few on purpose. */
export function shotSelfTest(pace: Pace, fps = 30, aspect = 9 / 16, fov = 32, g = GRAMMAR): { name: string; want: string; got: string[] }[] {
  const res: { name: string; want: string; got: string[] }[] = [];
  const subj: SubjectBox = { center: new THREE.Vector3(0, 1, 0), height: 2 };
  const secs = 2.5, n = Math.round(secs * fps) + 1;
  const run = (spec: ShotSpec, mutate?: (l: Lens, i: number) => void, sb: SubjectBox = subj) => {
    const lenses = Array.from({ length: n }, (_, i) => { const l = shotCamera(spec, sb, i / (n - 1), secs, fov, aspect, pace, g); mutate?.(l, i); return l; });
    const m = measureShot(spec.id, lenses, lenses.map(() => sb), fps, aspect);
    return Array.from(new Set(checkShot(spec, m, pace, g).map((i) => i.code)));
  };
  const codes = (got: string[]) => (got.length ? got : ["(none)"]);
  for (const move of Object.keys(g.moves)) {
    if (g.moves[move].axis === "pan" || g.moves[move].axis === "follow") continue;
    res.push({ name: `generated ${move} measures as itself`, want: "(none)", got: codes(run({ id: move, size: "medium", move, tier: "C", anchor: "left_third" })) });
  }
  for (const anchor of Object.keys(g.anchors) as AnchorName[]) res.push({ name: `anchor ${anchor} lands on its line`, want: "(none)", got: codes(run({ id: anchor, size: "close", move: "push_in", tier: "C", anchor })) });
  res.push({ name: "giant from below", want: "(none)", got: codes(run({ id: "giant", size: "wide", move: "crane_up", tier: "C", giant: true, anchor: "center" }, undefined, { center: new THREE.Vector3(0, 6, 0), height: 12 })) });
  // follow: the subject travels 1.2 m/s sideways; the lens rides with it
  const moving = (i: number): SubjectBox => ({ center: new THREE.Vector3(-1.5 + (i / (n - 1)) * 3, 1, 0), height: 2 });
  const runFollow = (lockLens: boolean) => {
    const spec: ShotSpec = { id: "follow", size: "wide", move: "follow", tier: "A", anchor: "center" };
    const lenses = Array.from({ length: n }, (_, i) => shotCamera(spec, lockLens ? moving(i) : moving(0), i / (n - 1), secs, fov, aspect, pace, g));
    const m = measureShot("follow", lenses, lenses.map((_, i) => moving(i)), fps, aspect);
    return codes(Array.from(new Set(checkShot(spec, m, pace, g).map((x) => x.code))));
  };
  res.push({ name: "generated follow keeps its subject", want: "(none)", got: runFollow(true) });
  res.push({ name: "follow that loses its subject", want: "PAPER_SHOT_MOVE_MUDDY", got: runFollow(false) });
  // broken on purpose
  res.push({ name: "declared push-in, lens trucks", want: "PAPER_SHOT_MOVE_MUDDY", got: codes(run({ id: "x1", size: "medium", move: "push_in", tier: "C", anchor: "left_third" }, (l, i) => { const s = (i / (n - 1) - 0.5) * 3; l.pos.x += s; l.look.x += s; })) });
  res.push({ name: "move back and forth", want: "PAPER_SHOT_MOVE_MUDDY", got: codes(run({ id: "x2", size: "medium", move: "hold", tier: "C", anchor: "left_third" }, (l, i) => { const s = Math.sin(i / 3) * 0.4; l.pos.y += s; l.look.y += s; })) });
  res.push({ name: "a crawl is not a move", want: "PAPER_SHOT_MOVE_WEAK", got: codes(run({ id: "x3", size: "medium", move: "track_right", tier: "C", anchor: "left_third" }, (l) => { const h = shotCamera({ id: "x3", size: "medium", move: "hold", tier: "C", anchor: "left_third" }, subj, 0.5, secs, fov, aspect, pace, g); l.pos.lerp(h.pos, 0.95); l.look.lerp(h.look, 0.95); })) });
  res.push({ name: "horizontal pan in 9:16", want: "PAPER_SHOT_PAN_9X16", got: codes(run({ id: "x4", size: "medium", move: "hold", tier: "C", anchor: "left_third" }, (l, i) => { const f = l.look.clone().sub(l.pos).applyAxisAngle(UP, (i / (n - 1) - 0.5) * 0.9); l.look.copy(l.pos).add(f); })) });
  res.push({ name: "anchor missed", want: "PAPER_COMPOSITION_OFF", got: codes(run({ id: "x5", size: "medium", move: "push_in", tier: "C", anchor: "right_third" }, (l) => { const o = shotCamera({ id: "x5", size: "medium", move: "push_in", tier: "C", anchor: "left_third" }, subj, 0.5, secs, fov, aspect, pace, g); l.look.copy(o.look).add(l.pos.clone().sub(o.pos)); })) });
  res.push({ name: "medium dead centre, no anchor", want: "PAPER_COMPOSITION_CENTERED", got: codes(run({ id: "x6", size: "medium", move: "push_in", tier: "C" }, (l) => { l.look.set(subj.center.x, l.look.y, subj.center.z); })) });
  res.push({ name: "giant from above", want: "PAPER_GIANT_NOT_LOW", got: codes(run({ id: "x7", size: "wide", move: "crane_up", tier: "B", giant: true, anchor: "center" }, (l) => { l.pos.y += 14; l.look.y += 14; }, { center: new THREE.Vector3(0, 6, 0), height: 12 })) });
  return res;
}
