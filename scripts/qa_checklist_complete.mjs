#!/usr/bin/env node
/**
 * [CHECKLIST_COMPLETE] — P0 gate (verifikasi kering).
 *
 * A stills checklist is COMPLETE only when every check has a verdict
 * (pass / fail / n/a) plus the evidence that verdict requires:
 * pass/fail need the still frame they were verified on, fail needs a
 * note describing the defect, n/a needs a note saying why the check
 * does not apply. One NULL / unfilled check = FAIL: the fix round must
 * work from per-check evidence, not an aggregate, and render must not
 * proceed on a half-filled checklist.
 *
 * Why this gate exists: the remake v2 stills checklist went into its
 * (single, user-allowed) fix round with 29 checks still NULL — the
 * interim detail was never in the repo, only an aggregate "20 PASS /
 * 9 FAIL" from a handoff. NULL must fail loudly, at the gate, instead
 * of passing silently.
 *
 * This gate checks COMPLETENESS only. It does NOT judge GREEN (fail
 * verdicts are findings, not incompleteness) and does NOT verify that
 * cited still files exist or that a frame lies inside its shot's range
 * — that stays with `qa_stills_checklist.mjs check`.
 *
 * The CLI / exported `runCli(argv)` additionally requires GREEN for
 * exit 0: a complete checklist with open fail verdicts still exits 1,
 * because preflight must not render while findings are uncleared.
 * `auditChecklist` stays the pure completeness audit; `runCli` is the
 * preflight-facing entry point (same argv convention as
 * `qa_camera.mjs`: args after the script name).
 *
 * Usage (run from the repo root):
 *   node scripts/qa_checklist_complete.mjs out/qa/<slug>/stills_checklist.json
 *   node scripts/qa_checklist_complete.mjs --slug <slug>
 *   node scripts/qa_checklist_complete.mjs --self-test
 *
 * Exit codes: 0 = complete AND green (no fail verdicts), 1 = incomplete
 * (NULL / unfilled) or any fail verdict, 2 = usage / IO error.
 *
 * Self-test fixture: scripts/fixtures/fixture-interim-29null.json
 * (reconstruction of the v2 interim state with 29 NULL verdicts — see
 * scripts/fixtures/README-fixture.md). The self-test loads that file.
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const VALID_VERDICTS = new Set(["pass", "fail", "n/a"]);

/** One incompleteness finding: where it is, which check, why. */
function checkProblems(check, where) {
  const problems = [];
  const id = check.id ?? "(no id)";
  const v = check.verdict;
  if (v === null || v === undefined || !VALID_VERDICTS.has(v)) {
    problems.push({ where, id, reason: "no verdict (null / missing / invalid)" });
    return problems; // nothing else can be judged without a verdict
  }
  if ((v === "pass" || v === "fail") && (check.frame === null || check.frame === undefined)) {
    problems.push({ where, id, reason: `verdict '${v}' without the still frame it was verified on` });
  }
  if (v === "n/a" && !(check.note ?? "").trim()) {
    problems.push({ where, id, reason: "verdict 'n/a' without a note saying why the check does not apply" });
  }
  if (v === "fail" && !(check.note ?? "").trim()) {
    problems.push({ where, id, reason: "verdict 'fail' without a note describing the defect" });
  }
  return problems;
}

/**
 * Walk a parsed stills_checklist.json. Returns the incompleteness report:
 * { slug, total, filled, incomplete: [{where, id, reason}], counts: {pass, fail, na} }
 */
export function auditChecklist(checklist) {
  const incomplete = [];
  const counts = { pass: 0, fail: 0, na: 0 };
  let total = 0;
  const walk = (checks, whereFn) => {
    for (const c of checks ?? []) {
      total += 1;
      if (VALID_VERDICTS.has(c.verdict)) counts[c.verdict === "n/a" ? "na" : c.verdict] += 1;
      incomplete.push(...checkProblems(c, whereFn(c)));
    }
  };
  for (const loc of checklist.locations ?? []) {
    walk(loc.checks, () => `[location ${loc.id}]`);
  }
  for (const sh of checklist.shots ?? []) {
    walk(sh.checks, () => `[shot ${sh.id}]`);
  }
  const cmp = checklist.grid?.comparison;
  if (cmp?.required) {
    total += 1;
    if (VALID_VERDICTS.has(cmp.verdict)) counts[cmp.verdict === "n/a" ? "na" : cmp.verdict] += 1;
    incomplete.push(...checkProblems({ id: "comparison", ...cmp }, "[grid comparison]"));
  }
  return { slug: checklist.slug ?? "(no slug)", total, filled: total - incomplete.length, incomplete, counts };
}

