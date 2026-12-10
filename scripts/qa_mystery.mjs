#!/usr/bin/env node
/**
 * Mystery gates — diagnosis ep 5 `rombongan-gelap-subuh`
 * (`~/workspace/viral-kampung/diagnosis-ep5-misteri.md` §6.4) + riset
 * deteksi-statis (`~/workspace/research_notes/static-bug-detection-20261210/report.md`
 * §3 kasus #8, §6.4).
 *
 * Ep 5 asli skor beat sheet 0/6: misteri TIDAK PERNAH PUNYA GAMBAR.
 * Tiga gate ini menangkap tiga kegagalan paling murah dideteksi statis:
 *
 *   [NARRATED_NOT_SHOWN]  klaim faktual narasi (posisi, pemilik, suara,
 *     cahaya) harus punya padanan di audio/visual. Versi kamus: sebuah
 *     entitas SUARA yang diklaim di line yang diucapkan harus benar-benar
 *     terdengar — speaker yang diklaim harus punya kata di voice/words.json.
 *     Kasus: ep 5 L10 mengklaim "satu suara dewasa yang dalam, memimpin
 *     hafalan" padahal speaker `pak_ustadz` punya 0 kata.
 *   [NO_NEW_FACT_CTA]     tidak ada prop/karakter/fakta yang DEBUT di
 *     jendela CTA (shot yang tumpang-tindih dengan line terakhir).
 *     Dicek untuk SEMUA prop kamus (bukan hanya yang disebut di line
 *     terakhir — gambar yang memperkenalkan prop baru di frame freeze
 *     juga fakta baru, walau tak disebut). Debut = shot pertama di mana
 *     prop menjadi `subject` SHOTS (proxy; lihat catatan proxy di bawah).
 *     Kasus: ep 5 tasbih debut di S14 (f1410) di dalam span L12
 *     (46,99–54,47 dtk) — pertama kali penonton melihat tasbih adalah
 *     di kalimat terakhir yang menanyakannya. v2: tasbih debut S15
 *     (plant) + S30 (remind), jauh sebelum CTA S37–S38 — PASS.
 *   [DALIL_NOT_CLUE2]    shot dalil (cutaway) tidak boleh berada di
 *     jendela 33–60% durasi (posisi komplikasi / Clue 2).
 *     Kasus: ep 5 cutaway S6/S7 mulai f647 dari TOTAL 1634 = 39,6%.
 *
 * KAMUS, BUKAN NLP — sengaja. NLP bebas sangat rapuh di sini (sinonim
 * "petasan" vs `kembang_api_kecil`; "musala" vs "mushola"; metafora &
 * negasi — "hantu" adalah tebakan SALAH, gate naif akan menuntut hantu
 * tampil; "kotak loteng" sengaja tidak boleh terlihat isinya). Gate ini
 * hanya memeriksa entitas yang DIDEKLARASIKAN di MYSTERY_ENTITIES di bawah
 * (string matching murni, tanpa model ML). Skema P2 memindahkan kamus ini
 * ke `NARRATED_ENTITIES` di `breakdown.ts` — sampai itu ada, kamus
 * hardcode ini adalah data uji untuk ep 5 + v2.
 *
 * PROXY YANG DIPAKAI (jujur dicatat, bukan disembunyikan):
 * - "Prop muncul" = prop menjadi `subject` sebuah shot di SHOTS.
 *   Ini proxy: prop bisa tampil sebagai latar tanpa jadi subject, dan
 *   `breakdown.ts` heroProps belum membawa jendela shot (skema `shots:`
 *   adalah P2). Untuk entitas kamus (tasbih + sandal) proxy ini tepat:
 *   keduanya memang selalu jadi subject saat pertama tampil. Bila P2
 *   mendarat, ganti sumber debut dengan `shots:` deklaratif.
 * - "Suara terdengar" = speaker punya >= 1 kata di words.json (cek
 *   global, bukan per-shot). Yang dicek: klaim suara tanpa suara sama
 *   sekali — kelas termurah dan paling memalukan (ep 5).
 *
 * Usage:
 *   node scripts/qa_mystery.mjs <episode-dir>
 *   node scripts/qa_mystery.mjs --all
 *   node scripts/qa_mystery.mjs --self-test
 * Exit codes: 0 = PASS, 1 = FAIL, 2 = usage / bad input.
 *
 * Input: <episode-dir>/story.ts (SHOTS + TOTAL, via loadTs; fallback
 * regex bila load gagal) + <episode-dir>/voice/words.json (kata + speaker
 * + timing riil). Tidak membaca piksel, tidak merender.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadTs } from "./lib/load_ts.mjs";

const FPS = 30;
// Jendela Clue 2 (posisi komplikasi) — diagnosis §6.4.
const CLUE2_WINDOW = [33, 60]; // persen durasi

// ── Kamus alias deklaratif (data uji ep 5 + v2; P2 pindah ke breakdown.ts) ──
const MYSTERY_ENTITIES = [
  {
    id: "pak_ustadz_voice",
    kind: "voice",
    speaker: "pak_ustadz",
    // Klaim "suara dewasa yang dalam, memimpin hafalan" (ep 5 L10).
    aliases: ["pak ustadz", "ustadz", "suara dewasa", "suara yang dalam", "suara dalam", "hafalan", "menghafal"],
  },
  {
    id: "tasbih_tua",
    kind: "prop",
    subject: "tasbih_tua",
    aliases: ["tasbih"],
  },
  {
    id: "sandal_kecil",
    kind: "prop",
    subject: "sandal_kecil",
    aliases: ["sandal kecil", "sandal jepit"],
  },
  {
    id: "sandal_besar",
    kind: "prop",
    subject: "sandal_besar",
    aliases: ["sandal besar"],
  },
];

// ── Helpers ────────────────────────────────────────────────────────────────

function norm(text) {
  return String(text ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function lineTexts(words) {
  const byLine = new Map();
  for (const w of words) {
    const line = w.line ?? 0;
    if (!byLine.has(line)) byLine.set(line, { words: [], s: Infinity, e: -Infinity });
    const entry = byLine.get(line);
    entry.words.push(w.word ?? "");
    if (typeof w.s === "number") entry.s = Math.min(entry.s, w.s);
    if (typeof w.e === "number") entry.e = Math.max(entry.e, w.e);
  }
  for (const entry of byLine.values()) entry.text = norm(entry.words.join(" "));
  return byLine;
}

function speakerCounts(words) {
  const counts = new Map();
  for (const w of words) {
    const sp = w.speaker ?? "unknown";
    counts.set(sp, (counts.get(sp) ?? 0) + 1);
  }
  return counts;
}

function shotsOverlapping(shots, startFrame, endFrame) {
  return shots.filter((s) => s.a < endFrame && s.b > startFrame);
}

function firstSubjectShot(shots, subject) {
  const hit = shots.filter((s) => s.subject === subject);
  if (!hit.length) return null;
  return hit.reduce((a, b) => (a.a < b.a ? a : b));
}

// ── Checks (pure: { shots, total, words } -> results) ─────────────────────

function checkNarratedNotShown({ words }) {
  const results = [];
  const lines = lineTexts(words);
  const counts = speakerCounts(words);
  for (const ent of MYSTERY_ENTITIES.filter((e) => e.kind === "voice")) {
    const claimLines = [];
    for (const [lineIdx, entry] of lines) {
      if (ent.aliases.some((a) => entry.text.includes(norm(a)))) claimLines.push(lineIdx);
    }
    if (!claimLines.length) {
      results.push({ code: "NARRATED_NOT_SHOWN", entity: ent.id, status: "SKIP", detail: `tidak ada line yang mengklaim ${ent.id}` });
      continue;
    }
    const heard = counts.get(ent.speaker) ?? 0;
    if (heard === 0) {
      results.push({
        code: "NARRATED_NOT_SHOWN",
        entity: ent.id,
        status: "FAIL",
        detail: `line L${claimLines.map((l) => l + 1).join(",L")} mengklaim "${ent.aliases.join('" / "')}" tapi speaker ${ent.speaker} punya 0 kata di words.json`,
      });
    } else {
      results.push({
        code: "NARRATED_NOT_SHOWN",
        entity: ent.id,
        status: "PASS",
        detail: `klaim di L${claimLines.map((l) => l + 1).join(",L")}; speaker ${ent.speaker} punya ${heard} kata`,
      });
    }
  }
  return results;
}

function checkNoNewFactCta({ shots, words }) {
  const results = [];
  const lines = lineTexts(words);
  const lastLineIdx = Math.max(...lines.keys());
  const last = lines.get(lastLineIdx);
  const ctaStart = Math.floor(last.s * FPS);
  const ctaEnd = Math.ceil(last.e * FPS);
  const ctaShots = shotsOverlapping(shots, ctaStart, ctaEnd);
  const ctaIds = ctaShots.map((s) => s.id);
  for (const ent of MYSTERY_ENTITIES.filter((e) => e.kind === "prop")) {
    const namedInCta = ent.aliases.some((a) => last.text.includes(norm(a)));
    const debut = firstSubjectShot(shots, ent.subject);
    if (!debut) {
      results.push({
        code: "NO_NEW_FACT_CTA",
        entity: ent.id,
        status: "SKIP",
        detail: `tidak pernah jadi subject shot mana pun — debut tidak dapat ditentukan dari SHOTS (butuh skema shots: P2)${namedInCta ? `; disebut di line terakhir (L${lastLineIdx + 1})` : ""}`,
      });
      continue;
    }
    if (ctaIds.includes(debut.id)) {
      results.push({
        code: "NO_NEW_FACT_CTA",
        entity: ent.id,
        status: "FAIL",
        detail: `debut sebagai subject di S${debut.id} (f${debut.a}–${debut.b}) — di dalam jendela CTA (f${ctaStart}–${ctaEnd}, shot S${ctaIds.join(",S")})${namedInCta ? " dan disebut di line terakhir" : ""}`,
      });
    } else {
      results.push({
        code: "NO_NEW_FACT_CTA",
        entity: ent.id,
        status: "PASS",
        detail: `debut subject S${debut.id} (f${debut.a}) jauh sebelum CTA (f${ctaStart}–${ctaEnd})${namedInCta ? `; disebut di L${lastLineIdx + 1}` : ""}`,
      });
    }
  }
  return results;
}

function checkDalilNotClue2({ shots, total, words }) {
  let firstCut = shots.filter((s) => String(s.scene ?? "").toLowerCase().includes("cutaway"));
  let via = "scene cutaway";
  if (!firstCut.length) {
    // Fallback: line yang mengucapkan dalil ("Nabi bersabda") -> shot yang tumpang-tindih.
    const lines = lineTexts(words);
    for (const [, entry] of lines) {
      if (entry.text.includes("nabi bersabda")) {
        firstCut = shotsOverlapping(shots, Math.floor(entry.s * FPS), Math.ceil(entry.e * FPS));
        via = "line dalil";
        break;
      }
    }
  }
  if (!firstCut.length) {
    return [{ code: "DALIL_NOT_CLUE2", entity: "dalil", status: "SKIP", detail: "tidak ada shot cutaway dalil maupun line dalil" }];
  }
  const start = Math.min(...firstCut.map((s) => s.a));
  const pct = (start / total) * 100;
  if (pct >= CLUE2_WINDOW[0] && pct <= CLUE2_WINDOW[1]) {
    return [{
      code: "DALIL_NOT_CLUE2",
      entity: "dalil",
      status: "FAIL",
      detail: `cutaway dalil mulai f${start} dari TOTAL ${total} = ${pct.toFixed(1)}% (via ${via}) — di dalam jendela Clue 2 ${CLUE2_WINDOW[0]}–${CLUE2_WINDOW[1]}%`,
    }];
  }
  return [{
    code: "DALIL_NOT_CLUE2",
    entity: "dalil",
    status: "PASS",
    detail: `cutaway dalil mulai f${start} dari TOTAL ${total} = ${pct.toFixed(1)}% (via ${via}) — di luar jendela Clue 2 ${CLUE2_WINDOW[0]}–${CLUE2_WINDOW[1]}%`,
  }];
}

function runAllChecks(data) {
  return [
    ...checkNarratedNotShown(data),
    ...checkNoNewFactCta(data),
    ...checkDalilNotClue2(data),
  ];
}

// ── Loading ────────────────────────────────────────────────────────────────

function loadStoryFallback(storyPath) {
  const src = fs.readFileSync(storyPath, "utf8");
  const totalMatch = src.match(/export const TOTAL\s*=\s*(\d+)/);
  if (!totalMatch) throw new Error("TOTAL tidak ditemukan di story.ts");
  const shots = [];
  const re = /\{\s*id:\s*(\d+),\s*a:\s*(\d+),\s*b:\s*(\d+|TOTAL)[^}]*?scene:\s*"([^"]+)"[^}]*?subject:\s*"([^"]+)"[^}]*?\}/g;
  let m;
  while ((m = re.exec(src))) {
    shots.push({
      id: Number(m[1]),
      a: Number(m[2]),
      b: m[3] === "TOTAL" ? Number(totalMatch[1]) : Number(m[3]),
      scene: m[4],
      subject: m[5],
    });
  }
  if (!shots.length) throw new Error("SHOTS tidak ter-parse dari story.ts");
  return { shots, total: Number(totalMatch[1]) };
}

function loadEpisode(episodeDir) {
  const storyPath = path.join(episodeDir, "story.ts");
  const wordsPath = path.join(episodeDir, "voice", "words.json");
  if (!fs.existsSync(storyPath)) throw new Error(`story.ts tidak ada: ${storyPath}`);
  if (!fs.existsSync(wordsPath)) throw new Error(`words.json tidak ada: ${wordsPath}`);
  let shots;
  let total;
  try {
    const mod = loadTs(storyPath);
    shots = mod.SHOTS;
    total = mod.TOTAL;
    if (!Array.isArray(shots) || typeof total !== "number") throw new Error("SHOTS/TOTAL tidak lengkap dari loadTs");
  } catch (err) {
    const fb = loadStoryFallback(storyPath);
    shots = fb.shots;
    total = fb.total;
    console.warn(`[qa_mystery] loadTs gagal (${err.message}) — fallback regex dipakai`);
  }
  const words = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
  if (!Array.isArray(words)) throw new Error("words.json bukan array");
  return { shots, total, words };
}

function printResults(slug, results) {
  let fail = 0;
  console.log(`\n== ${slug} ==`);
  for (const r of results) {
    console.log(`[${r.status}] [${r.code}] ${r.entity}: ${r.detail}`);
    if (r.status === "FAIL") fail++;
  }
  console.log(`-- ${slug}: ${results.length - fail}/${results.length} PASS (FAIL: ${fail})`);
  return fail;
}

// ── Self-test (fixture sintetis in-memory, deterministik) ──────────────────

function selfTest() {
  let passed = 0;
  let failed = 0;
  const assert = (name, cond, extra = "") => {
    if (cond) { passed++; console.log(`  PASS ${name}`); }
    else { failed++; console.log(`  FAIL ${name} ${extra}`); }
  };
  const mkWords = (lines) => {
    // lines: [{ line, speaker, text, s, e }] -> kata per kata (1 kata/dtk).
    const words = [];
    for (const l of lines) {
      const toks = l.text.split(" ");
      toks.forEach((w, i) => words.push({ word: w, s: l.s + i, e: l.s + i + 0.9, speaker: l.speaker, line: l.line }));
    }
    return words;
  };

  console.log("[self-test] NARRATED_NOT_SHOWN");
  {
    const words = mkWords([
      { line: 0, speaker: "narrator", text: "satu suara dewasa yang dalam memimpin hafalan", s: 10, e: 14 },
    ]);
    const r = checkNarratedNotShown({ words });
    assert("suara diklaim + speaker 0 kata -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    const words = mkWords([
      { line: 0, speaker: "narrator", text: "satu suara dewasa yang dalam memimpin hafalan", s: 10, e: 14 },
      { line: 1, speaker: "pak_ustadz", text: "Qul huwallahu ahad", s: 15, e: 18 },
    ]);
    const r = checkNarratedNotShown({ words });
    assert("suara diklaim + speaker punya kata -> PASS", r[0].status === "PASS", JSON.stringify(r[0]));
  }
  {
    const words = mkWords([{ line: 0, speaker: "narrator", text: "rombongan jalan gelap gelapan", s: 1, e: 4 }]);
    const r = checkNarratedNotShown({ words });
    assert("suara tidak diklaim -> SKIP", r[0].status === "SKIP", JSON.stringify(r[0]));
  }

  console.log("[self-test] NO_NEW_FACT_CTA");
  {
    const shots = [
      { id: 1, a: 0, b: 100, scene: "jalan", subject: "pak_rt" },
      { id: 2, a: 100, b: 200, scene: "musala", subject: "tasbih_tua" },
    ];
    const words = mkWords([
      { line: 0, speaker: "narrator", text: "rombongan jalan", s: 0, e: 2 },
      { line: 1, speaker: "narrator", text: "tasbih tua di atas kotak punya siapa", s: 3.5, e: 6.5 },
    ]);
    const r = checkNoNewFactCta({ shots, words });
    const tasbih = r.find((x) => x.entity === "tasbih_tua");
    assert("tasbih debut di shot CTA -> FAIL", tasbih.status === "FAIL", JSON.stringify(tasbih));
  }
  {
    const shots = [
      { id: 1, a: 0, b: 100, scene: "jalan", subject: "tasbih_tua" },
      { id: 2, a: 100, b: 200, scene: "musala", subject: "pak_rt" },
    ];
    const words = mkWords([
      { line: 0, speaker: "narrator", text: "tasbih tua di atas kotak", s: 0, e: 2 },
      { line: 1, speaker: "narrator", text: "tasbih tua punya siapa komen", s: 4, e: 6.5 },
    ]);
    const r = checkNoNewFactCta({ shots, words });
    const tasbih = r.find((x) => x.entity === "tasbih_tua");
    assert("tasbih debut jauh sebelum CTA -> PASS", tasbih.status === "PASS", JSON.stringify(tasbih));
  }
  {
    const shots = [
      { id: 1, a: 0, b: 100, scene: "jalan", subject: "pak_rt" },
      { id: 2, a: 100, b: 200, scene: "musala", subject: "pak_rt" },
    ];
    const words = mkWords([
      { line: 0, speaker: "narrator", text: "rombongan jalan", s: 0, e: 2 },
      { line: 1, speaker: "narrator", text: "tasbih tua punya siapa komen", s: 4, e: 6.5 },
    ]);
    const r = checkNoNewFactCta({ shots, words });
    const tasbih = r.find((x) => x.entity === "tasbih_tua");
    assert("prop tidak pernah jadi subject -> SKIP", tasbih.status === "SKIP", JSON.stringify(tasbih));
  }

  console.log("[self-test] DALIL_NOT_CLUE2");
  {
    const shots = [{ id: 6, a: 800, b: 900, scene: "cutaway_subuh", subject: "papan_subuh" }];
    const r = checkDalilNotClue2({ shots, total: 2000, words: [] });
    assert("cutaway mulai 40% -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    const shots = [{ id: 32, a: 1520, b: 1600, scene: "cutaway_subuh", subject: "papan_subuh" }];
    const r = checkDalilNotClue2({ shots, total: 2000, words: [] });
    assert("cutaway mulai 76% -> PASS", r[0].status === "PASS", JSON.stringify(r[0]));
  }
  {
    const shots = [{ id: 1, a: 0, b: 100, scene: "jalan", subject: "pak_rt" }];
    const r = checkDalilNotClue2({ shots, total: 2000, words: [] });
    assert("tanpa cutaway + tanpa line dalil -> SKIP", r[0].status === "SKIP", JSON.stringify(r[0]));
  }

  console.log(`[self-test] ${passed}/${passed + failed} PASS`);
  return failed === 0;
}

// ── CLI ────────────────────────────────────────────────────────────────────

function main() {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) {
    process.exit(selfTest() ? 0 : 1);
  }
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let dirs = [];
  if (args.includes("--all")) {
    // Anti-repetition rule (AGENTS.md): NEVER hardcode episode slugs into
    // scripts/. Scan the series dir instead; episodes without a claimed
    // entity simply SKIP the dictionary checks (dalil check still applies).
    const seriesRoot = path.join(root, "src", "series");
    dirs = fs.readdirSync(seriesRoot)
      .map((s) => path.join(seriesRoot, s))
      .filter((d) => fs.existsSync(path.join(d, "story.ts")) && fs.existsSync(path.join(d, "voice", "words.json")))
      .sort();
  } else if (args.length === 1) {
    const target = path.resolve(args[0]);
    dirs = [fs.existsSync(path.join(target, "story.ts")) ? target : path.dirname(target)];
  } else {
    console.error("Usage: node scripts/qa_mystery.mjs <episode-dir> | --all | --self-test");
    process.exit(2);
  }
  let totalFail = 0;
  for (const dir of dirs) {
    try {
      const data = loadEpisode(dir);
      const results = runAllChecks(data);
      totalFail += printResults(path.basename(dir), results);
    } catch (err) {
      console.error(`[ERROR] ${dir}: ${err.message}`);
      process.exit(2);
    }
  }
  process.exit(totalFail > 0 ? 1 : 0);
}

main();
