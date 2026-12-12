// The ONE persistent paper map of Nusantara (config/paper_map.json) for the top-down TRAVEL layer.
//   project / unproject       [lon, lat] <-> map units (x east, z south: north = -z), y up
//   onLand / regionAt         land test (simplified cut-out outlines) and the region a point belongs to
//   inkAt                      the INK-IN field (0 = pencil plan, 1 = full colour): visited regions + blooms that
//                              spread from under the plane. The SAME maths runs in the map shader (INK_GLSL), so the
//                              gate (scripts/qa_paper_travel.mjs [PAPER_INK_RISE_EARLY]) checks what is rendered.
//   buildPaperMap              printed sea (engraved waves) + island layer stacks (shallow, land, highland) whose top
//                              faces print pencil -> colour by the ink field, in world space (crisp at any height)
//   buildScatter               villages, trees and landmarks along the route corridor; a piece folds up from the page
//                              only once the ground under its whole footprint is fully inked (riseProgress)
// Method of the ink-in (pencil plan vs colour print blended by an ink mask, noise-warped edge +-0.27 R, a wet halo,
// pieces rise on inked cells only) follows the papercraft skill's worlds.md (github.com/xikhar/papercraft, MIT); the
// code here is ours (their reveal is a streaming-world system, not a map).
import * as THREE from "three";
import mapJson from "../../config/paper_map.json";
import reliefJson from "../../config/paper_world_relief.json";
import { type PaperKit, polygon, puffs, rng } from "./paperWorld";
import { stepped } from "./paperMotion";
import { PAL } from "./paperStylePack";
import { DRESS, pickMapRecipe } from "./paperDressing";
import { buildRecipe, instanceRecipe } from "./paperRecipe";
import { isHeadlessPaperGeom } from "./paperHeadless";
const MAPC = PAL.map, LMK = PAL.landmarks;

export type PaperReliefDoc = {
  mountains: { id: string; name: string; at: LonLat; kind: "gunung_api" | "gunung" }[];
  lakes: { id: string; name: string; at: LonLat; radius_deg: number }[];
  rivers: { id: string; name: string; width_deg: number; path: LonLat[] }[];
};
export const PAPER_RELIEF = reliefJson as unknown as PaperReliefDoc;

export type LonLat = [number, number];
export type MapRegion = {
  id: string; label: string; island: string; islands?: string[]; centre: LonLat; radius_deg: number;
  palette: { land: string; highland: string; accent: string; roof: string }; roof_mix?: RoofMixEntry[]; mood: string;
  landmarks: { kind: LandmarkKind; at: LonLat }[];
};
export type MapPin = { id: string; label: string; region: string; at: LonLat };
export type MapLabel = { id: string; text: string; kind: "island" | "region" | "sea"; at: LonLat; width_deg?: number; rot_deg?: number };
export type LandmarkKind = "gunung_api" | "rumah_gadang" | "joglo" | "candi" | "pura" | "rumah_betang" | "tongkonan" | "honai" | "pinisi";
export const LANDMARK_KINDS: LandmarkKind[] = ["gunung_api", "rumah_gadang", "joglo", "candi", "pura", "rumah_betang", "tongkonan", "honai", "pinisi"];
/** landmarks that float: they must stand at SEA, every other kind on land (schema check in qa_paperworld) */
export const SEA_LANDMARKS: LandmarkKind[] = ["pinisi"];
export type PaperMapDoc = {
  version: string; origin: LonLat; deg_units: number; bounds: { lon: number[]; lat: number[] };
  sea: { deep: string; shallow: string; engrave: string; pencil: string; keep_hue?: number };
  pencil: { paper: string; line: string; hatch: string };
  islands: { id: string; outline: LonLat[] }[];
  regions: MapRegion[]; pins: MapPin[];
  map_labels?: MapLabel[];
};
export const PAPER_MAP = mapJson as unknown as PaperMapDoc;
/** one roof material of the map houses' mix (config/paper_map.json roof_mix, B17) */
export type RoofMixEntry = { roof: string; w: number; name?: string };
export type RoofMixDoc = { min_kinds: number; max_share: number; mix: RoofMixEntry[] };
/** the roof mix of a region: its own roof_mix, else the map's; "region" resolves to the region's palette roof */
export function roofMixOf(region: { palette: { roof: string }; roof_mix?: RoofMixEntry[] }, m: PaperMapDoc = PAPER_MAP): { roof: string; w: number }[] {
  const mix = region.roof_mix ?? (m as unknown as { roof_mix?: RoofMixDoc }).roof_mix?.mix ?? [{ roof: "region", w: 1 }];
  return mix.map((e) => ({ roof: e.roof === "region" ? region.palette.roof : e.roof, w: e.w }));
}
/** index into roofMixOf by a 0..1 hash (weighted) */
export function pickRoof(mix: { w: number }[], h: number): number {
  const tot = mix.reduce((a, e) => a + e.w, 0);
  let acc = 0;
  for (let i = 0; i < mix.length; i++) { acc += mix[i].w / tot; if (h < acc) return i; }
  return mix.length - 1;
}

