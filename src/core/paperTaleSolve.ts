// Paper-world T-C camera + trio SOLVER (claude 2026-12-12). A tale shot no longer needs hand-typed world coordinates:
// its frame intent { size, angle, side_deg, flip, subject, push_m } plus the tale actors' marks give the lens (from / to)
// and the watching trio's marks. The trio stands in CAMERA space on the front layer (config/paper_tale_world.json
// solver.trio: d = metres in front of the lens, x = ndc, mirrored by flip), so it frames every lens the same readable
// way the hand-tuned Malin shots did (Kirana d 4.0 at x -1.02, Bangau d 4.4 at 0.9, Kancil d 3.6 at 0.72; fov 28, 9:16).
// A witness shot turns the lens back onto the trio where it stood in the shot before (solver.witness).
// Hand coordinates stay an override: a shot camera, or a trio cue with pos, is kept as written.
// resolveTale() is pure and idempotent; paperTale (checkTale / createTaleWorld / probeTale / taleTimeline) resolves
// every doc it gets, so a tale.json may mix solved and hand shots. Lines without `at` get sequential times here too.
import * as THREE from "three";
import type { ResolvedTale, TaleCastCue, TaleDoc, TaleLine, TaleMode, TaleShot, TaleShotIn } from "./paperTale";
import { castRel, TALE_WORLD } from "./paperTaleWorld";
import recipesJson from "../../config/paper_recipes.json";
import { registerTaleWorld } from "./paperTaleOwn";

const FOOT = (recipesJson as unknown as { recipes: Record<string, { size_m?: number[] }> }).recipes;

type V3 = [number, number, number];
export type TaleSize = "wide" | "medium" | "close";
export type TaleAngle = "low" | "eye" | "high";
/** how a shot is framed when it has no hand camera */
export type TaleFrameIntent = {
  size?: TaleSize; angle?: TaleAngle;
  /** the author chose this frame: never swapped to dodge a repeat (the gate reports the repeat instead) */
  locked?: boolean;
  /** turn the lens around the subject (deg, + = the lens moves to +x of the stage axis); default 0 */
  side_deg?: number;
  /** mirror the trio (Kirana on the right) */
  flip?: boolean;
  /** the tale actors the lens is on (default: the speaking tale actors, else every mid actor) */
  subject?: string[];
  /** how far the lens pushes in over the shot (m) */
  push_m?: number;
};

export const SOLVER = TALE_WORLD.solver;
/** is the eyewitness trio in this shot? A witness shot always; a tale / narration shot only when the beat asks for it
 * (trio: true). Default OFF since iky 2026-12-15 (ref nicomeetsirrens): filming the story from behind the three hosts
 * made it unfocused ("kamera di belakang mereka bertiga"); the hosts open the tale and come back as short inserts. */
export const trioOn = (s: { mode: TaleMode; trio?: boolean }) => s.mode === "witness" || s.trio === true;
/** the trio ids in config order (the same trio that flies the plane) */
export const SOLVER_TRIO = Object.keys(SOLVER.trio);
const r3 = (x: number) => Math.round(x * 1000) / 1000;
const v3 = (v: THREE.Vector3): V3 => [r3(v.x), r3(v.y), r3(v.z)];
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const hFwd = (pos: V3, look: V3) => new THREE.Vector3(look[0] - pos[0], 0, look[2] - pos[2]).normalize();

