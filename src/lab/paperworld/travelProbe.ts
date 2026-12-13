// T0 probe of the paper TRAVEL layer (no WebGL): builds the REAL plan + meshes (src/core/paperTravel.ts) in Node and
// checks what the renderer will play. Bundled and run by scripts/qa_paper_travel.mjs (also --self-test, --record).
import * as THREE from "three";
import { bakeByMaterial } from "../../core/paperRecipe";
import { checkContinuity } from "../../core/paperCraftMotion";
import {
  type LonLat, type PaperMapDoc, type ScatterPiece, INK_FULL, PAPER_MAP, SEA_LANDMARKS, footprintInk, onLand, pinById, project, regionAt, resolvePlace,
  mapPageHalf, riseProgress, unproject,
} from "../../core/paperMap";
import { DRESS } from "../../core/paperDressing";
import { type RoofMixDoc, type SeaLight, litHueDeg, roofMixOf, seaUnder } from "../../core/paperMap";
import { getMood } from "../../core/paperMood";
import { type TravelPlan, TITLE_CARD, TRAVEL, buildPlaneRig, createTravelWorld, moodToLens } from "../../core/paperTravel";
import { createPaperKit, resolvePaperLook } from "../../core/paperWorld";
import { type FrameStats, type PaperRole, type ProbeIssue, type SceneBands, checkRigs, checkShotFrames, checkShotSizes, cloudOf, countSpecks, markCloud, probeFrame, roleOf, tagRole } from "../../core/paperFrameProbe";
import { type TravelCueSheet, buildTravelCues, checkTravelCues } from "../../core/paperTravelSound";
import { type TierIssue, type TierThreads, type TierTimeline, checkSceneTiers, checkTierContinuity, checkTierTransitions, measureTierThreads, tierSelfTest, tierTimeline } from "../../core/paperTiers";
import { type TravelScene, type WorldState, PACE, TRAVEL_SCENE, TRAVEL_WORLD_STATE, worldStateFor, travelFixturePlan, travelProbes } from "./TravelLab";
import { type BeatIssue, type BoardFrame, type Expanded, beatsSelfTest, checkBeats, expandBeats } from "../../core/paperBeats";
import { type Lens, type ShotIssue, type ShotMeasure, type SubjectBox, GRAMMAR, checkShot, measureShot, shotSelfTest } from "../../core/paperShot";
import { type JourneyScene, checkJourney, journeySelfTest, journeyShape, planJourney } from "../../core/paperJourney";
import sceneJourney from "./scene_journey.json";
import QUALITY from "../../../config/paper_quality.json";
import REF_BENCH from "../../../docs/style_lab/paperworld/travel/ref_bench_odyssey.json";

export const JOURNEY_SCENE = sceneJourney as unknown as JourneyScene;
export { journeySelfTest, journeyShape, planJourney };
/** last measured screen speed of the travel camera (diagnostic, %w/s) */
export const SPEED: { low_p50?: number; low_max?: number } = {};
/** pieces of the last fixture run: all, folding up during the travel, standing from the start */
export const INK: { total?: number; rising?: number; standing?: number } = {};
/** the fixture's three-tier timeline and the threads measured on it (phase 5b; printed by qa_paper_travel.mjs) */
export const TIER: { timeline?: TierTimeline; threads?: TierThreads } = {};
const tierIssue = (i: TierIssue): Issue => ({ code: i.code, frame: i.frame, msg: `${i.msg} (findings ${i.finding.join(", ")})` });
/** [PAPER_TIER_HARD_CUT] + [PAPER_TIER_CONTINUITY] of a plan on its built world (MASTER_PLAN 6.1) */
export function checkTiers(plan: TravelPlan, world: ReturnType<typeof createTravelWorld>): Issue[] {
  const tl = tierTimeline(plan, undefined, TRAVEL.fps);
  const th = measureTierThreads(world, plan, tl);
  TIER.timeline = tl; TIER.threads = th;
  return [...checkTierTransitions(tl), ...checkTierContinuity(tl, th)].map(tierIssue);
}
export { travelProbes };

// ---------------------------------------------------------------- phase 8: beat sheet + shot grammar on the real lens
const Q = QUALITY as unknown as { scene: SceneBands & { shot_size_edges: [number, number]; shot_size_classes_min: number }; story: { arc_roles: string[] }; clip: Record<string, { min_ratio?: number; max_ratio?: number }> };
const BENCH = REF_BENCH as unknown as { mean_shot_s?: number };
export { PACE };
export const BEAT_BANDS = { roles: Q.story.arc_roles, edges: Q.scene.shot_size_edges, classesMin: Q.scene.shot_size_classes_min, refMeanShot: BENCH.mean_shot_s };
/** the fixture's expanded beat sheet, per-shot lens measures and board frames (phase 8; printed by qa_paper_travel.mjs) */
export const SHOTS: { expanded?: Expanded; measures?: ShotMeasure[]; board?: BoardFrame[] } = {};
const beatIssue = (i: BeatIssue | ShotIssue, frame?: number): Issue => ({ code: i.code, frame, msg: `${i.msg} (findings ${i.finding.join(", ")})` });
/** The scene's story view: from the beat sheet when there is one (checkStory reads it). */
export function storyOf(scene: TravelScene): { shots: { id: number | string; beat?: { event?: string } }[]; arc?: { role: string }[]; title_card?: unknown } {
  if (!scene.beats) return scene as unknown as { shots: { id: number | string }[] };
  const ex = expandBeats({ beats: scene.beats }, TRAVEL.fps);
  return { ...ex.story, title_card: scene.title_card };
}
/** The lens and the subject (the vehicle with its riders) at every frame of [f0, f1). */
function lensPath(world: ReturnType<typeof createTravelWorld>, f0: number, f1: number): { lenses: Lens[]; subjects: (SubjectBox | null)[] } {
  const cam = new THREE.PerspectiveCamera(TRAVEL.fov, ASPECT, 0.1, 2000);
  let veh: THREE.Object3D | null = null;
  world.root.traverse((o) => { if (o.userData.vehicle) veh = o; });
  const lenses: Lens[] = [], subjects: (SubjectBox | null)[] = [];
  const dir = new THREE.Vector3();
  for (let f = f0; f < f1; f++) {
    const u = world.update(f, cam);
    cam.updateMatrixWorld();
    cam.getWorldDirection(dir);
    lenses.push({ pos: cam.position.clone(), look: cam.position.clone().addScaledVector(dir, Math.max(1e-3, cam.position.distanceTo(u.focus))), fov: cam.fov });
    const v = veh as THREE.Object3D | null;
    if (v && v.visible) { const b = new THREE.Box3().setFromObject(v); subjects.push({ center: b.getCenter(new THREE.Vector3()), height: b.getSize(new THREE.Vector3()).y }); }
    else subjects.push(null);
  }
  return { lenses, subjects };
}
/** [PAPER_BEAT_SCHEMA] [PAPER_ARC_ORDER] [PAPER_SHOT_*] [PAPER_COMPOSITION_*] [PAPER_GIANT_NOT_LOW] [PAPER_TRANSITION_*]:
 * the beat sheet's data rules, then every shot's declared grammar against the lens the plan really flies. */
export function checkBeatShots(scene: TravelScene, plan: TravelPlan, world: ReturnType<typeof createTravelWorld>): Issue[] {
  if (!scene.beats) return [{ code: "PAPER_BEAT_SCHEMA", msg: "the scene has no beat sheet — FIX: beats[] = { id, role, event, shots[] } (src/core/paperBeats.ts) (findings A1, A2)" }];
  const sheet = { beats: scene.beats };
  // the arc's missing roles are reported once, by checkStory (PAPER_NO_ARC); the rest of the sheet's rules here
  const out: Issue[] = checkBeats(sheet, TRAVEL.fps, BEAT_BANDS).filter((i) => i.code !== "PAPER_NO_ARC").map((i) => beatIssue(i));
  const ex = expandBeats(sheet, TRAVEL.fps);
  if (ex.frames !== plan.frames) out.push({ code: "PAPER_BEAT_SCHEMA", msg: `the beat sheet covers ${ex.frames} frame(s), the flight ${plan.frames} — FIX: shot windows t over the whole flight (findings K3)` });
  // a shot must not straddle a cut of the plan (a cut inside a shot is an undeclared transition)
  for (const c of plan.cuts) {
    const f = Math.round(c * TRAVEL.fps);
    const s = ex.shots.find((x) => x.f0 < f && x.f1 > f);
    if (s) out.push({ code: "PAPER_TRANSITION_MISSING", frame: f, msg: `the plan cuts at f${f} inside shot ${s.id} (f${s.f0}-${s.f1}) — FIX: start a shot at the cut with its transition (findings G3)` });
  }
  // a plain cut of the set stage must sit on a shot boundary whose transition is a cut (never inside a shot)
  for (const c of plan.hardCuts ?? []) {
    const f = Math.round(c * TRAVEL.fps);
    const s = ex.shots.find((x) => x.f0 === f);
    const kind = s?.transition ? GRAMMAR.transitions[s.transition]?.kind : undefined;
    if (!s || kind !== "cut") out.push({ code: "PAPER_TRANSITION_MISSING", frame: f, msg: `the set stage cuts at f${f} ${s ? `into shot ${s.id} declared "${s.transition ?? "none"}"` : "inside a shot"} — FIX: transition "cut" on the shot that starts there, or keep size / move / anchor so the move carries on (findings G3)` });
  }
  const measures: ShotMeasure[] = [];
  for (const s of ex.shots) {
    const p = lensPath(world, s.f0, Math.min(s.f1, plan.frames));
    const m = measureShot(s.id, p.lenses, p.subjects, TRAVEL.fps, ASPECT, GRAMMAR.beats.board_key);
    measures.push(m);
    // a landscape shot (the place is the subject) has no subject rules; its move still counts
    const spec = s.subject === "landscape" ? { ...s, anchor: undefined } : s;
    out.push(...checkShot(spec, s.subject === "landscape" ? { ...m, at: null, subjectH: null, lookUpDeg: null } : m, PACE).map((i) => beatIssue(i, s.f0)));
  }
  // board: one still per beat at its hero shot's key moment, moved off a wipe
  const board = ex.board.map((b) => {
    let f = b.frame;
    for (let d = 0; d < 60 && plan.wipe(f / TRAVEL.fps).on; d++) f += f < plan.frames / 2 ? 1 : -1;
    return { ...b, frame: f };
  });
  SHOTS.expanded = ex; SHOTS.measures = measures; SHOTS.board = board;
  return out;
}
export type Issue = { code: string; msg: string; frame?: number };
const ASPECT = 1080 / 1920;
const near = (a: LonLat, b: LonLat, tol = 0.05) => Math.hypot(a[0] - b[0], a[1] - b[1]) <= tol;

