#!/usr/bin/env node
/* global console, process */
// qa_audio_cues.mjs — [AUDIO_CUES] fail-closed gate for the 4-layer sound
// design (voice + per-set ambience + synced foley + scored music).
//
// Born 2026-12-12 from the Rumah Emak Ep1/Ep2 emotion analysis: both episodes
// shipped investigative_pulse template music (seed 42 for every episode),
// ONE sting, ambience buried at ~-49 dBFS, zero foley, zero silence — and no
// gate noticed. This gate reads audio/audio_plan.json (+ voice/words.json)
// and fails closed on that exact defect class:
//
//   [AUDIO_GENRE]    Ep5-10 Rumah Emak: genre must be warm_acoustic or
//                    village_folk_comedy; investigative_pulse is banned.
//   [AUDIO_SEED]     plan.seed declared; music.seed (if present) must match;
//                    Ep5-10 seed must be 1205..1210 (mixer reads top-level).
//   [AUDIO_FOLEY]    foley events 8-14 (Ep5-10), <6 FAIL anywhere, each with
//                    t + note (the visual contact it syncs to) + file|kind.
//   [AUDIO_AMBIENCE] >=1 ambience layer with set + space + target_rms_dbfs
//                    in -38..-34 (audible RMS promise, not peak gain).
//   [AUDIO_SILENCE]  1-2 declared silences of 0.6-1.2 s before the line that
//                    must land (music steps aside fully in the mixer).
//   [AUDIO_STING]    sting <=1/episode, at the keyword (at:{line,word}
//                    verified against words.json when declared).
//   [AUDIO_MOTIF]    motif_kardus exactly 1x, notes = episode number
//                    (countdown heard, never explained); motif_emak <=1x,
//                    notes <=3.
//   [AUDIO_SPACE]    voice_space interior|exterior declared (Ep5-10);
//                    interior ambience space must agree.
//   [AUDIO_COVERAGE] dialog coverage >88% = WARN (voice_gaps can fix it;
//                    take-1 voice is never retaken for this alone).
//
// Usage:
//   node scripts/qa_audio_cues.mjs --self-test
//   node scripts/qa_audio_cues.mjs <slug> [--json]
// Exit 0 PASS, 1 FAIL, 2 usage/missing plan (fail-closed, never SKIP-pass).
import fs from "node:fs";
import path from "node:path";

export const RUMAH_EMAK_EP5_10 = {
  "cap-jempol-yang-ditolak": { ep: 5, seed: 1205, space: "interior" },
  "listrik-ruang-jahit-mati": { ep: 6, seed: 1206, space: "interior" },
  "orang-asing-di-dapur-emak": { ep: 7, seed: 1207, space: "interior" },
  "voting-di-balai-warga": { ep: 8, seed: 1208, space: "interior" },
  "mesin-jahitku-bukan-warisan": { ep: 9, seed: 1209, space: "exterior" },
  "jangan-jual-rumah-ibumu": { ep: 10, seed: 1210, space: "exterior" },
};
export const WARM_GENRES = new Set(["warm_acoustic", "village_folk_comedy"]);
export const SYNTH_KINDS = new Set([
  "whoosh", "splash", "water_pour", "motorbike", "brake", "click", "rooster",
  "rooster_fals", "megaphone", "alarm", "kettle", "kentongan", "crickets",
  "birds", "bubbles", "hammer", "step", "thud", "pop", "sparkle",
  "tape_rip", "lakban", "paper_rustle", "paper", "cardboard_thud", "cardboard",
  "chair_scrape", "chair", "glass_clink", "glass", "drip", "rain_drip",
  "sewing_machine", "sewing", "tape_measure", "metiran", "book_page", "page",
  "fabric", "tikar", "metal_lid", "rantang", "switch_click", "switch",
  "motif_emak", "motif_kardus", "motif",
]);

function roleOf(ev) {
  if (ev.role) return String(ev.role);
  if (ev.loop || ev.kind === "ambience") return "ambience";
  if (ev.kind === "sting") return "sting";
  if (String(ev.kind || "").startsWith("motif")) return "motif";
  return "foley";
}

