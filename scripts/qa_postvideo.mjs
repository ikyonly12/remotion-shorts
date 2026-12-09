#!/usr/bin/env node
/* global console, process */
/**
 * Post-video close gate (L-MUS-047 — evaluasi ep 4 §6 / §10 P5).
 *
 * An episode is CLOSED only when, after delivery, the team watched the
 * final MP4 and recorded all four close artifacts:
 *   1. a 7-dimension critique record — `experience/critiques/<slug>.json`
 *      (`learn_from_episode.py --mode critique`);
 *   2. the `--mode learn` close trace — an `experience/episodes.jsonl`
 *      record for the slug;
 *   3. the QA defects file — `out/qa/<slug>/defects.json`;
 *   4. an evaluation document (see canonical location below).
 *
 * Ep 4 (kurma-di-pintu-pak-rt) shipped with NONE of the four: preflight
 * 25/25 + stills 61/61 + 26/26 green, and the user found every defect
 * (frozen walk, invisible kicks, flat hero props, unreadable cutaway
 * text) by watching the video. This gate makes the NEXT episode's
 * preflight fail while the PREVIOUS episode is still unclosed, so a
 * skipped close can never again pass silently.
 *
 * Previous episode — the repo's existing rule, `resolve_prev_episode`
 * in scripts/check_and_render.py: the last entry in
 * `experience/episodes.jsonl` whose episode_id is not this slug. No new
 * registry is created: `out/final/` is local/gitignored and no repo
 * code derives "previous episode" from it (see LIMITATION below).
 *
 *   node scripts/qa_postvideo.mjs --slug <new-slug>
 *   node scripts/qa_postvideo.mjs --self-test
 *
 * Exit codes: 0 = PASS (previous episode closed) or SKIP (no previous
 * episode yet); 1 = FAIL [PREV_EPISODE_UNCLOSED]; 2 = usage error.
 *
 * Preflight wiring (coordinator — this file does NOT wire itself in):
 * add `["qa_postvideo", "./qa_postvideo.mjs", [slug]]` to the tasks
 * list in scripts/preflight_unified.mjs. It calls `runCli([slug])`
 * the same way it calls every other gate module.
 *
 * Canonical evaluation-doc location: `~/workspace/viral-kampung/`
 * (outside the repo — that is where ep 4's doc lives, `evaluasi-ep4.md`,
 * linked from comms/muse.md). A doc counts for a slug when its filename
 * is `evaluasi-<slug>.md` OR its text names that episode's delivered
 * video (`out/final/<slug>/...`). The filename form covers future docs;
 * the content form covers ep 4's doc, which is named by episode number
 * (evaluasi-ep4.md), not by slug. Override the directory for tests with
 * QA_POSTVIDEO_EVAL_DIR.
 *
 * LIMITATION (known, follows from the ledger rule): episodes delivered
 * but never closed through `--mode learn` never enter episodes.jsonl,
 * so they are invisible to this rule until one of them IS closed and
 * becomes the last entry. The Ramadan arc Dec 8-10 (fakta-unik-pak-rt
 * … kurma-di-pintu-pak-rt) was delivered without a learn close;
 * closing kurma-di-pintu-pak-rt appends it as the last entry and makes
 * it the previous episode for the next episode. The learn-trace check
 * below is implied by construction under this rule (the previous
 * episode comes from the ledger) and is kept as an explicit assertion:
 * it documents the close requirement and guards the rule if the
 * previous-episode source ever changes.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function evalDir() {
  return process.env.QA_POSTVIDEO_EVAL_DIR || path.join(os.homedir(), "workspace", "viral-kampung");
}

/** episode_ids in ledger order (one line per close record). */
export function readEpisodeIds(repoRoot = REPO_ROOT) {
  const file = path.join(repoRoot, "experience", "episodes.jsonl");
  if (!fs.existsSync(file)) return [];
  const ids = [];
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const rec = JSON.parse(trimmed);
      if (rec.episode_id) ids.push(rec.episode_id);
    } catch {
      // A corrupt ledger line is not this gate's business — skip it.
    }
  }
  return ids;
}

/**
 * The previous episode (check_and_render.py `resolve_prev_episode`
 * rule): the last ledger entry that is not this slug, or null when
 * there is no earlier episode.
 */
export function resolvePrevEpisode(slug, episodeIds) {
  let prev = null;
  for (const id of episodeIds) {
    if (id !== slug) prev = id;
  }
  return prev;
}

/**
 * The evaluation document for a slug, or null. Filename form first
 * (`evaluasi-<slug>.md`); otherwise any `evaluasi-*.md` in the eval
 * dir whose text names that episode's delivered video
 * (`out/final/<slug>/...`) — that is how ep 4's `evaluasi-ep4.md`
 * (named by episode number) is found.
 */
