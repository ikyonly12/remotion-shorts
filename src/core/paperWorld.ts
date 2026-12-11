// Paper-world 3D kit (style card: docs/style_lab/paperworld/STYLE_CARD_paperworld3d.md).
// Every object is a 2D shape with a thin extrusion: matte fibre face, pale cream cut edge, soft shadows.
// ALL look numbers come from ONE file: config/looks.json -> engine_looks.paper_diorama3d (resolvePaperLook).
// Deterministic: no Math.random, every texture is generated from a seeded RNG, so a frame renders the same twice.
import * as THREE from "three";
import { Effect, BlendFunction } from "postprocessing";
import { Uniform } from "three";
import looksJson from "../../config/looks.json";
import { PAL } from "./paperStylePack";
import { isHeadlessPaperGeom } from "./paperHeadless";

// ---------------------------------------------------------------- look parameters
export type PaperLook = {
  version: string;
  status: string;
  edge: { color: string; depth_scale: number };
  /** px = fibre texture size (square). The pre-render texel gate ([PAPER_TEXEL_LOW], findings C11 / J2) measures the
   *  close-ups against it: a lead's head filling the frame needs >= 1 texel per screen pixel. */
  fibre: { tile_m: number; strength: number; bump: number; streak: number; seed: number; px: number };
  light: {
    key: { color: string; intensity: number; az_deg: number; el_deg: number };
    fill: { sky: string; ground: string; intensity: number };
    shadow: { radius: number; map: number; bias: number; normal_bias: number };
    night: { key_color: string; key_intensity: number; fill_sky: string; fill_ground: string; fill_intensity: number; practical_color: string; practical_intensity: number };
    glow: { color: string; intensity: number; light: number };
  };
  grade: { lift: number; gamma: number; gain: number; saturation: number; warm_shadows: number[]; warm_highlights: number[]; exposure: number; night_tint: number[]; night_exposure: number; tone: "aces" | "neutral" | "agx" };
  dof: { c_inf: number; max_coc: number; near_scale: number };
  bloom: { intensity: number; threshold: number; smoothing: number };
  vignette: { strength: number; softness: number };
  grain: { amount: number; cell_px: number };
  camera: { fov: number; speed_scale: number };
  /** living paper (src/core/paperMotion.ts): stepped set motion, wind, pop-up assembly, puppet idle */
  motion: { fps: number; wind_deg: number; wind_period_s: number; wind_wave_m: number; spin_period_s: number; idle_deg: number; flicker: number; popup_s: number; popup_stagger_s: number; blink_period_s: number };
};
export type DeepPartial<T> = { [K in keyof T]?: T[K] extends number[] ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K] };

const BASE_LOOK = (looksJson as unknown as { engine_looks: { paper_diorama3d: PaperLook } }).engine_looks.paper_diorama3d;

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
function deepMerge<T>(base: T, over: unknown): T {
  if (!isObj(over)) return base;
  const out: Record<string, unknown> = { ...(base as Record<string, unknown>) };
  for (const [k, v] of Object.entries(over)) {
    if (!(k in out)) throw new Error(`[PAPER_LOOK_UNKNOWN_KEY] override key "${k}" is not in paper_diorama3d — FIX: use a key from config/looks.json engine_looks.paper_diorama3d`);
    out[k] = isObj(v) && isObj(out[k]) ? deepMerge(out[k], v) : v;
  }
  return out as T;
}
/** The look file plus an optional sweep override (input props). Unknown keys throw, so a typo cannot pass silently. */
export const resolvePaperLook = (override?: DeepPartial<PaperLook>): PaperLook => deepMerge(BASE_LOOK, override);

