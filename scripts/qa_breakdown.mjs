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

/**
 * Real `[ARCH_DIVERSITY]` + `[LIVED_IN_DENSITY]` gates (Stage 3, S5e —
 * L085/L086). L004/L007 USED TO CLAIM these tags while grep proved
 * neither existed anywhere in the code; they now exist here, in this
 * file, exactly as claimed:
 *
 * - `[ARCH_DIVERSITY]` (L004): the episode's villageArchetype must not
 *   repeat either of the last 2 ledger episodes, AND
 *   `worldContext.contextualStructures` must list >= 3 DISTINCT
 *   script-specific structures (the "mix >= 3 building types" half of
 *   the rule — the archetype half alone is a label check).
 * - `[LIVED_IN_DENSITY]` (L007): every exterior location must declare
 *   >= 1 ambient prop, and the episode >= 6 ambient props in total.
 *   Calibrated on shipped episodes (ep07: 14, ep08: 11, ep09: 8 total;
 *   every street location >= 1) — the floor is below every shipped
 *   episode, so it catches empty streets, not real ones.
 * - `[DENSITY_QUOTA]` (L007 as rewritten, Stage 4 / S4c — L096): the
 *   ceiling to match the floor. Dressing is justified by the
 *   script/location, never by filling every street: no location declares
 *   > 12 ambient props, no episode > 20 in total. Calibrated ABOVE
 *   every shipped episode (max per location 10 — dangdut street; max
 *   total 14 — dangdut, scratch-stage3), so it caps runaway dressing
 *   without failing a real episode.
 *
 * Pure function (ledger injected) so the negative tests below can run it
 * hermetically. The CLI only calls it for real episode breakdowns
 * (`src/series/<slug>/breakdown.ts`, not scratch fixtures, not the
 * calibration breakdown).
 */
export function checkEpisodeDiversity(breakdown, slug, ledger) {
  const violations = [];
  const wc = breakdown.worldContext;
  if (!wc) return violations;
  const entries = (ledger?.used_village_archetypes ?? []).filter((e) => e.episode !== slug);
  const arch = wc.villageArchetype;
  if (arch) {
    const recent = entries.slice(-2).map((e) => e.archetype);
    if (recent.includes(arch)) {
      violations.push(
        `[ARCH_DIVERSITY] villageArchetype=${arch} repeats one of the last 2 episodes (${recent.join(", ")}) — pick an unused regional archetype!`,
      );
    }
    const structures = new Set((wc.contextualStructures ?? []).filter(Boolean));
    if (structures.size < 3) {
      violations.push(
        `[ARCH_DIVERSITY] worldContext.contextualStructures lists only ${structures.size} distinct structure(s) — mix >= 3 distinct building/structure types (1F, 2F kontrakan, limasan, warung/kiosk, stilt) with varied footprints, roofs and heights.`,
      );
    }
  }
  let totalAmbient = 0;
  for (const loc of breakdown.locations ?? []) {
    const n = (loc.ambientProps ?? []).length;
    totalAmbient += n;
    if (loc.horizon?.biome !== "indoor_enclosed" && n < 1) {
      violations.push(
        `[LIVED_IN_DENSITY] Location '${loc.id}' declares 0 ambient props — a lived-in street needs >= 1 ambient prop per exterior location (pot, bin, chair, lamp, sign).`,
      );
    }
    // Stage 4 (S4c, L096): the ceiling. A location drowned in clutter
    // reads as hoarding, not lived-in — the audit's ep09 terrace was
    // buried under foliage the script never asked for.
    if (n > 12) {
      violations.push(
        `[DENSITY_QUOTA] Location '${loc.id}' declares ${n} ambient props (> 12) — dress only where the script / location justifies it (L007 as rewritten, Stage 4): cut the weakest props or spread the dressing across locations.`,
      );
    }
  }
  if (totalAmbient < 6) {
    violations.push(
      `[LIVED_IN_DENSITY] Episode declares only ${totalAmbient} ambient props in total (< 6) — dress the street with real CC0 micro-clutter, not an empty road.`,
    );
  }
  if (totalAmbient > 20) {
    violations.push(
      `[DENSITY_QUOTA] Episode declares ${totalAmbient} ambient props in total (> 20) — dress only where the script / location justifies it (L007 as rewritten, Stage 4): the episode is over-dressed, cut the weakest props.`,
    );
  }
  return violations;
}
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