/** Scene-level rules: pins exist, the flight starts where the channel stopped, far place changes travel. */
export function checkScene(scene: TravelScene, ws: WorldState, m: PaperMapDoc = PAPER_MAP): Issue[] {
  const out: Issue[] = [];
  const tryPlace = (p: string | LonLat, where: string) => {
    if (p === "@world_state") return ws.last_pos;
    try { return resolvePlace(p as string | LonLat, m).ll; } catch (e) { out.push({ code: "PAPER_TRAVEL_UNKNOWN_PIN", msg: `${where}: ${(e as Error).message}` }); return null; }
  };
  for (const ll of [ws.last_pos]) if (!Array.isArray(ll) || ll.length !== 2) out.push({ code: "PAPER_TRAVEL_START_MISMATCH", msg: "world state last_pos must be [lon, lat]" });
  const from = tryPlace(scene.travel.from, "travel.from");
  tryPlace(scene.travel.to, "travel.to");
  if (from && !near(from, ws.last_pos)) out.push({ code: "PAPER_TRAVEL_START_MISMATCH", msg: `the opening flight starts at [${from}] but the channel stopped at [${ws.last_pos}] — FIX: from "@world_state" (each episode continues the last flight, user decision 2026-12-06)` });
  // far / different-world place changes must travel: consecutive shots in different regions (or > 1.5 deg apart)
  let prev: { place: LonLat; region: string | null; kind: string } | null = null;
  for (const s of scene.shots) {
    const placeLL = s.kind === "travel" ? (s.to ? tryPlace(s.to, `shot ${s.id}.to`) : null) : s.place === "map" ? null : tryPlace(s.place, `shot ${s.id}.place`);
    if (s.kind === "travel" && s.from) tryPlace(s.from, `shot ${s.id}.from`);
    if (!placeLL) { prev = null; continue; }
    const region = regionAt(placeLL, m)?.id ?? null;
    if (prev && s.kind !== "travel" && s.kind !== "land" && prev.kind !== "travel") {
      const far = Math.hypot(placeLL[0] - prev.place[0], placeLL[1] - prev.place[1]) > 1.5 || region !== prev.region;
      if (far) out.push({ code: "PAPER_TRAVEL_MISSING", msg: `shot ${s.id} jumps to ${s.place} (${region}) from ${prev.region} without a travel shot — FIX: insert { kind: "travel" } + { kind: "land", transition: "land" } (every far / different-world move travels, user decision 2026-12-06)` });
    }
    prev = { place: placeLL, region, kind: s.kind };
  }
  return out;
}

/** Plan-level motion rules: no camera / plane teleport inside a shot, smooth riders, world on twos. */
export function checkMotion(plan: TravelPlan): Issue[] {
  const out: Issue[] = [];
  const cuts = [...plan.cuts, ...(plan.hardCuts ?? [])];   // a plain cut between set shots may jump too
  // teleports are judged on SCREEN, per layer the viewer sees (phase 5a: at cruise the lens rides 100+ units up with
  // the plane, a world-unit or camera-travel limit would call a locked-on climb a jump):
  //   subject  the plane's motion RELATIVE to the lens, as a fraction of the frame height at the plane's distance
  //   page     the median screen step of page points (3 x 3 grid on y = 0), lens at t then t + 1 frame
  //   zoom     the change of the lens -> page distance (ln), i.e. how fast the map grows / shrinks
  // Angles go through papercraft checkContinuity as they are.
  const frameH = (dist: number, fov = TRAVEL.fov) => 2 * dist * Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const MAX_STEP = 0.06, MAX_DIST_STEP = 0.04;
  const c0 = new THREE.PerspectiveCamera(TRAVEL.fov, ASPECT, 0.01, 1e5), c1 = c0.clone();
  const place = (c: THREE.PerspectiveCamera, pose: ReturnType<typeof plan.camera>) => { c.fov = pose.fov; c.position.copy(pose.pos); c.lookAt(pose.look); c.updateProjectionMatrix(); c.updateMatrixWorld(); };
  const rayJ = new THREE.Raycaster(), pageJ = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hitJ = new THREE.Vector3();
  const pageStep = (a: ReturnType<typeof plan.camera>, b: ReturnType<typeof plan.camera>) => {
    place(c0, a); place(c1, b);
    const d: number[] = [];
    for (const ny of [-0.7, 0, 0.7]) for (const nx of [-0.7, 0, 0.7]) {
      rayJ.setFromCamera(new THREE.Vector2(nx, ny), c0);
      if (!rayJ.ray.intersectPlane(pageJ, hitJ)) continue;
      const q = hitJ.clone().project(c1);
      d.push(Math.hypot((q.x - nx) * ASPECT, q.y - ny) / 2);   // in frame heights
    }
    d.sort((x, y) => x - y);
    return d.length ? d[Math.floor(d.length / 2)] : 0;
  };
  let jumps = 0;
  for (let f = 0; f + 1 < plan.frames && jumps < 5; f++) {
    const t0 = f / TRAVEL.fps, t1 = (f + 1) / TRAVEL.fps;
    if (cuts.some((c) => t0 < c && t1 >= c)) continue;
    const a = plan.camera(t0), b = plan.camera(t1);
    const H = frameH(Math.min(a.dist, b.dist), Math.min(a.fov, b.fov));
    const pa = plan.plane(t0), pb = plan.plane(t1);
    const rel = pb.pos.clone().sub(pa.pos).sub(b.pos.clone().sub(a.pos));
    const dp = rel.length() / H, dg = a.stage === "map" && b.stage === "map" ? pageStep(a, b) : a.pos.distanceTo(b.pos) / H;
    const dd = Math.abs(Math.log(b.ground / a.ground));
    if (dp > MAX_STEP || dg > MAX_STEP || dd > MAX_DIST_STEP) {
      jumps++;
      out.push({ code: "PAPER_CAMERA_JUMP", frame: f, msg: `frame ${f}->${f + 1}: page moves ${(dg * 100).toFixed(1)} %, plane ${(dp * 100).toFixed(1)} % of the frame height (relative to the lens), zoom ${(dd * 100).toFixed(1)} % (max ${MAX_STEP * 100} / ${MAX_DIST_STEP * 100} % per frame, not a declared cut) — FIX: one committed move per shot (TRAVEL.zoom_ln_per_s for the climb); cut only behind the cloud wipe` });
    }
  }
  if (plan.paceOver > 1.05) out.push({ code: "PAPER_TRAVEL_TOO_LONG", msg: `the route is ${plan.paceOver.toFixed(2)} x what the reference pace covers in ${plan.mapS} s (the climb is zoom-rate limited: TRAVEL.zoom_ln_per_s) — FIX: a longer travel duration_s, or split the journey behind a cloud bank (declared cut)` });
  const ang = checkContinuity((t: number) => { const c = plan.camera(t); const p = plan.plane(t); return { azim: c.azim, pitchDeg: c.pitchDeg, yaw: p.yaw }; },
    { duration: plan.totalS - 1 / TRAVEL.fps, fps: TRAVEL.fps, cuts, maxAngleStep: 0.12, maxPitchStep: 1.5 } as never);
  for (const j of ang.issues.slice(0, 5)) out.push({ code: "PAPER_CAMERA_JUMP", frame: Math.round(j.t * TRAVEL.fps), msg: `${j.field} snaps ${j.delta} in one frame at ${j.t} s` });
  // cadence: the world clock holds on frame pairs (twos); the plane + camera change every frame while gliding
  let stuck = 0, offTwos = 0;
  for (let f = 0; f + 1 < plan.frames; f++) {
    const t0 = f / TRAVEL.fps, t1 = (f + 1) / TRAVEL.fps;
    if (f % 2 === 0 && Math.abs(plan.worldT(t0) - plan.worldT(t1)) > 1e-9) offTwos++;
    const moving = plan.progress(t1) - plan.progress(t0) > 1e-5 || (plan.cutS !== null && t0 >= plan.cutS);
    if (moving && plan.camera(t0).pos.distanceTo(plan.camera(t1).pos) < 1e-7) stuck++;
  }
  // screen speed of the GROUND in the low map flight, % of the frame WIDTH per second ([PAPER_CAMERA_SPEED] in
  // runQuality). Measured like the reference's optical flow (video_bench, 18.7 %w/s): ground points seen in the frame
  // (a 3 x 3 grid over the lower two thirds, where the map fills the frame) are found on the sea plane y = 0 with the
  // camera at t, projected again with the camera at t + 1 frame (translation AND rotation count); median. (M3: the old
  // probe divided the camera's own travel by the frame width at the SUBJECT distance: 43 %w/s vs 4.2 in the clip.)
  {
    const sp: number[] = [];
    const cam0 = new THREE.PerspectiveCamera(TRAVEL.fov, ASPECT, 0.01, 1000), cam1 = cam0.clone();
    const setCam = (c: THREE.PerspectiveCamera, pose: ReturnType<typeof plan.camera>) => { c.fov = pose.fov; c.position.copy(pose.pos); c.lookAt(pose.look); c.updateProjectionMatrix(); c.updateMatrixWorld(); };
    const ray = new THREE.Raycaster(), sea = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), hit = new THREE.Vector3();
    for (let f = 0; f + 1 < plan.frames; f++) {
      const t0 = f / TRAVEL.fps, a = plan.camera(t0), b = plan.camera(t0 + 1 / TRAVEL.fps);
      if (a.stage !== "map" || a.alt01 > 0.05 || plan.progress(t0) < 0.03 || plan.progress(t0) > 0.97) continue;
      setCam(cam0, a); setCam(cam1, b);
      const d: number[] = [];
      for (const ny of [-0.7, -0.35, 0]) for (const nx of [-0.6, 0, 0.6]) {
        ray.setFromCamera(new THREE.Vector2(nx, ny), cam0);
        if (!ray.ray.intersectPlane(sea, hit)) continue;
        const q = hit.clone().project(cam1);
        d.push(Math.hypot((q.x - nx) / 2, ((q.y - ny) / 2) / ASPECT));   // in frame widths (y scaled by H / W)
      }
      if (d.length) { d.sort((x, y) => x - y); sp.push(d[Math.floor(d.length / 2)] * TRAVEL.fps * 100); }
    }
    sp.sort((x, y) => x - y);
    if (sp.length) { SPEED.low_p50 = +sp[Math.floor(sp.length / 2)].toFixed(1); SPEED.low_max = +sp[sp.length - 1].toFixed(1); }
  }
  if (offTwos) out.push({ code: "PAPER_MOTION_CADENCE", msg: `world clock changes inside ${offTwos} frame pairs — FIX: world life (ink, waves, pop-ups, cast idle) on twos: stepped(t, ${TRAVEL.worldFps})` });
  if (stuck > 2) out.push({ code: "PAPER_MOTION_CADENCE", msg: `camera holds on ${stuck} frames while the plane flies — FIX: the travel camera + plane are smooth (every frame, user decision 1 = A)` });
  if (plan.reveals.length > TRAVEL.max_reveals) out.push({ code: "PAPER_TRAVEL_REVEALS", msg: `${plan.reveals.length} high reveals (max ${TRAVEL.max_reveals}: low flight with 1-2 high reveals)` });
  return out;
}

/** Ink-in rule: a piece never stands before the ground under its whole footprint is fully inked. Ink only grows, so
 * the first rise frame is the one to check. */