// ---------------------------------------------------------------- deterministic RNG + fibre texture
export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Tileable value noise with period (px, py) lattice cells over a TEX x TEX texture. */
function periodicNoise(r: () => number, px: number, py: number, TEX: number): Float32Array {
  const lat = new Float32Array(px * py).map(() => r());
  const out = new Float32Array(TEX * TEX);
  for (let y = 0; y < TEX; y++) {
    const fy = (y / TEX) * py, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
    for (let x = 0; x < TEX; x++) {
      const fx = (x / TEX) * px, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx);
      const a = lat[(iy % py) * px + (ix % px)], b = lat[(iy % py) * px + ((ix + 1) % px)];
      const c = lat[((iy + 1) % py) * px + (ix % px)], d = lat[((iy + 1) % py) * px + ((ix + 1) % px)];
      out[y * TEX + x] = (a + (b - a) * sx) * (1 - sy) + (c + (d - c) * sx) * sy;
    }
  }
  return out;
}

type FibreTex = { map: THREE.CanvasTexture; bump: THREE.CanvasTexture };
const fibreCache = new Map<string, FibreTex>();
/** Paper fibre: soft multi-scale cloudiness + fine anisotropic fibres in two directions. 0..1 field, tileable. */
export function fibreTextures(look: PaperLook): FibreTex {
  const f = look.fibre, TEX = f.px;
  const key = `${f.seed}:${f.strength}:${f.streak}:${f.tile_m}:${TEX}`;
  const hit = fibreCache.get(key);
  if (hit) return hit;
  if (isHeadlessPaperGeom()) {
    const mkStub = (srgb: boolean) => {
      const cv = document.createElement("canvas");
      cv.width = cv.height = TEX;
      const t = new THREE.CanvasTexture(cv);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(1 / f.tile_m, 1 / f.tile_m);
      t.anisotropy = 4;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const out = { map: mkStub(true), bump: mkStub(false) };
    fibreCache.set(key, out);
    return out;
  }
  const r = rng(f.seed);
  const layers: [number, number, number][] = [[4, 4, 0.35], [16, 16, 0.25], [64, 64, 0.2], [256, 16, 0.5 * f.streak], [16, 256, 0.35 * f.streak], [256, 256, 0.15]];
  const field = new Float32Array(TEX * TEX);
  let wsum = 0;
  for (const [px, py, w] of layers) {
    const n = periodicNoise(r, px, py, TEX);
    for (let i = 0; i < field.length; i++) field[i] += n[i] * w;
    wsum += w;
  }
  const mk = (fn: (v: number) => number) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = TEX;
    const ctx = cv.getContext("2d")!;
    const img = ctx.createImageData(TEX, TEX);
    for (let i = 0; i < field.length; i++) {
      const g = Math.round(255 * Math.max(0, Math.min(1, fn(field[i] / wsum))));
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = g;
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / f.tile_m, 1 / f.tile_m);
    t.anisotropy = 4;
    return t;
  };
  // albedo: 1 - strength * (noise centred) -> paper never darker than (1 - strength)
  const map = mk((v) => 1 - f.strength * (0.5 + (v - 0.5) * 1.8));
  map.colorSpace = THREE.SRGBColorSpace;
  const bump = mk((v) => v);
  const out = { map, bump };
  fibreCache.set(key, out);
  return out;
}

// ---------------------------------------------------------------- materials
export type PaperKit = {
  look: PaperLook;
  face: (color: string, opts?: { emissive?: string; emissiveIntensity?: number; side?: THREE.Side }) => THREE.MeshStandardMaterial;
  edge: () => THREE.MeshStandardMaterial;
  extrude: (shape: THREE.Shape, depth: number, color: string, opts?: { edgeColor?: string; emissive?: string; emissiveIntensity?: number; segments?: number }) => THREE.Mesh;
  dispose: () => void;
};

