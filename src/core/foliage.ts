// Semi-realistic non-cubic organic foliage & vegetation generator for cinematic_pbr scenes.
// Replaces blocky low-poly cubes with instanced crossed leaf-card crowns, branching trunks, and arched grass tufts.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { InstanceSpec } from "./pbr";
import { ctex } from "./paint";
import { filterPlantSpecs, type PlantSpec } from "./plantSpecies";
import type { SurfaceRegistry } from "./surfaceRegistry";
import type { KeepOutZone } from "./keepOut";

/**
 * Scatter filter options, shared by every foliage builder below
 * (Stage 4, S4d — L088/L095). When a `surfaceRegistry` and/or
 * `keepOutZones` are passed, specs that fail the species / surface /
 * keep-out rules are DROPPED (and logged as `[PLANT_DROP]`) instead of
 * instanced — a plant in the gutter is the exact defect class the audit
 * found. With neither passed, the builder keeps its legacy behaviour
 * (shipped episodes call without them and render unchanged).
 */
export interface FoliageScatterOpts {
  surfaceRegistry?: SurfaceRegistry;
  keepOutZones?: KeepOutZone[];
  /** Species of this batch — defaults per builder (tree / shrub / banana / grass_tuft). */
  species?: string;
  /** True when this batch genuinely belongs in/on water (water species only). */
  onWater?: boolean;
  /** True when every spec in this batch stands in a pot / planter. */
  potted?: boolean;
}

function filterSpecs(specs: InstanceSpec[], opts: FoliageScatterOpts, defaultSpecies: string): InstanceSpec[] {
  const { surfaceRegistry, keepOutZones, species, onWater, potted } = opts;
  if (!surfaceRegistry && !keepOutZones) return specs;
  const { kept, dropped } = filterPlantSpecs(specs as PlantSpec[], {
    surfaceRegistry,
    keepOutZones,
    species: species ?? defaultSpecies,
    onWater,
    potted,
  });
  if (dropped.length) {
    console.warn(
      `[PLANT_DROP] Dropped ${dropped.length}/${specs.length} foliage instances (species '${species ?? defaultSpecies}') over keep-out / wrong surface:\n` +
        dropped.map((d) => `  - (${d.pos[0].toFixed(2)}, ${d.pos[2].toFixed(2)}): ${d.reason}`).join("\n"),
    );
  }
  return kept as InstanceSpec[];
}

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let cachedLeafTex: THREE.CanvasTexture | null = null;
let cachedBarkTex: THREE.CanvasTexture | null = null;

/** Procedural organic multi-leaf foliage alpha-cutout texture (zero blocky quads). */
export function getLeafClusterTex(): THREE.CanvasTexture {
  if (cachedLeafTex) return cachedLeafTex;
  cachedLeafTex = ctex("org_leaf_cluster_v1", 256, 256, (g) => {
    g.clearRect(0, 0, 256, 256);
    const rng = mulberry32(7109);
    // Draw a twig core
    g.strokeStyle = "#3f3822";
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(128, 224);
    g.quadraticCurveTo(124, 150, 128, 66);
    g.stroke();

    // Cluster 48 overlapping teardrop leaves around center mass
    for (let i = 0; i < 52; i++) {
      const ang = (i / 52) * Math.PI * 2 + (rng() - 0.5) * 0.4;
      const rad = i < 16 ? rng() * 34 : 26 + rng() * 58;
      const cx = 128 + Math.cos(ang) * rad;
      const cy = 128 + Math.sin(ang) * rad * 0.92;
      const lw = 16 + rng() * 16;
      const lh = 26 + rng() * 22;
      const rot = ang + Math.PI * 0.5 + (rng() - 0.5) * 0.8;

      g.save();
      g.translate(cx, cy);
      g.rotate(rot);

      const shade = 0.72 + rng() * 0.42;
      const r = Math.min(255, Math.round(74 * shade + (rng() > 0.7 ? 16 : 0)));
      const gr = Math.min(255, Math.round(122 * shade + rng() * 14));
      const b = Math.min(255, Math.round(44 * shade));
      const grad = g.createLinearGradient(0, -lh * 0.5, 0, lh * 0.5);
      grad.addColorStop(0, `rgb(${Math.min(255, r + 26)},${Math.min(255, gr + 28)},${Math.min(255, b + 12)})`);
      grad.addColorStop(1, `rgb(${Math.max(20, r - 18)},${Math.max(30, gr - 20)},${Math.max(15, b - 10)})`);

      g.fillStyle = grad;
      g.beginPath();
      g.moveTo(0, -lh * 0.55);
      g.bezierCurveTo(lw * 0.7, -lh * 0.15, lw * 0.6, lh * 0.38, 0, lh * 0.52);
      g.bezierCurveTo(-lw * 0.6, lh * 0.38, -lw * 0.7, -lh * 0.15, 0, -lh * 0.55);
      g.closePath();
      g.fill();

      // Subtle midrib vein
      g.strokeStyle = "rgba(195,218,128,0.34)";
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(0, -lh * 0.4);
      g.lineTo(0, lh * 0.44);
      g.stroke();
      g.restore();
    }
  });
  cachedLeafTex.colorSpace = THREE.SRGBColorSpace;
  return cachedLeafTex;
}

