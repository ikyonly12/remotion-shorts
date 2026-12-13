/**
 * paperRecipe.ts — kit-of-parts asset assembler (MASTER_PLAN §3 / phase 4). An asset is DATA: a recipe in
 * config/paper_recipes.json lists paper parts (cards with thickness, boxes, contour stacks, cylinders, domes, folded
 * prisms, repeats, other recipes) with materials by ROLE; this module only interprets it. A new asset = a new recipe,
 * never new code (J7). Colours are references, never literals: "pal:<path>" into the Style Pack palette,
 * "region:<key>" into the caller's region palette, "print:<motif>" for a printed surface (paperPrint).
 * Validated by validateRecipes ([PAPER_RECIPE_SCHEMA]); built and budgeted by scripts/qa_paper_recipe.mjs
 * ([PAPER_RECIPE_BUDGET], [PAPER_PART_DETACHED], [PAPER_RECIPE_SIZE], [PAPER_RECIPE_NONDETERMINISTIC]).
 */
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import recipesJson from "../../config/paper_recipes.json";
import type { PaperKit } from "./paperWorld";
import { rng } from "./paperWorld";
import { PAL } from "./paperStylePack";
import { MOTIFS, printFace } from "./paperPrint";

export type V3 = [number, number, number];
export type Shape2D =
  | { poly: [number, number][] }
  | { path: (string | number)[][] }                        // ["M",x,y] ["L",x,y] ["Q",cx,cy,x,y] ["C",c1x,c1y,c2x,c2y,x,y] ["Z"]
  | { ring: { r: number; n: number; wobble?: number; k?: number } }   // closed wobbly blob, k lobes
  | { puffs: { w: number; h: number; n: number; jitter?: number } }   // cloud / smoke / foliage silhouette (jitter 0..1: per-seed uneven lobes)
  | { leaf: { len: number; w: number; bend?: number } };   // pointed leaf / frond blade
type Tf = { at?: V3; rot?: V3; scale?: number | V3; /** a named feature of the building (brief.features must each name one) */ name?: string };
export type Part = Tf & (
  | { op: "box"; size: V3; mat: string }
  | { op: "card"; shape: Shape2D; thick?: number; mat: string; edge?: string; cross?: boolean | number; flat?: boolean; seg?: number }
  | { op: "stack"; shape: Shape2D; layers: number; step: number; shrink: number; mats: string[]; thick?: number; seg?: number }
  | { op: "cyl"; r: [number, number]; h: number; seg?: number; mat: string; center?: boolean }
  | { op: "dome"; r: number; seg?: number; squash?: number; mat: string }
  | { op: "prism"; w: number; h: number; d: number; mat: string; skirt?: number }   // folded gable roof (two cards)
  | { op: "repeat"; n: number; along: "x" | "z" | "ring"; span?: number; radius?: number; jitter?: number; yaw?: boolean; part: Part }
  | { op: "use"; recipe: string }
  // ---- papercraft structure primitives: a tale builds its own buildings / boats / props from these, sized by its
  // own numbers and coloured by its own palette roles (no prepared asset carries a story's look)
  /** platform on a post grid: slab w x d at height h on nx x nz posts (stilt house, pier, jetty, stage, bed) */
  | { op: "deck"; w: number; d: number; h: number; posts?: [number, number]; post_r?: number; slab?: number; mat: string; post_mat?: string }
  /** a run of treads from the ground (z = 0) up to `rise` over `run` metres along +z, on two stringers */
  | { op: "stairs"; w: number; rise: number; run: number; steps: number; mat: string; stringer_mat?: string }
  /** paper laid in depth: n copies of one silhouette, each `dz` further back, scaled by `grow`, cycling mats
   * (stepped sails, layered hills, wave rows, foliage planes: papercraft law 3, depth from layers not from blur) */
  | { op: "layers"; shape: Shape2D; n: number; dz: number; grow?: number; dy?: number; mats: string[]; thick?: number }
  /** a card folded once along a vertical crease into a V: the fold catches light on one wing and shade on the
   * other (papercraft law 1, a flat card has one value) — screens, walls, folded rocks, boat hull halves */
  | { op: "vfold"; w: number; h: number; angle: number; mat: string; mat_b?: string }
);
export type Recipe = {
  kind: "architecture" | "vehicle" | "flora" | "rock" | "water" | "sky" | "fx" | "creature" | "prop" | "part";
  region?: string;
  /** the people whose building this is (bugis, toraja, minang...): a tale that declares a culture may only stand its own */
  culture?: string;
  /** architecture brief (Paket 2): the real building's height and the features that must show, each a named part */
  brief?: { real_h: number; features: string[]; source?: string };
  /** native size in metres [w, h, d] (bounding box after build, +-25 %) */
  size_m: V3;
  /** render budget: triangles + draw calls of ONE instance */
  budget: { tris: number; draws: number };
  mats: Record<string, string>;
  parts: Part[];
  note?: string;
  /** a tale-owned piece (tale.json world.pieces): its real height in metres (scale) */
  real_h?: number;
  /** a tale-owned piece that may stand only on the horizon (far) or in the sky (sky) */
  stand?: "far" | "sky";
  /** behaviour tags the engine reads instead of recipe ids ("fire": a flame / smoke source) */
  tags?: string[];
  /** set by registerTaleWorld: the tale that owns this piece (tales may not use each other's pieces) */
  _owner?: string;
};
export type RecipeDoc = { recipes: Record<string, Recipe>; thickness_m: number; curve_seg: number; brief_legacy?: string[]; fingerprint?: { bands: number; similar_max: number; kinds: string[] } };
export const RECIPES = recipesJson as unknown as RecipeDoc;
export const RECIPE_OPS = ["box", "card", "stack", "cyl", "dome", "prism", "repeat", "use", "deck", "stairs", "layers", "vfold"] as const;
const DEG = Math.PI / 180;

