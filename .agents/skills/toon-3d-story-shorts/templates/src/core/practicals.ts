// Reusable Practical Warm Bokeh Lighting & 3D Narrative Visual Analogy Props (`cinematic_pbr`).
// Solves night-scene shadow crush (adds glowing string bulbs + practical street lamps yielding warm depth bokeh)
// and gives abstract concepts (e.g. time-skips, Planning Fallacy) concrete 3D physical visual props in-world.
import * as THREE from "three";
import { V3 } from "./camera";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";

function makeBokehHaloTexture(innerHex: string, midHex: string): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = 128;
  cv.height = 128;
  const g = cv.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 62);
  grad.addColorStop(0.0, "#ffffff");
  grad.addColorStop(0.22, innerHex);
  grad.addColorStop(0.58, midHex);
  grad.addColorStop(1.0, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface StringBokehOpts {
  key: string;
  spans: Array<{ from: V3; to: V3; sag?: number; bulbs?: number }>;
  bulbColor?: string;
  haloColor?: string;
  bulbRadius?: number;
  haloSize?: number;
  /** Places up to `maxPointLights` warm Three.js PointLights along spans to lift dark street surfaces. */
  maxPointLights?: number;
  pointLightIntensity?: number;
  pointLightDistance?: number;
}

/**
 * Overhead catenary festive/kampung street light strings with emissive bulbs, soft additive bokeh halos,
 * and balanced warm PointLights (creating warm-cool night depth like the reference alley shots).
 */
export function createStringBokehLights(opts: StringBokehOpts): {
  group: THREE.Group;
  setActive: (on: boolean, glowScale?: number) => void;
} {
  const {
    key,
    spans,
    bulbColor = "#ffe29e",
    haloColor = "rgba(255, 198, 108, 0.42)",
    bulbRadius = 0.048,
    haloSize = 0.52,
    maxPointLights = 3,
    pointLightIntensity = 3.2,
    pointLightDistance = 12.0,
  } = opts;

  const group = new THREE.Group();
  const wireMat = makePBRMat({ key: `sb_wire_${key}`, color: "#1c1f24", roughness: 0.85 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: bulbColor });
  const haloTex = makeBokehHaloTexture(bulbColor, haloColor);
  const haloMat = new THREE.SpriteMaterial({
    map: haloTex,
    transparent: true,
    opacity: 0.82,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const bulbGeo = new THREE.SphereGeometry(bulbRadius, 10, 8);
  const pointLights: THREE.PointLight[] = [];
  const haloSprites: THREE.Sprite[] = [];

  spans.forEach((sp, si) => {
    const pA = new THREE.Vector3(...sp.from);
    const pB = new THREE.Vector3(...sp.to);
    const sag = sp.sag ?? 0.42;
    const bulbs = sp.bulbs ?? 7;

    // Catenary cable curve
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 14; i++) {
      const u = i / 14;
      const p = pA.clone().lerp(pB, u);
      p.y -= sag * 4 * u * (1 - u);
      pts.push(p);
    }
    const wire = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.008, 5, false), wireMat);
    group.add(wire);

    for (let b = 1; b <= bulbs; b++) {
      const u = b / (bulbs + 1);
      const p = pA.clone().lerp(pB, u);
      p.y -= sag * 4 * u * (1 - u);

      const bulb = new THREE.Mesh(bulbGeo, bulbMat);
      bulb.position.set(p.x, p.y - bulbRadius * 1.1, p.z);
      bulb.layers.set(NOINK);
      group.add(bulb);

      const halo = new THREE.Sprite(haloMat);
      halo.position.copy(bulb.position);
      halo.scale.set(haloSize, haloSize, 1);
      halo.layers.set(NOINK);
      group.add(halo);
      haloSprites.push(halo);
    }

    if (pointLights.length < maxPointLights && si < maxPointLights) {
      const mid = pA.clone().lerp(pB, 0.5);
      mid.y -= sag + 0.15;
      const pl = new THREE.PointLight("#ffcf87", pointLightIntensity, pointLightDistance, 1.5);
      pl.position.copy(mid);
      group.add(pl);
      pointLights.push(pl);
    }
  });

  const setActive = (on: boolean, glowScale = 1.0) => {
    bulbMat.color.set(on ? bulbColor : "#6d6a62");
    haloMat.opacity = on ? Math.min(1, 0.82 * glowScale) : 0.0;
    haloSprites.forEach((s) => {
      s.visible = on;
    });
    pointLights.forEach((pl) => {
      pl.intensity = on ? pointLightIntensity * glowScale : 0;
    });
  };

  return { group, setActive };
}

