#!/usr/bin/env node
/* global console, process */
/* eslint-disable @remotion/non-pure-animation -- node gate, 'transition' = shot transition data, bukan animasi CSS */
/**
 * qa_emotion_frame — gate emosi frame Ep5-10 (2026-12-12, Builder E).
 *
 * Akar (analisis-emosi-ep1-ep2 + visual-pacing.md): emosi flat bukan
 * kurang cut, tapi punchline jatuh di frame kosong (Ep2 "diukur. Adil."
 * di punggung kursi), insert kosong menimpa line emosi, dissolve hantu
 * di tengah kalimat, eyeline ke kamera bukan lawan, nol reaction hold.
 * Gate geometri/tekstur tidak akan menangkap kelas ini.
 *
 * Dua lapis, jujur soal batasnya:
 *  A. DATA RIIL (tanpa deklarasi): insert kosong (subject bukan aktor)
 *     menimpa line energi>=4, dissolve mulai di tengah kata / tengah
 *     line aktor-ke-aktor — dihitung dari SHOTS + voice/words.json +
 *     voice/lines.json episode sendiri.
 *  B. DEKLARASI konsisten-data: beat punchline/insult/reversal/desire/
 *     reaction/dilemma wajib dideklarasikan dan dicocokkan ke speaker,
 *     timing line, shot overlap, reaction hold riil. visible/
 *     expression/eyeline adalah deklarasi builder — gate memverifikasi
 *     konsistensinya, BUKAN piksel. Blind rater + tonton final tetap
 *     wajib; gate ini bukan bukti video bagus.
 *
 * Deklarasi WAJIB episode (story.ts, atau breakdown.ts), >=3 beat,
 * >=1 punchline/reversal:
 *   export const EMOTION_FRAME_DECLARATION = [{
 *     line: "L14", kind: "punchline", shotId: 20,
 *     speaker: "emak", victim: "hendra", prop: "buku_posyandu",
 *     visible: ["emak", "hendra", "buku_posyandu"],
 *     expression: "deadpan", eyelineTarget: "hendra",
 *     reactionHoldFrames: 24, silenceBeforeSec: 0.8,
 *   }];
 * prop:null hanya dengan propReason tertulis. eyelineTarget kamera/
 * penonton hanya kind:"dilemma". Senyum di line marah/sedih/panik =
 * FAIL. Mata tertutup hanya dengan expressionReason (beat disengaja).
 *
 * Token: [EMOTION_UNDECLARED] [EMOTION_PUNCHLINE_FRAME]
 *        [EMOTION_EMPTY_INSERT] [EMOTION_DISSOLVE_MIDLINE]
 *        [EMOTION_EYELINE] [EMOTION_EXPRESSION_MISMATCH]
 *        [EMOTION_REACTION_HOLD] [EMOTION_NO_SILENCE]
 * Blocking Ep5-10 + slug baru; report-only terdaftar sama dengan
 * qa_interior_roof (Season C + Ep1-4 terkirim, Ep2 tidak direvisi).
 *
 * Usage: node scripts/qa_emotion_frame.mjs <slug> [--report-only]
 *        node scripts/qa_emotion_frame.mjs --self-test
 * Exit 0 PASS, 1 FAIL, 3 SKIP hanya bila story/words/lines belum ada.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";
import { ROOF_REPORT_ONLY_SLUGS } from "./qa_interior_roof.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FPS = 30;
const KINDS = new Set(["punchline", "insult", "reversal", "desire", "reaction", "dilemma"]);
const SMILE = /(smile|senyum|cheerful|grin|tertawa|gembira)/i;
const NO_SMILE_EMOTION = /(angry|sad|cry|rueful|panic|authority|deadpan|whisper|tender|elder|hook)/i;
const EYES_CLOSED = /(eyes_closed|mata_tertutup|closed_eyes)/i;
const CAMERA_EYELINE = /^(camera|kamera|penonton|audience|lensa)$/i;

export function parseLineRef(ref) {
  if (Number.isInteger(ref) && ref >= 1) return ref - 1;
  const m = String(ref ?? "").match(/^L(\d+)$/i);
  return m ? Number(m[1]) - 1 : -1;
}

/**
 * Inti gate (murni). shots: SHOTS story; lines: voice/lines.json lines;
 * words: voice/words.json; declaration: EMOTION_FRAME_DECLARATION;
 * knownIds: id aktor/prop sah (speaker + breakdown props + subjects).
 */