/** the trio's marks in camera space: front layer, the frame edges, facing the stage (tale) or the lens (witness) */
export function trioMarks(cam: { pos: V3; look: V3 }, mode: TaleMode, flip: boolean, speakers: string[] = []): TaleCastCue[] {
  const S = SOLVER, tanH = Math.tan(THREE.MathUtils.degToRad(S.fov_deg / 2)) * S.aspect;
  const fwd = hFwd(cam.pos, cam.look), right = new THREE.Vector3(-fwd.z, 0, fwd.x), s = flip ? -1 : 1;
  const heading = Math.atan2(fwd.x, fwd.z), witness = mode === "witness";
  const layout = witness ? S.witness.trio : S.trio;
  // a high / pitched lens: back each member off until the top of its head is inside head_frac of the lower half frame
  const flat = Math.hypot(cam.look[0] - cam.pos[0], cam.look[2] - cam.pos[2]);
  const pitch = Math.atan2(cam.pos[1] - cam.look[1], Math.max(0.01, flat)), halfV = THREE.MathUtils.degToRad(S.fov_deg / 2);
  const xOf = (who: string, x: number) => (!flip ? x : !witness && S.trio[who].flip_x !== undefined ? S.trio[who].flip_x! : -x);
  return SOLVER_TRIO.map((who) => {
    const L = layout[who], room = Math.tan(halfV * S.head_frac - pitch);
    const dMin = room > 0.01 ? (cam.pos[1] - S.trio[who].head_m) / room : L.d;
    const d = Math.max(L.d, Math.min(dMin, S.trio_d_max * flat));
    const p = new THREE.Vector3(cam.pos[0], 0, cam.pos[2]).addScaledVector(fwd, d).addScaledVector(right, xOf(who, L.x) * d * tanH);
    const yaw = wrap((witness ? heading + Math.PI : heading) + s * L.yaw);
    const action = witness ? (speakers.includes(who) ? "talk" : "idle") : S.trio[who].action;
    return { who, pos: v3(p), yaw: r3(yaw), action, layer: "front" as const };
  });
}

const centroid = (pts: V3[]) => pts.reduce((v, p) => v.add(new THREE.Vector3(p[0], 0, p[2])), new THREE.Vector3()).multiplyScalar(1 / Math.max(1, pts.length));

/** Solve one shot's lens from its intent. prev = the resolved shot before (a witness shot looks back at its trio). */
/** set pieces the lens must keep clear of (the doc being resolved; a palm brushing the lens, R3 f412) */
let OBST: { p: THREE.Vector3; r: number }[] = [];
/** each cast id's scale (config direction.sizes via tale.cast[id].size): a size label is what the frame shows of its
 * subject, so the lens distance and height scale with the subject (a giant's medium stands back, a child's comes in) */
