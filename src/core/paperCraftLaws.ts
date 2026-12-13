// Papercraft laws as pre-render gates (no render, no WebGL): what a tale's OWN world must satisfy before a frame
// exists. Data laws read tale.json world (palette, pieces, biomes); frame laws cast a ray grid through each shot's
// mid frame on the built scene (createTaleWorld) and count what the lens sees. Thresholds: config/paper_tale_world.json
// craft (numbers with reasons). Method: .agents/skills/paper-world/references/PAPERCRAFT_METHOD.md.
import * as THREE from "three";
import { RECIPES, validateRecipes, type Part, type Recipe } from "./paperRecipe";
import { TALE_WORLD } from "./paperTaleWorld";
import { registerTaleWorld, TALE_BORROWABLE_KINDS, TALE_PALETTE_ROLES, type TalePalette } from "./paperTaleOwn";
import { resolveTale, type TaleDoc, type TaleIssue, type TaleWorld } from "./paperTale";
import { PAL } from "./paperStylePack";

export type CraftDoc = {
  min_own_pieces: number;
  ground_muted: { lighter_min: number; desat_min: number };
  accent_de_min: number;
  copied: { de: number; share: number };
  build_min_features: number; build_min_mats: number;
  example_palette: TalePalette;
  frame: { grid: [number, number]; close_actor_share: number; min_pieces: number; min_kinds: number; max_clones: number; clone_kinds: string[]; focus_k: number; focus_min: number; focus_max: number };
};
export const CRAFT = (TALE_WORLD as unknown as { craft: CraftDoc }).craft;

