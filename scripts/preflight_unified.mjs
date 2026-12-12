#!/usr/bin/env node
/* global console, process */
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

// Gates added 2026-12-11 (gate pra-render). Enforcement is PER GATE in
// config/prerender_gates.json: "enforce": { "qa_shake_zero": true, ... }.
// A gate with enforce !== true runs and prints every finding but does
// not fail preflight (report-only, raw exit code printed — never a
// fake PASS). Legacy boolean form ("enforce": true/false) still works
// as all-gates on/off for old configs.
const NEW_GATES = new Set([
  "qa_face_probe", "qa_light_above_only", "qa_shake_zero",
  // Stikman P0 episode gates (2026-12-12): same per-gate enforce lever.
  // qa_camera_grammar is deliberately NOT here — it is a core-module
  // contract self-test (no per-episode input), so it blocks every slug.
  "qa_caption_chunks", "qa_asset_manifest", "qa_edit_list",
  // Rumah Emak 2026-12-12: relasi karakter-objek + arah cahaya blocking
  // untuk slug baru (enforce=true di config/prerender_gates.json).
  "qa_relasi_karakter_objek", "qa_light_direction",
  // Audio cues 2026-12-12: 4-layer sound design, blocking Ep5-10 + new slugs.
  "qa_audio_cues",
  // Gate E 2026-12-12: interior roof ray + emotion frame, blocking Ep5-10.
  "qa_interior_roof", "qa_emotion_frame",
]);
function gateEnforced(name) {
  try {
    const enforce = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "config/prerender_gates.json"), "utf8")).enforce;
    if (typeof enforce === "boolean") return enforce;
    return enforce?.[name] === true;
  } catch {
    return false;
  }
}
// The 10 Season C slugs are already delivered. Gates wired 2026-12-12
// (qa_penetration, qa_story_v6, qa_material_map, qa_pose_implemented,
// qa_scene_physics slug mode, qa_face_probe) found REAL defects in
// them that have not been fixed in the episodes yet — subtitle leak
// 0-3s Ep1/2/3/5, flat materials 9/10, pose FAIL Ep1/Ep7, scene
// physics street overlap, face blocked Ep1/Ep6. For these slugs the
// identical gates run REPORT-ONLY (findings + raw exit printed, not
// blocking) so delivered episodes are not stopped retroactively;
// every NEW slug is BLOCKING on the same gates. Removing a slug from
// this set (after fixing its episode) makes it blocking again.
const LEGACY_REPORT_ONLY_SLUGS = new Set([
  "adi-dituduh-maling", "tasbih-yang-buram", "tawaran-yang-menghina",
  "saksi-yang-dibungkam", "taruhan-yang-naik", "lampu-pos-ronda",
  "lembar-yang-robek", "bukti-yang-dirobek", "saksi-kecil-yang-bicara",
  "bukti-di-depan-warga",
]);
// Gates that are report-only for legacy slugs / --legacy, blocking otherwise.
const LEGACY_REPORT_ONLY_GATES = new Set([
  "qa_story_v6", "qa_material_map", "qa_pose_implemented", "qa_scene_physics",
  // Rumah Emak: Season C legacy tidak punya deklarasi relasi/lighting_intent
  // (0-checked) -> report-only; 10 slug baru BLOCKING.
  "qa_relasi_karakter_objek", "qa_light_direction",
  // Stikman P0 (2026-12-12): qa_edit_list FAILs delivered Season C for
  // real (Ep1 18 violations: same-subject dissolves without angleDeg,
  // macro inserts dissolved both sides); qa_caption_chunks +
  // qa_asset_manifest pass today but follow the same legacy rule so a
  // future finding on a delivered slug is recorded, not retro-blocking.
  "qa_caption_chunks", "qa_asset_manifest", "qa_edit_list",
  // Audio cues: delivered episodes predate the 4-layer rule (Ep1 plan = 0
  // foley, FAILs for real); report-only there, BLOCKING Ep5-10/new slugs.
  "qa_audio_cues", "qa_interior_roof", "qa_emotion_frame",
  // Rumah Emak 2026-12-12: relasi karakter-objek + arah cahaya blocking
  // untuk slug baru (enforce=true di config/prerender_gates.json).
  "qa_relasi_karakter_objek", "qa_light_direction",
  // Child-process gates below (same legacy rule, same recorded reason):
  "qa_face_probe", "qa_penetration",
]);
// qa_light_direction FLIPPED to BLOCKING for new slugs 2026-12-12
// (season Rumah Emak: lighting_intent declared per episode in
// src/core/rumahEmakWorld.ts RUMAH_EMAK_LIGHTING + config/
// rumah_emak_season.json, builders copy intent into breakdown/story).
// Season C legacy stays report-only via LEGACY_REPORT_ONLY_GATES
// (0 shots checked there); a new slug with 0 checked exits 3 SKIP and
// [VERIFY_NO_SKIP] fails preflight — never a fake PASS.
const ALWAYS_REPORT_ONLY_GATES = new Map([]);

