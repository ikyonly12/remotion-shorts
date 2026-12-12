// Procedural 3D Prop & Architecture Kit (story-agnostic, ink-outlined, twoTone shaded).
// Replaces missing external GLBs and unlocks any setting: street, alley, interior, lab, market, nature, vehicles.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { twoTone } from "./shade";
import { facadeHD, planksHD, rep, roof } from "./paint";
import { plasterWallHD, signBoardTex, tileWallHD } from "./textures";
import { NOINK } from "./ink";

export const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const f32 = (a: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) => {
  const out = new Float32Array(a.count * a.itemSize);
  for (let i = 0; i < a.count; i++) for (let k = 0; k < a.itemSize; k++) out[i * a.itemSize + k] = a.getComponent(i, k);
  return new THREE.Float32BufferAttribute(out, a.itemSize);
};

export const quad = (a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, u1 = 1, v1 = 1, u0 = 0, v0 = 0) => {
  const g = new THREE.BufferGeometry();
  const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(d, a)).normalize();
  g.setAttribute("position", new THREE.Float32BufferAttribute([a, b, c, a, c, d].flatMap((v) => [v.x, v.y, v.z]), 3));
  g.setAttribute("normal", new THREE.Float32BufferAttribute([0, 1, 2, 3, 4, 5].flatMap(() => [n.x, n.y, n.z]), 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute([u0, v0, u1, v0, u1, v1, u0, v0, u1, v1, u0, v1], 2));
  return g;
};

export const boxGeo = (min: THREE.Vector3, max: THREE.Vector3, tile = 0, bottom = false) => {
  const [x0, y0, z0] = [min.x, min.y, min.z], [x1, y1, z1] = [max.x, max.y, max.z];
  const t = (a: number) => (tile ? a / tile : 1);
  const w = x1 - x0, h = y1 - y0, d = z1 - z0;
  const faces = [
    quad(V(x0, y0, z1), V(x1, y0, z1), V(x1, y1, z1), V(x0, y1, z1), t(w), t(h)),
    quad(V(x1, y0, z0), V(x0, y0, z0), V(x0, y1, z0), V(x1, y1, z0), t(w), t(h)),
    quad(V(x0, y0, z0), V(x0, y0, z1), V(x0, y1, z1), V(x0, y1, z0), t(d), t(h)),
    quad(V(x1, y0, z1), V(x1, y0, z0), V(x1, y1, z0), V(x1, y1, z1), t(d), t(h)),
    quad(V(x0, y1, z1), V(x1, y1, z1), V(x1, y1, z0), V(x0, y1, z0), t(w), t(d)),
  ];
  if (bottom) faces.push(quad(V(x0, y0, z0), V(x1, y0, z0), V(x1, y0, z1), V(x0, y0, z1), t(w), t(d)));
  return mergeGeometries(faces, false);
};

export const beamBetween = (a: THREE.Vector3, b: THREE.Vector3, th: number) => {
  const g = new THREE.BoxGeometry(th, a.distanceTo(b), th);
  const m = new THREE.Matrix4().compose(
    a.clone().add(b).multiplyScalar(0.5),
    new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()),
    V(1, 1, 1),
  );
  return g.applyMatrix4(m);
};

export class Batch {
  private g = new Map<THREE.Material, THREE.BufferGeometry[]>();
  add(geo: THREE.BufferGeometry, mat: THREE.Material, m?: THREE.Matrix4) {
    const src = geo.index ? geo.toNonIndexed() : geo;
    const x = new THREE.BufferGeometry();
    x.setAttribute("position", f32(src.attributes.position));
    if (src.attributes.normal) x.setAttribute("normal", f32(src.attributes.normal)); else x.computeVertexNormals();
    x.setAttribute("uv", src.attributes.uv ? f32(src.attributes.uv) : new THREE.Float32BufferAttribute(new Float32Array(src.attributes.position.count * 2), 2));
    if (m) x.applyMatrix4(m);
    const l = this.g.get(mat);
    if (l) l.push(x); else this.g.set(mat, [x]);
  }
  build(parent: THREE.Object3D, cast = true) {
    for (const [mat, list] of this.g) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), mat);
      mesh.castShadow = cast;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      parent.add(mesh);
    }
    this.g.clear();
  }
}

export const makeToonMat = (color: string | number, map?: THREE.Texture | null) =>
  twoTone(new THREE.MeshLambertMaterial({ color, map: map ?? null }));

