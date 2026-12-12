/**
 * recipeProbe.ts — headless checks of config/paper_recipes.json (no WebGL), bundled by scripts/qa_paper_recipe.mjs.
 * Builds every recipe and measures what a render pays and what the eye reads:
 *   [PAPER_RECIPE_SCHEMA]           validateRecipes (ops, shapes, colour refs, roles, use-graph)
 *   [PAPER_RECIPE_BUDGET]           triangles / draw calls of one instance above the recipe budget
 *   [PAPER_RECIPE_SIZE]             built bounding box off size_m by more than size_tol (the asset is not the size it says)
 *   [PAPER_PART_DETACHED]           the model falls apart in separate pieces (a part floats off the rest)
 *   [PAPER_RECIPE_NONDETERMINISTIC] two builds with one seed differ (shards must render the same frame the same)
 *   [PAPER_RECIPE_LIBRARY]          fewer recipes / kinds than the catalogue minimum (MASTER_PLAN phase 4: >= 20)
 */
import * as THREE from "three";
import { createPaperKit, resolvePaperLook } from "../../core/paperWorld";
import { RECIPES, buildRecipe, recipeCost, validateRecipes, type RecipeDoc } from "../../core/paperRecipe";
import { checkRigParts } from "../../core/paperFrameProbe";
import { printFace } from "../../core/paperPrint";
import { PAL } from "../../core/paperStylePack";
import { boardRegion, boardPages, type BoardKind } from "./boards";

/** materials per colour / texture of a model (what the eye sees), baked or not */
function looks(root: THREE.Object3D): string[] {
  const out = new Set<string>();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const used = Array.isArray(m.material) ? (g.groups.length ? g.groups.map((x) => x.materialIndex ?? 0) : [0]) : [0];
    for (const i of used) { const x = mats[i] as THREE.MeshStandardMaterial | undefined; out.add(x?.isMeshStandardMaterial ? `${x.color.getHexString()}|${x.map?.uuid ?? ""}` : "LOST"); }
  });
  return [...out].sort();
}
/** [PAPER_PRINT_SHARED_MATERIAL]: two motifs print two different faces, and printing never touches the kit's plain paper */
export function printIsolation(): string[] {
  const kit = createPaperKit(resolvePaperLook());
  const white = kit.face(PAL.paper.white), before = white.map;
  const a = printFace(kit, "kawung"), b = printFace(kit, "poleng");
  const bad: string[] = [];
  if (a === b || a.map === b.map) bad.push("two motifs share one material / texture");
  if (white.map !== before || white === a || white === b) bad.push("printFace changed the kit's shared plain-paper material");
  kit.dispose();
  return bad;
}

export type Bands = { size_tol: number; part_gap_frac: number; library_min: number; kinds_min: number };
export type Issue = { code: string; recipe: string; msg: string };
export type Row = { id: string; kind: string; tris: number; draws: number; size: number[]; parts: number };

function hashOf(root: THREE.Object3D): string {
  root.updateMatrixWorld(true);
  let h = 2166136261;
  const v = new THREE.Vector3();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const pos = m.geometry.getAttribute("position");
    for (let i = 0; i < pos.count; i += Math.max(1, Math.floor(pos.count / 64))) {
      v.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      for (const c of [v.x, v.y, v.z]) { h ^= Math.round(c * 1e4); h = Math.imul(h, 16777619) >>> 0; }
    }
  });
  return h.toString(16);
}

