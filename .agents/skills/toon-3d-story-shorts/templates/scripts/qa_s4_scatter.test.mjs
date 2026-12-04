#!/usr/bin/env node
/**
 * Self-test for Stage 4 / S4 (keep-out zones + plant species).
 *
 *   node scripts/qa_s4_scatter.test.mjs
 *
 * Exit 0 = every control behaved as expected; exit 1 = a control failed.
 *
 * Controls (each MUST reject / drop what it must, and keep what is legal):
 *  1. `computeStreetKeepOutZones` derives road / gutter / hero-lot /
 *     staging zones from the pure surface plan (gutter on the FAR side
 *     from the hero lot); a carriageway point is inside keep-out, a
 *     porch point is outside it.
 *  2. `filterPlantSpecs` (the shared scatter filter): a land plant on
 *     water is dropped, on ground kept, in a keep-out zone dropped; a
 *     water plant (`reed`) on dry land is dropped, in water kept; a bare
 *     plant on a terrace is dropped, a potted one kept.
 *  3. Foliage builders (`createOrganicBushCluster`) and
 *     `scatterPBRGutterWeeds` honour the filter: bad specs never become
 *     instances.
 *  4. `placeCC0Model` with a `species` throws `[PLANT_SPECIES]` for a
 *     bare land plant on a terrace and for a water plant on dry land.
 *  5. `createHorizonEnvironment` skips trees / shrubs inside a keep-out
 *     zone (world coordinates).
 *  6. A headless `createVillageStreet` build (fake GLB stand-ins) places
 *     its OWN porch / garden-gap scatter entirely outside keep-out and
 *     on legal surfaces — `scatterReport.placed` proves it, and nothing
 *     is dropped for the test street.
 */
import assert from "node:assert/strict";
import * as THREE from "three";
import { loadTsModule } from "./qa_world_audit.mjs";

const arch = loadTsModule("src/core/architecture.ts");
const plantSpecies = loadTsModule("src/core/plantSpecies.ts");
const keepOutMod = loadTsModule("src/core/keepOut.ts");
const registryMod = loadTsModule("src/core/surfaceRegistry.ts");
const foliage = loadTsModule("src/core/foliage.ts");
const pbrProps = loadTsModule("src/core/pbrProps.ts");
const horizon = loadTsModule("src/core/horizon.ts");
const glb = loadTsModule("src/core/glbRegistry.ts");

// One replayable street: kampung_jawa_tradisional, lengthM 40, gutter
// OPTED IN, hero lot RIGHT → gutter on the LEFT (water x ≈ [-2.51, -2.07]),
// lot centre (5.3, -4), road halfWidth 1.95, wallFaceDist 4.10.
const STREET_OPTS = {
  key: "tst",
  archetype: "kampung_jawa_tradisional",
  seed: 20261207,
  lengthM: 40,
  withDrainGutter: true,
  reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
};
const plan = arch.computeStreetSurfaceZones(STREET_OPTS);
const keepOut = keepOutMod.computeStreetKeepOutZones(plan);
const registry = registryMod.registryFromZones(plan.zones);

// ---- (1) keep-out zones derived from the plan ----
const reasons = new Set(keepOut.map((k) => k.reason));
for (const r of ["road", "gutter", "hero_lot", "staging"]) {
  assert.ok(reasons.has(r), `Expected a '${r}' keep-out zone, got: ${[...reasons].join(", ")}`);
}
const gutterKo = keepOut.find((k) => k.reason === "gutter");
assert.ok(gutterKo.xMax < 0, `Gutter keep-out must be on the LEFT (far from the right hero lot), got x [${gutterKo.xMin}, ${gutterKo.xMax}]`);
assert.ok(keepOutMod.isInKeepOut(keepOut, 0, 0), "Carriageway centre (0, 0) must be inside a keep-out zone");
assert.ok(!keepOutMod.isInKeepOut(keepOut, 3.05, 10), "Porch point (3.05, 10) must be OUTSIDE every keep-out zone");
assert.ok(keepOutMod.isInKeepOut(keepOut, 5.3, -4), "Hero lot centre (5.3, -4) must be inside a keep-out zone");
assert.ok(keepOutMod.isInKeepOut(keepOut, 2.0, -4), "Staging corridor (2.0, -4) must be inside a keep-out zone");
assert.throws(
  () => keepOutMod.checkKeepOut(keepOut, { id: "test_plant", x: 0, z: 0 }),
  /\[KEEPOUT\]/,
  "checkKeepOut must throw [KEEPOUT] for a carriageway point",
);

