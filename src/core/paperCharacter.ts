// paperCharacter — the paper-world CAST engine (MASTER_PLAN phase 6, findings D1 D2 D3 D5 D7 D8 C8 C9). Generic code:
// every character, variant, face, proportion and action is DATA in config/paper_characters.json.
//
//   body plans   biped (people), quadruped (Si Kancil and friends), bird (Bangau): hinged extruded cards on named
//                joints ("joint:<name>"), root origin at the feet, facing +z (the paperPuppet / paperAnimal contract)
//   printed face a face ATLAS per variant (rows = expressions, cols = mouths) drawn from numbers (eyes with whites,
//                iris, glint, brows, nose / snout, cheeks, five mouth shapes, blink row) onto a flat card named "face"
//                inside the head group "head" (+z = the face normal: the probe's [PAPER_FACE_AWAY] / [PAPER_FACE_BLANK])
//   actions      joint keyframes per body plan, cosine eased, looped (row, point, wave, talk, cheer, walk, hop, flap...)
//   variants     proposeVariants(id): the engine PROPOSES N farthest-apart combinations of the character's axes;
//                the user picks one (selected.<id>); an unselected character cannot enter a scene ([PAPER_CAST_UNSELECTED])
//   preview      projectCharacterPolys(): a flat vector projection of the built rig (no WebGL) for the variant sheet
//
// validateCast() is the [PAPER_CHAR_SCHEMA] family of gates (run by scripts/qa_paper_character.mjs).
import * as THREE from "three";
import castJson from "../../config/paper_characters.json";
import { type PaperKit, circle, ellipse, polygon, roundRect } from "./paperWorld";
import { isHeadlessPaperGeom } from "./paperHeadless";
import { MOTIFS, motifColors, printFace, printPixels } from "./paperPrint";

// ---------------------------------------------------------------- data types
export type PlanId = "biped" | "quadruped" | "bird";
export type V3 = [number, number, number];
export type FaceStyle = {
  eye_x: number; eye_y: number; eye_rx: number; eye_ry: number; iris_r: number; lash: boolean; lid?: boolean;
  brow_w: number; brow_t: number; brow_y: number; nose: "dot" | "snout" | "none";
  mouth_y: number; mouth_w: number; cheek_r: number; cheek_y: number; freckles: boolean;
};
export type CharSpec = {
  height: number; colors: Record<string, string>; face: FaceStyle; motif: string | null; bottom_motif?: string | null;
  hair?: string; hat?: string; bottom_kind?: string; scarf?: boolean;
  ears?: string; wear?: string; spots?: boolean;
  neck?: string; crest?: boolean;
};
export type AxisOption = { id: string; label: string; patch: Record<string, unknown> };
export type CharDef = { plan: PlanId; role: string; /** the people it belongs to (minang, bugis...): its costume prints come from their family */ culture?: string; gender: "f" | "m"; name: string; brief: string; base: CharSpec; axes: Record<string, { weight: number; options: AxisOption[] }> };
export type ActionDef = { acting: boolean; loop_s: number; expression: string; mouth?: string; talking?: boolean; seated?: boolean; flying?: boolean; root_y?: number[]; keys: { t: number; j: Record<string, V3> }[] };
export type Expr = { brow_lift: number; brow_tilt: number; eye_open: number; iris_dy: number; smile: number };
export type MouthDef = { open: number; w: number; round: number };
export type FacePrint = {
  cell_px: number; max_atlas_px: number; expressions: Record<string, Expr>; mouths: Record<string, MouthDef>; talk_cycle: string[]; talk_hz: number;
  blink_period_s: number; blink_s: number; ink: string; eye_white: string; glint: string; tongue: string; teeth: string;
};
/** lip-sync + emotion from a words.json (see config "dialogue") */
export type DialogueDef = {
  word_lead_s: number; word_tail_s: number; min_word_s: number; syllable_s: number; closure: [number, number];
  vowel_mouth: Record<string, string>; rest_mouth: string; line_hold_s: number; fallback: string;
  emotion: Record<string, { expression: string; vowel_mouth?: Record<string, string> }>;
};
/** one aligned word of a voice track (the repo's voice/words.json) */
export type DialogueWord = { word: string; s: number; e: number; speaker?: string; emotion?: string; line?: number };
export type DialogueFace = { speaking: boolean; inLine: boolean; mouth: string; expression?: string; emotion?: string; unmapped?: string };
export type CastDoc = {
  version: number;
  proposal: { count: number; min_distance: number };
  selected: Record<string, string | null>;
  probe: { az_deg: number; el_deg: number; frame_h_share: number; fov: number; samples: number; fps: number };
  sheet: { gap_h: number; az_deg: number; el_deg: number; preview_w: number; preview_h: number; label_h: number };
  face_print: FacePrint;
  dialogue: DialogueDef;
  body_plans: Record<PlanId, Record<string, number | number[]>>;
  actions: Record<PlanId, Record<string, ActionDef>>;
  characters: Record<string, CharDef>;
};

const strip = <T,>(o: T): T => {
  if (Array.isArray(o)) return o.map(strip) as T;
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).filter(([k]) => k !== "_doc").map(([k, v]) => [k, strip(v)])) as T;
  return o;
};
export const CAST: CastDoc = strip(castJson as unknown as CastDoc);

/** Joints each body plan builds (structure, not style): actions may only name these. */
export const PLAN_JOINTS: Record<PlanId, string[]> = {
  biped: ["spine", "neck", "shoulder_l", "shoulder_r", "elbow_l", "elbow_r", "hip_l", "hip_r", "knee_l", "knee_r"],
  quadruped: ["neck", "head", "ear_l", "ear_r", "leg_fl", "leg_fr", "leg_bl", "leg_br", "tail"],
  bird: ["neck_0", "neck_1", "head", "wing_l", "wing_r", "wingtip_l", "wingtip_r", "leg_l", "leg_r", "tail"],
};
/** Style options each builder knows (an option outside these fails [PAPER_CHAR_SCHEMA]). */
export const PLAN_OPTIONS: Record<string, string[]> = {
  hair: ["bob", "braid", "ponytail", "short"], hat: ["pilot", "ikat", "kerudung", "peci", "none"], bottom_kind: ["pants", "sarong"],
  ears: ["long", "round"], wear: ["scarf", "vest", "blangkon", "none"], neck: ["long", "short"],
};
/** keys a variant patch may add beyond the base (optional features of a plan) */
const OPTIONAL_KEYS: Record<PlanId, string[]> = { biped: [], quadruped: ["spots"], bird: [] };
const OPTIONAL_FACE = ["lid"];

