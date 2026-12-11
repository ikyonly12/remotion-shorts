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
 * Dua gate P2 (N-8, `~/workspace/viral-kampung/preflight-perfect-spec.md`
 * §3.4) — skema deklaratif `shots:` + `NARRATED_ENTITIES` + gate baru:
 *
 *   [CLUE_READABILITY]  tiap clue prop (kind "clue"/"red_herring" di
 *     `NARRATED_ENTITIES`) harus memproyeksikan >= 2% lebar frame DAN
 *     raycast-clear (tanpa occluder) di shot clue-nya, selama >= 30
 *     frame berturut-turut (1 detik, dihitung SETELAH dissolve masuk
 *     shot berakhir — frame dissolve tidak dihitung sebagai terbaca).
 *     Geometri: proyeksi NDC via `cameraFor` episode itu sendiri
 *     (matematika yang sama dengan `src/core/propContract.ts`
 *     `projectNdc`) + raycast slab analitik vs AABB heroProps di
 *     lokasi shot itu (pengecualian yang sama dengan `qa_ndc_subject`:
 *     carrier `support` tidak pernah mengoklusi prop yang dibawanya,
 *     dan target yang centranya berada DI DALAM box occluder —
 *     mis. tasbih di dalam loteng musala, terlihat lewat jendela —
 *     di-skip). Entitas lolos bila ADA SATU shot clue-nya yang
 *     mencapai run 30 frame. Shot clue = `shots:` yang dideklarasikan
 *     entitas itu, atau (fallback pra-migrasi) semua shot yang
 *     subject-nya prop itu. Bila `shots:` fisik heroProps JUGA
 *     dideklarasikan, tiap shot clue wajib berada di dalam jendela
 *     fisik itu (konsistensi deklarasi vs deklarasi).
 *     Kasus yang ditangkap: clue yang "ada di naskah + jadi subject"
 *     tapi tidak pernah terbaca — terlalu kecil, ketutup prop lain,
 *     atau shot-nya terlalu pendek (mis. S30 tasbih remind v2 hanya
 *     30f total, 18f pasca-dissolve — lolos HANYA karena S15 juga
 *     ada). Ep 5 asli LULUS gate ini (macro S8/S9/S14-nya memang
 *     terbaca — run 68/80/79); kegagalan ep 5 adalah struktural,
 *     dan itu ditangkap [CLUE_2_REFRAMES] + 3 gate di atas.
 *   [CLUE_2_REFRAMES]   beat Clue 2 harus mendeklarasikan
 *     `reframes: { clue1_prop, shot }` di `STORY_BEATS`, dan gate
 *     memverifikasi: (a) prop Clue 1 menjadi `subject` di shot itu,
 *     (b) keluarga kamera shot itu BERBEDA dari keluarga kamera shot
 *     Clue 1 (macro vs wide vs two-shot vs orbit vs follow vs
 *     close/medium — dibaca dari `cameraFor` case: nama helper
 *     `macroInsertShot`/`orbitArcShot`/`followTrackShot`/
 *     `crashZoomShot`/`parallaxRevealShot`, lalu fallback geometri:
 *     jarak kamera->look di tengah shot + jumlah aktor beat).
 *     Pra-migrasi (belum ada deklarasi `reframes`): gate MENURUNKAN
 *     Clue 1 = prop clue yang first-subject-shot-nya PALING AWAL,
 *     dan mencari shot reframe di jendela Clue 2 (33–60% durasi)
 *     yang subject-nya prop Clue 1 itu dengan keluarga berbeda.
 *     Kasus: ep 5 asli FAIL — tidak ada shot apa pun yang
 *     menampilkan ulang sandal kecil (Clue 1, S8) dengan framing
 *     baru di jendela Clue 2. v2 PASS (turunan): S25 banding
 *     (f1479 = 57,3%, subject `sandal_kecil`, keluarga wide) me-
 *     reframe S11 macro Clue 1. Setelah migrasi, deklarasi beat 13
 *     `reframes: { clue1_prop: "sandal_kecil_biru", shot: 25 }`
 *     menggantikan penurunan ini.
 *
 * SUMBER DATA (urutan prioritas — P2, lihat
 * `~/workspace/scratch-workflow/p2-schema.md`):
 *   1. `NARRATED_ENTITIES` di `breakdown.ts` (bila diekspor) —
 *      kamus alias deklaratif per episode.
 *   2. Kamus hardcode `MYSTERY_ENTITIES` di bawah (data uji ep 5 +
 *      v2 — fallback pra-migrasi; JANGAN tambah episode baru ke sini,
 *      deklarasikan di `breakdown.ts` episode itu).
 *   3. `shots:` fisik di heroProps `breakdown.ts` (skema kanonik di
 *      `scripts/qa_prop_gated.mjs` — JENDELA FISIK, bukan relevansi;
 *      relevansi clue tinggal di `NARRATED_ENTITIES.shots`).
 *   4. `reframes` di `STORY_BEATS` (bila ada) — menggantikan
 *      penurunan Clue 1 / pencarian jendela.
 *
 * KAMUS, BUKAN NLP — sengaja. NLP bebas sangat rapuh di sini (sinonim
 * "petasan" vs `kembang_api_kecil`; "musala" vs "mushola"; metafora &
 * negasi — "hantu" adalah tebakan SALAH, gate naif akan menuntut hantu
 * tampil; "kotak loteng" sengaja tidak boleh terlihat isinya). Gate ini
 * hanya memeriksa entitas yang DIDEKLARASIKAN di MYSTERY_ENTITIES di bawah
 * (string matching murni, tanpa model ML). Skema P2 memindahkan kamus ini
 * ke `NARRATED_ENTITIES` di `breakdown.ts` — sampai itu ada, kamus
 * hardcode ini adalah data uji untuk ep 5 + v2. `loadEpisode` membaca
 * `NARRATED_ENTITIES` dari `breakdown.ts` bila diekspor, dan memakai
 * kamus hardcode bila tidak.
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
 * - [CLUE_READABILITY] memakai AABB heroProps (kotak statis dari
 *   `breakdown.ts`), BUKAN mesh/GLB: oklusi oleh bentuk yang tidak
 *   terwakili AABB (mis. dinding dengan jendela — tasbih terlihat
 *   LEWAT jendela) tidak bisa dinilai; pasangan "centre di dalam
 *   occluder" di-skip, bukan di-FAIL-kan. Aktor TIDAK dimasukkan
 *   sebagai occluder: posisi aktor per-frame hanya ada di `world.ts`
 *   (staging per shot), bukan di `breakdown.ts` — kotak aktor statis
 *   per beat akan false-FAIL macro yang aktornya berdiri di samping
 *   prop. Oklusi clue oleh aktor tetap ditangkap [SUBJECT_OCCLUDED_NDC]
 *   (WARN) + proof set. Posisi prop DINAMIS (rombongan berjalan,
 *   lentera bergerak) juga tidak dimodelkan — posisi statis heroProps.
 * - [CLUE_2_REFRAMES] pra-migrasi MENURUNKAN Clue 1 (first-subject
 *   paling awal) — bila cerita punya 2 clue yang debut berdekatan,
 *   penurunan bisa memilih clue yang salah; deklarasi `reframes`
 *   adalah sumber kebenaran dan mematikan penurunan.
 * - Keluarga kamera "two-shot" hanya terdeteksi bila beat shot itu
 *   men-stage >= 2 aktor (speakingActor + passiveActors); shot
 *   two-shot yang aktornya di-stage di `world.ts` saja (bukan beat)
 *   jatuh ke band geometri (close/medium/wide).
 *
 * Usage:
 *   node scripts/qa_mystery.mjs <episode-dir>
 *   node scripts/qa_mystery.mjs --all
 *   node scripts/qa_mystery.mjs --self-test
 * Exit codes: 0 = PASS, 1 = FAIL, 2 = usage / bad input.
 *
 * Input: <episode-dir>/story.ts (SHOTS + TOTAL + cameraFor, via loadTs;
 * fallback regex bila load gagal — TANPA cameraFor, [CLUE_READABILITY]
 * dan [CLUE_2_REFRAMES] SKIP karena geometri tidak bisa dihitung) +
 * <episode-dir>/breakdown.ts (LOCATIONS heroProps + STORY_BEATS +
 * NARRATED_ENTITIES, via loadTs; bila tidak bisa di-load, kamus
 * hardcode dipakai dan deklarasi P2 tidak terbaca) +
 * <episode-dir>/voice/words.json (kata + speaker + timing riil).
 * Tidak membaca piksel, tidak merender.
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
    prop: "tasbih_tua",
    clueKind: "clue",
    aliases: ["tasbih"],
  },
  {
    id: "sandal_kecil",
    kind: "prop",
    subject: "sandal_kecil",
    prop: "sandal_kecil_biru",
    clueKind: "clue",
    aliases: ["sandal kecil", "sandal jepit"],
  },
  {
    id: "sandal_besar",
    kind: "prop",
    subject: "sandal_besar",
    prop: "sandal_besar_aus",
    clueKind: "clue",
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

// ── P2: [CLUE_READABILITY] + [CLUE_2_REFRAMES] ────────────────────────────
// Ambang N-8 (§3.4 preflight-perfect-spec): lebar >= 2% frame, run >= 30
// frame berturut-turut (1 dtk @30fps), dihitung SETELAH dissolve masuk.
const FRAME_W = 1080;
const ASPECT = 9 / 16;
const READABILITY_MIN_WIDTH_FRAC = 0.02;
const READABILITY_MIN_RUN = 30;
const CLUE_KINDS_READABLE = new Set(["clue", "red_herring"]);

// Proyeksi NDC — cerminan `src/core/propContract.ts` `projectNdc` (basis
// forward/right/up, tan(fov/2), aspect 9/16, z <= 0.2 = di belakang
// kamera). Diimplementasi lokal (tanpa three.js) supaya self-test murni;
// self-test memverifikasi silang terhadap projectNdc asli bila bisa
// di-load (lihat selfTest, "projectNdc cross-check").
function projectNdcPt(pt, cam) {
  const sub3 = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross3 = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm3 = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const fwd = norm3(sub3(cam.look, cam.pos));
  const right = norm3(cross3(fwd, [0, 1, 0]));
  const up = cross3(right, fwd);
  const rel = sub3(pt, cam.pos);
  const z = dot3(rel, fwd);
  if (z <= 0.2) return { x: 99, y: 99, inFront: false };
  const t = Math.tan(((cam.fov ?? 46) * 0.5 * Math.PI) / 180);
  return { x: dot3(rel, right) / (z * t * ASPECT), y: dot3(rel, up) / (z * t), inFront: true };
}

// Ray vs AABB, metode slab — semantik sama dengan `qa_occlusion.mjs` /
// `qa_raycast_coverage.mjs`: origin DI DALAM box BUKAN hit (L131b:
// shell FrontSide membiarkan kamera di dalam AABB-nya melihat tembus;
// raycast `qa_sightline` yang menangkap wall-ins sejati).
// Mengembalikan jarak t sepanjang dir, atau null bila tidak kena.
function rayBox(origin, dir, box) {
  if (pointInBox(origin, box)) return null;
  let tmin = 0;
  let tmax = Infinity;
  for (let i = 0; i < 3; i++) {
    const d = Math.abs(dir[i]) < 1e-12 ? 1e-12 : dir[i];
    const inv = 1 / d;
    let t1 = (box.min[i] - origin[i]) * inv;
    let t2 = (box.max[i] - origin[i]) * inv;
    if (t1 > t2) { const tmp = t1; t1 = t2; t2 = tmp; }
    tmin = Math.max(tmin, t1);
    tmax = Math.min(tmax, t2);
    if (tmin > tmax) return null;
  }
  return tmin;
}

function propBox(p) {
  const r = p.radius ?? 0.3;
  const h = p.height ?? 1;
  const y = p.y ?? 0;
  return { min: [p.x - r, y, p.z - r], max: [p.x + r, y + h, p.z + r] };
}

function pointInBox(pt, box) {
  return pt[0] >= box.min[0] && pt[0] <= box.max[0]
    && pt[1] >= box.min[1] && pt[1] <= box.max[1]
    && pt[2] >= box.min[2] && pt[2] <= box.max[2];
}

// Resolusi id heroProps: cocok persis dulu, lalu SATU-SATUNYA id yang
// berawalan `<subject>_` (ep 5 asli: subject `sandal_kecil` ->
// heroProps `sandal_kecil_rapih`; v2: `sandal_kecil_biru`). Ambigu
// (dua kandidat) atau tidak ada -> null (caller FAIL/SKIP jujur).
function resolvePropId(heroPropsById, subjectOrProp) {
  if (!subjectOrProp) return null;
  if (heroPropsById[subjectOrProp]) return subjectOrProp;
  const cands = Object.keys(heroPropsById).filter((id) => id.startsWith(`${subjectOrProp}_`));
  return cands.length === 1 ? cands[0] : null;
}

// Parser nilai `shots:` — gramatika kanonik di `scripts/qa_prop_gated.mjs`
// (jendela FISIK). Mengembalikan Set nomor shot, atau { error }.
// `totalShots` = jumlah shot (SHOTS.length). "always" = semua shot.
function parseShotsValue(value, totalShots) {
  if (Array.isArray(value)) {
    const bad = value.find((v) => !Number.isInteger(v) || v < 1);
    if (bad !== undefined) return { error: `shots: berisi nilai bukan nomor shot: ${JSON.stringify(bad)}` };
    return { set: new Set(value) };
  }
  if (typeof value === "string") {
    if (value === "always") return { set: new Set(Array.from({ length: totalShots }, (_, i) => i + 1)) };
    let m = value.match(/^>=(\d+)$/);
    if (m) return { set: new Set(Array.from({ length: totalShots - Number(m[1]) + 1 }, (_, i) => i + Number(m[1]))) };
    m = value.match(/^<=(\d+)$/);
    if (m) return { set: new Set(Array.from({ length: Number(m[1]) }, (_, i) => i + 1)) };
    m = value.match(/^(\d+)\.\.(\d+)$/);
    if (m) {
      const [a, b] = [Number(m[1]), Number(m[2])];
      if (a > b) return { error: `shots: range terbalik "${value}"` };
      return { set: new Set(Array.from({ length: b - a + 1 }, (_, i) => i + a)) };
    }
    return { error: `shots: nilai string tidak dikenal "${value}" (boleh: "always" | ">=N" | "<=N" | "N..M")` };
  }
  return { error: `shots: tipe tidak dikenal (${typeof value})` };
}

// Sumber entitas: NARRATED_ENTITIES deklaratif di breakdown.ts bila ada,
// kamus hardcode bila tidak. Mengembalikan { entities, source, errors }
// — errors = entri deklaratif yang malformed (fail-closed: data rusak
// adalah FAIL, bukan SKIP diam-diam).
function resolveEntities(breakdownMod) {
  const declared = breakdownMod?.NARRATED_ENTITIES;
  if (Array.isArray(declared) && declared.length) {
    const errors = [];
    const entities = [];
    for (const [i, e] of declared.entries()) {
      if (!e || typeof e !== "object") { errors.push(`NARRATED_ENTITIES[${i}] bukan objek`); continue; }
      if (!Array.isArray(e.alias) || !e.alias.length || e.alias.some((a) => typeof a !== "string" || !a.trim())) {
        errors.push(`NARRATED_ENTITIES[${i}] (${e.prop ?? "?"}): alias wajib array string tak-kosong`);
        continue;
      }
      if (typeof e.prop !== "string" || !e.prop.trim()) { errors.push(`NARRATED_ENTITIES[${i}]: prop wajib string tak-kosong`); continue; }
      const kind = e.kind ?? "clue";
      if (!["clue", "red_herring", "answer", "voice"].includes(kind)) {
        errors.push(`NARRATED_ENTITIES[${i}] (${e.prop}): kind "${kind}" tidak dikenal (clue|red_herring|answer|voice)`);
        continue;
      }
      if (e.shots !== undefined && (!Array.isArray(e.shots) || e.shots.some((s) => !Number.isInteger(s) || s < 1))) {
        errors.push(`NARRATED_ENTITIES[${i}] (${e.prop}): shots wajib array nomor shot`);
        continue;
      }
      entities.push({
        id: e.prop,
        kind: "prop",
        subject: e.subject ?? e.prop,
        prop: e.prop,
        clueKind: kind,
        aliases: e.alias,
        shots: e.shots,
      });
    }
    return { entities, source: "NARRATED_ENTITIES (breakdown.ts)", errors };
  }
  return {
    entities: MYSTERY_ENTITIES.filter((e) => e.kind === "prop"),
    source: "kamus hardcode MYSTERY_ENTITIES (fallback pra-P2)",
    errors: [],
  };
}

// Shot clue sebuah entitas: `shots:` deklaratif entitas itu, atau semua
// shot yang subject-nya prop itu (proxy pra-P2).
function clueShotsFor(entity, shots) {
  if (Array.isArray(entity.shots) && entity.shots.length) {
    return entity.shots.map((id) => shots.find((s) => s.id === id)).filter(Boolean);
  }
  return shots.filter((s) => s.subject === entity.subject);
}

// Satu frame "terbaca"? centre di frame + lebar proyeksi >= 2% lebar
// frame + ray kamera->centre tidak mengenai occluder lebih dulu.
function frameReadable(prop, box, occluders, cam) {
  const centre = [prop.x, (prop.y ?? 0) + (prop.height ?? 0.1) / 2, prop.z];
  const c = projectNdcPt(centre, cam);
  if (!c.inFront || Math.abs(c.x) > 1 || Math.abs(c.y) > 1) {
    return { ok: false, reason: `centre di luar frame (ndc ${c.x.toFixed(2)},${c.y.toFixed(2)})` };
  }
  let x0 = Infinity;
  let x1 = -Infinity;
  let nFront = 0;
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
    const pt = [
      box.min[0] + ((sx + 1) / 2) * (box.max[0] - box.min[0]),
      box.min[1] + ((sy + 1) / 2) * (box.max[1] - box.min[1]),
      box.min[2] + ((sz + 1) / 2) * (box.max[2] - box.min[2]),
    ];
    const n = projectNdcPt(pt, cam);
    if (!n.inFront) continue;
    nFront++;
    const px = ((n.x + 1) / 2) * FRAME_W;
    x0 = Math.min(x0, px);
    x1 = Math.max(x1, px);
  }
  // < 2 sudut di depan kamera + centre di depan = macro yang memenuhi
  // frame (prop sangat dekat) — lebar dianggap lolos, bukan 0.
  const widthPx = nFront >= 2 ? x1 - x0 : Infinity;
  if (widthPx < READABILITY_MIN_WIDTH_FRAC * FRAME_W) {
    return { ok: false, reason: `lebar proyeksi ${Math.round(widthPx)}px < ${Math.round(READABILITY_MIN_WIDTH_FRAC * FRAME_W)}px (2% frame)` };
  }
  const dir = [centre[0] - cam.pos[0], centre[1] - cam.pos[1], centre[2] - cam.pos[2]];
  const dist = Math.hypot(dir[0], dir[1], dir[2]);
  const dn = [dir[0] / dist, dir[1] / dist, dir[2] / dist];
  for (const o of occluders) {
    if (o.id === prop.id) continue;
    if (pointInBox(centre, o.box)) continue; // tertanam di occluder (jendela loteng)
    if (prop.support && prop.support.targetId === o.id) continue; // carrier sendiri
    const t = rayBox(cam.pos, dn, o.box);
    if (t !== null && t < dist - 1e-6) {
      return { ok: false, reason: `raycast terhalang ${o.id} (t=${t.toFixed(2)}m < ${dist.toFixed(2)}m)` };
    }
  }
  return { ok: true, reason: "", widthPx };
}

