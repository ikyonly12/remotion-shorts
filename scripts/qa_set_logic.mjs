#!/usr/bin/env node
/**
 * Set-Logic Gate (Stage 2, S7 — L070–L074).
 *
 * `qa_world_audit.mjs` answers "do the breakdown declarations match the
 * REAL world.ts geometry?" — a prop on water, a blanket ground zone, an
 * undeclared prop. This gate answers the SEMANTIC questions the world
 * audit cannot, because they depend on what an object IS, not just where
 * it is:
 *
 *   1. `[SET_PLANT_SURFACE]` — a land plant on water / road / plank deck /
 *      indoor tile / terrace without a pot (audit J3/J4/J5/G4: anthurium
 *      growing out of the gutter, sprouts through the plank road, a shoot
 *      out of the warung's tiled floor). A potted plant (`pot`/`potted`/
 *      `planter` in id or kind) is allowed on deck / terrace /
 *      interior_floor; any plant is allowed on `ground` (soil).
 *   2. `[SET_FURNITURE_WATER]` / `[SET_FURNITURE_VOID]` — a bench / table /
 *      chair / stool / crate on water or void (audit J2 + the twin stool
 *      that stood IN the gutter water). Furniture with a `support`
 *      relation is exempt: a crate ON a table is checked against its
 *      carrier, not the ground (same rule as `validateAndSnapProps`).
 *   3. `[SET_WATER_PROP]` / `[SET_VOID_PROP]` — any other declared prop on
 *      a water / void zone the episode itself declares in its breakdown
 *      (a pond / canal from `createWaterFeature`). Props on the replayed
 *      STREET water are owned by the world audit (`[WATER_CLIP]`) and are
 *      NOT double-reported here — the two gates have distinct vocabularies.
 *   4. `[SET_CHARACTER_GUTTER]` — a staged character (`*_BASE` in
 *      breakdown.ts / world.ts) standing IN the gutter water, or ON its
 *      0.12 m concrete lip (audit J1/G3: Bu Siti serving customers while
 *      standing in / on the edge of the ditch). The lip is the curb strip
 *      0.15 m around the street water zone — the road 0.4 m away is fine,
 *      the curb itself is not a place to stand and serve.
 *   5. `[SET_LOT_ACCESS]` — every hero lot must be reachable on dry land
 *      from the road: the corridor road-edge → lot front must not cross a
 *      water zone unless a bridge covers the crossing (a builder
 *      footbridge every 6.2 m, or a `deck`/`terrace` zone over the water).
 *      A warung with water between its door and the road (audit J1/G3:
 *      "customers must wade to the counter") FAILS. The lot centre itself
 *      must also resolve to a solid surface.
 *   6. `[SET_KEEPOUT]` / `[SET_KEEPOUT_COVERAGE]` (Stage 4, S4a) — a
 *      plant / furniture inside a replayed keep-out zone (carriageway,
 *      gutter lip, staging corridor) FAILS; a street that replays
 *      WITHOUT a zone its geometry requires (road always, gutter when
 *      the gutter is on, hero lot + staging when a lot exists) FAILS
 *      coverage. The hero-lot zone is enforced at RUNTIME only (the
 *      builder's scatter filter) — the gate does not forbid the lot's
 *      own deliberate dressing. Plant surface rules come from the one
 *      species table (`src/core/plantSpecies.ts`): land plants grow
 *      from soil bare or from a pot on built surfaces, never from
 *      water / road / void; water plants (`reed`) grow ONLY in water.
 *      Staging positions are NOT keep-out checked (people act there).
 *
 * Data sources (same replay as the world audit — no duplicated math):
 * - Streets: `parseStreets` + `replayStreets` from `qa_world_audit.mjs`
 *   → real `computeStreetSurfaceZones` zones, hero lots, gutter position.
 * - Props: breakdown `heroProps`/`ambientProps` (kind + support matter).
 * - Staging: exported `*_BASE` consts from the breakdown module + literal
 *   `*_BASE = [x, y, z]` in world.ts.
 * - Episode-declared water/void: `surfaces` in each breakdown location.
 *
 * KNOWN LIMITS (honest): auto-scatter plants/furniture placed by the
 * street builder itself (`architecture.ts` porch plants, garden gaps,
 * `scatterPBRGutterWeeds`) are invisible here — they are never declared
 * in the breakdown and never appear as `placeCC0Model` literals. They
 * are enforced at RUNTIME instead (Stage 4 / S4): the builder filters
 * its own scatter through `filterPlantSpecs` (keep-out + species) and
 * reports every placement / drop in `createVillageStreet`'s
 * `scatterReport` — see `scripts/qa_s4_scatter.test.mjs`, which builds
 * a street headlessly and proves its scatter complies. What this gate
 * DOES see is every declared prop, every staged character, every
 * literal `placeCC0Model` placement in world.ts (classified by its
 * template name), and — since Stage 4 — every replayed keep-out zone
 * (`[SET_KEEPOUT]` / `[SET_KEEPOUT_COVERAGE]` below).
 *
 * Plant rules come from ONE table (`src/core/plantSpecies.ts`) shared
 * with the scatterers — the gate does not re-invent them. A species the
 * table does not know falls back to generic land-plant rules (soil bare,
 * pot on built surfaces, never water / road / void).
 *
 * Usage:
 *   node scripts/qa_set_logic.mjs <breakdown.ts> <world.ts>
 * Exit 0 = clean; exit 1 = hard violations. `auditSetLogic` is exported
 * for `qa_contract.mjs` (real-episode scenario, S7) and for the
 * self-test `scripts/qa_set_logic.test.mjs`.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { kindFromTemplate, loadTsModule, parsePlaceCC0Literals, parseStreets, replayStreets } from "./qa_world_audit.mjs";

/** Half-width (m) of the concrete curb lip around a street gutter: a character standing on it is standing on the ditch edge, not on land. */
const GUTTER_LIP_M = 0.15;
/** Half-width (m) of the dry-land access corridor road-edge → hero lot front. */
const ACCESS_HALF_WIDTH_M = 1.2;