function printReport(report) {
  const { slug, total, incomplete, counts } = report;
  if (incomplete.length === 0) {
    console.log(
      `[CHECKLIST_COMPLETE] PASS — ${slug}: ${total} checks, 0 incomplete ` +
        `(${counts.pass} pass, ${counts.fail} fail, ${counts.na} n/a).`,
    );
    return 0;
  }
  console.log(
    `[CHECKLIST_COMPLETE] FAIL — ${slug}: ${incomplete.length} incomplete check(s) of ${total} ` +
      `(${counts.pass} pass, ${counts.fail} fail, ${counts.na} n/a):`,
  );
  for (const p of incomplete) console.log(`  - ${p.where} ${p.id}: ${p.reason}`);
  return 1;
}

function readChecklist(filePath) {
  let raw;
  try {
    raw = fs.readFileSync(filePath, "utf8");
  } catch (e) {
    console.error(`[CHECKLIST_COMPLETE] ERROR — cannot read ${filePath}: ${e.message}`);
    return null;
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error(`[CHECKLIST_COMPLETE] ERROR — ${filePath} is not valid JSON: ${e.message}`);
    return null;
  }
}

function resolveTarget(args) {
  const slugIdx = args.indexOf("--slug");
  if (slugIdx !== -1) {
    const slug = args[slugIdx + 1];
    if (!slug) return { error: "--slug needs a value" };
    return { file: path.join(process.cwd(), "out", "qa", slug, "stills_checklist.json") };
  }
  const positional = args.filter((a) => !a.startsWith("--"));
  if (positional.length !== 1) {
    return { error: "usage: qa_checklist_complete.mjs <stills_checklist.json> | --slug <slug> | --self-test" };
  }
  return { file: positional[0] };
}