// ---------------------------------------------------------------- projection
export type XZ = { x: number; z: number };
export function project(ll: LonLat, m: PaperMapDoc = PAPER_MAP): XZ {
  return { x: (ll[0] - m.origin[0]) * m.deg_units, z: -(ll[1] - m.origin[1]) * m.deg_units };
}
export function unproject(p: XZ, m: PaperMapDoc = PAPER_MAP): LonLat {
  return [p.x / m.deg_units + m.origin[0], -p.z / m.deg_units + m.origin[1]];
}
export function pointInPoly(x: number, y: number, poly: number[][]): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}
const islandBounds = new WeakMap<PaperMapDoc["islands"], [number, number, number, number][]>();
export function onLand(ll: LonLat, m: PaperMapDoc = PAPER_MAP): boolean {
  let bounds = islandBounds.get(m.islands);
  if (!bounds) {
    bounds = m.islands.map((isl) => {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const [lon, lat] of isl.outline) {
        if (lon < x0) x0 = lon; if (lon > x1) x1 = lon;
        if (lat < y0) y0 = lat; if (lat > y1) y1 = lat;
      }
      return [x0, x1, y0, y1];
    });
    islandBounds.set(m.islands, bounds);
  }
  const lon = ll[0], lat = ll[1];
  for (let i = 0; i < m.islands.length; i++) {
    const b = bounds[i];
    if (lon < b[0] || lon > b[1] || lat < b[2] || lat > b[3]) continue;
    if (pointInPoly(lon, lat, m.islands[i].outline)) return true;
  }
  return false;
}
export function regionById(id: string, m: PaperMapDoc = PAPER_MAP): MapRegion {
  const r = m.regions.find((q) => q.id === id);
  if (!r) throw new Error(`[PAPER_TRAVEL_UNKNOWN_PIN] region "${id}" is not in config/paper_map.json — FIX: one of ${m.regions.map((q) => q.id).join(", ")}`);
  return r;
}
export function pinById(id: string, m: PaperMapDoc = PAPER_MAP): MapPin {
  const p = m.pins.find((q) => q.id === id);
  if (!p) throw new Error(`[PAPER_TRAVEL_UNKNOWN_PIN] pin "${id}" is not in config/paper_map.json — FIX: add it (region + [lon, lat] on land) or use one of ${m.pins.map((q) => q.id).join(", ")}`);
  return p;
}
/** A travel end: a pin id, a region id or a raw [lon, lat]. */
export function resolvePlace(p: string | LonLat, m: PaperMapDoc = PAPER_MAP): { ll: LonLat; region: string | null } {
  if (Array.isArray(p)) return { ll: p, region: regionAt(p, m)?.id ?? null };
  const pin = m.pins.find((q) => q.id === p);
  if (pin) return { ll: pin.at, region: pin.region };
  const r = regionById(p, m);
  return { ll: r.centre, region: r.id };
}
/** The region whose disc holds the point (nearest by d / radius), or null over open sea. */
export function regionAt(ll: LonLat, m: PaperMapDoc = PAPER_MAP): MapRegion | null {
  let best: MapRegion | null = null, bd = 1;
  for (const r of m.regions) {
    const d = Math.hypot(ll[0] - r.centre[0], ll[1] - r.centre[1]) / r.radius_deg;
    if (d < bd) { bd = d; best = r; }
  }
  return best;
}

// ---------------------------------------------------------------- ink field (CPU twin of INK_GLSL)
/** value noise on a unit lattice, hashed the same way as the GLSL twin */
const fr = (x: number) => x - Math.floor(x);
// sine-free lattice hash (Hoskins "hash without sine"): GPU sin() of a large argument differs per GL backend
// (SwiftShader vs llvmpipe) and moved every dash of the engraved sea between stills and video ([PAPER_GPU_SIN_HASH])
const h2 = (x: number, y: number) => {
  let p0 = fr(x * 0.1031), p1 = fr(y * 0.1031), p2 = fr(x * 0.1031);
  const d = p0 * (p1 + 33.33) + p1 * (p2 + 33.33) + p2 * (p0 + 33.33);
  p0 += d; p1 += d; p2 += d;
  return fr((p0 + p1) * p2);
};
export function vnoise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = h2(ix, iy), b = h2(ix + 1, iy), c = h2(ix, iy + 1), d = h2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
/** A disc of ink centred at (x, z), growing to radius r over dur seconds from t0 (map units, scene seconds). */
export type InkBloom = { x: number; z: number; r: number; t0: number; dur: number };
export type InkState = { visited: { x: number; z: number; r: number }[]; blooms: InkBloom[] };
export const INK_WARP = 0.27;   // edge warp, fraction of the radius (papercraft worlds.md)
export const INK_EDGE = 0.08;   // soft edge width, fraction of the radius
export const MAX_BLOOMS = 48, MAX_VISITED = 16;
const smoothstep = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function discInk(px: number, pz: number, cx: number, cz: number, R: number): number {
  if (R <= 1e-4) return 0;
  const d = Math.hypot(px - cx, pz - cz);
  const n = vnoise(px * 1.7 + cx * 0.31, pz * 1.7 + cz * 0.17) * 0.65 + vnoise(px * 4.3, pz * 4.3) * 0.35;
  const Rw = R * (1 + INK_WARP * (2 * n - 1));
  return 1 - smoothstep(Rw * (1 - INK_EDGE), Rw, d);
}
/** Bloom radius at time t: eased out over its duration (a drop of ink spreading into the fibre). */
export function bloomRadius(b: InkBloom, t: number): number {
  const k = Math.min(1, Math.max(0, (t - b.t0) / Math.max(1e-3, b.dur)));
  return b.r * (1 - Math.pow(1 - k, 3));
}
/** Ink at a map point at scene time t (already stepped by the caller when it must match a stepped render). */
export function inkAt(s: InkState, x: number, z: number, t: number): number {
  let v = 0;
  for (const q of s.visited) v = Math.max(v, discInk(x, z, q.x, q.z, q.r));
  for (const b of s.blooms) if (t >= b.t0) v = Math.max(v, discInk(x, z, b.x, b.z, bloomRadius(b, t)));
  return v;
}
/** GLSL twin of vnoise / discInk / inkAt (keep in step with the TS above). */
export const INK_GLSL = /* glsl */ `
uniform vec4 uBloom[${MAX_BLOOMS}];   // x, z, r, t0
uniform float uBloomDur[${MAX_BLOOMS}];
uniform int uBloomN;
uniform vec3 uVisited[${MAX_VISITED}]; // x, z, r
uniform int uVisitedN;
uniform float uInkT;
float pfr(float x) { return x - floor(x); }
float ph2(float x, float y) { vec3 p3 = fract(vec3(x, y, x) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return pfr((p3.x + p3.y) * p3.z); }
float pvnoise(vec2 p) {
  vec2 i = floor(p), f = p - i, u = f * f * (3.0 - 2.0 * f);
  float a = ph2(i.x, i.y), b = ph2(i.x + 1.0, i.y), c = ph2(i.x, i.y + 1.0), d = ph2(i.x + 1.0, i.y + 1.0);
  return a + (b - a) * u.x + (c - a) * u.y + (a - b - c + d) * u.x * u.y;
}
float pdisc(vec2 p, vec2 c, float R) {
  if (R <= 1e-4) return 0.0;
  float d = length(p - c);
  float n = pvnoise(vec2(p.x * 1.7 + c.x * 0.31, p.y * 1.7 + c.y * 0.17)) * 0.65 + pvnoise(p * 4.3) * 0.35;
  float Rw = R * (1.0 + ${INK_WARP.toFixed(3)} * (2.0 * n - 1.0));
  return 1.0 - smoothstep(Rw * ${(1 - INK_EDGE).toFixed(3)}, Rw, d);
}
float pinkAt(vec2 p) {
  float v = 0.0;
  for (int i = 0; i < ${MAX_VISITED}; i++) { if (i >= uVisitedN) break; v = max(v, pdisc(p, uVisited[i].xy, uVisited[i].z)); }
  for (int i = 0; i < ${MAX_BLOOMS}; i++) {
    if (i >= uBloomN) break;
    vec4 b = uBloom[i];
    if (uInkT < b.w) continue;
    float k = clamp((uInkT - b.w) / max(1e-3, uBloomDur[i]), 0.0, 1.0);
    v = max(v, pdisc(p, b.xy, b.z * (1.0 - pow(1.0 - k, 3.0))));
  }
  return v;
}
`;

