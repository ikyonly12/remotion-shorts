#!/usr/bin/env node
/* global console, process */
// rate_prep.mjs — persiapan blind rater kampung Ramadan serial (P0-3).
//
// Menyiapkan folder laporan untuk rater buta (agen segar): metadata ffprobe,
// loudness/black/frozen/silence via ffmpeg bila tersedia, dan frame INTERNAL
// rater untuk navigasi timestamp. Script ini TIDAK memberi skor 8 baris —
// skor hanya sah dari rater yang menonton+mendengar MP4 utuh (lihat
// RATER_PROMPT.md). Frame/contact sheet bukan bukti ke user; bukti ke user
// adalah video final ditonton utuh (Stage 6.5).
//
// Buta secara konstruksi: folder laporan dinamai dari hash isi file dan
// report.md/report.json tidak memuat nama file/slug/pembuat. Pemetaan
// hash -> file hanya dicetak ke stdout koordinator yang menjalankan prep.
//
// Pakai:
//   node scripts/rater/rate_prep.mjs <video.mp4> [--out DIR] [--frames N]
//                                    [--no-frames] [--timeout-ms MS]
//   node scripts/rater/rate_prep.mjs --self-test   # tanpa MP4
//
// Exit: 0 prep selesai (flag kualitas bukan kegagalan prep), 1 self-test
// gagal, 2 pemakaian/input salah.

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  createReadStream,
  existsSync,
  mkdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROWS = [
  "hook",
  "story",
  "sets",
  "people",
  "motion",
  "captions",
  "voice-sound",
  "pacing",
];
export const GOOD_MIN_ROW = 7;
export const GOOD_MIN_TOTAL = 60;
export const TARGET_LUFS = -14;
export const TARGET_TRUE_PEAK_DB = -1.0;

// ---------------------------------------------------------------- verdict
// GOOD hanya jika setiap baris >= 7 DAN total >= 60/80. Fungsi ini satu-
// satunya sumber kebenaran verdict; RATER_PROMPT.md mengutip angka yang sama.
export function verdict(scores) {
  if (!scores || typeof scores !== "object") {
    return { valid: false, error: "scores harus objek 8 baris", verdict: null };
  }
  const keys = Object.keys(scores);
  const missing = ROWS.filter((r) => !(r in scores));
  const extra = keys.filter((k) => !ROWS.includes(k));
  if (missing.length || extra.length) {
    return {
      valid: false,
      error: `baris salah: kurang=[${missing}] lebih=[${extra}]`,
      verdict: null,
    };
  }
  for (const row of ROWS) {
    const v = scores[row];
    if (typeof v !== "number" || !Number.isFinite(v) || v < 0 || v > 10) {
      return { valid: false, error: `${row}=${v} di luar 0..10`, verdict: null };
    }
    if (Math.abs(v * 2 - Math.round(v * 2)) > 1e-9) {
      return { valid: false, error: `${row}=${v} bukan kelipatan 0,5`, verdict: null };
    }
  }
  const total = ROWS.reduce((a, r) => a + scores[r], 0);
  const minRow = ROWS.reduce((a, r) => (scores[r] < scores[a] ? r : a), ROWS[0]);
  const good = scores[minRow] >= GOOD_MIN_ROW && total >= GOOD_MIN_TOTAL;
  return {
    valid: true,
    total,
    minRow,
    minScore: scores[minRow],
    verdict: good ? "GOOD" : "WEAK",
  };
}

// ---------------------------------------------------------------- parsers
const num = (s) => {
  const v = Number.parseFloat(s);
  return Number.isFinite(v) ? v : null;
};
const round3 = (v) => (v == null ? null : Math.round(v * 1000) / 1000);
const seg = (start, end) => ({
  start: round3(start),
  end: round3(end),
  duration: round3(end - start),
});

export function parseBlackdetect(stderr) {
  const out = [];
  const re = /black_start:([\d.]+)\s+black_end:([\d.]+)\s+black_duration:([\d.]+)/g;
  for (const m of String(stderr).matchAll(re)) out.push(seg(num(m[1]), num(m[2])));
  return out;
}

