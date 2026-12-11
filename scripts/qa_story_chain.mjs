#!/usr/bin/env node
/**
 * [STORY_CHAIN] — Season C "Anak yang Difitnah" (formula Yang Diremehkan).
 *
 * Menegakkan ATURAN PLOT v2 (hasil audit plot-hole) lintas episode:
 *
 *   [AMOUNT_LEAKED_EP1]        jumlah Rp500 ribu disebut di narasi/dialog
 *     SEBELUM Ep 10 → FAIL. Jumlah hanya boleh muncul pertama kali di
 *     Ep 10, sebagai slip Bu Ratna (ia menyebut jumlah persis itu sebelum
 *     ada yang mengumumkannya).
 *   [EVIDENCE_INTRODUCED_LATE] bukti finale (tasbih berinisial R) pertama
 *     kali dikenalkan di episode > 2 → FAIL. Bukti finale harus dikenalkan
 *     Ep 1–2.
 *   [TASBIH_READ_TOO_EARLY]    inisial R tasbih sudah terbaca/disebut
 *     sebelum Ep 6 → FAIL. Inisial kecil itu baru terbaca Ep 6, di bawah
 *     lampu (sebelumnya tasbih coklat dikira milik Pak Haji).
 *   [SIDANG_GANDA]             lebih dari 1 episode mendeklarasikan sidang
 *     putusan → FAIL. Hanya ada 1 sidang putusan, di Ep 10. Ep 8 adalah
 *     RAPAT warga darurat, BUKAN sidang — "rapat warga (darurat)" tidak
 *     dihitung sebagai sidang putusan.
 *   [TIMELINE_GAP]             episode tidak mendeklarasikan hari/jam ATAU
 *     harinya di luar rentang Hari 1–3 → FAIL. Timeline 3 hari dipetakan
 *     jam per episode (Ep 1 Hari 1 pagi … Ep 10 Hari 3 jam 7 malam).
 *   [KOTAK_TANPA_STATUS]       episode menyebut kotak amal tapi tidak
 *     mendeklarasikan status terkunci/tidak-terkunci → FAIL. Kotak hari
 *     itu TIDAK terkunci (Bu Ratna tinggal hitung).
 *
 * SUMBER KEBENARAN CERITA (satu-satunya): season C — underdog Adi (12 thn,
 * anak yatim penjual kerupuk) dituduh mencuri uang kotak amal pengajian;
 * antagonis Bu Ratna (bendahara pengajian) yang sebenarnya mengambil uang
 * itu untuk tutup utang arisan Rp500 ribu; pembela Kang Udin (duda
 * diremehkan, mantan pemabuk, satu-satunya saksi yang melihat Bu Ratna
 * buka kotak); deadline sidang warga 3 hari; bukti finale tasbih
 * berinisial R milik Bu Ratna + saksi anak kecil yang melihat Bu Ratna
 * dari jendela.
 *
 * SKEMA DEKLARATIF (yang dibaca gate — deklarasi eksplisit, bukan
 * tebak-tebakan). Episode season C mendeklarasikan ini di story.ts ATAU
 * breakdown.ts:
 *
 *   export const STORY_CHAIN = {
 *     season: "C",              // penanda season C (wajib)
 *     episode: 1,               // 1..10
 *     day: 1,                   // 1..3 (timeline 3 hari)
 *     hour: 7,                  // jam 0..23 — atau time: "07:00"
 *     evidence: [               // bukti finale + episode pertama dikenalkan
 *       { id: "tasbih_r", firstEp: 1 },   // wajib firstEp <= 2
 *     ],
 *     tasbihInitialReadEp: 6,   // inisial R baru terbaca Ep 6 (wajib >= 6)
 *     verdictHearing: false,    // true HANYA di Ep 10 (sidang putusan)
 *     kotakAmalLocked: false,   // status kotak amal hari itu (false = tidak terkunci)
 *   };
 *
 * Alternatif yang juga dibaca: `export const TIMELINE = { day, hour }`,
 * `export const EPISODE = <n>`, `seasonC: true` di STORY_CHAIN, dan
 * `kotakAmal: { locked: false }`. Bila deklarasi tidak ada, gate memakai
 * fallback TEKS (kata-kata di words.json + string literal story.ts /
 * breakdown.ts, komentar di-strip dulu) — tapi fallback tidak bisa
 * menentukan nomor episode dari deklarasi; nomor episode lalu dibaca dari
 * pola slug (ep1..ep10 / -e1..). Bila nomor episode tetap tidak bisa
 * ditentukan → cek yang butuh nomor episode SKIP eksplisit (bukan PASS
 * diam-diam).
 *
 * PENANDA SEASON C (episode di luar season C → SKIP eksplisit, exit 3):
 * STORY_CHAIN dengan season "C" / seasonC: true, ATAU teks menyebut
 * "Bu Ratna", "Kang Udin", "kotak amal", nama "Adi" (word-boundary), atau
 * "anak yang difitnah". CATATAN: "tasbih" saja BUKAN penanda — episode
 * lama (rombongan-gelap-subuh-v2, biji-kurma-yang-tumbuh) juga punya
 * tasbih + kotak loteng, dan keduanya HARUS SKIP. "kotak loteng" juga
 * bukan "kotak amal".
 *
 * BATAS KEJUJURAN (proxy yang dipakai, dicatat bukan disembunyikan):
 * - "Jumlah disebut" = pola teks 500 / Rp500 / "lima ratus" di kata-kata
 *   yang diucapkan (words.json) + string literal story.ts/breakdown.ts.
 *   Narasi yang menyebut "500" untuk hal lain (mis. "500 meter") akan
 *   false-FAIL — di season C, jangan tulis angka 500 untuk hal lain.
 * - "Tasbih dikenalkan" = id heroProps / subject SHOTS mengandung
 *   "tasbih", atau disebut di kata/narasi, atau deklarasi evidence.
 *   Prop yang tampil sebagai latar tanpa jadi subject dan tanpa disebut
 *   tidak terhitung — deklarasikan di STORY_CHAIN.evidence bila ragu.
 * - "Sidang putusan" HANYA dihitung dari deklarasi verdictHearing: true
 *   ATAU frasa "sidang putusan". Penyebutan sidang yang akan datang
 *   ("tiga hari lagi sidang warga") TIDAK dihitung — yang dihitung
 *   adalah sidangnya berlangsung di episode itu.
 * - "Inisial R terbaca" = deklarasi tasbihInitialReadEp / tasbihInitialRead
 *   ATAU frasa "inisial R" / "huruf R" / "berinisial R" di kata/narasi.
 * - "Kotak amal disebut" = frasa "kotak amal" di kata/narasi ATAU id
 *   heroProps kotak_amal. Status terkunci dibaca dari deklarasi
 *   kotakAmalLocked / kotakAmal.locked / field `locked` di heroProps
 *   kotak amal ATAU frasa "kotak amal … terkunci/tidak terkunci/terbuka".
 *
 * Usage:
 *   node scripts/qa_story_chain.mjs --slug <slug>
 *   node scripts/qa_story_chain.mjs --episode-dir <dir>
 *   node scripts/qa_story_chain.mjs --season <dir-episode-season-C>
 *   node scripts/qa_story_chain.mjs --self-test
 *
 * Exit codes: 0 = PASS (tidak ada FAIL), 1 = ada FAIL,
 *   2 = usage / file error, 3 = SKIP (semua cek SKIP — bukan season C,
 *   atau nomor episode tidak dapat ditentukan).
 * Exported `runCli(argv)` adalah yang dipanggil `scripts/preflight_unified.mjs`.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import vm from "node:vm";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// ── Pola teks ───────────────────────────────────────────────────────────────
// Jumlah Rp500 ribu: "500" (bukan bagian angka lebih panjang, mis. 1500),
// "Rp500", "500 ribu", "lima ratus (ribu)".
const AMOUNT_RE = /(?<![0-9])500(?![0-9])|rp\s*500|lima\s+ratus(\s+ribu)?/i;
// Inisial R tasbih terbaca.
const TASBIH_READ_RE = /inisial\s+["']?r\b|huruf\s+["']?r\b|berinisial\s+["']?r\b|inisial\s+r\b/i;
// Sidang putusan (bukan "rapat warga darurat", bukan penyebutan sidang
// yang akan datang).
const VERDICT_RE = /sidang\s+putusan/i;
// Kotak amal disebut.
const KOTAK_RE = /kotak\s+amal/i;
// Status kotak: "tidak terkunci" / "terkunci" / "terbuka" di dekat
// penyebutan kotak amal (jendela 120 karakter).
const KOTAK_LOCKED_RE = /kotak\s+amal[^.]{0,120}?\bterkunci\b/i;
const KOTAK_UNLOCKED_RE = /kotak\s+amal[^.]{0,120}?\b(tidak\s+terkunci|tidak\s+dikunci|terbuka|tak\s+terkunci)\b/i;
// Penanda season C (tasbih saja BUKAN penanda — lihat header).
const SEASON_C_MARKERS = [
  /Bu\s+Ratna/,
  /Kang\s+Udin/,
  /kotak\s+amal/i,
  /\bAdi\b/,
  /anak\s+yang\s+difitnah/i,
];
// Nomor episode dari slug: -ep3, _ep10, -e3, ep3 di awal/akhir.
const SLUG_EP_RE = /(?:^|[-_])e(?:p)?(\d{1,2})(?:$|[-_])/i;

// ── Helpers teks ───────────────────────────────────────────────────────────

/** Strip komentar line/blok, string-aware (kutipan ' " ` dipertahankan). */
function stripComments(src) {
  let out = "";
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      let j = i + 1;
      while (j < src.length && src[j] !== q) {
        if (src[j] === "\\") j += 1;
        j += 1;
      }
      out += src.slice(i, Math.min(j + 1, src.length));
      i = Math.min(j + 1, src.length);
      continue;
    }
    if (ch === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end < 0 ? src.length : end + 2;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

/** Scan dari brace/paren/bracket pembuka; kembalikan isi + index akhir. */
function scanBalanced(text, openIdx) {
  const pairs = { "{": "}", "(": ")", "[": "]" };
  const open = text[openIdx];
  const close = pairs[open];
  if (!close) throw new Error(`scanBalanced: bukan opener di ${openIdx}`);
  let depth = 0;
  let i = openIdx;
  while (i < text.length) {
    const ch = text[i];
    if (ch === "'" || ch === '"' || ch === "`") {
      const q = ch;
      i += 1;
      while (i < text.length && text[i] !== q) {
        if (text[i] === "\\") i += 1;
        i += 1;
      }
      i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "/") {
      while (i < text.length && text[i] !== "\n") i += 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      i = end < 0 ? text.length : end + 2;
      continue;
    }
    if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return { content: text.slice(openIdx + 1, i), end: i + 1 };
    }
    i += 1;
  }
  throw new Error("scanBalanced: unbalanced");
}

