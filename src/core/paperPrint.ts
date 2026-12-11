// Paper-world PRINT engine (MASTER_PLAN §3 / phase 3): procedural, seamless, deterministic motif tiles. The engine
// knows only generic PRIMITIVES (ovals, bands, rosettes, cloud contours, lozenges, tumpal, stripes, spirals, checker,
// waves, concentric, dots, zigzag) and PRINT EFFECTS (wax crackle, ikat feathering, ink edge, misregistration, grain);
// every Nusantara motif is DATA in config/paper_motifs.json (layers of primitives + params + a palette from the Style
// Pack, palette.print.<name>). A new motif = a JSON entry, no code. Gate: scripts/qa_paper_print.mjs (seams, determinism,
// coverage, detail, schema).
// Every primitive is periodic on the unit tile (integer cell counts / frequencies), so the tile wraps without a seam.
// Pixel math only (ImageData), no Math.random: the same tile renders the same on every shard.
import * as THREE from "three";
import motifsJson from "../../config/paper_motifs.json";
import { PAL } from "./paperStylePack";
import type { PaperKit } from "./paperWorld";
import { isHeadlessPaperGeom } from "./paperHeadless";

export type GenId = "ovals4" | "bands" | "rosette" | "cloud" | "lozenge" | "tumpal" | "stripes" | "spiral" | "checker" | "waves" | "concentric" | "dots" | "zigzag";
type P = Record<string, number | number[] | number[][] | string | boolean>;
/** one layer: a primitive; its sub-shapes k = 0, 1, 2 ... paint palette entries roles[k]; -1 = not this layer */
export type PrintLayer = { gen: GenId; roles: number[]; p?: P; offset?: [number, number] };
export type PrintEffects = { wax_crackle?: number; crackle_cells?: number; ikat_feather?: number; ikat_rows?: number; ink_edge?: number; grain?: number };
export type MotifDef = { region: string; tech: string; name?: string; palette: string; layers: PrintLayer[]; effects?: PrintEffects; /** two-colour by tradition (poleng) */ min_colours?: number };
export type MotifDoc = { motifs: Record<string, MotifDef>; px_default: number };

export const MOTIFS = motifsJson as unknown as MotifDoc;
export const GENERATORS: GenId[] = ["ovals4", "bands", "rosette", "cloud", "lozenge", "tumpal", "stripes", "spiral", "checker", "waves", "concentric", "dots", "zigzag"];

const fract = (x: number) => x - Math.floor(x);
const TAU = Math.PI * 2;
const num = (p: P | undefined, k: string, d: number) => (typeof p?.[k] === "number" ? (p[k] as number) : d);
const arr = <T,>(p: P | undefined, k: string, d: T): T => (Array.isArray(p?.[k]) ? (p![k] as unknown as T) : d);
/** integer hash -> [0, 1) */
const hash2 = (x: number, y: number, s = 0) => { let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 2246822519); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const tri = (x: number) => Math.abs(fract(x) * 2 - 1);   // 0..1..0 triangle wave, period 1