// ---------------------------------------------------------------- helpers
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
export function mergePatch<T>(base: T, patch: unknown): T {
  if (!isObj(patch)) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(patch)) out[k] = isObj(v) && isObj(out[k]) ? mergePatch(out[k], v) : v;
  return out as T;
}
function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}
const HEX = /^#[0-9a-f]{6}$/i;
function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16);
  const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((x) => Math.max(0, Math.min(255, Math.round(x * f))));
  return `#${c.map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
const num = (v: number | number[] | undefined, i = 0): number => (Array.isArray(v) ? v[i] : (v as number));

// ---------------------------------------------------------------- variants (the system PROPOSES, the user picks)
export type Variant = { id: string; char: string; letter: string; picks: Record<string, string>; labels: string[]; spec: CharSpec };

export function variantSpec(def: CharDef, picks: Record<string, string>): CharSpec {
  let spec = def.base;
  for (const [axis, optId] of Object.entries(picks)) {
    const opt = def.axes[axis]?.options.find((o) => o.id === optId);
    if (!opt) throw new Error(`[PAPER_CHAR_SCHEMA] ${axis}=${optId} is not an option`);
    spec = mergePatch(spec, opt.patch);
  }
  return spec;
}

/** weighted share of axes two pick sets differ in (0 = same, 1 = every axis differs) */
export function pickDistance(def: CharDef, a: Record<string, string>, b: Record<string, string>): number {
  let d = 0, w = 0;
  for (const [axis, ax] of Object.entries(def.axes)) { w += ax.weight; if (a[axis] !== b[axis]) d += ax.weight; }
  return w ? d / w : 0;
}

/** N variants: A = every axis at its first option (today's identity), then greedy farthest-point over all combinations
 * (ties broken by a hash of the character id, so the proposal is stable and any LLM gets the same three). */
export function proposeVariants(charId: string, doc: CastDoc = CAST): Variant[] {
  const def = doc.characters[charId];
  if (!def) throw new Error(`[PAPER_CHAR_SCHEMA] unknown character "${charId}"`);
  const axes = Object.keys(def.axes);
  let combos: Record<string, string>[] = [{}];
  for (const a of axes) combos = combos.flatMap((c) => def.axes[a].options.map((o) => ({ ...c, [a]: o.id })));
  const chosen: Record<string, string>[] = [combos[0]];
  const n = Math.min(doc.proposal.count, combos.length);
  while (chosen.length < n) {
    let best: Record<string, string> | null = null, bestD = -1, bestH = 0;
    for (const c of combos) {
      if (chosen.some((x) => pickDistance(def, x, c) === 0)) continue;
      const d = Math.min(...chosen.map((x) => pickDistance(def, x, c)));
      const h = hash32(`${charId}|${axes.map((a) => c[a]).join("|")}`);
      if (d > bestD + 1e-9 || (Math.abs(d - bestD) < 1e-9 && h < bestH)) { best = c; bestD = d; bestH = h; }
    }
    if (!best) break;
    chosen.push(best);
  }
  return chosen.map((picks, i) => {
    const letter = String.fromCharCode(65 + i);
    return {
      id: `${charId}-${letter}`, char: charId, letter, picks,
      labels: axes.map((a) => def.axes[a].options.find((o) => o.id === picks[a])!.label),
      spec: variantSpec(def, picks),
    };
  });
}

/** The variant a scene uses: the user's pick. Unselected = no entry into a scene (principle 6). */
export function selectedVariant(charId: string, doc: CastDoc = CAST): Variant {
  const sel = doc.selected[charId];
  if (!sel) throw new Error(`[PAPER_CAST_UNSELECTED] "${charId}" has no selected variant yet — FIX: the user picks one from the variant sheet (node scripts/paper_character_sheet.mjs), then config/paper_characters.json selected.${charId} = "<id>"`);
  const v = proposeVariants(charId, doc).find((x) => x.id === sel);
  if (!v) throw new Error(`[PAPER_CAST_SELECTED_UNKNOWN] selected.${charId} = "${sel}" is not one of the proposed variants`);
  return v;
}

// ---------------------------------------------------------------- printed face (atlas of vector parts)
export type Poly = { pts: [number, number][]; fill?: string; stroke?: string; width?: number; closed: boolean };
const ellPts = (cx: number, cy: number, rx: number, ry: number, n = 48, a0 = 0, a1 = Math.PI * 2): [number, number][] =>
  Array.from({ length: n }, (_, i) => { const a = a0 + ((a1 - a0) * i) / (n - (a1 - a0 >= Math.PI * 2 ? 0 : 1)); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry] as [number, number]; });

/** Every part of one face cell (unit square, y down, the head disc = the inscribed circle). Pure numbers -> polys. */
export function faceOps(spec: CharSpec, exprId: string, mouthId: string, fp: FacePrint = CAST.face_print): Poly[] {
  const f = spec.face, c = spec.colors, e = fp.expressions[exprId], m = fp.mouths[mouthId];
  const out: Poly[] = [];
  out.push({ pts: ellPts(0.5, 0.5, 0.5, 0.5, 96), fill: c.skin, closed: true });
  if (f.cheek_r > 0) for (const s of [-1, 1]) out.push({ pts: ellPts(0.5 + s * (f.eye_x + 0.07), f.cheek_y, f.cheek_r, f.cheek_r * 0.62), fill: c.cheek, closed: true });
  if (f.freckles) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) out.push({ pts: ellPts(0.5 + s * (f.eye_x + 0.03 + i * 0.035), f.cheek_y - 0.035 + (i % 2) * 0.025, 0.008, 0.008, 12), fill: c.brow, closed: true });
  const open = Math.max(0, Math.min(1.35, e.eye_open));
  for (const s of [-1, 1]) {
    const cx = 0.5 + s * f.eye_x, cy = f.eye_y, rx = f.eye_rx, ry = f.eye_ry * open;
    if (open < 0.15) {   // closed: a lid line curving down (a happy blink)
      out.push({ pts: ellPts(cx, cy - f.eye_ry * 0.25, rx, f.eye_ry * 0.45, 24, 0.15 * Math.PI, 0.85 * Math.PI), stroke: fp.ink, width: 0.02, closed: false });
      continue;
    }
    out.push({ pts: ellPts(cx, cy, rx, ry), fill: fp.eye_white, stroke: fp.ink, width: 0.012, closed: true });
    const ir = Math.min(f.iris_r, ry * 0.95, rx * 0.95), iy = cy + e.iris_dy;
    out.push({ pts: ellPts(cx, iy, ir, ir), fill: c.iris, closed: true });
    out.push({ pts: ellPts(cx, iy, ir * 0.55, ir * 0.55), fill: fp.ink, closed: true });
    out.push({ pts: ellPts(cx + ir * 0.35, iy - ir * 0.38, ir * 0.28, ir * 0.28, 20), fill: fp.glint, closed: true });
    if (f.lid) {   // a half-closed upper lid in skin colour with an ink edge (the "sly" look)
      const lidPts: [number, number][] = [...ellPts(cx, cy, rx * 1.08, ry * 1.08, 24, Math.PI, Math.PI * 2), [cx + rx * 1.08, cy - ry * 0.05], [cx - rx * 1.08, cy - ry * 0.05]];
      out.push({ pts: lidPts, fill: c.skin, closed: true });
      out.push({ pts: [[cx - rx * 1.05, cy - ry * 0.05], [cx + rx * 1.05, cy - ry * 0.05]], stroke: fp.ink, width: 0.016, closed: false });
    }
    if (f.lash) out.push({ pts: [[cx + s * rx * 0.85, cy - ry * 0.55], [cx + s * rx * 1.25, cy - ry * 0.9]], stroke: fp.ink, width: 0.014, closed: false });
  }
  // brows: inner end follows brow_tilt (> 0 = knitted / determined, < 0 = worried), lift raises both
  for (const s of [-1, 1]) {
    const xi = 0.5 + s * (f.eye_x - f.brow_w * 0.5), xo = 0.5 + s * (f.eye_x + f.brow_w * 0.5);
    const yb = f.brow_y - e.brow_lift;
    out.push({ pts: [[xi, yb + e.brow_tilt * 0.5], [(xi + xo) / 2, yb - 0.012], [xo, yb - e.brow_tilt * 0.5]], stroke: c.brow, width: f.brow_t, closed: false });
  }
  const ny = (f.eye_y + f.mouth_y) / 2 + 0.02;
  if (f.nose === "dot") out.push({ pts: ellPts(0.5, ny, 0.016, 0.012, 16), fill: shade(c.skin, 0.72), closed: true });
  if (f.nose === "snout") {
    out.push({ pts: ellPts(0.5, ny + 0.02, 0.075, 0.05), fill: c.nose ?? fp.ink, closed: true });
    out.push({ pts: ellPts(0.48, ny + 0.005, 0.02, 0.012, 16), fill: fp.glint, closed: true });
  }
  // mouth: a curve (closed) or an open shape blending lip curve -> ellipse by m.round; tongue + teeth inside
  const W = f.mouth_w * m.w, my = f.mouth_y, cur = e.smile;
  const curveY = (u: number) => my + 0.06 * cur * (1 - u * u);
  if (m.open < 0.05) {
    out.push({ pts: Array.from({ length: 17 }, (_, i) => { const u = -1 + i / 8; return [0.5 + u * W, curveY(u)] as [number, number]; }), stroke: c.mouth, width: 0.018, closed: false });
  } else {
    const H = 0.13 * m.open;
    const N = 24, top: [number, number][] = [], bot: [number, number][] = [];
    for (let i = 0; i <= N; i++) {
      const u = -1 + (2 * i) / N, a = Math.PI * (1 - i / N);
      const lt: [number, number] = [0.5 + u * W, curveY(u) - 0.01 * m.open * (1 - u * u)];
      const lb: [number, number] = [0.5 + u * W, curveY(u) + H * Math.sqrt(Math.max(0, 1 - u * u))];
      const et: [number, number] = [0.5 + Math.cos(a) * W, my - Math.sin(a) * H * 0.5];
      const eb: [number, number] = [0.5 + Math.cos(a) * W, my + Math.sin(a) * H * 0.5];
      top.push([lt[0] + (et[0] - lt[0]) * m.round, lt[1] + (et[1] - lt[1]) * m.round]);
      bot.push([lb[0] + (eb[0] - lb[0]) * m.round, lb[1] + (eb[1] - lb[1]) * m.round]);
    }
    out.push({ pts: [...top, ...bot.reverse()], fill: c.mouth, stroke: shade(c.mouth, 0.7), width: 0.01, closed: true });
    const ty = Math.max(...bot.map((p) => p[1]));
    out.push({ pts: ellPts(0.5, ty - H * 0.22, W * 0.45 * (1 - m.round * 0.4), H * 0.22, 24, Math.PI, Math.PI * 2), fill: fp.tongue, closed: true });
    if (m.w > 1.05) out.push({ pts: [[0.5 - W * 0.7, curveY(0.7) + 0.004], [0.5 + W * 0.7, curveY(0.7) + 0.004], [0.5 + W * 0.6, curveY(0) + H * 0.22], [0.5 - W * 0.6, curveY(0) + H * 0.22]], fill: fp.teeth, closed: true });
  }
  return out;
}

const atlasCache = new Map<string, THREE.CanvasTexture>();
export function faceAtlasKey(spec: CharSpec): string { return hash32(JSON.stringify({ c: spec.colors, f: spec.face })).toString(16); }
/** The printed face atlas of one spec (cached). Headless (T0 probes): the canvas gets its size but no pixels. */
export function faceAtlas(spec: CharSpec, fp: FacePrint = CAST.face_print): THREE.CanvasTexture {
  const key = faceAtlasKey(spec);
  const hit = atlasCache.get(key);
  if (hit) return hit;
  const ex = Object.keys(fp.expressions), mo = Object.keys(fp.mouths), S = fp.cell_px;
  const cv = document.createElement("canvas");
  cv.width = mo.length * S; cv.height = ex.length * S;
  if (!isHeadlessPaperGeom()) {
    const ctx = cv.getContext("2d")!;
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ex.forEach((eid, r) => mo.forEach((mid, col) => {
      for (const p of faceOps(spec, eid, mid, fp)) {
        ctx.beginPath();
        p.pts.forEach(([x, y], i) => (i ? ctx.lineTo : ctx.moveTo).call(ctx, (col + x) * S, (r + y) * S));
        if (p.closed) ctx.closePath();
        if (p.fill) { ctx.fillStyle = p.fill; ctx.fill(); }
        if (p.stroke) { ctx.strokeStyle = p.stroke; ctx.lineWidth = (p.width ?? 0.01) * S; ctx.stroke(); }
      }
    }));
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.anisotropy = 8;
  atlasCache.set(key, t);
  return t;
}

// ---------------------------------------------------------------- the rig
export type CharPose = { action?: string; t: number; expression?: string; mouth?: string; talking?: boolean; blink?: boolean };
export type Character = {
  id: string; variant: Variant; plan: PlanId; root: THREE.Group; head: THREE.Group; hand: THREE.Group | null;
  joints: Record<string, THREE.Group>; height: number;
  pose: (p: CharPose) => { expression: string; mouth: string };
  setFace: (expression: string, mouth: string) => void;
};

type Ctx = { kit: PaperKit; spec: CharSpec; plan: Record<string, number | number[]>; k: number; T: number; seg: number; zk: number; joints: Record<string, THREE.Group>; rest: Record<string, V3> };

function addAt(ctx: Ctx, parent: THREE.Object3D, o: THREE.Object3D, x = 0, y = 0, z = 0): THREE.Object3D {
  o.position.set(x * ctx.k, y * ctx.k, z * ctx.k * ctx.zk);
  parent.add(o);
  return o;
}
function joint(ctx: Ctx, parent: THREE.Object3D, name: string, x: number, y: number, z: number, rest: V3 = [0, 0, 0]): THREE.Group {
  const g = addAt(ctx, parent, new THREE.Group(), x, y, z) as THREE.Group;
  g.name = `joint:${name}`;
  g.rotation.set(...rest);
  ctx.joints[name] = g; ctx.rest[name] = rest;
  return g;
}
/** a card; material = colour, or a printed motif (D5: patterned costume) */
function card(ctx: Ctx, shape: THREE.Shape, depth: number, color: string, motif: string | null = null, name = "", wrap = false): THREE.Mesh {
  // wrap: a folded volume (animal bodies, legs, necks) shows its own colour all round, not the cream cut edge
  const ws = num(ctx.plan.wrap_shade ?? 0);
  const m = ctx.kit.extrude(shape, depth, color, { segments: ctx.seg, ...(wrap && ws > 0 ? { edgeColor: shade(color, ws) } : {}) });
  if (motif) {
    const mats = m.material as THREE.Material[];
    m.material = [printFace(ctx.kit, motif, { tile_m: 0.25 * ctx.k }), mats[1]];
    m.userData.previewFill = motifMean(motif);
    m.userData.motif = motif;
  }
  if (name) m.name = name;
  return m;
}
/** the mean colour of a printed motif (the flat preview fills a printed card with it) */
const meanCache = new Map<string, string>();
function motifMean(id: string): string {
  const hit = meanCache.get(id);
  if (hit) return hit;
  const px = printPixels(MOTIFS.motifs[id], motifColors(id), 32);
  let r = 0, g = 0, b = 0;
  for (let i = 0; i < px.length; i += 4) { r += px[i]; g += px[i + 1]; b += px[i + 2]; }
  const n = px.length / 4, hex = `#${[r, g, b].map((v) => Math.round(v / n).toString(16).padStart(2, "0")).join("")}`;
  meanCache.set(id, hex);
  return hex;
}
/** profile card turned to face +x so it reads from the side (animal bodies) */
function side(ctx: Ctx, shape: THREE.Shape, depth: number, color: string, motif: string | null = null, name = ""): THREE.Mesh {
  const m = card(ctx, shape, depth, color, motif, name, true);
  m.rotation.y = -Math.PI / 2;
  return m;
}
/** flat card lying in XZ (wings, tails, beaks) */
function flat(ctx: Ctx, shape: THREE.Shape, depth: number, color: string, motif: string | null = null, name = ""): THREE.Mesh {
  const m = card(ctx, shape, depth, color, motif, name);
  m.rotation.x = -Math.PI / 2;
  return m;
}

