// Ambient Living-World Details (v3.0): Animated Kampung Cat, Swaying Clothesline/Banners,
// Volumetric Streetlamp / Flashlight Light Cones & Orbiting Night Motes — makes worlds feel genuinely inhabited.
import * as THREE from "three";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { V3 } from "./camera";

export interface KampungCatOpts {
  key: string;
  furCol?: string;
  stripeCol?: string;
}

/**
 * Adorable seated 3D Kampung Cat (`kucing oren / belang`) with animated blinking eyes,
 * twitching ears & gently swaying curved tail — place on house porches, walls, or steps!
 */
export function createKampungCat(opts: KampungCatOpts): {
  group: THREE.Group;
  update: (t: number) => void;
} {
  const { key, furCol = "#d47d38", stripeCol = "#f0e2cc" } = opts;
  const group = new THREE.Group();
  const furM = makePBRMat({ key: `cat_f_${key}`, color: furCol, roughness: 0.84 });
  const bellyM = makePBRMat({ key: `cat_b_${key}`, color: stripeCol, roughness: 0.86 });
  const eyeM = new THREE.MeshBasicMaterial({ color: "#1c1a18" });
  const noseM = makePBRMat({ key: `cat_n_${key}`, color: "#d67a7e", roughness: 0.6 });

  const torso = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), furM);
  torso.scale.set(0.85, 1.18, 0.92);
  torso.position.set(0, 0.18, 0);
  torso.castShadow = true;

  const chest = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), bellyM);
  chest.scale.set(0.85, 1.05, 0.6);
  chest.position.set(0, 0.19, 0.10);

  const headGrp = new THREE.Group();
  headGrp.position.set(0, 0.39, 0.05);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.115, 14, 10), furM);
  head.scale.set(1.06, 0.94, 0.98);
  head.castShadow = true;
  const muzzle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), bellyM);
  muzzle.scale.set(1.15, 0.72, 0.8);
  muzzle.position.set(0, -0.025, 0.092);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), noseM);
  nose.position.set(0, -0.01, 0.13);

  const earL = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.09, 4), furM);
  earL.position.set(-0.072, 0.095, 0);
  earL.rotation.z = 0.28;
  const earR = earL.clone();
  earR.position.x = 0.072;
  earR.rotation.z = -0.28;

  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), eyeM);
  eyeL.position.set(-0.042, 0.018, 0.10);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.042;
  headGrp.add(head, muzzle, nose, earL, earR, eyeL, eyeR);

  // Curved animated tail
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.09, -0.11);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.04, 0.06, -0.14),
    new THREE.Vector3(0.12, 0.18, -0.16),
    new THREE.Vector3(0.16, 0.28, -0.10),
  ]);
  const tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 12, 0.022, 8, false), furM);
  tail.castShadow = true;
  tailPivot.add(tail);

  // Front paws
  for (const sx of [-0.052, 0.052]) {
    const paw = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), bellyM);
    paw.scale.set(0.9, 0.6, 1.3);
    paw.position.set(sx, 0.024, 0.12);
    group.add(paw);
  }
  group.add(torso, chest, headGrp, tailPivot);

  const update = (t: number) => {
    tailPivot.rotation.y = Math.sin(t * 2.4) * 0.32;
    tailPivot.rotation.z = Math.sin(t * 1.7 + 0.6) * 0.14;
    headGrp.rotation.y = Math.sin(t * 0.85) * 0.22;
    headGrp.rotation.z = Math.sin(t * 0.55) * 0.06;
    const blinkCycle = (t * 0.42) % 1;
    const ey = blinkCycle > 0.94 ? 0.15 : 1.0;
    eyeL.scale.y = eyeR.scale.y = ey;
    earL.rotation.z = 0.28 + (Math.sin(t * 5.2) > 0.92 ? 0.18 : 0);
  };

  return { group, update };
}

/**
 * Outdoor kampung clothesline (`jemuran`) strung between two world points with colorful hanging clothes
 * gently fluttering in the breeze (`update(t)`).
 */
