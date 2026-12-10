#!/usr/bin/env node
/**
 * PROOF SET (P3, DRAF) — ganti stills cloud batch penuh dengan ~9-12 frame kunci.
 *
 * Status: DRAF. JANGAN diaktifkan sebagai gate produksi dulu. Proof set baru
 * bisa AKTIF setelah gate P0-P2 hijau — draf ini belum membuktikan apa pun
 * end-to-end sebelum itu (lihat DEPENDENCIES di bawah).
 *
 * Kenapa proof set ada: stills v2 = 80 frame / 6 job cloud + evaluasi
 * checklist ~15 mnt, dan sebagian besar frame mengulang shot yang sama.
 * Bukti misteri hanya butuh frame kuncinya: bukti clue, bantahan tebakan
 * salah, freeze CTA, cutaway teks, transisi paling berisiko. Yang TIDAK
 * bisa diverifikasi tanpa piksel (tekstur/realisme, glyph teks 3D, shaft
 * god rays, oklusi HeldProp 2D, cacat gerak) tetap butuh piksel — proof set
 * adalah harga jujur untuk sisa itu, dan harganya kecil: belasan frame,
 * bukan 80 frame dalam 6 job.
 *
 * Apa yang dilakukan modul ini (Node murni, tanpa render):
 *   1. selectProofSet() — dari story.ts SHOTS + breakdown.ts STORY_BEATS,
 *      pilih 9-12 frame kunci @scale 1. Tiap frame punya ALASAN tercatat
 *      (shot id + beat + kenapa kunci). Bukan sampling buta mid-shot.
 *   2. checkProofSetCompleteness() — kelengkapan checklist HANYA di proof
 *      set: satu check NULL = INCOMPLETE (definisi NULL sama dengan gate
 *      [CHECKLIST_COMPLETE]: verdict null/hilang/invalid, atau pass/fail
 *      tanpa frame, atau fail tanpa note, atau n/a tanpa note).
 *   3. decideRender() — trigger render: render HANYA bila dry-verification
 *      hijau + proof set lengkap + semua check proof set PASS. Override
 *      dipersempit: hanya dengan alasan tercatat + persetujuan user eksplisit
 *      per kasus, dan hasilnya dicatat sebagai OVERRIDE (bukan GREEN).
 *
 * DEPENDENCIES (jujur — belum terpenuhi saat draf ini ditulis):
 *   - Gate P0-P2 harus hijau dulu (registry, DoF/CoC, checklist-complete,
 *     NDC/raycast, gating per-shot, 5 gate misteri). Proof set hanya
 *     membuktikan sisa PERSEPTUAL; tanpa gate kering, proof set 12 frame
 *     tidak lebih baik dari stills 80 frame — hanya lebih murah.
 *   - [CHECKLIST_COMPLETE] (sibling P0) adalah yang menegakkan NULL=FAIL
 *     di seluruh checklist; modul ini menegakkannya di SCOPE proof set
 *     untuk trigger render.
 *   - Frame yang dipilih modul ini harus di-render via 1-2 job cloud
 *     (render-stills.yml) — dispatch-nya BUKAN bagian modul ini.
 *
 * INTEGRASI (langkah terpisah, belum dikerjakan):
 *   1. Copy file ini ke scripts/proof_set.mjs (sudah, bila di-commit).
 *   2. Preflight: panggil selectProofSet() setelah dry verification hijau;
 *      tulis daftar frame ke out/qa/<slug>/proof_set.json.
 *   3. check_and_render.py --stage proof-stills (BARU): dispatch
 *      render-stills.yml dengan frames dari proof_set.json (1-2 job, bukan
 *      6), tunggu, unduh ke out/qa/<slug>/proof-stills/.
 *   4. Checklist manusia HANYA di proof set (qa_stills_checklist.mjs dengan
 *      --proof-set): verdict per check di frame proof set.
 *   5. check_and_render.py --stage render: panggil decideRender() di sini
 *      (bukan cek checklist penuh lagi): dryOk + proof-set lengkap + semua
 *      PASS, atau override tercatat (reason + approvedBy) -> tulis
 *      proof_set_trigger.json (cerminan render_trigger.json).
 *   6. --user-override LAMA di --stage render tetap ada sebagai escape
 *      hatch, tapi hasil decideRender() yang tercatat adalah sumber
 *      kebenaran (override tanpa reason/approval = BLOCKED, bukan lolos).
 *
 * Usage:
 *   node scripts/proof_set.mjs --slug rombongan-gelap-subuh-v2
 *   node scripts/proof_set.mjs --slug <slug> --checklist out/qa/<slug>/stills_checklist.json --dry-ok
 *   node scripts/proof_set.mjs --slug <slug> --checklist <path> --dry-ok --override-reason "..." --approved-by user
 *   node scripts/proof_set.mjs --self-test
 *
 * Exit code: 0 = proof set lengkap & trigger render DIIZINKAN (atau hanya
 * --list/--self-test lolos); 1 = ada FAIL (incomplete / red / dry tidak
 * hijau / override tidak valid); 2 = error pemakaian (slug/episode tidak
 * ditemukan, SHOTS tidak ter-parse).
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Repo root: modul ini hidup di scripts/ bila sudah diintegrasi; selama draf
// di ~/workspace/scratch-p0/ ia memakai fallback repo default (atau
// --repo-root / $REMOTION_REPO_ROOT bila diberikan).
function resolveRepoRoot() {
  if (process.env.REMOTION_REPO_ROOT) return path.resolve(process.env.REMOTION_REPO_ROOT);
  const here = path.dirname(fileURLToPath(import.meta.url));
  if (path.basename(here) === "scripts") return path.resolve(here, "..");
  const fallback = path.join(os.homedir(), "workspace", "repos", "remotion-shorts");
  if (fs.existsSync(path.join(fallback, "src", "Root.tsx"))) return fallback;
  return path.resolve(here, "..");
}

let REPO_ROOT = resolveRepoRoot();

export const PROOF_SET_MIN = 9;
export const PROOF_SET_MAX = 12;
export const PROOF_SET_SCALE = 1;
export const PROOF_SET_MAX_JOBS = 2;

// Subjek yang membawa bukti misteri (clue). Daftar ini generik untuk arc
// Ramadan/kampung: bungkusan/kurma, sandal, tasbih, lentera. Episode lain
// boleh menambah lewat --clue-subjects (CSV) — tanpa itu, default ini yang
// dipakai. Kembang api BUKAN clue (ia re-hook/transisi cahaya).
export const CLUE_SUBJECTS = new Set([
  "bungkus_kurma",
  "sandal_kecil",
  "sandal_besar",
  "tasbih_tua",
  "lentera",
]);

// Kategori proof-set. Setiap frame terpilih wajib punya satu kategori +
// alasan. Kategori "fill" hanya pengisi bila seleksi inti < MIN.
export const CATEGORIES = [
  "replay",
  "clue",
  "refutation",
  "cutaway",
  "risky-transition",
  "cta-freeze",
  "fill",
];

// ---------------------------------------------------------------------------
// Parsing (regex, pola yang sama dengan check_and_render.py
// stills_frames_for_slug — SHOTS adalah tabel literal).
// ---------------------------------------------------------------------------

/** Parse tabel SHOTS dari story.ts. Mengembalikan [{id,a,b,light,scene,subject,transition,dissolveFrames}]. */
export function parseShots(storyText) {
  const shots = [];
  const re =
    /\{\s*id:\s*(\d+)[^}]*?a:\s*(\d+)[^}]*?b:\s*(\d+|TOTAL)[^}]*?\}/g;
  let m;
  while ((m = re.exec(storyText)) !== null) {
    const body = m[0];
    const pick = (key) => {
      const mm = body.match(new RegExp(`${key}:\\s*"([^"]+)"`));
      return mm ? mm[1] : null;
    };
    const pickNum = (key) => {
      const mm = body.match(new RegExp(`${key}:\\s*(\\d+)`));
      return mm ? parseInt(mm[1], 10) : null;
    };
    shots.push({
      id: parseInt(m[1], 10),
      a: parseInt(m[2], 10),
      b: m[3] === "TOTAL" ? null : parseInt(m[3], 10),
      light: pick("light"),
      scene: pick("scene"),
      subject: pick("subject"),
      transition: pick("transition"),
      dissolveFrames: pickNum("dissolveFrames"),
    });
  }
  shots.sort((x, y) => x.id - y.id);
  return shots;
}

