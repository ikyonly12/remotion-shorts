#!/usr/bin/env node
/**
 * Deterministic Prop Scale & Placement Contract QA test suite.
 * Compiles & executes the real `src/core/propContract.ts` logic via TypeScript `transpileModule`,
 * validating:
 * 1. Canonical 2D umbrella canopy vs head scale (`CANONICAL_PROP_SCALE` >= 2.0x headWidth)
 * 2. Signboard textures clamp bright `#f6f0dc` / `#ffffff` defaults when weathered
 * 3. Real `validateAndSnapProps` catches `[WATER_CLIP]`, `[DECK_OVERHANG]`, `[CLEARANCE]`, `[SILHOUETTE]`, `[SCALE]`, `[COLOR]`
 * 4. Real `snapOnSurface` moves overhanging/rail-colliding props strictly inside solid surface footprint
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);

function loadTsModule(relPath) {
  const absPath = path.resolve(relPath);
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
  const localRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(absPath), spec);
      if (fs.existsSync(target + ".ts")) return loadTsModule(target + ".ts");
      if (fs.existsSync(target + ".tsx")) return loadTsModule(target + ".tsx");
    }
    return require(spec);
  };
  const fn = new vm.Script(`(function(exports, require, module, __filename, __dirname) {\n${outputText}\n})`, {
    filename: absPath,
  }).runInThisContext();
  fn(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
  return mod.exports;
}

// 1. Canonical umbrella >= 2.0x head width in toon.ts
const toonSrc = fs.readFileSync("src/core/toon.ts", "utf8");
const headM = toonSrc.match(/headWidthU:\s*([\d.]+)/);
const umbM = toonSrc.match(/umbrellaSpanU:\s*([\d.]+)/);
assert.ok(headM && umbM, "Expected CANONICAL_PROP_SCALE bounds in src/core/toon.ts");
const ratio = Number(umbM[1]) / Number(headM[1]);
console.log(`[SCALE QA] umbrellaSpan=${umbM[1]}u / headWidth=${headM[1]}u -> ratio=${ratio.toFixed(2)}x`);
assert.ok(ratio >= 2.0, `Umbrella ratio too small (${ratio.toFixed(2)}x < 2.0x head)`);

// 2. Weathered signboards clamp bright `#f6f0dc` / `#ffffff` backgrounds
const texSrc = fs.readFileSync("src/core/textures.ts", "utf8");
assert.ok(texSrc.includes("resolvedBg") && texSrc.includes("#b0a388"), "Expected weathered signboard matte clamp in textures.ts");

// 3. Execute real `propContract.ts` validators
const contract = loadTsModule("src/core/propContract.ts");

const surfaces = [
  { id: "pier_deck", kind: "deck", xMin: -1.17, xMax: 1.17, zMin: -6.0, zMax: 2.0, topY: 0.42 },
  { id: "harbor_water", kind: "water", xMin: -25.0, xMax: 25.0, zMin: -25.0, zMax: 25.0, topY: -0.45 },
];

// 3a. Negative test: verify all 6 contract rules catch invalid placements
const badCam = { pos: [0, 1.5, 4.0], look: [0, 1.2, -2.0], fov: 48 };
const badProps = [
  { id: "stall_water", role: "hero", kind: "stall", x: -1.85, z: -1.5, radius: 0.45, explicitColor: "#ffffff" },
  { id: "sign_overhang", role: "ambient", kind: "sign", x: 1.15, z: -1.5, radius: 0.25, explicitColor: "#9c8266" },
  { id: "bench_a", role: "hero", kind: "bench", x: 0.0, z: -2.0, radius: 0.4, height: 1.0, explicitColor: "#8c6d4f" },
  { id: "sign_overlap", role: "hero", kind: "sign", x: 0.02, z: -2.2, radius: 0.25, height: 1.0, explicitColor: "#9c8266" },
  { id: "tiny_umb", role: "ambient", kind: "umbrella", x: -0.6, z: -0.2, radius: 0.2, scaleVsHead: 1.18, explicitColor: "#324c66" },
  { id: "house_on_rails", role: "ambient", kind: "house", x: 2.6, z: 0.5, radius: 0.8, height: 3.0, explicitColor: "#b89b78" },
];
const corridors = [{ id: "rail", axis: "x", centerCoord: 0, halfWidth: 1.45, structureSetback: 3.8 }];
const badRes = contract.validateAndSnapProps(surfaces, badProps, { camSpec: badCam, hazardCorridors: corridors });
const joined = badRes.violations.join("\n");
for (const gate of ["[COLOR]", "[WATER_CLIP]", "[DECK_OVERHANG]", "[CLEARANCE]", "[SILHOUETTE]", "[SCALE]", "[REAL_WORLD_LOGIC]"]) {
  assert.ok(joined.includes(gate), `Expected validator to catch ${gate}, got:\n${joined}`);
}
console.log(`[NEGATIVE GATES QA] All 7 contract & logic gates tripped cleanly (${badRes.violations.length} violations).`);

// 3b. Positive test: `snapOnSurface` moves sign/stall safely inside pier deck & passes with 0 violations
const deck = surfaces[0];
const snappedStall = contract.snapOnSurface(deck, -1.85, -1.5, 0.42);
const snappedSign = contract.snapOnSurface(deck, 1.15, -3.2, 0.22);
const goodProps = [
  { id: "hero_stall", role: "hero", kind: "stall", x: snappedStall.x, z: snappedStall.z, radius: 0.42, height: 1.8, explicitColor: "#8c6244" },
  { id: "dock_sign", role: "hero", kind: "sign", x: snappedSign.x, z: snappedSign.z, radius: 0.22, height: 1.4, explicitColor: "#b0a388" },
  { id: "rain_umb", role: "ambient", kind: "umbrella", x: 0.45, z: -0.5, radius: 0.25, height: 1.5, scaleVsHead: 2.14, explicitColor: "#2d4c68" },
];
const goodRes = contract.validateAndSnapProps(surfaces, goodProps, { camSpec: badCam });
assert.equal(goodRes.violations.length, 0, `Expected 0 violations after snapOnSurface, got:\n${goodRes.violations.join("\n")}`);
assert.equal(goodRes.snapped[0].snappedY, 0.42, "Expected snappedY to anchor cleanly to deck topY");
const visPts = contract.extractHeroVisibilityTargets(goodProps);
assert.equal(visPts.length, 2, "Expected 2 hero visibility targets extracted");

// 4. v2.1.0 engine capabilities: lip-sync, locomotionPhase, auto-DoF scaling, vehicle/practical modules
const toon = loadTsModule("src/core/toon.ts");
const testWords = [
  { word: "Halo", s: 1.0, e: 1.45, speaker: "ujang", mood: "dialogue" },
  { word: "Bentar", s: 1.5, e: 1.95, speaker: "ujang", mood: "dialogue" },
];
const lipActive = toon.speechLipAt(1.2, testWords, "ujang");
const lipOther = toon.speechLipAt(1.2, testWords, "marni");
const lipGap = toon.speechLipAt(0.2, testWords, "ujang");
assert.equal(lipActive.speaking, true, "Expected speechLipAt speaking=true inside speaker word");
assert.ok(lipActive.mouth, "Expected non-empty mouth shape during active speech");
assert.equal(lipOther.speaking, false, "Expected other speaker to stay silent during ujang word");
assert.equal(lipGap.speaking, false, "Expected silence during non-word gap");
assert.ok(toonSrc.includes('"ride_bike"') && toonSrc.includes('"ride_moto"'), "Expected ride_bike/ride_moto poses in toon.ts");

const camMod = loadTsModule("src/core/camera.ts");
const mcuDof = camMod.computeAutoDofCInf(3.2, 40, 12.5);
const wideDof = camMod.computeAutoDofCInf(11.0, 68, 12.5);
assert.ok(mcuDof >= 10.5 && mcuDof > wideDof * 1.6, `Expected strong portrait DoF (${mcuDof}) > wide (${wideDof})`);
const spCam = camMod.speakerCloseShot({ speakerBase: [0, 0, 0], progress: 0.5 });
assert.ok(spCam.fov <= 42 && spCam.pos[2] < 3.0, "Expected speakerCloseShot MCU framing");

const subSrc = fs.readFileSync("src/core/Subtitles.tsx", "utf8");
assert.ok(subSrc.includes("if (!active && !watermark) return null"), "Expected watermark decoupled from subtitle active guard");
assert.ok(fs.existsSync("src/core/vehicles.ts") && fs.existsSync("src/core/practicals.ts"), "Expected v2.1 vehicles.ts & practicals.ts in src/core/");

console.log("[CONTRACT QA PASS] Real propContract.ts + v2.1 lip-sync, DoF, speaker MCU, watermark & vehicle/practical gates verified.");