/**
 * Why `name` is report-only for this slug, or null when it BLOCKS.
 * Pure + exported so the legacy-vs-new classification is unit-testable
 * without a full preflight run. Report-only never rewrites the
 * printed status: the gate line shows the RAW exit (FAIL/SKIP stays
 * FAIL/SKIP) plus this reason; only the blocking effect is removed.
 */
const AUDIO_CUES_DELIVERED_SLUGS = new Set([
  "kardus-pertama-di-teras", "meteran-di-kamar-emak",
  "amplop-di-meja-teras", "telepon-bibi-malam-itu",
]);
export function gateReportOnlyReason(name, slug, legacy = false) {
  if (ALWAYS_REPORT_ONLY_GATES.has(name)) return ALWAYS_REPORT_ONLY_GATES.get(name);
  if (["qa_audio_cues", "qa_interior_roof", "qa_emotion_frame"].includes(name) && AUDIO_CUES_DELIVERED_SLUGS.has(slug)) {
    return "Rumah Emak Ep1-4 delivered before this gate (user: jangan revisi, Ep2 atap report-only); raw FAIL recorded, Ep5-10 blocking";
  }
  if (LEGACY_REPORT_ONLY_GATES.has(name) && (legacy || LEGACY_REPORT_ONLY_SLUGS.has(slug))) {
    return "Season C legacy slug / --legacy: real findings recorded, episode not yet fixed";
  }
  if (NEW_GATES.has(name) && legacy) return "--legacy episode predates this gate";
  if (NEW_GATES.has(name) && !gateEnforced(name)) {
    return `config/prerender_gates.json enforce.${name} is not true`;
  }
  return null;
}

/**
 * Caption limits for qa_caption_chunks: the episode channel's declared
 * subtitle max_words/max_chars (config/channels.json, via FORMAT.json
 * "channel") win — a channel declaring 22 chars is gated at 22, matching
 * Subtitles.tsx effMaxChars. No channel / unreadable config falls back
 * to the Subtitles defaults (3 words / 16 chars), never to no gate.
 */
