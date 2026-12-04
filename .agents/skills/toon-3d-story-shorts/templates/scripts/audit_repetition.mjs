#!/usr/bin/env node
// Repetition audit — measures how much shipped episodes converge on one template.
// Pure static analysis of src/series/*/ (story.ts, voice/lines.json). No rendering.
//
//   node scripts/audit_repetition.mjs            # print report
//   node scripts/audit_repetition.mjs --json     # also write docs/audit/repetition_audit.json
//
// Metrics (all derived from files, nothing hand-entered): beats, shots, mean shot length, scene count,
// dominant-scene share, cutaway share + position, camera-helper usage vector, cast + voice map, and the
// pairwise TEMPLATE SIMILARITY (scripts/lib/episode_metrics.mjs) — the number that says "same video, new topic".
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { measureEpisode, readJson, templateSimilarity } from "./lib/episode_metrics.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SERIES = path.join(ROOT, "src", "series");

const slugs = fs.readdirSync(SERIES).filter((d) => !d.startsWith("scratch") && fs.statSync(path.join(SERIES, d)).isDirectory());
const eps = slugs.map((s) => measureEpisode(SERIES, s)).filter(Boolean);

const ledger = readJson(path.join(ROOT, "experience", "anti_repetition_ledger.json"));
const order = ledger?.used_story_hooks ?? [];
eps.sort((a, b) => (order.indexOf(a.slug) + 1 || 999) - (order.indexOf(b.slug) + 1 || 999));

console.log(`\n=== STRUCTURE (${eps.length} episodes with story.ts + voice/lines.json) ===`);
console.log("slug".padEnd(34), "beats shots  dur  meanShot locs  dom%  cutShare cutAt  narrator        speed");
for (const e of eps) {
  console.log(
    e.slug.padEnd(34), String(e.beats).padStart(5), String(e.shots).padStart(5),
    String(e.durationS ?? "-").padStart(5), String(e.meanShotS ?? "-").padStart(8),
    String(e.locations).padStart(4), String(e.dominantShare ?? "-").padStart(5),
    String(e.cutawayShare).padStart(8), String(e.cutawayStart ?? "-").padStart(6), " ",
    String(e.narratorVoice).padEnd(15), e.avgSpeed ?? "-",
  );
}

const roleCount = {};
for (const e of eps) for (const r of e.roles) roleCount[r] = (roleCount[r] || 0) + 1;
const recurring = Object.entries(roleCount).filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1]);
console.log("\n=== RECURRING ROLES (appear in >= 2 episodes) ===");
console.log(recurring.map(([r, n]) => `${r} x${n}`).join(", ") || "none");

const narrators = {};
for (const e of eps) narrators[e.narratorVoice] = (narrators[e.narratorVoice] || 0) + 1;
console.log("\n=== NARRATOR VOICE USAGE ===");
console.log(JSON.stringify(narrators));

const modern = eps.filter((e) => e.shots >= 18);
const pairs = [];
for (let i = 0; i < modern.length; i++) {
  for (let j = i + 1; j < modern.length; j++) {
    pairs.push({ a: modern[i].slug, b: modern[j].slug, ...templateSimilarity(modern[i], modern[j]) });
  }
}
pairs.sort((x, y) => y.score - x.score);
console.log(`\n=== TEMPLATE SIMILARITY (episodes with >= 18 shots, n=${modern.length}, ${pairs.length} pairs) ===`);
for (const p of pairs.slice(0, 8)) console.log(p.score.toFixed(2), p.a, "<->", p.b);
const mean = pairs.length ? pairs.reduce((n, p) => n + p.score, 0) / pairs.length : 0;
console.log(`mean pairwise template similarity = ${mean.toFixed(2)}  (>= 0.60 between two episodes means "same video, different topic")`);

if (process.argv.includes("--json")) {
  const outDir = path.join(ROOT, "docs", "audit");
  fs.mkdirSync(outDir, { recursive: true });
  const out = path.join(outDir, "repetition_audit.json");
  fs.writeFileSync(out, JSON.stringify({ generatedBy: "scripts/audit_repetition.mjs", episodes: eps, recurring, narrators, pairs, meanTemplateSimilarity: +mean.toFixed(3) }, null, 2));
  console.log("\nwrote", path.relative(ROOT, out));
}
