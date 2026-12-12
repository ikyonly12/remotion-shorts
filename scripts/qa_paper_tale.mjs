/**
 * qa_paper_tale.mjs — the T-C tale gate (Nicomeetssiren-style tale stage; no WebGL, no render).
 *   data     [TALE_HOST_MISMATCH] [TALE_CAST_UNKNOWN] [TALE_SET_SCHEMA] [TALE_SCHEMA] [TALE_TRIO_MISSING] [TALE_CAST_NOT_MID]
 *            [TALE_NAME_CARD_MISSING] [TALE_SET_SIGNATURE_MISSING]
 *   framing  on the lens of every 6th frame: the trio on the front layer at the frame edges with its head in frame,
 *            the tale's actors on the mid layer big enough and near the stage centre, the trio never over them
 *            ([TALE_TRIO_COVERS_CAST]), each new character's name tag whole on screen, every story signature seen.
 *   variety  [TALE_SET_TOO_SIMILAR] two tales' sets alike (recipes + signatures); --self-test proves it fires
 * Usage: node scripts/qa_paper_tale.mjs [--tale malin_kundang] [--rows]   (default: every tale in src/lab/paperworld/tales)
 */
import { installPaperCanvasStub, loadBundledPaperModule } from "./lib/paper_bundle.mjs";

installPaperCanvasStub({ headlessGeom: true });
const mod = await loadBundledPaperModule("src/lab/paperworld/taleProbe.ts", {
  external: ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"],
});
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
if (process.argv.includes("--self-test")) {
  let b = 0;
  for (const r of mod.runTaleVariety(true)) { const ok = r.want ? r.got.includes(r.want) : r.got.length === 0; if (!ok) b++; console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(24)} want [${r.want || "clean"}] got [${r.got.join(", ")}]`); }
  if (b) { console.error(`[PAPER_TALE SELF-TEST FAIL] ${b} case(s)`); process.exit(1); }
  console.log("[PAPER_TALE SELF-TEST PASS]");
  process.exit(0);
}
const ids = arg("--tale") ? [arg("--tale")] : Object.keys(mod.TALES);
let bad = 0;
for (const i of mod.runTaleVariety()) { console.error(`[${i.code}] ${i.msg}`); bad++; }
for (const id of ids) {
  const { issues, rows } = mod.runTale(id);
  if (process.argv.includes("--rows")) for (const r of rows) console.log("  " + JSON.stringify(r));
  for (const i of issues) console.error(`[${i.code}] ${id}${i.frame !== undefined ? ` f${i.frame}` : ""}: ${i.msg}`);
  console.log(`  ${id}: ${issues.length} issue(s)`);
  bad += issues.length;
}
if (bad) { console.error(`[PAPER_TALE FAIL] ${bad} issue(s)`); process.exit(1); }
console.log(`[PAPER_TALE PASS] ${ids.length} tale(s)`);