const PLANT_TOKENS = [
  "plant", "fern", "anthurium", "tree", "shrub", "weed", "grass", "palm",
  "bush", "flower", "bamboo", "sprout", "tunas", "tanaman", "reed",
];
const FURNITURE_KINDS = new Set([
  "table", "chair", "bench", "stool", "crate", "bed", "sofa", "desk",
  "shelf", "furniture", "cabinet", "meja", "kursi", "bangku",
]);

const isPlant = (p) => {
  // Lamp trap (Stage 4 fix): kind "street_lamp" contains "tree"
  // ("s-TREE-t") — a lamp post is road furniture, not a plant. The
  // lamp guard runs BEFORE the token check, or the gosip/jamu lamp
  // (`lampu_jalan_ujung`, on the gutter lip by design) misfires as a
  // plant in [SET_PLANT_SURFACE] / [SET_KEEPOUT].
  if (/lamp/i.test(p.kind ?? "") || /lamp/i.test(p.id ?? "")) return false;
  return PLANT_TOKENS.some((t) => (p.kind ?? "").toLowerCase().includes(t) || (p.id ?? "").toLowerCase().includes(t));
};
const isPotted = (p) => /pot|potted|planter/i.test(p.id ?? "") || /pot|potted|planter/i.test(p.kind ?? "");
const isFurniture = (p) => FURNITURE_KINDS.has((p.kind ?? "").toLowerCase());

const inRect = (x, z, r) => x >= r.xMin && x <= r.xMax && z >= r.zMin && z <= r.zMax;
const rectsOverlap = (a, b) => a.xMin < b.xMax && a.xMax > b.xMin && a.zMin < b.zMax && a.zMax > b.zMin;

/** Literal `*_BASE = [x, y, z]` staging consts in world.ts text. */
function parseStagingBases(worldTxt) {
  const out = [];
  const re = /\b([A-Z][A-Z0-9_]*_BASE)\s*[:=]\s*\[\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*,\s*(-?[\d.]+)\s*\]/g;
  let m;
  while ((m = re.exec(worldTxt)) !== null) {
    out.push({ name: m[1], x: Number(m[2]), z: Number(m[4]) });
  }
  return out;
}

