#!/usr/bin/env node
/**
 * qa_paperworld.mjs — T0 static gate of the paper-world 3D style lab (style-lab skill, TUNING_LOOP.md section 0).
 * Runs before every lab stills/clip job (scripts/check_and_render.py --stage lab-stills|clip).
 *
 *   [PAPER_LOOK_SCHEMA]       config/looks.json engine_looks.paper_diorama3d missing a group/key, or a value outside its sane range
 *   [PAPER_LOOK_LOCKED]       look status LOCKED but its hash differs from docs/style_lab/paperworld/LOCK.json (episodes may not edit a locked look)
 *   [PAPER_SCENE_SCHEMA]      fixture scene.json shot without a known place, time day|night, camera from/to pos/look, or cast
 *   [PAPER_PROBES_DRIFT]      lab.json probes differ from the fixture timeline (mid-segment, loop probe = last frame) or probe names differ
 *   [PAPER_REF_FRAME_MISSING] a probe has no paired reference frame <ref_frames>/<probe>.png (only checked when the
 *                             local ref dir exists; a fresh clone reports [PAPER_REF_LOCAL_MISSING] and goes on)
 *   [PAPER_REF_COMMITTED]     lab.json ref_frames points inside the repo: third-party reference frames live ONLY in the
 *                             gitignored local/ref/<style>/ (public repo, copyright — MASTER_PLAN 6.5)
 *   [PAPER_GRID_SCHEMA]       grid_status.json does not list exactly the probes, or a verdict is not todo|fail|pass
 *   [PAPER_MAP_SCHEMA]        config/paper_map.json (the ONE Nusantara travel map): island outline, region / pin / landmark
 *                             off its island (a boat landmark must float), unknown mood, bad colour, duplicate id
 *   [PAPER_WORLD_STATE_SCHEMA] config/paper_world_state.json: last_pos not [lon, lat] in the map, unknown region, or
 *                             last_pos is not where the last recorded episode landed (it is written by qa_paper_travel --record)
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
  if (lab.ref_frames && !/^local\//.test(lab.ref_frames)) out.push({ code: "PAPER_REF_COMMITTED", where: "lab.json ref_frames", what: `${lab.ref_frames} is inside the repo`, fix: "move the frames to the gitignored local/ref/<style>/ and point ref_frames there" });
  for (const p of lab.probes ?? []) if (!refExists(p.probe)) out.push({ code: "PAPER_REF_FRAME_MISSING", where: p.probe, what: `${lab.ref_frames}/${p.probe}.png missing`, fix: "pick a reference frame of the same kind (kept in local/, never committed)" });
  const names = (lab.probes ?? []).map((p) => p.probe).sort();
  const gk = Object.keys(grid?.probes ?? {}).sort();
  if (JSON.stringify(names) !== JSON.stringify(gk)) out.push({ code: "PAPER_GRID_SCHEMA", where: "grid_status.json", what: `probes ${gk.join(",")} != ${names.join(",")}`, fix: "list every probe once" });
  for (const [k, v] of Object.entries(grid?.probes ?? {})) if (!["todo", "fail", "pass"].includes(v)) out.push({ code: "PAPER_GRID_SCHEMA", where: k, what: `verdict "${v}"`, fix: "todo|fail|pass" });
  return out;
}

// ---------------------------------------------------------------- travel map + world state (paperMap.ts / paperTravel.ts)
const inPoly = (x, y, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const HEX = /^#[0-9a-f]{6}$/i;
const LANDMARKS = ["gunung_api", "rumah_gadang", "joglo", "candi", "pura", "rumah_betang", "tongkonan", "honai", "pinisi"], SEA_MARKS = ["pinisi"];
export function checkMap(map, moodIds) {
  const out = [];
  const f = (where, what, fix) => out.push({ code: "PAPER_MAP_SCHEMA", where, what, fix });
  const ll = (v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number" && Number.isFinite(x));
  if (!ll(map.origin) || !(map.deg_units > 0)) f("map", "origin [lon, lat] and deg_units > 0 required", "restore them");
  const inB = (p) => ll(p) && p[0] >= map.bounds.lon[0] && p[0] <= map.bounds.lon[1] && p[1] >= map.bounds.lat[0] && p[1] <= map.bounds.lat[1];
  for (const k of ["deep", "shallow", "engrave", "pencil"]) if (!HEX.test(map.sea?.[k] ?? "")) f(`sea.${k}`, "not #rrggbb", "use #rrggbb");
  for (const k of ["paper", "line", "hatch"]) if (!HEX.test(map.pencil?.[k] ?? "")) f(`pencil.${k}`, "not #rrggbb", "use #rrggbb");
  const ids = new Set();
  for (const i of map.islands ?? []) {
    if (ids.has(i.id)) f(`island ${i.id}`, "duplicate id", "unique ids");
    ids.add(i.id);
    if (!Array.isArray(i.outline) || i.outline.length < 3 || !i.outline.every(inB)) f(`island ${i.id}`, "outline needs >= 3 [lon, lat] points inside bounds", "fix the outline");
  }
  const land = (p) => (map.islands ?? []).some((i) => inPoly(p[0], p[1], i.outline));
  const rids = new Set();
  for (const r of map.regions ?? []) {
    const w = `region ${r.id}`;
    if (rids.has(r.id)) f(w, "duplicate id", "unique ids");
    rids.add(r.id);
    if (!ids.has(r.island)) f(w, `island "${r.island}" unknown`, "one of the islands");
    for (const x of r.islands ?? []) if (!ids.has(x)) f(w, `islands: "${x}" unknown`, "one of the islands");
    if (!ll(r.centre) || !land(r.centre)) f(w, `centre ${JSON.stringify(r.centre)} is not on land`, "put the centre on its island");
    if (!(r.radius_deg > 0)) f(w, "radius_deg must be > 0", "set a radius");
    for (const k of ["land", "highland", "accent", "roof"]) if (!HEX.test(r.palette?.[k] ?? "")) f(`${w} palette.${k}`, "not #rrggbb", "use #rrggbb");
    if (!moodIds.includes(r.mood)) f(w, `mood "${r.mood}" unknown`, `one of ${moodIds.join(", ")}`);
    for (const l of r.landmarks ?? []) {
      if (!LANDMARKS.includes(l.kind)) f(w, `landmark kind "${l.kind}" unknown`, `one of ${LANDMARKS.join(", ")} (built in paperMap.ts buildLandmark)`);
      else if (!ll(l.at)) f(w, `landmark ${l.kind} needs at [lon, lat]`, "set it");
      else if (SEA_MARKS.includes(l.kind) === land(l.at)) f(w, `landmark ${l.kind} at [${l.at}] is ${land(l.at) ? "on land" : "at sea"}`, SEA_MARKS.includes(l.kind) ? "a boat floats: move it off the coast" : "move it onto its island");
    }
  }
  const pids = new Set();
  for (const p of map.pins ?? []) {
    if (pids.has(p.id)) f(`pin ${p.id}`, "duplicate id", "unique ids");
    pids.add(p.id);
    if (!rids.has(p.region)) f(`pin ${p.id}`, `region "${p.region}" unknown`, "one of the regions");
    if (!ll(p.at) || !land(p.at)) f(`pin ${p.id}`, `at ${JSON.stringify(p.at)} is not on land`, "a dongeng pin stands on land");
    else {
      // a pin stands on the island of its region (a wrong region = wrong palette, mood, houses at the landing)
      const reg = (map.regions ?? []).find((r) => r.id === p.region), own = reg ? [reg.island, ...(reg.islands ?? [])] : [];
      const isls = (map.islands ?? []).filter((i) => own.includes(i.id));
      if (isls.length && !isls.some((i) => inPoly(p.at[0], p.at[1], i.outline))) out.push({ code: "PAPER_PIN_WRONG_ISLAND", where: `pin ${p.id}`, what: `at [${p.at}] is not on ${own.join(" / ")}, the island(s) of region ${p.region}`, fix: "the region of the island the tale belongs to (or list the island in the region's islands)" });
    }
  }
  // giant map (MASTER_PLAN 6.2): an island is a world of its own, not one dot: the densest island carries >= pins_min
  const per = {};
  for (const p of map.pins ?? []) { const isl = (map.islands ?? []).find((i) => ll(p.at) && inPoly(p.at[0], p.at[1], i.outline)); if (isl) per[isl.id] = (per[isl.id] ?? 0) + 1; }
  const top = Math.max(0, ...Object.values(per));
  if ((map.pins_min_per_island ?? 0) > top) out.push({ code: "PAPER_PIN_DENSITY", where: "pins", what: `the densest island has ${top} dongeng pin(s) < ${map.pins_min_per_island}`, fix: "add the island's tales (verified, region + location) to config/paper_map.json pins" });
  const lids = new Set();
  for (const lb of map.map_labels ?? []) {
    if (lids.has(lb.id)) f(`map_label ${lb.id}`, "duplicate id", "unique ids");
    lids.add(lb.id);
    if (!lb.text || !String(lb.text).trim()) f(`map_label ${lb.id}`, "empty text", "give the island / sea label readable text");
    if (!["island", "region", "sea"].includes(lb.kind)) f(`map_label ${lb.id}`, `kind "${lb.kind}" unknown`, "island | region | sea");
    if (!inB(lb.at)) f(`map_label ${lb.id}`, `at ${JSON.stringify(lb.at)} outside bounds`, "place inside bounds");
  }
  return out;
}
export function checkWorldState(ws, map) {
  const out = [];
  const f = (where, what, fix) => out.push({ code: "PAPER_WORLD_STATE_SCHEMA", where, what, fix });
  const rids = (map.regions ?? []).map((r) => r.id);
  const ok = Array.isArray(ws.last_pos) && ws.last_pos.length === 2 && ws.last_pos[0] >= map.bounds.lon[0] && ws.last_pos[0] <= map.bounds.lon[1] && ws.last_pos[1] >= map.bounds.lat[0] && ws.last_pos[1] <= map.bounds.lat[1];
  if (!ok) f("last_pos", `${JSON.stringify(ws.last_pos)} is not a [lon, lat] inside the map`, "never hand-edit: qa_paper_travel.mjs --record writes it");
  if (ws.last_region !== null && !rids.includes(ws.last_region)) f("last_region", `"${ws.last_region}" unknown`, "a region id or null");
  for (const v of ws.visited ?? []) if (!rids.includes(v)) f("visited", `"${v}" unknown`, "region ids only");
  const slugs = (ws.episodes ?? []).map((e) => e.slug);
  if (new Set(slugs).size !== slugs.length) f("episodes", "a slug is recorded twice", "one row per episode");
  const last = (ws.episodes ?? []).at(-1);
  if (last && ok) {
    const pin = (map.pins ?? []).find((p) => p.id === last.to), reg = (map.regions ?? []).find((r) => r.id === last.to);
    const to = pin?.at ?? reg?.centre ?? (Array.isArray(last.to) ? last.to : null);
    if (!to) f(`episode ${last.slug}`, `to "${last.to}" is no pin / region`, "a pin id");
    else if (Math.hypot(to[0] - ws.last_pos[0], to[1] - ws.last_pos[1]) > 0.05) f("last_pos", `[${ws.last_pos}] is not where the last episode (${last.slug}) landed [${to}]`, "the next episode must open where the last one ended: re-run --record, never hand-edit");
  }
  return out;
}
/** relief of the map (config/paper_world_relief.json): mountains + lakes on land, river paths on land (the mouth may sit
 * on the coast: within mouth_deg of land), unique ids, known kinds */