/** Procedural stylized tree (trunk + layered foliage). */
export function addTree(batch: Batch, x: number, y: number, z: number, scale = 1, leafCol = "#5aa448", trunkCol = "#7c5238") {
  const trunkMat = makeToonMat(trunkCol);
  const leafMat = makeToonMat(leafCol);
  const trunk = new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 2.2 * scale, 8);
  batch.add(trunk, trunkMat, new THREE.Matrix4().makeTranslation(x, y + 1.1 * scale, z));
  for (const [ox, oy, oz, r] of [[0, 2.7, 0, 1.15], [-0.55, 2.3, 0.35, 0.85], [0.55, 2.4, -0.3, 0.88]] as const) {
    const crown = new THREE.IcosahedronGeometry(r * scale, 1);
    batch.add(crown, leafMat, new THREE.Matrix4().makeTranslation(x + ox * scale, y + oy * scale, z + oz * scale));
  }
}

/** Procedural bush / shrub cluster. */
export function addBush(batch: Batch, x: number, y: number, z: number, scale = 1, leafCol = "#589e44") {
  const mat = makeToonMat(leafCol);
  for (const [ox, oy, oz, r] of [[0, 0.45, 0, 0.6], [-0.42, 0.35, 0.2, 0.45], [0.42, 0.35, -0.15, 0.48]] as const) {
    const g = new THREE.IcosahedronGeometry(r * scale, 1);
    batch.add(g, mat, new THREE.Matrix4().makeTranslation(x + ox * scale, y + oy * scale, z + oz * scale));
  }
}

/** Procedural utility / street-lamp pole with overhanging arm + glowing bulb head. */
export function addStreetPole(
  batch: Batch,
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  opts: { height?: number; armDir?: number; poleCol?: string; lit?: boolean } = {},
) {
  const { height = 6.2, armDir = 1, poleCol = "#5c606a", lit = true } = opts;
  const poleMat = makeToonMat(poleCol);
  const pole = new THREE.CylinderGeometry(0.08, 0.12, height, 8);
  batch.add(pole, poleMat, new THREE.Matrix4().makeTranslation(x, y + height / 2, z));
  const arm = boxGeo(V(x, y + height - 0.5, z - 0.04), V(x + armDir * 1.15, y + height - 0.4, z + 0.04));
  batch.add(arm, poleMat);
  const hood = boxGeo(V(x + armDir * 0.95, y + height - 0.45, z - 0.14), V(x + armDir * 1.45, y + height - 0.32, z + 0.14));
  batch.add(hood, poleMat);
  if (lit) {
    const bulb = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.08, 0.2),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffe599").multiplyScalar(2.4) }),
    );
    bulb.position.set(x + armDir * 1.2, y + height - 0.48, z);
    bulb.layers.set(NOINK);
    parent.add(bulb);
  }
}

/** Procedural stylized retro/modern car (replaces missing vehicles, crisp ink silhouettes). */
export function createCar(opts: { bodyCol?: string; plate?: string; scale?: number } = {}) {
  const { bodyCol = "#4f72a8", plate = "B 50 RB", scale = 1 } = opts;
  const g = new THREE.Group();
  const bodyM = twoTone(new THREE.MeshPhongMaterial({ color: bodyCol, specular: "#dde8ff", shininess: 65 }));
  const glassM = twoTone(new THREE.MeshPhongMaterial({ color: "#34465e", specular: "#b8d4ff", shininess: 90 }));
  const tireM = makeToonMat("#1e2026");
  const rimM = makeToonMat("#cfd6df");
  const headM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff3c4").multiplyScalar(2.2) });

  const hull = new THREE.Mesh(boxGeo(V(-0.95, 0.35, -2.05), V(0.95, 1.02, 2.05), 0, true), bodyM);
  const cabin = new THREE.Mesh(boxGeo(V(-0.82, 1.0, -1.05), V(0.82, 1.56, 0.85), 0, true), bodyM);
  const windshield = new THREE.Mesh(boxGeo(V(-0.76, 1.06, -1.07), V(0.76, 1.5, 0.87), 0, false), glassM);
  hull.castShadow = cabin.castShadow = true;
  hull.receiveShadow = cabin.receiveShadow = true;
  g.add(hull, cabin, windshield);

  const wGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14);
  wGeo.rotateZ(Math.PI / 2);
  const rGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.26, 12);
  rGeo.rotateZ(Math.PI / 2);
  for (const [wx, wz] of [[-0.92, 1.25], [0.92, 1.25], [-0.92, -1.25], [0.92, -1.25]] as const) {
    const w = new THREE.Mesh(wGeo, tireM);
    const r = new THREE.Mesh(rGeo, rimM);
    w.position.set(wx, 0.34, wz);
    r.position.set(wx, 0.34, wz);
    w.castShadow = true;
    g.add(w, r);
  }
  for (const sx of [-0.66, 0.66]) {
    const hl = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.06), headM);
    hl.position.set(sx, 0.72, 2.06);
    hl.layers.set(NOINK);
    g.add(hl);
  }
  const plateMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(0.55, 0.16),
    new THREE.MeshBasicMaterial({ map: signBoardTex(`plate_${plate}`, [plate], { w: 256, h: 96, bg: "#e8e3d6", fontSize: 44 }) }),
  );
  plateMesh.position.set(0, 0.54, 2.065);
  plateMesh.layers.set(NOINK);
  g.add(plateMesh);

  g.scale.setScalar(scale);
  return g;
}