let SIZE: Record<string, number> = {};
export const sizeOf = (who: string) => SIZE[who] ?? 1;
/** distance from the lens to the nearest set piece's footprint edge (recipe size_m x its scale) */
const clearAt = (p: THREE.Vector3) => Math.min(Infinity, ...OBST.map((o) => o.p.distanceTo(p.clone().setY(0)) - o.r));
const NEED = () => TALE_WORLD.probe.brush_m + SOLVER.clear_pad_m;
/** footprint radius of a set piece (recipe size_m x scale), shared with the camera path */
export const pieceRadius = (recipe: string, scale = 1) => { const sz = FOOT[recipe]?.size_m ?? [1, 1, 1]; return (Math.max(sz[0], sz[2] ?? sz[0]) / 2) * scale * 0.6; };
export function solveShotCamera(shot: TaleShotIn, prev: TaleShot | null, index: number, next: TaleShotIn | null = null): TaleShot["camera"] {
  const S = SOLVER, f: TaleFrameIntent = shot.frame ?? {};
  const mids = shot.cast.filter((c) => !SOLVER_TRIO.includes(c.who));
  if (shot.mode === "witness") {
    const W = S.witness;
    // where the trio stood in the shot before; a shot that kept the trio off still had them watching off-frame at the
    // marks the solver would give its lens (so the witness lens turns back to the same place it always did)
    const prevHas = prev ? prev.cast.filter((c) => SOLVER_TRIO.includes(c.who)).map((c) => c.pos) : [];
    const prevTrio = prevHas.length || !prev ? prevHas : trioMarks(prev.camera.from, prev.mode === "witness" ? "tale" : prev.mode, !!prev.frame?.flip).map((c) => c.pos);
    const handTrio = shot.cast.filter((c) => SOLVER_TRIO.includes(c.who)).map((c) => c.pos);
    const prevMids = prev ? prev.cast.filter((c) => !SOLVER_TRIO.includes(c.who)).map((c) => c.pos) : [];
    // OPENING witness (no shot before, iky 2026-12-15 ref nicomeetsirrens 0-9 s): the two hosts talk to the lens with the
    // tale's world BEHIND them; the next shot's stage sets where. The trio stands open_m on the audience side (+z) of that
    // stage and the lens dist_m further out, looking back across the trio INTO the stage, so the next shot is a move
    // forward over their heads into the story (never a reversal, never filmed from behind them)
    // (next is given only inside the leading witness run: resolveTale passes the first story shot after it, so two or
    // three host lines in a row all stand at the same spot with the story's stage behind them)
    const nextMids = next ? next.cast.filter((c) => !SOLVER_TRIO.includes(c.who)).map((c) => c.pos) : [];
    const opener = !handTrio.length && nextMids.length > 0;
    const nextStage = opener ? centroid(nextMids) : null;
    // the opener's trio stands open_m BEYOND the first story shot's own lens (on its ray from the stage), so the move into
    // the story goes forward past the hosts' heads into the world (a giant's lens stands far out: the trio follows it)
    const openAt = (): THREE.Vector3 => {
      const nf = next!.camera ?? solveShotCamera({ ...next!, lines: timeLines(next!.lines ?? []) }, null, index + 1, null);
      const ray = new THREE.Vector3(...nf.from.pos).sub(nextStage!).setY(0), dist = ray.length();
      return nextStage!.clone().add((dist > 0.1 ? ray.normalize() : new THREE.Vector3(0, 0, 1)).multiplyScalar(dist + (W.open_m ?? 3))).setY(0);
    };
    const T = opener ? (prevHas.length ? centroid(prevHas) : openAt()) : centroid(handTrio.length ? handTrio : prevTrio.length ? prevTrio : [[0, 0, 4]]);
    const stage = opener ? nextStage! : prevMids.length ? centroid(prevMids) : T.clone().add(new THREE.Vector3(0, 0, -8));
    // the trio stays where it stood: its layout centre sits on T, the lens dist_m in front of that centre toward the stage
    // (the opener: dist_m BEHIND it, away from the stage)
    const lay = Object.values(W.trio), dMean = lay.reduce((k, l) => k + l.d, 0) / lay.length;
    // turned (both ways, up to clear_turn_deg) off any set piece the lens would sit in
    const at = (deg: number) => T.clone().addScaledVector(stage.clone().sub(T).setY(0).normalize().applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(deg)), opener ? -dMean : dMean).setY(W.y);
    let side = f.side_deg ?? 0;
    for (let k = 1; clearAt(at(side)) < NEED() && k <= S.clear_turn_deg / 4; k++) { const a = (f.side_deg ?? 0) + 4 * k, b = (f.side_deg ?? 0) - 4 * k; side = clearAt(at(a)) >= clearAt(at(b)) ? a : b; }
    const pos = at(side), look = T.clone().setY(W.look_y);
    const to = pos.clone().add(look.clone().sub(pos).setY(0).normalize().multiplyScalar(f.push_m ?? W.push_m)).setY(W.y - 0.02);
    return { from: { pos: v3(pos), look: v3(look) }, to: { pos: v3(to), look: v3(look) } };
  }
  const speakers = (shot.lines ?? []).map((l) => l.who).filter((w) => mids.some((c) => c.who === w));
  const size: TaleSize = f.size ?? (index === 0 ? "wide" : "medium"), angle: TaleAngle = f.angle ?? (index === 0 ? "high" : "eye");
  // a CLOSE shot is on one face: the subject defaults to the first speaking tale actor (else every mid actor), and only
  // the subject has to fit the frame (Timun Mas audit: "close" shots framed two full bodies at 9 m, 17-31 % of the frame)
  // a real close-up needs the trio off the beat (shot.trio false): with the trio at the edges a face this close is covered,
  // so a trio shot labelled "close" keeps the old two-body lens and TALE_SIZE_LABEL reports it (the planner warns first)
  // (trio off by default since 2026-12-15: a close on several actors keeps the two-body lens, only an explicit trio: false
  // or a lone actor / one named subject is a true single-face close-up)
  const solo = size === "close" && !trioOn(shot) && (shot.trio === false || mids.length <= 1 || f.subject?.length === 1);
  const closeOn = solo && !f.subject?.length && speakers.length ? mids.filter((c) => c.who === speakers[0]) : [];
  const subj = f.subject?.length ? mids.filter((c) => f.subject!.includes(c.who)) : closeOn.length ? closeOn : mids;
  const C = centroid((subj.length ? subj : mids).map((c) => c.pos));
  // the subject's scale (the tallest subject): a giant's "medium" is a giant's medium, not an adult's
  // with mixed sizes on the stage the lens stands as close as the smallest actor needs, but never so close that the
  // tallest subject outgrows the label (solver.size_fit_ratio = how many times taller than the label's reference the
  // tallest may be): a child beside a giant still reads, and the giant still fits a "medium"
  const kMin = Math.min(...mids.map((c) => sizeOf(c.who)), 9), kMax = Math.max(...(subj.length ? subj : mids).map((c) => sizeOf(c.who)), mids.length ? 0 : 1);
  const kS = mids.length ? Math.min(kMax, Math.max(kMin, kMax / (S.size_fit_ratio?.[size] ?? 1))) : 1;
  const D = (solo ? S.size_m.close_solo ?? S.size_m.close : S.size_m[size]) * kS, A0 = S.angle[angle], A = { y: A0.y, look_y: A0.look_y * kS };
  // the audience side (+z of the stage), turned side_deg; then turned (up to max_side_deg) until the speaker's face reaches the lens
  let az = THREE.MathUtils.degToRad(f.side_deg ?? 0);
  const main = speakers.length && shot.mode === "tale" ? mids.find((c) => c.who === speakers[0]) : undefined;
  // a speaker's face (tale), else at least one tale actor not turned away (narration over the actors: R3 Sawerigading f352)
  const faces = main ? [main] : subj.length ? subj : mids;
  if (faces.length) {
    const face = (a: number) => Math.max(...faces.map((c) => Math.cos(c.yaw - a)));
    const need = main ? S.face_min : TALE_WORLD.probe.back_dot + S.face_pad;
    const meanYaw = Math.atan2(faces.reduce((k, c) => k + Math.sin(c.yaw), 0), faces.reduce((k, c) => k + Math.cos(c.yaw), 0));
    const max = THREE.MathUtils.degToRad(main ? S.max_side_deg : S.max_side_back_deg), step = THREE.MathUtils.degToRad(2), toward = Math.sign(Math.sin(meanYaw - az)) || 1;
    for (let k = 0; face(az) < need && Math.abs(az - THREE.MathUtils.degToRad(f.side_deg ?? 0)) < max && k < 60; k++) az += toward * step;
  }
  const dir = new THREE.Vector3(Math.sin(az), 0, Math.cos(az)), right = new THREE.Vector3(dir.z, 0, -dir.x);
  // back off until every mid actor sits within |ndc x| <= mid_x_max (the trio's edges stay clear of listeners)
  const tanH = Math.tan(THREE.MathUtils.degToRad(S.fov_deg / 2)) * S.aspect;
  const fitOn = solo && subj.length ? subj : mids;
  const ndcMax = (dist: number) => Math.max(0, ...fitOn.map((c) => {
    const v = new THREE.Vector3(c.pos[0], 0, c.pos[2]).sub(C);
    return Math.abs(v.dot(right)) / (Math.max(0.5, dist - v.dot(dir)) * tanH);
  }));
  let dist = D;
  while (ndcMax(dist) > S.mid_x_max && dist < D * S.fit_max) dist *= 1.05;
  // a set piece where the lens would stand: come closer (keeps the faces; never the opener, it must stay the widest), else step aside
  let pos = C.clone().addScaledVector(dir, dist).setY(A.y);
  for (let k = 0; index > 0 && clearAt(pos) < NEED() && k < 8; k++) { dist *= 0.92; pos = C.clone().addScaledVector(dir, dist).setY(A.y); }
  for (let k = 1; clearAt(pos) < NEED() && k <= 10; k++) { const sg = k % 2 ? 1 : -1; const d2 = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), THREE.MathUtils.degToRad(sg * 4 * Math.ceil(k / 2))); pos = C.clone().addScaledVector(d2, dist).setY(A.y); }
  const look = C.clone().setY(A.look_y);
  // the push-in ends clear of the set too (shorter push, never into a piece)
  let push = f.push_m ?? S.push_m, to = pos.clone().add(look.clone().sub(pos).setY(0).normalize().multiplyScalar(push)).setY(A.y - 0.05);
  for (let k = 0; clearAt(to) < NEED() && clearAt(to) < clearAt(pos) && k < 6; k++) { push *= 0.6; to = pos.clone().add(look.clone().sub(pos).setY(0).normalize().multiplyScalar(push)).setY(A.y - 0.05); }
  return { from: { pos: v3(pos), look: v3(look) }, to: { pos: v3(to), look: v3(look) } };
}

