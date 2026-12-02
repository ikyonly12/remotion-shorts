// Universal L1 Prop Placement Contract & Surface Anchor / Clearance Validator.
// Prevents floating/clipping props (water clipping, railing/fence intersection, invisible white signage, sub-head prop scale).
import * as THREE from "three";
import { Cam, V3 } from "./camera";

export type SurfaceKind = "ground" | "deck" | "interior_floor" | "terrace" | "water";

export interface SurfaceZone {
  id: string;
  kind: SurfaceKind;
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  topY: number;
}

export interface PlacedPropSpec {
  id: string;
  role: "hero" | "ambient" | "blocker";
  kind: string;
  x: number;
  y?: number;
  z: number;
  radius: number;
  height?: number;
  explicitColor?: string;
  onWater?: boolean;
  /** Optional relative scale vs canonical character head width (`1.0 = headWidth`). */
  scaleVsHead?: number;
  visibilityPriority?: number;
  criticalPoints?: V3[];
}

export interface ContractResult {
  snapped: Array<PlacedPropSpec & { snappedY: number; surfaceId: string | null }>;
  violations: string[];
}

/** Real-world hazard exclusion lane (e.g. active rail track / vehicle carriageway) enforcing structural setbacks. */
export interface HazardCorridor {
  id: string;
  axis: "x" | "z";
  centerCoord: number;
  /** Core track / roadway half-width where pedestrians/props cannot stand. */
  halfWidth: number;
  /** Minimum extra distance (m) inhabited structures/houses/stalls must clear outside `halfWidth`. */
  structureSetback?: number;
  blockedStructureKinds?: string[];
}

const UNSAFE_BRIGHT_HEX = new Set(["#ffffff", "#fff", "#f6f0dc", "#fefefe"]);

/** Finds supporting surface at (x, z), prioritizing solid decks/floors over surrounding ground or water. */
export function resolveSurfaceAt(
  surfaces: SurfaceZone[],
  x: number,
  z: number,
  onWater = false,
): SurfaceZone | null {
  const inside = surfaces.filter((s) => x >= s.xMin && x <= s.xMax && z >= s.zMin && z <= s.zMax);
  if (!inside.length) return null;
  if (onWater) {
    return inside.find((s) => s.kind === "water") ?? inside[0];
  }
  const priority: SurfaceKind[] = ["deck", "terrace", "interior_floor", "ground"];
  for (const k of priority) {
    const match = inside.find((s) => s.kind === k);
    if (match) return match;
  }
  return inside[0];
}

/** Clamps X strictly inside a solid deck/terrace footprint so posts/stalls never overhang into water or void. */
export function snapOnSurface(
  surface: SurfaceZone,
  desiredX: number,
  z: number,
  propRadius: number,
  edgeMargin = 0.08,
): { x: number; y: number; z: number } {
  const minX = surface.xMin + propRadius + edgeMargin;
  const maxX = surface.xMax - propRadius - edgeMargin;
  const clampedX = minX <= maxX ? Math.max(minX, Math.min(maxX, desiredX)) : (surface.xMin + surface.xMax) * 0.5;
  const minZ = surface.zMin + propRadius + edgeMargin;
  const maxZ = surface.zMax - propRadius - edgeMargin;
  const clampedZ = minZ <= maxZ ? Math.max(minZ, Math.min(maxZ, z)) : (surface.zMin + surface.zMax) * 0.5;
  return { x: clampedX, y: surface.topY, z: clampedZ };
}

/** Projects a 3D world point to NDC [-1..1] given a perspective camera spec. */
export function projectNdc(pt: V3, cam: Cam, aspect = 9 / 16): { x: number; y: number; inFront: boolean } {
  const cPos = new THREE.Vector3(...cam.pos);
  const tgt = new THREE.Vector3(...cam.look);
  const fwd = tgt.clone().sub(cPos).normalize();
  const right = new THREE.Vector3().crossVectors(fwd, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, fwd).normalize();
  const rel = new THREE.Vector3(...pt).sub(cPos);
  const z = rel.dot(fwd);
  if (z <= 0.2) return { x: 99, y: 99, inFront: false };
  const tanHalf = Math.tan(((cam.fov * 0.5) * Math.PI) / 180);
  const nx = rel.dot(right) / (z * tanHalf * aspect);
  const ny = rel.dot(up) / (z * tanHalf);
  return { x: nx, y: ny, inFront: true };
}

/** Checks whether a 3D target lies within the camera's active viewport frustum. */
export function isPointInCameraFrustum(pt: V3, cam: Cam, aspect = 9 / 16, maxAbsNdc = 0.96): boolean {
  const p = projectNdc(pt, cam, aspect);
  return p.inFront && Math.abs(p.x) <= maxAbsNdc && Math.abs(p.y) <= maxAbsNdc;
}

/**
 * Audits & snaps props against 5 Prop Placement Contract rules:
 * 1) Explicit non-default-white color check
 * 2) Surface containment & exact surface Y anchoring (prevents water/railing clipping)
 * 3) World-space clearance + active camera silhouette horizontal separation
 * 4) Canonical prop scale ratio validation (e.g. handheld umbrella >= 1.9x head)
 * 5) Critical visibility point extraction for anti-occlusion camera routing
 */
