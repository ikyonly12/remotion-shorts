// AUTO-GENERATED & MAINTAINED BY `scripts/fetch_cc0_assets.py --register-ts` (v3.1.0).
// Unified CC0 Blender-Grade GLTF/GLB & Decal Asset Registry + Auto-Grounded Placement Engine.
// Total Registered Poly Haven Models: 69 | AmbientCG Decals: 6.
import * as THREE from "three";
import { loadGLB } from "./assets";
import { NOINK } from "./ink";
import { SurfaceRegistry } from "./surfaceRegistry";
import { checkPlantPlacement, isPottedPlant } from "./plantSpecies";

export const CC0_MODELS = {
  // Poly Haven CC0 Blender-scanned / sculpted 1K glTF props, structures, appliances & tropical foliage
  barrel_01: "models/polyhaven/Barrel_01/Barrel_01_1k.gltf",
  cashregister_01: "models/polyhaven/CashRegister_01/CashRegister_01_1k.gltf",
  classicnightstand_01: "models/polyhaven/ClassicNightstand_01/ClassicNightstand_01_1k.gltf",
  coffeecart_01: "models/polyhaven/CoffeeCart_01/CoffeeCart_01_1k.gltf",
  coffeetable_01: "models/polyhaven/CoffeeTable_01/CoffeeTable_01_1k.gltf",
  drill_01: "models/polyhaven/Drill_01/Drill_01_1k.gltf",
  lantern_01: "models/polyhaven/Lantern_01/Lantern_01_1k.gltf",
  megaphone_01: "models/polyhaven/Megaphone_01/Megaphone_01_1k.gltf",
  schoolchair_01: "models/polyhaven/SchoolChair_01/SchoolChair_01_1k.gltf",
  schooldesk_01: "models/polyhaven/SchoolDesk_01/SchoolDesk_01_1k.gltf",
  sofa_01: "models/polyhaven/Sofa_01/Sofa_01_1k.gltf",
  television_01: "models/polyhaven/Television_01/Television_01_1k.gltf",
  wetfloorsign_01: "models/polyhaven/WetFloorSign_01/WetFloorSign_01_1k.gltf",
  woodenchair_01: "models/polyhaven/WoodenChair_01/WoodenChair_01_1k.gltf",
  woodentable_01: "models/polyhaven/WoodenTable_01/WoodenTable_01_1k.gltf",
  woodentable_02: "models/polyhaven/WoodenTable_02/WoodenTable_02_1k.gltf",
  adjustable_wrench: "models/polyhaven/adjustable_wrench/adjustable_wrench_1k.gltf",
  alarm_clock_01: "models/polyhaven/alarm_clock_01/alarm_clock_01_1k.gltf",
  anthurium_botany_01: "models/polyhaven/anthurium_botany_01/anthurium_botany_01_1k.gltf",
  bananas: "models/polyhaven/bananas/bananas_1k.gltf",
  boombox: "models/polyhaven/boombox/boombox_1k.gltf",
  boulder_01: "models/polyhaven/boulder_01/boulder_01_1k.gltf",
  brass_diya_lantern: "models/polyhaven/brass_diya_lantern/brass_diya_lantern_1k.gltf",
  brass_pot_01: "models/polyhaven/brass_pot_01/brass_pot_01_1k.gltf",
  caged_hanging_light: "models/polyhaven/caged_hanging_light/caged_hanging_light_1k.gltf",
  calathea_orbifolia_01: "models/polyhaven/calathea_orbifolia_01/calathea_orbifolia_01_1k.gltf",
  cardboard_box_01: "models/polyhaven/cardboard_box_01/cardboard_box_01_1k.gltf",
  ceiling_fan: "models/polyhaven/ceiling_fan/ceiling_fan_1k.gltf",
  cement_bag: "models/polyhaven/cement_bag/cement_bag_1k.gltf",
  ceramic_pot: "models/polyhaven/ceramic_pot/ceramic_pot_1k.gltf",
  coffee_table_round_01: "models/polyhaven/coffee_table_round_01/coffee_table_round_01_1k.gltf",
  concrete_road_barrier: "models/polyhaven/concrete_road_barrier/concrete_road_barrier_1k.gltf",
  covered_car: "models/polyhaven/covered_car/covered_car_1k.gltf",
  cross_pein_hammer: "models/polyhaven/cross_pein_hammer/cross_pein_hammer_1k.gltf",
  electric_stove: "models/polyhaven/electric_stove/electric_stove_1k.gltf",
  exterior_aircon_unit: "models/polyhaven/exterior_aircon_unit/exterior_aircon_unit_1k.gltf",
  fern_02: "models/polyhaven/fern_02/fern_02_1k.gltf",
  flood_lights: "models/polyhaven/flood_lights/flood_lights_1k.gltf",
  gothic_coffee_table: "models/polyhaven/gothic_coffee_table/gothic_coffee_table_1k.gltf",
  grass_bermuda_01: "models/polyhaven/grass_bermuda_01/grass_bermuda_01_1k.gltf",
  industrial_caged_sconce: "models/polyhaven/industrial_caged_sconce/industrial_caged_sconce_1k.gltf",
  industrial_wall_sconce: "models/polyhaven/industrial_wall_sconce/industrial_wall_sconce_1k.gltf",
  large_iron_gate: "models/polyhaven/large_iron_gate/large_iron_gate_1k.gltf",
  metal_trash_can: "models/polyhaven/metal_trash_can/metal_trash_can_1k.gltf",
  modular_chainlink_fence: "models/polyhaven/modular_chainlink_fence/modular_chainlink_fence_1k.gltf",
  modular_electricity_poles: "models/polyhaven/modular_electricity_poles/modular_electricity_poles_1k.gltf",
  modular_metal_gutter: "models/polyhaven/modular_metal_gutter/modular_metal_gutter_1k.gltf",
  modular_pipes_plastic_01: "models/polyhaven/modular_pipes_plastic_01/modular_pipes_plastic_01_1k.gltf",
  modular_street_seating: "models/polyhaven/modular_street_seating/modular_street_seating_1k.gltf",
  modular_wooden_pier: "models/polyhaven/modular_wooden_pier/modular_wooden_pier_1k.gltf",
  moss_01: "models/polyhaven/moss_01/moss_01_1k.gltf",
  mounted_fluorescent_lights: "models/polyhaven/mounted_fluorescent_lights/mounted_fluorescent_lights_1k.gltf",
  old_tyre: "models/polyhaven/old_tyre/old_tyre_1k.gltf",
  portable_generator: "models/polyhaven/portable_generator/portable_generator_1k.gltf",
  rollershutter_door: "models/polyhaven/rollershutter_door/rollershutter_door_1k.gltf",
  rollershutter_window_01: "models/polyhaven/rollershutter_window_01/rollershutter_window_01_1k.gltf",
  security_camera_01: "models/polyhaven/security_camera_01/security_camera_01_1k.gltf",
  security_light: "models/polyhaven/security_light/security_light_1k.gltf",
  shrub_01: "models/polyhaven/shrub_01/shrub_01_1k.gltf",
  street_lamp_01: "models/polyhaven/street_lamp_01/street_lamp_01_1k.gltf",
  street_lamp_02: "models/polyhaven/street_lamp_02/street_lamp_02_1k.gltf",
  street_rat: "models/polyhaven/street_rat/street_rat_1k.gltf",
  utility_box_01: "models/polyhaven/utility_box_01/utility_box_01_1k.gltf",
  vintage_electric_kettle: "models/polyhaven/vintage_electric_kettle/vintage_electric_kettle_1k.gltf",
  water_manhole_cover: "models/polyhaven/water_manhole_cover/water_manhole_cover_1k.gltf",
  wooden_bucket_01: "models/polyhaven/wooden_bucket_01/wooden_bucket_01_1k.gltf",
  wooden_cutting_board: "models/polyhaven/wooden_cutting_board/wooden_cutting_board_1k.gltf",
  wooden_lantern_01: "models/polyhaven/wooden_lantern_01/wooden_lantern_01_1k.gltf",
  wooden_stool_01: "models/polyhaven/wooden_stool_01/wooden_stool_01_1k.gltf",
  // Kenney CC0 lightweight far-background foliage & props
  kenney_tree_detailed: "bridge/kenney/tree_detailed.glb",
  kenney_tree_oak: "bridge/kenney/tree_oak.glb",
  kenney_bush_detailed: "bridge/kenney/plant_bushDetailed.glb",
  kenney_grass_large: "bridge/kenney/grass_large.glb",
  kenney_canoe: "bridge/kenney/canoe.glb",
} as const;

