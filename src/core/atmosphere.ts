// Atmospheric systems closing visual gaps from the reference standard:
// - Floating bokeh dust motes / pollen / underwater particles (NOINK)
// - Catenary overhead cables (power lines, street wires, clotheslines)
// - Festive glowing night string-lights with soft halos
import * as THREE from "three";
import { NOINK } from "./ink";
import { V3 } from "./camera";

const makeBokehTex = () => {
  const cv = document.createElement("canvas");
  cv.width = 64; cv.height = 64;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 4, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,252,238,0.95)");
  gr.addColorStop(0.55, "rgba(255,244,210,0.45)");
  gr.addColorStop(1, "rgba(255,244,210,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
};

export type DustHandle = {
  group: THREE.Group;
  update: (t: number) => void;
};

/** Spawns gentle floating 3D bokeh dust motes across a bounding box. */
export function createDustMotes(
  parent: THREE.Object3D,
  count: number,
  bounds: { x: [number, number]; y: [number, number]; z: [number, number] },
  opts: { size?: number; opacity?: number; color?: string; seed?: number } = {},
): DustHandle {
  const { size = 0.14, opacity = 0.55, color = "#fff6db", seed = 17 } = opts;
  const tex = makeBokehTex();
  const group = new THREE.Group();
  const items: { sp: THREE.Sprite; bx: number; by: number; bz: number; ph: number; spY: number; spX: number }[] = [];

  const rnd = (i: number, k: number) => {
    const v = Math.sin((i + seed) * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };

  for (let i = 0; i < count; i++) {
    const mat = new THREE.SpriteMaterial({
      map: tex,
      color,
      transparent: true,
      opacity: opacity * (0.45 + 0.55 * rnd(i, 1)),
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const sp = new THREE.Sprite(mat);
    const sc = size * (0.55 + 0.9 * rnd(i, 2));
    sp.scale.set(sc, sc, 1);
    const bx = bounds.x[0] + (bounds.x[1] - bounds.x[0]) * rnd(i, 3);
    const by = bounds.y[0] + (bounds.y[1] - bounds.y[0]) * rnd(i, 4);
    const bz = bounds.z[0] + (bounds.z[1] - bounds.z[0]) * rnd(i, 5);
    sp.position.set(bx, by, bz);
    sp.layers.set(NOINK);
    sp.renderOrder = 3;
    group.add(sp);
    items.push({ sp, bx, by, bz, ph: rnd(i, 6) * Math.PI * 2, spY: 0.25 + rnd(i, 7) * 0.45, spX: 0.15 + rnd(i, 8) * 0.3 });
  }
  parent.add(group);

  const update = (t: number) => {
    for (const m of items) {
      m.sp.position.set(
        m.bx + Math.sin(t * m.spX + m.ph) * 0.28,
        m.by + Math.cos(t * m.spY + m.ph) * 0.22,
        m.bz + Math.sin(t * 0.3 + m.ph * 1.3) * 0.2,
      );
    }
  };
  return { group, update };
}

/** Creates a sagging catenary cable (power lines, hanging wires, or glowing string-lights). */
export function createCatenaryCable(
  parent: THREE.Object3D,
  a: V3,
  b: V3,
  opts: {
    sag?: number;
    radius?: number;
    color?: string;
    bulbs?: number;
    bulbColor?: string;
    bulbIntensity?: number;
    segments?: number;
  } = {},
) {
  const { sag = 0.7, radius = 0.015, color = "#1f1d24", bulbs = 0, bulbColor = "#ffdf9a", bulbIntensity = 2.4, segments = 16 } = opts;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const u = i / segments;
    const dip = 4 * u * (1 - u) * sag;
    pts.push(new THREE.Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - dip, a[2] + (b[2] - a[2]) * u));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const geo = new THREE.TubeGeometry(curve, segments, radius, 5, false);
  const mat = new THREE.MeshBasicMaterial({ color });
  const wire = new THREE.Mesh(geo, mat);
  parent.add(wire);

  const bulbMeshes: { bulb: THREE.Mesh; halo: THREE.Sprite; mat: THREE.MeshBasicMaterial }[] = [];
  if (bulbs > 0) {
    const tex = makeBokehTex();
    const bulbGeo = new THREE.SphereGeometry(0.065, 10, 8);
    const col = new THREE.Color(bulbColor).multiplyScalar(bulbIntensity);
    for (let k = 1; k <= bulbs; k++) {
      const p = curve.getPoint(k / (bulbs + 1));
      const bMat = new THREE.MeshBasicMaterial({ color: col });
      const bulb = new THREE.Mesh(bulbGeo, bMat);
      bulb.position.copy(p).add(new THREE.Vector3(0, -0.07, 0));
      bulb.layers.set(NOINK);
      const haloMat = new THREE.SpriteMaterial({
        map: tex, color: bulbColor, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending,
      });
      const halo = new THREE.Sprite(haloMat);
      halo.position.copy(bulb.position);
      halo.scale.set(0.95, 0.95, 1);
      halo.layers.set(NOINK);
      halo.renderOrder = 4;
      parent.add(bulb, halo);
      bulbMeshes.push({ bulb, halo, mat: bMat });
    }
  }
  return { wire, bulbs: bulbMeshes };
}
