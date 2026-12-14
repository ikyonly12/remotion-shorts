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
import { polarCameraPos, smootherstep } from "./paperCraftMotion";
import { cuts } from "./paperCraftLife";
import {
  type InkBloom, type InkState, type LonLat, type PaperMapDoc, type ScatterPiece, PAPER_MAP, buildMapLabels, buildMapRelief, buildPaperMap, buildScatter,
  firstFullInk, mapUniforms, onLand, printMaterial, project, regionAt, regionById, resolvePlace, riseProgress, seaUnder, unproject, uploadInk, visitedInk,
} from "./paperMap";
import { type MoodKey, type PaperMood, blendMood, getMood, moodAtFrame } from "./paperMood";
import { stepped } from "./paperMotion";
import { type PaperKit, type PaperLook, createPaperKit, polygon } from "./paperWorld";
import { batikFace, megaMendungCloud } from "./paperNusantara";
import { createPaperPuppet, type PuppetSpec } from "./paperPuppet";
import { createKancil } from "./paperAnimal";
import { PAL, STYLE } from "./paperStylePack";
import { DRESS, buildMapLayers, buildSetDressing, cutsSight } from "./paperDressing";
import { createChunkWorld } from "./paperWorldChunks";
import { printFace } from "./paperPrint";
import { TIERS, destinationMotif, specHash } from "./paperTiers";
import { GRAMMAR, type Pace, type ShotSpec, type SubjectBox, shotCamera } from "./paperShot";
import { isHeadlessPaperGeom } from "./paperHeadless";
import journeyJson from "../../config/paper_journey.json";
/** phase 9 title card layout (config/paper_journey.json title_card) */
export const TITLE_CARD = journeyJson.title_card;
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
  /** phase 9: mood changes along the journey (seconds of the whole travel, e.g. a storm over the sea for the danger
   * beat): the light, grade and the sound beds take each key, eased over config/paper_moods.json blend_s. mood_from is
   * the mood before the first key; with keys, mood_to is unused (the last key is the arrival mood). */
  mood_keys?: { t: number | TravelMark; mood: string; snap?: boolean }[];
  /** phase 9 (A5): the in-set title card, a printed banner on two poles standing in the landing set while [t0, t1)
   * (seconds of the whole travel): it folds up at t0 in the lens's upper third and folds down at t1 */
  title_card?: TitleCardSpec;
  /** landing set stage seconds after the cloud wipe (0 = no landing, the flight ends on the map) */
  land_s?: number;
  /** episode 1 (journey opening "studio"): the studio's take-off ends in a cloud bank, so the flight opens out of it
   * (the bank clears over wipe_half_s; not a cut and not counted as a bank of the flight) */
  open_cloud?: boolean;
  /** a route longer than the reference pace covers is cut short behind a cloud bank at the top of the cruise
   * (montage, MASTER_PLAN decision 3); false = never skip ([PAPER_TRAVEL_TOO_LONG] instead) */
  skip?: boolean;
  /** how many cloud banks the flight shows (iky 2026-12-15, ref nicomeetsirrens): "single" (default) = ONE bank, on the
   * T-A -> T-B tier cut (high map -> low approach; a short route without tiers: map -> set); the montage skip and the
   * map_low -> landing set cut are plain hard cuts (plan.hardCuts) that the beat sheet must place on a shot boundary. "every_cut" = legacy (a bank on skip, ta_cut and cut:
   * three banks in ~3 s, [PAPER_CLOUD_SPAM] in the gates). */
  cloud?: "single" | "every_cut";
  seed?: number;
  /** phase 8: the set stage's shots (from the scene's beat sheet, windows in seconds of the whole travel). Each runs
   * ONE committed move from paperShot.shotCamera around the landing (a "follow" locks the lens to the gliding vehicle);
   * consecutive shots with the same size / move / anchor / tier are one continuous move, any other boundary is a
   * plain cut (plan.hardCuts, no cloud wipe). Absent = the legacy descending orbit. */
  land_shots?: { spec: ShotSpec; t0: number; t1: number }[];
  /** the reference pace the land shots move at (travelProbe PACE: bench camera speed + clip band) */
  pace?: Pace;
};
export type Stage = "map" | "set";
/** a named time of the plan (resolved by createTravelPlan): the first high reveal's start / end (the sea crossing),
 * the T-A -> T-B tier cut, the montage skip, the cloud cut into the set */