export const CC0_DECALS: Record<string, { color: string; opacity?: string; normal?: string; roughness?: string }> = {
  leaking012a: {"color": "decals/Leaking012A/color.jpg", "normal": "decals/Leaking012A/normal.jpg", "roughness": "decals/Leaking012A/roughness.jpg"},
  leaking013a: {"color": "decals/Leaking013A/color.jpg", "normal": "decals/Leaking013A/normal.jpg", "roughness": "decals/Leaking013A/roughness.jpg"},
  leaking017b: {"color": "decals/Leaking017B/color.jpg", "normal": "decals/Leaking017B/normal.jpg", "roughness": "decals/Leaking017B/roughness.jpg"},
  leaking019c: {"color": "decals/Leaking019C/color.jpg", "normal": "decals/Leaking019C/normal.jpg", "roughness": "decals/Leaking019C/roughness.jpg"},
  manholecover011: {"color": "decals/ManholeCover011/color.jpg", "normal": "decals/ManholeCover011/normal.jpg", "opacity": "decals/ManholeCover011/opacity.jpg", "roughness": "decals/ManholeCover011/roughness.jpg"},
  roadlines022a: {"color": "decals/RoadLines022A/color.jpg", "normal": "decals/RoadLines022A/normal.jpg", "opacity": "decals/RoadLines022A/opacity.jpg", "roughness": "decals/RoadLines022A/roughness.jpg"},
};

