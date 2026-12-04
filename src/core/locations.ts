// Standalone location builders (Stage 5, S9c — audit M1/M9).
//
// Before this stage the ONLY location a builder could produce was a
// street (`createVillageStreet`): every episode opened on the same gang,
// because there was nowhere else to go. These five builders are the
// skeleton of the elsewhere — a market row, a workshop, a schoolyard, a
// rice field, a riverbank — each a compact procedural set-piece with its
// OWN registered `SurfaceZone`s, so the world audit / set-logic gates can
// check props against them exactly like a street.
//
// Design rules (same as the street builder):
// - No `LoadedAssets` needed: plain-colour PBR mats only, so a location
//   builds headlessly (the archetype/scale gates build them in node).
// - Every builder returns `{ group, surfaces }`; the episode merges
//   `surfaces` into its world registry
//   (`registryFromZones([...street.surfaces, ...market.surfaces])`) so
//   `placeCC0Model` ground-checks against the location's real floor.
// - `center` is the world-space origin of the location; all zones are
//   returned in WORLD coordinates (centre already applied).
// - Each builder is deliberately SMALL (one defining structure + its
//   floor). An episode dresses it further; the builder guarantees the
//   structure is coherent, not that it is finished.
import * as THREE from "three";
import { SurfaceZone } from "./propContract";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { V3 } from "./camera";

/** Tiny deterministic rand (no dependency on the street seed tables). */
function srand(seed: number): (k: number) => number {
  return (k: number) => {
    const v = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453;
    return v - Math.floor(v);
  };
}

export interface LocationResult {
  group: THREE.Group;
  /** Surfaces in WORLD coordinates (centre already applied). */
  surfaces: SurfaceZone[];
}

export interface LocationOpts {
  key: string;
  center?: V3;
  seed?: number;
}

function baseGroup(key: string, center: V3): THREE.Group {
  const g = new THREE.Group();
  g.name = key;
  g.position.set(center[0], center[1], center[2]);
  return g;
}

function shiftZone(z: SurfaceZone, center: V3): SurfaceZone {
  return { ...z, xMin: z.xMin + center[0], xMax: z.xMax + center[0], zMin: z.zMin + center[2], zMax: z.zMax + center[2] };
}

/**
 * Pasar (market row): `stalls` open stalls in a row — counter + slanted
 * canopy on posts + crates of goods — on a packed-earth yard with a
 * concrete stall pad. The defining read is "many small roofs in a row",
 * not one big building.
 */
export function createMarketRow(opts: LocationOpts & { stalls?: number }): LocationResult {
  const { key, center = [0, 0, 0], seed = 7, stalls = 3 } = opts;
  const r = srand(seed);
  const g = baseGroup(key, center);
  const yardMat = makePBRMat({ key: `${key}_yard`, color: "#8a7a5c", roughness: 0.96 });
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(stalls * 4.2 + 4, 9), yardMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.y = -0.02;
  yard.receiveShadow = true;
  g.add(yard);
  const canopyCols = ["#b3543e", "#3e6b8a", "#7a8a3e", "#a8763e"];
  for (let i = 0; i < stalls; i++) {
    const cx = (i - (stalls - 1) / 2) * 4.2;
    const counter = new THREE.Mesh(
      boxGeo(V(cx - 1.5, 0, -0.7), V(cx + 1.5, 0.95, 0.7), 0, true),
      makePBRMat({ key: `${key}_ctr_${i}`, color: "#6b4a2c", roughness: 0.9 }),
    );
    counter.castShadow = counter.receiveShadow = true;
    g.add(counter);
    const canopy = new THREE.Mesh(
      boxGeo(V(cx - 1.9, 2.5, -1.2), V(cx + 1.9, 2.62, 1.2), 0, true),
      makePBRMat({ key: `${key}_cnp_${i}`, color: canopyCols[i % canopyCols.length], roughness: 0.85 }),
    );
    canopy.castShadow = true;
    g.add(canopy);
    const postMat = makePBRMat({ key: `${key}_pst_${i}`, color: "#4a3423", roughness: 0.9 });
    for (const [px, pz] of [[-1.7, -1.0], [1.7, -1.0], [-1.7, 1.0], [1.7, 1.0]] as const) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.5, 6), postMat);
      post.position.set(cx + px, 1.25, pz);
      g.add(post);
    }
    // Crates of goods on the counter — three small boxes, seeded colours.
    const goodsCols = ["#c47131", "#4e7a3a", "#c9a227", "#8a3a3a"];
    for (let j = 0; j < 3; j++) {
      const crate = new THREE.Mesh(
        boxGeo(V(cx - 1.1 + j * 0.85, 0.95, -0.4), V(cx - 0.45 + j * 0.85, 1.35, 0.35), 0, true),
        makePBRMat({ key: `${key}_gd_${i}_${j}`, color: goodsCols[Math.floor(r(i * 10 + j) * goodsCols.length)], roughness: 0.9 }),
      );
      crate.castShadow = true;
      g.add(crate);
    }
  }
  const halfW = (stalls * 4.2) / 2 + 2;
  return {
    group: g,
    surfaces: [
      shiftZone({ id: `${key}_yard`, kind: "ground", xMin: -halfW, xMax: halfW, zMin: -4.5, zMax: 4.5, topY: -0.02 }, center),
      shiftZone({ id: `${key}_stall_pad`, kind: "terrace", xMin: -halfW + 0.5, xMax: halfW - 0.5, zMin: -1.4, zMax: 1.4, topY: 0.02 }, center),
    ],
  };
}