// ---------------------------------------------------------------- printed materials
export type MapUniforms = Record<string, THREE.IUniform>;
export function mapUniforms(m: PaperMapDoc): MapUniforms {
  return {
    uBloom: { value: Array.from({ length: MAX_BLOOMS }, () => new THREE.Vector4()) },
    uBloomDur: { value: new Array(MAX_BLOOMS).fill(1) },
    uBloomN: { value: 0 },
    uVisited: { value: Array.from({ length: MAX_VISITED }, () => new THREE.Vector3()) },
    uVisitedN: { value: 0 },
    uInkT: { value: 0 },
    uWaveT: { value: 0 },
    uRegC: { value: Array.from({ length: 16 }, (_, i) => { const r = m.regions[i]; if (!r) return new THREE.Vector3(1e5, 1e5, 1); const p = project(r.centre, m); return new THREE.Vector3(p.x, p.z, r.radius_deg * m.deg_units); }) },
    uRegLand: { value: Array.from({ length: 16 }, (_, i) => new THREE.Color(m.regions[i]?.palette.land ?? MAPC.region_land)) },
    uRegHigh: { value: Array.from({ length: 16 }, (_, i) => new THREE.Color(m.regions[i]?.palette.highland ?? MAPC.region_highland)) },
    uRegN: { value: Math.min(16, m.regions.length) },
    uPaper: { value: new THREE.Color(m.pencil.paper) },
    uLine: { value: new THREE.Color(m.pencil.line) },
    uHatch: { value: new THREE.Color(m.pencil.hatch) },
    uSeaDeep: { value: new THREE.Color(m.sea.deep) },
    uSeaShallow: { value: new THREE.Color(m.sea.shallow) },
    uEngrave: { value: new THREE.Color(m.sea.engrave) },
  };
}
/** the light a mood throws on the flat map: warm key x sin(elevation) + sky fill (same weights as the travel rig) */
export type SeaLight = { key: { color: string; mul: number; el_deg: number }; fill: { sky: string; mul: number } };
function lightTint(l: SeaLight): THREE.Color {
  const k = new THREE.Color(l.key.color).multiplyScalar(2.6 * l.key.mul * Math.max(0.05, Math.sin(THREE.MathUtils.degToRad(l.key.el_deg))));
  const c = k.add(new THREE.Color(l.fill.sky).multiplyScalar(0.75 * l.fill.mul));
  const lum = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  return c.multiplyScalar(1 / Math.max(1e-4, lum));
}
/**
 * Printed sea colour under a mood (still review 2026-12-11, B15): an orange key on the teal sea made it olive, so it
 * read as land. The sea ink is white-balanced against the mood's light by `keep` (0 = untouched, 1 = fully), at its
 * own luminance: the mood still darkens / warms the frame, the sea stays water.
 */
export function seaUnder(base: string, l: SeaLight, keep = PAPER_MAP.sea.keep_hue ?? 0): THREE.Color {
  const b = new THREE.Color(base), t = lightTint(l);
  const lum = (c: THREE.Color) => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
  const out = new THREE.Color(b.r / Math.pow(t.r, keep), b.g / Math.pow(t.g, keep), b.b / Math.pow(t.b, keep));
  return out.multiplyScalar(lum(b) / Math.max(1e-4, lum(out)));
}
/** hue (deg) of a printed colour as lit by a mood: what the eye reads on the frame */
export function litHueDeg(c: THREE.Color, l: SeaLight): number {
  const t = lightTint(l), hsl = { h: 0, s: 0, l: 0 };
  new THREE.Color(c.r * t.r, c.g * t.g, c.b * t.b).getHSL(hsl);
  return hsl.h * 360;
}
export type PrintKind = "sea" | "shallow" | "land" | "high";
/** A paper material (MeshStandardMaterial, so the key/fill/shadows light it as paper) whose albedo is printed in the
 * shader in world space: crisp at rooftop height and at reveal height alike. */