/** silhouette fingerprint of a built model: w/h, d/h and the half-width in x and z of every height band (normalised) */
export function recipeFingerprint(g: THREE.Object3D, bandsN: number): number[] {
  g.updateMatrixWorld(true);
  const pts: THREE.Vector3[] = [];
  g.traverse((o) => { const m = o as THREE.Mesh; if (!m.isMesh) return; const a = m.geometry.getAttribute("position"); for (let i = 0; i < a.count; i += 3) pts.push(new THREE.Vector3().fromBufferAttribute(a, i).applyMatrix4(m.matrixWorld)); });
  const box = new THREE.Box3().setFromPoints(pts), sz = box.getSize(new THREE.Vector3()), c = box.getCenter(new THREE.Vector3());
  const span = Math.max(sz.x, sz.z, 1e-6), xb = new Array(bandsN).fill(0), zb = new Array(bandsN).fill(0);
  for (const p of pts) { const k = Math.min(bandsN - 1, Math.floor(((p.y - box.min.y) / Math.max(1e-6, sz.y)) * bandsN)); xb[k] = Math.max(xb[k], Math.abs(p.x - c.x) / span); zb[k] = Math.max(zb[k], Math.abs(p.z - c.z) / span); }
  return [Math.min(2, sz.x / sz.y) / 2, Math.min(2, sz.z / sz.y) / 2, ...xb, ...zb];
}
export const fingerprintSimilarity = (a: number[], b: number[]) => 1 - a.reduce((k, v, i) => k + Math.abs(v - (b[i] ?? 0)), 0) / a.length;

export function runRecipes(bands: Bands, doc: RecipeDoc = RECIPES, only?: string[]): { issues: Issue[]; rows: Row[] } {
  const issues: Issue[] = validateRecipes(doc).map((i) => ({ code: i.code, recipe: i.recipe, msg: i.msg }));
  if (issues.length) return { issues, rows: [] };
  const kit = createPaperKit(resolvePaperLook());
  const rows: Row[] = [];
  const ids = Object.keys(doc.recipes).filter((id) => !only || only.includes(id));
  for (const id of ids) {
    const r = doc.recipes[id];
    const bad = (code: string, msg: string) => issues.push({ code, recipe: id, msg });
    let g: THREE.Group, loosePieces: THREE.Group;
    try { g = buildRecipe(kit, id, { seed: 1 }, doc); loosePieces = buildRecipe(kit, id, { seed: 1, bake: false }, doc); } catch (e) { bad("PAPER_RECIPE_SCHEMA", String((e as Error).message)); continue; }
    const cost = recipeCost(g);   // what the render pays: the baked model
    const size = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3()).toArray().map((x) => +x.toFixed(2));
    const { parts, loose } = checkRigParts(loosePieces, bands.part_gap_frac);   // connectivity: per part, before baking
    rows.push({ id, kind: r.kind, tris: cost.tris, draws: cost.draws, size, parts });
    if (cost.tris > r.budget.tris || cost.draws > r.budget.draws) bad("PAPER_RECIPE_BUDGET", `${cost.tris} tris / ${cost.draws} draws > budget ${r.budget.tris} / ${r.budget.draws} — FIX: fewer segments / repeats, merge cards, or a far-LOD recipe`);
    const off = size.map((s, i) => s / r.size_m[i]);
    if (off.some((k) => k < 1 - bands.size_tol || k > 1 + bands.size_tol)) bad("PAPER_RECIPE_SIZE", `built ${size.join(" x ")} m vs size_m ${r.size_m.join(" x ")} (tol ${bands.size_tol * 100} %) — FIX: the parts or the declared size`);
    if (parts > 1) bad("PAPER_PART_DETACHED", `${parts} separate pieces (${loose.slice(0, 4).join(", ")}) — FIX: move the part onto the model (touching within ${bands.part_gap_frac} x size)`);
    const lb = looks(g), lu = looks(loosePieces);
    if (lb.includes("LOST") || lb.join() !== lu.join()) bad("PAPER_RECIPE_MATERIAL_LOST", `baking changed the colours the eye sees (${lu.length} -> ${lb.length}${lb.includes("LOST") ? ", a group lost its material" : ""}) — FIX: bakeByMaterial keeps every group's material`);
    // the T1 board must show the colours the world shows: every region:<key> role needs a region palette there
    const reg = boardRegion(id), miss = Object.values(r.mats).filter((m) => m.startsWith("region:") && !reg[m.slice(7)]);
    if (miss.length && r.kind !== "part") bad("PAPER_BOARD_REGION_MISSING", `${miss.join(", ")} has no region palette on the review board (plain stock instead of what a shot shows) — FIX: list the recipe in a region of config/paper_dressing.json map.houses / map.flora, or set its region to a config/paper_map.json region id`);
    if (hashOf(g) !== hashOf(buildRecipe(kit, id, { seed: 1 }, doc))) bad("PAPER_RECIPE_NONDETERMINISTIC", "two builds with seed 1 differ — FIX: seeded rng only");
  }
  // a new (briefed) building may not be a copy of another: silhouette fingerprint vs every building / vessel
  const FP = doc.fingerprint;
  if (FP) {
    const prints: Record<string, number[]> = {};
    for (const [id, r] of Object.entries(doc.recipes)) if (FP.kinds.includes(r.kind)) { try { prints[id] = recipeFingerprint(buildRecipe(kit, id, { seed: 1, bake: false }, doc), FP.bands); } catch { /* schema issue reported above */ } }
    for (const id of ids) {
      if (!doc.recipes[id].brief || !prints[id]) continue;
      for (const [o, fp] of Object.entries(prints)) {
        if (o === id) continue;
        const sim = fingerprintSimilarity(prints[id], fp);
        if (sim >= FP.similar_max) issues.push({ code: "PAPER_RECIPE_TOO_SIMILAR", recipe: id, msg: `silhouette ${(sim * 100).toFixed(0)} % like "${o}" (>= ${FP.similar_max * 100} %): a copy with a new name — FIX: build the real building's own features from the brief (roof form, stilts, gable, proportions)` });
      }
    }
  }
  for (const msg of printIsolation()) issues.push({ code: "PAPER_PRINT_SHARED_MATERIAL", recipe: "(paperPrint)", msg: `${msg} — FIX: printFace returns its own material per texture` });
  if (!only) {
    const kinds = new Set(Object.values(doc.recipes).map((r) => r.kind));
    if (ids.length < bands.library_min || kinds.size < bands.kinds_min) issues.push({ code: "PAPER_RECIPE_LIBRARY", recipe: "(library)", msg: `${ids.length} recipes / ${kinds.size} kinds < ${bands.library_min} / ${bands.kinds_min}` });
  }
  kit.dispose();
  return { issues, rows };
}

