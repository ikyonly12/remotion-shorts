// House grammar (L124) — houses ASSEMBLED from independent choices instead of picked from 8 fixed kinds.
//
// A `HouseSpec` is rolled from the site's `GrammarMix` (typology weights, jittered per story) along 6 axes:
//   floors (1/2) · size · roof (8 forms) · wall material (6) · facade (7) · extras (12 add-ons) · age (weathering)
// plus colours from the site palette. That is thousands of distinct houses, and neighbours differ in era, material and
// silhouette the way a real kampung does (a limasan next to a flat-roof 2-storey next to a tin-and-plank shed).
//
// Conventions match `createModularBuilding`: origin at the front-wall centre on the ground, front face at z = 0
// looking +z, body extends to -z, nothing in front of the wall projects further than ~1.3 m (the street's 2.15 m
// setback budget). `userData.buildingWidth/Height/Depth` are set for the street loop; `userData.houseSpec` carries
// the spec for headless diversity gates.
import * as THREE from "three";
import { LoadedAssets, repPBR } from "./assets";
import { NOINK } from "./ink";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import { signBoardTex } from "./textures";
import type { GrammarMix, Weighted } from "./typologies";
import { weightedPick } from "./typologies";

export type RoofKind = "pelana_seng" | "pelana_genteng" | "pelana_silang" | "limasan" | "perisai" | "dak_datar" | "miring_tunggal" | "joglo_kecil";
export type WallKind = "plaster" | "bata_ekspos" | "papan_kayu" | "gedek" | "batu_kali" | "seng";
export type FacadeKind = "teras_terbuka" | "teras_tertutup" | "jendela_nako" | "ruko_rolling" | "kios" | "balkon" | "kopel";
export type ExtraKind =
  | "tangki_air" | "antena" | "jemuran" | "lantai2_darurat" | "kanopi_baja" | "cerobong"
  | "ac_outdoor" | "tanaman_rambat" | "panel_surya" | "tumpukan_kayu";

export interface HouseSpec {
  floors: 1 | 2;
  w: number;
  d: number;
  /** Height per storey (m). */
  hf: number;
  roof: RoofKind;
  wall: WallKind;
  facade: FacadeKind;
  extras: ExtraKind[];
  /** 0 fresh … 1 very weathered. */
  age: number;
  stilt: boolean;
  /** Eave overhang (m) — small in tightly packed typologies so neighbours' roofs never intersect. */
  eave: number;
  doorSide: -1 | 1;
  wallCol: string;
  accentCol: string;
  roofCol: string;
  seed: number;
}

