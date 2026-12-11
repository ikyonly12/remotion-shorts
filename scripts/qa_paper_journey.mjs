/**
 * qa_paper_journey.mjs — the JOURNEY gate (MASTER_PLAN phase 9, findings K7 A5 I7; no WebGL, no render).
 *
 * The journey = one beat sheet (src/lab/paperworld/scene_journey.json) for the whole path T-A map flight -> T-B landing
 * set (in-set title card) -> T-C inside the tale. Checks, all from code (src/lab/paperworld/travelProbe.ts runJourney):
 *   journey data   [PAPER_JOURNEY_RUNTIME] [PAPER_JOURNEY_BEATS] [PAPER_JOURNEY_TIERS] [PAPER_JOURNEY_SEAM]
 *                  [PAPER_JOURNEY_TALE] [PAPER_JOURNEY_SCHEMA] [PAPER_NO_TITLE_CARD]           (K7, A5; config/paper_journey.json)
 *   words          [PAPER_SUBTITLE_FLASH] [PAPER_SUBTITLE_FAST] [PAPER_SUBTITLE_LONG] [PAPER_SUBTITLE_TAIL] [PAPER_NARRATION_THIN] (I7)
 *   beat sheet     paperBeats checkBeats on the whole sheet (arc, A>B>C transitions, dialogue)
 *   travel segment every travel gate (motion, ink, tiers, shots) + [PAPER_TITLE_CARD_TIMING|TEXT|OFFSCREEN|SMALL|BLOCKS_HERO] (A5)
 *
 * Usage:
 *   node scripts/qa_paper_journey.mjs                 gate (phase verdict: later-phase findings print as TODO)
 *   node scripts/qa_paper_journey.mjs --self-test     broken journeys must each raise their code; the fixture must be clean
 *   node scripts/qa_paper_journey.mjs --board         the frames for the eye: one per beat, the title card, the tale shots
 *   node scripts/qa_paper_journey.mjs --cues out.json subtitle words + chunks (scripts/qa_paper_voice.py reads them, I7)
 *   node scripts/qa_paper_journey.mjs --sound-cues out.json   the travel segment's sound cue sheet (beds follow the mood keys)
 *   --quality       also the quality probes (composition, cast, light, life) on the travel segment
 *   --all-phases    every issue blocks
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { installPaperCanvasStub, loadBundledPaperModule } from "./lib/paper_bundle.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
installPaperCanvasStub({ headlessGeom: true });
const mod = await loadBundledPaperModule("src/lab/paperworld/travelProbe.ts", {
  external: ["remotion", "@remotion/three", "@react-three/fiber", "react", "react/jsx-runtime"],
});
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const has = (k) => process.argv.includes(k);

if (has("--self-test")) {
  let bad = 0;
  const res = mod.journeySelfTest(mod.JOURNEY_SCENE);
  for (const r of res) {
    const ok = r.want ? r.got.includes(r.want) : r.got.length === 0;
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(30)} want [${r.want || "clean"}] got [${r.got.join(", ")}]`);
  }
  if (bad) { console.error(`[PAPER_JOURNEY SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_JOURNEY SELF-TEST PASS] ${res.length - 1} broken journeys caught, fixture data clean`);
  process.exit(0);
}

if (arg("--cues")) {
  const p = mod.planJourney(mod.JOURNEY_SCENE);
  const out = { fps: p.fps, frames: p.frames, runtime_s: p.runtimeS, words: p.words, subtitles: p.subtitles, narrator: "narrator" };
  fs.writeFileSync(arg("--cues"), JSON.stringify(out, null, 2));
  console.log(`[PAPER_JOURNEY CUES] ${p.words.length} words, ${p.subtitles.length} subtitle chunks, ${p.runtimeS.toFixed(2)} s -> ${arg("--cues")}`);
  process.exit(0);
}

if (arg("--sound-cues")) {
  // the travel segment's sound cue sheet (beds per mood key, wind, ink, folds, the score) for the voice mix (I7)
  const { sheet, issues } = mod.runCues(mod.planJourney(mod.JOURNEY_SCENE).travelScene);
  fs.writeFileSync(arg("--sound-cues"), JSON.stringify(sheet, null, 1) + "\n");
  console.log(`[PAPER_JOURNEY SOUND CUES] ${sheet.cues.length} cues, beds ${sheet.events.moods.map((m) => m.mood).join(" -> ")} -> ${arg("--sound-cues")}`);
  for (const i of issues) console.error(`[${i.code}]${i.frame != null ? ` f${i.frame}` : ""} ${i.msg}`);
  process.exit(issues.length ? 1 : 0);
}

const t0 = Date.now();
const r = mod.runJourney();
if (has("--quality")) {
  // the travel gate's quality probes (config/paper_quality.json scene / story) on the journey's travel segment
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8"));
  const bench = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/style_lab/paperworld/travel/ref_bench_odyssey.json"), "utf8"));
  r.issues.push(...mod.runJourneyQuality(q.scene, q.story, bench));
}
if (has("--board") || has("--json")) {
  console.log(JSON.stringify({ board: r.board, title: r.title, segments: r.plan.segments, runtime_s: r.plan.runtimeS }, null, 2));
}
console.log(`journey ${r.plan.runtimeS.toFixed(2)} s, ${r.plan.ex.shots.length} shots, ${r.plan.subtitles.length} subtitle chunks; title card up ${r.title.on ?? 0}/${r.title.up ?? 0} frames, min width ${r.title.widthMin ?? 0} (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
if (has("--all-phases")) {
  if (r.issues.length) {
    for (const i of r.issues) console.error(`[${i.code}]${i.frame != null ? ` f${i.frame}` : ""} ${i.msg}`);
    console.error(`[PAPER_JOURNEY FAIL] ${r.issues.length} issue(s) (all phases)`);
    process.exit(1);
  }
} else {
  const { loadPhaseConfig, phaseVerdict, reportVerdict } = await import("./lib/paper_phase.mjs");
  // the journey has no accepted baseline yet: its later-phase findings are reported, not ratcheted, until the user
  // accepts the journey (then it gets its own baseline section)
  const pc = { ...loadPhaseConfig(ROOT), baseline: null };
  const v = phaseVerdict(r.issues, pc);
  const code = reportVerdict("PAPER_JOURNEY", v, pc);
  if (code || v.deferred.length) process.exit(code);
}
console.log("[PAPER_JOURNEY PASS] one beat sheet A > B > C, title card read in the set, words readable, narration carries the film");
