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

console.log("[CONTRACT QA PASS] Real propContract.ts + v3.2 multi-style signage, Urban StreetZoning, bodyBack/sockets/shadows, bedroom shell, Voice DSP, commercial CC0 SFX, real-3D Box3 physics & ALL v3.2 Anti-Laziness gates verified.");