export function createPaperKit(look: PaperLook): PaperKit {
  const tex = fibreTextures(look);
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const geos: THREE.BufferGeometry[] = [];
  const face: PaperKit["face"] = (color, opts = {}) => {
    const k = `f:${color}:${opts.emissive ?? ""}:${opts.emissiveIntensity ?? 0}:${opts.side ?? 0}`;
    let m = mats.get(k);
    if (!m) {
      m = new THREE.MeshStandardMaterial({
        color: new THREE.Color(color), map: tex.map, bumpMap: tex.bump, bumpScale: look.fibre.bump,
        roughness: 1, metalness: 0, side: opts.side ?? THREE.FrontSide,
        ...(opts.emissive ? { emissive: new THREE.Color(opts.emissive), emissiveIntensity: opts.emissiveIntensity ?? 1 } : {}),
      });
      mats.set(k, m);
    }
    return m;
  };
  const edge = () => face(look.edge.color);
  const extrude: PaperKit["extrude"] = (shape, depth, color, opts = {}) => {
    const d = depth * look.edge.depth_scale;
    const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false, curveSegments: opts.segments ?? 20 });
    g.translate(0, 0, -d / 2);
    geos.push(g);
    const sideMat = opts.edgeColor ? face(opts.edgeColor) : edge();
    const m = new THREE.Mesh(g, [face(color, { emissive: opts.emissive, emissiveIntensity: opts.emissiveIntensity }), sideMat]);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };
  return {
    look, face, edge, extrude,
    dispose: () => { mats.forEach((m) => m.dispose()); geos.forEach((g) => g.dispose()); },
  };
}

// ---------------------------------------------------------------- shapes (origin = bottom centre unless noted)
export function roundRect(w: number, h: number, r: number, cx = 0, y0 = 0): THREE.Shape {
  const s = new THREE.Shape();
  roundRectPath(s, w, h, r, cx, y0);
  return s;
}
function roundRectPath(p: THREE.Path, w: number, h: number, r: number, cx: number, y0: number) {
  const x0 = cx - w / 2, x1 = cx + w / 2, y1 = y0 + h;
  const rr = Math.min(r, w / 2, h / 2);
  p.moveTo(x0 + rr, y0);
  p.lineTo(x1 - rr, y0); p.quadraticCurveTo(x1, y0, x1, y0 + rr);
  p.lineTo(x1, y1 - rr); p.quadraticCurveTo(x1, y1, x1 - rr, y1);
  p.lineTo(x0 + rr, y1); p.quadraticCurveTo(x0, y1, x0, y1 - rr);
  p.lineTo(x0, y0 + rr); p.quadraticCurveTo(x0, y0, x0 + rr, y0);
  return p;
}
export const rectHole = (w: number, h: number, r: number, cx: number, y0: number) => roundRectPath(new THREE.Path(), w, h, r, cx, y0);

/** Rectangle with a round top: doors, windows, portals. */
export function arch(w: number, h: number, cx = 0, y0 = 0): THREE.Shape {
  return archPath(new THREE.Shape(), w, h, cx, y0) as THREE.Shape;
}
function archPath(p: THREE.Path, w: number, h: number, cx: number, y0: number) {
  const r = w / 2, x0 = cx - r, x1 = cx + r, yc = y0 + Math.max(h - r, 0);
  p.moveTo(x0, y0); p.lineTo(x1, y0); p.lineTo(x1, yc);
  p.absarc(cx, yc, r, 0, Math.PI, false);
  p.lineTo(x0, y0);
  return p;
}
export const archHole = (w: number, h: number, cx: number, y0: number) => archPath(new THREE.Path(), w, h, cx, y0);