export function validateAndSnapProps(
  surfaces: SurfaceZone[],
  props: PlacedPropSpec[],
  opts: { minClearance?: number; camSpec?: Cam; silhouetteMarginNdc?: number; hazardCorridors?: HazardCorridor[] } = {},
): ContractResult {
  const { minClearance = 0.22, camSpec, silhouetteMarginNdc = 0.08, hazardCorridors = [] } = opts;
  const violations: string[] = [];
  const snapped: Array<PlacedPropSpec & { snappedY: number; surfaceId: string | null }> = [];
  const defaultStructureKinds = new Set([
    "structure", "house", "shop", "stall", "warung", "building", "kiosk", "booth", "pos_ronda", "cart", "pole",
  ]);

  for (const p of props) {
    // 1. Color explicit check
    if (!p.explicitColor || UNSAFE_BRIGHT_HEX.has(p.explicitColor.trim().toLowerCase())) {
      violations.push(`[COLOR] '${p.id}' (${p.kind}) missing explicit damped color (got '${p.explicitColor ?? "undefined"}')`);
    }

    // 2. Surface resolution & footprint containment check
    const surf = resolveSurfaceAt(surfaces, p.x, p.z, Boolean(p.onWater));
    if (!surf) {
      violations.push(`[SURFACE] '${p.id}' at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) has no matching surface zone`);
    } else if (!p.onWater && surf.kind === "water") {
      violations.push(`[WATER_CLIP] Land prop '${p.id}' at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) sits over water zone '${surf.id}'`);
    } else if (!p.onWater && (surf.kind === "deck" || surf.kind === "terrace")) {
      // Ensure footprint radius does not spill outside elevated deck/terrace edge
      if (p.x - p.radius < surf.xMin - 0.02 || p.x + p.radius > surf.xMax + 0.02) {
        violations.push(
          `[DECK_OVERHANG] '${p.id}' (x=${p.x.toFixed(2)}, r=${p.radius.toFixed(2)}) overhangs ${surf.id} [${surf.xMin}..${surf.xMax}]`,
        );
      }
    }

    // 2b. Real-world corridor setback logic (e.g., inhabited buildings/warungs never standing inside active roads or rails)
    for (const hc of hazardCorridors) {
      const coord = hc.axis === "x" ? p.x : p.z;
      const distFromAxis = Math.abs(coord - hc.centerCoord);
      const isRoadCorridor = /road|street|alley|jalan|lane|highway|carriageway/i.test(hc.id);
      const kindBlocked = new Set(hc.blockedStructureKinds ?? defaultStructureKinds);
      if (kindBlocked.has(p.kind)) {
        const reqSetback = hc.halfWidth + (hc.structureSetback ?? (isRoadCorridor ? 0.45 : 3.2));
        if (distFromAxis - p.radius < reqSetback) {
          const tag = isRoadCorridor ? "[ROAD_RIGHT_OF_WAY]" : "[REAL_WORLD_LOGIC]";
          violations.push(
            `${tag} Structure '${p.id}' (${p.kind}) intrudes into '${hc.id}' (${(distFromAxis - p.radius).toFixed(2)}m < required ${reqSetback.toFixed(2)}m clearance from center)`,
          );
        }
      } else if (p.kind !== "barrier" && p.kind !== "sign" && p.kind !== "vehicle" && distFromAxis < hc.halfWidth + p.radius * 0.5) {
        violations.push(
          `[HAZARD_ZONE] Prop '${p.id}' (${p.kind}) stands inside active corridor '${hc.id}' (dist=${distFromAxis.toFixed(2)}m < ${hc.halfWidth.toFixed(2)}m)`,
        );
      }
    }

    // 4. Canonical prop scale check
    if (p.kind === "umbrella" && (p.scaleVsHead ?? 0) < 1.9) {
      violations.push(`[SCALE] Umbrella '${p.id}' ratio=${p.scaleVsHead ?? 0} (< 1.9x canonical head width)`);
    }

    snapped.push({
      ...p,
      snappedY: p.y ?? surf?.topY ?? 0,
      surfaceId: surf?.id ?? null,
    });
  }

  // 3. Pairwise world-space XZ clearance + camera silhouette anti-welding check
  for (let i = 0; i < snapped.length; i++) {
    for (let j = i + 1; j < snapped.length; j++) {
      const a = snapped[i];
      const b = snapped[j];
      const distXZ = Math.hypot(a.x - b.x, a.z - b.z);
      const reqDist = a.radius + b.radius + minClearance;
      if (distXZ < reqDist) {
        violations.push(
          `[CLEARANCE] '${a.id}' and '${b.id}' overlap in XZ (dist=${distXZ.toFixed(2)}m < required ${reqDist.toFixed(2)}m)`,
        );
      }
      if (camSpec && a.role === "hero" && b.role === "hero") {
        const pa = projectNdc([a.x, a.snappedY + (a.height ?? 1.2) * 0.65, a.z], camSpec);
        const pb = projectNdc([b.x, b.snappedY + (b.height ?? 1.2) * 0.65, b.z], camSpec);
        if (pa.inFront && pb.inFront && Math.abs(pa.x) < 0.95 && Math.abs(pb.x) < 0.95) {
          const ndcDx = Math.abs(pa.x - pb.x);
          if (ndcDx < silhouetteMarginNdc) {
            violations.push(
              `[SILHOUETTE] Hero props '${a.id}' & '${b.id}' visually merge in active camera (ndcDx=${ndcDx.toFixed(3)} < ${silhouetteMarginNdc})`,
            );
          }
        }
      }
    }
  }

  return { snapped, violations };
}

/** Collects visibility target coordinates from all placed hero props for `resolveCameraOcclusion`. */
export function extractHeroVisibilityTargets(props: PlacedPropSpec[]): V3[] {
  const out: V3[] = [];
  for (const p of props) {
    if (p.role !== "hero") continue;
    if (p.criticalPoints?.length) {
      out.push(...p.criticalPoints);
    } else {
      out.push([p.x, (p.y ?? 0) + (p.height ?? 1.2) * 0.65, p.z]);
    }
  }
  return out;
}