/**
 * Ekstrak `export const NAME = <literal objek/angka>;` dari source TS dan
 * evaluasi literalnya di sandbox vm. Kembalikan { ok, value } / { ok:false }.
 * Hanya literal (objek/array/angka/string/boolean) yang dievaluasi — bukan
 * eksekusi kode episode.
 */
function extractExportLiteral(src, name) {
  const re = new RegExp(`export\\s+const\\s+${name}\\s*=\\s*`);
  const m = re.exec(src);
  if (!m) return { ok: false };
  const start = m.index + m[0].length;
  const openIdx = src.indexOf("{", start);
  const numMatch = src.slice(start, start + 20).match(/^\s*(\d+)/);
  if (numMatch && (openIdx < 0 || start + numMatch[0].length < openIdx)) {
    return { ok: true, value: Number(numMatch[1]) };
  }
  if (openIdx < 0) return { ok: false };
  let content;
  try {
    ({ content } = scanBalanced(src, openIdx));
  } catch {
    return { ok: false };
  }
  try {
    const value = vm.runInNewContext(`(${src.slice(openIdx, openIdx + content.length + 2)})`, {}, { timeout: 1000 });
    return { ok: true, value };
  } catch {
    return { ok: false };
  }
}

/** Kumpulkan semua `id: "..."` dari breakdown.ts (heroProps dkk). */
function collectIds(src) {
  const ids = [];
  for (const m of src.matchAll(/\bid\s*:\s*"([^"]+)"/g)) ids.push(m[1]);
  return ids;
}

/** Kumpulkan semua `subject: "..."` dari SHOTS story.ts. */
function collectSubjects(src) {
  const out = [];
  for (const m of src.matchAll(/\bsubject\s*:\s*"([^"]+)"/g)) out.push(m[1]);
  return out;
}

// ── Parsing episode ────────────────────────────────────────────────────────

/**
 * Bangun objek episode dari bagian-bagiannya (pure — dipakai self-test
 * tanpa file). `parts`: { slug, storySrc, breakdownSrc, wordsText,
 * words: [{word}] }.
 */
