// TRAVEL layer of the paper world: the paper-plane journey over the ONE persistent Nusantara map, seen from above,
// and the landing into the eye-level story world. Two halves:
//   createTravelPlan(spec)   PURE (no meshes): route, glide schedule, altitude + high reveals, plane pose, camera,
//                            ink blooms, mood keys, cloud-wipe window. The gate (scripts/qa_paper_travel.mjs) checks
//                            exactly what the renderer plays.
//   createTravelWorld(...)   the meshes: map + scatter (src/core/paperMap.ts), the plane rig (Kirana + Kancil seated,
//                            Bangau flying alongside), the mega-mendung cloud bank, the landing set; update(frame, cam).
// Camera grammar is the papercraft skill's (github.com/xikhar/papercraft, MIT; vendored in src/core/paperCraft*.ts):
// FOV 26-30, pitch 42-55 down, printed ground past every frame edge, the subject 10-15 % of the frame in a travelling
// shot, one committed move per shot, glideSchedule progress + polarCameraPos with tripod drift.
// Cadence (user decision 2026-12-06): output 30 fps; the plane, Bangau and the camera move SMOOTHLY (every frame); the
// world under them (ink, waves, pop-ups, the cast's idle) lives on twos (15 fps, stepped()).
import * as THREE from "three";
import { tagRole } from "./paperFrameProbe";
import { glideSchedule, polarCameraPos, smootherstep } from "./paperCraftMotion";
import { cuts } from "./paperCraftLife";
import {
  type InkBloom, type InkState, type LonLat, type PaperMapDoc, type ScatterPiece, PAPER_MAP, buildPaperMap, buildScatter,
  firstFullInk, mapUniforms, onLand, printMaterial, project, regionAt, regionById, resolvePlace, riseProgress, unproject, uploadInk, visitedInk,
} from "./paperMap";
import { type PaperMood, blendMood, getMood } from "./paperMood";
import { stepped } from "./paperMotion";
import { type PaperKit, type PaperLook, createPaperKit, polygon } from "./paperWorld";
import { batikFace, megaMendungCloud } from "./paperNusantara";
import { createPaperPuppet, type PuppetSpec } from "./paperPuppet";
import { createKancil } from "./paperAnimal";
import { PAL, STYLE } from "./paperStylePack";
import { DRESS, buildMapLayers, buildSetDressing } from "./paperDressing";
const TRV = PAL.travel;

// ---------------------------------------------------------------- numbers (map units unless noted; set stage = metres)
export const TRAVEL = STYLE.travel;

