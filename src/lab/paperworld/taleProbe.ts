import * as THREE from "three";
// Tale (T-C) gate entry for scripts/qa_paper_tale.mjs: data gates + framing gates on every tale, no WebGL.
import { checkBiome, checkTaleScale, TALE_WORLD } from "../../core/paperTaleWorld";
import { buildPaperCues, type CueSheet } from "../../core/paperSound";
import { taleCueShots, createTaleWorld, checkTale, checkTaleVariety, probeTale, resolveTale, taleTimeline, trioMarks, type TaleDoc } from "../../core/paperTale";
import { planTale, scaleTaleSet, type TaleBrief } from "../../core/paperTalePlan";
import { checkDirection, DIRECTION_CODES } from "../../core/paperTaleDirect";
const clone = <T,>(t: T): T => JSON.parse(JSON.stringify(t));
import { resolvePaperLook } from "../../core/paperWorld";
import { CAST } from "../../core/paperCharacter";
import { TALES } from "./tales";
import { checkTaleCraft, probeCraft } from "../../core/paperCraftLaws";
import { dressTale } from "../../core/paperTaleDress";
import { RECIPES, buildRecipe, recipeCost, type Recipe } from "../../core/paperRecipe";
import { registerTaleWorld } from "../../core/paperTaleOwn";
import { createPaperKit } from "../../core/paperWorld";
import { runRecipes } from "./recipeProbe";
import QUALITY from "../../../config/paper_quality.json";

/** production = the director gates block every tale (a tale written before the layer included) and every line needs
 * its real spoken length. Without it a tale with no direction lists them as legacy (non-blocking, runTale().legacy). */
export function runTale(id: string, production = false) {
  const tale = TALES[id];
  if (!tale) throw new Error(`[TALE_SCHEMA] unknown tale "${id}" — FIX: one of ${Object.keys(TALES).join(", ")}`);
  const r = runTaleGates(tale, production);
  if (production || tale.direction || tale.kind === "studio") return { ...r, legacy: [] as typeof r.issues };
  return { issues: r.issues.filter((i) => !DIRECTION_CODES.has(i.code)), rows: r.rows, legacy: [...checkDirection(tale), ...r.issues.filter((i) => DIRECTION_CODES.has(i.code))] };
}
function runTaleGates(tale: TaleDoc, production: boolean) {
  const data = checkTale(tale);
  if (tale.direction || production || tale.kind === "studio") { const dd = checkDirection(tale, { production }); for (const i of dd) if (!data.some((x) => x.code === i.code && x.msg === i.msg)) data.push(i); }
  if (data.some((i) => i.code === "TALE_SCHEMA" || i.code === "TALE_CAST_UNKNOWN")) return { issues: data, rows: [] };
  const world = createTaleWorld(resolvePaperLook(), tale);
  const { issues, rows } = probeTale(world, tale);
  world.dispose();
  return { issues: [...data, ...issues], rows };
}
export { TALES, planTale, scaleTaleSet, taleTimeline, resolveTale, checkTale, checkDirection };

/** a tale's shot timeline (frames) and each shot's mid frame (the stills sweep reads these) */
export function taleFrames(id: string) {
  const t = TALES[id], tl = taleTimeline(t);
  return { ...tl, mid: tl.starts.map((s, i) => s + Math.round(tl.lens[i] / 2)), ids: t.shots.map((s) => s.id) };
}
/** plan a brief and run the full tale gates on it (data + framing probe), without registering it */
/** size_m and budget are measured, not guessed: a tale piece that leaves them out gets the built size and its cost
 * (+25 % tris, +2 draws headroom) written into the brief, so --write stores them. Returns one note per measured piece. */
export function measureTalePieces(brief: TaleBrief): string[] {
  const w = brief.world as { pieces?: Record<string, Partial<Recipe>> } | undefined;
  const miss = Object.entries(w?.pieces ?? {}).filter(([, r]) => !r.size_m || !r.budget);
  if (!miss.length) return [];
  for (const [, r] of miss) { r.size_m ??= [1, 1, 1]; r.budget ??= { tris: 1e9, draws: 1e9 }; (r as { _measure?: boolean })._measure = true; }
  registerTaleWorld({ id: brief.id, world: brief.world } as Parameters<typeof registerTaleWorld>[0]);
  const kit = createPaperKit(resolvePaperLook()), out: string[] = [];
  for (const [pid, r] of miss) {
    try {
      const g = buildRecipe(kit, pid, { seed: 1 });
      const size = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).toArray().map((x) => +Math.max(0.01, x).toFixed(2)) as [number, number, number];
      const c = recipeCost(g);
      r.size_m = size; r.budget = { tris: Math.ceil(c.tris * 1.25), draws: c.draws + 2 };
      out.push(`${pid}: measured size_m [${size.join(", ")}], budget {tris ${r.budget.tris}, draws ${r.budget.draws}}`);
    } catch (e) { out.push(`${pid}: could not be built to measure (${(e as Error).message})`); }
    delete (r as { _measure?: boolean })._measure;
    Object.assign(RECIPES.recipes[pid], { size_m: r.size_m, budget: r.budget });
  }
  return out;
}

