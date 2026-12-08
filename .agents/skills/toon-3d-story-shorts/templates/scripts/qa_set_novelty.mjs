#!/usr/bin/env node
/**
 * Set-novelty gate (Stage 3, S1b/S1c/S5c + cast rotation — L078–L081, L087).
 *
 * The audit (2026-12-04) proved the anti-repetition system only compared
 * LABELS: two episodes could share the same street seed (`20261204`),
 * the same 8-line CC0 dressing block byte-for-byte, and byte-identical
 * hero outfits, and still pass — because the gate checked only the
 * (archetype, mood) string pair of the last 2 episodes, and even that
 * was demoted to a warning once the episode had a voice. This gate
 * compares SET CONTENT:
 *
 *   1. `[STREET_SEED_REPEAT]` — a street seed already used by ANY earlier
 *      episode is rejected. The seed drives the whole street (house kinds,
 *      garden gaps, bend/plaza parameters), so a repeated seed IS a
 *      repeated street.
 *   2. `[DRESSING_COPY]` — >= 4 identical (CC0 template, x, z) dressing
 *      triples shared with any ONE earlier episode is rejected. Four
 *      exact-coordinate matches cannot happen by chance; the audit's
 *      copied block had 8. Dressing must be generated from the episode
 *      seed (or placed deliberately on new coordinates), never copied.
 *   3. `[SET_HASH_REPEAT]` / `[SET_TOO_SIMILAR]` — every episode gets a
 *      content hash (layout + archetype + seed + street params + mood +
 *      sign styles + dressing + cast fingerprints). An exact hash match
 *      is rejected; a weighted similarity >= 0.60 against any earlier
 *      episode is rejected (same archetype 0.25 + same layout 0.20 +
 *      same mood 0.10 + dressing Jaccard x 0.30 + shared cast outfit 0.15).
 *   4. `[CAST_OUTFIT_REPEAT]` — a hero role wearing the same outfit
 *      fingerprint as the immediately previous episode is rejected
 *      (same fingerprint under a renamed role counts too — the outfit,
 *      not the label, is the identity).
 *   5. `[CAST_NOVELTY_QUOTA]` — at least one hero outfit in the episode
 *      must be new in the last 3 episodes, or the cast never changes.
 *   6. `[ARCHETYPE_THREE_IN_A_ROW]` — an archetype used by the last 2
 *      episodes is rejected (the new episode would be the 3rd in a row).
 *      This is the same rule `check_and_render.py` enforces; it lives
 *      here too so the check is provable standalone (see the negative
 *      controls in the Stage 3 report).
 *
 * The gate reads the ledger at `experience/anti_repetition_ledger.json`
 * (live workspace copy — the skill template copy is sanitised empty by
 * `sync_skill.py` and never consulted). History entries come from the
 * Stage 3 baseline (`scripts/build_ledger_baseline.mjs`), which extracted
 * seed / layout / dressing / cast from every shipped episode; new
 * episodes record theirs via `learn_from_episode.py --mode learn`
 * (which calls `--fingerprint` below).
 *
 * Usage:
 *   node scripts/qa_set_novelty.mjs <slug> <breakdown.ts> <world.ts> [--ledger <path>]
 *   node scripts/qa_set_novelty.mjs --fingerprint <breakdown.ts> <world.ts>
 *       # prints the episode fingerprint JSON (no gate) for the ledger
 * Exit 0 = novel; exit 1 = hard violations.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTsModule, parsePlaceCC0Literals, parseStreets } from "./qa_world_audit.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEFAULT_LEDGER = path.join(REPO_ROOT, "experience", "anti_repetition_ledger.json");

/** >= this many identical (template, x, z) dressing triples with ONE earlier episode = a copied block. */
export const DRESSING_COPY_THRESHOLD = 4;
/** Weighted set-similarity at or above this = "the same set again". */
export const SET_SIMILARITY_THRESHOLD = 0.6;
/** Cast rotation window (episodes): a hero outfit must be unused in this many recent episodes to count as new. */
export const CAST_ROTATION_WINDOW = 3;
/** L124: morphology similarity (typology / layout / edges / house DNA / signatures) at or above this vs a recent episode = "the same kampung again". */
export const WORLD_SIMILARITY_THRESHOLD = 0.55;

const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");

