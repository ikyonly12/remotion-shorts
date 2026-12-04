// Plant species registry (Stage 4, S4b — L095).
//
// The audit (2026-12-04, M4) proved the repo grew plants from impossible
// places — anthurium out of the gutter water (J3), sprouts through the
// plank road (J4), a shoot out of the warung's tiled floor (J5) — while
// using only TWO species everywhere (`anthurium_botany_01`, `fern_02`)
// and having no rule anywhere that said where a plant may grow.
//
// This module is the SINGLE place that defines species and their surface
// rules. The scatterers (`foliage.ts`, `scatterPBRGutterWeeds`,
// `placeCC0Model`, `createInstancedGLBCluster`) and the gate
// (`scripts/qa_set_logic.mjs`) all read THE SAME table — a rule cannot
// drift between the builder and the gate, because there is only one copy.
//
// Rule summary (per species):
// - Land plants grow from SOIL (`ground`) bare, or from a POT on a built
//   surface (`terrace` / `deck` / `interior_floor`). They NEVER grow from
//   water, void, or a road — not even potted in the carriageway (a pot
//   on the road SHOULDER is the gate's explicit-placement exception, see
//   `roadShoulder` below; auto-scatter never gets it).
// - Water plants (`reed`) grow ONLY from water — never from dry land.
// - `road` is never a growing surface for scatter: the filter rejects
//   road placements outright (it does not pass `roadShoulder`), because
//   auto-scatter has no business on a carriageway OR its shoulder.
import type { SurfaceKind, SurfaceZone } from "./propContract";
import type { SurfaceRegistry } from "./surfaceRegistry";
import type { KeepOutZone } from "./keepOut";

export type PlantHabitat = "land" | "water";

export interface PlantSpecies {
  id: string;
  /** Human-readable name (Indonesian first — this is a kampung garden). */
  label: string;
  habitat: PlantHabitat;
  /** Surfaces this species may stand on BARE (no pot). */
  allowedSurfaces: SurfaceKind[];
  /** Surfaces where it is allowed ONLY inside a pot / planter. */
  potOnlySurfaces: SurfaceKind[];
  /** Which builder / mesh grows this species. */
  builder:
    | "cc0:anthurium_botany_01"
    | "cc0:fern_02"
    | "frond"
    | "tree"
    | "bush"
    | "tuft"
    | "reed";
}

export const PLANT_SPECIES: Record<string, PlantSpecies> = {
  anthurium: {
    id: "anthurium",
    label: "Anthurium (bunga keladi hias)",
    habitat: "land",
    allowedSurfaces: ["ground"],
    potOnlySurfaces: ["terrace", "deck", "interior_floor"],
    builder: "cc0:anthurium_botany_01",
  },
  fern: {
    id: "fern",
    label: "Paku-pakuan (fern)",
    habitat: "land",
    allowedSurfaces: ["ground"],
    potOnlySurfaces: ["terrace", "deck", "interior_floor"],
    builder: "cc0:fern_02",
  },
  banana: {
    id: "banana",
    label: "Pisang (banana fronds)",
    habitat: "land",
    allowedSurfaces: ["ground"],
    potOnlySurfaces: [],
    builder: "frond",
  },
  tree: {
    id: "tree",
    label: "Pohon kampung (tropical tree)",
    habitat: "land",
    allowedSurfaces: ["ground"],
    potOnlySurfaces: [],
    builder: "tree",
  },
  shrub: {
    id: "shrub",
    label: "Semak hias (garden shrub)",
    habitat: "land",
    allowedSurfaces: ["ground"],
    potOnlySurfaces: ["terrace", "deck"],
    builder: "bush",
  },
  grass_tuft: {
    id: "grass_tuft",
    label: "Rumput liar / gulma (grass tuft, gutter-edge weed)",
    habitat: "land",
    allowedSurfaces: ["ground"],
    potOnlySurfaces: [],
    builder: "tuft",
  },
  reed: {
    id: "reed",
    label: "Gelagah / rumput air (reed — water plant)",
    habitat: "water",
    allowedSurfaces: ["water"],
    potOnlySurfaces: [],
    builder: "reed",
  },
};

/** The species used when a plant has no species id (old breakdowns, generic `kind: "plant"`): a generic LAND plant — soil bare, pot on built surfaces, never water/road/void. */
export const GENERIC_LAND_PLANT: PlantSpecies = {
  id: "generic_land",
  label: "Tanaman darat (generic)",
  habitat: "land",
  allowedSurfaces: ["ground"],
  potOnlySurfaces: ["terrace", "deck", "interior_floor"],
  builder: "tuft",
};

export function speciesById(id: string | null | undefined): PlantSpecies {
  if (id && PLANT_SPECIES[id]) return PLANT_SPECIES[id];
  return GENERIC_LAND_PLANT;
}

/** Maps a CC0 template key / kind token to a species id (`null` = generic land plant rules apply). Shared by scatterers and the gate. */
export function speciesForTemplate(tpl: string | null | undefined): string | null {
  const t = (tpl ?? "").toLowerCase();
  if (!t) return null;
  // Lamp trap (Stage 4 fix): "street_lamp_02" contains "tree"
  // ("s-TREE-t") — a lamp post is road furniture, not a plant. The
  // lamp guard runs BEFORE any plant token can match, or every
  // street lamp in the repo maps to species "tree".
  if (t.includes("lamp")) return null;
  if (t.includes("anthurium")) return "anthurium";
  if (t.includes("fern")) return "fern";
  if (t.includes("reed") || t.includes("eceng") || t.includes("teratai") || t.includes("lotus")) return "reed";
  if (t.includes("banana") || t.includes("palm") || t.includes("frond")) return "banana";
  if (t.includes("tree")) return "tree";
  if (t.includes("shrub") || t.includes("bush")) return "shrub";
  if (t.includes("weed") || t.includes("grass") || t.includes("tuft")) return "grass_tuft";
  return null;
}