/**
 * Bengkel (workshop): open garage — back + side walls, roof slab on
 * posts, workbench, tool pegboard, a stack of tyres and oil drums. The
 * defining read is "open front + workbench + tyres", never a closed shop.
 */
export function createWorkshop(opts: LocationOpts): LocationResult {
  const { key, center = [0, 0, 0] } = opts;
  const g = baseGroup(key, center);
  const floorMat = makePBRMat({ key: `${key}_flr`, color: "#7d7a72", roughness: 0.94 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(9, 7), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.02;
  floor.receiveShadow = true;
  g.add(floor);
  const wallMat = makePBRMat({ key: `${key}_wal`, color: "#9c9484", roughness: 0.92 });
  const back = new THREE.Mesh(boxGeo(V(-4.5, 0, -3.5), V(4.5, 3.2, -3.2), 0, true), wallMat);
  back.castShadow = back.receiveShadow = true;
  g.add(back);
  for (const sx of [-1, 1]) {
    const side = new THREE.Mesh(boxGeo(V(sx * 4.5 - (sx > 0 ? 0 : 0.3), 0, -3.5), V(sx * 4.5 + (sx > 0 ? 0.3 : 0), 3.2, 0.5), 0, true), wallMat);
    side.castShadow = side.receiveShadow = true;
    g.add(side);
  }
  const roof = new THREE.Mesh(
    boxGeo(V(-4.8, 3.2, -3.8), V(4.8, 3.45, 0.8), 0, true),
    makePBRMat({ key: `${key}_rf`, color: "#5c6670", roughness: 0.6, metalness: 0.35 }),
  );
  roof.castShadow = true;
  g.add(roof);
  // Workbench along the back wall + pegboard with tool silhouettes.
  const bench = new THREE.Mesh(
    boxGeo(V(-3.6, 0, -3.1), V(-0.6, 0.9, -2.3), 0, true),
    makePBRMat({ key: `${key}_bnc`, color: "#6b4a2c", roughness: 0.9 }),
  );
  bench.castShadow = bench.receiveShadow = true;
  g.add(bench);
  const peg = new THREE.Mesh(
    boxGeo(V(-3.6, 1.2, -3.18), V(-0.6, 2.6, -3.05), 0, true),
    makePBRMat({ key: `${key}_peg`, color: "#8a6b45", roughness: 0.9 }),
  );
  g.add(peg);
  for (let i = 0; i < 5; i++) {
    const tool = new THREE.Mesh(
      boxGeo(V(-3.4 + i * 0.55, 1.5, -3.0), V(-3.1 + i * 0.55, 2.3, -2.92), 0, true),
      makePBRMat({ key: `${key}_tl_${i}`, color: i % 2 ? "#3c5c75" : "#8a3a3a", roughness: 0.6, metalness: 0.3 }),
    );
    g.add(tool);
  }
  // Tyre stack + oil drums on the right — the instant "bengkel" read.
  const tyreMat = makePBRMat({ key: `${key}_tyr`, color: "#1d2229", roughness: 0.95 });
  for (let i = 0; i < 3; i++) {
    const tyre = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.16, 8, 18), tyreMat);
    tyre.rotation.x = Math.PI / 2;
    tyre.position.set(3.4, 0.17 + i * 0.33, -1.2);
    tyre.castShadow = true;
    g.add(tyre);
  }
  const drumMat = makePBRMat({ key: `${key}_drm`, color: "#33555e", roughness: 0.7, metalness: 0.25 });
  for (const [dx, dz] of [[2.2, -2.4], [3.0, -2.4]] as const) {
    const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.9, 12), drumMat);
    drum.position.set(dx, 0.45, dz);
    drum.castShadow = true;
    g.add(drum);
  }
  return {
    group: g,
    surfaces: [shiftZone({ id: `${key}_floor`, kind: "interior_floor", xMin: -4.5, xMax: 4.5, zMin: -3.5, zMax: 0.8, topY: 0 }, center)],
  };
}

