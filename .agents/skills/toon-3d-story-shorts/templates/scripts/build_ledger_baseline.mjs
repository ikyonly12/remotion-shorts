#!/usr/bin/env node
/**
 * Baseline builder for the anti-repetition ledger (Stage 3, S5a — L082).
 *
 * The audit proved the ledger shipped as a CLEAN EMPTY baseline
 * (`templates/experience/anti_repetition_ledger.json`: 0 episodes) while
 * the workspace copy only tracked (archetype, mood) pairs — so the
 * set-novelty gate (`qa_set_novelty.mjs`) had no history to compare
 * against. This script fills the baseline from EVERY shipped episode:
 * it reads each `src/series/<slug>/` (except `scratch-*` fixtures),
 * extracts the set fingerprint (street seed/layout, dressing triples,
 * cast outfits, set hash) with the same code the gate uses, and writes
 * the enriched `used_village_archetypes` rows into
 * `experience/anti_repetition_ledger.json`.
 *
 * Ordering is chronological (from `experience/episodes.jsonl`, which is
 * the immutable close record); episodes with no close record (older
 * folders that predate it) are appended alphabetically. Re-running the
 * script rebuilds the rows from scratch — it is idempotent.
 *
 * NOTE: this script reads old episode folders ON PURPOSE (one-off
 * baseline extraction, ordered by the Stage 3 task). The runtime rule
 * ("never peek at old src/series/* for anti-repetition") still applies
 * to episode production — the ledger is the only history a new episode
 * consults. Episode slugs live ONLY in the live workspace ledger;
 * `sync_skill.py` sanitises them out of the distributable skill copy.
 *
 * Usage:
 *   node scripts/build_ledger_baseline.mjs [--dry-run]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTsModule, parseStreets } from "./qa_world_audit.mjs";
import { parseEpisodeFingerprint } from "./qa_set_novelty.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SERIES_DIR = path.join(REPO_ROOT, "src", "series");
const LEDGER_PATH = path.join(REPO_ROOT, "experience", "anti_repetition_ledger.json");
const EPISODES_PATH = path.join(REPO_ROOT, "experience", "episodes.jsonl");

const dryRun = process.argv.includes("--dry-run");

function loadEpisodesJsonl() {
  if (!fs.existsSync(EPISODES_PATH)) return [];
  return fs.readFileSync(EPISODES_PATH, "utf8")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => JSON.parse(l));
}

function episodeEntry(slug, closeRec) {
  const epDir = path.join(SERIES_DIR, slug);
  const bdPath = path.join(epDir, "breakdown.ts");
  const worldPath = path.join(epDir, "world.ts");
  const entry = {
    episode: slug,
    archetype: closeRec?.village_archetype ?? "unknown",
    time_of_day: closeRec?.time_mood ?? "unknown",
    // Canonical fingerprint field (mirrors time_of_day; the novelty gate
    // reads `mood`, check_and_render.py reads `time_of_day`).
    mood: closeRec?.time_mood ?? "unknown",
    sign_styles: [],
    uses_crowd: Boolean(closeRec?.metrics?.uses_crowd),
    street_seed: null,
    street_layout: null,
    street_length_m: null,
    street_alley_width_m: null,
    street_gutter: false,
    hero_lot: null,
    set_hash: null,
    dressing: [],
    cast: [],
  };
  if (!fs.existsSync(worldPath)) return entry;
  const worldTxt = fs.readFileSync(worldPath, "utf8");
  if (!entry.uses_crowd) entry.uses_crowd = worldTxt.includes("createVillageCrowd(");
  if (fs.existsSync(bdPath)) {
    try {
      const bdMod = loadTsModule(bdPath);
      const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN;
      if (breakdown) {
        const fp = parseEpisodeFingerprint(breakdown, worldTxt);
        entry.archetype = fp.archetype ?? entry.archetype;
        entry.time_of_day = fp.mood ?? entry.time_of_day;
        entry.mood = fp.mood ?? entry.mood;
        entry.sign_styles = fp.sign_styles ?? [];
        entry.street_seed = fp.street_seed;
        entry.street_layout = fp.street_layout;
        entry.street_length_m = fp.street_length_m;
        entry.street_alley_width_m = fp.street_alley_width_m;
        entry.street_gutter = fp.street_gutter;
        entry.hero_lot = fp.hero_lot;
        entry.set_hash = fp.set_hash;
        entry.dressing = fp.dressing;
        entry.cast = fp.cast;
        return entry;
      }
    } catch (err) {
      console.warn(`[BASELINE] ${slug}: breakdown parse failed (${err.message}) — falling back to world.ts-only extraction`);
    }
  }
  // No (parseable) breakdown: street facts only, from world.ts.
  const streets = parseStreets(worldTxt);
  const main = streets.streets[0] ?? null;
  if (main) {
    entry.archetype = main.archetype;
    entry.street_seed = main.seed;
    entry.street_layout = main.layout;
    entry.street_length_m = main.lengthM;
    entry.street_alley_width_m = main.alleyWidthM;
    entry.street_gutter = main.withDrainGutter;
    entry.hero_lot = main.reserveHeroLot ?? null;
  }
  return entry;
}

const closeRecs = loadEpisodesJsonl();
const closeBySlug = new Map(closeRecs.map((r) => [r.episode_id, r]));
// Fallback for facts the files cannot determine (pre-v3.3 breakdowns
// without worldContext): the existing ledger row already recorded them
// (e.g. the old episodes' time_of_day). Never invent a value.
const oldLedger = JSON.parse(fs.readFileSync(LEDGER_PATH, "utf8"));
const oldBySlug = new Map((oldLedger.used_village_archetypes ?? []).map((r) => [r.episode, r]));
const dirs = fs.readdirSync(SERIES_DIR).filter((d) => {
  const p = path.join(SERIES_DIR, d);
  return fs.statSync(p).isDirectory() && !d.startsWith("scratch-");
});
// Chronological (episodes.jsonl order) for dated episodes; folders with
// NO close record predate the learn-pass era (they were never closed
// through it), so they go FIRST, alphabetically — never last, or they
// would poison the gate's "previous episode" lookups.
const ordered = [
  ...dirs.filter((d) => !closeBySlug.has(d)).sort(),
  ...closeRecs.map((r) => r.episode_id).filter((s) => dirs.includes(s)),
];

const rows = ordered.map((slug) => {
  const row = episodeEntry(slug, closeBySlug.get(slug));
  const old = oldBySlug.get(slug);
  if (old) {
    if ((!row.archetype || row.archetype === "unknown") && old.archetype) row.archetype = old.archetype;
    if ((!row.time_of_day || row.time_of_day === "unknown") && old.time_of_day) row.time_of_day = old.time_of_day;
    if ((!row.mood || row.mood === "unknown") && (old.mood ?? old.time_of_day)) row.mood = old.mood ?? old.time_of_day;
    if (!row.sign_styles?.length && old.sign_styles?.length) row.sign_styles = old.sign_styles;
  }
  return row;
});

console.log(`[BASELINE] ${rows.length} episodes:`);
for (const r of rows) {
  console.log(
    `  ${r.episode.padEnd(28)} arch=${String(r.archetype).padEnd(26)} mood=${String(r.time_of_day).padEnd(16)} ` +
    `seed=${String(r.street_seed).padEnd(10)} layout=${String(r.street_layout).padEnd(14)} ` +
    `dressing=${r.dressing.length} cast=${r.cast.length} hash=${r.set_hash ?? "-"}`,
  );
}

if (dryRun) {
  console.log("[BASELINE] --dry-run: ledger NOT written.");
  process.exit(0);
}

const ledger = oldLedger;
ledger.schema_version = "3.1.0";
ledger.used_village_archetypes = rows;
// Keep the other top-level lists (available archetypes, moods, hero
// props, hooks, voice casts) exactly as they were — only the history
// rows are rebuilt.
fs.writeFileSync(LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`, "utf8");
console.log(`[BASELINE] Wrote ${rows.length} enriched rows to experience/anti_repetition_ledger.json (schema 3.1.0).`);
console.log("[BASELINE] Next: run `python .agents/skills/toon-3d-story-shorts/scripts/sync_skill.py --update --check` so the sanitised skill copy stays in sync (slugs are stripped there).");