/** lines without `at`: sequential (config timing.first_at / gap_s) */
export function timeLines(lines: TaleLine[]): TaleLine[] {
  const T = TALE_WORLD.timing;
  let end = T.first_at - T.gap_s;
  return lines.map((l) => {
    const at = typeof l.at === "number" ? l.at : r3(end + T.gap_s);
    const out = { ...l, at };
    // a synced line (dur from the voice) ends when the voice does: the next line never starts inside it
    end = at + (typeof l.dur === "number" && l.dur > 0 ? l.dur : Math.max(T.line_min_s, l.text.trim().split(/\s+/).length * T.word_s));
    return out;
  });
}

/** The default framing when a shot has neither a camera nor a frame (also what plan_tale writes): a wide / high
 * opening, then size / angle / side varied shot to shot, a low angle on the last tale shot, the trio flipped for the
 * second half (one swap, not a ping-pong), a witness shot turned a little off the trio's axis. */
export function autoFrame(modes: TaleMode[], i: number, trioOff?: boolean[]): TaleFrameIntent {
  if (modes[i] === "witness") return { side_deg: (i % 2 ? 1 : -1) * 10 };
  const nonWit = modes.map((m, k) => (m === "witness" ? -1 : k)).filter((k) => k >= 0), k = nonWit.indexOf(i);
  const lastTale = modes.lastIndexOf("tale");
  if (k === 0) return { size: "wide", angle: "high" };
  // a directed plan (trioOff given): a close-up only where the beat drops the trio (the eyewitnesses would cover the face);
  // a tale written before the director layer keeps its old medium / close alternation (its framing is gated as it is)
  const sizes: TaleSize[] = ["medium", !trioOff || trioOff[i] ? "close" : "medium"], angles: TaleAngle[] = ["eye", "eye", "high"], sides = [0, 12, -12, 7, -7, 16, -16];
  return { size: sizes[k % 2], angle: i === lastTale ? "low" : angles[k % 3], side_deg: sides[k % sides.length], flip: k >= Math.ceil(nonWit.length / 2) };
}

