#!/usr/bin/env python3
"""paper_episode_voice.py — restitch voice.wav episode paper ke jam episode (slot plan).

Suara hasil generate (tts_engine / per baris) jalan contiguous, sedangkan subtitle dan
gambar jalan menurut jam plan episode — voice.wav wajib ditempatkan ulang persis ke slot
targetnya (studio: slot baris intro; journey: awal beat + offset studio; tale: offset
tale + start shot + at baris), di-pad silence sampai total frame episode. Episode lama
dibuat ad-hoc tanpa builder; script ini perkakas umumnya (tanpa nama dongeng di logika).

Input daftar segmen JSON (list, atau {"segments": [...]}) — tiap segmen salah satu:
  {"wav": "line_00.wav", "at_s": 17.1}                 seluruh file di at_s
  {"wav": "voice_raw.wav", "line": 3, "at_s": 17.1}    potongan baris `line` dari track
                                                       contiguous, batas dari --words
                                                       (words.json [{word,s,e,line}]:
                                                       min s .. max e baris itu)
  {"wav": "x.wav", "src_s": 1.2, "src_e": 3.4, "at_s": 5.0}   potongan eksplisit
  "at_frame": 513  boleh menggantikan "at_s" (dibagi --fps)
Path wav relatif dicari relatif folder file segmen dulu, lalu cwd.

  python3 scripts/paper_episode_voice.py --segments segments.json --frames 2190 \
      --out voice.wav [--words words.json] [--fps 30] [--pad-s 0] [--report report.json]

--pad-s memperlebar potongan line/src di kedua sisi (napas di tepi kata); penempatan
digeser mundur sebesar pad yang benar-benar terambil di sisi kiri, jadi onset kata
pertama tetap persis di at_s. Segmen utuh (tanpa line/src) tidak di-pad.

Verifikasi KERAS (sample-accurate di 48 kHz, gagal = exit 1 dan TIDAK menulis output —
mixer memotong/mem-pad voice ke cues.frames diam-diam, jadi file setengah jadi berbahaya):
  - tidak ada segmen tumpang tindih (pesan menyebut kedua segmen + slotnya; baris yang
    diucapkan lebih lambat dari tebakan timeLines akan ketahuan di sini, bukan di video);
  - tidak ada segmen mulai < 0 atau berakhir melewati --frames/--fps detik;
  - wav ada, baris words ada, potongan tidak kosong, daftar segmen tidak kosong.
Laporan slot tiap segmen dicetak (at/dur/end/gap ke segmen berikut) dan opsional JSON.

Output: WAV 48 kHz stereo sepanjang persis round(frames/fps*48000) sample, silence pad.
Decode/encode via ffmpeg (pola paper_sound_mix.py), numpy saja — tanpa dependensi baru.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys

import numpy as np

SR = 48000


def die(msg: str) -> "SystemExit":
    print(f"[PAPER_EPISODE_VOICE] {msg}", file=sys.stderr)
    return SystemExit(1)


def decode(path: pathlib.Path) -> np.ndarray:
    """Wav apa pun -> float64 stereo 48 kHz (ffmpeg, pola paper_sound_mix.load)."""
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
        capture_output=True,
    )
    if r.returncode or not r.stdout:
        raise die(f"gagal decode {path}: {r.stderr.decode('utf-8', 'replace').strip()[:300]}")
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def main() -> int:
    ap = argparse.ArgumentParser(description="restitch voice episode paper ke slot jam episode")
    ap.add_argument("--segments", required=True, help='JSON list segmen [{wav, at_s|at_frame, line?|src_s/src_e?}]')
    ap.add_argument("--frames", required=True, type=int, help="total frame episode (plan final; == cues.frames)")
    ap.add_argument("--out", required=True, help="voice.wav tujuan")
    ap.add_argument("--words", default="", help="words.json [{word,s,e,line}] untuk segmen ber-`line`")
    ap.add_argument("--fps", type=float, default=30.0)
    ap.add_argument("--pad-s", type=float, default=0.0, help="perlebar potongan line/src kedua sisi (onset tetap di at_s)")
    ap.add_argument("--report", default="", help="tulis laporan slot JSON ke path ini")
    a = ap.parse_args()
    if a.frames <= 0 or a.fps <= 0 or a.pad_s < 0:
        raise die("--frames/--fps harus > 0 dan --pad-s >= 0")

    seg_path = pathlib.Path(a.segments)
    try:
        doc = json.loads(seg_path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as e:
        raise die(f"--segments {a.segments} tidak terbaca sebagai JSON: {e}")
    segments = doc.get("segments") if isinstance(doc, dict) else doc
    if not isinstance(segments, list) or not segments:
        raise die("--segments harus list tidak kosong (atau {\"segments\": [...]})")

    line_span: dict[int, tuple[float, float]] = {}
    if a.words:
        try:
            words = json.loads(pathlib.Path(a.words).read_text(encoding="utf-8"))
        except (OSError, ValueError) as e:
            raise die(f"--words {a.words} tidak terbaca sebagai JSON: {e}")
        for w in words:
            if "line" not in w:
                raise die("--words: ada kata tanpa field `line` — words.json harus [{word,s,e,line}]")
            lo, hi = line_span.get(w["line"], (float("inf"), float("-inf")))
            line_span[w["line"]] = (min(lo, float(w["s"])), max(hi, float(w["e"])))

    total_s = a.frames / a.fps
    total_n = int(round(total_s * SR))
    cache: dict[pathlib.Path, np.ndarray] = {}
    placed = []  # dict per segmen: label, start_n, audio
    for idx, seg in enumerate(segments):
        if not isinstance(seg, dict) or "wav" not in seg:
            raise die(f"segmen {idx}: harus objek ber-`wav`, dapat {seg!r}")
        if ("at_s" in seg) == ("at_frame" in seg):
            raise die(f"segmen {idx} ({seg['wav']}): isi tepat satu dari at_s / at_frame")
        at_s = float(seg["at_s"]) if "at_s" in seg else float(seg["at_frame"]) / a.fps
        wav = pathlib.Path(seg["wav"])
        if not wav.is_absolute():
            cand = seg_path.parent / wav
            wav = cand if cand.exists() else wav
        if not wav.exists():
            raise die(f"segmen {idx}: wav tidak ada: {seg['wav']} (dicari relatif {seg_path.parent} lalu cwd)")
        wav = wav.resolve()
        if wav not in cache:
            cache[wav] = decode(wav)
        audio = cache[wav]

        label = f"#{idx} {pathlib.Path(seg['wav']).name}"
        src_s = src_e = None
        if "line" in seg:
            if not a.words:
                raise die(f"segmen {idx} ({seg['wav']}): ber-`line` tapi --words tidak diisi")
            if seg["line"] not in line_span:
                raise die(f"segmen {idx}: line {seg['line']} tidak ada di {a.words} (baris ada: {sorted(line_span)})")
            src_s, src_e = line_span[seg["line"]]
            label += f" line {seg['line']}"
        elif "src_s" in seg or "src_e" in seg:
            if "src_s" not in seg or "src_e" not in seg:
                raise die(f"segmen {idx} ({seg['wav']}): src_s dan src_e harus berpasangan")
            src_s, src_e = float(seg["src_s"]), float(seg["src_e"])
            label += f" [{src_s:.3f}..{src_e:.3f}s]"

        pad_left_s = 0.0
        if src_s is not None:
            if src_e <= src_s:
                raise die(f"{label}: potongan kosong/terbalik {src_s}..{src_e}s")
            lo = max(0.0, src_s - a.pad_s)
            hi = min(len(audio) / SR, src_e + a.pad_s)
            pad_left_s = src_s - lo
            audio = audio[int(round(lo * SR)) : int(round(hi * SR))]
            if not len(audio):
                raise die(f"{label}: potongan di luar durasi wav ({len(cache[wav]) / SR:.3f}s)")
        start_n = int(round((at_s - pad_left_s) * SR))
        placed.append({"idx": idx, "label": label, "wav": str(seg["wav"]),
                       "line": seg.get("line"), "at_s": at_s, "start_n": start_n, "audio": audio})

    # ---- verifikasi keras SEBELUM menulis apa pun
    placed.sort(key=lambda p: p["start_n"])
    for p in placed:
        p["end_n"] = p["start_n"] + len(p["audio"])
        if p["start_n"] < 0:
            raise die(f"{p['label']}: mulai di {p['start_n'] / SR:.3f}s < 0 (at_s {p['at_s']:.3f} dikurangi pad)")
        if p["end_n"] > total_n:
            raise die(
                f"{p['label']}: berakhir {p['end_n'] / SR:.3f}s melewati total episode "
                f"{total_s:.3f}s ({a.frames}f @{a.fps:g}fps) — slot/frames salah, voice TIDAK ditulis "
                f"(mixer akan memotongnya diam-diam)"
            )
    for prev, nxt in zip(placed, placed[1:]):
        if nxt["start_n"] < prev["end_n"]:
            raise die(
                f"segmen TUMPANG TINDIH: {prev['label']} [{prev['start_n'] / SR:.3f}..{prev['end_n'] / SR:.3f}s] "
                f"vs {nxt['label']} mulai {nxt['start_n'] / SR:.3f}s "
                f"(overlap {(prev['end_n'] - nxt['start_n']) / SR:.3f}s) — perbaiki slot/durasi barisnya, voice TIDAK ditulis"
            )

    out = np.zeros((total_n, 2))
    for p in placed:
        out[p["start_n"] : p["end_n"]] += p["audio"]

    out_path = pathlib.Path(a.out)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(out, -1, 1) * 32767).astype("<i2").tobytes()
    r = subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", str(out_path)],
        input=pcm, capture_output=True,
    )
    if r.returncode:
        raise die(f"gagal menulis {a.out}: {r.stderr.decode('utf-8', 'replace').strip()[:300]}")

    rows = []
    for i, p in enumerate(placed):
        gap = (placed[i + 1]["start_n"] - p["end_n"]) / SR if i + 1 < len(placed) else (total_n - p["end_n"]) / SR
        rows.append({
            "idx": p["idx"], "wav": p["wav"], "line": p["line"],
            "at_s": round(p["at_s"], 4), "start_s": round(p["start_n"] / SR, 4),
            "dur_s": round(len(p["audio"]) / SR, 4), "end_s": round(p["end_n"] / SR, 4),
            "gap_after_s": round(gap, 4),
        })
        print(f"  {p['label']:<44} at {p['at_s']:7.3f}s  [{p['start_n'] / SR:7.3f}..{p['end_n'] / SR:7.3f}s]  dur {len(p['audio']) / SR:5.3f}s  gap {gap:6.3f}s")
    peak_db = 20 * np.log10(np.max(np.abs(out)) + 1e-12)
    print(f"[PAPER_EPISODE_VOICE] {a.out}: {total_s:.3f}s ({a.frames}f @{a.fps:g}fps, {total_n} sample 48kHz stereo), "
          f"{len(placed)} segmen, 0 overlap, peak {peak_db:.2f} dBFS")
    if a.report:
        pathlib.Path(a.report).parent.mkdir(parents=True, exist_ok=True)
        pathlib.Path(a.report).write_text(json.dumps(
            {"frames": a.frames, "fps": a.fps, "seconds": round(total_s, 4), "sample_rate": SR,
             "segments": rows}, indent=2) + "\n", encoding="utf-8")
    return 0


if __name__ == "__main__":
    sys.exit(main())