export function planAndProbe(brief: TaleBrief, probe = true) {
  const measured = measureTalePieces(brief);
  const { tale: raw, notes } = planTale(brief);
  if (measured.length) notes.push({ level: "info", msg: `measured (written into the tale): ${measured.join("; ")}` });
  const scaled = scaleTaleSet(resolvePaperLook(), raw);
  // law 8: groups of the tale's own pieces where each lens looks (the dresser re-probes the built scene)
  const own = Object.keys((scaled as TaleDoc & { world?: { pieces?: Record<string, unknown> } }).world?.pieces ?? {});
  const probeScale = scaleTaleSet(resolvePaperLook(), { ...scaled, set: own.map((recipe) => ({ recipe, pos: [0, 0, 0] as [number, number, number] })) });
  const scaleOf = (rid: string) => probeScale.set.find((s) => s.recipe === rid)?.scale ?? 1;
  const dressed = own.length ? dressTale(resolvePaperLook(), scaled, scaleOf) : { tale: scaled, added: 0, rounds: 0, why: {} as Record<string, number> };
  if (dressed.added) notes.push({ level: "info", msg: `dresser: ${dressed.added} set piece(s) of the tale's own world placed where the lenses look (${dressed.rounds} round(s))` });
  // why the dresser's last round left slots empty (shot:reason = count): lens / cast / piece = no room there, hog = too big
  // for that depth, clones = that piece is already 3x in view, behind_actor = hidden by a tale actor
  if (Object.keys(dressed.why).length) notes.push({ level: "info", msg: `dresser left: ${Object.entries(dressed.why).map(([k, n]) => `${k}=${n}`).join(" ")}` });
  const tale = dressed.tale;
  const data = checkTale(tale);
  if (!probe || data.some((i) => i.code === "TALE_SCHEMA" || i.code === "TALE_CAST_UNKNOWN")) return { tale, notes, data, framing: [] as ReturnType<typeof checkTale> };
  // papercraft laws: the tale's own world (palette, pieces, biome) and the frame laws on the built scene
  const others = Object.values(TALES).filter((x) => x.id !== tale.id);
  data.push(...checkTaleCraft(tale, others));
  // law 2 / 5: each own piece is one connected, deterministic paper model inside its budget and its declared size
  const ownIds = Object.keys((tale as TaleDoc & { world?: { pieces?: Record<string, unknown> } }).world?.pieces ?? {});
  if (ownIds.length && !data.some((i) => i.code === "TALE_PIECE_SCHEMA")) for (const i of runRecipes(QUALITY.recipe, RECIPES, ownIds).issues) if (ownIds.includes(i.recipe) && i.code !== "PAPER_BOARD_REGION_MISSING") data.push({ code: i.code, msg: `piece ${i.recipe}: ${i.msg}` } as (typeof data)[number]);
  const world = createTaleWorld(resolvePaperLook(), tale);
  const { issues } = probeTale(world, tale);
  const craft = data.some((i) => i.code === "TALE_WORLD_MISSING" || i.code === "TALE_PIECE_SCHEMA") ? [] : probeCraft(world, tale).issues;
  world.dispose();
  return { tale, notes, data, framing: [...issues, ...craft] };
}
/** the example a new author starts from: a registered tale's brief WITH its own world (the planner's input in full) */
export function exampleBrief(t: TaleDoc): TaleBrief {
  const b = briefOf(t), w = (t as TaleDoc & { world?: TaleBrief["world"] }).world;
  return { ...b, id: t.id, ...(w ? { world: w } : {}), set: t.set.filter((s) => RECIPES.recipes[s.recipe]?.kind !== "sky").map((s) => ({ recipe: s.recipe, ...(s.sig ? { sig: s.sig } : {}), ...(s.myth ? { myth: s.myth } : {}) })) };
}
/** a brief rebuilt from a registered tale's story facts (who / where / words / mode), for the planner self-test */
export function briefOf(t: TaleDoc): TaleBrief {
  const host = new Set(t.host.trio);
  return {
    id: `${t.id}_plan`, title: t.title, region: t.region, fps: t.fps,
    ...(t.culture ? { culture: t.culture } : {}), ...(t.extras ? { extras: t.extras } : {}), ...(t.direction ? { direction: t.direction } : {}),
    places: Object.fromEntries(Object.entries(t.places).map(([k, p]) => [k, { biome: p.biome, shore_z: p.shore_z, sun_az_deg: p.sun_az_deg, ...(p.landmarks ? { landmarks: p.landmarks } : {}) }])),
    cast: t.cast,
    // the signatures, and the fire a smoky mood's air comes from (TALE_AIR_MISFIT)
    set: t.set.filter((s) => s.sig || (registerTaleWorld(t), (RECIPES.recipes[s.recipe]?.tags ?? []).includes("fire"))).map((s) => ({ recipe: s.recipe, ...(s.sig ? { sig: s.sig } : {}), ...(s.myth ? { myth: s.myth } : {}) })),
    beats: t.shots.map((s) => ({ mode: s.mode, mood: s.mood, place: s.place, name: s.name, cast: s.cast.filter((c) => !host.has(c.who)).map((c) => c.who), lines: s.lines.map((l) => ({ who: l.who, text: l.text, ...(typeof l.dur === "number" ? { dur: l.dur } : {}) })), ...(typeof s.hold_s === "number" ? { hold_s: s.hold_s } : {}), ...(s.bridge ? { situation: s.bridge.situation } : {}), ...(s.cast.find((c) => c.transform) ? { transform: { who: s.cast.find((c) => c.transform)!.who, to: s.cast.find((c) => c.transform)!.transform!.to, ...(s.cast.find((c) => c.transform)!.transform!.into ? { into: s.cast.find((c) => c.transform)!.transform!.into } : {}) } } : {}), actions: Object.fromEntries(s.cast.filter((c) => !host.has(c.who) && c.action).map((c) => [c.who, c.action!])),
      // who walks / runs in the beat (heading, metres, gait) — the words "lari" / "pergi" need it shown (TALE_WORDS_UNSHOWN)
      ...(s.cast.some((c) => !host.has(c.who) && c.walk_m) ? { moves: Object.fromEntries(s.cast.filter((c) => !host.has(c.who) && c.walk_m).map((c) => [c.who, { yaw_deg: Math.round((c.yaw ?? 0) * 180 / Math.PI), m: c.walk_m, ...(c.gait ? { gait: c.gait } : {}) }])) } : {}),
      ...(s.fn ? { fn: s.fn } : {}), ...(typeof s.feel === "number" ? { feel: s.feel } : {}), ...(s.why ? { why: s.why } : {}), ...(s.trio === true ? { trio: true } : s.trio === false ? { trio: false } : {}),
      ...(s.env?.length ? { env: s.env } : {}), ...(s.said_not_shown ? { said_not_shown: s.said_not_shown } : {}) })),
  };
}