/**
 * Parse STORY_BEATS dari breakdown.ts: tiap beat -> {id, label, intent,
 * shotIds}. Shot disebut di beatIntent sebagai "S26-S28" atau "S37-S38"
 * atau "S11". Klasifikasi beat dari kata kunci intent (bukan NLP bebas —
 * kata kunci ini adalah kosakata tetap playbook: BANTAHAN, FREEZE/CTA,
 * dalil/cutaway, REPLAY/HOOK, clue/makro, kembang api/re-hook).
 */
export function parseBeats(breakdownText) {
  const beats = [];
  // Satu entri beat: "id: N, label: ..." lalu "beatIntent: "..."".
  const beatRe =
    /id:\s*(\d+),\s*label:\s*"([^"]*)"[\s\S]*?beatIntent:\s*"((?:[^"\\]|\\.)*)"/g;
  let m;
  while ((m = beatRe.exec(breakdownText)) !== null) {
    const intent = m[3].replace(/\\"/g, '"');
    const shotIds = new Set();
    const rangeRe = /S(\d+)\s*[–—-]\s*S?(\d+)/g;
    let r;
    while ((r = rangeRe.exec(intent)) !== null) {
      const lo = parseInt(r[1], 10);
      const hi = parseInt(r[2], 10);
      for (let s = lo; s <= hi; s++) shotIds.add(s);
    }
    const singleRe = /S(\d+)/g;
    let s2;
    while ((s2 = singleRe.exec(intent)) !== null) shotIds.add(parseInt(s2[1], 10));
    const lower = intent.toLowerCase();
    const kinds = new Set();
    if (/bantahan/.test(lower)) kinds.add("refutation");
    if (/freeze|cta/.test(lower)) kinds.add("cta-freeze");
    if (/dalil|cutaway/.test(lower)) kinds.add("cutaway");
    if (/replay|hook/.test(lower)) kinds.add("replay");
    if (/clue|makro|macro|bukti/.test(lower)) kinds.add("clue");
    if (/kembang api|re-hook|rehook|kilat/.test(lower)) kinds.add("risky-transition");
    if (/tasbih/.test(lower)) kinds.add("box-clue");
    beats.push({
      id: parseInt(m[1], 10),
      label: m[2],
      intent,
      shotIds: [...shotIds].sort((a, b) => a - b),
      kinds,
    });
  }
  return beats;
}

// ---------------------------------------------------------------------------
// Seleksi proof set.
// ---------------------------------------------------------------------------

function midFrame(shot) {
  return Math.floor((shot.a + shot.b) / 2);
}

/**
 * Pilih 9-12 frame kunci dari SHOTS + beats. Aturan (urutan prioritas):
 *  1. replay: shot pertama (hook — frame 1 harus membuktikan opening).
 *  2. clue: kemunculan PERTAMA tiap subjek clue berbeda (makro/bukti).
 *  3. refutation: shot pertama dari beat "bantahan" (tebakan salah yang
 *     dibantah TERLIHAT di shot yang sama).
 *  4. cutaway: shot pertama yang scene-nya mengandung "cutaway" (dalil).
 *  5. risky-transition: shot sparkler/kembang api + shot pertama yang
 *     light-nya berubah dari shot sebelumnya (malam->fajar).
 *  6. cta-freeze: shot terakhir, frame = b-1 (frame TERAKHIR video).
 *  7. remind: kemunculan KEDUA subjek clue yang disebut "remind" di beat
 *     (pengingat sebelum CTA) — hanya bila masih di bawah MAX.
 *  8. fill: bila masih < MIN, tambah shot terpanjang yang belum terpilih.
 * Trim bila > MAX: buang fill, lalu remind, lalu duplikat clue — jangan
 * pernah buang replay/cta/cutaway/refutation.
 */
export function selectProofSet({ shots, beats, clueSubjects = CLUE_SUBJECTS }) {
  if (!shots || shots.length === 0) {
    throw new Error("No SHOTS parsed — cannot select proof set");
  }
  const byId = new Map(shots.map((s) => [s.id, s]));
  const picked = new Map(); // shotId -> {shotId, frame, u, category, reason, subject, scene, light}
  const add = (shotId, category, reason) => {
    const s = byId.get(shotId);
    if (!s || s.b === null || picked.has(shotId)) return false;
    const frame = category === "cta-freeze" ? s.b - 1 : midFrame(s);
    const u = (frame - s.a) / Math.max(1, s.b - s.a);
    picked.set(shotId, {
      shotId: s.id,
      frame,
      u: Math.round(u * 100) / 100,
      category,
      reason,
      subject: s.subject,
      scene: s.scene,
      light: s.light,
    });
    return true;
  };

  // 1. Replay / hook: shot pertama.
  const first = shots[0];
  add(first.id, "replay", `Shot pertama (hook): subject '${first.subject}' harus membuktikan opening di frame 1`);

  // 2. Clue: kemunculan pertama tiap subjek clue berbeda.
  const seenSubjects = new Set();
  for (const s of shots) {
    if (s.subject && clueSubjects.has(s.subject) && !seenSubjects.has(s.subject)) {
      seenSubjects.add(s.subject);
      add(
        s.id,
        "clue",
        `Bukti clue '${s.subject}': kemunculan pertama subjek clue (makro/bukti misteri)`,
      );
    }
  }

  // 3. Refutation: shot pertama dari beat "bantahan".
  for (const b of beats) {
    if (b.kinds.has("refutation") && b.shotIds.length > 0) {
      add(
        b.shotIds[0],
        "refutation",
        `Beat ${b.id} "${b.label}": tebakan salah dibantah TERLIHAT di shot yang sama (lentera/suara di background)`,
      );
    }
  }

  // 4. Cutaway: shot pertama scene cutaway (dalil).
  const cut = shots.find((s) => s.scene && s.scene.includes("cutaway"));
  if (cut) {
    add(cut.id, "cutaway", `Cutaway dalil (scene '${cut.scene}'): teks hadits harus terbaca glyph-nya di frame ini`);
  }

  // 5. Risky-transition: sparkler + perubahan light.
  for (const s of shots) {
    if (s.subject === "kembang_api_kecil") {
      add(s.id, "risky-transition", `Sparkler close-up: flash + wajah anak di frame yang sama (risiko artefak salib)`);
    }
  }
  for (let i = 1; i < shots.length; i++) {
    const prev = shots[i - 1];
    const cur = shots[i];
    if (prev.light && cur.light && prev.light !== cur.light) {
      add(
        cur.id,
        "risky-transition",
        `Transisi cahaya ${prev.light}->${cur.light} di S${cur.id} (risiko dissolve/ghosting + god rays)`,
      );
    }
  }

  // 6. CTA freeze: shot terakhir, frame terakhir.
  const last = shots[shots.length - 1];
  add(last.id, "cta-freeze", `Frame TERAKHIR video (freeze CTA): bukti + pertanyaan CTA harus terbaca di sini`);

  // 7. Remind: kemunculan kedua subjek clue yang disebut "remind" di beat.
  const remindShots = new Set();
  for (const b of beats) {
    if (/remind/i.test(b.intent)) {
      for (const id of b.shotIds) remindShots.add(id);
    }
  }
  // + kemunculan kedua tiap subjek clue (pengingat visual sebelum CTA).
  const counts = new Map();
  for (const s of shots) {
    if (s.subject && clueSubjects.has(s.subject)) {
      counts.set(s.subject, (counts.get(s.subject) || 0) + 1);
      if (counts.get(s.subject) === 2) remindShots.add(s.id);
    }
  }
  for (const id of [...remindShots].sort((a, b) => a - b)) {
    if (picked.size >= PROOF_SET_MAX) break;
    const s = byId.get(id);
    if (s) {
      add(id, "clue", `Pengingat clue '${s.subject}' sebelum CTA (plant -> remind -> payoff)`);
    }
  }

  // 8. Fill: tambah shot terpanjang bila masih < MIN.
  if (picked.size < PROOF_SET_MIN) {
    const rest = shots
      .filter((s) => !picked.has(s.id) && s.b !== null)
      .sort((a, b) => b.b - b.a - (a.b - a.a));
    for (const s of rest) {
      if (picked.size >= PROOF_SET_MIN) break;
      add(s.id, "fill", `Pengisi: shot terpanjang yang belum terpilih (durasi ${s.b - s.a}f)`);
    }
  }

  // Trim bila > MAX: buang fill, lalu remind-clue kedua, lalu duplikat clue.
  if (picked.size > PROOF_SET_MAX) {
    const droppable = [...picked.values()]
      .filter((f) => f.category === "fill")
      .concat(
        [...picked.values()].filter(
          (f) => f.category === "clue" && /Pengingat/.test(f.reason),
        ),
      );
    for (const f of droppable) {
      if (picked.size <= PROOF_SET_MAX) break;
      picked.delete(f.shotId);
    }
  }

  const frames = [...picked.values()].sort((a, b) => a.frame - b.frame);
  const categories = new Set(frames.map((f) => f.category));
  const warnings = [];
  for (const need of ["replay", "clue", "refutation", "cutaway", "cta-freeze"]) {
    if (!categories.has(need)) {
      warnings.push(`[PROOF_SET_MISSING_${need.toUpperCase().replace("-", "_")}] kategori '${need}' tidak terwakili — seleksi tidak lengkap`);
    }
  }
  if (frames.length < PROOF_SET_MIN) {
    warnings.push(`[PROOF_SET_TOO_SMALL] hanya ${frames.length} frame (< ${PROOF_SET_MIN})`);
  }
  return { frames, warnings, scale: PROOF_SET_SCALE, maxJobs: PROOF_SET_MAX_JOBS };
}

// ---------------------------------------------------------------------------
// Kelengkapan checklist di scope proof set + trigger render.
// ---------------------------------------------------------------------------

/** Definisi "tidak terisi" — SAMA dengan gate [CHECKLIST_COMPLETE]. */
export function checkIncomplete(check) {
  if (!check || typeof check !== "object") return "check hilang/bukan objek";
  const v = check.verdict;
  if (v !== "pass" && v !== "fail" && v !== "n/a") return `verdict ${JSON.stringify(v)} (null/hilang/invalid)`;
  if ((v === "pass" || v === "fail") && typeof check.frame !== "number") {
    return `verdict '${v}' tanpa frame`;
  }
  if (v === "fail" && (!check.note || !String(check.note).trim())) {
    return "verdict 'fail' tanpa note";
  }
  if (v === "n/a" && (!check.note || !String(check.note).trim())) {
    return "verdict 'n/a' tanpa note";
  }
  return null;
}

/**
 * Kelengkapan checklist HANYA di proof set. Mengembalikan
 * {complete, total, incomplete: [{shotId, checkId, reason}], failed: [...]}.
 * "failed" = verdict fail LENGKAP (frame+note) — bukan incomplete, tapi tetap
 * memblokir render (lihat decideRender).
 */
export function checkProofSetCompleteness(checklist, proofSet) {
  const shots = Array.isArray(checklist?.shots) ? checklist.shots : [];
  const byId = new Map(shots.map((s) => [s.id, s]));
  const incomplete = [];
  const failed = [];
  let total = 0;
  for (const f of proofSet.frames) {
    const entry = byId.get(f.shotId);
    if (!entry || !Array.isArray(entry.checks)) {
      incomplete.push({ shotId: f.shotId, checkId: "(shot)", reason: "shot tidak ada di checklist" });
      continue;
    }
    for (const c of entry.checks) {
      total += 1;
      const why = checkIncomplete(c);
      if (why) {
        incomplete.push({ shotId: f.shotId, checkId: c.id || "(tanpa id)", reason: why });
      } else if (c.verdict === "fail") {
        failed.push({ shotId: f.shotId, checkId: c.id || "(tanpa id)", note: c.note });
      }
    }
  }
  return { complete: incomplete.length === 0, total, incomplete, failed };
}

/** Override valid = alasan tercatat + persetujuan user eksplisit. Tanpa keduanya, override TIDAK valid. */
export function validOverride(override) {
  return (
    !!override &&
    typeof override.reason === "string" &&
    override.reason.trim().length > 0 &&
    typeof override.approvedBy === "string" &&
    override.approvedBy.trim().length > 0
  );
}

/**
 * Trigger render. Render DIIZINKAN hanya bila:
 *   - dryOk (dry-verification P0-P2 hijau), DAN
 *   - proof set LENGKAP (nol NULL), DAN
 *   - semua check proof set PASS (nol fail),
 *   ...atau override VALID (reason + approvedBy) — hasilnya dicatat sebagai
 *   OVERRIDE, bukan GREEN. Tanpa override valid, NULL/fail/dry-merah = BLOKIR.
 */
export function decideRender({ dryOk, checklist, proofSet, override = null }) {
  const comp = checkProofSetCompleteness(checklist, proofSet);
  const blockedBy = [];
  if (!dryOk) blockedBy.push("[DRY_NOT_GREEN] dry-verification P0-P2 belum hijau");
  if (!comp.complete) {
    blockedBy.push(
      `[PROOF_SET_INCOMPLETE] ${comp.incomplete.length} check NULL di proof set: ` +
        comp.incomplete.slice(0, 5).map((c) => `S${c.shotId}/${c.checkId}`).join(", ") +
        (comp.incomplete.length > 5 ? ` (+${comp.incomplete.length - 5} lagi)` : ""),
    );
  }
  if (comp.failed.length > 0) {
    blockedBy.push(
      `[PROOF_SET_RED] ${comp.failed.length} check FAIL di proof set: ` +
        comp.failed.slice(0, 5).map((c) => `S${c.shotId}/${c.checkId}`).join(", ") +
        (comp.failed.length > 5 ? ` (+${comp.failed.length - 5} lagi)` : ""),
    );
  }
  const ov = validOverride(override);
  if (blockedBy.length > 0 && !ov) {
    return {
      allowed: false,
      viaOverride: false,
      blockedBy,
      summary: `RENDER DIBLOKIR: ${blockedBy.join(" | ")}`,
      record: null,
    };
  }
  return {
    allowed: true,
    viaOverride: blockedBy.length > 0,
    blockedBy: blockedBy.length > 0 ? blockedBy : [],
    summary:
      blockedBy.length > 0
        ? `RENDER DIIZINKAN VIA OVERRIDE (bukan GREEN): ${blockedBy.join(" | ")} — override: ${JSON.stringify(override)}`
        : "RENDER DIIZINKAN: dry hijau + proof set lengkap + semua PASS",
    record: {
      via: "scripts/proof_set.mjs decideRender()",
      dryOk: !!dryOk,
      proofSetFrames: proofSet.frames.map((f) => f.frame),
      proofSetComplete: comp.complete,
      proofSetFailed: comp.failed.length,
      override: blockedBy.length > 0 ? override : null,
      blockedBy: blockedBy.length > 0 ? blockedBy : [],
    },
  };
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

export const INTEGRATION_NOTES = `
INTEGRASI (langkah terpisah — modul ini TIDAK mengaktifkan apa pun sendiri):
 1. Preflight: setelah dry verification hijau, panggil selectProofSet() dan
    tulis out/qa/<slug>/proof_set.json (frames + alasan + scale + maxJobs).
 2. check_and_render.py --stage proof-stills (BARU): dispatch
    render-stills.yml dengan frames dari proof_set.json (1-2 job, bukan 6),
    tunggu, unduh ke out/qa/<slug>/proof-stills/.
 3. Checklist manusia HANYA di proof set (qa_stills_checklist.mjs
    --proof-set): verdict per check di frame proof set.
 4. check_and_render.py --stage render: ganti cek checklist penuh dengan
    decideRender() di sini (dryOk + proof-set lengkap + semua PASS, atau
    override tercatat) -> tulis proof_set_trigger.json.
 5. --user-override lama tetap ada sebagai escape hatch, tapi decideRender()
    adalah sumber kebenaran: override tanpa reason/approval = BLOCKED.
DEPENDENSI: JANGAN aktifkan sebelum gate P0-P2 hijau. Proof set membuktikan
hanya sisa PERSEPTUAL (tekstur, glyph, shaft, HeldProp 2D, gerak); tanpa
gate kering, 12 frame ini tidak lebih baik dari 80 frame — hanya lebih murah.
`;

function parseArgs(argv) {
  const out = { slug: null, episodeDir: null, checklist: null, dry: null, overrideReason: null, approvedBy: null, selfTest: false, list: false, repoRoot: null };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--slug") out.slug = argv[++i];
    else if (a === "--episode-dir") out.episodeDir = argv[++i];
    else if (a === "--repo-root") out.repoRoot = argv[++i];
    else if (a === "--checklist") out.checklist = argv[++i];
    else if (a === "--dry-ok") out.dry = true;
    else if (a === "--dry-fail") out.dry = false;
    else if (a === "--override-reason") out.overrideReason = argv[++i];
    else if (a === "--approved-by") out.approvedBy = argv[++i];
    else if (a === "--self-test") out.selfTest = true;
    else if (a === "--list") out.list = true;
    else if (a === "--help" || a === "-h") {
      console.log("Usage: node scripts/proof_set.mjs --slug <slug> [--checklist <path>] [--dry-ok|--dry-fail] [--override-reason ... --approved-by ...] [--list] [--self-test]");
      process.exit(0);
    } else {
      console.error(`[PROOF_SET] arg tidak dikenal: ${a}`);
      process.exit(2);
    }
  }
  return out;
}

function loadEpisode(slug, episodeDir) {
  const dir = episodeDir || path.join(REPO_ROOT, "src", "series", slug);
  const storyPath = path.join(dir, "story.ts");
  const breakdownPath = path.join(dir, "breakdown.ts");
  if (!fs.existsSync(storyPath)) {
    console.error(`[PROOF_SET] story.ts tidak ditemukan: ${storyPath}`);
    process.exit(2);
  }
  const shots = parseShots(fs.readFileSync(storyPath, "utf8"));
  if (shots.length === 0) {
    console.error(`[PROOF_SET] SHOTS tidak ter-parse dari ${storyPath}`);
    process.exit(2);
  }
  const beats = fs.existsSync(breakdownPath)
    ? parseBeats(fs.readFileSync(breakdownPath, "utf8"))
    : [];
  return { dir, shots, beats };
}

export function runCli(argv) {
  const args = parseArgs(argv);
  if (args.repoRoot) REPO_ROOT = path.resolve(args.repoRoot);
  if (args.selfTest) return selfTest();
  if (!args.slug) {
    console.error("[PROOF_SET] --slug wajib (atau --self-test)");
    process.exit(2);
  }
  const { shots, beats } = loadEpisode(args.slug, args.episodeDir);
  const proofSet = selectProofSet({ shots, beats });
  for (const w of proofSet.warnings) console.log(`[PROOF_SET] WARN ${w}`);
  console.log(
    `[PROOF_SET] ${args.slug}: ${proofSet.frames.length} frame @scale ${proofSet.scale}, maks ${proofSet.maxJobs} job: ` +
      proofSet.frames.map((f) => `S${f.shotId}@f${f.frame}(${f.category})`).join(", "),
  );
  for (const f of proofSet.frames) {
    console.log(`  S${f.shotId} f${f.frame} [${f.category}] ${f.subject || ""} — ${f.reason}`);
  }
  if (args.list || !args.checklist) return 0;
  const checklist = JSON.parse(fs.readFileSync(args.checklist, "utf8"));
  const override =
    args.overrideReason || args.approvedBy
      ? { reason: args.overrideReason || "", approvedBy: args.approvedBy || "" }
      : null;
  const decision = decideRender({ dryOk: args.dry === true, checklist, proofSet, override });
  console.log(`[PROOF_SET] ${decision.summary}`);
  if (decision.record) {
    const outPath = path.join(REPO_ROOT, "out", "qa", args.slug, "proof_set_trigger.json");
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(decision.record, null, 2));
    console.log(`[PROOF_SET] trigger tercatat: ${outPath}`);
  }
  return decision.allowed ? 0 : 1;
}

// ---------------------------------------------------------------------------
// Self-test
// ---------------------------------------------------------------------------

function assert(cond, msg) {
  if (!cond) throw new Error(`self-test FAIL: ${msg}`);
}

function synthChecklist(entries) {
  // entries: [{shotId, checks: [{id, verdict, frame?, note?}]}]
  return { slug: "synth", shots: entries };
}

export function selfTest() {
  let n = 0;
  const ok = (msg) => {
    n += 1;
    console.log(`  ok ${n} - ${msg}`);
  };

  // 1-2. Seleksi nyata pada remake v2.
  const v2 = loadEpisode("rombongan-gelap-subuh-v2", null);
  const ps = selectProofSet({ shots: v2.shots, beats: v2.beats });
  assert(ps.frames.length >= PROOF_SET_MIN && ps.frames.length <= PROOF_SET_MAX, `v2: ${ps.frames.length} frame, harus ${PROOF_SET_MIN}-${PROOF_SET_MAX}`);
  ok(`v2: ${ps.frames.length} frame (batas ${PROOF_SET_MIN}-${PROOF_SET_MAX})`);
  const ids = new Set(ps.frames.map((f) => f.shotId));
  for (const need of [1, 11, 19, 32, 37, 38]) {
    assert(ids.has(need), `v2: S${need} harus ada di proof set`);
  }
  ok("v2: S1/S11/S19/S32/S37/S38 ada (replay, sandal, lentera, dalil, fajar, CTA)");
  assert(ids.has(26), "v2: S26 (bantahan) harus ada");
  assert(ids.has(34), "v2: S34 (transisi berisiko) harus ada");
  ok("v2: S26 bantahan + S34 transisi berisiko ada");
  const cats = new Set(ps.frames.map((f) => f.category));
  for (const need of ["replay", "clue", "refutation", "cutaway", "cta-freeze"]) {
    assert(cats.has(need), `v2: kategori '${need}' harus terwakili`);
  }
  ok("v2: semua kategori wajib terwakili (replay/clue/refutation/cutaway/cta-freeze)");
  for (const f of ps.frames) {
    const s = v2.shots.find((x) => x.id === f.shotId);
    assert(f.frame >= s.a && f.frame < s.b, `S${f.shotId} f${f.frame} harus di dalam [${s.a},${s.b})`);
    assert(f.reason && f.reason.length > 10, `S${f.shotId} harus punya alasan tercatat`);
  }
  ok("v2: semua frame di dalam rentang shot-nya + punya alasan");

  // 3. Sintetis: 1 NULL di proof set -> BLOCKED.
  const mini = {
    frames: [
      { shotId: 1, frame: 10, category: "replay", reason: "x", subject: "a" },
      { shotId: 2, frame: 20, category: "clue", reason: "x", subject: "b" },
    ],
  };
  const withNull = synthChecklist([
    { id: 1, checks: [{ id: "c1", verdict: "pass", frame: 10, note: "ok" }] },
    { id: 2, checks: [{ id: "c1", verdict: null, frame: null, note: "" }] },
  ]);
  const dNull = decideRender({ dryOk: true, checklist: withNull, proofSet: mini });
  assert(!dNull.allowed, "1 NULL harus BLOKIR render");
  assert(dNull.blockedBy.some((b) => b.includes("PROOF_SET_INCOMPLETE")), "blokir harus menyebut PROOF_SET_INCOMPLETE");
  ok("sintetis: 1 NULL -> BLOCKED [PROOF_SET_INCOMPLETE]");

  // 4. Sintetis: lengkap + semua PASS + dry OK -> ALLOWED, bukan override.
  const allPass = synthChecklist([
    { id: 1, checks: [{ id: "c1", verdict: "pass", frame: 10, note: "ok" }] },
    { id: 2, checks: [{ id: "c1", verdict: "pass", frame: 20, note: "ok" }] },
  ]);
  const dPass = decideRender({ dryOk: true, checklist: allPass, proofSet: mini });
  assert(dPass.allowed && !dPass.viaOverride, "lengkap+PASS+dry hijau harus ALLOWED tanpa override");
  ok("sintetis: lengkap+PASS+dry hijau -> ALLOWED");

  // 5. dry FAIL -> BLOCKED walau checklist hijau.
  const dDry = decideRender({ dryOk: false, checklist: allPass, proofSet: mini });
  assert(!dDry.allowed && dDry.blockedBy.some((b) => b.includes("DRY_NOT_GREEN")), "dry merah harus BLOKIR");
  ok("sintetis: dry merah -> BLOCKED [DRY_NOT_GREEN]");

  // 6. Fail verdict tanpa override -> BLOCKED.
  const withFail = synthChecklist([
    { id: 1, checks: [{ id: "c1", verdict: "pass", frame: 10, note: "ok" }] },
    { id: 2, checks: [{ id: "c1", verdict: "fail", frame: 20, note: "ketutup" }] },
  ]);
  const dFail = decideRender({ dryOk: true, checklist: withFail, proofSet: mini });
  assert(!dFail.allowed && dFail.blockedBy.some((b) => b.includes("PROOF_SET_RED")), "fail tanpa override harus BLOKIR");
  ok("sintetis: 1 FAIL tanpa override -> BLOCKED [PROOF_SET_RED]");

  // 7. Fail + override VALID -> ALLOWED via override, tercatat.
  const dOv = decideRender({
    dryOk: true,
    checklist: withFail,
    proofSet: mini,
    override: { reason: "user: gas, cacat kecil diterima", approvedBy: "user" },
  });
  assert(dOv.allowed && dOv.viaOverride, "override valid harus MENGIZINKAN via override");
  assert(dOv.record && dOv.record.override, "override harus tercatat di record");
  ok("sintetis: FAIL + override valid -> ALLOWED via OVERRIDE (tercatat)");

  // 8. Fail + override TANPA approval -> BLOCKED.
  const dOvBad = decideRender({
    dryOk: true,
    checklist: withFail,
    proofSet: mini,
    override: { reason: "gas", approvedBy: "" },
  });
  assert(!dOvBad.allowed, "override tanpa approvedBy harus tetap BLOKIR");
  ok("sintetis: override tanpa approval -> tetap BLOCKED");

  // 9. NULL + override valid -> ALLOWED via override (tercatat, bukan GREEN).
  const dNullOv = decideRender({
    dryOk: true,
    checklist: withNull,
    proofSet: mini,
    override: { reason: "user: render dulu, NULL diisi menyusul", approvedBy: "user" },
  });
  assert(dNullOv.allowed && dNullOv.viaOverride, "NULL + override valid -> ALLOWED via override");
  ok("sintetis: NULL + override valid -> ALLOWED via OVERRIDE (tercatat)");

  console.log(`[PROOF_SET] self-test: ${n}/${n} ok`);
  return 0;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    process.exit(runCli(process.argv.slice(2)));
  } catch (e) {
    console.error(`[PROOF_SET] ERROR: ${e.message}`);
    process.exit(2);
  }
}