export function checkEmotion({ shots = [], lines = [], words = [], declaration, knownIds = new Set() }) {
  const fails = [];
  const speakers = new Set(lines.map((l) => l.speaker));
  const isActor = (subject) => !!subject && [...speakers].some(
    (sp) => subject === sp || subject.startsWith(`${sp}_`));
  const lineSpan = (idx) => {
    const ws = words.filter((w) => w.line === idx);
    if (!ws.length) return null;
    return { startF: Math.min(...ws.map((w) => w.s)) * FPS, endF: Math.max(...ws.map((w) => w.e)) * FPS };
  };

  // --- B. deklarasi beat emosi -----------------------------------------
  const declaredShotLine = new Set();
  if (!Array.isArray(declaration) || declaration.length < 3) {
    fails.push(`[EMOTION_UNDECLARED] EMOTION_FRAME_DECLARATION ${Array.isArray(declaration) ? `hanya ${declaration.length} beat` : "tidak diekspor di story.ts/breakdown.ts"} — wajib >=3 beat punchline/insult/reversal/desire/reaction per episode (frame pembicara+korban+prop, eyeline, reaction hold)`);
  } else {
    if (!declaration.some((d) => d?.kind === "punchline" || d?.kind === "reversal"))
      fails.push("[EMOTION_UNDECLARED] deklarasi tanpa beat punchline/reversal — beat terpenting episode wajib dikunci framingnya");
    for (const d of declaration) {
      const li = parseLineRef(d?.line);
      const tag = `L${li + 1}/${d?.kind ?? "?"}`;
      if (li < 0 || li >= lines.length) { fails.push(`[EMOTION_UNDECLARED] ${tag}: line "${d?.line}" tidak ada di lines.json (${lines.length} line)`); continue; }
      if (!KINDS.has(d.kind)) { fails.push(`[EMOTION_UNDECLARED] ${tag}: kind "${d.kind}" tidak sah`); continue; }
      declaredShotLine.add(`${d.shotId}:${li}`);
      const line = lines[li];
      if (d.speaker !== line.speaker)
        fails.push(`[EMOTION_PUNCHLINE_FRAME] ${tag}: speaker deklarasi "${d.speaker}" != lines.json "${line.speaker}"`);
      const shot = shots.find((s) => s.id === d.shotId);
      const span = lineSpan(li);
      if (!shot) fails.push(`[EMOTION_PUNCHLINE_FRAME] ${tag}: shotId ${d.shotId} tidak ada di SHOTS`);
      else if (span && !(shot.b > span.startF && shot.a < span.endF))
        fails.push(`[EMOTION_PUNCHLINE_FRAME] ${tag}: shot ${d.shotId} f${shot.a}-${shot.b} tidak overlap timing line f${span.startF.toFixed(0)}-${span.endF.toFixed(0)} — punchline tidak di frame ini`);
      const visible = Array.isArray(d.visible) ? d.visible : [];
      const mustSee = [d.speaker, ...(d.victim ? [d.victim] : []), ...(d.prop ? [d.prop] : [])];
      for (const id of mustSee)
        if (!visible.includes(id))
          fails.push(`[EMOTION_PUNCHLINE_FRAME] ${tag}: "${id}" tidak di visible[] — pembicara+korban+prop wajib satu frame saat kata kunci`);
      for (const id of visible)
        if (knownIds.size && !knownIds.has(id) && !speakers.has(id))
          fails.push(`[EMOTION_PUNCHLINE_FRAME] ${tag}: visible "${id}" bukan id aktor/prop dikenal (speaker/breakdown/subject)`);
      if ((d.kind === "punchline" || d.kind === "insult") && !d.victim)
        fails.push(`[EMOTION_PUNCHLINE_FRAME] ${tag}: ${d.kind} wajib victim (korban gag/penghinaan terlihat bereaksi)`);
      if (!d.prop && !(d.propReason && String(d.propReason).trim().length >= 8))
        fails.push(`[EMOTION_PUNCHLINE_FRAME] ${tag}: prop kosong tanpa propReason tertulis`);
      if (!d.expression)
        fails.push(`[EMOTION_EXPRESSION_MISMATCH] ${tag}: expression label wajib`);
      else {
        if (SMILE.test(d.expression) && NO_SMILE_EMOTION.test(line.emotion ?? ""))
          fails.push(`[EMOTION_EXPRESSION_MISMATCH] ${tag}: ekspresi "${d.expression}" di line emotion "${line.emotion}" — senyum meniadakan kalimat (kelas Ep1/Ep2)`);
        if (EYES_CLOSED.test(d.expression) && !(d.expressionReason && String(d.expressionReason).trim().length >= 8))
          fails.push(`[EMOTION_EXPRESSION_MISMATCH] ${tag}: mata tertutup tanpa expressionReason (beat disengaja, mis. pura-pura tidur)`);
      }
      if (!d.eyelineTarget)
        fails.push(`[EMOTION_EYELINE] ${tag}: eyelineTarget wajib (ke lawan bicara, bukan kamera)`);
      else if (CAMERA_EYELINE.test(d.eyelineTarget) && d.kind !== "dilemma")
        fails.push(`[EMOTION_EYELINE] ${tag}: eyeline ke "${d.eyelineTarget}" hanya sah kind dilemma; penghinaan/punchline wajib mata ke lawan`);
      else if (!CAMERA_EYELINE.test(d.eyelineTarget) && visible.length && !visible.includes(d.eyelineTarget))
        fails.push(`[EMOTION_EYELINE] ${tag}: eyelineTarget "${d.eyelineTarget}" tidak di visible[] frame ini`);
      if (d.kind === "punchline" || d.kind === "reversal") {
        if (!(d.silenceBeforeSec >= 0.4))
          fails.push(`[EMOTION_NO_SILENCE] ${tag}: silenceBeforeSec ${d.silenceBeforeSec ?? "-"} < 0,4dtk — jeda sebelum kata kunci wajib (cue audio builder A)`);
        if (!(d.reactionHoldFrames >= 12))
          fails.push(`[EMOTION_REACTION_HOLD] ${tag}: reactionHoldFrames ${d.reactionHoldFrames ?? "-"} < 12f (0,4dtk)`);
        else if (shot && span) {
          const remaining = shot.b - span.endF;
          const next = shots.find((s) => s.a >= shot.b);
          const reactionNext = next && (next.subject === d.victim || next.subject === d.speaker)
            && (next.b - next.a) >= 12;
          if (remaining < 12 && !reactionNext)
            fails.push(`[EMOTION_REACTION_HOLD] ${tag}: line berakhir f${span.endF.toFixed(0)}, shot ${d.shotId} selesai f${shot.b} (sisa ${remaining.toFixed(0)}f) dan shot berikut bukan reaksi korban/pembicara >=12f — reaksi terbuang`);
        }
      }
    }
  }

  // --- A1. insert kosong menimpa line energi tinggi / beat deklarasi ---
  let insertsChecked = 0;
  for (const s of shots) {
    if (isActor(s.subject)) continue;
    insertsChecked++;
    const overlapped = [...new Set(words
      .filter((w) => w.e * FPS > s.a && w.s * FPS < s.b)
      .map((w) => w.line))];
    for (const li of overlapped) {
      const hi = (lines[li]?.energy ?? 0) >= 4;
      const declaredBeat = Array.isArray(declaration)
        && declaration.some((d) => parseLineRef(d?.line) === li);
      if (!hi && !declaredBeat) continue;
      const covered = Array.isArray(declaration) && declaration.some((d) =>
        d?.shotId === s.id && parseLineRef(d?.line) === li
        && Array.isArray(d.visible) && d.visible.includes(lines[li]?.speaker));
      if (!covered)
        fails.push(`[EMOTION_EMPTY_INSERT] shot ${s.id} (${s.subject}) f${s.a}-${s.b} menimpa L${li + 1} ${lines[li]?.speaker}/${lines[li]?.emotion}/e${lines[li]?.energy} tanpa wajah pembicara terdeklarasi — insert kosong mencuri beat emosi (kelas "Adil" di kursi kosong)`);
    }
  }

  // --- A2. dissolve hantu tengah kata / tengah line aktor-ke-aktor ----
  let dissolvesChecked = 0;
  for (let i = 1; i < shots.length; i++) {
    const s = shots[i];
    if (s.transition !== "dissolve") continue;
    dissolvesChecked++;
    const f = s.a;
    const inWord = words.find((w) => w.s * FPS < f - 2 && w.e * FPS > f + 2);
    const before = [...words].reverse().find((w) => w.e * FPS <= f + 1);
    const after = words.find((w) => w.s * FPS >= f - 1);
    const sameLine = before && after && before.line === after.line;
    const actorBoth = isActor(s.subject) && isActor(shots[i - 1].subject);
    if (inWord || (sameLine && actorBoth))
      fails.push(`[EMOTION_DISSOLVE_MIDLINE] shot ${s.id} dissolve mulai f${f} ${inWord ? `di tengah kata "${inWord.word}" L${inWord.line + 1}` : `di tengah L${after.line + 1} aktor-ke-aktor`} — wajah hantu menimpa kalimat; pakai cut di napas antar-line (set sama) / dissolve hanya pindah lokasi`);
  }

  return { fails, insertsChecked, dissolvesChecked, beats: Array.isArray(declaration) ? declaration.length : 0 };
}

