#!/usr/bin/env node
/**
 * qa_paperworld.mjs — T0 static gate of the paper-world 3D style lab (style-lab skill, TUNING_LOOP.md section 0).
 * Runs before every lab stills/clip job (scripts/check_and_render.py --stage lab-stills|clip).
 *
 *   [PAPER_LOOK_SCHEMA]       config/looks.json engine_looks.paper_diorama3d missing a group/key, or a value outside its sane range
 *   [PAPER_LOOK_LOCKED]       look status LOCKED but its hash differs from docs/style_lab/paperworld/LOCK.json (episodes may not edit a locked look)
 *   [PAPER_SCENE_SCHEMA]      fixture scene.json shot without a known place, time day|night, camera from/to pos/look, or cast
 *   [PAPER_PROBES_DRIFT]      lab.json probes differ from the fixture timeline (mid-segment, loop probe = last frame) or probe names differ
 *   [PAPER_REF_FRAME_MISSING] a probe has no paired reference frame ref_frames/<probe>.png
 *   [PAPER_GRID_SCHEMA]       grid_status.json does not list exactly the probes, or a verdict is not todo|fail|pass
 *
 *   node scripts/qa_paperworld.mjs [--lab paperworld]      exit 1 on any finding
 *   node scripts/qa_paperworld.mjs --self-test              every broken variant must fail with its own CODE
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const J = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), "utf8"));

const RANGES = {
  "edge.depth_scale": [0.2, 4], "fibre.tile_m": [0.05, 10], "fibre.strength": [0, 0.5], "fibre.bump": [0, 0.1], "fibre.streak": [0, 2], "fibre.seed": [0, 1e9],
  "light.key.intensity": [0, 20], "light.key.az_deg": [-180, 180], "light.key.el_deg": [2, 89], "light.fill.intensity": [0, 10],
  "light.shadow.radius": [0, 30], "light.shadow.map": [256, 8192], "light.shadow.bias": [-0.01, 0.01], "light.shadow.normal_bias": [0, 0.2],
  "light.night.key_intensity": [0, 10], "light.night.fill_intensity": [0, 10], "light.night.practical_intensity": [0, 100], "light.glow.intensity": [0, 50], "light.glow.light": [0, 100],
  "grade.lift": [-0.1, 0.3], "grade.gamma": [0.5, 2], "grade.gain": [0.5, 1.5], "grade.saturation": [0, 2], "grade.exposure": [0.2, 4], "grade.night_exposure": [0.2, 2],
  "dof.c_inf": [0, 60], "dof.max_coc": [0, 60], "dof.near_scale": [0, 4],
  "bloom.intensity": [0, 5], "bloom.threshold": [0, 2], "bloom.smoothing": [0, 1],
  "vignette.strength": [0, 1], "vignette.softness": [0.05, 1.5], "grain.amount": [0, 0.08], "grain.cell_px": [0.5, 8],
  "camera.fov": [10, 90], "camera.speed_scale": [0.1, 5],
  // living paper (L172): stepped motion rate 8-15 fps (stop-motion feel, never 30), gentle wind, quick pop-ups
  "motion.fps": [8, 15], "motion.wind_deg": [0.3, 8], "motion.wind_period_s": [1, 10], "motion.wind_wave_m": [1, 40], "motion.spin_period_s": [2, 40], "motion.idle_deg": [0.5, 15], "motion.flicker": [0, 0.6], "motion.popup_s": [0.2, 1.5], "motion.popup_stagger_s": [0, 0.3], "motion.blink_period_s": [1.5, 8],
};
const COLORS = ["edge.color", "light.key.color", "light.fill.sky", "light.fill.ground", "light.night.key_color", "light.night.practical_color", "light.night.fill_sky", "light.night.fill_ground", "light.glow.color"];
const VEC3 = ["grade.warm_shadows", "grade.warm_highlights", "grade.night_tint"];
const get = (o, k) => k.split(".").reduce((a, p) => (a == null ? undefined : a[p]), o);

export function checkLook(look, lock) {
  const out = [];
  if (!look) return [{ code: "PAPER_LOOK_SCHEMA", where: "config/looks.json", what: "engine_looks.paper_diorama3d missing", fix: "restore the look block" }];
  for (const [k, [lo, hi]] of Object.entries(RANGES)) {
    const v = get(look, k);
    if (typeof v !== "number" || !Number.isFinite(v) || v < lo || v > hi)
      out.push({ code: "PAPER_LOOK_SCHEMA", where: k, what: `value ${JSON.stringify(v)} not a number in [${lo}, ${hi}]`, fix: `set ${k} inside its range` });
  }
  if (!["aces", "neutral", "agx"].includes(look.grade?.tone)) out.push({ code: "PAPER_LOOK_SCHEMA", where: "grade.tone", what: `tone mapper ${JSON.stringify(look.grade?.tone)}`, fix: "aces | neutral | agx (three.js tone mappers, simulated offline by style-lab regrade.py)" });
  for (const k of COLORS) if (!/^#[0-9a-f]{6}$/i.test(get(look, k) ?? "")) out.push({ code: "PAPER_LOOK_SCHEMA", where: k, what: "not a #rrggbb colour", fix: "use #rrggbb" });
  for (const k of VEC3) { const v = get(look, k); if (!Array.isArray(v) || v.length !== 3 || v.some((x) => typeof x !== "number" || Math.abs(x) > 0.2)) out.push({ code: "PAPER_LOOK_SCHEMA", where: k, what: "needs 3 numbers |x| <= 0.2", fix: "fix the vector" }); }
  if (look.status === "LOCKED") {
    const h = crypto.createHash("sha256").update(JSON.stringify(look)).digest("hex");
    if (!lock || lock.sha256 !== h) out.push({ code: "PAPER_LOOK_LOCKED", where: "paper_diorama3d", what: `locked look changed (hash ${h.slice(0, 12)} vs lock ${lock?.sha256?.slice(0, 12) ?? "none"})`, fix: "revert the look file, or start a new style version (style-lab S3)" });
  }
  return out;
}

export function checkScene(scene) {
  const out = [];
  const isV3 = (v) => Array.isArray(v) && v.length === 3 && v.every((x) => typeof x === "number");
  (scene.shots ?? []).forEach((s) => {
    const w = `shot ${s.id}`;
    if (!scene.places?.[s.place]) out.push({ code: "PAPER_SCENE_SCHEMA", where: w, what: `unknown place "${s.place}"`, fix: "use a place from places{}" });
    if (!["day", "night"].includes(s.time)) out.push({ code: "PAPER_SCENE_SCHEMA", where: w, what: `time "${s.time}"`, fix: "time must be day|night" });
    for (const e of ["from", "to"]) if (!isV3(s.camera?.[e]?.pos) || !isV3(s.camera?.[e]?.look)) out.push({ code: "PAPER_SCENE_SCHEMA", where: w, what: `camera.${e} needs pos+look [x,y,z]`, fix: "author the camera" });
    if (!Array.isArray(s.cast) || !s.cast.length) out.push({ code: "PAPER_SCENE_SCHEMA", where: w, what: "no cast row", fix: "add the puppet row" });
  });
  if (!scene.shots?.length) out.push({ code: "PAPER_SCENE_SCHEMA", where: "scene", what: "no shots", fix: "add shots" });
  return out;
}

export function expectedProbes(scene) {
  const n = scene.shots.length, seg = scene.segment_frames;
  return scene.shots.map((s, i) => ({ probe: s.probe, frame: i === n - 1 ? n * seg - 1 : i * seg + seg / 2 }));
}

export function checkLab(lab, scene, refExists, grid) {
  const out = [];
  const exp = expectedProbes(scene);
  if (JSON.stringify(exp) !== JSON.stringify(lab.probes)) out.push({ code: "PAPER_PROBES_DRIFT", where: "lab.json probes", what: `expected ${JSON.stringify(exp)}`, fix: "probes follow the fixture timeline; never move a probe between iterations" });
  for (const p of lab.probes ?? []) if (!refExists(p.probe)) out.push({ code: "PAPER_REF_FRAME_MISSING", where: p.probe, what: `ref_frames/${p.probe}.png missing`, fix: "pick a reference frame of the same kind" });
  const names = (lab.probes ?? []).map((p) => p.probe).sort();
  const gk = Object.keys(grid?.probes ?? {}).sort();
  if (JSON.stringify(names) !== JSON.stringify(gk)) out.push({ code: "PAPER_GRID_SCHEMA", where: "grid_status.json", what: `probes ${gk.join(",")} != ${names.join(",")}`, fix: "list every probe once" });
  for (const [k, v] of Object.entries(grid?.probes ?? {})) if (!["todo", "fail", "pass"].includes(v)) out.push({ code: "PAPER_GRID_SCHEMA", where: k, what: `verdict "${v}"`, fix: "todo|fail|pass" });
  return out;
}

function runAll(labId) {
  const labDir = path.join("docs", "style_lab", labId);
  const lab = J(path.join(labDir, "lab.json"));
  const look = J("config/looks.json").engine_looks?.paper_diorama3d;
  const lockPath = path.join(ROOT, labDir, "LOCK.json");
  const lock = fs.existsSync(lockPath) ? JSON.parse(fs.readFileSync(lockPath, "utf8")) : null;
  const scene = J(lab.scene);
  const grid = J(lab.grid_status);
  const refExists = (p) => fs.existsSync(path.join(ROOT, lab.ref_frames, `${p}.png`));
  // extra fixtures (other stories / worlds) share the probe frames: each must pass the scene schema and give the same probes
  const extra = Object.entries(lab.extra_scenes ?? {}).flatMap(([id, f]) => {
    const sc = J(f);
    const drift = JSON.stringify(expectedProbes(sc)) !== JSON.stringify(lab.probes)
      ? [{ code: "PAPER_PROBES_DRIFT", where: `fixture ${id} (${f})`, what: "its probes/frames differ from lab.json probes", fix: "same shot count, probe names and segment_frames as fixture A" }] : [];
    return [...checkScene(sc).map((x) => ({ ...x, where: `fixture ${id} ${x.where}` })), ...drift];
  });
  return [...checkLook(look, lock), ...checkScene(scene), ...checkLab(lab, scene, refExists, grid), ...extra];
}

function selfTest() {
  const lab = J("docs/style_lab/paperworld/lab.json");
  const look = J("config/looks.json").engine_looks.paper_diorama3d;
  const scene = J(lab.scene);
  const grid = J(lab.grid_status);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const ok = () => true;
  const cases = [
    ["PAPER_LOOK_SCHEMA", () => { const l = clone(look); delete l.dof.c_inf; return checkLook(l, null); }],
    ["PAPER_LOOK_SCHEMA", () => { const l = clone(look); l.grade.saturation = 9; return checkLook(l, null); }],
    ["PAPER_LOOK_SCHEMA", () => { const l = clone(look); l.grade.tone = "filmic"; return checkLook(l, null); }],
    ["PAPER_LOOK_LOCKED", () => { const l = clone(look); l.status = "LOCKED"; return checkLook(l, { sha256: "0" }); }],
    ["PAPER_SCENE_SCHEMA", () => { const s = clone(scene); s.shots[1].place = "nowhere"; return checkScene(s); }],
    ["PAPER_SCENE_SCHEMA", () => { const s = clone(scene); s.shots[2].time = "dusk"; return checkScene(s); }],
    ["PAPER_PROBES_DRIFT", () => { const l = clone(lab); l.probes[0].frame = 31; return checkLab(l, scene, ok, grid); }],
    ["PAPER_REF_FRAME_MISSING", () => checkLab(lab, scene, (p) => p !== "04_night", grid)],
    ["PAPER_GRID_SCHEMA", () => { const g = clone(grid); g.probes["01_hero_closeup"] = "maybe"; return checkLab(lab, scene, ok, g); }],
  ];
  let bad = 0;
  for (const [code, fn] of cases) {
    const got = fn().map((f) => f.code);
    const pass = got.includes(code);
    if (!pass) bad++;
    console.log(`${pass ? "ok  " : "FAIL"} ${code} <- ${got.join(",") || "(nothing)"}`);
  }
  const clean = [...checkLook(look, null), ...checkScene(scene), ...checkLab(lab, scene, ok, grid)];
  if (clean.length) { bad++; console.log("FAIL clean fixture has findings:", clean); } else console.log("ok   clean fixture passes");
  console.log(bad ? `[PAPERWORLD SELF-TEST FAIL] ${bad}` : `[PAPERWORLD SELF-TEST PASS] ${cases.length + 1} cases`);
  process.exit(bad ? 1 : 0);
}

if (process.argv.includes("--self-test")) selfTest();
else {
  const i = process.argv.indexOf("--lab");
  const labId = i > 0 ? process.argv[i + 1] : "paperworld";
  const f = runAll(labId);
  for (const x of f) console.log(`${x.code} ${x.where}: ${x.what}\n  FIX: ${x.fix}`);
  console.log(f.length ? `[PAPERWORLD QA FAIL] ${f.length} finding(s)` : "[PAPERWORLD QA PASS] look schema, fixture scene, probes, reference frames, grid status");
  process.exit(f.length ? 1 : 0);
}