/** Canonical JSON: sorted keys, so the same content always hashes the same. */
function canon(v) {
  if (Array.isArray(v)) return `[${v.map(canon).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v).sort().map((k) => `${JSON.stringify(k)}:${canon(v[k])}`).join(",")}}`;
  }
  return JSON.stringify(v ?? null);
}

/** Hero `OUTFIT_*` consts in world.ts, parsed as role + outfit fingerprint. */
export function parseCastOutfits(worldTxt) {
  const out = [];
  const re = /const\s+(OUTFIT_([A-Z0-9_]+))\s*:\s*Outfit\s*=\s*\{([\s\S]*?)\};/g;
  let m;
  const FIELDS = ["jacket", "dress", "pants", "boots", "skin", "build", "hat", "hatCol", "hair", "hairStyle", "glasses", "moustache", "stubble", "apron", "collar", "scarf", "pattern", "patternCol", "belt", "buttons"];
  while ((m = re.exec(worldTxt)) !== null) {
    const body = m[3];
    const outfit = {};
    for (const f of FIELDS) {
      const fm = body.match(new RegExp(`${f}:\\s*"([^"]+)"`)) || body.match(new RegExp(`${f}:\\s*(true|false)`));
      if (fm) outfit[f] = fm[1] === "true" ? true : fm[1] === "false" ? false : fm[1];
    }
    if (!Object.keys(outfit).length) continue;
    out.push({
      role: m[2].toLowerCase(),
      outfit: sha(canon(outfit)).slice(0, 12),
      hat: outfit.hat ?? null,
      jacket: outfit.jacket ?? null,
    });
  }
  return out;
}

/**
 * The episode's set fingerprint: everything the novelty gate compares.
 * `breakdown` is the loaded STORY_BREAKDOWN object; `worldTxt` is the raw
 * world.ts source. Deterministic — the same episode always fingerprints
 * the same, so the ledger can store it and the gate can compare it.
 */
export function parseEpisodeFingerprint(breakdown, worldTxt, sitePlan = null) {
  const wc = breakdown.worldContext ?? {};
  const streets = parseStreets(worldTxt);
  const main = streets.streets[0] ?? null;
  const literals = parsePlaceCC0Literals(worldTxt)
    .filter((l) => l.template)
    .map((l) => ({ template: l.template, x: Number(l.x.toFixed(2)), z: Number(l.z.toFixed(2)) }));
  const dressing = [...new Map(literals.map((d) => [`${d.template}@${d.x.toFixed(2)},${d.z.toFixed(2)}`, d])).values()]
    .sort((a, b) => (a.template < b.template ? -1 : a.template > b.template ? 1 : a.x - b.x || a.z - b.z));
  const cast = parseCastOutfits(worldTxt).sort((a, b) => (a.role < b.role ? -1 : 1));
  const fp = {
    archetype: wc.villageArchetype ?? null,
    mood: wc.primaryTimeMood ?? null,
    sign_styles: [...(wc.signStylesUsed ?? [])].sort(),
    street_seed: main?.seed ?? null,
    street_layout: main?.layout ?? null,
    street_length_m: main?.lengthM ?? null,
    street_alley_width_m: main?.alleyWidthM ?? null,
    street_gutter: main?.withDrainGutter ?? false,
    hero_lot: main?.reserveHeroLot
      ? { side: main.reserveHeroLot.side, z: main.reserveHeroLot.z, width: main.reserveHeroLot.width ?? 6.2 }
      : null,
    dressing,
    cast,
  };
  // L124: the world's SHAPE (typology / layout / edges / dominant house DNA / signatures). Added only when the episode
  // has a SitePlan, so every shipped episode keeps its exact historical hash.
  if (sitePlan) {
    fp.site = {
      typology: sitePlan.typology,
      secondary: sitePlan.secondary ?? null,
      layout: sitePlan.street.layout,
      edges: `${sitePlan.street.edgeLeft}|${sitePlan.street.edgeRight}`,
      signatures: [...sitePlan.signatures].sort(),
      morphology: sitePlan.morphology,
      plan: sitePlan.fingerprint,
    };
  }
  fp.set_hash = sha(canon(fp)).slice(0, 16);
  return fp;
}

export function computeSetHash(fp) {
  const rest = { ...fp };
  delete rest.set_hash; // the hash must not hash itself
  return sha(canon(rest)).slice(0, 16);
}