export function printMaterial(kind: PrintKind, u: MapUniforms): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color: PAL.paper.white, roughness: 1, metalness: 0 });
  mat.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vMapP;")
      .replace("#include <fog_vertex>", "#include <fog_vertex>\nvMapP = (modelMatrix * vec4(transformed, 1.0)).xyz;");
    const body = {
      // engraved sea: layered wave crests with crisp highlights and ocean swirl eddies
      sea: `vec2 p = vMapP.xz;
        float row = p.y * 2.4 + 0.24 * sin(p.x * 2.1 + uWaveT * 0.9);
        float v = abs(pfr(row) - 0.5);
        float dash = step(0.32, pvnoise(vec2(p.x * 1.8 + uWaveT * 0.35, floor(row) * 3.7)));
        float line = (1.0 - smoothstep(0.025, 0.055, v)) * dash;
        float crest = (1.0 - smoothstep(0.015, 0.035, abs(pfr(row + 0.06) - 0.5))) * dash;
        vec3 col = mix(uSeaDeep * 0.94, uSeaDeep * 1.12, pvnoise(p * 0.35) * 0.65 + pvnoise(p * 1.1) * 0.35);
        col = mix(col, uEngrave, line * 0.58);
        col = mix(col, uSeaShallow, crest * 0.26);`,
      shallow: `vec2 p = vMapP.xz;
        vec3 col = mix(uSeaShallow, uSeaShallow * 0.94, pvnoise(p * 1.6));
        float v = abs(pfr(p.y * 3.8 + 0.22 * sin(p.x * 3.6)) - 0.5);
        col = mix(col, uSeaDeep, (1.0 - smoothstep(0.03, 0.055, v)) * 0.28);`,
      land: "",
      high: "",
    }[kind];
    const landBody = `vec2 p = vMapP.xz;
      // region palette: nearest region disc (d / r)
      float bd = 1e9; vec3 cLand = uRegLand[0]; vec3 cHigh = uRegHigh[0];
      for (int i = 0; i < 16; i++) { if (i >= uRegN) break; float d = length(p - uRegC[i].xy) / uRegC[i].z; if (d < bd) { bd = d; cLand = uRegLand[i]; cHigh = uRegHigh[i]; } }
      vec3 inkCol = ${kind === "high" ? "cHigh" : "cLand"} * (0.9 + 0.2 * pvnoise(p * 0.85));
      // terraced sawah contour bands on lowlands, mossy canopy stipple on highlands
      ${kind === "high" ? "inkCol *= 0.88 + 0.22 * pvnoise(p * 4.5);" : "inkCol *= 0.93 + 0.1 * smoothstep(0.35, 0.65, pvnoise(p * 2.2)) + 0.05 * step(0.55, pfr(pvnoise(p * 0.7) * 6.0));"}
      // antique cartographer parchment plan: organic topo contours & warm watercolor island wash
      float topo = 1.0 - smoothstep(0.03, 0.08, abs(pfr(pvnoise(p * 0.55) * 5.0) - 0.5));
      vec3 pencil = mix(mix(uPaper, cLand, 0.36), mix(uPaper, cLand, 0.5), pvnoise(p * 0.45) * 0.7);
      pencil = mix(pencil, uHatch, topo * ${kind === "high" ? "0.26" : "0.14"});
      pencil = mix(pencil, uLine, 0.07 * pvnoise(p * 6.5));
      float ink = pinkAt(p);
      // wet halo: the spreading edge pools rich pigment along the reveal front
      float halo = smoothstep(0.15, 0.6, ink) * (1.0 - smoothstep(0.6, 0.98, ink));
      vec3 col = mix(pencil, inkCol * (1.0 - 0.22 * halo), ink);`;
    sh.fragmentShader = sh.fragmentShader
      .replace("#include <common>", `#include <common>\nvarying vec3 vMapP;\nuniform float uWaveT;\nuniform vec3 uRegC[16]; uniform vec3 uRegLand[16]; uniform vec3 uRegHigh[16]; uniform int uRegN;\nuniform vec3 uPaper; uniform vec3 uLine; uniform vec3 uHatch; uniform vec3 uSeaDeep; uniform vec3 uSeaShallow; uniform vec3 uEngrave;\n${INK_GLSL}`)
      .replace("#include <map_fragment>", `{ ${kind === "land" || kind === "high" ? landBody : body} diffuseColor.rgb *= col; }`);
  };
  mat.customProgramCacheKey = () => `papermap:${kind}`;
  return mat;
}

// ---------------------------------------------------------------- the map
export type PaperMapWorld = {
  root: THREE.Group;
  uniforms: MapUniforms;
  /** top of the land print (y) and of the sea (0) */
  landY: number;
  /** upload the ink state and the scene time (stepped on twos by the caller) */
  setInk: (s: InkState, t: number) => void;
  dispose: () => void;
};
export const LAYER = { sea: 0, shallow: 0.035, land: 0.075, high: 0.115 };
function centroid(pts: XZ[]): XZ {
  let x = 0, z = 0;
  for (const p of pts) { x += p.x; z += p.z; }
  return { x: x / pts.length, z: z / pts.length };
}
/** Flat extruded slab of an outline in map XZ (top face at y = top, `depth` thick). */
function slab(pts: XZ[], top: number, depth: number, mats: THREE.Material[], geos: THREE.BufferGeometry[]): THREE.Mesh {
  // a Shape in (x, -z) so that after rotation.x = -PI/2 the shape's y maps to world -z ... i.e. back onto z
  const shape = polygon(pts.map((p) => [p.x, -p.z] as [number, number]));
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 1 });
  geos.push(g);
  const m = new THREE.Mesh(g, mats);
  m.rotation.x = -Math.PI / 2;
  m.position.y = top - depth;
  m.castShadow = true; m.receiveShadow = true;
  return m;
}
export function buildPaperMap(kit: PaperKit, m: PaperMapDoc = PAPER_MAP): PaperMapWorld {
  const root = new THREE.Group();
  root.name = "paperMap";
  const u = mapUniforms(m);
  const geos: THREE.BufferGeometry[] = [];
  const own: THREE.Material[] = [];
  const mk = (k: PrintKind) => { const x = printMaterial(k, u); own.push(x); return x; };
  const seaM = mk("sea"), shallowM = mk("shallow"), landM = mk("land"), highM = mk("high");
  const edgeLand = kit.face(MAPC.edge_land), edgeShallow = kit.face(MAPC.edge_shallow);
  // sea: one sheet far past every frame edge (no horizon is ever seen from the travel camera)
  const page = mapPageHalf(m);
  const seaG = new THREE.PlaneGeometry(page.x * 2, page.z * 2);
  geos.push(seaG);
  const sea = new THREE.Mesh(seaG, seaM);
  sea.rotation.x = -Math.PI / 2;
  sea.receiveShadow = true;
  root.add(sea);
  const hiPolys: number[][][] = [];
  for (const isl of m.islands) {
    const pts = isl.outline.map((ll) => project(ll, m));
    const c = centroid(pts);
    const grow = (k: number) => pts.map((p) => ({ x: c.x + (p.x - c.x) * k, z: c.z + (p.z - c.z) * k }));
    const span = Math.max(...pts.map((p) => Math.hypot(p.x - c.x, p.z - c.z)));
    root.add(slab(grow(1 + 0.42 / Math.max(0.5, span)), LAYER.shallow, LAYER.shallow, [shallowM, edgeShallow], geos));
    root.add(slab(pts, LAYER.land, LAYER.land - LAYER.shallow + 0.005, [landM, edgeLand], geos));
    // highland: a smaller cut of the same outline, only where it stays wholly on the land (K-shaped islands skip it)
    const hi = grow(0.55);
    if (span > 1.5 && hi.every((p) => pointInPoly(p.x, p.z, pts.map((q) => [q.x, q.z])))) {
      root.add(slab(hi, LAYER.high, LAYER.high - LAYER.land + 0.005, [highM, edgeLand], geos));
      hiPolys.push(hi.map((q) => [q.x, q.z]));
    }
  }
  const onHigh = (x: number, z: number) => hiPolys.some((p) => pointInPoly(x, z, p));
  // relief lakes & rivers (config/paper_world_relief.json): cut shallow-water slabs & flowing paper ribbons on land
  for (const l of PAPER_RELIEF.lakes) {
    const c = project(l.at, m), rr = l.radius_deg * m.deg_units;
    const pts = Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      const w = rr * (0.82 + 0.22 * Math.sin(a * 3 + c.x));
      return { x: c.x + Math.cos(a) * w, z: c.z + Math.sin(a) * w * 0.85 };
    });
    const top = (onHigh(c.x, c.z) ? LAYER.high : LAYER.land) + 0.008;
    root.add(slab(pts, top, 0.014, [shallowM, edgeShallow], geos));
  }
  const stepDist = (DRESS.map.relief?.river_step_deg ?? 0.08) * m.deg_units;
  for (const r of PAPER_RELIEF.rivers) {
    const raw = r.path.map((ll) => { const p = project(ll, m); return new THREE.Vector3(p.x, 0, p.z); });
    const curve = new THREE.CatmullRomCurve3(raw);
    const n = Math.max(8, Math.ceil(curve.getLength() / Math.max(0.05, stepDist)));
    const hw = Math.max(0.04, 0.5 * r.width_deg * m.deg_units);
    const pos: number[] = [], norm: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const k = i / n, p = curve.getPointAt(k), tg = curve.getTangentAt(k).normalize();
      const nx = -tg.z, nz = tg.x, w = hw * (0.55 + 0.55 * k);
      for (const sgn of [-1, 1]) {
        const vx = p.x + nx * sgn * w, vz = p.z + nz * sgn * w;
        const vy = (onHigh(vx, vz) ? LAYER.high : LAYER.land) + 0.006;
        pos.push(vx, vy, vz); norm.push(0, 1, 0); uv.push(k, sgn > 0 ? 1 : 0);
      }
      if (i > 0) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    geos.push(g);
    const rib = new THREE.Mesh(g, shallowM);
    rib.receiveShadow = true;
    root.add(rib);
  }
  const setInk = (s: InkState, t: number) => uploadInk(u, s, t);
  return { root, uniforms: u, landY: LAYER.land, setInk, dispose: () => { geos.forEach((g) => g.dispose()); own.forEach((x) => x.dispose()); } };
}

