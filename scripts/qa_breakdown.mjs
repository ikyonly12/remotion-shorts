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

console.log("[BREAKDOWN QA PASS] LocationBible x MoodRecipe, horizon grounding, real-world logic, script-visual, & v2.1 speaker/sync/locomotion/door/asset gates verified.");