/** primitive -> sub-shape index (0, 1, 2 ...) or -1 at (u, v) in the unit tile; `below` = the role painted so far */
function gen(id: GenId, u: number, v: number, p: P | undefined, below: number): number {
  switch (id) {
    case "ovals4": {   // kawung: four ovals pointing at the cell centre, a dot at the centre and the corners
      const n = num(p, "n", 2), rx = num(p, "rx", 0.11), ry = num(p, "ry", 0.2), core = num(p, "core", 0.55), dot = num(p, "dot", 0.065);
      const cu = fract(u * n), cv = fract(v * n);
      if (Math.hypot(cu - 0.5, cv - 0.5) < dot) return 2;
      if (Math.hypot(Math.min(cu, 1 - cu), Math.min(cv, 1 - cv)) < dot) return 2;
      for (const [ox, oy, ax] of [[0.5, 0.25, 0], [0.5, 0.75, 0], [0.25, 0.5, 1], [0.75, 0.5, 1]] as const) {
        const dx = cu - ox, dy = cv - oy;
        const [a, b] = ax ? [dx / ry, dy / rx] : [dx / rx, dy / ry];
        const d = a * a + b * b;
        if (d < core) return 1;
        if (d < 1) return 0;
      }
      return -1;
    }
    case "bands": {    // parang / lereng: diagonal bands with a wavy edge, an edge line and an optional dot row between
      const n = num(p, "n", 2), w = num(p, "width", 0.42), e = num(p, "edge", 0.08), amp = num(p, "wave_amp", 0.08), wn = num(p, "wave_n", 3), dir = num(p, "dir", 1);
      const d = fract((u + dir * v) * n + amp * Math.sin(TAU * wn * (u - dir * v)));
      if (d < w) return 0;
      if (d < w + e) return 1;
      const dots = num(p, "dots", 0);
      if (dots > 0) { const m = fract((u - dir * v) * dots); if (d > w + e + 0.18 && d < w + e + 0.32 && Math.abs(m - 0.5) < 0.12) return 1; }
      return -1;
    }
    case "rosette": {  // truntum / ceplok: n-petal stars on a lattice, alternate rows offset
      const n = num(p, "n", 3), k = num(p, "petals", 8), r0 = num(p, "r0", 0.17), r1 = num(p, "r1", 0.09), core = num(p, "core", 0.05), off = num(p, "offset_rows", 1);
      const row = Math.floor(v * n);
      const gx = fract(u * n + (off ? (row % 2) * 0.5 : 0)) - 0.5, gy = fract(v * n) - 0.5;
      const rr = Math.hypot(gx, gy), a = Math.atan2(gy, gx);
      if (rr < core) return 1;
      if (rr < r0 + r1 * Math.cos(a * k)) return 0;
      const ring = num(p, "ring", 0);
      if (ring > 0 && Math.abs(rr - ring) < 0.02) return 1;
      return -1;
    }
    case "cloud": {    // mega mendung: distance to a union of circles, banded light -> dark toward the inside
      const lobes = arr<number[][]>(p, "lobes", [[0.3, 0.45, 0.2], [0.55, 0.38, 0.22], [0.75, 0.5, 0.16], [0.45, 0.62, 0.15]]);
      const stripe = num(p, "stripe", 0.035), levels = num(p, "levels", 4), outline = num(p, "outline", 0.06);
      let dm = 9;
      for (const [x, y, r] of lobes) dm = Math.min(dm, Math.hypot(fract(u - x + 0.5) - 0.5, fract(v - y + 0.5) - 0.5) - r);
      if (dm > outline) return -1;
      return Math.min(levels - 1, Math.floor(Math.max(0, -dm) / stripe));
    }
    case "lozenge": {  // songket / ikat: nested diamonds on a grid
      const nx = num(p, "nx", 3), ny = num(p, "ny", 2), rings = num(p, "rings", 3), w = num(p, "ring_w", 0.5), core = num(p, "core", 0.12);
      const cx = fract(u * nx) - 0.5, cy = fract(v * ny) - 0.5;
      const d = (Math.abs(cx) + Math.abs(cy)) * 2;    // 0 centre .. 1 diamond edge .. 2 corner
      if (d < core) return 1;
      if (d > 1) return num(p, "fill_corners", 0) ? 2 : -1;
      const ring = fract(d * rings);
      return ring < w ? 0 : -1;
    }
    case "tumpal": {   // pucuk rebung: a row of tall triangles (bamboo shoots) in a border band
      const n = num(p, "n", 6), v0 = num(p, "v0", 0), h = num(p, "height", 0.3), inner = num(p, "inner", 0.55);
      const y = fract(v - v0);
      if (y > h) return -1;
      const t = 1 - y / h, x = Math.abs(fract(u * n) - 0.5) * 2;
      if (x < t * inner) return 1;
      return x < t ? 0 : -1;
    }
    case "stripes": {  // ulos / lipa / tapis: a stripe sequence [w, k, w, k ...] across u or v; cross mode for plaid
      const seq = arr<number[]>(p, "seq", [0.2, 0, 0.3, -1, 0.1, 1, 0.4, -1]);
      const along = p?.axis === "u" ? u : v, reps = num(p, "reps", 1);
      let tot = 0; for (let i = 0; i < seq.length; i += 2) tot += seq[i];
      let x = fract(along * reps) * tot, k = -1;
      for (let i = 0; i < seq.length; i += 2) { if (x < seq[i]) { k = seq[i + 1]; break; } x -= seq[i]; }
      const cross = num(p, "cross", -1);
      if (k >= 0 && cross >= 0 && below > 0) return cross;
      return k;
    }
    case "spiral": {   // dayak / asmat / kaluak paku: a hooked spiral band in each cell
      const n = num(p, "n", 3), turns = num(p, "turns", 2.5), w = num(p, "width", 0.45), rmax = num(p, "rmax", 0.44), off = num(p, "offset_rows", 1);
      const row = Math.floor(v * n), su = u * n + (off ? (row % 2) * 0.5 : 0);
      const gx = fract(su) - 0.5, gy = fract(v * n) - 0.5;
      const rr = Math.hypot(gx, gy);
      if (rr > rmax) return -1;
      if (rr < num(p, "core", 0.04)) return 1;
      // mirror alternate cells: the column index of the SHIFTED lattice (else half a spiral flips mid-cell); n even
      // keeps the alternation periodic on the tile
      const flip = num(p, "mirror", 0) && (((Math.floor(su) + row) % 2) + 2) % 2 ? -1 : 1;
      const s = fract((rr / rmax) * turns - (flip * Math.atan2(gy, gx)) / TAU);
      return s < w ? 0 : -1;
    }
    case "checker": {  // poleng: black / white squares (rwa bhineda)
      const n = num(p, "n", 4);
      return (Math.floor(u * n) + Math.floor(v * n)) % 2 ? 0 : -1;
    }
    case "waves": {    // sasirangan: wavy stripes
      const n = num(p, "n", 6), amp = num(p, "amp", 0.25), f = num(p, "freq", 2), w = num(p, "width", 0.35);
      const d = fract(v * n + amp * Math.sin(TAU * f * u));
      if (d < w) return 0;
      return d < w + num(p, "edge", 0) ? 1 : -1;
    }
    case "concentric": { // toraja pa'barre allo (sun) / pa'tedong: concentric rings or squares + rays in a cell
      const n = num(p, "n", 2), rings = num(p, "rings", 4), w = num(p, "ring_w", 0.5), rays = num(p, "rays", 0), sq = p?.shape === "square";
      const gx = fract(u * n) - 0.5, gy = fract(v * n) - 0.5;
      const rr = (sq ? Math.max(Math.abs(gx), Math.abs(gy)) : Math.hypot(gx, gy)) * 2;
      if (rr > 1) { if (rays > 0) { const a = Math.atan2(gy, gx); return fract((a / TAU) * rays) < 0.5 ? 1 : -1; } return -1; }
      return fract(rr * rings) < w ? 0 : -1;
    }
    case "dots": {     // isen-isen: dot fill (cecek), alternate rows offset, seeded jitter that still tiles
      const n = num(p, "n", 12), r = num(p, "r", 0.18), j = num(p, "jitter", 0.1), off = num(p, "offset_rows", 1);
      const row = Math.floor(v * n), col = Math.floor(u * n + (off ? (row % 2) * 0.5 : 0));
      const wc = ((col % n) + n) % n, wr = ((row % n) + n) % n;   // wrapped lattice ids: the jitter repeats with the tile
      const jx = (hash2(wc, wr, 7) - 0.5) * j, jy = (hash2(wc, wr, 11) - 0.5) * j;
      const gx = fract(u * n + (off ? (row % 2) * 0.5 : 0)) - 0.5 - jx, gy = fract(v * n) - 0.5 - jy;
      return Math.hypot(gx, gy) < r ? 0 : -1;
    }
    case "zigzag": {   // tifa / chevron bands
      const n = num(p, "n", 4), amp = num(p, "amp", 0.5), teeth = num(p, "teeth", 6), w = num(p, "width", 0.3);
      const d = fract(v * n + amp * tri(u * teeth));
      if (d < w) return 0;
      return d < w + num(p, "edge", 0) ? 1 : -1;
    }
  }
}

