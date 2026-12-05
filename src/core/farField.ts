// Far-field silhouette layer (v3.4, L122) — the "never an empty fog wall" guarantee.
//
// WHY: the horizon ring (`horizon.ts`) used to give outdoor shots only a ground disc, a few
// green lollipop trees and soft hills. Behind characters the far area read as "kosong
// melompong + kabur" (empty + foggy). Every outdoor shot must show a recognisable, story-fitting
// SILHOUETTE of the place — roofs, palms, bamboo, poles, a minaret — even in heavy mist / rain / night.
//
// HOW: three depth layers (near 34-52 m, mid 60-95 m, far 100-150 m) of flat-colour silhouettes,
// stratified over 36 azimuth sectors so no direction is bare. Materials are `MeshBasicMaterial`
// with `fog: false`: the silhouette colour is derived from the live fog colour by
// `toneFarField()` (called from `applyPBRShotLighting`), so it keeps the SAME aerial-perspective
// feel as the fog but never dissolves into it (near = darkest, far = lightest, min contrast kept).
// A tiny warm-window mesh fades in at night/dusk. One merged mesh per layer = ~4 draw calls.
//
// The theme says WHAT the silhouettes are (kampung roofs + palms vs sawah saung vs riverbank
// stilt-houses ...). Pick it from the story/setting: `theme`, or `setting` free text
// (`inferFarFieldTheme`), plus optional `landmarks` for story-specific skyline pieces
// (e.g. a minaret for a mosque episode, a water tower for a "toren air" story).
// `group.userData.farField` carries sector/kind counts so `scripts/qa_far_field.mjs` can fail
// an empty horizon objectively.
import * as THREE from "three";
import type { KeepOutZone } from "./keepOut";

export type FarFieldTheme = "kampung" | "sawah" | "sungai" | "pesisir" | "pasar_kota" | "hutan_bukit";

export type FarFieldKind =
  | "rumah_limasan"
  | "rumah_pelana"
  | "rumah_panggung"
  | "kelapa"
  | "bambu"
  | "tiang_listrik"
  | "minaret"
  | "menara_air"
  | "antena_tv"
  | "beringin"
  | "pohon_rimbun"
  | "saung"
  | "lumbung"
  | "perahu"
  | "jembatan"
  | "cerobong"
  | "tower_bts"
  | "baliho"
  | "ruko"
  | "teras_sawah"
  | "jemuran_tiang";

export interface FarFieldOpts {
  theme?: FarFieldTheme;
  /** Story-specific pieces forced into the mid/far layers (one each, stratified at distinct azimuths). */
  landmarks?: FarFieldKind[];
  /** 0.5 sparse .. 2 dense. Default 1. */
  density?: number;
  /** Radius (m) of the stage kept free around `centerWorld`. Default 32. */
  innerR?: number;
  seed?: number;
}

export const FAR_FIELD_THEMES: Record<FarFieldTheme, Array<[FarFieldKind, number]>> = {
  kampung: [
    ["rumah_limasan", 26], ["rumah_pelana", 20], ["kelapa", 16], ["bambu", 9], ["tiang_listrik", 8],
    ["beringin", 4], ["antena_tv", 6], ["menara_air", 2], ["minaret", 2], ["pohon_rimbun", 7], ["jemuran_tiang", 3],
  ],
  sawah: [
    ["saung", 14], ["kelapa", 20], ["bambu", 12], ["tiang_listrik", 8], ["rumah_pelana", 10],
    ["lumbung", 8], ["pohon_rimbun", 12], ["teras_sawah", 14], ["minaret", 2],
  ],
  sungai: [
    ["rumah_panggung", 24], ["bambu", 18], ["kelapa", 14], ["jembatan", 6], ["perahu", 8],
    ["beringin", 8], ["rumah_pelana", 10], ["tiang_listrik", 6], ["minaret", 2],
  ],
  pesisir: [
    ["kelapa", 28], ["perahu", 16], ["rumah_panggung", 20], ["menara_air", 4], ["tiang_listrik", 6],
    ["rumah_pelana", 12], ["pohon_rimbun", 8], ["minaret", 2],
  ],
  pasar_kota: [
    ["ruko", 28], ["baliho", 8], ["tiang_listrik", 10], ["tower_bts", 5], ["menara_air", 6],
    ["minaret", 4], ["cerobong", 5], ["antena_tv", 10], ["rumah_pelana", 12], ["pohon_rimbun", 6],
  ],
  hutan_bukit: [
    ["pohon_rimbun", 34], ["beringin", 14], ["bambu", 16], ["kelapa", 10], ["rumah_pelana", 8],
    ["tiang_listrik", 6], ["saung", 8], ["lumbung", 4],
  ],
};

