/**
 * paper_phase.mjs — phase-aware verdict for paper-world gates (gate pra-render, 2026-12-11).
 *
 * Every paper gate issue names the MASTER_PLAN findings it proves ("finding": ["B3"] or "(findings B3, C8)" in its
 * line). The plan's catalog (§2 of docs/style_lab/paperworld/travel/MASTER_PLAN.md, one table row per finding, last
 * column = the phase(s) that fix it) is the ONLY place a finding's phase lives; nothing here is hardcoded per code.
 *
 *   blocking  an issue with no finding id, an unknown id, an unparseable phase, or a finding whose LAST phase
 *             <= config/prerender_gates.json paper.current_phase (that phase is done, so the issue is a bug now)
 *   deferred  every finding it names is fixed by a LATER phase: reported as TODO, does not fail the gate ...
 *   ratchet   ... unless the deferred count of its code grew past config/paper_gate_baseline.json (a later-phase
 *             finding that got worse is a regression, e.g. dressing that hides a layer) -> [PAPER_DEFERRED_GREW]
 *
 * Moving to the next phase = edit paper.current_phase; a new finding = a new catalog row. Any LLM gets the same verdict.
 * Writers: node scripts/qa_paper_travel.mjs --write-baseline (after the user accepts the current state).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const GATES = "config/prerender_gates.json";
const DEFAULT_PLAN = "docs/style_lab/paperworld/travel/MASTER_PLAN.md";
const DEFAULT_BASELINE = "config/paper_gate_baseline.json";

/** "7b" -> [7, "b", 0]; "5a.3" -> [5, "a", 3]; "R" / "gratis" -> null (not an ordered phase). */
export function parsePhase(s) {
  const m = String(s).trim().match(/^(\d+)([a-z]?)(?:\.(\d+))?$/);
  return m ? [Number(m[1]), m[2], Number(m[3] ?? 0)] : null;
}
export function cmpPhase(a, b) {
  return a[0] - b[0] || (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0) || a[2] - b[2];
}

/** catalog rows "| B3 | ... | 5 |" -> { B3: [[5,"",0]] }; a cell like "1, 8" lists every phase that touches it. */
export function parseCatalog(md) {
  const out = {};
  for (const line of md.split(/\r?\n/)) {
    const m = line.match(/^\|\s*([A-Z]\d+)\s*\|/);
    if (!m) continue;
    const cells = line.split("|").slice(1, -1).map((c) => c.trim());
    const phases = cells[cells.length - 1].split(",").map(parsePhase);
    out[m[1]] = phases.every(Boolean) ? phases : null;   // null = not an ordered phase -> never deferrable
  }
  return out;
}

export function loadPhaseConfig(root = ROOT) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, GATES), "utf8")).paper ?? {};
  const planFile = cfg.plan ?? DEFAULT_PLAN;
  const catalog = parseCatalog(fs.readFileSync(path.join(root, planFile), "utf8"));
  const current = parsePhase(cfg.current_phase ?? "");
  if (!current) throw new Error(`[PAPER_PHASE_CONFIG] ${GATES} paper.current_phase "${cfg.current_phase}" is not a phase like 5a or 6`);
  const baselineFile = cfg.baseline ?? DEFAULT_BASELINE;
  const bf = path.join(root, baselineFile);
  const baseline = fs.existsSync(bf) ? JSON.parse(fs.readFileSync(bf, "utf8")).deferred ?? {} : null;
  return { current, currentLabel: cfg.current_phase, catalog, planFile, baseline, baselineFile };
}

export const findingsOf = (issue) =>
  issue.finding ?? (String(issue.msg ?? issue.line ?? "").match(/\(findings ([A-Z]\d+(?:,\s*[A-Z]\d+)*)\)/)?.[1].split(/,\s*/) ?? []);

/** why an issue blocks, or null when every finding it names belongs to a later phase */
export function blockReason(issue, pc) {
  const f = findingsOf(issue);
  if (!f.length) return "names no MASTER_PLAN finding";
  for (const id of f) {
    const ph = pc.catalog[id];
    if (ph === undefined) return `finding ${id} is not in the MASTER_PLAN catalog`;
    if (ph === null) return `finding ${id} has no ordered phase`;
    const last = ph.reduce((a, b) => (cmpPhase(a, b) >= 0 ? a : b));
    if (cmpPhase(last, pc.current) <= 0) return `finding ${id} belongs to phase ${last[0]}${last[1]} <= current ${pc.currentLabel}`;
  }
  return null;
}

/** split issues; deferred counts above the baseline come back as extra blocking PAPER_DEFERRED_GREW issues */
export function phaseVerdict(issues, pc = loadPhaseConfig()) {
  const blocking = [], deferred = [];
  for (const i of issues) (blockReason(i, pc) ? blocking : deferred).push(i);
  const counts = {};
  for (const i of deferred) counts[i.code] = (counts[i.code] ?? 0) + 1;
  if (pc.baseline) {
    for (const [code, n] of Object.entries(counts)) {
      const was = pc.baseline[code] ?? 0;
      if (n > was) blocking.push({ code: "PAPER_DEFERRED_GREW", msg: `${code} x${n} > baseline x${was} (${pc.baselineFile}): a later-phase finding got worse — find the change that added it, or after the user accepts it: --write-baseline` });
    }
  }
  return { blocking, deferred, counts };
}

export function writeBaseline(counts, pc = loadPhaseConfig()) {
  const file = path.join(ROOT, pc.baselineFile);
  fs.writeFileSync(file, JSON.stringify({ _doc: "Deferred (later-phase) paper gate findings per code, the ceiling scripts/lib/paper_phase.mjs ratchets against. Rewrite only with --write-baseline after the user accepts the state.", phase: pc.currentLabel, deferred: Object.fromEntries(Object.entries(counts).sort()) }, null, 2) + "\n");
  return file;
}

/** print the verdict the same way in every paper gate */
export function reportVerdict(tag, v, pc) {
  for (const i of v.blocking) console.error(`[${i.code}]${i.frame != null ? ` f${i.frame}` : ""} ${i.msg ?? i.line}`);
  for (const i of v.deferred) console.log(`  TODO(later phase) [${i.code}]${i.frame != null ? ` f${i.frame}` : ""} ${i.msg ?? i.line}`);
  const phaseNote = `phase ${pc.currentLabel}; ${v.deferred.length} later-phase finding(s) reported as TODO`;
  if (v.blocking.length) console.error(`[${tag} FAIL] ${v.blocking.length} blocking issue(s) (${phaseNote})`);
  else console.log(`[${tag} PASS] ${phaseNote}`);
  return v.blocking.length ? 1 : 0;
}