/** periodic Worley F2 - F1 on an f x f grid (wraps): small near cell borders -> batik wax cracks */
function crackle(u: number, v: number, f: number, seed: number): number {
  const x = u * f, y = v * f, ix = Math.floor(x), iy = Math.floor(y);
  let d1 = 9, d2 = 9;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const cx = ix + i, cy = iy + j, wx = ((cx % f) + f) % f, wy = ((cy % f) + f) % f;
    const px = cx + hash2(wx, wy, seed), py = cy + hash2(wx, wy, seed + 1);
    const d = Math.hypot(px - x, py - y);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return d2 - d1;
}

/** share of samples that change when the tile is evaluated one full period over (u + 1, v + 1): 0 = seamless.
 * Exact periodicity test ([PAPER_PRINT_SEAM]); pattern edges that fall on the tile border are legitimate. */
export function seamMismatch(def: MotifDef, S = 128): number {
  const a = roleMap(def, S), b = roleMap(def, S, [1, 0]), c = roleMap(def, S, [0, 1]);
  let d = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i] || a[i] !== c[i]) d++;
  return d / a.length;
}

/** what is PRINTED (palette roles, before grain / cracks): commonest role share, roles >= 3 %, share of samples whose
 * right / lower neighbour is another role (pattern edge density at S samples per tile side) */