/** Free-text story/setting/archetype -> theme. Order matters (most specific first). */
export function inferFarFieldTheme(text: string | undefined, fallback: FarFieldTheme = "kampung"): FarFieldTheme {
  const s = (text ?? "").toLowerCase();
  if (/(sawah|padi|petak|terasering|ladang|tani)/.test(s)) return "sawah";
  if (/(pesisir|pantai|nelayan|laut|dermaga|muara)/.test(s)) return "pesisir";
  if (/(sungai|kali\b|riverbank|bantaran|jembatan|waduk|danau)/.test(s)) return "sungai";
  if (/(pasar|kota|ruko|terminal|stasiun|perempatan|jalan raya|downtown|district)/.test(s)) return "pasar_kota";
  if (/(hutan|bukit|gunung|lereng|kebun)/.test(s)) return "hutan_bukit";
  if (/(kampung|gang|kolam|warung|rt\b|rw\b|desa|kelurahan|kompleks|perumahan)/.test(s)) return "kampung";
  return fallback;
}

const SECTORS = 36;
const LAYERS = [
  { name: "near", r0: 34, r1: 52, t: 0.0, perSector: 0.8, scale: [0.9, 1.25] },
  { name: "mid", r0: 60, r1: 95, t: 0.5, perSector: 1.1, scale: [1.2, 1.7] },
  { name: "far", r0: 100, r1: 150, t: 1.0, perSector: 0.9, scale: [1.9, 2.8] },
] as const;

const rnd = (i: number, k: number, seed: number): number => {
  const v = Math.sin((i + seed) * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

type Part = { geo: THREE.BufferGeometry; m: THREE.Matrix4; lit?: boolean };
type Builder = (r: (k: number) => number) => { parts: Part[]; height: number };

const mat4 = (x: number, y: number, z: number, sx = 1, sy = 1, sz = 1, ry = 0, rz = 0): THREE.Matrix4 => {
  const m = new THREE.Matrix4();
  m.compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz)),
    new THREE.Vector3(sx, sy, sz),
  );
  return m;
};
const box = (w: number, h: number, d: number): THREE.BufferGeometry => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
const cyl = (r0: number, r1: number, h: number, seg = 6): THREE.BufferGeometry =>
  new THREE.CylinderGeometry(r1, r0, h, seg).translate(0, h / 2, 0);
const roofGeo = (w: number, h: number, d: number): THREE.BufferGeometry => {
  // triangular prism roof (ridge along X), base at y=0
  const s = new THREE.Shape();
  s.moveTo(-d / 2, 0); s.lineTo(d / 2, 0); s.lineTo(0, h); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false });
  g.translate(0, 0, -w / 2);
  g.rotateY(Math.PI / 2);
  return g;
};
const tri = (w: number, h: number): THREE.BufferGeometry => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
  return new THREE.ShapeGeometry(s);
};
const blob = (rx: number, ry: number, rz: number): THREE.BufferGeometry =>
  new THREE.SphereGeometry(1, 8, 6).scale(rx, ry, rz);