export function parseEpisodeParts(parts) {
  const storySrc = parts.storySrc ?? "";
  const breakdownSrc = parts.breakdownSrc ?? "";
  const rawText = `${storySrc}\n${breakdownSrc}`;
  // Narasi = source TANPA komentar (string literal dipertahankan).
  const narrativeText = stripComments(rawText);
  const wordsText = parts.wordsText
    ?? (Array.isArray(parts.words) ? parts.words.map((w) => w.word ?? "").join(" ") : "");

  // STORY_CHAIN: story.ts dulu, breakdown.ts sebagai fallback.
  let chain = null;
  let chainSource = null;
  for (const [src, where] of [[storySrc, "story.ts"], [breakdownSrc, "breakdown.ts"]]) {
    const r = extractExportLiteral(src, "STORY_CHAIN");
    if (r.ok && r.value && typeof r.value === "object") { chain = r.value; chainSource = where; break; }
  }
  // TIMELINE / EPISODE sebagai alternatif deklarasi.
  let timelineDecl = null;
  for (const src of [storySrc, breakdownSrc]) {
    const r = extractExportLiteral(src, "TIMELINE");
    if (r.ok && r.value && typeof r.value === "object") { timelineDecl = r.value; break; }
  }
  let episodeDecl = null;
  for (const src of [storySrc, breakdownSrc]) {
    const r = extractExportLiteral(src, "EPISODE");
    if (r.ok && typeof r.value === "number") { episodeDecl = r.value; break; }
  }

  // Nomor episode: deklarasi > pola slug.
  let episode = null;
  let episodeSource = null;
  const chainEp = chain && Number.isInteger(chain.episode) ? chain.episode
    : chain && Number.isInteger(chain.episodeIndex) ? chain.episodeIndex : null;
  if (chainEp !== null) { episode = chainEp; episodeSource = `STORY_CHAIN.episode (${chainSource})`; }
  else if (episodeDecl !== null) { episode = episodeDecl; episodeSource = "export EPISODE"; }
  else if (parts.slug) {
    const m = parts.slug.match(SLUG_EP_RE);
    if (m) { episode = Number(m[1]); episodeSource = `pola slug "${parts.slug}"`; }
  }

  // Hari/jam: STORY_CHAIN > TIMELINE > chain.timeline.
  let day = null;
  let hour = null;
  let timeSource = null;
  const pickDayHour = (obj, where) => {
    if (!obj || typeof obj !== "object") return false;
    if (Number.isInteger(obj.day)) day = obj.day;
    if (Number.isInteger(obj.hour)) hour = obj.hour;
    else if (typeof obj.time === "string") {
      const tm = obj.time.match(/^(\d{1,2}):(\d{2})/);
      if (tm) hour = Number(tm[1]);
    }
    if (day !== null || hour !== null) { timeSource = where; return true; }
    return false;
  };
  if (!pickDayHour(chain, `STORY_CHAIN (${chainSource})`)) {
    if (!pickDayHour(chain?.timeline, `STORY_CHAIN.timeline (${chainSource})`)) {
      pickDayHour(timelineDecl, "export TIMELINE");
    }
  }

  // Season C?
  const isChainC = !!chain && (chain.season === "C" || chain.season === "c" || chain.seasonC === true);
  const markerHit = SEASON_C_MARKERS.find((re) => re.test(narrativeText) || re.test(wordsText));
  const isSeasonC = isChainC || !!markerHit;
  const seasonCReason = isChainC
    ? `STORY_CHAIN season "C" (${chainSource})`
    : markerHit ? `penanda teks ${markerHit}` : "tidak ada penanda season C";

  // Sinyal-sinyal teks.
  const heroIds = collectIds(breakdownSrc);
  const subjects = collectSubjects(storySrc);
  const tasbihProp = heroIds.some((id) => /tasbih/i.test(id)) || subjects.some((s) => /tasbih/i.test(s));
  const tasbihMentioned = tasbihProp || /tasbih/i.test(narrativeText) || /tasbih/i.test(wordsText);
  const amountMentioned = AMOUNT_RE.test(wordsText) || AMOUNT_RE.test(narrativeText);
  const tasbihReadMentioned = TASBIH_READ_RE.test(wordsText) || TASBIH_READ_RE.test(narrativeText);
  const verdictDeclared = chain?.verdictHearing === true;
  const verdictMentioned = VERDICT_RE.test(wordsText) || VERDICT_RE.test(narrativeText);
  const verdictHearing = verdictDeclared || verdictMentioned;
  const kotakMentioned = KOTAK_RE.test(wordsText) || KOTAK_RE.test(narrativeText)
    || heroIds.some((id) => /kotak[_-]?amal/i.test(id));

  // Status kotak: deklarasi > field heroProps > frasa teks.
  let kotakLocked = null;
  let kotakStatusSource = null;
  if (chain && typeof chain.kotakAmalLocked === "boolean") {
    kotakLocked = chain.kotakAmalLocked; kotakStatusSource = `STORY_CHAIN.kotakAmalLocked (${chainSource})`;
  } else if (chain?.kotakAmal && typeof chain.kotakAmal.locked === "boolean") {
    kotakLocked = chain.kotakAmal.locked; kotakStatusSource = `STORY_CHAIN.kotakAmal.locked (${chainSource})`;
  } else {
    // Field `locked:` di entri heroProps kotak amal (breakdown.ts).
    const kotakBlock = breakdownSrc.match(/\{[^}]*id\s*:\s*"kotak[_-]?amal[^"]*"[^}]*\}/i)
      ?? breakdownSrc.match(/\{[^}]*id\s*:\s*"[^"]*kotak[^"]*"[^}]*locked\s*:\s*(true|false)[^}]*\}/i);
    if (kotakBlock) {
      const lm = kotakBlock[0].match(/locked\s*:\s*(true|false)/);
      if (lm) { kotakLocked = lm[1] === "true"; kotakStatusSource = "heroProps kotak amal (breakdown.ts)"; }
    }
    if (kotakLocked === null) {
      if (KOTAK_UNLOCKED_RE.test(narrativeText) || KOTAK_UNLOCKED_RE.test(wordsText)) {
        kotakLocked = false; kotakStatusSource = "frasa teks (tidak terkunci/terbuka)";
      } else if (KOTAK_LOCKED_RE.test(narrativeText) || KOTAK_LOCKED_RE.test(wordsText)) {
        kotakLocked = true; kotakStatusSource = "frasa teks (terkunci)";
      }
    }
  }

  // Deklarasi evidence finale (tasbih): firstEp dari STORY_CHAIN.evidence.
  let tasbihFirstEpDecl = null;
  if (Array.isArray(chain?.evidence)) {
    for (const e of chain.evidence) {
      const id = typeof e === "string" ? e : e?.id;
      const firstEp = typeof e === "object" ? e.firstEp ?? e.firstEpisode ?? e.episode : null;
      if (id && /tasbih/i.test(id) && Number.isInteger(firstEp)) { tasbihFirstEpDecl = firstEp; break; }
    }
  }
  // Deklarasi kapan inisial R terbaca.
  let tasbihReadEpDecl = null;
  if (chain && Number.isInteger(chain.tasbihInitialReadEp)) tasbihReadEpDecl = chain.tasbihInitialReadEp;
  else if (chain?.tasbihInitialRead === true && episode !== null) tasbihReadEpDecl = episode;

  return {
    slug: parts.slug ?? "?",
    dir: parts.dir ?? null,
    chain, chainSource,
    episode, episodeSource,
    day, hour, timeSource,
    isSeasonC, seasonCReason,
    amountMentioned, tasbihMentioned, tasbihProp,
    tasbihReadMentioned, tasbihReadEpDecl, tasbihFirstEpDecl,
    verdictHearing, verdictDeclared, verdictMentioned,
    kotakMentioned, kotakLocked, kotakStatusSource,
    wordsText, narrativeText,
  };
}