export function parseFreezedetect(stderr, durationSec = null) {
  const out = [];
  let start = null;
  for (const line of String(stderr).split(/\r?\n/)) {
    const s = line.match(/freeze_start:\s*([\d.]+)/);
    const e = line.match(/freeze_end:\s*([\d.]+)/);
    if (s) start = num(s[1]);
    if (e && start != null) {
      out.push(seg(start, num(e[1])));
      start = null;
    }
  }
  // Freeze yang masih jalan saat file habis tidak selalu punya freeze_end.
  if (start != null && durationSec != null && durationSec > start) {
    out.push({ ...seg(start, durationSec), openEnded: true });
  }
  return out;
}

export function parseSilencedetect(stderr, durationSec = null) {
  const out = [];
  let start = null;
  for (const line of String(stderr).split(/\r?\n/)) {
    const s = line.match(/silence_start:\s*(-?[\d.]+)/);
    const e = line.match(/silence_end:\s*(-?[\d.]+)/);
    if (s) start = Math.max(0, num(s[1]));
    if (e && start != null) {
      out.push(seg(start, num(e[1])));
      start = null;
    }
  }
  if (start != null && durationSec != null && durationSec > start) {
    out.push({ ...seg(start, durationSec), openEnded: true });
  }
  return out;
}

export function parseLoudnorm(stderr) {
  // loudnorm print_format=json mencetak satu objek JSON di akhir stderr.
  const text = String(stderr);
  const blocks = text.match(/\{[^{}]*"input_i"[^{}]*\}/g);
  if (!blocks?.length) return null;
  try {
    const j = JSON.parse(blocks[blocks.length - 1]);
    return {
      integratedLufs: num(j.input_i),
      truePeakDbtp: num(j.input_tp),
      lraLu: num(j.input_lra),
      thresholdLufs: num(j.input_thresh),
      targetOffsetLu: num(j.target_offset),
    };
  } catch {
    return null;
  }
}

export function parseVolumedetect(stderr) {
  const mean = String(stderr).match(/mean_volume:\s*(-?[\d.]+) dB/);
  const max = String(stderr).match(/max_volume:\s*(-?[\d.]+) dB/);
  if (!mean && !max) return null;
  return { meanDb: mean ? num(mean[1]) : null, maxDb: max ? num(max[1]) : null };
}

// ---------------------------------------------------------------- flags
// Flag = observasi mesin untuk diperiksa rater/koordinator, bukan skor dan
// bukan vonis. Ambang mengikuti aturan serial (60-90 dtk, -14 LUFS).
export function computeFlags(report) {
  const flags = [];
  const md = report.metadata ?? {};
  const dur = md.durationSec;
  if (dur != null && (dur < 60 || dur > 90)) {
    flags.push({
      code: "DURATION_OUTSIDE_60_90",
      detail: `durasi ${dur.toFixed(2)} dtk di luar rentang serial 60-90 dtk`,
    });
  }
  const v = md.video;
  if (v && (v.width !== 1080 || v.height !== 1920)) {
    flags.push({
      code: "RESOLUTION_NOT_1080X1920",
      detail: `resolusi ${v.width}x${v.height}, target final 1080x1920`,
    });
  }
  if (v?.fps != null && Math.abs(v.fps - 30) > 0.1) {
    flags.push({ code: "FPS_NOT_30", detail: `fps ${v.fps}, target 30` });
  }
  if (!md.audio) {
    flags.push({ code: "NO_AUDIO_STREAM", detail: "tidak ada stream audio" });
  }
  const loud = report.loudness;
  if (loud?.integratedLufs != null && Math.abs(loud.integratedLufs - TARGET_LUFS) > 1) {
    flags.push({
      code: "LOUDNESS_OFF_TARGET",
      detail: `${loud.integratedLufs} LUFS, target ${TARGET_LUFS} ±1`,
    });
  }
  if (loud?.truePeakDbtp != null && loud.truePeakDbtp > TARGET_TRUE_PEAK_DB) {
    flags.push({
      code: "TRUE_PEAK_HIGH",
      detail: `true peak ${loud.truePeakDbtp} dBTP di atas ${TARGET_TRUE_PEAK_DB}`,
    });
  }
  for (const [kind, list, min] of [
    ["BLACK", report.segments?.black, 0.3],
    ["FROZEN", report.segments?.frozen, 2],
    ["SILENCE", report.segments?.silence, 1.5],
  ]) {
    for (const s of list ?? []) {
      if (s.duration >= min) {
        flags.push({
          code: `${kind}_SEGMENT`,
          detail: `${kind.toLowerCase()} ${s.start}-${s.end} dtk (${s.duration} dtk) — konfirmasi disengaja atau tidak di tontonan utuh`,
        });
      }
    }
  }
  for (const [tool, info] of Object.entries(report.tools ?? {})) {
    if (!info.available) {
      flags.push({
        code: "TOOL_UNAVAILABLE",
        detail: `${tool} tidak tersedia; analisis terkait kosong, bukan PASS`,
      });
    }
  }
  return flags;
}

