// Frontage (L124) — what is on the OTHER side of the road, and what is in front of each house.
//
// A street used to be "house row | road | house row", always. Real kampung roads have a paddy, a canal, a school wall,
// a rail embankment, a football field or a banana grove on one side, and houses that sit back behind a fence with a
// yard (jemuran, sumur, kandang ayam, pohon mangga, motor...). This module builds both:
//
//   computeEdgePlan()   PURE: the surface zones (canal water + ground split + footbridge deck) and keep-out zones an
//                       edge adds. `architecture.ts` merges them into the street plan, so the headless gates replay
//                       exactly the geometry the builder lays down (same single-source-of-truth rule as the gutter).
//   createEdgeRow()     the meshes of one edge on one z-leg.
//   createYard()        fence + yard contents for ONE set-back house, in the house's local frame (front wall at z = 0,
//                       +z toward the road, road edge at z = setback + 1.25).
//
// Everything is procedural (no CC0 asset required) and merged per material, so a whole kebun is a handful of draw calls.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makePBRMat } from "./pbr";
import { boxGeo, createMotorbike, V } from "./props";
import type { EdgeKind } from "./typologies";

export type { EdgeKind } from "./typologies";
export type YardKind = "jemuran" | "kebun_pisang" | "tanaman_pot" | "kandang_ayam" | "sumur" | "pohon_buah" | "bale_bambu" | "tumpukan_kayu" | "motor";
export type FenceKind = "pagar_bambu" | "pagar_besi" | "tembok_rendah" | "pagar_hidup" | "terbuka";

export const GROUND_HALF = 13;

export interface EdgeLeg {
  id: string;
  axis: "z" | "x";
  from: number;
  to: number;
  halfWidth: number;
}

export interface EdgeZone {
  id: string;
  kind: "water" | "ground" | "deck";
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  topY: number;
}