/** a board sweep renders frame N = page N: its frames must be exactly the pages of the library today (a stale list
 * clamps or drops pages; the lab's probe frames clamp every page to the last one) */
export const boardPagesOf = (kind: BoardKind) => boardPages(kind);
export function checkBoardFrames(kind: BoardKind, frames: unknown, file: string): Issue[] {
  const n = boardPages(kind), want = Array.from({ length: n }, (_, i) => i);
  const ok = Array.isArray(frames) && frames.length === n && frames.every((f, i) => f === want[i]);
  return ok ? [] : [{ code: "PAPER_BOARD_PAGES", recipe: `(${file})`, msg: `frames ${JSON.stringify(frames)} != the ${n} page(s) of the ${kind} board [${want.join(", ")}] — FIX: set "frames" in the sweep file` }];
}

/** broken copies of one small recipe, one defect each: the gate must raise exactly that code */
export function selfTest(bands: Bands): { name: string; want: string; got: string[] }[] {
  const base: RecipeDoc = { thickness_m: 0.04, curve_seg: 8, recipes: { t: { kind: "prop", size_m: [2, 1, 2], budget: { tris: 400, draws: 10 }, mats: { a: "pal:paper.stock" }, parts: [{ op: "box", size: [2, 1, 2], mat: "a" }] } } };
  const mut = (f: (d: RecipeDoc) => void) => { const d = JSON.parse(JSON.stringify(base)) as RecipeDoc; f(d); return d; };
  const cases: [string, RecipeDoc, string][] = [
    ["clean recipe", base, "(none)"],
    ["colour literal", mut((d) => { d.recipes.t.mats.a = "#ff0000"; }), "PAPER_RECIPE_SCHEMA"],
    ["unknown palette path", mut((d) => { d.recipes.t.mats.a = "pal:paper.nope"; }), "PAPER_RECIPE_SCHEMA"],
    ["unknown motif", mut((d) => { d.recipes.t.mats.a = "print:nope"; }), "PAPER_RECIPE_SCHEMA"],
    ["unknown op", mut((d) => { (d.recipes.t.parts[0] as { op: string }).op = "sphere"; }), "PAPER_RECIPE_SCHEMA"],
    ["role not in mats", mut((d) => { (d.recipes.t.parts[0] as { mat: string }).mat = "b"; }), "PAPER_RECIPE_SCHEMA"],
    ["use cycle", mut((d) => { d.recipes.t.parts.push({ op: "use", recipe: "t" }); }), "PAPER_RECIPE_SCHEMA"],
    ["over budget", mut((d) => { d.recipes.t.budget.tris = 4; }), "PAPER_RECIPE_BUDGET"],
    ["wrong size", mut((d) => { d.recipes.t.size_m = [5, 1, 2]; }), "PAPER_RECIPE_SIZE"],
    ["region colour unseen on the board", mut((d) => { d.recipes.t.mats.a = "region:roof"; }), "PAPER_BOARD_REGION_MISSING"],
    ["a building with no brief", mut((d) => { d.recipes.t.kind = "architecture"; }), "PAPER_RECIPE_BRIEF_MISSING"],
    ["a brief feature never built", mut((d) => { d.recipes.t.kind = "architecture"; d.recipes.t.brief = { real_h: 1, features: ["atap_gonjong"] }; }), "PAPER_RECIPE_FEATURE_MISSING"],
    ["a copy under a new name", mut((d) => { d.fingerprint = { bands: 8, similar_max: 0.93, kinds: ["architecture"] }; d.recipes.t.kind = "architecture"; d.recipes.t.brief = { real_h: 1, features: ["badan"] }; (d.recipes.t.parts[0] as { name?: string }).name = "badan"; d.recipes.u = JSON.parse(JSON.stringify(d.recipes.t)); }), "PAPER_RECIPE_TOO_SIMILAR"],
    ["floating part", mut((d) => { d.recipes.t.parts.push({ op: "box", size: [0.3, 0.3, 0.3], at: [0, 3, 0], mat: "a" }); d.recipes.t.size_m = [2, 3.3, 2]; }), "PAPER_PART_DETACHED"],
  ];
  return cases.map(([name, doc, want]) => {
    const got = runRecipes({ ...bands, library_min: 0, kinds_min: 0 }, doc).issues.map((i) => i.code);
    return { name, want, got: got.length ? got : ["(none)"] };
  });
}

/** calibration: the most alike building / vessel pairs of the library (sets fingerprint.similar_max above the real ones) */
export function fingerprintPairs(doc: RecipeDoc = RECIPES): [string, string, number][] {
  const FP = doc.fingerprint, kit = createPaperKit(resolvePaperLook());
  if (!FP) return [];
  const ids = Object.keys(doc.recipes).filter((id) => FP.kinds.includes(doc.recipes[id].kind));
  const fp = Object.fromEntries(ids.map((id) => [id, recipeFingerprint(buildRecipe(kit, id, { seed: 1, bake: false }, doc), FP.bands)]));
  const out: [string, string, number][] = [];
  ids.forEach((a, i) => ids.slice(i + 1).forEach((b) => out.push([a, b, +fingerprintSimilarity(fp[a], fp[b]).toFixed(3)])));
  kit.dispose();
  return out.sort((x, y) => y[2] - x[2]).slice(0, 8);
}