export function checkPlan(slug, plan, words = [], fileExists = () => true) {
  const violations = [];
  const warnings = [];
  const meta = RUMAH_EMAK_EP5_10[slug] || null;
  const strict = Boolean(meta);
  const fail = (token, msg) => violations.push(`[${token}] ${msg}`);
  const warn = (token, msg) => warnings.push(`[${token}] ${msg}`);

  if (!plan || typeof plan !== "object") {
    return { violations: ["[AUDIO_PLAN] audio_plan.json missing/unparseable"], warnings, stats: {} };
  }
  const dur = Number(plan.duration);
  if (!Number.isFinite(dur) || dur <= 0) fail("AUDIO_PLAN", "duration missing/invalid");
  const music = plan.music || {};
  const sfx = Array.isArray(plan.sfx) ? plan.sfx : [];
  const byRole = { ambience: [], foley: [], sting: [], motif: [] };
  for (const ev of sfx) {
    const role = roleOf(ev);
    (byRole[role] || byRole.foley).push(ev);
  }

  // Genre + seed
  if (strict && !WARM_GENRES.has(music.genre)) {
    fail("AUDIO_GENRE", `${slug}: genre "${music.genre}" — Ep5-10 must be warm_acoustic|village_folk_comedy (investigative_pulse banned)`);
  }
  if (plan.seed == null) {
    fail("AUDIO_SEED", "plan.seed missing — mixer would fall back to seed 42 for every episode");
  } else if (strict && Number(plan.seed) !== meta.seed) {
    fail("AUDIO_SEED", `${slug}: seed ${plan.seed} != episode seed ${meta.seed}`);
  }
  if (music.seed != null && Number(music.seed) !== Number(plan.seed)) {
    fail("AUDIO_SEED", `music.seed ${music.seed} != plan.seed ${plan.seed} (mixer reads music.seed first)`);
  }
  const sections = Array.isArray(music.sections) ? music.sections : [];
  if (strict && sections.length < 3) fail("AUDIO_MUSIC", "music.sections <3 — score must follow beats, not one wallpaper loop");

  // Foley: the headline defect (Ep1/Ep2 shipped exactly 1 non-ambience event)
  const foley = byRole.foley;
  if (foley.length < 6) {
    fail("AUDIO_FOLEY", `only ${foley.length} foley event(s) — actions are mute (<6 FAIL; target 8-14 synced contact sounds)`);
  } else if (strict && foley.length < 8) {
    fail("AUDIO_FOLEY", `${foley.length} foley events — Ep5-10 cue sheet requires 8-14`);
  } else if (foley.length > 14) {
    warn("AUDIO_FOLEY", `${foley.length} foley events >14 — check it is not noise soup`);
  }
  for (const ev of [...foley, ...byRole.sting, ...byRole.motif]) {
    const t = Number(ev.t);
    if (!Number.isFinite(t) || t < 0 || (dur && t > dur)) {
      fail("AUDIO_CUE_TIME", `${ev.kind || ev.file || "?"} t=${ev.t} outside [0, ${dur}]`);
    }
    if (!ev.note || String(ev.note).trim().length < 8) {
      fail("AUDIO_CUE_NOTE", `cue t=${ev.t} kind=${ev.kind || "-"} has no note naming the visual contact it syncs to`);
    }
    if (ev.file) {
      if (!fileExists(ev.file)) fail("AUDIO_CUE_FILE", `file not found: ${ev.file}`);
    } else if (!SYNTH_KINDS.has(ev.kind)) {
      fail("AUDIO_CUE_KIND", `unknown synth kind "${ev.kind}" (no file) — mixer would substitute a whoosh`);
    }
    const g = Number(ev.gain_db ?? -14);
    if (g > 0 || g < -34) warn("AUDIO_CUE_GAIN", `cue t=${ev.t} gain_db=${g} outside sane -34..0`);
  }

  // Ambience: declared per set, audible RMS, space agrees with voice_space
  if (byRole.ambience.length === 0) {
    fail("AUDIO_AMBIENCE", "no ambience layer declared — characters act in a vacuum");
  }
  for (const ev of byRole.ambience) {
    if (strict) {
      if (!ev.set) fail("AUDIO_AMBIENCE", "ambience has no set name (per-set ambience must be declared)");
      if (!ev.space) fail("AUDIO_AMBIENCE", `ambience set=${ev.set || "?"} has no space interior|exterior`);
      const rms = Number(ev.target_rms_dbfs);
      if (!Number.isFinite(rms) || rms < -38 || rms > -34) {
        fail("AUDIO_AMBIENCE", `ambience set=${ev.set || "?"} target_rms_dbfs=${ev.target_rms_dbfs} — must be -38..-34 (legacy peak gain_db buried it at ~-49 dBFS)`);
      }
    }
    if (ev.file && !fileExists(ev.file)) fail("AUDIO_CUE_FILE", `ambience file not found: ${ev.file}`);
  }
  if (strict) {
    if (plan.voice_space !== meta.space) {
      fail("AUDIO_SPACE", `voice_space "${plan.voice_space}" != "${meta.space}" for ${slug} (interior=indoor_reverb, exterior=dry)`);
    }
    for (const ev of byRole.ambience) {
      if (ev.space && ev.space !== meta.space && ev.space !== "exterior_far") {
        warn("AUDIO_SPACE", `ambience space ${ev.space} vs voice_space ${meta.space} — layered exterior-through-window must be intentional`);
      }
    }
  }

  // Silence before the line that must land
  const silences = Array.isArray(plan.silences) ? plan.silences : [];
  const hasDrop = sections.some((sc) => sc.energy === "drop");
  if (silences.length === 0 && !hasDrop) {
    fail("AUDIO_SILENCE", "no declared silence/drop — music never steps aside for the reversal line");
  }
  if (silences.length > 2) fail("AUDIO_SILENCE", `${silences.length} silences >2 — hush is an accent, not a habit`);
  for (const sil of silences) {
    const len = Number(sil.end) - Number(sil.start);
    if (!(len >= 0.6 && len <= 1.2)) {
      fail("AUDIO_SILENCE", `silence ${sil.start}..${sil.end} = ${len.toFixed(2)}s outside 0.6-1.2s`);
    }
    if (!sil.before && !sil.reason) fail("AUDIO_SILENCE", `silence at ${sil.start} declares no before/reason`);
  }

  // Sting economy + keyword sync
  const accents = [...byRole.sting];
  if (accents.length > 1) {
    fail("AUDIO_STING", `${accents.length} stings — max 1/episode, exactly at the keyword`);
  }
  for (const ev of [...accents, ...byRole.motif]) {
    if (ev.at && words.length) {
      const hit = words.find(
        (w) => w.line === ev.at.line && String(w.word).toLowerCase().replace(/[.,!?"]/g, "") ===
          String(ev.at.word || "").toLowerCase().replace(/[.,!?"]/g, ""),
      );
      if (!hit) {
        fail("AUDIO_STING_SYNC", `at line=${ev.at.line} word="${ev.at.word}" not found in words.json`);
      } else if (Math.abs(Number(ev.t) - Number(hit.s)) > 0.2) {
        fail("AUDIO_STING_SYNC", `cue t=${ev.t} vs keyword "${ev.at.word}" at ${hit.s}s — sting must land ON the word (Ep1 fired 0.46s early)`);
      }
    }
  }

  // Motifs (Ep5-10): kardus countdown + Emak 3 notes
  if (strict) {
    const kardus = sfx.filter((ev) => ev.kind === "motif_kardus");
    const emak = sfx.filter((ev) => ev.kind === "motif_emak");
    if (kardus.length !== 1) {
      fail("AUDIO_MOTIF", `motif_kardus x${kardus.length} — exactly 1 (lakban penutup, motif bertambah tiap episode)`);
    } else if (Number(kardus[0].notes) !== meta.ep) {
      fail("AUDIO_MOTIF", `motif_kardus notes=${kardus[0].notes} != episode number ${meta.ep}`);
    }
    if (emak.length > 1) fail("AUDIO_MOTIF", `motif_emak x${emak.length} >1`);
    for (const ev of emak) {
      if (!(Number(ev.notes) >= 1 && Number(ev.notes) <= 3)) {
        fail("AUDIO_MOTIF", `motif_emak notes=${ev.notes} outside 1-3 (3-note leitmotif; 1-2 = unfinished)`);
      }
    }
  }

  if (strict && plan.dynamics !== "film") {
    warn("AUDIO_DYNAMICS", 'plan.dynamics != "film" — LRA target 6-9 needs slow dynamics expansion (uji Ep5: tanpa 4,69 -> film 6,47)');
  }

  // Dialog coverage (WARN: fixable via voice_gaps, never a retake reason)
  let coverage = null;
  if (words.length && dur > 0) {
    const spans = [];
    for (const w of words) {
      if (spans.length && w.s - spans[spans.length - 1][1] < 0.28) {
        spans[spans.length - 1][1] = Math.max(spans[spans.length - 1][1], w.e);
      } else spans.push([w.s, w.e]);
    }
    coverage = spans.reduce((a, [s0, e0]) => a + (e0 - s0), 0) / dur;
    if (coverage > 0.88) {
      warn("AUDIO_COVERAGE", `dialog coverage ${(coverage * 100).toFixed(1)}% >88% — add voice_gaps/silences (Ep1-2: 93-95%, no breath)`);
    }
  }

  return {
    violations, warnings,
    stats: {
      genre: music.genre || null, seed: plan.seed ?? null,
      foley: foley.length, ambience: byRole.ambience.length,
      sting: accents.length, motif: byRole.motif.length,
      silences: silences.length,
      coverage: coverage == null ? null : Number(coverage.toFixed(3)),
    },
  };
}

function goodPlan() {
  const foley = Array.from({ length: 10 }, (_, i) => ({
    t: 2 + i * 6, role: "foley", kind: "paper_rustle", gain_db: -16,
    note: `kontak visual nomor ${i + 1} sinkron frame`,
  }));
  return {
    duration: 77.53, seed: 1205, voice_space: "interior",
    music: {
      genre: "warm_acoustic", bpm: 84, duck_db: -4, target_lufs: -21.5,
      sections: [
        { start: 0, end: 5, energy: "hook" }, { start: 5, end: 40, energy: "groove" },
        { start: 40, end: 60, energy: "peak" }, { start: 60, end: 77.53, energy: "payoff" },
      ],
    },
    silences: [{ start: 36.9, end: 37.7, before: { line: 9, word: "tidak" }, reason: "hening reversal" }],
    sfx: [
      { t: 0, role: "ambience", set: "posyandu_pagi", space: "interior", loop: true, dur: 77.53, file: "public/sfx/ambience/amb_birds_morning.ogg", target_rms_dbfs: -36, note: "posyandu pagi" },
      ...foley,
      { t: 37.96, role: "sting", kind: "motif_emak", notes: 3, gain_db: -15, at: { line: 9, word: "tidak" }, note: "motif Emak tepat kata kunci" },
      { t: 74, role: "motif", kind: "motif_kardus", notes: 5, gain_db: -14, note: "lakban kardus kelima penutup" },
    ],
  };
}

function selfTest() {
  const words = [{ word: "tidak", s: 37.96, e: 38.3, line: 9 }, { word: "halo", s: 1, e: 4, line: 0 }];
  const exists = () => true;
  const cases = [];
  const run = (name, slug, plan, expectFail, token) => {
    const r = checkPlan(slug, plan, words, exists);
    const failed = r.violations.length > 0;
    const tokenOk = !token || r.violations.some((v) => v.includes(token));
    cases.push({ name, ok: failed === expectFail && tokenOk, violations: r.violations });
  };
  run("good Ep5 plan PASS", "cap-jempol-yang-ditolak", goodPlan(), false);
  // Replay of the delivered Ep1 defect class: investigative + 2 events.
  run("replay Ep1 template FAIL", "kardus-pertama-di-teras", {
    duration: 74.07, seed: 1201,
    music: { genre: "investigative_pulse", bpm: 92, duck_db: -6, sections: [{ start: 0, end: 74, energy: "groove" }] },
    sfx: [
      { t: 0, kind: "ambience", loop: true, dur: 74.07, file: "public/sfx/ambience/amb_kampung_day.ogg", gain_db: -21, note: "ambience kampung" },
      { t: 67.4, kind: "sting", file: "public/sfx/nusantara/sting_kenong.ogg", gain_db: -14, note: "sting reversal Emak" },
    ],
  }, true, "AUDIO_FOLEY");
  const p1 = goodPlan(); p1.music.genre = "investigative_pulse";
  run("investigative Ep5 FAIL", "cap-jempol-yang-ditolak", p1, true, "AUDIO_GENRE");
  const p2 = goodPlan(); p2.seed = 42;
  run("seed 42 FAIL", "cap-jempol-yang-ditolak", p2, true, "AUDIO_SEED");
  const p3 = goodPlan(); p3.sfx = p3.sfx.filter((e) => e.role !== "foley").concat(p3.sfx.filter((e) => e.role === "foley").slice(0, 5));
  run("foley 5 FAIL", "cap-jempol-yang-ditolak", p3, true, "AUDIO_FOLEY");
  const p4 = goodPlan(); delete p4.sfx[0].target_rms_dbfs; p4.sfx[0].gain_db = -21;
  run("ambience peak-gain FAIL", "cap-jempol-yang-ditolak", p4, true, "AUDIO_AMBIENCE");
  const p5 = goodPlan(); p5.silences = [];
  run("no silence FAIL", "cap-jempol-yang-ditolak", p5, true, "AUDIO_SILENCE");
  const p6 = goodPlan(); p6.silences = [{ start: 10, end: 10.3, reason: "terlalu pendek" }];
  run("silence 0.3s FAIL", "cap-jempol-yang-ditolak", p6, true, "AUDIO_SILENCE");
  const p7 = goodPlan(); p7.sfx.push({ t: 50, role: "sting", kind: "pop", gain_db: -14, note: "sting kedua dilarang" });
  run("sting x2 FAIL", "cap-jempol-yang-ditolak", p7, true, "AUDIO_STING");
  const p8 = goodPlan(); p8.sfx.find((e) => e.kind === "motif_kardus").notes = 4;
  run("kardus notes != ep FAIL", "cap-jempol-yang-ditolak", p8, true, "AUDIO_MOTIF");
  const p9 = goodPlan(); p9.sfx.find((e) => e.kind === "motif_emak").t = 37.5;
  run("sting 0.46s early FAIL", "cap-jempol-yang-ditolak", p9, true, "AUDIO_STING_SYNC");
  const p10 = goodPlan(); p10.voice_space = "exterior";
  run("voice_space salah FAIL", "cap-jempol-yang-ditolak", p10, true, "AUDIO_SPACE");
  const bad = cases.filter((c) => !c.ok);
  for (const c of cases) console.log(`${c.ok ? "PASS" : "FAIL"} self-test: ${c.name}${c.ok ? "" : " -> " + c.violations.join("; ")}`);
  console.log(`[AUDIO_CUES] self-test ${cases.length - bad.length}/${cases.length}`);
  return bad.length ? 1 : 0;
}

export function runCli(argv) {
  if (argv.includes("--self-test")) return selfTest();
  const slug = argv.find((a) => !a.startsWith("--"));
  if (!slug) {
    console.error("usage: node scripts/qa_audio_cues.mjs <slug> | --self-test");
    return 2;
  }
  const planPath = path.join("src", "series", slug, "audio", "audio_plan.json");
  const wordsPath = path.join("src", "series", slug, "voice", "words.json");
  if (!fs.existsSync(planPath)) {
    console.error(`[AUDIO_PLAN] ${planPath} missing — failing closed, not skipping`);
    return 1;
  }
  let plan; let words = [];
  try {
    plan = JSON.parse(fs.readFileSync(planPath, "utf8").replace(/^\uFEFF/, ""));
    if (fs.existsSync(wordsPath)) words = JSON.parse(fs.readFileSync(wordsPath, "utf8").replace(/^\uFEFF/, ""));
  } catch (e) {
    console.error(`[AUDIO_PLAN] unparseable: ${e.message}`);
    return 1;
  }
  const r = checkPlan(slug, plan, words, (f) => fs.existsSync(f));
  for (const w of r.warnings) console.log(`WARN ${w}`);
  for (const v of r.violations) console.error(`FAIL ${v}`);
  console.log(`[AUDIO_CUES] ${slug}: genre=${r.stats.genre} seed=${r.stats.seed} foley=${r.stats.foley} ambience=${r.stats.ambience} sting=${r.stats.sting} motif=${r.stats.motif} silences=${r.stats.silences} coverage=${r.stats.coverage == null ? "?" : (r.stats.coverage * 100).toFixed(1) + "%"} -> ${r.violations.length ? "FAIL" : "PASS"}`);
  return r.violations.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  process.exit(runCli(process.argv.slice(2)));
}