// Run terbaca terpanjang dalam satu shot (frame pasca-dissolve saja).
// Mengembalikan { best, firstBad } — firstBad = frame gagal pertama.
function readableRun(prop, shot, occluders, cameraFor) {
  const box = propBox(prop);
  const diss = shot.dissolveFrames ?? 0;
  let run = 0;
  let best = 0;
  let firstBad = null;
  for (let f = shot.a + diss; f < shot.b; f++) {
    const cam = cameraFor(shot.id, f);
    const r = frameReadable(prop, box, occluders, cam);
    if (r.ok) {
      run++;
      if (run > best) best = run;
    } else {
      if (!firstBad) firstBad = { f, reason: r.reason };
      run = 0;
    }
  }
  return { best, firstBad, framesChecked: shot.b - (shot.a + diss) };
}

function checkClueReadability({ shots, total, words, cameraFor, breakdown }) {
  const results = [];
  if (typeof cameraFor !== "function") {
    return [{
      code: "CLUE_READABILITY", entity: "(semua clue)", status: "SKIP",
      detail: "cameraFor tidak tersedia (story.ts gagal di-load, fallback regex) — geometri tidak bisa dihitung",
    }];
  }
  const { entities, source, errors } = resolveEntities(breakdown);
  const declaredMode = source.startsWith("NARRATED_ENTITIES");
  // Relevansi (hanya untuk kamus fallback): entitas yang TIDAK PERNAH
  // jadi subject shot DAN tidak disebut di narasi bukan bagian misteri
  // episode ini — SKIP, bukan FAIL (episode non-misteri tidak boleh
  // di-FAIL-kan kamus ep 5). Mode deklaratif selalu relevan.
  const allText = words ? norm(words.map((w) => w.word ?? "").join(" ")) : "";
  const isRelevant = (ent) =>
    declaredMode
    || shots.some((s) => s.subject === (ent.subject ?? ent.prop))
    || (ent.aliases ?? []).some((a) => allText.includes(norm(a)));
  for (const err of errors) {
    results.push({ code: "CLUE_READABILITY", entity: "(skema)", status: "FAIL", detail: err });
  }
  const heroPropsById = {};
  const locOfProp = {};
  for (const loc of breakdown?.LOCATIONS ?? []) {
    for (const p of loc.heroProps ?? []) { heroPropsById[p.id] = p; locOfProp[p.id] = loc.id; }
  }
  for (const b of breakdown?.STORY_BEATS ?? []) {
    for (const p of b.heroProps ?? []) { heroPropsById[p.id] = p; locOfProp[p.id] = b.locationId; }
  }
  for (const ent of entities) {
    if (ent.kind === "voice") continue; // suara: urusan [NARRATED_NOT_SHOWN]
    if (!isRelevant(ent)) {
      results.push({
        code: "CLUE_READABILITY", entity: ent.id, status: "SKIP",
        detail: `tidak relevan untuk episode ini (tidak pernah jadi subject shot, tidak disebut di narasi) — kamus fallback pra-P2`,
      });
      continue;
    }
    if (ent.clueKind === "answer" && !Array.isArray(ent.shots)) {
      results.push({
        code: "CLUE_READABILITY", entity: ent.id, status: "SKIP",
        detail: `kind "answer" tanpa shots: deklaratif — jawaban diungkap episode berikut, wajar tidak tampil di episode ini`,
      });
      continue;
    }
    if (!CLUE_KINDS_READABLE.has(ent.clueKind) && ent.clueKind !== "answer") {
      results.push({ code: "CLUE_READABILITY", entity: ent.id, status: "SKIP", detail: `kind "${ent.clueKind}" bukan clue/red_herring/answer` });
      continue;
    }
    // Resolusi id heroProps: coba `prop` dulu (namespace heroProps),
    // lalu `subject` (namespace SHOTS) — kamus fallback memakai id v2
    // (`sandal_kecil_biru`) sementara ep 5 asli memakai
    // `sandal_kecil_rapih`; keduanya cocok via prefix `sandal_kecil`.
    const propId = resolvePropId(heroPropsById, ent.prop)
      ?? resolvePropId(heroPropsById, ent.subject);
    if (!propId) {
      results.push({
        code: "CLUE_READABILITY", entity: ent.id, status: "FAIL",
        detail: `prop "${ent.prop ?? ent.subject}" tidak ditemukan di breakdown.ts heroProps (sumber: ${source}) — deklarasi menunjuk prop yang tidak ada`,
      });
      continue;
    }
    const prop = heroPropsById[propId];
    if (Array.isArray(ent.shots)) {
      const missing = ent.shots.filter((id) => !shots.some((s) => s.id === id));
      if (missing.length) {
        results.push({
          code: "CLUE_READABILITY", entity: ent.id, status: "FAIL",
          detail: `shots: deklaratif menunjuk shot yang tidak ada di SHOTS: ${missing.map((s) => `S${s}`).join(",")}`,
        });
        continue;
      }
    }
    const clueShots = clueShotsFor(ent, shots);
    if (!clueShots.length) {
      results.push({
        code: "CLUE_READABILITY", entity: ent.id, status: "FAIL",
        detail: `clue tanpa gambar: tidak ada shot clue yang dapat ditentukan untuk "${propId}" (bukan subject shot mana pun, tanpa shots: deklaratif) — kelas ep 5 asli`,
      });
      continue;
    }
    // Konsistensi deklarasi-vs-deklarasi: shot clue wajib di dalam
    // jendela FISIK heroProps shots: bila keduanya dideklarasikan.
    const physRaw = prop.shots;
    let physSet = null;
    let physError = null;
    if (physRaw !== undefined) {
      const parsed = parseShotsValue(physRaw, shots.length);
      if (parsed.error) physError = parsed.error;
      else physSet = parsed.set;
    }
    if (physError) {
      results.push({ code: "CLUE_READABILITY", entity: ent.id, status: "FAIL", detail: `heroProps "${propId}" shots: tidak valid: ${physError}` });
      continue;
    }
    if (physSet && Array.isArray(ent.shots)) {
      const outside = ent.shots.filter((s) => !physSet.has(s));
      if (outside.length) {
        results.push({
          code: "CLUE_READABILITY", entity: ent.id, status: "FAIL",
          detail: `shot clue ${outside.map((s) => `S${s}`).join(",")} di luar jendela fisik heroProps "${propId}" shots: ${JSON.stringify(physRaw)} — deklarasi bertentangan`,
        });
        continue;
      }
    }
    // Occluder = heroProps di lokasi yang sama dengan shot (scene shot
    // == id lokasi; bila tidak ada lokasi yang cocok, semua heroProps).
    const perShot = [];
    for (const shot of clueShots) {
      const locProps = Object.entries(heroPropsById)
        .filter(([, p]) => !shot.scene || !locOfProp[p.id] || locOfProp[p.id] === shot.scene)
        .map(([id, p]) => ({ id, box: propBox(p) }));
      const occluders = locProps.length ? locProps : Object.entries(heroPropsById).map(([id, p]) => ({ id, box: propBox(p) }));
      const { best, firstBad } = readableRun(prop, shot, occluders, cameraFor);
      perShot.push({ shot: shot.id, best, firstBad });
    }
    const passed = perShot.find((p) => p.best >= READABILITY_MIN_RUN);
    const summary = perShot.map((p) => `S${p.shot}: run ${p.best}${p.firstBad ? ` (gagal pertama f${p.firstBad.f}: ${p.firstBad.reason})` : ""}`).join("; ");
    if (passed) {
      results.push({
        code: "CLUE_READABILITY", entity: ent.id, status: "PASS",
        detail: `"${propId}" terbaca >= ${READABILITY_MIN_RUN}f berturut-turut di S${passed.shot} (run ${passed.best}) — ${summary} (sumber: ${source})`,
      });
    } else {
      results.push({
        code: "CLUE_READABILITY", entity: ent.id, status: "FAIL",
        detail: `"${propId}" tidak pernah terbaca ${READABILITY_MIN_RUN}f berturut-turut di shot clue-nya — ${summary} (sumber: ${source})`,
      });
    }
  }
  if (!results.length) {
    results.push({ code: "CLUE_READABILITY", entity: "(semua clue)", status: "SKIP", detail: "tidak ada entitas clue di kamus" });
  }
  return results;
}