// ---------------------------------------------------------------- colours by reference
export function palPath(path: string): unknown {
  let cur: unknown = PAL;
  for (const k of path.split(".")) {
    const m = k.match(/^([a-z0-9_]+)(?:\[(\d+)\])?$/i);
    if (!m || cur === null || typeof cur !== "object") return undefined;
    cur = (cur as Record<string, unknown>)[m[1]];
    if (m[2] !== undefined) cur = Array.isArray(cur) ? cur[Number(m[2])] : undefined;
  }
  return cur;
}
export type RegionPal = Record<string, string>;
function colourOf(ref: string, region: RegionPal): string {
  if (ref.startsWith("pal:")) return palPath(ref.slice(4)) as string;
  if (ref.startsWith("region:")) return region[ref.slice(7)] ?? (palPath("paper.stock") as string);
  throw new Error(`[PAPER_RECIPE_SCHEMA] colour ref "${ref}"`);
}

// ---------------------------------------------------------------- 2D shapes
export function shapeOf(s: Shape2D, seed: number): THREE.Shape {
  const sh = new THREE.Shape();
  if ("poly" in s) {
    s.poly.forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    sh.closePath();
  } else if ("path" in s) {
    for (const c of s.path) {
      const [op, ...n] = c as [string, ...number[]];
      if (op === "M") sh.moveTo(n[0], n[1]);
      else if (op === "L") sh.lineTo(n[0], n[1]);
      else if (op === "Q") sh.quadraticCurveTo(n[0], n[1], n[2], n[3]);
      else if (op === "C") sh.bezierCurveTo(n[0], n[1], n[2], n[3], n[4], n[5]);
      else if (op === "Z") sh.closePath();
    }
  } else if ("ring" in s) {
    const { r, n, wobble = 0.1, k = 3 } = s.ring;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = r * (1 - wobble + wobble * Math.sin(a * k + seed));
      if (i) sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); else sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    sh.closePath();
  } else if ("puffs" in s) {
    // flat-bottomed cloud: n overlapping arcs along the top, deterministic radii
    const { w, h, n, jitter = 0 } = s.puffs;
    const R = rng(seed * 7 + 3);
    if (!jitter) {
      sh.moveTo(-w / 2, 0);
      for (let i = 0; i < n; i++) {
        const x0 = -w / 2 + (w * i) / n, x1 = -w / 2 + (w * (i + 1)) / n;
        const peak = h * (0.55 + 0.45 * Math.sin(((i + 0.5) / n) * Math.PI)) * (0.85 + 0.3 * R());
        sh.bezierCurveTo(x0, peak, x1, peak, x1, i === n - 1 ? 0 : peak * 0.35);
      }
    } else {
      // per-seed silhouette: lobe count, widths, heights and the tallest lobe's position all vary, so no two
      // clouds of one recipe read as the same sticker ([PAPER_CLOUD_CLONES])
      const k = Math.max(2, n + Math.round((R() - 0.5) * 2 * jitter * 2));
      const ws = Array.from({ length: k }, () => 1 + (R() - 0.5) * 1.4 * jitter);
      const sum = ws.reduce((a, b) => a + b, 0);
      const crest = 0.2 + 0.6 * R();
      let x = -w / 2;
      sh.moveTo(x, 0);
      ws.forEach((wi, i) => {
        const x1 = x + (w * wi) / sum, u = (i + 0.5) / k;
        const env = Math.exp(-((u - crest) ** 2) / 0.18);
        const peak = h * (0.4 + 0.6 * env) * (1 - 0.35 * jitter + 0.7 * jitter * R());
        sh.bezierCurveTo(x, peak, x1, peak, x1, i === k - 1 ? 0 : peak * (0.25 + 0.2 * R()));
        x = x1;
      });
    }
    sh.closePath();
  } else if ("leaf" in s) {
    const { len, w, bend = 0 } = s.leaf;
    sh.moveTo(0, 0);
    sh.quadraticCurveTo(w, len * 0.45, bend, len);
    sh.quadraticCurveTo(-w, len * 0.45, 0, 0);
  }
  return sh;
}