/** Diegetic cartographic island, region & strait labels (config/paper_map.json map_labels) printed on textured paper scrolls. */
export function buildMapLabels(kit: PaperKit, m: PaperMapDoc = PAPER_MAP): { root: THREE.Group; dispose: () => void } {
  const root = new THREE.Group();
  root.name = "map:labels";
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];
  const texs: THREE.Texture[] = [];
  const ML = PAL.travel.map_label;
  for (const lbl of m.map_labels ?? []) {
    const p = project(lbl.at, m);
    const w = (lbl.width_deg ?? 2.2) * m.deg_units;
    const h = w * (lbl.kind === "sea" ? 0.2 : 0.23);
    const cv = document.createElement("canvas");
    cv.width = 2048;
    cv.height = 512;
    const ctx = isHeadlessPaperGeom() ? null : cv.getContext("2d");
    if (ctx) {
      if (lbl.kind !== "sea") {
        ctx.fillStyle = ML.fill;
        ctx.fillRect(0, 0, cv.width, cv.height);
        // subtle antique parchment speckle & double border
        const R = rng(lbl.text.length * 131 + Math.round(lbl.at[0] * 10));
        ctx.fillStyle = ML.border;
        for (let k = 0; k < 240; k++) {
          ctx.globalAlpha = 0.08 + 0.1 * R();
          ctx.fillRect(R() * cv.width, R() * cv.height, 4 + R() * 8, 2 + R() * 4);
        }
        ctx.globalAlpha = 0.85;
        ctx.strokeStyle = ML.border;
        ctx.lineWidth = 14;
        ctx.strokeRect(20, 20, cv.width - 40, cv.height - 40);
        ctx.strokeStyle = ML.accent;
        ctx.lineWidth = 5;
        ctx.strokeRect(42, 42, cv.width - 84, cv.height - 84);
        ctx.globalAlpha = 1;
      } else {
        ctx.clearRect(0, 0, cv.width, cv.height);
      }
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const fSize = lbl.kind === "island" ? 190 : lbl.kind === "region" ? 155 : 145;
      ctx.font = lbl.kind === "sea" ? `italic 700 ${fSize}px Georgia, "Times New Roman", serif` : `700 ${fSize}px Georgia, "Times New Roman", serif`;
      if (lbl.kind === "sea") {
        ctx.strokeStyle = m.sea.engrave;
        ctx.lineWidth = 12;
        ctx.globalAlpha = 0.35;
        ctx.strokeText(lbl.text, cv.width / 2, cv.height / 2);
        ctx.globalAlpha = 0.82;
        ctx.fillStyle = ML.sea_ink;
        ctx.fillText(lbl.text, cv.width / 2, cv.height / 2);
      } else {
        ctx.fillStyle = ML.ink;
        ctx.fillText(lbl.text, cv.width / 2, cv.height / 2 + 6);
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    texs.push(tex);
    const holder = new THREE.Group();
    const yBase = lbl.kind === "sea" ? LAYER.sea + 0.014 : LAYER.high + 0.035;
    holder.position.set(p.x, yBase, p.z);
    holder.rotation.y = THREE.MathUtils.degToRad(lbl.rot_deg ?? 0);
    if (lbl.kind !== "sea") {
      const sh = polygon([[-w * 0.5, -h * 0.5], [w * 0.5, -h * 0.5], [w * 0.5, h * 0.5], [-w * 0.5, h * 0.5]]);
      const base = kit.extrude(sh, 0.045, ML.border);
      base.rotation.x = -Math.PI / 2;
      base.castShadow = true;
      base.receiveShadow = true;
      holder.add(base);
    }
    const faceGeo = new THREE.PlaneGeometry(w * 0.98, h * 0.96);
    geos.push(faceGeo);
    const faceMat = new THREE.MeshStandardMaterial({
      map: tex,
      roughness: 1,
      metalness: 0,
      transparent: lbl.kind === "sea",
      depthWrite: lbl.kind !== "sea",
    });
    mats.push(faceMat);
    const face = new THREE.Mesh(faceGeo, faceMat);
    face.rotation.x = -Math.PI / 2;
    face.position.y = lbl.kind === "sea" ? 0.002 : 0.025;
    face.receiveShadow = true;
    holder.add(face);
    root.add(holder);
  }
  return { root, dispose: () => { geos.forEach((g) => g.dispose()); mats.forEach((x) => x.dispose()); texs.forEach((t) => t.dispose()); } };
}

/** Archipelago relief mountains + volcano smoke puffs (config/paper_world_relief.json), tagged separate from ground. */
export function buildMapRelief(kit: PaperKit, corridor: XZ[] = [], keepClear = 1.0, m: PaperMapDoc = PAPER_MAP, r: PaperReliefDoc = PAPER_RELIEF) {
  const root = new THREE.Group();
  root.name = "map:relief";
  const cfg = DRESS.map.relief;
  const hiPolys = m.islands.map((isl) => {
    const pts = isl.outline.map((ll) => project(ll, m)), c = centroid(pts);
    const hi = pts.map((p) => ({ x: c.x + (p.x - c.x) * 0.55, z: c.z + (p.z - c.z) * 0.55 }));
    const span = Math.max(...pts.map((p) => Math.hypot(p.x - c.x, p.z - c.z)));
    return span > 1.5 && hi.every((p) => pointInPoly(p.x, p.z, pts.map((q) => [q.x, q.z]))) ? hi.map((q) => [q.x, q.z]) : null;
  }).filter((p): p is number[][] => p !== null);
  const byKey = new Map<string, { x: number; y: number; z: number; yaw: number; s: number }[]>();
  const smokes: { obj: THREE.Object3D; y0: number; phase: number }[] = [];
  r.mountains.forEach((mt, i) => {
    const p = project(mt.at, m);
    if (corridor.some((c) => Math.hypot(c.x - p.x, c.z - p.z) < keepClear)) return;
    const reg = regionAt(mt.at, m) ?? m.regions[0];
    const recipe = cfg.mountain_recipes[mt.kind] ?? "gunung_api";
    const key = `${recipe}|${reg.id}`;
    const y = hiPolys.some((hp) => pointInPoly(p.x, p.z, hp)) ? LAYER.high : LAYER.land;
    const list = byKey.get(key) ?? [];
    const s = 0.85 + 0.35 * ((i * 7 % 11) / 10);
    list.push({ x: p.x, y, z: p.z, yaw: (i * 1.9) % (Math.PI * 2), s });
    byKey.set(key, list);
    if (mt.kind === "gunung_api" && i % 2 === 0) {
      const sm = buildRecipe(kit, cfg.smoke_recipe, { seed: 200 + i, region: reg.palette });
      sm.scale.setScalar(cfg.smoke_scale * 0.45);
      const y0 = y + cfg.mountain_h * s * 0.88;
      sm.position.set(p.x, y0, p.z);
      root.add(sm);
      smokes.push({ obj: sm, y0, phase: i * 1.1 });
    }
  });
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), tr = new THREE.Vector3();
  for (const [key, list] of byKey) {
    const [recipe, regId] = key.split("|");
    const pal = (m.regions.find((x) => x.id === regId) ?? m.regions[0]).palette;
    const inst = instanceRecipe(kit, recipe, list.length, { seed: 31, region: pal });
    const unitK = cfg.mountain_h / Math.max(1e-3, inst.size.y);
    list.forEach((p, idx) => {
      const k = unitK * p.s;
      inst.set(idx, mx.compose(tr.set(p.x, p.y, p.z), q.setFromEuler(e.set(0, p.yaw, 0)), sc.set(k, k, k)));
    });
    inst.commit();
    root.add(inst.root);
  }
  root.traverse((o) => { o.castShadow = false; o.receiveShadow = true; });
  const update = (wt: number) => {
    for (const s of smokes) {
      s.obj.position.y = s.y0 + Math.sin(wt * 1.3 + s.phase) * 0.14;
      s.obj.rotation.y = s.phase + Math.sin(wt * 0.8 + s.phase) * 0.18;
    }
  };
  return { root, update };
}
/** Write an ink state + the (stepped) scene time into a set of print uniforms. */
export function uploadInk(u: MapUniforms, s: InkState, t: number) {
  {
    const n = Math.min(MAX_BLOOMS, s.blooms.length);
    for (let i = 0; i < n; i++) {
      const b = s.blooms[i];
      (u.uBloom.value as THREE.Vector4[])[i].set(b.x, b.z, b.r, b.t0);
      (u.uBloomDur.value as number[])[i] = b.dur;
    }
    u.uBloomN.value = n;
    const nv = Math.min(MAX_VISITED, s.visited.length);
    for (let i = 0; i < nv; i++) (u.uVisited.value as THREE.Vector3[])[i].set(s.visited[i].x, s.visited[i].z, s.visited[i].r);
    u.uVisitedN.value = nv;
    u.uInkT.value = t;
    u.uWaveT.value = t;
  }
}
/** Ink state for a set of visited regions (each region disc fully inked). */
export function visitedInk(ids: string[], m: PaperMapDoc = PAPER_MAP): InkState["visited"] {
  return ids.map((id) => { const r = regionById(id, m); const p = project(r.centre, m); return { x: p.x, z: p.z, r: r.radius_deg * m.deg_units * 1.15 }; });
}