/** drop every hand camera + trio cue: the solver must frame the tale from intent alone */
export function solveAll(t: TaleDoc) {
  const trio = new Set(t.host.trio);
  for (const s of t.shots) { delete s.camera; s.cast = s.cast.filter((c) => !trio.has(c.who)); }
  return t;
}
/** the solver's framing proof: the registry's first tale with every camera + trio solved must pass the framing gates */
export function runSolvedTale(id = Object.keys(TALES)[0]) {
  const t = solveAll(clone(TALES[id]));
  const world = createTaleWorld(resolvePaperLook(), t);
  const { issues, rows } = probeTale(world, t);
  world.dispose();
  return { issues: [...checkTale(t), ...issues], rows };
}

/** across tales: no two sets alike. selfTest: a copied set must fire, the registry must be clean */
export function runTaleVariety(selfTest = false) {
  if (!selfTest) return checkTaleVariety(TALES);
  const [a] = Object.values(TALES);
  const copy: TaleDoc = { ...JSON.parse(JSON.stringify(a)), id: "copy" };
  return [
    // the director's probe codes (size label, UI area) are legacy findings on a tale written before the layer
    { name: "solved tale frames clean", want: "", got: runSolvedTale().issues.map((i) => i.code).filter((c) => Object.values(TALES)[0].direction || !DIRECTION_CODES.has(c)) },
    // sound: every tale cue shot carries its place's biome (paperSound biomeAmbience place beds) and tiles the oner
    ...Object.values(TALES).map((t) => ({ name: `${t.id} cue shots carry biome`, want: "", got: taleCueShots(t).flatMap((c, i, all) => [...(c.biome ? [] : ["CUE_BIOME_MISSING"]), ...(i && all[i - 1].end !== c.start ? ["CUE_GAP"] : [])]) })),
    { name: "registry tales differ", want: "", got: checkTaleVariety(TALES).map((i) => i.code) },
    { name: "a copied set", want: "TALE_SET_TOO_SIMILAR", got: checkTaleVariety({ a, copy }).map((i) => i.code) },
    { name: "a miniature house", want: "TALE_SCALE_UNREAL", got: checkTaleScale([{ recipe: "rumah_gadang", h: 3.3 }], 0.92).map((i) => i.code) },
    { name: "a giant banana", want: "TALE_SCALE_UNREAL", got: checkTaleScale([{ recipe: "pisang", h: 9 }], 0.92).map((i) => i.code) },
    { name: "a mythic tree may tower", want: "", got: checkTaleScale([{ recipe: "beringin", h: 13, myth: true }], 0.95).map((i) => i.code) },
    { name: "a real palm", want: "", got: checkTaleScale([{ recipe: "kelapa", h: 14 }], 0.92).map((i) => i.code) },
    // the trio solver reproduces the hand-tuned layout (Malin shot "ibu_datang": Kirana d 4.0 x -1.02, Bangau 4.4 x 0.9, Kancil 3.6 x 0.72)
    { name: "trio solver = hand layout", want: "", got: (() => {
      // the hand-tuned reference (Malin "ibu_datang" before the tales moved to the solver, Paket 2): lens + the trio's marks
      const s = { mode: "tale" as const, camera: { from: { pos: [-0.3, 1.1, 5.4] as [number, number, number], look: [-0.1, 1.3, -6] as [number, number, number] } },
        cast: [{ who: "kirana", pos: [-0.8, 0, 1.39] }, { who: "bangau", pos: [0.33, 0, 1.01] }, { who: "kancil", pos: [0.13, 0, 1.81] }] };
      const solved = trioMarks(s.camera.from, s.mode, false);
      const off = solved.map((c) => { const h = s.cast.find((x) => x.who === c.who)!; return Math.hypot(c.pos[0] - h.pos[0], c.pos[2] - h.pos[2]); });
      return off.every((d) => d < 0.06) ? [] : [`TRIO_LAYOUT_DRIFT ${off.map((d) => d.toFixed(2)).join("/")} m`];
    })() },
    // the planner: Malin's story facts alone (no coordinates) -> a skeleton that passes the data gate
    { name: "one mood for every beat", want: "TALE_COLOR_SCRIPT_FLAT", got: checkTale({ ...clone(a), shots: clone(a).shots.map((s) => ({ ...s, mood: "hangat_kampung" })) }).map((i) => i.code).filter((c) => c === "TALE_COLOR_SCRIPT_FLAT") },
    { name: "planned skeleton is clean", want: "", got: checkTale(planTale(briefOf(a)).tale).map((i) => i.code) },
    { name: "every hand camera solved instead", want: "", got: checkTale({ ...clone(a), shots: clone(a).shots.map((s, i) => { const { camera: _c, ...r } = s; return { ...r, cast: r.cast.filter((c) => c.layer === "mid"), frame: planTale(briefOf(a)).tale.shots[i].frame }; }) }).map((i) => i.code) },
    // a HAND camera that copies an earlier lens still fires (the solver only re-picks its own lenses)
    { name: "a hand lens repeated", want: "TALE_FRAMING_REPEAT", got: (() => { const p = planTale(briefOf(a)).tale, r = resolveTale(p); const i = p.shots.findIndex((s, k) => k > 0 && s.mode === "tale"); const j = p.shots.findIndex((s, k) => k > i && s.mode === "tale"); const q = clone(p); q.shots[j] = { ...q.shots[j], camera: JSON.parse(JSON.stringify(r.shots[i].camera)) }; return checkTale(q).map((x) => x.code); })() },
    // the solver re-picks size / angle when its lens would repeat an earlier shot (every registered tale planned from its brief)
    // the episode-1 studio (kind studio) is shot by hand, not planned from a story brief
    ...Object.values(TALES).filter((t) => t.kind !== "studio").map((t) => ({ name: `planned ${t.id} has no repeat`, want: "", got: checkTale(planTale(briefOf(t)).tale).map((i) => i.code) })),
    // the episode-1 studio (TaleLaunch, iky 2026-12-15): the trio must take off, on the last shot, and only in the studio
    ...(TALES.studio_kirana ? [
      { name: "the studio is clean", want: "", got: checkTale(clone(TALES.studio_kirana)).map((i) => i.code) },
      { name: "a studio that never takes off", want: "TALE_LAUNCH_SCHEMA", got: (() => { const st = clone(TALES.studio_kirana); delete st.launch; return checkTale(st).map((i) => i.code).filter((c) => c === "TALE_LAUNCH_SCHEMA"); })() },
      { name: "a take-off before the last shot", want: "TALE_LAUNCH_SCHEMA", got: (() => { const st = clone(TALES.studio_kirana); st.launch!.shot = st.shots[0].id; return checkTale(st).map((i) => i.code).filter((c) => c === "TALE_LAUNCH_SCHEMA"); })() },
      { name: "a take-off in a story", want: "TALE_LAUNCH_SCHEMA", got: (() => { const st = clone(a); st.launch = clone(TALES.studio_kirana.launch!); return checkTale(st).map((i) => i.code).filter((c) => c === "TALE_LAUNCH_SCHEMA"); })() },
    ] : []),
    { name: "a solved trio never flips", want: "TALE_FRAMING_MONOTONE", got: (() => { const p = planTale(briefOf(a)).tale; p.shots.forEach((s) => { if (s.frame) s.frame.flip = false; if (s.mode !== "witness") s.trio = true; }); return checkTale(p).map((x) => x.code); })() },
    // iky 2026-12-15 (ref nicomeetsirrens): the story is not filmed from behind the hosts
    { name: "the trio over the story", want: "TALE_TRIO_OVER_STORY", got: (() => { const p = planTale(briefOf(a)).tale; const s = p.shots.find((x) => x.mode === "tale")!; s.trio = true; return checkTale(p).map((x) => x.code); })() },
    { name: "tale shots solve without the trio", want: "", got: (() => { const r = resolveTale(planTale(briefOf(a)).tale); return r.shots.filter((s) => s.mode !== "witness" && s.cast.some((c) => c.layer === "front")).map((s) => `TRIO_IN_${s.id}`); })() },
    { name: "solved shots keep the timeline", want: "", got: (() => { const r = resolveTale(a); return taleTimeline(r).total === taleTimeline(a).total ? [] : ["TIMELINE_DRIFT"]; })() },
    ...([
      ["tale data clean", "", () => undefined],
      ["a tale actor names the trio", "TALE_CAST_SEES_TRIO", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "tale")!; s.lines[0].text = "Kirana, tolong aku!"; }],
      ["no witness shot", "TALE_MODE_MONOTONE", (t: TaleDoc) => { t.shots = t.shots.filter((x) => x.mode !== "witness"); }],
      ["the trio talks in a tale shot", "TALE_MODE_LINES", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "tale")!; s.lines.push({ who: "kirana", text: "Wah.", at: 0.2 }); }],
      ["a tale actor narrates", "TALE_MODE_LINES", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "kancil_narrates")!; s.lines[0].who = s.cast.find((c) => c.layer === "mid")!.who; }],
      ["a shot without words", "TALE_MODE_LINES", (t: TaleDoc) => { t.shots[0].lines = []; t.shots[0].cast.forEach((c) => { delete c.walk; delete c.walk_m; delete c.transform; c.action = "idle"; }); }],
      ["a silent beat that shows a walk", "", (t: TaleDoc) => { t.shots[0].lines = []; const c = t.shots[0].cast.find((x) => x.layer === "mid")!; c.walk = [0.1, 0.9]; c.walk_m = 2; }],
      ["rice on the beach", "TALE_BIOME_MISPLACED", (t: TaleDoc) => { const pl = Object.values(t.places)[0]; t.set.push({ recipe: "padi", pos: [0, 0, pl.shore_z + 4] }); }],
      ["a tree in the sea", "TALE_BIOME_MISPLACED", (t: TaleDoc) => { const pl = Object.values(t.places)[0]; t.set.push({ recipe: "beringin", pos: [0, 0, pl.shore_z - 3] }); }],
      ["a mountain on the stage", "TALE_FAR_ONLY_NEAR", (t: TaleDoc) => { t.set.push({ recipe: "gunung_api", pos: [0, 0, -30] }); }],
      ["a cloud on the ground", "TALE_SKY_LOW", (t: TaleDoc) => { t.set.push({ recipe: "awan", pos: [0, 1, -20] }); }],
      ["an actor in the sea", "TALE_CAST_IN_SEA", (t: TaleDoc) => { const pl = Object.values(t.places)[0]; t.shots.find((x) => x.mode === "tale")!.cast.find((c) => c.layer === "mid")!.pos[2] = pl.shore_z - 2; }],
      ["a place change with no bridge", "TALE_BRIDGE_MISSING", (t: TaleDoc) => { const k0 = Object.keys(t.places)[0]; t.places.far_place = { ...t.places[k0], centre: [400, 0, 0] }; t.shots[2].place = "far_place"; t.shots.slice(3).forEach((s) => { s.place = "far_place"; }); }],
      ["a time-lapse used to change place", "TALE_BRIDGE_SITUATION_MISMATCH", (t: TaleDoc) => { ((t: TaleDoc) => { const k0 = Object.keys(t.places)[0]; t.places.far_place = { ...t.places[k0], centre: [400, 0, 0] }; t.shots[2].place = "far_place"; t.shots.slice(3).forEach((s) => { s.place = "far_place"; }); })(t); t.shots[2].bridge = { kind: "timelapse", situation: "time_short" }; }],
      ["a crane for a short time skip", "TALE_BRIDGE_UNFIT", (t: TaleDoc) => { t.shots[2].bridge = { kind: "crane", situation: "time_short" }; }],
      ["a library bridge not built yet", "TALE_BRIDGE_UNBUILT", (t: TaleDoc) => { t.shots[2].bridge = { kind: "stage_fold", situation: "act_break" }; }],
      ["the same bridge again and again", "TALE_BRIDGE_REPEAT", (t: TaleDoc) => { [1, 2, 3].forEach((i) => { t.shots[i].bridge = { kind: "wayang", situation: "act_break" }; }); }],
      ["a line longer than its shot", "TALE_LINE_UNFIT", (t: TaleDoc) => { t.shots[1].lines[0].text = Array(16).fill("kata").join(" "); }],
      ["a hand length cuts a line", "TALE_LINE_UNFIT", (t: TaleDoc) => { t.shots[1].frames = Math.round(TALE_WORLD.timing.min_s * t.fps); t.shots[1].lines[0].at = 1.6; }],
      ["a hand length out of band", "TALE_SHOT_BAND", (t: TaleDoc) => { t.shots[1].frames = Math.round((TALE_WORLD.timing.max_s + 2) * t.fps); }],
      ["solved cameras + trio (data)", "", (t: TaleDoc) => { solveAll(t); }],
      ["a line longer than the shot band", "TALE_LINE_UNFIT", (t: TaleDoc) => { t.shots[0].lines[0].text = Array(20).fill("kata").join(" "); }],
      ["a hand shot length cuts the line", "TALE_LINE_UNFIT", (t: TaleDoc) => { t.shots[1].frames = 61; t.shots[1].lines[0].at = 1.4; }],
      ["a hand shot length off the band", "TALE_SHOT_BAND", (t: TaleDoc) => { t.shots[0].frames = 20; }],
      ["the sun follows the lens", "TALE_SUN_UNSET", (t: TaleDoc) => { delete (Object.values(t.places)[0] as { sun_az_deg?: number }).sun_az_deg; }],
      ["an anonymous landmark", "TALE_LANDMARK_UNNAMED", (t: TaleDoc) => { const p = Object.values(t.places)[0]; p.landmarks = [{ kind: "island", real_h: 40, real_dist: 1500, jag: 0.2, land: false, name: "" }]; }],
      ["an indoor place", "TALE_INTERIOR_UNBUILT", (t: TaleDoc) => { Object.values(t.places)[0].interior = true; }],
    ] as [string, string, (t: TaleDoc) => void][]).map(([name, want, mut]) => { const t = clone(a); mut(t); return { name, want, got: checkTale(t).map((i) => i.code) }; }),
    // the DIRECTOR layer (claude 2026-12-14, Timun Mas audit): a directed tale is clean; each broken form must fire
    ...((): { name: string; want: string; got: string[] }[] => {
      const D = (): TaleDoc => {
        const t = clone(TALES.malin_kundang), fn = ["hook", "inciting", "rise", "rise", "climax", "resolve"], feel = [0.4, 0.5, 0.7, 0.6, 0.95, 0.5];
        t.direction = { logline: "a son who forgets his mother", theme: "a child owes the mother", question: "will he own her?", pov: "malin", setups: [{ what: "batu", setup: 5, payoff: 6 }] };
        t.shots.forEach((x, i) => { x.fn = fn[i]; x.feel = feel[i]; });
        t.shots[4].said_not_shown = { jadi: "the curse is spoken; the stone comes in the next beat" };
        // T-C opens on the hosts talking (reference nicomeetsirrens, TALE_OPEN_FRAME): the witness beat's two lines open the tale
        t.shots[0] = { ...clone(t.shots[3]), id: t.shots[0].id, name: "hosts_open", fn: "hook", feel: 0.4 };
        return t;
      };
      const run = (name: string, want: string, mut: (t: TaleDoc) => void, production = false) => { const t = D(); mut(t); return { name, want, got: [...new Set(checkDirection(t, { production }).map((i) => i.code))] }; };
      const midOf = (t: TaleDoc, i: number, who: string) => t.shots[i].cast.find((c) => c.who === who)!;
      const chase = (() => {
        const br = clone(briefOf(TALES.malin_kundang)); br.direction = D().direction;
        br.beats[2] = { ...br.beats[2], lines: [{ who: "malin", text: "Aku lari dari perempuan ini!" }], moves: { malin: { to: "left", gait: "run", m: 3 }, mande: { after: "malin", gait: "run" } } };
        const { tale, notes } = planTale(br), c = tale.shots[2].cast, m = c.find((x) => x.who === "malin")!, k = c.find((x) => x.who === "mande")!;
        const behind = Math.hypot(m.pos[0] - Math.sin(m.yaw) * TALE_WORLD.direction.moves.gap_m - k.pos[0], m.pos[2] - Math.cos(m.yaw) * TALE_WORLD.direction.moves.gap_m - k.pos[2]) < 0.05;
        return { tale, notes, ok: m.gait === "run" && k.gait === "run" && k.yaw === m.yaw && behind };
      })();
      return [
        run("a directed tale is clean", "", () => undefined),
        run("no director layer", "TALE_DIRECTION_MISSING", (t) => { delete t.direction; }),
        run("a beat with no job", "TALE_DIRECTION_MISSING", (t) => { delete t.shots[2].fn; }),
        run("a job that is not dramatic", "TALE_BEAT_FN_UNKNOWN", (t) => { t.shots[2].fn = "filler"; }),
        run("two climaxes", "TALE_STRUCTURE", (t) => { t.shots[2].fn = "climax"; }),
        run("no hook first", "TALE_STRUCTURE", (t) => { t.shots[0].fn = "setup"; }),
        run("a rise after the climax", "TALE_STRUCTURE", (t) => { t.shots[5].fn = "rise"; }),
        run("the climax is not the peak", "TALE_EMOTION_CURVE", (t) => { t.shots[2].feel = 1; }),
        run("the pov leaves the end", "TALE_POV", (t) => { t.shots[5].cast = t.shots[5].cast.filter((c) => c.who !== "malin"); }),
        run("the climax only told", "TALE_CLIMAX_TOLD", (t) => { t.shots[4].mode = "kancil_narrates"; t.shots[4].lines = [{ who: "kancil", text: "Mande berdoa.", at: 0.1 }]; }),
        run("a setup never paid", "TALE_SETUP_PAYOFF", (t) => { t.shots[5].cast.forEach((c) => { delete c.transform; c.action = "idle"; }); }),
        run("the narrator says aku", "TALE_SPEAKER_PERSON", (t) => { t.shots[5].lines[0].text = "Aku melihat Malin pulang."; }),
        run("the narrator says kakiku", "TALE_SPEAKER_PERSON", (t) => { t.shots[5].lines[0].text = "Aduh, kakiku!"; }),
        run("the narrator quotes a character", "", (t) => { t.shots[5].lines[0].text = "Malin berkata, \"Aku pulang.\""; }),
        run("kuku is not my", "", (t) => { t.shots[5].lines[0].text = "Kuku Malin kotor."; }),
        run("a run said, not shown", "TALE_WORDS_UNSHOWN", (t) => { t.shots[2].lines[0].text = "Malin lari dari ibunya!"; }),
        run("a run said and shown", "", (t) => { t.shots[2].lines[0].text = "Malin lari dari ibunya!"; Object.assign(midOf(t, 2, "malin"), { walk: [0.12, 0.88], walk_m: 3, gait: "run" }); }),
        run("a word meant otherwise", "", (t) => { t.shots[2].lines[0].text = "Malin lari dari ibunya!"; t.shots[2].said_not_shown = { lari: "he runs from the truth, not on his feet" }; }),
        run("a sinking said, not shown", "TALE_WORDS_UNSHOWN", (t) => { t.shots[5].lines[0].text = "Kapal Malin tenggelam."; }),
        run("a giant the size of a man", "TALE_SIZE_WORDS", (t) => { t.cast.malin.sub = "raksasa durhaka"; }),
        run("a giant sized as one", "", (t) => { t.cast.malin.sub = "raksasa durhaka"; t.cast.malin.size = "giant"; }),
        run("a late hook", "TALE_HOOK_LATE", (t) => { t.shots[0].lines.forEach((l) => { l.at = (l.at ?? 0) + 2.5; }); t.shots[0].frames = Math.round(4.5 * t.fps); }),
        run("no breath after the climax", "TALE_CLIMAX_NO_PAUSE", (t) => { t.shots[4].frames = Math.round(2.4 * t.fps); t.shots[5].lines[0].at = 0; }),
        // reference style (nicomeetsirrens): hosts open, short and few inserts, breathing, varied sizes
        run("the tale opens on the story", "TALE_OPEN_FRAME", (t) => { t.shots[0] = { ...t.shots[0], mode: "kancil_narrates", lines: [{ who: "kancil", text: "Malin pulang ke kampung.", at: 0.1 }] }; }),
        run("one host opens alone", "TALE_OPEN_FRAME", (t) => { t.shots[0].lines = t.shots[0].lines.slice(0, 1); }),
        run("a long reaction stops the story", "TALE_WITNESS_LONG", (t) => { t.shots[3].frames = Math.round(4.4 * t.fps); }),
        run("the hosts keep cutting in", "TALE_WITNESS_MANY", (t) => { const w = (id: string) => ({ ...clone(t.shots[3]), id, fn: "setup", feel: 0.4 }); t.shots.splice(5, 0, w("react_b")); t.shots.splice(2, 0, w("react_a")); }),
        run("the voice never stops", "TALE_NO_BREATH", (t) => { t.shots.forEach((x) => { x.frames = Math.round(4.5 * t.fps); x.lines = [{ ...x.lines[0], at: 0.05, dur: 4.4 }]; }); }),
        run("one size all through", "TALE_SIZE_MONOTONE", (t) => { t.shots.forEach((x) => { if (x.mode !== "witness") x.frame = { ...(x.frame ?? {}), size: "medium" } as typeof x.frame; }); }),
        run("voice lengths missing (production)", "TALE_VOICE_UNTIMED", () => undefined, true),
        run("voice lengths given (production)", "", (t) => { t.shots.forEach((x) => x.lines.forEach((l) => { l.dur = 1.2; })); }, true),
        { name: "a planned chase runs behind", want: "", got: chase.ok ? [] : ["CHASE_NOT_STAGED"] },
        { name: "a planned chase shows its words", want: "", got: checkDirection(chase.tale).filter((i) => i.code === "TALE_WORDS_UNSHOWN" && i.msg.startsWith("shot 3:")).map((i) => i.code) },
        { name: "a default action is reported", want: "", got: (() => { const br = clone(briefOf(TALES.malin_kundang)); br.beats.forEach((b) => { delete b.actions; }); return planTale(br).notes.some((n) => n.level === "warn" && n.msg.includes("by default")) ? [] : ["DEFAULT_ACTION_SILENT"]; })() },
        // two beats the author framed alike: the solver used to re-pick one silently; a locked frame is reported instead
        { name: "a chosen frame is never swapped", want: "TALE_FRAMING_REPEAT", got: (() => { const br = clone(briefOf(TALES.malin_kundang)); br.beats[1].frame = { size: "medium", angle: "eye" }; br.beats[2].frame = { size: "medium", angle: "eye" }; return checkTale(planTale(br).tale).map((i) => i.code); })() },
      ];
    })(),
    // Paket 2: biomes are complete data; a tale's buildings are its own people's
    ...Object.keys(TALE_WORLD.biomes).filter((k) => !k.startsWith("_")).map((k) => ({ name: `biome ${k} is complete`, want: "", got: checkBiome(k, TALE_WORLD.biomes[k]).map((i) => i.code) })),
    { name: "a biome with a gap between its bands", want: "TALE_BIOME_INCOMPLETE", got: (() => { const b = clone(TALE_WORLD.biomes[Object.values(TALES.sawerigading.places)[0].biome]); b.bands[1].from = b.bands[0].to + 2; return checkBiome("broken", b).map((i) => i.code); })() },
    { name: "a biome fill in a zone that forbids it", want: "TALE_BIOME_INCOMPLETE", got: (() => { const b = clone(TALE_WORLD.biomes[Object.values(TALES.sawerigading.places)[0].biome]); const ship = TALE_WORLD.biomes[Object.values(TALES.sawerigading.places)[0].biome].allow.sea[0]; b.fill.push({ ...b.fill[0], recipe: ship }); return checkBiome("broken", b).map((i) => i.code); })() },
    // Paket 3: characters adapt to the tale (actions exist and act, curses are rows, costumes are the people's own, extras are villagers)
    ...([
      ["an action the plan lacks", "TALE_ACTION_UNKNOWN", (t: TaleDoc) => { t.shots[1].cast.find((c) => c.layer === "mid")!.action = "salto"; }],
      ["a run the body cannot do", "TALE_ACTION_UNKNOWN", (t: TaleDoc) => { const c = t.shots[1].cast.find((x) => x.layer === "mid")!; c.walk = [0.1, 0.9]; c.gait = "salto"; }],
      ["a run the body can do", "", (t: TaleDoc) => { const c = t.shots[1].cast.find((x) => x.layer === "mid")!; c.walk = [0.1, 0.9]; c.gait = "run"; }],
      ["a world change of nothing", "TALE_ENV_SCHEMA", (t: TaleDoc) => { t.shots[1].env = [{ kind: "rise", recipe: "no_such_piece", at: [0.2, 0.8] }]; }],
      ["a forest rising between two", "", (t: TaleDoc) => { const w = t.shots[1].cast.filter((x) => x.layer === "mid").map((x) => x.who); t.shots[1].env = [{ kind: "rise", recipe: "kelapa", at: [0.2, 0.8], n: 4, between: [w[0], w[1]] }]; }],
      ["an unknown size", "TALE_SCHEMA", (t: TaleDoc) => { t.cast.malin.size = "huge"; }],
      ["a storm where nobody acts", "TALE_ACTING_FLAT", (t: TaleDoc) => { const s = t.shots.find((x) => x.mood === "badai" && x.mode === "tale")!; s.cast.forEach((c) => { if (c.layer === "mid") c.action = "idle"; }); }],
      ["an unknown curse", "TALE_TRANSFORM_UNKNOWN", (t: TaleDoc) => { const c = t.shots.flatMap((s) => s.cast).find((x) => x.transform)!; c.transform!.to = "kaca"; }],
      ["the retired stone cue", "TALE_TRANSFORM_UNKNOWN", (t: TaleDoc) => { const c = t.shots.flatMap((s) => s.cast).find((x) => x.transform)!; (c as { stone?: unknown }).stone = [0.2, 0.8]; delete c.transform; }],
      ["becoming nobody", "TALE_TRANSFORM_UNKNOWN", (t: TaleDoc) => { const c = t.shots.flatMap((s) => s.cast).find((x) => x.transform)!; c.transform = { to: "menjadi", at: [0.2, 0.8], into: "naga" }; }],
      ["a Bugis prince in a Minang tale", "TALE_CAST_CULTURE", (t: TaleDoc) => { t.cast.sawerigading = { card: "SAWERIGADING", sub: "pangeran Luwu" }; }],
      ["a Bugis stranger allowed as outsider", "", (t: TaleDoc) => { t.cast.sawerigading = { card: "SAWERIGADING", sub: "pangeran Luwu", outsider: true }; }],
      ["Bugis villagers in a Minang tale", "TALE_CAST_CULTURE", (t: TaleDoc) => { t.extras = [{ place: Object.keys(t.places)[0], who: "warga_bugis", n: 2 }]; }],
      ["a tale character as an extra", "TALE_EXTRAS_UNKNOWN", (t: TaleDoc) => { t.extras = [{ place: Object.keys(t.places)[0], who: "mande", n: 1 }]; }],
      ["more villagers than variants", "TALE_EXTRAS_UNKNOWN", (t: TaleDoc) => { t.extras = [{ place: Object.keys(t.places)[0], who: "warga_minang", n: 9 }]; }],
    ] as [string, string, (t: TaleDoc) => void][]).map(([name, want, mut]) => { const t = clone(TALES.malin_kundang); mut(t); return { name, want, got: [...new Set(checkTale(t).map((i) => i.code))] }; }),
    { name: "a Javanese print on a Minang mother", want: "TALE_COSTUME_FOREIGN", got: (() => { const o = CAST.characters.mande.axes.costume.options[0].patch as { motif?: string | null }; const k = o.motif; o.motif = "parang_rusak"; try { return checkTale(TALES.malin_kundang).map((i) => i.code); } finally { o.motif = k; } })() },
    { name: "a planned storm acts by mood", want: "", got: (() => { const br = clone(briefOf(TALES.malin_kundang)); br.beats.forEach((b) => { delete b.actions; }); return checkTale(planTale(br).tale).map((i) => i.code); })() },
    { name: "one actor in front of the other's face (stills 49007657315 f353)", want: "TALE_CAST_COVERS_CAST", got: (() => { const t = clone(TALES.sawerigading); const c5 = t.shots.find((x) => x.id === 5)!.cast, sw = c5.find((c) => c.who === "sawerigading")!.pos; c5.find((c) => c.who === "tenriabeng")!.pos = [sw[0] + 0.94, 0, sw[2] + 1.51]; const w = createTaleWorld(resolvePaperLook(), t); try { return [...new Set(probeTale(w, t).issues.map((i) => i.code))]; } finally { w.dispose(); } })() },
    { name: "a Minang house as a Bugis palace", want: "TALE_RECIPE_SUBSTITUTE", got: (() => { const t = clone(TALES.sawerigading); t.set.find((s) => s.sig === "istana_luwu")!.recipe = "rumah_gadang"; return checkTale(t).map((i) => i.code); })() },
    // framing gates on a built world (R3 still failures, Paket 2): each broken form must fire
    ...([
      ["a storm with no reflector floor", "TALE_ACTOR_DARK", (t: TaleDoc) => { t.shots.forEach((x) => { if (x.mode !== "witness") x.mood = "badai"; }); }, () => { const k = TALE_WORLD.probe.floor_k; TALE_WORLD.probe.floor_k = 0; return () => { TALE_WORLD.probe.floor_k = k; }; }],
      ["every actor turned away", "TALE_CAST_BACK_TO_LENS", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "tale")!; s.cast.forEach((c) => { if (c.layer === "mid") c.yaw = Math.PI; }); }, null],
      ["a palm on the lens", "TALE_LENS_BRUSH", (t: TaleDoc) => { const r = resolveTale(t).shots[1].camera; t.shots[1].camera = r; const p = r.from.pos, l = r.from.look, d = Math.hypot(l[0] - p[0], l[2] - p[2]); t.set.push({ recipe: "kelapa", pos: [p[0] + (l[0] - p[0]) / d, 0, p[2] + (l[2] - p[2]) / d] }); }, null],
      ["a house between the lens and the actors", "TALE_SET_COVERS_CAST", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "tale")!, i = t.shots.indexOf(s), r = resolveTale(t).shots[i].camera; t.shots[i].camera = r; const p = r.from.pos, l = r.from.look; t.set.push({ recipe: "rumah_gadang", pos: [p[0] + (l[0] - p[0]) * 0.55, 0, p[2] + (l[2] - p[2]) * 0.55] }); }, null],
      ["a move that pans away from everyone", "TALE_MOVE_EMPTY", (t: TaleDoc) => { const i = t.shots.findIndex((x, k) => k > 0 && x.mode !== "witness" && t.shots[k + 1] && t.shots[k + 1].mode !== "witness"); const R = resolveTale(clone(t)); /* a fresh doc: resolveTale caches by object */ type C = typeof R.shots[0]["camera"]["from"]; const back = (c: C) => ({ ...c, look: [2 * c.pos[0] - c.look[0], c.pos[1] + 12, 2 * c.pos[2] - c.look[2]] as typeof c.look }); for (const k of [i, i + 1]) { const r = R.shots[k].camera; t.shots[k].camera = { from: back(r.from), to: back(r.to) }; } }, () => { const F = TALE_WORLD.flow as { reversal?: unknown }, rv = F.reversal; delete F.reversal; return () => { F.reversal = rv; }; }],
    ] as [string, string, (t: TaleDoc) => void, (() => () => void) | null][]).map(([name, want, mut, env]) => {
      const t = clone(a); mut(t);
      const undo = env ? env() : null;
      try { const w = createTaleWorld(resolvePaperLook(), t); const { issues } = probeTale(w, t); w.dispose(); return { name, want, got: [...new Set(issues.map((i) => i.code))] }; }
      finally { if (undo) undo(); }
    }),
  ];
}

