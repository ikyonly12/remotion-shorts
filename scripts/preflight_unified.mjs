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
 *   node scripts/preflight_unified.mjs --slug <slug> [--legacy] [--fail-fast] [--no-contract]
 * (prebuild_probe runs by default since Fase 0 wiring; --include-probe is
 * accepted but no longer needed.)
 */
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { installDomCanvasStub } from "./lib/load_ts.mjs";
// [VERIFY_NO_SKIP]: shared contract — exit 3 (SKIP) from any gate FAILS
// preflight unless the episode waives that gate with a reason. The exports
// below are used as-is; do not rename them.
import {
  EXIT_SKIP,
  aggregateGateResults,
  classifyGateOutcome,
  formatGateLine,
  readVerifyNoSkipWaiver,
} from "./qa_verify_no_skip.mjs";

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
  void includeProbe; // accepted for compat; prebuild_probe runs by default (E-6)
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

  // Conditional inputs for the Fase 0 wired gates (fail-closed gates
  // must not fire before their input exists):
  //  - qa_checklist_complete exits 2 when out/qa/<slug>/stills_checklist.json
  //    does not exist yet — preflight-before-stills skips it with a note;
  //    the render stage (check_and_render.py) still enforces the checklist.
  //  - qa_text_checks + qa_mystery both read voice/words.json and exit 2
  //    when it is missing — same skip-with-note treatment.
  //  - qa_story_chain returns exit 3 (SKIP) for every non-season-C episode
  //    (all its checks SKIP by design) and [VERIFY_NO_SKIP] turns an
  //    unwaived SKIP on a required gate into a preflight FAIL — so it is
  //    only wired for season-C episodes (STORY_CHAIN season "C" /
  //    seasonC: true, or a season-C text marker, mirroring the gate's own
  //    isSeasonC detection in qa_story_chain.mjs).
  const checklistPath = path.join("out", "qa", slug, "stills_checklist.json");
  const hasChecklist = fs.existsSync(checklistPath);
  const wordsPath = path.join(epDir, "voice", "words.json");
  const hasWords = fs.existsSync(wordsPath);
  const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, " ").replace(/\/\/[^\n]*/g, " ");
  const chainText = [
    fs.existsSync(storyTs) ? stripComments(fs.readFileSync(storyTs, "utf8")) : "",
    fs.existsSync(breakdownTs) ? stripComments(fs.readFileSync(breakdownTs, "utf8")) : "",
    hasWords ? fs.readFileSync(wordsPath, "utf8") : "",
  ].join("\n");
  const isSeasonC =
    /season\s*:\s*["']C["']/i.test(chainText) ||
    /seasonC\s*:\s*true/.test(chainText) ||
    /Bu\s+Ratna|Kang\s+Udin|kotak\s+amal|anak\s+yang\s+difitnah/i.test(chainText) ||
    /\bAdi\b/.test(chainText);
  if (!hasChecklist) {
    console.log(`[CHECKLIST_NOT_YET] ${checklistPath} does not exist yet — qa_checklist_complete skipped in preflight (render stage still enforces the stills checklist).`);
  }
  if (!hasWords) {
    console.log(`[WORDS_NOT_YET] ${wordsPath} does not exist yet — qa_text_checks + qa_mystery skipped in preflight (both exit 2 without words.json).`);
  }
  if (!isSeasonC) {
    console.log(`[STORY_CHAIN_NOT_SEASON_C] ${slug} is not a season-C episode (no STORY_CHAIN season "C" / season-C marker) — qa_story_chain skipped (it would SKIP on every check).`);
  }

  const tasks = [
    // P0 [COMPOSITION_REGISTRY]: a dead <Composition> outside RemotionRoot's
    // return passed 28/28 preflight + tsc and only died at cloud stills
    // dispatch (commit 4e247bf, 6/6 stills runs failed). Repo-wide and cheap,
    // so it runs first and fails fast before per-episode gates burn time.
    ["qa_composition_registry", "./qa_composition_registry.mjs", []],
    // --- Fase 0 wiring (fail-fast order): registry → checklist →
    // single_source → prop_gated → texture → dof_coc → ndc_subject →
    // raycast → text_checks → mystery → shake_zero → light_above_only →
    // story_chain. Wired below: qa_checklist_complete (conditional on the
    // stills checklist file existing), qa_ndc_subject, qa_mystery
    // (conditional on voice/words.json), qa_light_above_only (conditional
    // on world.ts existing), qa_story_chain (conditional on season C).
    // NOT wired: nothing left from this Fase 0 batch — all four gates are
    // in. (qa_light_above_only landed from builder 4 mid-run and was
    // wired too: it exports runCli + has an import guard.)
    ...(hasChecklist ? [["qa_checklist_complete", "./qa_checklist_complete.mjs", [checklistPath]]] : []),
    // World-dependent gates are conditional on hasBreakdown && hasWorld
    // (same pattern as qa_world_audit): without those files they return
    // exit 2 ([SINGLE_SOURCE_POSITION] missing file / [PROP_GATED]
    // cannot read / [TEXTURE_NO_DATA] / [TEXT_CHECKS] missing files).
    ...(hasBreakdown && hasWorld ? [["qa_single_source", "./qa_single_source.mjs", ["--slug", slug]]] : []),
    ...(hasBreakdown && hasWorld ? [["qa_prop_gated", "./qa_prop_gated.mjs", ["--slug", slug]]] : []),
    ...(hasBreakdown && hasWorld ? [["qa_texture", "./qa_texture.mjs", ["--episode", slug]]] : []),
    // qa_dof_coc runCli does argv.slice(2) internally (it expects a
    // process.argv-shaped array), so pass a dummy [node, script] prefix —
    // a bare [storyTs] would be sliced away and the gate would silently
    // check EVERY episode instead of this one.
    ["qa_dof_coc", "./qa_dof_coc.mjs", ["node", "qa_dof_coc.mjs", storyTs]],
    // qa_ndc_subject takes a positional <story.ts>; when the story has no
    // executable evaluator / SHOT_BEATS / projectNdc it WARNs and exits 0
    // (fail-open by design), so it is wired unconditionally.
    ["qa_ndc_subject", "./qa_ndc_subject.mjs", [storyTs]],
    ...(hasWorld ? [["qa_raycast_coverage", "./qa_raycast_coverage.mjs", [worldTs]]] : []),
    ...(hasBreakdown && hasWorld && hasWords ? [["qa_text_checks", "./qa_text_checks.mjs", ["--slug", slug]]] : []),
    // qa_mystery takes a positional <episode-dir>; loadEpisode throws
    // (exit 2) without voice/words.json, so it is wired only when words
    // exist — same guard as qa_text_checks above.
    ...(hasWords ? [["qa_mystery", "./qa_mystery.mjs", [epDir]]] : []),
    // qa_shake_zero takes a positional <slug | story.ts>; returns exit 3
    // (SKIP) when the story file is missing — the [VERIFY_NO_SKIP]
    // handling below turns that into a FAIL on this required gate.
    ["qa_shake_zero", "./qa_shake_zero.mjs", [storyTs]],
    // qa_light_above_only takes --slug; checkEpisode throws (exit 2)
    // when world.ts is missing, so it is wired only when world.ts exists.
    // NOTE: it returns exit 3 (SKIP) when world.ts declares no light at
    // all — [VERIFY_NO_SKIP] turns that into a preflight FAIL unless the
    // episode waives it (same treatment as qa_shake_zero's exit 3).
    ...(hasWorld ? [["qa_light_above_only", "./qa_light_above_only.mjs", ["--slug", slug]]] : []),
    // qa_story_chain takes --slug; season-C only (see isSeasonC above).
    ...(isSeasonC ? [["qa_story_chain", "./qa_story_chain.mjs", ["--slug", slug]]] : []),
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
  // E-6: prebuild_probe is a default gate now, not opt-in via
  // --include-probe. ADVISORY ONLY — its runCli always returns 0;
  // findings print, they never fail preflight.
  tasks.push(["prebuild_probe", "./prebuild_probe.mjs", [storyTs]]);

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
    // [VERIFY_NO_SKIP]: exit 3 means the gate skipped its primary input —
    // classify it through the shared contract, never as a silent pass.
    const outcomeCode =
      code === EXIT_SKIP
        ? classifyGateOutcome({ gate: name, checked: 0, skipped: [{ reason: `${name} exited 3 (SKIP)` }], primarySkipped: true })
        : code;
    results.push({ name, code: outcomeCode, ms });
    // Per-gate summary: name + code + ms + CHECKED/SKIPPED (gates report
    // checked/skipped only via stdout, so "-" / "0" here means "not
    // reported by the gate's return value" — see the aggregate lines
    // below for the CHECKED/SKIPPED verdict).
    console.log(`${formatGateLine({ name, code: outcomeCode, checked: null, skipped: [] })} ms=${ms}`);
    if (outcomeCode !== 0 && failFast) break;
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

  // [VERIFY_NO_SKIP]: a SKIP (exit 3) on a REQUIRED gate FAILS preflight
  // unless the episode declares VERIFY_NO_SKIP_WAIVER with a reason for
  // that gate (read from story.ts, never executed). prebuild_probe is
  // advisory (always exit 0) so it is non-required.
  const waivers = readVerifyNoSkipWaiver(epDir);
  const vns = aggregateGateResults(
    results.map((r) => ({ ...r, required: r.name !== "prebuild_probe" })),
    { waivers: waivers ? [waivers] : [] },
  );
  for (const line of vns.lines) console.log(line);

  const failed = results.filter((r) => r.code !== 0 && !vns.waived.includes(r.name));
  const totalSec = ((Date.now() - tStart) / 1000).toFixed(2);
  console.log(`\n[PREFLIGHT UNIFIED] ${slug}: ${results.length - failed.length}/${results.length} gate(s) passed in ${totalSec}s`);
  if (failed.length > 0 || vns.exitCode !== 0) {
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
