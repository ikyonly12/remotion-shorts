#!/usr/bin/env node
/**
 * Unified Single-Process Kampung Preflight Orchestrator (`preflight_unified.mjs`).
 *
 * Replaces ~24 sequential Node subprocess spawns with one Node process sharing:
 *  - one disk-backed `load_ts.mjs` module cache (`out/.ts_cache/` + `memCache`)
 *  - one instrumented Canvas2D DOM stub (`installDomCanvasStub()`)
 *  - one shared `buildModel(world.ts)` geometry cache across occlusion/sightline/breakdown/readability/probe
 * Concurrently executes `qa_contract.mjs` (which uses domain-split self-test caches).
 *
 * Usage:
 *   node scripts/preflight_unified.mjs --slug <slug> [--legacy] [--fail-fast] [--no-contract] [--include-probe]
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { installDomCanvasStub } from "./lib/load_ts.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Gates added 2026-12-11 (gate pra-render). config/prerender_gates.json
// enforce=false -> they run and print every finding but do not fail
// preflight (episodes already in integration are not stopped mid-flight);
// the user flips it to true when production starts.
const NEW_GATES = new Set(["qa_face_probe", "qa_light_above_only", "qa_shake_zero"]);
function newGatesEnforced() {
  try {
    return JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "config/prerender_gates.json"), "utf8")).enforce === true;
  } catch {
    return false;
  }
}

export async function runUnifiedPreflight(argv = process.argv.slice(2)) {
  const tStart = Date.now();
  process.chdir(REPO_ROOT);
  installDomCanvasStub();

  const slugIdx = argv.indexOf("--slug");
  const slug = slugIdx >= 0 ? argv[slugIdx + 1] : argv.find((a) => !a.startsWith("--"));
  if (!slug) {
    console.error("Usage: node scripts/preflight_unified.mjs --slug <slug> [--legacy] [--fail-fast] [--no-contract] [--include-probe] [--no-face-probe]");
    return 2;
  }
  const legacy = argv.includes("--legacy");
  const failFast = argv.includes("--fail-fast");
  const noContract = argv.includes("--no-contract");
  const includeProbe = argv.includes("--include-probe");
  // check_and_render.py runs qa_face_probe itself as a HARD gate (not waivable by
  // --user-override; per-shot FACE_PROBE_WAIVERS in story.ts instead), so it skips it here.
  const noFaceProbe = argv.includes("--no-face-probe");

  const epDir = path.join("src", "series", slug);
  const storyTs = path.join(epDir, "story.ts");
  const worldTs = path.join(epDir, "world.ts");
  const breakdownTs = path.join(epDir, "breakdown.ts");
  const blueprintMd = path.join(epDir, "BLUEPRINT.md");
  const hasBreakdown = fs.existsSync(breakdownTs);
  const hasWorld = fs.existsSync(worldTs);
  const hasBlueprint = fs.existsSync(blueprintMd);

  if (hasBreakdown && !hasWorld) {
    console.error(`[WORLD_MISSING] ${epDir} has breakdown.ts but no world.ts — every episode needs a real world.ts to audit against`);
    return 1;
  }
  if (!hasBlueprint && !legacy) {
    console.error(`[BLUEPRINT_MISSING] Missing ${blueprintMd} — L118 requires a complete BLUEPRINT.md Shot Synchronization Matrix before building/rendering a non-legacy episode!`);
    return 1;
  }

  const reportFlag = legacy ? ["--report"] : [];
  const grandFlag = legacy ? ["--grandfathered"] : [];

  // Spawn qa_contract.mjs concurrently if requested so its domain checks overlap in-process gates.
  const contractPromise = noContract
    ? Promise.resolve({ name: "qa_contract", code: 0, ms: 0, skipped: true })
    : new Promise((resolve) => {
        const t0 = Date.now();
        const child = spawn(process.execPath, ["scripts/qa_contract.mjs"], { stdio: ["ignore", "pipe", "pipe"] });
        let out = "";
        let err = "";
        child.stdout.on("data", (d) => { out += d; });
        child.stderr.on("data", (d) => { err += d; });
        child.on("close", (code) => {
          resolve({ name: "qa_contract", code: code ?? 1, ms: Date.now() - t0, out, err });
        });
      });

  const tasks = [
    // P0 [COMPOSITION_REGISTRY]: a dead <Composition> outside RemotionRoot's
    // return passed 28/28 preflight + tsc and only died at cloud stills
    // dispatch (commit 4e247bf, 6/6 stills runs failed). Repo-wide and cheap,
    // so it runs first and fails fast before per-episode gates burn time.
    ["qa_composition_registry", "./qa_composition_registry.mjs", []],
    // P5 (L-MUS-047): the previous episode must be closed (critique +
    // learn + defects.json + evaluation doc) before this one builds —
    // first, so a blocked episode fails fast.
    ["qa_postvideo", "./qa_postvideo.mjs", ["--slug", slug]],
    ["qa_camera", "./qa_camera.mjs", [storyTs]],
    // P1 (L-MUS-043): walk phase must reach every facing + Pool key.
    ["qa_walk_cycle", "./qa_walk_cycle.mjs", [slug]],
    ["qa_edu_cutaway", "./qa_edu_cutaway.mjs", [slug]],
    ...(legacy ? [] : [["qa_story_variety", "./qa_story_variety.mjs", [slug]]]),
    ["qa_far_field", "./qa_far_field.mjs", [slug, ...reportFlag]],
    ["qa_cast_gender", "./qa_cast_gender.mjs", [slug, ...reportFlag]],
    ["qa_site_plan", "./qa_site_plan.mjs", [slug, ...reportFlag]],
    ["qa_floor_plan", "./qa_floor_plan.mjs", [slug, ...reportFlag]],
    ["qa_shot_contrast", "./qa_shot_contrast.mjs", [storyTs.replace(/\\/g, "/"), ...grandFlag]],
    // P3 (L-MUS-045): kicks must be motivated, visible, and timed.
    ["qa_kick_visibility", "./qa_kick_visibility.mjs", [storyTs]],
    ...(hasBlueprint ? [["qa_blueprint", "./qa_blueprint.mjs", [epDir]]] : []),
    ["qa_transitions", "./qa_transitions.mjs", [storyTs]],
    ["qa_lipsync", "./qa_lipsync.mjs", [epDir, ...grandFlag]],
    // Geometry / world / 3D checks (sharing cached buildModel(worldTs) + loadTs memCache)
    ["qa_occlusion", "./qa_occlusion.mjs", [storyTs]],
    ["qa_sightline", "./qa_sightline.mjs", [storyTs]],
    ...(hasBreakdown ? [["qa_breakdown", "./qa_breakdown.mjs", [breakdownTs]]] : [["qa_breakdown", "./qa_breakdown.mjs", []]]),
    ...(hasBreakdown && hasWorld
      ? [
          ["qa_world_audit", "./qa_world_audit.mjs", [breakdownTs, worldTs]],
          ["qa_world_collapse", "./qa_world_collapse.mjs", [breakdownTs, worldTs, "--slug", slug]],
          ["qa_set_logic", "./qa_set_logic.mjs", [breakdownTs, worldTs]],
          ["qa_set_novelty", "./qa_set_novelty.mjs", [slug, breakdownTs, worldTs]],
          ["qa_archetype", "./qa_archetype.mjs", [breakdownTs, worldTs]],
          ["qa_scale", "./qa_scale.mjs", [breakdownTs, worldTs]],
        ]
      : []),
    ["qa_wide_readability", "./qa_wide_readability.mjs", ["--slug", slug]],
    ["qa_prop_readability", "./qa_prop_readability.mjs", ["--slug", slug]],
    ["qa_rider_grip", "./qa_rider_grip.mjs", []],
    ["qa_scene_physics", "./qa_scene_physics.mjs", []],
    // L-MUS-056 (user 2026-12-11 08:03 WIB: ZERO SHAKE + light only as cone beams
    // from a real aperture to the floor). Both gates existed with core checks and
    // self-tests but were NOT in this list (grep 2026-12-11: zero references), so
    // preflight passed plane god-rays and handheld sway. New episodes only:
    // legacy episodes predate the rule (Ep1-5 world swap is tracked separately).
    ...(legacy ? [] : [
      ["qa_light_above_only", "./qa_light_above_only.mjs", [slug]],
      ["qa_shake_zero", "./qa_shake_zero.mjs", [slug]],
    ]),
  ];
  if (includeProbe) {
    tasks.push(["prebuild_probe", "./prebuild_probe.mjs", [storyTs]]);
  }

  const enforceNew = newGatesEnforced();
  const results = [];
  for (const [name, modRel, cliArgs] of tasks) {
    const t0 = Date.now();
    let code = 0;
    try {
      const mod = await import(modRel);
      if (typeof mod.runCli !== "function") {
        throw new Error(`${modRel} does not export runCli(argv)`);
      }
      const r = await mod.runCli(cliArgs);
      code = typeof r === "number" ? r : 0;
      if (name === "qa_shake_zero" && code === 3) code = 0; // 3 = no story.ts to audit (skip), not a failure
      if (code !== 0 && NEW_GATES.has(name) && !enforceNew) {
        console.log(`[NEW GATE REPORT-ONLY] ${name} exit ${code} — findings above are NOT blocking yet (config/prerender_gates.json enforce=false)`);
        code = 0;
      }
    } catch (e) {
      code = typeof e?._exitCode === "number" ? e._exitCode : 1;
      console.error(`[PREFLIGHT ERROR] ${name}: ${e?.stack || e?.message || e}`);
    }
    const ms = Date.now() - t0;
    results.push({ name, code, ms });
    if (code !== 0 && failFast) break;
  }

  // G2 real face probe (L-CLA, 2026-12-11): ray-casts the TRUE head polygon of
  // every actor card in the real world.update() staging. qa_sightline aims at
  // guessed face points and PASSED Ep6 S1/S4/S5 (bench backrest across Kang
  // Udin's eyes) and Ep3 S16-S18 (etalase splitting Bu Ratna's face); this
  // probe fails both. Runs as a CHILD process: it swaps
  // document.createElement for a geometry-recording canvas, which must not
  // leak into the in-process gates above.
  if (!noFaceProbe && !(failFast && results.some((r) => r.code !== 0)) && hasWorld) {
    const t0 = Date.now();
    const code = await new Promise((resolve) => {
      const child = spawn(process.execPath, ["scripts/qa_face_probe.mjs", "--slug", slug, ...reportFlag, ...(enforceNew ? [] : ["--report"])], { stdio: ["ignore", "inherit", "inherit"] });
      child.on("close", (c) => resolve(c ?? 1));
    });
    results.push({ name: "qa_face_probe", code, ms: Date.now() - t0 });
  }

  const contractRes = await contractPromise;
  if (!contractRes.skipped) {
    if (contractRes.out) process.stdout.write(contractRes.out);
    if (contractRes.err) process.stderr.write(contractRes.err);
    results.push({ name: contractRes.name, code: contractRes.code, ms: contractRes.ms });
  }

  const failed = results.filter((r) => r.code !== 0);
  const totalSec = ((Date.now() - tStart) / 1000).toFixed(2);
  console.log(`\n[PREFLIGHT UNIFIED] ${slug}: ${results.length - failed.length}/${results.length} gate(s) passed in ${totalSec}s`);
  if (failed.length > 0) {
    console.error(`[PREFLIGHT UNIFIED FAIL] Failed gate(s): ${failed.map((f) => `${f.name} (exit ${f.code})`).join(", ")}`);
    return 1;
  }
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  runUnifiedPreflight(process.argv.slice(2)).then((code) => process.exit(code));
}