/** the tale's own sound cue sheet (paperSound buildPaperCues on the oner timeline): every shot's place bed comes from its
 * biome (config/paper_sound.json biome_ambience), the score from the tale's region / moods */
export function runTaleCues(id: string): { sheet: CueSheet; issues: { code: string; msg: string }[] } {
  const t = TALES[id], look = resolvePaperLook(), world = createTaleWorld(look, t);
  const cam = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 160);
  const shots = taleCueShots(t), tl = taleTimeline(t);
  const sheet = buildPaperCues({
    fps: t.fps, frames: tl.total, motionFps: look.motion.fps, popupStaggerS: look.motion.popup_stagger_s, popupS: look.motion.popup_s,
    shots, impacts: [], tale: t.id, region: t.region,
    placeRoot: (pid) => { let g: THREE.Object3D | undefined; world.root.traverse((o) => { if (!g && o.name === `place:${pid}`) g = o; }); if (!g) throw new Error(`[PAPER_CUES_PLACE] no group place:${pid}`); return g; },
    frameAt: (f) => { world.update(f, cam); world.root.updateMatrixWorld(true); cam.updateMatrixWorld(true); return cam; },
    actorRoot: (who) => world.actors[who]?.root,
  });
  world.dispose();
  const issues: { code: string; msg: string }[] = [];
  for (const sh of shots) if (!sheet.cues.some((c) => c.layer === "place" && c.frame <= sh.start && (c.end ?? sh.end) >= sh.end)) issues.push({ code: "TALE_PLACE_BED_MISSING", msg: `${id} shot f${sh.start}-${sh.end} (${sh.biome}): no place bed under it — FIX: config/paper_sound.json biome_ambience for biome ${sh.biome}` });
  return { sheet, issues };
}
