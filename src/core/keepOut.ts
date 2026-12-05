// Keep-out zones for scatter (Stage 4, S4a — L088).
//
// The audit (2026-12-04, M4) proved auto-scatter had NO exclusion areas:
// the street builder planted anthurium/fern on every porch
// (`architecture.ts`, `porchX = ±(wallFaceDist - 1.05)`) and 3 plants per
// garden gap from the seed RNG, with no keep-out around the hero lot, the
// road, the staging area, doors, or the gutter — so foliage drowned the
// warung terrace and sprouted in the carriageway.
//
// A keep-out zone is DATA, not a comment: scatterers consult it
// (`filterPlantSpecs` in `plantSpecies.ts` drops anything inside one)
// and the set-logic gate replays it (`[SET_KEEPOUT]`,
// `[SET_KEEPOUT_COVERAGE]` in `scripts/qa_set_logic.mjs`) — with one
// deliberate split: the gate enforces road / gutter / staging, while
// the hero-lot zone is RUNTIME-only. The gate cannot tell builder
// scatter from the lot's deliberate dressing (the warung's own table,
// chairs, a potted plant), so forbidding the lot in the gate would
// forbid the lot's own furniture. The lot's dressing is bounded instead
// by the species rule (bare plants fail on a terrace) and the density
// quota (`[DENSITY_QUOTA]`).
//
// Two layers, by construction:
// - PLAN-DERIVED zones (this module, pure): road carriageway, gutter
//   (+ lip), hero lot (+ margin), staging corridor. Computed from the
//   `StreetSurfacePlan` alone, so the gate replays them from the
//   `createVillageStreet({...})` call text — no builder run needed.
// - BUILDER zones (doors): the pure plan does not know house positions,
//   so the street builder appends one door zone per house front while it
//   builds the house loop (`createVillageStreet` returns the full list
//   including doors). The gate cannot replay doors; the runtime filter
//   enforces them. The split is deliberate and documented here, not hidden.
//
// Keep-out applies to SCATTER (plants / auto-placed foliage), not to
// characters: people walk on roads and act in staging areas — a
// `*_BASE` in the carriageway is a blocking choice, not a scatter
// defect, and stays the camera/staging rules' business.
export interface KeepOutZone {
  id: string;
  reason: "road" | "gutter" | "hero_lot" | "staging" | "door" | "edge_scenery";
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

/** Half-width (m) of the concrete curb lip around a street gutter — same 0.15 m as the `[SET_CHARACTER_GUTTER]` lip rule, so the curb itself is keep-out. */
export const GUTTER_KEEPOUT_MARGIN_M = 0.15;
/** Margin (m) around a hero lot: scatter must not crowd the hero's stage. */
export const HERO_LOT_KEEPOUT_MARGIN_M = 0.8;
/** Half-width (m) of the dry-land staging corridor road-centre → lot front — same 1.2 m as the `[SET_LOT_ACCESS]` corridor. */
export const STAGING_CORRIDOR_HALF_WIDTH_M = 1.2;
/** Door swing zone: 1.2 m wide along the front, 0.9 m deep out from the wall face. */
export const DOOR_KEEPOUT_WIDTH_M = 1.2;
export const DOOR_KEEPOUT_DEPTH_M = 0.9;

/**
 * Minimal structural view of a `StreetSurfacePlan` — this module takes
 * the plan's fields, not the type, so there is no import cycle with
 * `architecture.ts` (which imports this module).
 */
export interface StreetKeepOutInput {
  zones: Array<{ id: string; kind: string; xMin: number; xMax: number; zMin: number; zMax: number }>;
  gutterSide: "left" | "right" | null;
  gutterX: number | null;
  heroLots: Array<{
    id: string;
    side: "left" | "right" | "t_junction";
    pos: [number, number, number];
    widthM: number;
    depthM: number;
  }>;
  legs: Array<{ id: string; axis: "z" | "x"; fixed: number; from: number; to: number; halfWidth: number }>;
  /** L124: scenery edges (sawah / kali / rel ...) — scatter and dressing must stay out of them. */
  edgeKeepOut?: Array<{ id: string; xMin: number; xMax: number; zMin: number; zMax: number }>;
}

/**
 * Pure keep-out plan for a village street (S4a). One zone per rule:
 * - `road`: the CARRIAGEWAY of every leg (halfWidth each side) — the
 *   shoulder outside it is NOT keep-out (a deliberate potted plant may
 *   stand there; the species rule still forbids bare scatter on it).
 * - `gutter`: the water strip expanded by the 0.15 m curb lip, per Z leg.
 * - `hero_lot`: each hero-lot terrace expanded by 0.8 m.
 * - `staging`: the dry-land access corridor (road centre → lot front,
 *   ±1.2 m) for left/right lots; a T-junction lot's plaza terrace IS its
 *   staging, so it gets no separate corridor.
 * Door zones are appended by the builder (see module header).
 */
export function computeStreetKeepOutZones(plan: StreetKeepOutInput): KeepOutZone[] {
  const zones: KeepOutZone[] = [];
  for (const leg of plan.legs) {
    if (leg.axis === "z") {
      zones.push({
        id: `keepout_road_${leg.id}`,
        reason: "road",
        xMin: -leg.halfWidth,
        xMax: leg.halfWidth,
        zMin: leg.from,
        zMax: leg.to,
      });
    } else {
      zones.push({
        id: `keepout_road_${leg.id}`,
        reason: "road",
        xMin: leg.from,
        xMax: leg.to,
        zMin: leg.fixed - leg.halfWidth,
        zMax: leg.fixed + leg.halfWidth,
      });
    }
  }
  if (plan.gutterSide !== null && plan.gutterX !== null) {
    for (const leg of plan.legs) {
      if (leg.axis !== "z") continue; // the gutter runs the main (Z) run only
      const gx = Math.sign(plan.gutterX) * (leg.halfWidth + 0.34);
      zones.push({
        id: `keepout_gutter_${leg.id}`,
        reason: "gutter",
        xMin: gx - 0.22 - GUTTER_KEEPOUT_MARGIN_M,
        xMax: gx + 0.22 + GUTTER_KEEPOUT_MARGIN_M,
        zMin: leg.from,
        zMax: leg.to,
      });
    }
  }
  for (const lot of plan.heroLots) {
    const [lx, , lz] = lot.pos;
    const m = HERO_LOT_KEEPOUT_MARGIN_M;
    zones.push({
      id: `keepout_lot_${lot.id}`,
      reason: "hero_lot",
      xMin: lx - lot.depthM / 2 - m,
      xMax: lx + lot.depthM / 2 + m,
      zMin: lz - lot.widthM / 2 - m,
      zMax: lz + lot.widthM / 2 + m,
    });
    if (lot.side !== "t_junction") {
      zones.push({
        id: `keepout_staging_${lot.id}`,
        reason: "staging",
        xMin: Math.min(0, lx),
        xMax: Math.max(0, lx),
        zMin: lz - STAGING_CORRIDOR_HALF_WIDTH_M,
        zMax: lz + STAGING_CORRIDOR_HALF_WIDTH_M,
      });
    }
  }
  for (const e of plan.edgeKeepOut ?? []) zones.push({ id: e.id, reason: "edge_scenery", xMin: e.xMin, xMax: e.xMax, zMin: e.zMin, zMax: e.zMax });
  return zones;
}

/**
 * Door swing zone for one house front (S4a): a 1.2 m-wide, 0.9 m-deep
 * strip in front of the house's front centre, out from the wall face
 * toward the road. `frontCenter` is the [x, z] of the front-centre point
 * at the wall face; `outward` is the unit XZ direction from the wall
 * toward the road (e.g. [-1, 0] for a left-side house on a Z leg).
 * Scatter must never block the walkway to a door.
 */
export function doorKeepOutZone(
  id: string,
  frontCenter: [number, number],
  outward: [number, number],
  along: [number, number],
): KeepOutZone {
  const [cx, cz] = frontCenter;
  const [ox, oz] = outward;
  const [ax, az] = along;
  const hw = DOOR_KEEPOUT_WIDTH_M / 2;
  const d = DOOR_KEEPOUT_DEPTH_M;
  const corners: Array<[number, number]> = [];
  for (const s of [-hw, hw]) {
    for (const t of [0, d]) {
      corners.push([cx + ax * s + ox * t, cz + az * s + oz * t]);
    }
  }
  const xs = corners.map((c) => c[0]);
  const zs = corners.map((c) => c[1]);
  return {
    id,
    reason: "door",
    xMin: Math.min(...xs),
    xMax: Math.max(...xs),
    zMin: Math.min(...zs),
    zMax: Math.max(...zs),
  };
}

/** True when (x, z) falls inside any keep-out zone. */
export function isInKeepOut(zones: KeepOutZone[], x: number, z: number): KeepOutZone | null {
  return zones.find((k) => x >= k.xMin && x <= k.xMax && z >= k.zMin && z <= k.zMax) ?? null;
}

/**
 * Hard keep-out check for EXPLICIT placements (mirrors
 * `SurfaceRegistry.checkPlacement`): throws `[KEEPOUT]` when (x, z) is
 * inside a keep-out zone. Auto-scatter uses `filterPlantSpecs` (drop +
 * log) instead — a scatter batch must not crash the build over one seed.
 */
export function checkKeepOut(zones: KeepOutZone[], opts: { id: string; x: number; z: number }): void {
  const hit = isInKeepOut(zones, opts.x, opts.z);
  if (hit) {
    throw new Error(
      `[KEEPOUT] Placement '${opts.id}' at (${opts.x.toFixed(2)}, ${opts.z.toFixed(2)}) sits inside keep-out zone '${hit.id}' (${hit.reason}) — scatter / plants are forbidden here (hero lot, road, staging corridor, door swing, or gutter lip). Move it onto open soil outside every keep-out zone.`,
    );
  }
}
