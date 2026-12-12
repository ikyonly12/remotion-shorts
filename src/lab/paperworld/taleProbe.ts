// Tale (T-C) gate entry for scripts/qa_paper_tale.mjs: data gates + framing gates on every tale, no WebGL.
import { checkTaleScale, TALE_WORLD } from "../../core/paperTaleWorld";
import { taleCueShots, createTaleWorld, checkTale, checkTaleVariety, probeTale, resolveTale, taleTimeline, trioMarks, type TaleDoc } from "../../core/paperTale";
import { planTale, scaleTaleSet, type TaleBrief } from "../../core/paperTalePlan";
const clone = (t: TaleDoc): TaleDoc => JSON.parse(JSON.stringify(t));
import { resolvePaperLook } from "../../core/paperWorld";
import { TALES } from "./tales";

export function runTale(id: string) {
  const tale = TALES[id];
  if (!tale) throw new Error(`[TALE_SCHEMA] unknown tale "${id}" — FIX: one of ${Object.keys(TALES).join(", ")}`);
  const data = checkTale(tale);
  if (data.some((i) => i.code === "TALE_SCHEMA" || i.code === "TALE_CAST_UNKNOWN")) return { issues: data, rows: [] };
  const world = createTaleWorld(resolvePaperLook(), tale);
  const { issues, rows } = probeTale(world, tale);
  world.dispose();
  return { issues: [...data, ...issues], rows };
}
export { TALES, planTale, scaleTaleSet, taleTimeline, resolveTale, checkTale };

/** a tale's shot timeline (frames) and each shot's mid frame (the stills sweep reads these) */
export function taleFrames(id: string) {
  const t = TALES[id], tl = taleTimeline(t);
  return { ...tl, mid: tl.starts.map((s, i) => s + Math.round(tl.lens[i] / 2)), ids: t.shots.map((s) => s.id) };
}
/** plan a brief and run the full tale gates on it (data + framing probe), without registering it */
export function planAndProbe(brief: TaleBrief, probe = true) {
  const { tale: raw, notes } = planTale(brief);
  const tale = scaleTaleSet(resolvePaperLook(), raw);
  const data = checkTale(tale);
  if (!probe || data.some((i) => i.code === "TALE_SCHEMA" || i.code === "TALE_CAST_UNKNOWN")) return { tale, notes, data, framing: [] as ReturnType<typeof checkTale> };
  const world = createTaleWorld(resolvePaperLook(), tale);
  const { issues } = probeTale(world, tale);
  world.dispose();
  return { tale, notes, data, framing: issues };
}
/** a brief rebuilt from a registered tale's story facts (who / where / words / mode), for the planner self-test */
export function briefOf(t: TaleDoc): TaleBrief {
  const host = new Set(t.host.trio);
  return {
    id: `${t.id}_plan`, title: t.title, region: t.region, fps: t.fps,
    places: Object.fromEntries(Object.entries(t.places).map(([k, p]) => [k, { biome: p.biome, shore_z: p.shore_z, sun_az_deg: p.sun_az_deg, ...(p.horizon_extra ? { horizon_extra: p.horizon_extra } : {}) }])),
    cast: t.cast,
    set: t.set.filter((s) => s.sig).map((s) => ({ recipe: s.recipe, sig: s.sig, myth: s.myth })),
    beats: t.shots.map((s) => ({ mode: s.mode, mood: s.mood, place: s.place, name: s.name, cast: s.cast.filter((c) => !host.has(c.who)).map((c) => c.who), lines: s.lines.map((l) => ({ who: l.who, text: l.text })), ...(s.bridge ? { situation: s.bridge.situation } : {}), ...(s.cast.find((c) => c.stone) ? { stone: s.cast.find((c) => c.stone)!.who } : {}) })),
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
    { name: "solved tale frames clean", want: "", got: runSolvedTale().issues.map((i) => i.code) },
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
      const m = TALES.malin_kundang, s = m.shots.find((x) => x.name === "ibu_datang")!;
      const solved = trioMarks(s.camera!.from, s.mode, false);
      const off = solved.map((c) => { const h = s.cast.find((x) => x.who === c.who)!; return Math.hypot(c.pos[0] - h.pos[0], c.pos[2] - h.pos[2]); });
      return off.every((d) => d < 0.06) ? [] : [`TRIO_LAYOUT_DRIFT ${off.map((d) => d.toFixed(2)).join("/")} m`];
    })() },
    // the planner: Malin's story facts alone (no coordinates) -> a skeleton that passes the data gate
    { name: "planned skeleton is clean", want: "", got: checkTale(planTale(briefOf(a)).tale).map((i) => i.code) },
    { name: "every hand camera solved instead", want: "", got: checkTale({ ...clone(a), shots: clone(a).shots.map((s, i) => { const { camera: _c, ...r } = s; return { ...r, cast: r.cast.filter((c) => c.layer === "mid"), frame: planTale(briefOf(a)).tale.shots[i].frame }; }) }).map((i) => i.code) },
    // a HAND camera that copies an earlier lens still fires (the solver only re-picks its own lenses)
    { name: "a hand lens repeated", want: "TALE_FRAMING_REPEAT", got: (() => { const p = planTale(briefOf(a)).tale, r = resolveTale(p); const i = p.shots.findIndex((s, k) => k > 0 && s.mode === "tale"); const j = p.shots.findIndex((s, k) => k > i && s.mode === "tale"); const q = clone(p); q.shots[j] = { ...q.shots[j], camera: JSON.parse(JSON.stringify(r.shots[i].camera)) }; return checkTale(q).map((x) => x.code); })() },
    // the solver re-picks size / angle when its lens would repeat an earlier shot (every registered tale planned from its brief)
    ...Object.values(TALES).map((t) => ({ name: `planned ${t.id} has no repeat`, want: "", got: checkTale(planTale(briefOf(t)).tale).map((i) => i.code) })),
    { name: "a solved trio never flips", want: "TALE_FRAMING_MONOTONE", got: (() => { const p = planTale(briefOf(a)).tale; p.shots.forEach((s) => { if (s.frame) s.frame.flip = false; }); return checkTale(p).map((x) => x.code); })() },
    { name: "solved shots keep the timeline", want: "", got: (() => { const r = resolveTale(a); return taleTimeline(r).total === taleTimeline(a).total ? [] : ["TIMELINE_DRIFT"]; })() },
    ...([
      ["tale data clean", "", () => undefined],
      ["a tale actor names the trio", "TALE_CAST_SEES_TRIO", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "tale")!; s.lines[0].text = "Kirana, tolong aku!"; }],
      ["no witness shot", "TALE_MODE_MONOTONE", (t: TaleDoc) => { t.shots = t.shots.filter((x) => x.mode !== "witness"); }],
      ["the trio talks in a tale shot", "TALE_MODE_LINES", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "tale")!; s.lines.push({ who: "kirana", text: "Wah.", at: 0.2 }); }],
      ["a tale actor narrates", "TALE_MODE_LINES", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "kancil_narrates")!; s.lines[0].who = s.cast.find((c) => c.layer === "mid")!.who; }],
      ["a shot without words", "TALE_MODE_LINES", (t: TaleDoc) => { t.shots[0].lines = []; }],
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
    ] as [string, string, (t: TaleDoc) => void][]).map(([name, want, mut]) => { const t = clone(a); mut(t); return { name, want, got: checkTale(t).map((i) => i.code) }; }),
  ];
}