/** Procedural unlit signboard on wooden post(s). */
export function createSignPost(
  key: string,
  lines: string[],
  opts: { w?: number; h?: number; postH?: number; bg?: string; accentBg?: string; textCol?: string; fontSize?: number } = {},
) {
  const { w = 1.4, h = 0.78, postH = 1.35, bg = "#f6f0dc", accentBg, textCol = "#1f1b24", fontSize = 56 } = opts;
  const g = new THREE.Group();
  const postMat = makeToonMat("#7c5438");
  const pGeo = new THREE.BoxGeometry(0.08, postH, 0.08);
  for (const sx of [-w * 0.32, w * 0.32]) {
    const p = new THREE.Mesh(pGeo, postMat);
    p.position.set(sx, postH / 2, -0.045);
    p.castShadow = true;
    g.add(p);
  }
  const board = new THREE.Mesh(boxGeo(V(-w / 2, postH - h * 0.4, -0.03), V(w / 2, postH + h * 0.6, 0.03), 0, true), makeToonMat("#8c6244"));
  board.castShadow = true;
  g.add(board);
  const face = new THREE.Mesh(
    new THREE.PlaneGeometry(w * 0.94, h * 0.9),
    new THREE.MeshBasicMaterial({ map: signBoardTex(key, lines, { bg, accentBg, textCol, fontSize }), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  );
  face.position.set(0, postH + h * 0.1, 0.035);
  face.layers.set(NOINK);
  g.add(face);
  return g;
}

/** Procedural market/street cart with awning & wheels. */
export function createStreetCart(opts: { key: string; title: string; subtitle?: string; bodyCol?: string; roofCol?: string } ) {
  const g = new THREE.Group();
  const wood = makeToonMat("#8f5d3b");
  const trim = makeToonMat(opts.bodyCol ?? "#2c6e8f");
  const roof = makeToonMat(opts.roofCol ?? "#c84638");
  const glass = twoTone(new THREE.MeshPhongMaterial({ color: "#b8dce8", specular: "#ffffff", shininess: 80, transparent: true, opacity: 0.72 }));

  const base = new THREE.Mesh(boxGeo(V(-0.9, 0.35, -0.55), V(0.9, 1.15, 0.55), 0, true), wood);
  const counter = new THREE.Mesh(boxGeo(V(-0.88, 1.15, -0.52), V(0.88, 1.95, 0.52), 0, true), glass);
  const top = new THREE.Mesh(boxGeo(V(-1.05, 1.95, -0.7), V(1.05, 2.25, 0.7), 0, true), roof);
  const apron = new THREE.Mesh(boxGeo(V(-0.92, 0.75, -0.57), V(0.92, 1.16, 0.57), 0, false), trim);
  base.castShadow = top.castShadow = true;
  g.add(base, counter, top, apron);

  const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 14);
  wGeo.rotateX(Math.PI / 2);
  for (const sz of [-0.58, 0.58]) {
    const w = new THREE.Mesh(wGeo, makeToonMat("#2e3036"));
    w.position.set(-0.45, 0.32, sz);
    g.add(w);
  }
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.42),
    new THREE.MeshBasicMaterial({
      map: signBoardTex(opts.key, opts.subtitle ? [opts.title, opts.subtitle] : [opts.title], {
        bg: "#f7e3a8", accentBg: "#b83228", accentCol: "#ffffff", fontSize: 58,
      }),
      side: THREE.DoubleSide,
    }),
  );
  banner.position.set(0, 1.55, 0.53);
  banner.layers.set(NOINK);
  g.add(banner);
  return g;
}