export function circle(r: number, cx = 0, cy = 0): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(cx, cy, r, 0, Math.PI * 2, false);
  return s;
}
export function ellipse(rx: number, ry: number, cx = 0, cy = 0): THREE.Shape {
  const s = new THREE.Shape();
  s.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, false, 0);
  return s;
}
export function ring(r0: number, r1: number): THREE.Shape {
  const s = circle(r1);
  const h = new THREE.Path();
  h.absarc(0, 0, r0, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
}
export function star(n: number, ro: number, ri: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i <= n * 2; i++) {
    const a = Math.PI / 2 + (i * Math.PI) / n, r = i % 2 ? ri : ro;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return s;
}
export function polygon(pts: [number, number][]): THREE.Shape {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}
/** Paper cloud / tree crown: a row of overlapping circles on a flat base. */
export function puffs(w: number, h: number, n: number, seed: number): THREE.Shape {
  const r = rng(seed);
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  for (let i = 0; i < n; i++) {
    const x0 = -w / 2 + (i / n) * w, x1 = -w / 2 + ((i + 1) / n) * w;
    const top = h * (0.55 + 0.45 * Math.sin(((i + 0.5) / n) * Math.PI)) * (0.85 + 0.3 * r());
    s.bezierCurveTo(x0, top * 1.2, x1, top * 1.2, x1, i === n - 1 ? 0 : top * 0.45);
  }
  s.lineTo(-w / 2, 0);
  return s;
}

// ---------------------------------------------------------------- composite objects
/** Stack of sheets (a book, a phone, a step): each sheet slightly inset, edges visible like a stack of card. */
export function stackSheets(kit: PaperKit, w: number, d: number, n: number, sheet: number, colors: string[]): THREE.Group {
  const g = new THREE.Group();
  for (let i = 0; i < n; i++) {
    const m = kit.extrude(roundRect(w - (i % 2) * 0.02, d - (i % 2) * 0.02, Math.min(w, d) * 0.12, 0, -d / 2), sheet, colors[i % colors.length]);
    m.rotation.x = -Math.PI / 2;
    m.position.y = sheet * (i + 0.5);
    g.add(m);
  }
  return g;
}

export type HouseSpec = { w: number; h: number; d: number; wall: string; roof: string; trim: string; door: string; windows: number; seed: number };
/** Paper house: facade cut-out with real window holes (cream cut edges show inside), side walls, 2-panel roof. */
export function paperHouse(kit: PaperKit, s: HouseSpec): THREE.Group {
  const g = new THREE.Group();
  const T = 0.05;
  const front = roundRect(s.w, s.h, 0.04);
  const dw = s.w * 0.26, dh = s.h * 0.55;
  front.holes.push(archHole(dw, dh, 0, 0.001) as THREE.Path);
  const ww = s.w * 0.2, wh = s.h * 0.24;
  const wy = s.h * 0.5;
  const wx = s.windows >= 2 ? [-s.w * 0.3, s.w * 0.3] : [s.w * 0.3];
  wx.forEach((x) => front.holes.push(rectHole(ww, wh, 0.03, x, wy)));
  const fm = kit.extrude(front, T, s.wall);
  fm.position.z = s.d / 2;
  g.add(fm);
  const back = kit.extrude(roundRect(s.w, s.h, 0.04), T, s.wall);
  back.position.z = -s.d / 2;
  g.add(back);
  for (const sx of [-1, 1]) {
    const side = kit.extrude(roundRect(s.d, s.h, 0.04), T, s.wall);
    side.rotation.y = Math.PI / 2;
    side.position.x = (sx * s.w) / 2;
    g.add(side);
  }
  // dark interior so holes read as openings
  const inner = new THREE.Mesh(new THREE.BoxGeometry(s.w * 0.96, s.h * 0.98, s.d * 0.96), kit.face(PAL.paper.interior, { side: THREE.BackSide }));
  inner.position.y = s.h / 2;
  g.add(inner);
  // door leaf (slightly open), window frames, roof
  const leaf = kit.extrude(arch(dw * 0.96, dh * 0.98, dw * 0.48, 0), T * 0.8, s.door);
  leaf.position.set(-dw / 2, 0, s.d / 2 + 0.02);
  leaf.rotation.y = -0.35;
  g.add(leaf);
  wx.forEach((x) => {
    const fr = roundRect(ww * 1.25, wh * 1.2, 0.04, 0, -wh * 0.1);
    fr.holes.push(rectHole(ww, wh, 0.03, 0, 0));
    const f = kit.extrude(fr, T * 0.7, s.trim);
    f.position.set(x, wy, s.d / 2 + T * 0.75);
    g.add(f);
  });
  const rise = s.w * 0.32, a = Math.atan2(rise, s.w / 2);
  const rw = Math.hypot(s.w / 2, rise) + 0.1, D = s.d + 0.25;
  for (const sx of [-1, 1]) {
    // shape x = down the slope, shape y = along the depth; basis puts it on the slope from the ridge
    const roof = kit.extrude(roundRect(rw, D, 0.03, rw / 2, -D / 2), T * 1.2, s.roof);
    const u = new THREE.Vector3(sx * Math.cos(a), -Math.sin(a), 0), v = new THREE.Vector3(0, 0, 1);
    roof.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, u.clone().cross(v)));
    roof.position.set(0, s.h + rise, 0);
    g.add(roof);
  }
  // gable triangles
  for (const z of [s.d / 2, -s.d / 2]) {
    const tri = kit.extrude(polygon([[-s.w / 2, 0], [s.w / 2, 0], [0, s.w * 0.32]]), T, s.wall);
    tri.position.set(0, s.h, z);
    g.add(tri);
  }
  return g;
}

