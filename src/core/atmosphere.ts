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
  update: (t: number, camPos?: THREE.Vector3) => void;
};

/** Spawns gentle floating 3D bokeh dust motes across a bounding box with near-camera culling. */
export function createDustMotes(
  parent: THREE.Object3D,
  count: number,
  bounds: { x: [number, number]; y: [number, number]; z: [number, number] },
  opts: { size?: number; opacity?: number; color?: string; seed?: number; minCamDist?: number } = {},
): DustHandle {
  const { size = 0.045, opacity = 0.48, color = "#fff6db", seed = 17, minCamDist = 1.6 } = opts;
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

  const minD2 = minCamDist * minCamDist;
  const update = (t: number, camPos?: THREE.Vector3) => {
    for (const m of items) {
      const x = m.bx + Math.sin(t * m.spX + m.ph) * 0.28;
      const y = m.by + Math.cos(t * m.spY + m.ph) * 0.22;
      const z = m.bz + Math.sin(t * 0.3 + m.ph * 1.3) * 0.2;
      m.sp.position.set(x, y, z);
      if (camPos) {
        const dx = x - camPos.x;
        const dy = y - camPos.y;
        const dz = z - camPos.z;
        m.sp.visible = dx * dx + dy * dy + dz * dz >= minD2;
      } else {
        m.sp.visible = true;
      }
    }
  };
  return { group, update };
}

/** Creates 3D diagonal weather streaks (rain/ash) with automatic near-camera culling to prevent oversized streaks in lens. */
export function createWeatherStreaks(
  parent: THREE.Object3D,
  count: number,
  bounds: { x: [number, number]; yMax?: number; z: [number, number] },
  opts: { color?: string; opacity?: number; width?: number; length?: number; tiltZ?: number; minCamDist?: number } = {},
): DustHandle {
  const { color = "#c2dbf5", opacity = 0.34, width = 0.0045, length = 0.38, tiltZ = 0.14, minCamDist = 2.0 } = opts;
  const yMax = bounds.yMax ?? 6.4;
  const group = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const geo = new THREE.BoxGeometry(width, length, width);
  const items: { m: THREE.Mesh; bx: number; bz: number; spd: number; ph: number }[] = [];

  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.z = tiltZ;
    m.layers.set(NOINK);
    const u = ((i * 73) % 100) / 100;
    const v = ((i * 37) % 100) / 100;
    const bx = bounds.x[0] + (bounds.x[1] - bounds.x[0]) * u;
    const bz = bounds.z[0] + (bounds.z[1] - bounds.z[0]) * v;
    group.add(m);
    items.push({ m, bx, bz, spd: 8.5 + (i % 5) * 1.3, ph: (i * 0.27) % 1 });
  }
  parent.add(group);

  const minD2 = minCamDist * minCamDist;
  const update = (t: number, camPos?: THREE.Vector3) => {
    for (const r of items) {
      const y = yMax - ((t * r.spd + r.ph * yMax) % yMax);
      const x = r.bx - (yMax - y) * tiltZ;
      const z = r.bz;
      r.m.position.set(x, y, z);
      if (camPos) {
        const dx = x - camPos.x;
        const dy = y - camPos.y;
        const dz = z - camPos.z;
        r.m.visible = dx * dx + dy * dy + dz * dz >= minD2;
      } else {
        r.m.visible = true;
      }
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

/**
 * 4-edge feathered volumetric sunlight shafts (Gaussian X-profile + smooth Y-envelope = zero hard box edges).
 * Intended high along background/treetop corridors in moody golden hour or misty mountain scenes.
 */
export function createSunShafts(
  parent: THREE.Object3D,
  placements: Array<{ pos: V3; width?: number; height?: number; tiltZ?: number; rotY?: number }>,
  opts: { color?: string; opacity?: number } = {},
): THREE.Group {
  const { color = "#ffe0a4", opacity = 0.16 } = opts;
  const g = new THREE.Group();
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 256;
  const ctx = cv.getContext("2d")!;
  const img = ctx.createImageData(128, 256);
  for (let y = 0; y < 256; y++) {
    const v = Math.max(0, Math.min(1, y / 255));
    // Fade completely to zero at BOTH top edge and bottom edge
    const envY = Math.sin(Math.PI * Math.pow(v, 0.85));
    for (let x = 0; x < 128; x++) {
      const u = (x / 127 - 0.5) * 2.0;
      const envX = Math.exp(-u * u * 5.5) * Math.max(0, 1 - Math.abs(u));
      const a = Math.round(255 * Math.min(1, envX * envY));
      const idx = (y * 128 + x) * 4;
      img.data[idx] = 255;
      img.data[idx + 1] = 250;
      img.data[idx + 2] = 236;
      img.data[idx + 3] = a;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(cv);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });

  for (const pl of placements) {
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(pl.width ?? 2.6, pl.height ?? 6.5), mat);
    mesh.position.set(...pl.pos);
    mesh.rotation.y = pl.rotY ?? 0.25;
    mesh.rotation.z = pl.tiltZ ?? -0.38;
    mesh.layers.set(NOINK);
    mesh.renderOrder = 3;
    g.add(mesh);
  }
  parent.add(g);
  return g;
}