export function findEvalDoc(slug, dir) {
  if (!fs.existsSync(dir)) return null;
  const byName = path.join(dir, `evaluasi-${slug}.md`);
  if (fs.existsSync(byName)) return byName;
  const marker = `out/final/${slug}/`;
  for (const name of fs.readdirSync(dir).filter((n) => n.startsWith("evaluasi-") && n.endsWith(".md"))) {
    const file = path.join(dir, name);
    try {
      if (fs.readFileSync(file, "utf8").includes(marker)) return file;
    } catch {
      // Unreadable doc — keep looking.
    }
  }
  return null;
}

/**
 * The four close artifacts for `prev`. Returns `{ prev, missing }`
 * where `missing` is a list of `{ key, label, path }` — empty means
 * the episode is closed.
 */
export function closeStatus(prev, { episodeIds = [], repoRoot = REPO_ROOT, evalDirPath = evalDir() } = {}) {
  const missing = [];
  const critique = path.join(repoRoot, "experience", "critiques", `${prev}.json`);
  if (!fs.existsSync(critique)) {
    missing.push({
      key: "critique",
      label: "critique record (learn_from_episode.py --mode critique)",
      path: critique,
    });
  }
  if (!episodeIds.includes(prev)) {
    missing.push({
      key: "learn",
      label: "--mode learn close trace (experience/episodes.jsonl record)",
      path: path.join(repoRoot, "experience", "episodes.jsonl"),
    });
  }
  const defects = path.join(repoRoot, "out", "qa", prev, "defects.json");
  if (!fs.existsSync(defects)) {
    missing.push({ key: "defects", label: "QA defects file", path: defects });
  }
  const evalDoc = findEvalDoc(prev, evalDirPath);
  if (!evalDoc) {
    missing.push({
      key: "evaldoc",
      label: "evaluation document (~/workspace/viral-kampung/evaluasi-<slug>.md)",
      path: path.join(evalDirPath, `evaluasi-${prev}.md`),
    });
  }
  return { prev, missing };
}

export function runCli(args = process.argv.slice(2)) {
  process.chdir(REPO_ROOT);
  if (args.includes("--self-test")) {
    return selfTest() ? 0 : 1;
  }
  const slug = args.find((a) => !a.startsWith("--"));
  if (!slug) {
    console.error("Usage: node scripts/qa_postvideo.mjs --slug <new-slug> | --self-test");
    return 2;
  }
  const episodeIds = readEpisodeIds();
  const prev = resolvePrevEpisode(slug, episodeIds);
  if (!prev) {
    console.log(`[POSTVIDEO SKIP] No previous episode in experience/episodes.jsonl — nothing to close before '${slug}'.`);
    return 0;
  }
  const { missing } = closeStatus(prev, { episodeIds });
  if (missing.length > 0) {
    for (const m of missing) {
      console.error(`[POSTVIDEO FAIL] Previous episode '${prev}' is missing ${m.label}: ${m.path}`);
    }
    console.error(
      `[POSTVIDEO FAIL] [PREV_EPISODE_UNCLOSED] Previous episode '${prev}' is not closed ` +
        `(${missing.map((m) => m.key).join(", ")} missing) — watch its final MP4 and close it ` +
        `(critique + --mode learn + defects.json + evaluation doc) before building '${slug}'.`
    );
    return 1;
  }
  console.log(`[POSTVIDEO PASS] Previous episode '${prev}' is closed (critique + learn trace + defects.json + evaluation doc).`);
  return 0;
}