/** Muat satu folder episode dari disk. */
function loadEpisodeDir(dir) {
  const slug = path.basename(path.resolve(dir));
  const storyPath = path.join(dir, "story.ts");
  const breakdownPath = path.join(dir, "breakdown.ts");
  const wordsPath = path.join(dir, "voice", "words.json");
  if (!fs.existsSync(storyPath)) throw new Error(`story.ts tidak ada: ${storyPath}`);
  const storySrc = fs.readFileSync(storyPath, "utf8");
  const breakdownSrc = fs.existsSync(breakdownPath) ? fs.readFileSync(breakdownPath, "utf8") : "";
  let words = [];
  let wordsText = "";
  if (fs.existsSync(wordsPath)) {
    try {
      const data = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
      words = Array.isArray(data) ? data : data.words ?? [];
      wordsText = words.map((w) => w.word ?? "").join(" ");
    } catch (err) {
      console.warn(`[STORY_CHAIN] words.json gagal di-parse (${err.message}) — cek jumlah memakai narasi saja`);
    }
  }
  return parseEpisodeParts({ slug, dir, storySrc, breakdownSrc, words, wordsText });
}

// ── Checks (pure: episode -> results) ──────────────────────────────────────

function result(code, entity, status, detail) {
  return { code, entity, status, detail };
}

/** [AMOUNT_LEAKED_EP1] — jumlah Rp500 ribu sebelum Ep 10. */
function checkAmount(ep) {
  if (!ep.isSeasonC) return [result("AMOUNT_LEAKED_EP1", "jumlah Rp500 ribu", "SKIP", `bukan season C (${ep.seasonCReason})`)];
  if (ep.episode === null) return [result("AMOUNT_LEAKED_EP1", "jumlah Rp500 ribu", "SKIP", "nomor episode tidak dapat ditentukan — butuh deklarasi STORY_CHAIN.episode / pola slug epN")];
  if (ep.episode === 10) {
    return [result("AMOUNT_LEAKED_EP1", "jumlah Rp500 ribu", "PASS",
      ep.amountMentioned
        ? "jumlah disebut di Ep 10 — slip Bu Ratna di finale, diizinkan (aturan plot v2 #1)"
        : "jumlah tidak disebut di Ep 10 — slip finale belum ditulis di episode ini (verifikasi lintas episode butuh --season)")];
  }
  if (ep.amountMentioned) {
    return [result("AMOUNT_LEAKED_EP1", "jumlah Rp500 ribu", "FAIL",
      `jumlah "500"/"Rp500"/"lima ratus" muncul di narasi/dialog Ep ${ep.episode} (${ep.episodeSource}) — jumlah HANYA boleh muncul pertama kali di Ep 10 sebagai slip Bu Ratna (aturan plot v2 #1)` )];
  }
  return [result("AMOUNT_LEAKED_EP1", "jumlah Rp500 ribu", "PASS", `jumlah tidak disebut di Ep ${ep.episode} — benar, baru boleh muncul di Ep 10`)];
}

/** [EVIDENCE_INTRODUCED_LATE] — tasbih dikenalkan setelah Ep 2. */
function checkEvidenceLate(ep) {
  if (!ep.isSeasonC) return [result("EVIDENCE_INTRODUCED_LATE", "tasbih (bukti finale)", "SKIP", `bukan season C (${ep.seasonCReason})`)];
  if (ep.tasbihFirstEpDecl !== null) {
    if (ep.tasbihFirstEpDecl <= 2) {
      return [result("EVIDENCE_INTRODUCED_LATE", "tasbih (bukti finale)", "PASS", `STORY_CHAIN.evidence: tasbih pertama dikenalkan Ep ${ep.tasbihFirstEpDecl} (<= 2)`)];
    }
    return [result("EVIDENCE_INTRODUCED_LATE", "tasbih (bukti finale)", "FAIL",
      `STORY_CHAIN.evidence: tasbih pertama dikenalkan Ep ${ep.tasbihFirstEpDecl} (> 2) — bukti finale harus dikenalkan Ep 1–2 (aturan plot v2 #4)`)];
  }
  if (!ep.tasbihMentioned) {
    return [result("EVIDENCE_INTRODUCED_LATE", "tasbih (bukti finale)", "SKIP", "tasbih tidak muncul di episode ini — episode pertama pengenalan butuh --season")];
  }
  if (ep.episode === null) {
    return [result("EVIDENCE_INTRODUCED_LATE", "tasbih (bukti finale)", "SKIP", "tasbih muncul di episode ini tapi nomor episode tidak dapat ditentukan — butuh deklarasi STORY_CHAIN.episode / pola slug epN, atau --season")];
  }
  if (ep.episode <= 2) {
    return [result("EVIDENCE_INTRODUCED_LATE", "tasbih (bukti finale)", "PASS", `tasbih muncul di Ep ${ep.episode} (${ep.episodeSource}) — dikenalkan tepat waktu (Ep 1–2)`)];
  }
  return [result("EVIDENCE_INTRODUCED_LATE", "tasbih (bukti finale)", "SKIP",
    `tasbih muncul di Ep ${ep.episode}, tapi episode ini mungkin bukan pengenalan pertamanya — episode pertama pengenalan hanya bisa dipastikan lintas episode (--season)`)];
}