/** Procedural bucket / container with handle (e.g., gayung, ember, crate, barrel). */
export function createBucket(opts: { col?: string; rTop?: number; rBot?: number; h?: number; handleLen?: number } = {}) {
  const { col = "#e84a94", rTop = 0.16, rBot = 0.12, h = 0.22, handleLen = 0 } = opts;
  const g = new THREE.Group();
  const mat = makeToonMat(col);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 14), mat);
  cup.position.y = h / 2;
  cup.castShadow = true;
  g.add(cup);
  if (handleLen > 0) {
    const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, handleLen, 8), mat);
    stick.rotation.z = Math.PI / 2;
    stick.position.set(-rTop - handleLen / 2 + 0.02, h * 0.78, 0);
    g.add(stick);
  }
  return g;
}

/** Procedural stylized bifold leather wallet with banknotes, receipt, card slots, and clasp. */
export function createWallet(
  opts: {
    leatherCol?: string;
    innerCol?: string;
    accentCol?: string;
    billCol?: string;
    billCount?: number;
    hasReceipt?: boolean;
    scale?: number;
  } = {},
) {
  const {
    leatherCol = "#7a4428",
    innerCol = "#4f2a18",
    accentCol = "#d9a441",
    billCol = "#e35b6a",
    billCount = 4,
    hasReceipt = true,
    scale = 1,
  } = opts;
  const g = new THREE.Group();
  const outerM = makeToonMat(leatherCol);
  const innerM = makeToonMat(innerCol);
  const stitchM = makeToonMat(accentCol);
  const billM = makeToonMat(billCol);
  const paperM = makeToonMat("#f4efe2");
  const claspM = twoTone(new THREE.MeshPhongMaterial({ color: "#e8c45a", specular: "#fff8d6", shininess: 85 }));

  const thickness = 0.14 + Math.min(billCount, 6) * 0.032;
  const botCover = new THREE.Mesh(boxGeo(V(-0.62, 0, -0.42), V(0.62, 0.07, 0.42), 0, true), outerM);
  const spine = new THREE.Mesh(boxGeo(V(-0.64, 0.02, -0.42), V(-0.54, thickness + 0.08, 0.42), 0, true), outerM);
  const innerPack = new THREE.Mesh(boxGeo(V(-0.54, 0.07, -0.39), V(0.56, thickness, 0.39), 0, true), innerM);
  const topCover = new THREE.Mesh(boxGeo(V(-0.62, thickness, -0.42), V(0.62, thickness + 0.07, 0.42), 0, true), outerM);
  const beltStrap = new THREE.Mesh(boxGeo(V(0.42, 0.04, -0.14), V(0.65, thickness + 0.09, 0.14), 0, true), innerM);
  const snapBtn = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.03, 12), claspM);
  snapBtn.position.set(0.54, thickness + 0.095, 0);

  // Subtle decorative leather band / stitched stripe on top cover
  const stripe = new THREE.Mesh(boxGeo(V(-0.48, thickness + 0.07, -0.34), V(0.32, thickness + 0.082, -0.27), 0, false), stitchM);
  for (const m of [botCover, spine, innerPack, topCover, beltStrap, snapBtn, stripe]) {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }

  // Banknotes peeking from upper slot
  const billsGroup = new THREE.Group();
  billsGroup.name = "bills";
  for (let i = 0; i < billCount; i++) {
    const y = 0.085 + i * 0.028;
    const xOff = (i - billCount / 2) * 0.03;
    const bill = new THREE.Mesh(boxGeo(V(-0.46 + xOff, y, -0.36), V(0.48 + xOff, y + 0.016, 0.56 + (i % 2) * 0.05), 0, true), billM);
    bill.rotation.y = (i - billCount / 2) * 0.045;
    bill.castShadow = true;
    billsGroup.add(bill);
  }
  g.add(billsGroup);

  // Crumpled receipt peeking out on the side
  if (hasReceipt) {
    const receipt = new THREE.Mesh(boxGeo(V(-0.22, 0.078, -0.34), V(0.28, 0.094, 0.62), 0, true), paperM);
    receipt.rotation.y = -0.14;
    receipt.name = "receipt";
    g.add(receipt);
  }

  g.scale.setScalar(scale);
  return g;
}