export function checkRelief(rel, map) {
  const out = [];
  const f = (where, what, fix) => out.push({ code: "PAPER_RELIEF_SCHEMA", where, what, fix });
  const ll = (v) => Array.isArray(v) && v.length === 2 && v.every((x) => typeof x === "number" && Number.isFinite(x));
  const land = (p) => (map.islands ?? []).some((i) => inPoly(p[0], p[1], i.outline));
  const nearLand = (p, d) => land(p) || [[d, 0], [-d, 0], [0, d], [0, -d]].some(([a, b]) => land([p[0] + a, p[1] + b]));
  const ids = new Set();
  const id = (w, x) => { if (ids.has(x)) f(w, "duplicate id", "unique ids"); ids.add(x); };
  for (const m of rel.mountains ?? []) {
    id(`mountain ${m.id}`, m.id);
    if (!["gunung_api", "gunung"].includes(m.kind)) f(`mountain ${m.id}`, `kind "${m.kind}"`, "gunung_api | gunung");
    if (!ll(m.at) || !land(m.at)) f(`mountain ${m.id}`, `at ${JSON.stringify(m.at)} is not on land`, "move it onto its island");
  }
  for (const l of rel.lakes ?? []) {
    id(`lake ${l.id}`, l.id);
    if (!ll(l.at) || !land(l.at)) f(`lake ${l.id}`, `at ${JSON.stringify(l.at)} is not on land`, "a lake lies inland");
    if (!(l.radius_deg > 0 && l.radius_deg < 0.5)) f(`lake ${l.id}`, `radius_deg ${l.radius_deg}`, "0 < radius_deg < 0.5");
  }
  for (const r of rel.rivers ?? []) {
    id(`river ${r.id}`, r.id);
    if (!Array.isArray(r.path) || r.path.length < 2 || !r.path.every(ll)) f(`river ${r.id}`, "path needs >= 2 [lon, lat]", "fix the path");
    else r.path.forEach((p, i) => { if (!(i === r.path.length - 1 ? nearLand(p, rel.mouth_deg ?? 0.3) : land(p))) f(`river ${r.id}`, `point ${i} [${p}] is ${i === r.path.length - 1 ? "far from the coast" : "at sea"}`, "a river runs on land and ends at the coast"); });
    if (!(r.width_deg > 0 && r.width_deg < 0.2)) f(`river ${r.id}`, `width_deg ${r.width_deg}`, "0 < width_deg < 0.2");
  }
  return out;
}
const travelChecks = () => {
  const map = J("config/paper_map.json"), moods = Object.keys(J("config/paper_moods.json").moods);
  return [...checkMap(map, moods), ...checkRelief(J("config/paper_world_relief.json"), map), ...checkWorldState(J("config/paper_world_state.json"), map), ...checkWorldState(J("src/lab/paperworld/world_state_fixture.json"), map).map((x) => ({ ...x, where: `fixture ${x.where}` }))];
};