/** [TASBIH_READ_TOO_EARLY] — inisial R terbaca sebelum Ep 6. */
function checkTasbihRead(ep) {
  if (!ep.isSeasonC) return [result("TASBIH_READ_TOO_EARLY", "inisial R tasbih", "SKIP", `bukan season C (${ep.seasonCReason})`)];
  if (ep.tasbihReadEpDecl !== null) {
    if (ep.tasbihReadEpDecl < 6) {
      return [result("TASBIH_READ_TOO_EARLY", "inisial R tasbih", "FAIL",
        `STORY_CHAIN.tasbihInitialReadEp: ${ep.tasbihReadEpDecl} (< 6) — inisial R kecil baru boleh terbaca Ep 6 di bawah lampu; sebelumnya tasbih coklat dikira milik Pak Haji (aturan plot v2 #4)`)];
    }
    return [result("TASBIH_READ_TOO_EARLY", "inisial R tasbih", "PASS", `STORY_CHAIN.tasbihInitialReadEp: ${ep.tasbihReadEpDecl} (>= 6)`)];
  }
  if (!ep.tasbihReadMentioned) {
    return [result("TASBIH_READ_TOO_EARLY", "inisial R tasbih", "SKIP", "inisial R tidak dibaca/disebut di episode ini")];
  }
  if (ep.episode === null) {
    return [result("TASBIH_READ_TOO_EARLY", "inisial R tasbih", "SKIP", "inisial R disebut di episode ini tapi nomor episode tidak dapat ditentukan — butuh deklarasi STORY_CHAIN.episode / pola slug epN")];
  }
  if (ep.episode < 6) {
    return [result("TASBIH_READ_TOO_EARLY", "inisial R tasbih", "FAIL",
      `inisial R tasbih sudah terbaca/disebut di Ep ${ep.episode} (${ep.episodeSource}) — baru boleh terbaca Ep 6 (aturan plot v2 #4)`)];
  }
  return [result("TASBIH_READ_TOO_EARLY", "inisial R tasbih", "PASS", `inisial R terbaca di Ep ${ep.episode} (>= 6)`)];
}

/** [SIDANG_GANDA] — sidang putusan di episode selain Ep 10 (per-episode). */
function checkSidang(ep) {
  if (!ep.isSeasonC) return [result("SIDANG_GANDA", "sidang putusan", "SKIP", `bukan season C (${ep.seasonCReason})`)];
  if (!ep.verdictHearing) {
    return [result("SIDANG_GANDA", "sidang putusan", "PASS", "episode ini tidak mendeklarasikan sidang putusan (rapat warga darurat TIDAK dihitung sebagai sidang)")];
  }
  if (ep.episode === null) {
    return [result("SIDANG_GANDA", "sidang putusan", "SKIP", `sidang putusan dideklarasikan di episode ini (${ep.verdictDeclared ? "verdictHearing: true" : 'frasa "sidang putusan"'}) tapi nomor episode tidak dapat ditentukan — butuh deklarasi STORY_CHAIN.episode / pola slug epN, atau --season`)];
  }
  if (ep.episode === 10) {
    return [result("SIDANG_GANDA", "sidang putusan", "PASS", "sidang putusan di Ep 10 — satu-satunya sidang putusan yang diizinkan (aturan plot v2 #2)")];
  }
  return [result("SIDANG_GANDA", "sidang putusan", "FAIL",
    `sidang putusan dideklarasikan di Ep ${ep.episode} (${ep.episodeSource}) — hanya boleh ada 1 sidang putusan, di Ep 10 (aturan plot v2 #2; Ep 8 adalah rapat warga darurat, bukan sidang)`)];
}

/** [TIMELINE_GAP] — hari/jam tidak dideklarasikan atau hari di luar 1–3. */
function checkTimeline(ep) {
  if (!ep.isSeasonC) return [result("TIMELINE_GAP", "timeline 3 hari", "SKIP", `bukan season C (${ep.seasonCReason})`)];
  if (ep.day === null || ep.hour === null) {
    const missing = [ep.day === null ? "hari (day)" : null, ep.hour === null ? "jam (hour/time)" : null].filter(Boolean).join(" + ");
    return [result("TIMELINE_GAP", "timeline 3 hari", "FAIL",
      `episode tidak mendeklarasikan ${missing} — deklarasikan di STORY_CHAIN { day: 1..3, hour: 0..23 } atau TIMELINE (timeline 3 hari: Ep 1 Hari 1 pagi … Ep 10 Hari 3 jam 7 malam)`)];
  }
  if (!Number.isInteger(ep.day) || ep.day < 1 || ep.day > 3) {
    return [result("TIMELINE_GAP", "timeline 3 hari", "FAIL", `hari ${ep.day} di luar rentang Hari 1–3 (sumber: ${ep.timeSource})`)];
  }
  if (!Number.isInteger(ep.hour) || ep.hour < 0 || ep.hour > 23) {
    return [result("TIMELINE_GAP", "timeline 3 hari", "FAIL", `jam ${ep.hour} tidak valid 0–23 (sumber: ${ep.timeSource})`)];
  }
  return [result("TIMELINE_GAP", "timeline 3 hari", "PASS", `Hari ${ep.day}, jam ${ep.hour}:00 (sumber: ${ep.timeSource})`)];
}

/** [KOTAK_TANPA_STATUS] — kotak amal disebut tanpa status terkunci. */
function checkKotak(ep) {
  if (!ep.isSeasonC) return [result("KOTAK_TANPA_STATUS", "kotak amal", "SKIP", `bukan season C (${ep.seasonCReason})`)];
  if (!ep.kotakMentioned) {
    return [result("KOTAK_TANPA_STATUS", "kotak amal", "SKIP", "kotak amal tidak disebut di episode ini")];
  }
  if (ep.kotakLocked === null) {
    return [result("KOTAK_TANPA_STATUS", "kotak amal", "FAIL",
      "episode menyebut kotak amal tapi tidak mendeklarasikan status terkunci/tidak-terkunci — deklarasikan STORY_CHAIN.kotakAmalLocked (kotak hari itu TIDAK terkunci, aturan plot v2 #3)")];
  }
  return [result("KOTAK_TANPA_STATUS", "kotak amal", "PASS",
    `kotak amal dideklarasikan ${ep.kotakLocked ? "TERKUNCI" : "TIDAK terkunci"} (sumber: ${ep.kotakStatusSource})`)];
}

export function checkEpisode(ep) {
  return [
    ...checkAmount(ep),
    ...checkEvidenceLate(ep),
    ...checkTasbihRead(ep),
    ...checkSidang(ep),
    ...checkTimeline(ep),
    ...checkKotak(ep),
  ];
}

// ── Lintas episode (--season) ──────────────────────────────────────────────