const BUILDERS: Record<FarFieldKind, Builder> = {
  rumah_limasan: (r) => {
    const w = 7 + r(1) * 5, d = 6 + r(2) * 3, h = 3 + r(3) * 1.2;
    const parts: Part[] = [
      { geo: box(w, h, d), m: mat4(0, 0, 0) },
      { geo: roofGeo(w + 1.2, 2.2 + r(4) * 1.3, d + 1.2), m: mat4(0, h, 0) },
      { geo: box(w * 0.34, 1.3, 0.2), m: mat4(w * 0.1, 0.9, d / 2 + 0.05), lit: true },
    ];
    if (r(5) > 0.6) parts.push({ geo: cyl(0.04, 0.04, 2.4, 4), m: mat4(w * 0.3, h + 2.2, 0) });
    return { parts, height: h + 3.5 };
  },
  rumah_pelana: (r) => {
    const w = 5 + r(1) * 4, d = 5 + r(2) * 2.5, h = 2.8 + r(3) * 1.0;
    const parts: Part[] = [
      { geo: box(w, h, d), m: mat4(0, 0, 0) },
      { geo: roofGeo(w + 0.8, 1.6 + r(4), d + 0.8), m: mat4(0, h, 0) },
      { geo: box(w * 0.3, 1.2, 0.2), m: mat4(-w * 0.15, 0.9, d / 2 + 0.05), lit: true },
    ];
    return { parts, height: h + 2.6 };
  },
  rumah_panggung: (r) => {
    const w = 5 + r(1) * 3, d = 4.5 + r(2) * 2, h = 2.6, stilt = 1.5 + r(3) * 0.7;
    const parts: Part[] = [
      { geo: box(w, h, d), m: mat4(0, stilt, 0) },
      { geo: roofGeo(w + 0.8, 1.7, d + 0.8), m: mat4(0, stilt + h, 0) },
      { geo: box(w * 0.28, 1.1, 0.2), m: mat4(w * 0.1, stilt + 0.8, d / 2 + 0.05), lit: true },
    ];
    for (const sx of [-0.45, -0.15, 0.15, 0.45]) parts.push({ geo: cyl(0.12, 0.12, stilt, 5), m: mat4(sx * w, 0, d * 0.32) });
    return { parts, height: stilt + h + 1.7 };
  },
  kelapa: (r) => {
    const h = 9 + r(1) * 6, lean = (r(2) - 0.5) * 0.18;
    const parts: Part[] = [{ geo: cyl(0.26, 0.14, h, 5), m: mat4(0, 0, 0, 1, 1, 1, 0, lean) }];
    const tx = -Math.sin(lean) * h, ty = Math.cos(lean) * h;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + r(3);
      // each frond = a long triangle that leaves the crown sideways and DROOPS (a flat radial star reads as a snowflake)
      const droop = 0.55 + (i % 3) * 0.28;
      const g = tri(1.25, 5.6 + (i % 2) * 0.8).rotateZ(-Math.PI / 2 - droop);
      parts.push({ geo: g, m: mat4(tx, ty - 0.1, 0, 1, 1, 1, a, 0) });
    }
    parts.push({ geo: blob(0.5, 0.5, 0.5), m: mat4(tx, ty - 0.3, 0) });
    return { parts, height: h + 2 };
  },
  bambu: (r) => {
    const n = 5 + Math.floor(r(1) * 4), parts: Part[] = [];
    let height = 0;
    for (let i = 0; i < n; i++) {
      const hh = 8 + r(10 + i) * 6, sp = (r(20 + i) - 0.5) * 0.4, ox = (r(30 + i) - 0.5) * 2.4;
      parts.push({ geo: cyl(0.12, 0.07, hh, 4), m: mat4(ox, 0, (r(40 + i) - 0.5) * 1.2, 1, 1, 1, 0, sp) });
      parts.push({ geo: tri(2.6, 1.6), m: mat4(ox - Math.sin(sp) * hh, hh * 0.96, 0, 1, 1, 1, 0, 0) });
      parts.push({ geo: tri(2.2, 1.4).rotateZ(0.5), m: mat4(ox - Math.sin(sp) * hh * 0.8, hh * 0.78, 0.1) });
      height = Math.max(height, hh);
    }
    return { parts, height };
  },
  tiang_listrik: (r) => {
    const h = 8 + r(1) * 2, parts: Part[] = [
      { geo: cyl(0.16, 0.11, h, 6), m: mat4(0, 0, 0) },
      { geo: box(2.2, 0.12, 0.12), m: mat4(0, h - 0.7, 0) },
      { geo: box(1.6, 0.1, 0.1), m: mat4(0, h - 1.4, 0) },
    ];
    // two neighbouring poles + sagging wires so it reads as a power line, not a lone stick
    for (const dx of [-14, 14]) {
      parts.push({ geo: cyl(0.16, 0.11, h, 6), m: mat4(dx, 0, 0) });
      parts.push({ geo: box(2.2, 0.12, 0.12), m: mat4(dx, h - 0.7, 0) });
      for (const wy of [h - 0.65, h - 1.35]) {
        const c = new THREE.CatmullRomCurve3([
          new THREE.Vector3(dx > 0 ? 0 : dx, wy, 0), new THREE.Vector3(dx / 2, wy - 0.9, 0), new THREE.Vector3(dx > 0 ? dx : 0, wy, 0),
        ]);
        parts.push({ geo: new THREE.TubeGeometry(c, 8, 0.045, 3, false), m: mat4(0, 0, 0) });
      }
    }
    return { parts, height: h };
  },
  minaret: (r) => {
    const h = 15 + r(1) * 5, w = 1.6;
    const parts: Part[] = [
      { geo: box(11, 4.2, 9), m: mat4(5.5, 0, 0) },
      { geo: blob(2.6, 1.8, 2.6), m: mat4(5.5, 4.2, 0) },
      { geo: box(w, h, w), m: mat4(0, 0, 0) },
      { geo: box(w * 1.7, 0.4, w * 1.7), m: mat4(0, h * 0.8, 0) },
      { geo: new THREE.ConeGeometry(w * 0.85, 2.4, 6).translate(0, h + 1.2, 0), m: mat4(0, 0, 0) },
      { geo: cyl(0.05, 0.05, 1.4, 4), m: mat4(0, h + 2.3, 0) },
      { geo: box(0.7, 1.1, 0.12), m: mat4(5.5, 1.4, 4.55), lit: true },
    ];
    return { parts, height: h + 3.5 };
  },
  menara_air: (r) => {
    const legH = 10 + r(1) * 5, tank = 3.4;
    const parts: Part[] = [{ geo: cyl(tank, tank * 0.92, 4.5, 10), m: mat4(0, legH, 0) }, { geo: new THREE.ConeGeometry(tank, 1.6, 10).translate(0, legH + 5.3, 0), m: mat4(0, 0, 0) }];
    for (const [dx, dz] of [[-2, -2], [2, -2], [-2, 2], [2, 2]]) parts.push({ geo: cyl(0.15, 0.15, legH, 4), m: mat4(dx, 0, dz) });
    parts.push({ geo: box(4.4, 0.18, 0.18), m: mat4(0, legH * 0.5, 2) });
    return { parts, height: legH + 6 };
  },
  antena_tv: (r) => {
    const h = 5 + r(1) * 2.5, parts: Part[] = [{ geo: cyl(0.05, 0.05, h, 4), m: mat4(0, 0, 0) }];
    for (let i = 0; i < 4; i++) parts.push({ geo: box(1.5 - i * 0.22, 0.05, 0.05), m: mat4(0, h * (0.45 + i * 0.14), 0) });
    return { parts, height: h };
  },
  beringin: (r) => {
    const h = 9 + r(1) * 4, parts: Part[] = [{ geo: cyl(1.1, 0.7, h * 0.55, 7), m: mat4(0, 0, 0) }];
    for (let i = 0; i < 5; i++) {
      parts.push({ geo: blob(5 + r(5 + i) * 3, 3.2 + r(15 + i) * 1.6, 4.8), m: mat4((i - 2) * 3.8 + (r(25 + i) - 0.5), h * 0.75 + (i % 2) * 1.2, 0) });
    }
    return { parts, height: h * 0.75 + 5 };
  },
  pohon_rimbun: (r) => {
    const h = 7 + r(1) * 5, parts: Part[] = [{ geo: cyl(0.4, 0.28, h * 0.5, 5), m: mat4(0, 0, 0) }];
    parts.push({ geo: blob(3 + r(2) * 1.6, 3.6 + r(3) * 1.8, 3), m: mat4(0, h * 0.72, 0) });
    parts.push({ geo: blob(2.2, 2.4, 2.2), m: mat4((r(4) - 0.5) * 3, h * 0.55, 0) });
    return { parts, height: h + 2 };
  },
  saung: (r) => {
    const w = 3.6 + r(1) * 1.4, parts: Part[] = [
      { geo: box(w, 0.25, w), m: mat4(0, 1.5, 0) },
      { geo: roofGeo(w + 1, 1.6, w + 1), m: mat4(0, 3.4, 0) },
    ];
    for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) parts.push({ geo: cyl(0.1, 0.1, 3.4, 4), m: mat4(dx * w * 0.42, 0, dz * w * 0.42) });
    return { parts, height: 5 };
  },
  lumbung: (r) => {
    const w = 6 + r(1) * 2, parts: Part[] = [
      { geo: box(w, 3.2, w * 0.8), m: mat4(0, 0.8, 0) },
      { geo: roofGeo(w + 1, 2.4, w * 0.8 + 1), m: mat4(0, 4, 0) },
    ];
    for (const sx of [-0.35, 0.35]) parts.push({ geo: cyl(0.14, 0.14, 0.8, 4), m: mat4(sx * w, 0, 0) });
    return { parts, height: 6.4 };
  },
  perahu: (r) => {
    const len = 7 + r(1) * 4, parts: Part[] = [
      { geo: box(len, 0.9, 1.8), m: mat4(0, 0, 0) },
      { geo: new THREE.ConeGeometry(0.9, 1.6, 4).rotateZ(-Math.PI / 2).translate(len / 2 + 0.7, 0.5, 0), m: mat4(0, 0, 0) },
      { geo: cyl(0.07, 0.05, 4.5 + r(2) * 1.6, 4), m: mat4(-len * 0.1, 0.9, 0) },
    ];
    if (r(3) > 0.5) parts.push({ geo: tri(2.8, 3.6), m: mat4(len * 0.05, 1.2, 0.05) });
    return { parts, height: 6 };
  },
  jembatan: (r) => {
    const len = 22 + r(1) * 10, parts: Part[] = [{ geo: box(len, 0.5, 3), m: mat4(0, 2.2, 0) }, { geo: box(len, 0.9, 0.18), m: mat4(0, 2.7, 1.4) }];
    for (let i = 0; i < 4; i++) parts.push({ geo: cyl(0.4, 0.4, 2.2, 5), m: mat4(-len / 2 + 1 + i * (len - 2) / 3, 0, 0) });
    return { parts, height: 3.6 };
  },
  cerobong: (r) => {
    const h = 24 + r(1) * 10;
    return { parts: [{ geo: cyl(1.5, 0.9, h, 8), m: mat4(0, 0, 0) }, { geo: box(10, 5, 8), m: mat4(-6, 0, 0) }], height: h };
  },
  tower_bts: (r) => {
    const h = 28 + r(1) * 10, parts: Part[] = [{ geo: new THREE.ConeGeometry(2.2, h, 4).translate(0, h / 2, 0), m: mat4(0, 0, 0, 1, 1, 0.5) }];
    for (const a of [0, 2.1, 4.2]) parts.push({ geo: box(2.0, 0.6, 0.4), m: mat4(Math.cos(a) * 0.6, h * 0.92, Math.sin(a) * 0.6, 1, 1, 1, a) });
    return { parts, height: h };
  },
  baliho: (r) => {
    const w = 8 + r(1) * 3;
    return { parts: [{ geo: box(w, 3.6, 0.3), m: mat4(0, 7, 0) }, { geo: cyl(0.3, 0.3, 7.2, 4), m: mat4(-w * 0.3, 0, 0) }, { geo: cyl(0.3, 0.3, 7.2, 4), m: mat4(w * 0.3, 0, 0) }], height: 10.6 };
  },
  ruko: (r) => {
    const floors = 2 + Math.floor(r(1) * 3), w = 5 + r(2) * 3, h = floors * 3.2, parts: Part[] = [{ geo: box(w, h, 7), m: mat4(0, 0, 0) }, { geo: box(w + 0.4, 0.4, 7.4), m: mat4(0, h, 0) }];
    for (let f = 0; f < floors; f++) parts.push({ geo: box(w * 0.6, 1.1, 0.15), m: mat4(0, f * 3.2 + 1.2, 3.55), lit: true });
    return { parts, height: h + 1 };
  },
  teras_sawah: (r) => {
    const parts: Part[] = [];
    for (let i = 0; i < 5; i++) parts.push({ geo: box(30 + r(i) * 14, 0.5, 5), m: mat4((r(10 + i) - 0.5) * 6, i * 0.9, -i * 3.2) });
    return { parts, height: 5 };
  },
  jemuran_tiang: () => {
    const parts: Part[] = [{ geo: cyl(0.1, 0.1, 5, 4), m: mat4(-4, 0, 0) }, { geo: cyl(0.1, 0.1, 5, 4), m: mat4(4, 0, 0) }, { geo: box(8, 0.06, 0.06), m: mat4(0, 4.6, 0) }];
    for (let i = 0; i < 5; i++) parts.push({ geo: box(0.7, 1.1, 0.04), m: mat4(-3 + i * 1.5, 3.5, 0) });
    return { parts, height: 5 };
  },
};