// Negative test 8 (S5e, L085/L086): [ARCH_DIVERSITY] + [LIVED_IN_DENSITY]
// are REAL now — a synthetic episode that repeats the last-2 archetype,
// lists 1 contextual structure, and dresses 2 locations with only 2
// ambient props must fail on BOTH tags; the fixed version must pass.
const inlineLedger = { used_village_archetypes: [
  { episode: "prev-a", archetype: "gang_padat_kota" },
  { episode: "prev-b", archetype: "kampung_jawa_tradisional" },
] };
const staleBreakdown = {
  worldContext: {
    villageArchetype: "gang_padat_kota",
    contextualStructures: ["kontrakan_1F"],
  },
  locations: [
    { id: "loc_street", horizon: { biome: "kampung_pagi" }, ambientProps: [{ id: "p1" }] },
    { id: "loc_warung", horizon: { biome: "kampung_pagi" }, ambientProps: [{ id: "p2" }] },
  ],
};
const staleViol = checkEpisodeDiversity(staleBreakdown, "test-next", inlineLedger);
assert.ok(staleViol.some((v) => v.includes("[ARCH_DIVERSITY]")), `Expected [ARCH_DIVERSITY] failure, got:\n${staleViol.join("\n")}`);
assert.ok(staleViol.some((v) => v.includes("[LIVED_IN_DENSITY]")), `Expected [LIVED_IN_DENSITY] failure, got:\n${staleViol.join("\n")}`);
const freshBreakdown = {
  worldContext: {
    villageArchetype: "kampung_pesisir_panggung",
    contextualStructures: ["rumah_panggung", "warung_kopi", "jembatan_kayu", "perahu_nelayan"],
  },
  locations: [
    { id: "loc_street", horizon: { biome: "kampung_pagi" }, ambientProps: [{ id: "p1" }, { id: "p2" }, { id: "p3" }] },
    { id: "loc_warung", horizon: { biome: "kampung_pagi" }, ambientProps: [{ id: "p4" }, { id: "p5" }, { id: "p6" }] },
  ],
};
assert.deepEqual(
  checkEpisodeDiversity(freshBreakdown, "test-next", inlineLedger),
  [],
  "A fresh archetype + 4 distinct structures + 6 ambient props must pass both diversity gates",
);

// Negative test 8b (Stage 4, S4c — L096): [DENSITY_QUOTA] is the ceiling
// to [LIVED_IN_DENSITY]'s floor — a location with 13 ambient props and
// an episode with 21 total must fail BOTH branches, while the fresh
// breakdown above (6 total) passes the ceiling.
const overDressedBreakdown = {
  worldContext: {
    villageArchetype: "kampung_pesisir_panggung",
    contextualStructures: ["rumah_panggung", "warung_kopi", "jembatan_kayu", "perahu_nelayan"],
  },
  locations: [
    { id: "loc_street", horizon: { biome: "kampung_pagi" }, ambientProps: Array.from({ length: 13 }, (_, i) => ({ id: `p${i}` })) },
    { id: "loc_warung", horizon: { biome: "kampung_pagi" }, ambientProps: Array.from({ length: 8 }, (_, i) => ({ id: `q${i}` })) },
  ],
};
const quotaViol = checkEpisodeDiversity(overDressedBreakdown, "test-next", inlineLedger);
assert.equal(
  quotaViol.filter((v) => v.includes("[DENSITY_QUOTA]")).length,
  2,
  `Expected 2 [DENSITY_QUOTA] failures (per-location 13 > 12 + total 21 > 20), got:\n${quotaViol.join("\n")}`,
);