/**
 * Sekolah (schoolyard): one classroom block (long box + gable roof +
 * window band) + a flagpole with a red-and-white flag + an open yard.
 * The defining read is "long low block + flagpole in a big empty yard".
 */
export function createSchoolyard(opts: LocationOpts): LocationResult {
  const { key, center = [0, 0, 0] } = opts;
  const g = baseGroup(key, center);
  const yardMat = makePBRMat({ key: `${key}_yrd`, color: "#9c8f6e", roughness: 0.96 });
  const yard = new THREE.Mesh(new THREE.PlaneGeometry(26, 18), yardMat);
  yard.rotation.x = -Math.PI / 2;
  yard.position.y = -0.02;
  yard.receiveShadow = true;
  g.add(yard);
  const block = new THREE.Mesh(
    boxGeo(V(-9, 0, -8), V(9, 3.4, -4.6), 0, true),
    makePBRMat({ key: `${key}_blk`, color: "#e8e0d2", roughness: 0.9 }),
  );
  block.castShadow = block.receiveShadow = true;
  g.add(block);
  const roofMat = makePBRMat({ key: `${key}_rf`, color: "#a85a3e", roughness: 0.85 });
  const roof = new THREE.Mesh(boxGeo(V(-9.4, 3.4, -8.4), V(9.4, 4.1, -4.2), 0, true), roofMat);
  roof.castShadow = true;
  g.add(roof);
  const winMat = makePBRMat({ key: `${key}_win`, color: "#364452", roughness: 0.4 });
  for (let i = 0; i < 6; i++) {
    const win = new THREE.Mesh(boxGeo(V(-8 + i * 3, 1.2, -4.62), V(-6.4 + i * 3, 2.6, -4.55), 0, true), winMat);
    g.add(win);
  }
  // Flagpole + red-and-white flag, centre of the yard.
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.09, 7, 8),
    makePBRMat({ key: `${key}_pole`, color: "#c8c4bc", roughness: 0.5, metalness: 0.4 }),
  );
  pole.position.set(0, 3.5, 0);
  pole.castShadow = true;
  g.add(pole);
  const flag = new THREE.Mesh(
    boxGeo(V(0, 5.9, -0.02), V(1.5, 6.9, 0.02), 0, true),
    makePBRMat({ key: `${key}_flg`, color: "#c63d28", roughness: 0.8 }),
  );
  g.add(flag);
  const flagLow = new THREE.Mesh(
    boxGeo(V(0, 5.4, -0.02), V(1.5, 5.9, 0.02), 0, true),
    makePBRMat({ key: `${key}_flg2`, color: "#f2ede2", roughness: 0.8 }),
  );
  g.add(flagLow);
  return {
    group: g,
    surfaces: [shiftZone({ id: `${key}_yard`, kind: "ground", xMin: -13, xMax: 13, zMin: -9, zMax: 9, topY: -0.02 }, center)],
  };
}

/**
 * Sawah (rice field): flooded paddy plots — shallow water rectangles
 * separated by mud bunds — with a small saung hut on a dry mound and
 * rice tufts. The defining read is "water mirrors + bund grid", and the
 * water here is REAL (registered `water` zones) — a prop on a plot
 * without `onWater` fails the ground check by design.
 */