export type CC0ModelKey = keyof typeof CC0_MODELS;
export type CC0DecalKey = keyof typeof CC0_DECALS;

/**
 * Cultural & Setting Coherence Tags (v3.2):
 * Prevents modern Western/cafe/highway assets (e.g. espresso `coffeecart_01`, `gothic_coffee_table`,
 * `roadlines022a` crosswalk strips) from silently leaking into traditional rural Indonesian village worlds!
 */
export const CC0_RESTRICTED_CULTURE_TAGS: Partial<Record<CC0ModelKey | CC0DecalKey, { style: string; avoidIn: string[]; suggestion: string }>> = {
  coffeecart_01: {
    style: "western_cafe",
    avoidIn: ["kampung_jawa_tradisional", "desa_lereng_gunung", "kampung_pesisir_panggung"],
    suggestion: "Use createJavaneseWarungSaung / wooden_table_01 / gerobak instead of European espresso coffee cart in rural kampung.",
  },
  gothic_coffee_table: {
    style: "western_classic",
    avoidIn: ["kampung_jawa_tradisional", "gang_padat_kota", "kampung_pesisir_panggung"],
    suggestion: "Use coffeetable_01 or woodentable_01 for authentic Indonesian interiors.",
  },
  roadlines022a: {
    style: "urban_crosswalk_marking",
    avoidIn: ["kampung_jawa_tradisional", "desa_lereng_gunung", "kampung_pesisir_panggung"],
    suggestion: "Rural kampung alleys do not have yellow striped highway/guiding-block markings; use leaking012a/leaking017b/manholecover011.",
  },
};