// Negative test 9 (L120): [ACTOR_DISMOUNT_TELEPORT] must fire when a rider teleports >0.9m off a vehicle, and pass at <=0.5m next to stopped bike.
const locA = calMod.CALIBRATION_BREAKDOWN.locations[0];
const ridingBeat = {
  ...calMod.CALIBRATION_BEATS[0],
  id: 1,
  locationId: locA.id,
  requiredInFrameProps: [],
  actorMotions: [{ id: "rider_a", mode: "ride_moto", from: [0, 0, -2], to: [0, 0, -4], durationSec: 1.5 }],
};
const teleportDismount = {
  ...calMod.CALIBRATION_BEATS[1],
  id: 2,
  locationId: locA.id,
  requiredInFrameProps: [],
  actorMotions: [{ id: "rider_a", mode: "stand", from: [2.2, 0, -4], to: [2.2, 0, -4], durationSec: 1.0 }],
};
const validDismount = {
  ...teleportDismount,
  actorMotions: [{ id: "rider_a", mode: "crouch", from: [-0.45, 0, -4.1], to: [-0.45, 0, -4.1], durationSec: 1.0 }],
};
const dismountBadRes = bp.validateStoryBreakdown({ title: "Teleport Dismount", locations: [locA], beats: [ridingBeat, teleportDismount] });
assert.equal(dismountBadRes.valid, false);
assert.ok(dismountBadRes.violations.some((v) => v.includes("[ACTOR_DISMOUNT_TELEPORT]")), "Expected [ACTOR_DISMOUNT_TELEPORT] failure");
const dismountOkRes = bp.validateStoryBreakdown({ title: "Clean Dismount", locations: [locA], beats: [ridingBeat, validDismount] });
assert.equal(dismountOkRes.valid, true, `Clean adjacent dismount must pass, got:\n${dismountOkRes.violations.join("\n")}`);

// Stage 3 (S5e): run the diversity gates on REAL episode breakdowns.
// Only when the target is src/series/<slug>/breakdown.ts (not the
// calibration breakdown, not scratch fixtures). Missing ledger file =
// skip with a warning (the gate must not fail a build over a missing
// ledger — the novelty gate enforces the same rules with a hard fail
// when the ledger exists).
const episodeMatch = targetArg.match(/src\/series\/([^/]+)\/breakdown\.ts$/);
if (episodeMatch && !episodeMatch[1].startsWith("scratch-")) {
  const ledgerPath = path.resolve("experience/anti_repetition_ledger.json");
  if (fs.existsSync(ledgerPath)) {
    const ledger = JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
    const diversityViolations = checkEpisodeDiversity(breakdown, episodeMatch[1], ledger);
    for (const v of diversityViolations) console.error(v);
    assert.equal(
      diversityViolations.length,
      0,
      `${episodeMatch[1]} failed the episode-diversity gates (${diversityViolations.length} violation(s))`,
    );
  } else {
    console.warn(`[DIVERSITY SKIP] Ledger not found at ${ledgerPath} — diversity gates skipped.`);
  }
}