// ---------------------------------------------------------------- build
type Ctx = { kit: PaperKit; region: RegionPal; seed: number; mats: Record<string, string>; T: number; seg: number; depth: number; id: string; doc: RecipeDoc };
function material(ctx: Ctx, role: string): { color?: string; print?: THREE.Material } {
  const ref = ctx.mats[role];
  if (ref.startsWith("print:")) return { print: printFace(ctx.kit, ref.slice(6), { tile_m: 0.5 }) };
  return { color: colourOf(ref, ctx.region) };
}
function face(ctx: Ctx, role: string): THREE.Material {
  const m = material(ctx, role);
  return m.print ?? ctx.kit.face(m.color!);
}
function applyTf(o: THREE.Object3D, p: Tf) {
  if (p.at) o.position.set(...p.at);
  if (p.rot) o.rotation.set(p.rot[0] * DEG, p.rot[1] * DEG, p.rot[2] * DEG);
  if (typeof p.scale === "number") o.scale.setScalar(p.scale);
  else if (p.scale) o.scale.set(...p.scale);
}
function card(ctx: Ctx, shape: THREE.Shape, thick: number, role: string, edge?: string, seg?: number): THREE.Mesh {
  const m = material(ctx, role);
  const mesh = ctx.kit.extrude(shape, thick, m.color ?? (palPath("paper.stock") as string), { segments: seg ?? ctx.seg, ...(edge ? { edgeColor: colourOf(ctx.mats[edge], ctx.region) } : {}) });
  if (m.print) (mesh.material as THREE.Material[])[0] = m.print;
  return mesh;
}
function buildPart(ctx: Ctx, p: Part, seed: number): THREE.Object3D {
  const g = new THREE.Group();
  const T = ctx.T;
  switch (p.op) {
    case "box": {
      const f = face(ctx, p.mat);
      const m = new THREE.Mesh(new THREE.BoxGeometry(...p.size), f);
      m.position.y = p.size[1] / 2;
      g.add(m);
      break;
    }
    case "card": {
      const sh = shapeOf(p.shape, seed);
      const a = card(ctx, sh, p.thick ?? T, p.mat, p.edge, p.seg);
      if (p.flat) a.rotation.x = -Math.PI / 2;
      g.add(a);
      const n = p.cross === true ? 2 : typeof p.cross === "number" ? p.cross : 1;
      for (let i = 1; i < n; i++) { const b = a.clone(); b.rotation.y = (Math.PI * i) / n; g.add(b); }
      break;
    }
    case "stack": {
      for (let i = 0; i < p.layers; i++) {
        const k = 1 - i * p.shrink;
        const m = card(ctx, shapeOf(p.shape, seed + i * 0.37), p.thick ?? p.step, p.mats[i % p.mats.length], undefined, p.seg);
        m.rotation.x = -Math.PI / 2;
        m.scale.set(k, k, 1);
        m.position.y = (p.thick ?? p.step) / 2 + i * p.step;
        g.add(m);
      }
      break;
    }
    case "cyl": {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(p.r[0], p.r[1], p.h, p.seg ?? 12), face(ctx, p.mat));
      m.position.y = p.center ? 0 : p.h / 2;   // center: origin at mid-length (a beam / log / boom laid by rot)
      g.add(m);
      break;
    }
    case "dome": {
      const m = new THREE.Mesh(new THREE.SphereGeometry(p.r, p.seg ?? 14, Math.max(4, Math.round((p.seg ?? 14) / 2)), 0, Math.PI * 2, 0, Math.PI / 2), face(ctx, p.mat));
      m.scale.y = p.squash ?? 1;
      g.add(m);
      break;
    }
    case "prism": {
      // folded gable roof: two cards from the eaves (z = +-d/2, y = 0) up to the ridge (z = 0, y = h) along x;
      // skirt = overhang continuing the slope below the eave. Card local +y = (0, cos t, sin t), so the slope
      // direction (0, h, -s d/2) gives t = atan2(-s d/2, h).
      const half = p.d / 2, L = Math.hypot(half, p.h), sk = p.skirt ?? 0;
      for (const s of [-1, 1]) {
        const m = card(ctx, shapeOf({ poly: [[-p.w / 2, 0], [p.w / 2, 0], [p.w / 2, L + sk], [-p.w / 2, L + sk]] }, seed), T, p.mat);
        const th = Math.atan2(-s * half, p.h);
        m.rotation.x = th;
        m.position.set(0, -sk * (p.h / L), s * (half + sk * (half / L)));
        g.add(m);
      }
      break;
    }
    case "repeat": {
      const R = rng(Math.floor(seed * 1000) + 17);
      for (let i = 0; i < p.n; i++) {
        const t = p.n === 1 ? 0.5 : i / (p.n - 1);
        const j = (R() - 0.5) * 2 * (p.jitter ?? 0);
        const c = buildPart(ctx, p.part, seed + i * 1.618);
        if (p.along === "ring") {
          const a = (i / p.n) * Math.PI * 2 + j;
          c.position.set(Math.cos(a) * (p.radius ?? 1), 0, Math.sin(a) * (p.radius ?? 1));
          if (p.yaw !== false) c.rotation.y = -a;
        } else {
          const v = (t - 0.5) * (p.span ?? 1) + j * ((p.span ?? 1) / Math.max(1, p.n));
          c.position[p.along] = v;
          if (p.yaw) c.rotation.y = (R() - 0.5) * 0.6;
        }
        g.add(c);
      }
      break;
    }
    case "use": {
      g.add(buildRecipe(ctx.kit, p.recipe, { seed: seed + 11, region: ctx.region, depth: ctx.depth + 1 }, ctx.doc));
      break;
    }
    case "deck": {
      const [nx, nz] = p.posts ?? [3, 2], pr = p.post_r ?? Math.min(p.w, p.d) * 0.035, sl = p.slab ?? Math.max(T * 3, 0.12);
      const pf = face(ctx, p.post_mat ?? p.mat);
      for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) {
        const x = nx === 1 ? 0 : (i / (nx - 1) - 0.5) * (p.w - pr * 4), z = nz === 1 ? 0 : (k / (nz - 1) - 0.5) * (p.d - pr * 4);
        const m = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr * 1.1, p.h, 6), pf);
        m.position.set(x, p.h / 2, z);
        g.add(m);
      }
      const slab = new THREE.Mesh(new THREE.BoxGeometry(p.w, sl, p.d), face(ctx, p.mat));
      slab.position.y = p.h + sl / 2;
      g.add(slab);
      break;
    }
    case "stairs": {
      const n = Math.max(1, Math.round(p.steps)), tr = p.run / n, ri = p.rise / n, f = face(ctx, p.mat);
      for (let i = 0; i < n; i++) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(p.w, Math.max(T * 2, ri * 0.25), tr * 1.05), f);
        m.position.set(0, (i + 1) * ri, (i + 0.5) * tr);
        g.add(m);
      }
      const L = Math.hypot(p.rise, p.run), sf = face(ctx, p.stringer_mat ?? p.mat);
      for (const s of [-1, 1]) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(T * 3, Math.max(0.08, ri * 0.6), L), sf);
        m.rotation.x = -Math.atan2(p.rise, p.run);
        m.position.set(s * (p.w / 2), p.rise / 2, p.run / 2);
        g.add(m);
      }
      break;
    }
    case "layers": {
      for (let i = 0; i < p.n; i++) {
        const k = Math.pow(p.grow ?? 1, i);
        const m = card(ctx, shapeOf(p.shape, seed + i * 0.53), p.thick ?? T, p.mats[i % p.mats.length]);
        m.scale.set(k, k, 1);
        m.position.set(0, i * (p.dy ?? 0), -i * p.dz);
        g.add(m);
      }
      break;
    }
    case "vfold": {
      const half = p.angle * DEG / 2;
      for (const s of [-1, 1]) {
        const m = card(ctx, shapeOf({ poly: [[0, 0], [p.w / 2, 0], [p.w / 2, p.h], [0, p.h]] }, seed), T, s < 0 ? p.mat : (p.mat_b ?? p.mat));
        m.scale.x = s;
        m.rotation.y = s * (Math.PI / 2 - half);
        g.add(m);
      }
      break;
    }
  }
  const outer = new THREE.Group();
  outer.add(g);
  applyTf(outer, p);
  return outer;
}
/** Build recipe `id` as a paper model, origin at its base centre, native metres. Every mesh casts + receives
 * shadows and is named "<id>:<n>" (frame probes / budgets read the names). */