/** head group "head" (+z = face normal): a thick head disc ("headdisc", data segments) and the printed face card
 * ("face": a flat ShapeGeometry with ONE material, the atlas cell picked per frame). Returns the face setter. */
function buildHead(ctx: Ctx, parent: THREE.Object3D, R: number, cy: number, depth: number): { head: THREE.Group; setFace: (e: string, m: string) => void; front: number } {
  const { kit, spec, k } = ctx;
  const head = addAt(ctx, parent, new THREE.Group()) as THREE.Group;
  head.name = "head";
  const disc = card(ctx, circle(R * k, 0, cy * k), depth, spec.colors.skin, null, "headdisc");
  head.add(disc);
  const front = (depth * kit.look.edge.depth_scale) / 2;
  const fp = CAST.face_print, ex = Object.keys(fp.expressions), mo = Object.keys(fp.mouths);
  const atlas = faceAtlas(spec, fp);
  const tex = atlas.clone();
  tex.needsUpdate = true;
  const rk = R * k;
  tex.repeat.set(1 / (2 * rk * mo.length), 1 / (2 * rk * ex.length));
  const geo = new THREE.ShapeGeometry(circle(rk, 0, cy * k), ctx.seg);
  const mat = kit.face(spec.colors.skin).clone();
  mat.color = new THREE.Color(1, 1, 1);
  mat.map = tex;
  mat.polygonOffset = true; mat.polygonOffsetFactor = -2; mat.polygonOffsetUnits = -2;
  const face = new THREE.Mesh(geo, mat);
  face.name = "face";
  face.position.z = front + 0.0015 * k;
  face.receiveShadow = true;
  head.add(face);
  const setFace = (e: string, m: string) => {
    const r = Math.max(0, ex.indexOf(e)), c = Math.max(0, mo.indexOf(m));
    // uv' = uv * repeat + offset; the disc spans [-R, R] x [cy - R, cy + R] in local metres
    tex.offset.set((c + 0.5) / mo.length, (ex.length - 1 - r + 0.5) / ex.length - (cy * k) / (2 * rk * ex.length));
    face.userData.facePrint = { spec, expression: e, mouth: m, R: rk, cy: cy * k };
  };
  setFace("neutral", "closed");
  return { head, setFace, front };
}