export interface EdgeKeepOut {
  id: string;
  reason: "edge_scenery";
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

export interface EdgePlan {
  /** Canal water + footbridge decks (kali). */
  water: EdgeZone[];
  decks: EdgeZone[];
  /** Per `${legId}:${side}`: replacement ground strips (lateral ranges, absolute x) — only present for a kali side. */
  groundSplit: Record<string, Array<{ xMin: number; xMax: number }>>;
  keepOut: EdgeKeepOut[];
  /** Footbridge z per leg id (kali). */
  bridgeZ: Record<string, number>;
}

/** Lateral geometry of a kali edge relative to the road edge `re` (= halfWidth + 0.9). */
export const KALI = { bankIn: 0.55, waterIn: 0.95, waterOut: 3.15, bankOut: 3.55 } as const;

const sideSign = (s: "left" | "right"): -1 | 1 => (s === "left" ? -1 : 1);

/** Pure plan of the edges of a street (z-legs only — a side leg along X keeps its house rows). */
export function computeEdgePlan(opts: {
  key: string;
  legs: EdgeLeg[];
  edgeLeft?: EdgeKind;
  edgeRight?: EdgeKind;
}): EdgePlan {
  const plan: EdgePlan = { water: [], decks: [], groundSplit: {}, keepOut: [], bridgeZ: {} };
  for (const side of ["left", "right"] as const) {
    const kind = side === "left" ? opts.edgeLeft : opts.edgeRight;
    if (!kind || kind === "houses") continue;
    const s = sideSign(side);
    for (const leg of opts.legs) {
      if (leg.axis !== "z") continue;
      const re = leg.halfWidth + 0.9;
      const tag = `${opts.key}_edge_${side}_${leg.id}`;
      if (kind === "kali") {
        const x0 = s * (re + KALI.waterIn);
        const x1 = s * (re + KALI.waterOut);
        plan.water.push({ id: `${tag}_kali`, kind: "water", xMin: Math.min(x0, x1), xMax: Math.max(x0, x1), zMin: leg.from, zMax: leg.to, topY: -0.06 });
        plan.groundSplit[`${leg.id}:${side}`] = [
          { xMin: Math.min(s * re, s * (re + KALI.waterIn)), xMax: Math.max(s * re, s * (re + KALI.waterIn)) },
          { xMin: Math.min(s * (re + KALI.waterOut), s * GROUND_HALF), xMax: Math.max(s * (re + KALI.waterOut), s * GROUND_HALF) },
        ];
        const bz = leg.from + (leg.to - leg.from) * 0.34;
        plan.bridgeZ[leg.id] = bz;
        const b0 = s * (re + KALI.waterIn - 0.25);
        const b1 = s * (re + KALI.waterOut + 0.25);
        plan.decks.push({ id: `${tag}_bridge`, kind: "deck", xMin: Math.min(b0, b1), xMax: Math.max(b0, b1), zMin: bz - 0.7, zMax: bz + 0.7, topY: 0.16 });
        plan.keepOut.push({ id: `keepout_${tag}`, reason: "edge_scenery", xMin: Math.min(s * (re + 0.3), s * (re + KALI.bankOut)), xMax: Math.max(s * (re + 0.3), s * (re + KALI.bankOut)), zMin: leg.from, zMax: leg.to });
      } else {
        plan.keepOut.push({ id: `keepout_${tag}`, reason: "edge_scenery", xMin: Math.min(s * (re + 0.25), s * GROUND_HALF), xMax: Math.max(s * (re + 0.25), s * GROUND_HALF), zMin: leg.from, zMax: leg.to });
      }
    }
  }
  return plan;
}

// ---------------------------------------------------------------------------------------------------------------
// tiny deterministic helpers
function srnd(seed: number, k: number): number {
  let h = Math.imul((Math.floor(seed) | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(Math.floor(k) + 1, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

interface Part {
  geo: THREE.BufferGeometry;
  mat: THREE.Material;
}

/** Merges parts that share a material into one mesh each (draw-call budget). */
function mergeParts(parts: Part[], name: string): THREE.Group {
  const g = new THREE.Group();
  g.name = name;
  const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
  for (const p of parts) {
    const g2 = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    for (const attr of Object.keys(g2.attributes)) if (attr !== "position" && attr !== "normal" && attr !== "uv") g2.deleteAttribute(attr);
    if (!g2.attributes.uv) g2.setAttribute("uv", new THREE.BufferAttribute(new Float32Array((g2.attributes.position.count) * 2), 2));
    const list = byMat.get(p.mat) ?? [];
    list.push(g2);
    byMat.set(p.mat, list);
  }
  for (const [mat, geos] of byMat) {
    const merged = mergeGeometries(geos, false);
    if (!merged) continue;
    const m = new THREE.Mesh(merged, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  return g;
}

const placed = (geo: THREE.BufferGeometry, x: number, y: number, z: number, ry = 0, rx = 0, rz = 0, sx = 1, sy = 1, sz = 1): THREE.BufferGeometry => {
  const g = geo.clone();
  const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  g.applyMatrix4(m);
  return g;
};

const flat = (key: string, color: string, rough = 0.9): THREE.MeshStandardMaterial => makePBRMat({ key, color, roughness: rough });
const leafMat = (key: string, color: string): THREE.MeshStandardMaterial => new THREE.MeshStandardMaterial({ color, roughness: 0.85, side: THREE.DoubleSide, name: key });

function bananaClump(parts: Part[], mats: { trunk: THREE.Material; leaf: THREE.Material }, x: number, z: number, seed: number, scale = 1): void {
  const stems = 2 + Math.floor(srnd(seed, 1) * 3);
  for (let i = 0; i < stems; i++) {
    const ox = (srnd(seed, 2 + i) - 0.5) * 1.1 * scale;
    const oz = (srnd(seed, 8 + i) - 0.5) * 1.1 * scale;
    const hgt = (2.1 + srnd(seed, 14 + i) * 1.3) * scale;
    parts.push({ geo: placed(new THREE.CylinderGeometry(0.1 * scale, 0.14 * scale, hgt, 7), x + ox, hgt / 2, z + oz), mat: mats.trunk });
    const n = 6;
    for (let l = 0; l < n; l++) {
      const a = (l / n) * Math.PI * 2 + srnd(seed, 20 + i * 7 + l);
      const len = (1.6 + srnd(seed, 30 + l) * 0.5) * scale;
      const lg = new THREE.PlaneGeometry(0.62 * scale, len);
      lg.translate(0, len / 2, 0);
      parts.push({ geo: placed(lg, x + ox, hgt - 0.05, z + oz, a, 1.0 + srnd(seed, 40 + l) * 0.35), mat: mats.leaf });
    }
  }
}

function bambooClump(parts: Part[], mats: { trunk: THREE.Material; leaf: THREE.Material }, x: number, z: number, seed: number): void {
  const n = 7 + Math.floor(srnd(seed, 1) * 6);
  for (let i = 0; i < n; i++) {
    const a = srnd(seed, 2 + i) * Math.PI * 2;
    const rr = srnd(seed, 20 + i) * 0.7;
    const hgt = 5.5 + srnd(seed, 40 + i) * 3.5;
    const lean = (srnd(seed, 60 + i) - 0.5) * 0.18;
    parts.push({ geo: placed(new THREE.CylinderGeometry(0.035, 0.05, hgt, 5), x + Math.cos(a) * rr, hgt / 2, z + Math.sin(a) * rr, 0, lean, lean * 0.6), mat: mats.trunk });
    for (let l = 0; l < 3; l++) {
      const lg = new THREE.PlaneGeometry(0.7, 1.2);
      parts.push({ geo: placed(lg, x + Math.cos(a) * rr + lean * hgt * 0.5, hgt * (0.65 + l * 0.12), z + Math.sin(a) * rr, a + l, 0.6), mat: mats.leaf });
    }
  }
}

function roundTree(parts: Part[], mats: { trunk: THREE.Material; leaf: THREE.Material }, x: number, z: number, seed: number, scale = 1): void {
  const th = (2.2 + srnd(seed, 1) * 1.2) * scale;
  parts.push({ geo: placed(new THREE.CylinderGeometry(0.14 * scale, 0.22 * scale, th, 7), x, th / 2, z), mat: mats.trunk });
  for (let i = 0; i < 4; i++) {
    const rr = (1.3 + srnd(seed, 2 + i) * 0.9) * scale;
    parts.push({ geo: placed(new THREE.IcosahedronGeometry(rr, 1), x + (srnd(seed, 8 + i) - 0.5) * 1.6 * scale, th + 0.6 * scale + srnd(seed, 14 + i) * 1.1 * scale, z + (srnd(seed, 20 + i) - 0.5) * 1.6 * scale, 0, 0, 0, 1, 0.78, 1), mat: mats.leaf });
  }
}

function coconutPalm(parts: Part[], mats: { trunk: THREE.Material; leaf: THREE.Material }, x: number, z: number, seed: number): void {
  const hgt = 7 + srnd(seed, 1) * 3.5;
  const lean = (srnd(seed, 2) - 0.5) * 0.2;
  parts.push({ geo: placed(new THREE.CylinderGeometry(0.15, 0.24, hgt, 7), x, hgt / 2, z, 0, 0, lean), mat: mats.trunk });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + srnd(seed, 3);
    const lg = new THREE.PlaneGeometry(0.7, 3.4);
    lg.translate(0, 1.7, 0);
    parts.push({ geo: placed(lg, x - lean * hgt * 0.5, hgt - 0.1, z, a, 1.15 + srnd(seed, 5 + i) * 0.3), mat: mats.leaf });
  }
}

// ---------------------------------------------------------------------------------------------------------------
export interface EdgeRowOpts {
  key: string;
  side: "left" | "right";
  kind: EdgeKind;
  leg: EdgeLeg;
  seed: number;
  /** Palette wall/accent colours so a school wall / pabrik echoes the site. */
  walls: string[];
  accents: string[];
  /** z of the footbridge (kali) from `computeEdgePlan`. */
  bridgeZ?: number;
  groundCol?: string;
}

/** Builds one edge on one z-leg. Returns a group + a small report for gates / stills QA. */
export function createEdgeRow(opts: EdgeRowOpts): THREE.Group {
  const { key, side, kind, leg, seed, walls, accents } = opts;
  const s = sideSign(side);
  const re = leg.halfWidth + 0.9;
  const len = leg.to - leg.from;
  const zc = (leg.from + leg.to) / 2;
  const root = new THREE.Group();
  root.name = `edge_${kind}_${side}_${leg.id}`;
  const trunk = flat(`${key}_trunk`, "#6a4a30");
  const leaf = leafMat(`${key}_leaf`, ["#4f7a38", "#5b8740", "#456e32"][Math.floor(srnd(seed, 3) * 3)]);
  const leafDark = leafMat(`${key}_leafd`, "#3b5e2b");
  const parts: Part[] = [];
  const rnd = (k: number): number => srnd(seed, k);
  const latSpan0 = re + 0.7;

  if (kind === "sawah") {
    const stage = Math.floor(rnd(1) * 3); // 0 air tanam, 1 hijau, 2 menguning
    const x0 = s * latSpan0;
    const x1 = s * (GROUND_HALF - 0.4);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0), len), new THREE.MeshStandardMaterial({ color: stage === 0 ? "#6f7f6a" : "#5c6a45", roughness: 0.25, metalness: 0.1 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set((x0 + x1) / 2, 0.012, zc);
    water.receiveShadow = true;
    root.add(water);
    const mud = flat(`${key}_mud`, "#6e5a3f");
    const bund: Part[] = [];
    bund.push({ geo: placed(boxGeo(V(0, 0, 0), V(0.34, 0.2, len), 0, true), s * latSpan0 - (s < 0 ? 0.34 : 0), 0, leg.from), mat: mud });
    for (let zz = leg.from + 6 + rnd(2) * 3; zz < leg.to - 2; zz += 7 + rnd(3) * 3) bund.push({ geo: placed(boxGeo(V(0, 0, 0), V(Math.abs(x1 - x0), 0.2, 0.3), 0, true), Math.min(x0, x1), 0, zz), mat: mud });
    root.add(mergeParts(bund, "pematang"));
    if (stage > 0) {
      const tuft = new THREE.BufferGeometry();
      const tri = new Float32Array([-0.1, 0, 0, 0.1, 0, 0, 0, 0.55, 0, 0, 0, -0.1, 0, 0, 0.1, 0, 0.55, 0]);
      tuft.setAttribute("position", new THREE.BufferAttribute(tri, 3));
      tuft.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color: stage === 1 ? "#6aa83c" : "#c9b03e", roughness: 0.9, side: THREE.DoubleSide });
      const step = 0.62;
      const cols = Math.floor(Math.abs(x1 - x0) / step);
      const rows = Math.floor(len / step);
      const inst = new THREE.InstancedMesh(tuft, mat, cols * rows);
      const m4 = new THREE.Matrix4();
      let n = 0;
      for (let ci = 0; ci < cols; ci++) for (let ri = 0; ri < rows; ri++) {
        const zz = leg.from + ri * step + 0.3;
        if (Math.abs(Math.sin(zz * 0.91 + seed) * 7) % 7 < 0.12) continue;
        m4.compose(new THREE.Vector3(Math.min(x0, x1) + ci * step + (srnd(seed + ci, ri) - 0.5) * 0.25, 0.01, zz + (srnd(seed + ri, ci) - 0.5) * 0.25), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, srnd(ci, ri) * 3, 0)), new THREE.Vector3(1, 0.8 + srnd(ri, ci) * 0.7, 1));
        inst.setMatrixAt(n++, m4);
      }
      inst.count = n;
      inst.instanceMatrix.needsUpdate = true;
      inst.receiveShadow = true;
      root.add(inst);
    }
    const hutZ = leg.from + len * (0.25 + rnd(4) * 0.5);
    const hx = s * (GROUND_HALF - 3.2);
    const hut: Part[] = [];
    for (const lx of [-0.8, 0.8]) for (const lz of [-0.8, 0.8]) hut.push({ geo: placed(new THREE.CylinderGeometry(0.06, 0.07, 1.7, 6), hx + lx, 0.85, hutZ + lz), mat: trunk });
    hut.push({ geo: placed(boxGeo(V(-1.0, 0, -1.0), V(1.0, 0.1, 1.0), 0, true), hx, 1.5, hutZ), mat: trunk });
    hut.push({ geo: placed(new THREE.ConeGeometry(1.6, 1.0, 4).rotateY(Math.PI / 4), hx, 2.7, hutZ), mat: flat(`${key}_thatch`, "#b59a5c") });
    root.add(mergeParts(hut, "gubuk_jaga"));
    const sc = new THREE.Group();
    sc.name = "orang_orangan";
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 1.8, 6), trunk);
    pole.position.y = 0.9;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.3, 6), trunk);
    arm.rotation.z = Math.PI / 2;
    arm.position.y = 1.4;
    const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.55, 0.12), flat(`${key}_sh`, "#b84a3a"));
    shirt.position.y = 1.2;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.22, 10), flat(`${key}_caping`, "#c9ad62"));
    hat.position.y = 1.9;
    sc.add(pole, arm, shirt, hat);
    sc.position.set(s * (latSpan0 + 3 + rnd(5) * 4), 0, leg.from + len * (0.55 + rnd(6) * 0.3));
    root.add(sc);
    for (let i = 0; i < 5; i++) coconutPalm(parts, { trunk, leaf: leafDark }, s * (GROUND_HALF - 0.8 - rnd(10 + i) * 1.2), leg.from + (i + 0.5) * (len / 5) + (rnd(20 + i) - 0.5) * 4, seed + i);
  } else if (kind === "kebun") {
    const n = Math.floor((len * (GROUND_HALF - re - 1.2)) / 8);
    for (let i = 0; i < n; i++) {
      const x = s * (re + 1.3 + rnd(100 + i) * (GROUND_HALF - re - 2.2));
      const z = leg.from + 1.5 + rnd(200 + i) * (len - 3);
      const t = rnd(300 + i);
      if (t < 0.5) bananaClump(parts, { trunk: flat(`${key}_bt`, "#8a9a5a"), leaf }, x, z, seed + i * 13);
      else if (t < 0.72) bambooClump(parts, { trunk: flat(`${key}_bb`, "#a9a15a"), leaf: leafDark }, x, z, seed + i * 7);
      else if (t < 0.9) roundTree(parts, { trunk, leaf: leafDark }, x, z, seed + i * 5, 0.85 + rnd(400 + i) * 0.4);
      else coconutPalm(parts, { trunk, leaf: leafDark }, x, z, seed + i * 3);
    }
    // cassava / low shrubs fill the floor so the grove is not bare earth
    const shrub = flat(`${key}_shrub`, "#5c7f3a");
    for (let i = 0; i < Math.floor(len * 0.9); i++) parts.push({ geo: placed(new THREE.SphereGeometry(0.4 + rnd(500 + i) * 0.3, 6, 5), s * (re + 0.9 + rnd(600 + i) * 5), 0.25, leg.from + rnd(700 + i) * len, 0, 0, 0, 1.2, 0.7, 1), mat: shrub });
  } else if (kind === "lapangan") {
    const x0 = s * (re + 0.9);
    const x1 = s * (GROUND_HALF - 0.6);
    const dirt = rnd(1) > 0.5;
    const field = new THREE.Mesh(new THREE.PlaneGeometry(Math.abs(x1 - x0), len - 2), new THREE.MeshStandardMaterial({ color: dirt ? "#8b7a55" : "#6d8c4a", roughness: 0.97 }));
    field.rotation.x = -Math.PI / 2;
    field.position.set((x0 + x1) / 2, 0.01, zc);
    field.receiveShadow = true;
    root.add(field);
    const line = flat(`${key}_line`, "#ece8da");
    const lines: Part[] = [];
    const fx = (x0 + x1) / 2;
    const cz = zc + (rnd(2) - 0.5) * 6;
    const hw = Math.min(Math.abs(x1 - x0) / 2 - 0.4, 4.2);
    const hl = Math.min(len / 2 - 3, 8.5);
    lines.push({ geo: placed(boxGeo(V(-hw, 0, -0.04), V(hw, 0.02, 0.04), 0, true), fx, 0.015, cz - hl), mat: line });
    lines.push({ geo: placed(boxGeo(V(-hw, 0, -0.04), V(hw, 0.02, 0.04), 0, true), fx, 0.015, cz + hl), mat: line });
    lines.push({ geo: placed(boxGeo(V(-0.04, 0, -hl), V(0.04, 0.02, hl), 0, true), fx - hw, 0.015, cz), mat: line });
    lines.push({ geo: placed(boxGeo(V(-0.04, 0, -hl), V(0.04, 0.02, hl), 0, true), fx + hw, 0.015, cz), mat: line });
    lines.push({ geo: placed(boxGeo(V(-hw, 0, -0.04), V(hw, 0.02, 0.04), 0, true), fx, 0.015, cz), mat: line });
    root.add(mergeParts(lines, "marka"));
    const frame: Part[] = [];
    const steel = flat(`${key}_steel`, "#cfd3d6", 0.5);
    if (rnd(3) > 0.45) {
      for (const pz of [cz - 0.0]) for (const px of [fx - hw - 0.0, fx + hw]) frame.push({ geo: placed(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 7), px, 1.3, pz), mat: steel });
      frame.push({ geo: placed(boxGeo(V(-hw, 0, -0.01), V(hw, 0.9, 0.01), 0, true), fx, 1.6, cz), mat: flat(`${key}_net`, "#3a3d40", 0.95) });
    } else {
      for (const gz of [cz - hl, cz + hl]) {
        for (const gx of [fx - 1.3, fx + 1.3]) frame.push({ geo: placed(new THREE.CylinderGeometry(0.045, 0.045, 1.8, 6), gx, 0.9, gz), mat: steel });
        frame.push({ geo: placed(new THREE.CylinderGeometry(0.045, 0.045, 2.6, 6).rotateZ(Math.PI / 2), fx, 1.8, gz), mat: steel });
      }
    }
    root.add(mergeParts(frame, "tiang_gawang"));
    for (let i = 0; i < 3; i++) roundTree(parts, { trunk, leaf: leafDark }, s * (GROUND_HALF - 0.7), leg.from + (i + 0.5) * (len / 3) + (rnd(10 + i) - 0.5) * 4, seed + i, 1.0 + rnd(20 + i) * 0.3);
    const bench = flat(`${key}_bench`, "#7a5a3a");
    parts.push({ geo: placed(boxGeo(V(-0.9, 0, -0.2), V(0.9, 0.45, 0.2), 0, true), s * (re + 1.3), 0, cz + hl * 0.3), mat: bench });
  } else if (kind === "kali") {
    const x0 = s * (re + KALI.waterIn);
    const x1 = s * (re + KALI.waterOut);
    const w = Math.abs(x1 - x0);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(w, len), new THREE.MeshStandardMaterial({ color: ["#4c6244", "#5a6b52", "#6b6a4a"][Math.floor(rnd(1) * 3)], roughness: 0.14, metalness: 0.12, envMapIntensity: 1.2 }));
    water.rotation.x = -Math.PI / 2;
    water.position.set((x0 + x1) / 2, -0.06, zc);
    water.receiveShadow = true;
    root.add(water);
    const stone = flat(`${key}_stone`, "#8a8578");
    const bed = flat(`${key}_bed`, "#4a4a3a");
    const bank: Part[] = [];
    bank.push({ geo: placed(boxGeo(V(0, 0, 0), V(Math.abs(x1 - x0) + 0.2, 0.05, len), 0, true), Math.min(x0, x1) - 0.1, -0.2, leg.from), mat: bed });
    for (const edge of [s * (re + KALI.waterIn - 0.18), s * (re + KALI.waterOut)]) bank.push({ geo: placed(boxGeo(V(0, 0, 0), V(0.18, 0.5, len), 0, true), Math.min(edge, edge + 0.18) - (s < 0 ? 0 : 0), -0.2, leg.from), mat: stone });
    const bz = opts.bridgeZ ?? leg.from + len * 0.34;
    const plank = flat(`${key}_plank`, "#8a6a44");
    const x00 = s * (re + KALI.waterIn - 0.25);
    const x11 = s * (re + KALI.waterOut + 0.25);
    bank.push({ geo: placed(boxGeo(V(0, 0, 0), V(Math.abs(x11 - x00), 0.1, 1.4), 0, true), Math.min(x00, x11), 0.06, bz - 0.7), mat: plank });
    for (const zz of [bz - 0.7, bz + 0.62]) bank.push({ geo: placed(boxGeo(V(0, 0, 0), V(Math.abs(x11 - x00), 0.8, 0.08), 0, true), Math.min(x00, x11), 0.1, zz), mat: flat(`${key}_rail`, "#6a4a30") });
    root.add(mergeParts(bank, "tanggul_kali"));
    // the far bank: rear walls / fences / greenery of the next kampung
    const far = s * (re + KALI.bankOut + 0.8);
    for (let zz = leg.from + 2; zz < leg.to - 1; zz += 3.4 + rnd(7) * 2.2) {
      const t = rnd(50 + zz);
      if (t < 0.45) bananaClump(parts, { trunk: flat(`${key}_bt`, "#8a9a5a"), leaf }, far + s * rnd(60 + zz) * 3, zz, seed + Math.round(zz));
      else if (t < 0.7) roundTree(parts, { trunk, leaf: leafDark }, far + s * rnd(61 + zz) * 3, zz, seed + Math.round(zz), 0.9);
      else {
        const hh = 2.3 + rnd(62 + zz) * 1.6;
        parts.push({ geo: placed(boxGeo(V(0, 0, 0), V(3.4, hh, 3.0), 0, true), far + s * 1.2 - (s > 0 ? 0 : 3.4), 0, zz - 1.5), mat: flat(`${key}_rw${Math.round(rnd(63 + zz) * 3)}`, walls[Math.floor(rnd(64 + zz) * walls.length) % walls.length]) });
        parts.push({ geo: placed(boxGeo(V(0, 0, 0), V(3.7, 0.14, 3.3), 0, true), far + s * 1.2 - (s > 0 ? 0.15 : 3.55), hh, zz - 1.65), mat: flat(`${key}_rr`, accents[0] ?? "#6a4a30") });
      }
    }
  } else if (kind === "tembok") {
    const wallCol = walls[Math.floor(rnd(1) * walls.length) % walls.length];
    const capCol = accents[Math.floor(rnd(2) * accents.length) % accents.length];
    const hgt = 2.4 + rnd(3) * 0.7;
    const wx = s * (re + 0.9);
    const wallM = flat(`${key}_wall`, wallCol);
    const wall: Part[] = [];
    const gateZ = leg.from + len * (0.35 + rnd(4) * 0.3);
    const segs: Array<[number, number]> = [[leg.from, gateZ - 1.6], [gateZ + 1.6, leg.to]];
    for (const [a, b] of segs) {
      wall.push({ geo: placed(boxGeo(V(0, 0, 0), V(0.3, hgt, b - a), 0, true), wx - 0.15, 0, a), mat: wallM });
      wall.push({ geo: placed(boxGeo(V(0, 0, 0), V(0.46, 0.14, b - a), 0, true), wx - 0.23, hgt, a), mat: flat(`${key}_cap`, capCol) });
      for (let zz = a + 0.6; zz < b; zz += 4.2) wall.push({ geo: placed(boxGeo(V(0, 0, 0), V(0.52, hgt + 0.2, 0.4), 0, true), wx - 0.26, 0, zz - 0.2), mat: wallM });
    }
    for (const gzz of [gateZ - 1.6, gateZ + 1.6]) wall.push({ geo: placed(boxGeo(V(0, 0, 0), V(0.6, hgt + 0.5, 0.6), 0, true), wx - 0.3, 0, gzz - 0.3), mat: flat(`${key}_gp`, capCol) });
    const bars = flat(`${key}_bars`, "#2b2f33", 0.5);
    for (let zz = gateZ - 1.2; zz <= gateZ + 1.2; zz += 0.2) wall.push({ geo: placed(new THREE.CylinderGeometry(0.02, 0.02, hgt - 0.3, 5), wx, (hgt - 0.3) / 2, zz), mat: bars });
    wall.push({ geo: placed(boxGeo(V(0, 0, 0), V(0.06, 0.06, 2.4), 0, true), wx - 0.03, hgt - 0.4, gateZ - 1.2), mat: bars });
    // the compound behind: a long low building + trees
    const bH = 4.2 + rnd(5) * 2.6;
    wall.push({ geo: placed(boxGeo(V(0, 0, 0), V(5.5, bH, len - 4), 0, true), s * (re + 3.4) - (s > 0 ? 0 : 5.5), 0, leg.from + 2), mat: flat(`${key}_bld`, walls[(1 + Math.floor(rnd(6) * 3)) % walls.length]) });
    wall.push({ geo: placed(boxGeo(V(0, 0, 0), V(6.0, 0.2, len - 3.4), 0, true), s * (re + 3.4) - (s > 0 ? 0.25 : 5.75), bH, leg.from + 1.7), mat: flat(`${key}_bldr`, accents[0] ?? "#6a4a30") });
    root.add(mergeParts(wall, "tembok_kompleks"));
    for (let zz = leg.from + 2; zz < leg.to - 1; zz += 4 + rnd(8) * 3) roundTree(parts, { trunk, leaf: leafDark }, s * (re + 2.2 + rnd(9 + zz) * 0.8), zz, seed + Math.round(zz), 0.9 + rnd(10 + zz) * 0.5);
  } else if (kind === "rel") {
    const rail: Part[] = [];
    const bal = flat(`${key}_ballast`, "#7d7a72");
    const steel = flat(`${key}_rail`, "#6b6f73", 0.4);
    const sleeper = flat(`${key}_sleeper`, "#5a4a3c");
    const pts: Array<[number, number]> = [[0, -0.02], [5.4, -0.02], [4.3, 0.95], [1.3, 0.95]];
    const ordered = s < 0 ? pts.map(([px, py]) => [-px, py] as [number, number]).reverse() : pts;
    const emb = new THREE.Shape();
    ordered.forEach(([px, py], i) => (i === 0 ? emb.moveTo(px, py) : emb.lineTo(px, py)));
    emb.closePath();
    const embGeo = new THREE.ExtrudeGeometry(emb, { depth: len, bevelEnabled: false });
    rail.push({ geo: placed(embGeo, s * (re + 1.2), 0, leg.from), mat: bal });
    const topX = s * (re + 1.2 + 2.8);
    for (const dx of [-0.72, 0.72]) rail.push({ geo: placed(boxGeo(V(-0.04, 0, 0), V(0.04, 0.12, len), 0, true), topX + dx, 0.95, leg.from), mat: steel });
    for (let zz = leg.from; zz < leg.to; zz += 0.75) rail.push({ geo: placed(boxGeo(V(-1.0, 0, -0.1), V(1.0, 0.1, 0.1), 0, true), topX, 0.95, zz), mat: sleeper });
    const wire = flat(`${key}_wire`, "#9aa0a4", 0.5);
    const fenceX = s * (re + 1.0);
    for (let zz = leg.from + 1; zz < leg.to; zz += 3) rail.push({ geo: placed(new THREE.CylinderGeometry(0.035, 0.04, 1.5, 6), fenceX, 0.75, zz), mat: wire });
    for (const yy of [0.35, 0.75, 1.15]) rail.push({ geo: placed(boxGeo(V(-0.01, 0, 0), V(0.01, 0.03, len), 0, true), fenceX, yy, leg.from), mat: wire });
    const sigZ = leg.from + len * (0.3 + rnd(2) * 0.4);
    rail.push({ geo: placed(new THREE.CylinderGeometry(0.06, 0.07, 4.2, 7), topX + 1.5 * s, 0.95 + 2.1, sigZ), mat: steel });
    rail.push({ geo: placed(boxGeo(V(-0.18, 0, -0.1), V(0.18, 0.7, 0.1), 0, true), topX + 1.5 * s, 0.95 + 3.6, sigZ), mat: flat(`${key}_sigbox`, "#23272b") });
    rail.push({ geo: placed(new THREE.SphereGeometry(0.1, 8, 6), topX + 1.5 * s, 0.95 + 4.0, sigZ + 0.12), mat: new THREE.MeshBasicMaterial({ color: rnd(3) > 0.5 ? "#d93a2f" : "#46c35a" }) });
    root.add(mergeParts(rail, "tanggul_rel"));
    for (let i = 0; i < 3; i++) roundTree(parts, { trunk, leaf: leafDark }, s * (GROUND_HALF - 0.6), leg.from + (i + 0.5) * (len / 3), seed + i, 1.1);
  }
  if (parts.length) root.add(mergeParts(parts, `edge_foliage_${kind}`));
  root.userData.edge = { kind, side, leg: leg.id };
  return root;
}