/** Procedural round wooden cafe/bistro table with cup and saucer on top. */
export function createCafeTable(opts: { woodCol?: string; legCol?: string; cupCol?: string; scale?: number } = {}) {
  const { woodCol = "#c99669", legCol = "#2e313a", cupCol = "#f4efe2", scale = 1 } = opts;
  const g = new THREE.Group();
  const topM = makeToonMat(woodCol, rep(planksHD(), 0.7, 0.7));
  const legM = makeToonMat(legCol);
  const cupM = makeToonMat(cupCol);
  const coffeeM = makeToonMat("#4a2c1a");

  const top = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.07, 18), topM);
  top.position.y = 0.78;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.74, 10), legM);
  pole.position.y = 0.39;
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.42, 0.06, 14), legM);
  base.position.y = 0.03;

  // Iced coffee / latte cup resting near the edge
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.065, 0.19, 12), cupM);
  cup.position.set(0.28, 0.91, -0.14);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.025, 12), coffeeM);
  lid.position.set(0.28, 1.015, -0.14);
  const straw = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 6), makeToonMat("#e85d5d"));
  straw.position.set(0.30, 1.08, -0.13);
  straw.rotation.z = -0.18;

  for (const m of [top, pole, base, cup, lid, straw]) {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

/** Procedural ATM kiosk booth with glowing screen, keypad, and overhead sign. */
export function createAtmBooth(opts: { key?: string; label?: string; shellCol?: string; accentCol?: string; scale?: number } = {}) {
  const { key = "atm_sign", label = "ATM 24 JAM", shellCol = "#2e548a", accentCol = "#f2b830", scale = 1 } = opts;
  const g = new THREE.Group();
  const shellM = makeToonMat(shellCol);
  const trimM = makeToonMat(accentCol);
  const metalM = makeToonMat("#c8ced8");
  const screenM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#7de2ff").multiplyScalar(1.8) });

  const body = new THREE.Mesh(boxGeo(V(-0.65, 0, -0.55), V(0.65, 2.35, 0.45), 0, true), shellM);
  const canopy = new THREE.Mesh(boxGeo(V(-0.72, 2.35, -0.6), V(0.72, 2.65, 0.65), 0, true), trimM);
  const recess = new THREE.Mesh(boxGeo(V(-0.48, 1.0, 0.44), V(0.48, 1.85, 0.49), 0, true), metalM);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.48), screenM);
  screen.position.set(0, 1.52, 0.498);
  screen.layers.set(NOINK);

  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.24),
    new THREE.MeshBasicMaterial({ map: signBoardTex(key, [label], { bg: "#18335c", border: "#f2b830", textCol: "#ffe896", fontSize: 64 }) }),
  );
  sign.position.set(0, 2.5, 0.655);
  sign.layers.set(NOINK);

  for (const m of [body, canopy, recess]) {
    m.castShadow = true;
    m.receiveShadow = true;
    g.add(m);
  }
  g.add(screen, sign);
  g.scale.setScalar(scale);
  return g;
}