// ---- (2) the shared scatter filter ----
const filt = (specs, opts) => plantSpecies.filterPlantSpecs(specs, opts);
const waterPt = { pos: [-2.29, 0, 0] }; // inside the gutter water
const groundPt = { pos: [3.05, 0, 10] }; // porch soil
const roadPt = { pos: [0, 0, 5] }; // carriageway
const terracePt = { pos: [5.3, 0, -4] }; // hero-lot terrace
let res = filt([waterPt], { surfaceRegistry: registry, species: "anthurium" });
assert.equal(res.kept.length, 0, "Land plant on water must be dropped");
assert.ok(res.dropped[0].reason.includes("[PLANT_SPECIES]"), `Expected [PLANT_SPECIES], got: ${res.dropped[0].reason}`);
res = filt([groundPt], { surfaceRegistry: registry, species: "anthurium" });
assert.equal(res.kept.length, 1, "Land plant on soil must be kept");
res = filt([roadPt], { surfaceRegistry: registry, keepOutZones: keepOut, species: "anthurium" });
assert.equal(res.kept.length, 0, "Plant in the carriageway keep-out must be dropped");
assert.ok(res.dropped[0].reason.includes("[KEEPOUT]"), `Expected [KEEPOUT], got: ${res.dropped[0].reason}`);
res = filt([groundPt], { surfaceRegistry: registry, species: "reed", onWater: false });
assert.equal(res.kept.length, 0, "Water plant on dry land must be dropped");
assert.ok(res.dropped[0].reason.includes("[PLANT_SPECIES]"), `Expected [PLANT_SPECIES] for reed on land, got: ${res.dropped[0].reason}`);
res = filt([waterPt], { surfaceRegistry: registry, species: "reed", onWater: true });
assert.equal(res.kept.length, 1, "Water plant in water must be kept");
res = filt([terracePt], { surfaceRegistry: registry, species: "anthurium", potted: false });
assert.equal(res.kept.length, 0, "Bare land plant on a terrace must be dropped");
res = filt([terracePt], { surfaceRegistry: registry, species: "anthurium", potted: true });
assert.equal(res.kept.length, 1, "Potted land plant on a terrace must be kept");
res = filt([groundPt], { surfaceRegistry: registry, species: "fern" });
assert.equal(res.kept.length, 1, "Fern on soil must be kept");

// ---- (3) foliage builders + gutter weeds honour the filter ----
const bushGroup = foliage.createOrganicBushCluster(
  [
    { pos: [3.05, 0, 10], scale: 1 },
    { pos: [-2.29, 0, 0], scale: 1 },
  ],
  { surfaceRegistry: registry, keepOutZones: keepOut },
);
let bushInstances = 0;
bushGroup.traverse((o) => { if (o.isInstancedMesh) bushInstances = Math.max(bushInstances, o.count); });
assert.equal(bushInstances, 1, `Bush cluster must instance only the legal spec (1), got ${bushInstances}`);
const weeds = pbrProps.scatterPBRGutterWeeds({}, -20, 20, [-2.29, 3.2], {
  surfaceRegistry: registry,
  keepOutZones: keepOut,
});
let weedInstances = 0;
weeds.traverse((o) => { if (o.isInstancedMesh) weedInstances = Math.max(weedInstances, o.count); });
assert.ok(weedInstances > 0, "Weeds on the soil strip (x=3.2) must survive");
assert.ok(weedInstances < 88, `Weeds over the water (x=-2.29) must be dropped, got ${weedInstances} instances (max 88)`);

// ---- (4) placeCC0Model species rejection ----
assert.throws(
  () => glb.placeCC0Model(undefined, { pos: [5.3, 0, -4], surfaceRegistry: registry, species: "anthurium", label: "anthurium_test" }),
  /\[PLANT_SPECIES\]/,
  "Bare anthurium on a terrace must throw [PLANT_SPECIES]",
);
assert.throws(
  () => glb.placeCC0Model(undefined, { pos: [3.05, 0, 10], surfaceRegistry: registry, species: "reed", onWater: true, label: "reed_test" }),
  /\[PLANT_SPECIES\]/,
  "Water plant on dry soil must throw [PLANT_SPECIES]",
);
assert.doesNotThrow(
  () => glb.placeCC0Model(undefined, { pos: [3.05, 0, 10], surfaceRegistry: registry, species: "fern", label: "fern_test" }),
  "Fern on soil must place cleanly",
);