function buildBiped(ctx: Ctx, root: THREE.Group) {
  const { spec, plan: P, T } = ctx, c = spec.colors;
  const hipY = num(P.hip_y), R = num(P.head_r);
  const pelvis = addAt(ctx, root, new THREE.Group(), 0, hipY, 0);
  for (const s of [-1, 1]) {
    const nm = s < 0 ? "l" : "r";
    const hip = joint(ctx, pelvis, `hip_${nm}`, s * num(P.hip_x), 0, -0.01);
    hip.add(card(ctx, roundRect(num(P.thigh, 0) * ctx.k, num(P.thigh, 1) * ctx.k, 0.03 * ctx.k, 0, -num(P.thigh, 1) * ctx.k), T, spec.bottom_kind === "pants" ? c.bottom : c.legs));
    const knee = joint(ctx, hip, `knee_${nm}`, 0, -num(P.thigh, 1), 0);
    knee.add(card(ctx, roundRect(num(P.shin, 0) * ctx.k, num(P.shin, 1) * ctx.k, 0.03 * ctx.k, 0, -num(P.shin, 1) * ctx.k), T, c.legs));
    addAt(ctx, knee, card(ctx, ellipse(num(P.foot, 0) * ctx.k, num(P.foot, 1) * ctx.k, 0.02 * ctx.k * s, 0), T * 1.4, c.shoes), 0, -num(P.shin, 1) - 0.01, 0.02);
  }
  // bottom: pants = a pelvis card; sarong = a longer wrap card with a printed motif when the costume has one
  if (spec.bottom_kind === "sarong") addAt(ctx, pelvis, card(ctx, polygon([[-0.2 * ctx.k, 0.06 * ctx.k], [0.2 * ctx.k, 0.06 * ctx.k], [0.23 * ctx.k, -0.26 * ctx.k], [-0.23 * ctx.k, -0.26 * ctx.k]]), T, c.bottom, spec.bottom_motif ?? null), 0, 0, 0.035);
  else addAt(ctx, pelvis, card(ctx, roundRect(num(P.pelvis, 0) * ctx.k, num(P.pelvis, 1) * ctx.k, 0.03 * ctx.k), T, c.bottom), 0, -0.06, 0.005);
  const spine = joint(ctx, pelvis, "spine", 0, 0, 0);
  const [tb, tt, th] = [num(P.torso, 0), num(P.torso, 1), num(P.torso, 2)];
  addAt(ctx, spine, card(ctx, polygon([[-tb / 2 * ctx.k, 0], [tb / 2 * ctx.k, 0], [tt / 2 * ctx.k, th * ctx.k], [-tt / 2 * ctx.k, th * ctx.k]]), T * 1.2, c.top, spec.motif), 0, 0.04, 0.012);
  if (spec.bottom_kind === "sarong") addAt(ctx, spine, card(ctx, roundRect(tb * 0.92 * ctx.k, 0.05 * ctx.k, 0.02 * ctx.k), T * 0.6, c.accent), 0, 0.03, 0.045);
  if (spec.scarf) {
    addAt(ctx, spine, card(ctx, roundRect(0.34 * ctx.k, 0.07 * ctx.k, 0.03 * ctx.k), T, c.accent), 0, 0.4, 0.05);
    const tail = addAt(ctx, spine, card(ctx, roundRect(0.07 * ctx.k, 0.22 * ctx.k, 0.02 * ctx.k, 0, -0.22 * ctx.k), T, c.accent), 0.08, 0.44, 0.075);
    tail.rotation.z = 0.12;
  }
  let hand: THREE.Group | null = null;
  for (const s of [-1, 1]) {
    const nm = s < 0 ? "l" : "r";
    const sh = joint(ctx, spine, `shoulder_${nm}`, s * num(P.shoulder, 0), num(P.shoulder, 1), 0.02, [0, 0, s * 0.12]);
    sh.add(card(ctx, roundRect(num(P.upper_arm, 0) * ctx.k, num(P.upper_arm, 1) * ctx.k, 0.035 * ctx.k, 0, -num(P.upper_arm, 1) * ctx.k), T, c.top));
    const el = joint(ctx, sh, `elbow_${nm}`, 0, -num(P.upper_arm, 1), 0.004);
    el.add(card(ctx, roundRect(num(P.fore_arm, 0) * ctx.k, num(P.fore_arm, 1) * ctx.k, 0.035 * ctx.k, 0, -num(P.fore_arm, 1) * ctx.k), T, c.top));
    addAt(ctx, el, card(ctx, circle(num(P.hand_r) * ctx.k), T, c.skin), 0, -num(P.fore_arm, 1) - 0.01, 0.005);
    if (s > 0) { hand = addAt(ctx, el, new THREE.Group(), 0, -num(P.fore_arm, 1) - 0.02, 0.03) as THREE.Group; hand.name = "hand_r"; }
  }
  const neck = joint(ctx, spine, "neck", 0, num(P.neck_y), 0);
  const { head, setFace } = buildHead(ctx, neck, R, R, T * 2);
  for (const s of [-1, 1]) addAt(ctx, head, card(ctx, ellipse(num(P.ear, 0) * ctx.k, num(P.ear, 1) * ctx.k), T * 1.2, c.skin), s * (R + 0.01), R, -0.01);
  // hair: a back piece (covers the head from behind), then the style; a fringe stays ABOVE the printed brows
  const H = c.hair, hat = spec.hat ?? "none";
  addAt(ctx, head, card(ctx, circle((R + 0.012) * ctx.k, 0, R * ctx.k), T * 0.8, H), 0, 0, -0.06);
  const fringe = () => addAt(ctx, head, card(ctx, ellipse((R + 0.012) * ctx.k, 0.32 * R * ctx.k, 0, 1.86 * R * ctx.k), T * 2.4, H), 0, 0, 0.006);
  if (spec.hair === "bob") {
    addAt(ctx, head, card(ctx, ellipse((R + 0.07) * ctx.k, (R + 0.05) * ctx.k, 0, (R - 0.02) * ctx.k), T * 0.8, H), 0, 0, -0.07);
    for (const s of [-1, 1]) addAt(ctx, head, card(ctx, roundRect(0.075 * ctx.k, 0.3 * ctx.k, 0.035 * ctx.k, 0, 0), T * 2.2, H), s * (R + 0.005), 0.04, 0.005);
    if (hat === "none") addAt(ctx, head, card(ctx, polygon([[0, 0], [0.07 * ctx.k, 0.045 * ctx.k], [0.07 * ctx.k, -0.045 * ctx.k]]), T * 0.8, c.accent), 0.13, 1.95 * R, 0.12);
  } else if (spec.hair === "braid") {
    for (const s of [-1, 1]) {
      for (let i = 0; i < 4; i++) addAt(ctx, head, card(ctx, ellipse(0.042 * ctx.k, 0.05 * ctx.k), T * 1.6, i % 2 ? shade(H, 1.2) : H), s * (R + 0.02), 0.62 * R - i * 0.085, 0.004);
      addAt(ctx, head, card(ctx, polygon([[-0.045 * ctx.k, 0], [0.045 * ctx.k, 0], [0, -0.06 * ctx.k]]), T, c.accent), s * (R + 0.02), 0.62 * R - 4 * 0.085 + 0.03, 0.006);
    }
  } else if (spec.hair === "ponytail") {
    addAt(ctx, head, card(ctx, ellipse(0.075 * ctx.k, 0.07 * ctx.k), T * 1.6, H), 0, 2.02 * R, -0.03);
    const tail = addAt(ctx, head, card(ctx, roundRect(0.09 * ctx.k, 0.34 * ctx.k, 0.045 * ctx.k, 0, -0.34 * ctx.k), T * 1.4, H), R * 0.55, 1.85 * R, -0.05);
    tail.rotation.z = 0.35;
    addAt(ctx, head, card(ctx, circle(0.03 * ctx.k), T * 1.8, c.accent), R * 0.42, 1.95 * R, -0.02);
  }
  if (hat === "pilot") {
    addAt(ctx, head, card(ctx, ellipse((R + 0.025) * ctx.k, 0.45 * R * ctx.k, 0, 1.86 * R * ctx.k), T * 2.6, c.hat), 0, 0, 0.008);
    for (const s of [-1, 1]) addAt(ctx, head, card(ctx, roundRect(0.07 * ctx.k, 0.16 * ctx.k, 0.03 * ctx.k, 0, -0.16 * ctx.k), T * 2.2, c.hat), s * (R + 0.008), 1.3 * R, 0.006);
    for (const s of [-1, 1]) addAt(ctx, head, card(ctx, circle(0.05 * ctx.k), T * 1.2, c.goggles), s * 0.075, 1.84 * R, 0.07);
    addAt(ctx, head, card(ctx, roundRect(0.3 * ctx.k, 0.025 * ctx.k, 0.01 * ctx.k), T * 0.8, shade(c.hat, 0.7)), 0, 1.84 * R - 0.012, 0.065);
  } else if (hat === "kerudung") {
    // a head cloth (Minang selendang / kerudung): a drape behind the head to the shoulders, a band framing the face
    // from the crown, two tails falling past the chin. It replaces the hair as the woman's cue (PAPER_GENDER_CUE).
    addAt(ctx, head, card(ctx, ellipse((R + 0.09) * ctx.k, (R + 0.17) * ctx.k, 0, (R - 0.1) * ctx.k), T * 0.8, c.hat), 0, 0, -0.08);
    addAt(ctx, head, card(ctx, ellipse((R + 0.035) * ctx.k, 0.52 * R * ctx.k, 0, 1.84 * R * ctx.k), T * 2.6, c.hat), 0, 0, 0.008);
    for (const s of [-1, 1]) addAt(ctx, head, card(ctx, roundRect(0.1 * ctx.k, 0.46 * ctx.k, 0.045 * ctx.k, 0, -0.46 * ctx.k), T * 2.2, s < 0 ? c.hat : shade(c.hat, 0.85)), s * (R + 0.012), 1.4 * R, 0.006);
  } else {
    fringe();
    if (hat === "peci") addAt(ctx, head, card(ctx, roundRect((2 * R - 0.02) * ctx.k, 0.5 * R * ctx.k, 0.012 * ctx.k, 0, 1.72 * R * ctx.k), T * 2.8, c.hat), 0, 0, 0.012);
    if (hat === "ikat") {
      addAt(ctx, head, card(ctx, roundRect((2 * R + 0.03) * ctx.k, 0.2 * R * ctx.k, 0.02 * ctx.k, 0, 1.47 * R * ctx.k), T * 2.8, c.accent), 0, 0, 0.01);
      for (const s of [0.6, 1]) { const t = addAt(ctx, head, card(ctx, roundRect(0.05 * ctx.k, 0.16 * ctx.k, 0.02 * ctx.k, 0, -0.16 * ctx.k), T, c.accent), R + 0.02, 1.55 * R, 0.004); t.rotation.z = 0.25 * s; }
    }
  }
  return { head, setFace, hand };
}