function runAll(labId) {
  const labDir = path.join("docs", "style_lab", labId);
  const lab = J(path.join(labDir, "lab.json"));
  const look = J("config/looks.json").engine_looks?.paper_diorama3d;
  const lockPath = path.join(ROOT, labDir, "LOCK.json");
  const lock = fs.existsSync(lockPath) ? JSON.parse(fs.readFileSync(lockPath, "utf8")) : null;
  const scene = J(lab.scene);
  const grid = J(lab.grid_status);
  // reference frames are third-party: they live only in the gitignored local/ dir. A clone without them still gates
  // everything else (report-only line), the local measure step (check_and_render lab_measure) then skips itself.
  const refDir = path.join(ROOT, lab.ref_frames ?? "local/ref/none");
  const haveRefs = fs.existsSync(refDir);
  if (!haveRefs) console.log(`[PAPER_REF_LOCAL_MISSING] ${lab.ref_frames} not on this machine (report-only: copy the reference frames there to measure against them)`);
  const refExists = (p) => !haveRefs || fs.existsSync(path.join(refDir, `${p}.png`));
  // extra fixtures (other stories / worlds) share the probe frames: each must pass the scene schema and give the same probes
  const extra = Object.entries(lab.extra_scenes ?? {}).flatMap(([id, f]) => {
    const sc = J(f);
    const drift = JSON.stringify(expectedProbes(sc)) !== JSON.stringify(lab.probes)
      ? [{ code: "PAPER_PROBES_DRIFT", where: `fixture ${id} (${f})`, what: "its probes/frames differ from lab.json probes", fix: "same shot count, probe names and segment_frames as fixture A" }] : [];
    return [...checkScene(sc).map((x) => ({ ...x, where: `fixture ${id} ${x.where}` })), ...drift];
  });
  return [...checkLook(look, lock), ...checkScene(scene), ...checkLab(lab, scene, refExists, grid), ...extra, ...travelChecks()];
}