/** Cek lintas episode dari daftar episode yang sudah di-parse. */
export function checkSeason(eps) {
  const results = [];
  const seasonEps = eps.filter((e) => e.isSeasonC);
  if (!seasonEps.length) {
    return [result("STORY_CHAIN", "(season)", "SKIP", "tidak ada episode season C di direktori ini")];
  }
  const withEp = seasonEps.filter((e) => e.episode !== null).sort((a, b) => a.episode - b.episode);

  // [AMOUNT_LEAKED_EP1] lintas: episode pertama jumlah muncul.
  const amountEps = withEp.filter((e) => e.amountMentioned);
  if (!amountEps.length) {
    results.push(result("AMOUNT_LEAKED_EP1", "jumlah Rp500 ribu (season)", "SKIP", "jumlah tidak pernah disebut di episode season C mana pun — slip finale Ep 10 belum ditulis"));
  } else if (amountEps[0].episode < 10) {
    results.push(result("AMOUNT_LEAKED_EP1", "jumlah Rp500 ribu (season)", "FAIL",
      `jumlah pertama muncul di Ep ${amountEps[0].episode} (slug ${amountEps[0].slug}) — harusnya baru pertama kali di Ep 10 sebagai slip Bu Ratna`));
  } else {
    results.push(result("AMOUNT_LEAKED_EP1", "jumlah Rp500 ribu (season)", "PASS", `jumlah pertama muncul di Ep ${amountEps[0].episode} (slug ${amountEps[0].slug}) — slip finale, benar`));
  }

  // [EVIDENCE_INTRODUCED_LATE] lintas: episode pertama tasbih dikenalkan.
  const tasbihDecls = withEp.map((e) => ({ ep: e, first: e.tasbihFirstEpDecl ?? (e.tasbihMentioned ? e.episode : null) }))
    .filter((x) => x.first !== null);
  if (!tasbihDecls.length) {
    results.push(result("EVIDENCE_INTRODUCED_LATE", "tasbih (season)", "FAIL", "tasbih tidak pernah dikenalkan di episode season C mana pun — bukti finale tanpa setup"));
  } else {
    const first = Math.min(...tasbihDecls.map((x) => x.first));
    const firstSlug = tasbihDecls.find((x) => x.first === first).ep.slug;
    if (first > 2) {
      results.push(result("EVIDENCE_INTRODUCED_LATE", "tasbih (season)", "FAIL", `tasbih pertama dikenalkan Ep ${first} (slug ${firstSlug}) — harus Ep 1–2`));
    } else {
      results.push(result("EVIDENCE_INTRODUCED_LATE", "tasbih (season)", "PASS", `tasbih pertama dikenalkan Ep ${first} (slug ${firstSlug})`));
    }
  }

  // [TASBIH_READ_TOO_EARLY] lintas: episode pertama inisial R terbaca.
  const readEps = withEp.map((e) => ({ ep: e, at: e.tasbihReadEpDecl ?? (e.tasbihReadMentioned ? e.episode : null) }))
    .filter((x) => x.at !== null);
  if (!readEps.length) {
    results.push(result("TASBIH_READ_TOO_EARLY", "inisial R tasbih (season)", "SKIP", "inisial R belum pernah terbaca di episode season C mana pun — Ep 6 belum ditulis/dideklarasikan"));
  } else {
    const first = Math.min(...readEps.map((x) => x.at));
    const firstSlug = readEps.find((x) => x.at === first).ep.slug;
    if (first < 6) {
      results.push(result("TASBIH_READ_TOO_EARLY", "inisial R tasbih (season)", "FAIL", `inisial R pertama terbaca Ep ${first} (slug ${firstSlug}) — baru boleh Ep 6`));
    } else {
      results.push(result("TASBIH_READ_TOO_EARLY", "inisial R tasbih (season)", "PASS", `inisial R pertama terbaca Ep ${first} (slug ${firstSlug})`));
    }
  }

  // [SIDANG_GANDA] lintas: hitung episode sidang putusan.
  const verdictEps = withEp.filter((e) => e.verdictHearing);
  if (!verdictEps.length) {
    results.push(result("SIDANG_GANDA", "sidang putusan (season)", "SKIP", "tidak ada episode yang mendeklarasikan sidang putusan — finale Ep 10 belum dideklarasikan"));
  } else if (verdictEps.length > 1) {
    results.push(result("SIDANG_GANDA", "sidang putusan (season)", "FAIL",
      `${verdictEps.length} episode mendeklarasikan sidang putusan: ${verdictEps.map((e) => `Ep ${e.episode} (${e.slug})`).join(", ")} — hanya boleh 1, di Ep 10`));
  } else if (verdictEps[0].episode !== 10) {
    results.push(result("SIDANG_GANDA", "sidang putusan (season)", "FAIL",
      `satu-satunya sidang putusan ada di Ep ${verdictEps[0].episode} (${verdictEps[0].slug}) — harus di Ep 10`));
  } else {
    results.push(result("SIDANG_GANDA", "sidang putusan (season)", "PASS", "tepat 1 sidang putusan, di Ep 10"));
  }

  // [TIMELINE_GAP] + [KOTAK_TANPA_STATUS] lintas = gabungan per-episode.
  for (const ep of withEp) {
    for (const r of [...checkTimeline(ep), ...checkKotak(ep)]) {
      results.push({ ...r, entity: `${r.entity} — ${ep.slug} (Ep ${ep.episode})` });
    }
  }
  // Episode season C tanpa nomor episode: laporkan jujur (tidak bisa
  // diurutkan lintas episode).
  for (const ep of seasonEps.filter((e) => e.episode === null)) {
    results.push(result("STORY_CHAIN", ep.slug, "SKIP", "episode season C tanpa nomor episode (STORY_CHAIN.episode / pola slug epN) — cek lintas episode yang butuh nomor tidak bisa memakainya"));
  }
  return results;
}

// ── CLI ────────────────────────────────────────────────────────────────────

function printResults(label, results) {
  let fail = 0;
  let skip = 0;
  console.log(`\n== ${label} ==`);
  for (const r of results) {
    console.log(`[${r.status}] [${r.code}] ${r.entity}: ${r.detail}`);
    if (r.status === "FAIL") fail++;
    if (r.status === "SKIP") skip++;
  }
  console.log(`-- ${label}: ${results.length - fail - skip} PASS, ${fail} FAIL, ${skip} SKIP (dari ${results.length} cek)`);
  return { fail, skip, total: results.length };
}

function runSeasonDir(seasonDir) {
  const abs = path.resolve(seasonDir);
  if (!fs.existsSync(abs)) throw new Error(`direktori season tidak ada: ${abs}`);
  // Direktori itu sendiri episode (punya story.ts) -> perlakukan sebagai 1 episode.
  if (fs.existsSync(path.join(abs, "story.ts"))) {
    const ep = loadEpisodeDir(abs);
    const results = checkEpisode(ep);
    const { fail, skip, total } = printResults(ep.slug, results);
    return fail > 0 ? 1 : (skip === total ? 3 : 0);
  }
  const subdirs = fs.readdirSync(abs, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => path.join(abs, d.name))
    .filter((d) => fs.existsSync(path.join(d, "story.ts")))
    .sort();
  if (!subdirs.length) {
    console.error(`[STORY_CHAIN] tidak ada folder episode (story.ts) di ${abs}`);
    return 2;
  }
  const eps = subdirs.map((d) => loadEpisodeDir(d));
  let anyFail = false;
  let allSkip = true;
  for (const ep of eps) {
    const results = checkEpisode(ep);
    const { fail, skip, total } = printResults(ep.slug, results);
    if (fail > 0) anyFail = true;
    if (skip !== total) allSkip = false;
  }
  const cross = checkSeason(eps);
  const c = printResults("(lintas episode)", cross);
  if (c.fail > 0) anyFail = true;
  if (c.skip !== c.total) allSkip = false;
  if (anyFail) return 1;
  return allSkip ? 3 : 0;
}