export function checkEpisode(slug) {
  const dir = path.join(REPO_ROOT, "src/series", slug);
  const storyPath = path.join(dir, "story.ts");
  const wordsPath = path.join(dir, "voice/words.json");
  const linesPath = path.join(dir, "voice/lines.json");
  if (!fs.existsSync(storyPath) || !fs.existsSync(wordsPath) || !fs.existsSync(linesPath))
    return { slug, skip: "story.ts/voice words+lines belum lengkap", fails: [] };
  const story = loadTs(storyPath);
  let declaration = story.EMOTION_FRAME_DECLARATION;
  const knownIds = new Set((story.SHOTS ?? []).map((s) => s.subject).filter(Boolean));
  const breakdownPath = path.join(dir, "breakdown.ts");
  if (fs.existsSync(breakdownPath)) {
    const bd = loadTs(breakdownPath);
    declaration ??= bd.EMOTION_FRAME_DECLARATION;
    for (const loc of bd.LOCATIONS ?? [])
      for (const p of [...(loc.heroProps ?? []), ...(loc.ambientProps ?? [])]) knownIds.add(p.id);
  }
  const lines = JSON.parse(fs.readFileSync(linesPath, "utf8")).lines ?? [];
  const words = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
  for (const l of lines) knownIds.add(l.speaker);
  return { slug, ...checkEmotion({ shots: story.SHOTS ?? [], lines, words, declaration, knownIds }) };
}

