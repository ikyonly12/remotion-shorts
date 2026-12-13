// Papercraft gate entry for scripts/qa_paper_craft.mjs: the tale-owned-world data laws, the frame laws on the built
// scene (ray grid, no WebGL) and the anti-template scan of engine code. Self-test cases prove every gate fires.
import { checkTaleCraft, probeCraft, taleOwnedWords, templateInCode, CRAFT } from "../../core/paperCraftLaws";
import { createTaleWorld, type TaleDoc } from "../../core/paperTale";
import { resolvePaperLook } from "../../core/paperWorld";
import { TALES } from "./tales";
import { resolveTale } from "../../core/paperTaleSolve";
import { runRecipes } from "./recipeProbe";
import QUALITY from "../../../config/paper_quality.json";
import { RECIPES } from "../../core/paperRecipe";

type W = { palette: Record<string, string>; pieces: Record<string, Record<string, unknown>>; biomes?: Record<string, unknown> };
const others = (id: string) => Object.values(TALES).filter((t) => t.id !== id);
export function runCraft(id: string, frames = true) {
  const t = TALES[id];
  if (!t) throw new Error(`[TALE_SCHEMA] unknown tale "${id}" — FIX: one of ${Object.keys(TALES).join(", ")}`);
  const data = checkTaleCraft(t, others(id));
  // law 2 / 5: every own piece is one connected, deterministic paper model inside its budget and declared size, and no copy
  const own = Object.keys((t as TaleDoc & { world?: W }).world?.pieces ?? {});
  if (own.length && !data.some((i) => i.code === "TALE_PIECE_SCHEMA")) for (const i of runRecipes(QUALITY.recipe, RECIPES, own).issues) if (own.includes(i.recipe) && i.code !== "PAPER_BOARD_REGION_MISSING") data.push({ code: i.code, msg: `piece ${i.recipe}: ${i.msg}` } as (typeof data)[number]);
  if (!frames || data.some((i) => i.code === "TALE_WORLD_MISSING" || i.code === "TALE_PIECE_SCHEMA")) return { issues: data, rows: [] as Record<string, unknown>[] };
  const world = createTaleWorld(resolvePaperLook(), t);
  const { issues, rows } = probeCraft(world, t);
  world.dispose();
  return { issues: [...data, ...issues], rows };
}
export const ownedWords = () => Object.values(TALES).flatMap((t) => taleOwnedWords(t).map((w) => ({ tale: t.id, w })));
export function scanCode(files: Record<string, string>) {
  const own = ownedWords(), words = [...new Set(own.map((o) => o.w))];
  return templateInCode(files, words).map((h) => ({ ...h, tale: own.find((o) => o.w === h.word)!.tale }));
}
export { TALES };