/** Procedural Indonesian kampung house with pitched tiled roof, overhanging veranda canopy, facadeHD windows, and tiled front wall. */
export function createKampungHouse(opts: {
  key: string;
  w?: number;
  h?: number;
  d?: number;
  wallCol?: string;
  shutterCol?: string;
  roofCol?: string;
  tileCol?: string;
  brick?: boolean;
  door?: boolean;
  withVeranda?: boolean;
  withTileFence?: boolean;
  withWarmLamp?: boolean;
} ) {
  const {
    key,
    w = 5.4,
    h = 4.2,
    d = 4.6,
    wallCol = "#dfd1b8",
    shutterCol = "#2d6a4f",
    roofCol = "#b85038",
    tileCol = "#3b754e",
    brick = false,
    door = true,
    withVeranda = true,
    withTileFence = true,
    withWarmLamp = false,
  } = opts;
  const g = new THREE.Group();
  const wallM = makeToonMat("#ffffff", facadeHD(key, w, h, { wall: wallCol, shutter: shutterCol, door, timber: true, brick }));
  const roofM = makeToonMat("#ffffff", rep(roof(roofCol), Math.max(2, Math.round(w / 2)), 2));
  const woodM = makeToonMat("#754d30");
  const canopyM = makeToonMat("#6c7480");

  // Main house body (weathered textured side plaster/brick instead of flat plastic walls)
  const sideTexM = makeToonMat(brick ? "#d68466" : "#ffffff", rep(plasterWallHD(`side_${key}`, brick ? "#c87858" : wallCol, "#857b6c"), 1.5, 1.2));
  const body = new THREE.Mesh(boxGeo(V(-w / 2, 0, -d), V(w / 2, h, 0), 0, true), sideTexM);
  const frontFace = new THREE.Mesh(quad(V(-w / 2, 0, 0.01), V(w / 2, 0, 0.01), V(w / 2, h, 0.01), V(-w / 2, h, 0.01)), wallM);
  body.castShadow = body.receiveShadow = true;
  frontFace.receiveShadow = true;
  g.add(body, frontFace);

  // Pitched prism gable roof overhang
  const ridgeH = 1.45;
  const overhang = 0.45;
  const roofGeo = new THREE.BufferGeometry();
  const x0 = -w / 2 - overhang, x1 = w / 2 + overhang, zF = overhang, zB = -d - overhang, zM = -d / 2;
  const y0 = h - 0.05, yR = h + ridgeH;
  const tris = [
    // Front roof slope
    x0, y0, zF, x1, y0, zF, x1, yR, zM,
    x0, y0, zF, x1, yR, zM, x0, yR, zM,
    // Back roof slope
    x1, y0, zB, x0, y0, zB, x0, yR, zM,
    x1, y0, zB, x0, yR, zM, x1, yR, zM,
    // Left gable
    x0, y0, zB, x0, y0, zF, x0, yR, zM,
    // Right gable
    x1, y0, zF, x1, y0, zB, x1, yR, zM,
  ];
  roofGeo.setAttribute("position", new THREE.Float32BufferAttribute(tris, 3));
  roofGeo.computeVertexNormals();
  const uvs = [0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0.5, 1, 0, 0, 1, 0, 0.5, 1];
  roofGeo.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  const roofMesh = new THREE.Mesh(roofGeo, roofM);
  roofMesh.castShadow = roofMesh.receiveShadow = true;
  g.add(roofMesh);

  // Veranda awning + timber posts
  if (withVeranda) {
    const aw = new THREE.Mesh(boxGeo(V(-w / 2 - 0.1, 2.35, 0), V(w / 2 + 0.1, 2.48, 1.15), 0, true), canopyM);
    aw.rotation.x = 0.12;
    aw.castShadow = aw.receiveShadow = true;
    g.add(aw);
    for (const px of [-w / 2 + 0.25, w / 2 - 0.25]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.35, 8), woodM);
      post.position.set(px, 1.175, 1.05);
      post.castShadow = true;
      g.add(post);
    }
  }

  // Indonesian kampung low ceramic-tile front fence + flower pots
  if (withTileFence) {
    const tileM = makeToonMat("#ffffff", rep(tileWallHD(`tile_${key}`, { line: tileCol, cols: 6, rows: 6 }), Math.max(2, Math.round(w / 1.4)), 1));
    const fence = new THREE.Mesh(boxGeo(V(-w / 2, 0, 1.25), V(-0.6, 0.92, 1.48), 0, true), tileM);
    fence.castShadow = fence.receiveShadow = true;
    g.add(fence);
  }

  // Optional warm veranda lamp
  if (withWarmLamp) {
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.09, 10, 8),
      new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd98a").multiplyScalar(2.2) }),
    );
    bulb.position.set(0, 2.26, 0.85);
    bulb.layers.set(NOINK);
    g.add(bulb);
  }

  return g;
}

/** Soft radial ground/wall light pool (NOINK, additive warm spill under street lamps or warung windows). */
export function createWarmLightPool(radius = 2.4, color = "#ffcf82", opacity = 0.34) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = 128;
  const ctx = cv.getContext("2d")!;
  const gr = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
  gr.addColorStop(0, "rgba(255,255,255,1)");
  gr.addColorStop(0.45, "rgba(255,255,255,0.45)");
  gr.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cv);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: tex,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  m.rotation.x = -Math.PI / 2;
  m.layers.set(NOINK);
  m.renderOrder = 2;
  return m;
}