function selfTest() {
  const lab = J("docs/style_lab/paperworld/lab.json");
  const look = J("config/looks.json").engine_looks.paper_diorama3d;
  const scene = J(lab.scene);
  const grid = J(lab.grid_status);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const ok = () => true;
  const pmap = J("config/paper_map.json"), moodIds = Object.keys(J("config/paper_moods.json").moods), wsFix = J("src/lab/paperworld/world_state_fixture.json");
  const cases = [
    ["PAPER_LOOK_SCHEMA", () => { const l = clone(look); delete l.dof.c_inf; return checkLook(l, null); }],
    ["PAPER_LOOK_SCHEMA", () => { const l = clone(look); l.grade.saturation = 9; return checkLook(l, null); }],
    ["PAPER_LOOK_SCHEMA", () => { const l = clone(look); l.grade.tone = "filmic"; return checkLook(l, null); }],
    ["PAPER_LOOK_LOCKED", () => { const l = clone(look); l.status = "LOCKED"; return checkLook(l, { sha256: "0" }); }],
    ["PAPER_SCENE_SCHEMA", () => { const s = clone(scene); s.shots[1].place = "nowhere"; return checkScene(s); }],
    ["PAPER_SCENE_SCHEMA", () => { const s = clone(scene); s.shots[2].time = "dusk"; return checkScene(s); }],
    ["PAPER_PROBES_DRIFT", () => { const l = clone(lab); l.probes[0].frame = 31; return checkLab(l, scene, ok, grid); }],
    ["PAPER_REF_FRAME_MISSING", () => checkLab(lab, scene, (p) => p !== "04_night", grid)],
    ["PAPER_REF_COMMITTED", () => checkLab({ ...lab, ref_frames: "docs/style_lab/paperworld/ref_frames" }, scene, () => true, grid)],
    ["PAPER_GRID_SCHEMA", () => { const g = clone(grid); g.probes["01_hero_closeup"] = "maybe"; return checkLab(lab, scene, ok, g); }],
    ["PAPER_MAP_SCHEMA", () => { const m = clone(pmap); m.pins[0].at = [112.0, -5.0]; return checkMap(m, moodIds); }],               // pin in the Java Sea
    ["PAPER_MAP_SCHEMA", () => { const m = clone(pmap); m.regions[1].landmarks[2].at = m.regions[1].landmarks[0].at; return checkMap(m, moodIds); }], // boat on land
    ["PAPER_MAP_SCHEMA", () => { const m = clone(pmap); if (m.map_labels?.[0]) m.map_labels[0].text = "  "; return checkMap(m, moodIds); }],               // empty map label
    ["PAPER_MAP_SCHEMA", () => { const m = clone(pmap); m.regions[0].mood = "gembira_sekali"; return checkMap(m, moodIds); }],
    ["PAPER_PIN_WRONG_ISLAND", () => { const m = clone(pmap); m.pins.find((p) => p.id === "malin_kundang").region = "jawa_tengah"; return checkMap(m, moodIds); }],
    ["PAPER_RELIEF_SCHEMA", () => { const r = clone(J("config/paper_world_relief.json")); r.mountains[0].at = [112.0, -5.0]; return checkRelief(r, pmap); }],   // a volcano in the Java Sea
    ["PAPER_RELIEF_SCHEMA", () => { const r = clone(J("config/paper_world_relief.json")); r.rivers[0].path.splice(1, 0, [112.0, -5.0]); return checkRelief(r, pmap); }],
    ["PAPER_PIN_DENSITY", () => { const m = clone(pmap); m.pins = m.pins.slice(0, 6); return checkMap(m, moodIds); }],
    ["PAPER_WORLD_STATE_SCHEMA", () => { const w = clone(wsFix); w.last_pos = [100.36, -0.98]; return checkWorldState(w, pmap); }],  // not where the last episode landed
    ["PAPER_WORLD_STATE_SCHEMA", () => { const w = clone(wsFix); w.visited = ["atlantis"]; return checkWorldState(w, pmap); }],
  ];
  let bad = 0;
  for (const [code, fn] of cases) {
    const got = fn().map((f) => f.code);
    const pass = got.includes(code);
    if (!pass) bad++;
    console.log(`${pass ? "ok  " : "FAIL"} ${code} <- ${got.join(",") || "(nothing)"}`);
  }
  const clean = [...checkLook(look, null), ...checkScene(scene), ...checkLab(lab, scene, ok, grid), ...travelChecks()];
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
  console.log(f.length ? `[PAPERWORLD QA FAIL] ${f.length} finding(s)` : "[PAPERWORLD QA PASS] look schema, fixture scene, probes, reference frames, grid status, travel map + world state");
  process.exit(f.length ? 1 : 0);
}
