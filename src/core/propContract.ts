// Universal L1 Prop Placement Contract & Surface Anchor / Clearance Validator.
// Prevents floating/clipping props (water clipping, railing/fence intersection, invisible white signage, sub-head prop scale).
import * as THREE from "three";
import { Cam, V3 } from "./camera";

export type SurfaceKind = "ground" | "deck" | "interior_floor" | "terrace" | "water" | "road" | "void";
// `road`: drivable carriageway (a solid surface, but NOT a place to stand a
// warung/stall — see HazardCorridor). `void`: a KNOWN hole with no floor
// (open stairwell, un-floored strip behind a gutter) — nothing may be
// placed on it. Both were missing, so the registry could not tell a road
// from dirt or a hole from ground (Stage 1, S3a).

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
  /**
   * Support relation (S6b, L066): how this prop is physically carried.
   * - `"on-top-of"`: stands ON another prop (glass on a table, bottle on a
   *   bench) — its (x, z) must sit inside the target's footprint and its y
   *   must sit on the target's top.
   * - `"inside"`: contained by another prop (fruit in a basket, clothes in
   *   a cupboard) — its centre must sit inside the target's footprint.
   * - `"attached-to"`: fixed to another prop (sign nailed to a wall, lamp
   *   hung under a roof) — its centre must sit within the target's radius
   *   plus a small margin.
   * A prop WITH a support relation is exempt from pairwise `[CLEARANCE]`
   * against its support target — that exemption is exactly what the old
   * contract lacked, and why episode builders used to leave on-top props
   * undeclared ("validateAndSnapProps has no on-top concept", jamu
   * breakdown.ts:96-100). Declare the relation; do not omit the prop.
   */
  support?: { relation: "on-top-of" | "inside" | "attached-to"; targetId: string };
  /**
   * Stage 5 (S10a) — MACRO flag: this prop is a MAGNIFIED model built
   * for a close-up (`macroInsertShot`), not a real-world object at this
   * size. A macro prop MUST have a `support` relation (in a hand, on a
   * table/stool/dock — never freestanding in the road) and MUST be shot
   * only by a macro close-up: a 1.5 m phone standing in the middle of
   * the gang reads as a monument, not a phone (audit G2). The scale gate
   * (`qa_scale.mjs`) fails a macro prop in the road corridor
   * (`[MACRO_MONUMENT]`) and a known macro rig that was never declared
   * macro (`[MACRO_UNDECLARED]`).
   */
  macro?: boolean;
  /**
   * Real measured footprint of the placed object, in metres (S6d, L068).
   * Take it from the object's real collider, e.g.
   * `placeCC0Model(...).userData.collider` (`{ width, depth }`). The
   * validator rejects a declared `radius` far below the real half-extent —
   * the twin table was declared `radius: 0.14` while its real footprint is
   * ~1.0 m wide, which let it "pass" clearance checks while its legs stood
   * in the gutter. Omit only when no real object exists yet (the check is
   * skipped, not faked).
   */
  actualFootprint?: { width: number; depth: number };
  visibilityPriority?: number;
  criticalPoints?: V3[];
  /**
   * P2 declarative visibility window (qa_prop_gated.mjs schema, single
   * source of truth — the runtime `.visible` assignment in world.ts
   * update() MUST equal this set over 1..N, else [PROP_VISIBLE_WRONG_SHOT]):
   * - `number[]` — visible exactly in those shots, e.g. [8, 9, 10, 29]
   * - `"always"` — set piece, visible whenever its scene is active
   * - `">=N"` / `"<=N"` — from / until shot N (inclusive)
   * - `"N..M"` — inclusive range, e.g. "8..24"
   * PHYSICAL window (when the prop EXISTS on screen) — NOT the shots
   * where it must be READ (those live in STORY_BEATS.requiredInFrameProps).
   */
  shots?: number[] | "always" | `>=${number}` | `<=${number}` | `${number}..${number}`;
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
  const priority: SurfaceKind[] = ["deck", "terrace", "interior_floor", "road", "ground"];
  for (const k of priority) {
    const match = inside.find((s) => s.kind === k);
    if (match) return match;
  }
  // Fallback: the only zone(s) here are water/void — return the first so the
  // caller can report [WATER_CLIP] / [VOID_SURFACE] instead of [SURFACE].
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
 * Audits & snaps props against Prop Placement Contract rules:
 * 1) Explicit non-default-white color check
 * 2) Surface containment & exact surface Y anchoring (prevents water/railing clipping)
 * 2a) Support relations (`on-top-of` / `inside` / `attached-to`, S6b) — the
 *     carrier must exist, the prop must sit on/in it, and the pair is then
 *     exempt from pairwise CLEARANCE (a glass ON a table is not an overlap)
 * 2c) Radius honesty vs the real measured footprint (S6d) — fake-small
 *     radii (twin table 0.14 m for a ~1 m table) are rejected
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

    // 2a. Support relation (S6b): a prop that stands ON / IN / ATTACHED TO
    // another prop must name a real target, sit inside its footprint, and
    // (for on-top-of) rest on its top. Without this, on-top props were left
    // undeclared because pairwise CLEARANCE could never pass them.
    if (p.support) {
      const target = props.find((q) => q.id === p.support!.targetId);
      if (!target) {
        violations.push(`[SUPPORT_TARGET] '${p.id}' declares support '${p.support.relation}' on unknown target '${p.support.targetId}' — the carrying prop must be declared in the same location`);
      } else {
        const distXZ = Math.hypot(p.x - target.x, p.z - target.z);
        if (p.support.relation === "on-top-of") {
          if (distXZ > target.radius + p.radius) {
            violations.push(`[SUPPORT_ON_TOP] '${p.id}' claims to stand on '${target.id}' but its centre is ${distXZ.toFixed(2)}m away (target radius ${target.radius.toFixed(2)}m + own radius ${p.radius.toFixed(2)}m) — it would float beside the ${target.kind}, not on it`);
          }
          const targetTop = (target.y ?? 0) + (target.height ?? 0);
          if ((target.height ?? 0) > 0 && (p.y ?? 0) < targetTop - 0.2) {
            violations.push(`[SUPPORT_ON_TOP] '${p.id}' claims to stand on '${target.id}' (top y=${targetTop.toFixed(2)}m) but sits at y=${(p.y ?? 0).toFixed(2)}m — inside/below the carrier, not on it`);
          }
        } else if (p.support.relation === "inside") {
          if (distXZ > target.radius) {
            violations.push(`[SUPPORT_INSIDE] '${p.id}' claims to be inside '${target.id}' but its centre is ${distXZ.toFixed(2)}m from the carrier centre (radius ${target.radius.toFixed(2)}m) — it sticks out of the ${target.kind}`);
          }
        } else if (distXZ > target.radius + p.radius + 0.2) {
          violations.push(`[SUPPORT_ATTACHED] '${p.id}' claims to be attached to '${target.id}' but sits ${distXZ.toFixed(2)}m away (max ${(
            target.radius + p.radius + 0.2
          ).toFixed(2)}m) — it floats unattached`);
        }
      }
    }

    // 2c. Radius honesty (S6d): a declared radius far below the object's
    // REAL measured footprint is a fake radius that defeats CLEARANCE and
    // lets table legs stand in water. The twin table declared 0.14 m for a
    // ~1.0 m-wide table. Reject radius < half the real half-extent, or
    // radius > 3x the real half-extent (fake-big hides overlaps).
    if (p.actualFootprint) {
      const realHalf = Math.max(p.actualFootprint.width, p.actualFootprint.depth) / 2;
      if (realHalf > 0.01 && p.radius < realHalf * 0.5) {
        violations.push(
          `[RADIUS_FAKE] '${p.id}' declares radius=${p.radius.toFixed(2)}m but its real footprint is ${p.actualFootprint.width.toFixed(2)}x${p.actualFootprint.depth.toFixed(2)}m (half-extent ${realHalf.toFixed(2)}m) — declare the real radius, not a shrunk one`,
        );
      } else if (realHalf > 0.01 && p.radius > realHalf * 3) {
        violations.push(
          `[RADIUS_FAKE] '${p.id}' declares radius=${p.radius.toFixed(2)}m but its real footprint is only ${p.actualFootprint.width.toFixed(2)}x${p.actualFootprint.depth.toFixed(2)}m (half-extent ${realHalf.toFixed(2)}m) — an inflated radius swallows neighbours`,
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
  // A prop that is SUPPORTED by another (glass on a table) is exempt from
  // CLEARANCE against its carrier — the support check above already proves
  // it sits on the carrier; without the exemption an on-top prop could
  // never pass (S6b).
  // Support ancestry: panci on kompor on counter — the panci/counter pair
  // is the same physical stack as panci/kompor, not an overlap.
  const byId = new Map(snapped.map((p) => [p.id, p]));
  const supportAncestors = (p: PlacedPropSpec): Set<string> => {
    const out = new Set<string>();
    let cur: PlacedPropSpec | undefined = p;
    while (cur?.support?.targetId && !out.has(cur.support.targetId)) {
      out.add(cur.support.targetId);
      cur = byId.get(cur.support.targetId);
    }
    return out;
  };
  const isSupportedPair = (a: PlacedPropSpec, b: PlacedPropSpec): boolean =>
    supportAncestors(a).has(b.id) || supportAncestors(b).has(a.id);
  // Vertical separation: props whose Y intervals do not overlap cannot
  // collide in XZ either (wall shelf rak_bumbu y1.55 above meja_permak,
  // held meteran y0.75 above kasur top 0.35). XZ-only clearance flagged
  // every stacked/wall-mounted interior prop as an overlap.
  const verticallySeparated = (a: PlacedPropSpec, b: PlacedPropSpec): boolean => {
    const aBot = a.y ?? 0, aTop = aBot + (a.height ?? 0);
    const bBot = b.y ?? 0, bTop = bBot + (b.height ?? 0);
    // Strict air gap: a prop resting exactly on another top (gap 0)
    // without a declared support relation is still a clearance failure.
    return aBot >= bTop + 0.05 || bBot >= aTop + 0.05;
  };
  for (let i = 0; i < snapped.length; i++) {
    for (let j = i + 1; j < snapped.length; j++) {
      const a = snapped[i];
      const b = snapped[j];
      const distXZ = Math.hypot(a.x - b.x, a.z - b.z);
      const reqDist = a.radius + b.radius + minClearance;
      // Rectangular furniture: when BOTH props declare their real measured
      // footprint, clearance is the AABB gap, not circle radii — a 1.5x0.6
      // counter (radius 0.8) beside a 0.55x1.0 meja (radius 0.55) has a
      // 0.62 m real gap but "overlaps" as circles. AABB pairs must keep a
      // 0.02 m physical gap (no touching/penetration); circle-only pairs
      // keep the street-spacing minClearance.
      let clearanceFail = distXZ < reqDist;
      let clearanceNote = `dist=${distXZ.toFixed(2)}m < required ${reqDist.toFixed(2)}m`;
      if (a.actualFootprint && b.actualFootprint) {
        const gapX = Math.abs(a.x - b.x) - (a.actualFootprint.width + b.actualFootprint.width) / 2;
        const gapZ = Math.abs(a.z - b.z) - (a.actualFootprint.depth + b.actualFootprint.depth) / 2;
        const aabbGap = gapX > 0 && gapZ > 0 ? Math.hypot(gapX, gapZ) : Math.max(gapX, gapZ);
        clearanceFail = aabbGap < 0.02;
        clearanceNote = `AABB gap=${aabbGap.toFixed(2)}m < required 0.02m (real footprints ${a.actualFootprint.width}x${a.actualFootprint.depth} vs ${b.actualFootprint.width}x${b.actualFootprint.depth})`;
      }
      if (!isSupportedPair(a, b) && !verticallySeparated(a, b) && clearanceFail) {
        violations.push(
          `[CLEARANCE] '${a.id}' and '${b.id}' overlap in XZ (${clearanceNote})`,
        );
      }
      if (camSpec && a.role === "hero" && b.role === "hero") {
        // Stage 5 (S10b): a prop that is explicitly SUPPORTED by the other
        // (a glass on-top-of its table) is SUPPOSED to share the support's
        // silhouette column — stacking is the definition of support, not a
        // visual merge. Only unrelated hero props must stay separated.
        if (isSupportedPair(a, b)) continue;
        const pa = projectNdc([a.x, a.snappedY + (a.height ?? 1.2) * 0.65, a.z], camSpec);
        const pb = projectNdc([b.x, b.snappedY + (b.height ?? 1.2) * 0.65, b.z], camSpec);
        if (pa.inFront && pb.inFront && Math.abs(pa.x) < 0.95 && Math.abs(pb.x) < 0.95) {
          // L-MUS-038 (2026-12-09): the old check compared NDC x only, so
          // two props stacked vertically in the frame failed as a "merge"
          // although their silhouettes never overlap (ep3 BEAT 4: bedug vs
          // jejak_sandal_basah, ndcDx 0.074 but ndcDy 0.54 — 0.28 NDC of
          // clear vertical gap). A visual merge needs BOTH axes close.
          const ndcDx = Math.abs(pa.x - pb.x);
          const ndcDy = Math.abs(pa.y - pb.y);
          if (ndcDx < silhouetteMarginNdc && ndcDy < silhouetteMarginNdc) {
            violations.push(
              `[SILHOUETTE] Hero props '${a.id}' & '${b.id}' visually merge in active camera (ndcDx=${ndcDx.toFixed(3)}, ndcDy=${ndcDy.toFixed(3)} < ${silhouetteMarginNdc})`,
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