// ── [CLUE_2_REFRAMES] ─────────────────────────────────────────────────────

// Ambil blok `case N:` dari sumber story.ts (sampai `case`/`default:`
// berikutnya). Dipakai untuk membaca keluarga kamera dari kode.
function caseBlock(storySrc, shotId) {
  if (!storySrc) return "";
  const re = new RegExp(`\\bcase\\s+${shotId}\\s*:`);
  const m = storySrc.match(re);
  if (!m) return "";
  const start = m.index;
  const rest = storySrc.slice(start);
  const next = rest.slice(10).search(/\bcase\s+\d+\s*:|\bdefault\s*:/);
  return next === -1 ? rest : rest.slice(0, 10 + next);
}

// Keluarga kamera sebuah shot: nama helper di case dulu, lalu fallback
// geometri (jarak kamera->look di tengah shot + jumlah aktor beat).
function cameraFamily(shotId, { storySrc, shots, cameraFor, shotBeats, beatsById }) {
  const block = caseBlock(storySrc, shotId);
  if (/macroInsertShot/.test(block)) return { family: "macro", via: "cameraFor case: macroInsertShot" };
  if (/orbitArcShot/.test(block)) return { family: "orbit", via: "cameraFor case: orbitArcShot" };
  if (/followTrackShot/.test(block)) return { family: "follow", via: "cameraFor case: followTrackShot" };
  if (/crashZoomShot/.test(block)) return { family: "crash-zoom", via: "cameraFor case: crashZoomShot" };
  if (/parallaxRevealShot/.test(block)) return { family: "parallax", via: "cameraFor case: parallaxRevealShot" };
  const shot = shots.find((s) => s.id === shotId);
  if (!shot || typeof cameraFor !== "function") return { family: "unknown", via: "case tidak dikenal + tanpa cameraFor" };
  const mid = Math.floor((shot.a + shot.b) / 2);
  const cam = cameraFor(shotId, mid);
  const dist = Math.hypot(cam.pos[0] - cam.look[0], cam.pos[1] - cam.look[1], cam.pos[2] - cam.look[2]);
  const beatId = shotBeats?.[shotId];
  const beat = beatId !== undefined ? beatsById?.[beatId] : null;
  const nActors = beat ? (beat.speakingActor ? 1 : 0) + (beat.passiveActors?.length ?? 0) : 0;
  if (nActors >= 2 && dist < 6) return { family: "two-shot", via: `geom: ${nActors} aktor di beat + dist ${dist.toFixed(1)}m` };
  if (dist < 2) return { family: "close", via: `geom: dist ${dist.toFixed(1)}m` };
  if (dist < 3.5) return { family: "medium", via: `geom: dist ${dist.toFixed(1)}m` };
  return { family: "wide", via: `geom: dist ${dist.toFixed(1)}m` };
}