export function checkInk(plan: TravelPlan, pieces: ScatterPiece[], setPieces: ScatterPiece[], m: PaperMapDoc = PAPER_MAP): Issue[] {
  const out: Issue[] = [];
  const check = (p: ScatterPiece, st: typeof plan.ink, label: string) => {
    if (!Number.isFinite(p.riseT0)) return;
    const t = p.riseT0;
    if (riseProgress(p, t - 1 / TRAVEL.worldFps, TRAVEL.worldFps) > 0) return; // stands from the start: visited ground
    let probe = { x: p.x, z: p.z, r: p.r };
    if (SEA_LANDMARKS.includes(p.kind as never)) { const r = regionAt(unproject(p, m), m); const c = r ? project(r.centre, m) : p; probe = { x: c.x, z: c.z, r: 0 }; }
    const v = footprintInk(st, probe, t);
    if (v < INK_FULL) out.push({ code: "PAPER_INK_RISE_EARLY", frame: Math.round(t * TRAVEL.fps), msg: `${label} ${p.kind} at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) folds up at ${t.toFixed(2)} s on ground only ${(v * 100).toFixed(0)} % inked — FIX: pieces rise on fully inked cells only (papercraft worlds.md)` });
  };
  for (const p of pieces) check(p, plan.ink, "map");
  for (const p of setPieces) check(p, plan.setInk, "set");
  return out;
}

export type WipeFocusSample = { frame: number; focusDist: number; wipeDist: number; wipeCover: number };
export function checkTravelOptics(plan: TravelPlan, keyLights?: { frame: number; keyY: number; planeY: number; night: boolean }[], lensAt: typeof moodToLens = moodToLens, wipes?: WipeFocusSample[]): Issue[] {
  const out: Issue[] = [];
  for (let f = 0; f < plan.frames; f += 6) {
    const t = f / TRAVEL.fps, cp = plan.camera(t), md = plan.mood(t);
    if (cp.stage === "map" && cp.ground > cp.dist * 2.5) {
      const lens = lensAt(md, cp.dist, cp.ground, 0);
      if (Number(lens.hazeStart ?? 0) < cp.ground || Number(lens.depthWeight ?? 1) > 0.05) {
        out.push({ code: "PAPER_TRAVEL_HAZE_SCALE", frame: f, msg: `T-A lens hazeStart ${lens.hazeStart} < ground ${cp.ground} or depthWeight ${lens.depthWeight} > 0 — FIX: pass ground distance to moodToLens & set ta_depth_weight = 0` });
        break;
      }
    }
  }
  for (const k of keyLights ?? []) {
    if (!k.night && k.keyY <= k.planeY) {
      out.push({ code: "PAPER_LIGHT_UNDERNEATH", frame: k.frame, msg: `f${k.frame}: key light y ${k.keyY.toFixed(1)} <= plane y ${k.planeY.toFixed(1)} (lighting plane from below) — FIX: aim directional key above pl.pos when flying high` });
      break;
    }
  }
  for (const w of wipes ?? []) {
    const t = w.frame / TRAVEL.fps, cp = plan.camera(t), md = plan.mood(t);
    const lens = lensAt(md, cp.dist, cp.ground, w.wipeCover);
    if (Math.abs(w.focusDist - w.wipeDist) > 1.5 && Number(lens.maxBlur ?? 14) > 3) {
      out.push({ code: "PAPER_WIPE_BLURRED", frame: w.frame, msg: `f${w.frame}: cloud wipe focus at ${w.focusDist.toFixed(2)} m vs cloud bank at ${w.wipeDist.toFixed(2)} m with maxBlur ${Number(lens.maxBlur ?? 14).toFixed(1)} (miss-focus blurry clouds) — FIX: focus & tighten maxBlur onto the wipe bank when covering frame` });
      break;
    }
  }
  return out;
}
/** Frame rules on the built rig: subject size, cropping, void (map: no horizon; set: ground or backdrop), the cut
 * hidden behind the cloud bank. Samples every `every` frames + the named probes. */
export function checkFrames(plan: TravelPlan, every = 6): { issues: Issue[]; rows: Record<string, unknown>[] } {
  const look = resolvePaperLook();
  const world = createTravelWorld(look, plan);
  const kit = createPaperKit(look);
  const rig = buildPlaneRig(kit);   // a second rig for a clean bbox (the world rig shares the same pose maths)
  const cam = new THREE.PerspectiveCamera(TRAVEL.fov, ASPECT, 0.1, 2000);
  const issues: Issue[] = [];
  const rows: Record<string, unknown>[] = [];
  const keyLogs: { frame: number; keyY: number; planeY: number; night: boolean }[] = [];
  const wipeLogs: WipeFocusSample[] = [];
  const keyLight = world.root.children.find((c) => (c as THREE.DirectionalLight).isDirectionalLight) as THREE.DirectionalLight | undefined;
  const v = new THREE.Vector3();
  const frames = new Set<number>();
  for (let f = 0; f < plan.frames; f += every) frames.add(f);
  for (const cutS of plan.cuts) { const cf = Math.round(cutS * TRAVEL.fps); frames.add(Math.max(0, cf - 1)); frames.add(cf); }
  for (const p of travelProbes(plan)) frames.add(p.frame);
  const named = new Map(travelProbes(plan).map((p) => [p.frame, p.probe]));
  const sizeBad: number[] = [], cropBad: number[] = [], voidBad: number[] = [];
  const page = mapPageHalf();   // the printed sheet's real size (a literal 140 x 90 went stale with the giant map, phase 5a)
  for (const f of [...frames].sort((a, b) => a - b)) {
    const u = world.update(f, cam);
    const t = f / TRAVEL.fps;
    const wi = plan.wipe(t);
    if (wi.on && Math.abs(wi.u) <= 0.35) wipeLogs.push({ frame: f, focusDist: u.focus.distanceTo(cam.position), wipeDist: 1.1, wipeCover: u.wipeCover });
    const pl = plan.plane(t);
    rig.pose(pl, plan.worldT(t));
    rig.root.updateMatrixWorld(true);
    // the real silhouette: project the rig's vertices (an axis-aligned box of a banked plane over-reads ~2x)
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9;
    rig.root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const pos = mesh.geometry.getAttribute("position");
      const step = Math.max(1, Math.floor(pos.count / 64));
      for (let i = 0; i < pos.count; i += step) {
        v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).project(cam);
        x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y);
      }
    });
    const h = (y1 - y0) / 2;
    const travelling = pl.stage === "map" && plan.progress(t) > 0.02 && plan.progress(t) < 0.98;
    const low = pl.alt01 < 0.05 && plan.camera(t).alt01 < 0.05;   // a low shot = plane AND lens low (the lens eases slower)
    if (travelling && low && (h < TRAVEL.subject_band[0] || h > TRAVEL.subject_band[1])) sizeBad.push(f);
    if (travelling && !low && h < 0.02) sizeBad.push(f);
    if (pl.stage === "map" && (x0 < -0.97 || x1 > 0.97 || y0 < -0.97 || y1 > 0.97)) cropBad.push(f);
    // void: the 4 frustum corners must land on the printed page (map) or on ground / backdrop (set)
    let voidHit = 0;
    for (const [nx, ny] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) {
      const d = new THREE.Vector3(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
      if (pl.stage === "map") {
        if (d.y > -0.02) { voidHit++; continue; }
        const s = -cam.position.y / d.y;
        const hx = cam.position.x + d.x * s, hz = cam.position.z + d.z * s;
        if (Math.abs(hx) > page.x || Math.abs(hz) > page.z) voidHit++;
      } else {
        // ground disc r 70 or the backdrop cylinder r 45, y 0..39.5
        if (d.y < -1e-3) { const s = -cam.position.y / d.y; if (Math.hypot(cam.position.x + d.x * s, cam.position.z + d.z * s) <= 70) continue; }
        const a = d.x * d.x + d.z * d.z, b = 2 * (cam.position.x * d.x + cam.position.z * d.z), c = cam.position.x ** 2 + cam.position.z ** 2 - 45 * 45;
        const disc = b * b - 4 * a * c;
        if (disc < 0) { voidHit++; continue; }
        const s = (-b + Math.sqrt(disc)) / (2 * a);
        const y = cam.position.y + d.y * s;
        if (y < -0.5 || y > 39.5) voidHit++;
      }
    }
    if (voidHit) voidBad.push(f);
    if (keyLight) keyLogs.push({ frame: f, keyY: keyLight.position.y, planeY: pl.pos.y, night: plan.mood(t).time.includes("night") });
    rows.push({ frame: f, probe: named.get(f) ?? "", stage: pl.stage, alt01: +pl.alt01.toFixed(2), plane_h: +h.toFixed(3), pitch: +plan.camera(t).pitchDeg.toFixed(1), dist: +plan.camera(t).dist.toFixed(2), void: voidHit });
  }
  issues.push(...checkTravelOptics(plan, keyLogs, moodToLens, wipeLogs));
  const span = (fs: number[]) => fs.length ? `${fs.length} frames (${fs.slice(0, 6).join(", ")}${fs.length > 6 ? ", ..." : ""})` : "";
  if (sizeBad.length) issues.push({ code: "PAPER_TRAVEL_SUBJECT_SIZE", frame: sizeBad[0], msg: `plane outside ${TRAVEL.subject_band.map((x) => x * 100).join("-")} % of the frame height on ${span(sizeBad)} — FIX: TRAVEL.dist_low / plane_map_len (reference sweep: subject 20-45 % of the frame, REF_ANALYSIS shot 3)` });
  if (cropBad.length) issues.push({ code: "PAPER_HERO_CROPPED", frame: cropBad[0], msg: `plane cut by the frame edge on ${span(cropBad)} — FIX: lead_frac / dist` });
  if (voidBad.length) issues.push({ code: "PAPER_VOID_VISIBLE", frame: voidBad[0], msg: `a frame corner sees past the page (horizon / void) on ${span(voidBad)} — FIX: pitch >= 42 deg on the map, the set backdrop must close the eye-level view` });
  // every cut must be hidden (montage skip and map -> set): at the cut frame and the one before, the cloud bank
  // covers 9 sample points
  for (const cutS of plan.cuts) {
    const cf = Math.round(cutS * TRAVEL.fps);
    const ray = new THREE.Raycaster();
    const clouds = world.root.getObjectByName("travel:clouds")!;
    for (const f of [cf - 1, cf]) {
      world.update(f, cam);
      world.root.updateMatrixWorld(true);
      let miss = 0;
      for (const nx of [-0.9, 0, 0.9]) for (const ny of [-0.9, 0, 0.9]) {
        ray.setFromCamera(new THREE.Vector2(nx, ny), cam);
        if (!clouds.visible || ray.intersectObject(clouds, true).length === 0) miss++;
      }
      if (miss) issues.push({ code: "PAPER_TRAVEL_CUT_VISIBLE", frame: f, msg: `the ${cutS === plan.skipS ? "montage skip" : "map -> set"} cut is visible at frame ${f}: ${miss}/9 sample points not under the cloud bank — FIX: TRAVEL.wipe_half_s / the bank size in createTravelWorld` });
    }
  }
  world.dispose();
  return { issues, rows };
}

export function runFixture(scene: TravelScene = TRAVEL_SCENE, ws: WorldState = TRAVEL_WORLD_STATE) {
  const issues = checkScene(scene, ws);
  if (issues.some((i) => i.code === "PAPER_TRAVEL_UNKNOWN_PIN")) return { issues, rows: [], plan: null };
  const plan = travelFixturePlan(scene, ws);
  issues.push(...checkSceneTiers(scene.shots).map(tierIssue));
  issues.push(...checkMotion(plan));
  const fr = checkFrames(plan);
  issues.push(...fr.issues);
  const world = createTravelWorld(resolvePaperLook(), plan);
  issues.push(...checkInk(plan, world.scatter.pieces, world.setPieces.map((s) => s.piece)));
  // the ink-in must be SEEN: pieces that fold up during the flight (not standing from the start, not never)
  const all = [...world.scatter.pieces, ...world.setPieces.map((s) => s.piece)];
  const rising = all.filter((p) => Number.isFinite(p.riseT0)).length, standing = all.filter((p) => p.riseT0 === -Infinity).length;
  INK.total = all.length; INK.rising = rising; INK.standing = standing;
  issues.push(...checkTiers(plan, world));
  issues.push(...checkBeatShots(scene, plan, world));
  issues.push(...checkTitleCard(plan, world));
  if (rising < 8) issues.push({ code: "PAPER_INK_NOTHING_RISES", msg: `only ${rising} pieces fold up during the travel (of ${all.length}; ${standing} stand from the start) — FIX: the route must cross unvisited land, or the blooms are too small` });
  world.dispose();
  return { issues, rows: fr.rows, plan };
}