// ---------------------------------------------------------------- scatter + landmarks (pop-up on inked ground only)
export const RISE_S = 0.4;          // fold-up time of a piece once its ground is inked
export const INK_FULL = 0.999;      // "fully inked"
export type ScatterPiece = { kind: "tree" | "house" | LandmarkKind; x: number; z: number; r: number; yaw: number; s: number; riseT0: number; recipe?: string; region?: string };
/** Footprint samples: centre + 4 points on the footprint circle. */
export function footprintInk(st: InkState, p: { x: number; z: number; r: number }, t: number): number {
  let v = inkAt(st, p.x, p.z, t);
  for (let i = 0; i < 4; i++) v = Math.min(v, inkAt(st, p.x + Math.cos(i * Math.PI / 2) * p.r, p.z + Math.sin(i * Math.PI / 2) * p.r, t));
  return v;
}
/** First stepped time in [t0, t1] at which the piece's whole footprint is inked (Infinity: never). */
export function firstFullInk(st: InkState, p: { x: number; z: number; r: number }, t0: number, t1: number, stepFps: number): number {
  if (footprintInk(st, p, t0) >= INK_FULL) return -Infinity;
  for (let t = stepped(t0, stepFps); t <= t1 + 1e-6; t += 1 / stepFps) if (footprintInk(st, p, t) >= INK_FULL) return t;
  return Infinity;
}
/** Fold-up progress 0..1 at time t (stepped on twos: the world under the plane lives at the stop-motion rate). */
export function riseProgress(p: ScatterPiece, t: number, stepFps: number): number {
  if (p.riseT0 === -Infinity) return 1;
  if (!Number.isFinite(p.riseT0)) return 0;
  const k = (stepped(t, stepFps) - p.riseT0) / RISE_S;
  return Math.min(1, Math.max(0, k));
}
export const easeOutBack = (p: number) => { const c = 1.7; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };

export type Scatter = { root: THREE.Group; pieces: ScatterPiece[]; update: (t: number) => void; dispose: () => void };
/**
 * Villages + trees on the land along a corridor (route samples, half width in map units) and every landmark of the
 * listed regions. Instanced (one draw per part). riseT0 per piece comes from the ink state over [0, duration].
 */
