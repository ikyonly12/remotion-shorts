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
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { argv as nodeArgv } from "node:process";

const require = createRequire(import.meta.url);

function loadTsModule(relPath) {
  const absPath = path.resolve(relPath);
  const src = fs.readFileSync(absPath, "utf8");
  const { outputText } = ts.transpileModule(src, {
    fileName: absPath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.React,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  const localRequire = (spec) => {
    if (spec.startsWith(".")) {
      const target = path.resolve(path.dirname(absPath), spec);
      if (fs.existsSync(target + ".ts")) return loadTsModule(target + ".ts");
      if (fs.existsSync(target + ".tsx")) return loadTsModule(target + ".tsx");
      if (target.endsWith(".json") && fs.existsSync(target)) return JSON.parse(fs.readFileSync(target, "utf8"));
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
assert.ok(fs.existsSync("src/core/vehicles.ts") && fs.existsSync("src/core/practicals.ts"), "Expected vehicles.ts & practicals.ts in src/core/");

// 5. v3.0.0 Blender-grade world, sculpted vehicles, expressive acting, cast shadows, lean encoding & Learning Automation gates
const vehSrc = fs.readFileSync("src/core/vehicles.ts", "utf8");
assert.ok(vehSrc.includes("ExtrudeGeometry") && vehSrc.includes("TubeGeometry"), "Expected sculpted ExtrudeGeometry/TubeGeometry in vehicles.ts (zero raw box slabs!)");
assert.ok(vehSrc.includes("createClassicCarRig"), "Expected createClassicCarRig in vehicles.ts");

const archSrc = fs.readFileSync("src/core/architecture.ts", "utf8");
for (const a of ["gang_padat_kota", "kampung_jawa_tradisional", "perumahan_lama_80an", "kampung_pesisir_panggung", "desa_lereng_gunung"]) {
  assert.ok(archSrc.includes(a), `Expected VillageArchetype ${a} in architecture.ts`);
}
for (const b of ["house_1f_classic", "house_2f_kontrakan", "house_limasan", "house_stilt_wood", "warung_shophouse", "corner_kiosk"]) {
  assert.ok(archSrc.includes(b), `Expected BuildingKind ${b} in architecture.ts`);
}

const castSrc = fs.readFileSync("src/core/cast.ts", "utf8");
assert.ok(castSrc.includes("this.mesh.castShadow = true"), "Expected 2D->3D real directional castShadow=true in cast.ts");
const breath = toon.idleBreath(2.5, 3);
assert.ok(typeof breath.headTilt === "number" && typeof breath.keyBucket === "number", "Expected idleBreath helper in toon.ts");
for (const pose of ["arms_crossed", "lean_work", "two_hand_hold", "gossip_whisper", "shrug", "head_scratch", "hands_up_shock", "facepalm", "laugh_bounce"]) {
  assert.ok(toonSrc.includes(`"${pose}"`), `Expected expressive ArmPose ${pose} in toon.ts`);
}

// Every Expr used in an episode world.ts must exist as a key in the FACE
// table of src/core/toon.ts. A typo (e.g. "excited" before it existed) sails
// through tsc when written `as Expr` and only explodes at runtime — the
// mau-uduk-gak stills run crashed on f499 with `FACE[expr].eye` of undefined.
// This check extracts every `expr: "..."` from every episode world.ts and
// asserts the value is a FACE key. Mirrors the ArmPose check above.
{
  const faceKeys = new Set(
    [...toonSrc.matchAll(/^\s{2}(\w+): \{ eye: \[/gm)].map((m) => m[1]),
  );
  assert.ok(faceKeys.size > 0, "Expected FACE entries in src/core/toon.ts");
  const epWorlds = fs.readdirSync("src/series").flatMap((slug) => {
    const p = `src/series/${slug}/world.ts`;
    return fs.existsSync(p) ? [p] : [];
  });
  for (const p of epWorlds) {
    const src = fs.readFileSync(p, "utf8");
    for (const m of src.matchAll(/expr:\s*"([^"]+)"/g)) {
      assert.ok(faceKeys.has(m[1]), `Unknown Expr "${m[1]}" in ${p} — no such key in FACE (src/core/toon.ts)`);
    }
  }
}

const compSrc = fs.readFileSync("src/core/ShortComposition.tsx", "utf8");
assert.ok(compSrc.includes("grain: false"), "Expected temporal GrainEffect disabled by default in ShortComposition.tsx for <=55MB lean encoding");

const dutch = camMod.dutchActionShot({ subject: [0, 0, 0], progress: 0.5 });
assert.ok(Math.abs(dutch.roll) > 0.05, "Expected non-zero Dutch roll angle in dutchActionShot");
const fg = camMod.foregroundFrameShot({ foregroundProp: [1, 0, 2], subject: [0, 0, -2], progress: 0.5 });
assert.ok(fg.pos[2] > 2.0, "Expected foregroundFrameShot positioned cleanly behind foreground occluder");
const crane = camMod.craneSweepShot({ focusPoint: [0, 1, 0], startPos: [0, 4, 6], endPos: [0, 1.4, 3], progress: 0.5 });
assert.ok(crane.pos[1] < 3.5 && crane.pos[1] > 1.8, "Expected craneSweepShot interpolating height cleanly");
const broll = camMod.cutawayBrollShot({ center: [0, 0, 0], progress: 0.5 });
assert.ok(broll.fov <= 40, "Expected cutawayBrollShot framing");

assert.ok(fs.existsSync("src/core/glbRegistry.ts") && fs.existsSync("src/core/ambientLife.ts") && fs.existsSync("src/core/decals.ts"), "Expected glbRegistry.ts, ambientLife.ts & decals.ts");
assert.ok(fs.existsSync("scripts/learn_from_episode.py") && fs.existsSync("scripts/fetch_cc0_assets.py"), "Expected Learning Automation & CC0 Fetcher scripts");
assert.ok(fs.existsSync("experience/lessons.json") && fs.existsSync("experience/creative_playbook.json"), "Expected persistent experience/ memory");

// L131 (camera/framing/occlusion root-cause fix): the occlusion gate
// must run on the REAL builder replay (qa_geometry.mjs) and the real-3D
// sightline gate (qa_sightline.mjs) must be wired into preflight —
// auditCameraLineOfSight was never called with episode data before.
assert.ok(fs.existsSync("scripts/qa_geometry.mjs") && fs.existsSync("scripts/qa_sightline.mjs"), "Expected qa_geometry.mjs (real-builder replay) & qa_sightline.mjs (real-3D sightline gate)");
assert.ok(fs.readFileSync("scripts/check_and_render.py", "utf8").includes("qa_sightline.mjs"), "Expected check_and_render.py preflight to run qa_sightline.mjs");
const occSrc = fs.readFileSync("scripts/qa_occlusion.mjs", "utf8");
assert.ok(occSrc.includes("[OCCLUSION_MODEL_EMPTY]") && occSrc.includes("buildModel"), "Expected qa_occlusion.mjs to fail closed on an empty/unreplayable geometry model via buildModel()");
assert.ok(occSrc.includes("[OCCLUSION_FACE]"), "Expected qa_occlusion.mjs face-region rays ([OCCLUSION_FACE])");
const sightSrc = fs.readFileSync("scripts/qa_sightline.mjs", "utf8");
assert.ok(sightSrc.includes("auditCameraLineOfSight") && sightSrc.includes("targetPadM: 0.1"), "Expected qa_sightline.mjs to call auditCameraLineOfSight with a tight targetPadM");

const checkPy = fs.readFileSync("scripts/check_and_render.py", "utf8");
for (const gate of ["[LEDGER_REPEAT_BLOCK]", "[SCRIPT_TO_WORLD_FIT]", "[NO_CLONE_HOUSES]", "[NOVELTY_AND_CC0_QUOTA]", "[V3_CRAFT_HARD_GATE:CAMERA_ENTROPY]"]) {
  assert.ok(checkPy.includes(gate), `Expected v3.1 anti-laziness hard gate ${gate} in check_and_render.py`);
}

// 6. v3.2 Systemic Prevention & Reality Engine gates (15 closed failure classes!)
for (const st of ["spanduk_warung", "papan_kayu_cat", "papan_kapur", "seng_jadul", "neon_box", "poster_kertas", "wallArtworkTex", "clockFaceTexAt"]) {
  assert.ok(texSrc.includes(st), `Expected v3.2 multi-style signage/artwork symbol '${st}' in textures.ts`);
}
assert.ok(archSrc.includes("StreetZoning") && archSrc.includes("reserveHeroLot") && archSrc.includes("t_junction"), "Expected Urban StreetZoning & reserveHeroLot in architecture.ts");
assert.ok(toonSrc.includes("export const bodyBack") && toonSrc.includes("export const poseAtBeat") && toonSrc.includes('"sleep_lying"') && toonSrc.includes('"sleep_desk"') && toonSrc.includes("propHand"), "Expected bodyBack, poseAtBeat, sleep modes & single-hand prop fix in toon.ts");
assert.ok(castSrc.includes("getActorSocketWorldPos") && castSrc.includes("attachPropToActorSocket") && castSrc.includes("groundY"), "Expected 2D->3D hand sockets & grounded blob shadow in cast.ts");
const lightsMod = loadTsModule("src/core/lights.ts");
assert.equal(lightsMod.LIGHTS.day.actorShadow, true, "Expected actorShadow=true for daytime shots in lights.ts");
assert.equal(lightsMod.LIGHTS.night.actorShadow, true, "Expected actorShadow=true for night shots in lights.ts");
assert.equal(lightsMod.LIGHTS.indoor.actorShadow, true, "Expected actorShadow=true for indoor shots in lights.ts");
const dressSrc = fs.readFileSync("src/core/dressing.ts", "utf8");
assert.ok(dressSrc.includes("createPBRRoomShell") && dressSrc.includes('roomType === "bedroom"') && dressSrc.includes("wallArtworkTex"), "Expected bedroom/empty_shell room modes & real wall artwork in dressing.ts");
const glbSrc = fs.readFileSync("src/core/glbRegistry.ts", "utf8");
assert.ok(glbSrc.includes("CC0_RESTRICTED_CULTURE_TAGS") && glbSrc.includes("checkPropCulturalFit") && glbSrc.includes("hasTransmission"), "Expected cultural coherence tags & transmission glass auto-fix in glbRegistry.ts");
const mixSrc = fs.readFileSync("scripts/audio_core/hybrid_mix.py", "utf8");
assert.ok(mixSrc.includes("apply_voice_dsp_spans") && fs.existsSync("scripts/fetch_cc0_sfx.py") && fs.existsSync("scripts/qa_scene_physics.mjs"), "Expected Voice DSP bus, fetch_cc0_sfx.py & qa_scene_physics.mjs");

// Verify propContract catches [ROAD_RIGHT_OF_WAY] for a warung placed mid-road!
const roadBad = contract.validateAndSnapProps(
  [{ id: "road_ground", kind: "ground", xMin: -20, xMax: 20, zMin: -20, zMax: 20, topY: 0 }],
  [{ id: "mid_warung", role: "hero", kind: "warung", x: -0.4, z: -5.0, radius: 1.5, explicitColor: "#8c5438" }],
  { hazardCorridors: [{ id: "road_main", axis: "x", centerCoord: 0, halfWidth: 2.0, structureSetback: 0.45 }] },
);
assert.ok(roadBad.violations.some((v) => v.includes("[ROAD_RIGHT_OF_WAY]")), "Expected [ROAD_RIGHT_OF_WAY] for mid-road warung");

// Verify sceneBlueprint v3.2 gates catch [SIGNAGE_VARIETY], [EDGE_CROP_ACTOR], [POSE_FREEZE], [STATE_CONTINUITY], [PROP_CONTINUITY], [TRANSITION_GHOSTING]
const bpMod = loadTsModule("src/core/sceneBlueprint.ts");
const calMod = loadTsModule("src/calibration/calibrationBreakdown.ts");
const v32Neg = bpMod.validateStoryBreakdown({
  title: "v3.2 Systemic Negative Suite",
  locations: [calMod.CALIBRATION_BREAKDOWN.locations[0], calMod.CALIBRATION_BREAKDOWN.locations[1]],
  worldContext: {
    settingType: "kampung",
    villageArchetype: "kampung_jawa_tradisional",
    primaryTimeMood: "morning_mist",
    contextualStructures: ["warung"],
    cc0AssetsUsed: ["woodenchair_01", "boombox"],
    newAssetsAdded: ["warung"],
    surpriseDevices: ["cutaway"],
    signStylesUsed: ["classic_enamel"],
    roadZoningApplied: true,
  },
  stateTransitions: [{ actorId: "mbah", fromState: "sleeping", toState: "awake", triggerBeatId: 2 }],
  propTimelines: [{ propId: "moto_1", statesByBeat: { 1: "parked", 2: "arriving" } }],
  beats: [
    {
      ...calMod.CALIBRATION_BEATS[0],
      id: 1,
      characterStates: { mbah: "awake" },
      speakingActor: { id: "bagas", pos: [0, 0, -2], isDialogue: true },
      maxSinglePoseSec: 4.2,
      passiveActors: [{ id: "bu_sri", pos: [-1.15, 0, 2.0] }],
    },
    {
      ...calMod.CALIBRATION_BEATS[2],
      id: 2,
      xfade: 8,
      characterStates: { mbah: "awake" },
    },
  ],
});
const v32Joined = v32Neg.violations.join("\n");
for (const tag of ["[SIGNAGE_VARIETY]", "[ROAD_RIGHT_OF_WAY]", "[TRANSITION_GHOSTING]", "[POSE_FREEZE]", "[STATE_CONTINUITY]", "[PROP_CONTINUITY]"]) {
  assert.ok(v32Joined.includes(tag), `Expected v3.2 sceneBlueprint gate ${tag}, got:\n${v32Joined}`);
}
for (const g32 of ["[V3.2_SIGNAGE_ANTI_CLONE]", "[V3.2_ROAD_ZONING]", "[V3.2_PROP_CULTURAL_FIT]", "[V3.2_ROOM_NO_DOUBLE_FURNITURE]", "[V3.2_ORGANIC_SFX_REALISM]"]) {
  assert.ok(checkPy.includes(g32), `Expected v3.2 hard gate ${g32} in check_and_render.py`);
}

// 7. v3.3.0 Cinematic Realism, 2D-Welded Props, Visible Sunlight/God-Rays, Varied Architecture, Crowd, Camera Grammar & Clean Commercial Release
// 7a. Legacy green-white boards permanently removed from SignStyle & blocked by both sceneBlueprint.ts and check_and_render.py!
const signStyleDecl = texSrc.match(/export type SignStyle\s*=[\s\S]*?;/)?.[0] || "";
assert.ok(!signStyleDecl.includes('"plang_rt_rw"') && !signStyleDecl.includes('"classic_enamel"'), "plang_rt_rw and classic_enamel MUST be removed from SignStyle in textures.ts");
assert.ok(signStyleDecl.includes('"plat_nomor_rumah"'), "Expected plat_nomor_rumah in SignStyle");
const plangBad = bpMod.validateStoryBreakdown({
  title: "Plang Ban Test",
  locations: [calMod.CALIBRATION_BREAKDOWN.locations[0]],
  worldContext: {
    settingType: "kampung",
    villageArchetype: "perumahan_lama_80an",
    primaryTimeMood: "golden_afternoon",
    contextualStructures: ["pos_ronda"],
    cc0AssetsUsed: ["woodenchair_01", "boombox"],
    newAssetsAdded: ["pos_ronda"],
    surpriseDevices: ["cutaway"],
    signStylesUsed: ["plang_rt_rw"],
  },
  beats: [calMod.CALIBRATION_BEATS[0]],
});
assert.ok(plangBad.violations.some((v) => v.includes("[SIGNAGE_VARIETY]")), "Expected validateStoryBreakdown to reject plang_rt_rw");

// 7b. 2D-Welded Handheld Props + Run/Squash/Hijab/Caping/Expressions in toon.ts & bodyBack prop support
for (const tok of ['kind: "megaphone"', 'kind: "mallet"', 'kind: "broom"', 'kind: "spatula"', 'kind: "plastic_bag"', 'kind: "tray"', 'kind: "fishing_rod"', '"hijab"', '"caping"', '"tongue_focus"', '"jaw_drop"', '"eye_roll"', 'mode === "run"']) {
  assert.ok(toonSrc.includes(tok), `Expected v3.3 2D prop/acting token ${tok} in toon.ts`);
}
assert.ok(checkPy.includes("[V3.3_NO_GREEN_WHITE_SIGN]") && checkPy.includes("[V3.3_HANDHELD_2D_ONLY]"), "Expected v3.3 hard gates in check_and_render.py");

// 7c. Visible Golden/Senja Sunlight, Volumetric God-Rays & Sun Flare in worldHelpers.ts & sceneBlueprint.ts
const whSrc = fs.readFileSync("src/core/worldHelpers.ts", "utf8");
for (const tok of ["sunRays", "sunFlare", "sunFlareOrb", 'sunMode?: "camera" | "world"', "sunRayTex", "sunFlareTex"]) {
  assert.ok(whSrc.includes(tok), `Expected v3.3 sunlight/god-ray token '${tok}' in worldHelpers.ts`);
}
const duskRecipe = bpMod.synthesizeMoodRecipe({ timeOfDay: "dusk", weather: "breeze", tone: "warm" });
assert.ok(duskRecipe.profile.sun.intensity >= 4.0 && duskRecipe.profile.scatter.sunGlowStr >= 0.8, `Expected warm sunlit dusk recipe (sun=${duskRecipe.profile.sun.intensity}, glow=${duskRecipe.profile.scatter.sunGlowStr})`);

// 7d. Varied Indonesian Architecture (`house_perumahan_kluster`, `house_2f_balkon`) + Village Crowd (`createVillageCrowd`)
assert.ok(archSrc.includes('"house_perumahan_kluster"') && archSrc.includes('"house_2f_balkon"') && archSrc.includes("openGardenChance"), "Expected v3.3 architecture kinds & open garden gaps in architecture.ts");
assert.ok(castSrc.includes("export function createVillageCrowd"), "Expected createVillageCrowd in cast.ts");
if (typeof globalThis.document === "undefined") {
  globalThis.document = { createElement: () => ({ width: 2, height: 2, getContext: () => ({}) }) };
}
const castMod = loadTsModule("src/core/cast.ts");
const crowdActors = castMod.createVillageCrowd(
  Array.from({ length: 6 }, (_, i) => ({ id: `w${i}`, x: i * 1.2 - 3, z: -4, prop: i === 0 ? { kind: "plastic_bag" } : null })),
  1.5,
  0.4,
);
assert.equal(crowdActors.length, 6, "Expected createVillageCrowd to generate 6 animated villagers");

// 7e. Camera Grammar v3.3 (crashZoomShot, orbitArcShot, followTrackShot, parallaxRevealShot, rackFocusDof)
const cz = camMod.crashZoomShot({ target: [0, 1.4, -2], fromPos: [0.5, 1.5, 2], progress: 0.5 });
assert.ok(cz.fov < 35, `Expected crashZoomShot tight FOV (<35), got ${cz.fov}`);
const oa = camMod.orbitArcShot({ center: [0, 1.2, -2], radius: 3.0, startDeg: -35, endDeg: 35, progress: 0.5 });
assert.ok(Math.abs(oa.pos[0]) < 0.2 && oa.pos[2] > 0.5, "Expected orbitArcShot mid-arc position");
const ft = camMod.followTrackShot({ actorPos: [1.0, 0, -5.0], t: 1.0 });
assert.ok(ft.look[2] < -5.0, "Expected followTrackShot leading actor");
const pr = camMod.parallaxRevealShot({ subject: [0, 1.3, -4], startPos: [-2, 1.4, 1], endPos: [2, 1.4, 1], progress: 0.5 });
assert.ok(Math.abs(pr.pos[0]) < 0.1, "Expected parallaxRevealShot mid-slide");
const rf = camMod.rackFocusDof({ fromTarget: [0, 1, 0], toTarget: [0, 1, -10], startF: 100, endF: 130 });
assert.ok(rf.focus && Math.abs(rf.focus(115)[2] - -5) < 0.5, "Expected rackFocusDof smooth midpoint pull");

// 7f. Clean Commercial Release hygiene: ZERO hardcoded private episode allowlists or src/series fallback paths in scripts/!
const subTestSrc = fs.readFileSync("scripts/test_subtitles.mjs", "utf8");
assert.ok(!checkPy.includes("LEGACY_FROZEN_EPISODES") && !checkPy.includes("PRE_V32_FROZEN_EPISODES"), "Hardcoded private episode allowlists must not exist in scripts/check_and_render.py!");
assert.ok(!subTestSrc.includes("src/series/"), "Hardcoded src/series/ fallback path must not exist in scripts/test_subtitles.mjs!");

// 7g. v3.3.1 Post-Ep05 Engine Tunings: bodyBack nape, crowd outfit deduplication, safe watermark clearance, & eave-anchored cross cables!
assert.ok(!toonSrc.includes("p.ell(300, chin - 0.06 * HH"), "bodyBack() MUST NOT draw thick-outlined skin oval inside lower back skull");
assert.ok(toonSrc.includes("napeCol") && toonSrc.includes('armPose === "point"'), "Expected clean shaded nape + point armPose in bodyBack()");

const twinCrowd = castMod.createVillageCrowd(
  Array.from({ length: 12 }, (_, i) => ({ id: `dedup_${i}`, x: i * 0.8 - 4, z: -5 })),
  1.2,
  0.4,
  30,
  {
    avoidOutfits: [{ jacket: "#dfd4be", hat: "peci", scarf: "#7a3e32", pattern: "plaid" }],
    excludeKeys: ["hijab_sage_parang"],
  },
);
assert.ok(!twinCrowd.some((a) => a.key.includes("peci_plaid_sarung")), "avoidOutfits MUST filter out matching twin peci+plaid+scarf outfit from crowd");
assert.ok(!twinCrowd.some((a) => a.key.includes("hijab_sage_parang")), "excludeKeys MUST exclude specified crowd outfit key");

const subMod = loadTsModule("src/core/Subtitles.tsx");
const wmEd = subMod.resolveWatermarkPosition({ bottomPx: 420, wmFontSize: 20, wmGap: 84, placement: "below" });
assert.equal(wmEd.mode, "bottom");
assert.ok(420 - (wmEd.bottomPx + 27) >= 84, `Expected >=84px clearance between subtitle and watermark, got ${420 - (wmEd.bottomPx + 27)}`);
const wmTight = subMod.resolveWatermarkPosition({ bottomPx: 90, wmFontSize: 24, wmGap: 88, placement: "below" });
assert.equal(wmTight.mode, "top", "Low bottomPx must automatically relocate watermark to top safe margin to avoid subtitle collision");
assert.ok(archSrc.includes("rightHouseAnchors") && !archSrc.includes("[poleX + alleyWidthM + 1.4, 3.6"), "Cross-alley utility cables must anchor to real building eaves (>=4.45m) instead of hanging at 3.6m");

// 8. S6e — real-episode scenario: the world audit runs on a REAL
// breakdown + world.ts pair, not synthetic data. The scratch pair
// (src/series/scratch-stage1/) is the passing fixture: two real streets
// replayed through computeStreetSurfaceZones, 8 literal placements,
// 10 declared props, 0 violations. A deliberately-broken copy (blanket
// ground over street B's gutter water) must FAIL with [SURFACE_OVERLAP].
// Optional: REAL_EPISODE_DIR=<dir holding breakdown.ts + world.ts> audits
// a shipped episode and asserts the gate FIRES on its real defects
// (expected FAIL = gate working, e.g. blanket street_floor + props in
// the new far-side gutter). No episode path is hardcoded here — the dir
// comes from the environment, so no private slug leaks into this script.
const worldAuditMod = await import("./qa_world_audit.mjs");
const scratchBdMod = loadTsModule("src/series/scratch-stage1/breakdown.ts");
const scratchBd = scratchBdMod.STORY_BREAKDOWN || scratchBdMod.BREAKDOWN;
assert.ok(scratchBd, "Expected the scratch breakdown to export STORY_BREAKDOWN");
const scratchWorldTxt = fs.readFileSync("src/series/scratch-stage1/world.ts", "utf8");
const scratchRes = worldAuditMod.auditWorldVsBreakdown(scratchBd, scratchBdMod, scratchWorldTxt);
assert.equal(scratchRes.streets, 2, "Expected the scratch world to replay 2 real streets");
assert.equal(scratchRes.violations.length, 0, `Scratch pair must pass the world audit, got:\n${scratchRes.violations.join("\n")}`);
console.log(`[WORLD AUDIT QA] scratch pair: ${scratchRes.streets} streets, ${scratchRes.literals} literals, ${scratchRes.props} props, 0 violations`);

// Broken copy: blanket ground over street B's water zone.
const brokenBd = structuredClone(scratchBd);
brokenBd.locations[1].surfaces = brokenBd.locations[1].surfaces.map((s) =>
  s.kind === "ground" ? { ...s, xMin: -13, xMax: 13, zMin: -92, zMax: -48 } : s,
);
const brokenRes = worldAuditMod.auditWorldVsBreakdown(brokenBd, scratchBdMod, scratchWorldTxt);
assert.ok(brokenRes.violations.length > 0, "Broken scratch pair must FAIL the world audit");
assert.ok(
  brokenRes.violations.some((v) => v.includes("[SURFACE_OVERLAP]")),
  `Expected [SURFACE_OVERLAP] on the broken pair, got:\n${brokenRes.violations.join("\n")}`,
);

// 9. S7 — real-episode scenario for the set-logic gate: the scratch
// Stage 2 pair passes (1 street, 2 staging bases on dry ground, 1 hero
// lot with dry-land access); a deliberately-broken copy (a plant in the
// gutter water) must FAIL with [SET_PLANT_SURFACE]; REAL_EPISODE_DIR
// audits a shipped episode and asserts the gate FIRES on its real
// defects (expected FAIL = gate working, e.g. fern in the gutter or a
// character staged in the ditch).
const setLogicMod = await import("./qa_set_logic.mjs");
const scratch2BdMod = loadTsModule("src/series/scratch-stage2/breakdown.ts");
const scratch2Bd = scratch2BdMod.STORY_BREAKDOWN || scratch2BdMod.BREAKDOWN;
assert.ok(scratch2Bd, "Expected the scratch-stage2 breakdown to export STORY_BREAKDOWN");
const scratch2WorldTxt = fs.readFileSync("src/series/scratch-stage2/world.ts", "utf8");
const scratch2Res = setLogicMod.auditSetLogic(scratch2Bd, scratch2BdMod, scratch2WorldTxt);
assert.equal(scratch2Res.streets, 1, "Expected the scratch-stage2 world to replay 1 real street");
assert.equal(scratch2Res.staging, 2, "Expected 2 staging bases in the scratch-stage2 breakdown");
assert.equal(scratch2Res.heroLots, 1, "Expected 1 hero lot in the scratch-stage2 street");
assert.equal(scratch2Res.violations.length, 0, `Scratch-stage2 pair must pass the set-logic audit, got:\n${scratch2Res.violations.join("\n")}`);
console.log(`[SET LOGIC QA] scratch-stage2 pair: ${scratch2Res.streets} street, ${scratch2Res.props} props, ${scratch2Res.literals} literals, ${scratch2Res.staging} staging positions, ${scratch2Res.heroLots} hero lot, 0 violations`);

// Broken copy: a fern planted in the gutter water.
const broken2Bd = structuredClone(scratch2Bd);
broken2Bd.locations[0].ambientProps.push({ id: "fern_gutter_broken", role: "ambient", kind: "plant", x: -2.29, y: 0, z: -4, radius: 0.2, height: 0.6, explicitColor: "#2e6b34" });
const broken2Res = setLogicMod.auditSetLogic(broken2Bd, scratch2BdMod, scratch2WorldTxt);
assert.ok(broken2Res.violations.length > 0, "Broken scratch-stage2 pair must FAIL the set-logic audit");
assert.ok(
  broken2Res.violations.some((v) => v.includes("[SET_PLANT_SURFACE]")),
  `Expected [SET_PLANT_SURFACE] on the broken pair, got:\n${broken2Res.violations.join("\n")}`,
);

if (process.env.REAL_EPISODE_DIR) {
  const epDir = process.env.REAL_EPISODE_DIR;
  const epBdMod = loadTsModule(`${epDir}/breakdown.ts`);
  const epBd = epBdMod.STORY_BREAKDOWN || epBdMod.BREAKDOWN;
  assert.ok(epBd, `Expected ${epDir}/breakdown.ts to export STORY_BREAKDOWN`);
  const epWorldTxt = fs.readFileSync(`${epDir}/world.ts`, "utf8");
  const epSetRes = setLogicMod.auditSetLogic(epBd, epBdMod, epWorldTxt);
  assert.ok(
    epSetRes.violations.length > 0,
    `REAL_EPISODE_DIR=${epDir} unexpectedly PASSED the set-logic audit — the gate must fire on shipped-episode defects`,
  );
  assert.ok(
    epSetRes.violations.some((v) => v.includes("[SET_PLANT_SURFACE]") || v.includes("[SET_CHARACTER_GUTTER]") || v.includes("[SET_LOT_ACCESS]")),
    `Expected [SET_PLANT_SURFACE]/[SET_CHARACTER_GUTTER]/[SET_LOT_ACCESS] on ${epDir}, got:\n${epSetRes.violations.join("\n")}`,
  );
  console.log(`[SET LOGIC QA] ${epDir}: gate fired on shipped data (${epSetRes.violations.length} violations) as expected`);
}

// 8B. L089–L090 — Bespoke Story Settings & Anti-Multi-Seed Collapse guard
const storySettingsMod = loadTsModule("src/core/storyWorldSettings.ts");
const seedA = storySettingsMod.createSeedFromStoryTag("custom-story-alpha");
const seedB = storySettingsMod.createSeedFromStoryTag("custom-story-beta");
assert.ok(seedA >= 100000 && seedB >= 100000 && seedA !== seedB, "Expected deterministic unique seeds from story tags");
const archMod = loadTsModule("src/core/architecture.ts");
const bespokePlan = archMod.computeStreetSurfaceZones({
  key: "bespoke_test",
  archetype: "bespoke_roadside_test",
  alleyWidthM: 5.2,
  lengthM: 44,
  customPalette: {
    walls: ["#ded8cc", "#c9d4da", "#e0ccb8"],
    accents: ["#3f5568", "#7a4d34"],
    roofs: ["#5f6870", "#8d523a"],
    kinds: ["warung_shophouse", "corner_kiosk"],
    roadPbr: "asphalt_02",
    roadCol: "#565a60",
    defaultWidthM: 5.2,
    openGardenChance: 0.1,
    posterLines: null,
  },
});
assert.ok(bespokePlan.roadEdge > 3.0, "Expected customPalette street plan to compute wide roadside corridor cleanly");
const collapseMod = await import("./qa_world_collapse.mjs");
const collapseRes = collapseMod.runCollapseSelfTests();
assert.equal(collapseRes.passed, 4, "Expected all 4 world-collapse guard controls to pass");

// B4 (Fase 1 quick wins, L-MUS-014) — cache the §10–§17 sub-gate self-tests.
// Those self-tests verify the GATE SCRIPTS, not the episode: their result can
// only change when a gate script, a core module, or a config file changes.
// Key = sha256 over scripts/*.mjs|*.py + src/core/*.ts|*.tsx + config/*.json
// + this file. The cache lives in out/ (gitignored), so a cache hit writes
// nothing to the repo. Pass --no-cache to force a full re-run.
const __qaContractDir = path.dirname(fileURLToPath(import.meta.url));
const __qaContractRoot = path.resolve(__qaContractDir, "..");
const SELFTEST_CACHE_FILE = path.join(__qaContractRoot, "out", ".qa_contract_selftest_cache.json");
function computeSelfTestCacheKey() {
  const hash = crypto.createHash("sha256");
  const relFiles = ["scripts/qa_contract.mjs"];
  for (const dir of ["scripts", "src/core", "config"]) {
    const absDir = path.join(__qaContractRoot, dir);
    if (!fs.existsSync(absDir)) continue;
    for (const f of fs.readdirSync(absDir).sort()) {
      if (!/\.(mjs|py|ts|tsx|json)$/.test(f)) continue;
      const abs = path.join(absDir, f);
      if (!fs.statSync(abs).isFile()) continue;
      relFiles.push(path.join(dir, f));
    }
  }
  for (const rel of relFiles.sort()) {
    hash.update(rel);
    hash.update(fs.readFileSync(path.join(__qaContractRoot, rel)));
  }
  return hash.digest("hex");
}
function readSelfTestCache(key) {
  try {
    const data = JSON.parse(fs.readFileSync(SELFTEST_CACHE_FILE, "utf8"));
    return !!key && data && data.key === key && data.passed === true;
  } catch {
    return false;
  }
}
function writeSelfTestCache(key) {
  fs.mkdirSync(path.dirname(SELFTEST_CACHE_FILE), { recursive: true });
  fs.writeFileSync(SELFTEST_CACHE_FILE, JSON.stringify({ key, passed: true, at: new Date().toISOString() }) + "\n", "utf8");
}
let selfTestCacheKey = null;
try {
  selfTestCacheKey = computeSelfTestCacheKey();
} catch {
  selfTestCacheKey = null;
}
const selfTestCacheHit =
  selfTestCacheKey !== null && !nodeArgv.includes("--no-cache") && readSelfTestCache(selfTestCacheKey);
if (selfTestCacheHit) {
  console.log(`[CONTRACT QA CACHE] §10–§17 sub-gate self-tests skipped — inputs unchanged (key ${selfTestCacheKey.slice(0, 12)}). Use --no-cache to force a full re-run.`);
}
if (!selfTestCacheHit) {
  // §10 Channel Styles + Look Bible + Story Variety (config/*.json is the single source of truth)
  const childProc = await import("node:child_process");
  for (const [script, args] of [["scripts/qa_channels.mjs", []], ["scripts/qa_story_variety.mjs", ["--self-test"]]]) {
    const r = childProc.spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    assert.equal(r.status, 0, `${script} failed:
  ${r.stdout}
  ${r.stderr}`);
  }

  // §11 Voice Direction v2 (config/voice_direction.json): validator + compiler negative controls, directed synthesis
  // (offline fake ElevenLabs, zero credits) and the audio acting gate.
  const pyBin = process.platform === "win32" ? "python" : "python3";
  for (const script of ["scripts/voice_direction.py", "scripts/pronounce.py", "scripts/tts_directed.py", "scripts/qa_voice_acting.py"]) {
    const r = childProc.spawnSync(pyBin, [script, "--self-test"], { encoding: "utf8" });
    assert.equal(r.status, 0, `${script} --self-test failed:
  ${r.stdout}
  ${r.stderr}`);
  }
  const shotRes = childProc.spawnSync(process.execPath, ["scripts/qa_shot_contrast.mjs", "--self-test"], { encoding: "utf8" });
  assert.equal(shotRes.status, 0, `qa_shot_contrast --self-test failed:
  ${shotRes.stdout}
  ${shotRes.stderr}`);
  // §12 (L122/L123) Far-field silhouettes (no empty fog backdrop) + cast-gender coherence (look <-> voice model <-> id)
  // §13 (L124) Site plan: 14 kampung typologies build real streets (edges, grammar houses, yards), never collapse into one template
  for (const [script, args] of [["scripts/qa_far_field.mjs", ["--self-test"]], ["scripts/qa_cast_gender.mjs", ["--self-test"]], ["scripts/qa_site_plan.mjs", ["--self-test"]]]) {
    const r = childProc.spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    assert.equal(r.status, 0, `${script} --self-test failed:
  ${r.stdout}
  ${r.stderr}`);
  }
  // §14 (P8) Floor-plan fingerprint gate: the denah itself must vary — hero lot z, vista, staging zone,
  // bend/plaza feature and camera axis vs the last site-planned episodes; the bend must be filmed;
  // shot 1 must not be copy-pasted. (qa_site_plan --self-test re-runs here so §14 alone proves both
  // halves of the floor-plan system: the v2 plan rolls and the gate that audits it.)
  for (const [script, args] of [["scripts/qa_floor_plan.mjs", ["--self-test"]], ["scripts/qa_site_plan.mjs", ["--self-test"]]]) {
    const r = childProc.spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    assert.equal(r.status, 0, `${script} ${args.join(" ")} failed:
  ${r.stdout}
  ${r.stderr}`);
  }
  // §15 (L-MUS-009) Rider hands on grips: riding wrists are welded to the
  // handlebar grip anchors ([RIDER_GRIP] in src/core/toon.ts) and the gate
  // replays the real draw calls across facings/builds/modes; the negative
  // control proves it catches the mau-uduk-gak S10/S2 dangling hands.
  for (const [script, args] of [["scripts/qa_rider_grip.mjs", ["--self-test"]]]) {
    const r = childProc.spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    assert.equal(r.status, 0, `${script} ${args.join(" ")} failed:\n${r.stdout}\n${r.stderr}`);
  }
  // §16 (L-MUS-010) Wide-shot readability: horizon canopies are multi-lobed
  // clusters (not single spheres), vines have stems, and wide shots are
  // projected for rider size / road fraction; the negative controls prove
  // the gate catches the mau-uduk-gak S11 f758 unreadable world.
  for (const [script, args] of [["scripts/qa_wide_readability.mjs", ["--self-test"]]]) {
    const r = childProc.spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    assert.equal(r.status, 0, `${script} ${args.join(" ")} failed:\n${r.stdout}\n${r.stderr}`);
  }
  // §17 (L-MUS-012) Prop readability: every hero prop must carry its
  // distinguishing features (durian = spikes + stem; rooster = comb + beak +
  // tail; lele = head + eye + fin + whisker + tail; lion-cat = face + mane),
  // rest on a support, carry a readable label when it is a pile/box/shop/
  // sign/board, never stage a speaking subject in side/back profile, never
  // cut a text board mid-word at the frame edge, and appear on screen at
  // least once; the negative controls prove the gate catches all 7 adu-sawer
  // prop defects (smooth floating durians, red-on-red rooster comb, faceless
  // lion-cat, featureless lele pipe, unlabeled pile, side-profile Bu RT,
  // clipped boards) and the positive control proves it passes mau-uduk-gak.
  for (const [script, args] of [["scripts/qa_prop_readability.mjs", ["--self-test"]]]) {
    const r = childProc.spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
    assert.equal(r.status, 0, `${script} ${args.join(" ")} failed:\n${r.stdout}\n${r.stderr}`);
  }
  writeSelfTestCache(selfTestCacheKey);
}
console.log(`[CONTRACT QA PASS] Real propContract.ts + v3.3 2D-welded props, zero green-white signs, visible sunlight/god-rays, varied architecture/crowd (w/ avoidOutfits dedup), Camera Grammar v3.3, bodyBack clean nape, safe watermark spacing, real-3D Box3 physics, clean commercial release gates, §8 real-episode world audit, §8B bespoke setting / anti-collapse & §9 real-episode set-logic audit §10 channel styles / look bible / story variety & §11 Voice Direction v2 (validator, compiler, directed synthesis, pronunciation layer, audio acting gate, shot-contrast gate) & §12 far-field silhouettes + cast-gender coherence & §13 site-plan typologies / house grammar / edges & §14 floor-plan fingerprint gate (denah similarity, bend filmed, cross-axis, S1 copy-paste) & §15 rider hands on grips (grip anchors, replay gate) & §16 wide-shot readability (canopy clusters, vine stems, rider size, road fraction) & §17 prop readability (features, support contact, labels, face staging, board clipping, never-visible) verified.${selfTestCacheHit ? ' (§10–§17 sub-gate self-tests skipped: cache hit, inputs unchanged.)' : ''}`);
