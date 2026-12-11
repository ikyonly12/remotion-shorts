// Node-side shade twin of the paper-world fixture (src/core/paperShade.ts). Bundled and run by
// scripts/qa_paper_light.mjs. Builds the REAL fixture world, steps it to each probe frame, and predicts the media
// numbers the still gates measure (pale colour, milky blacks, tonal range, DOF profile) with the SAME post chain the
// renderer uses (exposure x mood, ACES, PaperGradeEffect with the mood applied). No WebGL, no Chrome.
import * as THREE from "three";
import { createPaperLabWorld, PAPER_LAB_PROBES, PAPER_LAB_SCENES } from "./PaperLab";
import { resolvePaperLook } from "../../core/paperWorld";
import { MOODS } from "../../core/paperMood";
import { FX_IDS } from "../../core/paperFx";
import { dofProfile, shadeFrame, shadePpm, shadeStats, type ShadeGrade, type ShadeResult } from "../../core/paperShade";

type Mood = { exposure_mul: number; sat_mul: number; tint: number[]; contrast: number; vignette: number; lift_mul?: number };
type Shot = { id: number; probe: string; time?: string; mood?: string };

export function runShade(fixture = "C", opts: { w?: number; h?: number; probes?: string[]; ppm?: boolean; keep?: boolean; moodPatch?: Record<string, unknown> } = {}) {
  // tuning tools try mood values in memory (deep merge into config/paper_moods.json's table), restored on return
  const saved = JSON.stringify(MOODS.moods);
  const merge = (a: Record<string, unknown>, b: Record<string, unknown>) => { for (const [k, v] of Object.entries(b)) { if (v && typeof v === "object" && !Array.isArray(v) && a[k] && typeof a[k] === "object") merge(a[k] as Record<string, unknown>, v as Record<string, unknown>); else a[k] = v; } };
  if (opts.moodPatch) merge(MOODS.moods as unknown as Record<string, unknown>, opts.moodPatch);
  try { return shadeAll(fixture, opts); } finally { const back = JSON.parse(saved); for (const k of Object.keys(MOODS.moods)) delete (MOODS.moods as Record<string, unknown>)[k]; Object.assign(MOODS.moods, back); }
}

function shadeAll(fixture: string, opts: { w?: number; h?: number; probes?: string[]; ppm?: boolean; keep?: boolean }) {
  const look = resolvePaperLook();
  const scene = PAPER_LAB_SCENES[fixture] as unknown as { shots: Shot[] };
  const world = createPaperLabWorld(look, fixture);
  const cam = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 120);
  const w = opts.w ?? 54, h = opts.h ?? 96;
  const rows: Record<string, unknown>[] = [];
  const images: { probe: string; ppm: Uint8Array }[] = [];
  const kept: { probe: string; mood: string | null; night: boolean; res: ShadeResult; exposure: number; grade: ShadeGrade; focus: number; lookLift: number; lookSat: number }[] = [];
  PAPER_LAB_PROBES.forEach((p, idx) => {
    if (opts.probes && !opts.probes.includes(p.probe)) return;
    const shot = scene.shots[idx];
    const r = world.update(p.frame, cam) as { focus: number; flash: number; night: boolean; flashColor?: string; mood?: Mood };
    const g = look.grade, night = r.night;
    const grade: ShadeGrade = {
      lift: g.lift * (r.mood?.lift_mul ?? 1), gamma: g.gamma, gain: g.gain, sat: g.saturation * (r.mood?.sat_mul ?? 1),
      warmS: night ? g.night_tint : g.warm_shadows, warmH: night ? g.night_tint : g.warm_highlights,
      contrast: r.mood?.contrast ?? 1, tint: r.mood?.tint ?? [0, 0, 0],
      vigStrength: Math.max(look.vignette.strength, r.mood?.vignette ?? 0), vigSoft: look.vignette.softness,
      flash: r.flash, flashColor: r.flashColor ?? "#fff2db",
    };
    const exposure = g.exposure * (night ? g.night_exposure : 1) * (r.mood?.exposure_mul ?? 1);
    const res = shadeFrame(world.root, cam, {
      w, h, exposure, tone: (look.grade.tone ?? "aces") as "aces", grade,
      // the gunungan wipe is a transition object, not the shot's light
      skip: (o) => { for (let q: THREE.Object3D | null = o; q; q = q.parent) if (q.name === "gunungan") return true; return false; },
    });
    const st = shadeStats(res);
    const dof = dofProfile(res, r.focus, look.dof);
    rows.push({ fixture, probe: p.probe, frame: p.frame, shot: shot?.id, mood: shot?.mood ?? null, time: shot?.time ?? "day", exposure: +exposure.toFixed(3), focus: +r.focus.toFixed(2), ...Object.fromEntries(Object.entries({ ...st, ...dof }).map(([k, v]) => [k, +(+v).toFixed(3)])) });
    if (opts.keep) kept.push({ probe: p.probe, mood: shot?.mood ?? null, night, res, exposure, grade, focus: r.focus, lookLift: g.lift, lookSat: g.saturation });
    if (opts.ppm) images.push({ probe: p.probe, ppm: shadePpm(res, 4) });
  });
  world.dispose();
  return { rows, images, kept };
}
export { regrade, shadeStats, shadePpm, postTwin } from "../../core/paperShade";

/** FX smoke test (qa_paper_light.mjs --fx): each config/paper_fx.json system, switched on at weight 1 in one probe of
 *  the fixture, must build, show pieces in the frame, move ONLY on the stop-motion steps, stay within reach of the
 *  focus, and (fire) bring a practical light. Also shades one twin image per FX for a human look. */
