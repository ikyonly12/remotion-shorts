#!/usr/bin/env node
/**
 * qa_paper_travel.mjs — T0 gate of the paper-world TRAVEL layer (no WebGL, no render). Bundles
 * src/lab/paperworld/travelProbe.ts with esbuild, builds the REAL travel plan + meshes (src/core/paperTravel.ts,
 * src/core/paperMap.ts) in Node and checks the travel fixture (src/lab/paperworld/scene_travel.json):
 *   [PAPER_TRAVEL_START_MISMATCH] the opening flight does not start where the channel stopped (world state last_pos)
 *   [PAPER_TRAVEL_MISSING]        a far / different-world place change without a travel shot
 *   [PAPER_TRAVEL_UNKNOWN_PIN]    a pin / region that is not in config/paper_map.json
 *   [PAPER_INK_RISE_EARLY]        a piece folds up before the ground under its footprint is fully inked
 *   [PAPER_CAMERA_JUMP]           camera / plane teleports inside a shot (papercraft checkContinuity)
 *   [PAPER_MOTION_CADENCE]        world life off twos, or the camera holds while the plane flies (smooth rule)
 *   [PAPER_TRAVEL_SUBJECT_SIZE]   plane outside travel.subject_band (reference 20-45 %) in a low travelling shot
 *   [PAPER_HERO_CROPPED]          plane cut by a frame edge · [PAPER_VOID_VISIBLE] a corner sees past the page
 *   [PAPER_TRAVEL_CUT_VISIBLE]    the map -> set cut is not hidden behind the cloud bank
 *   [PAPER_WIPE_BLURRED]          wipe cloud bank rendered out of focus (focus stuck on background subject)
 *   [PAPER_TRAVEL_HAZE_SCALE]     T-A high flight hazeStart/depthWeight scaled to subject instead of ground
 *   [PAPER_LIGHT_UNDERNEATH]      daylight key positioned below high-flying T-A plane
 *   [PAPER_PROBES_DRIFT]          docs/style_lab/paperworld/travel/lab.json probes differ from the plan's probe frames
 *   [PAPER_INK_NOTHING_RISES]     fewer than 8 pieces fold up during the travel (the ink-in is not seen)
 *   [PAPER_TRAVEL_SFX_WIND]       the wind level does not follow the flight height (r < 0.9 or < 8 dB low -> high)
 *   [PAPER_TRAVEL_SFX_INK]        an ink run / flood starts with no ink_brush within +-2 frames
 *   [PAPER_TRAVEL_SFX_CUT]        the cloud cut has no whoosh into the bank
 * Quality (--quality; bands config/paper_quality.json "scene"/"story", probe src/core/paperFrameProbe.ts):
 *   [PAPER_DEPTH_LAYERS] [PAPER_NO_FOREGROUND] [PAPER_FAR_EMPTY] [PAPER_SUBJECT_SIZE] [PAPER_CAST_TOO_SMALL]
 *   [PAPER_FACE_AWAY] [PAPER_FACE_UNREADABLE] [PAPER_FACE_BLANK] [PAPER_HERO_FACETED] [PAPER_SUBTITLE_ZONE_BUSY]
 *   [PAPER_STRAY_CARD] [PAPER_NO_PRACTICAL] [PAPER_NO_RIM] [PAPER_TEXEL_LOW] [PAPER_SHADOW_SOFT] [PAPER_DEAD_WORLD]
 *   [PAPER_CAST_STATIC] [PAPER_SHOT_SIZE_FLAT] [PAPER_CAMERA_PITCH] [PAPER_POPUP_TINY] [PAPER_CAMERA_SPEED]
 *   [PAPER_ASSET_SIMPLE] [PAPER_SHOT_NO_BEAT] [PAPER_NO_ARC] [PAPER_NO_TITLE_CARD]   (--quality-self-test: synthetic scenes)
 * Verdict: only findings of the current MASTER_PLAN phase or earlier block (config/prerender_gates.json paper.current_phase,
 *          scripts/lib/paper_phase.mjs); later-phase findings print as TODO and are ratcheted by config/paper_gate_baseline.json.
 *          --all-phases: every issue blocks · --write-baseline: record today's deferred counts (after the user accepts them)
 * Modes:  (none) gate the fixture (prints shots / board / dialogue; --board <out.json> writes the board frames) · --json per-frame table · --self-test broken inputs must each raise their code ·
 *         --hits <frame>  diagnostic: the probe ray grid at one frame (role + depth bin per ray)
 *         --cues <out.json>  write the flight's sound cue sheet (src/core/paperTravelSound.ts) and check its sync;
 *                            then scripts/paper_sound_mix.py + scripts/qa_paper_sound.py (check_and_render.py runs all 3)
 *         --record <slug> --to <pin> [--state config/paper_world_state.json]  write the channel's world state after an
 *         ACCEPTED episode render (each episode then opens where this one ended).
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
  const res = mod.selfTest();
  let bad = 0;
  for (const r of res) {
    const ok = r.got.includes(r.want);
    if (!ok) bad++;
    console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(26)} want [${r.want}] got [${r.got.join(", ")}]`);
  }
  const fx = mod.runFixture();
  if (fx.issues.length) { bad++; console.log(`FAIL fixture must pass: ${fx.issues.map((i) => i.code).join(", ")}`); }
  if (bad) { console.error(`[PAPER_TRAVEL SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
  console.log(`[PAPER_TRAVEL SELF-TEST PASS] ${res.length} broken cases caught, fixture clean`);
  process.exit(0);
}

if (arg("--hits")) {
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8"));
  for (const l of mod.debugHits(Number(arg("--hits")), q.scene)) console.log(l);
  process.exit(0);
}

// quality (MASTER_PLAN phase 1): composition / cast / light / life / story probes; bands = config/paper_quality.json
if (has("--quality") || has("--quality-self-test")) {
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8"));
  if (has("--quality-self-test")) {
    let bad = 0;
    for (const r of mod.qualitySelfTest(q.scene, q.story)) {
      const ok = r.want === "(none)" ? r.got.length === 1 && r.got[0] === "(none)" : r.want.startsWith("!") ? !r.got.includes(r.want.slice(1)) : r.got.includes(r.want);
      if (!ok) bad++;
      console.log(`${ok ? "ok  " : "FAIL"} ${r.name.padEnd(26)} want [${r.want}] got [${r.got.join(", ")}]`);
    }
    if (bad) { console.error(`[PAPER_QUALITY SELF-TEST FAIL] ${bad} case(s)`); process.exit(1); }
    console.log("[PAPER_QUALITY SELF-TEST PASS] the good synthetic frame passes, every broken variant raises its code");
    process.exit(0);
  }
  const bench = JSON.parse(fs.readFileSync(path.join(ROOT, q.bench), "utf8"));
  const { issues, rows } = mod.runQuality(q.scene, q.story, bench);
  if (has("--json")) console.log(JSON.stringify(rows, null, 1));
  else for (const r of rows) console.log(`  ${r.stage.padEnd(4)} f${String(r.frame).padStart(4)} subj ${r.subjectH ?? "-"} lead ${r.leadH ?? "-"} head ${r.headH ?? "-"} face ${r.facing ?? "-"} layers ${r.layers} bins ${r.bins} sky ${r.sky} fg ${r.fg} cover ${r.cover ?? "-"} cloud ${r.clouds} far ${r.far} prac ${r.practicals} rim ${r.rim} slivers ${r.slivers} ${r.texel} shadowPx ${r.shadowPx ?? "-"} draws ${r.draws}`);
  if (!has("--json")) console.log(`  cast heights (median, set shots): ${JSON.stringify(mod.CAST_H)}`);
  if (!has("--json") && q.scene.speck_min_px) console.log(`  sea specks: max ${mod.SPECKS.max} piece(s) under ${q.scene.speck_min_px} px in one map frame (limit ${q.scene.specks_max})`);
  for (const i of issues) console.error(`[${i.code}]${i.frame != null ? ` f${i.frame}` : ""} ${i.msg} (findings ${i.finding.join(", ")})`);
  const fnd = Array.from(new Set(issues.flatMap((i) => i.finding))).sort();
  if (issues.length) { console.error(`[PAPER_QUALITY FAIL] ${issues.length} issue(s); MASTER_PLAN findings caught: ${fnd.join(", ")}`); process.exit(1); }
  console.log("[PAPER_QUALITY PASS] composition, cast, light, life and story inside the reference bands");
  process.exit(0);
}

if (arg("--cues")) {
  const file = path.resolve(ROOT, arg("--cues"));
  const { sheet, issues } = mod.runCues();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(sheet, null, 1) + "\n");
  const count = (id) => sheet.cues.filter((c) => c.id === id).length;
  const w = sheet.events.wind.map((k) => k.db);
  console.log(`  ${sheet.cues.length} cues -> ${path.relative(ROOT, file)}: wind ${Math.min(...w)}..${Math.max(...w)} dB, ink_brush x${count("ink_brush")} (${sheet.events.inks.length} ink starts), paper_fold x${count("paper_fold")}, whoosh x${count("whoosh_soft")}, beds ${sheet.events.moods.map((m) => m.mood).join(" -> ")}`);
  for (const i of issues) console.error(`[${i.code}]${i.frame != null ? ` f${i.frame}` : ""} ${i.msg}`);
  if (issues.length) { console.error(`[PAPER_TRAVEL_SOUND FAIL] ${issues.length} issue(s)`); process.exit(1); }
  console.log("[PAPER_TRAVEL_SOUND PASS] wind follows the height, a brush on every ink start, whoosh into the cloud cut");
  process.exit(0);
}

if (arg("--record")) {
  const slug = arg("--record"), to = arg("--to");
  const file = path.resolve(ROOT, arg("--state") ?? "config/paper_world_state.json");
  if (!to) { console.error("[PAPER_TRAVEL_RECORD] --to <pin> is required"); process.exit(2); }
  const ws = JSON.parse(fs.readFileSync(file, "utf8"));
  const next = mod.recordEpisode(ws, slug, to);
  fs.writeFileSync(file, JSON.stringify({ ...ws, ...next }, null, 2) + "\n");
  console.log(`[PAPER_TRAVEL RECORDED] ${slug}: last_pos [${next.last_pos}] (${next.last_region}), visited ${next.visited.join(", ")} -> ${path.relative(ROOT, file)}`);
  process.exit(0);
}

const fx = mod.runFixture();
if (has("--json")) console.log(JSON.stringify(fx.rows, null, 1));
else for (const r of fx.rows.filter((r) => r.probe)) console.log(`  ${String(r.probe).padEnd(18)} f${String(r.frame).padStart(4)} ${r.stage.padEnd(4)} alt ${r.alt01} plane_h ${r.plane_h} pitch ${r.pitch} dist ${r.dist}`);
if (mod.SPEED.low_p50 != null) console.log(`  low-flight camera speed p50 ${mod.SPEED.low_p50} %w/s, max ${mod.SPEED.low_max} %w/s (reference 18.7 %w/s; diagnostic, T2 video_bench decides)`);
if (mod.INK.total != null) console.log(`  ink-in: ${mod.INK.rising} of ${mod.INK.total} pieces fold up during the travel, ${mod.INK.standing} stand from the start (visited)`);
if (mod.TIER.timeline) {
  const tl = mod.TIER.timeline, th = mod.TIER.threads;
  console.log(`  tiers: ${tl.segments.map((s) => `${s.tier}(${s.kind} f${s.f0}-${s.f1 - 1})`).join(" -> ")}; transitions ${tl.transitions.map((t) => `${t.from}>${t.to} f${t.frame} ${t.kind}`).join(", ") || "none"}`);
  for (const s of th.segments) console.log(`    ${s.tier} ${s.kind.padEnd(8)} frames ${s.frames.join(",").padEnd(12)} stock ${Object.values(s.stock).join("/")} motif ${s.motifHits} palette ${s.palette ?? "-"} cast ${Object.keys(s.cast).join("+") || "-"} rider ${s.riderRatio?.toFixed(3) ?? "-"} landmarks ${s.landmarks.join("+") || "-"}`);
  console.log(`    key light (deg in frame): ${Object.entries(th.light).map(([f, a]) => `f${f} ${a === null ? "-" : Math.round(a)}`).join(", ")}`);
}
if (mod.SHOTS.expanded) {
  // phase 8: each shot's declared vs measured move, the board (one still per beat) and the dialogue cues
  const ex = mod.SHOTS.expanded, ms = mod.SHOTS.measures ?? [];
  for (const s of ex.shots) {
    const m = ms.find((x) => x.id === s.id);
    const mv = m ? `${m.move.axis ?? "none"} ${(m.move.share * 100).toFixed(0)}% ${m.move.pace.toFixed(1)}%w/s` : "-";
    const at = m?.at ? `at ${m.at.x.toFixed(2)},${m.at.y.toFixed(2)} h ${m.subjectH?.toFixed(2)}` : "";
    console.log(`  shot ${String(s.id).padEnd(3)} f${s.f0}-${s.f1 - 1} ${String(s.role ?? "").padEnd(7)} ${s.size} ${s.move}${s.anchor ? " " + s.anchor : ""}${s.transition ? " <" + s.transition : ""} | measured ${mv} ${at}`);
  }
  if (fx.plan?.hardCuts?.length) console.log(`  plain cuts (no wipe): ${fx.plan.hardCuts.map((c) => `f${Math.round(c * 30)}`).join(", ")}`);
  console.log(`  board: ${(mod.SHOTS.board ?? []).map((b) => `${b.beat}${b.role ? "/" + b.role : ""} f${b.frame}`).join(", ")}`);
  for (const c of ex.dialogue ?? []) console.log(`  line ${c.beat} ${c.who} f${c.f0}-${c.f1 - 1} ${c.emotion}->${c.expression ?? "?"} "${c.text}"`);
  const out = arg("--board");
  if (out) { fs.writeFileSync(out, JSON.stringify({ fps: ex.fps, board: mod.SHOTS.board, shots: ex.shots.map((s) => ({ id: s.id, beat: s.beat, f0: s.f0, f1: s.f1, size: s.size, move: s.move })), dialogue: ex.dialogue }, null, 1) + "\n"); console.log(`  board written to ${out}`); }
}
if (fx.plan) console.log(`  route ${fx.plan.routeLen.toFixed(1)} map units, reveals ${JSON.stringify(fx.plan.reveals.map((r) => [+r.u0.toFixed(2), +r.u1.toFixed(2)]))}, ${fx.plan.frames} frames, cut ${fx.plan.cutS} s`);
// the travel lab config must name the probe frames the plan resolves (stills land on the right frames)
const labFile = path.join(ROOT, "docs/style_lab/paperworld/travel/lab.json");
if (fx.plan && fs.existsSync(labFile)) {
  const want = mod.travelProbes(fx.plan), lab = JSON.parse(fs.readFileSync(labFile, "utf8")).probes;
  if (JSON.stringify(want) !== JSON.stringify(lab)) fx.issues.push({ code: "PAPER_PROBES_DRIFT", msg: `docs/style_lab/paperworld/travel/lab.json probes ${JSON.stringify(lab)} != plan ${JSON.stringify(want)} — FIX: copy the plan's probe frames into lab.json` });
}
// lab.json "quality_gate": true -> the composition / story probes + the engine lint are part of this gate (they run
// before any cloud job through check_and_render.py lab_static_gates; principle 6: nothing that fails them reaches T1)
if (fs.existsSync(labFile) && JSON.parse(fs.readFileSync(labFile, "utf8")).quality_gate) {
  const q = JSON.parse(fs.readFileSync(path.join(ROOT, "config/paper_quality.json"), "utf8"));
  const bench = JSON.parse(fs.readFileSync(path.join(ROOT, q.bench), "utf8"));
  for (const i of mod.runQuality(q.scene, q.story, bench).issues) fx.issues.push({ code: i.code, frame: i.frame, msg: `${i.msg} (findings ${i.finding.join(", ")})` });
  const { spawnSync } = await import("node:child_process");
  const lint = spawnSync(process.execPath, [path.join(ROOT, "scripts/qa_paper_lint.mjs"), "--all-phases"], { encoding: "utf8" });
  if (lint.status !== 0) {
    // one issue per lint line, so each keeps its own finding id (phase verdict below); a crash stays one blocking issue
    const lines = lint.stderr.split(/\r?\n/).filter((l) => /^\[[A-Z0-9_]+\] /.test(l) && !/^\[PAPER_LINT (FAIL|PASS)/.test(l));
    for (const l of lines) fx.issues.push({ code: l.match(/^\[([A-Z0-9_]+)\]/)[1], msg: `${l.replace(/^\[[A-Z0-9_]+\] /, "")} — FIX: node scripts/qa_paper_lint.mjs` });
    if (!lines.length) fx.issues.push({ code: "PAPER_LINT", msg: (lint.stderr.trim().split(/\r?\n/).pop() ?? "engine lint failed") + " — FIX: node scripts/qa_paper_lint.mjs" });
  }
}
// phase verdict (scripts/lib/paper_phase.mjs): only findings of the current or an earlier MASTER_PLAN phase block;
// later-phase ones print as TODO and may not grow past config/paper_gate_baseline.json. --all-phases = every issue blocks.
if (has("--all-phases")) {
  if (fx.issues.length) {
    for (const i of fx.issues) console.error(`[${i.code}]${i.frame != null ? ` f${i.frame}` : ""} ${i.msg}`);
    console.error(`[PAPER_TRAVEL FAIL] ${fx.issues.length} issue(s) (all phases)`);
    process.exit(1);
  }
} else {
  const { loadPhaseConfig, phaseVerdict, reportVerdict, writeBaseline } = await import("./lib/paper_phase.mjs");
  const pc = loadPhaseConfig(ROOT);
  const v = phaseVerdict(fx.issues, pc);
  if (has("--write-baseline")) console.log(`[PAPER_BASELINE WRITTEN] ${path.relative(ROOT, writeBaseline(v.counts, pc))}: ${JSON.stringify(v.counts)}`);
  const code = reportVerdict("PAPER_TRAVEL", has("--write-baseline") ? { ...v, blocking: v.blocking.filter((i) => i.code !== "PAPER_DEFERRED_GREW") } : v, pc);
  if (code || v.deferred.length) process.exit(code);
}
console.log("[PAPER_TRAVEL PASS] starts at the world state, every far move travels, ink before rise, smooth plane + camera, world on twos, plane 10-15 %, no void, cut hidden");
