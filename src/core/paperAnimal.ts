// LEGACY (phase 6, 2026-12-11): new cast work goes to src/core/paperCharacter.ts (data config/paper_characters.json:
// printed face, expressions, actions, proposed variants). This file stays until the travel scene switches (phase 8).
// Card-built animal puppets for the paper world. First: SI KANCIL (the channel's fixed narrator, a mouse-deer).
// Layered extruded cards like paperPuppet.ts: the root origin is at the feet (standing) or the belly (sitting), the
// animal faces +z, its side profile is drawn in the XY plane and doubled so it reads from above and from behind.
// PLACEHOLDER design (the character sheet comes from the channel format package); swap the spec, keep the API.
import * as THREE from "three";
import { type PaperKit, circle, ellipse, polygon } from "./paperWorld";
import { PAL, STYLE } from "./paperStylePack";

export type AnimalSpec = { coat: string; belly: string; dark: string; eye?: string; scarf?: string; height?: number };
export type AnimalPose = { t: number; sit?: number; headTurn?: number; earFlick?: number; talking?: boolean };
export type Animal = { root: THREE.Group; pose: (p: AnimalPose) => void; height: number };

export const KANCIL_DEFAULT: AnimalSpec = STYLE.cast.kancil;

export function createKancil(kit: PaperKit, spec: AnimalSpec = KANCIL_DEFAULT): Animal {
  const H = spec.height ?? 0.5; // metres at the shoulder-ear top, standing
  const k = H / 0.5;
  const T = 0.03 * k;
  const root = new THREE.Group();
  root.name = "kancil";
  const body = new THREE.Group();
  root.add(body);
  const side = (shape: THREE.Shape, color: string, depth = T) => {
    // a profile card turned to face +x (the animal's side) so it looks along +z
    const m = kit.extrude(shape, depth, color);
    m.rotation.y = -Math.PI / 2;
    return m;
  };
  const add = (p: THREE.Object3D, o: THREE.Object3D, x = 0, y = 0, z = 0) => { o.position.set(x * k, y * k, z * k); p.add(o); return o; };
  // legs: four thin cards, pivot at the hip / shoulder
  const legs: THREE.Group[] = [];
  for (const [x, z] of [[-0.04, 0.1], [0.04, 0.1], [-0.04, -0.1], [0.04, -0.1]] as const) {
    const pv = add(body, new THREE.Group(), x, 0.2, z) as THREE.Group;
    add(pv, side(polygon([[-0.012 * k, -0.2 * k], [0.012 * k, -0.2 * k], [0.016 * k, 0], [-0.016 * k, 0]]), spec.dark));
    legs.push(pv);
  }
  // body: a bean profile (back arched), belly card under it, a short tail flag
  add(body, side(ellipse(0.17 * k, 0.075 * k), spec.coat, T * 3), 0, 0.25, 0);
  add(body, side(ellipse(0.12 * k, 0.035 * k), spec.belly, T * 3.2), 0, 0.21, 0.01);
  const tail = add(body, side(polygon([[0, 0], [-0.05 * k, 0.02 * k], [-0.04 * k, -0.015 * k]]), spec.belly), 0, 0.28, -0.17);
  // neck + head (pivot at the neck), long pointed snout, big ears, a bright eye each side
  const neck = add(body, new THREE.Group(), 0, 0.3, 0.13) as THREE.Group;
  add(neck, side(polygon([[-0.03 * k, 0], [0.03 * k, 0], [0.02 * k, 0.12 * k], [-0.02 * k, 0.12 * k]]), spec.coat, T * 2));
  const head = add(neck, new THREE.Group(), 0, 0.12, 0.01) as THREE.Group;
  add(head, side(polygon([[-0.05 * k, -0.02 * k], [0.02 * k, -0.035 * k], [0.11 * k, -0.01 * k], [0.02 * k, 0.04 * k], [-0.05 * k, 0.03 * k]]), spec.coat, T * 2.4));
  add(head, side(circle(0.012 * k), spec.dark, T * 2.6), 0, -0.012, 0.11);
  const ears: THREE.Object3D[] = [];
  for (const sx of [-1, 1]) {
    const ear = add(head, kit.extrude(polygon([[-0.02 * k, 0], [0.02 * k, 0], [0, 0.08 * k]]), T, spec.coat), sx * 0.025, 0.02, -0.02);
    ear.rotation.z = sx * -0.35;
    ears.push(ear);
    const eye = add(head, kit.extrude(circle(0.012 * k), T * 0.6, spec.eye ?? PAL.ink.eye), sx * 0.035, 0.008, 0.02);
    eye.rotation.y = sx * Math.PI / 2;
  }
  if (spec.scarf) add(neck, kit.extrude(polygon([[-0.045 * k, 0], [0.045 * k, 0], [0, -0.06 * k]]), T, spec.scarf), 0, 0.03, 0.04);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const pose = (p: AnimalPose) => {
    const sit = Math.min(1, Math.max(0, p.sit ?? 0));
    // sitting: legs fold under the body, the body drops onto its belly
    for (const L of legs) L.rotation.x = (L.position.z > 0 ? -1 : 1) * (Math.PI / 2) * 0.9 * sit;
    body.position.y = -0.18 * k * sit;
    neck.rotation.y = p.headTurn ?? 0;
    head.rotation.x = p.talking ? Math.sin(p.t * Math.PI * 12) * 0.06 : 0;
    const flick = (p.earFlick ?? 0) * Math.max(0, Math.sin(p.t * 9));
    ears.forEach((e, i) => (e.rotation.x = -0.2 - flick * (i ? 0.4 : 0.2)));
    tail.rotation.x = Math.sin(p.t * 3.1) * 0.25;
  };
  pose({ t: 0 });
  return { root, pose, height: H };
}
