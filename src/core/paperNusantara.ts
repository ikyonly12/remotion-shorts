// Nusantara paper elements: the things that make the paper world read as OUR stories at a glance.
//   batikTexture / batikFace / batikCloth  procedural batik (kawung, parang, truntum, mega_mendung) printed on paper
//   megaMendungCloud                       Cirebon cloud: nested lobes stepping light -> dark, as stacked paper layers
//   gunungan + gununganWipe                the wayang "tree of life" that opens and closes a lakon: here it is the
//                                          scene transition — it rises over the frame, the cut happens behind it,
//                                          it rises away (vertical 9:16 fits its tall shape exactly)
// Pixel-generated (ImageData), seeded, no Math.random — the same frame renders the same twice.
import * as THREE from "three";
import { puffs, rng, type PaperKit } from "./paperWorld";
import { stepped } from "./paperMotion";
import { PAL } from "./paperStylePack";
import { isHeadlessPaperGeom } from "./paperHeadless";

export type BatikPattern = "kawung" | "parang" | "truntum" | "mega_mendung";
export type BatikColors = { bg: string; fg: string; accent: string };
const hex = (h: string) => { const n = parseInt(h.replace("#", ""), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const fract = (x: number) => x - Math.floor(x);

/** 0 = bg, 1 = fg, 2 = accent for a point (u, v) in the unit tile. */
function motif(p: BatikPattern, u: number, v: number): number {
  if (p === "kawung") {
    // four ovals pointing at the tile centre + a dot at the centre and the corners
    const cx = u - 0.5, cy = v - 0.5;
    if (cx * cx + cy * cy < 0.004) return 2;
    const cu = Math.min(u, 1 - u), cv = Math.min(v, 1 - v);
    if (cu * cu + cv * cv < 0.004) return 2;
    for (const [ox, oy, ax] of [[0.5, 0.25, 0], [0.5, 0.75, 0], [0.25, 0.5, 1], [0.75, 0.5, 1]] as const) {
      const dx = u - ox, dy = v - oy;
      const [a, b] = ax ? [dx / 0.2, dy / 0.11] : [dx / 0.11, dy / 0.2];
      const d = a * a + b * b;
      if (d < 0.55) return 2;
      if (d < 1) return 1;
    }
    return 0;
  }
  if (p === "parang") {
    // diagonal bands with an S-wave edge, a dot row (mlinjon) between the bands
    const d = u + v, e = u - v;
    const band = fract(d * 1.5 + 0.08 * Math.sin(e * Math.PI * 6));
    if (band < 0.42) return 1;
    if (band < 0.5) return 2;
    const dot = fract(e * 3);
    if (band > 0.68 && band < 0.82 && Math.abs(dot - 0.5) < 0.12) return 2;
    return 0;
  }
  if (p === "truntum") {
    // small eight-point stars on a grid, offset every other row
    const gx = fract(u * 3 + (Math.floor(v * 3) % 2) * 0.5) - 0.5, gy = fract(v * 3) - 0.5;
    const rr = Math.hypot(gx, gy), a = Math.atan2(gy, gx);
    const petal = 0.17 + 0.09 * Math.cos(a * 8);
    if (rr < 0.05) return 2;
    if (rr < petal) return 1;
    return 0;
  }
  // mega_mendung: distance to a cloud (union of circles) quantised into stripes
  const C = [[0.3, 0.45, 0.2], [0.55, 0.38, 0.22], [0.75, 0.5, 0.16], [0.45, 0.62, 0.15]];
  let dmin = 9;
  for (const [x, y, r] of C) dmin = Math.min(dmin, Math.hypot(fract(u - x + 0.5) - 0.5, fract(v - y + 0.5) - 0.5) - r);
  if (dmin > 0.06) return 0;
  return Math.floor(Math.max(0, -dmin) / 0.035) % 2 ? 2 : 1;
}

const texCache = new Map<string, THREE.CanvasTexture>();
/** A seamless batik tile. tile_m = metres per repeat (ExtrudeGeometry UVs are in metres). */
export function batikTexture(p: BatikPattern, c: BatikColors, tile_m = 0.5, px = 256): THREE.CanvasTexture {
  const key = `${p}:${c.bg}:${c.fg}:${c.accent}:${tile_m}:${px}`;
  const hit = texCache.get(key);
  if (hit) return hit;
  const cv = document.createElement("canvas");
  cv.width = cv.height = px;
  if (!isHeadlessPaperGeom()) {
    const cols = [hex(c.bg), hex(c.fg), hex(c.accent)];
    const r = rng(p.length * 977 + px);
    const ctx = cv.getContext("2d")!;
    const img = ctx.createImageData(px, px);
    for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) {
      // 2x2 supersample so the motif edges are clean but still a little "canting" wax-uneven (tiny seeded jitter)
      let acc = [0, 0, 0];
      for (const [sx, sy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75]]) {
        const k = motif(p, (x + sx) / px, (y + sy) / px);
        acc = acc.map((v, i) => v + cols[k][i]);
      }
      const wax = 1 - 0.05 * r();
      const i = (y * px + x) * 4;
      img.data[i] = (acc[0] / 4) * wax; img.data[i + 1] = (acc[1] / 4) * wax; img.data[i + 2] = (acc[2] / 4) * wax; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }
  const t = new THREE.CanvasTexture(cv);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(1 / tile_m, 1 / tile_m);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  texCache.set(key, t);
  return t;
}
/** Paper face printed with batik (keeps the kit's fibre bump so it still reads as paper). */
export function batikFace(kit: PaperKit, p: BatikPattern, c: BatikColors, tile_m = 0.5): THREE.MeshStandardMaterial {
  const base = kit.face(PAL.paper.white);
  return new THREE.MeshStandardMaterial({ map: batikTexture(p, c, tile_m), bumpMap: base.bumpMap, bumpScale: base.bumpScale, roughness: 1, metalness: 0, side: THREE.DoubleSide });
}
/** A flat batik cloth/banner (origin bottom-centre), cut edge in the kit's edge colour. */
export function batikCloth(kit: PaperKit, w: number, h: number, p: BatikPattern, c: BatikColors, tile_m = 0.5): THREE.Mesh {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); s.closePath();
  const m = kit.extrude(s, 0.006, PAL.paper.white);
  (m.material as THREE.Material[])[0] = batikFace(kit, p, c, tile_m);
  return m;
}

