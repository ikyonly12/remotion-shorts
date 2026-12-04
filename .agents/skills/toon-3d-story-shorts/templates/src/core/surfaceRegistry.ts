// Surface registry (Stage 1: S2+S3+S6 — world-building audit fix, L061–L069).
//
// The audit (2026-12-04) proved the core had NO way to answer "what is under
// (x, z)?": water was mesh-only, never data. `createVillageStreet` returned
// `{ group, setNightLamps, zoning }` with no surface information, so props
// were placed by blind coordinates — stools in the gutter, benches over a
// void, plants growing out of water — and `[WATER_CLIP]` could never fire
// (zero `kind: "water"` zones in the whole repo).
//
// This module is the single source of truth for surfaces:
// - Every builder that creates a walkable / wet / empty area MUST register a
//   `SurfaceZone` here (via `createSurfaceRegistry()` + `register()`).
// - Every placement function MUST resolve its (x, z) through the registry
//   (`checkPlacement`) and REJECT (throw) water / void / unregistered ground.
//   Reject is the chosen behaviour (not silent shifting): a builder error
//   must fail preflight loudly, never be quietly papered over.
// - `raycastGroundY` is the optional second layer: a real downward THREE
//   raycast against a live scene root, for builders that have meshes in hand.
import * as THREE from "three";
import { SurfaceZone, resolveSurfaceAt } from "./propContract";

export type { SurfaceZone } from "./propContract";

/** A placement that passed the registry check: the zone it stands on. */
export interface PlacementCheck {
  zone: SurfaceZone;
}

export interface SurfaceRegistry {
  /** All zones registered so far, in registration order. */
  zones: SurfaceZone[];
  /** Register one zone. Throws on a duplicate id (two builders claiming the same patch of ground is a bug). */
  register(zone: SurfaceZone): SurfaceZone;
  /** Same lookup as `resolveSurfaceAt`, against this registry's zones. */
  resolve(x: number, z: number, onWater?: boolean): SurfaceZone | null;
  /**
   * Ground-check for one placement. Returns the supporting zone, or THROWS:
   * - `[NO_SURFACE]` — nothing registered under (x, z) (a void: no mesh at all).
   * - `[WATER_CLIP]` — a land prop over a `water` zone.
   * - `[VOID_SURFACE]` — a prop over a `void` zone (known hole, e.g. an open stairwell).
   * Pass `onWater: true` ONLY for objects that genuinely belong in/on water.
   */
  checkPlacement(opts: { id: string; x: number; z: number; onWater?: boolean }): SurfaceZone;
  /** True when (x, z) resolves to a solid, standable surface (not water/void/nothing). */
  hasGroundAt(x: number, z: number): boolean;
}

export function createSurfaceRegistry(): SurfaceRegistry {
  const zones: SurfaceZone[] = [];
  const registry: SurfaceRegistry = {
    zones,
    register(zone: SurfaceZone): SurfaceZone {
      if (zones.some((z) => z.id === zone.id)) {
        throw new Error(`[SURFACE_REGISTRY] Duplicate SurfaceZone id '${zone.id}' — two builders registered the same patch of ground`);
      }
      zones.push(zone);
      return zone;
    },
    resolve(x: number, z: number, onWater = false): SurfaceZone | null {
      return resolveSurfaceAt(zones, x, z, onWater);
    },
    checkPlacement(opts: { id: string; x: number; z: number; onWater?: boolean }): SurfaceZone {
      const { id, x, z, onWater = false } = opts;
      const zone = resolveSurfaceAt(zones, x, z, onWater);
      if (!zone) {
        throw new Error(
          `[NO_SURFACE] Prop '${id}' at (${x.toFixed(2)}, ${z.toFixed(2)}) has no registered surface beneath it — ` +
            `the ground there is a void (no mesh). Register the ground/road/deck it stands on, or move the prop onto a registered surface.`,
        );
      }
      if (!onWater && zone.kind === "water") {
        throw new Error(
          `[WATER_CLIP] Land prop '${id}' at (${x.toFixed(2)}, ${z.toFixed(2)}) sits over water zone '${zone.id}' — ` +
            `move it onto solid ground (a stool/bench/plant in the gutter is a defect, not dressing).`,
        );
      }
      if (!onWater && zone.kind === "void") {
        throw new Error(
          `[VOID_SURFACE] Prop '${id}' at (${x.toFixed(2)}, ${z.toFixed(2)}) sits over void zone '${zone.id}' — ` +
            `there is no floor there. Move it onto a registered solid surface.`,
        );
      }
      return zone;
    },
    hasGroundAt(x: number, z: number): boolean {
      const zone = resolveSurfaceAt(zones, x, z, false);
      return zone !== null && zone.kind !== "water" && zone.kind !== "void";
    },
  };
  return registry;
}

/**
 * Downward ground raycast (S3c): the real-geometry second layer under the
 * registry lookup. Casts a ray straight down from (x, fromY, z) against the
 * given objects and returns the Y of the highest hit, or null when nothing
 * is underneath. Use it when the builder holds the live scene (e.g. to
 * verify a prop actually has a mesh under it, not just a registered zone).
 * `fromY` must be above every candidate surface (default 50 m).
 */
export function raycastGroundY(objects: THREE.Object3D[], x: number, z: number, fromY = 50): number | null {
  const ray = new THREE.Raycaster();
  ray.set(new THREE.Vector3(x, fromY, z), new THREE.Vector3(0, -1, 0));
  ray.far = fromY + 100;
  const hits = ray.intersectObjects(objects, true);
  if (!hits.length) return null;
  return hits[0].point.y;
}

/** 2D (XZ) rectangle overlap area of two zones, in m² (0 when they do not overlap). */
export function zonesOverlapArea(a: SurfaceZone, b: SurfaceZone): number {
  const ox = Math.min(a.xMax, b.xMax) - Math.max(a.xMin, b.xMin);
  const oz = Math.min(a.zMax, b.zMax) - Math.max(a.zMin, b.zMin);
  if (ox <= 0.01 || oz <= 0.01) return 0;
  return ox * oz;
}

export interface GroundWaterOverlap {
  ground: SurfaceZone;
  water: SurfaceZone;
  /** Overlap area in m². */
  overlapArea: number;
}

/**
 * Builds a registry from an existing zone list — the episode pattern for
 * reusing a street's surfaces: `registryFromZones(street.surfaces)`, then
 * pass the registry to `placeCC0Model` / `createInstancedGLBCluster` so
 * every episode placement is ground-checked against the real street.
 */
export function registryFromZones(zones: SurfaceZone[]): SurfaceRegistry {
  const registry = createSurfaceRegistry();
  for (const z of zones) registry.register(z);
  return registry;
}

/**
 * Finds every `ground` zone that swallows a `water` zone (S3d). A ground
 * blanket such as `street_floor` 50×60 m makes `[WATER_CLIP]` un-fireable:
 * `resolveSurfaceAt` prefers `ground` over `water`, so a prop standing in
 * the gutter resolves to "ground" and passes. Any overlap > 0.01 m² is a
 * defect — split the ground around the water instead of blanketing it.
 */
export function findGroundWaterOverlaps(zones: SurfaceZone[]): GroundWaterOverlap[] {
  const out: GroundWaterOverlap[] = [];
  for (const g of zones) {
    if (g.kind !== "ground") continue;
    for (const w of zones) {
      if (w.kind !== "water") continue;
      const overlapArea = zonesOverlapArea(g, w);
      if (overlapArea > 0.01) out.push({ ground: g, water: w, overlapArea });
    }
  }
  return out;
}