/** Paper tree: trunk + 2 crossed layered crowns (reads from any angle). */
export function paperTree(kit: PaperKit, h: number, crown: string, trunk: string, seed: number): THREE.Group {
  const g = new THREE.Group();
  const tr = kit.extrude(roundRect(h * 0.09, h * 0.55, 0.02), 0.05, trunk);
  g.add(tr);
  for (const ry of [0, Math.PI / 2]) {
    const c = kit.extrude(puffs(h * 0.7, h * 0.55, 4, seed + ry), 0.05, crown);
    c.position.y = h * 0.42;
    c.rotation.y = ry;
    g.add(c);
  }
  return g;
}

// ---------------------------------------------------------------- 3D label card (text on canvas, card is an object)
export function labelCard(kit: PaperKit, plain: string, accent: string, w = 1.6, h = 0.42): THREE.Group {
  const g = new THREE.Group();
  const body = kit.extrude(roundRect(w, h, 0.03, 0, -h / 2), 0.03, PAL.paper.card);
  g.add(body);
  const cv = document.createElement("canvas");
  const px = 1024;
  cv.width = px; cv.height = Math.round((px * h) / w);
  if (!isHeadlessPaperGeom()) {
    const c = cv.getContext("2d")!;
    c.fillStyle = PAL.paper.card; c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = PAL.ink.accent; c.fillRect(0, 0, cv.width, cv.height * 0.07);
    c.textBaseline = "middle";
    // fit: plain (sans caps, tracked) + accent (serif italic); shrink both until the line fits 86 % of the card, so a
    // wider fallback font on the render machine can never push letters off the card ([PAPER_CARD_TEXT_FIT] in logs)
    const tracked = plain.split("").join(" ");
    let k = 1;
    const sansPx = () => Math.round(cv.height * 0.3 * k), serifPx = () => Math.round(cv.height * 0.58 * k);
    const measure = () => {
      c.font = `700 ${sansPx()}px "DejaVu Sans", Arial, sans-serif`;
      const a = c.measureText(tracked).width;
      c.font = `italic 400 ${serifPx()}px "DejaVu Serif", Georgia, serif`;
      return { a, b: c.measureText(accent).width, gap: cv.height * 0.16 * k };
    };
    let m = measure();
    while (m.a + m.gap + m.b > cv.width * 0.86 && k > 0.3) { k *= 0.94; m = measure(); }
    if (k < 1) console.warn(`[PAPER_CARD_TEXT_FIT] "${plain} ${accent}" scaled to ${(k * 100).toFixed(0)} % to fit the card`);
    let x = (cv.width - m.a - m.gap - m.b) / 2;
    c.fillStyle = PAL.ink.title;
    c.font = `700 ${sansPx()}px "DejaVu Sans", Arial, sans-serif`;
    c.fillText(tracked, x, cv.height * 0.58);
    x += m.a + m.gap;
    c.fillStyle = PAL.ink.accent;
    c.font = `italic 400 ${serifPx()}px "DejaVu Serif", Georgia, serif`;
    c.fillText(accent, x, cv.height * 0.52);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.985, h * 0.97), new THREE.MeshStandardMaterial({ map: t, roughness: 1, metalness: 0 }));
  face.position.z = 0.016;
  face.receiveShadow = true;
  g.add(face);
  return g;
}