const CONTRAST_MIN_L = 0.07;
const _c = new THREE.Color();
const _hsl = { h: 0, s: 0, l: 0 };

/**
 * Layer base colour from the fog colour: aerial perspective that never fully dissolves into the fog.
 * Works in sRGB-HSL (perceptual lightness) — linear-space lightness of a dark fog is ~0.05, which made the
 * old step vanish at night. A very dim fog (< 0.09) flips to moonlit-LIGHTER silhouettes instead.
 */
function layerColor(fog: THREE.Color, t: number, out: THREE.Color): THREE.Color {
  fog.getHSL(_hsl, THREE.SRGBColorSpace);
  const step = CONTRAST_MIN_L * (1 - 0.35 * t) + 0.06 * (1 - t);
  let l: number;
  if (_hsl.l < 0.09) l = _hsl.l + step * 0.9; // night: pale moonlit cut-outs (windows glow on top)
  else l = Math.min(_hsl.l - step, _hsl.l * (0.5 + 0.36 * t));
  return out.setHSL(_hsl.h, Math.min(0.3, _hsl.s * 0.5 + 0.02), Math.max(0.02, Math.min(0.97, l)), THREE.SRGBColorSpace);
}

const FAR_MATS = new Set<THREE.MeshBasicMaterial>();
const WINDOW_MATS = new Set<THREE.MeshBasicMaterial>();