/** a solved lens that repeats an earlier shot's ([TALE_FRAMING_REPEAT], config framing repeat_m / repeat_deg) is solved
 * again with the next size, then the next angle, until it is clear; a hand frame keeps its intent if nothing clears */
const SIZES: TaleSize[] = ["medium", "close", "wide"], ANGLES: TaleAngle[] = ["eye", "high", "low"];
function clearOfRepeats(shot: TaleShotIn, done: TaleShot[], i: number, next: TaleShotIn | null = null): TaleShot["camera"] {
  const F = TALE_WORLD.framing, f = shot.frame ?? {};
  const lens = (c: TaleShot["camera"]) => { const p = new THREE.Vector3(...c.from.pos); return { p, d: new THREE.Vector3(...c.from.look).sub(p).normalize() }; };
  const repeats = (c: TaleShot["camera"]) => { const a = lens(c); return done.some((s) => { const b = lens(s.camera); return a.p.distanceTo(b.p) < F.repeat_m && THREE.MathUtils.radToDeg(a.d.angleTo(b.d)) < F.repeat_deg; }); };
  const first = solveShotCamera(shot, done[i - 1] ?? null, i, next);
  // a LOCKED frame (the author chose it) is never swapped silently: TALE_FRAMING_REPEAT reports it instead
  if (shot.mode === "witness" || f.locked || !repeats(first)) return first;
  const s0 = f.size ?? "medium", a0 = f.angle ?? "eye", okSizes = SIZES.filter((x) => x !== "close" || !trioOn(shot) || !shot.fn);
  const tries: TaleFrameIntent[] = [
    ...okSizes.filter((x) => x !== s0).map((size) => ({ ...f, size })),
    ...ANGLES.filter((x) => x !== a0).flatMap((angle) => [{ ...f, angle }, ...okSizes.filter((x) => x !== s0).map((size) => ({ ...f, size, angle }))]),
  ];
  for (const fr of tries) { const c = solveShotCamera({ ...shot, frame: fr }, done[i - 1] ?? null, i); if (!repeats(c)) return c; }
  return first;
}

const cache = new WeakMap<object, ResolvedTale>();
/** Fill every solved part of a tale: line times, shot cameras from their intent, the trio's marks. Pure, idempotent.
 * Cached per doc object: treat a doc as immutable once resolved (mutate a clone, never the doc itself). */