export function buildRecipe(kit: PaperKit, id: string, opts: { seed?: number; region?: RegionPal; depth?: number; bake?: boolean } = {}, doc: RecipeDoc = RECIPES): THREE.Group {
  const r = doc.recipes[id];
  if (!r) throw new Error(`[PAPER_RECIPE_SCHEMA] unknown recipe "${id}"`);
  if ((opts.depth ?? 0) > 4) throw new Error(`[PAPER_RECIPE_SCHEMA] recipe "${id}": use-nesting deeper than 4 (cycle?)`);
  const ctx: Ctx = { kit, region: opts.region ?? {}, seed: opts.seed ?? 1, mats: r.mats, T: doc.thickness_m, seg: doc.curve_seg ?? 8, depth: opts.depth ?? 0, id, doc };
  const g = new THREE.Group();
  g.name = `recipe:${id}`;
  r.parts.forEach((p, i) => g.add(buildPart(ctx, p, (opts.seed ?? 1) + i * 0.731)));
  let n = 0;
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = o.receiveShadow = true; if (!o.name) o.name = `${id}:${n++}`; } });
  // nested recipes are baked once, by the outermost build
  return opts.bake === false || (opts.depth ?? 0) > 0 ? g : bakeByMaterial(g, id);
}

/** Static batching: every triangle of the model goes into ONE mesh per material (multi-material extrusions are
 * split by group first). A recipe is static, so the render pays one draw per paper colour instead of one per part
 * (MASTER_PLAN R4: the frame cost of a dense diorama). Geometry and look are unchanged. */
