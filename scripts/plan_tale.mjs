/**
 * plan_tale.mjs — naskah brief -> skeleton T-C tale.json (paper world; no WebGL, no render).
 *   The brief holds only story facts: id, title, region, places {biome, shore_z, sun_az_deg}, cast {card, sub}, the story's
 *   own set (recipe + sig, >= 2 signatures), beats [{ mode, mood, place?, cast[], lines[{who, text}], situation?, transform?: {who, to, into?}, actions?, frame? }], culture?, extras?.
 *   The planner (src/core/paperTalePlan.ts) adds line times, actor marks, one frame intent per shot (the camera + trio
 *   solver turns it into coordinates at load), bridges from config bridges.situations, set pieces at real size.
 *   Then the FULL tale gates run on the result (checkTale data + probeTale framing). Nothing is written unless --write
 *   and every gate is clean.
 * Usage:
 *   node scripts/plan_tale.mjs --brief <brief.json> [--write] [--out <tale.json>] [--no-probe]
 *   node scripts/plan_tale.mjs --brief-of <registered tale id>     print a brief rebuilt from a registered tale, its own world included (example)
 *   The papercraft laws run too (checkTaleCraft + probeCraft: own world, palette, frame density / focus).
 * After --write: register the tale in src/lab/paperworld/tales/index.ts, then node scripts/qa_paper_tale.mjs --tale <id>.
 * Exit 1 on any gate issue ([PLAN_TALE FAIL]).
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { installPaperCanvasStub, loadBundledPaperModule } from "./lib/paper_bundle.mjs";

const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
installPaperCanvasStub({ headlessGeom: true });
const mod = await loadBundledPaperModule("src/lab/paperworld/taleProbe.ts", {
  external: ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"],
});

if (arg("--brief-of")) {
  const t = mod.TALES[arg("--brief-of")];
  if (!t) { console.error(`[PLAN_TALE] unknown tale "${arg("--brief-of")}" — one of ${Object.keys(mod.TALES).join(", ")}`); process.exit(1); }
  console.log(JSON.stringify(mod.exampleBrief(t), null, 2));
  process.exit(0);
}
const briefPath = arg("--brief");
if (!briefPath) { console.error("usage: node scripts/plan_tale.mjs --brief <brief.json> [--write] [--out <tale.json>] [--no-probe] | --brief-of <id>"); process.exit(2); }
const brief = JSON.parse(readFileSync(resolve(briefPath), "utf8"));
const { tale, notes, data, framing } = mod.planAndProbe(brief, !process.argv.includes("--no-probe"));
for (const n of notes) console.log(`  ${n.level === "warn" ? "WARN" : "info"} ${n.msg}`);
const tl = mod.taleTimeline(tale);
console.log(`  ${tale.id}: ${tale.shots.length} shots, ${tl.total} f (${(tl.total / tale.fps).toFixed(1)} s) — lengths ${tl.lens.map((n) => (n / tale.fps).toFixed(1)).join(" / ")} s`);
const issues = [...data, ...framing];
// a new tale is directed: no brief without its director layer (skill references/DIRECTING.md)
if (!brief.direction) issues.unshift({ code: "TALE_DIRECTION_MISSING", msg: "the brief has no direction {logline, theme, question, pov, setups} — FIX: write the director layer first (skill references/DIRECTING.md)" });
for (const i of issues) console.error(`[${i.code}]${i.frame !== undefined ? ` f${i.frame}` : ""}: ${i.msg}`);
if (issues.length) { console.error(`[PLAN_TALE FAIL] ${issues.length} issue(s) — fix the brief (words, cast, set, situation) and plan again; nothing written`); process.exit(1); }
if (process.argv.includes("--write")) {
  const out = resolve(arg("--out") ?? `src/lab/paperworld/tales/${tale.id}/tale.json`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify(tale, null, 2) + "\n");
  console.log(`  wrote ${out}\n  next: add "${tale.id}" to src/lab/paperworld/tales/index.ts, then node scripts/qa_paper_tale.mjs --tale ${tale.id}`);
}
console.log(`[PLAN_TALE PASS] ${tale.id}${process.argv.includes("--write") ? "" : " (dry run: --write to save)"}`);