// --- self-test -----------------------------------------------------------
export function runSelfTest() {
  const lines = [
    { speaker: "hendra", emotion: "angry", energy: 4 },
    { speaker: "emak", emotion: "deadpan", energy: 3 },
    { speaker: "laras", emotion: "rueful", energy: 3 },
    { speaker: "pak_rt", emotion: "authority", energy: 3 },
  ];
  const words = [
    { word: "Cap", s: 0, e: 0.5, line: 0 }, { word: "sini", s: 0.5, e: 1.0, line: 0 },
    { word: "Yang", s: 3.0, e: 3.4, line: 1 }, { word: "tidak", s: 3.4, e: 3.9, line: 1 },
    { word: "Mak", s: 6.0, e: 6.5, line: 2 }, { word: "saya", s: 6.5, e: 7.0, line: 2 },
    { word: "Tidak", s: 9.0, e: 9.5, line: 3 }, { word: "sah", s: 9.5, e: 10.0, line: 3 },
  ];
  const shotsOk = [
    { id: 1, a: 0, b: 60, subject: "hendra" },
    { id: 2, a: 60, b: 150, subject: "emak", transition: "cut" },
    { id: 3, a: 150, b: 240, subject: "laras", transition: "cut" },
    { id: 4, a: 240, b: 330, subject: "pak_rt", transition: "cut" },
  ];
  const declOk = [
    { line: "L1", kind: "insult", shotId: 1, speaker: "hendra", victim: "emak", prop: "surat_kuasa",
      visible: ["hendra", "emak", "surat_kuasa"], expression: "angry", eyelineTarget: "emak" },
    { line: "L2", kind: "punchline", shotId: 2, speaker: "emak", victim: "hendra", prop: "buku_posyandu",
      visible: ["emak", "hendra", "buku_posyandu"], expression: "deadpan", eyelineTarget: "hendra",
      reactionHoldFrames: 24, silenceBeforeSec: 0.8 },
    { line: "L4", kind: "reversal", shotId: 4, speaker: "pak_rt", victim: "hendra", prop: null,
      propReason: "putusan lisan, surat di meja luar frame dekat",
      visible: ["pak_rt", "hendra"], expression: "authority", eyelineTarget: "hendra",
      reactionHoldFrames: 20, silenceBeforeSec: 0.6 },
  ];
  const known = new Set(["hendra", "emak", "laras", "pak_rt", "surat_kuasa", "buku_posyandu", "kursi"]);
  const run = (over) => checkEmotion({ shots: shotsOk, lines, words, declaration: declOk, knownIds: known, ...over }).fails;
  const cases = [
    ["deklarasi benar + cut napas PASS", run({}).length === 0],
    ["tanpa deklarasi FAIL EMOTION_UNDECLARED",
      run({ declaration: undefined }).some((f) => f.includes("EMOTION_UNDECLARED"))],
    ["punchline korban tidak visible FAIL (kelas Adil di kursi)",
      run({ declaration: declOk.map((d, i) => i === 1 ? { ...d, visible: ["emak", "buku_posyandu"] } : d) })
        .some((f) => f.includes("EMOTION_PUNCHLINE_FRAME"))],
    ["insert kosong menimpa line e4 FAIL EMOTION_EMPTY_INSERT",
      run({ shots: [{ id: 99, a: 0, b: 30, subject: "kursi" }, ...shotsOk] })
        .some((f) => f.includes("EMOTION_EMPTY_INSERT"))],
    ["dissolve tengah kata FAIL EMOTION_DISSOLVE_MIDLINE",
      run({ shots: [shotsOk[0], { ...shotsOk[1], a: 95, transition: "dissolve" }, shotsOk[2], shotsOk[3]] })
        .some((f) => f.includes("EMOTION_DISSOLVE_MIDLINE"))],
    ["eyeline kamera di punchline FAIL EMOTION_EYELINE",
      run({ declaration: declOk.map((d, i) => i === 1 ? { ...d, eyelineTarget: "kamera" } : d) })
        .some((f) => f.includes("EMOTION_EYELINE"))],
    ["senyum di line deadpan FAIL EXPRESSION_MISMATCH",
      run({ declaration: declOk.map((d, i) => i === 1 ? { ...d, expression: "smile" } : d) })
        .some((f) => f.includes("EMOTION_EXPRESSION_MISMATCH"))],
    ["reaction hold deklarasi <12f FAIL",
      run({ declaration: declOk.map((d, i) => i === 1 ? { ...d, reactionHoldFrames: 4 } : d) })
        .some((f) => f.includes("EMOTION_REACTION_HOLD"))],
    ["tanpa silence sebelum punchline FAIL EMOTION_NO_SILENCE",
      run({ declaration: declOk.map((d, i) => i === 1 ? { ...d, silenceBeforeSec: 0 } : d) })
        .some((f) => f.includes("EMOTION_NO_SILENCE"))],
    ["speaker deklarasi beda lines.json FAIL",
      run({ declaration: declOk.map((d, i) => i === 1 ? { ...d, speaker: "laras" } : d) })
        .some((f) => f.includes("EMOTION_PUNCHLINE_FRAME"))],
    ["shot tidak overlap timing line FAIL",
      run({ declaration: declOk.map((d, i) => i === 1 ? { ...d, shotId: 4 } : d) })
        .some((f) => f.includes("tidak overlap"))],
  ];
  let bad = 0;
  for (const [name, ok] of cases) { console.log(`${ok ? "PASS" : "FAIL"} ${name}`); if (!ok) bad++; }
  console.log(`[EMOTION SELF-TEST] ${cases.length - bad}/${cases.length} benar`);
  return bad ? 1 : 0;
}