// ---------------------------------------------------------------- frames
// Hook trio (0,5/1,5/2,5 dtk) + sisanya merata. Frame hanya navigasi
// internal rater; getar/tembus gerak hanya bisa dinilai dari video utuh.
export function frameTimestamps(durationSec, count = 12) {
  if (!durationSec || durationSec <= 0 || count < 1) return [];
  const hook = [0.5, 1.5, 2.5].filter((t) => t < durationSec);
  const rest = Math.max(0, count - hook.length);
  const ts = [...hook];
  for (let i = 0; i < rest; i++) {
    ts.push((durationSec * (i + 0.5)) / rest);
  }
  const uniq = [...new Set(ts.map((t) => Math.round(t * 100) / 100))]
    .filter((t) => t >= 0 && t < durationSec)
    .sort((a, b) => a - b);
  return uniq.slice(0, count);
}

export function fmtTime(sec) {
  if (sec == null || !Number.isFinite(sec)) return "?";
  const m = Math.floor(sec / 60);
  const s = sec - m * 60;
  return `${m}:${s.toFixed(1).padStart(4, "0")}`;
}

// ---------------------------------------------------------------- report MD
// report.md adalah brief buta: tanpa nama file/slug/pembuat. Jangan tambahkan
// identitas sumber ke sini — itu merusak kebutaan rater.
export function renderReportMd(report) {
  const md = report.metadata ?? {};
  const v = md.video ?? {};
  const a = md.audio ?? {};
  const loud = report.loudness;
  const segTable = (title, list) => {
    if (!list?.length) return [`- ${title}: tidak terdeteksi`, ""];
    return [
      `- ${title}: ${list.length} segmen`,
      "",
      `  | mulai | selesai | durasi |`,
      `  |---|---|---|`,
      ...list.map(
        (s) => `  | ${fmtTime(s.start)} | ${fmtTime(s.end)} | ${s.duration} dtk |`,
      ),
      "",
    ];
  };
  const lines = [
    `# Blind rater prep — ${report.source.sha256.slice(0, 12)}`,
    "",
    "Folder ini disiapkan `scripts/rater/rate_prep.mjs` untuk rater buta.",
    "Nilai dengan `scripts/rater/RATER_PROMPT.md`. Rating hanya sah sesudah",
    "menonton + mendengar MP4 utuh tanpa skip; frame di `frames/` hanya",
    "navigasi internal rater dan BUKAN bukti ke user (bukti = video final,",
    "Stage 6.5). Script prep tidak memberi skor.",
    "",
    "## Angka mesin",
    "",
    `- Durasi: ${md.durationSec != null ? `${md.durationSec.toFixed(2)} dtk` : "tidak diketahui"}`,
    `- Video: ${v.codec ?? "?"} ${v.width ?? "?"}x${v.height ?? "?"} @ ${v.fps ?? "?"} fps`,
    `- Audio: ${a.codec ?? "tidak ada"} ${a.sampleRateHz ?? "?"} Hz, ${a.channels ?? "?"} kanal`,
    `- Ukuran file: ${report.source.bytes} byte · sha256 \`${report.source.sha256.slice(0, 12)}…\``,
    loud
      ? `- Loudness: ${loud.integratedLufs} LUFS · true peak ${loud.truePeakDbtp} dBTP · LRA ${loud.lraLu} LU (target ${TARGET_LUFS} LUFS, TP ≤ ${TARGET_TRUE_PEAK_DB})`
      : "- Loudness: tidak terukur (ffmpeg/audio tidak tersedia) — bukan PASS",
    report.volume
      ? `- Volume: mean ${report.volume.meanDb} dB · max ${report.volume.maxDb} dB`
      : "- Volume: tidak terukur",
    "",
    "## Segmen terdeteksi (konfirmasi di tontonan utuh)",
    "",
    ...segTable("Black", report.segments.black),
    ...segTable("Frozen", report.segments.frozen),
    ...segTable("Silence", report.segments.silence),
    "## Flag mesin (observasi, bukan skor)",
    "",
    ...(report.flags.length
      ? report.flags.map((f) => `- [${f.code}] ${f.detail}`)
      : ["- tidak ada flag mesin"]),
    "",
    "## Frame internal rater",
    "",
    ...(report.frames.length
      ? report.frames.map((f) => `- \`${f.file}\` @ ${fmtTime(f.atSec)} (${f.atSec} dtk)`)
      : ["- tidak ada frame (dimatikan / ffmpeg tidak tersedia / durasi tak diketahui)"]),
    ...(report.contactSheet
      ? ["", `- Contact sheet internal: \`${report.contactSheet}\``]
      : []),
    "",
    "## Skor (diisi rater, bukan script)",
    "",
    `8 baris 0-10: ${ROWS.join(", ")}.`,
    `GOOD hanya jika semua baris ≥${GOOD_MIN_ROW} DAN total ≥${GOOD_MIN_TOTAL}/80.`,
    "Top fix tepat satu, wajib, termasuk saat GOOD.",
    "",
  ];
  return lines.join("\n");
}