export function runFx(fixture = "C", probeName = "07_loop", opts: { ppm?: boolean; w?: number; h?: number } = {}) {
  const look = resolvePaperLook();
  const scene = PAPER_LAB_SCENES[fixture] as unknown as { shots: Shot[]; fps?: number };
  const idx = PAPER_LAB_PROBES.findIndex((p) => p.probe === probeName);
  const probe = PAPER_LAB_PROBES[idx];
  const mood = scene.shots[idx]?.mood ?? "hangat_kampung";
  const findings: { code: string; where: string; msg: string; finding: string[] }[] = [];
  const rows: Record<string, unknown>[] = [];
  const images: { probe: string; ppm: Uint8Array }[] = [];
  const fps = scene.fps ?? 30, hold = fps / look.motion.fps;
  const saved = JSON.stringify(MOODS.moods);
  try {
    for (const id of FX_IDS) {
      const m = MOODS.moods[mood] as unknown as { atmos: Record<string, number> };
      m.atmos = { [id]: 1 };
      const world = createPaperLabWorld(look, fixture);
      const cam = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 120);
      const where = `fx ${id} (${probeName}, mood ${mood})`;
      const F = (code: string, msg: string, finding = ["H1"]) => findings.push({ code, where, msg: `${where}: ${msg} (findings ${finding.join(", ")})`, finding });
      const sys = () => world.root.getObjectByName(`atmos:${id}`);
      const pieces = () => { const out: THREE.Object3D[] = []; sys()?.traverse((o) => { if ((o as THREE.Mesh).isMesh && visibleChain(o)) out.push(o); }); return out; };
      const snap = () => pieces().map((o) => o.getWorldPosition(new THREE.Vector3()).toArray().map((x) => x.toFixed(4)).join(",") + o.getWorldQuaternion(new THREE.Quaternion()).toArray().map((x) => x.toFixed(4)).join(",") + o.getWorldScale(new THREE.Vector3()).toArray().map((x) => x.toFixed(4)).join(",")).join("|");
      // align to a step start so f -> f+hold-1 is inside one held drawing
      const f0 = Math.floor(probe.frame / hold) * hold;
      const at = (f: number) => { const r = world.update(f, cam); world.root.updateMatrixWorld(true); cam.updateMatrixWorld(true); return r; };
      const r0 = at(f0);
      if (!sys()) { F("PAPER_FX_MISSING", "system not mounted in the atmosphere"); world.dispose(); continue; }
      const ps = pieces();
      const focus = new THREE.Vector3();
      const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      const inFrame = ps.filter((o) => frustum.containsPoint(o.getWorldPosition(new THREE.Vector3()))).length;
      void focus;
      const s0 = snap();
      const sHeld = hold > 1 ? (at(f0 + hold - 1), snap()) : s0;
      const sNext = (at(f0 + hold), snap());
      const sFar = (at(f0 + 4 * hold), snap());
      if (!ps.length) F("PAPER_FX_EMPTY", "weight 1 shows no pieces");
      if (inFrame === 0) F("PAPER_FX_OFFFRAME", `none of ${ps.length} pieces is in the probe frame`, ["H1", "H4"]);
      if (sHeld !== s0) F("PAPER_FX_OFF_STEP", `pieces move inside a held drawing (frames ${f0}..${f0 + hold - 1}): paper FX must step at look.motion.fps ${look.motion.fps}`, ["H1"]);
      if (sNext === s0 && sFar === s0) F("PAPER_FX_STILL", "pieces never move over 4 steps", ["H1", "H4"]);
      at(f0);
      let practical = 0;
      sys()!.traverse((o) => { const L = o as THREE.PointLight; if (L.isLight && L.intensity > 0 && visibleChain(L)) practical++; });
      if (id === "fire" && !practical) F("PAPER_FX_NO_LIGHT", "fire gives no light (a practical PointLight)", ["E3"]);
      rows.push({ fx: id, pieces: ps.length, in_frame: inFrame, moves: sNext !== s0 || sFar !== s0, held: sHeld === s0, practical });
      if (opts.ppm) {
        const g = look.grade, night = r0.night, md = (r0 as { mood?: Mood }).mood;
        const res = shadeFrame(world.root, cam, { w: opts.w ?? 54, h: opts.h ?? 96, exposure: g.exposure * (night ? g.night_exposure : 1) * (md?.exposure_mul ?? 1), tone: "aces", grade: {
          lift: g.lift * (md?.lift_mul ?? 1), gamma: g.gamma, gain: g.gain, sat: g.saturation * (md?.sat_mul ?? 1), warmS: night ? g.night_tint : g.warm_shadows, warmH: night ? g.night_tint : g.warm_highlights,
          contrast: md?.contrast ?? 1, tint: md?.tint ?? [0, 0, 0], vigStrength: Math.max(look.vignette.strength, md?.vignette ?? 0), vigSoft: look.vignette.softness, flash: 0, flashColor: "#fff2db" } });
        images.push({ probe: `fx_${id}`, ppm: shadePpm(res, 4) });
      }
      world.dispose();
    }
  } finally {
    const back = JSON.parse(saved); for (const k of Object.keys(MOODS.moods)) delete (MOODS.moods as Record<string, unknown>)[k]; Object.assign(MOODS.moods, back);
  }
  return { rows, findings, images, frame: probe.frame, mood };
}
const visibleChain = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