export function roleStats(def: MotifDef, S = 192): { top: number; colours: number; edges: number } {
  const rm = roleMap(def, S), cnt = new Map<number, number>();
  let e = 0;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const k = rm[y * S + x];
    cnt.set(k, (cnt.get(k) ?? 0) + 1);
    if (rm[y * S + ((x + 1) % S)] !== k || rm[((y + 1) % S) * S + x] !== k) e++;
  }
  const shares = [...cnt.values()].map((c) => c / (S * S));
  return { top: Math.max(...shares), colours: shares.filter((x) => x >= 0.03).length, edges: e / (S * S) };
}

const hexRGB = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };

/** role index per sample on an (S x S) grid: layers painted in order over role 0 (background) */
function roleMap(def: MotifDef, S: number, shift: [number, number] = [0, 0]): Int8Array {
  const out = new Int8Array(S * S);
  const fe = def.effects?.ikat_feather ?? 0, rows = def.effects?.ikat_rows ?? 48;
  for (let y = 0; y < S; y++) {
    const v = (y + 0.5) / S + shift[1];
    // ikat: the warp threads were dyed in bundles, so each row's pattern slips sideways a little (feathered edges)
    const slip = fe ? (hash2(Math.floor(v * rows) % rows, 3, 5) - 0.5) * fe : 0;
    for (let x = 0; x < S; x++) {
      const u = (x + 0.5) / S + slip + shift[0];
      let role = 0;
      for (const L of def.layers) {
        const k = gen(L.gen, L.offset ? u + L.offset[0] : u, L.offset ? v + L.offset[1] : v, L.p, role);
        if (k >= 0 && k < L.roles.length) role = L.roles[k];
      }
      out[y * S + x] = role;
    }
  }
  return out;
}

/** RGBA pixels of a motif tile (px x px), 2x2 supersampled. colors: the palette (bg first, darkest last = ink). */
export function printPixels(def: MotifDef, colors: string[], px: number, seed = 1): Uint8ClampedArray {
  const S = px * 2, rm = roleMap(def, S), cols = colors.map(hexRGB), ink = cols[cols.length - 1];
  const fx = def.effects ?? {}, edge = fx.ink_edge ?? 0.35, wax = fx.wax_crackle ?? 0, grain = fx.grain ?? 0.04, cells = fx.crackle_cells ?? 9;
  const out = new Uint8ClampedArray(px * px * 4);
  const at = (x: number, y: number) => rm[(((y % S) + S) % S) * S + (((x % S) + S) % S)];
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
    let r = 0, g = 0, b = 0, edges = 0;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const sx = x * 2 + i, sy = y * 2 + j, k = at(sx, sy), c = cols[Math.min(k, cols.length - 1)];
      r += c[0]; g += c[1]; b += c[2];
      if (at(sx + 1, sy) !== k || at(sx, sy + 1) !== k) edges++;
    }
    r /= 4; g /= 4; b /= 4;
    // printed ink edge: where two colours meet the dye pools a little darker (reads as a drawn line)
    const e = (edges / 4) * edge;
    r += (ink[0] - r) * e; g += (ink[1] - g) * e; b += (ink[2] - b) * e;
    if (wax > 0) {   // wax crackle (remukan): thin dark veins where the dye crept into the cracked wax
      const cr = crackle((x + 0.5) / px, (y + 0.5) / px, cells, seed);
      if (cr < 0.035) { const a = wax * (1 - cr / 0.035); r += (ink[0] - r) * a; g += (ink[1] - g) * a; b += (ink[2] - b) * a; }
    }
    const n = 1 - grain * hash2(x, y, seed + 13);   // paper / dye unevenness (deterministic)
    const o = (y * px + x) * 4;
    out[o] = r * n; out[o + 1] = g * n; out[o + 2] = b * n; out[o + 3] = 255;
  }
  return out;
}