export function bakeByMaterial(g: THREE.Group, id: string): THREE.Group {
  g.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(g.matrixWorld).invert();
  const buckets = new Map<THREE.Material, THREE.BufferGeometry[]>();
  let parts = 0;
  g.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    parts++;
    const rel = new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld);
    const base = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(rel);
    for (const name of Object.keys(base.attributes)) if (!["position", "normal", "uv"].includes(name)) base.deleteAttribute(name);
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const groups = base.groups.length ? base.groups : [{ start: 0, count: base.getAttribute("position").count, materialIndex: 0 }];
    for (const gr of groups) {
      // a single-material mesh keeps its geometry's groups (a box has 6, a cylinder 3): they all use that material
      const mat = Array.isArray(m.material) ? mats[gr.materialIndex ?? 0] : m.material;
      if (!mat) throw new Error(`[PAPER_RECIPE_MATERIAL_LOST] ${id}: group material ${gr.materialIndex} missing on ${m.name}`);
      const part = new THREE.BufferGeometry();
      for (const name of ["position", "normal", "uv"]) {
        const a = base.getAttribute(name) as THREE.BufferAttribute;
        part.setAttribute(name, new THREE.BufferAttribute((a.array as Float32Array).slice(gr.start * a.itemSize, (gr.start + gr.count) * a.itemSize), a.itemSize));
      }
      buckets.set(mat, [...(buckets.get(mat) ?? []), part]);
    }
  });
  const out = new THREE.Group();
  out.name = g.name;
  // the authored part count survives the bake (asset-richness gates count parts, not draw buckets = colours)
  out.userData = { ...g.userData, baked: true, paperParts: parts };
  let i = 0;
  for (const [mat, geos] of buckets) {
    const merged = mergeGeometries(geos, false);
    geos.forEach((x) => x.dispose());
    const mesh = new THREE.Mesh(merged!, mat);
    mesh.name = `${id}:baked${i++}`;
    mesh.castShadow = mesh.receiveShadow = true;
    out.add(mesh);
  }
  return out;
}

