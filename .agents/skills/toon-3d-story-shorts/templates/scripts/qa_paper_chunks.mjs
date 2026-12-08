#!/usr/bin/env node
/**
 * qa_paper_chunks.mjs — gate of the giant-map chunk world (src/core/paperWorldChunks.ts, MASTER_PLAN 6.2 / phase 5a).
 * Headless (no WebGL) via src/lab/paperworld/chunkProbe.ts; bands in config/paper_quality.json "chunks" (+ scene
 * draws_max). Codes: [PAPER_CHUNK_EMPTY] [PAPER_CHUNK_SEAM] [PAPER_CHUNK_ORDER] [PAPER_CHUNK_LOD_POP] [PAPER_RENDER_BUDGET].
 * usage: node scripts/qa_paper_chunks.mjs [--json] | --self-test
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { installPaperCanvasStub, loadBundledPaperModule } from "./lib/paper_bundle.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
installPaperCanvasStub({ headlessGeom: true });
const mod = await loadBundledPaperModule("src/lab/paperworld/chunkProbe.ts");
const q = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8"));

if (process.argv.includes("--self-test")) {
  let bad = 0;
  const res = mod.selfTest(q.chunks);
  for (const r of res) {
    const ok = r.want === "(none)" ? r.got.length === 1 && r.got[0] === "(none)" : r.got.includes(r.want);
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(30)} want [${r.want}] got [${r.got.join(", ")}]`);
  }
  if (bad) { console.error(`[PAPER_CHUNKS SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_CHUNKS SELF-TEST PASS] ${res.length} cases`);
  process.exit(0);
}
const { issues, rows } = mod.runChunks(q.chunks, q.scene);
if (process.argv.includes("--json")) console.log(JSON.stringify(rows, null, 1));
else for (const r of rows) console.log("  " + Object.entries(r).map(([k, v]) => `${k} ${v}`).join("  "));
for (const i of issues) console.error(`[${i.code}] ${i.msg}`);
if (issues.length) { console.error(`[PAPER_CHUNKS FAIL] ${issues.length} issue(s)`); process.exit(1); }
console.log("[PAPER_CHUNKS PASS] land chunks dense, seamless borders, frame-order free, no LOD pop, in budget");