const visibleChain = (o: THREE.Object3D | null): boolean => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
/** last measured title card (diagnostic): frames fully up, of them on screen, min width (frame fractions) */
export const TITLE: { up?: number; on?: number; widthMin?: number; frame?: number } = {};
const A5 = (code: string, msg: string, frame?: number): Issue => ({ code, frame, msg: `${msg} (findings A5)` });
/** [PAPER_TITLE_CARD_*] (A5): the in-set title card is read, not glimpsed. Its window sits inside the set stage and
 * before the journey leaves it, it is held min_s..max_s, its text fits max_chars; while it is fully up the lens sees the
 * whole board inside safe_margin for on_frac of the frames, at least width_min of the frame wide, never over the hero. */
export function checkTitleCard(plan: TravelPlan, world: ReturnType<typeof createTravelWorld>, L: typeof TITLE_CARD = TITLE_CARD): Issue[] {
  const tc = world.titleCard;
  if (!tc) return [];
  const out: Issue[] = [], sp = tc.spec, fps = TRAVEL.fps;
  const held = sp.t1 - sp.t0;
  if (sp.t0 < plan.mapS || sp.t1 > plan.totalS + 1e-6) out.push(A5("PAPER_TITLE_CARD_TIMING", `title card "${sp.text}" runs ${sp.t0}-${sp.t1} s, outside the landing set ${plan.mapS.toFixed(2)}-${plan.totalS.toFixed(2)} s — FIX: title_card.t inside the set stage (after the cloud cut), the tale comes after it`));
  if (held < L.min_s || held > L.max_s) out.push(A5("PAPER_TITLE_CARD_TIMING", `title card held ${held.toFixed(2)} s, outside ${L.min_s}-${L.max_s} s — FIX: title_card.t long enough to read, short enough to keep the story moving`));
  if (sp.text.length > L.max_chars) out.push(A5("PAPER_TITLE_CARD_TEXT", `title card text "${sp.text}" has ${sp.text.length} characters > ${L.max_chars} — FIX: the place name only, the rest in sub`));
  const cam = new THREE.PerspectiveCamera(TRAVEL.fov, ASPECT, 0.1, 2000);
  const f0 = Math.ceil((sp.t0 + L.fold_s) * fps), f1 = Math.floor((sp.t1 - L.fold_s) * fps);
  let up = 0, on = 0, wMin = Infinity, badFrame: number | undefined, blocked: number | undefined, hidden: { f: number; share: number; by: string } | undefined;
  const ray = new THREE.Raycaster(), cardMeshes = new Set<THREE.Object3D>();
  tc.obj.traverse((o) => { if ((o as THREE.Mesh).isMesh) cardMeshes.add(o); });
  for (let f = f0; f < f1; f += 2) {
    world.update(f, cam);
    world.root.updateMatrixWorld(true);
    up++;
    // the text must be SEEN: rays from the lens to a grid on the board; a nearer hit (a rider's head, a cloud, a
    // prop) hides that part of the word (still f567 2026-12-11: the Malin Kundang board behind Kirana's head)
    {
      const [a, b, c, d] = tc.corners();
      let hit = 0, n = 0;
      const names = new Map<string, number>();
      for (let i = 1; i < 6; i++) for (let j = 1; j < 4; j++) {
        const u = i / 6, v = j / 4;
        const p = a.clone().lerp(b, u).lerp(d.clone().lerp(c, u), v);
        const dir = p.clone().sub(cam.position), dist = dir.length();
        ray.set(cam.position, dir.normalize());
        ray.far = dist * 0.995;
        n++;
        const occ = ray.intersectObject(world.root, true).find((h) => !cardMeshes.has(h.object) && (h.object as THREE.Mesh).isMesh && roleOf(h.object) !== "wipe" && roleOf(h.object) !== "ignore" && visibleChain(h.object));
        if (occ) { hit++; let nm = "?"; for (let q: THREE.Object3D | null = occ.object; q; q = q.parent) if (q.name) { nm = `${roleOf(occ.object)}:${q.name}`; break; } names.set(nm, (names.get(nm) ?? 0) + 1); }
      }
      const share = hit / n;
      if (share > L.hidden_max && (!hidden || share > hidden.share)) hidden = { f, share, by: [...names].sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k]) => k).join(", ") };
    }
    const ndc = tc.corners().map((c) => c.clone().project(cam));
    const xs = ndc.map((v) => v.x), ys = ndc.map((v) => v.y);
    const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
    const lim = 1 - 2 * L.safe_margin, front = ndc.every((v) => v.z < 1);
    if (front && bx0 >= -lim && bx1 <= lim && by0 >= -lim && by1 <= lim) on++;
    else if (badFrame === undefined) badFrame = f;
    wMin = Math.min(wMin, front ? (bx1 - bx0) / 2 : 0);
    const hero = plan.plane(f / fps).pos.clone().project(cam);
    if (blocked === undefined && hero.x > bx0 && hero.x < bx1 && hero.y > by0 && hero.y < by1) blocked = f;
  }
  TITLE.up = up; TITLE.on = on; TITLE.widthMin = up ? +wMin.toFixed(3) : 0; TITLE.frame = f0 + Math.max(0, Math.round((f1 - f0) / 2));
  if (!up) out.push(A5("PAPER_TITLE_CARD_TIMING", `title card "${sp.text}" is never fully up (window ${held.toFixed(2)} s < 2 x fold ${L.fold_s} s) — FIX: a longer title_card.t`));
  else {
    if (on / up < L.on_frac) out.push(A5("PAPER_TITLE_CARD_OFFSCREEN", `title card "${sp.text}" is whole inside the ${L.safe_margin * 100}% safe frame in ${on}/${up} of its frames (< ${L.on_frac * 100}%) — FIX: the land shot's lens must hold still enough (hold / slow push) while it stands, or a shorter title_card.t`, badFrame));
    if (wMin < L.width_min) out.push(A5("PAPER_TITLE_CARD_SMALL", `title card "${sp.text}" shrinks to ${(wMin * 100).toFixed(0)}% of the frame width (< ${L.width_min * 100}%) — FIX: a land shot that does not pull away while it stands`));
    if (hidden) out.push(A5("PAPER_TITLE_CARD_HIDDEN", `title card "${sp.text}" is ${Math.round(hidden.share * 100)} % hidden behind ${hidden.by} at f${hidden.f} (> ${Math.round(L.hidden_max * 100)} %): the name cannot be read — FIX: title_card anchor beside the riders (not behind them) or a land shot that clears it`, hidden.f));
    if (blocked !== undefined) out.push(A5("PAPER_TITLE_CARD_BLOCKS_HERO", `title card "${sp.text}" stands over the hero's centre at f${blocked} — FIX: the hero in the lower frame (anchor) or the card window after the landing`, blocked));
  }
  return out;
}

/** Phase 9 (K7 / A5 / I7): the journey gate. The journey's own data rules (paperJourney checkJourney), the whole beat
 * sheet's rules once (arc, A>B>C transitions, dialogue), then every travel gate on the travel segment (motion, ink,
 * tiers, shots, the in-set title card). Returns the plan's frames for the board (one per beat, the title card, the tale). */
export function runJourney(j: JourneyScene = JOURNEY_SCENE, ws: WorldState = worldStateFor(j)) {
  const jp = planJourney(j);
  const seen = new Set<string>();
  const issues: Issue[] = [];
  const push = (i: Issue) => { const k = `${i.code}|${i.frame ?? ""}|${i.msg}`; if (!seen.has(k)) { seen.add(k); issues.push(i); } };
  for (const i of checkJourney(j)) push({ code: i.code, frame: i.frame, msg: `${i.msg} (findings ${i.finding.join(", ")})` });
  for (const i of checkBeats({ beats: j.beats }, TRAVEL.fps, BEAT_BANDS)) push(beatIssue(i));
  const tscene = jp.travelScene as unknown as TravelScene;
  const fx = runFixture(tscene, ws);
  for (const i of fx.issues) push(i);
  const board = [
    ...(SHOTS.board ?? []).map((b) => ({ what: `${b.beat}${b.role ? ` ${b.role}` : ""}: ${b.event}`, comp: "PaperLabTravel", frame: b.frame, journeyFrame: b.frame })),
    ...(TITLE.frame !== undefined ? [{ what: `title card "${j.title_card?.text ?? ""}"`, comp: "PaperLabTravel", frame: TITLE.frame, journeyFrame: TITLE.frame }] : []),
    ...jp.segments.filter((s) => s.kind === "tale").map((s) => s.kind === "tale" ? { what: `tale shot ${s.shot} = fixture ${s.fixture} shot ${s.fixtureShot}`, comp: `PaperLabFixture ${s.fixture}`, frame: s.fixtureF0 + Math.round((s.f1 - s.f0) / 2), journeyFrame: Math.round((s.f0 + s.f1) / 2) } : null).filter((x) => !!x),
  ];
  return { issues, plan: jp, travel: fx.plan, board, title: { ...TITLE } };
}

/** the codes a sheet author fixes in the sheet itself: they block at every phase (the phase verdict defers only engine
 * findings of later phases; a seam that does not meet or a subtitle that flashes is never "later") */
export const SHEET_CODES = /^PAPER_(JOURNEY_|NO_TITLE_CARD|TITLE_CARD_|SUBTITLE_|NARRATION_THIN|BEAT_|ARC_|NO_ARC|TRANSITION_|DIALOGUE_|TRAVEL_MARK|SHOT_SIZE_FLAT|SHOT_RHYTHM_SLOW)/;

/** the route's own marks in seconds (what mood_keys[].t and probes[].t may name), from the sheet's travel block
 * alone: the mood keys are left out so a wrong mark does not stop the listing */
export function journeyMarks(j: JourneyScene = JOURNEY_SCENE, ws: WorldState = worldStateFor(j)) {
  const ts = JSON.parse(JSON.stringify(planJourney(j).travelScene)) as TravelScene;
  delete (ts.travel as { mood_keys?: unknown }).mood_keys;
  delete (ts as { title_card?: unknown }).title_card;
  const plan = travelFixturePlan(ts, ws);
  const at = (u: number) => { let t = 0; while (t < plan.mapS && plan.progress(t) < u) t += 1 / TRAVEL.fps; return +t.toFixed(2); };
  const r = (x: number | null) => (x === null ? null : +x.toFixed(2));
  return {
    flight_s: [0, plan.mapS], set_s: [plan.mapS, plan.totalS],
    marks: { reveal: plan.reveals[0] ? at(plan.reveals[0].u0) : null, reveal_end: plan.reveals[0] ? at(plan.reveals[0].u1) : null, ta_cut: r(plan.taCutS), skip: r(plan.skipS), cut: r(plan.cutS) },
    hard_cuts_s: plan.hardCuts.map((x) => +x.toFixed(2)),
  };
}