export type TravelSpec = {
  /** where the flight starts: the world-state last_pos [lon, lat], a pin or a region id */
  from: string | LonLat;
  /** destination pin (or region) id in config/paper_map.json */
  to: string;
  /** map flight seconds (the land stage follows) */
  duration_s: number;
  /** "auto" climbs over long sea crossings; explicit windows are fractions of route progress */
  reveal?: "auto" | "none" | { u0: number; u1: number }[];
  /** regions already inked (world state visited); the origin's region is added */
  visited?: string[];
  mood_from?: string; mood_to?: string;
  /** landing set stage seconds after the cloud wipe (0 = no landing, the flight ends on the map) */
  land_s?: number;
  seed?: number;
};
export type Stage = "map" | "set";
export type PlanePose = { stage: Stage; pos: THREE.Vector3; yaw: number; bank: number; pitch: number; scale: number; alt01: number; /** 0..1: the riders turn to the camera (arrival) */ lookBack?: number };
export type CamPose = { stage: Stage; pos: THREE.Vector3; look: THREE.Vector3; fov: number; pitchDeg: number; dist: number; azim: number; alt01: number };
export type TravelPlan = {
  spec: TravelSpec; fromLL: LonLat; toLL: LonLat; fromRegion: string | null; toRegion: string;
  mapS: number; landS: number; totalS: number; frames: number; cutS: number | null;
  route: THREE.QuadraticBezierCurve3; routeLen: number;
  progress: (t: number) => number;
  altitude01: (u: number) => number;
  reveals: { u0: number; u1: number }[];
  ink: InkState; setInk: InkState;
  plane: (t: number) => PlanePose;
  camera: (t: number) => CamPose;
  /** world time on twos: ink, waves, pop-ups and the cast idle read this */
  worldT: (t: number) => number;
  mood: (t: number) => PaperMood;
  /** the mood ids the light blends between (the sound beds follow the same two) */
  moodIds: { from: string; to: string };
  /** 0 = no cloud, 1 = the bank covers the frame; and the bank's vertical travel -1 (below) .. +1 (above) */
  wipe: (t: number) => { on: boolean; u: number };
  corridor: { x: number; z: number }[];
  landing: THREE.Vector3;
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** landing orbit of the set camera (rad, to the plane's left) */
export const LAND_ORBIT = 1.0;
/** climb / descent length of a reveal, in route progress (half the reveal at most) */
const revealRamp = (r: { u0: number; u1: number }) => Math.min(0.24, (r.u1 - r.u0) / 2);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

/** Pure plan of one travel shot pair (map flight [+ cloud wipe + landing set]). */
export function createTravelPlan(spec: TravelSpec, m: PaperMapDoc = PAPER_MAP): TravelPlan {
  const F = resolvePlace(spec.from, m), T = resolvePlace(spec.to, m);
  if (!T.region) throw new Error(`[PAPER_TRAVEL_UNKNOWN_PIN] destination "${spec.to}" has no region`);
  const a = project(F.ll, m), b = project(T.ll, m);
  const L = Math.hypot(b.x - a.x, b.z - a.z);
  if (L < 1e-3) throw new Error(`[PAPER_TRAVEL_ZERO] "${String(spec.from)}" -> "${spec.to}" is no journey`);
  // a gentle arc: control point off the chord by 12 % of its length (to the side the seed picks)
  const side = ((spec.seed ?? 1) % 2 ? 1 : -1) * 0.12 * L;
  const nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L;
  const route = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(a.x, 0, a.z), new THREE.Vector3((a.x + b.x) / 2 + nx * side, 0, (a.z + b.z) / 2 + nz * side), new THREE.Vector3(b.x, 0, b.z));
  route.arcLengthDivisions = 400;
  const routeLen = route.getLength();
  const mapS = spec.duration_s;
  const landS = spec.land_s ?? 0;
  const totalS = mapS + landS;
  const frames = Math.round(totalS * TRAVEL.fps);
  // ---- reveals: auto = the longest sea runs along the route (>= 15 % of it), at most 2
  const N = 240;
  const sea: boolean[] = [];
  for (let i = 0; i <= N; i++) { const p = route.getPointAt(i / N); sea.push(!onLand(unproject({ x: p.x, z: p.z }, m), m)); }
  let reveals: { u0: number; u1: number }[] = [];
  if (Array.isArray(spec.reveal)) reveals = spec.reveal;
  else if (spec.reveal !== "none") {
    const runs: { u0: number; u1: number }[] = [];
    let s0 = -1;
    for (let i = 0; i <= N; i++) {
      if (sea[i] && s0 < 0) s0 = i;
      if ((!sea[i] || i === N) && s0 >= 0) { runs.push({ u0: s0 / N, u1: (sea[i] ? i : i - 1) / N }); s0 = -1; }
    }
    reveals = runs.filter((r) => r.u1 - r.u0 >= TRAVEL.reveal_min_sea).sort((p, q) => (q.u1 - q.u0) - (p.u1 - p.u0)).slice(0, TRAVEL.max_reveals).sort((p, q) => p.u0 - q.u0);
  }
  // take off low first and come down before the end: a reveal lives inside [0.12, 0.88] of the route, its climb and
  // descent take a third of it at most (a dolly of ~4x height must read as a move, not a jump: [PAPER_CAMERA_JUMP])
  reveals = reveals.map((r) => ({ u0: Math.max(0.12, r.u0), u1: Math.min(0.88, r.u1) })).filter((r) => r.u1 - r.u0 >= 0.12);
  // glide progress (papercraft glideSchedule); the plane slows through each climb / descent of a reveal (dips at the
  // times the undipped glide passes them), so the dolly to reveal height reads as a move, not a jump
  const glideOpts = { duration: mapS, fps: TRAVEL.fps, holdStart: 0.3, easeIn: Math.min(1.4, mapS * 0.2), easeOut: landS > 0 ? 0.6 : Math.min(1.4, mapS * 0.2), holdEnd: landS > 0 ? 0 : 0.4 };
  const plain = glideSchedule(glideOpts);
  const glideFracAt = (u: number) => { let t = 0; while (t < mapS && plain(t) < u) t += 1 / TRAVEL.fps; return (t - glideOpts.holdStart) / Math.max(0.1, mapS - glideOpts.holdStart - glideOpts.holdEnd); };
  const dips: { at: number; amount: number; width: number }[] = [];
  for (const r of reveals) for (const u of [r.u0 + revealRamp(r) / 2, r.u1 - revealRamp(r) / 2]) dips.push({ at: glideFracAt(u), amount: 0.72, width: 0.11 });
  const glide = glideSchedule({ ...glideOpts, dips: dips as never[] });
  const progress = (t: number) => glide(Math.min(mapS, Math.max(0, t)));
  const altitude01 = (u: number) => {
    let v = 0;
    for (const r of reveals) { const ramp = revealRamp(r); v = Math.max(v, smootherstep(r.u0, r.u0 + ramp, u) * (1 - smootherstep(r.u1 - ramp, r.u1, u))); }
    // take off from / land onto the map: low at both ends
    return v * smootherstep(0, 0.06, u) * (1 - smootherstep(0.94, 1, u));
  };
  // ---- ink: origin region + visited stay inked; blooms trail the plane over land; the destination region floods
  const visited = Array.from(new Set([...(spec.visited ?? []), ...(F.region ? [F.region] : [])]));
  const blooms: InkBloom[] = [];
  const tArrive = mapS - (landS > 0 ? 0 : 0.4);
  for (let t = 0.3; t < tArrive; t += TRAVEL.bloom_every_s) {
    const p = route.getPointAt(progress(t));
    if (!onLand(unproject({ x: p.x, z: p.z }, m), m)) continue;
    if (blooms.length >= 44) break;
    blooms.push({ x: p.x, z: p.z, r: TRAVEL.bloom_r * (1 - 0.6 * altitude01(progress(t))), t0: t, dur: TRAVEL.bloom_dur });
  }
  const dest = regionById(T.region, m);
  const dp = project(dest.centre, m);
  blooms.push({ x: b.x, z: b.z, r: dest.radius_deg * m.deg_units * 1.2, t0: Math.max(0, mapS - 1.6), dur: 1.4 });
  blooms.push({ x: dp.x, z: dp.z, r: dest.radius_deg * m.deg_units * 1.15, t0: Math.max(0, mapS - 1.2), dur: 1.2 });
  const ink: InkState = { visited: visitedInk(visited, m), blooms };
  // landing set: its own small world (metres), ink spreads from the touchdown point after the cut
  const landing = new THREE.Vector3(0, 0, 0);
  // set ink: starts under the cloud bank (cut - 0.1 s) and runs back into the band behind the landing where the mid
  // houses stand (view-cone dressing), so the set layer is drawn in within the first second after the bank clears
  const setInk: InkState = { visited: [], blooms: [{ x: 0, z: 0, r: 15, t0: mapS - 0.1, dur: 1.3 }, { x: 0, z: -10, r: 13, t0: mapS + 0.15, dur: 1.3 }, { x: 0, z: -21, r: 14, t0: mapS + 0.35, dur: 1.4 }] };
  const cutS = landS > 0 ? mapS : null;
  const worldT = (t: number) => stepped(t, TRAVEL.worldFps);

  // altitude in TIME: the route's altitude profile averaged over +-0.6 s (13 taps), so a climb or a descent always
  // spreads over >= 1.2 s whatever the glide speed there (gate [PAPER_CAMERA_JUMP] measures it on screen)
  const altAt = (t: number) => {
    let a = 0;
    for (let k = -6; k <= 6; k++) a += altitude01(progress(Math.min(mapS, Math.max(0, t + k * 0.1))));
    return a / 13;
  };
  // ---- plane
  const yawAt = (u: number) => { const tg = route.getTangentAt(Math.min(0.999, Math.max(0.001, u))); return Math.atan2(tg.x, tg.z); };
  const plane = (t: number): PlanePose => {
    if (cutS === null || t < cutS) {
      const u = progress(t);
      const p = route.getPointAt(u);
      const a01 = altAt(t);
      const alt = lerp(TRAVEL.alt_low, TRAVEL.alt_high, a01);
      // bank into the arc (signed turn rate), nose up while climbing; a slow smooth bob (the plane is never stepped)
      const du = 0.01;
      let dyaw = yawAt(Math.min(1, u + du)) - yawAt(Math.max(0, u - du));
      dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
      const climb = (altAt(t + 0.1) - altAt(t - 0.1)) / 0.2;
      return {
        stage: "map", pos: new THREE.Vector3(p.x, alt + 0.06 * Math.sin(t * 1.7), p.z), yaw: yawAt(u),
        bank: THREE.MathUtils.clamp(-dyaw * 6, -0.45, 0.45), pitch: THREE.MathUtils.clamp(climb * 0.25, -0.25, 0.25),
        scale: TRAVEL.plane_map_len, alt01: a01,
      };
    }
    // set stage: glide in from the south-east, touch down at 70 %, slide to a stop on the landing spot
    const k = clamp01((t - mapS) / Math.max(0.1, landS));
    const ktd = 0.7;
    const s = smootherstep(0, 1, Math.min(1, k / 0.92));
    const start = new THREE.Vector3(2, 2.2, 6.5);
    const pos = start.clone().lerp(landing, s);
    pos.y = k < ktd ? lerp(2.2, 0.25, smootherstep(0, ktd, k)) : 0.25;
    pos.y += 0.04 * Math.sin(t * 1.7) * (1 - k);
    const yaw = Math.atan2(landing.x - start.x, landing.z - start.z);
    return { stage: "set", pos, yaw, bank: 0.12 * (1 - s), pitch: k < ktd ? -0.06 : 0, scale: TRAVEL.plane_set_len, alt01: 0, lookBack: smootherstep(0.55, 0.9, k) };
  };
  // ---- camera
  const camera = (t: number): CamPose => {
    const pl = plane(t);
    if (pl.stage === "map") {
      const u = progress(t);
      // the lens climbs / descends over +-1.2 s (twice the plane's window): the reference-range pitch swing
      // (26 -> 44 deg) orbits the camera, so it needs the longer ease to stay under [PAPER_CAMERA_JUMP]
      let a01 = 0;
      for (let k = -12; k <= 12; k++) a01 += altAt(Math.min(mapS, Math.max(0, t + k * 0.1)));
      a01 /= 25;
      const pitchDeg = lerp(TRAVEL.pitch_low, TRAVEL.pitch_high, a01);
      const dist = lerp(TRAVEL.dist_low, TRAVEL.dist_high, a01);
      // heading in TIME (+-0.6 s, 13 taps, unit vectors): the camera swings round a turn instead of snapping with
      // the route tangent (the closer reference framing made a tight turn a [PAPER_CAMERA_JUMP])
      let sx = 0, sz = 0;
      for (let k = -6; k <= 6; k++) { const y = yawAt(progress(Math.min(mapS, Math.max(0, t + k * 0.1)))); sx += Math.sin(y); sz += Math.cos(y); }
      void u;
      const yaw = Math.atan2(sx, sz);
      const hx = Math.sin(yaw), hz = Math.cos(yaw);
      const frameH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(TRAVEL.fov / 2));
      const lead = TRAVEL.lead_frac * frameH;
      const look = new THREE.Vector3(pl.pos.x + hx * lead, pl.pos.y * 0.5, pl.pos.z + hz * lead);
      const azim = Math.atan2(-hx, -hz);
      const p = polarCameraPos({ target: [look.x, look.y, look.z], azim, pitchDeg, dist, time: t, drift: 0.04 * dist / TRAVEL.dist_low });
      return { stage: "map", pos: new THREE.Vector3(p[0], p[1], p[2]), look, fov: TRAVEL.fov, pitchDeg, dist, azim, alt01: a01 };
    }
    // set stage: behind-above at 45 deg, descending to eye level (~5 deg) as the plane lands
    const k = clamp01((t - mapS) / Math.max(0.1, landS));
    const e = smootherstep(0, 1, k);
    const pitchDeg = lerp(TRAVEL.set_pitch0, TRAVEL.set_pitch1, e);
    const dist = lerp(TRAVEL.set_dist0, TRAVEL.set_dist1, e);
    const fov = lerp(TRAVEL.fov, TRAVEL.set_fov1, e);
    const hx = Math.sin(pl.yaw), hz = Math.cos(pl.yaw);
    const look = new THREE.Vector3(pl.pos.x + hx * 1.2 * (1 - e), lerp(pl.pos.y * 0.5, 0.75, e), pl.pos.z + hz * 1.2 * (1 - e));
    // the camera swings ~57 deg round to the plane's left as it cranes down (a bigger orbit reads as a dash:
    // [PAPER_CAMERA_JUMP] measured 12 %/frame at 120 deg); Kirana turns to it on touchdown, so we see her face
    const azim = Math.atan2(-hx, -hz) + lerp(0, -LAND_ORBIT, e);
    const p = polarCameraPos({ target: [look.x, look.y, look.z], azim, pitchDeg, dist, time: t, drift: 0.03 });
    return { stage: "set", pos: new THREE.Vector3(p[0], p[1], p[2]), look, fov, pitchDeg, dist, azim, alt01: 0 };
  };
  // ---- mood: origin -> destination over the last 45 % of the flight (light follows the story, user decision)
  const moodIds = { from: spec.mood_from ?? (F.region ? regionById(F.region, m).mood : "tenang_pagi"), to: spec.mood_to ?? dest.mood };
  const mFrom = getMood(moodIds.from);
  const mTo = getMood(moodIds.to);
  const mood = (t: number) => blendMood(mFrom, mTo, smootherstep(0.55, 0.95, progress(t)) * (t >= mapS ? 1 : 1));
  const wipe = (t: number) => {
    if (cutS === null) return { on: false, u: 0 };
    const d = (t - cutS) / TRAVEL.wipe_half_s;
    return { on: Math.abs(d) <= 1, u: THREE.MathUtils.clamp(d, -1, 1) };
  };
  const corridor: { x: number; z: number }[] = [];
  for (let i = 0; i <= 60; i++) { const p = route.getPointAt(i / 60); corridor.push({ x: p.x, z: p.z }); }
  return {
    spec, fromLL: F.ll, toLL: T.ll, fromRegion: F.region, toRegion: T.region, mapS, landS, totalS, frames, cutS, route, routeLen, progress,
    altitude01, reveals, ink, setInk, plane, camera, worldT, mood, moodIds, wipe, corridor, landing,
  };
}

