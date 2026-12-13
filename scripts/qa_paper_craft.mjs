/**
 * qa_paper_craft.mjs — papercraft laws as pre-render gates (no WebGL, no render, no stills).
 *   anti-template  [PAPER_TEMPLATE_IN_CODE] a tale's id / place / cast / signature / piece / biome named in engine code
 *                  (src/core/paper*.ts, comments stripped): story content lives in the tale's data, never in code
 *   own world      [TALE_WORLD_MISSING] [TALE_LIBRARY_PIECE] [TALE_BIOME_BORROWED] [TALE_PIECE_FOREIGN_COLOUR] [TALE_PIECE_SCHEMA]
 *                  [TALE_PIECE_ID_CLASH] (thrown at load) — a tale builds its set from its own pieces on its own biome
 *   palette        [TALE_PALETTE_MISSING] [TALE_PALETTE_COPIED] [TALE_GROUND_NOT_MUTED] [TALE_ACCENT_FLAT] (law 7)
 *   build          [TALE_BUILDING_FLAT] (law 4/9) [TALE_ROUND_NOT_CROSSED] (law 1)
 *   frame          on each shot's mid frame, a ray grid on the built scene: [TALE_FRAME_SPARSE] [TALE_FRAME_CLONES] (law 8)
 *                  [TALE_FRAME_FOCUS] the sharp band (law 6). Bare ground / occlusion / empty moves: qa_paper_tale.mjs.
 * Thresholds: config/paper_tale_world.json craft. Usage: node scripts/qa_paper_craft.mjs [--tale id] [--rows] [--no-frames] [--self-test]
 */
import fs from "node:fs";
import path from "node:path";
import { installPaperCanvasStub, loadBundledPaperModule } from "./lib/paper_bundle.mjs";

installPaperCanvasStub({ headlessGeom: true });
const mod = await loadBundledPaperModule("src/lab/paperworld/craftProbe.ts", {
  external: ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"],
});
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (process.argv.includes("--self-test")) {
  let b = 0;
  for (const r of mod.runCraftSelfTest()) { const ok = r.want ? r.got.includes(r.want) : r.got.length === 0; if (!ok) b++; console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(36)} want [${r.want || "clean"}] got [${[...new Set(r.got)].join(", ")}]`); }
  if (b) { console.error(`[PAPER_CRAFT SELF-TEST FAIL] ${b} case(s)`); process.exit(1); }
  console.log("[PAPER_CRAFT SELF-TEST PASS]"); process.exit(0);
}
let bad = 0;
// anti-template scan: every engine module of the paper world
const dir = path.join(process.cwd(), "src/core");
const files = Object.fromEntries(fs.readdirSync(dir).filter((f) => /^paper.*\.tsx?$/.test(f)).map((f) => [`src/core/${f}`, fs.readFileSync(path.join(dir, f), "utf8")]));
for (const h of mod.scanCode(files)) { console.error(`[PAPER_TEMPLATE_IN_CODE] ${h.file}:${h.line}: "${h.word}" belongs to tale ${h.tale} — FIX: move it into src/lab/paperworld/tales/${h.tale}/tale.json (a rule, a tag or a primitive in code; the content in data)`); bad++; }
const ids = arg("--tale") ? [arg("--tale")] : Object.keys(mod.TALES);
for (const id of ids) {
  const { issues, rows } = mod.runCraft(id, !process.argv.includes("--no-frames"));
  if (process.argv.includes("--rows")) for (const r of rows) console.log("  " + JSON.stringify(r));
  for (const i of issues) console.error(`[${i.code}] ${id}${i.frame !== undefined ? ` f${i.frame}` : ""}: ${i.msg}`);
  console.log(`  ${id}: ${issues.length} issue(s)`);
  bad += issues.length;
}
if (bad) { console.error(`[PAPER_CRAFT FAIL] ${bad} issue(s)`); process.exit(1); }
console.log(`[PAPER_CRAFT PASS] ${ids.length} tale(s), engine code names no tale`);