/** half size of the printed sea sheet (map units, centred on the origin): what the lens may see before the void */
export function mapPageHalf(m: PaperMapDoc = PAPER_MAP): { x: number; z: number } {
  return { x: ((m.bounds.lon[1] - m.bounds.lon[0]) * m.deg_units * 3) / 2, z: ((m.bounds.lat[1] - m.bounds.lat[0]) * m.deg_units * 5) / 2 };
}

export function buildScatter(kit: PaperKit, corridor: XZ[], halfWidth: number, st: InkState, duration: number, stepFps: number, opts: { seed?: number; cell?: number; landmarkRegions?: string[]; landY?: number } = {}, m: PaperMapDoc = PAPER_MAP): Scatter {
  const r = rng(opts.seed ?? 11);
  const DM = DRESS.map;
  const cell = opts.cell ?? DM.cell;
  const landY = opts.landY ?? LAYER.land;
  const polys = m.islands.map((i) => i.outline.map((ll) => { const p = project(ll, m); return [p.x, p.z]; }));
  const land = (x: number, z: number) => polys.some((p) => pointInPoly(x, z, p));
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
  for (const p of corridor) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
  const near = (x: number, z: number) => corridor.some((p) => Math.hypot(p.x - x, p.z - z) < halfWidth);
  const pieces: ScatterPiece[] = [];
  for (let gx = Math.floor((x0 - halfWidth) / cell); gx <= Math.ceil((x1 + halfWidth) / cell); gx++) {
    for (let gz = Math.floor((z0 - halfWidth) / cell); gz <= Math.ceil((z1 + halfWidth) / cell); gz++) {
      const x = (gx + 0.2 + 0.6 * r()) * cell, z = (gz + 0.2 + 0.6 * r()) * cell;
      const roll = r(), yaw = r() * Math.PI * 2, s = 0.8 + 0.4 * r();
      if (!near(x, z) || !land(x, z)) continue;
      // villages cluster (low-frequency noise), forest elsewhere, some cells stay open field
      const village = vnoise(x * 0.45, z * 0.45) > DM.village_noise;
      if (roll < (village ? DM.open_share[0] : DM.open_share[1])) continue;
      const kind = village && roll < 0.75 ? "house" : "tree";
      const region = regionAt(unproject({ x, z }, m), m)?.id ?? "default";
      const recipe = pickMapRecipe(kind === "house" ? "houses" : "flora", region, r());
      pieces.push({ kind, x, z, r: kind === "house" ? 0.07 * s : 0.06 * s, yaw, s, riseT0: 0, recipe, region });
    }
  }
  for (const id of opts.landmarkRegions ?? []) {
    for (const l of regionById(id, m).landmarks) {
      const p = project(l.at, m);
      pieces.push({ kind: l.kind, x: p.x, z: p.z, r: l.kind === "gunung_api" ? 0.3 : 0.14, yaw: 0, s: 1, riseT0: 0 });
    }
  }
  // a boat floats: it is never inked (sea), it rises with the first ink of its region instead
  for (const p of pieces) {
    if (SEA_LANDMARKS.includes(p.kind as LandmarkKind)) {
      const reg = regionAt(unproject(p, m), m);
      const c = reg ? project(reg.centre, m) : p;
      p.riseT0 = firstFullInk(st, { x: c.x, z: c.z, r: 0 }, 0, duration, stepFps);
    } else p.riseT0 = firstFullInk(st, p, 0, duration, stepFps);
  }
  // ---- geometry: every piece is a recipe (config/paper_dressing.json), instanced per (recipe, region palette)
  const root = new THREE.Group();
  root.name = "paperScatter";
  const geos: THREE.BufferGeometry[] = [];
  const groups = new Map<string, ScatterPiece[]>();
  for (const p of pieces) if (p.recipe) groups.set(`${p.recipe}|${p.region}`, [...(groups.get(`${p.recipe}|${p.region}`) ?? []), p]);
  const parts: { inst: ReturnType<typeof instanceRecipe>; of: ScatterPiece[]; k: number }[] = [];
  for (const [key, of] of groups) {
    const [recipe, region] = key.split("|");
    const pal = (m.regions.find((x) => x.id === region) ?? m.regions[0]).palette;
    const inst = instanceRecipe(kit, recipe, of.length, { seed: 3, region: pal });
    // metres -> map units; flora a little larger so a forest reads from the travel camera
    const k = DM.units_per_m * (of[0].kind === "tree" ? DM.flora_scale : 1);
    root.add(inst.root);
    parts.push({ inst, of, k });
  }
  // landmarks: one recipe each, scaled to the landmark height on the map
  const marks = pieces.filter((p) => p.kind !== "tree" && p.kind !== "house");
  const markObjs = marks.map((p) => {
    const id = (DM.landmarks as Record<string, string>)[p.kind] ?? p.kind;
    const o = buildRecipe(kit, id, { seed: Math.round(p.x * 7 + p.z), region: regionAt(unproject(p, m), m)?.palette ?? m.regions[0].palette });
    const h = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3()).y;
    const wrap = new THREE.Group();
    // what landmark of which region (the tier gate looks for the destination's landmark on screen, paperTiers.ts)
    wrap.userData.landmark = p.kind;
    wrap.userData.region = regionAt(unproject(p, m), m)?.id ?? null;
    wrap.add(o);
    o.scale.setScalar(DM.landmark_h * (p.kind === "gunung_api" ? 1.6 : 1) / Math.max(1e-3, h));
    root.add(wrap);
    return wrap;
  });
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3();
  const place = (p: ScatterPiece, t: number, out: THREE.Matrix4) => {
    const k = riseProgress(p, t, stepFps);
    const sea = SEA_LANDMARKS.includes(p.kind as LandmarkKind);
    // folded flat on the page until its ground is inked, then it hinges up on its base (overshoots a little)
    const e = k <= 0 ? 0 : easeOutBack(k);
    E.set(-(1 - e) * Math.PI / 2, p.yaw, 0, "YXZ");
    Q.setFromEuler(E);
    S.setScalar(k <= 0 ? 1e-4 : p.s);
    P.set(p.x, sea ? 0.004 : landY, p.z);
    return out.compose(P, Q, S);
  };
  const KS = new THREE.Matrix4();
  const update = (t: number) => {
    for (const part of parts) {
      KS.makeScale(part.k, part.k, part.k);
      part.of.forEach((p, i) => part.inst.set(i, place(p, t, M4).multiply(KS)));
      part.inst.commit();
    }
    marks.forEach((p, i) => { place(p, t, M4); M4.decompose(markObjs[i].position, markObjs[i].quaternion, markObjs[i].scale); });
  };
  update(0);
  return { root, pieces, update, dispose: () => geos.forEach((g) => g.dispose()) };
}