export function motifColors(id: string, override?: string[]): string[] {
  const def = MOTIFS.motifs[id];
  if (!def) throw new Error(`[PAPER_PRINT_SCHEMA] unknown motif "${id}"`);
  const pal = (PAL as unknown as { print: Record<string, string[]> }).print[def.palette];
  if (!pal) throw new Error(`[PAPER_PRINT_SCHEMA] motif "${id}": palette.print.${def.palette} missing in the Style Pack`);
  return override ?? pal;
}

const cache = new Map<string, THREE.CanvasTexture>();
/** A seamless printed tile as a texture (mipmapped). tile_m = metres per repeat (extrude UVs are in metres). */
export function printTexture(id: string, opts: { colors?: string[]; tile_m?: number; px?: number; seed?: number } = {}): THREE.CanvasTexture {
  const def = MOTIFS.motifs[id];
  const colors = motifColors(id, opts.colors), px = opts.px ?? MOTIFS.px_default, tile = opts.tile_m ?? 0.5, seed = opts.seed ?? 1;
  const key = `${id}|${colors.join(",")}|${px}|${tile}|${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = cv.height = px;
  if (!isHeadlessPaperGeom()) {
    const ctx = cv.getContext("2d")!;
    const img = ctx.createImageData(px, px);
    img.data.set(printPixels(def, colors, px, seed));
    ctx.putImageData(img, 0, 0);
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / tile, 1 / tile);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  // which motif this is (the tier gate reads the destination motif off a ray hit, src/core/paperTiers.ts)
  t.userData = { ...t.userData, motif: id };
  cache.set(key, t);
  return t;
}
/** paper face printed with a motif (keeps the kit's fibre bump so it still reads as paper) */
const faces = new WeakMap<PaperKit, Map<THREE.Texture, THREE.MeshStandardMaterial>>();
export function printFace(kit: PaperKit, id: string, opts: Parameters<typeof printTexture>[1] = {}): THREE.MeshStandardMaterial {
  // its OWN material per (kit, texture): kit.face() is a shared cache, so setting .map on it printed the last
  // motif on every printed face AND on every plain white card ([PAPER_PRINT_SHARED_MATERIAL], L-CLA-014)
  const tex = printTexture(id, opts);
  let byTex = faces.get(kit);
  if (!byTex) faces.set(kit, (byTex = new Map()));
  let m = byTex.get(tex);
  if (!m) {
    m = kit.face(PAL.paper.white).clone();
    m.map = tex;
    m.needsUpdate = true;
    byTex.set(tex, m);
  }
  return m;
}

export type PrintIssue = { code: "PAPER_PRINT_SCHEMA"; motif: string; msg: string };
/** [PAPER_PRINT_SCHEMA]: known generators, role indices inside the palette, palette present, layers non-empty */
export function validateMotifs(doc: MotifDoc, print: Record<string, string[]>): PrintIssue[] {
  const out: PrintIssue[] = [];
  for (const [id, d] of Object.entries(doc.motifs ?? {})) {
    const bad = (msg: string) => out.push({ code: "PAPER_PRINT_SCHEMA", motif: id, msg });
    const pal = print[d.palette];
    if (!pal) bad(`palette "${d.palette}" not in Style Pack palette.print`);
    if (!d.region || !d.tech) bad("region and tech are required (the anti-repetition + catalogue keys)");
    if (!Array.isArray(d.layers) || !d.layers.length) { bad("no layers"); continue; }
    d.layers.forEach((L, i) => {
      if (!GENERATORS.includes(L.gen)) bad(`layer ${i}: unknown generator "${L.gen}" (known: ${GENERATORS.join(", ")})`);
      if (!Array.isArray(L.roles) || !L.roles.length) bad(`layer ${i}: roles must list palette indices`);
      else if (pal && L.roles.some((r) => !Number.isInteger(r) || r < 0 || r >= pal.length)) bad(`layer ${i}: role outside palette (0..${pal.length - 1})`);
    });
  }
  return out;
}
