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
 * in the breakdown and never appear as `placeCC0Model` literals. Making
 * scatter checkable needs keep-out zones (Stage 4 / S4). What this gate
 * DOES see is every declared prop, every staged character, and every
 * literal `placeCC0Model` placement in world.ts (classified by its
 * template name: `anthurium_botany_01` / `fern_02` are plants,
 * `woodentable_01` / `wooden_stool_01` are furniture).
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
  "bush", "flower", "bamboo", "sprout", "tunas", "tanaman",
];
const FURNITURE_KINDS = new Set([
  "table", "chair", "bench", "stool", "crate", "bed", "sofa", "desk",
  "shelf", "furniture", "cabinet", "meja", "kursi", "bangku",
]);

const isPlant = (p) =>
  PLANT_TOKENS.some((t) => (p.kind ?? "").toLowerCase().includes(t) || (p.id ?? "").toLowerCase().includes(t));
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
  const checkKindRules = (p) => {
    const waterHit = allWater.find((w) => inRect(p.x, p.z, w));
    const voidHit = allVoid.find((v) => inRect(p.x, p.z, v));
    if (isPlant(p)) {
      if (waterHit) {
        violations.push(
          `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) grows out of water zone '${waterHit.id}' — land plants never grow from a gutter / pond. Move it onto soil, or declare it a water plant (onWater: true).`,
        );
      } else if (voidHit) {
        violations.push(
          `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) grows out of void zone '${voidHit.id}' — there is no floor there.`,
        );
      } else {
        const surf = solidAt(p.x, p.z, p.locationId);
        const kind = surf?.kind;
        if (kind === "road") {
          // A `road` zone is carriageway + 0.9 m shoulder (roadEdge =
          // alleyWidthM/2 + 0.9). A BARE plant "sprouts" from pavement
          // anywhere on it; a POTTED plant is fine on the shoulder but
          // blocks traffic in the carriageway proper.
          const street = replayed.find((st) =>
            st.zones.some((z) => z.kind === "road" && z.id === surf.id),
          );
          const inCarriageway = street
            ? Math.abs(p.x - street.offset[0]) <= street.roadEdge - 0.9
            : true; // no street to measure against: assume the worst
          if (!isPotted(p) || inCarriageway) {
            violations.push(
              isPotted(p)
                ? `[SET_PLANT_SURFACE] Potted plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) stands in the carriageway ('${surf.id}') — a pot in the middle of the road blocks traffic. Move it onto the shoulder / ground.`
                : `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) grows through the paved road ('${surf.id}') — plants do not sprout from a road people walk and ride on.`,
            );
          }
        } else if (kind === "deck" && !isPotted(p)) {
          violations.push(
            `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) grows through the plank deck ('${surf.id}') without a pot — a bare land plant cannot sprout from wooden planks. Put it in a pot (id/kind containing 'pot') or move it onto soil.`,
          );
        } else if (kind === "interior_floor" && !isPotted(p)) {
          violations.push(
            `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) grows out of the indoor floor ('${surf.id}') without a pot — tiled indoor floors do not sprout wild plants. Put it in a pot or move it outside onto soil.`,
          );
        } else if (kind === "terrace" && !isPotted(p)) {
          violations.push(
            `[SET_PLANT_SURFACE] Plant '${p.id}' [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) grows out of the terrace floor ('${surf.id}') without a pot — a built terrace is not soil. Put it in a pot or move it onto soil.`,
          );
        }
      }
    } else if (isFurniture(p)) {
      if (waterHit) {
        violations.push(
          `[SET_FURNITURE_WATER] Furniture '${p.id}' (${p.kind}) [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) stands in water zone '${waterHit.id}' — a bench / table / chair in the gutter is a defect, not dressing. Move it onto dry ground.`,
        );
      } else if (voidHit) {
        violations.push(
          `[SET_FURNITURE_VOID] Furniture '${p.id}' (${p.kind}) [${p.locationId}] at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) stands over void zone '${voidHit.id}' — there is no floor under it.`,
        );
      }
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

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  const [breakdownPath, worldPath] = process.argv.slice(2);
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
}