// ---------------------------------------------------------------- mood -> papercraft lens
export type LensOpts = Record<string, number | string | number[]>;
/** The PaperPost lens numbers of a mood (relative to the papercraft LENS_DEFAULTS), so mood stays the one source. */
export function moodToLens(m: PaperMood, dist: number): LensOpts {
  const g = m.grade;
  return {
    exposure: 0.82 * g.exposure_mul,
    saturation: 0.95 * g.sat_mul,
    contrast: 1.08 * g.contrast,
    tint: [1.02 + g.tint[0] * 1.5, 0.99 + g.tint[1] * 1.5, 0.97 + g.tint[2] * 1.5],
    haze: m.haze.color,
    hazeAmount: 0.12 + 0.4 * m.haze.density,
    hazeStart: dist * 1.5, hazeEnd: dist * 4.5,
    vignette: 0.05 + 0.3 * g.vignette,
    aoRadius: dist * 0.05, aoBias: dist * 0.003,
  };
}

// ---------------------------------------------------------------- the meshes
/** Paper plane rig in plane units (length 1, nose +z): folded glider printed with the dongeng page's batik, Kirana
 * seated mid-keel, Kancil behind her; Bangau is a separate rig (it flies alongside, its own smooth path). */
export function buildPlaneRig(kit: PaperKit) {
  const root = new THREE.Group();
  root.name = "travel:plane";
  const body = new THREE.Group();   // banks / pitches
  root.add(body);
  const T = 0.012;
  const page = batikFace(kit, "kawung", TRV.page, 0.18);
  const flat = (pts: [number, number][], y: number, color = TRV.sheet, printed = true) => {
    const mesh = kit.extrude(polygon(pts), T, color);
    if (printed) (mesh.material as THREE.Material[])[0] = page;
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = y;
    body.add(mesh);
    return mesh;
  };
  // wings: one dart outline per side. Plane units, nose +z (the route tangent; yaw = atan2(tx, tz)). A flat card
  // rotated x -90 deg maps shape (x, y) -> world (x, -z), so the outline is written with y = -z. Dihedral = a turn
  // about the long axis (rotation.y before the x turn), tips up. (C10: the old outline had the point at -z, the
  // plane flew tail first, and its winglets floated 0.4 off the narrow end.)
  const DIH = 0.1, WY = 0.05;
  for (const sx of [-1, 1]) {
    const w = flat([[0, -0.5], [sx * 0.46, 0.42], [sx * 0.08, 0.5], [0, 0.5]], WY);
    w.name = "plane:wing";
    w.rotation.y = -sx * DIH;
    // winglet: the outer strip folded up along the tip chord (x 0.42: z -0.43..-0.34), canted out so it reads
    // as a fold from behind instead of an edge-on sliver
    const fold = new THREE.Group();
    fold.position.set(sx * 0.42 * Math.cos(DIH), WY + T / 2 + 0.42 * Math.sin(DIH), 0);
    fold.rotation.z = -sx * 0.55;
    const wl = kit.extrude(polygon([[-0.43, 0], [-0.34, 0], [-0.37, 0.065], [-0.42, 0.065]]), T, TRV.winglet);
    wl.name = "plane:winglet"; wl.rotation.y = -Math.PI / 2;
    fold.add(wl); body.add(fold);
  }
  // keel: the fuselage fold under the plane, two panels from the wing roots meeting at the bottom crease (a V from
  // behind, not an edge-on sliver)
  for (const sx of [-1, 1]) {
    const hinge = new THREE.Group();
    hinge.position.set(sx * 0.02, WY, 0);
    hinge.rotation.z = -sx * 0.25;
    const keel = kit.extrude(polygon([[-0.5, 0], [0.5, 0], [0.42, -0.08], [-0.3, -0.06]]), T, TRV.keel);
    keel.name = "plane:keel"; keel.rotation.y = -Math.PI / 2;
    hinge.add(keel); body.add(hinge);
  }
  // seat card (a folded tab) so the riders sit on paper, not on air
  const seat = kit.extrude(polygon([[-0.07, -0.12], [0.07, -0.12], [0.07, 0.12], [-0.07, 0.12]]), T * 2, TRV.seat);
  seat.name = "plane:seat"; seat.rotation.x = -Math.PI / 2; seat.position.set(0, 0.065, -0.04); body.add(seat);
  // Kirana (working name; design per the channel format: cloth pilot cap + goggles, batik scarf, bob hair)
  const kirana = createPaperPuppet(kit, { ...STYLE.cast.kirana } as PuppetSpec);
  kirana.root.position.set(0, 0.075, 0.02);
  body.add(kirana.root);
  const kancil = createKancil(kit, { ...STYLE.cast.kancil, height: STYLE.cast.kancil_travel_height });
  kancil.root.position.set(0, 0.075, -0.2);
  body.add(kancil.root);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const pose = (p: PlanePose, worldT: number) => {
    root.position.copy(p.pos);
    root.rotation.set(0, p.yaw, 0);
    root.scale.setScalar(p.scale);
    body.rotation.set(-p.pitch, 0, p.bank);
    // on arrival she turns on the seat toward the camera (it ends ~LAND_ORBIT to the plane's left) and waves
    const lb = p.lookBack ?? 0;
    kirana.root.rotation.y = -lb * (LAND_ORBIT + 0.9);
    kirana.pose({ t: worldT, seat: 1, idleDeg: 2, blinkPeriod: 3.2, mouth: lb > 0.5 ? "o" : "smile", armR: 0.9 + 0.25 * Math.sin(worldT * 2) + lb * 1.2 });
    kancil.root.rotation.y = -lb * LAND_ORBIT * 0.6;
    kancil.pose({ t: worldT, sit: 1, earFlick: 0.6 });
  };
  return { root, body, kirana, kancil, pose };
}
/** Bangau: an origami crane, body card + two wings (papercraft's birdWing cut) flapping smoothly. */
export function buildBangau(kit: PaperKit) {
  const root = new THREE.Group();
  root.name = "travel:bangau";
  const T = 0.01;
  // origami crane, nose +z: a body diamond folded along its back ridge, neck + tail points rising from it, wings
  // hinged at the body sides (C10: the old crane was three loose cards — neck 0.45 ahead, wings 0.2 off the body)
  const vfold = (profile: [number, number][], cant: number, color: string, name: string, at = new THREE.Vector3()) => {
    for (const sx of [-1, 1]) {   // a side-profile card (z, y), doubled and canted about the long axis
      const hinge = new THREE.Group();
      hinge.position.copy(at); hinge.rotation.z = sx * cant;
      const m = kit.extrude(polygon(profile), T, color);
      m.name = name; m.rotation.y = -Math.PI / 2;
      hinge.add(m); root.add(hinge);
    }
  };
  for (const sx of [-1, 1]) {      // body: two halves of a diamond, ridge on the centre line, sloping down to the sides
    const half = new THREE.Group();
    half.rotation.z = -sx * 0.3;
    const b = kit.extrude(polygon([[0, -0.18], [sx * 0.07, 0], [0, 0.22]]), T, TRV.bangau_body);
    b.name = "bangau:body"; b.rotation.x = -Math.PI / 2;
    half.add(b); root.add(half);
  }
  vfold([[0.06, 0], [0.16, 0], [0.27, 0.2], [0.33, 0.185], [0.26, 0.235], [0.1, 0.03]], 0.2, TRV.bangau_body, "bangau:neck");
  vfold([[-0.06, 0], [-0.16, 0], [-0.34, 0.15], [-0.3, 0.165]], 0.2, TRV.bangau_body, "bangau:tail");
  const wings: THREE.Group[] = [];
  for (const sx of [-1, 1]) {
    const pv = new THREE.Group();
    pv.position.set(sx * 0.03, 0.01, 0);
    // papercraft's birdWing cut (span 0..1, convex edge leading at +z after the turn)
    const w = kit.extrude(polygon(cuts.birdWing().map(([x, y]: number[]) => [sx * x * 0.5, -y * 0.5] as [number, number])), T, TRV.bangau_wing);
    w.name = "bangau:wing"; w.rotation.x = -Math.PI / 2;
    pv.add(w);
    root.add(pv);
    wings.push(pv);
  }
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  const pose = (pl: PlanePose, t: number) => {
    // flies off the right wing tip, a little behind and above, on its own slow loop; flaps every frame (smooth)
    const s = pl.scale;
    const side = new THREE.Vector3(Math.cos(pl.yaw), 0, -Math.sin(pl.yaw));
    const fwd = new THREE.Vector3(Math.sin(pl.yaw), 0, Math.cos(pl.yaw));
    root.position.copy(pl.pos).addScaledVector(side, -s * (0.85 + 0.12 * Math.sin(t * 0.7))).addScaledVector(fwd, s * (-0.15 + 0.15 * Math.sin(t * 0.45)));
    root.position.y += s * (0.25 + 0.08 * Math.sin(t * 1.3));
    root.rotation.set(0, pl.yaw, 0);
    root.scale.setScalar(s * 0.7);
    const f = Math.sin(t * Math.PI * 2 * 2.2);
    // a raised V that beats (0.2..0.9 rad): never flat, so never an edge-on sliver from a low camera (C10)
    wings[0].rotation.z = -(0.55 + 0.35 * f); wings[1].rotation.z = 0.55 + 0.35 * f;
  };
  return { root, pose };
}