// ---------------------------------------------------------------- landmarks (map scale: ~0.2-0.6 units tall)
/** One Nusantara landmark as a small paper model, origin at its base centre, crossed cards so it reads from any
 * azimuth of the travel camera. */
export function buildLandmark(kit: PaperKit, kind: LandmarkKind, pal: MapRegion["palette"], seed: number): THREE.Group {
  const g = new THREE.Group();
  g.name = `landmark:${kind}`;
  const T = 0.008;
  const card = (shape: THREE.Shape, color: string, crossIt = true, y = 0) => {
    const a = kit.extrude(shape, T, color); a.position.y = y; g.add(a);
    if (crossIt) { const b = kit.extrude(shape, T, color); b.rotation.y = Math.PI / 2; b.position.y = y; g.add(b); }
  };
  const box = (w: number, h: number, d: number, color: string, y = 0) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [kit.face(color), kit.face(color), kit.face(color), kit.face(color), kit.face(color), kit.face(color)]);
    m.position.y = y + h / 2; m.castShadow = m.receiveShadow = true; g.add(m); return m;
  };
  if (kind === "gunung_api") {
    // stacked paper contour layers, a crater, a puff of paper smoke
    const layers = LMK.gunung_api.layers;
    layers.forEach((c, i) => {
      const k = 1 - i * 0.18;
      const s = polygon(Array.from({ length: 14 }, (_, j) => { const a = (j / 14) * Math.PI * 2; const rr = 0.34 * k * (0.88 + 0.12 * Math.sin(a * 3 + seed)); return [Math.cos(a) * rr, Math.sin(a) * rr] as [number, number]; }));
      const m = kit.extrude(s, 0.05, c); m.rotation.x = -Math.PI / 2; m.position.y = 0.025 + i * 0.05; g.add(m);
    });
    const smoke = kit.extrude(puffs(0.18, 0.12, 3, seed), T, LMK.gunung_api.smoke); smoke.position.y = 0.27; g.add(smoke);
  } else if (kind === "rumah_gadang") {
    box(0.22, 0.08, 0.1, LMK.rumah_gadang.body, 0.03);
    box(0.24, 0.03, 0.12, LMK.rumah_gadang.plinth, 0);
    // the horned roof: a saddle with four rising tips
    const roof = new THREE.Shape();
    roof.moveTo(-0.17, 0); roof.lineTo(0.17, 0); roof.lineTo(0.2, 0.13); roof.quadraticCurveTo(0.1, 0.05, 0.05, 0.08); roof.lineTo(0, 0.1);
    roof.lineTo(-0.05, 0.08); roof.quadraticCurveTo(-0.1, 0.05, -0.2, 0.13); roof.closePath();
    card(roof, LMK.rumah_gadang.roof, false, 0.11);
    const r2 = kit.extrude(roof, T, LMK.rumah_gadang.roof); r2.position.set(0, 0.11, -0.05); g.add(r2);
  } else if (kind === "joglo") {
    box(0.2, 0.06, 0.18, LMK.joglo.base, 0);
    // tiered pyramid roof (tajug / joglo): a steep centre over a wide shallow skirt
    for (const [w, h, y] of [[0.3, 0.05, 0.06], [0.14, 0.08, 0.1]] as const) {
      const s = polygon([[-w / 2, 0], [w / 2, 0], [w * 0.18, h], [-w * 0.18, h]]);
      card(s, pal.roof, true, y);
    }
  } else if (kind === "candi") {
    for (let i = 0; i < 5; i++) box(0.3 - i * 0.055, 0.045, 0.3 - i * 0.055, LMK.candi.tiers[i % 2], i * 0.045);
    card(polygon([[-0.03, 0], [0.03, 0], [0, 0.12]]), LMK.candi.spire, true, 0.225);
  } else if (kind === "pura") {
    box(0.12, 0.04, 0.12, LMK.pura.base, 0);
    for (let i = 0; i < 5; i++) card(polygon([[-0.11 + i * 0.018, 0], [0.11 - i * 0.018, 0], [0, 0.04]]), LMK.pura.roofs, true, 0.04 + i * 0.045);
  } else if (kind === "rumah_betang") {
    for (const x of [-0.18, -0.06, 0.06, 0.18]) box(0.012, 0.06, 0.012, LMK.rumah_betang.posts, 0).position.x = x;
    box(0.46, 0.06, 0.09, LMK.rumah_betang.body, 0.06);
    card(polygon([[-0.25, 0], [0.25, 0], [0.2, 0.07], [-0.2, 0.07]]), pal.roof, false, 0.12);
  } else if (kind === "tongkonan") {
    box(0.1, 0.07, 0.08, LMK.tongkonan.body, 0.03);
    const roof = new THREE.Shape();
    roof.moveTo(-0.08, 0); roof.lineTo(0.08, 0); roof.quadraticCurveTo(0.14, 0.06, 0.2, 0.16); roof.quadraticCurveTo(0, 0.07, -0.2, 0.16); roof.quadraticCurveTo(-0.14, 0.06, -0.08, 0);
    card(roof, LMK.tongkonan.roof, false, 0.1);
  } else if (kind === "honai") {
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.06, 10), kit.face(LMK.honai.wall)); wall.position.y = 0.03; wall.castShadow = true; g.add(wall);
    const roof = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), kit.face(LMK.honai.roof)); roof.position.y = 0.055; roof.castShadow = true; g.add(roof);
  } else if (kind === "pinisi") {
    const hull = new THREE.Shape();
    hull.moveTo(-0.16, 0.03); hull.lineTo(0.18, 0.05); hull.lineTo(0.12, 0); hull.lineTo(-0.12, 0); hull.closePath();
    const h = kit.extrude(hull, 0.05, LMK.pinisi.hull); h.rotation.y = Math.PI / 2; g.add(h);
    for (const [z, hgt] of [[-0.04, 0.2], [0.06, 0.16]] as const) {
      const sail = kit.extrude(polygon([[0, 0], [0.09, 0], [0, hgt]]), T, LMK.pinisi.sail); sail.rotation.y = Math.PI / 2; sail.position.set(0, 0.04, z); g.add(sail);
    }
  }
  g.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}
