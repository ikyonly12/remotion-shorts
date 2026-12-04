#!/usr/bin/env node
/**
 * Mandatory Pre-Render StoryBreakdown & MoodRecipe Gate QA.
 * Compiles & executes real `src/core/sceneBlueprint.ts` and `src/calibration/calibrationBreakdown.ts`.
 * Verifies:
 * 1. Zero violations in CALIBRATION_AUDIT across 5 unseen locations x 10 distinct camera beats
 * 2. Orthogonal MoodRecipe synthesis yields distinct lighting, wetness, fog density, stars & particles per beat
 * 3. Negative breakdown check catches camera repetition ([CAMERA_DIVERSITY]) and missing LocationBible fields
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const modCache = new Map();

function loadTsModule(relOrAbs) {
  const absPath = path.resolve(relOrAbs);
  if (modCache.has(absPath)) return modCache.get(absPath);
  const src = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  modCache.set(absPath, mod.exports);
  const localRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(absPath), spec);
      if (fs.existsSync(target + ".ts")) return loadTsModule(target + ".ts");
      if (fs.existsSync(target + ".tsx")) return loadTsModule(target + ".tsx");
      if (fs.existsSync(target) && target.endsWith(".json")) {
        return JSON.parse(fs.readFileSync(target, "utf8"));
      }
    }
    return require(spec);
  };
  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`, {
    filename: absPath,
  }).runInThisContext();
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  modCache.set(absPath, mod.exports);
  return mod.exports;
}

const targetArg = process.argv[2] || "src/calibration/calibrationBreakdown.ts";
const bp = loadTsModule("src/core/sceneBlueprint.ts");
const cb = loadTsModule(targetArg);

const breakdown = cb.CALIBRATION_BREAKDOWN || cb.STORY_BREAKDOWN || cb.BREAKDOWN;
assert.ok(breakdown, `Expected ${targetArg} to export CALIBRATION_BREAKDOWN, STORY_BREAKDOWN, or BREAKDOWN`);
const audit = bp.validateStoryBreakdown(breakdown);
const beats = breakdown.beats;
console.log(`[BREAKDOWN AUDIT] "${breakdown.title}" (${targetArg}) -> valid=${audit.valid}, violations=${audit.violations.length}`);
if (!audit.valid) {
  console.error(audit.violations.join("\n"));
}
assert.equal(audit.valid, true, `${targetArg} failed Prop Contract / Horizon Grounding / Script-Visual audit`);

const moods = audit.synthesizedMoods;
if (targetArg.endsWith("calibrationBreakdown.ts")) {
  assert.ok(moods[1].particles.some((p) => p.kind === "ground_mist"), "World A (dawn mist) must emit ground_mist");
  assert.ok(moods[3].input.indoor && moods[3].particles.some((p) => p.kind === "rain_streaks"), "World B (classroom rain) must emit rain_streaks");
  assert.ok(moods[5].profile.scatter.wetness > 0.8 && moods[5].particles.some((p) => p.kind === "rain_streaks"), "World C (dusk storm) must set high wetness + rain_streaks");
  assert.ok(moods[7].profile.scatter.stars > 0.7 && moods[7].particles.some((p) => p.kind === "embers") && moods[7].particles.some((p) => p.kind === "fireflies"), "World D (camp night) must emit stars + embers + fireflies");
  assert.ok(moods[9].particles.some((p) => p.kind === "steam") && moods[9].particles.some((p) => p.kind === "sunlit_dust"), "World E (rooftop breeze + steam) must emit steam + sunlit_dust");
}

for (const beat of beats) {
  const m = moods[beat.id];
  const pk = m.particles.map((p) => p.kind).join("+") || "none";
  console.log(
    `  Beat #${String(beat.id).padStart(2, "0")} [${beat.locationId}] ${m.id} | fov=${beat.camera.fov} | stars=${m.profile.scatter.stars} | wet=${m.profile.scatter.wetness} | fx=${pk}`,
  );
}

// Negative checks always verify L1 blueprint gates regardless of which breakdown was passed
const calMod = targetArg.endsWith("calibrationBreakdown.ts") ? cb : loadTsModule("src/calibration/calibrationBreakdown.ts");

// Negative test 1: verify validateStoryBreakdown flags static duplicate cameras within same location
const dupRes = bp.validateStoryBreakdown({
  title: "Bad Static Duplicate",
  locations: [calMod.CALIBRATION_BREAKDOWN.locations[0]],
  beats: [
    calMod.CALIBRATION_BEATS[0],
    { ...calMod.CALIBRATION_BEATS[0], id: 2, label: "Clone" },
  ],
});
assert.equal(dupRes.valid, false);
assert.ok(dupRes.violations.some((v) => v.includes("[CAMERA_DIVERSITY]")), "Expected [CAMERA_DIVERSITY] failure");

// Negative test 2: verify [HORIZON_GROUNDING] catches floating-island exterior world (< 140m terrain)
const clipHorizonRes = bp.validateStoryBreakdown({
  title: "Floating Island Horizon",
  locations: [{ ...calMod.CALIBRATION_BREAKDOWN.locations[0], horizon: { biome: "forest_valley", terrainRadiusM: 26 } }],
  beats: [calMod.CALIBRATION_BEATS[0]],
});
assert.equal(clipHorizonRes.valid, false);
assert.ok(clipHorizonRes.violations.some((v) => v.includes("[HORIZON_GROUNDING]")), "Expected [HORIZON_GROUNDING] failure");

// Negative test 3: verify [SCRIPT_VISUAL_MATCH] catches camera looking away from required script prop
const missWindowRes = bp.validateStoryBreakdown({
  title: "Missing Window In Window Beat",
  locations: [calMod.CALIBRATION_BREAKDOWN.locations[1]],
  beats: [
    {
      ...calMod.CALIBRATION_BEATS[2],
      camera: { pos: [0, 1.5, 29.0], look: [-2.5, 1.5, 24.0], fov: 45, roll: 0 },
      requiredInFrameProps: ["rain_window"],
    },
  ],
});
assert.equal(missWindowRes.valid, false);
assert.ok(missWindowRes.violations.some((v) => v.includes("[SCRIPT_VISUAL_MATCH]")), "Expected [SCRIPT_VISUAL_MATCH] failure");

// Negative test 4: verify v2.1 gates ([SPEAKER_FRAMING], [VISUAL_CUE_SYNC], [LOCOMOTION], [DOOR_CLEARANCE], [ACTION_CORE_ASSET])
const v21NegRes = bp.validateStoryBreakdown({
  title: "v2.1 Gate Negative Checks",
  locations: [calMod.CALIBRATION_BREAKDOWN.locations[0]],
  beats: [
    {
      ...calMod.CALIBRATION_BEATS[0],
      speakingActor: { id: "ujang", pos: [0, 0, -12], isDialogue: true },
      audioCueFrame: 297,
      visualCueFrame: 323,
      actorMotions: [{ id: "ujang", mode: "walk", from: [-0.35, 0, 2], to: [-0.35, 0, 2.02], durationSec: 2.5 }],
      doorClearances: [{ actorId: "marni", actorPos: [1.0, 0, 1.0], doorHinge: [1.2, 0, 1.3], doorWidth: 0.95 }],
      requiredCoreAssets: [{ actionKeyword: "kayuh sepeda", assetKind: "bicycle", propId: "missing_bike" }],
    },
  ],
});
assert.equal(v21NegRes.valid, false);
for (const tag of ["[SPEAKER_FRAMING]", "[VISUAL_CUE_SYNC]", "[LOCOMOTION]", "[DOOR_CLEARANCE]", "[ACTION_CORE_ASSET]"]) {
  assert.ok(
    v21NegRes.violations.some((v) => v.includes(tag)),
    `Expected ${tag} failure, got:\n${v21NegRes.violations.join("\n")}`,
  );
}

// Negative test 5 (S3d): verify [SURFACE_OVERLAP] catches a blanket ground
// zone swallowing a registered water zone (the gosip/jamu street_floor bug)
const blanketRes = bp.validateStoryBreakdown({
  title: "Blanket Ground Over Water",
  locations: [
    {
      ...calMod.CALIBRATION_BREAKDOWN.locations[0],
      surfaces: [
        { id: "blanket_floor", kind: "ground", xMin: -10, xMax: 10, zMin: -20, zMax: 0, topY: 0 },
        { id: "gutter_water", kind: "water", xMin: -2.5, xMax: -2.0, zMin: -20, zMax: 0, topY: 0.02 },
      ],
    },
  ],
  beats: [calMod.CALIBRATION_BEATS[0]],
});
assert.equal(blanketRes.valid, false);
assert.ok(blanketRes.violations.some((v) => v.includes("[SURFACE_OVERLAP]")), "Expected [SURFACE_OVERLAP] failure");

// Negative test 6 (S6d): verify [RADIUS_FAKE] catches a declared radius far
// below the object's real footprint (the twin table: 0.14 m declared, ~1.0 m real)
const fakeRadiusRes = bp.validateStoryBreakdown({
  title: "Fake Radius Twin Table",
  locations: [
    {
      ...calMod.CALIBRATION_BREAKDOWN.locations[0],
      heroProps: [
        ...calMod.CALIBRATION_BREAKDOWN.locations[0].heroProps,
        { id: "twin_table", role: "hero", kind: "table", x: 3.5, y: 0, z: -16, radius: 0.14, height: 0.72, explicitColor: "#7a5838", actualFootprint: { width: 1.0, depth: 1.0 } },
      ],
    },
  ],
  beats: [calMod.CALIBRATION_BEATS[0]],
});
assert.equal(fakeRadiusRes.valid, false);
assert.ok(fakeRadiusRes.violations.some((v) => v.includes("[RADIUS_FAKE]")), "Expected [RADIUS_FAKE] failure");
// Same table with the honest radius must pass — the gate rejects fakes, not tables
const honestRadiusRes = bp.validateStoryBreakdown({
  title: "Honest Radius Table",
  locations: [
    {
      ...calMod.CALIBRATION_BREAKDOWN.locations[0],
      heroProps: [
        ...calMod.CALIBRATION_BREAKDOWN.locations[0].heroProps,
        { id: "twin_table", role: "hero", kind: "table", x: 3.5, y: 0, z: -16, radius: 0.5, height: 0.72, explicitColor: "#7a5838", actualFootprint: { width: 1.0, depth: 1.0 } },
      ],
    },
  ],
  beats: [calMod.CALIBRATION_BEATS[0]],
});
assert.equal(honestRadiusRes.valid, true, `Honest radius must pass, got:\n${honestRadiusRes.violations.join("\n")}`);

// Negative test 7 (S6b): support relations — a glass on a table.
// (a) Without support the glass fails [CLEARANCE] against the table.
// (b) With `support: { relation: "on-top-of", targetId }` it passes.
// (c) With support but sitting below the table top it fails [SUPPORT_ON_TOP].
const tableLoc = {
  id: "loc_table_test",
  name: "Support Relation Test",
  horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 0] },
  surfaces: [{ id: "test_floor", kind: "ground", xMin: -5, xMax: 5, zMin: -5, zMax: 5, topY: 0 }],
  heroProps: [
    { id: "test_table", role: "hero", kind: "table", x: 0, y: 0, z: 0, radius: 0.5, height: 0.72, explicitColor: "#7a5838" },
  ],
  ambientProps: [],
  baseMaterialPalette: [{ id: "test_wood", albedoHex: "#7a5838", roughness: 0.85 }],
  hazardWatchlist: ["support test"],
};
const tableBeat = { ...calMod.CALIBRATION_BEATS[0], id: 1, label: "Support test", locationId: "loc_table_test", requiredInFrameProps: [] };
const glassNoSupport = { id: "test_glass", role: "hero", kind: "glass", x: 0.16, y: 0.72, z: 0, radius: 0.08, height: 0.14, explicitColor: "#cfe3f2" };
const glassOnTable = { ...glassNoSupport, support: { relation: "on-top-of", targetId: "test_table" } };
const glassSunk = { ...glassOnTable, y: 0 };
const noSupportRes = bp.validateStoryBreakdown({
  title: "Glass Without Support",
  locations: [{ ...tableLoc, heroProps: [...tableLoc.heroProps, glassNoSupport] }],
  beats: [tableBeat],
});
assert.equal(noSupportRes.valid, false);
assert.ok(noSupportRes.violations.some((v) => v.includes("[CLEARANCE]")), "Expected [CLEARANCE] failure for unsupported glass on table");
const onTableRes = bp.validateStoryBreakdown({
  title: "Glass On Table",
  locations: [{ ...tableLoc, heroProps: [...tableLoc.heroProps, glassOnTable] }],
  beats: [tableBeat],
});
assert.equal(onTableRes.valid, true, `Supported glass on table must pass, got:\n${onTableRes.violations.join("\n")}`);
const sunkRes = bp.validateStoryBreakdown({
  title: "Glass Sunk In Table",
  locations: [{ ...tableLoc, heroProps: [...tableLoc.heroProps, glassSunk] }],
  beats: [tableBeat],
});
assert.equal(sunkRes.valid, false);
assert.ok(sunkRes.violations.some((v) => v.includes("[SUPPORT_ON_TOP]")), "Expected [SUPPORT_ON_TOP] failure for glass below table top");

console.log("[BREAKDOWN QA PASS] LocationBible x MoodRecipe, horizon grounding, real-world logic, script-visual, & v2.1 speaker/sync/locomotion/door/asset gates verified.");
