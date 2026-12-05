#!/usr/bin/env node
/**
 * Structured Stills QA Checklist (Stage 2, S7 — L075).
 *
 * Replaces the free-text stills review (L1 §6) with a machine-trackable
 * checklist: one checklist per episode, one section per location, each
 * check a concrete "must see / must NOT see" statement derived from the
 * audit defect classes (water in front of the hero lot, plants on the
 * wrong surface, furniture on water/void, blocked characters, lot
 * access, mirrored/unreadable text, hero-prop consistency).
 *
 *   node scripts/qa_stills_checklist.mjs init --breakdown <bd.ts> --story <story.ts> --slug <slug> --out out/qa/<slug>/stills_checklist.json
 *   node scripts/qa_stills_checklist.mjs check out/qa/<slug>/stills_checklist.json
 *
 * `init` generates the checklist from the episode's own breakdown
 * (locations + beats) — the reviewer then fills one verdict per check
 * after looking at the cloud stills. `check` validates the filled
 * checklist and exits 1 unless it is COMPLETE (every check has a
 * verdict + the still frame it was verified on; every `fail` carries a
 * note) and GREEN (no `fail` verdicts). `check_and_render.py` runs
 * `init` in the stills stage and `check` as a hard gate in the render
 * stage — an episode cannot reach the 20-shard render with an
 * unreviewed or failing stills checklist.
 *
 * A `fail` verdict is a FINDING, not a formality: after the single fix
 * round, the reviewer re-stills the affected shots and updates the
 * verdicts to `pass` with the new frame numbers. The comparison-frame
 * verdict works the same way: `fail` means "too similar to the previous
 * episode" and blocks until the set is re-dressed (or the user
 * explicitly accepts the similarity, recorded in the note with the
 * verdict changed to `pass` — the note preserves the audit trail).
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTsModule } from "./qa_world_audit.mjs";

// ---- per-location check table (L1 §6A) ----
const COMMON_CHECKS = [
  { id: "text_readable", must: "see", text: "All text / signs in frame read correctly — not mirrored, not cut at the frame edge." },
  { id: "hero_visible", must: "see", text: "Speaking / hero character fully visible — not blocked by any prop, sign, wall, or crowd member." },
  { id: "hero_prop_consistent", must: "see", text: "Hero prop (if any in this location) has the same shape / colour / scale as in the other shots." },
  { id: "narrator_mouth_closed", must: "not-see", text: "During any narrator voiceover line or breath gap between dialogue words, NO on-screen character has an open/talking mouth (all non-speaking mouths strictly closed 'dash')." },
  { id: "narration_action_visible", must: "see", text: "Every physical verb spoken in narration/dialogue (e.g. kicking air, looking down at kickstand, dismounting, pointing at victim) is explicitly performed on screen in that beat's frame (no empty bike or teleported standing pose)." },
  { id: "gender_matches_voice", must: "see", text: "Every speaking character LOOKS like the gender of their voice and the script (L123): a woman shows visible hair, lashes, blush/lips or earrings (never a hat + bean that reads male); a man has no feminine cues. If the face and the voice model disagree, FAIL." },
];
const OUTDOOR_CHECKS = [
  { id: "no_water_frontage", must: "not-see", text: "No water / gutter in front of the hero lot / warung door — the lot frontage is dry ground." },
  { id: "no_plant_wrong_surface", must: "not-see", text: "No plant growing from water, road, plank deck, or indoor tile — plants grow from soil or pots only." },
  { id: "no_furniture_on_water", must: "not-see", text: "No bench / table / chair / crate standing in water or over a void." },
  { id: "lot_access", must: "see", text: "Dry-land path from the road to the hero lot is visible and unobstructed (no water between road and lot door)." },
  { id: "no_character_in_gutter", must: "not-see", text: "No character standing in, or balancing on the lip of, the gutter." },
  { id: "far_background_silhouettes", must: "see", text: "Beyond the stage, EVERY outdoor shot shows recognisable story-fitting silhouettes in the far background (roofs, palms, bamboo, poles, minaret, saung, stilt houses ... per the horizon farField theme) — not a bare fog wall, a lone lollipop tree or an empty ground edge (L122)." },
  { id: "site_reads_as_its_own_place", must: "see", text: "The street reads as THIS story's place (typology in SITE_PLAN.md): its edge scenery (sawah / kali / lapangan / tembok / rel / kebun) is visible in the shot, not just a house row on both sides (L124)." },
  { id: "houses_differ_from_each_other", must: "see", text: "Neighbouring houses differ in roof form, wall material, height/size, facade and add-ons (tangki, antena, jemuran, kanopi ...) and some stand set back behind a fence/yard — no row of look-alike houses (L124)." },
  { id: "signatures_visible", must: "see", text: "At least one of the SITE_PLAN signature set pieces (sig_*) is visible in an establishing shot (L124)." },
  { id: "no_giant_foliage_on_stage", must: "not-see", text: "No tree / foliage / dark mass dominating the frame behind or over the stage that the breakdown did not declare (horizon trees must stay outside the stage disc)." },
];
const KIND_CHECKS = {
  warung: [
    ...OUTDOOR_CHECKS,
    { id: "warung_sign_full", must: "see", text: "Warung sign fully in frame, name reads correctly, nothing covers a letter." },
  ],
  gang: [
    ...OUTDOOR_CHECKS,
    { id: "no_bare_side_wall", must: "not-see", text: "No single blank plaster side wall covering >~25% of the frame." },
  ],
  teras: [...OUTDOOR_CHECKS],
  balai: [...OUTDOOR_CHECKS],
  cutaway: [
    { id: "cutaway_top_not_empty", must: "see", text: "Top of the 9:16 frame is used — no more than ~15% empty headroom." },
    { id: "cutaway_labels_readable", must: "see", text: "Cutaway labels / graph values are legible; data bars are visibly stepped." },
    { id: "cutaway_no_floating", must: "not-see", text: "No floating objects without support (balls, frames, hoses that connect to nothing)." },
  ],
  interior: [
    { id: "interior_ceiling", must: "see", text: "Enclosed interior has a solid ceiling, trim / wainscoting, and real window openings when looking out." },
  ],
  generic: [],
};

function kindForLocation(loc) {
  const hay = `${loc.id ?? ""} ${loc.name ?? ""}`.toLowerCase();
  if (/warung|kedai|kopi/.test(hay)) return "warung";
  if (/cutaway|diorama/.test(hay)) return "cutaway";
  if (/balai/.test(hay)) return "balai";
  if (/teras/.test(hay)) return "teras";
  if (/kamar|ruang|interior|dapur|bedroom/.test(hay)) return "interior";
  if (/gang|jalan|street|pos_ronda|ronda/.test(hay)) return "gang";
  return "generic";
}

function cmdInit(args) {
  const breakdownPath = args["--breakdown"];
  const storyPath = args["--story"];
  const outPath = args["--out"];
  assert.ok(breakdownPath && outPath, "Usage: qa_stills_checklist.mjs init --breakdown <bd.ts> [--story <story.ts>] [--slug <slug>] --out <checklist.json>");
  const bdMod = loadTsModule(breakdownPath);
  const breakdown = bdMod.STORY_BREAKDOWN || bdMod.BREAKDOWN;
  assert.ok(breakdown, `Expected ${breakdownPath} to export STORY_BREAKDOWN or BREAKDOWN`);
  const slug = args["--slug"] ?? path.basename(path.dirname(path.resolve(breakdownPath)));

  const beatsByLocation = new Map();
  for (const b of breakdown.beats ?? []) {
    if (!beatsByLocation.has(b.locationId)) beatsByLocation.set(b.locationId, []);
    beatsByLocation.get(b.locationId).push(b.id);
  }

  const locations = [];
  for (const loc of breakdown.locations ?? []) {
    const kind = kindForLocation(loc);
    const checks = [...COMMON_CHECKS, ...(KIND_CHECKS[kind] ?? [])].map((c) => ({
      ...c,
      verdict: null,
      frame: null,
      note: "",
    }));
    locations.push({ id: loc.id, name: loc.name ?? "", kind, beats: beatsByLocation.get(loc.id) ?? [], checks });
  }

  // Callback beat (L076): the beat whose label says "callback" — its
  // shots must be in the stills grid, or the payoff is never reviewed.
  let callback = { beat: null, label: null, covered: false, frame: null };
  const cbBeat = (breakdown.beats ?? []).find((b) => /callback/i.test(b.label ?? ""));
  if (cbBeat) {
    callback = { beat: cbBeat.id, label: cbBeat.label, covered: false, frame: null };
  }

  const checklist = {
    slug,
    generated_from: { breakdown: breakdownPath, story: storyPath ?? null, generated_at: new Date().toISOString() },
    locations,
    grid: {
      comparison: { required: true, verdict: null, frame: null, prev_episode: null, note: "1 comparison frame vs the previous episode (same location if possible): verdict pass = set/characters/dressing read as different, fail = too similar (cliche) — note what repeats." },
    },
    callback,
  };
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(path.resolve(outPath), JSON.stringify(checklist, null, 2) + "\n", "utf8");
  const total = locations.reduce((n, l) => n + l.checks.length, 0);
  console.log(
    `[STILLS CHECKLIST] Generated ${outPath} for '${slug}': ${locations.length} location(s), ${total} checks${callback.beat ? `, callback beat ${callback.beat}` : ", no callback beat found"} — fill one verdict + frame per check after reviewing the cloud stills.`,
  );
  return 0;
}

function cmdCheck(args) {
  const file = args._[0];
  assert.ok(file, "Usage: qa_stills_checklist.mjs check <checklist.json>");
  const data = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
  const problems = [];
  const fails = [];
  for (const loc of data.locations ?? []) {
    for (const c of loc.checks ?? []) {
      if (c.verdict !== "pass" && c.verdict !== "fail") {
        problems.push(`[${loc.id}] ${c.id}: no verdict (fill pass/fail after reviewing the stills)`);
      } else if (!Number.isInteger(c.frame) || c.frame < 0) {
        problems.push(`[${loc.id}] ${c.id}: verdict '${c.verdict}' without the still frame it was verified on`);
      } else if (c.verdict === "fail" && !(c.note ?? "").trim()) {
        problems.push(`[${loc.id}] ${c.id}: verdict 'fail' without a note describing the defect`);
      }
      if (c.verdict === "fail") fails.push(`[${loc.id}] ${c.id} (f=${c.frame}): ${c.note}`);
    }
  }
  const cmp = data.grid?.comparison;
  if (cmp?.required) {
    if (cmp.verdict !== "pass" && cmp.verdict !== "fail") {
      problems.push("[grid] comparison frame: no verdict — review the 1 comparison frame vs the previous episode");
    } else if (!Number.isInteger(cmp.frame) || cmp.frame < 0) {
      problems.push("[grid] comparison frame: verdict without the frame number of the comparison still");
    } else if (cmp.verdict === "fail" && !(cmp.note ?? "").trim()) {
      problems.push("[grid] comparison frame: verdict 'fail' (too similar) without a note naming what repeats");
    }
    if (cmp.verdict === "fail") fails.push(`[grid] comparison frame (f=${cmp.frame}): too similar to previous episode — ${cmp.note}`);
  }
  const cb = data.callback;
  if (cb?.beat !== null && cb?.beat !== undefined) {
    if (!cb.covered || !Number.isInteger(cb.frame) || cb.frame < 0) {
      problems.push(`[callback] beat ${cb.beat} ("${cb.label}"): not covered — the grid must include a still from the callback beat (frame required)`);
    }
  }
  const total = (data.locations ?? []).reduce((n, l) => n + (l.checks ?? []).length, 0);
  const done = (data.locations ?? []).reduce((n, l) => n + (l.checks ?? []).filter((c) => c.verdict === "pass" || c.verdict === "fail").length, 0);
  if (problems.length) {
    console.error(`[STILLS CHECKLIST INCOMPLETE] ${file}: ${done}/${total} checks filled, ${problems.length} problem(s):\n  - ${problems.join("\n  - ")}`);
    return 1;
  }
  if (fails.length) {
    console.error(`[STILLS CHECKLIST FAIL] ${file}: ${done}/${total} checks filled, but ${fails.length} FAIL verdict(s) — fix round required, then re-still and update the verdicts:\n  - ${fails.join("\n  - ")}`);
    return 1;
  }
  console.log(`[STILLS CHECKLIST PASS] ${file}: ${done}/${total} checks pass, comparison frame reviewed, callback beat covered.`);
  return 0;
}

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i].startsWith("--")) {
      args[argv[i]] = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : true;
    } else {
      args._.push(argv[i]);
    }
  }
  return args;
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  const [cmd, ...rest] = process.argv.slice(2);
  const args = parseArgs(rest);
  if (cmd === "init") process.exitCode = cmdInit(args);
  else if (cmd === "check") process.exitCode = cmdCheck(args);
  else {
    console.error("Usage: qa_stills_checklist.mjs init --breakdown <bd.ts> [--story <story.ts>] [--slug <slug>] --out <checklist.json> | check <checklist.json>");
    process.exitCode = 2;
  }
}