/**
 * Audits one breakdown + world.ts pair for set logic. `archMod` /
 * `contractMod` are the loaded core modules (injected so tests can pass
 * them in; defaulted to the real files when omitted).
 */
export function auditSetLogic(breakdown, breakdownModule, worldTxt, mods = {}) {
  const arch = mods.arch ?? loadTsModule("src/core/architecture.ts");
  const contract = mods.contract ?? loadTsModule("src/core/propContract.ts");
  const plantSpecies = mods.plantSpecies ?? loadTsModule("src/core/plantSpecies.ts");
  const violations = [];
  const warnings = [];

  const streets = parseStreets(worldTxt);
  for (const reason of streets.unreplayable) {
    // An unreplayable street is the world audit's failure ([WORLD_AUDIT_UNREPLAYABLE]);
    // the set-logic gate cannot check what it cannot replay, so it warns
    // instead of double-failing — the episode still fails preflight.
    warnings.push(`[SET_UNREPLAYABLE_STREET] ${reason}`);
  }
  const replayed = replayStreets(streets.streets, arch);

  // Stage 4 (S4a): the replayed keep-out zones (road / gutter / hero
  // lot / staging — door zones are builder-only and NOT replayed, see
  // `src/core/keepOut.ts`). [SET_KEEPOUT] fires for a scatter-class
  // object (plant / furniture) inside one; [SET_KEEPOUT_COVERAGE]
  // fires when a street replays WITHOUT a zone its geometry requires
  // (a tripwire: the zones are computed from the plan, so a missing one
  // means the plan or the computation regressed).
  const keepOut = replayed.flatMap((st) => st.keepOut ?? []);
  for (const st of replayed) {
    const ko = st.keepOut ?? [];
    const reasons = new Set(ko.map((k) => k.reason));
    if (!reasons.has("road")) {
      violations.push(
        `[SET_KEEPOUT_COVERAGE] Street '${st.key}' replays with NO road keep-out zone — every leg's carriageway must be keep-out, or scatter can land in the road.`,
      );
    }
    if (st.gutterX !== null && !reasons.has("gutter")) {
      violations.push(
        `[SET_KEEPOUT_COVERAGE] Street '${st.key}' has a gutter (x=${st.gutterX.toFixed(2)}) but NO gutter keep-out zone — scatter can land in / on the lip of the ditch.`,
      );
    }
    for (const lot of st.heroLots) {
      if (!reasons.has("hero_lot")) {
        violations.push(
          `[SET_KEEPOUT_COVERAGE] Street '${st.key}' has hero lot '${lot.id}' but NO hero-lot keep-out zone — scatter can crowd the hero's stage.`,
        );
      }
      if (lot.side !== "t_junction" && !reasons.has("staging")) {
        violations.push(
          `[SET_KEEPOUT_COVERAGE] Street '${st.key}' has hero lot '${lot.id}' but NO staging-corridor keep-out zone — scatter can block the dry-land walk to the lot.`,
        );
      }
    }
  }

  // All water / void zones the gate knows: replayed street zones + every
  // water/void surface the episode declares in its own breakdown.
  const streetWater = replayed.flatMap((st) => st.zones.filter((z) => z.kind === "water"));
  const streetVoid = replayed.flatMap((st) => st.zones.filter((z) => z.kind === "void"));
  const declaredWater = [];
  const declaredVoid = [];
  for (const loc of breakdown.locations ?? []) {
    for (const s of loc.surfaces ?? []) {
      if (s.kind === "water") declaredWater.push({ ...s, locationId: loc.id });
      if (s.kind === "void") declaredVoid.push({ ...s, locationId: loc.id });
    }
  }
  const allWater = [...streetWater, ...declaredWater];
  const allVoid = [...streetVoid, ...declaredVoid];

  // Solid-surface resolution for the plant rule: street zones + the
  // location's own declared surfaces, with water/void checked first
  // (resolveSurfaceAt prefers solid zones, which would hide a pond
  // declared under a ground blanket).
  const solidAt = (x, z, locationId) => {
    const locs = locationId
      ? (breakdown.locations ?? []).filter((l) => l.id === locationId)
      : (breakdown.locations ?? []);
    const zones = [...replayed.flatMap((st) => st.zones), ...locs.flatMap((l) => l.surfaces ?? [])];
    return contract.resolveSurfaceAt(zones, x, z, false);
  };

  // Kind-specific surface rules, shared by declared props AND by
  // literal world.ts placements (classified from their template name).
  // A literal has no `support`/`onWater` metadata, so it is always
  // checked as a bare object standing on the ground.
  //
  // Stage 4 (S4a/S4b): the plant rule is read from the ONE species
  // table (`src/core/plantSpecies.ts`) — the same table the scatterers
  // enforce at runtime. A declared prop may name its species
  // explicitly (`species: "reed"`); otherwise the species is derived
  // from kind/id (literals: from the template name).
  //
  // Precedence is deliberate — one violation per placement, the most
  // specific diagnosis first:
  //   1. water / void (the surface itself is wrong — a plant growing
  //      from the gutter, furniture standing in a pond);
  //   2. species-vs-surface (a bare plant on a deck / tile / terrace,
  //      a pot blocking the carriageway);
  //   3. keep-out (the surface is fine but the PLACE is forbidden: a
  //      pot on the soil of the staging corridor blocking the walk to
  //      the lot, a plant on the gutter lip where no zone resolves).
  // The keep-out scope split: `road` / `gutter` / `staging` apply to
  // plants AND furniture; `hero_lot` is enforced at RUNTIME only (the
  // builder's scatter filter), NOT by this gate — the lot is the
  // episode's own stage and its deliberate dressing (the warung's
  // table, chairs, a potted plant) belongs there, bounded instead by
  // the species rule and `[DENSITY_QUOTA]`. Staging positions are NOT
  // keep-out checked (people act there); vehicles / signs are NOT
  // checked (they belong on/near roads).
  const checkKindRules = (p) => {
    const waterHit = allWater.find((w) => inRect(p.x, p.z, w));
    const voidHit = allVoid.find((v) => inRect(p.x, p.z, v));
    if (isPlant(p)) {
      const speciesId = p.species ?? plantSpecies.speciesForTemplate(p.kind) ?? plantSpecies.speciesForTemplate(p.id);
      const potted = isPotted(p);
      if (waterHit) {
        const check = plantSpecies.checkPlantPlacement(speciesId, { ...waterHit, kind: "water" }, { potted });
        if (!check.ok) {
          violations.push(
            `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) ${check.reason}.`,
          );
        }
        return;
      }
      if (voidHit) {
        violations.push(
          `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) grows out of void zone '${voidHit.id}' — there is no floor there.`,
        );
        return;
      }
      {
        const surf = solidAt(p.x, p.z, p.locationId);
        // No surface at all: the world audit owns [NO_SURFACE] — but
        // the keep-out check below still applies (the gutter lip has
        // no zone and must still reject a plant).
        if (surf) {
        // Road-shoulder nuance (kept from the old rule): a potted plant
        // is allowed on the shoulder, never in the carriageway proper.
        // The species table decides the rest (deck / tile / terrace
        // need a pot; soil is always fine; a water plant on land fails).
        let roadShoulder = false;
        if (surf.kind === "road") {
          const street = replayed.find((st) =>
            st.zones.some((z) => z.kind === "road" && z.id === surf.id),
          );
          const inCarriageway = street
            ? Math.abs(p.x - street.offset[0]) <= street.roadEdge - 0.9
            : true; // no street to measure against: assume the worst
          roadShoulder = !inCarriageway;
        }
        const check = plantSpecies.checkPlantPlacement(speciesId, surf, { potted, roadShoulder });
        if (!check.ok) {
          violations.push(
            `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) ${check.reason}.`,
          );
          return;
        }
        }
      }
    } else if (isFurniture(p)) {
      if (waterHit) {
        violations.push(
          `[SET_FURNITURE_WATER] Furniture '${p.id}' (${p.kind}) [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) stands in water zone '${waterHit.id}' — a bench / table / chair in the gutter is a defect, not dressing. Move it onto dry ground.`,
        );
        return;
      }
      if (voidHit) {
        violations.push(
          `[SET_FURNITURE_VOID] Furniture '${p.id}' (${p.kind}) [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) stands over void zone '${voidHit.id}' — there is no floor under it.`,
        );
        return;
      }
    } else {
      return;
    }
    // (3) Keep-out — reached only when the surface rules passed: the
    // surface is fine, but the place is forbidden. A point can sit in
    // several zones at once (the staging corridor runs through the lot
    // itself), so any NON-lot zone wins: the hero_lot skip applies only
    // when the lot is the ONLY zone covering the point.
    const koHit = keepOut.find((k) => k.reason !== "hero_lot" && p.x >= k.xMin && p.x <= k.xMax && p.z >= k.zMin && p.z <= k.zMax);
    if (koHit) {
      violations.push(
        `[SET_KEEPOUT] ${isPlant(p) ? "Plant" : "Furniture"} '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) sits inside keep-out zone '${koHit.id}' (${koHit.reason}) — the surface is fine but the place is forbidden (carriageway, gutter lip, or the staging corridor to the lot). Move it onto open soil outside every keep-out zone.`,
      );
    }
  };

  // ---- (1)(2)(3) Declared props by kind ----
  const allProps = [];
  for (const loc of breakdown.locations ?? []) {
    for (const p of [...(loc.heroProps ?? []), ...(loc.ambientProps ?? [])]) {
      allProps.push({ ...p, locationId: loc.id });
    }
  }
  for (const p of allProps) {
    if (p.onWater) continue; // genuinely aquatic objects are allowed in water
    if (p.support) continue; // on-top-of / inside / attached-to: checked against the carrier, not the ground
    if (isPlant(p) || isFurniture(p)) {
      checkKindRules(p);
      continue;
    }
    // Generic prop: only episode-declared water/void is this gate's
    // business — street water/void is the world audit's [WATER_CLIP].
    const dw = declaredWater.find((w) => inRect(p.x, p.z, w));
    const dv = declaredVoid.find((v) => inRect(p.x, p.z, v));
    if (dw) {
      violations.push(
        `[SET_WATER_PROP] Prop '${p.id}' (${p.kind}) [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) stands in episode-declared water zone '${dw.id}' — move it onto solid ground or declare it aquatic (onWater: true).`,
      );
    } else if (dv) {
      violations.push(
        `[SET_VOID_PROP] Prop '${p.id}' (${p.kind}) [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) stands over episode-declared void zone '${dv.id}' — there is no floor there.`,
      );
    }
  }

  // ---- (1b) Literal world.ts placements, classified by template ----
  // A plant / furniture literal the breakdown never declares is exactly
  // the jamu-J3 class (fern in the gutter, invisible to every
  // declaration-based check). The template name carries the kind:
  // `anthurium_botany_01` / `fern_02` are plants, `woodentable_01` /
  // `wooden_stool_01` are furniture. A literal within 0.75 m of a
  // declared prop is the SAME object (the world audit's matching
  // radius) — the declared check already covers it, so it is skipped
  // here to avoid double-reporting (e.g. a declared potted anthurium
  // must not fail again as a bare literal). Generic literals (bins,
  // lamps, utility boxes) stay the world audit's business.
  for (const lit of parsePlaceCC0Literals(worldTxt)) {
    if (allProps.some((p) => Math.hypot(p.x - lit.x, p.z - lit.z) <= 0.75)) continue;
    const kind = kindFromTemplate(lit.template ?? "");
    if (!kind) continue;
    checkKindRules({
      id: `world.ts:${lit.line} ${lit.template}`,
      kind,
      // Stage 4 (S4b): the literal's template names its species
      // (`anthurium_botany_01` → anthurium, `reed_*` → reed) — the
      // species table, not the bare kind, decides the surface rule.
      species: plantSpecies.speciesForTemplate(lit.template ?? ""),
      x: lit.x,
      z: lit.z,
      locationId: "world.ts literal",
    });
  }

  // ---- (4) Character staging vs gutter / void ----
  const staging = [];
  for (const [k, v] of Object.entries(breakdownModule)) {
    if (/_BASE$/.test(k) && Array.isArray(v) && v.length === 3 && v.every((n) => typeof n === "number")) {
      staging.push({ name: k, x: v[0], z: v[2] });
    }
  }
  for (const b of parseStagingBases(worldTxt)) {
    if (!staging.some((s) => s.name === b.name)) staging.push(b);
  }
  if (!staging.length) {
    warnings.push(
      "[SET_NO_STAGING] No '*_BASE' staging positions found in breakdown.ts / world.ts — the character-vs-gutter check ran on zero positions. Declare character bases as exported '*_BASE' consts so staging is auditable.",
    );
  }
  for (const s of staging) {
    const waterHit = allWater.find((w) => inRect(s.x, s.z, w));
    if (waterHit) {
      violations.push(
        `[SET_CHARACTER_GUTTER] Character '${s.name}' stages IN water zone '${waterHit.id}' at (${s.x.toFixed(2)}, ${s.z.toFixed(2)}) — nobody serves customers / gossips while standing in the ditch. Move the staging onto dry ground.`,
      );
      continue;
    }
    // On the gutter lip: inside the street water zone expanded by the
    // curb width. (Breakdown ponds have real banks — standing 0.15 m
    // from a pond edge is standing on dry ground, so the lip rule
    // applies to replayed street gutters only.)
    const lipHit = streetWater.find(
      (w) =>
        s.x >= w.xMin - GUTTER_LIP_M && s.x <= w.xMax + GUTTER_LIP_M &&
        s.z >= w.zMin - GUTTER_LIP_M && s.z <= w.zMax + GUTTER_LIP_M,
    );
    if (lipHit) {
      violations.push(
        `[SET_CHARACTER_GUTTER] Character '${s.name}' stages ON the gutter lip at (${s.x.toFixed(2)}, ${s.z.toFixed(2)}) — balancing on the 0.12 m concrete curb of water zone '${lipHit.id}' with no bridge / access. Move the staging at least ${GUTTER_LIP_M} m clear of the water, onto road or lot.`,
      );
      continue;
    }
    const voidHit = allVoid.find((v) => inRect(s.x, s.z, v));
    if (voidHit) {
      violations.push(
        `[SET_CHARACTER_VOID] Character '${s.name}' stages over void zone '${voidHit.id}' at (${s.x.toFixed(2)}, ${s.z.toFixed(2)}) — there is no floor under the actor.`,
      );
    }
  }

  // ---- (5) Dry-land access road → every hero lot ----
  const heroLots = replayed.flatMap((st) =>
    st.heroLots.map((h) => ({ ...h, street: st })),
  );
  if (!heroLots.length) {
    warnings.push("[SET_NO_HERO_LOT] No hero lot in any replayed street — the lot-access check ran on zero lots.");
  }
  for (const lot of heroLots) {
    const [lx, , lz] = lot.pos;
    if (lot.side === "t_junction") {
      // The T-junction plaza terrace IS the access — only the lot centre
      // itself must be solid.
      const surf = solidAt(lx, lz, undefined);
      if (!surf || surf.kind === "water" || surf.kind === "void") {
        violations.push(
          `[SET_LOT_ACCESS] Hero lot '${lot.id}' (t_junction) centre (${lx.toFixed(2)}, ${lz.toFixed(2)}) resolves to ${surf?.kind ?? "no surface"} — the lot itself must be solid ground.`,
        );
      }
      continue;
    }
    // Corridor road CENTRE → lot centre: the crossing that matters is
    // the walk from the road to the lot door. (Starting at the road edge
    // would never cross the gutter — the gutter sits INSIDE the road
    // span — and would let a hero-side gutter pass uncaught.)
    const corridor = {
      xMin: Math.min(0, lx),
      xMax: Math.max(0, lx),
      zMin: lz - ACCESS_HALF_WIDTH_M,
      zMax: lz + ACCESS_HALF_WIDTH_M,
    };
    // Builder footbridges over the gutter: every 6.2 m from
    // -lengthM*0.42, each 1.44 m wide in z (architecture.ts).
    const lengthM = lot.street.lengthM;
    const bridgeZs = [];
    for (let bz = -lengthM * 0.42; bz <= lengthM * 0.42; bz += 6.2) bridgeZs.push(bz);
    const bridgeCovers = (waterZone) => {
      // A deck/terrace zone laid over the water crossing is a bridge —
      // but only when it actually SPANS the water (covers its full width
      // in the direction of travel, x) and overlaps the corridor in z.
      // The lot's own terrace must not count: it starts at the lot front,
      // it does not cross the water in front of it.
      const deckHit = [...replayed.flatMap((st) => st.zones), ...(breakdown.locations ?? []).flatMap((l) => l.surfaces ?? [])]
        .filter((z) => z.kind === "deck" || z.kind === "terrace")
        .some(
          (d) =>
            d.xMin <= waterZone.xMin && d.xMax >= waterZone.xMax &&
            d.zMin <= corridor.zMax && d.zMax >= corridor.zMin,
        );
      if (deckHit) return true;
      // Builder footbridge: only the STREET gutter has builder bridges
      // (every 6.2 m) — a footbridge over the gutter does not cross an
      // episode-declared pond, so it only counts for street water.
      const isStreetWater = streetWater.includes(waterZone);
      if (isStreetWater && lot.street.gutterX !== null) {
        return bridgeZs.some((bz) => bz + 0.72 >= corridor.zMin && bz - 0.72 <= corridor.zMax);
      }
      return false;
    };
    for (const w of allWater) {
      if (!rectsOverlap(w, corridor)) continue;
      if (bridgeCovers(w)) continue;
      violations.push(
        `[SET_LOT_ACCESS] Hero lot '${lot.id}' at (${lx.toFixed(2)}, ${lz.toFixed(2)}) has NO dry-land access from the road: water zone '${w.id}' crosses the ${((corridor.xMax - corridor.xMin)).toFixed(1)} m access corridor (z ${corridor.zMin.toFixed(1)}..${corridor.zMax.toFixed(1)}) with no footbridge / deck over it — customers would have to wade to the lot. Move the water, move the lot, or bridge the crossing.`,
      );
    }
    const lotSurf = solidAt(lx, lz, undefined);
    if (!lotSurf || lotSurf.kind === "water" || lotSurf.kind === "void") {
      violations.push(
        `[SET_LOT_ACCESS] Hero lot '${lot.id}' centre (${lx.toFixed(2)}, ${lz.toFixed(2)}) resolves to ${lotSurf?.kind ?? "no surface"} — the lot itself must be solid ground.`,
      );
    }
  }

  return {
    violations,
    warnings,
    streets: replayed.length,
    props: allProps.length,
    literals: parsePlaceCC0Literals(worldTxt).length,
    staging: staging.length,
    heroLots: heroLots.length,
  };
}