// ---------------------------------------------------------------- tools
function run(cmd, args, timeoutMs) {
  const r = spawnSync(cmd, args, {
    encoding: "utf8",
    timeout: timeoutMs,
    maxBuffer: 64 * 1024 * 1024,
  });
  return {
    ok: r.status === 0,
    status: r.status,
    stdout: r.stdout ?? "",
    stderr: r.stderr ?? "",
    error: r.error ? String(r.error.code ?? r.error.message) : null,
  };
}

function toolInfo(cmd, timeoutMs) {
  const r = run(cmd, ["-version"], Math.min(timeoutMs, 15000));
  if (r.error === "ENOENT" || (!r.ok && !r.stdout && !r.stderr)) {
    return { available: false, version: null };
  }
  const first = (r.stdout || r.stderr).split(/\r?\n/)[0]?.trim() || null;
  return { available: true, version: first };
}

function sha256File(file) {
  return new Promise((resolve, reject) => {
    const h = createHash("sha256");
    createReadStream(file)
      .on("data", (d) => h.update(d))
      .on("end", () => resolve(h.digest("hex")))
      .on("error", reject);
  });
}

function probeMetadata(file, timeoutMs) {
  const r = run(
    "ffprobe",
    ["-v", "error", "-show_format", "-show_streams", "-of", "json", file],
    timeoutMs,
  );
  if (!r.ok) return { metadata: null, error: r.stderr.trim().slice(0, 500) || r.error };
  let j;
  try {
    j = JSON.parse(r.stdout);
  } catch {
    return { metadata: null, error: "ffprobe output bukan JSON" };
  }
  const streams = j.streams ?? [];
  const vs = streams.find((s) => s.codec_type === "video");
  const as = streams.find((s) => s.codec_type === "audio");
  const fpsOf = (s) => {
    const raw = s?.avg_frame_rate || s?.r_frame_rate;
    if (!raw) return null;
    const [n, d] = raw.split("/").map(Number);
    return d ? round3(n / d) : null;
  };
  return {
    error: null,
    metadata: {
      durationSec: num(j.format?.duration) ?? num(vs?.duration) ?? num(as?.duration),
      format: j.format?.format_name ?? null,
      bitRate: num(j.format?.bit_rate),
      video: vs
        ? {
            codec: vs.codec_name ?? null,
            width: vs.width ?? null,
            height: vs.height ?? null,
            fps: fpsOf(vs),
            frames: num(vs.nb_frames),
            pixFmt: vs.pix_fmt ?? null,
          }
        : null,
      audio: as
        ? {
            codec: as.codec_name ?? null,
            sampleRateHz: num(as.sample_rate),
            channels: as.channels ?? null,
          }
        : null,
    },
  };
}

