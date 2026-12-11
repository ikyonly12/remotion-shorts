#!/usr/bin/env node
/**
 * qa_paper_phase.mjs — checks the phase verdict every paper gate uses (scripts/lib/paper_phase.mjs).
 *   (none)       the live config resolves: current_phase parses, the MASTER_PLAN catalog parses, every finding id that
 *                a paper gate source names exists in the catalog ([PAPER_PHASE_UNKNOWN_FINDING])
 *   --self-test  synthetic catalog + issues: each rule must give its verdict
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseCatalog, parsePhase, cmpPhase, blockReason, phaseVerdict, loadPhaseConfig } from "./lib/paper_phase.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

if (process.argv.includes("--self-test")) {
  const md = "| # | t | fase |\n|---|---|---|\n| A1 | x | 1, 8 |\n| B3 | x | 5 |\n| C9 | x | 5a |\n| E6 | x | 7b |\n| K1 | x | gratis |\n";
  const pc = { current: parsePhase("5a"), currentLabel: "5a", catalog: parseCatalog(md), baseline: { PAPER_NO_ARC: 1 }, baselineFile: "b.json" };
  const cases = [
    ["phase order 5 < 5a < 5a.3 < 5b < 6", cmpPhase(parsePhase("5"), parsePhase("5a")) < 0 && cmpPhase(parsePhase("5a"), parsePhase("5a.3")) < 0 && cmpPhase(parsePhase("5a.3"), parsePhase("5b")) < 0 && cmpPhase(parsePhase("5b"), parsePhase("6")) < 0, true],
    ["done phase blocks", !!blockReason({ code: "X", finding: ["B3"] }, pc), true],
    ["current phase blocks", !!blockReason({ code: "X", finding: ["C9"] }, pc), true],
    ["later phase defers", !!blockReason({ code: "X", finding: ["E6"] }, pc), false],
    ["multi-phase uses its last phase", !!blockReason({ code: "X", finding: ["A1"] }, pc), false],
    ["one done finding of two blocks", !!blockReason({ code: "X", finding: ["E6", "B3"] }, pc), true],
    ["finding read from the message", !!blockReason({ code: "X", msg: "bad (findings E6)" }, pc), false],
    ["no finding blocks", !!blockReason({ code: "X", msg: "camera jump" }, pc), true],
    ["unknown finding blocks", !!blockReason({ code: "X", finding: ["Z9"] }, pc), true],
    ["unordered phase blocks", !!blockReason({ code: "X", finding: ["K1"] }, pc), true],
    ["deferred within baseline passes", phaseVerdict([{ code: "PAPER_NO_ARC", finding: ["A1"] }], pc).blocking.length, 0],
    ["deferred above baseline blocks", phaseVerdict([{ code: "PAPER_NO_ARC", finding: ["A1"] }, { code: "PAPER_NO_ARC", finding: ["A1"] }], pc).blocking.map((i) => i.code).join(), "PAPER_DEFERRED_GREW"],
    ["new deferred code blocks", phaseVerdict([{ code: "PAPER_NO_RIM", finding: ["E6"] }], pc).blocking.map((i) => i.code).join(), "PAPER_DEFERRED_GREW"],
  ];
  let bad = 0;
  for (const [name, got, want] of cases) { const ok = got === want; if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${name.padEnd(36)} want ${want} got ${got}`); }
  if (bad) { console.error(`[PAPER_PHASE SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_PHASE SELF-TEST PASS] ${cases.length} cases`);
  process.exit(0);
}

const pc = loadPhaseConfig(ROOT);
const ids = new Set();
const dirs = ["scripts", "src/core", "src/lab/paperworld"];
for (const d of dirs) for (const f of fs.readdirSync(path.join(ROOT, d))) {
  if (!/^(qa_paper|paper|travelProbe)/.test(f) || !/\.(m?js|ts)$/.test(f) || f === "qa_paper_phase.mjs") continue;
  const src = fs.readFileSync(path.join(ROOT, d, f), "utf8");
  for (const m of src.matchAll(/finding:\s*\[([^\]]*)\]/g)) for (const id of m[1].match(/[A-Z]\d+/g) ?? []) ids.add(id);
}
const unknown = [...ids].filter((id) => !(id in pc.catalog)).sort();
console.log(`  phase ${pc.currentLabel}, ${Object.keys(pc.catalog).length} catalog findings (${pc.planFile}), ${ids.size} ids named by gate sources, baseline ${pc.baseline ? pc.baselineFile : "(none)"}`);
if (unknown.length) { console.error(`[PAPER_PHASE_UNKNOWN_FINDING] ${unknown.join(", ")} named by a gate but missing from the catalog — FIX: add the row (with its phase) to ${pc.planFile} §2`); process.exit(1); }
console.log("[PAPER_PHASE PASS] every finding a gate names has a catalog phase");