export function resolveTale(t: TaleDoc): ResolvedTale {
  const hit = cache.get(t);
  if (hit) return hit;
  registerTaleWorld(t);
  SIZE = Object.fromEntries(Object.entries(t.cast ?? {}).map(([id, c]) => [id, castRel(id, c.size)]));
  const shots: TaleShot[] = [];
  OBST = (t.set ?? []).filter((p) => p.pos[1] < 3 && !TALE_WORLD.scale.far_only.includes(p.recipe)).map((p) => {
    const sz = FOOT[p.recipe]?.size_m ?? [1, 1, 1];
    return { p: new THREE.Vector3(p.pos[0], 0, p.pos[2]), r: (Math.max(sz[0], sz[2] ?? sz[0]) / 2) * (p.scale ?? 1) * 0.6 };
  });
  (t.shots ?? []).forEach((s, i) => {
    const lines = timeLines(s.lines ?? []);
    const frame = s.frame ?? (s.camera ? undefined : autoFrame(t.shots.map((x) => x.mode), i));
    const camera = s.camera ?? clearOfRepeats({ ...s, lines, frame }, shots, i, s.mode === "witness" && t.shots.slice(0, i + 1).every((x) => x.mode === "witness") ? t.shots.find((x) => x.mode !== "witness") ?? null : null);
    const have = new Set(s.cast.filter((c) => SOLVER_TRIO.includes(c.who)).map((c) => c.who));
    const speakers = lines.map((l) => l.who);
    const solved = have.size === SOLVER_TRIO.length || !trioOn(s) ? [] : trioMarks(camera.from, s.mode, !!frame?.flip, speakers).filter((c) => !have.has(c.who));
    const { frame: _f, ...rest } = s;
    shots.push({ ...rest, frame, lines, camera, cast: [...s.cast, ...solved] } as TaleShot);
  });
  // the solved opener stays the widest: once every later lens is known, back it off to open_wide x the farthest
  // (staging the actors wider pushes later lenses back; the fixed wide size then lost to them: Sawerigading Paket 3)
  // (a witness opener: the hosts talk first, so the first tale / narration shot is the establishing one)
  const i0 = (t.shots ?? []).findIndex((s) => s.mode !== "witness"), s0 = i0 >= 0 ? t.shots[i0] : undefined;
  // (only a wide opener: a first story shot the author framed close / medium keeps its size)
  if (s0 && !s0.camera && shots.length > i0 + 1 && (shots[i0].frame?.size ?? "wide") === "wide") {
    const dist = (sh: TaleShot) => { const m = sh.cast.find((c) => c.layer === "mid"); return m ? new THREE.Vector3(...sh.camera.from.pos).distanceTo(new THREE.Vector3(...m.pos)) : 0; };
    const later = Math.max(0, ...shots.slice(i0 + 1).filter((sh) => sh.mode !== "witness").map(dist)), d0 = dist(shots[i0]), want = later * TALE_WORLD.framing.open_wide * 1.03;
    if (d0 > 0 && d0 < want) {
      const sh = shots[i0], L = new THREE.Vector3(...sh.camera.from.look), k = want / d0;
      const away = (p: [number, number, number]) => { const v = new THREE.Vector3(...p); const xz = v.clone().sub(L).setY(0).multiplyScalar(k); return [+(L.x + xz.x).toFixed(3), p[1], +(L.z + xz.z).toFixed(3)] as [number, number, number]; };
      const camera = { from: { ...sh.camera.from, pos: away(sh.camera.from.pos) }, to: { ...sh.camera.to, pos: away(sh.camera.to.pos) } };
      const have = new Set(s0.cast.filter((c) => SOLVER_TRIO.includes(c.who)).map((c) => c.who));
      const solved = have.size === SOLVER_TRIO.length || !trioOn(s0) ? [] : trioMarks(camera.from, s0.mode, !!sh.frame?.flip, sh.lines.map((l) => l.who)).filter((c) => !have.has(c.who));
      shots[i0] = { ...sh, camera, cast: [...s0.cast, ...solved] } as TaleShot;
    }
  }
  const out = { ...t, shots };
  cache.set(t, out);
  cache.set(out, out);
  return out;
}