// ---------------------------------------------------------------- self-test
/** a copy of a tale under new ids (tale, pieces, biomes), so a mutation never touches the registered original */
function fork(t: TaleDoc, tag: string): TaleDoc & { world: W } {
  let s = JSON.stringify(t);
  const w = (t as unknown as { world?: W }).world;
  const ids = [...Object.keys(w?.pieces ?? {}), ...Object.keys(w?.biomes ?? {})].sort((a, b) => b.length - a.length);
  for (const k of ids) s = s.split(`"${k}"`).join(`"${k}_${tag}"`);
  const o = JSON.parse(s);
  o.id = `${t.id}_${tag}`;
  return o;
}
export function runCraftSelfTest() {
  const base = TALES[Object.keys(TALES)[0]], first = (o: TaleDoc & { world: W }) => Object.keys(o.world.pieces)[0];
  // a fork is compared with the other tales, never with the original it was copied from
  const codes = (o: TaleDoc) => checkTaleCraft(o, others(base.id)).map((i) => i.code);
  const cases: { name: string; want: string; got: string[] }[] = [];
  const add = (name: string, want: string, mut: (o: TaleDoc & { world: W }) => void, tag: string) => { const o = fork(base, tag); mut(o); cases.push({ name, want, got: codes(o) }); };
  add("a tale with no world", "TALE_WORLD_MISSING", (o) => { delete (o as { world?: W }).world; }, "nw");
  add("a set that borrows a library house", "TALE_LIBRARY_PIECE", (o) => { o.set[0].recipe = "joglo"; }, "lib");
  add("a palette copied from the example", "TALE_PALETTE_COPIED", (o) => { o.world.palette = { ...o.world.palette, ...CRAFT.example_palette }; }, "cp");
  add("a ground louder than the lead", "TALE_GROUND_NOT_MUTED", (o) => { o.world.palette.ground = "#c23a1a"; o.world.palette.lead = "#d8d2c2"; }, "gm");
  add("a piece in one colour", "TALE_ACCENT_FLAT", (o) => { const p = o.world.pieces[first(o)] as { mats: Record<string, string> }; for (const k of Object.keys(p.mats)) p.mats[k] = "tale:lead"; }, "fl");
  add("a piece in a style-pack colour", "TALE_PIECE_FOREIGN_COLOUR", (o) => { const p = o.world.pieces[first(o)] as { mats: Record<string, string> }; p.mats[Object.keys(p.mats)[0]] = "pal:paper.white"; }, "fc");
  add("a house with no named features", "TALE_BUILDING_FLAT", (o) => { const k = Object.keys(o.world.pieces).find((x) => (o.world.pieces[x] as { kind: string }).kind === "architecture")!; (o.world.pieces[k] as { brief?: unknown }).brief = { real_h: 9, features: [] }; }, "bf");
  add("a tree as one flat card", "TALE_ROUND_NOT_CROSSED", (o) => { const k = Object.keys(o.world.pieces).find((x) => (o.world.pieces[x] as { kind: string }).kind === "flora")!; (o.world.pieces[k] as { parts: unknown[] }).parts = [{ op: "card", shape: { leaf: { len: 3, w: 1 } }, mat: Object.keys((o.world.pieces[k] as { mats: Record<string, string> }).mats)[0] }]; }, "rc");
  {
    const other = others(base.id).map((t) => Object.keys((t as unknown as { world?: W }).world?.biomes ?? {})[0]).find(Boolean)!;
    add("a place on another tale's biome", "TALE_BIOME_BORROWED", (o) => { for (const p of Object.values(o.places)) p.biome = other; }, "bb");
  }
  const id = base.id, place = Object.keys(base.places)[0];
  cases.push({ name: "engine code naming a tale", want: "PAPER_TEMPLATE_IN_CODE", got: scanCode({ "fake.ts": `const x = r === "${id}" ? 1 : 0;` }).length ? ["PAPER_TEMPLATE_IN_CODE"] : [] });
  cases.push({ name: "engine code naming a place", want: "PAPER_TEMPLATE_IN_CODE", got: scanCode({ "fake.ts": `if (p === '${place}') go();` }).length ? ["PAPER_TEMPLATE_IN_CODE"] : [] });
  cases.push({ name: "a tale named in a comment only", want: "", got: scanCode({ "fake.ts": `// ${id} was the first tale\n/* ${place} */ const y = 1;` }).length ? ["PAPER_TEMPLATE_IN_CODE"] : [] });
  // frame laws on a built scene: a stripped set reads sparse, a row of one house reads as clones
  {
    const o = fork(base, "sp"); o.set = o.set.filter((s) => s.sig).slice(0, 1); o.scatter = []; o.extras = [];
    for (const b of Object.values(o.world.biomes ?? {})) (b as { fill: unknown[] }).fill = [];
    const wd = createTaleWorld(resolvePaperLook(), o); cases.push({ name: "a set stripped to one piece", want: "TALE_FRAME_SPARSE", got: probeCraft(wd, o).issues.map((i) => i.code) }); wd.dispose();
  }
  {
    const o = fork(base, "cl"); const house = Object.keys(o.world.pieces).find((x) => (o.world.pieces[x] as { kind: string }).kind === "architecture")!;
    const sig = o.set.find((s) => s.recipe === house)!;
    // six copies in a row across the first shot's view, behind the action (where a lazy set would line them up)
    const cam = resolveTale(o).shots[0].camera.from, fw = [cam.look[0] - cam.pos[0], cam.look[2] - cam.pos[2]], n = Math.hypot(fw[0], fw[1]);
    const ux = fw[0] / n, uz = fw[1] / n;
    for (let k = 0; k < 6; k++) { const d = 26 + 4 * (k % 2), side = (k - 2.5) * 2.2; o.set.push({ ...sig, sig: undefined, pos: [cam.pos[0] + ux * d - uz * side, 0, cam.pos[2] + uz * d + ux * side] } as never); }
    const wd = createTaleWorld(resolvePaperLook(), o); cases.push({ name: "six copies of one house", want: "TALE_FRAME_CLONES", got: probeCraft(wd, o).issues.map((i) => i.code) }); wd.dispose();
  }
  return cases;
}