export type TravelMark = "reveal" | "reveal_end" | "ta_cut" | "skip" | "cut";
export type TitleCardSpec = { text: string; sub?: string; t0: number; t1: number };
export type PlanePose = { stage: Stage; pos: THREE.Vector3; yaw: number; bank: number; pitch: number; scale: number; alt01: number; /** 0..1: the riders turn to the camera (arrival) */ lookBack?: number; /** world yaw the riders turn toward (the land shots' lens); absent = the legacy LAND_ORBIT turn */ lookYaw?: number };
/** dist = lens -> subject (plane) distance; ground = lens -> page distance along the view axis (the pace / zoom scale) */
export type CamPose = { stage: Stage; pos: THREE.Vector3; look: THREE.Vector3; fov: number; pitchDeg: number; dist: number; ground: number; azim: number; alt01: number };
export type TravelPlan = {
  spec: TravelSpec; fromLL: LonLat; toLL: LonLat; fromRegion: string | null; toRegion: string;
  mapS: number; landS: number; totalS: number; frames: number; cutS: number | null;
  /** T-A -> T-B tier cut time (behind a cloud bank) and montage skip time; cuts = all declared cuts ascending */
  taCutS: number | null;
  skipS: number | null; cuts: number[];
  /** plain cuts between set-stage shots (no cloud wipe; the camera may jump there) */
  hardCuts: number[];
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
  /** the mood runs in frames: [from] when the light blends by route progress, or [from, ...mood_keys] (sound beds) */
  moodKeys: MoodKey[] | null;
  /** 0 = no cloud, 1 = the bank covers the frame; and the bank's vertical travel -1 (below) .. +1 (above) */
  wipe: (t: number) => { on: boolean; u: number };
  corridor: { x: number; z: number }[];
  landing: THREE.Vector3;
  /** cruise camera distance / dist_low (1 = the whole flight stays low) */
  cruiseRatio: number;
  /** route length / what the reference pace covers in duration_s: > 1.05 = [PAPER_TRAVEL_TOO_LONG] */
  paceOver: number;
};

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
/** landing orbit of the set camera (rad, to the plane's left) */
export const LAND_ORBIT = 1.0;
/** where the set-stage glide starts, relative to the landing spot (metres) */
const SET_START = new THREE.Vector3(2, 2.2, 6.5);
/** the kancil turns only its head-and-shoulders share of the rider's turn toward the lens */
const KANCIL_TURN = 0.3;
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
  const taFov = (TRAVEL as { ta_fov?: number }).ta_fov ?? TRAVEL.fov;
  const frameW = (dist: number, fov = TRAVEL.fov) => 2 * dist * Math.tan(THREE.MathUtils.degToRad(fov / 2)) * TRAVEL.aspect;
  const twoStep = spec.reveal !== "none" && routeLen > TRAVEL.tb_len * 1.5;
  const single = (spec.cloud ?? "single") === "single";

  // ---- Tier A (high giant Nusantara map, oblique ~40 deg, whole coastlines visible) -> cloud wipe -> Tier B (low approach)
  const DT = 1 / 240;
  let taCutS: number | null = null;
  let skipS: number | null = null;
  let cruiseRatio = 1;
  let paceOver = 1;
  let reveals: { u0: number; u1: number }[] = [];
  let progress: (t: number) => number;
  let altAt: (t: number) => number;
  let distAt: (c: number) => number;
  let planeDistAt: (c: number) => number;
  let pitchAt: (c: number) => number;
  let planeY: (c: number) => number;
  let uTb = 0;

  if (twoStep) {
    const rawTb = Math.min(TRAVEL.tb_s, mapS * 0.45);
    taCutS = Math.max(TRAVEL.ta_min_s, Math.round((mapS - rawTb) * TRAVEL.fps) / TRAVEL.fps);
    taCutS = Math.min(mapS - 1.0, taCutS);
    const taS = taCutS, tbS = mapS - taCutS;
    const tbLen = Math.min(routeLen * 0.4, TRAVEL.tb_len);
    uTb = 1 - tbLen / routeLen;
    const taLen = uTb * routeLen;
    const NS_A = Math.max(1, Math.ceil(taS / DT));
    const taEnv = (t: number) => smootherstep(0.15, 0.9, t) * (1 - 0.15 * smootherstep(taS - 0.4, taS, t));
    const taCum = new Float64Array(NS_A + 1);
    for (let k = 0; k < NS_A; k++) { const t = (k + 0.5) * DT; taCum[k + 1] = taCum[k] + TRAVEL.ta_pace_w_s * frameW(TRAVEL.ta_ground, taFov) * taEnv(t) * DT; }
    const taFlown = taCum[NS_A];
    const over = taLen / Math.max(1e-6, taFlown);
    const skipLen = spec.skip !== false && over > 1.05 ? taLen - taFlown : 0;
    skipS = skipLen > 0 ? Math.round((taS * 0.5) * TRAVEL.fps) / TRAVEL.fps : null;
    paceOver = skipS !== null ? 1 : over;
    const NS_B = Math.max(1, Math.ceil(tbS / DT));
    const tbEnv = (t: number) => (0.95 - 0.7 * smootherstep(tbS - 0.55, tbS, t));
    const tbCum = new Float64Array(NS_B + 1);
    for (let k = 0; k < NS_B; k++) { const t = (k + 0.5) * DT; tbCum[k + 1] = tbCum[k] + tbEnv(t) * DT; }
    progress = (t: number) => {
      if (t <= taS) {
        const x = Math.min(NS_A, Math.max(0, t / DT)), k = Math.min(NS_A - 1, Math.floor(x));
        const d = taCum[k] + (taCum[k + 1] - taCum[k]) * (x - k);
        if (skipS === null) return uTb * (d / Math.max(1e-6, taFlown));
        return (d + (t >= skipS ? skipLen : 0)) / routeLen;
      }
      const tr = Math.min(tbS, Math.max(0, t - taS));
      const x = Math.min(NS_B, Math.max(0, tr / DT)), k = Math.min(NS_B - 1, Math.floor(x));
      const bFrac = (tbCum[k] + (tbCum[k + 1] - tbCum[k]) * (x - k)) / Math.max(1e-6, tbCum[NS_B]);
      return uTb + (1 - uTb) * bFrac;
    };
    cruiseRatio = TRAVEL.ta_ground / TRAVEL.tb_dist;
    reveals = [{ u0: 0, u1: Math.max(0.05, uTb - 0.02) }];
    altAt = (t: number) => (t < taCutS! ? 1 : 0);
    distAt = (c: number) => (c > 0.5 ? TRAVEL.ta_ground : TRAVEL.tb_dist);
    planeDistAt = (c: number) => (c > 0.5 ? TRAVEL.ta_plane_dist : TRAVEL.tb_dist);
    pitchAt = (c: number) => (c > 0.5 ? TRAVEL.ta_pitch : TRAVEL.tb_pitch);
    planeY = () => TRAVEL.alt_low;
  } else {
    const N = 240;
    const sea: boolean[] = [];
    for (let i = 0; i <= N; i++) { const p = route.getPointAt(i / N); sea.push(!onLand(unproject({ x: p.x, z: p.z }, m), m)); }
    let seaRun = 0, run = 0;
    for (const s of sea) { run = s ? run + 1 : 0; seaRun = Math.max(seaRun, run); }
    const wantSea = spec.reveal !== "none" && (Array.isArray(spec.reveal) ? spec.reveal.length > 0 : seaRun / N >= TRAVEL.reveal_min_sea);
    const hold0 = 0.3, easeIn = Math.min(1.4, mapS * 0.2), easeOut = landS > 0 ? 0.6 : Math.min(1.4, mapS * 0.2), holdEnd = landS > 0 ? 0 : 0.4;
    const env = (t: number) => smootherstep(hold0, hold0 + easeIn, t) * (1 - smootherstep(mapS - holdEnd - easeOut, mapS - holdEnd, t)) + (landS > 0 ? 0.25 * smootherstep(mapS - easeOut, mapS, t) : 0);
    const tc0 = Math.min(TRAVEL.cruise_lead_s, mapS * 0.2), td1 = mapS - Math.min(TRAVEL.cruise_tail_s, mapS * 0.2);
    const ramp = (ratio: number) => Math.max(TRAVEL.climb_min_s, (1.875 * Math.log(ratio)) / TRAVEL.zoom_ln_per_s);
    const cruiseAt = (ratio: number, t: number) => { if (ratio <= 1.0001) return 0; const r = ramp(ratio); return smootherstep(tc0, tc0 + r, t) * (1 - smootherstep(td1 - r, td1, t)); };
    const NS = Math.ceil(mapS / DT);
    const travelOf = (ratio: number) => { let d = 0; for (let k = 0; k < NS; k++) { const t = (k + 0.5) * DT; d += TRAVEL.pace_w_s * frameW(TRAVEL.dist_low * Math.pow(ratio, cruiseAt(ratio, t))) * env(t) * DT; } return d; };
    let ratio = wantSea ? TRAVEL.dist_high / TRAVEL.dist_low : 1;
    if (spec.reveal !== "none" && travelOf(ratio) < routeLen) {
      const fit = (TRAVEL.zoom_ln_per_s * (td1 - tc0)) / (2 * 1.875);
      let lo = Math.log(ratio), hi = Math.max(lo, Math.min(Math.log(TRAVEL.ratio_max), fit));
      for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (travelOf(Math.exp(mid)) < routeLen) lo = mid; else hi = mid; }
      ratio = Math.exp(hi);
    }
    cruiseRatio = ratio;
    const over = routeLen / Math.max(1e-6, travelOf(cruiseRatio));
    const altCruise = (t: number) => cruiseAt(cruiseRatio, t);
    distAt = (c: number) => TRAVEL.dist_low * Math.pow(cruiseRatio, c);
    planeDistAt = (c: number) => TRAVEL.dist_low * Math.pow(Math.min(cruiseRatio, TRAVEL.plane_dist_ratio_max), c);
    pitchAt = (c: number) => lerp(TRAVEL.pitch_low, TRAVEL.pitch_high, c);
    planeY = (c: number) => TRAVEL.alt_low + (distAt(c) - planeDistAt(c)) * Math.sin(THREE.MathUtils.degToRad(pitchAt(c)));
    const cum = new Float64Array(NS + 1);
    for (let k = 0; k < NS; k++) { const t = (k + 0.5) * DT; cum[k + 1] = cum[k] + frameW(distAt(altCruise(t))) * env(t) * DT; }
    const flown = TRAVEL.pace_w_s * cum[NS];
    const skipLen = spec.skip !== false && over > 1.05 && cruiseRatio > 1.0001 ? routeLen - flown : 0;
    skipS = skipLen > 0 ? Math.round(((tc0 + td1) / 2) * TRAVEL.fps) / TRAVEL.fps : null;
    paceOver = skipS !== null ? 1 : over;
    progress = (t: number) => {
      const x = Math.min(NS, Math.max(0, t / DT)), k = Math.min(NS - 1, Math.floor(x));
      const c = cum[k] + (cum[k + 1] - cum[k]) * (x - k);
      if (skipS === null) return c / cum[NS];
      return (TRAVEL.pace_w_s * c + (t >= skipS ? skipLen : 0)) / routeLen;
    };
    altAt = (t: number) => altCruise(Math.min(mapS, Math.max(0, t)));
    reveals = cruiseRatio > 1.0001 ? [{ u0: progress(tc0), u1: progress(td1) }] : [];
  }
  const timeAtU = (u: number) => { let lo = 0, hi = mapS; for (let k = 0; k < 40; k++) { const mid = (lo + hi) / 2; if (progress(mid) < u) lo = mid; else hi = mid; } return hi; };
  const altitude01 = (u: number) => altAt(timeAtU(u));
  // ---- ink: origin region + visited stay inked; T-A paints island washes; T-B pops villages in front of the low lens
  const visited = Array.from(new Set([...(spec.visited ?? []), ...(F.region ? [F.region] : [])]));
  const blooms: InkBloom[] = [];
  const tArrive = mapS - (landS > 0 ? 0 : 0.4);
  const dest = regionById(T.region, m);
  const dp = project(dest.centre, m);
  if (twoStep && taCutS !== null) {
    // 18 broad coastal/corridor blooms across Java & Sumatra (leading smoothly ahead so islands look full of green/gold life, while downstream pieces still pop up)
    for (let k = 0; k < 18; k++) {
      const t = 0.08 + (k / 17) * Math.max(0.5, taCutS - 0.35);
      const tLead = Math.min(taCutS - 0.05, t + (skipS !== null && t < skipS ? Math.min(0.65, skipS - t - 0.05) : 0.65));
      const p = route.getPointAt(progress(tLead));
      if (!onLand(unproject({ x: p.x, z: p.z }, m), m)) continue;
      const t0 = skipS !== null && t >= skipS ? Math.max(skipS - 0.35, t - 0.45) : Math.max(0, t - 0.65);
      blooms.push({ x: p.x, z: p.z, r: TRAVEL.bloom_r * 19.0, t0, dur: TRAVEL.bloom_dur * 1.4 });
    }
    for (let t = taCutS + 0.05; t < tArrive - 0.3 && blooms.length < 40; t += TRAVEL.bloom_every_s) {
      const p = route.getPointAt(progress(t));
      if (!onLand(unproject({ x: p.x, z: p.z }, m), m)) continue;
      blooms.push({ x: p.x, z: p.z, r: TRAVEL.bloom_r * 1.35, t0: Math.max(0, t - 0.15), dur: TRAVEL.bloom_dur });
    }
    blooms.push({ x: b.x, z: b.z, r: dest.radius_deg * m.deg_units * 1.2, t0: taCutS + 0.65, dur: 1.4 });
    blooms.push({ x: dp.x, z: dp.z, r: dest.radius_deg * m.deg_units * 1.15, t0: taCutS + 0.85, dur: 1.2 });
  } else {
    for (let t = 0.3; t < tArrive; t += TRAVEL.bloom_every_s) {
      const p = route.getPointAt(progress(t));
      if (!onLand(unproject({ x: p.x, z: p.z }, m), m)) continue;
      if (blooms.length >= 44) break;
      blooms.push({ x: p.x, z: p.z, r: TRAVEL.bloom_r * distAt(altAt(t)) / TRAVEL.dist_low, t0: t, dur: TRAVEL.bloom_dur });
    }
    blooms.push({ x: b.x, z: b.z, r: dest.radius_deg * m.deg_units * 1.2, t0: Math.max(0, mapS - 1.6), dur: 1.4 });
    blooms.push({ x: dp.x, z: dp.z, r: dest.radius_deg * m.deg_units * 1.15, t0: Math.max(0, mapS - 1.2), dur: 1.2 });
  }
  const ink: InkState = { visited: visitedInk(visited, m), blooms };
  // landing set: its own small world (metres), ink spreads from the touchdown point after the cut
  const landing = new THREE.Vector3(0, 0, 0);
  // set ink: starts under the cloud bank (cut - 0.1 s) and runs back into the band behind the landing where the mid
  // houses stand (view-cone dressing), so the set layer is drawn in within the first second after the bank clears
  const setInk: InkState = { visited: [], blooms: [{ x: 0, z: 0, r: 15, t0: mapS - 0.1, dur: 1.3 }, { x: 0, z: -10, r: 13, t0: mapS + 0.15, dur: 1.3 }, { x: 0, z: -21, r: 14, t0: mapS + 0.35, dur: 1.4 }] };
  const cutS = landS > 0 ? mapS : null;
  // single cloud (iky 2026-12-15): ONE bank, on the T-A -> T-B tier cut (no tier: the map -> set cut, else the skip).
  // The montage skip and the map_low -> set cut become plain hard cuts (hardCuts) on the beat sheet's shot boundaries.
  const allCuts = [...new Set([...(skipS !== null ? [skipS] : []), ...(taCutS !== null ? [taCutS] : []), ...(cutS !== null ? [cutS] : [])])].sort((x, y) => x - y);
  const cloudAt = taCutS ?? cutS ?? skipS;
  const cuts = single ? (cloudAt !== null ? [cloudAt] : []) : allCuts;
  const plainTravelCuts = allCuts.filter((c) => !cuts.includes(c));
  const worldT = (t: number) => stepped(t, TRAVEL.worldFps);

  // smoothed heading in TIME inside the active segment (never blends across skipS / taCutS cuts)
  const smoothYaw = (t: number) => {
    let lo = 0, hi = mapS - 1e-4;
    if (taCutS !== null && t >= taCutS) { lo = taCutS; hi = mapS - 1e-4; }
    else if (skipS !== null && taCutS !== null && t < taCutS) {
      if (t >= skipS) { lo = skipS; hi = taCutS - 1e-4; } else { lo = 0; hi = skipS - 1e-4; }
    } else if (taCutS !== null) { lo = 0; hi = taCutS - 1e-4; }
    else if (skipS !== null) {
      if (t >= skipS) { lo = skipS; hi = mapS - 1e-4; } else { lo = 0; hi = skipS - 1e-4; }
    }
    let sx = 0, sz = 0;
    for (let k = -6; k <= 6; k++) { const y = yawAt(progress(Math.min(hi, Math.max(lo, t + k * 0.1)))); sx += Math.sin(y); sz += Math.cos(y); }
    return Math.atan2(sx, sz);
  };
  const yawAt = (u: number) => { const tg = route.getTangentAt(Math.min(0.999, Math.max(0.001, u))); return Math.atan2(tg.x, tg.z); };
  const azimOffRef: { f: (t: number) => number } = { f: () => 0 };   // bound below, once the map shot views are known
  const taCamRaw = (t: number) => {
    const tc = taCutS !== null ? Math.min(taCutS - 1e-4, Math.max(0, t)) : t;
    const g = route.getPointAt(progress(tc));
    const yaw = smoothYaw(tc), hx = Math.sin(yaw), hz = Math.cos(yaw);
    const look = new THREE.Vector3(g.x, 0, g.z);
    const azim = Math.atan2(-hx, -hz) + azimOffRef.f(tc);
    const p = polarCameraPos({ target: [look.x, look.y, look.z], azim, pitchDeg: TRAVEL.ta_pitch, dist: TRAVEL.ta_ground, time: tc, drift: 0.04 });
    return { pos: new THREE.Vector3(p[0], p[1], p[2]), look, azim, yaw };
  };
  const UP_Y = new THREE.Vector3(0, 1, 0);
  /** the riders turn toward the last land shot's lens (set once the camera exists) */
  let riderYaw: number | undefined;
  const plane = (t: number): PlanePose => {
    if (cutS === null || t < cutS) {
      const u = progress(t);
      const a01 = altAt(t);
      const du = 0.01;
      let dyaw = yawAt(Math.min(1, u + du)) - yawAt(Math.max(0, u - du));
      dyaw = Math.atan2(Math.sin(dyaw), Math.cos(dyaw));
      if (twoStep && a01 > 0.5) {
        const c = taCamRaw(t);
        const fwd = c.look.clone().sub(c.pos).normalize();
        const right = new THREE.Vector3().crossVectors(fwd, UP_Y).normalize();
        const camUp = new THREE.Vector3().crossVectors(right, fwd).normalize();
        const fH = 2 * TRAVEL.ta_plane_dist * Math.tan(THREE.MathUtils.degToRad(taFov / 2));
        const pos = c.pos.clone().addScaledVector(fwd, TRAVEL.ta_plane_dist).addScaledVector(camUp, -TRAVEL.ta_lead_frac * fH);
        pos.y += 0.06 * Math.sin(t * 1.7);
        return { stage: "map", pos, yaw: yawAt(u), bank: THREE.MathUtils.clamp(-dyaw * 6, -0.45, 0.45), pitch: 0.04, scale: TRAVEL.plane_map_len, alt01: a01 };
      }
      const p = route.getPointAt(u);
      const alt = planeY(a01);
      const climb = twoStep ? 0 : (altAt(t + 0.1) - altAt(t - 0.1)) / 0.2;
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
    const start = SET_START.clone();
    const pos = start.clone().lerp(landing, s);
    pos.y = k < ktd ? lerp(2.2, 0.25, smootherstep(0, ktd, k)) : 0.25;
    pos.y += 0.04 * Math.sin(t * 1.7) * (1 - k);
    const yaw = Math.atan2(landing.x - start.x, landing.z - start.z);
    return { stage: "set", pos, yaw, bank: 0.12 * (1 - s), pitch: k < ktd ? -0.06 : 0, scale: TRAVEL.plane_set_len, alt01: 0, lookBack: smootherstep(0.55, 0.9, k), lookYaw: riderYaw };
  };
  // ---- set-stage shots (phase 8): one committed move per shot, merged where the move carries on
  const landShots = (spec.land_shots ?? []).filter((x) => x.t1 > mapS).sort((a, b) => a.t0 - b.t0);
  if (landShots.length && !spec.pace) throw new Error("[PAPER_SHOT_SCHEMA] land_shots need spec.pace (travelProbe PACE) — FIX: pass the reference pace with the shots");
  const landPace: Pace = spec.pace ?? { ref_pct_w_s: 0, ratio: [1, 1] };
  const same = (a: ShotSpec, b: ShotSpec) => a.size === b.size && a.move === b.move && (a.anchor ?? "") === (b.anchor ?? "") && (a.tier ?? "") === (b.tier ?? "");
  const landGroups: { t0: number; t1: number; shots: { spec: ShotSpec; t0: number; t1: number }[] }[] = [];
  for (const sh of landShots) {
    const last = landGroups[landGroups.length - 1];
    if (last && same(last.shots[last.shots.length - 1].spec, sh.spec)) { last.shots.push(sh); last.t1 = sh.t1; }
    else landGroups.push({ t0: Math.max(mapS, sh.t0), t1: sh.t1, shots: [sh] });
  }
  const hardCuts = [...new Set([...plainTravelCuts, ...landGroups.slice(1).map((g) => g.t0)])].sort((x, y) => x - y);
  // the vehicle faces along its glide; each shot's view (grammar views) places the lens around that front
  const landYaw = Math.atan2(landing.x - SET_START.x, landing.z - SET_START.z);
  const landFacing = new THREE.Vector3(Math.sin(landYaw), 0, Math.cos(landYaw));
  /** the vehicle as a shot subject: its measured box (STYLE travel set_subject_*, x plane_set_len) */
  const setSubject = (p: PlanePose): SubjectBox => ({
    center: p.pos.clone().add(new THREE.Vector3(0, TRAVEL.set_subject_cy * p.scale, 0)), height: TRAVEL.set_subject_h * p.scale });
  // ---- map shot views (F8, still 2026-12-11: every T-A frame from straight behind the plane): a map shot of the beat
  // sheet that names a view turns the follow lens around the plane by that view (grammar views.deg: 0 = front, 180 =
  // back = the old lens), eased over map_view_ramp_s between shots so the turn is one committed orbit, never a jump
  const mapViews = (spec.land_shots ?? []).filter((x) => x.t0 < mapS && x.spec.view).map((x) => ({ t0: x.t0, t1: Math.min(x.t1, mapS), off: THREE.MathUtils.degToRad(180 - (GRAMMAR.views.deg[x.spec.view!] ?? 180)) * (x.spec.view_side === "right" ? -1 : 1) }));
  const ramp = (TRAVEL as unknown as { map_view_ramp_s?: number }).map_view_ramp_s ?? 1.2;
  const azimOff = (t: number) => {
    let off = 0;
    for (const v of mapViews) {
      const k = Math.min(smootherstep(v.t0 - ramp / 2, v.t0 + ramp / 2, t), 1 - smootherstep(v.t1 - ramp / 2, v.t1 + ramp / 2, t));
      off += k * v.off;
    }
    return off;
  };
  azimOffRef.f = azimOff;
  // ---- camera
  const camera = (t: number): CamPose => {
    const pl = plane(t);
    if (pl.stage === "map") {
      const a01 = altAt(t);
      if (twoStep && a01 > 0.5) {
        const c = taCamRaw(t);
        return { stage: "map", pos: c.pos, look: c.look, fov: taFov, pitchDeg: TRAVEL.ta_pitch, dist: TRAVEL.ta_plane_dist, ground: TRAVEL.ta_ground, azim: c.azim, alt01: a01 };
      }
      const pitchDeg = pitchAt(a01);
      const dist = planeDistAt(a01), ground = distAt(a01) + TRAVEL.alt_low / (2 * Math.sin(THREE.MathUtils.degToRad(pitchDeg)));
      const yaw = smoothYaw(t), hx = Math.sin(yaw), hz = Math.cos(yaw);
      const frameH = 2 * dist * Math.tan(THREE.MathUtils.degToRad(TRAVEL.fov / 2));
      const lead = TRAVEL.lead_frac * frameH;
      const look = new THREE.Vector3(pl.pos.x + hx * lead, pl.pos.y - TRAVEL.alt_low * 0.5, pl.pos.z + hz * lead);
      const azim = Math.atan2(-hx, -hz) + azimOff(t);
      const p = polarCameraPos({ target: [look.x, look.y, look.z], azim, pitchDeg, dist, time: t, drift: 0.04 * dist / TRAVEL.dist_low });
      return { stage: "map", pos: new THREE.Vector3(p[0], p[1], p[2]), look, fov: TRAVEL.fov, pitchDeg, dist, ground, azim, alt01: a01 };
    }
    if (landGroups.length) {
      const g = landGroups.find((x) => t < x.t1) ?? landGroups[landGroups.length - 1];
      const spec = (g.shots.find((x) => t < x.t1) ?? g.shots[g.shots.length - 1]).spec;
      const secs = Math.max(1 / TRAVEL.fps, g.t1 - g.t0);
      const subj = spec.move === "follow" ? setSubject(pl) : setSubject(plane(totalS));
      const L = shotCamera(spec, { ...subj, facing: landFacing }, clamp01((t - g.t0) / secs), secs, TRAVEL.set_fov1, TRAVEL.aspect, landPace);
      const off = L.pos.clone().sub(L.look), dist = off.length();
      const pitchDeg = THREE.MathUtils.radToDeg(Math.asin(THREE.MathUtils.clamp(off.y / dist, -1, 1)));
      return { stage: "set", pos: L.pos, look: L.look, fov: L.fov, pitchDeg, dist, ground: dist, azim: Math.atan2(off.x, off.z), alt01: 0 };
    }
    // set stage: behind-above at 45 deg, descending to eye level (~5 deg) as the plane lands
    const k = clamp01((t - mapS) / Math.max(0.1, landS));
    const e = smootherstep(0, 1, k);
    const pitchDeg = lerp(TRAVEL.set_pitch0, TRAVEL.set_pitch1, e);
    const dist = lerp(TRAVEL.set_dist0, TRAVEL.set_dist1, e);
    const fov = lerp(TRAVEL.fov, TRAVEL.set_fov1, e);
    const hx = Math.sin(pl.yaw), hz = Math.cos(pl.yaw);
    const look = new THREE.Vector3(pl.pos.x + hx * 1.2 * (1 - e), lerp(pl.pos.y * 0.5, 0.75, e), pl.pos.z + hz * 1.2 * (1 - e));
    const azim = Math.atan2(-hx, -hz) + lerp(0, -LAND_ORBIT, e);
    const p = polarCameraPos({ target: [look.x, look.y, look.z], azim, pitchDeg, dist, time: t, drift: 0.03 });
    return { stage: "set", pos: new THREE.Vector3(p[0], p[1], p[2]), look, fov, pitchDeg, dist, ground: dist, azim, alt01: 0 };
  };
  if (landGroups.length) { const c = camera(totalS), p = plane(totalS); riderYaw = Math.atan2(c.pos.x - p.pos.x, c.pos.z - p.pos.z); }
  // ---- mood: origin -> destination over the last 45 % of the flight (light follows the story, user decision)
  const moodIds = { from: spec.mood_from ?? (F.region ? regionById(F.region, m).mood : "tenang_pagi"), to: spec.mood_to ?? dest.mood };
  const mFrom = getMood(moodIds.from);
  const mTo = getMood(moodIds.to);
  const progressTime = (u: number) => { let tt = 0; while (tt < mapS && progress(tt) < u) tt += 1 / TRAVEL.fps; return tt; };
  const markS = (k: number | TravelMark): number => {
    if (typeof k === "number") return k;
    const v = k === "reveal" ? (reveals[0] ? progressTime(reveals[0].u0) : null) : k === "reveal_end" ? (reveals[0] ? progressTime(reveals[0].u1) : null)
      : k === "ta_cut" ? taCutS : k === "skip" ? skipS : k === "cut" ? cutS : null;
    if (v === null || v === undefined) throw new Error(`[PAPER_TRAVEL_MARK] mood key at "${k}", which this flight does not have — FIX: seconds, or a mark this route has (node scripts/qa_paper_journey.mjs --scene <sheet> --marks lists them in seconds; skip exists only on routes long enough to need a montage cut)`);
    return v;
  };
  const moodKeys: MoodKey[] | null = spec.mood_keys?.length
    ? [{ frame: 0, mood: moodIds.from }, ...spec.mood_keys.map((k) => ({ frame: Math.round(markS(k.t) * TRAVEL.fps), mood: k.mood, snap: k.snap })).sort((a, b) => a.frame - b.frame)]
    : null;
  if (moodKeys) moodIds.to = moodKeys[moodKeys.length - 1].mood;
  const mood = (t: number) => moodKeys ? moodAtFrame(moodKeys, t * TRAVEL.fps, TRAVEL.fps) : blendMood(mFrom, mTo, smootherstep(0.55, 0.95, progress(t)));
  // the cloud bank rises through the frame around every declared cut (T-A -> T-B, montage skip, landing)
  const wipe = (t: number) => {
    // episode 1 (opening "studio"): the studio's take-off ended inside a cloud bank, so the flight opens out of it
    if (spec.open_cloud && t < TRAVEL.wipe_half_s) return { on: true, u: THREE.MathUtils.clamp(t / TRAVEL.wipe_half_s, 0, 1) };
    if (!cuts.length) return { on: false, u: 0 };
    const c = cuts.reduce((b, x) => (Math.abs(t - x) < Math.abs(t - b) ? x : b));
    const d = (t - c) / TRAVEL.wipe_half_s;
    return { on: Math.abs(d) <= 1, u: THREE.MathUtils.clamp(d, -1, 1) };
  };
  const corridor: { x: number; z: number }[] = [];
  for (let i = 0; i <= 60; i++) { const p = route.getPointAt(i / 60); corridor.push({ x: p.x, z: p.z }); }
  return {
    spec, fromLL: F.ll, toLL: T.ll, fromRegion: F.region, toRegion: T.region, mapS, landS, totalS, frames, cutS, taCutS, skipS, cuts, hardCuts, route, routeLen, progress,
    altitude01, reveals, ink, setInk, plane, camera, worldT, mood, moodIds, moodKeys, wipe, corridor, landing, cruiseRatio, paceOver,
  };
}

