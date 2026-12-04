#!/usr/bin/env node
/**
 * Self-test for the S7 set-logic gate (`scripts/qa_set_logic.mjs`).
 *
 * Positive control: a clean breakdown + street pair passes with 0
 * violations. Negative controls: one broken thing per case, each MUST
 * fail with the exact violation code for its defect class. Run from the
 * repo root:
 *
 *   node scripts/qa_set_logic.test.mjs
 *
 * Exit 0 = every control behaved as expected; exit 1 = a control failed
 * (the gate passed something it must reject, or rejected something clean).
 */
import assert from "node:assert/strict";
import { auditSetLogic } from "./qa_set_logic.mjs";

// One replayable street: kampung_jawa_tradisional, lengthM 40, gutter
// OPTED IN, hero lot RIGHT → gutter on the LEFT (x ≈ -2.29, water
// [-2.51, -2.07]), road edge 2.85, hero lot centre (5.3, -4).
const WORLD_TXT = `
import { createVillageStreet } from "../../core/architecture";
const street = createVillageStreet({
  key: "tst",
  archetype: "kampung_jawa_tradisional",
  assets,
  seed: 20261207,
  lengthM: 40,
  withDrainGutter: true,
  reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
});
`;

const STREET_SURFACES = [
  { id: "tst_road_a", kind: "road", xMin: -2.85, xMax: -2.63, zMin: -20, zMax: 20, topY: 0.006 },
  { id: "tst_road_b", kind: "road", xMin: -1.95, xMax: 2.85, zMin: -20, zMax: 20, topY: 0.006 },
  { id: "tst_gutter_water", kind: "water", xMin: -2.51, xMax: -2.07, zMin: -20, zMax: 20, topY: 0.025 },
  { id: "tst_ground_west", kind: "ground", xMin: -13, xMax: -2.85, zMin: -22, zMax: 22, topY: -0.02 },
  { id: "tst_ground_east", kind: "ground", xMin: 2.85, xMax: 13, zMin: -22, zMax: 22, topY: -0.02 },
  { id: "tst_lot_right", kind: "terrace", xMin: 3.2, xMax: 7.4, zMin: -7, zMax: -1, topY: 0 },
];

function baseBreakdown(extra = {}) {
  return {
    title: "Set-logic self-test",
    locations: [
      {
        id: "street_t",
        name: "Test street",
        horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -4] },
        surfaces: [...STREET_SURFACES],
        heroProps: [
          { id: "warung_t", role: "hero", kind: "shop", x: 5.3, y: 0, z: -4, radius: 1.3, height: 3.9, explicitColor: "#a85a3a" },
          { id: "meja_t", role: "hero", kind: "table", x: 4.2, y: 0, z: -2.2, radius: 0.3, height: 0.72, explicitColor: "#7a5838" },
        ],
        ambientProps: [
          { id: "kursi_t", role: "ambient", kind: "chair", x: 5.2, y: 0, z: -2, radius: 0.2, height: 0.86, explicitColor: "#6b4a2c" },
          { id: "pot_anthurium_t", role: "ambient", kind: "plant", x: 3.3, y: 0, z: -0.5, radius: 0.2, height: 0.68, explicitColor: "#2e6b34" },
        ],
        baseMaterialPalette: [],
        hazardWatchlist: [],
        ...(extra.location ?? {}),
      },
    ],
    beats: [],
  };
}

const BASE_MODULE = {
  BU_SITI_BASE: [5.3, 0, -2.5], // on the lot terrace — dry
  PAK_RT_BASE: [0, 0, -4], // on the road — dry
};

let passed = 0;
function check(name, fn) {
  fn();
  passed += 1;
  console.log(`  PASS ${name}`);
}
function expectViolation(res, code, name) {
  assert.ok(
    res.violations.some((v) => v.startsWith(code)),
    `${name}: expected a ${code} violation, got:\n${res.violations.join("\n") || "(none)"}`,
  );
}

// 1. Positive control: the clean pair passes.
check("clean pair passes (0 violations)", () => {
  const res = auditSetLogic(baseBreakdown(), BASE_MODULE, WORLD_TXT);
  assert.equal(res.violations.length, 0, `Clean pair must pass, got:\n${res.violations.join("\n")}`);
  assert.equal(res.streets, 1);
  assert.equal(res.staging, 2);
  assert.equal(res.heroLots, 1);
});