function buildQuadruped(ctx: Ctx, root: THREE.Group) {
  const { spec, plan: P, T, k } = ctx, c = spec.colors;
  const body = addAt(ctx, root, new THREE.Group()) as THREE.Group;
  body.name = "body";
  const legLen = num(P.leg, 1), by = num(P.body_y);
  for (const [nm, sx, sz] of [["leg_fl", -1, 1], ["leg_fr", 1, 1], ["leg_bl", -1, -1], ["leg_br", 1, -1]] as const) {
    const pv = joint(ctx, body, nm, sx * num(P.legs_x), by - 0.05, sz * num(P.legs_z));
    const w = num(P.leg, 0);
    pv.add(side(ctx, polygon([[-w * k, -legLen * k], [w * k, -legLen * k], [w * 1.4 * k, 0], [-w * 1.4 * k, 0]]), T * 1.4, shade(c.coat, 0.9)));
    addAt(ctx, pv, side(ctx, roundRect(w * 2.3 * k, legLen * 0.16 * k, w * 0.5 * k, 0, -legLen * k), T * 1.6, c.dark), 0, 0, 0);   // hoof
  }
  addAt(ctx, body, side(ctx, ellipse(num(P.body, 0) * k, num(P.body, 1) * k), T * 3.2, c.coat, spec.wear === "vest" ? spec.motif : null), 0, by, 0);
  addAt(ctx, body, side(ctx, ellipse(num(P.belly, 0) * k, num(P.belly, 1) * k), T * 3.4, c.belly), 0, by - 0.04, 0.01);
  if (spec.spots) for (const sx of [-1, 1]) for (let i = 0; i < 4; i++) {
    const s = addAt(ctx, body, card(ctx, circle(0.014 * k), T * 0.4, c.belly), sx * T * 1.65 * ctx.zk, by + 0.02 - (i % 2) * 0.025, -0.08 + i * 0.045);
    s.rotation.y = sx * Math.PI / 2;
  }
  const tail = joint(ctx, body, "tail", 0, by + 0.03, -num(P.body, 0) + 0.01);
  tail.add(side(ctx, polygon([[0, 0], [-num(P.tail, 0) * k, num(P.tail, 1) * k], [-num(P.tail, 0) * 0.8 * k, -num(P.tail, 1) * 0.7 * k]]), T * 1.4, c.belly));
  const neck = joint(ctx, body, "neck", 0, num(P.neck_at, 0), num(P.neck_at, 1));
  neck.add(side(ctx, polygon([[-num(P.neck, 0) * k, 0], [num(P.neck, 0) * k, 0], [num(P.neck, 0) * 0.7 * k, num(P.neck, 1) * k], [-num(P.neck, 0) * 0.7 * k, num(P.neck, 1) * k]]), T * 2.2, c.coat));
  if (spec.wear === "scarf") addAt(ctx, neck, card(ctx, polygon([[-0.05 * k, 0], [0.05 * k, 0], [0, -0.07 * k]]), T, c.accent), 0, 0.04, 0.045);
  if (spec.wear === "vest") for (const sx of [-1, 1]) { const v = addAt(ctx, body, card(ctx, roundRect(0.13 * k, 0.1 * k, 0.02 * k, 0, -0.05 * k), T * 0.5, c.accent, spec.motif), sx * T * 1.7 * ctx.zk, by + 0.01, 0.05); v.rotation.y = sx * Math.PI / 2; }
  const R = num(P.head_r);
  const hj = joint(ctx, neck, "head", 0, num(P.neck, 1), 0.02);
  const { head, setFace } = buildHead(ctx, hj, R, R * 0.9, T * 2.2);
  head.position.z = 0.03 * k;
  for (const [nm, s] of [["ear_l", -1], ["ear_r", 1]] as const) {
    const ear = joint(ctx, head, nm, s * R * 0.55, R * 1.55, -0.012, [0, 0, -s * 0.3]);
    const ew = num(P.ear, 0), eh = num(P.ear, 1);
    ear.add(card(ctx, spec.ears === "round" ? ellipse(ew * 1.6 * k, eh * 0.55 * k, 0, eh * 0.5 * k) : polygon([[-ew * k, 0], [ew * k, 0], [0, eh * k]]), T, c.coat));
    addAt(ctx, ear, card(ctx, spec.ears === "round" ? ellipse(ew * 1.0 * k, eh * 0.35 * k, 0, eh * 0.5 * k) : polygon([[-ew * 0.5 * k, 0.01 * k], [ew * 0.5 * k, 0.01 * k], [0, eh * 0.75 * k]]), T * 0.6, c.belly), 0, 0, 0.012);
  }
  if (spec.wear === "blangkon") {
    addAt(ctx, head, card(ctx, ellipse((R + 0.006) * k, 0.42 * R * k, 0, 1.72 * R * k), T * 2.6, c.accent, spec.motif), 0, 0, 0.004);
    addAt(ctx, head, card(ctx, circle(0.025 * k), T * 2, shade(c.accent, 0.8)), 0, 1.6 * R, -0.03);
  }
  return { head, setFace, hand: null, body };
}