function analyze(file, metadata, timeoutMs) {
  const dur = metadata?.durationSec ?? null;
  const segments = { black: [], frozen: [], silence: [] };
  let loudness = null;
  let volume = null;
  const errors = [];

  if (metadata?.video) {
    // Satu pass decode video untuk black+freeze sekaligus.
    const r = run(
      "ffmpeg",
      [
        "-hide_banner", "-nostats", "-i", file,
        "-vf", "blackdetect=d=0.1:pix_th=0.10,freezedetect=n=-60dB:d=1.0",
        "-an", "-f", "null", "-",
      ],
      timeoutMs,
    );
    segments.black = parseBlackdetect(r.stderr);
    segments.frozen = parseFreezedetect(r.stderr, dur);
    if (!r.ok && !segments.black.length && !segments.frozen.length) {
      errors.push(`video detect gagal: ${(r.stderr || r.error || "").trim().slice(-300)}`);
    }
  }
  if (metadata?.audio) {
    const loud = run(
      "ffmpeg",
      [
        "-hide_banner", "-nostats", "-i", file, "-vn",
        "-af", "loudnorm=print_format=json", "-f", "null", "-",
      ],
      timeoutMs,
    );
    loudness = parseLoudnorm(loud.stderr);
    if (!loudness) errors.push("loudnorm tidak menghasilkan JSON");
    const vol = run(
      "ffmpeg",
      [
        "-hide_banner", "-nostats", "-i", file, "-vn",
        "-af", "silencedetect=noise=-45dB:d=0.8,volumedetect",
        "-f", "null", "-",
      ],
      timeoutMs,
    );
    segments.silence = parseSilencedetect(vol.stderr, dur);
    volume = parseVolumedetect(vol.stderr);
    if (!vol.ok && !volume) {
      errors.push(`silence/volume gagal: ${(vol.stderr || vol.error || "").trim().slice(-300)}`);
    }
  }
  return { segments, loudness, volume, errors };
}

function extractFrames(file, outDir, durationSec, count, timeoutMs) {
  const framesDir = path.join(outDir, "frames");
  rmSync(framesDir, { recursive: true, force: true });
  mkdirSync(framesDir, { recursive: true });
  const frames = [];
  const stamps = frameTimestamps(durationSec, count);
  stamps.forEach((atSec, i) => {
    const name = `frame-${String(i + 1).padStart(2, "0")}.jpg`;
    const r = run(
      "ffmpeg",
      [
        "-hide_banner", "-loglevel", "error", "-ss", String(atSec),
        "-i", file, "-frames:v", "1", "-vf", "scale=360:-2", "-q:v", "4",
        "-y", path.join(framesDir, name),
      ],
      timeoutMs,
    );
    if (r.ok && existsSync(path.join(framesDir, name))) {
      frames.push({ file: `frames/${name}`, atSec });
    }
  });
  let contactSheet = null;
  if (frames.length >= 4) {
    const cols = 4;
    const rows = Math.ceil(frames.length / cols);
    const r = run(
      "ffmpeg",
      [
        "-hide_banner", "-loglevel", "error",
        "-i", path.join(framesDir, "frame-%02d.jpg"),
        "-filter_complex", `tile=${cols}x${rows}:margin=4:padding=4`,
        "-frames:v", "1", "-q:v", "4", "-y",
        path.join(outDir, "contact-sheet.jpg"),
      ],
      timeoutMs,
    );
    if (r.ok && existsSync(path.join(outDir, "contact-sheet.jpg"))) {
      contactSheet = "contact-sheet.jpg";
    }
  }
  // Penanda eksplisit di folder frame: internal, bukan bukti ke user.
  writeFileSync(
    path.join(framesDir, "INTERNAL_RATER_ONLY.txt"),
    "Frame navigasi internal rater buta. Bukan bukti kualitas ke user.\n" +
      "Bukti ke user adalah video final ditonton utuh (Stage 6.5).\n",
  );
  return { frames, contactSheet };
}