export function createSwayingLaundry(opts: {
  key: string;
  from: V3;
  to: V3;
  colors?: string[];
  sag?: number;
}): { group: THREE.Group; update: (t: number) => void } {
  const { key, from, to, colors = ["#c95448", "#3b6e8c", "#d6a944", "#4b7a58", "#e0d8c8"], sag = 0.22 } = opts;
  const group = new THREE.Group();
  const a = new THREE.Vector3(...from);
  const b = new THREE.Vector3(...to);
  const mid = a.clone().lerp(b, 0.5);
  mid.y -= sag;

  const curve = new THREE.CatmullRomCurve3([a, mid, b]);
  const rope = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 16, 0.008, 6, false),
    makePBRMat({ key: `lnd_r_${key}`, color: "#3d3a36", roughness: 0.9 }),
  );
  group.add(rope);

  const dir = b.clone().sub(a);
  const yaw = Math.atan2(dir.x, dir.z) + Math.PI / 2;
  const items: Array<{ pivot: THREE.Group; phase: number }> = [];

  const n = colors.length;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.7) / (n + 0.4);
    const p = curve.getPoint(u);
    const pivot = new THREE.Group();
    pivot.position.copy(p);
    pivot.rotation.y = yaw;

    const w = 0.34 + (i % 2) * 0.12;
    const h = 0.44 + ((i + 1) % 3) * 0.12;
    const clothM = makePBRMat({ key: `lnd_c_${key}_${i}`, color: colors[i], roughness: 0.92, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), clothM);
    mesh.position.y = -h * 0.5;
    mesh.castShadow = true;
    pivot.add(mesh);
    group.add(pivot);
    items.push({ pivot, phase: i * 1.1 });
  }

  const update = (t: number) => {
    for (const it of items) {
      it.pivot.rotation.x = 0.08 + Math.sin(t * 2.1 + it.phase) * 0.14 + Math.sin(t * 3.8 + it.phase) * 0.05;
    }
  };
  return { group, update };
}

/**
 * Volumetric additive light cone + orbiting motes (`cahaya lampu / senter + debu/laron`)
 * adding genuine Blender-style atmospheric depth beneath night streetlamps or afternoon shafts.
 */
export function createVolumetricLightCone(opts: {
  pos: V3;
  height?: number;
  bottomRadius?: number;
  color?: string;
  opacity?: number;
  moteCount?: number;
}): { group: THREE.Group; update: (t: number) => void } {
  const { pos, height = 4.2, bottomRadius = 1.85, color = "#ffd98c", opacity = 0.085, moteCount = 10 } = opts;
  const group = new THREE.Group();
  group.position.set(...pos);

  const coneMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
  const cone = new THREE.Mesh(new THREE.ConeGeometry(bottomRadius, height, 18, 1, true), coneMat);
  cone.position.y = -height * 0.5;
  cone.layers.set(NOINK);
  group.add(cone);

  const moteMat = new THREE.MeshBasicMaterial({
    color: "#fff2cc",
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const moteGeo = new THREE.SphereGeometry(0.022, 6, 4);
  const motes: Array<{ m: THREE.Mesh; rad: number; spd: number; ph: number; yOff: number }> = [];
  for (let i = 0; i < moteCount; i++) {
    const m = new THREE.Mesh(moteGeo, moteMat);
    m.layers.set(NOINK);
    group.add(m);
    motes.push({
      m,
      rad: 0.18 + (i % 5) * 0.14,
      spd: 1.4 + (i % 4) * 0.55,
      ph: i * 1.7,
      yOff: -0.25 - (i / moteCount) * Math.min(1.6, height * 0.45),
    });
  }

  const update = (t: number) => {
    for (const it of motes) {
      const a = t * it.spd + it.ph;
      it.m.position.set(Math.cos(a) * it.rad, it.yOff + Math.sin(t * 2.2 + it.ph) * 0.09, Math.sin(a) * it.rad);
    }
  };
  return { group, update };
}