/** Procedural stylized Indonesian motorcycle / scooter with rims, fenders, mirrors, round headlight, and chrome exhaust. */
export function createMotorbike(opts: { bodyCol?: string; seatCol?: string; scale?: number } = {}) {
  const { bodyCol = "#d93438", seatCol = "#262328", scale = 1 } = opts;
  const g = new THREE.Group();
  const bodyM = twoTone(new THREE.MeshPhongMaterial({ color: bodyCol, specular: "#ffe8e8", shininess: 85 }));
  const chromeM = twoTone(new THREE.MeshPhongMaterial({ color: "#cfd6e0", specular: "#ffffff", shininess: 95 }));
  const tireM = makeToonMat("#1e2026");
  const seatM = makeToonMat(seatCol);
  const headM = new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff5c8").multiplyScalar(2.2) });

  const wGeo = new THREE.CylinderGeometry(0.30, 0.30, 0.14, 16);
  wGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.15, 12);
  rimGeo.rotateZ(Math.PI / 2);
  for (const wz of [-0.62, 0.62]) {
    const t = new THREE.Mesh(wGeo, tireM);
    t.position.set(0, 0.30, wz);
    t.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, chromeM);
    rim.position.set(0, 0.30, wz);
    g.add(t, rim);
  }
  const frame = new THREE.Mesh(boxGeo(V(-0.18, 0.36, -0.58), V(0.18, 0.72, 0.55), 0, true), bodyM);
  const tank = new THREE.Mesh(boxGeo(V(-0.21, 0.68, 0.04), V(0.21, 0.92, 0.46), 0, true), bodyM);
  const fenderF = new THREE.Mesh(boxGeo(V(-0.10, 0.56, 0.40), V(0.10, 0.64, 0.80), 0, true), bodyM);
  const fenderB = new THREE.Mesh(boxGeo(V(-0.12, 0.58, -0.82), V(0.12, 0.68, -0.45), 0, true), bodyM);
  const seat = new THREE.Mesh(boxGeo(V(-0.17, 0.72, -0.52), V(0.17, 0.86, 0.08), 0, true), seatM);
  const fork = new THREE.Mesh(boxGeo(V(-0.10, 0.32, 0.48), V(0.10, 1.08, 0.62), 0, true), chromeM);
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.76, 8), chromeM);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 1.08, 0.55);
  // Left & right side mirrors
  for (const sx of [-0.30, 0.30]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6), chromeM);
    stem.position.set(sx, 1.18, 0.55);
    const mir = new THREE.Mesh(boxGeo(V(-0.05, 0, -0.02), V(0.05, 0.07, 0.02), 0, true), seatM);
    mir.position.set(sx, 1.30, 0.55);
    g.add(stem, mir);
  }
  const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.80, 10), chromeM);
  exhaust.rotation.x = Math.PI / 2 - 0.12;
  exhaust.position.set(0.21, 0.34, -0.28);
  const headHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.10, 0.10, 12), chromeM);
  headHousing.rotation.x = Math.PI / 2;
  headHousing.position.set(0, 0.96, 0.61);
  const head = new THREE.Mesh(new THREE.CircleGeometry(0.085, 12), headM);
  head.position.set(0, 0.96, 0.665);
  head.layers.set(NOINK);

  for (const m of [frame, tank, fenderF, fenderB, seat, fork, bar, exhaust, headHousing]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  g.add(head);
  g.scale.setScalar(scale);
  return g;
}

/** Procedural Indonesian Pos Ronda (neighborhood watch hut) with kentongan bamboo drum and sign. */
export function createPosRonda(opts: { key?: string; label?: string; roofCol?: string } = {}) {
  const { key = "pos_ronda", label = "POS RONDA RT 05", roofCol = "#2e6d50" } = opts;
  const g = new THREE.Group();
  const woodM = makeToonMat("#7f5233");
  const plankM = makeToonMat("#b98454", rep(planksHD(), 0.8, 0.8));
  const roofM = makeToonMat("#ffffff", rep(roof(roofCol), 2, 2));

  const deck = new THREE.Mesh(boxGeo(V(-1.35, 0.25, -1.05), V(1.35, 0.42, 1.05), 0, true), plankM);
  const roofCap = new THREE.Mesh(boxGeo(V(-1.55, 2.35, -1.25), V(1.55, 2.58, 1.25), 0, true), roofM);
  const bench = new THREE.Mesh(boxGeo(V(-1.2, 0.42, -0.95), V(1.2, 0.85, -0.45), 0, true), woodM);
  for (const [px, pz] of [[-1.2, -0.92], [1.2, -0.92], [-1.2, 0.92], [1.2, 0.92]] as const) {
    const post = new THREE.Mesh(boxGeo(V(px - 0.07, 0, pz - 0.07), V(px + 0.07, 2.38, pz + 0.07), 0, true), woodM);
    post.castShadow = true;
    g.add(post);
  }
  // Hanging bamboo kentongan
  const kentongan = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.55, 10), makeToonMat("#c89e4c"));
  kentongan.position.set(1.05, 1.85, 0.88);
  const sign = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 0.36),
    new THREE.MeshBasicMaterial({ map: signBoardTex(key, [label], { bg: "#5c3f28", accentCol: "#f5ebd4", fontSize: 54, style: "papan_kayu_cat" }) }),
  );
  sign.position.set(0, 2.48, 1.26);
  sign.layers.set(NOINK);

  for (const m of [deck, roofCap, bench, kentongan]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  g.add(sign);
  return g;
}

