// Unified CC0 Blender-Grade GLTF/GLB Asset Registry & Auto-Grounded Placement Engine (v3.0).
// Works seamlessly with `scripts/fetch_cc0_assets.py` (Poly Haven CC0 1K glTFs + Kenney CC0 GLBs).
// Auto-snaps bounding box bottom to y=0, enables shadows, supports non-repetitive tint/scale/rotation variations.
import * as THREE from "three";
import { loadGLB } from "./assets";
import { NOINK } from "./ink";

export const CC0_MODELS = {
  // Poly Haven CC0 Blender-scanned / sculpted 1K glTF props & foliage
  street_lamp_01: "models/polyhaven/street_lamp_01/street_lamp_01_1k.gltf",
  exterior_aircon_unit: "models/polyhaven/exterior_aircon_unit/exterior_aircon_unit_1k.gltf",
  utility_box_01: "models/polyhaven/utility_box_01/utility_box_01_1k.gltf",
  metal_trash_can: "models/polyhaven/metal_trash_can/metal_trash_can_1k.gltf",
  old_tyre: "models/polyhaven/old_tyre/old_tyre_1k.gltf",
  barrel_01: "models/polyhaven/Barrel_01/Barrel_01_1k.gltf",
  wooden_chair_01: "models/polyhaven/WoodenChair_01/WoodenChair_01_1k.gltf",
  wooden_table_01: "models/polyhaven/WoodenTable_01/WoodenTable_01_1k.gltf",
  caged_hanging_light: "models/polyhaven/caged_hanging_light/caged_hanging_light_1k.gltf",
  water_manhole_cover: "models/polyhaven/water_manhole_cover/water_manhole_cover_1k.gltf",
  anthurium_botany_01: "models/polyhaven/anthurium_botany_01/anthurium_botany_01_1k.gltf",
  fern_02: "models/polyhaven/fern_02/fern_02_1k.gltf",
  calathea_orbifolia_01: "models/polyhaven/calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf",
  lantern_01: "models/polyhaven/Lantern_01/Lantern_01_1k.gltf",
  // Kenney CC0 nature & village props
  kenney_tree_detailed: "bridge/kenney/tree_detailed.glb",
  kenney_tree_oak: "bridge/kenney/tree_oak.glb",
  kenney_bush_detailed: "bridge/kenney/plant_bushDetailed.glb",
  kenney_grass_large: "bridge/kenney/grass_large.glb",
  kenney_canoe: "bridge/kenney/canoe.glb",
} as const;

export type CC0ModelKey = keyof typeof CC0_MODELS;

/** Builds a glbs map ready to pass into `preloadAssetPack({ glbs: pickCC0Models([...]) })`. */
export function pickCC0Models(keys: readonly CC0ModelKey[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const k of keys) out[k] = CC0_MODELS[k];
  return out;
}

/** Preloads a subset of CC0 glTF/GLB templates directly (cached globally). */
export async function preloadCC0Models(keys: readonly CC0ModelKey[]): Promise<Record<string, THREE.Group>> {
  const entries = await Promise.all(keys.map(async (k) => [k, await loadGLB(CC0_MODELS[k])] as const));
  return Object.fromEntries(entries);
}

export interface PlaceCC0Opts {
  pos?: [number, number, number];
  rotY?: number;
  rotX?: number;
  rotZ?: number;
  /** Target real-world height in meters (overrides raw scale when provided). */
  targetHeight?: number;
  /** Direct uniform scale multiplier (used when targetHeight is omitted). */
  scale?: number;
  /** Optional subtle color tint multiplied onto PBR meshes so repeated props look varied. */
  tintHex?: string;
  /** Snap bounding-box minimum Y cleanly onto `pos[1]` (default true). */
  snapToFloor?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
  noInk?: boolean;
}

/**
 * Clones a preloaded CC0 glTF/GLB template, auto-normalizes real-world height, snaps its
 * bounding box cleanly onto the floor/surface, enables shadows, and applies subtle anti-repetition tinting.
 */
export function placeCC0Model(template: THREE.Object3D | undefined, opts: PlaceCC0Opts = {}): THREE.Group {
  const wrapper = new THREE.Group();
  if (!template) return wrapper;
  const {
    pos = [0, 0, 0],
    rotY = 0,
    rotX = 0,
    rotZ = 0,
    targetHeight,
    scale = 1,
    tintHex,
    snapToFloor = true,
    castShadow = true,
    receiveShadow = true,
    noInk = false,
  } = opts;

  const clone = template.clone(true);
  const tint = tintHex ? new THREE.Color(tintHex) : null;

  clone.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    if (noInk) m.layers.set(NOINK);
    if (tint && m.material) {
      const cloneMat = (mat: THREE.Material) => {
        const cm = mat.clone() as THREE.MeshStandardMaterial;
        if (cm.color) cm.color.multiply(tint);
        return cm;
      };
      m.material = Array.isArray(m.material) ? m.material.map(cloneMat) : cloneMat(m.material);
    }
  });

  // Measure native bounds before scaling so targetHeight & floor snap are exact
  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const s = targetHeight && size.y > 0.001 ? targetHeight / size.y : scale;
  clone.scale.setScalar(s);
  if (snapToFloor && isFinite(box.min.y)) {
    clone.position.set(-center.x * s, -box.min.y * s, -center.z * s);
  }

  wrapper.add(clone);
  wrapper.position.set(pos[0], pos[1], pos[2]);
  wrapper.rotation.set(rotX, rotY, rotZ);
  return wrapper;
}