export interface PracticalStreetLampOpts {
  key: string;
  height?: number;
  armLen?: number;
  poleCol?: string;
  bulbCol?: string;
  withPointLight?: boolean;
  intensity?: number;
}

/** Neighborhood curved-arm street lamp with glowing sodium/tungsten bulb, bokeh halo & ground light pool. */
export function createPracticalStreetLamp(opts: PracticalStreetLampOpts): {
  group: THREE.Group;
  setLit: (on: boolean) => void;
} {
  const {
    key,
    height = 4.6,
    armLen = 1.05,
    poleCol = "#3c434a",
    bulbCol = "#ffd98c",
    withPointLight = true,
    intensity = 4.2,
  } = opts;

  const group = new THREE.Group();
  const poleMat = makePBRMat({ key: `psl_p_${key}`, color: poleCol, roughness: 0.62, metalness: 0.45 });
  const hoodMat = makePBRMat({ key: `psl_h_${key}`, color: "#272c33", roughness: 0.52, metalness: 0.5 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: bulbCol });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.085, height, 10), poleMat);
  pole.position.y = height * 0.5;
  pole.castShadow = true;

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, armLen, 8), poleMat);
  arm.rotation.z = Math.PI / 2 - 0.2;
  arm.position.set(armLen * 0.46, height - 0.05, 0);

  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.16, 12), hoodMat);
  hood.position.set(armLen * 0.92, height + 0.04, 0);

  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), bulbMat);
  bulb.position.set(armLen * 0.92, height - 0.05, 0);
  bulb.layers.set(NOINK);

  const haloMat = new THREE.SpriteMaterial({
    map: makeBokehHaloTexture(bulbCol, "rgba(255, 185, 92, 0.36)"),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.position.copy(bulb.position);
  halo.scale.set(0.95, 0.95, 1);
  halo.layers.set(NOINK);

  const poolMat = new THREE.MeshBasicMaterial({
    map: makeBokehHaloTexture("rgba(255,214,140,0.34)", "rgba(255,180,92,0.12)"),
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), poolMat);
  pool.rotation.x = -Math.PI / 2;
  pool.position.set(armLen * 0.92, 0.025, 0);
  pool.layers.set(NOINK);

  group.add(pole, arm, hood, bulb, halo, pool);

  let pl: THREE.PointLight | null = null;
  if (withPointLight) {
    pl = new THREE.PointLight(bulbCol, intensity, 14, 1.45);
    pl.position.set(armLen * 0.92, height - 0.2, 0);
    group.add(pl);
  }

  const setLit = (on: boolean) => {
    bulbMat.color.set(on ? bulbCol : "#737067");
    halo.visible = on;
    pool.visible = on;
    if (pl) pl.intensity = on ? intensity : 0;
  };

  return { group, setLit };
}

export interface ComicClockBoardOpts {
  key: string;
  title?: string;
  subtitle?: string;
  frameCol?: string;
  faceCol?: string;
  accentCol?: string;
  width?: number;
  height?: number;
}

/**
 * 3D In-World Visual Analogy Board (animated analog clock + plan-vs-reality bar) for time-skips,
 * Planning Fallacy explainers, or countdown gags without floating empty HUD cards.
 */
export function createComicClockBoard3D(opts: ComicClockBoardOpts): {
  group: THREE.Group;
  setState: (hours: number, minutes: number, planRatio?: number, realityRatio?: number) => void;
} {
  const {
    key,
    title = "RENCANA vs REALITA",
    subtitle = "Bentar Doang",
    frameCol = "#5c3f28",
    faceCol = "#dfd5c0",
    accentCol = "#c2412d",
    width = 1.65,
    height = 1.95,
  } = opts;

  const group = new THREE.Group();
  const frameMat = makePBRMat({ key: `ccb_fr_${key}`, color: frameCol, roughness: 0.78 });
  const backing = new THREE.Mesh(boxGeo(V(-width * 0.5, 0, -0.09), V(width * 0.5, height, 0), 0, true), frameMat);
  backing.castShadow = true;
  group.add(backing);

  const cv = document.createElement("canvas");
  cv.width = 512;
  cv.height = 608;
  const g = cv.getContext("2d")!;
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88, metalness: 0.02 });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.14, height - 0.14), faceMat);
  face.position.set(0, height * 0.5, 0.008);
  group.add(face);

  const setState = (hours: number, minutes: number, planRatio = 0.15, realityRatio = 0.88) => {
    g.fillStyle = faceCol;
    g.fillRect(0, 0, 512, 608);
    g.strokeStyle = "#2b211b";
    g.lineWidth = 10;
    g.strokeRect(16, 16, 480, 576);

    g.fillStyle = "#241b17";
    g.textAlign = "center";
    g.font = "900 32px Inter, 'Segoe UI', sans-serif";
    g.fillText(title, 256, 70);
    if (subtitle) {
      g.fillStyle = accentCol;
      g.font = "800 24px Inter, 'Segoe UI', sans-serif";
      g.fillText(subtitle, 256, 108);
    }

    // Analog clock dial
    const cx = 256, cy = 268, r = 124;
    g.fillStyle = "#f2ebd9";
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.lineWidth = 8;
    g.strokeStyle = "#2b211b";
    g.stroke();

    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
      const r0 = i % 3 === 0 ? r - 22 : r - 14;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      g.lineTo(cx + Math.cos(a) * (r - 6), cy + Math.sin(a) * (r - 6));
      g.lineWidth = i % 3 === 0 ? 6 : 3;
      g.stroke();
    }

    const hAng = (((hours % 12) + minutes / 60) / 12) * Math.PI * 2 - Math.PI / 2;
    const mAng = ((minutes % 60) / 60) * Math.PI * 2 - Math.PI / 2;
    g.lineCap = "round";
    g.strokeStyle = "#241b17";
    g.lineWidth = 10;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(hAng) * (r * 0.54), cy + Math.sin(hAng) * (r * 0.54));
    g.stroke();
    g.strokeStyle = accentCol;
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(cx + Math.cos(mAng) * (r * 0.78), cy + Math.sin(mAng) * (r * 0.78));
    g.stroke();
    g.fillStyle = "#241b17";
    g.beginPath();
    g.arc(cx, cy, 9, 0, Math.PI * 2);
    g.fill();

    // Plan vs Reality horizontal bars
    const drawBar = (y: number, label: string, ratio: number, col: string) => {
      g.textAlign = "left";
      g.fillStyle = "#2b211b";
      g.font = "800 22px Inter, 'Segoe UI', sans-serif";
      g.fillText(label, 48, y);
      g.fillStyle = "#c7bea9";
      g.fillRect(48, y + 12, 416, 26);
      g.fillStyle = col;
      g.fillRect(48, y + 12, Math.max(8, Math.min(416, 416 * ratio)), 26);
      g.strokeStyle = "#2b211b";
      g.lineWidth = 3;
      g.strokeRect(48, y + 12, 416, 26);
    };
    drawBar(438, "RENCANA", Math.max(0, Math.min(1, planRatio)), "#3a7d5c");
    drawBar(514, "REALITA", Math.max(0, Math.min(1, realityRatio)), accentCol);

    tex.needsUpdate = true;
  };

  setState(7, 0, 0.15, 0.85);
  return { group, setState };
}
