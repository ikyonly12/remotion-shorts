// Tale (T-C) gate entry for scripts/qa_paper_tale.mjs: data gates + framing gates on every tale, no WebGL.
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
    ...([
      ["tale data clean", "", () => undefined],
      ["a tale actor names the trio", "TALE_CAST_SEES_TRIO", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "tale")!; s.lines[0].text = "Kirana, tolong aku!"; }],
      ["no witness shot", "TALE_MODE_MONOTONE", (t: TaleDoc) => { t.shots = t.shots.filter((x) => x.mode !== "witness"); }],
      ["the trio talks in a tale shot", "TALE_MODE_LINES", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "tale")!; s.lines.push({ who: "kirana", text: "Wah.", at: 0.2 }); }],
      ["a tale actor narrates", "TALE_MODE_LINES", (t: TaleDoc) => { const s = t.shots.find((x) => x.mode === "kancil_narrates")!; s.lines[0].who = s.cast.find((c) => c.layer === "mid")!.who; }],
      ["a shot without words", "TALE_MODE_LINES", (t: TaleDoc) => { t.shots[0].lines = []; }],
    ] as [string, string, (t: TaleDoc) => void][]).map(([name, want, mut]) => { const t = clone(a); mut(t); return { name, want, got: checkTale(t).map((i) => i.code) }; }),
  ];
}