export function checkPropCulturalFit(keys: readonly string[], archetype: string): string[] {
  const warnings: string[] = [];
  for (const k of keys) {
    const rule = CC0_RESTRICTED_CULTURE_TAGS[k as CC0ModelKey | CC0DecalKey];
    if (rule && rule.avoidIn.includes(archetype)) {
      warnings.push(`[PROP_CULTURAL_FIT] Asset '${k}' (${rule.style}) clashes with '${archetype}'. ${rule.suggestion}`);
    }
  }
  return warnings;
}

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
  /**
   * Target real-world height in meters. REQUIRED unless `scale` is given
   * explicitly (root fix 2026-12-12, audit C5/C14): with neither, the raw
   * GLB scale used to leak through silently (a model authored in cm
   * becomes a 100x monster). Grep 2026-12-12: all 210 real call sites
   * already pass targetHeight, so this throw breaks no known caller.
   */
  targetHeight?: number;
  /** Direct uniform scale multiplier — explicit alternative to targetHeight. */
  scale?: number;
  /**
   * Deliberate headless/QA escape hatch: when true, a missing template
   * returns a correctly POSITIONED empty wrapper (with a zero-size
   * collider tagged `missing: true`) instead of throwing
   * [CC0_TEMPLATE_MISSING]. Default false — a missing template in a real
   * render is a preload bug and must fail loudly, never render an empty
   * wrapper at the origin. Headless gates should prefer stub templates
   * (see qa_scene_physics slug mode) over this flag.
   */
  allowMissingTemplate?: boolean;
  /** Optional subtle color tint multiplied onto PBR meshes so repeated props look varied. */
  tintHex?: string;
  /** Snap bounding-box minimum Y cleanly onto `pos[1]` (default true). */
  snapToFloor?: boolean;
  castShadow?: boolean;
  receiveShadow?: boolean;
  noInk?: boolean;
  /**
   * Surface registry to ground-check this placement against (Stage 1, S3b,
   * L063). When provided, the (x, z) is resolved through
   * `registry.checkPlacement` and the placement is REJECTED (throws
   * `[WATER_CLIP]` / `[VOID_SURFACE]` / `[NO_SURFACE]`) when the ground
   * under it is water, void, or unregistered. Reject — not silent shifting —
   * is the chosen behaviour: a builder error must fail preflight loudly.
   * Wall-mounted props (`snapToFloor: false`) skip the check: they hang on
   * a wall, they do not stand on the ground. Callers without a registry
   * keep the old behaviour (no check) — pass the street/world registry
   * whenever one exists.
   */
  surfaceRegistry?: SurfaceRegistry;
  /** Human-readable label for ground-check errors (default `cc0`). */
  label?: string;
  /** `true` when this object genuinely belongs in/on water (a boat, a buoy). Default false. */
  onWater?: boolean;
  /**
   * Plant species id for plant placements (Stage 4, S4b, L095 — see
   * `src/core/plantSpecies.ts`). When a `surfaceRegistry` is present,
   * the species is ALSO checked against the resolved surface and the
   * placement is REJECTED (throws `[PLANT_SPECIES]`) when the species
   * may not grow there — a land plant on water / road / deck / tile, or
   * a water plant on dry land. Omit for non-plants.
   */
  species?: string;
  /** True when this plant stands in a pot / planter (allows built surfaces for pottable species). Defaults to a `pot|planter` test on `label`. */
  potted?: boolean;
}

/**
 * Clones a preloaded CC0 glTF/GLB template, auto-normalizes real-world height, snaps its
 * bounding box cleanly onto the floor/surface, enables shadows, and applies subtle anti-repetition tinting.
 */