// ---------------------------------------------------------------- prep
export async function prep(file, opts = {}) {
  const timeoutMs = opts.timeoutMs ?? 10 * 60 * 1000;
  const bytes = statSync(file).size;
  const sha256 = await sha256File(file);
  const outDir = opts.outDir ?? path.join(process.cwd(), "out", "rater", sha256.slice(0, 12));
  mkdirSync(outDir, { recursive: true });

  const tools = {
    ffprobe: toolInfo("ffprobe", timeoutMs),
    ffmpeg: toolInfo("ffmpeg", timeoutMs),
  };
  let metadata = null;
  let probeError = null;
  if (tools.ffprobe.available) {
    ({ metadata, error: probeError } = probeMetadata(file, timeoutMs));
  }
  metadata ??= { durationSec: null, format: null, bitRate: null, video: null, audio: null };

  let segments = { black: [], frozen: [], silence: [] };
  let loudness = null;
  let volume = null;
  let analysisErrors = [];
  if (tools.ffmpeg.available && (metadata.video || metadata.audio)) {
    ({ segments, loudness, volume, errors: analysisErrors } = analyze(
      file, metadata, timeoutMs,
    ));
  }

  let frames = [];
  let contactSheet = null;
  if (opts.frames !== 0 && tools.ffmpeg.available && metadata.durationSec) {
    ({ frames, contactSheet } = extractFrames(
      file, outDir, metadata.durationSec, opts.frames ?? 12, timeoutMs,
    ));
  }

  const report = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    // Tanpa nama file/slug/pembuat: folder ini yang diserahkan ke rater buta.
    source: { sha256, bytes, extension: path.extname(file).toLowerCase() || null },
    tools,
    probeError,
    analysisErrors,
    metadata,
    loudness,
    volume,
    segments,
    frames,
    contactSheet,
    flags: [],
    scoring: {
      rows: ROWS,
      goodRule: `semua baris >= ${GOOD_MIN_ROW} DAN total >= ${GOOD_MIN_TOTAL}/80`,
      scores: null,
      verdict: null,
      note: "prep tidak memberi skor; skor hanya dari rater buta yang menonton MP4 utuh",
    },
    evidenceRule:
      "frame/contact sheet internal rater saja, bukan bukti ke user; bukti ke user = video final utuh (Stage 6.5)",
  };
  report.flags = computeFlags(report);
  writeFileSync(path.join(outDir, "report.json"), JSON.stringify(report, null, 2) + "\n");
  writeFileSync(path.join(outDir, "report.md"), renderReportMd(report));
  return { report, outDir, sha256 };
}