function checkClue2Reframes({ shots, total, words, cameraFor, storySrc, breakdown }) {
  const results = [];
  const beats = breakdown?.STORY_BEATS ?? [];
  const beatsById = Object.fromEntries(beats.map((b) => [b.id, b]));
  const shotBeats = breakdown?.SHOT_BEATS ?? null;
  const famCtx = { storySrc, shots, cameraFor, shotBeats, beatsById };
  const { entities, source } = resolveEntities(breakdown);
  const declaredMode = source.startsWith("NARRATED_ENTITIES");
  const clueEnts = entities.filter((e) => e.kind === "prop" && e.clueKind === "clue");

  const verifyOne = (clue1Prop, reframeShotId, via) => {
    const ent = clueEnts.find((e) => e.prop === clue1Prop)
      ?? clueEnts.find((e) => e.subject === clue1Prop)
      ?? entities.find((e) => e.prop === clue1Prop);
    if (!ent) {
      return { code: "CLUE_2_REFRAMES", entity: clue1Prop, status: "FAIL", detail: `${via}: clue1_prop "${clue1Prop}" tidak dikenal (bukan prop/entitas clue di ${source})` };
    }
    const subject = ent.subject ?? ent.prop;
    const clue1Shot = Array.isArray(ent.shots) && ent.shots.length
      ? shots.find((s) => s.id === ent.shots[0])
      : firstSubjectShot(shots, subject);
    if (!clue1Shot) {
      return { code: "CLUE_2_REFRAMES", entity: ent.id, status: "FAIL", detail: `${via}: Clue 1 "${subject}" tidak punya shot (bukan subject shot mana pun, tanpa shots: deklaratif)` };
    }
    const reframeShot = shots.find((s) => s.id === reframeShotId);
    if (!reframeShot) {
      return { code: "CLUE_2_REFRAMES", entity: ent.id, status: "FAIL", detail: `${via}: shot reframe S${reframeShotId} tidak ada di SHOTS` };
    }
    if (reframeShot.subject !== subject) {
      return {
        code: "CLUE_2_REFRAMES", entity: ent.id, status: "FAIL",
        detail: `${via}: S${reframeShotId} subject-nya "${reframeShot.subject ?? "?"}", bukan prop Clue 1 "${subject}" — Clue 1 tidak menjadi subject di shot reframe`,
      };
    }
    const fam1 = cameraFamily(clue1Shot.id, famCtx);
    const fam2 = cameraFamily(reframeShotId, famCtx);
    if (fam1.family === "unknown" || fam2.family === "unknown") {
      return { code: "CLUE_2_REFRAMES", entity: ent.id, status: "SKIP", detail: `${via}: keluarga kamera tidak dapat ditentukan (S${clue1Shot.id}: ${fam1.via}; S${reframeShotId}: ${fam2.via})` };
    }
    if (fam1.family === fam2.family) {
      return {
        code: "CLUE_2_REFRAMES", entity: ent.id, status: "FAIL",
        detail: `${via}: S${reframeShotId} memang subject "${subject}", tapi keluarga kameranya SAMA dengan shot Clue 1 S${clue1Shot.id} (${fam1.family} — ${fam1.via} vs ${fam2.via}) — reframe wajib framing BERBEDA`,
      };
    }
    return {
      code: "CLUE_2_REFRAMES", entity: ent.id, status: "PASS",
      detail: `${via}: S${reframeShotId} subject "${subject}" + keluarga ${fam2.family} (${fam2.via}) BERBEDA dari shot Clue 1 S${clue1Shot.id} (${fam1.family} — ${fam1.via})`,
    };
  };

  // Jalur deklaratif: tiap beat yang mendeklarasikan reframes diverifikasi.
  const declared = beats
    .filter((b) => b.reframes && typeof b.reframes === "object")
    .map((b) => ({ beat: b, ref: b.reframes }));
  if (declared.length) {
    for (const { beat, ref } of declared) {
      if (typeof ref.clue1_prop !== "string" || !Number.isInteger(ref.shot)) {
        results.push({
          code: "CLUE_2_REFRAMES", entity: `beat ${beat.id}`, status: "FAIL",
          detail: `beat ${beat.id} reframes malformed (butuh { clue1_prop: string, shot: number }, dapat ${JSON.stringify(ref)})`,
        });
        continue;
      }
      results.push(verifyOne(ref.clue1_prop, ref.shot, `deklarasi beat ${beat.id} "${beat.label ?? ""}"`));
    }
    return results;
  }

  // Jalur turunan (pra-migrasi): Clue 1 = prop clue yang first-subject-
  // shot-nya paling awal; cari shot reframe di jendela Clue 2 (33–60%).
  // Penjaga relevansi (kamus fallback): Clue 1 wajib disebut di narasi
  // — episode non-misteri yang kebetulan punya shot subject sandal
  // tidak boleh di-FAIL-kan struktur misteri.
  const allText = words ? norm(words.map((w) => w.word ?? "").join(" ")) : "";
  const withFirst = clueEnts
    .map((e) => ({ ent: e, first: firstSubjectShot(shots, e.subject ?? e.prop) }))
    .filter((x) => x.first)
    .filter((x) => declaredMode || (x.ent.aliases ?? []).some((a) => allText.includes(norm(a))));
  if (!withFirst.length) {
    return [{
      code: "CLUE_2_REFRAMES", entity: "(clue 1)", status: "SKIP",
      detail: `tidak ada entitas clue yang pernah jadi subject shot (dan disebut di narasi) — Clue 1 tidak dapat diturunkan; deklarasikan reframes + NARRATED_ENTITIES (sumber: ${source})`,
    }];
  }
  withFirst.sort((a, b) => a.first.a - b.first.a);
  const { ent: clue1, first: clue1Shot } = withFirst[0];
  const subject = clue1.subject ?? clue1.prop;
  const fam1 = cameraFamily(clue1Shot.id, famCtx);
  const winA = (CLUE2_WINDOW[0] / 100) * total;
  const winB = (CLUE2_WINDOW[1] / 100) * total;
  const candidates = shots.filter(
    (s) => s.id !== clue1Shot.id && s.a >= winA && s.a <= winB && s.subject === subject,
  );
  for (const cand of candidates) {
    const fam2 = cameraFamily(cand.id, famCtx);
    if (fam2.family !== "unknown" && fam2.family !== fam1.family) {
      return [{
        code: "CLUE_2_REFRAMES", entity: clue1.id, status: "PASS",
        detail: `turunan (belum ada deklarasi reframes — migrasi P2): S${cand.id} (f${cand.a} = ${(cand.a / total * 100).toFixed(1)}%, dalam jendela Clue 2 ${CLUE2_WINDOW[0]}–${CLUE2_WINDOW[1]}%) subject "${subject}" + keluarga ${fam2.family} (${fam2.via}) BERBEDA dari Clue 1 S${clue1Shot.id} (${fam1.family} — ${fam1.via})`,
      }];
    }
  }
  return [{
    code: "CLUE_2_REFRAMES", entity: clue1.id, status: "FAIL",
    detail: `turunan (belum ada deklarasi reframes — migrasi P2): Clue 1 "${subject}" (S${clue1Shot.id}, ${fam1.family}) TIDAK PERNAH ditampilkan ulang dengan framing berbeda di jendela Clue 2 (f${Math.round(winA)}–f${Math.round(winB)}): shot subject "${subject}" di jendela itu: ${candidates.length ? candidates.map((s) => `S${s.id}`).join(",") + " (keluarga sama)" : "(tidak ada)"} — misteri tanpa reframe visual`,
  }];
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
    ...checkClueReadability(data),
    ...checkClue2Reframes(data),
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
  const breakdownPath = path.join(episodeDir, "breakdown.ts");
  if (!fs.existsSync(storyPath)) throw new Error(`story.ts tidak ada: ${storyPath}`);
  if (!fs.existsSync(wordsPath)) throw new Error(`words.json tidak ada: ${wordsPath}`);
  let shots;
  let total;
  let cameraFor;
  let storySrc = "";
  try {
    storySrc = fs.readFileSync(storyPath, "utf8");
  } catch { /* case-block parsing tidak tersedia — family jadi geom/unknown */ }
  try {
    const mod = loadTs(storyPath);
    shots = mod.SHOTS;
    total = mod.TOTAL;
    cameraFor = typeof mod.cameraFor === "function" ? mod.cameraFor : undefined;
    if (!Array.isArray(shots) || typeof total !== "number") throw new Error("SHOTS/TOTAL tidak lengkap dari loadTs");
  } catch (err) {
    const fb = loadStoryFallback(storyPath);
    shots = fb.shots;
    total = fb.total;
    cameraFor = undefined;
    console.warn(`[qa_mystery] loadTs gagal (${err.message}) — fallback regex dipakai; [CLUE_READABILITY] + [CLUE_2_REFRAMES] SKIP (tanpa cameraFor)`);
  }
  let breakdown = {};
  if (fs.existsSync(breakdownPath)) {
    try {
      const mod = loadTs(breakdownPath);
      breakdown = {
        LOCATIONS: mod.LOCATIONS ?? [],
        STORY_BEATS: mod.STORY_BEATS ?? mod.BEATS ?? [],
        SHOT_BEATS: mod.SHOT_BEATS ?? null,
        NARRATED_ENTITIES: mod.NARRATED_ENTITIES,
      };
    } catch (err) {
      console.warn(`[qa_mystery] breakdown.ts gagal di-load (${err.message}) — deklarasi P2 tidak terbaca, kamus hardcode dipakai`);
      breakdown = {};
    }
  } else {
    console.warn(`[qa_mystery] breakdown.ts tidak ada — kamus hardcode dipakai`);
  }
  const words = JSON.parse(fs.readFileSync(wordsPath, "utf8"));
  if (!Array.isArray(words)) throw new Error("words.json bukan array");
  return { shots, total, words, cameraFor, storySrc, breakdown };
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

  console.log("[self-test] CLUE_READABILITY");
  {
    // Kamera tetap: prop 0,6 m di jarak 5 m, tanpa occluder, shot 40f.
    const prop = { id: "sandal_kecil_biru", x: 0, y: 0.15, z: 0, radius: 0.3, height: 0.12 };
    const camFor = () => ({ pos: [0, 1.5, 5], look: [0, 0.2, 0], fov: 50 });
    const shots = [{ id: 11, a: 100, b: 140, scene: "jalan", subject: "sandal_kecil", dissolveFrames: 0 }];
    const bd = { LOCATIONS: [{ id: "jalan", heroProps: [prop] }], STORY_BEATS: [] };
    const r = checkClueReadability({ shots, total: 1000, words: [], cameraFor: camFor, breakdown: { ...bd, NARRATED_ENTITIES: [{ alias: ["sandal kecil"], prop: "sandal_kecil_biru", shots: [11], kind: "clue" }] } });
    assert("clue lebar + clear 40f -> PASS", r[0].status === "PASS", JSON.stringify(r[0]));
  }
  {
    // Prop terlalu kecil: radius 0,01 m di jarak 8 m -> lebar < 21,6px.
    const prop = { id: "tasbih_tua", x: 0, y: 2.6, z: 0, radius: 0.01, height: 0.02 };
    const camFor = () => ({ pos: [0, 2.6, 8], look: [0, 2.6, 0], fov: 40 });
    const shots = [{ id: 15, a: 100, b: 140, scene: "jalan", subject: "tasbih_tua", dissolveFrames: 0 }];
    const bd = {
      LOCATIONS: [{ id: "jalan", heroProps: [prop] }], STORY_BEATS: [],
      NARRATED_ENTITIES: [{ alias: ["tasbih"], prop: "tasbih_tua", shots: [15], kind: "clue" }],
    };
    const r = checkClueReadability({ shots, total: 1000, words: [], cameraFor: camFor, breakdown: bd });
    assert("clue terlalu kecil (<2% frame) -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    // Oklusi di tengah shot: kamera pindah sisi di f+20 (dinding di
    // antara) -> run terpanjang 20 < 30 -> FAIL.
    const prop = { id: "sandal_kecil_biru", x: 0, y: 0.15, z: 0, radius: 0.3, height: 0.12 };
    const wall = { id: "dinding", x: 0, y: 0, z: 1.5, radius: 1, height: 2 };
    const camFor = (shotId, f) => (f < 120
      ? { pos: [0, 1.5, -5], look: [0, 0.2, 0], fov: 50 }
      : { pos: [0, 1.5, 5], look: [0, 0.2, 0], fov: 50 });
    const shots = [{ id: 11, a: 100, b: 140, scene: "jalan", subject: "sandal_kecil", dissolveFrames: 0 }];
    const bd = {
      LOCATIONS: [{ id: "jalan", heroProps: [prop, wall] }], STORY_BEATS: [],
      NARRATED_ENTITIES: [{ alias: ["sandal kecil"], prop: "sandal_kecil_biru", shots: [11], kind: "clue" }],
    };
    const r = checkClueReadability({ shots, total: 1000, words: [], cameraFor: camFor, breakdown: bd });
    assert("clue teroklusi di tengah shot (run max 20) -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    // Entitas clue tanpa shot sama sekali -> FAIL (clue tanpa gambar).
    const shots = [{ id: 1, a: 0, b: 100, scene: "jalan", subject: "pak_rt" }];
    const bd = {
      LOCATIONS: [{ id: "jalan", heroProps: [{ id: "tasbih_tua", x: 0, y: 2.6, z: 0, radius: 0.15, height: 0.08 }] }],
      STORY_BEATS: [],
      NARRATED_ENTITIES: [{ alias: ["tasbih"], prop: "tasbih_tua", kind: "clue" }],
    };
    const r = checkClueReadability({ shots, total: 1000, words: [], cameraFor: () => ({ pos: [0, 1.5, 5], look: [0, 0.2, 0], fov: 50 }), breakdown: bd });
    assert("clue tanpa shot clue -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    // kind answer tanpa shots: -> SKIP (jawaban episode berikut).
    const shots = [{ id: 1, a: 0, b: 100, scene: "jalan", subject: "pak_rt" }];
    const bd = {
      LOCATIONS: [{ id: "jalan", heroProps: [{ id: "kotak_loteng", x: 0, y: 2.4, z: 0, radius: 0.4, height: 0.3 }] }],
      STORY_BEATS: [],
      NARRATED_ENTITIES: [{ alias: ["kotak loteng"], prop: "kotak_loteng", kind: "answer" }],
    };
    const r = checkClueReadability({ shots, total: 1000, words: [], cameraFor: () => ({ pos: [0, 1.5, 5], look: [0, 0.2, 0], fov: 50 }), breakdown: bd });
    assert("kind answer tanpa shots -> SKIP", r[0].status === "SKIP", JSON.stringify(r[0]));
  }
  {
    // shots: deklaratif menunjuk shot yang tidak ada -> FAIL.
    const shots = [{ id: 1, a: 0, b: 100, scene: "jalan", subject: "pak_rt" }];
    const bd = {
      LOCATIONS: [{ id: "jalan", heroProps: [{ id: "tasbih_tua", x: 0, y: 2.6, z: 0, radius: 0.15, height: 0.08 }] }],
      STORY_BEATS: [],
      NARRATED_ENTITIES: [{ alias: ["tasbih"], prop: "tasbih_tua", shots: [99], kind: "clue" }],
    };
    const r = checkClueReadability({ shots, total: 1000, words: [], cameraFor: () => ({ pos: [0, 1.5, 5], look: [0, 0.2, 0], fov: 50 }), breakdown: bd });
    assert("shots: deklaratif menunjuk S99 yang tidak ada -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    // parseShotsValue: gramatika qa_prop_gated.
    assert('shots "always" -> semua shot', parseShotsValue("always", 5).set.size === 5);
    assert('shots ">=28" -> 28..38 (total 38)', parseShotsValue(">=28", 38).set.size === 11 && parseShotsValue(">=28", 38).set.has(38));
    assert('shots "28..35" -> 8 shot', parseShotsValue("28..35", 38).set.size === 8);
    assert('shots [11,25] -> 2 shot', parseShotsValue([11, 25], 38).set.size === 2);
    assert('shots "bogus" -> error', Boolean(parseShotsValue("bogus", 38).error));
  }
  {
    // projectNdcPt silang vs propContract asli (bila bisa di-load).
    try {
      const pc = loadTs(path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "core", "propContract.ts"));
      const cams = [
        { pos: [0, 1.5, 5], look: [0, 0.2, 0], fov: 50 },
        { pos: [-1, 1.4, -6], look: [-0.25, 0.15, -10.5], fov: 50 },
      ];
      const pts = [[0, 0.2, 0], [-1, 0.15, -10], [2, 1, -8]];
      let maxErr = 0;
      for (const cam of cams) for (const pt of pts) {
        const a = projectNdcPt(pt, cam);
        const b = pc.projectNdc(pt, cam, 9 / 16);
        maxErr = Math.max(maxErr, Math.abs(a.x - b.x), Math.abs(a.y - b.y), a.inFront === b.inFront ? 0 : 1);
      }
      assert("projectNdcPt == propContract.projectNdc (err < 1e-9)", maxErr < 1e-9, `maxErr=${maxErr}`);
    } catch (err) {
      console.log(`  SKIP projectNdc cross-check (propContract tidak bisa di-load: ${err.message})`);
    }
  }

  console.log("[self-test] CLUE_2_REFRAMES");
  {
    // Sintetis v2-like, jalur turunan: Clue 1 macro S11, reframe wide S25.
    const shots = [
      { id: 11, a: 681, b: 755, scene: "jalan", subject: "sandal_kecil" },
      { id: 25, a: 1479, b: 1524, scene: "jalan", subject: "sandal_kecil" },
    ];
    const storySrc = [
      "case 11: return driftCam(fullCam(macroInsertShot({ target: [-1.0, 0.15, -10.0], offset: [0.1, 0.35, 1.4], fov: 40 })), u, { push: 0.05 });",
      "case 25: return driftCam(fullCam({ pos: [-0.25, 1.4, -6.0], look: [-0.25, 0.15, -10.5], fov: 50 }), u, { push: 0.05 });",
    ].join("\n");
    const camFor = (id) => (id === 11
      ? { pos: [-0.9, 0.5, -8.6], look: [-1.0, 0.15, -10.0], fov: 40 }
      : { pos: [-0.25, 1.4, -6.0], look: [-0.25, 0.15, -10.5], fov: 50 });
    const words = mkWords([{ line: 0, speaker: "narrator", text: "sandal kecil berbaris rapih", s: 20, e: 23 }]);
    const r = checkClue2Reframes({ shots, total: 2580, words, cameraFor: camFor, storySrc, breakdown: {} });
    assert("turunan v2-like: S25 wide reframe S11 macro -> PASS", r[0].status === "PASS", JSON.stringify(r[0]));
  }
  {
    // Sintetis ep5-like, jalur turunan: tidak ada reframe -> FAIL.
    const shots = [
      { id: 8, a: 788, b: 868, scene: "jalan", subject: "sandal_kecil" },
      { id: 9, a: 868, b: 956, scene: "jalan", subject: "sandal_besar" },
    ];
    const storySrc = [
      "case 8: return driftCam(fullCam(macroInsertShot({ target: [-1.0, 0.15, -10.0], offset: [0.1, 0.35, 1.4], fov: 40 })), u, { push: 0.05 });",
      "case 9: return driftCam(fullCam(macroInsertShot({ target: [0.5, 0.15, -11.0], offset: [-0.5, 0.4, 1.3], fov: 40 })), u, { push: 0.05 });",
    ].join("\n");
    const camFor = (id) => (id === 8
      ? { pos: [-0.9, 0.5, -8.6], look: [-1.0, 0.15, -10.0], fov: 40 }
      : { pos: [0, 0.55, -9.7], look: [0.5, 0.15, -11.0], fov: 40 });
    const words = mkWords([{ line: 0, speaker: "narrator", text: "sandal kecil berbaris rapih", s: 26, e: 29 }]);
    const r = checkClue2Reframes({ shots, total: 1634, words, cameraFor: camFor, storySrc, breakdown: {} });
    assert("turunan ep5-like: tanpa reframe -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    // Jalur deklaratif: reframes valid, keluarga berbeda -> PASS.
    const shots = [
      { id: 11, a: 681, b: 755, scene: "jalan", subject: "sandal_kecil" },
      { id: 25, a: 1479, b: 1524, scene: "jalan", subject: "sandal_kecil" },
    ];
    const storySrc = [
      "case 11: return driftCam(fullCam(macroInsertShot({ target: [-1.0, 0.15, -10.0], offset: [0.1, 0.35, 1.4], fov: 40 })), u, { push: 0.05 });",
      "case 25: return driftCam(fullCam({ pos: [-0.25, 1.4, -6.0], look: [-0.25, 0.15, -10.5], fov: 50 }), u, { push: 0.05 });",
    ].join("\n");
    const camFor = (id) => (id === 11
      ? { pos: [-0.9, 0.5, -8.6], look: [-1.0, 0.15, -10.0], fov: 40 }
      : { pos: [-0.25, 1.4, -6.0], look: [-0.25, 0.15, -10.5], fov: 50 });
    const bd = {
      LOCATIONS: [], STORY_BEATS: [{ id: 13, label: "Banding", reframes: { clue1_prop: "sandal_kecil_biru", shot: 25 } }],
      NARRATED_ENTITIES: [{ alias: ["sandal kecil"], prop: "sandal_kecil_biru", subject: "sandal_kecil", shots: [11, 25], kind: "clue" }],
    };
    const r = checkClue2Reframes({ shots, total: 2580, words: [], cameraFor: camFor, storySrc, breakdown: bd });
    assert("deklarasi valid (macro -> wide) -> PASS", r[0].status === "PASS", JSON.stringify(r[0]));
  }
  {
    // Jalur deklaratif: keluarga SAMA -> FAIL.
    const shots = [
      { id: 11, a: 681, b: 755, scene: "jalan", subject: "sandal_kecil" },
      { id: 24, a: 1426, b: 1479, scene: "jalan", subject: "sandal_kecil" },
    ];
    const storySrc = [
      "case 11: return driftCam(fullCam(macroInsertShot({ target: [-1.0, 0.15, -10.0], offset: [0.1, 0.35, 1.4], fov: 40 })), u, { push: 0.05 });",
      "case 24: return driftCam(fullCam(macroInsertShot({ target: [0.5, 0.15, -11.0], offset: [-0.2, 0.25, 0.9], fov: 36 })), u, { push: 0.05 });",
    ].join("\n");
    const camFor = (id) => (id === 11
      ? { pos: [-0.9, 0.5, -8.6], look: [-1.0, 0.15, -10.0], fov: 40 }
      : { pos: [0.3, 0.4, -10.1], look: [0.5, 0.15, -11.0], fov: 36 });
    const bd = {
      LOCATIONS: [], STORY_BEATS: [{ id: 13, label: "Banding", reframes: { clue1_prop: "sandal_kecil_biru", shot: 24 } }],
      NARRATED_ENTITIES: [{ alias: ["sandal kecil"], prop: "sandal_kecil_biru", subject: "sandal_kecil", shots: [11], kind: "clue" }],
    };
    const r = checkClue2Reframes({ shots, total: 2580, words: [], cameraFor: camFor, storySrc, breakdown: bd });
    assert("deklarasi keluarga sama (macro -> macro) -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    // Jalur deklaratif: subject shot reframe bukan Clue 1 -> FAIL.
    const shots = [
      { id: 11, a: 681, b: 755, scene: "jalan", subject: "sandal_kecil" },
      { id: 25, a: 1479, b: 1524, scene: "jalan", subject: "pak_rt" },
    ];
    const storySrc = [
      "case 11: return driftCam(fullCam(macroInsertShot({ target: [-1.0, 0.15, -10.0], offset: [0.1, 0.35, 1.4], fov: 40 })), u, { push: 0.05 });",
      "case 25: return driftCam(fullCam({ pos: [-0.25, 1.4, -6.0], look: [-0.25, 0.15, -10.5], fov: 50 }), u, { push: 0.05 });",
    ].join("\n");
    const camFor = (id) => (id === 11
      ? { pos: [-0.9, 0.5, -8.6], look: [-1.0, 0.15, -10.0], fov: 40 }
      : { pos: [-0.25, 1.4, -6.0], look: [-0.25, 0.15, -10.5], fov: 50 });
    const bd = {
      LOCATIONS: [], STORY_BEATS: [{ id: 13, label: "Banding", reframes: { clue1_prop: "sandal_kecil_biru", shot: 25 } }],
      NARRATED_ENTITIES: [{ alias: ["sandal kecil"], prop: "sandal_kecil_biru", subject: "sandal_kecil", shots: [11], kind: "clue" }],
    };
    const r = checkClue2Reframes({ shots, total: 2580, words: [], cameraFor: camFor, storySrc, breakdown: bd });
    assert("deklarasi subject reframe bukan Clue 1 -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }
  {
    // Jalur deklaratif: clue1_prop tidak dikenal -> FAIL.
    const shots = [{ id: 25, a: 1479, b: 1524, scene: "jalan", subject: "sandal_kecil" }];
    const bd = {
      LOCATIONS: [], STORY_BEATS: [{ id: 13, label: "Banding", reframes: { clue1_prop: "prop_hantu", shot: 25 } }],
      NARRATED_ENTITIES: [{ alias: ["sandal kecil"], prop: "sandal_kecil_biru", subject: "sandal_kecil", shots: [11], kind: "clue" }],
    };
    const r = checkClue2Reframes({ shots, total: 2580, words: [], cameraFor: () => ({ pos: [0, 1.5, 5], look: [0, 0.2, 0], fov: 50 }), storySrc: "", breakdown: bd });
    assert("deklarasi clue1_prop tidak dikenal -> FAIL", r[0].status === "FAIL", JSON.stringify(r[0]));
  }

  console.log(`[self-test] ${passed}/${passed + failed} PASS`);
  return failed === 0;
}

// ── CLI ────────────────────────────────────────────────────────────────────
// Exported `runCli(argv)` is what `scripts/preflight_unified.mjs` calls.
// It returns the process exit code instead of calling process.exit, so
// importing this module never kills the importer (same pattern as
// qa_camera.mjs / qa_text_checks.mjs). The CLI below only runs when this
// file is invoked directly as a script.
export function runCli(argv = process.argv.slice(2)) {
  const args = argv.slice();
  if (args.includes("--self-test")) {
    return selfTest() ? 0 : 1;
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
    return 2;
  }
  let totalFail = 0;
  for (const dir of dirs) {
    try {
      const data = loadEpisode(dir);
      const results = runAllChecks(data);
      totalFail += printResults(path.basename(dir), results);
    } catch (err) {
      console.error(`[ERROR] ${dir}: ${err.message}`);
      return 2;
    }
  }
  return totalFail > 0 ? 1 : 0;
}

if (
  Boolean(process.argv[1]) &&
  path.basename(process.argv[1]).toLowerCase() === "qa_mystery.mjs"
) {
  process.exit(runCli(process.argv.slice(2)));
}
