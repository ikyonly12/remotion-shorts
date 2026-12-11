#!/usr/bin/env node
/**
 * qa_paper_character.mjs — T0 gate of the paper-world CAST (MASTER_PLAN phase 6; no WebGL, no render). Bundles
 * src/lab/paperworld/characterProbe.ts with esbuild, builds every PROPOSED variant of every character with the real
 * engine (src/core/paperCharacter.ts, data config/paper_characters.json) and frames each acting action in a 3/4 close-up:
 *   [PAPER_CHAR_SCHEMA]            data broken: unknown joint / option / motif / colour, missing face colour, no acting action
 *   [PAPER_GENDER_CUE]             a girl without a visible cue (hair bob | braid | ponytail; T011)
 *   [PAPER_VARIANT_COUNT]          the axes cannot give proposal.count variants
 *   [PAPER_VARIANT_TOO_SIMILAR]    two proposed variants differ in < proposal.min_distance of the axes (near twins)
 *   [PAPER_CAST_SELECTED_UNKNOWN]  selected.<id> is not a proposed variant
 *   [PAPER_CAST_UNSELECTED]        a character has no pick yet: scenes cannot build it (the user picks on the variant sheet)
 *   [PAPER_ACTION_LOOP_POP]        an action's first and last key differ (the loop jumps)
 *   [PAPER_CAST_NONDETERMINISTIC]  the same data proposes / builds differently
 *   close-up probe (src/core/paperFrameProbe.ts, bands config/paper_quality.json "scene"):
 *   [PAPER_FACE_AWAY] [PAPER_FACE_BLANK] [PAPER_HERO_FACETED] [PAPER_FACE_UNREADABLE] [PAPER_CAST_TOO_SMALL]
 *   [PAPER_CAST_STATIC] [PAPER_STRAY_CARD] [PAPER_PART_DETACHED] [PAPER_FACE_PRINT_LOW]
 * Verdict: like every paper gate, findings of the current MASTER_PLAN phase or earlier block (scripts/lib/paper_phase.mjs);
 *          later-phase (phase 6) findings print as TODO. --strict: every finding blocks (the phase-6 worker's check).
 *          [PAPER_CAST_UNSELECTED] is reported but never blocks the gate itself: it blocks the SCENE that builds the cast.
 * Modes:  (none) gate · --json per variant x action table · --self-test broken inputs must each raise their code ·
 *         --proposal  print the proposed variants (id, picks, labels) for the user to choose from ·
 *         --dialogue <words.json>  check lips + faces on an episode's voice alignment ({word,s,e,speaker,emotion,line};
 *                     speakers are character ids) instead of the built-in fixture
 *         --faces <out.json>  flat preview of each picked head at every expression, labelled with the line emotions
 *                     that play it (rasterise with scripts/paper_character_sheet.py: faces_<char>.png)
 *         --actions <out.json>  flat preview of each picked variant in every action of its plan (peak key);
 *                     rasterise with scripts/paper_character_sheet.py like the sheet (action_<char>.png)
 *         --sheet <out.json>  flat vector preview polygons of every variant (scripts/paper_character_sheet.py rasterises
 *                             it; a preview of shapes and colours, NOT a lit still)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { installPaperCanvasStub, loadBundledPaperModule } from "./lib/paper_bundle.mjs";
import { loadPhaseConfig, phaseVerdict, reportVerdict } from "./lib/paper_phase.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
installPaperCanvasStub({ headlessGeom: true });
const mod = await loadBundledPaperModule("src/lab/paperworld/characterProbe.ts", { external: ["remotion", "react", "react/jsx-runtime"] });
const arg = (k) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const has = (k) => process.argv.includes(k);
const bands = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8")).scene;

if (has("--self-test")) {
  let bad = 0;
  const res = mod.selfTest(bands);
  for (const r of res) {
    const ok = r.got.includes(r.want);
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(24)} want [${r.want}] got [${r.got.join(", ")}]`);
  }
  if (bad) { console.error(`[PAPER_CHARACTER SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_CHARACTER SELF-TEST PASS] ${res.length} broken cases caught`);
  process.exit(0);
}

if (has("--proposal")) {
  for (const id of Object.keys(mod.CAST.characters)) {
    const sel = mod.CAST.selected[id];
    console.log(`${id} (selected: ${sel ?? "none yet"})`);
    for (const v of mod.proposeVariants(id)) console.log(`  ${v.id}${v.id === sel ? " *" : "  "} ${v.labels.join(" · ")}   ${JSON.stringify(v.picks)}`);
  }
  process.exit(0);
}

if (arg("--actions")) {
  const s = mod.CAST.sheet;
  const out = { w: s.preview_w, h: s.preview_h, label_h: s.label_h, cols: 4, name: "actions", chars: {} };
  for (const id of Object.keys(mod.CAST.characters)) {
    if (!mod.CAST.selected[id]) { console.log(`  skip ${id}: no pick yet (config/paper_characters.json "selected")`); continue; }
    out.chars[id] = mod.actionPanels(id, s.preview_w, s.preview_h);
  }
  fs.mkdirSync(path.dirname(path.resolve(arg("--actions"))), { recursive: true });
  fs.writeFileSync(arg("--actions"), JSON.stringify(out));
  console.log(`[PAPER_CHARACTER ACTIONS] ${Object.keys(out.chars).length} picked character(s) -> ${arg("--actions")}`);
  process.exit(0);
}

if (arg("--faces")) {
  const s = mod.CAST.sheet;
  const out = { w: s.preview_w, h: s.preview_w, label_h: s.label_h, cols: 5, name: "faces", chars: {} };
  for (const id of Object.keys(mod.CAST.characters)) if (mod.CAST.selected[id]) out.chars[id] = mod.facePanels(id, s.preview_w, s.preview_w);
  fs.mkdirSync(path.dirname(path.resolve(arg("--faces"))), { recursive: true });
  fs.writeFileSync(arg("--faces"), JSON.stringify(out));
  console.log(`[PAPER_CHARACTER FACES] ${Object.keys(out.chars).length} picked character(s) -> ${arg("--faces")}`);
  process.exit(0);
}

if (arg("--sheet")) {
  const s = mod.CAST.sheet;
  const out = { w: s.preview_w, h: s.preview_h, label_h: s.label_h, chars: {} };
  for (const id of Object.keys(mod.CAST.characters)) out.chars[id] = mod.sheetPanels(id, s.preview_w, s.preview_h);
  fs.mkdirSync(path.dirname(path.resolve(arg("--sheet"))), { recursive: true });
  fs.writeFileSync(arg("--sheet"), JSON.stringify(out));
  console.log(`[PAPER_CHARACTER SHEET] ${Object.keys(out.chars).length} character(s) -> ${arg("--sheet")}`);
  process.exit(0);
}

const { issues, rows } = mod.runCast(bands, mod.CAST, { actions: has("--all-actions") ? "all" : "acting" });
if (has("--json")) console.log(JSON.stringify(rows, null, 1));
else for (const r of rows) console.log(`  ${r.id.padEnd(10)} ${r.action.padEnd(10)} face.cam ${r.facing.toFixed(2)}  head ${(r.headH * 100).toFixed(1)} %  body ${(r.leadH * 100).toFixed(1)} %  joints moving ${r.moving}`);
// dialogue: lips on the speaker's words, face on the line's emotion (the fixture, or --dialogue <voice/words.json>)
const wordsFile = arg("--dialogue");
const words = wordsFile ? JSON.parse(fs.readFileSync(wordsFile, "utf8")) : mod.DIALOGUE_FIXTURE;
const dlg = mod.runDialogue(Array.isArray(words) ? words : words.words, mod.CAST);
issues.push(...dlg.issues);
console.log(`  dialogue (${wordsFile ?? "fixture"}):`);
for (const r of dlg.rows) console.log(`  ${r.id.padEnd(10)} ${String(r.words).padStart(3)} words  speaking ${r.speakingFrames} f  open ${(r.openShare * 100).toFixed(0)} %  mouths ${r.mouths.join("/")}  faces ${r.expressions.join("/")}`);
const pending = issues.filter((i) => i.code === "PAPER_CAST_UNSELECTED");
for (const p of pending) console.log(`  PENDING [${p.code}] ${p.where}: waiting for the user's pick (node scripts/qa_paper_character.mjs --proposal)`);
const gate = issues.filter((i) => i.code !== "PAPER_CAST_UNSELECTED");
const pc = { ...loadPhaseConfig(), baseline: null };   // a new gate: its later-phase findings are listed, not ratcheted
const v = has("--strict") ? { blocking: gate, deferred: [], counts: {} } : phaseVerdict(gate, pc);
process.exit(reportVerdict("PAPER_CHARACTER", v, pc));
