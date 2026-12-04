#!/usr/bin/env node
/**
 * Episode planner — hands the next episode a CONSTRAINED brief before any script is written.
 *
 *   node scripts/plan_episode.mjs --channel kota.neon                     # print brief (deterministic per day+channel)
 *   node scripts/plan_episode.mjs --channel kota.neon --seed 7            # different legal pick
 *   node scripts/plan_episode.mjs --channel dunia.mini --format live_experiment --slug es-batu-meleleh
 *                                                                          # + write src/series/<slug>/FORMAT.json
 *   node scripts/plan_episode.mjs --channel cerita.kampung --json         # machine-readable
 *
 * Picks only from options the variety gate (scripts/qa_story_variety.mjs) will accept RIGHT NOW: a format not
 * used in the channel's last 2 episodes, a hook/ending not just used, an allowed look not used in the last 2,
 * a world domain different from the previous episode, a narrator voice different from the previous one, and
 * the list of roles that are already overused (must not be written again).
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { allowedChoices, buildHistory, evaluate, loadConfig } from "./lib/variety_rules.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : undefined; };
const flag = (name) => args.includes(`--${name}`);

const channelId = opt("channel");
const cfg = loadConfig(ROOT);
if (!channelId) {
  console.error("Usage: node scripts/plan_episode.mjs --channel <id> [--seed N] [--format id] [--slug slug] [--json]\nChannels: " + cfg.channels.map((c) => c.id).join(", "));
  process.exit(2);
}
const history = buildHistory(ROOT, cfg);
const allowed = allowedChoices(cfg, channelId, history);
const ch = allowed.channel;
if (!allowed.formats.length) { console.error(`[PLAN FAIL] no legal format for ${channelId} right now (windows exhausted) — add formats to config/channels.json`); process.exit(1); }

const today = new Date().toLocaleDateString("en-CA");
const seedKey = `${channelId}|${opt("seed") ?? today}|${history.filter((h) => h.channel === channelId).length}`;
const h32 = (s) => parseInt(createHash("sha256").update(s).digest("hex").slice(0, 8), 16);
const pick = (arr, salt) => arr[h32(seedKey + salt) % arr.length];

const fmtId = opt("format") ?? pick(allowed.formats, "format");
if (!allowed.formats.includes(fmtId)) { console.error(`[PLAN FAIL] format ${fmtId} is not allowed on ${channelId} right now. Allowed: ${allowed.formats.join(", ")}`); process.exit(1); }
const fmt = cfg.formatsCfg.formats.find((f) => f.id === fmtId);
const pf = allowed.perFormat[fmtId];
const hook = opt("hook") ?? pick(pf.hooks, "hook");
const ending = opt("ending") ?? pick(pf.endings, "ending");
const look = opt("look") ?? pick(allowed.looks, "look");
const world = opt("world") ?? pick(pf.worlds, "world");
const narratorNeeded = fmt.narration === "narrator_vo";
const narrator = narratorNeeded ? (opt("narrator") ?? pick(allowed.narrators, "narrator")) : null;
const lookSpec = cfg.looks.find((l) => l.id === look);

const decl = {
  slug: opt("slug") ?? "<slug>", channel: channelId, date: today, format: fmtId, hook_type: hook, ending_type: ending,
  look, world_domain: world, narration: fmt.narration, narrator_voice: narrator, recurring_roles: [], series_part: null,
};
const check = evaluate(cfg, history, decl, null);
if (check.errors.length) { console.error("[PLAN FAIL] the pick violates the gate:\n" + check.errors.join("\n")); process.exit(1); }

const BUILDERS = {
  street_kampung: "createVillageStreet + defineBespokeStreetSetting (own seed, L089/L090) — pick a layout NOT used last episode",
  roadside_commerce: "defineBespokeStreetSetting (simpang / ruko / jalan niaga)",
  market: "core/locations.ts createMarketRow", workshop: "core/locations.ts createWorkshop", school: "core/locations.ts createSchoolyard",
  rice_field: "core/locations.ts createRiceField", riverbank: "core/locations.ts createRiverbank",
  interior: "createPBRRoomShell({ roomType })", abstract_stage: "bespoke studio like standarCutaway.ts / placeboCutaway.ts (infographic stage, no street)",
  multi_stop_route: "2-3 of the builders above, mutually exclusive per-shot .visible groups (qa_world_collapse)",
};
const brief = {
  channel: { id: ch.id, handle: ch.handle, niche: ch.niche },
  decl,
  format: { name: fmt.name, summary: fmt.summary },
  hard_numbers: {
    voice_lines: fmt.beats, shots: fmt.shots, runtime_s: [Math.max(fmt.runtime_s[0], ch.pacing.runtime_s[0]), Math.min(fmt.runtime_s[1], ch.pacing.runtime_s[1])],
    locations: fmt.locations, cutaway: fmt.cutaway, speaking_cast: fmt.cast, mean_shot_s: ch.pacing.mean_shot_s, words_per_s: ch.pacing.words_per_s,
  },
  look: { id: look, palette: lookSpec.palette, best_for: lookSpec.best_for, wire: `withLook(resolveShotProfile, "${look}") or <ShortComposition channel="${ch.id}" look="${look}" />` },
  world: { domain: world, builder: BUILDERS[world] },
  audio: { narrator_voice: narrator, voice_direction: "lines.json must be Voice Direction v2 (emotion/energy/pace/intent per line) — never write speed/voice_settings; run `python scripts/voice_direction.py --brief`", music_mood: ch.audio.music_mood, sfx_tags: ch.audio.sfx_tags },
  never_write_these_roles: allowed.bannedRoles,
  also_blocked_right_now: { formats: ch.formats.filter((f) => !allowed.formats.includes(f)), looks: ch.looks.allowed.filter((l) => !allowed.looks.includes(l)), previous_episode: allowed.previous },
};

if (opt("slug")) {
  const dir = path.join(ROOT, "src", "series", opt("slug"));
  if (cfg.formatsCfg.legacy.episodes.includes(opt("slug"))) { console.error("[PLAN FAIL] that slug is a classified legacy episode"); process.exit(1); }
  fs.mkdirSync(dir, { recursive: true });
  const fp = path.join(dir, "FORMAT.json");
  if (fs.existsSync(fp)) { console.error(`[PLAN FAIL] ${path.relative(ROOT, fp)} already exists — refusing to overwrite`); process.exit(1); }
  fs.writeFileSync(fp, JSON.stringify(decl, null, 2) + "\n");
  console.error(`wrote ${path.relative(ROOT, fp)}`);
}

if (flag("json")) { console.log(JSON.stringify(brief, null, 2)); process.exit(0); }
const r = (a) => (Array.isArray(a) ? a.join("–") : a);
console.log(`
EPISODE BRIEF · ${ch.display_name} (${ch.handle})
${ch.niche}

FORMAT      ${fmt.name}  [${fmtId}]
            ${fmt.summary}
HOOK        ${hook}  — ${cfg.formatsCfg.hook_types[hook]}
ENDING      ${ending}  — ${cfg.formatsCfg.ending_types[ending]}
LOOK        ${look}  palette ${lookSpec.palette.join(" ")}
WORLD       ${world}  → ${BUILDERS[world]}
NARRATION   ${fmt.narration}${narrator ? `  voice ${narrator} (direct per line: voice_direction.py --brief)` : ""}

HARD NUMBERS (the gate measures these from voice/lines.json + story.ts)
  voice lines ${r(fmt.beats)} · shots ${r(fmt.shots)} · runtime ${r(brief.hard_numbers.runtime_s)} s · locations ${r(fmt.locations)}
  cutaway: ${fmt.cutaway.policy}, ${r(fmt.cutaway.count)} block(s) · speaking cast ${r(fmt.cast)} · mean shot ${r(ch.pacing.mean_shot_s)} s · ${r(ch.pacing.words_per_s)} words/s

NEVER WRITE THESE ROLES AGAIN (already in ≥2 of the channel's last 5 episodes): ${allowed.bannedRoles.join(", ") || "none"}
BLOCKED RIGHT NOW  formats: ${brief.also_blocked_right_now.formats.join(", ") || "none"} · looks: ${brief.also_blocked_right_now.looks.join(", ") || "none"}

NEXT
  1. node scripts/plan_episode.mjs --channel ${ch.id} --format ${fmtId} --slug <slug>        (writes FORMAT.json; re-run with --seed N for another legal pick)
  2. write SCRIPT.md to the format skeleton above, voice/ + BLUEPRINT.md as usual (AGENTS.md pipeline)
  3. node scripts/qa_story_variety.mjs <slug>                                              (must PASS before preflight)
`);