// ---------------------------------------------------------------- mood -> papercraft lens
export type LensOpts = Record<string, number | string | number[]>;
/** The PaperPost lens numbers of a mood (relative to the papercraft LENS_DEFAULTS), so mood stays the one source. */
export function moodToLens(m: PaperMood, dist: number, ground = dist, wipeCover = 0): LensOpts {
  const g = m.grade;
  const isTA = ground > dist * 2.5;
  const hazeBase = isTA ? ground : dist;
  const baseDepthW = isTA ? TRAVEL.ta_depth_weight : 0.8;
  const baseBand = isTA ? 0.58 : 0.26;
  const baseRamp = isTA ? 0.42 : 0.34;
  const baseBlur = isTA ? 5.5 : 14;
  return {
    exposure: 0.82 * g.exposure_mul,
    saturation: 0.95 * g.sat_mul,
    contrast: 1.08 * g.contrast,
    tint: [1.02 + g.tint[0] * 1.5, 0.99 + g.tint[1] * 1.5, 0.97 + g.tint[2] * 1.5],
    haze: m.haze.color,
    hazeAmount: (0.12 + 0.4 * m.haze.density) * (isTA ? TRAVEL.ta_haze_mul : 1) * (1 - wipeCover),
    hazeStart: isTA ? hazeBase * 1.15 : hazeBase * 1.5,
    hazeEnd: isTA ? hazeBase * 2.3 : hazeBase * 4.5,
    depthWeight: lerp(baseDepthW, 0, wipeCover),
    focusBand: lerp(baseBand, 0.95, wipeCover),
    ramp: lerp(baseRamp, 0.45, wipeCover),
    maxBlur: lerp(baseBlur, 1.2, wipeCover),
    ...(isTA ? { falloff: 0, falloffTint: 0 } : {}),
    vignette: (0.05 + 0.3 * g.vignette) * (1 - 0.7 * wipeCover),
    aoRadius: dist * 0.05, aoBias: dist * 0.003,
  };
}