/** Dressing Jaccard similarity of two triple sets (0 = disjoint, 1 = identical). */
export function dressingJaccard(a, b) {
  const ka = new Set((a.dressing ?? []).map((d) => `${d.template}@${d.x},${d.z}`));
  const kb = new Set((b.dressing ?? []).map((d) => `${d.template}@${d.x},${d.z}`));
  if (!ka.size && !kb.size) return 0;
  let inter = 0;
  for (const k of ka) if (kb.has(k)) inter++;
  return inter / (ka.size + kb.size - inter);
}

/** Weighted set similarity (0..1) + the reasons that built it. */
export function setSimilarity(a, b) {
  let score = 0;
  const reasons = [];
  if (a.archetype && a.archetype === b.archetype) { score += 0.25; reasons.push(`same archetype ${a.archetype} (+0.25)`); }
  if (a.street_layout && a.street_layout === b.street_layout) { score += 0.2; reasons.push(`same layout ${a.street_layout} (+0.20)`); }
  if (a.mood && a.mood === b.mood) { score += 0.1; reasons.push(`same mood ${a.mood} (+0.10)`); }
  const jac = dressingJaccard(a, b);
  if (jac > 0) { score += jac * 0.3; reasons.push(`dressing Jaccard ${jac.toFixed(2)} (+${(jac * 0.3).toFixed(2)})`); }
  const aOutfits = new Set((a.cast ?? []).map((c) => c.outfit));
  const sharedCast = (b.cast ?? []).filter((c) => aOutfits.has(c.outfit));
  if (sharedCast.length) { score += 0.15; reasons.push(`shared cast outfit(s) ${sharedCast.map((c) => c.role).join(", ")} (+0.15)`); }
  return { score: Math.round(score * 100) / 100, reasons };
}

/** `site.ts` next to world.ts (L124), or null for an episode without a SitePlan. */
function loadSitePlan(worldPath) {
  const sitePath = path.join(path.dirname(path.resolve(worldPath)), "site.ts");
  if (!fs.existsSync(sitePath)) return null;
  return loadTsModule(sitePath).SITE_PLAN ?? null;
}

function loadLedger(ledgerPath) {
  if (!fs.existsSync(ledgerPath)) return null;
  return JSON.parse(fs.readFileSync(ledgerPath, "utf8"));
}

/**
 * Runs every novelty check. Returns { violations, warnings, fingerprint }.
 * `ledgerEntries` are the `used_village_archetypes` rows (oldest first).
 */