/** The quality probes (composition, cast, light, life, story) on the journey's travel segment; the arc is the whole
 * sheet's (runJourney), so the segment's own missing roles are not reported here. */
/** the per-frame rows of the last runJourneyQuality (qa_paper_journey --quality --rows) */
export const JOURNEY_ROWS: ReturnType<typeof runQuality>["rows"] = [];
export function runJourneyQuality(bands: SceneBands, story: StoryBands, bench: { motion?: { camera_pct_w_s?: number; camera_tex_pct_w_s?: number } }, j: JourneyScene = JOURNEY_SCENE, ws: WorldState = worldStateFor(j)): Issue[] {
  const r = runQuality(bands, story, bench, planJourney(j).travelScene as unknown as TravelScene, ws);
  JOURNEY_ROWS.length = 0; JOURNEY_ROWS.push(...r.rows);
  return r.issues.filter((i) => i.code !== "PAPER_NO_ARC").map((i) => ({ code: i.code, frame: i.frame, msg: `${i.msg} (findings ${i.finding.join(", ")})` }));
}

/** Sound cue sheet of the fixture flight (plan 3b) + its travel sync check. */
export function runCues(scene: TravelScene = TRAVEL_SCENE, ws: WorldState = worldStateFor(scene)): { sheet: TravelCueSheet; issues: Issue[] } {
  const world = createTravelWorld(resolvePaperLook(), travelFixturePlan(scene, ws));
  const sheet = buildTravelCues(world);
  world.dispose();
  return { sheet, issues: checkTravelCues(sheet) };
}

/** Deliberately broken inputs: each must raise its code (the gate tests itself). */
export function selfTest(): { name: string; want: string; got: string[] }[] {
  const res: { name: string; want: string; got: string[] }[] = [];
  const codes = (is: Issue[]) => Array.from(new Set(is.map((i) => i.code)));
  const sc = JSON.parse(JSON.stringify(TRAVEL_SCENE)) as TravelScene;
  res.push({ name: "start elsewhere", want: "PAPER_TRAVEL_START_MISMATCH", got: codes(checkScene({ ...sc, travel: { ...sc.travel, from: "sangkuriang" } }, TRAVEL_WORLD_STATE)) });
  res.push({ name: "unknown pin", want: "PAPER_TRAVEL_UNKNOWN_PIN", got: codes(checkScene({ ...sc, travel: { ...sc.travel, to: "atlantis" } }, TRAVEL_WORLD_STATE)) });
  const jumpShots = [{ id: 1, kind: "land", place: "timun_mas" }, { id: 2, kind: "story", place: "malin_kundang", transition: "dissolve" }] as unknown as TravelScene["shots"];
  res.push({ name: "jump across the map", want: "PAPER_TRAVEL_MISSING", got: codes(checkScene({ ...sc, shots: jumpShots }, TRAVEL_WORLD_STATE)) });
  const plan = travelFixturePlan();
  const jumpy: TravelPlan = { ...plan, camera: (t: number) => { const c = plan.camera(t); if (t > 3 && t < 3.05) c.pos.x += 5; return c; } };
  res.push({ name: "camera teleport", want: "PAPER_CAMERA_JUMP", got: codes(checkMotion(jumpy)) });
  res.push({ name: "world not on twos", want: "PAPER_MOTION_CADENCE", got: codes(checkMotion({ ...plan, worldT: (t: number) => t })) });
  const early: ScatterPiece = { kind: "house", x: 0, z: 0, r: 0.07, yaw: 0, s: 1, riseT0: 1.0 }; // middle of the Java Sea, never inked
  res.push({ name: "piece rises on pencil", want: "PAPER_INK_RISE_EARLY", got: codes(checkInk(plan, [early], [])) });
  // sound (3b): each break of the fixture's real cue sheet must raise its code
  const { sheet } = runCues();
  const flat = JSON.parse(JSON.stringify(sheet)) as TravelCueSheet;
  for (const c of flat.cues) if (c.id === "wind_flight") c.gain_keys = c.gain_keys!.map(([f]) => [f, -8] as [number, number]);
  res.push({ name: "wind ignores altitude", want: "PAPER_TRAVEL_SFX_WIND", got: codes(checkTravelCues(flat)) });
  const dry = JSON.parse(JSON.stringify(sheet)) as TravelCueSheet;
  dry.cues = dry.cues.filter((c) => c.id !== "ink_brush");
  res.push({ name: "ink with no brush", want: "PAPER_TRAVEL_SFX_INK", got: codes(checkTravelCues(dry)) });
  const quiet = JSON.parse(JSON.stringify(sheet)) as TravelCueSheet;
  quiet.cues = quiet.cues.filter((c) => !(c.id === "whoosh_soft" && c.why.includes("cloud")));
  res.push({ name: "silent cloud cut", want: "PAPER_TRAVEL_SFX_CUT", got: codes(checkTravelCues(quiet)) });
  res.push({ name: "T-A haze scaled to plane", want: "PAPER_TRAVEL_HAZE_SCALE", got: codes(checkTravelOptics(plan, [], (md, dist) => moodToLens(md, dist, dist))) });
  res.push({ name: "key light below T-A plane", want: "PAPER_LIGHT_UNDERNEATH", got: codes(checkTravelOptics(plan, [{ frame: 36, keyY: 20, planeY: 165, night: false }])) });
  // three tiers (5b): the fixture's own timeline + measured threads, each broken on purpose
  if (!TIER.timeline || !TIER.threads) { const w = createTravelWorld(resolvePaperLook(), plan); checkTiers(plan, w); w.dispose(); }
  res.push(...tierSelfTest(TIER.timeline!, TIER.threads!));
  // phase 8: the shot grammar generates + measures every move / anchor / giant case; the beat sheet's data rules
  res.push(...shotSelfTest(PACE, TRAVEL.fps, ASPECT));
  res.push(...beatsSelfTest(TRAVEL.fps, BEAT_BANDS));
  // ... and on the real lens: a declared move the lens does not make, a plain cut inside a shot (one world, the
  // fixture's own plan; only the declarations / cuts change)
  if (TRAVEL_SCENE.beats?.length) {
    const w = createTravelWorld(resolvePaperLook(), plan);
    const lie = JSON.parse(JSON.stringify(TRAVEL_SCENE)) as TravelScene;
    const last = lie.beats![lie.beats!.length - 1].shots;
    last[last.length - 1].move = "crane_up";
    res.push({ name: "declared move the lens skips", want: "PAPER_SHOT_MOVE_MUDDY", got: codes(checkBeatShots(lie, plan, w)) });
    const mid = (plan.hardCuts[0] ?? plan.mapS + 1) - 0.5;
    res.push({ name: "plain cut inside a shot", want: "PAPER_TRANSITION_MISSING", got: codes(checkBeatShots(TRAVEL_SCENE, { ...plan, hardCuts: [mid] }, w)) });
    w.dispose();
  }
  res.push({ name: "wipe clouds out of focus", want: "PAPER_WIPE_BLURRED", got: codes(checkTravelOptics(plan, [], (md, dist, g) => moodToLens(md, dist, g, 0), [{ frame: Math.round((plan.cutS ?? plan.mapS) * TRAVEL.fps), focusDist: 14, wipeDist: 1.1, wipeCover: 0 }])) });
  return res;
}

/** --record: the channel's world state after an accepted episode (pure; the script writes the file). */
export function recordEpisode(ws: WorldState, slug: string, to: string, m: PaperMapDoc = PAPER_MAP): WorldState {
  if (ws.episodes.some((e) => e.slug === slug)) throw new Error(`[PAPER_TRAVEL_RECORDED] ${slug} is already in the world state`);
  const pin = (() => { try { return pinById(to, m); } catch { return null; } })();
  const place = resolvePlace(to, m);
  if (!onLand(place.ll, m)) throw new Error(`[PAPER_TRAVEL_UNKNOWN_PIN] ${to} is not on land`);
  const region = pin?.region ?? place.region;
  return {
    ...ws, last_region: region, last_pos: place.ll,
    visited: Array.from(new Set([...ws.visited, ...(region ? [region] : [])])),
    episodes: [...ws.episodes, { slug, from: ws.last_pos, to }],
  };
}

// ---------------------------------------------------------------- quality (MASTER_PLAN phase 1): composition, cast,
// light, life, story — generic probe src/core/paperFrameProbe.ts on the real travel world; bands = config data.
export type StoryBands = { shot_requires_beat: boolean; arc_roles: string[]; title_card_required: boolean };
type StoryShot = { id: number | string; beat?: { event?: string } };
type StoryScene = { shots: StoryShot[]; arc?: { role: string }[]; title_card?: unknown };

/** Scene data rules: a beat event per shot, an arc, a title card (findings A1 A2 A5). */
export function checkStory(scene: StoryScene, b: StoryBands): ProbeIssue[] {
  const out: ProbeIssue[] = [];
  const empty = scene.shots.filter((s) => !s.beat?.event);
  if (b.shot_requires_beat && empty.length) out.push({ code: "PAPER_SHOT_NO_BEAT", finding: ["A1"], msg: `${empty.length}/${scene.shots.length} shot(s) without a beat event (${empty.map((s) => s.id).join(", ")}): the reference has an event in 17/17 shots — FIX: shots[].beat.event (who does what: a creature rises, a wave hits, the lead points)` });
  const roles = new Set((scene.arc ?? []).map((a) => a.role));
  const miss = b.arc_roles.filter((r) => !roles.has(r));
  if (miss.length) out.push({ code: "PAPER_NO_ARC", finding: ["A2"], msg: `the scene arc misses ${miss.join(", ")} — FIX: arc[] = depart -> danger -> climax -> arrive -> resolve, each pointing at its shots` });
  if (b.title_card_required && !scene.title_card) out.push({ code: "PAPER_NO_TITLE_CARD", finding: ["A5"], msg: "no in-set title card — FIX: title_card { text, carrier: a printed board / banner inside the set }" });
  return out;
}

/** Run every quality probe on the fixture flight. bench: the reference bench (camera %w/s). */
/** Authored parts of one dressing object: baked recipes carry userData.paperParts; anything else counts its meshes. */
export function assetParts(obj: THREE.Object3D): number {
  let n = 0;
  const walk = (o: THREE.Object3D) => {
    if (typeof o.userData?.paperParts === "number") { n += o.userData.paperParts; return; }
    if ((o as THREE.Mesh).isMesh) n++;
    o.children.forEach(walk);
  };
  walk(obj);
  return n;
}