// ---------------------------------------------------------------- mega mendung cloud
export const MEGA_MENDUNG_BLUES = PAL.nusantara.mega_mendung;
/** Nested cloud layers, outermost darkest (Cirebon style). Origin bottom-centre. */
export function megaMendungCloud(kit: PaperKit, w: number, seed: number, colors = MEGA_MENDUNG_BLUES): THREE.Group {
  const g = new THREE.Group();
  const h = w * 0.42;
  colors.forEach((c, i) => {
    const s = 1 - i * 0.16;
    const m = kit.extrude(puffs(w * s, h * s, 5, seed), 0.012, c);
    m.position.set(0, (h * (1 - s)) / 2, i * 0.012);
    g.add(m);
  });
  return g;
}

// ---------------------------------------------------------------- gunungan
export type GununganColors = { edge: string; field: BatikColors; trim: string };
const GUNUNGAN_DEFAULT: GununganColors = PAL.nusantara.gunungan;
/** The gunungan silhouette (height h, origin at its base centre), punched with a ring of holes like a real wayang. */
export function gunungan(kit: PaperKit, h: number, col: GununganColors = GUNUNGAN_DEFAULT): THREE.Group {
  const w = h * 0.58;
  const outline = (sc: number) => {
    const s = new THREE.Shape();
    const W = w * sc, H = h * sc;
    s.moveTo(-W * 0.5, 0);
    s.lineTo(W * 0.5, 0);
    s.bezierCurveTo(W * 0.55, H * 0.35, W * 0.42, H * 0.62, 0, H);
    s.bezierCurveTo(-W * 0.42, H * 0.62, -W * 0.55, H * 0.35, -W * 0.5, 0);
    return s;
  };
  const g = new THREE.Group();
  g.name = "gunungan";
  const back = kit.extrude(outline(1), 0.02, col.edge);
  g.add(back);
  // inner field: batik, punched with a ring of holes (light shows through, like tatahan on leather)
  const inner = outline(0.86);
  const r = rng(77);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI;
    const hx = Math.cos(a) * w * 0.3, hy = h * 0.12 + Math.sin(a) * h * 0.55;
    const p = new THREE.Path();
    p.absarc(hx, hy, h * (0.008 + 0.006 * r()), 0, Math.PI * 2, true);
    inner.holes.push(p);
  }
  const field = kit.extrude(inner, 0.012, PAL.paper.white);
  (field.material as THREE.Material[])[0] = batikFace(kit, "kawung", col.field, h * 0.12);
  field.position.set(0, h * 0.04, 0.016);
  g.add(field);
  // the gate (lawang) at the foot and the tree trunk rising from it
  const gate = new THREE.Shape();
  gate.moveTo(-w * 0.13, 0); gate.lineTo(w * 0.13, 0); gate.lineTo(w * 0.13, h * 0.16); gate.lineTo(0, h * 0.21); gate.lineTo(-w * 0.13, h * 0.16); gate.closePath();
  const gm = kit.extrude(gate, 0.014, col.trim);
  gm.position.set(0, h * 0.03, 0.03);
  g.add(gm);
  const trunk = new THREE.Shape();
  trunk.moveTo(-w * 0.02, 0); trunk.lineTo(w * 0.02, 0); trunk.lineTo(w * 0.008, h * 0.6); trunk.lineTo(-w * 0.008, h * 0.6); trunk.closePath();
  const tm = kit.extrude(trunk, 0.01, col.trim);
  tm.position.set(0, h * 0.24, 0.032);
  g.add(tm);
  g.traverse((o) => { o.castShadow = false; });
  return g;
}

/**
 * Gunungan transition: place `g` (built at height 1) in front of the camera so it rises over the frame, covers it at
 * the cut frame, then rises away. Returns true while it is on screen. Stepped at the stop-motion rate.
 * halfF frames before and after the cut.
 */
export function gununganWipe(g: THREE.Object3D, cam: THREE.PerspectiveCamera, frame: number, cutFrame: number, fps: number, stepFps: number, halfF = 10): boolean {
  const df = frame - cutFrame;
  if (df < -halfF || df > halfF) { g.visible = false; return false; }
  g.visible = true;
  const u = stepped(df / fps, stepFps) / (halfF / fps); // -1 .. 1
  const d = 1.2;
  const Hf = 2 * d * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
  // H = 2.2 x frame height: where the frame's top edge crosses it the gunungan is still ~1.0 frame-height wide, so
  // a 9:16 frame (0.56 wide) is fully covered at the cut; base just below the bottom edge
  const H = Hf * 2.2;
  g.scale.setScalar(H);
  const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(cam.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
  // u -1: wholly below the frame (top at the bottom edge); 0: covering; +1: wholly above (base at the top edge)
  const y = -Hf * 0.55 + (u < 0 ? u * Hf * 2.15 : u * Hf * 1.05);
  g.position.copy(cam.position).addScaledVector(fwd, d).addScaledVector(up, y);
  g.quaternion.copy(cam.quaternion);
  g.rotateZ(0.12 * Math.sin(u * Math.PI)); // the dalang twirls it a little as it passes
  return true;
}