export function getBarkTex(): THREE.CanvasTexture {
  if (cachedBarkTex) return cachedBarkTex;
  cachedBarkTex = ctex("org_bark_v1", 256, 256, (g) => {
    g.fillStyle = "#59483b";
    g.fillRect(0, 0, 256, 256);
    const rng = mulberry32(9911);
    for (let i = 0; i < 360; i++) {
      const x = rng() * 256;
      const y = rng() * 256;
      const w = 1.5 + rng() * 4;
      const h = 14 + rng() * 44;
      g.fillStyle = rng() > 0.45 ? "rgba(38,29,22,0.42)" : "rgba(118,98,80,0.28)";
      g.fillRect(x, y, w, h);
    }
    // Hint of tropical lichen / moss near base
    for (let i = 0; i < 36; i++) {
      g.fillStyle = "rgba(74,94,48,0.22)";
      g.beginPath();
      g.arc(rng() * 256, rng() * 256, 4 + rng() * 10, 0, Math.PI * 2);
      g.fill();
    }
  });
  cachedBarkTex.wrapS = cachedBarkTex.wrapT = THREE.RepeatWrapping;
  cachedBarkTex.colorSpace = THREE.SRGBColorSpace;
  return cachedBarkTex;
}

function buildTrunkGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  const main = new THREE.CylinderGeometry(0.11, 0.19, 2.35, 8);
  main.translate(0, 1.15, 0);
  parts.push(main);

  const branches: Array<[number, number, number, number, number, number]> = [
    [0.18, 2.25, 0.1, 0.35, 0.25, 1.1],
    [-0.22, 2.15, -0.08, -0.45, -0.2, 1.05],
    [0.06, 2.35, -0.22, 0.15, -0.48, 0.95],
    [-0.08, 2.4, 0.2, -0.18, 0.44, 0.95],
  ];
  for (const [tx, ty, tz, rx, rz, len] of branches) {
    const b = new THREE.CylinderGeometry(0.04, 0.085, len, 6);
    b.rotateX(rx);
    b.rotateZ(rz);
    b.translate(tx, ty, tz);
    parts.push(b);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

function buildCrownCardsGeometry(cardCount: number, radiusX: number, radiusY: number, baseOffsetY: number, seed: number): THREE.BufferGeometry {
  const rng = mulberry32(seed);
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < cardCount; i++) {
    const size = (0.9 + rng() * 0.65) * Math.max(radiusX, radiusY) * 0.95;
    const plane = new THREE.PlaneGeometry(size, size);
    const theta = (i / cardCount) * Math.PI * 2 * 2.39996 + rng() * 0.6;
    const phi = Math.acos(1 - 2 * ((i + 0.5) / cardCount));
    const r = (0.28 + rng() * 0.68);
    const px = Math.sin(phi) * Math.cos(theta) * radiusX * r;
    const py = baseOffsetY + Math.cos(phi) * radiusY * r * 0.72 + (rng() - 0.5) * 0.15;
    const pz = Math.sin(phi) * Math.sin(theta) * radiusX * r;

    plane.rotateX((rng() - 0.5) * 1.45);
    plane.rotateY(rng() * Math.PI * 2);
    plane.rotateZ((rng() - 0.5) * 1.2);
    plane.translate(px, py, pz);
    parts.push(plane);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Instanced semi-realistic branching tropical/kampung trees with alpha-cutout leaf cluster crowns (zero cubes). */
export function createOrganicTreeCluster(
  specs: InstanceSpec[],
  opts: { radiusX?: number; radiusY?: number; baseY?: number; cards?: number } & FoliageScatterOpts = {},
): THREE.Group {
  const group = new THREE.Group();
  const filtered = filterSpecs(specs, opts, "tree");
  specs = filtered;
  if (!specs.length) return group;
  const { radiusX = 1.15, radiusY = 0.95, baseY = 2.75, cards = 28 } = opts;

  const trunkGeo = buildTrunkGeometry();
  const trunkMat = new THREE.MeshStandardMaterial({
    map: getBarkTex(),
    roughness: 0.94,
    metalness: 0.0,
    color: "#ffffff",
  });
  const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, specs.length);
  trunks.castShadow = trunks.receiveShadow = true;

  const leafGeo = buildCrownCardsGeometry(cards, radiusX, radiusY, baseY, 4421);
  const leafMat = new THREE.MeshStandardMaterial({
    map: getLeafClusterTex(),
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.78,
    metalness: 0.0,
    color: "#ffffff",
  });
  const crowns = new THREE.InstancedMesh(leafGeo, leafMat, specs.length);
  crowns.castShadow = crowns.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  specs.forEach((sp, i) => {
    dummy.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
    dummy.rotation.set(0, sp.rotY ?? 0, 0);
    if (Array.isArray(sp.scale)) dummy.scale.set(sp.scale[0], sp.scale[1], sp.scale[2]);
    else {
      const s = sp.scale ?? 1;
      dummy.scale.set(s, s, s);
    }
    dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    crowns.setMatrixAt(i, dummy.matrix);
    c.set(sp.tint ?? "#c2d49a");
    crowns.setColorAt(i, c);
  });
  trunks.instanceMatrix.needsUpdate = true;
  crowns.instanceMatrix.needsUpdate = true;
  if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;

  group.add(trunks, crowns);
  return group;
}

/** Instanced semi-realistic roadside bushes & leafy garden shrubs (crossed foliage cards, zero blocky spheres). */
export function createOrganicBushCluster(specs: InstanceSpec[], opts: { cards?: number } & FoliageScatterOpts = {}): THREE.Group {
  const group = new THREE.Group();
  const filtered = filterSpecs(specs, opts, "shrub");
  specs = filtered;
  if (!specs.length) return group;

  const bushGeo = buildCrownCardsGeometry(opts.cards ?? 16, 0.52, 0.42, 0.36, 8821);
  const bushMat = new THREE.MeshStandardMaterial({
    map: getLeafClusterTex(),
    alphaTest: 0.36,
    side: THREE.DoubleSide,
    roughness: 0.82,
    metalness: 0.0,
    color: "#ffffff",
  });
  const mesh = new THREE.InstancedMesh(bushGeo, bushMat, specs.length);
  mesh.castShadow = mesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  specs.forEach((sp, i) => {
    dummy.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
    dummy.rotation.set(0, sp.rotY ?? 0, 0);
    if (Array.isArray(sp.scale)) dummy.scale.set(sp.scale[0], sp.scale[1], sp.scale[2]);
    else {
      const s = sp.scale ?? 1;
      dummy.scale.set(s, s, s);
    }
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    c.set(sp.tint ?? "#9cb572");
    mesh.setColorAt(i, c);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);
  return group;
}

function buildCurvedGrassTuftGeometry(blades = 11, height = 0.28, seed = 3107): THREE.BufferGeometry {
  const rng = mulberry32(seed);
  const pos: number[] = [];
  const col: number[] = [];
  const norm: number[] = [];
  const idx: number[] = [];
  let vBase = 0;

  const segs = 4;
  for (let b = 0; b < blades; b++) {
    const ang = (b / blades) * Math.PI * 2 + (rng() - 0.5) * 0.45;
    const ox = Math.cos(ang) * (0.015 + rng() * 0.055);
    const oz = Math.sin(ang) * (0.015 + rng() * 0.055);
    const bh = height * (0.65 + rng() * 0.6);
    const bw = 0.022 + rng() * 0.012;
    const lean = 0.05 + rng() * 0.11;
    const dx = Math.cos(ang);
    const dz = Math.sin(ang);
    const sx = -dz;
    const sz = dx;

    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const w = bw * (1 - u * 0.92);
      const y = bh * u;
      const arch = lean * u * u;
      const cx = ox + dx * arch;
      const cz = oz + dz * arch;

      pos.push(cx - sx * w, y, cz - sz * w);
      pos.push(cx + sx * w, y, cz + sz * w);
      norm.push(0, 0.7, 0.7, 0, 0.7, 0.7);
      // Darker moss base -> brighter warm olive tips
      const cr = 0.24 + u * 0.36;
      const cg = 0.36 + u * 0.44;
      const cb = 0.14 + u * 0.16;
      col.push(cr, cg, cb, cr, cg, cb);
    }
    for (let s = 0; s < segs; s++) {
      const a = vBase + s * 2;
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    vBase += (segs + 1) * 2;
  }

  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute(norm, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Instanced curved tapered weed/grass tufts along drainage edges, house plinths, and cracks. */
export function createCurvedGrassTuftMesh(specs: InstanceSpec[], opts: { height?: number } & FoliageScatterOpts = {}): THREE.InstancedMesh {
  const filtered = filterSpecs(specs, opts, "grass_tuft");
  specs = filtered;
  const geo = buildCurvedGrassTuftGeometry(11, opts.height ?? 0.3, 3107);
  const mat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    side: THREE.DoubleSide,
    roughness: 0.85,
    metalness: 0.0,
    color: "#ffffff",
  });
  const mesh = new THREE.InstancedMesh(geo, mat, specs.length);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const c = new THREE.Color();
  specs.forEach((sp, i) => {
    dummy.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
    dummy.rotation.set(0, sp.rotY ?? 0, 0);
    if (Array.isArray(sp.scale)) dummy.scale.set(sp.scale[0], sp.scale[1], sp.scale[2]);
    else {
      const s = sp.scale ?? 1;
      dummy.scale.set(s, s, s);
    }
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    c.set(sp.tint ?? "#a7c46f");
    mesh.setColorAt(i, c);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  return mesh;
}


function buildFrondBladeGeo(seed = 5023): THREE.BufferGeometry {
  const rng = mulberry32(seed);
  const parts: THREE.BufferGeometry[] = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const yaw = (i / count) * Math.PI * 2 + (rng() - 0.5) * 0.35;
    const len = 1.05 + rng() * 0.45;
    const width = 0.24 + rng() * 0.08;
    const segs = 5;
    const g = new THREE.PlaneGeometry(width, len, 2, segs);
    g.translate(0, len / 2, 0);
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const y = pos.getY(v);
      const u = Math.max(0, Math.min(1, y / len));
      // Taper tip & droop gracefully downward like tropical banana/palm leaf (clamped u prevents NaN)
      const xScale = Math.sin(Math.pow(u, 0.72) * Math.PI) * 1.15 + 0.08;
      const archZ = u * u * (0.48 + rng() * 0.16);
      pos.setX(v, pos.getX(v) * xScale);
      pos.setY(v, y * (1 - u * 0.22));
      pos.setZ(v, pos.getZ(v) + archZ);
    }
    g.rotateX(0.35 + rng() * 0.35);
    g.rotateY(yaw);
    g.translate(0, 0.28 + rng() * 0.15, 0);
    g.computeVertexNormals();
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Instanced arched tropical/banana frond clumps for riversides, gardens, and rural scenery. */
export function createTropicalFrondCluster(specs: InstanceSpec[], opts: FoliageScatterOpts = {}): THREE.Group {
  const group = new THREE.Group();
  const filtered = filterSpecs(specs, opts, "banana");
  specs = filtered;
  if (!specs.length) return group;
  const geo = buildFrondBladeGeo(5023);
  const mat = new THREE.MeshStandardMaterial({
    color: "#ffffff",
    roughness: 0.68,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const mesh = new THREE.InstancedMesh(geo, mat, specs.length);
  mesh.castShadow = mesh.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  specs.forEach((sp, i) => {
    dummy.position.set(sp.pos[0], sp.pos[1], sp.pos[2]);
    dummy.rotation.set(0, sp.rotY ?? 0, 0);
    if (Array.isArray(sp.scale)) dummy.scale.set(sp.scale[0], sp.scale[1], sp.scale[2]);
    else dummy.scale.setScalar(sp.scale ?? 1);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    col.set(sp.tint ?? "#688c3e");
    mesh.setColorAt(i, col);
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  group.add(mesh);
  return group;
}