// ---- self-test ----
function selfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "qa-checklist-complete-"));
  let failures = 0;
  const check = (name, cond) => {
    console.log(`${cond ? "ok" : "FAIL"} - ${name}`);
    if (!cond) failures += 1;
  };
  const pass = (id, frame = 50, note = "") => ({ id, must: "see", text: "t", verdict: "pass", frame, note });
  const fail = (id, frame = 50, note = "defect") => ({ id, must: "see", text: "t", verdict: "fail", frame, note });
  const na = (id, note) => ({ id, must: "see", text: "t", verdict: "n/a", frame: null, note });
  const nullCheck = (id) => ({ id, must: "see", text: "t", verdict: null, frame: null, note: "" });
  const mk = (locChecks, shotChecks, cmp = { required: true, verdict: "pass", frame: 50, prev_episode: "prev", note: "different" }) => ({
    slug: "selftest",
    locations: [{ id: "loc_a", name: "Loc A", kind: "interior", beats: [], checks: locChecks }],
    shots: [{ id: 1, a: 0, b: 100, subject: "hero", checks: shotChecks }],
    grid: { comparison: cmp },
    callback: { beat: null, label: null, covered: false, frame: null },
  });
  const audit = (obj) => auditChecklist(obj);

  check("null verdict is incomplete", audit(mk([nullCheck("text_readable")], [pass("hero_visible")])).incomplete.length === 1);
  check("missing verdict key is incomplete", audit(mk([{ id: "text_readable", must: "see", text: "t", frame: null, note: "" }], [pass("hero_visible")])).incomplete.length === 1);
  check("pass without frame is incomplete", audit(mk([pass("text_readable", null)], [pass("hero_visible")])).incomplete.length === 1);
  check("fail without note is incomplete", audit(mk([fail("text_readable", 50, "")], [pass("hero_visible")])).incomplete.length === 1);
  check("n/a without note is incomplete", audit(mk([na("lot_access", "")], [pass("hero_visible")])).incomplete.length === 1);
  check("n/a with note and no frame is complete", audit(mk([na("lot_access", "does not apply to an interior")], [pass("hero_visible")])).incomplete.length === 0);
  check("fail with frame + note is complete (GREEN is not this gate's job)", audit(mk([fail("text_readable")], [pass("hero_visible")])).incomplete.length === 0);
  check("grid comparison null verdict is incomplete", audit(mk([pass("text_readable")], [pass("hero_visible")], { required: true, verdict: null, frame: null, prev_episode: null, note: "" })).incomplete.length === 1);
  check("grid comparison not required is skipped", audit(mk([pass("text_readable")], [pass("hero_visible")], { required: false, verdict: null, frame: null, prev_episode: null, note: "" })).incomplete.length === 0);

  // 29-NULL interim: the REAL fixture, reconstructed deterministically from
  // the complete v2 R2 checklist (see scripts/fixtures/README-fixture.md:
  // verdict+frame+note NULLed for 15 shots = 29 checks). The gate must
  // count exactly 29 incomplete, all of them 'no verdict'. Loaded from the
  // fixture file next to this gate — never rebuilt in memory, so the test
  // proves the shipped fixture itself fails the gate.
  const fixturePath = new URL("./fixtures/fixture-interim-29null.json", import.meta.url);
  let interim = null;
  try {
    interim = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
  } catch (e) {
    console.log(`FAIL - 29-NULL fixture file loads (${e.message})`);
    failures += 1;
  }
  check("29-NULL fixture file loads", interim !== null);
  if (interim === null) {
    interim = { slug: "fixture-missing", locations: [], shots: [], grid: { comparison: { required: false } } };
  }
  const r29 = audit(interim);
  check("29-NULL interim: exactly 29 incomplete", r29.incomplete.length === 29);
  check("29-NULL interim: all 29 are 'no verdict'", r29.incomplete.every((p) => p.reason.startsWith("no verdict")));

  // CLI end-to-end on real files in tmp (via the exported runCli,
  // argv = args after the script name, same convention as qa_camera).
  const write = (obj, name) => { const f = path.join(tmp, name); fs.writeFileSync(f, JSON.stringify(obj), "utf8"); return f; };
  const greenFile = write(mk([pass("text_readable"), na("lot_access", "n/a reason")], [pass("hero_visible")]), "green.json");
  const mixedFile = write(mk([pass("text_readable"), na("lot_access", "n/a reason")], [pass("hero_visible"), fail("subject_visible")]), "mixed.json");
  const nullFile = write(interim, "interim.json");
  check("CLI: complete+green fixture exits 0", runCli([greenFile]) === 0);
  check("CLI: complete but NOT GREEN (fail verdict) exits 1", runCli([mixedFile]) === 1);
  check("CLI: 29-NULL fixture exits 1", runCli([nullFile]) === 1);
  check("CLI: missing file exits 2", runCli([path.join(tmp, "nope.json")]) === 2);

  fs.rmSync(tmp, { recursive: true, force: true });
  if (failures > 0) {
    console.log(`[CHECKLIST_COMPLETE] self-test: ${failures} FAILURE(S)`);
    return 1;
  }
  console.log("[CHECKLIST_COMPLETE] self-test: all checks passed");
  return 0;
}

/**
 * Preflight-facing entry point (exported for `preflight_unified.mjs`).
 * argv = args after the script name (same convention as qa_camera.mjs).
 * Exit 0 = checklist complete AND green (no fail verdicts);
 * exit 1 = incomplete (NULL / unfilled) or any fail verdict;
 * exit 2 = usage / IO error.
 */
export function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return selfTest();
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log("usage: qa_checklist_complete.mjs <stills_checklist.json> | --slug <slug> | --self-test");
    return 0;
  }
  const target = resolveTarget(argv);
  if (target.error) {
    console.error(`[CHECKLIST_COMPLETE] ERROR — ${target.error}`);
    return 2;
  }
  const data = readChecklist(target.file);
  if (!data) return 2;
  const report = auditChecklist(data);
  if (report.incomplete.length > 0) return printReport(report); // 1
  if (report.counts.fail > 0) {
    console.log(
      `[CHECKLIST_COMPLETE] NOT GREEN — ${report.slug}: ${report.total} checks, 0 incomplete ` +
        `but ${report.counts.fail} fail verdict(s) still open — clear the findings (fix round) before render.`,
    );
    return 1;
  }
  return printReport(report); // 0
}

function main(argv) {
  return runCli(argv);
}

// Only run the CLI when invoked directly as a script — importing this
// module (e.g. preflight_unified.mjs importing runCli) must NOT execute
// main() with the importer's argv (same guard as qa_camera.mjs).
if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_checklist_complete.mjs"
) {
  process.exitCode = main(process.argv.slice(2));
}