// ---------------------------------------------------------------- colour maths (CIE Lab, D65)
const hex = (h: string) => /^#[0-9a-f]{6}$/i.test(h);
function lab(h: string): [number, number, number] {
  const c = new THREE.Color(h), lin = [c.r, c.g, c.b];   // THREE.Color stores linear sRGB
  const X = (lin[0] * 0.4124 + lin[1] * 0.3576 + lin[2] * 0.1805) / 0.95047, Y = lin[0] * 0.2126 + lin[1] * 0.7152 + lin[2] * 0.0722, Z = (lin[0] * 0.0193 + lin[1] * 0.1192 + lin[2] * 0.9505) / 1.08883;
  const f = (t: number) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  return [116 * f(Y) - 16, 500 * (f(X) - f(Y)), 200 * (f(Y) - f(Z))];
}
export const deltaE = (a: string, b: string) => { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
const hsl = (h: string) => { const o = { h: 0, s: 0, l: 0 }; new THREE.Color(h).getHSL(o, THREE.SRGBColorSpace); return o; };

// ---------------------------------------------------------------- data laws
type Raw = { id: string; world?: { palette?: TalePalette; pieces?: Record<string, Recipe>; biomes?: Record<string, unknown> } };
const walkParts = (parts: Part[], f: (p: Part) => void) => { for (const p of parts ?? []) { f(p); if (p.op === "repeat") walkParts([p.part], f); } };
const KIND_3D = new Set(["box", "prism", "deck", "stairs", "vfold", "cyl", "dome", "stack"]);

/** the data laws of one tale (palette from its script, its own pieces, its own biomes); others = the other tales */
export function checkTaleCraft(tIn: TaleDoc, others: TaleDoc[] = []): TaleIssue[] {
  const t = tIn as TaleDoc & Raw, out: TaleIssue[] = [];
  const add = (code: string, msg: string) => out.push({ code, msg });
  const w = t.world;
  if (!w || !w.palette || !w.pieces) { add("TALE_WORLD_MISSING", `tale ${t.id} has no world {palette, pieces, biomes} — FIX: derive a palette from the script and build the tale's own pieces (PAPERCRAFT_METHOD.md)`); return out; }
  // palette: every role, from the script, not copied
  const pal = w.palette;
  for (const r of TALE_PALETTE_ROLES) if (!hex(pal[r] ?? "")) add("TALE_PALETTE_MISSING", `palette role "${r}" is ${pal[r] ? `"${pal[r]}", not #rrggbb` : "missing"} — FIX: derive it from the script (who, where, what hour, what feeling)`);
  for (const [r, v] of Object.entries(pal)) if (!hex(v)) add("TALE_PALETTE_MISSING", `palette role "${r}": "${v}" is not #rrggbb`);
  const sources: [string, TalePalette][] = [["the SKILL example", CRAFT.example_palette], ...others.filter((o) => o.id !== t.id && (o as Raw).world?.palette).map((o) => [`tale ${o.id}`, (o as Raw).world!.palette!] as [string, TalePalette])];
  const roles = TALE_PALETTE_ROLES.filter((r) => hex(pal[r] ?? ""));
  for (const [name, src] of sources) {
    const near = roles.filter((r) => hex(src[r] ?? "") && deltaE(pal[r], src[r]) < CRAFT.copied.de);
    if (roles.length && near.length / roles.length >= CRAFT.copied.share) add("TALE_PALETTE_COPIED", `${near.length}/${roles.length} palette roles are within dE ${CRAFT.copied.de} of ${name} (${near.join(", ")}) — FIX: derive this tale's colours from its own script, not from an example`);
  }
  if (hex(pal.ground ?? "") && hex(pal.lead ?? "")) {
    const g = hsl(pal.ground), l = hsl(pal.lead), dark = (pal as { dark_floor?: string }).dark_floor !== undefined;
    const lighter = g.l - l.l, desat = l.s - g.s;
    if (!dark && (lighter < CRAFT.ground_muted.lighter_min || desat < CRAFT.ground_muted.desat_min)) add("TALE_GROUND_NOT_MUTED", `ground ${pal.ground} vs lead ${pal.lead}: ${lighter.toFixed(2)} lighter (min ${CRAFT.ground_muted.lighter_min}), ${desat.toFixed(2)} less saturated (min ${CRAFT.ground_muted.desat_min}) — FIX: a paler, greyer ground so the pieces carry the colour (law 7)`);
  }
  // pieces: own colours only, a contrast accent, 3D where it is walked on / entered, crossed when round
  const own = Object.entries(w.pieces);
  if (own.length < CRAFT.min_own_pieces) add("TALE_WORLD_MISSING", `${own.length} own pieces (< ${CRAFT.min_own_pieces}) — FIX: build what the place would hold (law 8: groups of 4-8 different pieces)`);
  for (const [pid, r] of own) {
    const refs = Object.entries(r.mats ?? {});
    for (const [role, ref] of refs) if (!(typeof ref === "string" && (ref.startsWith("tale:") || ref.startsWith("print:")))) add("TALE_PIECE_FOREIGN_COLOUR", `piece ${pid} mat ${role} = "${ref}": a tale piece is coloured only by its palette (tale:<role>) or a print — FIX: tale:<role>`);
    const cols = refs.map(([, ref]) => (typeof ref === "string" && ref.startsWith("tale:") ? pal[ref.slice(5)] : null)).filter((c): c is string => !!c && hex(c));
    let best = 0;
    for (let i = 0; i < cols.length; i++) for (let j = i + 1; j < cols.length; j++) best = Math.max(best, deltaE(cols[i], cols[j]));
    if (r.kind !== "sky" && best < CRAFT.accent_de_min) add("TALE_ACCENT_FLAT", `piece ${pid}: its colours differ by at most dE ${best.toFixed(1)} (< ${CRAFT.accent_de_min}): tone on tone — FIX: one accent that contrasts with its base (law 7)`);
    const ops = new Set<string>(); let crossed = false;
    walkParts(r.parts, (p) => { ops.add(p.op); if (p.op === "card" && ((p.cross === true) || (typeof p.cross === "number" && p.cross >= 2))) crossed = true; });
    if ((r.kind === "architecture" || r.kind === "vehicle") && ((r.brief?.features ?? []).length < CRAFT.build_min_features || refs.length < CRAFT.build_min_mats || ![...ops].some((o) => KIND_3D.has(o)))) add("TALE_BUILDING_FLAT", `piece ${pid} (${r.kind}): ${(r.brief?.features ?? []).length} named features (min ${CRAFT.build_min_features}), ${refs.length} paper colours (min ${CRAFT.build_min_mats}), 3D fold ${[...ops].some((o) => KIND_3D.has(o)) ? "yes" : "no"} — FIX: brief {real_h, features} from the script, each a named part, built as a folded volume (law 9)`);
    if (r.kind === "flora" && !crossed && ![...ops].some((o) => o === "cyl" || o === "dome" || o === "stack" || o === "layers")) add("TALE_ROUND_NOT_CROSSED", `piece ${pid} (flora) is one flat card: a round thing seen from a moving lens is a cross (law 1) — FIX: card cross 2-3, or layered / stacked cards`);
    if (!r.real_h && r.kind !== "sky" && r.kind !== "fx") add("TALE_PIECE_SCHEMA", `piece ${pid}: no real_h (the real thing's height in metres) — FIX: real_h`);
  }
  // schema of the pieces (same validator as the library), with the tale's palette in place
  registerTaleWorld(t);
  for (const i of validateRecipes(RECIPES)) if (i.recipe in w.pieces) add("TALE_PIECE_SCHEMA", `piece ${i.recipe}: ${i.msg}`);
  // the set, the scatter and every biome draw only on this tale's pieces (weather / effects may be borrowed)
  const mine = (rid: string) => rid in w.pieces || TALE_BORROWABLE_KINDS.includes(RECIPES.recipes[rid]?.kind ?? "");
  const tr = resolveTale(tIn);
  for (const s of tr.set ?? []) if (!mine(s.recipe)) add("TALE_LIBRARY_PIECE", `set ${s.recipe}${s.sig ? ` (${s.sig})` : ""} is ${RECIPES.recipes[s.recipe]?._owner ? `tale ${RECIPES.recipes[s.recipe]._owner}'s` : "a library recipe"} — FIX: build this tale's own piece in world.pieces`);
  for (const s of tr.scatter ?? []) if (!mine(s.recipe)) add("TALE_LIBRARY_PIECE", `scatter ${s.recipe} is not this tale's piece — FIX: world.pieces`);
  for (const [pid, p] of Object.entries(tr.places)) {
    const b = TALE_WORLD.biomes[p.biome] as { _owner?: string; allow?: Record<string, string[]>; fill?: { recipe: string }[] } | undefined;
    if (!b) continue;
    if (b._owner !== t.id) { add("TALE_BIOME_BORROWED", `place ${pid} stands on biome "${p.biome}", ${b._owner ? `tale ${b._owner}'s` : "a shared config biome"} — FIX: world.biomes: this place's own ground, sea, sky and dressing`); continue; }
    for (const f of b.fill ?? []) if (!mine(f.recipe)) add("TALE_LIBRARY_PIECE", `biome ${p.biome} fills with ${f.recipe}, not this tale's piece — FIX: world.pieces`);
    for (const [z, ids] of Object.entries(b.allow ?? {})) for (const rid of ids) if (!mine(rid)) add("TALE_LIBRARY_PIECE", `biome ${p.biome} zone ${z} allows ${rid}, not this tale's piece — FIX: allow only world.pieces`);
  }
  for (const s of tr.set ?? []) if (s.sig && others.some((o) => o.id !== t.id && (o.set ?? []).some((x) => x.recipe === s.recipe))) add("TALE_LIBRARY_PIECE", `signature ${s.sig} (${s.recipe}) also stands in another tale — FIX: each story's signature is its own`);
  return out;
}

// ---------------------------------------------------------------- frame laws (geometry, no render)
const pieceOf = (o: THREE.Object3D | null): string | null => { for (let p = o; p; p = p.parent) if (/^(fill|set|scatter):/.test(p.name)) return p.name.split(":")[1]; return null; };
/** at each shot's mid frame: distinct pieces / kinds the lens sees, the most-repeated prop, and the sharp band
 *  (share of grid rows whose hits sit inside the depth of field around the focus distance) */
export function probeCraft(world: TaleWorld, tIn: TaleDoc): { issues: TaleIssue[]; rows: Record<string, unknown>[] } {
  const tale = resolveTale(tIn), F = CRAFT.frame, { starts: st, lens: ln } = world.timeline;
  const cam = new THREE.PerspectiveCamera(28, 9 / 16, 0.05, 160), ray = new THREE.Raycaster();
  const issues: TaleIssue[] = [], rows: Record<string, unknown>[] = [];
  const shown = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  tale.shots.forEach((s, i) => {
    const f = st[i] + Math.round(ln[i] / 2);
    const { focus } = world.update(f, cam);
    world.root.updateMatrixWorld(true); cam.updateMatrixWorld(true);
    const meshes: THREE.Object3D[] = [];
    // the air (haze vellum, motes, fx) is see-through paper: the lens looks past it at the set
    const air = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (p.name === "atmosphere") return true; return false; };
    world.root.traverse((o) => { if ((o as THREE.Mesh).isMesh && shown(o) && !air(o)) meshes.push(o); });
    const fwd = new THREE.Vector3(); cam.getWorldDirection(fwd);
    const [gx, gy] = F.grid, seen = new Map<string, Set<string>>(), kinds = new Set<string>();
    let sharpRows = 0, actorRays = 0;
    const what = new Map<string, number>();
    for (let y = 0; y < gy; y++) {
      let inF = 0, hits = 0;
      for (let x = 0; x < gx; x++) {
        ray.setFromCamera(new THREE.Vector2(((x + 0.5) / gx) * 2 - 1, ((y + 0.5) / gy) * 2 - 1), cam);
        const h = ray.intersectObjects(meshes, false)[0];
        if (!h) continue;
        { let o: THREE.Object3D | null = h.object; while (o && o.parent && o.parent !== world.root) o = o.parent; const k = (o?.name || h.object.name || "?").split(/[#@]/)[0]; what.set(k, (what.get(k) ?? 0) + 1); }
        const d = h.point.clone().sub(cam.position).dot(fwd);
        if (h.object.name !== "sky") { hits++; if (d > focus / (1 + F.focus_k) && d < focus * (1 + F.focus_k)) inF++; }
        let a: THREE.Object3D | null = h.object; while (a && a !== world.root && !/^(host|tale|extra):/.test(a.name)) a = a.parent; if (a === world.root) a = null;
        if (a) { actorRays++; continue; }
        const rid = pieceOf(h.object);
        if (!rid) continue;
        let o: THREE.Object3D | null = h.object; while (o && !/^(fill|set|scatter):/.test(o.name)) o = o.parent;
        if (!seen.has(rid)) seen.set(rid, new Set());
        seen.get(rid)!.add(`${o!.id}:${h.instanceId ?? -1}`);
        kinds.add(RECIPES.recipes[rid]?.kind ?? "?");
      }
      if (hits && inF / hits >= 0.5) sharpRows++;
    }
    const band = sharpRows / gy, actors = actorRays / (gx * gy);
    let clones = 0, cloneOf = "";
    for (const [rid, ids] of seen) if (F.clone_kinds.includes(RECIPES.recipes[rid]?.kind ?? "") && ids.size > clones) { clones = ids.size; cloneOf = rid; }
    const pieces = [...seen.values()].reduce((n, v) => n + v.size, 0);
    rows.push({ shot: s.id, f, pieces, kinds: [...kinds].join("/"), clones: `${cloneOf}x${clones}`, sharp: +band.toFixed(2), focus: +focus.toFixed(2), actors: +actors.toFixed(2),
      cam: cam.position.toArray().map((v) => +v.toFixed(1)), look: fwd.toArray().map((v) => +v.toFixed(2)),
      hits: [...what].sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, n]) => `${k}:${n}`).join(" ") });
    // a close shot the actors fill has no room for a world: law 8 counts the frame the actors leave open
    if (actors < F.close_actor_share && (pieces < F.min_pieces || kinds.size < F.min_kinds)) issues.push({ code: "TALE_FRAME_SPARSE", frame: f, msg: `shot ${s.id} f${f}: the lens sees ${pieces} pieces of ${kinds.size} kinds (min ${F.min_pieces} / ${F.min_kinds}) — FIX: groups of 4-8 different pieces around the action (law 8)` });
    if (clones > F.max_clones) issues.push({ code: "TALE_FRAME_CLONES", frame: f, msg: `shot ${s.id} f${f}: ${clones} identical ${cloneOf} in view (max ${F.max_clones}) — FIX: different pieces, not copies (law 8)` });
    if (band < F.focus_min || band > F.focus_max) issues.push({ code: "TALE_FRAME_FOCUS", frame: f, msg: `shot ${s.id} f${f}: the sharp band covers ${(band * 100).toFixed(0)} % of the frame's rows (band ${F.focus_min * 100}-${F.focus_max * 100} %) — FIX: ${band < F.focus_min ? "put the action's ground and pieces at the focus distance" : "the frame is one flat depth: layers in front of and behind the action"} (law 6)` });
  });
  return { issues, rows };
}

// ---------------------------------------------------------------- anti-template: no story content in engine code
/** words a tale owns (its id, places, cast, signatures, pieces, biomes): none may appear in engine code */
export function taleOwnedWords(t: TaleDoc): string[] {
  const w = (t as TaleDoc & Raw).world;
  return [t.id, ...Object.keys(t.places ?? {}), ...Object.keys(t.cast ?? {}), ...(t.set ?? []).flatMap((s) => (s.sig ? [s.sig] : [])), ...Object.keys(w?.pieces ?? {}), ...Object.keys(w?.biomes ?? {})].filter((x) => x.length >= 4);
}
/** strip comments, then find any tale-owned word as a whole identifier / string token */
export function templateInCode(files: Record<string, string>, words: string[]): { file: string; word: string; line: number }[] {
  const out: { file: string; word: string; line: number }[] = [];
  for (const [file, src] of Object.entries(files)) {
    const code = src.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/.*$/gm, "$1");
    const lines = code.split("\n");
    for (const word of words) {
      const re = new RegExp(`(^|[^A-Za-z0-9_])${word}([^A-Za-z0-9_]|$)`);
      const n = lines.findIndex((l) => re.test(l));
      if (n >= 0) out.push({ file, word, line: n + 1 });
    }
  }
  return out;
}
export { PAL };