// ---------------------------------------------------------------- the meshes
/** what a character is made of (costume, face, colours) without its size: the tier gate compares it across stages */
const lookOf = (spec: object) => specHash(Object.fromEntries(Object.entries(spec).filter(([k]) => !/height|scale/i.test(k))));
/** Paper plane rig in plane units (length 1, nose +z): folded glider printed with the destination's motif (the benang
 * merah of the three tiers, config/paper_tiers.json plane_motif; no motif = the channel batik), Kirana seated mid-keel,
 * Kancil behind her; Bangau is a separate rig (it flies alongside, its own smooth path). */
export function buildPlaneRig(kit: PaperKit, motif: string | null = null) {
  const root = new THREE.Group();
  root.name = "travel:plane";
  root.userData.vehicle = true;
  const body = new THREE.Group();   // banks / pitches
  root.add(body);
  const T = 0.012;
  const page = motif ? printFace(kit, motif, { tile_m: TIERS.plane_motif.tile_m }) : batikFace(kit, "kawung", TRV.page, 0.18);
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
  kirana.root.userData.cast = { id: "kirana", spec: lookOf(STYLE.cast.kirana) };
  body.add(kirana.root);
  const kancil = createKancil(kit, { ...STYLE.cast.kancil, height: STYLE.cast.kancil_travel_height });
  const ks = (STYLE.cast as unknown as { kancil_travel_seat?: [number, number, number] }).kancil_travel_seat ?? [0, 0.075, -0.2];
  kancil.root.position.set(ks[0], ks[1], ks[2]);
  kancil.root.userData.cast = { id: "kancil", spec: lookOf(STYLE.cast.kancil) };
  body.add(kancil.root);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const pose = (p: PlanePose, worldT: number) => {
    root.position.copy(p.pos);
    root.rotation.set(0, p.yaw, 0);
    root.scale.setScalar(p.scale);
    body.rotation.set(-p.pitch, 0, p.bank);
    // on arrival she turns on the seat toward the camera (it ends ~LAND_ORBIT to the plane's left) and waves
    const lb = p.lookBack ?? 0;
    // land shots: turn toward their lens (the shortest way round); legacy: the descending orbit ends LAND_ORBIT left
    const turn = p.lookYaw === undefined ? null : Math.atan2(Math.sin(p.lookYaw - p.yaw), Math.cos(p.lookYaw - p.yaw));
    kirana.root.rotation.y = turn === null ? -lb * (LAND_ORBIT + 0.9) : lb * turn;
    kirana.pose({ t: worldT, seat: 1, idleDeg: 2, blinkPeriod: 3.2, mouth: lb > 0.5 ? "o" : "smile", armR: 0.9 + 0.25 * Math.sin(worldT * 2) + lb * 1.2 });
    kancil.root.rotation.y = turn === null ? -lb * LAND_ORBIT * 0.6 : lb * turn * KANCIL_TURN;
    kancil.pose({ t: worldT, sit: 1, earFlick: 0.6 });
  };
  return { root, body, kirana, kancil, pose };
}
/** Bangau: an origami crane, body card + two wings (papercraft's birdWing cut) flapping smoothly. */
export function buildBangau(kit: PaperKit) {
  const root = new THREE.Group();
  root.name = "travel:bangau";
  const T = 0.01;
  const TB = 0.036; // folded body hull thickness so bangau:body never reads as a razor sliver in close eye-level shots
  const TF = 0.025; // thicker folded ply for narrow crane silhouettes so edge-on angles never collapse to slivers
  // origami crane, nose +z: a body diamond folded along its back ridge, neck + tail points rising from it, wings
  // hinged at the body sides (C10: the old crane was three loose cards — neck 0.45 ahead, wings 0.2 off the body)
  const vfold = (profile: [number, number][], cant: number, color: string, name: string, at = new THREE.Vector3()) => {
    for (const sx of [-1, 1]) {   // a side-profile card (z, y), doubled and canted about the long axis
      const hinge = new THREE.Group();
      hinge.position.copy(at); hinge.rotation.z = sx * cant;
      const m = kit.extrude(polygon(profile), TF, color);
      m.name = name; m.rotation.y = -Math.PI / 2;
      hinge.add(m); root.add(hinge);
    }
  };
  for (const sx of [-1, 1]) {      // body: two halves of a diamond, ridge on the centre line, sloping down to the sides
    const half = new THREE.Group();
    half.rotation.z = -sx * 0.3;
    const b = kit.extrude(polygon([[0, -0.18], [sx * 0.07, 0], [0, 0.22]]), TB, TRV.bangau_body);
    b.name = "bangau:body"; b.rotation.x = -Math.PI / 2;
    half.add(b); root.add(half);
  }
  vfold([[0.06, 0], [0.16, 0], [0.27, 0.2], [0.33, 0.185], [0.26, 0.235], [0.1, 0.03]], 0.45, TRV.bangau_body, "bangau:neck");
  vfold([[-0.06, 0], [-0.16, 0], [-0.34, 0.15], [-0.3, 0.165]], 0.45, TRV.bangau_body, "bangau:tail");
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

/** The cloud bank that covers a cut: two staggered columns of sunlit Nusantara paper clouds, rows overlapping by half
 * (no gap at any frame point at the cut). Shared by the travel wipes and the episode-1 studio's take-off (paperTale launch). */
export function buildWipeClouds(kit: PaperKit): THREE.Group {
  const clouds = new THREE.Group();
  clouds.name = "travel:clouds";
  for (let i = 0; i < 12; i++) {
    const c = megaMendungCloud(kit, 1, 40 + i, TRV.wipe_clouds);
    c.position.set(i % 2 ? 0.26 : -0.26, (Math.floor(i / 2) - 2.5) * 0.36 + (i % 2) * 0.18 - 0.2, -i * 0.03);
    c.scale.setScalar(1.45 + (i % 3) * 0.15);
    clouds.add(c);
  }
  clouds.traverse((o) => {
    o.castShadow = false;
    const ms = (o as THREE.Mesh).material;
    if (!ms) return;
    // soft daylight paper cloud bounce so stacked wipe curves stay luminous rather than slate-grey in shadow
    const arr = Array.isArray(ms) ? ms : [ms];
    (o as THREE.Mesh).material = arr.map((mat) => {
      const m0 = (mat as THREE.MeshStandardMaterial).clone();
      m0.emissive.copy(m0.color);
      m0.emissiveIntensity = 0.24;
      return m0;
    });
  });
  return clouds;
}
/** Place the bank in camera space for wipe phase u (-1 below the frame .. 0 covering .. 1 above); returns the cover 0..1
 * and the point the lens focus is pulled to. */
export function placeWipeClouds(clouds: THREE.Object3D, cam: THREE.PerspectiveCamera, u: number): { cover: number; at: THREE.Vector3 } {
  const WIPE_D = 1.1;
  const Hf = 2 * WIPE_D * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
  const at = cam.position.clone().addScaledVector(fwd, WIPE_D);
  clouds.position.copy(at).addScaledVector(up, -u * Hf * 1.9);
  clouds.quaternion.copy(cam.quaternion);
  clouds.scale.setScalar(Hf * 0.75);
  return { cover: smootherstep(0.95, 0.42, Math.abs(u)), at };
}

export type TravelWorld = {
  root: THREE.Group;
  /** phase 9 (A5): the in-set title card banner (null = the scene has none); corners = the board's 4 world corners */
  titleCard: { obj: THREE.Group; spec: TitleCardSpec; corners: () => THREE.Vector3[] } | null;
  plan: TravelPlan;
  /** sets everything for frame `frame` and the camera; returns the lens focus point, the mood, the stage, scales & wipe coverage */
  update: (frame: number, cam: THREE.PerspectiveCamera) => { focus: THREE.Vector3; mood: PaperMood; stage: Stage; dist: number; ground: number; wipeCover: number };
  /** the region whose palette dresses the ground under the plane at a frame (null over the sea): tier gate */
  paletteAt: (frame: number) => string | null;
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
  const labels = buildMapLabels(kit, m);
  mapStage.add(tagRole(labels.root, "ground"));
  const relief = buildMapRelief(kit, plan.corridor, 1.0, m);
  mapStage.add(tagRole(relief.root, "dressing"));
  const regionsNear = m.regions.map((r) => r.id);
  // region landmarks (one recipe each); the land itself is the streamed chunk world (giant map, MASTER_PLAN 6.2)
  const scatter = buildScatter(kit, [], 0, plan.ink, plan.totalS, TRAVEL.worldFps, { seed: plan.spec.seed ?? 11, landmarkRegions: regionsNear, landY: map.landY }, m);
  mapStage.add(tagRole(scatter.root, "dressing"));
  const chunks = createChunkWorld(kit, { ink: plan.ink, duration: plan.totalS, stepFps: TRAVEL.worldFps, landY: map.landY, m });
  mapStage.add(tagRole(chunks.root, "dressing"));
  // depth layers of the diorama (phase 5): fg clouds on the camera line, mid clouds (T-A), far clouds + volcano silhouettes, sea archipelago
  const islandPolys = m.islands.map((i) => i.outline.map((ll) => project(ll, m)));
  // the lens at route position u (the camera eases slower than the plane: sample the real poses, nearest u)
  const camSamples = Array.from({ length: Math.max(2, Math.ceil(plan.mapS * TRAVEL.fps)) }, (_, i) => {
    const t = (i / TRAVEL.fps), cp = plan.camera(Math.min(plan.mapS - 1e-3, t));
    const pl = plan.plane(Math.min(plan.mapS - 1e-3, t));
    return { t, u: plan.progress(t), dist: cp.dist, pitchDeg: cp.pitchDeg, alt: pl.pos.y, fov: cp.fov, pos: cp.pos, look: pl.pos.clone(), dir: cp.look.clone().sub(cp.pos), ta: cp.ground > cp.dist * 2.5, high: cp.ground > cp.dist * 2.5 || cp.alt01 > 0.15 };
  });
  const camAtU = (u: number) => camSamples.reduce((b, c) => (Math.abs(c.u - u) < Math.abs(b.u - u) ? c : b));
  const layers = buildMapLayers(kit, plan.corridor, islandPolys, (x, z) => onLand(unproject({ x, z }, m), m), regionById(plan.toRegion, m).palette,
    camAtU, camSamples, [], Math.min(plan.routeLen * 0.4, TRAVEL.tb_len));
  mapStage.add(tagRole(layers.fg, "dressing"), tagRole(layers.far, "dressing"), tagRole(layers.sea, "dressing"), tagRole(layers.midClouds, "dressing"), tagRole(layers.ridge, "dressing"), tagRole(layers.sky, "dressing"));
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
  // ---- phase 9 (A5): the in-set title card, a printed banner on two poles placed from the lens at its middle frame
  const titleCard = plan.spec.title_card ? buildTitleCard(kit, plan, plan.spec.title_card) : null;
  if (titleCard) setStage.add(tagRole(titleCard.obj, "dressing"));
  // the board is read through a clear window: lens -> board sightlines over its window (5 x 3 points on its face);
  // no house, tree or cloud may stand in them (still f567 2026-12-11: rumah gadang + a cloud over the name)
  const cardLines: { pos: THREE.Vector3; look: THREE.Vector3 }[] = [];
  if (titleCard) {
    const [a, b, c, d] = titleCard.corners(), sp = titleCard.spec;
    for (let t = sp.t0 + TITLE_CARD.fold_s; t <= sp.t1 - TITLE_CARD.fold_s; t += 4 / TRAVEL.fps) {
      const cp = plan.camera(t);
      for (let i = 1; i < 6; i++) for (let j = 1; j < 4; j++) cardLines.push({ pos: cp.pos.clone(), look: a.clone().lerp(b, i / 6).lerp(d.clone().lerp(c, i / 6), j / 4) });
    }
  }
  const blocksCard = (o: THREE.Object3D) => {
    if (!cardLines.length) return false;
    const sph = new THREE.Box3().setFromObject(o).getBoundingSphere(new THREE.Sphere());
    return cutsSight(sph.center, sph.radius * 0.8, cardLines);
  };
  for (const d of buildSetDressing(kit, dest.id, dest.palette, views, { from: laneFrom, to: laneTo }, (plan.spec.seed ?? 11) + 17, sight3d)) {
    if (blocksCard(d.obj)) continue;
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
  const rig = buildPlaneRig(kit, destinationMotif(plan.spec.to, plan.toRegion, plan.spec.seed ?? 1, m));
  root.add(tagRole(rig.root, "hero"));
  tagRole(rig.kirana.root, "lead");
  tagRole(rig.kancil.root, "cast");
  const bangau = buildBangau(kit);
  root.add(tagRole(bangau.root, "cast"));
  const clouds = buildWipeClouds(kit);
  root.add(tagRole(clouds, "wipe"));
  const easeOutBack = (p: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

  const update = (frame: number, cam: THREE.PerspectiveCamera) => {
    const t = frame / TRAVEL.fps;
    const wt = plan.worldT(t);
    const pl = plan.plane(t);
    const cp = plan.camera(t);
    const md = plan.mood(t);
    const onMap = pl.stage === "map";
    const isTA = onMap && cp.ground > cp.dist * 2.5;
    mapStage.visible = onMap;
    setStage.visible = !onMap;
    labels.root.visible = isTA;
    layers.midClouds.visible = isTA;
    layers.ridge.visible = onMap && !isTA;
    layers.sky.visible = onMap && !isTA;
    // ships / wave cards are a few pixels from the high T-A lens: dirt flecks on the print (B16); the engraved sea carries T-A
    layers.sea.visible = onMap && !isTA;
    // the printed sea keeps reading as water under every mood's light (B15)
    if (onMap) {
      map.uniforms.uSeaDeep.value.copy(seaUnder(m.sea.deep, md));
      map.uniforms.uSeaShallow.value.copy(seaUnder(m.sea.shallow, md));
      map.uniforms.uEngrave.value.copy(seaUnder(m.sea.engrave, md));
    }
    // camera
    cam.fov = cp.fov;
    cam.near = Math.max(0.05, cp.dist * 0.02);
    cam.far = onMap ? Math.max(800, Math.max(cp.dist, cp.ground) * 6) : 200;
    cam.position.copy(cp.pos);
    cam.lookAt(cp.look);
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    // light: mood key from its az / el, the shadow box centred on the plane (and above pl.pos in high T-A)
    const az = THREE.MathUtils.degToRad(md.key.az_deg), el = THREE.MathUtils.degToRad(Math.max(14, md.key.el_deg));
    const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
    const ext = cp.dist * 1.2;
    const sc = key.shadow.camera;
    sc.left = -ext; sc.right = ext; sc.top = ext; sc.bottom = -ext; sc.near = 0.1; sc.far = cp.dist * 8; sc.updateProjectionMatrix();
    key.target.position.set(pl.pos.x, isTA ? Math.max(0, pl.pos.y - 1) : 0, pl.pos.z);
    key.position.copy(key.target.position).addScaledVector(dir, cp.dist * 3);
    key.target.updateMatrixWorld();
    key.color.set(md.key.color);
    key.intensity = 2.6 * md.key.mul;
    hemi.color.set(md.fill.sky); hemi.groundColor.set(md.fill.ground); hemi.intensity = 0.75 * md.fill.mul;
    // world on twos
    if (onMap) {
      map.setInk(plan.ink, wt);
      scatter.update(wt);
      relief.update(wt);
      layers.update(wt, t);
      chunks.update(cam, wt);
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
      if (titleCard) titleCard.pose(t);
    }
    // riders: smooth
    rig.pose(pl, wt);
    bangau.pose(pl, t);
    const groundY = onMap ? (onLand(unproject({ x: pl.pos.x, z: pl.pos.z }, m), m) ? map.landY : 0.002) + 0.003 : 0.01;
    blob.position.set(pl.pos.x, groundY, pl.pos.z);
    blob.scale.setScalar(pl.scale * (0.55 + 0.25 * pl.alt01));
    (blob.material as THREE.MeshBasicMaterial).opacity = isTA ? 0 : 0.28 * (1 - 0.75 * pl.alt01) * (onMap ? 1 : clamp01((2.8 - pl.pos.y) / 2.6));
    // cloud wipe: the bank rises through the frame in camera space, covering it at the cut (and pulling lens focus onto itself)
    const w = plan.wipe(t);
    const wipeCover = w.on ? smootherstep(0.95, 0.42, Math.abs(w.u)) : 0;
    clouds.visible = w.on;
    const focus = pl.pos.clone();
    if (w.on) {
      const { at: bankAt } = placeWipeClouds(clouds, cam, w.u);
      if (wipeCover > 0) focus.lerp(bankAt, wipeCover);
    }
    return { focus, mood: md, stage: pl.stage, dist: cp.dist, ground: cp.ground, wipeCover };
  };
  return {
    // the land pieces the gates judge: landmarks + every inked chunk piece within half_width of the route
    paletteAt: (frame: number) => {
      const pl = plan.plane(frame / TRAVEL.fps);
      return pl.stage === "set" ? dest.id : regionAt(unproject({ x: pl.pos.x, z: pl.pos.z }, m), m)?.id ?? null;
    },
    root, plan, update, titleCard: titleCard ? { obj: titleCard.obj, spec: titleCard.spec, corners: titleCard.corners } : null, scatter: { pieces: [...scatter.pieces, ...chunks.piecesAlong(plan.corridor, DRESS.map.half_width)] }, setPieces,
    dispose: () => { map.dispose(); labels.dispose(); scatter.dispose(); chunks.dispose(); kit.dispose(); },
  };
}
/** The title card banner: a printed board (text on a canvas texture, skipped headless) on two poles, standing in the
 * set where the lens sees it at the middle of its window (config/paper_journey.json title_card). It folds up from the
 * ground at t0 and back down at t1 (fold_s each). corners() = the board's world corners (the A5 gate projects them). */
function buildTitleCard(kit: PaperKit, plan: TravelPlan, spec: TitleCardSpec) {
  const L = TITLE_CARD, C = (PAL.travel as unknown as { title_card: Record<string, string> }).title_card;
  // where it stands: placed from the lens at one frame of its window, the frame whose placement the lens keeps whole
  // inside the safe frame for the most frames while it is up (a moving lens: the board is not glued to one pose)
  const lim = 1 - 2 * L.safe_margin, cam = new THREE.PerspectiveCamera(TRAVEL.fov, 9 / 16, 0.05, 2000);
  const tUp0 = Math.max(plan.mapS + 1e-3, spec.t0 + L.fold_s), tUp1 = Math.min(plan.totalS - 1e-3, Math.max(tUp0, spec.t1 - L.fold_s));
  const placeAt = (ta: number, ndcY: number = L.center_ndc_y, ndcX = 0) => {
    const cp = plan.camera(ta);
    const fwd = cp.look.clone().sub(cp.pos).normalize();
    const D = cp.look.distanceTo(cp.pos) * L.depth_frac;
    const halfH = D * Math.tan(THREE.MathUtils.degToRad(cp.fov / 2)), halfW = halfH * (9 / 16);
    const w = 2 * halfW * L.width_frac, h = w / L.aspect;
    const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
    const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
    const centre = cp.pos.clone().addScaledVector(fwd, D).addScaledVector(up, ndcY * halfH).addScaledVector(right, ndcX * halfW);
    const yaw = Math.atan2(-fwd.x, -fwd.z), boardY = Math.max(h / 2 + 0.05, centre.y);
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => new THREE.Vector3(sx * w / 2, boardY + sy * h / 2, 0).applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw).add(new THREE.Vector3(centre.x, 0, centre.z)));
    return { centre, yaw, w, h, boardY, corners };
  };
  const frames: number[] = [];
  for (let t = tUp0; t <= tUp1; t += 2 / TRAVEL.fps) frames.push(t);
  const onScreen = (pl: ReturnType<typeof placeAt>) => frames.filter((t) => {
    const cp = plan.camera(t);
    cam.fov = cp.fov; cam.position.copy(cp.pos); cam.lookAt(cp.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    return pl.corners.every((c) => { const v = c.clone().project(cam); return v.z < 1 && Math.abs(v.x) <= lim && Math.abs(v.y) <= lim; });
  }).length;
  // the riders stand IN FRONT of the board: a board whose lower edge sits behind their heads loses its words (still
  // f567 2026-12-11, [PAPER_TITLE_CARD_HIDDEN]); score = frames whole on screen minus frames the riders' box overlaps it
  const behindRiders = (pl: ReturnType<typeof placeAt>) => frames.filter((t) => {
    const cp = plan.camera(t);
    cam.fov = cp.fov; cam.position.copy(cp.pos); cam.lookAt(cp.look); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    const p = plan.plane(t), s = p.scale ?? TRAVEL.plane_set_len;
    const top = p.pos.clone().add(new THREE.Vector3(0, (TRAVEL.set_subject_cy + TRAVEL.set_subject_h / 2) * s, 0)).project(cam);
    const halfX = Math.abs(p.pos.clone().add(new THREE.Vector3(s * 0.5, 0, 0)).project(cam).x - p.pos.clone().project(cam).x) + 0.05;
    const b = pl.corners.map((c) => c.clone().project(cam));
    const bx0 = Math.min(...b.map((v) => v.x)), bx1 = Math.max(...b.map((v) => v.x)), by0 = Math.min(...b.map((v) => v.y));
    return by0 < top.y + 0.04 && bx1 > top.x - halfX && bx0 < top.x + halfX;
  }).length;
  const score = (pl: ReturnType<typeof placeAt>) => onScreen(pl) - 2 * behindRiders(pl);
  let best = placeAt((tUp0 + tUp1) / 2), bestN = score(best);
  for (const ndcY of L.center_ndc_y_options ?? [L.center_ndc_y]) for (const ndcX of L.center_ndc_x_options ?? [0]) for (let i = 0; i <= 8; i++) {
    const cand = placeAt(tUp0 + ((tUp1 - tUp0) * i) / 8, ndcY, ndcX), n = score(cand);
    if (n > bestN) { best = cand; bestN = n; }
  }
  const { centre, w, h } = best;
  const fwd = new THREE.Vector3(-Math.sin(best.yaw), 0, -Math.cos(best.yaw));
  const obj = new THREE.Group();
  obj.name = "travel:title_card";
  const base = new THREE.Group();          // pivot on the ground under the board: the fold-up hinge
  base.position.set(centre.x, 0, centre.z);
  base.rotation.order = "YXZ";              // the fold (x) happens in the board's own frame, then the yaw to the lens
  base.rotation.y = Math.atan2(-fwd.x, -fwd.z);
  obj.add(base);
  const boardY = Math.max(h / 2 + 0.05, centre.y);
  // the board: printed front (canvas text), paper back, a dark folded edge
  const cv = document.createElement("canvas");
  cv.width = 2048;
  cv.height = Math.round(2048 / L.aspect);
  const ctx = isHeadlessPaperGeom() ? null : cv.getContext("2d");
  if (ctx) {
    ctx.fillStyle = C.board; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = C.border; ctx.lineWidth = 22; ctx.strokeRect(34, 34, cv.width - 68, cv.height - 68);
    ctx.lineWidth = 6; ctx.strokeRect(70, 70, cv.width - 140, cv.height - 140);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const big = Math.min(260, Math.floor((cv.width - 260) / Math.max(6, spec.text.length * 0.56)));
    ctx.fillStyle = C.ink; ctx.font = `700 ${big}px Georgia, "Times New Roman", serif`;
    ctx.fillText(spec.text, cv.width / 2, cv.height * (spec.sub ? 0.43 : 0.52));
    if (spec.sub) { ctx.fillStyle = C.accent; ctx.font = `italic 600 ${Math.round(big * 0.42)}px Georgia, "Times New Roman", serif`; ctx.fillText(spec.sub, cv.width / 2, cv.height * 0.74); }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const front = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 });
  const board = new THREE.Mesh(new THREE.BoxGeometry(w, h, Math.max(0.01, w * 0.012)), [kit.edge(), kit.edge(), kit.edge(), kit.edge(), front, kit.face(C.board)]);
  board.position.set(0, boardY, 0);
  board.castShadow = true;
  base.add(board);
  const poleR = Math.max(0.015, w * 0.012);
  for (const sx of [-1, 1]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(poleR, poleR, boardY + h / 2, 8), kit.face(C.pole));
    pole.position.set(sx * (w / 2 - poleR * 2), (boardY + h / 2) / 2, -Math.max(0.01, w * 0.012));
    pole.castShadow = true;
    base.add(pole);
  }
  const fold = (t: number) => {
    const up01 = clamp01((t - spec.t0) / L.fold_s), down01 = clamp01((t - spec.t1 + L.fold_s) / L.fold_s);
    return Math.min(smootherstep(0, 1, up01), 1 - smootherstep(0, 1, down01));
  };
  const pose = (t: number) => {
    const k = fold(t);
    obj.visible = k > 1e-3;
    base.rotation.x = -(1 - k) * Math.PI / 2;  // lies flat on the ground, folds up toward the lens
  };
  pose(0);
  const corners = () => {
    obj.updateMatrixWorld(true);
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy]) => board.localToWorld(new THREE.Vector3(sx * w / 2, sy * h / 2, 0)));
  };
  return { obj, spec, pose, corners };
}

/** Region of a map point (re-export for the gate). */
export { regionAt };