function buildBird(ctx: Ctx, root: THREE.Group) {
  const { spec, plan: P, T, k } = ctx, c = spec.colors;
  const body = addAt(ctx, root, new THREE.Group()) as THREE.Group;
  body.name = "body";
  const by = num(P.body_y), bh = num(P.body, 0), bl = num(P.body, 1);
  for (const [nm, s] of [["leg_l", -1], ["leg_r", 1]] as const) {
    const lg = joint(ctx, body, nm, s * num(P.legs_x), by - bh * 0.6, 0);
    lg.add(side(ctx, roundRect(num(P.leg, 0) * 2 * k, num(P.leg, 1) * k, 0.004 * k, 0, -num(P.leg, 1) * k), T * 0.9, c.leg));
    addAt(ctx, lg, flat(ctx, polygon([[-0.025 * k, 0], [0.025 * k, 0], [0, 0.06 * k]]), T * 0.6, c.leg), 0, -num(P.leg, 1), 0);
  }
  // folded hull: a thick side profile (volume, never a sliver: C9 / M6) + a ridge card on top
  addAt(ctx, body, side(ctx, polygon([[-bl * k, 0.02 * k], [-bl * 0.4 * k, -bh * k], [bl * 0.55 * k, -bh * 0.8 * k], [bl * 0.85 * k, 0.03 * k], [0.0, bh * 0.75 * k]]), T * 4, c.body), 0, by, 0);
  addAt(ctx, body, flat(ctx, polygon([[-0.035 * k, -bl * 0.8 * k], [0.035 * k, -bl * 0.8 * k], [0.02 * k, bl * 0.7 * k], [-0.02 * k, bl * 0.7 * k]]), T * 1.2, shade(c.body, 0.95)), 0, by + bh * 0.6, 0);
  const tail = joint(ctx, body, "tail", 0, by + 0.01, -bl * 0.95);
  tail.add(flat(ctx, polygon([[0, 0.02 * k], [-num(P.tail, 1) * k, -num(P.tail, 0) * k], [num(P.tail, 1) * k, -num(P.tail, 0) * k]]), T, c.wing));
  for (const [nm, s] of [["wing", -1], ["wing", 1]] as const) {
    const sd = s < 0 ? "l" : "r";
    // rest = folded along the back (data wing_fold [yaw, droop]); flying actions spread them
    const fold = (P.wing_fold as number[] | undefined) ?? [0, 0];
    const w = joint(ctx, body, `${nm}_${sd}`, s * 0.04, by + bh * 0.45, 0.01, [0, s * fold[0], -s * fold[1]]);
    const ww = num(P.wing, 0), wd = num(P.wing, 1);
    w.add(flat(ctx, polygon([[0, -wd * 0.5 * k], [s * ww * k, -wd * 0.25 * k], [s * ww * k, wd * 0.25 * k], [0, wd * 0.55 * k]]), T * 1.2, c.wing, spec.motif));
    const tip = joint(ctx, w, `wingtip_${sd}`, s * ww, 0, 0);
    tip.add(flat(ctx, polygon([[0, -wd * 0.25 * k], [s * num(P.wingtip, 0) * k, -num(P.wingtip, 1) * 0.6 * k], [0, wd * 0.25 * k]]), T * 1.1, c.tip));
  }
  // neck: data links (short = lower links, a forward curve at rest)
  const short = spec.neck === "short";
  const links = num(P.neck_links), nl = num(P.neck, 1) * (short ? 0.55 : 1), nw = num(P.neck, 0);
  let parent: THREE.Object3D = body;
  for (let i = 0; i < links; i++) {
    const j = joint(ctx, parent, `neck_${i}`, 0, i === 0 ? by + bh * 0.5 : nl, i === 0 ? bl * 0.72 : 0, short && i === 0 ? [0.35, 0, 0] : [0, 0, 0]);
    j.add(side(ctx, polygon([[-nw * k, 0], [nw * k, 0], [nw * 0.8 * k, nl * k], [-nw * 0.8 * k, nl * k]]), T * 1.8, c.body));
    parent = j;
  }
  const R = num(P.head_r);
  const hj = joint(ctx, parent, "head", 0, nl, 0, short ? [-0.35, 0, 0] : [0, 0, 0]);
  const { head, setFace, front } = buildHead(ctx, hj, R, R * 0.8, T * 2.4);
  // beak: upper half fixed, lower half hinged (opens with the printed mouth), pointing +z out of the face
  const beakY = R * 0.8 + (0.5 - spec.face.mouth_y) * 2 * R, bL = num(P.beak, 0), bW = num(P.beak, 1);   // at the printed mouth
  // a profile card (shape x -> +z): reads as a long beak from the side and from 3/4
  const up = addAt(ctx, head, side(ctx, polygon([[0, 0], [0, bW * k], [bL * k, 0]]), T * 0.9, c.beak), 0, beakY, 0);
  up.position.z = front - 0.004 * k;
  const lo = addAt(ctx, head, new THREE.Group(), 0, beakY, 0) as THREE.Group;
  lo.position.z = front - 0.004 * k;
  lo.name = "beak_lo";
  lo.add(side(ctx, polygon([[0, 0], [bL * 0.85 * k, 0], [0, -bW * 0.8 * k]]), T * 0.7, shade(c.beak, 0.85)));
  if (spec.crest) for (let i = -1; i <= 1; i++) { const f = addAt(ctx, head, card(ctx, ellipse(0.012 * k, 0.045 * k, 0, 0.045 * k), T, c.crest), i * 0.016, R * 1.6, -0.01); f.rotation.z = -i * 0.35; }
  return { head, setFace, hand: null, body, beak: lo };
}

export type BuildOpts = { variant?: Variant | string; sheet?: boolean; /** a crowd villager (role "extra"): any proposed variant, no user pick */ crowd?: boolean };

/** Build a character. Scenes pass nothing (= the user's selected variant, [PAPER_CAST_UNSELECTED] otherwise); the
 * variant sheet and the gates pass a proposed variant explicitly (opts.sheet). */
export function buildCharacter(kit: PaperKit, charId: string, opts: BuildOpts = {}, doc: CastDoc = CAST): Character {
  const def = doc.characters[charId];
  if (!def) throw new Error(`[PAPER_CHAR_SCHEMA] unknown character "${charId}"`);
  let variant: Variant;
  if (typeof opts.variant === "object") variant = opts.variant;
  else if (typeof opts.variant === "string") {
    const v = proposeVariants(charId, doc).find((x) => x.id === opts.variant);
    if (!v) throw new Error(`[PAPER_CAST_SELECTED_UNKNOWN] "${opts.variant}" is not a proposed variant of ${charId}`);
    variant = v;
  } else variant = selectedVariant(charId, doc);
  if (opts.crowd && def.role !== "extra") throw new Error(`[PAPER_CAST_UNSELECTED] ${charId} is not a role "extra" character: only villagers build unpicked variants`);
  if (!opts.sheet && !opts.crowd && doc.selected[charId] !== variant.id) throw new Error(`[PAPER_CAST_UNSELECTED] ${variant.id} is not the user's pick for ${charId} — only the variant sheet may build unpicked variants`);
  const spec = variant.spec, plan = doc.body_plans[def.plan];
  const k = spec.height / num(plan.ref_height);
  const ctx: Ctx = { kit, spec, plan, k, T: num(plan.thick) * k, seg: num(plan.segments), zk: kit.look.edge.depth_scale, joints: {}, rest: {} };
  const root = new THREE.Group();
  root.name = `char:${charId}`;
  const lift = new THREE.Group();   // action root offsets (bob, hop, seat drop) live here, the root stays the scene's
  lift.name = "lift";
  root.add(lift);
  const built = def.plan === "biped" ? buildBiped(ctx, lift) : def.plan === "quadruped" ? buildQuadruped(ctx, lift) : buildBird(ctx, lift);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const fp = doc.face_print;
  const acts = doc.actions[def.plan];
  const seatDrop = def.plan === "biped" ? (num(plan.hip_y) - num(plan.shin, 1) - num(plan.foot, 1) / 2) * k : def.plan === "quadruped" ? num(plan.leg, 1) * 0.8 * k : 0;
  const blinkPhase = (hash32(variant.id) % 997) / 997 * fp.blink_period_s;
  const beak = (built as { beak?: THREE.Group }).beak ?? null;
  const pose = (p: CharPose) => {
    const a = acts[p.action ?? "idle"] ?? acts.idle;
    const u = (((p.t / a.loop_s) % 1) + 1) % 1;
    const keys = a.keys;
    let i = 0;
    while (i < keys.length - 2 && u > keys[i + 1].t) i++;
    const k0 = keys[i], k1 = keys[Math.min(i + 1, keys.length - 1)];
    const f = k1.t > k0.t ? (u - k0.t) / (k1.t - k0.t) : 0;
    const w = (1 - Math.cos(Math.PI * Math.max(0, Math.min(1, f)))) / 2;
    for (const [name, g] of Object.entries(ctx.joints)) {
      const r0 = k0.j[name] ?? ctx.rest[name], r1 = k1.j[name] ?? ctx.rest[name];
      g.rotation.set(r0[0] + (r1[0] - r0[0]) * w, r0[1] + (r1[1] - r0[1]) * w, r0[2] + (r1[2] - r0[2]) * w);
    }
    let y = 0;
    if (a.root_y?.length) {
      const n = a.root_y.length - 1, x = u * n, j = Math.min(n - 1, Math.floor(x)), g = x - j;
      y = (a.root_y[j] + (a.root_y[j + 1] - a.root_y[j]) * (1 - Math.cos(Math.PI * g)) / 2) * k;
    }
    lift.position.y = y - (a.seated ? seatDrop : 0);
    const talking = p.talking ?? a.talking ?? false;
    const mouth = talking ? fp.talk_cycle[Math.floor(p.t * fp.talk_hz) % fp.talk_cycle.length] : p.mouth ?? a.mouth ?? "closed";
    const blink = p.blink ?? (fp.blink_period_s > 0 && ((p.t + blinkPhase) % fp.blink_period_s) < fp.blink_s);
    const expression = blink ? "blink" : p.expression ?? a.expression;
    built.setFace(expression, mouth);
    if (beak) beak.rotation.x = fp.mouths[mouth].open * 0.6;   // +x tips the +z lower jaw DOWN (open)
    return { expression, mouth };
  };
  pose({ t: 0 });
  return { id: charId, variant, plan: def.plan, root, head: built.head, hand: built.hand, joints: ctx.joints, height: spec.height, pose, setFace: built.setFace };
}

// ---------------------------------------------------------------- dialogue: mouth from the words, face from the line's emotion
const lineSpans = new WeakMap<readonly DialogueWord[], Map<string, { s: number; e: number; emotion?: string }>>();
const spanKey = (w: DialogueWord, i: number) => `${w.speaker ?? ""}|${w.line ?? `w${i}`}`;
function spansOf(words: readonly DialogueWord[]) {
  let m = lineSpans.get(words);
  if (m) return m;
  m = new Map();
  words.forEach((w, i) => {
    const k = spanKey(w, i), cur = m!.get(k);
    if (!cur) m!.set(k, { s: w.s, e: w.e, emotion: w.emotion });
    else { cur.s = Math.min(cur.s, w.s); cur.e = Math.max(cur.e, w.e); cur.emotion ??= w.emotion; }
  });
  lineSpans.set(words, m);
  return m;
}
const spoken = (w: DialogueWord) => /[\p{L}\p{N}]/u.test(w.word);
/**
 * The face of `speaker` at time t (seconds) of a voice track: the mouth follows THIS speaker's aligned words (other
 * speakers and the narrator never move it), the expression follows the emotion of the line being spoken (held
 * line_hold_s after it). Feed it to pose(): `ch.pose({ action, t, ...dialoguePose(t, WORDS, "kirana") })`.
 */