export type TravelWorld = {
  root: THREE.Group;
  plan: TravelPlan;
  /** sets everything for frame `frame` and the camera; returns the lens focus point, the mood and the stage */
  update: (frame: number, cam: THREE.PerspectiveCamera) => { focus: THREE.Vector3; mood: PaperMood; stage: Stage; dist: number };
  scatter: { pieces: ScatterPiece[] };
  setPieces: { piece: ScatterPiece; obj: THREE.Object3D }[];
  dispose: () => void;
};

/** Build the travel meshes for a plan. kit look: the paper look (fibre, edge colour); lights are mood-driven here. */
export function createTravelWorld(look: PaperLook, plan: TravelPlan, m: PaperMapDoc = PAPER_MAP): TravelWorld {
  const kit = createPaperKit(look);
  const root = new THREE.Group();
  root.name = "travel";
  // ---- light rig (mood driven): key + hemisphere fill
  const key = new THREE.DirectionalLight(PAL.lights.key, 3);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02;
  const hemi = new THREE.HemisphereLight(PAL.lights.hemi_sky, PAL.lights.hemi_ground, 0.6);
  root.add(key, key.target, hemi);
  // ---- map stage
  const mapStage = new THREE.Group();
  mapStage.name = "travel:map";
  root.add(mapStage);
  const map = buildPaperMap(kit, m);
  mapStage.add(tagRole(map.root, "ground"));
  const regionsNear = Array.from(new Set([plan.toRegion, ...(plan.fromRegion ? [plan.fromRegion] : [])]));
  const scatter = buildScatter(kit, plan.corridor, 1.8, plan.ink, plan.totalS, TRAVEL.worldFps, { seed: plan.spec.seed ?? 11, landmarkRegions: regionsNear, landY: map.landY }, m);
  mapStage.add(tagRole(scatter.root, "dressing"));
  // depth layers of the diorama (phase 5): fg clouds on the camera line, far clouds + volcano silhouettes, sea waves
  const islandPolys = m.islands.map((i) => i.outline.map((ll) => project(ll, m)));
  // the lens at route position u (the camera eases slower than the plane: sample the real poses, nearest u)
  const camSamples = Array.from({ length: Math.max(2, Math.ceil(plan.mapS * TRAVEL.fps)) }, (_, i) => {
    const t = (i / TRAVEL.fps), cp = plan.camera(Math.min(plan.mapS - 1e-3, t));
    const pl = plan.plane(Math.min(plan.mapS - 1e-3, t));
    return { t, u: plan.progress(t), dist: cp.dist, pitchDeg: cp.pitchDeg, alt: pl.pos.y, fov: cp.fov, pos: cp.pos, look: pl.pos.clone(), dir: cp.look.clone().sub(cp.pos) };
  });
  const camAtU = (u: number) => camSamples.reduce((b, c) => (Math.abs(c.u - u) < Math.abs(b.u - u) ? c : b));
  const layers = buildMapLayers(kit, plan.corridor, islandPolys, (x, z) => onLand(unproject({ x, z }, m), m), regionById(plan.toRegion, m).palette,
    camAtU, camSamples);
  mapStage.add(tagRole(layers.fg, "dressing"), tagRole(layers.far, "dressing"), tagRole(layers.sea, "dressing"));
  // blob shadow under the plane (reads its height over the page)
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.5, 24), new THREE.MeshBasicMaterial({ color: PAL.lights.blob_shadow, transparent: true, opacity: 0.25, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2;
  root.add(tagRole(blob, "ignore"));
  // ---- landing set stage (metres): printed ground disc (same ink shader, one palette), backdrop, pop-up houses
  const setStage = new THREE.Group();
  setStage.name = "travel:set";
  root.add(setStage);
  const dest = regionById(plan.toRegion, m);
  const su = mapUniforms({ ...m, regions: [{ ...dest, centre: [m.origin[0], m.origin[1]], radius_deg: 1e3 }] });
  const ground = new THREE.Mesh(new THREE.CircleGeometry(70, 64), printMaterial("land", su));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  setStage.add(tagRole(ground, "ground"));
  const sky = new THREE.Mesh(new THREE.CylinderGeometry(45, 45, 40, 48, 1, true), new THREE.MeshBasicMaterial({ color: TRV.sky, side: THREE.BackSide }));
  sky.position.y = 19.5;
  setStage.add(tagRole(sky, "sky"));
  const setPieces: { piece: ScatterPiece; obj: THREE.Object3D }[] = [];
  const setDrift: ((k: number) => void)[] = [];
  // destination-region dressing in the descent's view cone (config/paper_dressing.json set): fg clouds / props on the
  // view line, houses + flora behind the plane, far silhouettes; houses / flora / props fold up when their ground inks
  const landS = Math.max(0.1, plan.totalS - plan.mapS);
  const views = Array.from({ length: DRESS.set.views }, (_, i) => {
    const k = i / Math.max(1, DRESS.set.views - 1), cp = plan.camera(plan.mapS + 1e-3 + k * (landS - 2e-3));
    return { pos: cp.pos, look: cp.look, fov: cp.fov, aspect: 9 / 16, k };
  });
  const laneFrom = plan.plane(plan.mapS + 1e-3).pos, laneTo = plan.plane(plan.totalS).pos;
  const sight = Array.from({ length: DRESS.set.sight_samples }, (_, i) => { const cp = plan.camera(plan.mapS + 1e-3 + (i / (DRESS.set.sight_samples - 1)) * (landS - 2e-3)); return { pos: cp.pos, look: cp.look }; });
  const sight3d = sight.map((s, i) => { const k = i / (DRESS.set.sight_samples - 1); return { pos: s.pos, look: plan.plane(plan.mapS + 1e-3 + k * (landS - 2e-3)).pos.clone(), k }; });
  for (const d of buildSetDressing(kit, dest.id, dest.palette, views, { from: laneFrom, to: laneTo }, (plan.spec.seed ?? 11) + 17, sight3d)) {
    setStage.add(tagRole(d.obj, "dressing"));
    if (d.drift) setDrift.push(d.drift);
    // far silhouettes and clouds are standing scenery beyond / above the inked disc: they never fold up
    if (d.layer === "far" || d.layer === "cloud") continue;
    const piece: ScatterPiece = { kind: d.layer === "house" ? "house" : "tree", x: d.x, z: d.z, r: Math.min(1.3, d.r), yaw: d.obj.rotation.y, s: 1, riseT0: 0 };
    piece.riseT0 = firstFullInk(plan.setInk, piece, plan.mapS, plan.totalS, TRAVEL.worldFps);
    // never inked in this flight = never seen standing: drop it (a coloured house on pencil ground breaks the ink-in)
    if (piece.riseT0 === Infinity) { setStage.remove(d.obj); continue; }
    setPieces.push({ piece, obj: d.obj });
  }
  // ---- riders + cloud bank
  const rig = buildPlaneRig(kit);
  root.add(tagRole(rig.root, "hero"));
  tagRole(rig.kirana.root, "lead");
  tagRole(rig.kancil.root, "cast");
  const bangau = buildBangau(kit);
  root.add(tagRole(bangau.root, "cast"));
  const clouds = new THREE.Group();
  clouds.name = "travel:clouds";
  // two staggered columns of mega-mendung clouds, rows overlapping by half (no gap at any frame point at the cut)
  for (let i = 0; i < 12; i++) {
    const c = megaMendungCloud(kit, 1, 40 + i);
    c.position.set(i % 2 ? 0.26 : -0.26, (Math.floor(i / 2) - 2.5) * 0.36 + (i % 2) * 0.18 - 0.2, -i * 0.03);
    c.scale.setScalar(1.45 + (i % 3) * 0.15);
    clouds.add(c);
  }
  clouds.traverse((o) => { o.castShadow = false; });
  root.add(tagRole(clouds, "wipe"));
  const easeOutBack = (p: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

  const update = (frame: number, cam: THREE.PerspectiveCamera) => {
    const t = frame / TRAVEL.fps;
    const wt = plan.worldT(t);
    const pl = plan.plane(t);
    const cp = plan.camera(t);
    const md = plan.mood(t);
    const onMap = pl.stage === "map";
    mapStage.visible = onMap;
    setStage.visible = !onMap;
    // camera
    cam.fov = cp.fov;
    cam.near = Math.max(0.05, cp.dist * 0.02);
    cam.far = onMap ? cp.dist * 30 : 200;
    cam.position.copy(cp.pos);
    cam.lookAt(cp.look);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    // light: mood key from its az / el, the shadow box centred on the plane
    const az = THREE.MathUtils.degToRad(md.key.az_deg), el = THREE.MathUtils.degToRad(Math.max(14, md.key.el_deg));
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const ext = cp.dist * 1.2;
    const sc = key.shadow.camera;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 0.1; sc.far = cp.dist * 8; sc.updateProjectionMatrix();
    key.target.position.set(pl.pos.x, 0, pl.pos.z);
    key.position.copy(key.target.position).addScaledVector(dir, cp.dist * 3);
    key.target.updateMatrixWorld();
    key.color.set(md.key.color);
    key.intensity = 2.6 * md.key.mul;
    hemi.color.set(md.fill.sky); hemi.groundColor.set(md.fill.ground); hemi.intensity = 0.75 * md.fill.mul;
    // world on twos
    if (onMap) {
      map.setInk(plan.ink, wt);
      scatter.update(wt);
    } else {
      uploadInk(su, plan.setInk, wt);
      for (const { piece, obj } of setPieces) {
        const k = riseProgress(piece, wt, TRAVEL.worldFps);
        obj.visible = k > 0;
        obj.scale.setScalar(k > 0 ? 1 : 1e-4);
        obj.rotation.x = -(1 - (k > 0 ? easeOutBack(k) : 0)) * Math.PI / 2;
      }
      sky.material.color.set(md.fill.sky);
      const ks = clamp01((t - plan.mapS) / landS);
      for (const f of setDrift) f(ks);
    }
    // riders: smooth
    rig.pose(pl, wt);
    bangau.pose(pl, t);
    const groundY = onMap ? (onLand(unproject({ x: pl.pos.x, z: pl.pos.z }, m), m) ? map.landY : 0.002) + 0.003 : 0.01;
    blob.position.set(pl.pos.x, groundY, pl.pos.z);
    blob.scale.setScalar(pl.scale * (0.55 + 0.25 * pl.alt01));
    (blob.material as THREE.MeshBasicMaterial).opacity = 0.28 * (1 - 0.75 * pl.alt01) * (onMap ? 1 : clamp01((2.8 - pl.pos.y) / 2.6));
    // cloud wipe: the bank rises through the frame in camera space, covering it at the cut
    const w = plan.wipe(t);
    clouds.visible = w.on;
    if (w.on) {
      const d = 1.1;
      const Hf = 2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
      const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
      clouds.position.copy(cam.position).addScaledVector(fwd, d).addScaledVector(up, -w.u * Hf * 1.9);
      clouds.quaternion.copy(cam.quaternion);
      clouds.scale.setScalar(Hf * 0.75);
    }
    return { focus: pl.pos.clone(), mood: md, stage: pl.stage, dist: cp.dist };
  };
  return {
    root, plan, update, scatter: { pieces: scatter.pieces }, setPieces,
    dispose: () => { map.dispose(); scatter.dispose(); kit.dispose(); },
  };
}
/** Region of a map point (re-export for the gate). */
export { regionAt };