export function captionLimitsForEpisode(epDir) {
  try {
    const format = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, epDir, "FORMAT.json"), "utf8"));
    const channels = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, "config/channels.json"), "utf8")).channels;
    const sub = channels.find((c) => c.id === format.channel)?.subtitle;
    if (Number.isFinite(sub?.max_words) && Number.isFinite(sub?.max_chars)) {
      return { maxWords: sub.max_words, maxChars: sub.max_chars };
    }
  } catch { /* fall through to defaults */ }
  return { maxWords: 3, maxChars: 16 };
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
    // Wired 2026-12-12 (audit replay-nongeometri): these gates existed
    // with self-tests but 0 references here, so subtitle 0-3s leaks,
    // flat materials and unimplemented poses shipped. Blocking for new
    // episodes; report-only for the 10 delivered Season C slugs (see
    // LEGACY_REPORT_ONLY_GATES). qa_story_v6 exits 3 (SKIP) when the
    // episode declares no season with rules — on a new episode that
    // SKIP fails preflight via [VERIFY_NO_SKIP] until rules exist.
    ["qa_story_v6", "./qa_story_v6.mjs", ["--slug", slug]],
    ["qa_material_map", "./qa_material_map.mjs", ["--slug", slug]],
    ["qa_pose_implemented", "./qa_pose_implemented.mjs", ["--slug", slug]],
    // Blocking for new slugs since 2026-12-12 (see above).
    ["qa_light_direction", "./qa_light_direction.mjs", ["--slug", slug]],
    // Kontrak relasi karakter-objek: deklarasi RELASI_KARAKTER_OBJEK di
    // story.ts divalidasi angka (seatY/groundY/grip/support/disc/tiang).
    ["qa_relasi_karakter_objek", "./qa_relasi_karakter_objek.mjs", [slug]],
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
    // qa_scene_physics takes the slug (2026-12-12): wired WITHOUT an
    // argument it only ever audited its own fixtures — the one real
    // collision check never saw an episode (audit core-gates.md §3).
    // Blocking for new episodes; report-only for Season C legacy
    // (real street-overlap FAILs not yet fixed in those episodes).
    ["qa_scene_physics", "./qa_scene_physics.mjs", [slug]],
    // Stikman P0 (2026-12-12, META-4 wiring): qa_asset_manifest default
    // mode = texture-sheet registry + legacy manifest inventory; real
    // defects (missing file, empty license, hash mismatch) FAIL, the 2
    // known legacy schema gaps stay WARN until manifest migration —
    // --strict is NOT wired yet because it would block every new
    // episode on repo-wide legacy debt, not on the episode. runCli
    // slices argv[2:], so pass a dummy [node, script] prefix (same
    // trap as qa_dof_coc above).
    ["qa_asset_manifest", "./qa_asset_manifest.mjs", ["node", "qa_asset_manifest.mjs"]],
    // qa_edit_list audits the real SHOTS table (dissolve cap 4-15f,
    // same-subject dissolve needs >30deg angleDeg, macro insert >=30f
    // hard cuts, coverage 0..TOTAL). NO --warn-only: legacy Season C
    // is report-only via LEGACY_REPORT_ONLY_GATES, new episodes block.
    ["qa_edit_list", "./qa_edit_list.mjs", [storyTs]],
    // NOTE: qa_shake_zero + qa_light_above_only used to be wired TWICE
    // (once above with [storyTs]/[--slug slug], once here with [slug]
    // for non-legacy). Both argument forms resolve to the same episode
    // in both gates, so the second pair was a pure duplicate — removed
    // 2026-12-12. The surviving pair is enforce=true per gate in
    // config/prerender_gates.json (10/10 PASS on Season C); --legacy
    // episodes run them report-only (they predate the rule).
  ];
  // E-6: prebuild_probe is a default gate now, not opt-in via
  // --include-probe. ADVISORY ONLY — its runCli always returns 0;
  // findings print, they never fail preflight.
  tasks.push(["prebuild_probe", "./prebuild_probe.mjs", [storyTs]]);

  const reportOnlyReason = (name) => gateReportOnlyReason(name, slug, legacy);
  const results = [];
  const record = (name, rawCode, ms) => {
    const reason = reportOnlyReason(name);
    const code = reason ? 0 : rawCode;
    results.push({ name, code, rawCode, reportOnly: reason, ms });
    console.log(
      `${formatGateLine({ name, code: rawCode, checked: null, skipped: [] })} ms=${ms}` +
        (reason ? ` (REPORT-ONLY: ${reason} — raw exit ${rawCode} does not block)` : " (blocking)"),
    );
    return code;
  };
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
    } catch (e) {
      code = typeof e?._exitCode === "number" ? e._exitCode : 1;
      console.error(`[PREFLIGHT ERROR] ${name}: ${e?.stack || e?.message || e}`);
    }
    const ms = Date.now() - t0;
    // [VERIFY_NO_SKIP]: exit 3 means the gate skipped its primary input —
    // classify it through the shared contract, never as a silent pass.
    // (qa_shake_zero exit 3 used to be rewritten to 0 here — removed
    // 2026-12-12: a SKIP on a blocking gate is a FAIL, --legacy and
    // report-only reasons above are the only exemptions.)
    const outcomeCode =
      code === EXIT_SKIP
        ? classifyGateOutcome({ gate: name, checked: 0, skipped: [{ reason: `${name} exited 3 (SKIP)` }], primarySkipped: true })
        : code;
    if (record(name, outcomeCode, ms) !== 0 && failFast) break;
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
    // No --report: capture the RAW exit and let record() apply the
    // report-only rule, so the printed status stays honest.
    const code = await new Promise((resolve) => {
      const child = spawn(process.execPath, ["scripts/qa_face_probe.mjs", "--slug", slug], { stdio: ["ignore", "inherit", "inherit"] });
      child.on("close", (c) => resolve(c ?? 1));
    });
    record("qa_face_probe", code, Date.now() - t0);
  }

  // qa_penetration: volume-vs-volume on the real scene (solid/actor/camera/
  // ground). Child process for the same reason as qa_face_probe — it loads
  // the episode world through the geometry-recording canvas, which must not
  // leak into the in-process gates. Blocking except legacy/Season-C slugs
  // (raw exit captured, record() applies the report-only rule).
  if (!(failFast && results.some((r) => r.code !== 0)) && hasWorld) {
    const t0 = Date.now();
    const code = await new Promise((resolve) => {
      const child = spawn(process.execPath, ["scripts/qa_penetration.mjs", slug], { stdio: ["ignore", "inherit", "inherit"] });
      child.on("close", (c) => resolve(c ?? 1));
    });
    record("qa_penetration", code, Date.now() - t0);
  }

  // Stikman P0 child-process gates (2026-12-12): qa_camera_grammar and
  // qa_caption_chunks have no runCli export and call process.exit at
  // module top level, so importing them here would kill preflight —
  // they run as children and only their raw exit is recorded.
  // Fail-closed: a missing gate file is [GATE_MISSING] exit 1, never a
  // silent skip; exit 3 (SKIP / 0-checked) goes through the same
  // [VERIFY_NO_SKIP] classification as the in-process tasks.
  const runChildGate = async (name, script, args) => {
    if (!(failFast && results.some((r) => r.code !== 0))) {
      const t0 = Date.now();
      let code;
      if (!fs.existsSync(script)) {
        console.error(`[GATE_MISSING] ${script} does not exist — ${name} cannot run; failing closed, not skipping`);
        code = 1;
      } else {
        code = await new Promise((resolve) => {
          const child = spawn(process.execPath, [script, ...args], { stdio: ["ignore", "inherit", "inherit"] });
          child.on("close", (c) => resolve(c ?? 1));
        });
      }
      const outcomeCode =
        code === EXIT_SKIP
          ? classifyGateOutcome({ gate: name, checked: 0, skipped: [{ reason: `${name} exited 3 (SKIP)` }], primarySkipped: true })
          : code;
      record(name, outcomeCode, Date.now() - t0);
    }
  };
  // qa_camera_grammar is a CONTRACT self-test of src/core/cameraGrammar.ts
  // (51 negative/positive controls: FRAME_SUBJECT, dissolve, creep, sway).
  // It does not examine this episode — per-episode camera sampling is
  // future work — so it blocks EVERY slug incl. legacy: a broken core
  // module must not render anything. Labelled honestly, not as an
  // episode PASS.
  console.log("[CAM_GRAMMAR_CONTRACT] qa_camera_grammar --self-test: core cameraGrammar contract check (not a per-episode audit)");
  await runChildGate("qa_camera_grammar", "scripts/qa_camera_grammar.mjs", ["--self-test"]);
  // qa_caption_chunks episode mode: real words.json, WORDS_SUB s>=3
  // mirror, chunk <= channel max_words/max_chars, hold <0.6s, floor
  // 0.35s, zero text 0-3s. Without words.json it is skipped with the
  // [WORDS_NOT_YET] note above (same as qa_text_checks pre-voice);
  // with words.json but 0 words at s>=3 it checked nothing, so that
  // is exit 3 SKIP -> blocking FAIL on a new episode, never PASS.
  if (hasWords) {
    let audible = 0;
    try {
      audible = JSON.parse(fs.readFileSync(wordsPath, "utf8").replace(/^\uFEFF/, ""))
        .filter((w) => w.s >= 3 && String(w.word ?? "").trim()).length;
    } catch { audible = 0; }
    if (audible === 0) {
      console.error(`[CAPTION_CHUNK] ${wordsPath}: 0 words at s>=3 — gate would check 0 chunks (SKIP, fail-closed)`);
      const outcomeCode = classifyGateOutcome({
        gate: "qa_caption_chunks", checked: 0,
        skipped: [{ reason: "0 caption words at s>=3" }], primarySkipped: true,
      });
      record("qa_caption_chunks", outcomeCode, 0);
    } else {
      const { maxWords, maxChars } = captionLimitsForEpisode(epDir);
      await runChildGate("qa_caption_chunks", "scripts/qa_caption_chunks.mjs",
        [wordsPath, "--max-words", String(maxWords), "--max-chars", String(maxChars)]);
    }
  }

  // qa_audio_cues: plan-level 4-layer sound gate (genre/seed/foley/
  // ambience RMS/silence/sting/motif). Child process, fail-closed on a
  // missing gate file or missing audio_plan.json.
  await runChildGate("qa_audio_cues", "scripts/qa_audio_cues.mjs", [slug]);
  // Gate E (2026-12-12): roof ray-leak + emotion-frame declarations.
  await runChildGate("qa_interior_roof", "scripts/qa_interior_roof.mjs", [slug]);
  await runChildGate("qa_emotion_frame", "scripts/qa_emotion_frame.mjs", [slug]);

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
  // Report-only gates are excluded from the aggregate (their raw
  // FAIL/SKIP would either fail it or be rewritten to a fake PASS);
  // they are listed explicitly below with raw exit + reason instead.
  const vns = aggregateGateResults(
    results.filter((r) => !r.reportOnly).map((r) => ({ ...r, required: r.name !== "prebuild_probe" })),
    { waivers: waivers ? [waivers] : [] },
  );
  for (const line of vns.lines) console.log(line);
  for (const r of results.filter((x) => x.reportOnly)) {
    console.log(`[REPORT-ONLY] ${r.name}: raw exit ${r.rawCode} — ${r.reportOnly} (not blocking, not a pass)`);
  }

  const failed = results.filter((r) => r.code !== 0 && !vns.waived.includes(r.name));
  const blocking = results.filter((r) => !r.reportOnly);
  const reportOnly = results.filter((r) => r.reportOnly);
  const totalSec = ((Date.now() - tStart) / 1000).toFixed(2);
  console.log(
    `\n[PREFLIGHT UNIFIED] ${slug}: ${blocking.length - failed.length}/${blocking.length} blocking gate(s) passed` +
      (reportOnly.length ? `, ${reportOnly.length} report-only (${reportOnly.map((r) => `${r.name}=exit${r.rawCode}`).join(", ")})` : "") +
      ` in ${totalSec}s`,
  );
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
