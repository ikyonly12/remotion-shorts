// Bespoke Story-Matched World Settings & Indonesian Roadside Infrastructure Helpers (v3.3).
// Eliminates "seed template" repetition (L089) by deriving deterministic story-specific seeds and
// custom street palettes directly from the episode's world requirements, rather than cramming
// unrelated narratives into one of 5 generic neighborhood presets or colliding two incompatible seeds.
import * as THREE from "three";
import { LoadedAssets } from "./assets";
import { registerBespokeStreetPalette, StreetPaletteSpec } from "./architecture";
import { makePBRMat } from "./pbr";

export interface BespokeStreetSettingInput extends StreetPaletteSpec {
  /** Unique story-tailored archetype ID (e.g., "simpang_aspal_niaga", "tikungan_pasar_sore"). */
  id: string;
  /** Human-readable setting label describing why this world fits the script. */
  description: string;
}

/**
 * Computes a deterministic, high-entropy positive street seed from a unique episode/location tag
 * so every story derives its own non-repeating seed instead of copying `42` or `20261204` (L089).
 */
export function createSeedFromStoryTag(tag: string): number {
  let hash = 2166136261;
  for (let i = 0; i < tag.length; i++) {
    hash ^= tag.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return 100000 + (Math.abs(hash) % 899999);
}

/**
 * Registers and validates a story-matched bespoke street palette (`L089`).
 * Requires >= 2 distinct building kinds and >= 3 distinct wall colors so each episode creates an
 * original architectural mood matching its narrative domain.
 */
export function defineBespokeStreetSetting(spec: BespokeStreetSettingInput): StreetPaletteSpec {
  const uniqueKinds = new Set(spec.kinds);
  const uniqueWalls = new Set(spec.walls);
  if (uniqueKinds.size < 2) {
    throw new Error(`[BESPOKE_SETTING] Setting '${spec.id}' must mix >= 2 distinct BuildingKind types`);
  }
  if (uniqueWalls.size < 3) {
    throw new Error(`[BESPOKE_SETTING] Setting '${spec.id}' must define >= 3 varied wall hex colors`);
  }
  const palette: StreetPaletteSpec = {
    walls: spec.walls,
    accents: spec.accents,
    roofs: spec.roofs,
    kinds: spec.kinds,
    roadPbr: spec.roadPbr,
    roadCol: spec.roadCol,
    defaultWidthM: spec.defaultWidthM,
    openGardenChance: spec.openGardenChance,
    groundCol: spec.groundCol,
    posterLines: spec.posterLines,
  };
  return registerBespokeStreetPalette(spec.id, palette);
}

/**
 * Sculpted Indonesian roadside speed bump (`polisi tidur`) with alternating black rubber/asphalt
 * and warning-yellow painted ribs (`pbr`, real curved arch profile, zero flat box slap).
 */
export function createRoadsideSpeedBump(opts: {
  key: string;
  assets: LoadedAssets;
  /** Span across the road along X (meters). */
  widthM?: number;
  /** Chord depth along Z (meters). */
  depthM?: number;
  /** Peak height in meters (realistic 0.08–0.11 m). */
  heightM?: number;
  ribCount?: number;
}): THREE.Group {
  const { key, widthM = 5.4, depthM = 0.52, heightM = 0.095, ribCount = 9 } = opts;
  const g = new THREE.Group();

  const blackMat = makePBRMat({ key: `${key}_blk`, color: "#25282c", roughness: 0.78 });
  const yellowMat = makePBRMat({ key: `${key}_ylw`, color: "#d49c24", roughness: 0.56 });

  const segW = widthM / ribCount;
  const r = (depthM * 0.5 * depthM * 0.5 + heightM * heightM) / (2 * heightM);

  // Arch shape extruded across one rib width
  const arcShape = new THREE.Shape();
  const steps = 10;
  arcShape.moveTo(-depthM * 0.5, 0);
  for (let s = 0; s <= steps; s++) {
    const z = -depthM * 0.5 + (s / steps) * depthM;
    const y = Math.max(0, Math.sqrt(Math.max(0, r * r - z * z)) - (r - heightM));
    arcShape.lineTo(z, y);
  }
  arcShape.lineTo(-depthM * 0.5, 0);

  const ribGeo = new THREE.ExtrudeGeometry(arcShape, { depth: segW * 0.96, bevelEnabled: false });
  // Rotate so arch cross-section lies along Z-Y and extrudes along X
  ribGeo.rotateY(Math.PI / 2);

  for (let i = 0; i < ribCount; i++) {
    const xStart = -widthM * 0.5 + i * segW;
    const mesh = new THREE.Mesh(ribGeo, i % 2 === 1 ? yellowMat : blackMat);
    mesh.position.set(xStart + segW * 0.02, 0.004, 0);
    mesh.castShadow = mesh.receiveShadow = true;
    g.add(mesh);
  }

  // Subtle tapered asphalt apron lip on both approach sides so tyres meet smoothly
  const apronMat = makePBRMat({ key: `${key}_apr`, color: "#3b3f44", roughness: 0.9 });
  const apron = new THREE.Mesh(new THREE.BoxGeometry(widthM + 0.16, 0.014, depthM + 0.22), apronMat);
  apron.position.y = 0.007;
  apron.receiveShadow = true;
  g.add(apron);

  g.userData.collider = { role: "speed_bump", widthM, depthM, heightM };
  return g;
}