// ---- (5) horizon keep-out guard ----
const hzPlain = horizon.createHorizonEnvironment({
  key: "hz_test",
  biome: "forest_valley",
  assets: { pbr: {}, glbs: {} },
});
let plainTrees = 0;
hzPlain.traverse((o) => { if (o.isInstancedMesh) plainTrees = Math.max(plainTrees, o.count); });
assert.ok(plainTrees > 0, "Plain horizon must have trees");
const hzGuarded = horizon.createHorizonEnvironment({
  key: "hz_test",
  biome: "forest_valley",
  assets: { pbr: {}, glbs: {} },
  keepOut: [{ id: "ko_all", reason: "road", xMin: -250, xMax: 250, zMin: -250, zMax: 250 }],
});
let guardedTrees = 0;
hzGuarded.traverse((o) => { if (o.isInstancedMesh) guardedTrees = Math.max(guardedTrees, o.count); });
assert.equal(guardedTrees, 0, `Horizon with a blanket keep-out must plant zero trees, got ${guardedTrees}`);

// ---- (6) the builder's OWN scatter complies (headless street build) ----
const fakeGlb = () => new THREE.Group();
const street = arch.createVillageStreet({
  ...STREET_OPTS,
  assets: {
    pbr: {},
    glbs: {
      anthurium_botany_01: fakeGlb(),
      fern_02: fakeGlb(),
      exterior_aircon_unit: fakeGlb(),
      utility_box_01: fakeGlb(),
      metal_trash_can: fakeGlb(),
      woodenchair_01: fakeGlb(),
      water_manhole_cover: fakeGlb(),
    },
  },
});
assert.ok(street.scatterReport.placed.length > 0, "Test street must place porch/garden plants");
// Stage 5 (lot-margin titipan): the house before the hero lot used to
// end 1.62 m INSIDE the lot's z-span (the old 2.6 m lot trigger fired
// too late), so its porch plant crowded the lot front and the filter
// CORRECTLY dropped it (that drop was the old expectation: exactly 1).
// The trigger now clears the widest house (MAX_HOUSE_WIDTH_M = 7.4 m),
// the house ends before the lot, and its porch plant is placed legally
// — ZERO drops on this street. A drop here would mean the lot fix
// regressed; the [ARCHETYPE_LOT_OVERLAP] gate check in
// `qa_archetype.mjs` guards the same invariant headlessly.
assert.equal(
  street.scatterReport.dropped.length,
  0,
  `Test street scatter must drop nothing (the lot fix keeps every porch plant legal), dropped:\n${street.scatterReport.dropped.map((d) => `  - ${d.species} (${d.x.toFixed(2)}, ${d.z.toFixed(2)}) ${d.reason}`).join("\n")}`,
);
assert.ok(
  street.scatterReport.dropped.every((d) => /\[KEEPOUT\]|\[PLANT_SPECIES\]/.test(d.reason)),
  "Every dropped scatter candidate must carry a keep-out / species reason",
);
for (const p of street.scatterReport.placed) {
  assert.ok(!keepOutMod.isInKeepOut(street.keepOut, p.x, p.z), `Placed ${p.species} at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) is inside a keep-out zone`);
  const zone = registry.resolve(p.x, p.z, false);
  assert.ok(zone && zone.kind === "ground", `Placed ${p.species} at (${p.x.toFixed(2)}, ${p.z.toFixed(2)}) resolves to ${zone?.kind ?? "nothing"}, expected ground`);
}
assert.ok(street.keepOut.some((k) => k.reason === "door"), "Street keep-out list must include per-house door zones");

console.log(
  `[S4 SCATTER PASS] keep-out zones=${keepOut.length} (road/gutter/lot/staging + ${street.keepOut.filter((k) => k.reason === "door").length} doors), ` +
  `street scatter placed=${street.scatterReport.placed.length} dropped=${street.scatterReport.dropped.length}, ` +
  `bush kept=1/2, weeds kept=${weedInstances}, horizon guarded=0 trees.`,
);