export function runQuality(bands: SceneBands, story: StoryBands, bench: { motion?: { camera_pct_w_s?: number; camera_tex_pct_w_s?: number } }, scene: TravelScene = TRAVEL_SCENE, ws: WorldState = TRAVEL_WORLD_STATE, every = 6) {
  const plan = travelFixturePlan(scene, ws);
  const world = createTravelWorld(resolvePaperLook(), plan);
  const cam = new THREE.PerspectiveCamera(TRAVEL.fov, ASPECT, 0.1, 2000);
  const issues: ProbeIssue[] = [...checkStory(storyOf(scene) as StoryScene, story)];
  world.update(0, cam);
  issues.push(...checkRigs(world.root, bands));          // structure first: one connected paper object per rig
  // shots: the low flight, the high reveal (a wide establishing shot: the island is the subject, not the plane) and
  // the landing; each is judged as its own shot (sizes, layers)
  const byStage: Record<string, FrameStats[]> = { map: [], reveal: [], set: [] };
  const night: Record<string, boolean> = { map: false, reveal: false, set: false };
  const pitchBad: number[] = [], popTiny: number[] = [];
  const specks: { f: number; n: number }[] = [];
  // D9 (still 2026-12-11: Kancil tiny, Bangau unreadable): on-screen height of each cast member in the set shots
  const castRoots: { id: string; o: THREE.Object3D }[] = [];
  world.root.traverse((o) => { if (roleOf(o) === "cast" && roleOf(o.parent ?? o) !== "cast") castRoots.push({ id: (o.userData.cast as { id?: string } | undefined)?.id ?? (o.name || (o.children[0]?.name ?? "cast").split(":")[0]), o }); });
  const castH = new Map<string, number[]>(), castRay = new THREE.Raycaster();
  for (let f = 0; f < plan.frames; f += every) {
    const t = f / TRAVEL.fps;
    if (plan.wipe(t).on) continue;                       // a wipe frame is judged by the wipe rules, not composition
    const u = world.update(f, cam);
    const st = probeFrame(world.root, cam, f, bands);
    const shot = u.stage === "map" && plan.camera(t).alt01 > 0.15 ? "reveal" : u.stage;   // the climb belongs to the reveal
    byStage[shot].push(st);
    const seaG = u.stage === "map" ? world.root.getObjectByName("dress:sea") : undefined;
    const sp = seaG && bands.speck_min_px ? countSpecks(seaG, cam, bands.speck_min_px) : 0;
    specks.push({ f, n: sp });
    if (u.stage === "set") for (const c of castRoots) {
      if (!visibleChain(c.o)) continue;
      const bb = new THREE.Box3().setFromObject(c.o);
      if (bb.isEmpty()) continue;
      const ys: number[] = [], xs: number[] = [];
      for (const x of [bb.min.x, bb.max.x]) for (const y of [bb.min.y, bb.max.y]) for (const z of [bb.min.z, bb.max.z]) { const v = new THREE.Vector3(x, y, z).project(cam); if (v.z < 1) { ys.push(v.y); xs.push(v.x); } }
      if (!ys.length || Math.min(...xs) > 1 || Math.max(...xs) < -1 || Math.min(...ys) > 1 || Math.max(...ys) < -1) continue;
      // visible share: rays through an 8 x 8 grid over its screen box; of those that cross it, how many see it first
      const x0 = Math.max(-1, Math.min(...xs)), x1 = Math.min(1, Math.max(...xs)), y0 = Math.max(-1, Math.min(...ys)), y1 = Math.min(1, Math.max(...ys));
      let any = 0, first = 0;
      for (let gx = 0; gx < 8; gx++) for (let gy = 0; gy < 8; gy++) {
        castRay.setFromCamera(new THREE.Vector2(x0 + ((gx + 0.5) / 8) * (x1 - x0), y0 + ((gy + 0.5) / 8) * (y1 - y0)), cam);
        const hs = castRay.intersectObject(world.root, true).filter((h) => (h.object as THREE.Mesh).isMesh && roleOf(h.object) !== "wipe" && roleOf(h.object) !== "ignore" && visibleChain(h.object));
        const mine = (o: THREE.Object3D) => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q === c.o) return true; return false; };
        if (hs.some((h) => mine(h.object))) { any++; if (hs[0] && mine(hs[0].object)) first++; }
      }
      const vis = any ? first / any : 0;
      if (!castH.has(c.id)) castH.set(c.id, []);
      castH.get(c.id)!.push(((y1 - y0) / 2) * vis);   // visible height: box height x the share not hidden
    }
    if (u.mood.time.includes("night") && !u.mood.time.includes("day")) night[shot] = true;
    const cp = plan.camera(t);
    const isTA = u.stage === "map" && cp.ground > cp.dist * 2.5;
    if (u.stage === "map" && plan.progress(t) > 0.02 && plan.progress(t) < 0.98 && (cp.pitchDeg < bands.pitch_band_deg[0] || cp.pitchDeg > bands.pitch_band_deg[1])) pitchBad.push(f);
    // ink-in pop-ups must read: a piece folding up now, projected height on screen (LOD-culled chunks in high T-A are skipped)
    const pieces = u.stage === "map" ? (isTA ? [] : world.scatter.pieces) : world.setPieces.map((s) => s.piece);
    const y0 = u.stage === "map" ? 0.075 : 0;
    const scaleY = u.stage === "map" ? DRESS.map.units_per_m / 0.016 : 1;
    for (const p of pieces) {
      if (!Number.isFinite(p.riseT0) || t < p.riseT0 || t > p.riseT0 + 0.5) continue;
      const h = p.r * 2 * p.s * scaleY * (u.stage === "map" && p.kind === "tree" ? DRESS.map.flora_scale : 1);
      const a = new THREE.Vector3(p.x, y0, p.z).project(cam), c = new THREE.Vector3(p.x, y0 + h, p.z).project(cam);
      if (Math.abs(a.x) > 1 || Math.abs(a.y) > 1) continue;
      if (Math.abs(c.y - a.y) / 2 < bands.popup_min_h) popTiny.push(f);
    }
  }
  const shotsOut: { shot: string; subjectH: number | null }[] = [];
  for (const [stage, stats] of Object.entries(byStage)) {
    if (!stats.length) continue;
    issues.push(...checkShotFrames(stats, bands, { shot: stage === "map" ? "travel (map)" : stage === "reveal" ? "reveal (map)" : "land (set)", subjectShot: stage !== "reveal", leadShot: stage === "set", night: night[stage] }));
    const hs = stats.map((s) => s.subjectH).filter((h): h is number => h !== null).sort((a, b) => a - b);
    shotsOut.push({ shot: stage, subjectH: hs.length ? hs[Math.floor(hs.length / 2)] : null });
  }
  issues.push(...checkShotSizes(shotsOut, bands));
  const pf = Array.from(new Set(pitchBad));
  if (pf.length) issues.push({ code: "PAPER_CAMERA_PITCH", frame: pf[0], finding: ["B2"], msg: `the travel camera looks down ${plan.camera(pf[0] / TRAVEL.fps).pitchDeg.toFixed(0)} deg on ${pf.length} sampled frame(s), band ${bands.pitch_band_deg.join("-")} deg (reference: oblique, close) — FIX: tier T-A oblique camera (paperShot), not a top-down map view` });
  const pt = Array.from(new Set(popTiny));
  if (pt.length) issues.push({ code: "PAPER_POPUP_TINY", frame: pt[0], finding: ["H5"], msg: `ink-in pop-ups fold up at < ${bands.popup_min_h * 100} % of the frame height on ${pt.length} sampled frame(s): the rise does not read — FIX: rise beats close to the camera, bigger pieces, or no rise in that shot` });
  for (const [id, hs] of castH) {
    const med = [...hs].sort((a, b) => a - b)[Math.floor(hs.length / 2)];
    CAST_H[id] = +med.toFixed(3);
    const need = bands.cast_min_h?.[id] ?? bands.cast_min_h?.default;
    if (need && med < need) issues.push({ code: "PAPER_CAST_TINY", finding: ["D9"], msg: `${id}: median VISIBLE height ${Math.round(med * 100)} % of the frame (box height x share not hidden) in the set shots (need >= ${Math.round(need * 100)} %): the companion cannot be read — FIX: its scale / seat on the plane rig (paperTravel buildPlaneRig) or the land shot size` });
  }
  const spBad = specks.filter((x) => x.n > (bands.specks_max ?? Infinity));
  if (spBad.length) { const w = spBad.reduce((a, b) => (b.n > a.n ? b : a)); issues.push({ code: "PAPER_SEA_SPECKS", frame: w.f, finding: ["B16"], msg: `${w.n} sea pieces (ships, wave cards) under ${bands.speck_min_px} px on screen at f${w.f} (max ${bands.specks_max}) on ${spBad.length} sampled frame(s): flecks of dirt, not boats — FIX: fewer, bigger ships near the route (paper_dressing sea_archipelago ship_count / ship_scale), wave cards only where the lens is low` }); }
  SPECKS.max = Math.max(0, ...specks.map((x) => x.n));
  issues.push(...checkSeaHue([plan.moodIds.from, ...(plan.moodKeys ?? []).map((k) => k.mood), plan.moodIds.to], bands));
  issues.push(...checkRoofMix());
  // camera pace (T0 estimate of the low flight; T2 video_bench decides)
  checkMotion(plan);
  const ref = bench.motion?.camera_tex_pct_w_s ?? bench.motion?.camera_pct_w_s;   // ground flow vs textured-pixel flow (M3)
  if (ref && SPEED.low_p50 != null && (SPEED.low_p50 < ref * bands.camera_speed_ratio[0] || SPEED.low_p50 > ref * bands.camera_speed_ratio[1])) issues.push({ code: "PAPER_CAMERA_SPEED", finding: ["F4", "F3"], msg: `low-flight screen speed p50 ${SPEED.low_p50} %w/s vs reference ${ref} (band ${bands.camera_speed_ratio.join("-")}x) — FIX: one committed move per shot at the reference pace` });
  // assets: how many printed parts make one dressing object (findings C7)
  // authored parts: a baked recipe records them (paperParts) because the bake merges them into one mesh per colour
  const parts = world.setPieces.map(({ obj }) => assetParts(obj)).sort((a, b) => a - b);
  const med = parts.length ? parts[Math.floor(parts.length / 2)] : 0;
  if (parts.length && med < bands.asset_parts_min) issues.push({ code: "PAPER_ASSET_SIMPLE", finding: ["C7"], msg: `set dressing objects have a median of ${med} part(s) (< ${bands.asset_parts_min}): boxes + triangles — FIX: kit-of-parts recipes (paperRecipe: windows, trims, ornaments, props)` });
  world.dispose();
  const rows = Object.entries(byStage).flatMap(([stage, ss]) => ss.map((s) => ({ stage, frame: s.frame, subjectH: s.subjectH?.toFixed(3), leadH: s.leadH?.toFixed(3), headH: s.headH?.toFixed(3), facing: s.facing?.toFixed(2), layers: s.layers, bins: s.binShares.join("/"), sky: s.skyShare, fg: s.fgShare, cover: s.subjectCover, clouds: `${s.cloudShare}/${s.cloudCount}/${s.cloudShapes}`, far: s.farShare, practicals: s.practicals, rim: s.rim, slivers: s.slivers.length, texel: s.texel.map((x) => `${x.role}:${x.perPx}`).join(" "), shadowPx: s.shadowTexelPx, draws: s.draws })));
  return { issues, rows };
}

/** median on-screen height of each cast member in the set shots, last runQuality (diagnostic) */
export const CAST_H: Record<string, number> = {};
/** last speck count (diagnostic) */
export const SPECKS: { max?: number } = {};
/** B15: under every mood the flight passes through, the printed sea must read as water (hue inside sea_hue_band),
 * as the mood's key + fill light it (seaUnder white-balances the ink; keep = 0 shows the raw print). */
/** B17: every region's map houses draw their roofs from a mix of at least min_kinds materials, none above max_share
 * of the weight (one roof colour over a whole island read as a rash, still 2026-12-11 T-A f36). */