/**
 * Retint every far-field silhouette to the active fog colour. Called by `applyPBRShotLighting` on every
 * shot/frame, so it follows mood (overcast, rain, golden, night) automatically. `warm` 0..1 overrides the
 * automatic window glow (derived from fog lightness).
 */
export function toneFarField(fogColor: THREE.ColorRepresentation, warm?: number): void {
  _c.set(fogColor);
  _c.getHSL(_hsl, THREE.SRGBColorSpace);
  // windows glow only when the scene is dim (night / deep overcast / dusk)
  const glow = warm ?? Math.max(0, Math.min(1, (0.3 - _hsl.l) / 0.2));
  for (const m of FAR_MATS) layerColor(_c, m.userData.layerT ?? 0.5, m.color);
  for (const m of WINDOW_MATS) {
    m.opacity = glow;
    m.visible = glow > 0.02;
  }
}

export function fogLightness(fogColor: THREE.ColorRepresentation): number {
  _c.set(fogColor);
  _c.getHSL(_hsl, THREE.SRGBColorSpace);
  return _hsl.l;
}

export interface FarFieldReport {
  theme: FarFieldTheme;
  sectors: number[];
  kinds: Record<string, number>;
  layerCounts: Record<string, number>;
  minHeight: number;
  maxHeight: number;
  total: number;
}