/** True when an id/kind names a potted plant (`pot`/`potted`/`planter`). Shared by scatterers and the gate. */
export function isPottedPlant(id: string | null | undefined, kind: string | null | undefined): boolean {
  return /pot|potted|planter/i.test(id ?? "") || /pot|potted|planter/i.test(kind ?? "");
}

export interface PlantPlacementCheck {
  ok: boolean;
  reason?: string;
}

/**
 * The one surface rule for plants (S4b). `zone` is the resolved surface
 * under the plant (`null` = no registered surface = void).
 * - `potted`: the plant stands in a pot / planter (allows built surfaces).
 * - `roadShoulder`: the point is on the road SHOULDER (outside the
 *   carriageway proper). Only the gate passes this — it measures the
 *   carriageway from the replayed street. Scatter never passes it, so
 *   scatter on ANY road is rejected.
 */
export function checkPlantPlacement(
  speciesId: string | null | undefined,
  zone: SurfaceZone | null,
  opts: { potted?: boolean; roadShoulder?: boolean } = {},
): PlantPlacementCheck {
  const species = speciesById(speciesId);
  const { potted = false, roadShoulder = false } = opts;
  if (!zone) {
    return { ok: false, reason: `no registered surface under the plant (void) — species '${species.id}' needs ${species.habitat === "water" ? "water" : "soil"}` };
  }
  if (zone.kind === "void") {
    return { ok: false, reason: `grows over void zone '${zone.id}' — there is no floor there` };
  }
  if (zone.kind === "water") {
    if (species.habitat === "water") return { ok: true };
    return { ok: false, reason: `land species '${species.id}' (${species.label}) grows out of water zone '${zone.id}' — land plants never grow from a gutter / pond` };
  }
  if (species.habitat === "water") {
    return { ok: false, reason: `water species '${species.id}' (${species.label}) planted on dry '${zone.kind}' zone '${zone.id}' — water plants grow only in water` };
  }
  if (species.allowedSurfaces.includes(zone.kind)) return { ok: true };
  if (species.potOnlySurfaces.includes(zone.kind)) {
    if (potted) return { ok: true };
    return { ok: false, reason: `species '${species.id}' grows out of built '${zone.kind}' zone '${zone.id}' without a pot — a built surface is not soil, put it in a pot or move it onto soil` };
  }
  if (zone.kind === "road") {
    if (potted && roadShoulder) return { ok: true };
    return {
      ok: false,
      reason: potted
        ? `potted species '${species.id}' stands in the carriageway ('${zone.id}') — a pot in the middle of the road blocks traffic`
        : `species '${species.id}' grows through the paved road ('${zone.id}') — plants do not sprout from a road people walk and ride on`,
    };
  }
  return { ok: false, reason: `species '${species.id}' may not grow on '${zone.kind}' zone '${zone.id}'` };
}

export interface PlantSpec {
  pos: [number, number, number];
  rotY?: number;
  scale?: number | [number, number, number];
  tint?: string;
}

export interface PlantFilterOpts {
  /** Surface registry to resolve (x, z) against. Omit = no surface check (legacy callers). */
  surfaceRegistry?: SurfaceRegistry;
  /** Keep-out zones to reject. Omit = no keep-out check (legacy callers). */
  keepOutZones?: KeepOutZone[];
  /** Species of every spec in this batch (all specs share one species per builder call). */
  species?: string;
  /** True when this batch genuinely belongs in/on water (water species only). */
  onWater?: boolean;
  /** True when every spec in this batch stands in a pot / planter. */
  potted?: boolean;
}

export interface PlantFilterResult {
  kept: PlantSpec[];
  dropped: Array<{ pos: [number, number, number]; reason: string }>;
}

/**
 * Shared scatter filter (S4a/S4b/S4d): the single enforcement point for
 * every foliage scatterer. A spec is KEPT only when it is outside every
 * keep-out zone AND its species may grow on the surface under it.
 * Dropped specs are returned with reasons (callers log them as
 * `[PLANT_DROP]` — a drop is visible, never silent) instead of throwing:
 * bulk scatter must not nuke a whole build over one bad seed, and the
 * street builder's porch/garden scatter uses this to skip, not crash.
 * With neither a registry nor keep-out zones passed, everything is kept
 * (legacy callers in shipped episodes are untouched).
 */
export function filterPlantSpecs(specs: PlantSpec[], opts: PlantFilterOpts = {}): PlantFilterResult {
  const { surfaceRegistry, keepOutZones, species, onWater = false, potted = false } = opts;
  const kept: PlantSpec[] = [];
  const dropped: Array<{ pos: [number, number, number]; reason: string }> = [];
  for (const spec of specs) {
    const [x, , z] = spec.pos;
    if (keepOutZones) {
      const hit = keepOutZones.find((k) => x >= k.xMin && x <= k.xMax && z >= k.zMin && z <= k.zMax);
      if (hit) {
        dropped.push({ pos: spec.pos, reason: `[KEEPOUT] inside keep-out zone '${hit.id}' (${hit.reason})` });
        continue;
      }
    }
    if (surfaceRegistry) {
      const zone = surfaceRegistry.resolve(x, z, onWater);
      const check = checkPlantPlacement(species ?? null, zone, { potted });
      if (!check.ok) {
        dropped.push({ pos: spec.pos, reason: `[PLANT_SPECIES] ${check.reason}` });
        continue;
      }
    }
    kept.push(spec);
  }
  return { kept, dropped };
}