// 2. Plant in the gutter water.
check("plant in gutter water fails [SET_PLANT_SURFACE]", () => {
  const bd = baseBreakdown();
  bd.locations[0].ambientProps.push({ id: "fern_gutter", role: "ambient", kind: "plant", x: -2.29, y: 0, z: -4, radius: 0.2, height: 0.6, explicitColor: "#2e6b34" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_PLANT_SURFACE]", "plant-in-water");
});

// 3. Bare plant growing through the plank deck (J4 class).
check("bare plant on deck fails [SET_PLANT_SURFACE]", () => {
  const bd = baseBreakdown();
  bd.locations[0].surfaces.push({ id: "plank_deck", kind: "deck", xMin: -2.85, xMax: 2.85, zMin: -20, zMax: 20, topY: 0.05 });
  bd.locations[0].ambientProps.push({ id: "sprout_deck", role: "ambient", kind: "plant", x: 0, y: 0, z: 0, radius: 0.2, height: 0.5, explicitColor: "#2e6b34" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_PLANT_SURFACE]", "plant-on-deck");
});

// 4. Bare plant sprouting from the indoor tile floor (J5 class).
check("bare plant on interior floor fails [SET_PLANT_SURFACE]", () => {
  const bd = baseBreakdown();
  bd.locations[0].surfaces.push({ id: "warung_floor", kind: "interior_floor", xMin: 4, xMax: 6.5, zMin: -6, zMax: -2, topY: 0.02 });
  bd.locations[0].ambientProps.push({ id: "sprout_indoor", role: "ambient", kind: "plant", x: 5.5, y: 0, z: -4, radius: 0.15, height: 0.4, explicitColor: "#2e6b34" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_PLANT_SURFACE]", "plant-indoors");
});

// 5. Bare plant growing through the carriageway.
check("bare plant on road fails [SET_PLANT_SURFACE]", () => {
  const bd = baseBreakdown();
  bd.locations[0].ambientProps.push({ id: "weed_road", role: "ambient", kind: "plant", x: 0, y: 0, z: 0, radius: 0.2, height: 0.5, explicitColor: "#2e6b34" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_PLANT_SURFACE]", "plant-on-road");
});

// 6. Potted plant on a deck is fine (the pot is the soil).
check("potted plant on deck passes", () => {
  const bd = baseBreakdown();
  bd.locations[0].surfaces.push({ id: "plank_deck", kind: "deck", xMin: -2.85, xMax: 2.85, zMin: -20, zMax: 20, topY: 0.05 });
  bd.locations[0].ambientProps.push({ id: "pot_fern_deck", role: "ambient", kind: "plant", x: 0, y: 0, z: 0, radius: 0.2, height: 0.6, explicitColor: "#2e6b34" });
  const res = auditSetLogic(bd, BASE_MODULE, WORLD_TXT);
  assert.equal(res.violations.length, 0, `Potted plant on deck must pass, got:\n${res.violations.join("\n")}`);
});

// 7. Bench in the gutter water (jamu J2 / twin stool class).
check("bench in gutter water fails [SET_FURNITURE_WATER]", () => {
  const bd = baseBreakdown();
  bd.locations[0].ambientProps.push({ id: "bangku_gutter", role: "ambient", kind: "bench", x: -2.29, y: 0, z: -4, radius: 0.5, height: 0.45, explicitColor: "#6b4a2c" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_FURNITURE_WATER]", "bench-in-water");
});

// 8. Table over a declared void.
check("table over void fails [SET_FURNITURE_VOID]", () => {
  const bd = baseBreakdown();
  bd.locations[0].surfaces.push({ id: "floor_hole", kind: "void", xMin: 4, xMax: 5, zMin: -3, zMax: -2, topY: 0 });
  bd.locations[0].heroProps.push({ id: "meja_void", role: "hero", kind: "table", x: 4.5, y: 0, z: -2.5, radius: 0.3, height: 0.72, explicitColor: "#7a5838" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_FURNITURE_VOID]", "table-on-void");
});

// 9. Generic prop in an episode-declared pond.
check("sign in declared pond fails [SET_WATER_PROP]", () => {
  const bd = baseBreakdown();
  bd.locations[0].surfaces.push({ id: "kolam", kind: "water", xMin: -1, xMax: 1, zMin: 5, zMax: 7, topY: 0.02 });
  bd.locations[0].ambientProps.push({ id: "papan_kolam", role: "ambient", kind: "sign", x: 0, y: 0, z: 6, radius: 0.2, height: 1.0, explicitColor: "#8a623c" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_WATER_PROP]", "sign-in-pond");
});

// 10. Character standing IN the gutter (jamu J1 class).
check("character in gutter fails [SET_CHARACTER_GUTTER]", () => {
  const mod = { ...BASE_MODULE, BU_SITI_BASE: [-2.29, 0, -4] };
  expectViolation(auditSetLogic(baseBreakdown(), mod, WORLD_TXT), "[SET_CHARACTER_GUTTER]", "character-in-gutter");
});

// 11. Character balancing on the gutter lip (gosip G3 class).
check("character on gutter lip fails [SET_CHARACTER_GUTTER]", () => {
  const mod = { ...BASE_MODULE, BU_SITI_BASE: [-2.6, 0, -4] };
  expectViolation(auditSetLogic(baseBreakdown(), mod, WORLD_TXT), "[SET_CHARACTER_GUTTER]", "character-on-lip");
});

// 12. Character on the road 0.8 m from the gutter is fine.
check("character on road near gutter passes", () => {
  const mod = { ...BASE_MODULE, BU_SITI_BASE: [-1.5, 0, -4] };
  const res = auditSetLogic(baseBreakdown(), mod, WORLD_TXT);
  assert.equal(res.violations.length, 0, `Road staging near the gutter must pass, got:\n${res.violations.join("\n")}`);
});

// 13. Warung with a pond between road and lot, no bridge (J1/G3 access class).
check("lot without dry-land access fails [SET_LOT_ACCESS]", () => {
  const bd = baseBreakdown();
  bd.locations[0].surfaces.push({ id: "kolam_depan_warung", kind: "water", xMin: 1.0, xMax: 2.0, zMin: -6, zMax: -2, topY: 0.02 });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_LOT_ACCESS]", "lot-no-access");
});

// 14. Same pond, bridged by a deck over the crossing → access OK.
check("lot with a bridged crossing passes", () => {
  const bd = baseBreakdown();
  bd.locations[0].surfaces.push({ id: "kolam_depan_warung", kind: "water", xMin: 1.0, xMax: 2.0, zMin: -6, zMax: -2, topY: 0.02 });
  bd.locations[0].surfaces.push({ id: "jembatan_kayu", kind: "deck", xMin: 0.5, xMax: 2.5, zMin: -5.2, zMax: -2.8, topY: 0.1 });
  const res = auditSetLogic(bd, BASE_MODULE, WORLD_TXT);
  assert.equal(res.violations.length, 0, `Bridged lot access must pass, got:\n${res.violations.join("\n")}`);
});

// 15. No staging positions at all → warning, not a silent skip.
check("no staging warns [SET_NO_STAGING]", () => {
  const res = auditSetLogic(baseBreakdown(), {}, WORLD_TXT);
  assert.equal(res.violations.length, 0);
  assert.ok(res.warnings.some((w) => w.includes("[SET_NO_STAGING]")), `Expected [SET_NO_STAGING] warning, got:\n${res.warnings.join("\n")}`);
});

// 16. Potted plant on the road SHOULDER (x=2.55, carriageway ends at
// 1.95) is fine — the road zone is carriageway + shoulder.
check("potted plant on road shoulder passes", () => {
  const bd = baseBreakdown();
  bd.locations[0].ambientProps.push({ id: "pot_shoulder", role: "ambient", kind: "plant", x: 2.55, y: 0, z: -1.2, radius: 0.2, height: 0.6, explicitColor: "#2e6b34" });
  const res = auditSetLogic(bd, BASE_MODULE, WORLD_TXT);
  assert.equal(res.violations.length, 0, `Shoulder pot must pass, got:\n${res.violations.join("\n")}`);
});

// 17. Potted plant in the CARRIAGEWAY proper (x=0) blocks traffic.
check("potted plant in carriageway fails [SET_PLANT_SURFACE]", () => {
  const bd = baseBreakdown();
  bd.locations[0].ambientProps.push({ id: "pot_carriageway", role: "ambient", kind: "plant", x: 0, y: 0, z: 0, radius: 0.2, height: 0.6, explicitColor: "#2e6b34" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_PLANT_SURFACE]", "pot-in-carriageway");
});

// 18. Bare plant on the shoulder still fails — it "sprouts" from pavement.
check("bare plant on road shoulder fails [SET_PLANT_SURFACE]", () => {
  const bd = baseBreakdown();
  bd.locations[0].ambientProps.push({ id: "weed_shoulder", role: "ambient", kind: "plant", x: 2.55, y: 0, z: -1.2, radius: 0.2, height: 0.5, explicitColor: "#2e6b34" });
  expectViolation(auditSetLogic(bd, BASE_MODULE, WORLD_TXT), "[SET_PLANT_SURFACE]", "bare-plant-on-shoulder");
});

// 19. Undeclared fern literal in the gutter (jamu J3 class) fails
// [SET_PLANT_SURFACE] — the template name carries the kind.
check("undeclared fern literal in gutter fails [SET_PLANT_SURFACE]", () => {
  const world = `${WORLD_TXT}\nroot.add(placeCC0Model(assets.glbs.fern_02, { pos: [-2.15, 0, -12.8], targetHeight: 0.62 }));\n`;
  expectViolation(auditSetLogic(baseBreakdown(), BASE_MODULE, world), "[SET_PLANT_SURFACE]", "fern-literal-in-gutter");
});

// 20. A literal that matches a declared prop (within 0.75 m) is the
// SAME object — the declared check covers it, no double report.
check("literal matching a declared prop is not double-reported", () => {
  const bd = baseBreakdown();
  bd.locations[0].ambientProps.push({ id: "pot_shoulder_declared", role: "ambient", kind: "plant", x: 2.55, y: 0, z: -1.2, radius: 0.2, height: 0.6, explicitColor: "#2e6b34" });
  const world = `${WORLD_TXT}\nroot.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [2.55, 0, -1.2], targetHeight: 0.68 }));\n`;
  const res = auditSetLogic(bd, BASE_MODULE, world);
  assert.equal(res.violations.length, 0, `Declared potted shoulder plant + matching literal must pass, got:\n${res.violations.join("\n")}`);
});

console.log(`[SET LOGIC SELF-TEST PASS] ${passed}/20 controls behaved as expected.`);