export interface FarFieldBuildOpts extends FarFieldOpts {
  key: string;
  /** World position of the stage centre this ring is built around. */
  centerWorld: [number, number, number];
  baseY: number;
  keepOut?: Array<Pick<KeepOutZone, "xMin" | "xMax" | "zMin" | "zMax">>;
  /** Half-width of an open street/track corridor along Z (near layer only). */
  corridorHalfW?: number;
  theme: FarFieldTheme;
}

export function createFarField(opts: FarFieldBuildOpts): THREE.Group {
  const { key, centerWorld, baseY, theme, keepOut = [], corridorHalfW = 6.5, density = 1, innerR = 32, seed = 5 } = opts;
  const root = new THREE.Group();
  root.name = `far_field_${key}`;
  const table = FAR_FIELD_THEMES[theme];
  const totalW = table.reduce((s, [, w]) => s + w, 0);
  const pick = (u: number): FarFieldKind => {
    let a = u * totalW;
    for (const [k, w] of table) { a -= w; if (a <= 0) return k; }
    return table[0][0];
  };
  const inKeepOut = (x: number, z: number) => keepOut.some((k) => x >= k.xMin && x <= k.xMax && z >= k.zMin && z <= k.zMax);

  const sectors = new Array<number>(SECTORS).fill(0);
  const kinds: Record<string, number> = {};
  const layerCounts: Record<string, number> = {};
  let minH = Infinity, maxH = 0, total = 0;

  const landmarkQueue = [...(opts.landmarks ?? [])];
  const landmarkSectors = new Map<number, FarFieldKind>();
  landmarkQueue.forEach((k, i) => landmarkSectors.set((Math.floor(rnd(i, 1, seed + 7) * SECTORS) + i * 7) % SECTORS, k));

  LAYERS.forEach((layer, li) => {
    const solid: THREE.BufferGeometry[] = [];
    const lit: THREE.BufferGeometry[] = [];
    for (let s = 0; s < SECTORS; s++) {
      const want = Math.floor(layer.perSector * density) + (rnd(s, 3 + li, seed) < (layer.perSector * density) % 1 ? 1 : 0);
      const forced = li === 1 && landmarkSectors.has(s);
      const n = Math.max(want, forced ? 1 : 0, li === 2 ? 1 : 0); // far layer: every sector gets at least one piece
      for (let j = 0; j < n; j++) {
        const id = s * 31 + li * 977 + j * 13;
        const r = (k: number) => rnd(id, k, seed);
        const a = ((s + 0.12 + r(1) * 0.76) / SECTORS) * Math.PI * 2;
        const dist = layer.r0 + r(2) * (layer.r1 - layer.r0);
        const lx = Math.cos(a) * dist, lz = Math.sin(a) * dist;
        const wx = centerWorld[0] + lx, wz = centerWorld[2] + lz;
        if (dist < innerR) continue;
        if (li === 0 && Math.abs(lx) < corridorHalfW + 3) continue; // keep the street axis open
        if (inKeepOut(wx, wz)) continue;
        const kind: FarFieldKind = forced && j === 0 ? landmarkSectors.get(s)! : pick(r(3));
        const built = BUILDERS[kind]((k) => rnd(id, 100 + k, seed));
        let sc = layer.scale[0] + r(4) * (layer.scale[1] - layer.scale[0]);
        if (built.height > 14) sc = Math.min(sc, 1.2); // tall landmarks (minaret, tower, chimney) keep a believable size
        const faceY = Math.atan2(-lx, -lz) + (r(5) - 0.5) * 0.7; // face the stage, jittered
        const place = new THREE.Matrix4().compose(
          new THREE.Vector3(lx, baseY - 0.05, lz),
          new THREE.Quaternion().setFromEuler(new THREE.Euler(0, faceY, 0)),
          new THREE.Vector3(sc, sc, sc),
        );
        for (const part of built.parts) {
          const g = part.geo.index ? part.geo.toNonIndexed() : part.geo.clone();
          g.applyMatrix4(part.m).applyMatrix4(place);
          for (const attr of Object.keys(g.attributes)) if (attr !== "position") g.deleteAttribute(attr);
          (part.lit ? lit : solid).push(g);
        }
        sectors[s]++;
        kinds[kind] = (kinds[kind] ?? 0) + 1;
        layerCounts[layer.name] = (layerCounts[layer.name] ?? 0) + 1;
        const hh = built.height * sc;
        minH = Math.min(minH, hh); maxH = Math.max(maxH, hh); total++;
      }
    }
    const merge = (geos: THREE.BufferGeometry[]): THREE.BufferGeometry | null => {
      if (!geos.length) return null;
      let count = 0;
      for (const g of geos) count += g.attributes.position.count;
      const pos = new Float32Array(count * 3);
      let o = 0;
      for (const g of geos) { pos.set(g.attributes.position.array as Float32Array, o); o += g.attributes.position.count * 3; g.dispose(); }
      const out = new THREE.BufferGeometry();
      out.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      return out;
    };
    const sg = merge(solid);
    if (sg) {
      const mat = new THREE.MeshBasicMaterial({ color: "#8a97a3", fog: false, side: THREE.DoubleSide });
      mat.userData.layerT = layer.t;
      FAR_MATS.add(mat);
      const mesh = new THREE.Mesh(sg, mat);
      mesh.name = `far_field_${layer.name}`;
      mesh.frustumCulled = false;
      mesh.renderOrder = -2 + li * 0; // behind characters/props; depth test still applies
      root.add(mesh);
    }
    const lg = merge(lit);
    if (lg) {
      const wm = new THREE.MeshBasicMaterial({ color: "#ffd18a", fog: false, transparent: true, opacity: 0, side: THREE.DoubleSide });
      wm.visible = false;
      WINDOW_MATS.add(wm);
      const mesh = new THREE.Mesh(lg, wm);
      mesh.name = `far_field_${layer.name}_windows`;
      mesh.frustumCulled = false;
      root.add(mesh);
    }
  });

  // initial neutral tint (overwritten at the first applyPBRShotLighting)
  toneFarField("#9fb0bd");

  const report: FarFieldReport = { theme, sectors, kinds, layerCounts, minHeight: minH === Infinity ? 0 : minH, maxHeight: maxH, total };
  root.userData.farField = report;
  return root; // add as a child of the horizon group (local coords = horizon centre)
}