export function checkRoofMix(m: PaperMapDoc = PAPER_MAP): ProbeIssue[] {
  const doc = (m as unknown as { roof_mix?: RoofMixDoc }).roof_mix;
  const minK = doc?.min_kinds ?? 3, maxS = doc?.max_share ?? 0.5, out: ProbeIssue[] = [];
  for (const r of m.regions) {
    const mix = roofMixOf(r, m), tot = mix.reduce((a, e) => a + e.w, 0);
    const kinds = new Set(mix.map((e) => e.roof.toLowerCase())).size, top = Math.max(...mix.map((e) => e.w)) / Math.max(1e-9, tot);
    if (kinds < minK || top > maxS) out.push({ code: "PAPER_ROOF_MONOTONE", finding: ["B17"], msg: `region ${r.id}: map house roofs from ${kinds} material(s), the commonest ${Math.round(top * 100)} % (need >= ${minK}, <= ${Math.round(maxS * 100)} %): one roof colour over a whole island reads as a rash — FIX: config/paper_map.json roof_mix (or the region's own roof_mix)` });
  }
  return out;
}
export function checkSeaHue(moods: string[], bands: SceneBands & { sea_hue_band?: [number, number] }, keep?: number): ProbeIssue[] {
  const band = bands.sea_hue_band;
  if (!band) return [];
  const out: ProbeIssue[] = [];
  for (const id of Array.from(new Set(moods))) {
    const md = getMood(id) as unknown as SeaLight;
    const h = litHueDeg(seaUnder(PAPER_MAP.sea.deep, md, keep), md);
    if (h < band[0] || h > band[1]) out.push({ code: "PAPER_SEA_HUE", finding: ["B15"], msg: `mood ${id}: the printed sea reads at hue ${h.toFixed(0)} deg under its light (band ${band.join("-")}): olive / green water looks like land — FIX: config/paper_map.json sea.keep_hue (white-balance of the sea ink per mood) or the mood's key colour` });
  }
  return out;
}

/** Synthetic scenes: a good frame passes, each broken variant raises its code (the probe tests itself). */
export function qualitySelfTest(bands: SceneBands, story: StoryBands): { name: string; want: string; got: string[] }[] {
  const res: { name: string; want: string; got: string[] }[] = [];
  const codes = (is: ProbeIssue[]) => Array.from(new Set(is.map((i) => i.code)));
  const tex = (w: number) => { const t = new THREE.Texture(); t.image = { width: w, height: w }; return t; };
  const box = (w: number, h: number, d: number, role: PaperRole, at: [number, number, number], map?: THREE.Texture, name = "") => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial(map ? { map } : {}));
    m.position.set(...at); m.name = name;
    return tagRole(m, role);
  };
  // camera at z=10 looking at the origin (subject), 9:16
  const build = (o: { faceAway?: boolean; blank?: boolean; noFg?: boolean; noFar?: boolean; sliver?: boolean; dead?: boolean; tiny?: boolean; noPractical?: boolean; noRim?: boolean; lowTex?: boolean; hiddenSliver?: boolean; band?: boolean }) => {
    const root = new THREE.Group();
    const s = o.tiny ? 0.05 : 1;
    const hero = tagRole(new THREE.Group(), "hero"); root.add(hero);
    hero.add(box(1.2 * s, 2.0 * s, 0.6 * s, "hero", [0, 0, 0], tex(o.lowTex ? 64 : 4096)));
    const lead = tagRole(new THREE.Group(), "lead"); hero.add(lead);
    const arm1 = new THREE.Group(), arm2 = new THREE.Group(); lead.add(arm1, arm2);
    arm1.add(box(0.1 * s, 0.5 * s, 0.1 * s, "lead", [0.6 * s, 0, 0])); arm2.add(box(0.1 * s, 0.5 * s, 0.1 * s, "lead", [-0.6 * s, 0, 0]));
    const head = new THREE.Group(); head.name = "puppet:head"; head.position.set(0, 0.8 * s, 0.4 * s); lead.add(head);
    const disc = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape().absarc(0, 0, 0.35 * s, 0, Math.PI * 2, false), { depth: 0.02, curveSegments: 48 }), new THREE.MeshStandardMaterial());
    disc.name = "puppet:headdisc"; head.add(disc);
    const face = box(0.5 * s, 0.5 * s, 0.01, "lead", [0, 0, 0.03], o.blank ? undefined : tex(1024), "puppet:face"); head.add(face);
    if (o.faceAway) head.rotation.y = Math.PI;
    if (!o.noFg) root.add(box(1.5, 6, 0.5, "dressing", [-1.1, -1, 6.5]), box(1.5, 6, 0.5, "dressing", [1.1, 1, 6.5]));
    const set = tagRole(new THREE.Group(), "dressing"); root.add(set);
    set.add(box(4, 4, 1, "dressing", [-3, 3, -8]), box(4, 4, 1, "dressing", [3, -3, -8]), box(4, 4, 1, "dressing", [3, 5, -8]));
    if (!o.noFar) root.add(box(30, 40, 1, "dressing", [0, 0, -60]));
    if (o.sliver) root.add(box(0.002, 0.9, 0.6, "cast", [0.9, 0.6, 2], undefined, "edge-on wing"));
    // a keel-like card of the hero rig tucked behind its own body: not on screen, not stray
    if (o.hiddenSliver) { const k = new THREE.Mesh(new THREE.BoxGeometry(0.002, 0.9, 0.6), new THREE.MeshStandardMaterial()); k.position.set(0, 0, -0.7); k.name = "hidden keel"; hero.add(k); }
    // a wide flat band (a near wing across the frame bottom): thin by aspect, but a surface on screen, not a sliver
    if (o.band) root.add(box(3, 0.4, 0.4, "cast", [0, -1.8, 3], undefined, "near wing"));
    if (!o.noPractical) { const pl = new THREE.PointLight("#ffaa55", 2); pl.position.set(1, 1, -2); root.add(pl); }
    const key = new THREE.DirectionalLight("#fff", 2); key.position.set(o.noRim ? 2 : 0, 4, o.noRim ? 10 : -10); key.castShadow = true;
    key.shadow.mapSize.set(4096, 4096); key.shadow.camera.left = -2; key.shadow.camera.right = 2; root.add(key);
    const cam = new THREE.PerspectiveCamera(30, ASPECT, 0.1, 200); cam.position.set(0, 0, 10); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    const frames: FrameStats[] = [];
    for (let i = 0; i < 3; i++) {
      if (!o.dead) { set.children.forEach((c, k) => { c.position.x += 0.05 * (k + 1); }); arm1.rotation.z = i * 0.4; arm2.rotation.x = i * 0.4; }
      frames.push(probeFrame(root, cam, i * 6, bands));
    }
    return checkShotFrames(frames, bands, { shot: "self-test", subjectShot: true, leadShot: true, night: true });
  };
  // oblique lens over a ground plane (the travel shot): the far edge follows the top ray's reach (geometry-aware)
  const oblique = (pitchDeg: number, farObj: boolean) => {
    const root = new THREE.Group();
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial()); ground.rotation.x = -Math.PI / 2; root.add(tagRole(ground, "ground"));
    const hero = tagRole(new THREE.Group(), "hero"); root.add(hero); hero.add(box(1.2, 0.6, 1.2, "hero", [0, 0.3, 0]));
    root.add(box(0.8, 3, 0.3, "dressing", [-0.9, 2.2, 4.5]), box(0.8, 3, 0.3, "dressing", [0.9, 2.2, 4.5]));   // fg at the edges
    root.add(box(1, 1, 1, "dressing", [1.1, 0.5, -3]), box(1, 1, 1, "dressing", [-1.2, 0.5, -4]));               // set behind
    const cam = new THREE.PerspectiveCamera(28, ASPECT, 0.1, 400), r = THREE.MathUtils.degToRad(pitchDeg);
    cam.position.set(0, 0.3 + 8 * Math.sin(r), 8 * Math.cos(r)); cam.lookAt(0, 0.3, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    // top row of the frame: where it meets the ground (along -z); a far silhouette stands just before it
    if (farObj) { const reach = cam.position.y / Math.tan(r - THREE.MathUtils.degToRad(14)); root.add(box(12, 6, 1, "dressing", [0, 3, cam.position.z - reach * 0.88])); }
    const fr = [0, 6, 12].map((f) => probeFrame(root, cam, f, bands));
    return codes(checkShotFrames(fr, bands, { shot: "oblique", subjectShot: false, leadShot: false, night: false })).filter((c) => c === "PAPER_FAR_EMPTY" || c === "PAPER_DEPTH_LAYERS");
  };
  res.push({ name: "oblique 26: bare far", want: "PAPER_FAR_EMPTY", got: oblique(26, false) });
  res.push({ name: "oblique 26: far at reach", want: "!PAPER_FAR_EMPTY", got: oblique(26, true) });
  res.push({ name: "top-down 70: no far needed", want: "!PAPER_FAR_EMPTY", got: oblique(70, false) });
  // render budget: the same oblique lens with a field of 1 000 separate cards in view vs one instanced field
  const crowd = (instanced: boolean) => {
    const root = new THREE.Group(), g = new THREE.BoxGeometry(0.2, 0.2, 0.2), mat = new THREE.MeshStandardMaterial();
    if (instanced) root.add(tagRole(new THREE.InstancedMesh(g, mat, 1000), "dressing"));
    else for (let i = 0; i < 1000; i++) { const m = new THREE.Mesh(g, mat); m.position.set((i % 40) * 0.03 - 0.6, 0, -Math.floor(i / 40) * 0.08); root.add(tagRole(m, "dressing")); }
    const cam = new THREE.PerspectiveCamera(30, ASPECT, 0.1, 200); cam.position.set(0, 3, 6); cam.lookAt(0, 0, -1); cam.updateProjectionMatrix();
    return codes(checkShotFrames([probeFrame(root, cam, 0, bands)], bands, { shot: "budget", subjectShot: false, leadShot: false, night: false })).filter((c) => c === "PAPER_RENDER_BUDGET");
  };
  // paper clouds (B13/B14): a sky of 12 copies of one sticker vs 3 distinct clouds at the frame edges
  const sky = (n: number, sameShape: boolean) => {
    const root = new THREE.Group();
    const hero = tagRole(new THREE.Group(), "hero"); root.add(hero); hero.add(box(1.2, 1.2, 0.6, "hero", [0, 0, 0]));
    for (let i = 0; i < n; i++) {
      const c = markCloud(tagRole(new THREE.Group(), "dressing"), sameShape ? "awan" : `awan:${i}`);
      const col = i % 4, row = Math.floor(i / 4);
      c.add(box(1.1, 0.7, 0.1, "dressing", [n > 3 ? -1.6 + col * 1.07 : (i % 2 ? 1.5 : -1.5), n > 3 ? 2.6 - row * 1.6 : 2.4 - i, 3]));
      root.add(c);
    }
    const cam = new THREE.PerspectiveCamera(30, ASPECT, 0.1, 200); cam.position.set(0, 0, 10); cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
    return codes(checkShotFrames([0, 6, 12].map((f) => probeFrame(root, cam, f, bands)), bands, { shot: "clouds", subjectShot: false, leadShot: false, night: false })).filter((c) => c.startsWith("PAPER_CLOUD_"));
  };
  res.push({ name: "12 cloned clouds", want: "PAPER_CLOUD_CLUTTER", got: sky(12, true) });
  res.push({ name: "12 cloned clouds (shape)", want: "PAPER_CLOUD_CLONES", got: sky(12, true) });
  res.push({ name: "3 distinct edge clouds", want: "!PAPER_CLOUD_CLUTTER", got: sky(3, false) });
  res.push({ name: "3 distinct clouds (shape)", want: "!PAPER_CLOUD_CLONES", got: sky(3, false) });
  const seaB = { ...bands, sea_hue_band: (bands as { sea_hue_band?: [number, number] }).sea_hue_band ?? [170, 240] as [number, number] };
  res.push({ name: "raw sea under warm wayang light", want: "PAPER_SEA_HUE", got: codes(checkSeaHue(["wayang", "heroik"], seaB, 0)) });
  res.push({ name: "balanced sea under warm light", want: "!PAPER_SEA_HUE", got: codes(checkSeaHue(["wayang", "heroik"], seaB)) });
  { const mono = { ...PAPER_MAP, roof_mix: { min_kinds: 3, max_share: 0.5, mix: [{ roof: "region", w: 1 }] } } as unknown as PaperMapDoc;
    res.push({ name: "one roof colour per island", want: "PAPER_ROOF_MONOTONE", got: codes(checkRoofMix(mono)) });
    res.push({ name: "roof mix of the map config", want: "!PAPER_ROOF_MONOTONE", got: codes(checkRoofMix()) }); }
  res.push({ name: "1000 loose cards", want: "PAPER_RENDER_BUDGET", got: crowd(false) });
  res.push({ name: "1000 instanced cards", want: "!PAPER_RENDER_BUDGET", got: crowd(true) });
  // an instanced far field 100+ units off the origin (giant map) must still be seen by the depth rays (phase 5a: the
  // probe culled instanced meshes by their geometry's sphere at the local origin, so every ridge piece vanished)
  const offOrigin = () => {
    const root = new THREE.Group(), O = new THREE.Vector3(120, 0, -80);
    const hero = tagRole(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), new THREE.MeshStandardMaterial()), "hero"); hero.position.copy(O).add(new THREE.Vector3(0, 0.5, 0)); root.add(hero);
    const ground = tagRole(new THREE.Mesh(new THREE.PlaneGeometry(400, 400).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial()), "ground"); ground.position.copy(O); root.add(ground);
    const far = new THREE.InstancedMesh(new THREE.BoxGeometry(6, 8, 1), new THREE.MeshStandardMaterial(), 24);
    const mx = new THREE.Matrix4();
    for (let i = 0; i < 24; i++) far.setMatrixAt(i, mx.makeTranslation(O.x - 30 + (i % 12) * 5, 4, O.z - 15 - Math.floor(i / 12) * 3));
    far.computeBoundingSphere(); root.add(tagRole(far, "dressing"));
    const cam = new THREE.PerspectiveCamera(28, ASPECT, 0.1, 500); cam.position.copy(O).add(new THREE.Vector3(0, 3.5, 7)); cam.lookAt(O.x, 0.4, O.z - 1); cam.updateProjectionMatrix();
    return probeFrame(root, cam, 0, bands).farShare;
  };
  res.push({ name: "instanced far field off the origin is counted", want: "(none)", got: offOrigin() > 0 ? ["(none)"] : [`farShare ${offOrigin()}`] });
  // asset richness survives the bake: 3 boxes of one colour bake to 1 mesh but count 3 parts; 12 count 12
  const baked = (n: number) => { const g = new THREE.Group(); const mat = new THREE.MeshStandardMaterial(); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), mat); m.position.x = i * 0.3; g.add(m); } return assetParts(bakeByMaterial(g, "selftest")); };
  res.push({ name: "baked 3-part model counts 3", want: "(none)", got: baked(3) === 3 ? ["(none)"] : [`parts ${baked(3)}`] });
  res.push({ name: "baked 12-part model counts 12", want: "(none)", got: baked(12) === 12 ? ["(none)"] : [`parts ${baked(12)}`] });
  res.push({ name: "good frame passes", want: "(none)", got: codes(build({})).length ? codes(build({})) : ["(none)"] });
  const cases: [string, string, Parameters<typeof build>[0]][] = [
    ["lead turned away", "PAPER_FACE_AWAY", { faceAway: true }], ["no printed face", "PAPER_FACE_BLANK", { blank: true }],
    ["no foreground", "PAPER_NO_FOREGROUND", { noFg: true }], ["no far field", "PAPER_FAR_EMPTY", { noFar: true }],
    ["flat depth", "PAPER_DEPTH_LAYERS", { noFg: true, noFar: true }], ["edge-on card", "PAPER_STRAY_CARD", { sliver: true }],
    ["frozen world + cast", "PAPER_DEAD_WORLD", { dead: true }], ["frozen cast", "PAPER_CAST_STATIC", { dead: true }],
    ["tiny subject", "PAPER_SUBJECT_SIZE", { tiny: true }], ["tiny lead", "PAPER_CAST_TOO_SMALL", { tiny: true }],
    ["night without practicals", "PAPER_NO_PRACTICAL", { noPractical: true }], ["front light only", "PAPER_NO_RIM", { noRim: true }],
    ["low-res print", "PAPER_TEXEL_LOW", { lowTex: true }],
  ];
  for (const [name, want, o] of cases) res.push({ name, want, got: codes(build(o)) });
  res.push({ name: "card hidden by own body", want: "!PAPER_STRAY_CARD", got: codes(build({ hiddenSliver: true })) });
  res.push({ name: "wide band is a surface", want: "!PAPER_STRAY_CARD", got: codes(build({ band: true })) });
  // rig structure: one connected paper object vs a part assembled off the body (the old crane's neck)
  const rig = (gap: number) => {
    const r = tagRole(new THREE.Group(), "cast"); r.name = "crane";
    const part = (w: number, h: number, d: number, at: [number, number, number], name: string) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial()); m.position.set(...at); m.name = name; r.add(m); };
    part(0.1, 0.02, 0.5, [0, 0, 0], "crane:body"); part(0.5, 0.01, 0.12, [0.3, 0, 0], "crane:wing"); part(0.03, 0.25, 0.01, [0, 0.12, 0.25 + gap], "crane:neck");
    return r;
  };
  res.push({ name: "loose rig part", want: "PAPER_PART_DETACHED", got: codes(checkRigs(rig(0.45), bands)) });
  res.push({ name: "assembled rig", want: "!PAPER_PART_DETACHED", got: codes(checkRigs(rig(0), bands)) });
  res.push({ name: "one shot size", want: "PAPER_SHOT_SIZE_FLAT", got: codes(checkShotSizes([{ shot: "a", subjectH: 0.1 }, { shot: "b", subjectH: 0.12 }], bands)) });
  res.push({ name: "shots without beats", want: "PAPER_SHOT_NO_BEAT", got: codes(checkStory({ shots: [{ id: 1 }] }, story)) });
  res.push({ name: "no arc", want: "PAPER_NO_ARC", got: codes(checkStory({ shots: [], arc: [{ role: "depart" }] }, story)) });
  res.push({ name: "no title card", want: "PAPER_NO_TITLE_CARD", got: codes(checkStory({ shots: [] }, story)) });
  return res;
}