// ---------------------------------------------------------------- lights
export type PaperLights = {
  group: THREE.Group;
  key: THREE.DirectionalLight;
  fill: THREE.HemisphereLight;
  /** Point the key at a set centre and switch day/night. */
  set: (centre: THREE.Vector3, night: boolean) => void;
};
export function createPaperLights(look: PaperLook): PaperLights {
  const L = look.light;
  const group = new THREE.Group();
  const key = new THREE.DirectionalLight(new THREE.Color(L.key.color), L.key.intensity);
  key.castShadow = true;
  key.shadow.mapSize.set(L.shadow.map, L.shadow.map);
  key.shadow.radius = L.shadow.radius;
  key.shadow.bias = L.shadow.bias;
  key.shadow.normalBias = L.shadow.normal_bias;
  const sc = key.shadow.camera;
  sc.left = -10; sc.right = 10; sc.top = 10; sc.bottom = -10; sc.near = 0.5; sc.far = 60;
  const fill = new THREE.HemisphereLight(new THREE.Color(L.fill.sky), new THREE.Color(L.fill.ground), L.fill.intensity);
  group.add(key, key.target, fill);
  const az = THREE.MathUtils.degToRad(L.key.az_deg), el = THREE.MathUtils.degToRad(L.key.el_deg);
  const dir = new THREE.Vector3(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
  const set = (centre: THREE.Vector3, night: boolean) => {
    key.position.copy(centre).addScaledVector(dir, 25);
    key.target.position.copy(centre);
    key.target.updateMatrixWorld();
    key.color.set(night ? L.night.key_color : L.key.color);
    key.intensity = night ? L.night.key_intensity : L.key.intensity;
    fill.intensity = night ? L.night.fill_intensity : L.fill.intensity;
    fill.color.set(night ? L.night.fill_sky : L.fill.sky);
    fill.groundColor.set(night ? L.night.fill_ground : L.fill.ground);
  };
  return { group, key, fill, set };
}

// ---------------------------------------------------------------- exposure (linear, BEFORE tone mapping)
// postprocessing's ToneMappingEffect ignores renderer.toneMappingExposure, so exposure is its own effect
// (found by sweep T002: exposure 1.25 and 1.4 rendered identical pixels -> [SWEEP_DEAD_PARAM]).
export class PaperExposureEffect extends Effect {
  constructor() {
    super("PaperExposureEffect", /* glsl */ `uniform float exposure;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) { outputColor = vec4(inputColor.rgb * exposure, inputColor.a); }`, {
      blendFunction: BlendFunction.NORMAL, uniforms: new Map<string, Uniform>([["exposure", new Uniform(1)]]),
    });
  }
  set exposure(v: number) { this.uniforms.get("exposure")!.value = v; }
}

// ---------------------------------------------------------------- grade (after tone mapping, display space)
const gradeFrag = /* glsl */ `
uniform float lift; uniform float gamma; uniform float gain; uniform float sat;
uniform vec3 warmS; uniform vec3 warmH; uniform float vigStrength; uniform float vigSoft; uniform float flash;
uniform float contrast; uniform vec3 tint; uniform vec3 flashColor;
void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 c = pow(max(inputColor.rgb, 0.0), vec3(1.0 / 2.2));
  c = lift + c * (gain - lift);
  c = pow(max(c, 0.0), vec3(1.0 / gamma));
  c = (c - 0.5) * contrast + 0.5;
  float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
  c = mix(vec3(l), c, sat);
  c += warmS * (1.0 - smoothstep(0.0, 0.5, l)) + warmH * smoothstep(0.5, 1.0, l);
  c += tint;
  vec2 q = (uv - 0.5) * vec2(resolution.x / resolution.y, 1.0) * 1.6;
  float v = smoothstep(1.0 - vigSoft, 1.0 + vigSoft * 0.5, length(q));
  c *= 1.0 - vigStrength * v;
  c = mix(c, flashColor, flash);
  outputColor = vec4(pow(clamp(c, 0.0, 1.0), vec3(2.2)), inputColor.a);
}`;
export class PaperGradeEffect extends Effect {
  constructor() {
    super("PaperGradeEffect", gradeFrag, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map<string, Uniform>([
        ["lift", new Uniform(0)], ["gamma", new Uniform(1)], ["gain", new Uniform(1)], ["sat", new Uniform(1)],
        ["warmS", new Uniform(new THREE.Vector3())], ["warmH", new Uniform(new THREE.Vector3())],
        ["vigStrength", new Uniform(0)], ["vigSoft", new Uniform(0.5)], ["flash", new Uniform(0)],
        ["contrast", new Uniform(1)], ["tint", new Uniform(new THREE.Vector3())], ["flashColor", new Uniform(new THREE.Vector3(1, 0.95, 0.86))],
      ]),
    });
  }
  /** night = shot time is night: the warm day tints are replaced by grade.night_tint (shadows and highlights). */
  apply(look: PaperLook, night = false) {
    const u = this.uniforms, g = look.grade;
    u.get("lift")!.value = g.lift; u.get("gamma")!.value = g.gamma; u.get("gain")!.value = g.gain; u.get("sat")!.value = g.saturation;
    (u.get("warmS")!.value as THREE.Vector3).fromArray(night ? g.night_tint : g.warm_shadows);
    (u.get("warmH")!.value as THREE.Vector3).fromArray(night ? g.night_tint : g.warm_highlights);
    u.get("vigStrength")!.value = look.vignette.strength; u.get("vigSoft")!.value = look.vignette.softness;
    u.get("contrast")!.value = 1;
    (u.get("tint")!.value as THREE.Vector3).set(0, 0, 0);
  }
  /** apply() plus a mood (src/core/paperMood.ts): lift x lift_mul, saturation x sat_mul, contrast, additive tint, vignette at least the mood's.
   *  Mirrored on the CPU by src/lab/paperworld/shadeProbe.ts (shade twin): change both together. */
  applyMood(look: PaperLook, night: boolean, m: { sat_mul: number; contrast: number; tint: number[]; vignette: number; lift_mul?: number }) {
    this.apply(look, night);
    const u = this.uniforms;
    u.get("lift")!.value = look.grade.lift * (m.lift_mul ?? 1);
    u.get("sat")!.value = look.grade.saturation * m.sat_mul;
    u.get("contrast")!.value = m.contrast;
    (u.get("tint")!.value as THREE.Vector3).fromArray(m.tint);
    u.get("vigStrength")!.value = Math.max(look.vignette.strength, m.vignette);
  }
  /** flash colour: warm white for impacts/transitions (default), cold blue-white for lightning */
  set flashColor(hex: string) {
    // the shader mixes in display (sRGB) space, so take the hex bytes as they are (THREE.Color would linearise them)
    const n = parseInt(hex.replace("#", ""), 16);
    (this.uniforms.get("flashColor")!.value as THREE.Vector3).set(((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255);
  }
  set flash(v: number) { this.uniforms.get("flash")!.value = v; }
}