export function checkNovelty({ slug, breakdown, worldTxt, ledger, sitePlan = null }) {
  const violations = [];
  const warnings = [];
  const fp = parseEpisodeFingerprint(breakdown, worldTxt, sitePlan);
  // Ledger rows predate the fingerprint schema: they store the mood as
  // `time_of_day`, while fingerprints use `mood`. Normalise once here so
  // the +0.10 mood component of setSimilarity actually fires (before
  // this fix it silently never did — `e.mood` was always undefined).
  const entries = (ledger?.used_village_archetypes ?? [])
    .filter((e) => e.episode !== slug)
    .map((e) => ({ ...e, mood: e.mood ?? e.time_of_day ?? null }));
  if (!ledger) {
    warnings.push("[NOVELTY_NO_LEDGER] No ledger found — history checks skipped (the gate is blind without a baseline).");
    return { violations, warnings, fingerprint: fp };
  }
  if (!entries.length) {
    warnings.push("[NOVELTY_NO_HISTORY] Ledger has no earlier episodes — history checks skipped.");
    return { violations, warnings, fingerprint: fp };
  }
  const last1 = entries.at(-1);
  const last2 = entries.slice(-2);
  const last3 = entries.slice(-3);

  // (1) Street seed must be unique across ALL earlier episodes.
  if (fp.street_seed !== null) {
    const dup = entries.find((e) => e.street_seed !== undefined && e.street_seed !== null && e.street_seed === fp.street_seed);
    if (dup) {
      violations.push(
        `[STREET_SEED_REPEAT] Street seed ${fp.street_seed} was already used by '${dup.episode}' — a repeated seed IS a repeated street (same house kinds, garden gaps, bend/plaza parameters). Pick a fresh seed; the seed drives the whole street, it is not a label.`,
      );
    }
  } else {
    warnings.push("[STREET_SEED_UNPARSEABLE] No parseable createVillageStreet seed in world.ts — seed-repeat check skipped (the world audit fails unreplayable streets first).");
  }

  // (2) Dressing block must not be copied from any ONE earlier episode.
  if (fp.dressing.length) {
    for (const e of entries) {
      if (!e.dressing?.length) continue;
      const prev = new Set(e.dressing.map((d) => `${d.template}@${d.x},${d.z}`));
      const shared = fp.dressing.filter((d) => prev.has(`${d.template}@${d.x},${d.z}`));
      if (shared.length >= DRESSING_COPY_THRESHOLD) {
        violations.push(
          `[DRESSING_COPY] ${shared.length} identical dressing triples shared with '${e.episode}' (>= ${DRESSING_COPY_THRESHOLD}): ${shared.slice(0, 6).map((d) => `${d.template}@${d.x},${d.z}`).join("; ")}${shared.length > 6 ? "; …" : ""} — dressing must be generated from the episode seed or placed on new coordinates, never copied block-for-block.`,
        );
      }
    }
  }

  // (3) Set-content hash + weighted similarity vs every earlier episode.
  for (const e of entries) {
    if (!e.set_hash) continue;
    if (e.set_hash === fp.set_hash) {
      violations.push(`[SET_HASH_REPEAT] Set-content hash ${fp.set_hash} is identical to '${e.episode}' — same layout + archetype + seed + street + mood + dressing + cast. Change the set, not the label.`);
      continue;
    }
    const sim = setSimilarity(fp, e);
    if (sim.score >= SET_SIMILARITY_THRESHOLD) {
      violations.push(
        `[SET_TOO_SIMILAR] Set similarity ${sim.score.toFixed(2)} (>= ${SET_SIMILARITY_THRESHOLD}) vs '${e.episode}': ${sim.reasons.join("; ")} — the set reads as the same street again even though the label changed.`,
      );
    }
  }

  // (4) A hero must not wear the same outfit as the previous episode.
  if (fp.cast.length && last1?.cast?.length) {
    for (const c of fp.cast) {
      const sameRole = last1.cast.find((p) => p.role === c.role && p.outfit === c.outfit);
      const sameOutfit = last1.cast.find((p) => p.role !== c.role && p.outfit === c.outfit);
      if (sameRole) {
        violations.push(`[CAST_OUTFIT_REPEAT] '${c.role}' wears outfit ${c.outfit} — the same outfit as in '${last1.episode}' (previous episode). A recurring character must change outfit every episode; pick a fresh preset from cast.ts HERO_OUTFIT_PRESETS.`);
      } else if (sameOutfit) {
        violations.push(`[CAST_OUTFIT_REPEAT] '${c.role}' wears outfit ${c.outfit} — that outfit belonged to '${sameOutfit.role}' in '${last1.episode}'. An outfit is an identity: renaming the role does not make it new.`);
      }
    }
  } else if (fp.cast.length) {
    warnings.push("[CAST_NO_HISTORY] Previous episode has no recorded cast — outfit-repeat check skipped.");
  } else {
    warnings.push("[CAST_UNPARSEABLE] No OUTFIT_* consts found in world.ts — cast checks skipped (heroes must declare their outfits as OUTFIT_* consts).");
  }

  // (5) At least one hero outfit must be new in the last 3 episodes.
  const recentOutfits = new Set(last3.flatMap((e) => (e.cast ?? []).map((c) => c.outfit)));
  if (fp.cast.length && recentOutfits.size) {
    const fresh = fp.cast.filter((c) => !recentOutfits.has(c.outfit));
    if (!fresh.length) {
      violations.push(
        `[CAST_NOVELTY_QUOTA] Every hero outfit in this episode was already worn in the last ${CAST_ROTATION_WINDOW} episodes (${[...recentOutfits].slice(0, 4).join(", ")}…) — the cast never changes. At least one hero must wear a face/outfit unused in the last ${CAST_ROTATION_WINDOW} episodes (see cast.ts HERO_OUTFIT_PRESETS).`,
      );
    }
  }

  // (7) L124 world shape: the same PLACE TYPE twice in a row, or a world that is morphologically too close to a recent one.
  if (fp.site) {
    const withSite = entries.filter((e) => e.site?.typology);
    const lastSite = withSite.at(-1);
    if (lastSite && lastSite.site.typology === fp.site.typology) {
      violations.push(`[TYPOLOGY_REPEAT] Place type '${fp.site.typology}' was already used by the previous site-planned episode '${lastSite.episode}' — pick another typology (node scripts/plan_site.mjs avoids recent ones automatically).`);
    }
    const sp = loadTsModule("src/core/sitePlan.ts");
    for (const e of withSite.slice(-6)) {
      const sim = sp.siteSimilarity(fp.site.morphology, e.site.morphology ?? []);
      if (sim.score >= WORLD_SIMILARITY_THRESHOLD) {
        violations.push(`[WORLD_TOO_SIMILAR] World morphology similarity ${sim.score.toFixed(2)} (>= ${WORLD_SIMILARITY_THRESHOLD}) vs '${e.episode}': ${sim.reasons.join("; ")} — the place reads as the same kampung again. Roll a different typology / edges / layout.`);
      }
    }
  } else if (entries.some((e) => e.site)) {
    warnings.push("[NOVELTY_NO_SITE_PLAN] Earlier episodes record a SitePlan but this one has none — world-shape checks skipped (run scripts/plan_site.mjs).");
  }

  // (6) An archetype used by the last 2 episodes would be the 3rd in a row.
  if (fp.archetype && last2.length === 2 && last2.every((e) => e.archetype === fp.archetype)) {
    violations.push(
      `[ARCHETYPE_THREE_IN_A_ROW] villageArchetype=${fp.archetype} was used by the last 2 episodes ('${last2[0].episode}', '${last2[1].episode}') — this would be the 3rd in a row. Pick an unused regional archetype. (Hard fail even after voicing — the old L049 warning demotion is removed.)`,
    );
  }

  return { violations, warnings, fingerprint: fp };
}