/** Integer-hash RNG in [0,1) — unlike the legacy sin() hash it has no streaks for consecutive seeds (house seeds step by 17). */
export function hashRand(seed: number, k: number): number {
  let h = Math.imul((Math.floor(seed) | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(k + 1, 0xc2b2ae35);
  h ^= h >>> 16;
  h = Math.imul(h, 0x7feb352d);
  h ^= h >>> 15;
  h = Math.imul(h, 0x846ca68b);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
const srnd = hashRand;

const ROOFS: RoofKind[] = ["pelana_seng", "pelana_genteng", "pelana_silang", "limasan", "perisai", "dak_datar", "miring_tunggal", "joglo_kecil"];
const WALLS: WallKind[] = ["plaster", "bata_ekspos", "papan_kayu", "gedek", "batu_kali", "seng"];
const FACADES: FacadeKind[] = ["teras_terbuka", "teras_tertutup", "jendela_nako", "ruko_rolling", "kios", "balkon", "kopel"];
const EXTRAS: ExtraKind[] = ["tangki_air", "antena", "jemuran", "lantai2_darurat", "kanopi_baja", "cerobong", "ac_outdoor", "tanaman_rambat", "panel_surya", "tumpukan_kayu"];
export const GRAMMAR_VOCAB = { roofs: ROOFS, walls: WALLS, facades: FACADES, extras: EXTRAS };

function clean(w: Weighted, allowed: readonly string[]): Weighted {
  const out: Weighted = {};
  for (const [k, v] of Object.entries(w)) if (allowed.includes(k) && v > 0) out[k] = v;
  return out;
}

function shade(hex: string, dl: number, ds = 0): string {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(hsl.h, Math.max(0, Math.min(1, hsl.s + ds)), Math.max(0.05, Math.min(0.97, hsl.l + dl)));
  return `#${c.getHexString()}`;
}

/**
 * Rolls one house from the site's grammar. Pure + deterministic in (mix, seed, idx, recent).
 * `recent` = the (roof, wall, facade) of the previous neighbours: a roll that repeats ALL THREE of the last two houses is
 * re-rolled (up to 5 times with a derived seed) — a kampung row never reads as one house copied three times.
 */
export function rollHouseSpec(args: {
  mix: GrammarMix;
  pal: { walls: string[]; accents: string[]; roofs: string[] };
  seed: number;
  idx: number;
  minGap?: number;
  recent?: Array<{ roof: string; wall: string; facade: string }>;
}): HouseSpec {
  let spec = rollOnce(args, args.seed);
  const recent = (args.recent ?? []).slice(-2);
  for (let t = 1; t <= 5 && recent.length && recent.some((p) => p.roof === spec.roof && p.wall === spec.wall && p.facade === spec.facade); t++) {
    spec = rollOnce(args, args.seed + t * 7919);
  }
  return spec;
}

function rollOnce(args: {
  mix: GrammarMix;
  pal: { walls: string[]; accents: string[]; roofs: string[] };
  seed: number;
  idx: number;
  /** Smallest side gap the plot rhythm allows (m) — bounds the eave overhang. */
  minGap?: number;
}, seed: number): HouseSpec {
  const { mix, pal, idx } = args;
  const r = (k: number): number => srnd(seed, k);
  const stilt = Boolean(mix.stilt);
  const floors = Number(weightedPick(clean(mix.floors, ["1", "2"]), r(1))) as 1 | 2;
  let w = mix.width[0] + (mix.width[1] - mix.width[0]) * r(2);
  const d = mix.depth[0] + (mix.depth[1] - mix.depth[0]) * r(3);
  const hf = 3.05 + r(4) * 0.45;
  const roof = weightedPick(clean(mix.roof, ROOFS), r(5)) as RoofKind;
  let wall = weightedPick(clean(mix.wall, WALLS), r(6)) as WallKind;
  if (stilt && (wall === "plaster" || wall === "bata_ekspos" || wall === "batu_kali")) wall = "papan_kayu";
  let facade = weightedPick(clean(mix.facade, FACADES), r(7)) as FacadeKind;
  if (facade === "balkon" && floors < 2) facade = "teras_terbuka";
  if (stilt && (facade === "ruko_rolling" || facade === "kopel")) facade = "teras_terbuka";
  if (facade === "kopel") w = Math.max(w, 4.8);
  if (facade === "ruko_rolling") w = Math.max(w, 4.4);
  if (facade === "kios") w = Math.min(Math.max(w, 3.8), 5.4);
  const extraPool = clean(mix.extras, EXTRAS);
  const extras: ExtraKind[] = [];
  const nExtra = r(8) < 0.2 ? 0 : r(8) < 0.62 ? 1 : r(8) < 0.9 ? 2 : 3;
  const taken: Weighted = { ...extraPool };
  for (let i = 0; i < nExtra && Object.keys(taken).length; i++) {
    const pick = weightedPick(taken, r(20 + i)) as ExtraKind;
    delete taken[pick];
    if (pick === "lantai2_darurat" && floors === 2) continue;
    if (pick === "panel_surya" && roof !== "dak_datar" && roof !== "miring_tunggal" && roof !== "pelana_seng") continue;
    extras.push(pick);
  }
  const age = mix.age[0] + (mix.age[1] - mix.age[0]) * r(9);
  const eave = Math.max(0.06, Math.min(0.42, (args.minGap ?? 0.8) / 2 - 0.03));
  const pick = <T,>(arr: T[], k: number): T => arr[Math.floor(r(k) * arr.length) % arr.length];
  return {
    floors, w: Number(w.toFixed(2)), d: Number(d.toFixed(2)), hf: Number(hf.toFixed(2)),
    roof, wall, facade, extras, age: Number(age.toFixed(2)), stilt, eave: Number(eave.toFixed(2)),
    doorSide: r(10) > 0.5 ? -1 : 1,
    wallCol: pal.walls[(idx + Math.floor(r(11) * pal.walls.length)) % pal.walls.length],
    accentCol: pick(pal.accents, 12),
    roofCol: pick(pal.roofs, 13),
    seed,
  };
}

/** Neutral grammar mix for a street that lists grammar kinds but was given no SitePlan. */
export const DEFAULT_GRAMMAR_MIX: GrammarMix = {
  floors: { "1": 6, "2": 3 },
  roof: { pelana_seng: 3, pelana_genteng: 3, limasan: 1, perisai: 1, dak_datar: 1 },
  wall: { plaster: 5, bata_ekspos: 1, papan_kayu: 1 },
  facade: { teras_terbuka: 4, jendela_nako: 2, teras_tertutup: 2, kios: 1 },
  extras: { antena: 2, jemuran: 2, tangki_air: 1, ac_outdoor: 1 },
  width: [4.4, 6.4],
  depth: [4.2, 5.6],
  age: [0.3, 0.8],
};

export interface GrammarHouseOpts {
  key: string;
  assets: LoadedAssets;
  spec: HouseSpec;
  houseNumber?: string;
  withNightLamp?: boolean;
  sideDetail?: "none" | "left" | "right" | "both";
}

/** Builds a grammar house (see header for conventions). */
export function createGrammarHouse(opts: GrammarHouseOpts): THREE.Group {
  const { key, assets, spec, houseNumber, withNightLamp = false, sideDetail = "none" } = opts;
  const { w, d, hf, floors, roof, wall, facade, extras, age, stilt, eave, doorSide } = spec;
  const g = new THREE.Group();
  g.name = `gh_${key}`;
  const baseY = stilt ? 0.9 : 0;
  const h = hf * floors;
  const yTop = baseY + h;
  const r = (k: number): number => srnd(spec.seed, 100 + k);

  // ---------- materials ----------
  const dirt = { bottomY: 0, topY: 1.0 + age * 0.9, color: "#3d4630", strength: 0.2 + age * 0.45, variation: 0.3 };
  const wallBase = ((): { col: string; tri: ReturnType<typeof pickTri> } => {
    switch (wall) {
      case "bata_ekspos": return { col: shade("#a65a40", -0.04 * age), tri: pickTri(assets, ["brick_moss_001", "brick_4"]) };
      case "papan_kayu": return { col: shade("#b99568", -0.12 * age, -0.05 * age), tri: pickTri(assets, ["brown_planks_05"]) };
      case "gedek": return { col: shade("#c3a468", -0.08 * age), tri: pickTri(assets, ["brown_planks_05"]) };
      case "batu_kali": return { col: shade("#8d887b", -0.05 * age), tri: pickTri(assets, ["concrete_moss"]) };
      case "seng": return { col: shade("#8e979d", -0.1 * age, -0.04), tri: pickTri(assets, ["corrugated_iron"]) };
      default: return { col: shade(spec.wallCol, -0.1 * age, -0.08 * age), tri: pickTri(assets, r(1) > 0.5 ? ["blue_plaster_weathered", "clay_plaster"] : ["clay_plaster"]) };
    }
  })();
  const wallMat = makePBRMat({
    key: `gh_wl_${key}`,
    color: wallBase.col,
    triplet: wallBase.tri ? repPBR(wallBase.tri, Math.max(1.4, w * (wall === "gedek" ? 0.7 : 0.38)), Math.max(1.2, h * (wall === "gedek" ? 0.8 : 0.35))) : null,
    roughness: 0.9,
    normalScale: 1.1,
    worldDirt: dirt,
  });
  const accentMat = makePBRMat({ key: `gh_ac_${key}`, color: spec.accentCol, roughness: 0.78 });
  const woodMat = makePBRMat({ key: `gh_wd_${key}`, color: shade("#6b4a2f", -0.05 * age), triplet: assets.pbr.brown_planks_05 ? repPBR(assets.pbr.brown_planks_05, 1.1, 1.1) : null, roughness: 0.82 });
  const metalMat = makePBRMat({ key: `gh_mt_${key}`, color: "#2d3238", roughness: 0.52, metalness: 0.58 });
  const darkMat = makePBRMat({ key: `gh_dk_${key}`, color: "#1d2229", roughness: 0.4 });
  const glassMat = new THREE.MeshStandardMaterial({ color: "#3d556b", roughness: 0.14, metalness: 0.25, envMapIntensity: 1.2 });
  const rust = shade(spec.roofCol, -0.08 * age, -0.1 * age);
  const tileMat = makePBRMat({
    key: `gh_tl_${key}`,
    color: rust,
    triplet: assets.pbr.clay_roof_tiles_02 ? repPBR(assets.pbr.clay_roof_tiles_02, Math.max(3, Math.round(w * 0.85)), 3) : null,
    roughness: 0.85,
    normalScale: 1.3,
  });
  const sengMat = makePBRMat({
    key: `gh_sg_${key}`,
    color: shade(age > 0.6 ? "#9a6a50" : "#8d959d", -0.05 * age),
    triplet: assets.pbr.corrugated_iron ? repPBR(assets.pbr.corrugated_iron, 2.2, 1.4) : null,
    roughness: 0.58,
    metalness: 0.42,
  });
  const concreteMat = makePBRMat({ key: `gh_cc_${key}`, color: shade("#8e8b83", -0.05 * age), triplet: assets.pbr.concrete_moss ? repPBR(assets.pbr.concrete_moss, 2, 1) : null, roughness: 0.92 });

  const add = (m: THREE.Mesh, shadow = true): THREE.Mesh => {
    m.castShadow = shadow;
    m.receiveShadow = true;
    g.add(m);
    return m;
  };
  const box = (x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, mat: THREE.Material): THREE.Mesh =>
    add(new THREE.Mesh(boxGeo(V(x0, y0, z0), V(x1, y1, z1), 0, true), mat));

  // ---------- foundation / stilts ----------
  if (stilt) {
    for (const px of [-w * 0.44, 0, w * 0.44]) {
      for (const pz of [-d + 0.3, -d * 0.5, -0.25]) {
        const p = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, baseY + 0.1, 8), woodMat);
        p.position.set(px, baseY / 2, pz);
        add(p);
      }
    }
    box(-w / 2 - 0.1, baseY - 0.12, -d - 0.1, w / 2 + 0.1, baseY, 1.05, woodMat);
    for (let s = 0; s < 3; s++) box(-0.55, s * 0.3, 1.05 + (2 - s) * 0.24, 0.55, (s + 1) * 0.3, 1.3 + (2 - s) * 0.24, woodMat);
  } else {
    box(-w / 2 - 0.04, 0, -d - 0.04, w / 2 + 0.04, 0.3, 0.05, concreteMat);
  }

  // ---------- body ----------
  box(-w / 2, baseY, -d, w / 2, yTop, 0, wallMat);
  if (wall === "plaster" || wall === "bata_ekspos") {
    // lis band + dado so the wall is not a single flat plane
    box(-w / 2 - 0.03, baseY + 0.32, -d, w / 2 + 0.03, baseY + 0.42, 0.04, accentMat);
    if (floors === 2) box(-w / 2 - 0.05, baseY + hf - 0.06, -d, w / 2 + 0.05, baseY + hf + 0.1, 0.12, wallMat);
  }
  if (wall === "papan_kayu" || wall === "gedek") {
    for (const px of [-w / 2 + 0.05, w / 2 - 0.05]) box(px - 0.05, baseY, 0, px + 0.05, yTop, 0.07, woodMat);
  }

  // extra: improvised 2nd floor (different material, narrower, one side)
  let yRoof = yTop;
  let roofW = w;
  let roofX = 0;
  if (extras.includes("lantai2_darurat")) {
    const uw = w * (0.55 + r(2) * 0.2);
    const ux = (r(3) > 0.5 ? 1 : -1) * (w - uw) / 2;
    const mat = r(4) > 0.5 ? sengMat : woodMat;
    box(ux - uw / 2, yTop, -d + 0.1, ux + uw / 2, yTop + 2.5, -0.3, mat);
    const win = new THREE.Mesh(boxGeo(V(ux - 0.4, yTop + 0.8, -0.3), V(ux + 0.4, yTop + 1.7, -0.26), 0, true), glassMat);
    g.add(win);
    yRoof = yTop + 2.5;
    roofW = uw;
    roofX = ux;
  }

  // ---------- roof ----------
  const over = eave;
  const ridge = 1.05 + r(5) * 0.7;
  const roofMat = roof === "pelana_seng" || roof === "miring_tunggal" || (roof === "pelana_silang" && wall !== "plaster") ? sengMat : tileMat;
  const rw = roofW;
  const rd = extras.includes("lantai2_darurat") ? d - 0.4 : d;
  if (roof === "pelana_seng" || roof === "pelana_genteng") {
    const gShape = new THREE.Shape();
    gShape.moveTo(-rw / 2 - 0.02, 0);
    gShape.lineTo(rw / 2 + 0.02, 0);
    gShape.lineTo(0, ridge);
    gShape.closePath();
    const gable = new THREE.Mesh(new THREE.ExtrudeGeometry(gShape, { depth: rd, bevelEnabled: false }), wallMat);
    gable.position.set(roofX, yRoof - 0.02, -d);
    add(gable);
    const half = rw / 2 + over;
    const slopeLen = Math.hypot(half, ridge);
    const ang = Math.atan2(ridge, half);
    for (const sgn of [-1, 1]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.1, 0.11, rd + over * 2), roofMat);
      slab.position.set(roofX + sgn * (half / 2), yRoof + ridge * 0.5, -d + rd / 2);
      slab.rotation.z = -sgn * ang;
      add(slab);
    }
  } else if (roof === "pelana_silang") {
    const half = rd / 2 + over;
    const slopeLen = Math.hypot(half, ridge);
    const ang = Math.atan2(ridge, half);
    for (const sgn of [1, -1]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(rw + over * 2, 0.11, slopeLen + 0.1), roofMat);
      slab.position.set(roofX, yRoof + ridge * 0.5, -d / 2 + sgn * (half / 2));
      slab.rotation.x = sgn * ang;
      add(slab);
    }
    const tri = new THREE.Shape();
    tri.moveTo(-rd / 2, 0);
    tri.lineTo(rd / 2, 0);
    tri.lineTo(0, ridge);
    tri.closePath();
    const gGeo = new THREE.ExtrudeGeometry(tri, { depth: rw, bevelEnabled: false });
    gGeo.rotateY(-Math.PI / 2);
    const gMesh = new THREE.Mesh(gGeo, wallMat);
    gMesh.position.set(roofX + rw / 2, yRoof - 0.02, -d / 2);
    add(gMesh);
  } else if (roof === "limasan" || roof === "joglo_kecil") {
    const lowH = roof === "joglo_kecil" ? 0.9 : 1.05;
    const lo = new THREE.ConeGeometry(1, lowH, 4);
    lo.rotateY(Math.PI / 4);
    const lower = new THREE.Mesh(lo, tileMat);
    lower.scale.set((rw + over * 2 + 0.3) / Math.SQRT2, 1, (rd + over * 2 + 0.3) / Math.SQRT2);
    lower.position.set(roofX, yRoof + lowH / 2, -d / 2);
    add(lower);
    if (roof === "joglo_kecil") {
      const cw = rw * 0.42;
      const cd = rd * 0.42;
      box(roofX - cw / 2, yRoof + lowH * 0.55, -d / 2 - cd / 2, roofX + cw / 2, yRoof + lowH * 0.55 + 0.55, -d / 2 + cd / 2, wallMat);
      const up = new THREE.ConeGeometry(1, 1.5, 4);
      up.rotateY(Math.PI / 4);
      const upper = new THREE.Mesh(up, tileMat);
      upper.scale.set((cw + 0.5) / Math.SQRT2, 1, (cd + 0.5) / Math.SQRT2);
      upper.position.set(roofX, yRoof + lowH * 0.55 + 0.55 + 0.75, -d / 2);
      add(upper);
    } else {
      const up = new THREE.ConeGeometry(1, 0.85, 4);
      up.rotateY(Math.PI / 4);
      const upper = new THREE.Mesh(up, tileMat);
      upper.scale.set((rw * 0.62) / Math.SQRT2, 1, (rd * 0.6) / Math.SQRT2);
      upper.position.set(roofX, yRoof + lowH + 0.2, -d / 2);
      add(upper);
    }
  } else if (roof === "perisai") {
    const hp = new THREE.ConeGeometry(1, ridge + 0.1, 4);
    hp.rotateY(Math.PI / 4);
    const hip = new THREE.Mesh(hp, tileMat);
    hip.scale.set((rw + over * 2 + 0.2) / Math.SQRT2, 1, (rd + over * 2 + 0.2) / Math.SQRT2);
    hip.position.set(roofX, yRoof + (ridge + 0.1) / 2, -d / 2);
    add(hip);
  } else if (roof === "dak_datar") {
    box(roofX - rw / 2 - over, yRoof, -d - over, roofX + rw / 2 + over, yRoof + 0.2, over + 0.1, concreteMat);
    const pa = 0.28;
    box(roofX - rw / 2 - over, yRoof + 0.2, -d - over, roofX + rw / 2 + over, yRoof + 0.2 + pa, -d - over + 0.12, wallMat);
    box(roofX - rw / 2 - over, yRoof + 0.2, over - 0.02, roofX + rw / 2 + over, yRoof + 0.2 + pa, over + 0.1, wallMat);
    box(roofX - rw / 2 - over, yRoof + 0.2, -d - over, roofX - rw / 2 - over + 0.12, yRoof + 0.2 + pa, over + 0.1, wallMat);
    box(roofX + rw / 2 + over - 0.12, yRoof + 0.2, -d - over, roofX + rw / 2 + over, yRoof + 0.2 + pa, over + 0.1, wallMat);
    yRoof += 0.2;
  } else {
    // miring_tunggal: mono pitch, high at the back
    const pitch = 0.1 + r(6) * 0.06;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(rw + over * 2, 0.11, rd + over * 2 + 0.3), sengMat);
    slab.position.set(roofX, yRoof + 0.42, -d / 2);
    slab.rotation.x = pitch;
    add(slab);
    box(roofX - rw / 2, yRoof, -d, roofX + rw / 2, yRoof + 0.62, -d + 0.14, wallMat);
  }

  // ---------- facade ----------
  const doorX = doorSide * w * 0.24;
  const winX = -doorSide * w * 0.22;
  const addDoor = (dx: number, label?: string): void => {
    box(dx - 0.46, baseY + 0.04, 0.01, dx + 0.46, baseY + 2.06, 0.06, darkMat);
    box(dx - 0.42, baseY + 0.06, 0.03, dx + 0.42, baseY + 2.02, 0.09, woodMat);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.034, 8, 6), makePBRMat({ key: `gh_kn_${key}_${dx.toFixed(2)}`, color: "#c9a44c", roughness: 0.3, metalness: 0.78 }));
    knob.position.set(dx + 0.3, baseY + 1.02, 0.11);
    g.add(knob);
    if (label) {
      const tex = signBoardTex(`gh_num_${key}_${label}`, [label], { w: 180, h: 88, style: "plat_nomor_rumah", bg: "#1e4b82", textCol: "#f5f2ea", fontSize: 40, weathered: false });
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.58, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      plate.position.set(dx + 0.58, baseY + 2.0, 0.045);
      plate.layers.set(NOINK);
      g.add(plate);
    }
  };
  const addWindow = (wx: number, wy: number, ww: number, wh: number, nako = false): void => {
    box(wx - ww / 2, wy - wh / 2, 0.015, wx + ww / 2, wy + wh / 2, 0.055, glassMat);
    box(wx - ww / 2 - 0.07, wy + wh / 2, 0.01, wx + ww / 2 + 0.07, wy + wh / 2 + 0.08, 0.13, woodMat);
    box(wx - ww / 2 - 0.08, wy - wh / 2 - 0.07, 0.01, wx + ww / 2 + 0.08, wy - wh / 2, 0.16, woodMat);
    if (nako) {
      const n = Math.max(4, Math.round(wh / 0.12));
      for (let i = 0; i < n; i++) {
        const yy = wy - wh / 2 + ((i + 0.5) / n) * wh;
        const slat = new THREE.Mesh(new THREE.BoxGeometry(ww, 0.05, 0.05), accentMat);
        slat.position.set(wx, yy, 0.085);
        slat.rotation.x = -0.35;
        g.add(slat);
      }
    } else {
      const bars = Math.max(3, Math.round(ww / 0.22));
      for (let b = 0; b <= bars; b++) {
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, wh - 0.04, 6), metalMat);
        bar.position.set(wx - ww / 2 + 0.06 + (b / bars) * (ww - 0.12), wy, 0.08);
        g.add(bar);
      }
    }
  };
  const awning = (x0: number, x1: number, y: number, depth: number, mat: THREE.Material, posts = true): void => {
    const a = box(x0, y, 0, x1, y + 0.09, depth, mat);
    a.rotation.x = 0.12;
    if (posts) for (const px of [x0 + 0.2, x1 - 0.2]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, y - baseY, 8), woodMat);
      post.position.set(px, baseY + (y - baseY) / 2, depth - 0.12);
      add(post);
    }
  };

  const upperWindows = (): void => {
    if (floors < 2) return;
    addWindow(-w * 0.24, baseY + hf + 1.45, 1.1, 1.2, facade === "jendela_nako");
    addWindow(w * 0.24, baseY + hf + 1.45, 1.1, 1.2, facade === "jendela_nako");
  };

  const numLabel = houseNumber;
  let mainDoorX = doorX;
  if (facade === "ruko_rolling") {
    const sw = w * 0.68;
    const sx = doorSide * (w * 0.5 - sw / 2 - 0.35) * -1;
    box(sx - sw / 2, baseY + 0.1, 0.02, sx + sw / 2, baseY + 2.55, 0.08, darkMat);
    for (let y = baseY + 0.18; y < baseY + 2.5; y += 0.1) box(sx - sw / 2 + 0.02, y, 0.08, sx + sw / 2 - 0.02, y + 0.045, 0.11, accentMat);
    mainDoorX = -sx > 0 ? w * 0.38 : -w * 0.38;
    addDoor(mainDoorX, numLabel);
    const sTex = signBoardTex(`gh_rk_${key}`, ["TOKO", "SEMBAKO"], { w: 512, h: 160, accentBg: spec.accentCol, accentCol: "#f5eedc", textCol: "#231c17", weathered: true, style: "spanduk_warung" });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.7, 2.6), 0.55), new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sign.position.set(sx, baseY + 2.85, 0.07);
    sign.layers.set(NOINK);
    g.add(sign);
    upperWindows();
  } else if (facade === "kios") {
    const cx = -doorSide * w * 0.14;
    box(cx - 0.95, baseY + 0.85, 0, cx + 0.95, baseY + 0.96, 0.45, woodMat);
    box(cx - 0.92, baseY + 0.96, 0.015, cx + 0.92, baseY + 2.15, 0.06, darkMat);
    awning(cx - 1.25, cx + 1.25, baseY + 2.45, 1.2, sengMat);
    mainDoorX = doorSide * w * 0.34;
    addDoor(mainDoorX, numLabel);
    const sTex = signBoardTex(`gh_ks_${key}`, ["WARUNG", "JAJANAN • ES TEH"], { w: 512, h: 160, accentBg: spec.accentCol, accentCol: "#f5eedc", textCol: "#231c17", weathered: true, style: "papan_kayu_cat" });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.72, 2.3), 0.5), new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sign.position.set(cx, baseY + h - 0.45 - (floors === 2 ? hf : 0), 0.07);
    sign.layers.set(NOINK);
    g.add(sign);
    upperWindows();
  } else if (facade === "kopel") {
    mainDoorX = 0;
    for (const sgn of [-1, 1]) {
      addDoor(sgn * w * 0.3, sgn < 0 ? numLabel : numLabel ? String(parseInt(numLabel.replace(/\D/g, "") || "10", 10) + 2) : undefined);
      box(sgn * w * 0.3 - 0.5, baseY + 2.12, 0.014, sgn * w * 0.3 + 0.5, baseY + 2.4, 0.055, darkMat);
    }
    addWindow(0, baseY + 1.4, 0.7, 0.9);
    upperWindows();
  } else if (facade === "balkon") {
    addDoor(doorX, numLabel);
    addWindow(winX, baseY + 1.5, 1.35, 1.2);
    box(-w / 2 + 0.1, baseY + hf, 0, w / 2 - 0.1, baseY + hf + 0.16, 1.15, wallMat);
    box(w * 0.04, baseY + hf + 0.16, 0.015, w * 0.38, baseY + hf + 2.2, 0.06, glassMat);
    box(-w / 2 + 0.14, baseY + hf + 1.0, 1.06, w / 2 - 0.14, baseY + hf + 1.06, 1.12, metalMat);
    for (let rx = -w / 2 + 0.26; rx <= w / 2 - 0.24; rx += 0.3) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.86, 6), metalMat);
      sp.position.set(rx, baseY + hf + 0.58, 1.09);
      g.add(sp);
    }
    addWindow(-w * 0.26, baseY + hf + 1.4, 1.1, 1.2);
  } else if (facade === "jendela_nako") {
    addDoor(doorX, numLabel);
    addWindow(winX, baseY + 1.55, 1.0, 1.35, true);
    awning(-w / 2 - 0.05, w / 2 + 0.05, baseY + 2.5, 0.95, wall === "papan_kayu" || wall === "gedek" ? sengMat : accentMat, false);
    upperWindows();
  } else if (facade === "teras_tertutup") {
    addDoor(doorX, numLabel);
    addWindow(winX, baseY + 1.56, 1.3, 1.15);
    awning(-w / 2 - 0.06, w / 2 + 0.06, baseY + 2.5, 1.2, sengMat);
    box(-w / 2 + 0.1, baseY, 1.1, w / 2 - 0.1, baseY + 0.62, 1.2, wallMat);
    for (let gx = -w / 2 + 0.2; gx <= w / 2 - 0.15; gx += 0.2) {
      if (Math.abs(gx - doorX) < 0.55) continue;
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.78, 6), metalMat);
      bar.position.set(gx, baseY + 1.02, 1.15);
      g.add(bar);
    }
    box(-w / 2 + 0.1, baseY + 1.4, 1.12, w / 2 - 0.1, baseY + 1.45, 1.18, metalMat);
    upperWindows();
  } else {
    addDoor(doorX, numLabel);
    addWindow(winX, baseY + 1.56, 1.25, 1.15);
    awning(-w / 2 - 0.1, w / 2 + 0.1, baseY + 2.48, 1.15, wall === "plaster" ? sengMat : roofMat === tileMat ? tileMat : sengMat);
    upperWindows();
  }

  // ---------- extras ----------
  const ridgeTopY = roof === "dak_datar" ? yRoof + 0.5 : yRoof + ridge + 0.1;
  for (const ex of extras) {
    if (ex === "tangki_air") {
      const sx = (r(7) > 0.5 ? 1 : -1) * w * 0.28;
      const tankY = Math.max(ridgeTopY, yTop + 1.2) + 0.45;
      for (const lx of [-0.3, 0.3]) for (const lz of [-0.3, 0.3]) {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, tankY - 0.2, 6), metalMat);
        leg.position.set(sx + lx, (tankY - 0.2) / 2, -d + 0.4 + lz);
        g.add(leg);
      }
      const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.95, 14), makePBRMat({ key: `gh_tk_${key}`, color: r(8) > 0.5 ? "#2f6c9e" : "#2a2f33", roughness: 0.45 }));
      tank.position.set(sx, tankY + 0.35, -d + 0.4);
      add(tank);
    } else if (ex === "antena") {
      const ax = (r(9) > 0.5 ? 1 : -1) * w * 0.2;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.025, 2.6, 6), metalMat);
      pole.position.set(roofX + ax, ridgeTopY + 1.1, -d * 0.5);
      g.add(pole);
      for (let i = 0; i < 4; i++) {
        const el = new THREE.Mesh(boxGeo(V(-0.34 + i * 0.02, 0, -0.01), V(0.34 - i * 0.02, 0.025, 0.01), 0, true), metalMat);
        el.position.set(roofX + ax, ridgeTopY + 0.6 + i * 0.42, -d * 0.5);
        g.add(el);
      }
    } else if (ex === "jemuran") {
      const side = doorSide * -1;
      const x0 = side * (w / 2 - 0.2);
      for (const px of [x0 - 0.9, x0 + 0.9]) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.2, 6), woodMat);
        pole.position.set(Math.max(-w / 2 + 0.1, Math.min(w / 2 - 0.1, px)), baseY + 1.1, 1.05);
        g.add(pole);
      }
      const cols = ["#d94a4a", "#f2f0e8", "#4a7ac9", "#e7c34a", "#5aa56a"];
      for (let i = 0; i < 4; i++) {
        const cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.5), new THREE.MeshStandardMaterial({ color: cols[(i + Math.floor(r(10) * 5)) % cols.length], roughness: 0.95, side: THREE.DoubleSide }));
        cloth.position.set(x0 - 0.7 + i * 0.44, baseY + 1.85, 1.05);
        g.add(cloth);
      }
      const line = new THREE.Mesh(boxGeo(V(x0 - 0.9, baseY + 2.08, 1.04), V(x0 + 0.9, baseY + 2.1, 1.06), 0, true), metalMat);
      g.add(line);
    } else if (ex === "kanopi_baja") {
      const side = r(11) > 0.5 ? 1 : -1;
      const x0 = side > 0 ? w * 0.05 : -w / 2 - 0.1;
      const x1 = side > 0 ? w / 2 + 0.1 : -w * 0.05;
      const cp = box(x0, baseY + 2.55, 0, x1, baseY + 2.63, 1.25, sengMat);
      cp.rotation.x = 0.09;
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.5, 0.08), metalMat);
      post.position.set(side > 0 ? x1 - 0.08 : x0 + 0.08, baseY + 1.25, 1.15);
      add(post);
    } else if (ex === "cerobong") {
      const cx = (r(12) > 0.5 ? 1 : -1) * w * 0.3;
      const st = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 2.4, 10), concreteMat);
      st.position.set(roofX + cx, yRoof + 1.0, -d + 0.8);
      add(st);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.18, 10), darkMat);
      cap.position.set(roofX + cx, yRoof + 2.3, -d + 0.8);
      g.add(cap);
    } else if (ex === "ac_outdoor") {
      box(w * 0.28, baseY + hf * floors - 1.0, 0.0, w * 0.28 + 0.8, baseY + hf * floors - 0.45, 0.32, makePBRMat({ key: `gh_ac2_${key}`, color: "#e9ecef", roughness: 0.5 }));
    } else if (ex === "tanaman_rambat") {
      const vine = makePBRMat({ key: `gh_vn_${key}`, color: "#4f7a3c", roughness: 0.95 });
      const vx = (r(13) > 0.5 ? 1 : -1) * (w / 2 - 0.5);
      // [F758_VINE] (L-MUS-010): the vine was 6 DISCONNECTED spheres on the
      // wall — no stem, no overlap — so it read as a column of grapes/balls,
      // not a plant (mau-uduk-gak f758, right edge). A stem ties them into
      // one vine and overlapping leaves read as foliage, not fruit.
      const stem = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.06, 2.6, 5),
        makePBRMat({ key: `gh_vn_stem_${key}`, color: "#3d5a2c", roughness: 0.95 }),
      );
      stem.position.set(vx, baseY + 1.6, 0.04);
      g.add(stem);
      for (let i = 0; i < 6; i++) {
        const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.24 + r(14 + i) * 0.14, 7, 5), vine);
        leaf.scale.set(1.25, 0.85, 0.55);
        leaf.position.set(vx + (r(20 + i) - 0.5) * 0.5, baseY + 0.6 + i * 0.38, 0.06);
        g.add(leaf);
      }
    } else if (ex === "panel_surya") {
      const sp = box(-rw / 2 + 0.4 + roofX, yRoof + 0.3, -d + 0.6, roofX + rw / 2 - 0.4, yRoof + 0.36, -d + 2.0, makePBRMat({ key: `gh_pv_${key}`, color: "#1e2a40", roughness: 0.3, metalness: 0.5 }));
      sp.rotation.x = -0.35;
    } else if (ex === "tumpukan_kayu") {
      const lx = (r(15) > 0.5 ? 1 : -1) * (w / 2 - 0.5);
      for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - row; i++) {
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 7), woodMat);
        lg.rotation.z = Math.PI / 2;
        lg.position.set(lx + (i - (3 - row) / 2) * 0.19, baseY + 0.1 + row * 0.16, 0.7);
        g.add(lg);
      }
    }
  }

  // ---------- optional side dressing ----------
  if (sideDetail !== "none") {
    const dress = (sx: 1 | -1): void => {
      const x0 = sx * (w / 2);
      const wx0 = sx > 0 ? x0 : x0 - 0.07;
      const wx1 = sx > 0 ? x0 + 0.07 : x0;
      box(wx0, baseY + 0.95, -d * 0.28 - 0.5, wx1, baseY + 2.1, -d * 0.28 + 0.5, glassMat);
      box(sx > 0 ? x0 : x0 - 0.12, baseY + 2.12, -d * 0.28 - 0.6, sx > 0 ? x0 + 0.12 : x0, baseY + 2.2, -d * 0.28 + 0.6, woodMat);
      box(sx > 0 ? x0 : x0 - 0.04, baseY + 0.3, -d + 0.05, sx > 0 ? x0 + 0.04 : x0, baseY + 0.9, -0.05, accentMat);
    };
    if (sideDetail === "left" || sideDetail === "both") dress(-1);
    if (sideDetail === "right" || sideDetail === "both") dress(1);
  }

  if (withNightLamp) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd891").multiplyScalar(1.5) }));
    bulb.position.set(doorX, baseY + 2.3, 0.5);
    bulb.layers.set(NOINK);
    g.add(bulb);
  }

  g.userData.buildingWidth = w;
  g.userData.buildingDepth = d;
  g.userData.doorX = mainDoorX;
  g.userData.buildingHeight = Math.max(yRoof + (roof === "dak_datar" ? 0.5 : ridge), baseY + h);
  g.userData.houseSpec = spec;
  g.userData.collider = { role: "building", kind: stilt ? "house_grammar_stilt" : "house_grammar" };
  return g;
}

function pickTri(assets: LoadedAssets, ids: string[]): LoadedAssets["pbr"][string] | null {
  for (const id of ids) if (assets.pbr[id]) return assets.pbr[id];
  return null;
}