// ---------------------------------------------------------------- self-test
export function selfTest() {
  const checks = [];
  const eq = (name, got, want) =>
    checks.push({ name, pass: JSON.stringify(got) === JSON.stringify(want), got, want });
  const ok = (name, cond, got = cond) => checks.push({ name, pass: !!cond, got, want: true });

  const all = (v) => Object.fromEntries(ROWS.map((r) => [r, v]));
  eq("verdict semua 7 total 56 = WEAK", verdict(all(7)).verdict, "WEAK");
  eq("verdict semua 7,5 total 60 = GOOD", verdict(all(7.5)).verdict, "GOOD");
  eq(
    "verdict satu 6,5 total tinggi = WEAK",
    verdict({ ...all(9), motion: 6.5 }).verdict,
    "WEAK",
  );
  eq("verdict total dihitung", verdict(all(8)).total, 64);
  ok("verdict baris kurang invalid", !verdict({ hook: 8 }).valid);
  ok("verdict skor >10 invalid", !verdict({ ...all(8), hook: 11 }).valid);
  ok("verdict bukan kelipatan 0,5 invalid", !verdict({ ...all(8), hook: 7.3 }).valid);

  eq(
    "parse blackdetect",
    parseBlackdetect("[blackdetect] black_start:1.2 black_end:2.0 black_duration:0.8"),
    [{ start: 1.2, end: 2, duration: 0.8 }],
  );
  eq(
    "parse freezedetect pasangan",
    parseFreezedetect("freeze_start: 10.5\nfreeze_end: 12.5 | freeze_duration: 2"),
    [{ start: 10.5, end: 12.5, duration: 2 }],
  );
  eq(
    "parse freezedetect open-ended di EOF",
    parseFreezedetect("freeze_start: 68", 70),
    [{ start: 68, end: 70, duration: 2, openEnded: true }],
  );
  eq(
    "parse silencedetect",
    parseSilencedetect("silence_start: 3.25\nsilence_end: 5 | silence_duration: 1.75"),
    [{ start: 3.25, end: 5, duration: 1.75 }],
  );
  eq(
    "parse loudnorm",
    parseLoudnorm('x\n{\n"input_i" : "-14.30",\n"input_tp" : "-2.10",\n"input_lra" : "4.50",\n"input_thresh" : "-24.1",\n"target_offset" : "0.3"\n}'),
    {
      integratedLufs: -14.3,
      truePeakDbtp: -2.1,
      lraLu: 4.5,
      thresholdLufs: -24.1,
      targetOffsetLu: 0.3,
    },
  );
  eq("parse loudnorm kosong = null", parseLoudnorm("tidak ada json"), null);
  eq(
    "parse volumedetect",
    parseVolumedetect("mean_volume: -18.2 dB\nmax_volume: -2.0 dB"),
    { meanDb: -18.2, maxDb: -2 },
  );

  const stamps = frameTimestamps(70, 12);
  ok("frame timestamps hook trio dulu", stamps.slice(0, 3).join() === "0.5,1.5,2.5", stamps);
  ok(
    "frame timestamps monoton dalam durasi",
    stamps.length === 12 &&
      stamps.every((t, i) => t < 70 && (i === 0 || t > stamps[i - 1])),
    stamps,
  );
  eq("frame timestamps durasi 0 kosong", frameTimestamps(0), []);

  const synthetic = {
    source: { sha256: "a".repeat(64), bytes: 123 },
    tools: { ffmpeg: { available: true }, ffprobe: { available: false } },
    metadata: {
      durationSec: 45,
      video: { codec: "h264", width: 720, height: 1280, fps: 24 },
      audio: { codec: "aac", sampleRateHz: 48000, channels: 2 },
    },
    loudness: { integratedLufs: -20, truePeakDbtp: -0.2, lraLu: 3 },
    volume: { meanDb: -25, maxDb: -1 },
    segments: {
      black: [{ start: 1, end: 2, duration: 1 }],
      frozen: [],
      silence: [{ start: 5, end: 8, duration: 3 }],
    },
    frames: [{ file: "frames/frame-01.jpg", atSec: 0.5 }],
    contactSheet: null,
    flags: [],
  };
  synthetic.flags = computeFlags(synthetic);
  const codes = synthetic.flags.map((f) => f.code);
  for (const want of [
    "DURATION_OUTSIDE_60_90",
    "RESOLUTION_NOT_1080X1920",
    "FPS_NOT_30",
    "LOUDNESS_OFF_TARGET",
    "TRUE_PEAK_HIGH",
    "BLACK_SEGMENT",
    "SILENCE_SEGMENT",
    "TOOL_UNAVAILABLE",
  ]) {
    ok(`flag ${want}`, codes.includes(want), codes);
  }
  const clean = {
    ...synthetic,
    tools: { ffmpeg: { available: true }, ffprobe: { available: true } },
    metadata: {
      durationSec: 70,
      video: { codec: "h264", width: 1080, height: 1920, fps: 30 },
      audio: { codec: "aac", sampleRateHz: 48000, channels: 2 },
    },
    loudness: { integratedLufs: -14.2, truePeakDbtp: -2, lraLu: 4 },
    segments: { black: [], frozen: [], silence: [] },
  };
  eq("flag bersih = kosong", computeFlags(clean), []);

  const md = renderReportMd(synthetic);
  ok("report.md menyebut aturan GOOD", md.includes("total ≥60/80"));
  ok("report.md melarang still sebagai bukti", md.includes("BUKAN bukti ke user"));
  ok("report.md tanpa identitas sumber", !/slug|pembuat:/i.test(md));

  const failed = checks.filter((c) => !c.pass);
  return { checks, failed };
}