export async function runCli(argv = process.argv.slice(2)) {
  if (argv.includes("--self-test")) return runSelfTest();
  const slug = argv.find((a) => !a.startsWith("--"));
  if (!slug) { console.error("Usage: node scripts/qa_emotion_frame.mjs <slug> [--report-only] | --self-test"); return 2; }
  const res = checkEpisode(slug);
  if (res.skip) { console.log(`[EMOTION SKIP] ${slug}: ${res.skip} — 0 beat diperiksa, bukan PASS`); return 3; }
  for (const f of res.fails) console.log(`FAIL ${f}`);
  const reg = ROOF_REPORT_ONLY_SLUGS.get(slug);
  console.log(`[EMOTION] ${slug}: ${res.beats} beat terdeklarasi, ${res.insertsChecked} insert + ${res.dissolvesChecked} dissolve dicek data riil, ${res.fails.length} pelanggaran`
    + (reg ? ` [REPORT-ONLY-REGISTERED: ${reg}]` : " [blocking]"));
  if (res.fails.length && argv.includes("--report-only")) {
    console.log(`[REPORT-ONLY] ${slug}: raw FAIL dicatat, tidak memblokir (bukan PASS)`);
    return 0;
  }
  return res.fails.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runCli().then((code) => process.exit(code));
}
