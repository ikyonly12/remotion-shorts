// Tale (T-C) gate entry for scripts/qa_paper_tale.mjs: data gates + framing gates on every tale, no WebGL.
import { checkTaleScale } from "../../core/paperTaleWorld";
import { createTaleWorld, checkTale, checkTaleVariety, probeTale, type TaleDoc } from "../../core/paperTale";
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
export { TALES };

/** across tales: no two sets alike. selfTest: a copied set must fire, the registry must be clean */
export function runTaleVariety(selfTest = false) {
  if (!selfTest) return checkTaleVariety(TALES);
  const [a] = Object.values(TALES);
  const copy: TaleDoc = { ...JSON.parse(JSON.stringify(a)), id: "copy" };
  return [
    { name: "registry tales differ", want: "", got: checkTaleVariety(TALES).map((i) => i.code) },
    { name: "a copied set", want: "TALE_SET_TOO_SIMILAR", got: checkTaleVariety({ a, copy }).map((i) => i.code) },
    { name: "a miniature house", want: "TALE_SCALE_UNREAL", got: checkTaleScale([{ recipe: "rumah_gadang", h: 3.3 }], 0.92).map((i) => i.code) },
    { name: "a giant banana", want: "TALE_SCALE_UNREAL", got: checkTaleScale([{ recipe: "pisang", h: 9 }], 0.92).map((i) => i.code) },
    { name: "a mythic tree may tower", want: "", got: checkTaleScale([{ recipe: "beringin", h: 13, myth: true }], 0.95).map((i) => i.code) },
    { name: "a real palm", want: "", got: checkTaleScale([{ recipe: "kelapa", h: 14 }], 0.92).map((i) => i.code) },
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
      ["the sun follows the lens", "TALE_SUN_UNSET", (t: TaleDoc) => { delete (Object.values(t.places)[0] as { sun_az_deg?: number }).sun_az_deg; }],
    ] as [string, string, (t: TaleDoc) => void][]).map(([name, want, mut]) => { const t = clone(a); mut(t); return { name, want, got: checkTale(t).map((i) => i.code) }; }),
  ];
}