// ---------------------------------------------------------------- CLI
function usage() {
  return [
    "Pakai:",
    "  node scripts/rater/rate_prep.mjs <video.mp4> [--out DIR] [--frames N] [--no-frames]",
    "  node scripts/rater/rate_prep.mjs --self-test",
    "",
    "Menulis <out>/report.json + report.md (+ frames/ internal rater).",
    "Default out: out/rater/<sha256-12>/ (buta: tanpa slug/pembuat).",
  ].join("\n");
}

async function main(argv) {
  if (argv.includes("--self-test")) {
    const { checks, failed } = selfTest();
    for (const f of failed) {
      console.error(`FAIL ${f.name}: got=${JSON.stringify(f.got)} want=${JSON.stringify(f.want)}`);
    }
    console.log(
      `[RATER_PREP_SELF_TEST] ${failed.length ? "FAIL" : "PASS"} ${checks.length - failed.length}/${checks.length}`,
    );
    return failed.length ? 1 : 0;
  }
  if (!argv.length || argv.includes("--help") || argv.includes("-h")) {
    console.log(usage());
    return argv.length ? 0 : 2;
  }
  const file = argv.find((a) => !a.startsWith("--"));
  const optVal = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  if (!file || !existsSync(file) || !statSync(file).isFile()) {
    console.error(`input tidak ditemukan: ${file ?? "(kosong)"}\n${usage()}`);
    return 2;
  }
  const framesArg = optVal("--frames");
  const frames = argv.includes("--no-frames")
    ? 0
    : framesArg != null
      ? Number.parseInt(framesArg, 10)
      : 12;
  if (!Number.isInteger(frames) || frames < 0 || frames > 60) {
    console.error("--frames harus bilangan 0..60");
    return 2;
  }
  const timeoutArg = optVal("--timeout-ms");
  const { report, outDir } = await prep(path.resolve(file), {
    outDir: optVal("--out") ? path.resolve(optVal("--out")) : undefined,
    frames,
    timeoutMs: timeoutArg ? Number.parseInt(timeoutArg, 10) : undefined,
  });
  // Pemetaan hash->file hanya untuk koordinator di stdout, tidak masuk laporan.
  console.log(`[RATER_PREP] source=${file}`);
  console.log(`[RATER_PREP] sha256=${report.source.sha256}`);
  console.log(`[RATER_PREP] report=${path.join(outDir, "report.json")}`);
  console.log(`[RATER_PREP] brief=${path.join(outDir, "report.md")}`);
  console.log(
    `[RATER_PREP] duration=${report.metadata.durationSec ?? "?"}s ` +
      `video=${report.metadata.video?.width ?? "?"}x${report.metadata.video?.height ?? "?"}@${report.metadata.video?.fps ?? "?"} ` +
      `loudness=${report.loudness?.integratedLufs ?? "?"}LUFS tp=${report.loudness?.truePeakDbtp ?? "?"}dBTP ` +
      `black=${report.segments.black.length} frozen=${report.segments.frozen.length} silence=${report.segments.silence.length} ` +
      `frames=${report.frames.length} flags=${report.flags.length}`,
  );
  for (const f of report.flags) console.log(`[RATER_PREP_FLAG] ${f.code}: ${f.detail}`);
  console.log("[RATER_PREP] skor belum ada — serahkan folder + MP4 + RATER_PROMPT.md ke rater segar");
  return 0;
}

const isMain =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code),
    (err) => {
      console.error(`[RATER_PREP] gagal: ${err?.stack ?? err}`);
      process.exit(2);
    },
  );
}
