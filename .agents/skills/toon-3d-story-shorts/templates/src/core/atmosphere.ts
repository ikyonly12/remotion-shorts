// Atmospheric systems closing visual gaps from the reference standard:
// - Floating bokeh dust motes / pollen / underwater particles (NOINK)
// - Catenary overhead cables (power lines, street wires, clotheslines)
// - Festive glowing night string-lights with soft halos
import * as THREE from "three";
import { NOINK } from "./ink";
import { V3 } from "./camera";
import { MoodParticleSpec } from "./sceneBlueprint";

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

/** Spawns gentle floating 3D bokeh dust motes across a bounding box with near-camera culling & indoor scale safety (v3.2). */
export function createDustMotes(
  parent: THREE.Object3D,
  count: number,
  bounds: { x: [number, number]; y: [number, number]; z: [number, number] },
  opts: { size?: number; opacity?: number; color?: string; seed?: number; minCamDist?: number; indoor?: boolean } = {},
): DustHandle {
  const isTightIndoor = opts.indoor ?? (bounds.x[1] - bounds.x[0] <= 7.0 && bounds.z[1] - bounds.z[0] <= 7.5);
  const baseSize = opts.size ?? 0.045;
  const size = isTightIndoor ? Math.min(baseSize, 0.016) : Math.min(baseSize, 0.055);
  const baseOp = opts.opacity ?? 0.48;
  const opacity = isTightIndoor ? Math.min(baseOp, 0.22) : baseOp;
  const { color = "#fff6db", seed = 17, minCamDist = isTightIndoor ? 1.85 : 1.6 } = opts;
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

const makeStreakTex = () => {
  const cv = document.createElement("canvas");
  cv.width = 16;
  cv.height = 64;
  const g = cv.getContext("2d")!;
  const gr = g.createLinearGradient(0, 0, 0, 64);
  gr.addColorStop(0, "rgba(255,255,255,0)");
  gr.addColorStop(0.35, "rgba(255,255,255,0.45)");
  gr.addColorStop(0.75, "rgba(255,255,255,0.95)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(4, 0, 8, 64);
  return new THREE.CanvasTexture(cv);
};

const makeSplashRingTex = () => {
  const cv = document.createElement("canvas");
  cv.width = 64;
  cv.height = 64;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(32, 32, 12, 32, 32, 30);
  gr.addColorStop(0, "rgba(255,255,255,0)");
  gr.addColorStop(0.6, "rgba(255,255,255,0.22)");
  gr.addColorStop(0.82, "rgba(255,255,255,0.75)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(cv);
};

/** Creates 3D diagonal tapered weather streaks (rain/ash) with automatic near-camera culling. */
export function createWeatherStreaks(
  parent: THREE.Object3D,
  count: number,
  bounds: { x: [number, number]; yMax?: number; z: [number, number] },
  opts: { color?: string; opacity?: number; width?: number; length?: number; tiltZ?: number; minCamDist?: number } = {},
): DustHandle {
  const { color = "#cfe2f7", opacity = 0.48, width = 0.012, length = 0.46, tiltZ = 0.14, minCamDist = 2.0 } = opts;
  const yMax = bounds.yMax ?? 6.8;
  const group = new THREE.Group();
  const streakTex = makeStreakTex();
  const mat = new THREE.MeshBasicMaterial({
    map: streakTex,
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const geo = new THREE.PlaneGeometry(Math.max(0.018, width * 2.2), length);
  const items: { m: THREE.Mesh; bx: number; bz: number; spd: number; ph: number }[] = [];

  for (let i = 0; i < count; i++) {
    const m = new THREE.Mesh(geo, mat);
    m.rotation.z = tiltZ;
    m.rotation.y = ((i % 3) - 1) * 0.45;
    m.layers.set(NOINK);
    const u = rndDet(i, 1, 211);
    const v = rndDet(i, 2, 211);
    const bx = bounds.x[0] + (bounds.x[1] - bounds.x[0]) * u;
    const bz = bounds.z[0] + (bounds.z[1] - bounds.z[0]) * v;
    group.add(m);
    items.push({ m, bx, bz, spd: 9.0 + (i % 5) * 1.4, ph: rndDet(i, 3, 211) });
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

const makeSoftWispTex = () => {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const g = cv.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 4, 64, 64, 60);
  gr.addColorStop(0, "rgba(255,255,255,0.65)");
  gr.addColorStop(0.45, "rgba(255,255,255,0.26)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(cv);
};

function rndDet(i: number, k: number, seed = 41): number {
  const v = Math.sin((i + seed) * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Driven directly by `MoodRecipe.particles[]` (sunlit_dust, ground_mist, rain_streaks, steam, embers, fireflies).
 * Zero hard edges, deterministic purely from `t`, with near-camera lens culling (`minCamDist`).
 */
export function createMoodAtmosphere(
  parent: THREE.Object3D,
  bounds: { x: [number, number]; y: [number, number]; z: [number, number] },
  particles: MoodParticleSpec[],
  opts: { minCamDist?: number; steamOrigin?: V3; emberOrigin?: V3 } = {},
): DustHandle {
  const { minCamDist = 1.7, steamOrigin, emberOrigin } = opts;
  const group = new THREE.Group();
  const updaters: Array<(t: number, camPos?: THREE.Vector3) => void> = [];
  const minD2 = minCamDist * minCamDist;
  const wispTex = makeSoftWispTex();
  const bokehTex = makeBokehTex();

  const cullByDist = (obj: THREE.Object3D, camPos?: THREE.Vector3) => {
    if (!camPos) {
      obj.visible = true;
      return;
    }
    const dx = obj.position.x - camPos.x;
    const dy = obj.position.y - camPos.y;
    const dz = obj.position.z - camPos.z;
    obj.visible = dx * dx + dy * dy + dz * dz >= minD2;
  };

  for (let pIdx = 0; pIdx < particles.length; pIdx++) {
    const spec = particles[pIdx];
    const ySpan: [number, number] = [spec.minY ?? bounds.y[0], spec.maxY ?? bounds.y[1]];

    if (spec.kind === "sunlit_dust") {
      const h = createDustMotes(
        group,
        spec.count,
        { x: bounds.x, y: ySpan, z: bounds.z },
        { size: spec.size ?? 0.05, opacity: spec.opacity, color: spec.color, seed: 19 + pIdx * 13, minCamDist },
      );
      updaters.push(h.update);
    } else if (spec.kind === "rain_streaks") {
      const h = createWeatherStreaks(
        group,
        spec.count,
        { x: bounds.x, yMax: ySpan[1], z: bounds.z },
        { color: spec.color, opacity: spec.opacity, width: spec.size ?? 0.014, length: 0.48, tiltZ: 0.15, minCamDist: Math.max(2.0, minCamDist) },
      );
      updaters.push(h.update);
    } else if (spec.kind === "rain_splashes") {
      const splashTex = makeSplashRingTex();
      const spGeo = new THREE.PlaneGeometry(1, 1);
      const splashes: Array<{ m: THREE.Mesh; mat: THREE.MeshBasicMaterial; bx: number; bz: number; ph: number; spd: number; sz: number }> = [];
      for (let i = 0; i < spec.count; i++) {
        const mat = new THREE.MeshBasicMaterial({
          map: splashTex,
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
          depthWrite: false,
        });
        const m = new THREE.Mesh(spGeo, mat);
        m.rotation.x = -Math.PI / 2;
        m.layers.set(NOINK);
        m.renderOrder = 2;
        group.add(m);
        splashes.push({
          m,
          mat,
          bx: bounds.x[0] + (bounds.x[1] - bounds.x[0]) * rndDet(i, 1, 307),
          bz: bounds.z[0] + (bounds.z[1] - bounds.z[0]) * rndDet(i, 2, 307),
          ph: rndDet(i, 3, 307),
          spd: (spec.speed ?? 3.2) * (0.7 + 0.6 * rndDet(i, 4, 307)),
          sz: (spec.size ?? 0.18) * (0.7 + 0.6 * rndDet(i, 5, 307)),
        });
      }
      updaters.push((t, camPos) => {
        for (const s of splashes) {
          const u = (t * s.spd + s.ph) % 1;
          const sc = s.sz * (0.35 + u * 1.15);
          s.m.scale.set(sc, sc, 1);
          s.m.position.set(s.bx, (spec.minY ?? 0.03) + 0.01, s.bz);
          s.mat.opacity = spec.opacity * (1 - u);
          cullByDist(s.m, camPos);
        }
      });
    } else if (spec.kind === "ground_mist") {
      const puffs: Array<{ sp: THREE.Sprite; bx: number; by: number; bz: number; spd: number; ph: number }> = [];
      for (let i = 0; i < spec.count; i++) {
        const mat = new THREE.SpriteMaterial({
          map: wispTex,
          color: spec.color,
          transparent: true,
          opacity: spec.opacity * (0.45 + 0.55 * rndDet(i, 1, 71)),
          depthWrite: false,
          blending: THREE.NormalBlending,
        });
        const sp = new THREE.Sprite(mat);
        const s = (spec.size ?? 2.6) * (0.75 + 0.65 * rndDet(i, 2, 71));
        sp.scale.set(s * 1.45, s * 0.55, 1);
        const bx = bounds.x[0] + (bounds.x[1] - bounds.x[0]) * rndDet(i, 3, 71);
        const by = ySpan[0] + (ySpan[1] - ySpan[0]) * rndDet(i, 4, 71);
        const bz = bounds.z[0] + (bounds.z[1] - bounds.z[0]) * rndDet(i, 5, 71);
        sp.position.set(bx, by, bz);
        sp.layers.set(NOINK);
        sp.renderOrder = 2;
        group.add(sp);
        puffs.push({ sp, bx, by, bz, spd: spec.speed ?? 0.14, ph: rndDet(i, 6, 71) * Math.PI * 2 });
      }
      updaters.push((t, camPos) => {
        for (const p of puffs) {
          p.sp.position.set(
            p.bx + Math.sin(t * p.spd + p.ph) * 0.45,
            p.by + Math.cos(t * 0.25 + p.ph) * 0.06,
            p.bz + Math.cos(t * p.spd * 0.7 + p.ph) * 0.25,
          );
          cullByDist(p.sp, camPos);
        }
      });
    } else if (spec.kind === "steam") {
      const org = steamOrigin ?? [
        (bounds.x[0] + bounds.x[1]) * 0.5,
        ySpan[0],
        (bounds.z[0] + bounds.z[1]) * 0.5,
      ];
      const wisps: Array<{ sp: THREE.Sprite; ox: number; oz: number; baseSc: number; ph: number; spd: number }> = [];
      for (let i = 0; i < spec.count; i++) {
        const mat = new THREE.SpriteMaterial({
          map: wispTex,
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
          depthWrite: false,
        });
        const sp = new THREE.Sprite(mat);
        sp.layers.set(NOINK);
        sp.renderOrder = 3;
        group.add(sp);
        wisps.push({
          sp,
          ox: org[0] + (rndDet(i, 1, 93) - 0.5) * 0.45,
          oz: org[2] + (rndDet(i, 2, 93) - 0.5) * 0.45,
          baseSc: (spec.size ?? 0.42) * (0.7 + 0.7 * rndDet(i, 3, 93)),
          ph: rndDet(i, 4, 93),
          spd: (spec.speed ?? 0.55) * (0.8 + 0.4 * rndDet(i, 5, 93)),
        });
      }
      updaters.push((t, camPos) => {
        const rise = Math.max(0.5, ySpan[1] - org[1]);
        for (const w of wisps) {
          const u = (t * w.spd * 0.45 + w.ph) % 1;
          const sc = w.baseSc * (0.65 + u * 1.4);
          w.sp.scale.set(sc, sc, 1);
          w.sp.position.set(w.ox + Math.sin(u * Math.PI * 2 + w.ph * 6) * 0.14, org[1] + u * rise, w.oz);
          (w.sp.material as THREE.SpriteMaterial).opacity = spec.opacity * Math.sin(Math.PI * u);
          cullByDist(w.sp, camPos);
        }
      });
    } else if (spec.kind === "embers") {
      const org = emberOrigin ?? [
        (bounds.x[0] + bounds.x[1]) * 0.5,
        ySpan[0],
        (bounds.z[0] + bounds.z[1]) * 0.5,
      ];
      const sparks: Array<{ sp: THREE.Sprite; ph: number; spd: number; r: number }> = [];
      for (let i = 0; i < spec.count; i++) {
        const mat = new THREE.SpriteMaterial({
          map: bokehTex,
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const sp = new THREE.Sprite(mat);
        const sc = (spec.size ?? 0.045) * (0.65 + 0.85 * rndDet(i, 1, 107));
        sp.scale.set(sc, sc, 1);
        sp.layers.set(NOINK);
        sp.renderOrder = 4;
        group.add(sp);
        sparks.push({
          sp,
          ph: rndDet(i, 2, 107),
          spd: (spec.speed ?? 0.85) * (0.65 + 0.7 * rndDet(i, 3, 107)),
          r: 0.15 + 0.45 * rndDet(i, 4, 107),
        });
      }
      updaters.push((t, camPos) => {
        const rise = Math.max(0.8, ySpan[1] - org[1]);
        for (const s of sparks) {
          const u = (t * s.spd * 0.5 + s.ph) % 1;
          const ang = u * Math.PI * 4 + s.ph * 12;
          s.sp.position.set(org[0] + Math.cos(ang) * s.r * (0.4 + u), org[1] + u * rise, org[2] + Math.sin(ang) * s.r * (0.4 + u));
          (s.sp.material as THREE.SpriteMaterial).opacity = spec.opacity * (1 - u * 0.85) * (0.6 + 0.4 * Math.sin(t * 9 + s.ph * 20));
          cullByDist(s.sp, camPos);
        }
      });
    } else if (spec.kind === "fireflies") {
      const bugs: Array<{ sp: THREE.Sprite; bx: number; by: number; bz: number; ph: number; spd: number }> = [];
      for (let i = 0; i < spec.count; i++) {
        const mat = new THREE.SpriteMaterial({
          map: bokehTex,
          color: spec.color,
          transparent: true,
          opacity: spec.opacity,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        const sp = new THREE.Sprite(mat);
        const sc = (spec.size ?? 0.06) * (0.65 + 0.7 * rndDet(i, 1, 131));
        sp.scale.set(sc, sc, 1);
        const bx = bounds.x[0] + (bounds.x[1] - bounds.x[0]) * rndDet(i, 2, 131);
        const by = ySpan[0] + (ySpan[1] - ySpan[0]) * rndDet(i, 3, 131);
        const bz = bounds.z[0] + (bounds.z[1] - bounds.z[0]) * rndDet(i, 4, 131);
        sp.layers.set(NOINK);
        sp.renderOrder = 4;
        group.add(sp);
        bugs.push({ sp, bx, by, bz, ph: rndDet(i, 5, 131) * Math.PI * 2, spd: spec.speed ?? 0.45 });
      }
      updaters.push((t, camPos) => {
        for (const b of bugs) {
          b.sp.position.set(
            b.bx + Math.sin(t * b.spd + b.ph) * 0.42,
            b.by + Math.cos(t * b.spd * 1.3 + b.ph) * 0.28,
            b.bz + Math.sin(t * b.spd * 0.8 + b.ph * 1.5) * 0.35,
          );
          const pulse = Math.max(0.08, Math.pow(0.5 + 0.5 * Math.sin(t * 2.4 + b.ph * 3), 2));
          (b.sp.material as THREE.SpriteMaterial).opacity = spec.opacity * pulse;
          cullByDist(b.sp, camPos);
        }
      });
    }
  }

  parent.add(group);
  return {
    group,
    update: (t: number, camPos?: THREE.Vector3) => {
      for (const fn of updaters) fn(t, camPos);
    },
  };
}
