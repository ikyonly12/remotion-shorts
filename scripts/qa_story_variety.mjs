#!/usr/bin/env node
/**
 * Story-variety gate — stops "same video, different topic".
 *
 * The 2026-12 audit (scripts/audit_repetition.mjs) measured pairwise TEMPLATE similarity up to 0.85 between
 * consecutive episodes: identical 12-beat / 20-shot skeleton, one cutaway at 60-70%, the same three recurring
 * roles, the same narrator + role voice map, the same warm look. The older anti-repetition gates compared
 * archetype / seed / outfit labels; none looked at the SHAPE of the episode. This one does.
 *
 *   node scripts/qa_story_variety.mjs <slug>        gate one episode (needs src/series/<slug>/FORMAT.json)
 *   node scripts/qa_story_variety.mjs --history     print each channel's history + what is allowed next
 *   node scripts/qa_story_variety.mjs --self-test   negative controls for every tag (no files needed)
 *
 * Tags (hard unless noted): FORMAT_UNDECLARED FORMAT_UNKNOWN FORMAT_NOT_FOR_CHANNEL FORMAT_REPEAT
 * FORMAT_HOOK_MISMATCH FORMAT_ENDING_MISMATCH HOOK_REPEAT ENDING_REPEAT LOOK_NOT_FOR_CHANNEL LOOK_REPEAT
 * WORLD_NOT_FOR_CHANNEL WORLD_NOT_FOR_FORMAT WORLD_REPEAT NARRATOR_NOT_IN_POOL NARRATOR_VOICE_REPEAT
 * NARRATOR_MISMATCH RECURRING_ROLES_TOO_MANY ROLE_OVERUSED STRUCTURE_{BEATS,SHOTS,RUNTIME,LOCATIONS,CUTAWAY,
 * NARRATOR} CHANNEL_{RUNTIME,PACING} TEMPLATE_TOO_SIMILAR | warnings: TEMPLATE_SIMILAR CHANNEL_WPS
 * STRUCTURE_CAST STRUCTURE_CUTAWAY_POS CAST_VOICE_BLOCK_REPEAT RECURRING_ROLE_ABSENT
 *
 * Episodes listed under legacy.episodes in config/story_formats.json are classified, never gated (they feed
 * history so the NEXT episode must differ from them). Any other src/series/<slug> without FORMAT.json fails
 * FORMAT_UNDECLARED, so the gate cannot be dodged by omission.
 *
 * [CHANNEL_RUNTIME] waiver (per-episode, SHOT_CONTRAST_WAIVERS precedent, commit 85fcda4): an episode may
 * declare `export const CHANNEL_RUNTIME_WAIVER = { reason: "..." }` in its own story.ts. A valid waiver
 * excuses ONLY the short side (runtime below the channel band) and is reported as
 * [CHANNEL_RUNTIME WAIVED] with the reason, never as a silent PASS; a waiver without a reason is ignored,
 * a runtime above the band still FAILs, and the channel band itself is never changed.
 *
 * [CHANNEL_PACING] waiver (same precedent, 2026-12-10, rombongan-gelap-subuh-v2): an episode may declare
 * `export const CHANNEL_PACING_WAIVER = { reason: "..." }` in its own story.ts. A valid waiver excuses
 * ONLY the fast side (mean shot below the channel band — the real voice ran faster than the Fase 1
 * estimate with the same shot count) and is reported as [CHANNEL_PACING WAIVED] with the reason, never
 * as a silent PASS; a waiver without a reason is ignored, a mean shot above the band still FAILs, and
 * the channel band itself is never changed.
 *
 * REMAKE exemption (D, 2026-12-10): an episode that re-tells an earlier episode declares
 * `remake_of: "<slug>"` in FORMAT.json. HOOK_REPEAT / LOOK_REPEAT / NARRATOR_VOICE_REPEAT against THAT
 * episode only are exempted (deliberate continuity — same story, story-locked look, same narrator voice)
 * and reported as `[TAG REMAKE-EXEMPT]` warnings, never as silent PASS; the same repeat against any
 * other episode still FAILs.
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { measureEpisode, readJson } from "./lib/episode_metrics.mjs";
import { allowedChoices, buildHistory, evaluate, loadConfig, parsePacingWaiver, parseRuntimeWaiver, validateDeclaration } from "./lib/variety_rules.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SERIES = path.join(ROOT, "src", "series");

// Read the per-episode [CHANNEL_RUNTIME] waiver from the episode's own story.ts
// (same declaration pattern as the [ACTING_WPS] waiver in qa_voice_acting.py).
// Returns the reason string, "" when declared without a reason, null when absent.
function readRuntimeWaiver(dir) {
  const p = path.join(dir, "story.ts");
  if (!fs.existsSync(p)) return null;
  try {
    return parseRuntimeWaiver(fs.readFileSync(p, "utf-8"));
  } catch {
    return null;
  }
}

// Read the per-episode [CHANNEL_PACING] waiver — same pattern as readRuntimeWaiver above.
function readPacingWaiver(dir) {
  const p = path.join(dir, "story.ts");
  if (!fs.existsSync(p)) return null;
  try {
    return parsePacingWaiver(fs.readFileSync(p, "utf-8"));
  } catch {
    return null;
  }
}

function selfTest() {
  const cfg = loadConfig(ROOT);
  const mk = (over = {}) => ({
    slug: "x", channel: "kota.neon", date: "2026-12-06", format: "cold_open_rewind", hook_type: "result_first", ending_type: "twist_reversal",
    look: "neon_nocturne", world_domain: "street_kampung", narration: "narrator_vo", narrator_voice: "id_male_smooth", recurring_roles: [], ...over,
  });
  const meas = (over = {}) => ({
    slug: "x", beats: 11, words: 150, shots: 17, durationS: 44, meanShotS: 2.6, wordsPerS: 3.4, scenes: 3, locations: 3, dominantScene: "a",
    dominantShare: 0.4, cutawayShots: 2, cutawayBlocks: 1, cutawayShare: 0.1, cutawayStart: 0.5, camCalls: [2, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
    narratorVoice: "id_male_smooth", hasNarrator: true, roleVoices: ["id_warga_heboh", "id_pemuda_enerjik"], roles: ["rafi", "sinta"], avgSpeed: 1.2, ...over,
  });
  const past = (o) => ({ channel: "kota.neon", legacy: false, date: "2026-12-01", roles: [], roleVoices: [], recurringRoles: [], metrics: null, narratorVoice: null, ...o });
  const tags = (r) => r.errors.map((e) => e.match(/^\[([A-Z_]+)\]/)[1]);
  const warns = (r) => r.warnings.join(" | ");
  const run = (hist, cand, m = meas(), w = {}) => evaluate(cfg, hist, cand, m, w);

  // clean baseline passes
  const clean = run([], mk());
  assert.deepEqual(clean.errors, [], "clean candidate must pass: " + clean.errors.join(" | "));

  // each control must raise exactly its tag
  const ctl = [
    ["FORMAT_REPEAT", [past({ slug: "p", format: "cold_open_rewind", hook: "visual_only", ending: "loop_to_hook", look: "sodium_vapor_night", world: "interior", narratorVoice: "id_male_young" })], mk()],
    ["HOOK_REPEAT", [past({ slug: "p", format: "split_screen_ab", hook: "result_first", ending: "open_question", look: "sodium_vapor_night", world: "interior", narratorVoice: "id_male_young" })], mk()],
    ["ENDING_REPEAT", [past({ slug: "p", format: "split_screen_ab", hook: "question", ending: "twist_reversal", look: "sodium_vapor_night", world: "interior", narratorVoice: "id_male_young" })], mk()],
    ["LOOK_REPEAT", [past({ slug: "p", format: "split_screen_ab", hook: "question", ending: "open_question", look: "neon_nocturne", world: "interior", narratorVoice: "id_male_young" })], mk()],
    ["WORLD_REPEAT", [past({ slug: "p", format: "split_screen_ab", hook: "question", ending: "open_question", look: "sodium_vapor_night", world: "street_kampung", narratorVoice: "id_male_young" })], mk()],
    ["NARRATOR_VOICE_REPEAT", [past({ slug: "p", format: "split_screen_ab", hook: "question", ending: "open_question", look: "sodium_vapor_night", world: "interior", narratorVoice: "id_male_smooth" })], mk()],
    ["FORMAT_NOT_FOR_CHANNEL", [], mk({ format: "myth_trial", hook_type: "claim_challenge", ending_type: "moral_line", world_domain: "interior" })],
    ["FORMAT_HOOK_MISMATCH", [], mk({ hook_type: "countdown" })],
    ["FORMAT_ENDING_MISMATCH", [], mk({ ending_type: "moral_line" })],
    ["LOOK_NOT_FOR_CHANNEL", [], mk({ look: "pastel_high_key" })],
    ["WORLD_NOT_FOR_CHANNEL", [], mk({ world_domain: "rice_field" })],
    ["NARRATOR_NOT_IN_POOL", [], mk({ narrator_voice: "id_ibu_sepuh" })],
    ["RECURRING_ROLES_TOO_MANY", [], mk({ recurring_roles: ["a", "b"] })],
  ];
  for (const [tag, hist, cand] of ctl) {
    const r = run(hist, cand);
    assert(tags(r).includes(tag), `control ${tag} did not fire (got: ${tags(r).join(", ") || "nothing"})`);
  }
  // measured controls
  const mctl = [
    ["STRUCTURE_BEATS", meas({ beats: 12 + 6 })],
    ["STRUCTURE_SHOTS", meas({ shots: 40 })],
    ["STRUCTURE_RUNTIME", meas({ durationS: 90 })],
    ["CHANNEL_RUNTIME", meas({ durationS: 30 })],
    ["CHANNEL_PACING", meas({ meanShotS: 5.5 })],
    ["STRUCTURE_LOCATIONS", meas({ locations: 1 })],
    ["STRUCTURE_CUTAWAY", meas({ cutawayBlocks: 5 })],
    ["NARRATOR_MISMATCH", meas({ narratorVoice: "id_male_young" })],
  ];
  for (const [tag, m] of mctl) {
    const r = run([], mk(), m);
    assert(tags(r).includes(tag), `measured control ${tag} did not fire (got: ${tags(r).join(", ") || "nothing"})`);
  }
  // [CHANNEL_RUNTIME] waiver (per-episode declaration in story.ts, SHOT_CONTRAST_WAIVERS
  // precedent): excuses ONLY the short side, needs a reason, reported WAIVED never silent PASS
  const rt = (m, w) => run([], mk(), m, w);
  assert(!tags(rt(meas({ durationS: 30 }), { runtime: "user approved 2026-12-09" })).includes("CHANNEL_RUNTIME"), "short runtime + valid waiver must not fail");
  assert(warns(rt(meas({ durationS: 30 }), { runtime: "user approved 2026-12-09" })).includes("[CHANNEL_RUNTIME WAIVED]"), "waiver must be reported WAIVED, got: " + warns(rt(meas({ durationS: 30 }), { runtime: "user approved 2026-12-09" })));
  assert(tags(rt(meas({ durationS: 30 }), { runtime: "" })).includes("CHANNEL_RUNTIME"), "waiver without a reason must be ignored (still fail)");
  assert(tags(rt(meas({ durationS: 60 }), { runtime: "user approved" })).includes("CHANNEL_RUNTIME"), "waiver must not excuse the long side");
  assert(!tags(rt(meas({ durationS: 44 }), { runtime: "user approved" })).includes("CHANNEL_RUNTIME"), "in-band runtime + waiver must not fail");
  assert(warns(rt(meas({ durationS: 44 }), { runtime: "user approved" })).includes("waiver unused"), "in-band runtime + waiver must warn unused");
  // [CHANNEL_PACING] waiver (same precedent, 2026-12-10): excuses ONLY the fast side
  // (mean shot below the band), needs a reason, reported WAIVED never silent PASS
  const pc = (m, w) => run([], mk(), m, w);
  assert(!tags(pc(meas({ meanShotS: 1.4 }), { pacing: "real voice 3.9s faster than the Fase 1 estimate, same 38 shots" })).includes("CHANNEL_PACING"), "fast mean shot + valid waiver must not fail");
  assert(warns(pc(meas({ meanShotS: 1.4 }), { pacing: "real voice 3.9s faster than the Fase 1 estimate, same 38 shots" })).includes("[CHANNEL_PACING WAIVED]"), "waiver must be reported WAIVED, got: " + warns(pc(meas({ meanShotS: 1.4 }), { pacing: "real voice 3.9s faster than the Fase 1 estimate, same 38 shots" })));
  assert(tags(pc(meas({ meanShotS: 1.4 }), { pacing: "" })).includes("CHANNEL_PACING"), "waiver without a reason must be ignored (still fail)");
  assert(tags(pc(meas({ meanShotS: 5.5 }), { pacing: "real voice faster" })).includes("CHANNEL_PACING"), "waiver must not excuse the slow side");
  assert(!tags(pc(meas({ meanShotS: 2.6 }), { pacing: "real voice faster" })).includes("CHANNEL_PACING"), "in-band mean shot + waiver must not fail");
  assert(warns(pc(meas({ meanShotS: 2.6 }), { pacing: "real voice faster" })).includes("waiver unused"), "in-band mean shot + waiver must warn unused");
  // ROLE_OVERUSED: a role in 2 of the last 5 -> third use blocked unless declared recurring
  const hist = [1, 2].map((i) => past({ slug: `h${i}`, format: i === 1 ? "split_screen_ab" : "countdown_vignettes", hook: i === 1 ? "question" : "number_shock", ending: i === 1 ? "open_question" : "moral_line", look: i === 1 ? "teal_orange_cinema" : "sodium_vapor_night", world: i === 1 ? "interior" : "multi_stop_route", narratorVoice: i === 1 ? "id_male_young" : "id_male_energetic", roles: ["rafi"] }));
  assert(tags(run(hist, mk(), meas({ roles: ["rafi", "sinta"] }))).includes("ROLE_OVERUSED"), "control ROLE_OVERUSED did not fire");
  assert(!tags(run(hist, mk({ recurring_roles: ["rafi"] }), meas({ roles: ["rafi", "sinta"] }))).includes("ROLE_OVERUSED"), "declared series regular must be allowed");
  // REMAKE exemption (D, 2026-12-10): a remake (FORMAT.json `remake_of`) may repeat
  // hook/look/narrator of the episode it remakes — continuity, not repetition;
  // the same repeat against any OTHER episode still fails.
  const hRem = [past({ slug: "p", format: "split_screen_ab", hook: "result_first", ending: "open_question", look: "neon_nocturne", world: "interior", narratorVoice: "id_male_smooth" })];
  const remTags = tags(run(hRem, mk({ remake_of: "p" })));
  assert(!remTags.includes("HOOK_REPEAT") && !remTags.includes("LOOK_REPEAT") && !remTags.includes("NARRATOR_VOICE_REPEAT"), `remake of its source must exempt hook/look/narrator repeats (got: ${remTags.join(", ") || "nothing"})`);
  assert(warns(run(hRem, mk({ remake_of: "p" }))).includes("REMAKE-EXEMPT"), "remake exemption must be reported, never silent: " + warns(run(hRem, mk({ remake_of: "p" }))));
  const hOther = [past({ slug: "q", format: "split_screen_ab", hook: "result_first", ending: "open_question", look: "neon_nocturne", world: "interior", narratorVoice: "id_male_smooth" })];
  assert(tags(run(hOther, mk({ remake_of: "p" }))).includes("HOOK_REPEAT"), "remake exemption must NOT cover a different episode");
  assert(tags(run(hRem, mk())).includes("HOOK_REPEAT"), "no remake_of declared must not exempt");
  // TEMPLATE_TOO_SIMILAR: a clone of the previous episode's shape
  const cloneM = meas();
  const hClone = [past({ slug: "clone", format: "split_screen_ab", hook: "question", ending: "open_question", look: "sodium_vapor_night", world: "interior", narratorVoice: "id_male_young", metrics: { ...cloneM, narratorVoice: "id_male_smooth" }, roleVoices: cloneM.roleVoices, roles: cloneM.roles })];
  assert(tags(run(hClone, mk(), cloneM)).includes("TEMPLATE_TOO_SIMILAR"), "control TEMPLATE_TOO_SIMILAR did not fire");
  // SERIAL season exemption: same series_id repeats hook/look/narrator/template
  // as reported SERIES-EXEMPT; a different/no series still FAILs.
  const hSer = [past({ slug: "s1", format: "split_screen_ab", hook: "result_first", ending: "open_question", look: "neon_nocturne", world: "interior", narratorVoice: "id_male_smooth", seriesId: "rumah-x" })];
  const serRun = run(hSer, mk({ series_id: "rumah-x", series_part: 2 }));
  assert(!tags(serRun).includes("HOOK_REPEAT") && !tags(serRun).includes("LOOK_REPEAT") && !tags(serRun).includes("NARRATOR_VOICE_REPEAT"), "same-series repeats must be exempt");
  assert(warns(serRun).includes("SERIES-EXEMPT"), "series exemption must be reported, never silent");
  assert(tags(run(hSer, mk({ series_id: "lain" }))).includes("HOOK_REPEAT"), "different series must still FAIL");
  assert(tags(run(hSer, mk())).includes("HOOK_REPEAT"), "no series_id must not exempt");
  // validateDeclaration
  assert(validateDeclaration({ slug: "x" }).length >= 5, "declaration validator must flag missing fields");
  // allowedChoices never offers a blocked option
  const ac = allowedChoices(cfg, "kota.neon", hClone);
  assert(!ac.formats.includes("split_screen_ab"), "allowedChoices offered a format inside the window");
  assert(!ac.looks.includes("sodium_vapor_night"), "allowedChoices offered a look inside the window");
  console.log("[STORY VARIETY SELF-TEST PASS] 13 declaration controls + 8 measured controls + 6 runtime-waiver checks + 6 pacing-waiver checks + role/template/series-regular/allowed-choices checks + 4 remake-exemption checks.");
}

function printHistory(cfg) {
  const hist = buildHistory(ROOT, cfg);
  for (const ch of cfg.channels) {
    const mine = hist.filter((h) => h.channel === ch.id);
    console.log(`\n=== ${ch.id} (${ch.status}) — ${mine.length} episode(s) ===`);
    for (const h of mine.slice(-6)) console.log(" ", h.slug.padEnd(34), (h.format ?? "?").padEnd(26), (h.hook ?? "?").padEnd(14), (h.ending ?? "?").padEnd(14), (h.look ?? "?").padEnd(20), h.world ?? "?");
    const a = allowedChoices(cfg, ch.id, hist);
    console.log("  next allowed formats :", a.formats.join(", ") || "(none)");
    console.log("  next allowed looks   :", a.looks.join(", ") || "(none)");
    console.log("  next allowed worlds  :", a.worlds.join(", "));
    console.log("  next narrator voices :", a.narrators.join(", "));
    console.log("  banned roles (>=2/5) :", a.bannedRoles.join(", ") || "none");
  }
}

export function runCli(argv = process.argv.slice(2)) {
  const arg = argv[0];
  if (!arg) { console.error("Usage: node scripts/qa_story_variety.mjs <slug>|--history|--self-test"); return 2; }
  if (arg === "--self-test") { selfTest(); return 0; }
  const cfg = loadConfig(ROOT);
  if (arg === "--history") { printHistory(cfg); return 0; }

  const slug = path.basename(arg.replace(/[\\/]+$/, ""));
  const dir = path.join(SERIES, slug);
  if (!fs.existsSync(dir)) { console.error(`[STORY VARIETY] no such episode folder ${dir}`); return 2; }
  if (cfg.formatsCfg.legacy.episodes.includes(slug)) {
    console.log(`[STORY VARIETY] ${slug} is a classified legacy episode — not gated (it feeds history for the next episode).`);
    return 0;
  }
  const fp = path.join(dir, "FORMAT.json");
  if (!fs.existsSync(fp)) {
    console.error(`[FORMAT_UNDECLARED] ${path.relative(ROOT, dir)}/FORMAT.json is missing. Run: node scripts/plan_episode.mjs --channel <id> --slug ${slug}`);
    return 1;
  }
  const decl = readJson(fp);
  const declErrors = validateDeclaration({ ...decl, slug });
  if (declErrors.length) { console.error(declErrors.join("\n")); return 1; }
  const history = buildHistory(ROOT, cfg, { excludeSlug: slug });
  const measured = measureEpisode(SERIES, slug);
  const waivers = { runtime: readRuntimeWaiver(dir), pacing: readPacingWaiver(dir) };
  const { errors, warnings } = evaluate(cfg, history, { ...decl, slug }, measured, waivers);
  console.log(`[STORY VARIETY] ${slug} · channel ${decl.channel} · format ${decl.format} · look ${decl.look} · ${measured ? "structure measured" : "pre-production (declaration only — story.ts/voice not written yet)"}`);
  for (const w of warnings) console.log("  WARN", w);
  if (errors.length) {
    for (const e of errors) console.error("  FAIL", e);
    console.error(`\n[STORY VARIETY FAIL] ${errors.length} violation(s). Fix the episode or re-plan: node scripts/plan_episode.mjs --channel ${decl.channel}`);
    return 1;
  }
  console.log("[STORY VARIETY PASS]");
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_story_variety.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