export function dialogueFace(t: number, words: readonly DialogueWord[], speaker: string, doc: CastDoc = CAST): DialogueFace {
  const d = doc.dialogue, rest = d.rest_mouth;
  const mine = (w: DialogueWord) => w.speaker === speaker;
  let line: { s: number; e: number; emotion?: string } | undefined;
  for (const [k, sp] of spansOf(words)) if (k.startsWith(`${speaker}|`) && t >= sp.s - d.word_lead_s && t <= sp.e + d.line_hold_s) { line = sp; break; }
  const emo = line?.emotion;
  const map = emo !== undefined ? d.emotion[emo] : undefined;
  const em = map ?? d.emotion[d.fallback];
  const face: DialogueFace = { speaking: false, inLine: !!line, mouth: rest, expression: line ? em?.expression : undefined, emotion: emo };
  if (line && emo !== undefined && !map) face.unmapped = emo;
  const w = words.find((x) => mine(x) && spoken(x) && t >= x.s - d.word_lead_s && t <= x.e + d.word_tail_s);
  if (!w) return face;
  const clean = w.word.toLowerCase().normalize("NFD").replace(/[^a-z0-9]/g, "");
  const dur = Math.max(d.min_word_s, w.e - w.s);
  const u = Math.min(Math.max((t - w.s) / dur, 0), 0.999);
  const vowels = clean.match(/[aiueo]/g) ?? [];
  const n = Math.max(1, vowels.length, Math.ceil(dur / d.syllable_s));
  const pos = u * n, idx = Math.min(n - 1, Math.floor(pos)), ph = pos - idx;
  face.speaking = true;
  if (ph < d.closure[0] || ph > d.closure[1]) return face;
  const v = vowels.length ? vowels[idx % vowels.length] : "a";
  const wordMap = (w.emotion !== undefined ? d.emotion[w.emotion] : undefined) ?? em;
  face.mouth = wordMap?.vowel_mouth?.[v] ?? d.vowel_mouth[v] ?? d.vowel_mouth.a;
  return face;
}
/** dialogueFace as pose() fields: explicit mouth (no talk cycle), the line's expression where a line runs */
export function dialoguePose(t: number, words: readonly DialogueWord[], speaker: string, doc: CastDoc = CAST): Pick<CharPose, "mouth" | "expression" | "talking"> {
  const f = dialogueFace(t, words, speaker, doc);
  return f.expression ? { mouth: f.mouth, expression: f.expression, talking: false } : { mouth: f.mouth, talking: false };
}

// ---------------------------------------------------------------- variant sheet (3D lab group) + flat preview
/** Three proposed variants side by side on a ground card (the T1 variant-sheet still frames this group). */
export function buildVariantSheet(kit: PaperKit, charId: string, pose: CharPose = { action: "idle", t: 0.4 }, doc: CastDoc = CAST) {
  const group = new THREE.Group();
  group.name = `sheet:${charId}`;
  const vars = proposeVariants(charId, doc);
  const chars = vars.map((v) => buildCharacter(kit, charId, { variant: v, sheet: true }, doc));
  const h = chars[0]?.height ?? 1, gap = h * (1 + doc.sheet.gap_h);
  chars.forEach((c, i) => {
    c.root.position.x = (i - (chars.length - 1) / 2) * gap;
    c.pose(pose);
    group.add(c.root);
  });
  return { group, chars, variants: vars, width: gap * chars.length, height: h };
}

export type PreviewPoly = { pts: [number, number][]; fill?: string; stroke?: string; width?: number; z: number };
/** Flat vector projection of an object tree (no WebGL): every extruded card = its outline caps + side hull, the printed
 * face = its vector parts, painter-sorted, lit by one direction. For the variant sheet preview only (never a still). */
export function projectCharacterPolys(root: THREE.Object3D, cam: THREE.Camera, W: number, H: number, light = new THREE.Vector3(-0.4, 0.7, 0.6).normalize()): PreviewPoly[] {
  root.updateMatrixWorld(true);
  cam.updateMatrixWorld();
  const camPos = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld);
  const toPx = (v: THREE.Vector3): [number, number] => { const p = v.clone().project(cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
  const out: PreviewPoly[] = [];
  const shown = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !shown(m)) return;
    const g = m.geometry as THREE.BufferGeometry & { parameters?: { shapes?: THREE.Shape | THREE.Shape[]; options?: { depth?: number; curveSegments?: number }; curveSegments?: number } };
    const shapes = g.parameters?.shapes;
    if (!shapes) return;
    const sh = Array.isArray(shapes) ? shapes[0] : shapes;
    const depth = g.parameters?.options?.depth ?? 0;
    const pts2 = sh.extractPoints(12).shape;
    const nrm = new THREE.Vector3(0, 0, 1).transformDirection(m.matrixWorld);
    const ctr = new THREE.Vector3(); new THREE.Box3().setFromObject(m).getCenter(ctr);
    const facingCam = nrm.dot(camPos.clone().sub(ctr)) >= 0;
    const capZ = facingCam ? depth / 2 : -depth / 2;
    const world = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(m.matrixWorld);
    const z = ctr.distanceTo(camPos);
    const lit = 0.86 + 0.14 * Math.max(0, (facingCam ? nrm : nrm.clone().negate()).dot(light));
    const fp = m.userData.facePrint as { spec: CharSpec; expression: string; mouth: string; R: number; cy: number } | undefined;
    const mats = Array.isArray(m.material) ? m.material : [m.material];
    const col = (mt: THREE.Material | undefined) => `#${((mt as THREE.MeshStandardMaterial)?.color ?? new THREE.Color(1, 1, 1)).getHexString()}`;
    if (fp) {
      for (const p of faceOps(fp.spec, fp.expression, fp.mouth)) {
        const pts = p.pts.map(([u, v]) => toPx(world((u - 0.5) * 2 * fp.R, fp.cy + (0.5 - v) * 2 * fp.R, 0)));
        const scale = Math.hypot(...(() => { const a = toPx(world(0, fp.cy, 0)), b = toPx(world(2 * fp.R, fp.cy, 0)); return [b[0] - a[0], b[1] - a[1]]; })()) / 2;
        out.push({ pts, fill: p.fill ? shade(p.fill, lit) : undefined, stroke: p.stroke, width: p.stroke ? (p.width ?? 0.01) * scale * 2 : undefined, z: z - 1e-4 });
      }
      return;
    }
    const front = pts2.map(([x, y]) => toPx(world(x, y, capZ)));
    if (depth > 0) {
      const back = pts2.map(([x, y]) => toPx(world(x, y, -capZ)));
      out.push({ pts: hull([...front, ...back]), fill: shade(col(mats[1] ?? mats[0]), 0.8 * lit), z: z + 1e-4 });
    }
    const fill = (m.userData.previewFill as string | undefined) ?? col(mats[0]);
    out.push({ pts: front, fill: shade(fill, lit), stroke: m.userData.motif ? shade(fill, 0.6) : undefined, width: m.userData.motif ? 1.5 : undefined, z });
  });
  return out.sort((a, b) => b.z - a.z);
}
function hull(p: [number, number][]): [number, number][] {
  const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: [number, number][] = [], up: [number, number][] = [];
  for (const q of s) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...s].reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return [...lo.slice(0, -1), ...up.slice(0, -1)];
}