/**
 * Diagnostic (qa_paper_travel --hits <frame>): the probe's ray grid at one frame as text, one char per ray —
 * role of the first hit + depth bin relative to the hero (F < 0.6x, s subject bin, m mid, f far, . ground, ~ sky).
 * Tuning dressing with this map is data, not guesswork.
 */
/** debugHits on a journey sheet's travel segment (qa_paper_journey --hits <frame>) */
export function debugJourneyHits(frame: number, bands: SceneBands, j: JourneyScene = JOURNEY_SCENE): string[] { return debugHits(frame, bands, planJourney(j).travelScene as unknown as TravelScene); }
export function debugHits(frame: number, bands: SceneBands, scene: TravelScene = TRAVEL_SCENE, ws: WorldState = TRAVEL_WORLD_STATE): string[] {
  const plan = travelFixturePlan(scene, ws);
  const world = createTravelWorld(resolvePaperLook(), plan);
  const cam = new THREE.PerspectiveCamera(TRAVEL.fov, ASPECT, 0.1, 2000);
  world.update(frame, cam);
  world.root.updateMatrixWorld(true);
  const meshes: THREE.Object3D[] = [];
  world.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && roleOf(o) !== "ignore") { let v = true; for (let q: THREE.Object3D | null = o; q; q = q.parent) if (!q.visible) v = false; if (v) meshes.push(o); } });
  let hero: THREE.Object3D | null = null;
  world.root.traverse((o) => { if (!hero && o.userData && roleOf(o) === "hero" && o.children.length) hero = o; });
  const sd = hero ? new THREE.Box3().setFromObject(hero).getCenter(new THREE.Vector3()).distanceTo(cam.position) : 1;
  // the probe's own geometry-aware edges for this frame (far edge follows the top ray's reach)
  const st = probeFrame(world.root, cam, frame, bands);
  const e = bands.depth_bins.slice();
  if (!st.topDown && st.farEdge < e[2]) { e[1] = 1 + ((st.farEdge - 1) * (e[1] - 1)) / (e[2] - 1); e[2] = st.farEdge; }
  const [nx, ny] = bands.rays, ray = new THREE.Raycaster(), out: string[] = [];
  const names = new Map<string, number>();
  for (let j = 0; j < ny; j++) {
    let row = "";
    for (let i = 0; i < nx; i++) {
      ray.setFromCamera(new THREE.Vector2(((i + 0.5) / nx) * 2 - 1, 1 - ((j + 0.5) / ny) * 2), cam);
      const h = ray.intersectObjects(meshes, false).find((x) => roleOf(x.object) !== "wipe");
      if (!h) { row += " "; continue; }
      const r = roleOf(h.object);
      if (r === "sky") { row += "~"; continue; }
      if (r === "ground") { row += "."; continue; }
      const rel = h.distance / sd;
      row += rel < e[0] ? "F" : rel < e[1] ? "s" : rel < e[2] ? "m" : rel < e[3] ? "f" : "x";
      let nm = "?"; for (let q: THREE.Object3D | null = h.object; q; q = q.parent) if (q.name) { nm = q.name; break; }
      { const cl = cloudOf(h.object); if (cl) nm = `${cl.parent?.name ?? "?"}#${cl.id}`; }
      names.set(`${r}:${nm}:${rel < e[0] ? "F" : rel < e[1] ? "s" : rel < e[2] ? "m" : "f"}`, (names.get(`${r}:${nm}:${rel < e[0] ? "F" : rel < e[1] ? "s" : rel < e[2] ? "m" : "f"}`) ?? 0) + 1);
    }
    out.push(row);
  }
  out.push(`subject distance ${sd.toFixed(2)}, camera y ${cam.position.y.toFixed(2)}, pitch ${plan.camera(frame / TRAVEL.fps).pitchDeg.toFixed(1)}, edges ${e.map((x) => x.toFixed(2)).join("/")}${st.topDown ? " top-down" : ""}, layers ${st.layers}`);
  for (const [k, n] of [...names].sort((a, b) => b[1] - a[1]).slice(0, Number(process.env.HITS_TOP ?? 12))) out.push(`  ${String(n).padStart(4)} ${k}`);
  world.dispose();
  return out;
}
