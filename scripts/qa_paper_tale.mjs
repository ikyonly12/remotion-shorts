/**
 * qa_paper_tale.mjs — the T-C tale gate (Nicomeetssiren-style tale stage; no WebGL, no render).
 *   data     [TALE_HOST_MISMATCH] [TALE_CAST_UNKNOWN] [TALE_SET_SCHEMA] [TALE_SCHEMA] [TALE_TRIO_MISSING] [TALE_CAST_NOT_MID]
 *            [TALE_NAME_CARD_MISSING] [TALE_SET_SIGNATURE_MISSING]
 *   framing  on the lens of every 6th frame: the trio on the front layer at the frame edges with its head in frame,
 *            the tale's actors on the mid layer big enough and near the stage centre, the trio never over them
 *            ([TALE_TRIO_COVERS_CAST]), each new character's name tag whole on screen, every story signature seen.
 *   variety  [TALE_SET_TOO_SIMILAR] two tales' sets alike (recipes + signatures); --self-test proves it fires
 *   timing   [TALE_LINE_UNFIT] a line ends past its shot (shot length = the words + hold, config timing bands)
 *            [TALE_SHOT_BAND] a hand frames override outside the band
 *   solver   self-test: the camera/trio solver reproduces the hand layout, a planned skeleton (plan_tale) is clean,
 *            a repeated solved lens / a never-flipped trio still fire the framing gates
 *   solved   --solved: the tale with every hand camera + trio cue dropped must frame clean from the solver (also a --self-test case)
 * Usage: node scripts/qa_paper_tale.mjs [--tale malin_kundang] [--rows] [--solved] [--cues]   (default: every tale in src/lab/paperworld/tales)
 *        node scripts/qa_paper_tale.mjs --production [--tale id]   director gates block every tale + every line needs its voice length (dur): required before an episode
 *        node scripts/qa_paper_tale.mjs --frames [--tale id]   per-shot start / length / mid frame (stills sweep frames)
 */
import { installPaperCanvasStub, loadBundledPaperModule } from "./lib/paper_bundle.mjs";

installPaperCanvasStub({ headlessGeom: true });
import fs from "node:fs";
const mod = await loadBundledPaperModule("src/lab/paperworld/taleProbe.ts", {
  external: ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"],
});
// open debt (config/paper_tale_world.json probe.open_codes): gates that catch a known, still-unfixed defect print as
// [OPEN] and do not fail the run, so main stays usable while the debt is visible. Remove a code once it is fixed.
const OPEN = new Set(JSON.parse(fs.readFileSync(new URL("../config/paper_tale_world.json", import.meta.url), "utf8")).probe?.open_codes ?? []);
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (process.argv.includes("--self-test")) {
  let b = 0;
  for (const r of mod.runTaleVariety(true)) { const ok = r.want ? r.got.includes(r.want) : r.got.filter((c) => !OPEN.has(c)).length === 0; if (!ok) b++; console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(24)} want [${r.want || "clean"}] got [${r.got.join(", ")}]`); }
  if (b) { console.error(`[PAPER_TALE SELF-TEST FAIL] ${b} case(s)`); process.exit(1); }
  console.log("[PAPER_TALE SELF-TEST PASS]");
  process.exit(0);
}
if (process.argv.includes("--solved")) {
  // the solver proof alone: the tale with every hand camera + trio cue dropped, framed from intent
  const { issues, rows } = mod.runSolvedTale(arg("--tale") ?? undefined);
  if (process.argv.includes("--rows")) for (const r of rows) console.log("  " + JSON.stringify(r));
  for (const i of issues) console.error(`${OPEN.has(i.code) ? "[OPEN] " : ""}[${i.code}]${i.frame !== undefined ? ` f${i.frame}` : ""}: ${i.msg}`);
  const nb = issues.filter((i) => !OPEN.has(i.code)).length;
  console.log(nb ? `[PAPER_TALE SOLVED FAIL] ${nb} issue(s)` : `[PAPER_TALE SOLVED PASS]${issues.length ? ` (${issues.length} open debt)` : ""}`);
  process.exit(nb ? 1 : 0);
}
const ids = arg("--tale") ? [arg("--tale")] : Object.keys(mod.TALES);
if (process.argv.includes("--cues")) {
  let n = 0;
  for (const id of ids) { const { sheet, issues } = mod.runTaleCues(id); const place = sheet.cues.filter((c) => c.layer === "place"); console.log(`  ${id}: ${sheet.cues.length} cues, place beds ${[...new Set(place.map((c) => c.id))].join(", ")}`); for (const i of issues) { console.error(`[${i.code}] ${i.msg}`); n++; } }
  if (n) { console.error(`[PAPER_TALE_CUES FAIL] ${n}`); process.exit(1); }
  console.log("[PAPER_TALE_CUES PASS]"); process.exit(0);
}
if (process.argv.includes("--frames")) {
  for (const id of ids) { const f = mod.taleFrames(id); console.log(`${id}: total ${f.total} f  starts ${f.starts.join(",")}  lens ${f.lens.join(",")}  mid ${f.mid.join(",")}`); }
  process.exit(0);
}
let bad = 0, open = 0;
for (const i of mod.runTaleVariety()) { console.error(`[${i.code}] ${i.msg}`); bad++; }
const PROD = process.argv.includes("--production");
let legacyN = 0;
for (const id of ids) {
  const { issues, rows, legacy } = mod.runTale(id, PROD);
  // a tale written before the director layer: its director findings print as [LEGACY] (non-blocking); --production blocks them
  for (const i of legacy) console.error(`[LEGACY] [${i.code}] ${id}${i.frame !== undefined ? ` f${i.frame}` : ""}: ${i.msg}`);
  legacyN += legacy.length;
  if (process.argv.includes("--rows")) for (const r of rows) console.log("  " + JSON.stringify(r));
  for (const i of issues) console.error(`${OPEN.has(i.code) ? "[OPEN] " : ""}[${i.code}] ${id}${i.frame !== undefined ? ` f${i.frame}` : ""}: ${i.msg}`);
  const o = issues.filter((i) => OPEN.has(i.code)).length;
  console.log(`  ${id}: ${issues.length - o} issue(s)${o ? `, ${o} open debt` : ""}`);
  bad += issues.length - o; open += o;
}
if (bad) { console.error(`[PAPER_TALE FAIL] ${bad} issue(s)`); process.exit(1); }
if (open) console.log(`[PAPER_TALE OPEN] ${open} known defect(s) in probe.open_codes: ${[...OPEN].join(", ")}`);
if (legacyN) console.log(`[PAPER_TALE LEGACY] ${legacyN} director finding(s) on tale(s) written before the director layer: not production-ready (node scripts/qa_paper_tale.mjs --production --tale <id> must pass before an episode is made)`);
console.log(`[PAPER_TALE PASS] ${ids.length} tale(s)${PROD ? " (production)" : ""}`);