/** Procedural terracotta pot with lush kampung foliage cluster for porches, walls, and alleys. */
export function createPottedPlant(opts: { potCol?: string; leafCol?: string; scale?: number } = {}) {
  const { potCol = "#b85c3e", leafCol = "#4f9442", scale = 1 } = opts;
  const g = new THREE.Group();
  const potM = makeToonMat(potCol);
  const leafM = makeToonMat(leafCol);
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.15, 0.32, 10), potM);
  pot.position.y = 0.16;
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.06, 10), potM);
  rim.position.y = 0.31;
  g.add(pot, rim);
  for (const [ox, oy, oz, r] of [[0, 0.48, 0, 0.22], [-0.14, 0.42, 0.08, 0.16], [0.14, 0.43, -0.07, 0.17]] as const) {
    const l = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leafM);
    l.position.set(ox, oy, oz);
    l.castShadow = true;
    g.add(l);
  }
  pot.castShadow = rim.castShadow = true;
  g.scale.setScalar(scale);
  return g;
}

/** Procedural Indonesian warung wooden dining table + bench + kerupuk jar + thermos flask. */
export function createWarungTable(opts: { woodCol?: string; scale?: number } = {}) {
  const { woodCol = "#a87042", scale = 1 } = opts;
  const g = new THREE.Group();
  const woodM = makeToonMat(woodCol, rep(planksHD(), 0.8, 0.8));
  const legM = makeToonMat("#614026");
  const top = new THREE.Mesh(boxGeo(V(-0.68, 0.68, -0.36), V(0.68, 0.74, 0.36), 0, true), woodM);
  const bench = new THREE.Mesh(boxGeo(V(-0.65, 0.36, 0.44), V(0.65, 0.42, 0.72), 0, true), woodM);
  for (const lx of [-0.56, 0.56]) {
    for (const lz of [-0.28, 0.28]) {
      const leg = new THREE.Mesh(boxGeo(V(lx - 0.035, 0, lz - 0.035), V(lx + 0.035, 0.68, lz + 0.035), 0, true), legM);
      leg.castShadow = true;
      g.add(leg);
    }
    const bLeg = new THREE.Mesh(boxGeo(V(lx - 0.03, 0, 0.48), V(lx + 0.03, 0.36, 0.68), 0, true), legM);
    bLeg.castShadow = true;
    g.add(bLeg);
  }
  // Kerupuk glass jar (with lid) & thermos flask
  const jar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.11, 0.24, 10),
    new THREE.MeshLambertMaterial({ color: "#d8eef8", transparent: true, opacity: 0.72 }),
  );
  jar.position.set(-0.32, 0.86, 0.02);
  const jarLid = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.04, 10), makeToonMat("#d9483b"));
  jarLid.position.set(-0.32, 0.99, 0.02);
  const termos = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.26, 10), makeToonMat("#e04e5e"));
  termos.position.set(0.36, 0.87, -0.05);
  for (const m of [top, bench, jarLid, termos]) {
    m.castShadow = m.receiveShadow = true;
    g.add(m);
  }
  g.add(jar);
  g.scale.setScalar(scale);
  return g;
}

/** Procedural Indonesian kampung clothesline (poles + rope + colorful hanging shirts/shorts). */
export function createLaundryLine(opts: { span?: number; height?: number; colors?: string[] } = {}) {
  const { span = 2.6, height = 1.95, colors = ["#e05248", "#3f8cd9", "#f0c243", "#4ca36c"] } = opts;
  const g = new THREE.Group();
  const bambooM = makeToonMat("#8f7848");
  const ropeM = makeToonMat("#2a2628");
  for (const sx of [-span / 2, span / 2]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, height, 8), bambooM);
    p.position.set(sx, height / 2, 0);
    p.castShadow = true;
    g.add(p);
  }
  const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, span, 6), ropeM);
  rope.rotation.z = Math.PI / 2;
  rope.position.y = height - 0.12;
  g.add(rope);
  colors.forEach((col, i) => {
    const cx = -span * 0.36 + i * ((span * 0.72) / Math.max(colors.length - 1, 1));
    const cloth = new THREE.Mesh(boxGeo(V(-0.19, -0.44, -0.02), V(0.19, 0, 0.02), 0, true), makeToonMat(col));
    cloth.position.set(cx, height - 0.13, 0);
    cloth.rotation.x = 0.06;
    cloth.castShadow = true;
    g.add(cloth);
  });
  return g;
}