/** triangles + draw calls of one built instance (the render budget unit) */
export function recipeCost(root: THREE.Object3D): { tris: number; draws: number } {
  let tris = 0, draws = 0;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh) return;
    const g = m.geometry;
    const n = g.index ? g.index.count / 3 : g.getAttribute("position").count / 3;
    tris += n;
    draws += Array.isArray(m.material) ? Math.max(1, g.groups.length || m.material.length) : 1;
  });
  return { tris: Math.round(tris), draws };
}

// ---------------------------------------------------------------- schema
export type RecipeIssue = { code: "PAPER_RECIPE_SCHEMA" | "PAPER_RECIPE_BRIEF_MISSING" | "PAPER_RECIPE_FEATURE_MISSING"; recipe: string; msg: string };
const isNum = (x: unknown) => typeof x === "number" && Number.isFinite(x);
const isV3 = (x: unknown) => Array.isArray(x) && x.length === 3 && x.every(isNum);
function shapeIssue(s: unknown): string | null {
  if (!s || typeof s !== "object") return "shape missing";
  const o = s as Record<string, unknown>;
  if ("poly" in o) return Array.isArray(o.poly) && o.poly.length >= 3 && (o.poly as unknown[]).every((p) => Array.isArray(p) && p.length === 2 && p.every(isNum)) ? null : "poly needs >= 3 [x,y]";
  if ("path" in o) return Array.isArray(o.path) && (o.path as unknown[][]).every((c) => Array.isArray(c) && ["M", "L", "Q", "C", "Z"].includes(c[0] as string) && c.slice(1).every(isNum) && c.length - 1 === { M: 2, L: 2, Q: 4, C: 6, Z: 0 }[c[0] as "M"]) ? null : "path commands M/L x y, Q cx cy x y, C 6 numbers, Z";
  if ("ring" in o) { const r = o.ring as Record<string, unknown>; return r && isNum(r.r) && isNum(r.n) && (r.n as number) >= 3 ? null : "ring {r, n >= 3}"; }
  if ("puffs" in o) { const r = o.puffs as Record<string, unknown>; return r && isNum(r.w) && isNum(r.h) && isNum(r.n) ? null : "puffs {w, h, n}"; }
  if ("leaf" in o) { const r = o.leaf as Record<string, unknown>; return r && isNum(r.len) && isNum(r.w) ? null : "leaf {len, w}"; }
  return "unknown shape (poly | path | ring | puffs | leaf)";
}
export function validateRecipes(doc: RecipeDoc, motifs: Record<string, unknown> = MOTIFS.motifs): RecipeIssue[] {
  const out: RecipeIssue[] = [];
  if (!isNum(doc.curve_seg) || doc.curve_seg < 2) out.push({ code: "PAPER_RECIPE_SCHEMA", recipe: "(doc)", msg: "curve_seg must be >= 2" });
  if (!isNum(doc.thickness_m) || doc.thickness_m <= 0) out.push({ code: "PAPER_RECIPE_SCHEMA", recipe: "(doc)", msg: "thickness_m must be > 0" });
  const ids = new Set(Object.keys(doc.recipes ?? {}));
  for (const [id, r] of Object.entries(doc.recipes ?? {})) {
    const bad = (msg: string) => out.push({ code: "PAPER_RECIPE_SCHEMA", recipe: id, msg });
    if (!/^[a-z0-9_]+$/.test(id)) bad("id must be snake_case");
    if (!["architecture", "vehicle", "flora", "rock", "water", "sky", "fx", "creature", "prop", "part"].includes(r.kind)) bad(`kind "${r.kind}"`);
    if (!isV3(r.size_m) || r.size_m.some((v) => v <= 0)) bad("size_m must be [w,h,d] > 0");
    if (!r.budget || !isNum(r.budget.tris) || !isNum(r.budget.draws)) bad("budget {tris, draws}");
    for (const [role, ref] of Object.entries(r.mats ?? {})) {
      if (typeof ref !== "string") { bad(`mat ${role} not a string`); continue; }
      if (ref.startsWith("pal:")) { const v = palPath(ref.slice(4)); if (typeof v !== "string" || !/^#[0-9a-f]{6}$/i.test(v)) bad(`mat ${role}: "${ref}" is not a palette colour`); }
      else if (ref.startsWith("print:")) { if (!(ref.slice(6) in motifs)) bad(`mat ${role}: motif "${ref.slice(6)}" not in config/paper_motifs.json`); }
      else if (!ref.startsWith("region:")) bad(`mat ${role}: "${ref}" must be pal:<path> | region:<key> | print:<motif> (no colour literal)`);
    }
    const walk = (p: Part, where: string) => {
      if (!p || !RECIPE_OPS.includes(p.op as never)) { bad(`${where}: op "${(p as { op?: string })?.op}" (${RECIPE_OPS.join(" | ")})`); return; }
      for (const k of ["at", "rot"] as const) if (p[k] !== undefined && !isV3(p[k])) bad(`${where}: ${k} must be [x,y,z]`);
      const role = (m: string | undefined) => { if (!m || !(m in (r.mats ?? {}))) bad(`${where}: material role "${m}" not in mats`); };
      if (p.op === "box") { if (!isV3(p.size)) bad(`${where}: box size [w,h,d]`); role(p.mat); }
      if (p.op === "card") { const e = shapeIssue(p.shape); if (e) bad(`${where}: ${e}`); role(p.mat); if (p.edge) role(p.edge); }
      if (p.op === "stack") { const e = shapeIssue(p.shape); if (e) bad(`${where}: ${e}`); if (!isNum(p.layers) || !isNum(p.step) || !isNum(p.shrink)) bad(`${where}: stack layers/step/shrink`); (p.mats ?? []).forEach(role); if (!p.mats?.length) bad(`${where}: stack mats`); }
      if (p.op === "cyl") { if (!Array.isArray(p.r) || !p.r.every(isNum) || !isNum(p.h)) bad(`${where}: cyl r [top,bottom], h`); role(p.mat); }
      if (p.op === "dome") { if (!isNum(p.r)) bad(`${where}: dome r`); role(p.mat); }
      if (p.op === "prism") { if (![p.w, p.h, p.d].every(isNum)) bad(`${where}: prism w h d`); role(p.mat); }
      if (p.op === "repeat") { if (!isNum(p.n) || p.n < 1) bad(`${where}: repeat n >= 1`); if (!["x", "z", "ring"].includes(p.along)) bad(`${where}: along x | z | ring`); walk(p.part, `${where}.part`); }
      if (p.op === "use") { if (!ids.has(p.recipe)) bad(`${where}: use "${p.recipe}" is not a recipe`); if (p.recipe === id) bad(`${where}: uses itself`); else if (doc.recipes[p.recipe]?._owner && doc.recipes[p.recipe]._owner !== r._owner) bad(`${where}: uses "${p.recipe}", a piece of tale ${doc.recipes[p.recipe]._owner} — FIX: build this tale's own`); }
      if (p.op === "deck") { if (![p.w, p.d, p.h].every(isNum) || p.w <= 0 || p.d <= 0 || p.h < 0) bad(`${where}: deck w d h`); role(p.mat); if (p.post_mat) role(p.post_mat); }
      if (p.op === "stairs") { if (![p.w, p.rise, p.run, p.steps].every(isNum) || p.steps < 1) bad(`${where}: stairs w rise run steps>=1`); role(p.mat); if (p.stringer_mat) role(p.stringer_mat); }
      if (p.op === "layers") { const e = shapeIssue(p.shape); if (e) bad(`${where}: ${e}`); if (!isNum(p.n) || p.n < 1 || !isNum(p.dz)) bad(`${where}: layers n>=1 dz`); (p.mats ?? []).forEach(role); if (!p.mats?.length) bad(`${where}: layers mats`); }
      if (p.op === "vfold") { if (![p.w, p.h, p.angle].every(isNum) || p.angle <= 0 || p.angle >= 180) bad(`${where}: vfold w h angle (0..180)`); role(p.mat); if (p.mat_b) role(p.mat_b); }
    };
    if (!Array.isArray(r.parts) || !r.parts.length) bad("parts must be a non-empty list");
    else r.parts.forEach((p, i) => walk(p, `parts[${i}]`));
    // a new building is made from a brief: its real height + the features that make it THAT building, each a named part
    if (r.kind === "architecture" && !r.brief && !(doc.brief_legacy ?? []).includes(id)) out.push({ code: "PAPER_RECIPE_BRIEF_MISSING", recipe: id, msg: "an architecture recipe without a brief — FIX: brief {real_h, features[], source}: research the real building first (PAPER_PRODUCTION.md 'building brief')" });
    if (r.brief) {
      const names = new Set<string>();
      const collect = (p: Part) => { if (p.name) names.add(p.name); if (p.op === "repeat") collect(p.part); if (p.op === "use") for (const q of doc.recipes[p.recipe]?.parts ?? []) collect(q); };
      (r.parts ?? []).forEach(collect);
      if (!isNum(r.brief.real_h) || r.brief.real_h <= 0) bad("brief.real_h must be the real building's height in metres");
      for (const f of r.brief.features ?? []) if (!names.has(f)) out.push({ code: "PAPER_RECIPE_FEATURE_MISSING", recipe: id, msg: `brief feature "${f}" is no named part — FIX: build it and name the part ("name": "${f}"), or the recipe is not that building` });
      if (!(r.brief.features ?? []).length) bad("brief.features: name the parts that make it this building");
    }
  }
  return out;
}

/** Many copies of one recipe as instanced meshes (one InstancedMesh per paper colour of the baked model): a dense
 * diorama (hundreds of houses / trees) costs one draw per colour per recipe, not one per copy. set(i, matrix) places
 * copy i in the parent's space; the group carries the recipe id for probes. */
export function instanceRecipe(kit: PaperKit, id: string, count: number, opts: { seed?: number; region?: RegionPal; capacity?: number } = {}): { root: THREE.Group; set: (i: number, m: THREE.Matrix4) => void; commit: () => void; size: THREE.Vector3; capacity: number; setCount: (n: number) => void } {
  const baked = buildRecipe(kit, id, { seed: opts.seed ?? 1, region: opts.region });
  const size = new THREE.Box3().setFromObject(baked).getSize(new THREE.Vector3());
  const root = new THREE.Group();
  root.name = `instances:${id}`;
  const ims: THREE.InstancedMesh[] = [];
  baked.children.forEach((c) => {
    const m = c as THREE.Mesh;
    const im = new THREE.InstancedMesh(m.geometry, m.material, Math.max(1, count, opts.capacity ?? 0));
    im.count = count;
    im.castShadow = im.receiveShadow = true;
    im.name = `${id}:inst`;
    ims.push(im);
    root.add(im);
  });
  // capacity: a streamed pool (paperWorldChunks) refills the first n instances every frame
  const capacity = Math.max(1, count, opts.capacity ?? 0);
  return {
    root, size, capacity,
    setCount: (n) => { for (const im of ims) { im.count = Math.min(n, capacity); im.visible = n > 0; } },
    set: (i, mx) => { for (const im of ims) im.setMatrixAt(i, mx); },
    commit: () => { for (const im of ims) { im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); im.computeBoundingBox(); } },
  };
}