export function runCli(argv) {
  const args = argv.slice();
  if (args.includes("--self-test")) return selfTest();
  let slug = null;
  let episodeDir = null;
  let seasonDir = null;
  for (let i = 0; i < args.length; i += 1) {
    if (args[i] === "--slug") slug = args[++i];
    else if (args[i] === "--episode-dir") episodeDir = args[++i];
    else if (args[i] === "--season") seasonDir = args[++i];
    else if (args[i].startsWith("--")) {
      console.error(`[STORY_CHAIN] flag tidak dikenal ${args[i]}`);
      console.error("Usage: node scripts/qa_story_chain.mjs --slug <slug> | --episode-dir <dir> | --season <dir> | --self-test");
      return 2;
    } else {
      episodeDir = args[i];
    }
  }
  try {
    if (seasonDir) return runSeasonDir(seasonDir);
    const dir = episodeDir || (slug ? path.join(REPO_ROOT, "src", "series", slug) : null);
    if (!dir) {
      console.error("[STORY_CHAIN] butuh --slug <slug>, --episode-dir <dir>, --season <dir>, atau --self-test");
      return 2;
    }
    const ep = loadEpisodeDir(dir);
    const results = checkEpisode(ep);
    const { fail, skip, total } = printResults(ep.slug, results);
    if (fail > 0) return 1;
    return skip === total ? 3 : 0;
  } catch (err) {
    console.error(`[STORY_CHAIN] error: ${err.message}`);
    return 2;
  }
}

// ── Self-test (fixture sintetis in-memory — tanpa file baru) ───────────────