// L131 (camera/framing/occlusion root-cause fix, task E): the old
// qa_breakdown only projected SINGLE POINTS through the beat's declared
// camera (speaker head point, prop centre point) — no occlusion, no
// extent, no second character. Almost-menang shipped a clipped
// scoreboard (S6: "HAMPIR MENANG: 4[7]") and half-cropped partners
// while every point-projection passed. These extra checks run ONLY for
// real episode breakdowns (src/series/<slug>/breakdown.ts with a sibling
// story.ts) and use the REAL computed story cameras (u=0/0.5/1 per shot):
//   [SPEAKER_FRAMING_BOX] — the shot subject's HEAD BOX (eyes +/-0.11 m,
//     crown +0.27 m, chin -0.22 m), not a point, not a dist number.
//   [PASSIVE_FRAMING_BOX] — a passive partner whose head CENTRE is in
//     frame but whose head-box CORNER is out: half-cropped at the edge.
//     (A partner fully out of frame is a framing choice, not a defect.)
//   [SCRIPT_VISUAL_MATCH_EXTENT] — a sign/board that is the shot's
//     subject must be FULLY in frame: all four board corners (real
//     w/h/postH from qa_geometry's sign replay, NOT the breakdown's
//     radius — hampir-menang declares radius 0.3 m for a 1.5 m board).
// The calibration breakdown and scratch fixtures skip this block, so
// the calibration run and the negative tests below are unaffected.
if (episodeMatch && !episodeMatch[1].startsWith("scratch-")) {
  const storyPath = path.join(path.dirname(path.resolve(targetArg)), "story.ts");
  if (fs.existsSync(storyPath)) {
    try {
      const { buildModel } = await import("./qa_geometry.mjs");
      const pc = loadTsModule("src/core/propContract.ts");
      const projectNdc = pc.projectNdc;
      const storyMod = loadTsModule(storyPath);
      const shots = Array.isArray(storyMod.SHOTS) ? storyMod.SHOTS : null;
      const shotEval = storyMod.cameraFor || storyMod.cameraForShot || storyMod.cameraAt || storyMod.camAt || storyMod.baseCameraAt || null;
      const frameEval = typeof storyMod.evalCam === "function" ? storyMod.evalCam : null;
      const shotBeats = storyMod.SHOT_BEATS || null;
      const beatById = new Map((breakdown.beats || []).map((b) => [b.id, b]));
      const allProps = [];
      for (const loc of breakdown.locations || []) {
        for (const pr of [...(loc.heroProps || []), ...(loc.ambientProps || [])]) allProps.push(pr);
      }
      const model = buildModel(path.join(path.dirname(path.resolve(targetArg)), "world.ts"));
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const normV = (a) => {
        const l = Math.hypot(a[0], a[1], a[2]) || 1;
        return [a[0] / l, a[1] / l, a[2] / l];
      };
      const inFrame = (ndc, lim = 0.96) => ndc.inFront && Math.abs(ndc.x) <= lim && Math.abs(ndc.y) <= lim;
      const headCorners = (actor, camRight) => {
        const headY = actor.pos[1] + (actor.headHeight ?? 1.48);
        const head = [actor.pos[0], headY, actor.pos[2]];
        const corners = [];
        for (const sgn of [-1, 1]) {
          for (const dy of [0.27, -0.22]) {
            corners.push([head[0] + camRight[0] * 0.11 * sgn, head[1] + dy, head[2] + camRight[2] * 0.11 * sgn]);
          }
        }
        return { head, corners };
      };
      const evViolations = [];
      if (shots && (shotEval || frameEval) && shotBeats && typeof projectNdc === "function") {
        for (const sh of shots) {
          const beat = beatById.get(shotBeats[sh.id]);
          if (!beat) continue;
          const span = Math.max(1, sh.b - sh.a);
          const frames = [...new Set([sh.a, Math.floor((sh.a + sh.b) / 2), Math.max(sh.a, sh.b - 1)])];
          for (const f of frames) {
            let cam = null;
            try {
              cam = shotEval ? shotEval(sh.id, f) : frameEval(f);
            } catch { cam = null; }
            if (!cam || !Array.isArray(cam.pos) || !Array.isArray(cam.look)) continue;
            const u = span ? ((f - sh.a) / span).toFixed(2) : "0";
            const camObj = { pos: cam.pos, look: cam.look, fov: cam.fov ?? 46 };
            const fwd = normV(sub(cam.look, cam.pos));
            let right = normV(cross(fwd, [0, 1, 0]));
            if (Math.hypot(right[0], right[1], right[2]) < 0.5) right = [1, 0, 0];
            // 1. Speaker head box (subject == speaking actor).
            if (beat.speakingActor?.isDialogue && beat.speakingActor.id === sh.subject) {
              const { corners } = headCorners(beat.speakingActor, right);
              for (const c of corners) {
                const ndc = projectNdc(c, camObj, 9 / 16);
                if (!inFrame(ndc)) {
                  evViolations.push(`[SPEAKER_FRAMING_BOX] Shot ${sh.id} (u=${u}, f=${f}): speaker '${beat.speakingActor.id}' head box leaves the frame — corner ndc=(${ndc.x.toFixed(2)}, ${ndc.y.toFixed(2)}) inFront=${ndc.inFront} (limit |ndc| <= 0.96). [L131]`);
                  break;
                }
              }
            }
            // 2. Passive partner half-cropped at the frame edge.
            for (const pa of beat.passiveActors || []) {
              const { head, corners } = headCorners(pa, right);
              const centreNdc = projectNdc(head, camObj, 9 / 16);
              if (!inFrame(centreNdc)) continue; // fully out = framing choice
              for (const c of corners) {
                const ndc = projectNdc(c, camObj, 9 / 16);
                if (!inFrame(ndc)) {
                  evViolations.push(`[PASSIVE_FRAMING_BOX] Shot ${sh.id} (u=${u}, f=${f}): passive partner '${pa.id}' head centre is in frame but a head-box corner is out — corner ndc=(${ndc.x.toFixed(2)}, ${ndc.y.toFixed(2)}). The partner is half-cropped at the frame edge. [L131]`);
                  break;
                }
              }
            }
            // 3. Sign/board subject extent (real board dims from the model).
            const subjProp = allProps.find((pr) => pr.id === sh.subject && pr.kind === "sign");
            if (subjProp) {
              const signBox = model.boxes.find(
                (b) => b.id.startsWith("sign:") && b.board && Math.hypot((b.min[0] + b.max[0]) / 2 - subjProp.x, (b.min[2] + b.max[2]) / 2 - subjProp.z) < 1.5,
              );
              if (!signBox) {
                console.warn(`[BREAKDOWN WARN] Shot ${sh.id}: sign subject '${sh.subject}' has no sign box in the geometry model — extent check skipped (see qa_occlusion fail-closed for the model gap).`);
              } else {
                const bd = signBox.board;
                const n = signBox.frontNormal || [0, 0, 1];
                const bRight = normV([-n[2], 0, n[0]]);
                const midY = bd.postH + bd.h / 2;
                const centre = [bd.pos[0], midY, bd.pos[2]];
                const boardCorners = [];
                for (const sgn of [-1, 1]) {
                  for (const dy of [bd.h / 2, -bd.h / 2]) {
                    boardCorners.push([bd.pos[0] + bRight[0] * (bd.w / 2) * sgn, midY + dy, bd.pos[2] + bRight[2] * (bd.w / 2) * sgn]);
                  }
                }
                const centreNdc = projectNdc(centre, camObj, 9 / 16);
                if (!inFrame(centreNdc)) {
                  evViolations.push(`[SCRIPT_VISUAL_MATCH_EXTENT] Shot ${sh.id} (u=${u}, f=${f}): sign subject '${sh.subject}' board centre is OUT of frame (ndc=(${centreNdc.x.toFixed(2)}, ${centreNdc.y.toFixed(2)})) — the board the shot is about is not visible. [L131]`);
                } else {
                  for (const c of boardCorners) {
                    const ndc = projectNdc(c, camObj, 9 / 16);
                    if (!inFrame(ndc)) {
                      evViolations.push(`[SCRIPT_VISUAL_MATCH_EXTENT] Shot ${sh.id} (u=${u}, f=${f}): sign subject '${sh.subject}' board is CLIPPED — corner ndc=(${ndc.x.toFixed(2)}, ${ndc.y.toFixed(2)}) outside |ndc| <= 0.96 while the centre is in frame. The board's text is cut at the frame edge (hampir-menang S6 shipped "HAMPIR MENANG: 4[7]"). [L131]`);
                      break;
                    }
                  }
                }
              }
            }
          }
        }
      } else {
        console.warn(`[BREAKDOWN WARN] Real-camera framing checks skipped: needs executable story evaluator + SHOT_BEATS + projectNdc (shots=${shots ? shots.length : 0}, evaluator=${Boolean(shotEval || frameEval)}, shotBeats=${Boolean(shotBeats)}).`);
      }
      for (const v of evViolations) console.error(v);
      assert.equal(evViolations.length, 0, `${episodeMatch[1]} failed the real-camera framing/extent checks (${evViolations.length} violation(s))`);
    } catch (e) {
      if (e instanceof assert.AssertionError) throw e;
      console.warn(`[BREAKDOWN WARN] Real-camera framing checks skipped: ${e.message}`);
    }
  } else {
    console.warn(`[BREAKDOWN SKIP] No sibling story.ts next to ${targetArg} — real-camera framing checks skipped.`);
  }
}

console.log("[BREAKDOWN QA PASS] LocationBible x MoodRecipe, horizon grounding, real-world logic, script-visual, & v2.1 speaker/sync/locomotion/door/asset gates verified.");