// ---------------------------------------------------------------- schema gate
export type CastIssue = { code: string; where: string; msg: string };
export function validateCast(doc: CastDoc = CAST): CastIssue[] {
  const out: CastIssue[] = [];
  const bad = (code: string, where: string, msg: string) => out.push({ code, where, msg });
  const fp = doc.face_print;
  if (!(fp.cell_px >= 128)) bad("PAPER_CHAR_SCHEMA", "face_print.cell_px", "must be >= 128");
  const atlasH = Object.keys(fp.expressions).length * fp.cell_px, atlasW = Object.keys(fp.mouths).length * fp.cell_px;
  if (!(fp.max_atlas_px > 0) || Math.max(atlasH, atlasW) > fp.max_atlas_px) bad("PAPER_CHAR_SCHEMA", "face_print", `face atlas ${atlasW} x ${atlasH} px exceeds max_atlas_px ${fp.max_atlas_px} (GPU texture limit): fewer expressions / mouths or a smaller cell_px`);
  const dl = doc.dialogue;
  if (!dl) bad("PAPER_CHAR_SCHEMA", "dialogue", "missing (lip-sync + emotion map)");
  else {
    if (!fp.mouths[dl.rest_mouth]) bad("PAPER_CHAR_SCHEMA", "dialogue.rest_mouth", `unknown mouth "${dl.rest_mouth}"`);
    for (const v of "aiueo") if (!fp.mouths[dl.vowel_mouth[v]]) bad("PAPER_CHAR_SCHEMA", `dialogue.vowel_mouth.${v}`, `vowel "${v}" needs a known mouth`);
    if (!(dl.closure[0] >= 0 && dl.closure[0] < dl.closure[1] && dl.closure[1] <= 1)) bad("PAPER_CHAR_SCHEMA", "dialogue.closure", "needs 0 <= open < close <= 1");
    if (!(dl.syllable_s > 0 && dl.min_word_s > 0 && dl.line_hold_s >= 0)) bad("PAPER_CHAR_SCHEMA", "dialogue", "syllable_s, min_word_s > 0, line_hold_s >= 0");
    if (!dl.emotion[dl.fallback]) bad("PAPER_CHAR_SCHEMA", "dialogue.fallback", `fallback "${dl.fallback}" is not in dialogue.emotion`);
    for (const [e, m] of Object.entries(dl.emotion)) {
      if (!fp.expressions[m.expression] || m.expression === "blink") bad("PAPER_CHAR_SCHEMA", `dialogue.emotion.${e}`, `unknown expression "${m.expression}"`);
      for (const [v, mo] of Object.entries(m.vowel_mouth ?? {})) if (!fp.mouths[mo]) bad("PAPER_CHAR_SCHEMA", `dialogue.emotion.${e}.vowel_mouth.${v}`, `unknown mouth "${mo}"`);
    }
  }
  for (const k of ["neutral", "blink"]) if (!fp.expressions[k]) bad("PAPER_CHAR_SCHEMA", `face_print.expressions.${k}`, "required expression missing");
  if (!fp.mouths.closed) bad("PAPER_CHAR_SCHEMA", "face_print.mouths.closed", "required mouth missing");
  for (const m of fp.talk_cycle) if (!fp.mouths[m]) bad("PAPER_CHAR_SCHEMA", "face_print.talk_cycle", `unknown mouth "${m}"`);
  for (const k of ["ink", "eye_white", "glint", "tongue", "teeth"] as const) if (!HEX.test(fp[k])) bad("PAPER_CHAR_SCHEMA", `face_print.${k}`, "not #rrggbb");
  for (const [plan, acts] of Object.entries(doc.actions) as [PlanId, Record<string, ActionDef>][]) {
    if (!PLAN_JOINTS[plan]) { bad("PAPER_CHAR_SCHEMA", `actions.${plan}`, "unknown body plan"); continue; }
    if (!acts.idle) bad("PAPER_CHAR_SCHEMA", `actions.${plan}.idle`, "every plan needs an idle");
    if (!Object.values(acts).some((a) => a.acting)) bad("PAPER_CHAR_SCHEMA", `actions.${plan}`, "no acting action (D3 needs one)");
    for (const [id, a] of Object.entries(acts)) {
      const w = `actions.${plan}.${id}`;
      if (!(a.loop_s > 0)) bad("PAPER_CHAR_SCHEMA", w, "loop_s must be > 0");
      if (!fp.expressions[a.expression]) bad("PAPER_CHAR_SCHEMA", w, `unknown expression "${a.expression}"`);
      if (a.mouth && !fp.mouths[a.mouth]) bad("PAPER_CHAR_SCHEMA", w, `unknown mouth "${a.mouth}"`);
      if (a.keys.length < 2 || a.keys[0].t !== 0 || a.keys[a.keys.length - 1].t !== 1 || a.keys.some((x, i) => i && x.t < a.keys[i - 1].t)) bad("PAPER_CHAR_SCHEMA", w, "keys must run t = 0 .. 1 in order (>= 2 keys)");
      for (const key of a.keys) for (const [j, v] of Object.entries(key.j)) {
        if (!PLAN_JOINTS[plan].includes(j)) bad("PAPER_CHAR_SCHEMA", w, `joint "${j}" is not a ${plan} joint (${PLAN_JOINTS[plan].join(", ")})`);
        if (!Array.isArray(v) || v.length !== 3 || !v.every(Number.isFinite)) bad("PAPER_CHAR_SCHEMA", w, `joint "${j}" must be [rx, ry, rz]`);
      }
      const first = JSON.stringify(a.keys[0].j), last = JSON.stringify(a.keys[a.keys.length - 1].j);
      if (first !== last) bad("PAPER_ACTION_LOOP_POP", w, "first and last key differ: the loop pops");
    }
  }
  for (const [id, def] of Object.entries(doc.characters)) {
    const w = `characters.${id}`;
    if (!PLAN_JOINTS[def.plan]) { bad("PAPER_CHAR_SCHEMA", w, `unknown plan "${def.plan}"`); continue; }
    if (!doc.body_plans[def.plan] || !doc.actions[def.plan]) bad("PAPER_CHAR_SCHEMA", w, `plan "${def.plan}" has no body_plans / actions`);
    if (!(id in doc.selected)) bad("PAPER_CHAR_SCHEMA", `selected.${id}`, "every character has a selected entry (null until the user picks)");
    const baseKeys = new Set([...Object.keys(def.base), ...OPTIONAL_KEYS[def.plan]]);
    const checkSpec = (spec: CharSpec, where: string) => {
      for (const [k, v] of Object.entries(spec.colors)) if (!HEX.test(v)) bad("PAPER_CHAR_SCHEMA", `${where}.colors.${k}`, `"${v}" is not #rrggbb`);
      for (const k of ["skin", "cheek", "iris", "brow", "mouth"]) if (!spec.colors[k]) bad("PAPER_CHAR_SCHEMA", `${where}.colors.${k}`, "the printed face needs this colour");
      for (const [k, opts] of Object.entries(PLAN_OPTIONS)) { const v = (spec as Record<string, unknown>)[k]; if (v !== undefined && !opts.includes(v as string)) bad("PAPER_CHAR_SCHEMA", `${where}.${k}`, `"${v}" not in ${opts.join("|")}`); }
      for (const k of ["motif", "bottom_motif"] as const) { const mo = spec[k]; if (mo && !MOTIFS.motifs[mo]) bad("PAPER_CHAR_SCHEMA", `${where}.${k}`, `unknown motif "${mo}" (config/paper_motifs.json)`); }
      if (def.plan === "biped" && def.gender === "f" && !["bob", "braid", "ponytail"].includes(spec.hair ?? "") && spec.hat !== "kerudung") bad("PAPER_GENDER_CUE", where, "a girl / woman needs a visible cue: hair bob | braid | ponytail or a kerudung (T011: a short cut read as a boy)");
      if (!(spec.height > 0)) bad("PAPER_CHAR_SCHEMA", `${where}.height`, "must be > 0");
    };
    checkSpec(def.base, `${w}.base`);
    for (const [axis, ax] of Object.entries(def.axes)) {
      if (!(ax.weight > 0) || ax.options.length < 2) bad("PAPER_CHAR_SCHEMA", `${w}.axes.${axis}`, "weight > 0 and >= 2 options");
      for (const o of ax.options) for (const k of Object.keys(o.patch)) {
        if (!baseKeys.has(k)) bad("PAPER_CHAR_SCHEMA", `${w}.axes.${axis}.${o.id}`, `patch key "${k}" is not in the base spec`);
        if (k === "face") for (const fk of Object.keys(o.patch.face as object)) if (!(fk in def.base.face) && !OPTIONAL_FACE.includes(fk)) bad("PAPER_CHAR_SCHEMA", `${w}.axes.${axis}.${o.id}`, `face key "${fk}" unknown`);
      }
    }
    let vars: Variant[] = [];
    try { vars = proposeVariants(id, doc); } catch (e) { bad("PAPER_CHAR_SCHEMA", w, String((e as Error).message)); }
    if (vars.length < doc.proposal.count) bad("PAPER_VARIANT_COUNT", w, `${vars.length} variant(s) < ${doc.proposal.count}: add options to the axes`);
    vars.forEach((v) => checkSpec(v.spec, `${w} variant ${v.id}`));
    for (let i = 0; i < vars.length; i++) for (let j = i + 1; j < vars.length; j++) {
      const d = pickDistance(def, vars[i].picks, vars[j].picks);
      if (d < doc.proposal.min_distance) bad("PAPER_VARIANT_TOO_SIMILAR", w, `${vars[i].id} vs ${vars[j].id} differ in ${(d * 100).toFixed(0)} % of the axes (< ${doc.proposal.min_distance * 100} %): the user cannot choose between near twins`);
    }
    const sel = doc.selected[id];
    if (sel && !vars.some((v) => v.id === sel)) bad("PAPER_CAST_SELECTED_UNKNOWN", `selected.${id}`, `"${sel}" is not a proposed variant`);
  }
  return out;
}