function selfTest() {
  let failures = 0;
  const check = (name, cond, detail = "") => {
    if (cond) console.log(`[SELF-TEST] ok: ${name}`);
    else { failures += 1; console.error(`[SELF-TEST] FAIL: ${name} ${detail}`); }
  };
  const chainSrc = (chain) => `export const STORY_CHAIN = ${JSON.stringify(chain)};`;
  const mkEp = ({ slug, episode, day, hour, words = "", storyExtra = "", breakdownExtra = "", verdict = false, kotakLocked = undefined, tasbihFirstEp = undefined, tasbihReadEp = undefined }) => {
    const chain = { season: "C", episode, day, hour, verdictHearing: verdict };
    if (kotakLocked !== undefined) chain.kotakAmalLocked = kotakLocked;
    if (tasbihFirstEp !== undefined) chain.evidence = [{ id: "tasbih_r", firstEp: tasbihFirstEp }];
    if (tasbihReadEp !== undefined) chain.tasbihInitialReadEp = tasbihReadEp;
    return parseEpisodeParts({
      slug,
      storySrc: `${chainSrc(chain)}\n${storyExtra}\n// narasi: Adi dituduh, Bu Ratna bendahara, Kang Udin saksi`,
      breakdownSrc: breakdownExtra,
      wordsText: words,
    });
  };
  const fails = (results, code) => results.some((r) => r.code === code && r.status === "FAIL");
  const passes = (results, code) => results.some((r) => r.code === code && r.status === "PASS");
  const skips = (results, code) => results.some((r) => r.code === code && r.status === "SKIP");

  // 1. Ep 1 dengan jumlah -> FAIL [AMOUNT_LEAKED_EP1].
  {
    const ep = mkEp({ slug: "anak-yang-difitnah-ep1", episode: 1, day: 1, hour: 7, words: "kotak amal hilang lima ratus ribu rupiah", kotakLocked: false });
    const r = checkEpisode(ep);
    check("1. Ep1 sebut jumlah (lima ratus ribu) -> FAIL amount", fails(r, "AMOUNT_LEAKED_EP1"), JSON.stringify(r));
  }
  // 2. Ep 1 tanpa jumlah + tasbih dikenalkan -> PASS.
  {
    const ep = mkEp({ slug: "anak-yang-difitnah-ep1", episode: 1, day: 1, hour: 7, words: "kotak amal hilang entah berapa", kotakLocked: false, tasbihFirstEp: 1 });
    const r = checkEpisode(ep);
    check("2. Ep1 tanpa jumlah -> PASS amount", passes(r, "AMOUNT_LEAKED_EP1"), JSON.stringify(r));
    check("2b. Ep1 tasbih firstEp 1 -> PASS evidence", passes(r, "EVIDENCE_INTRODUCED_LATE"), JSON.stringify(r));
    check("2c. Ep1 kotak status dideklarasikan -> PASS kotak", passes(r, "KOTAK_TANPA_STATUS"), JSON.stringify(r));
    check("2d. Ep1 day/hour lengkap -> PASS timeline", passes(r, "TIMELINE_GAP"), JSON.stringify(r));
  }
  // 3. Finale: tasbih pertama muncul Ep 10 -> FAIL [EVIDENCE_INTRODUCED_LATE] (lintas episode).
  {
    const eps = [1, 2, 3, 10].map((n) => mkEp({
      slug: `anak-yang-difitnah-ep${n}`, episode: n, day: n <= 3 ? 1 : 3, hour: 7,
      words: n === 10 ? "tasbih coklat ini berinisial R milik Bu Ratna" : "Adi dituduh mencuri",
      kotakLocked: false, tasbihFirstEp: n === 10 ? 10 : undefined,
    }));
    const r = checkSeason(eps);
    check("3. season: tasbih pertama Ep10 -> FAIL late", fails(r, "EVIDENCE_INTRODUCED_LATE"), JSON.stringify(r));
  }
  // 4. Inisial R terbaca Ep 3 -> FAIL [TASBIH_READ_TOO_EARLY].
  {
    const ep = mkEp({ slug: "anak-yang-difitnah-ep3", episode: 3, day: 1, hour: 19, words: "di bawah lampu terbaca inisial R di tasbih itu", kotakLocked: false });
    const r = checkEpisode(ep);
    check("4. Ep3 inisial R terbaca -> FAIL tasbih-read", fails(r, "TASBIH_READ_TOO_EARLY"), JSON.stringify(r));
  }
  // 4b. Inisial R terbaca Ep 6 -> PASS.
  {
    const ep = mkEp({ slug: "anak-yang-difitnah-ep6", episode: 6, day: 2, hour: 19, words: "di bawah lampu terbaca inisial R di tasbih itu", kotakLocked: false });
    const r = checkEpisode(ep);
    check("4b. Ep6 inisial R terbaca -> PASS tasbih-read", passes(r, "TASBIH_READ_TOO_EARLY"), JSON.stringify(r));
  }
  // 5. Dua sidang putusan -> FAIL [SIDANG_GANDA] (lintas episode).
  {
    const eps = [8, 10].map((n) => mkEp({
      slug: `anak-yang-difitnah-ep${n}`, episode: n, day: 3, hour: n === 8 ? 10 : 19,
      words: n === 8 ? "rapat warga darurat digelar" : "sidang putusan digelar malam ini",
      verdict: n === 10, kotakLocked: false, tasbihFirstEp: 1,
    }));
    // Ep 8 juga dideklarasikan sidang putusan lewat teks "sidang putusan"
    // — bangun ulang Ep 8 dengan verdictHearing true agar ganda.
    eps[0] = mkEp({ slug: "anak-yang-difitnah-ep8", episode: 8, day: 3, hour: 10, words: "sidang putusan digelar", verdict: true, kotakLocked: false, tasbihFirstEp: 1 });
    const r = checkSeason(eps);
    check("5. season: 2 sidang putusan (Ep8+Ep10) -> FAIL sidang-ganda", fails(r, "SIDANG_GANDA"), JSON.stringify(r));
  }
  // 5b. Ep 8 rapat warga darurat SAJA (tanpa sidang putusan) -> PASS sidang.
  {
    const ep = mkEp({ slug: "anak-yang-difitnah-ep8", episode: 8, day: 3, hour: 10, words: "rapat warga darurat digelar pagi ini", verdict: false, kotakLocked: false });
    const r = checkEpisode(ep);
    check("5b. Ep8 rapat warga darurat (bukan sidang) -> PASS sidang", passes(r, "SIDANG_GANDA"), JSON.stringify(r));
  }
  // 6. Episode non-C (rombongan-gelap-subuh-v2: tasbih + kotak loteng tapi
  //    tanpa penanda season C) -> SKIP semua cek.
  {
    const ep = parseEpisodeParts({
      slug: "rombongan-gelap-subuh-v2",
      storySrc: `export const MYSTERY = { evidence: ["sandal_kecil_biru", "tasbih_tua"] };\n// tasbih tua di atas tutup kotak loteng`,
      breakdownSrc: `export const LOCATIONS = [{ id: "jalan_gelap", heroProps: [{ id: "tasbih_tua" }, { id: "kotak_loteng" }] }];`,
      wordsText: "tasbih tua di atas kotak loteng",
    });
    const r = checkEpisode(ep);
    check("6. episode non-C (tasbih+kotak loteng saja) -> semua SKIP", r.every((x) => x.status === "SKIP"), JSON.stringify(r));
    check("6b. episode non-C terdeteksi bukan season C", ep.isSeasonC === false, ep.seasonCReason);
  }
  // 7. Season C tanpa day/hour -> FAIL [TIMELINE_GAP].
  {
    const ep = parseEpisodeParts({
      slug: "anak-yang-difitnah-ep2",
      storySrc: `export const STORY_CHAIN = { season: "C", episode: 2 };\n// Adi, Bu Ratna, kotak amal`,
      breakdownSrc: "",
      wordsText: "Adi dituduh mencuri uang kotak amal",
    });
    const r = checkEpisode(ep);
    check("7. season C tanpa day/hour -> FAIL timeline", fails(r, "TIMELINE_GAP"), JSON.stringify(r));
  }
  // 7b. Hari di luar 1–3 -> FAIL timeline.
  {
    const ep = mkEp({ slug: "anak-yang-difitnah-ep9", episode: 9, day: 4, hour: 19, words: "Adi menunggu sidang", kotakLocked: false });
    const r = checkEpisode(ep);
    check("7b. hari 4 (di luar 1-3) -> FAIL timeline", fails(r, "TIMELINE_GAP"), JSON.stringify(r));
  }
  // 8. Kotak amal disebut tanpa status -> FAIL [KOTAK_TANPA_STATUS].
  {
    const ep = mkEp({ slug: "anak-yang-difitnah-ep1", episode: 1, day: 1, hour: 7, words: "uang kotak amal hilang tadi pagi" });
    const r = checkEpisode(ep);
    check("8. kotak amal tanpa status -> FAIL kotak", fails(r, "KOTAK_TANPA_STATUS"), JSON.stringify(r));
  }
  // 9. Nomor episode tidak dapat ditentukan -> cek yang butuh nomor SKIP.
  {
    const ep = parseEpisodeParts({
      slug: "anak-yang-difitnah",
      storySrc: `export const STORY_CHAIN = { season: "C", day: 1, hour: 7, kotakAmalLocked: false };\n// Adi, Bu Ratna, kotak amal`,
      breakdownSrc: "",
      wordsText: "kotak amal hilang lima ratus ribu",
    });
    const r = checkEpisode(ep);
    check("9. nomor episode tak diketahui -> amount SKIP (bukan PASS diam-diam)", skips(r, "AMOUNT_LEAKED_EP1"), JSON.stringify(r));
    check("9b. nomor episode tak diketahui -> tasbih-read SKIP", skips(r, "TASBIH_READ_TOO_EARLY"), JSON.stringify(r));
  }
  // 10. Season utuh yang benar -> semua lintas PASS.
  {
    const eps = [1, 6, 10].map((n) => mkEp({
      slug: `anak-yang-difitnah-ep${n}`, episode: n, day: n === 1 ? 1 : n === 6 ? 2 : 3, hour: 7,
      words: n === 1 ? "tasbih coklat tergeletak di dekat kotak amal" : n === 6 ? "di bawah lampu terbaca inisial R" : "uangnya lima ratus ribu persis, kata Bu Ratna",
      verdict: n === 10, kotakLocked: false, tasbihFirstEp: n === 1 ? 1 : undefined,
    }));
    const r = checkSeason(eps);
    check("10. season benar: amount pertama Ep10 -> PASS", passes(r, "AMOUNT_LEAKED_EP1"), JSON.stringify(r));
    check("10b. season benar: tasbih Ep1 -> PASS", passes(r, "EVIDENCE_INTRODUCED_LATE"), JSON.stringify(r));
    check("10c. season benar: inisial R Ep6 -> PASS", passes(r, "TASBIH_READ_TOO_EARLY"), JSON.stringify(r));
    check("10d. season benar: 1 sidang di Ep10 -> PASS", passes(r, "SIDANG_GANDA"), JSON.stringify(r));
  }

  if (failures > 0) {
    console.error(`[SELF-TEST] FAIL: ${failures} case(s) failed`);
    return 1;
  }
  console.log("[SELF-TEST] PASS: all cases green");
  return 0;
}

if (
  Boolean(process.argv[1]) &&
  import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href
) {
  process.exit(runCli(process.argv.slice(2)));
}