export function runCli(rawArgs = process.argv.slice(2)) {
  const ledgerIdx = rawArgs.indexOf("--ledger");
  const ledgerPath = ledgerIdx >= 0 ? path.resolve(rawArgs[ledgerIdx + 1]) : DEFAULT_LEDGER;
  const args = ledgerIdx >= 0 ? rawArgs.filter((a, i) => i !== ledgerIdx && i !== ledgerIdx + 1) : rawArgs;
  if (args[0] === "--fingerprint") {
    const [breakdownPath, worldPath] = args.slice(1);
    assert.ok(breakdownPath && worldPath, "Usage: node scripts/qa_set_novelty.mjs --fingerprint <breakdown.ts> <world.ts>");
    const bdMod = loadTsModule(breakdownPath);
    const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN;
    assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN or BREAKDOWN`);
    const worldTxt = fs.readFileSync(path.resolve(worldPath), "utf8");
    console.log(JSON.stringify(parseEpisodeFingerprint(breakdown, worldTxt, loadSitePlan(worldPath)), null, 2));
    return 0;
  }
  const [slug, breakdownPath, worldPath] = args;
  assert.ok(slug && breakdownPath && worldPath, "Usage: node scripts/qa_set_novelty.mjs <slug> <breakdown.ts> <world.ts> [--ledger <path>]");
  const bdMod = loadTsModule(breakdownPath);
  const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN;
  assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN or BREAKDOWN`);
  const worldTxt = fs.readFileSync(path.resolve(worldPath), "utf8");
  const ledger = loadLedger(ledgerPath);
  const res = checkNovelty({ slug, breakdown, worldTxt, ledger, sitePlan: loadSitePlan(worldPath) });
  console.log(
    `[SET NOVELTY] "${slug}" -> seed=${res.fingerprint.street_seed} layout=${res.fingerprint.street_layout} hash=${res.fingerprint.set_hash} dressing=${res.fingerprint.dressing.length} cast=${res.fingerprint.cast.length} violations=${res.violations.length} warnings=${res.warnings.length}`,
  );
  for (const w of res.warnings) console.log(`  WARN ${w}`);
  if (res.violations.length) {
    console.error(res.violations.join("\n"));
  }
  assert.equal(res.violations.length, 0, `${slug} failed the set-novelty gate (${res.violations.length} violations)`);
  console.log("[SET NOVELTY PASS] Street seed, dressing, set content and cast are all new vs the ledger baseline.");
  return 0;
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  process.exit(runCli(process.argv.slice(2)));
}