export function placeCC0Model(template: THREE.Object3D | undefined, opts: PlaceCC0Opts = {}): THREE.Group {
  const wrapper = new THREE.Group();
  const {
    pos = [0, 0, 0],
    rotY = 0,
    rotX = 0,
    rotZ = 0,
    targetHeight,
    scale,
    allowMissingTemplate = false,
    tintHex,
    snapToFloor = true,
    castShadow = true,
    receiveShadow = true,
    noInk = false,
    surfaceRegistry,
    label = "cc0",
    onWater = false,
    species,
    potted,
  } = opts;

  // S3b ground-check: the position is checked BEFORE any asset work — a bad
  // (x, z) is wrong whether or not the GLB template loaded. Wall-mounted
  // props (snapToFloor: false) stand on no ground and skip the check.
  if (surfaceRegistry && snapToFloor) {
    surfaceRegistry.checkPlacement({ id: label, x: pos[0], z: pos[2], onWater });
  }

  // S4b species check: a plant placement is ALSO checked against the
  // species table — the ground check alone cannot tell a land plant on a
  // plank deck from a potted one, or a water plant on dry soil from a
  // land plant. Throws `[PLANT_SPECIES]` (same reject-not-shift rule).
  if (surfaceRegistry && snapToFloor && species) {
    const zone = surfaceRegistry.resolve(pos[0], pos[2], onWater);
    const check = checkPlantPlacement(species, zone, {
      potted: potted ?? isPottedPlant(label, undefined),
    });
    if (!check.ok) {
      throw new Error(`[PLANT_SPECIES] Plant '${label}' (species '${species}') at (${pos[0].toFixed(2)}, ${pos[2].toFixed(2)}): ${check.reason}`);
    }
  }

  // Root fix 2026-12-12 (audit C5): a missing template used to return an
  // UNPOSITIONED empty wrapper at (0,0,0) — the prop silently vanished
  // (or haunted the origin) and no gate could tell. Fail loudly instead;
  // the label names the prop whose preload is missing.
  if (!template) {
    if (!allowMissingTemplate) {
      throw new Error(
        `[CC0_TEMPLATE_MISSING] placeCC0Model('${label}') at (${pos[0].toFixed(2)}, ${pos[1].toFixed(2)}, ${pos[2].toFixed(2)}): template is undefined — preload the GLB (preloadAssetPack glbs / pickCC0Models) or guard the call. Pass allowMissingTemplate: true ONLY for deliberate headless QA.`,
      );
    }
    wrapper.position.set(pos[0], pos[1], pos[2]);
    wrapper.rotation.set(rotX, rotY, rotZ);
    wrapper.userData.collider = { role: "cc0", width: 0, height: 0, depth: 0, missing: true };
    return wrapper;
  }
  if (targetHeight === undefined && scale === undefined) {
    throw new Error(
      `[CC0_TARGET_HEIGHT_MISSING] placeCC0Model('${label}'): pass targetHeight (meters) or an explicit scale — raw GLB scale is never used silently.`,
    );
  }
  if ((targetHeight !== undefined && !(targetHeight > 0)) || (scale !== undefined && !(scale > 0))) {
    throw new Error(
      `[CC0_BAD_SIZE] placeCC0Model('${label}'): targetHeight/scale must be > 0 (got targetHeight=${targetHeight}, scale=${scale}).`,
    );
  }

  const clone = template.clone(true);
  const tint = tintHex ? new THREE.Color(tintHex) : null;

  clone.traverse((obj) => {
    const m = obj as THREE.Mesh;
    if (!m.isMesh) return;
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    if (noInk) m.layers.set(NOINK);
    if (m.material) {
      const fixMat = (mat: THREE.Material) => {
        const std = mat as THREE.MeshPhysicalMaterial;
        const hasTransmission = typeof std.transmission === "number" && std.transmission > 0.2;
        if (!tint && !hasTransmission) return mat;
        const cm = mat.clone() as THREE.MeshPhysicalMaterial;
        if (hasTransmission) {
          cm.transmission = 0;
          cm.transparent = true;
          cm.opacity = 0.24;
          cm.roughness = 0.1;
          cm.depthWrite = false;
        }
        if (tint && cm.color) cm.color.multiply(tint);
        return cm;
      };
      m.material = Array.isArray(m.material) ? m.material.map(fixMat) : fixMat(m.material);
    }
  });

  clone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(clone);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);

  const s = targetHeight !== undefined && size.y > 0.001 ? targetHeight / size.y : (scale ?? 1);
  clone.scale.setScalar(s);
  if (snapToFloor && isFinite(box.min.y)) {
    clone.position.set(-center.x * s, -box.min.y * s, -center.z * s);
  }

  wrapper.add(clone);
  wrapper.position.set(pos[0], pos[1], pos[2]);
  wrapper.rotation.set(rotX, rotY, rotZ);
  // Collider AABB must account for rotY (audit C5): a 90-degree turn
  // swaps width/depth; at 45 degrees the footprint grows to the diagonal
  // projection. (rotX/rotZ tilts are not folded in — height stays the
  // unrotated scaled height, as before.)
  const cosY = Math.abs(Math.cos(rotY));
  const sinY = Math.abs(Math.sin(rotY));
  wrapper.userData.collider = {
    role: "cc0",
    width: (size.x * cosY + size.z * sinY) * s,
    height: size.y * s,
    depth: (size.x * sinY + size.z * cosY) * s,
  };
  return wrapper;
}