export function runCli(args = process.argv.slice(2)) {
  const [breakdownPath, worldPath] = args;
  assert.ok(breakdownPath && worldPath, "Usage: node scripts/qa_set_logic.mjs <breakdown.ts> <world.ts>");
  const bdMod = loadTsModule(breakdownPath);
  const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN;
  assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN or BREAKDOWN`);
  const worldTxt = fs.readFileSync(path.resolve(worldPath), "utf8");
  const res = auditSetLogic(breakdown, bdMod, worldTxt);
  console.log(
    `[SET LOGIC] "${breakdown.title ?? breakdownPath}" vs ${worldPath} -> ${res.streets} street(s) replayed, ${res.props} declared props, ${res.literals} literal placements, ${res.staging} staging positions, ${res.heroLots} hero lot(s), violations=${res.violations.length}, warnings=${res.warnings.length}`,
  );
  for (const w of res.warnings) console.log(`  WARN ${w}`);
  if (res.violations.length) {
    console.error(res.violations.join("\n"));
  }
  assert.equal(res.violations.length, 0, `${worldPath} failed the set-logic audit (${res.violations.length} violations)`);
  console.log("[SET LOGIC PASS] No plant on water/deck/tile, no furniture on water/void, no character in/on the gutter, every hero lot reachable on dry land.");
  return 0;
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  process.exit(runCli(process.argv.slice(2)));
}