function selfTest() {
  const fails = [];
  const notes = [];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-postvideo-"));
  try {
    const repo = path.join(tmp, "repo");
    const evalD = path.join(tmp, "evals");
    fs.mkdirSync(path.join(repo, "experience", "critiques"), { recursive: true });
    fs.mkdirSync(path.join(repo, "out", "qa", "ep-closed", "stills"), { recursive: true });
    fs.mkdirSync(evalD, { recursive: true });
    const ledger = (ids) =>
      fs.writeFileSync(
        path.join(repo, "experience", "episodes.jsonl"),
        ids.map((id) => JSON.stringify({ episode_id: id, date: "2026-12-10" })).join("\n") + "\n",
        "utf8"
      );

    // (a) Complete close -> PASS.
    ledger(["ep-old", "ep-closed"]);
    fs.writeFileSync(path.join(repo, "experience", "critiques", "ep-closed.json"), '{"episode_id":"ep-closed"}\n', "utf8");
    fs.writeFileSync(path.join(repo, "out", "qa", "ep-closed", "defects.json"), '{"defects":[]}\n', "utf8");
    fs.writeFileSync(path.join(evalD, "evaluasi-ep-closed.md"), "# Eval ep-closed\n", "utf8");
    let st = closeStatus("ep-closed", { episodeIds: readEpisodeIds(repo), repoRoot: repo, evalDirPath: evalD });
    if (st.missing.length !== 0) fails.push(`(a) complete close must have no missing artifacts, got ${st.missing.map((m) => m.key).join(",")}`);
    else notes.push("(a) complete close (critique + learn + defects + eval doc) -> PASS");

    // (b) No critique record -> FAIL, critique named.
    fs.rmSync(path.join(repo, "experience", "critiques", "ep-closed.json"));
    st = closeStatus("ep-closed", { episodeIds: readEpisodeIds(repo), repoRoot: repo, evalDirPath: evalD });
    if (st.missing.length !== 1 || st.missing[0].key !== "critique") {
      fails.push(`(b) missing critique must fail with only [critique], got ${st.missing.map((m) => m.key).join(",")}`);
    } else notes.push("(b) no critique record -> FAIL [PREV_EPISODE_UNCLOSED] (critique)");
    fs.writeFileSync(path.join(repo, "experience", "critiques", "ep-closed.json"), '{"episode_id":"ep-closed"}\n', "utf8");

    // (c) No defects.json -> FAIL, defects named.
    fs.rmSync(path.join(repo, "out", "qa", "ep-closed", "defects.json"));
    st = closeStatus("ep-closed", { episodeIds: readEpisodeIds(repo), repoRoot: repo, evalDirPath: evalD });
    if (st.missing.length !== 1 || st.missing[0].key !== "defects") {
      fails.push(`(c) missing defects.json must fail with only [defects], got ${st.missing.map((m) => m.key).join(",")}`);
    } else notes.push("(c) no defects.json -> FAIL [PREV_EPISODE_UNCLOSED] (defects)");
    fs.writeFileSync(path.join(repo, "out", "qa", "ep-closed", "defects.json"), '{"defects":[]}\n', "utf8");

    // (d) No learn trace -> FAIL, learn named (unit-level: prev not in the id list).
    st = closeStatus("ep-closed", { episodeIds: ["ep-old"], repoRoot: repo, evalDirPath: evalD });
    if (st.missing.length !== 1 || st.missing[0].key !== "learn") {
      fails.push(`(d) missing learn trace must fail with only [learn], got ${st.missing.map((m) => m.key).join(",")}`);
    } else notes.push("(d) no --mode learn trace in episodes.jsonl -> FAIL [PREV_EPISODE_UNCLOSED] (learn)");

    // (e) Eval doc found by content, not filename (ep 4's evaluasi-ep4.md pattern).
    fs.rmSync(path.join(evalD, "evaluasi-ep-closed.md"));
    fs.writeFileSync(path.join(evalD, "evaluasi-ep99.md"), "Video: `out/final/ep-closed/ep-closed-1080p.mp4`\n", "utf8");
    st = closeStatus("ep-closed", { episodeIds: readEpisodeIds(repo), repoRoot: repo, evalDirPath: evalD });
    if (st.missing.length !== 0) fails.push(`(e) eval doc naming out/final/<slug>/ must count, got ${st.missing.map((m) => m.key).join(",")}`);
    else notes.push("(e) eval doc found by content (out/final/<slug>/ in evaluasi-ep99.md) -> PASS");

    // (f) No eval doc at all -> FAIL, evaldoc named.
    fs.rmSync(path.join(evalD, "evaluasi-ep99.md"));
    st = closeStatus("ep-closed", { episodeIds: readEpisodeIds(repo), repoRoot: repo, evalDirPath: evalD });
    if (st.missing.length !== 1 || st.missing[0].key !== "evaldoc") {
      fails.push(`(f) missing eval doc must fail with only [evaldoc], got ${st.missing.map((m) => m.key).join(",")}`);
    } else notes.push("(f) no evaluation document -> FAIL [PREV_EPISODE_UNCLOSED] (evaldoc)");

    // (g) No previous episode -> SKIP (resolve returns null).
    if (resolvePrevEpisode("ep-only", ["ep-only"]) !== null) fails.push("(g) ledger with only the slug itself must resolve no previous episode");
    else if (resolvePrevEpisode("ep-new", []) !== null) fails.push("(g) empty ledger must resolve no previous episode");
    else notes.push("(g) no previous episode (empty ledger / only self) -> SKIP");

    // (h) Previous episode is the LAST ledger entry, not the first.
    if (resolvePrevEpisode("ep-new", ["ep-a", "ep-b", "ep-c"]) !== "ep-c") {
      fails.push("(h) previous episode must be the last ledger entry != slug");
    } else notes.push("(h) previous episode = last episodes.jsonl entry != slug (check_and_render.py rule)");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
  for (const n of notes) console.log(`  ${n}`);
  if (fails.length > 0) {
    console.error(fails.map((f) => `  FAIL ${f}`).join("\n"));
    console.error(`[POSTVIDEO SELF-TEST FAIL] ${fails.length} problem(s)`);
    return false;
  }
  console.log("[POSTVIDEO SELF-TEST PASS] complete close passes; each missing artifact fails; no previous episode skips.");
  return true;
}

const isCliMain =
  Boolean(process.argv[1]) &&
  path.resolve(process.argv[1]).toLowerCase() === path.resolve(fileURLToPath(import.meta.url)).toLowerCase();

if (isCliMain) {
  process.exit(runCli(process.argv.slice(2)));
}