export function createRiceField(opts: LocationOpts & { plots?: number }): LocationResult {
  const { key, center = [0, 0, 0], seed = 11, plots = 4 } = opts;
  const r = srand(seed);
  const g = baseGroup(key, center);
  const waterMat = new THREE.MeshStandardMaterial({ color: "#4e7a6a", roughness: 0.18, metalness: 0.05 });
  const bundMat = makePBRMat({ key: `${key}_bnd`, color: "#6b5a3e", roughness: 0.96 });
  const zones: SurfaceZone[] = [];
  const plotW = 5.2;
  const plotD = 4.0;
  for (let i = 0; i < plots; i++) {
    const px = (i - (plots - 1) / 2) * (plotW + 0.7);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(plotW, plotD), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(px, 0.05, 0);
    water.receiveShadow = true;
    g.add(water);
    zones.push({ id: `${key}_paddy_${i}`, kind: "water", xMin: px - plotW / 2, xMax: px + plotW / 2, zMin: -plotD / 2, zMax: plotD / 2, topY: 0.05 });
    // Mud bunds around the plot.
    for (const [bx, bz, bw, bd] of [
      [px, -plotD / 2 - 0.18, plotW + 0.7, 0.36],
      [px, plotD / 2 + 0.18, plotW + 0.7, 0.36],
    ] as const) {
      const bund = new THREE.Mesh(boxGeo(V(bx - bw / 2, 0, bz - bd / 2), V(bx + bw / 2, 0.28, bz + bd / 2), 0, true), bundMat);
      bund.castShadow = bund.receiveShadow = true;
      g.add(bund);
    }
    // Rice tufts: small green cones in the water, seeded positions.
    const tuftMat = makePBRMat({ key: `${key}_tft_${i}`, color: "#4e7a3a", roughness: 0.9 });
    for (let t = 0; t < 8; t++) {
      const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.55, 5), tuftMat);
      tuft.position.set(px - plotW / 2 + 0.6 + r(i * 20 + t) * (plotW - 1.2), 0.28, -plotD / 2 + 0.6 + r(i * 30 + t) * (plotD - 1.2));
      g.add(tuft);
    }
  }
  // Saung hut on a dry mound at the field edge.
  const moundX = ((plots - 1) / 2) * (plotW + 0.7) + plotW / 2 + 2.2;
  const mound = new THREE.Mesh(
    boxGeo(V(moundX - 1.6, 0, -1.6), V(moundX + 1.6, 0.35, 1.6), 0, true),
    makePBRMat({ key: `${key}_mnd`, color: "#7d6a4a", roughness: 0.95 }),
  );
  mound.castShadow = mound.receiveShadow = true;
  g.add(mound);
  const hutMat = makePBRMat({ key: `${key}_hut`, color: "#8a6b45", roughness: 0.9 });
  for (const [hx, hz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 1.6, 6), hutMat);
    post.position.set(moundX + hx, 1.15, hz);
    g.add(post);
  }
  const hutRoof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.1, 4), makePBRMat({ key: `${key}_hrf`, color: "#a8763e", roughness: 0.9 }));
  hutRoof.position.set(moundX, 2.5, 0);
  hutRoof.rotation.y = Math.PI / 4;
  hutRoof.castShadow = true;
  g.add(hutRoof);
  zones.push({ id: `${key}_mound`, kind: "ground", xMin: moundX - 1.6, xMax: moundX + 1.6, zMin: -1.6, zMax: 1.6, topY: 0.35 });
  return { group: g, surfaces: zones.map((z) => shiftZone(z, center)) };
}

/**
 * Tepi sungai (riverbank): a wide river (registered `water`) + a sandy
 * bank + a wooden jetty on posts over the water. The defining read is
 * "big water on one side, dry bank on the other" — the river is the
 * location, not a ditch beside a road.
 */
export function createRiverbank(opts: LocationOpts): LocationResult {
  const { key, center = [0, 0, 0] } = opts;
  const g = baseGroup(key, center);
  const bankMat = makePBRMat({ key: `${key}_bnk`, color: "#a88f66", roughness: 0.96 });
  const bank = new THREE.Mesh(new THREE.PlaneGeometry(12, 30), bankMat);
  bank.rotation.x = -Math.PI / 2;
  bank.position.set(6, -0.02, 0);
  bank.receiveShadow = true;
  g.add(bank);
  const riverMat = new THREE.MeshStandardMaterial({ color: "#2e6b7a", roughness: 0.2, metalness: 0.08 });
  const river = new THREE.Mesh(new THREE.PlaneGeometry(16, 30), riverMat);
  river.rotation.x = -Math.PI / 2;
  river.position.set(-8, -0.15, 0);
  river.receiveShadow = true;
  g.add(river);
  // Jetty: plank deck from the bank out over the river, on posts.
  const jettyMat = makePBRMat({ key: `${key}_jty`, color: "#8a6b45", roughness: 0.9 });
  const jetty = new THREE.Mesh(boxGeo(V(-6, 0.12, -1.1), V(1.5, 0.32, 1.1), 0, true), jettyMat);
  jetty.castShadow = jetty.receiveShadow = true;
  g.add(jetty);
  const postMat = makePBRMat({ key: `${key}_jpst`, color: "#5d4630", roughness: 0.92 });
  for (const [px, pz] of [[-5.5, -0.9], [-5.5, 0.9], [-3, -0.9], [-3, 0.9], [-0.5, -0.9], [-0.5, 0.9]] as const) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.7, 6), postMat);
    post.position.set(px, -0.05, pz);
    g.add(post);
  }
  return {
    group: g,
    surfaces: [
      shiftZone({ id: `${key}_river`, kind: "water", xMin: -16, xMax: 0, zMin: -15, zMax: 15, topY: -0.15 }, center),
      shiftZone({ id: `${key}_bank`, kind: "ground", xMin: 0, xMax: 12, zMin: -15, zMax: 15, topY: -0.02 }, center),
      shiftZone({ id: `${key}_jetty`, kind: "deck", xMin: -6, xMax: 1.5, zMin: -1.1, zMax: 1.1, topY: 0.32 }, center),
    ],
  };
}
