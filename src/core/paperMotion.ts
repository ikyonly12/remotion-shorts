// "Living paper" motion for the paper-world 3D style. Rule (user, 2026-12-06): NO frame of the paper world is fully
// still — every set piece moves like real paper: it turns on a hinge at one edge, slides on a rail, or hangs on a
// thread; it never bends like cloth. All set motion is STEPPED at look.motion.fps (12 = stop-motion), the camera stays
// smooth. Places assemble as pop-ups (flats fold up from the floor) every time the story arrives somewhere new.
// No story names here: builders tag objects with animate()/popup(); applyPaperMotion() runs every frame.
import * as THREE from "three";
import type { PaperLook } from "./paperWorld";

export type MotionKind = "sway" | "flutter" | "spin" | "pendulum" | "slide" | "bob" | "flicker";
export type Motion = {
  kind: MotionKind;
  /** sway/flutter/pendulum: degrees (x the look's wind/idle scale for sway); slide/bob: metres; flicker: 0..1 depth */
  amp?: number;
  /** seconds per cycle (default from the look) */
  period?: number;
  /** extra phase in cycles (0..1) */
  phase?: number;
  axis?: "x" | "y" | "z";
  /** flicker targets */
  mat?: THREE.MeshStandardMaterial;
  light?: THREE.Light;
};

/** Tag an object with a motion. Its LOCAL ORIGIN is the hinge / rail anchor / thread point. */
export function animate<T extends THREE.Object3D>(o: T, ...m: Motion[]): T {
  o.userData.paperMotion = [...((o.userData.paperMotion as Motion[]) ?? []), ...m];
  return o;
}
/** Tag a flat as a pop-up piece: it folds up from lying flat (hinge = its local origin, bottom edge) in order k. */
export function popup<T extends THREE.Object3D>(o: T, k = 0): T {
  o.userData.paperPop = k;
  return o;
}

/** Time quantised to the stop-motion rate. */
export const stepped = (t: number, fps: number) => Math.floor(t * fps + 1e-6) / fps;

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const easeOutBack = (p: number) => {
  const c = 1.9;
  return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2);
};
const D = Math.PI / 180;

type Base = { pos: THREE.Vector3; rot: THREE.Euler; wx: number; intensity?: number };

/**
 * Apply every tagged motion under `root` at scene time t (seconds, NOT yet stepped; stepped here).
 * popT: seconds since the place under `popRoot` appeared (undefined = fully built).
 */
export function applyPaperMotion(root: THREE.Object3D, t: number, look: PaperLook, popRoot?: THREE.Object3D, popT?: number) {
  const M = look.motion;
  const ts = stepped(t, M.fps);
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    const ms = o.userData.paperMotion as Motion[] | undefined;
    const pop = o.userData.paperPop as number | undefined;
    if (!ms && pop === undefined) return;
    let b = o.userData.paperBase as Base | undefined;
    if (!b) {
      b = { pos: o.position.clone(), rot: o.rotation.clone(), wx: o.getWorldPosition(new THREE.Vector3()).x };
      for (const m of ms ?? []) if (m.kind === "flicker") b.intensity = m.mat?.emissiveIntensity;
      o.userData.paperBase = b;
    }
    o.position.copy(b.pos);
    o.rotation.copy(b.rot);
    const gust = 0.65 + 0.35 * Math.sin((2 * Math.PI * ts) / (M.wind_period_s * 3.7));
    for (const m of ms ?? []) {
      const P = m.period ?? M.wind_period_s;
      const ph = 2 * Math.PI * ((ts / P) + (m.phase ?? 0));
      const ax = m.axis ?? "z";
      if (m.kind === "sway") {
        // wind: the phase runs across the world in x, so a gust visibly travels through the set
        const a = (m.amp ?? 1) * M.wind_deg * gust * Math.sin(ph - (2 * Math.PI * b.wx) / M.wind_wave_m);
        o.rotation[ax] = b.rot[ax] + a * D;
      } else if (m.kind === "flutter") {
        const a = (m.amp ?? 1) * M.wind_deg * gust * (0.5 + 0.5 * Math.sin(ph * 1.7 - (2 * Math.PI * b.wx) / M.wind_wave_m));
        o.rotation[m.axis ?? "x"] = b.rot[m.axis ?? "x"] + a * D;
      } else if (m.kind === "pendulum") {
        o.rotation[ax] = b.rot[ax] + (m.amp ?? M.idle_deg) * D * Math.sin(ph);
      } else if (m.kind === "spin") {
        o.rotation[m.axis ?? "y"] = b.rot[m.axis ?? "y"] + 2 * Math.PI * (ts / (m.period ?? M.spin_period_s) + (m.phase ?? 0));
      } else if (m.kind === "slide") {
        o.position[m.axis ?? "x"] = b.pos[m.axis ?? "x"] + (m.amp ?? 0.3) * Math.sin(ph);
      } else if (m.kind === "bob") {
        o.position[m.axis ?? "y"] = b.pos[m.axis ?? "y"] + (m.amp ?? 0.05) * Math.sin(ph);
      } else if (m.kind === "flicker") {
        const n = hash(Math.round(ts * M.fps) + (m.phase ?? 0) * 977);
        const k = 1 - (m.amp ?? M.flicker) * n;
        if (m.mat && b.intensity !== undefined) m.mat.emissiveIntensity = b.intensity * k;
        // the world's update() sets the light's intensity every frame (day/night), so flicker scales the current value
        if (m.light) m.light.intensity *= k;
      }
    }
    if (pop !== undefined && popRoot && popT !== undefined && isUnder(o, popRoot)) {
      const ps = stepped(popT, M.fps);
      const p = Math.min(1, Math.max(0, (ps - pop * M.popup_stagger_s) / M.popup_s));
      // lying flat (-90 deg about its bottom hinge) -> standing, with the springy overshoot of a pop-up page
      o.rotation.x = o.rotation.x - (Math.PI / 2) * (1 - easeOutBack(p));
      if (p <= 0) o.scale.setScalar(1e-3); else o.scale.setScalar(1);
    } else if (pop !== undefined) {
      o.scale.setScalar(1);
    }
  });
}

function isUnder(o: THREE.Object3D, root: THREE.Object3D) {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p === root) return true;
  return false;
}

/** Objects that moved between two scene times (world matrices), for the [PAPER_WORLD_STILL] gate. */
export function snapshotMatrices(root: THREE.Object3D): Map<THREE.Object3D, THREE.Matrix4> {
  root.updateMatrixWorld(true);
  const m = new Map<THREE.Object3D, THREE.Matrix4>();
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) m.set(o, o.matrixWorld.clone()); });
  return m;
}