// ---------------------------------------------------------------------------------------------------------------
export interface YardOpts {
  key: string;
  seed: number;
  /** House front width (m) and the lateral x of its door centre in the house frame. */
  w: number;
  doorX: number;
  /** Extra setback behind the default wall line (m). The road edge is at local z = setback + 1.25. */
  setback: number;
  fence: FenceKind;
  contents: YardKind[];
  wallCol: string;
  accentCol: string;
}

/** Fence + yard contents for one set-back house, in the house's local frame (front wall z = 0, +z toward the road). */
export function createYard(opts: YardOpts): THREE.Group {
  const { key, seed, w, doorX, setback, fence, contents } = opts;
  const root = new THREE.Group();
  root.name = `yard_${key}`;
  const fz = setback + 0.85; // fence line (0.4 m inside the road edge)
  const parts: Part[] = [];
  const wood = flat(`${key}_ywd`, "#8a6a44");
  const bamboo = flat(`${key}_ybb`, "#b3a35c");
  const metal = flat(`${key}_ymt`, ["#2b2f33", "#3f5a3a", "#6b2f2a"][Math.floor(srnd(seed, 1) * 3)], 0.5);
  const leaf = leafMat(`${key}_yleaf`, "#4f7a38");
  const leafD = leafMat(`${key}_yleafd`, "#3b5e2b");
  const x0 = -w / 2 - 0.2;
  const x1 = w / 2 + 0.2;
  const inGate = (x: number): boolean => Math.abs(x - doorX) < 0.6;
  if (fence === "pagar_bambu") {
    for (let x = x0; x <= x1; x += 0.42) if (!inGate(x)) parts.push({ geo: placed(new THREE.CylinderGeometry(0.03, 0.035, 1.0 + srnd(seed, Math.round(x * 10)) * 0.25, 5), x, 0.55, fz), mat: bamboo });
    for (const yy of [0.35, 0.8]) for (const [a, b] of [[x0, doorX - 0.6], [doorX + 0.6, x1]]) if (b > a) parts.push({ geo: placed(new THREE.CylinderGeometry(0.025, 0.025, b - a, 5).rotateZ(Math.PI / 2), (a + b) / 2, yy, fz + 0.03), mat: bamboo });
  } else if (fence === "pagar_besi") {
    for (let x = x0; x <= x1; x += 0.17) if (!inGate(x)) parts.push({ geo: placed(new THREE.CylinderGeometry(0.014, 0.014, 1.1, 5), x, 0.6, fz), mat: metal });
    for (const yy of [0.12, 1.1]) for (const [a, b] of [[x0, doorX - 0.6], [doorX + 0.6, x1]]) if (b > a) parts.push({ geo: placed(boxGeo(V(0, 0, -0.025), V(b - a, 0.05, 0.025), 0, true), a, yy, fz), mat: metal });
    for (const gx of [doorX - 0.6, doorX + 0.6]) parts.push({ geo: placed(boxGeo(V(-0.07, 0, -0.07), V(0.07, 1.35, 0.07), 0, true), gx, 0, fz), mat: metal });
  } else if (fence === "tembok_rendah") {
    const wm = flat(`${key}_ywl`, opts.wallCol);
    for (const [a, b] of [[x0, doorX - 0.6], [doorX + 0.6, x1]]) if (b > a) {
      parts.push({ geo: placed(boxGeo(V(0, 0, -0.1), V(b - a, 0.95, 0.1), 0, true), a, 0, fz), mat: wm });
      parts.push({ geo: placed(boxGeo(V(-0.02, 0, -0.14), V(b - a + 0.02, 0.07, 0.14), 0, true), a, 0.95, fz), mat: flat(`${key}_ywc`, opts.accentCol) });
    }
    for (const gx of [doorX - 0.65, doorX + 0.65]) parts.push({ geo: placed(boxGeo(V(-0.14, 0, -0.14), V(0.14, 1.25, 0.14), 0, true), gx, 0, fz), mat: wm });
  } else if (fence === "pagar_hidup") {
    for (let x = x0 + 0.2; x <= x1; x += 0.55) if (!inGate(x)) parts.push({ geo: placed(new THREE.SphereGeometry(0.4 + srnd(seed, Math.round(x * 7)) * 0.12, 7, 5), x, 0.5, fz, 0, 0, 0, 1, 1.15, 1), mat: leafD });
  }
  const avail = setback - 0.4;
  const slots: number[] = [];
  const lanes = [x0 + 0.6, x1 - 0.6, (x0 + x1) / 2];
  for (const lx of lanes) if (!inGate(lx) && Math.abs(lx - doorX) > 0.9) slots.push(lx);
  const n = avail < 0.9 ? 0 : avail < 1.7 ? 1 : 2;
  const chosen = contents.slice(0, Math.min(n, slots.length));
  chosen.forEach((c, i) => {
    const x = slots[i];
    const z = 1.55 + Math.max(0, (avail - 1.1) * 0.5) + srnd(seed, 40 + i) * 0.25;
    const sd = seed * 7 + i * 31;
    if (c === "kebun_pisang") bananaClump(parts, { trunk: flat(`${key}_ybt`, "#8a9a5a"), leaf }, x, z, sd, 0.8);
    else if (c === "pohon_buah") roundTree(parts, { trunk: flat(`${key}_ytr`, "#6a4a30"), leaf: leafD }, x, z, sd, 0.75);
    else if (c === "tanaman_pot") {
      for (let k = 0; k < 3; k++) {
        parts.push({ geo: placed(new THREE.CylinderGeometry(0.2, 0.15, 0.3, 8), x + (k - 1) * 0.5, 0.15, z), mat: flat(`${key}_ypot`, "#a85a3e") });
        parts.push({ geo: placed(new THREE.SphereGeometry(0.28, 7, 6), x + (k - 1) * 0.5, 0.55, z, 0, 0, 0, 1, 0.9, 1), mat: leaf });
      }
    } else if (c === "jemuran") {
      for (const dx of [-0.9, 0.9]) parts.push({ geo: placed(new THREE.CylinderGeometry(0.025, 0.03, 2.1, 5), x + dx, 1.05, z), mat: bamboo });
      parts.push({ geo: placed(new THREE.CylinderGeometry(0.015, 0.015, 1.8, 5).rotateZ(Math.PI / 2), x, 2.0, z), mat: metal });
      const cols = ["#d94a4a", "#f2f0e8", "#4a7ac9", "#e7c34a", "#5aa56a"];
      for (let k = 0; k < 4; k++) parts.push({ geo: placed(new THREE.PlaneGeometry(0.32, 0.5), x - 0.6 + k * 0.4, 1.74, z), mat: leafMat(`${key}_cl${k}_${Math.floor(srnd(sd, k) * 5)}`, cols[(k + Math.floor(srnd(sd, 9) * 5)) % cols.length]) });
    } else if (c === "kandang_ayam") {
      parts.push({ geo: placed(boxGeo(V(-0.5, 0, -0.4), V(0.5, 0.9, 0.4), 0, true), x, 0.35, z), mat: bamboo });
      parts.push({ geo: placed(boxGeo(V(-0.6, 0, -0.5), V(0.6, 0.1, 0.5), 0, true), x, 1.25, z), mat: wood });
      for (const dx of [-0.45, 0.45]) for (const dz of [-0.35, 0.35]) parts.push({ geo: placed(new THREE.CylinderGeometry(0.03, 0.03, 0.4, 5), x + dx, 0.2, z + dz), mat: wood });
      for (let k = 0; k < 2; k++) parts.push({ geo: placed(new THREE.SphereGeometry(0.13, 7, 6), x + 0.8 + k * 0.3, 0.14, z + 0.2 - k * 0.4, 0, 0, 0, 1.3, 1, 0.9), mat: flat(`${key}_yck${k}`, k ? "#b5532e" : "#e8e0d0") });
    } else if (c === "sumur") {
      parts.push({ geo: placed(new THREE.CylinderGeometry(0.5, 0.52, 0.7, 12, 1, true), x, 0.35, z), mat: flat(`${key}_ysm`, "#8d887b") });
      parts.push({ geo: placed(new THREE.TorusGeometry(0.5, 0.05, 6, 14).rotateX(Math.PI / 2), x, 0.7, z), mat: flat(`${key}_ysm`, "#8d887b") });
      for (const dx of [-0.55, 0.55]) parts.push({ geo: placed(new THREE.CylinderGeometry(0.035, 0.04, 1.7, 6), x + dx, 0.85, z), mat: wood });
      parts.push({ geo: placed(new THREE.CylinderGeometry(0.03, 0.03, 1.2, 6).rotateZ(Math.PI / 2), x, 1.7, z), mat: wood });
    } else if (c === "bale_bambu") {
      parts.push({ geo: placed(boxGeo(V(-0.9, 0, -0.45), V(0.9, 0.08, 0.45), 0, true), x, 0.5, z), mat: bamboo });
      for (const dx of [-0.8, 0.8]) for (const dz of [-0.38, 0.38]) parts.push({ geo: placed(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 5), x + dx, 0.25, z + dz), mat: wood });
    } else if (c === "tumpukan_kayu") {
      for (let row = 0; row < 4; row++) for (let k = 0; k < 5 - row; k++) parts.push({ geo: placed(new THREE.CylinderGeometry(0.09, 0.09, 1.0, 7).rotateZ(Math.PI / 2), x + (k - (4 - row) / 2) * 0.19, 0.1 + row * 0.16, z), mat: wood });
    }
  });
  if (parts.length) root.add(mergeParts(parts, `yard_parts_${key}`));
  chosen.forEach((c, i) => {
    if (c !== "motor") return;
    const bike = createMotorbike({ bodyCol: ["#c0392b", "#2c3e50", "#d4a017", "#1f2428"][Math.floor(srnd(seed, 55 + i) * 4)], scale: 0.9 });
    bike.position.set(slots[i], 0, 1.6 + Math.max(0, (avail - 1.1) * 0.5));
    bike.rotation.y = Math.PI / 2 + (srnd(seed, 70 + i) - 0.5) * 0.4;
    root.add(bike);
  });
  root.userData.yard = { fence, contents: chosen, setback };
  return root;
}
