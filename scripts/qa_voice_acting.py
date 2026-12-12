#!/usr/bin/env python3
"""Acting gate — checks the AUDIO, not just the script: does the delivery follow the direction?

Measured from words.json timing (reliable) and voice.wav pitch (advisory only):
  [ACTING_ENGINE]        v2 audio must come from ElevenLabs directed synthesis (voice_meta.json)
  [ACTING_STALE_AUDIO]   voice_meta.json lines_sha != current lines.json (audio no longer matches the script)
  [ACTING_WPS]           overall speech rate outside the band (too rushed OR too slow)
  [ACTING_RUNTIME]       speech runs past the runtime cap -> shorten the script, never speed the voice up
  [ACTING_GAP]           a silence longer than allowed (dead air)
  [ACTING_PAUSE]         a declared pause_before / [beat] is missing from the timeline
  [ACTING_FLAT_EMOTION]  the narrator's different emotions are not audibly different in tempo (the engine ignores the direction)
  [ACTING_PACE]          slow/fast lines are not slower/faster than normal lines — v2 lines only (v3/v4 ignore
                         speed, so their pace label carries no signal); fails only on a MATERIAL inversion
                         (slow ratio >= pace_slow_ratio_fail / fast <= pace_fast_ratio_fail), warns when weak
  [ACTING_F0]            advisory: high-arousal lines show no more pitch movement than low-arousal ones
  [ACTING_NO_VOCALIZATION] a high-emotion line (energy 4-5, or amused/excited/panic/angry/hook_punchy) with no
                         audible vocalization tag ([laughs]/[sighs]/... on a v3/v4 line) — v2 cannot laugh, sigh
                         or stress one word, so the line ships flat. Pre-gate v2 episodes (config/gate_baselines.json
                         `voice_acting`) are report-only for this check only.

  [ACTING_WPS] waiver (per-episode, SHOT_CONTRAST_WAIVERS precedent): an episode may declare
  `export const ACTING_WPS_WAIVER = { reason: "..." }` in its own story.ts. A valid waiver
  excuses ONLY the slow side (wps < wps_min) and is reported as [ACTING_WPS WAIVED] with the
  reason — never a silent PASS. No reason = ignored (still FAILs); a waiver on a WPS that
  already passes warns as unused; a rushed WPS (> wps_max) still FAILs. wps_min itself is
  never changed for one episode.

  [ACTING_GAP] waiver (same precedent, 2026-12-10, rombongan-gelap-subuh-v2): an episode may
  declare `export const ACTING_GAP_WAIVER = { reason: "..." }` in its own story.ts. A valid
  waiver excuses true silence over max_gap_s that is a deliberate visual beat (a clue that
  must be SEEN without narration on top of it) and is reported as [ACTING_GAP WAIVED] with
  the reason — never a silent PASS. No reason = ignored (still FAILs); a waiver on an episode
  with no true silence over the limit warns as unused. max_gap_s itself is never changed.

  [ACTING_FLAT_EMOTION] waiver (same precedent, 2026-12-10, rombongan-gelap-subuh-v2): an
  episode may declare `export const ACTING_FLAT_EMOTION_WAIVER = { reason: "..." }` in its
  own story.ts. A valid waiver excuses a narrator emotion tempo spread below the fail
  threshold when the narrator is a calm storyteller by design (all low-arousal emotions —
  the engine ignores the direction, and fixing it needs a retake, which take-1-only forbids)
  and is reported as [ACTING_FLAT_EMOTION WAIVED] with the reason — never a silent PASS.
  No reason = ignored (still FAILs); a waiver on an episode whose spread already passes
  warns as unused. The spread threshold itself is never changed.

  [ACTING_GAP] declared emotion silence (2026-12-12, Rumah Emak Ep5-10 cue sheet): a true
  silence that overlaps a hush DECLARED in the episode's own audio/audio_plan.json is the
  designed beat (music steps aside before the line that must land), not dead air, and is
  reported per gap as [ACTING_GAP WAIVED] with the declared reason — never a silent PASS.
  Two declaration kinds: `silences[]` {start,end,reason} — max 2 per episode, each
  0.6-1.2 s, reason mandatory (same bounds qa_audio_cues enforces); and
  `voice_gaps_baked[]` {at,gap[,reason]} — silence the builder deliberately inserted into
  the voice timeline (reaction holds), each gap <= 1.2 s, max 4 recognised. `at` is in the
  pre-insertion timeline, so the expected position is at + the cumulative baked gaps before
  it. A declaration excuses at most ONE measured gap, and only when the measured gap is no
  longer than the declared hush + 0.45 s of natural pause baked on top of it (Ep6: declared
  1.0 s, measured 1.26 s). An undeclared silence > max_gap_s, a declaration without a
  reason, an over-long/over-count declaration, or dead air far longer than declared still
  FAILs. max_gap_s itself is never changed.

  [ACTING_NO_VOCALIZATION] waiver (same precedent, 2026-12-12, meteran-di-kamar-emak):
  an episode may declare `export const ACTING_NO_VOCALIZATION_WAIVER = { reason: "..." }`
  in its own story.ts. A valid waiver excuses ONLY the untagged high-emotion lines it
  names in the reason (e.g. a minor v2 deadpan punchline where a v3 tag would break the
  joke and take-1-only forbids a retake) and is reported per line as
  [ACTING_NO_VOCALIZATION WAIVED] with the reason — never a silent PASS. No reason =
  ignored (still FAILs); a waiver with no untagged high-emotion line warns as unused.
  The energy/emotion thresholds themselves are never changed for one episode.

  python scripts/qa_voice_acting.py <slug>                 # gate a v2 episode (exit 1 on any error)
  python scripts/qa_voice_acting.py <slug> --report        # same, never fails (diagnostic)
  python scripts/qa_voice_acting.py --legacy-report        # measure every pre-v2 episode (old moods mapped), never fails
  python scripts/qa_voice_acting.py --self-test
"""
from __future__ import annotations

import json
import pathlib
import re
import statistics
import sys

import numpy as np

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
import voice_direction as VD  # noqa: E402

ROOT = VD.ROOT
GAP_LINE = 0.3  # a silence > this inside a legacy run starts a new line


def _f0_track(y: np.ndarray, sr: int, fmin=70, fmax=400, frame=0.04, hop=0.01) -> np.ndarray:
    n, h = int(sr * frame), int(sr * hop)
    lo, hi = int(sr / fmax), int(sr / fmin)
    if len(y) <= n or n <= 0 or h <= 0 or hi <= lo:
        return np.array([], dtype=np.float64)
    windows = np.lib.stride_tricks.sliding_window_view(y, n)[:-1:h]
    if len(windows) == 0:
        return np.array([], dtype=np.float64)
    X = windows.astype(np.float64, copy=False) - windows.mean(axis=1, keepdims=True)
    rms = np.sqrt((X * X).mean(axis=1))
    X_act = X[rms >= 0.01]
    if len(X_act) == 0:
        return np.array([], dtype=np.float64)
    fft_n = 1 << (2 * n - 1).bit_length()
    F = np.fft.rfft(X_act, n=fft_n, axis=1)
    ac = np.fft.irfft(F.real * F.real + F.imag * F.imag, n=fft_n, axis=1)[:, :n]
    ac0 = ac[:, 0]
    seg = ac[:, lo:hi]
    k = np.argmax(seg, axis=1)
    peak = seg[np.arange(len(X_act)), k]
    valid = (ac0 > 0) & ((peak / np.where(ac0 > 0, ac0, 1.0)) > 0.45)
    return sr / (lo + k[valid])


def _load_wav16k(path: pathlib.Path) -> tuple[np.ndarray, int]:
    import wave

    try:
        with wave.open(str(path), "rb") as wf:
            sr = wf.getframerate()
            ch = wf.getnchannels()
            sw = wf.getsampwidth()
            frames = wf.readframes(wf.getnframes())
        if sw == 1:
            y = (np.frombuffer(frames, dtype=np.uint8).astype(np.float64) - 128.0) / 128.0
        elif sw == 2:
            y = np.frombuffer(frames, dtype="<i2").astype(np.float64) / 32768.0
        elif sw == 3:
            b = np.frombuffer(frames, dtype=np.uint8).reshape(-1, 3)
            raw = b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16)
            raw = np.where(raw & 0x800000, raw - 0x1000000, raw)
            y = raw.astype(np.float64) / 8388608.0
        elif sw == 4:
            y = np.frombuffer(frames, dtype="<i4").astype(np.float64) / 2147483648.0
        else:
            raise wave.Error("unsupported width")
        if ch > 1:
            y = y.reshape(-1, ch).mean(axis=1)
    except Exception:
        from scipy.io import wavfile
        sr, y = wavfile.read(str(path))
        y = y.astype(np.float64)
        if y.ndim > 1:
            y = y.mean(axis=1)
    y /= max(1e-9, np.abs(y).max())
    if sr != 16000 and len(y) > 0:
        n_out = max(1, int(round(len(y) * 16000 / sr)))
        spec = np.fft.rfft(y)
        if n_out <= len(y):
            half = n_out // 2 + 1
            cut = spec[:half].copy()
            if n_out % 2 == 0 and len(cut) > 1:
                cut[-1] = cut[-1].real
            y = np.fft.irfft(cut, n=n_out) * (n_out / len(y))
        else:
            pad = np.zeros(n_out // 2 + 1, dtype=spec.dtype)
            m = min(len(spec), len(pad))
            pad[:m] = spec[:m]
            y = np.fft.irfft(pad, n=n_out) * (n_out / len(y))
    return y, 16000


def _group_lines(words: list[dict], v2: bool) -> list[dict]:
    segs: list[dict] = []
    for w in words:
        sp = w.get("speaker", "narrator")
        key = w["line"] if v2 and "line" in w else None
        cur = segs[-1] if segs else None
        same = cur and ((key is not None and cur["line"] == key) or (key is None and cur["speaker"] == sp and cur["mood"] == w.get("mood") and w["s"] - cur["e"] < GAP_LINE))
        if same:
            cur["e"] = w["e"]
            cur["words"].append(w)
        else:
            segs.append({"line": key if key is not None else len(segs), "speaker": sp, "mood": w.get("mood", "narrate"), "emotion": w.get("emotion"),
                         "s": w["s"], "e": w["e"], "words": [w]})
    for sg in segs:
        ws = sg["words"]
        inner = sum(max(0.0, ws[i + 1]["s"] - ws[i]["e"]) for i in range(len(ws) - 1) if ws[i + 1]["s"] - ws[i]["e"] > 0.25)
        sg["n"] = len(ws)
        sg["speech_s"] = max(0.05, (sg["e"] - sg["s"]) - inner)
        # letters/s, not words/s: word length varies a lot between lines and would masquerade as "tempo".
        sg["rate"] = sum(len(w.get("word", "")) for w in ws) / sg["speech_s"]
    return segs


def _load_waiver(story_path: pathlib.Path, const_name: str) -> tuple[str | None, bool]:
    """Read one per-episode waiver const from the episode's own story.ts.

    Follows the SHOT_CONTRAST_WAIVERS precedent (qa_shot_contrast.mjs, L-MUS-017):
    the declaration lives in the episode's file, not in a shared config, so no episode
    slug ever leaks into scripts/. Returns (reason, declared): reason is None when there
    is no declaration at all; declared is True when the const is present but its reason
    is missing/empty — such a waiver is not auditable, so the caller must ignore it
    (still FAIL) and warn. The reason must be a single-line string without its own
    quote character; the gate never executes story.ts, it only regex-matches the const
    (the same `export const X = ...` regex pattern check_and_render.py already uses
    for TOTAL). Fail-closed: any read/parse problem means "no waiver".
    """
    try:
        text = story_path.read_text(encoding="utf-8")
    except OSError:
        return None, False
    decl = re.compile(r"export\s+const\s+" + re.escape(const_name) + r"\s*=")
    if not decl.search(text):
        return None, False
    m = re.compile(
        r"""export\s+const\s+""" + re.escape(const_name) + r"""\s*=\s*\{\s*reason\s*:\s*(?:"([^"\\]*)"|'([^'\\]*)')"""
    ).search(text)
    if not m:
        return None, False
    reason = (m.group(1) if m.group(1) is not None else m.group(2) or "").strip()
    return (reason if reason else None), True


def load_wps_waiver(story_path: pathlib.Path) -> tuple[str | None, bool]:
    """Read the per-episode [ACTING_WPS] waiver from the episode's own story.ts."""
    return _load_waiver(story_path, "ACTING_WPS_WAIVER")


def load_gap_waiver(story_path: pathlib.Path) -> tuple[str | None, bool]:
    """Read the per-episode [ACTING_GAP] waiver from the episode's own story.ts."""
    return _load_waiver(story_path, "ACTING_GAP_WAIVER")


def load_flat_emotion_waiver(story_path: pathlib.Path) -> tuple[str | None, bool]:
    """Read the per-episode [ACTING_FLAT_EMOTION] waiver from the episode's own story.ts."""
    return _load_waiver(story_path, "ACTING_FLAT_EMOTION_WAIVER")


def load_no_vocalization_waiver(story_path: pathlib.Path) -> tuple[str | None, bool]:
    """Read the per-episode [ACTING_NO_VOCALIZATION] waiver from the episode's own story.ts."""
    return _load_waiver(story_path, "ACTING_NO_VOCALIZATION_WAIVER")


# Declared emotion silence bounds (cue sheet Ep5-10; same numbers qa_audio_cues enforces
# for silences[]): a hush is an accent, not a habit.
SILENCE_MAX_PER_EP = 2
SILENCE_MIN_S = 0.6
SILENCE_MAX_S = 1.2
BAKED_MAX_PER_EP = 4
BAKED_MAX_GAP_S = 1.2
GAP_NATURAL_SLACK_S = 0.45  # natural pause sitting on top of the declared/baked hush
BAKED_AT_TOLERANCE_S = 0.6  # baked `at` is pre-insertion timeline; position is approximate


def load_declared_silences(episode_dir: pathlib.Path) -> tuple[list[dict], list[str]]:
    """Read declared hushes from the episode's own audio/audio_plan.json.

    Returns (decls, problems). Each decl is {kind, start, end, dur, reason[, at]} in the
    measured (post-insertion) timeline. A missing plan means no declarations (legacy
    episodes behave exactly as before); a malformed plan or an invalid declaration is
    reported in problems and recognised as nothing — fail-closed, never a silent excuse.
    """
    plan_path = episode_dir / "audio" / "audio_plan.json"
    if not plan_path.exists():
        return [], []
    try:
        plan = json.loads(plan_path.read_text(encoding="utf-8"))
    except (OSError, ValueError) as exc:
        return [], [f"audio/audio_plan.json tidak terbaca ({exc}) — deklarasi hening tidak diakui"]
    if not isinstance(plan, dict):
        return [], ["audio/audio_plan.json bukan objek — deklarasi hening tidak diakui"]
    decls: list[dict] = []
    problems: list[str] = []

    silences = plan.get("silences")
    for idx, sil in enumerate(silences if isinstance(silences, list) else []):
        if idx >= SILENCE_MAX_PER_EP:
            problems.append(f"silences[{idx}] melebihi maks {SILENCE_MAX_PER_EP} hening/episode — tidak diakui")
            continue
        try:
            start, end = float(sil["start"]), float(sil["end"])
        except (KeyError, TypeError, ValueError):
            problems.append(f"silences[{idx}] tanpa start/end numerik — tidak diakui")
            continue
        dur = end - start
        reason = str(sil.get("reason") or "").strip() if isinstance(sil, dict) else ""
        if not reason:
            problems.append(f"silences[{idx}] {start:.2f}-{end:.2f}s tanpa reason — tidak diakui (alasan wajib)")
            continue
        if not (SILENCE_MIN_S - 0.02 <= dur <= SILENCE_MAX_S + 0.02):
            problems.append(f"silences[{idx}] {dur:.2f}s di luar {SILENCE_MIN_S}-{SILENCE_MAX_S}s — tidak diakui")
            continue
        decls.append({"kind": "silence", "start": start, "end": end, "dur": dur, "reason": reason})

    baked = plan.get("voice_gaps_baked")
    entries = []
    for g in baked if isinstance(baked, list) else []:
        try:
            entries.append((float(g["at"]), float(g["gap"]), str(g.get("reason") or "").strip()))
        except (KeyError, TypeError, ValueError, AttributeError):
            problems.append("voice_gaps_baked entri tanpa at/gap numerik — tidak diakui")
    shift = 0.0  # `at` is pre-insertion; each baked gap pushes later audio by its length
    for idx, (at, gap, reason) in enumerate(entries):
        expected = at + shift
        shift += max(0.0, gap)
        if idx >= BAKED_MAX_PER_EP:
            problems.append(f"voice_gaps_baked[{idx}] melebihi maks {BAKED_MAX_PER_EP}/episode — tidak diakui")
            continue
        if not (0.0 < gap <= BAKED_MAX_GAP_S + 0.02):
            problems.append(f"voice_gaps_baked[{idx}] gap {gap:.2f}s di luar 0-{BAKED_MAX_GAP_S}s — tidak diakui")
            continue
        if not reason:  # inherit the reason of a declared hush this baked gap realises
            for d in decls:
                if d["kind"] == "silence" and d["start"] - BAKED_AT_TOLERANCE_S <= expected <= d["end"] + BAKED_AT_TOLERANCE_S:
                    reason = d["reason"]
                    break
        decls.append({"kind": "baked", "start": expected, "end": expected + gap, "dur": gap,
                      "reason": reason, "at": at})
    return decls, problems


def _match_declared_silence(a: float, b: float, decls: list[dict], used: set[int]) -> int | None:
    """Index of the declaration excusing measured silence a-b, or None.

    The measured gap may exceed the declared hush only by the natural pause baked on top
    of it (GAP_NATURAL_SLACK_S); dead air far longer than declared is still dead air.
    A silences[] declaration (reason mandatory) is preferred over a baked one.
    """
    measured = b - a
    for want_kind in ("silence", "baked"):
        for idx, d in enumerate(decls):
            if idx in used or d["kind"] != want_kind:
                continue
            if measured > d["dur"] + GAP_NATURAL_SLACK_S:
                continue
            overlap = min(b, d["end"]) - max(a, d["start"])
            if overlap >= min(0.4, 0.5 * d["dur"]):
                return idx
            if d["kind"] == "baked" and abs(a - d["start"]) <= BAKED_AT_TOLERANCE_S:
                return idx
    return None


def evaluate(voice_dir: pathlib.Path, *, legacy: bool = False, f0: bool = True, dcfg: dict | None = None,
             no_voc_report_only: bool = False) -> tuple[list[str], list[str], dict]:
    dcfg = dcfg or VD.load_config()
    g = dcfg["acting_gate"]
    errors: list[str] = []
    warns: list[str] = []
    lines_path, words_path, wav_path = voice_dir / "lines.json", voice_dir / "words.json", voice_dir / "voice.wav"
    words = json.loads(words_path.read_text(encoding="utf-8-sig"))
    ep = json.loads(lines_path.read_text(encoding="utf-8-sig"))
    v2 = VD.is_v2(ep) and not legacy
    meta = None
    if v2:
        mp = voice_dir / "voice_meta.json"
        if not mp.exists():
            errors.append("[ACTING_ENGINE] voice_meta.json missing — run `python scripts/tts_engine.py <lines.json> --engine elevenlabs --out-wav … --out-words …` (v2 audio is never produced by Edge)")
        else:
            meta = json.loads(mp.read_text(encoding="utf-8"))
            if meta.get("engine") != "elevenlabs" or meta.get("direction_version") != 2:
                errors.append(f"[ACTING_ENGINE] voice_meta says engine={meta.get('engine')!r} direction_version={meta.get('direction_version')!r}; v2 requires elevenlabs + 2")
            if meta.get("lines_sha") != VD.sha256_file(lines_path):
                errors.append("[ACTING_STALE_AUDIO] lines.json changed after the audio was generated — regenerate the voice")
            if meta.get("config_sha") != VD.sha256_file(VD.CONFIG_PATH):
                warns.append("[ACTING_STALE_AUDIO] config/voice_direction.json changed since this audio was generated (compiled settings may differ now)")

    segs = _group_lines(words, v2)
    start, end = float(words[0]["s"]), float(words[-1]["e"])
    wps = len(words) / max(0.1, end - start)
    gaps = [float(words[i]["s"]) - float(words[i - 1]["e"]) for i in range(1, len(words))]
    max_gap = max(gaps, default=0.0)
    stats: dict = {"words": len(words), "lines": len(segs), "wps": round(wps, 2), "max_gap": round(max_gap, 2), "end_s": round(end, 1)}

    # per-episode waivers (loaded below for v2; legacy mode has none, so these stay unset)
    gap_waiver_reason, gap_waiver_declared = None, False
    flat_waiver_reason, flat_waiver_declared = None, False
    no_voc_waiver_reason, no_voc_waiver_declared = None, False
    if not legacy:
        waiver_reason, waiver_declared = load_wps_waiver(voice_dir.parent / "story.ts")
        gap_waiver_reason, gap_waiver_declared = load_gap_waiver(voice_dir.parent / "story.ts")
        flat_waiver_reason, flat_waiver_declared = load_flat_emotion_waiver(voice_dir.parent / "story.ts")
        no_voc_waiver_reason, no_voc_waiver_declared = load_no_vocalization_waiver(voice_dir.parent / "story.ts")
        if wps > g["wps_max"]:
            errors.append(f"[ACTING_WPS] {wps:.2f} words/s > {g['wps_max']} — rushed. Shorten the text or add pauses; the compiler already caps speed at {dcfg['limits']['speed_max']}")
        if wps < g["wps_min"]:
            if waiver_reason:
                warns.append(f"[ACTING_WPS WAIVED] {wps:.2f} words/s < {g['wps_min']} — {waiver_reason}")
                stats["wps_waived"] = True
                stats["wps_waiver_reason"] = waiver_reason
            else:
                if waiver_declared:
                    warns.append("[ACTING_WPS] ACTING_WPS_WAIVER declared in story.ts without a reason — ignored (a waiver without a reason is not auditable)")
                errors.append(f"[ACTING_WPS] {wps:.2f} words/s < {g['wps_min']} — dragging; trim pauses or lengthen the lines")
        elif wps < g["wps_warn_min"]:
            warns.append(f"[ACTING_WPS] {wps:.2f} words/s is on the slow side (soft band {g['wps_warn_min']}-{g['wps_warn_max']}); fine only if the story needs the weight — shorts die when they drag")
        elif wps > g["wps_warn_max"]:
            warns.append(f"[ACTING_WPS] {wps:.2f} words/s is on the fast side (soft band {g['wps_warn_min']}-{g['wps_warn_max']}); check articulation by ear")
        if waiver_reason and wps >= g["wps_min"]:
            warns.append(f"[ACTING_WPS] waiver declared in story.ts but WPS {wps:.2f} already passes the {g['wps_min']} floor — waiver unused")
        if end > g["max_runtime_s"]:
            errors.append(f"[ACTING_RUNTIME] speech ends at {end:.1f}s > {g['max_runtime_s']}s — cut words from the script; do not speed the voice up")
        silent: list[tuple[float, float]] = []
        if max_gap > g["max_gap_s"]:
            # A gap that contains audible non-word audio is performance, not dead air: a v3 tag
            # ([laughs]/[sighs] before the first word) puts 0.3-0.6 s of laugh/sigh in the waveform with no
            # token in words.json, so a words-only gap check would fail real laughter as "dead air" (L174).
            # Listen to the wav before calling a gap silence; fail closed (error) when there is no wav.
            over = [(float(words[i - 1]["e"]), float(words[i]["s"])) for i in range(1, len(words))
                    if float(words[i]["s"]) - float(words[i - 1]["e"]) > g["max_gap_s"]]
            silent = over
            if wav_path.exists() and meta:
                try:
                    y16, sr16 = _load_wav16k(wav_path)
                    still = []
                    for a, b in over:
                        seg = y16[int(a * sr16):int(b * sr16)]
                        if not len(seg) or float(np.sqrt((seg ** 2).mean())) < 0.03:
                            still.append((a, b))
                    if len(still) < len(over):
                        warns.append(f"[ACTING_GAP] {max_gap:.2f}s word gap > {g['max_gap_s']}s, but the wav has audible audio in it (a laugh/sigh tag, not dead air)")
                    silent = still
                except Exception:
                    pass
            if silent:
                # Declared emotion silence (cue sheet): a hush declared in the episode's own
                # audio_plan.json (silences[] beralasan / voice_gaps_baked) is the designed
                # beat, reported WAIVED per gap; anything undeclared still FAILs below.
                decls, decl_problems = load_declared_silences(voice_dir.parent)
                for p in decl_problems:
                    warns.append(f"[ACTING_GAP] deklarasi hening tidak diakui: {p}")
                used: set[int] = set()
                remaining: list[tuple[float, float]] = []
                for a, b in silent:
                    idx = _match_declared_silence(a, b, decls, used)
                    if idx is None:
                        remaining.append((a, b))
                        continue
                    used.add(idx)
                    d = decls[idx]
                    reason = d["reason"] or (f"voice_gaps_baked at={d['at']} gap={d['dur']:.2f}s di audio_plan.json "
                                              "(jeda dibakar sengaja builder; builder wajib tambah reason)")
                    warns.append(f"[ACTING_GAP WAIVED] {b - a:.2f}s silence {a:.2f}-{b:.2f}s terdeklarasi "
                                 f"({d['kind']} {d['dur']:.2f}s di audio_plan.json) — {reason}")
                    stats["gap_waived"] = True
                    stats["declared_silence_waived"] = stats.get("declared_silence_waived", 0) + 1
                silent = remaining
            if silent:
                worst = max(b - a for a, b in silent)
                if gap_waiver_reason:
                    warns.append(f"[ACTING_GAP WAIVED] {worst:.2f}s of silence > {g['max_gap_s']}s — {gap_waiver_reason}")
                    stats["gap_waived"] = True
                    stats["gap_waiver_reason"] = gap_waiver_reason
                else:
                    if gap_waiver_declared:
                        warns.append("[ACTING_GAP] ACTING_GAP_WAIVER declared in story.ts without a reason — ignored (a waiver without a reason is not auditable)")
                    where = ", ".join(f"{a:.2f}-{b:.2f}s" for a, b in silent)
                    errors.append(f"[ACTING_GAP] {worst:.2f}s of silence > {g['max_gap_s']}s tak terdeklarasi di {where} "
                                  "(hening sengaja wajib dideklarasikan di audio/audio_plan.json silences[] beralasan / voice_gaps_baked)")
        if gap_waiver_reason and not silent:
            warns.append(f"[ACTING_GAP] waiver declared in story.ts but no true silence over the {g['max_gap_s']}s limit (longest word gap {max_gap:.2f}s) — waiver unused")

    # [ACTING_NO_VOCALIZATION] (L174) — a high-emotion line (energy 4-5, or an emotion that demands
    # vocalization) with no audible tag ships flat: v2 cannot laugh, sigh or stress one word, so the only
    # "emotion" left is a pause. [pause] is silence, not vocalization. Needs lines.json (emotion/energy),
    # not the audio: the defect is in the direction, and the audio cannot contain what was never asked for.
    if v2 and not legacy:
        voc_emos = set(g.get("vocalization_emotions", []))
        n_tagged = 0
        for i, ln in enumerate(ep.get("lines", []), 1):
            if not isinstance(ln, dict) or not isinstance(ln.get("text"), str):
                continue
            if VD.audio_tags(ln["text"]):
                n_tagged += 1
            energy = ln.get("energy", 3)
            needs = (isinstance(energy, int) and not isinstance(energy, bool) and energy >= 4) or ln.get("emotion") in voc_emos
            if needs and not VD.vocalization_tags(ln["text"], dcfg):
                msg = (f"[ACTING_NO_VOCALIZATION] line #{i} ({ln.get('speaker')}, {ln.get('emotion')} e{energy}): high-emotion line "
                       f"has no vocalization tag — add e.g. [laughs]/[sighs]/[excited] on a v3 line (model eleven_v3), or lower the energy")
                if no_voc_report_only:
                    warns.append(msg)
                elif no_voc_waiver_reason:
                    warns.append(f"[ACTING_NO_VOCALIZATION WAIVED] line #{i} ({ln.get('speaker')}, {ln.get('emotion')} e{energy}) — {no_voc_waiver_reason}")
                    stats["no_vocalization_waived"] = True
                    stats["no_vocalization_waiver_reason"] = no_voc_waiver_reason
                else:
                    if no_voc_waiver_declared:
                        warns.append("[ACTING_NO_VOCALIZATION] ACTING_NO_VOCALIZATION_WAIVER declared in story.ts without a reason — ignored (a waiver without a reason is not auditable)")
                    errors.append(msg)
        stats["tagged_lines"] = n_tagged
        if no_voc_waiver_reason and not stats.get("no_vocalization_waived"):
            warns.append("[ACTING_NO_VOCALIZATION] waiver declared in story.ts but no untagged high-emotion line — waiver unused")

    # emotion tempo spread — narrator (v2: declared emotion; legacy: mapped from the old mood label)
    def emo_of(sg):
        if v2 and sg.get("emotion"):
            return sg["emotion"]
        return dcfg["legacy_mood_map"].get(sg["mood"], ["neutral_narration", 3])[0]
    nar = [sg for sg in segs if sg["speaker"] in ("narrator", "narator")]
    groups: dict[str, list[float]] = {}
    for sg in nar:
        groups.setdefault(emo_of(sg), []).append(sg["rate"])
    if len(groups) >= g["min_emotions_for_spread"]:
        med = {k: statistics.median(v) for k, v in groups.items()}
        spread = (max(med.values()) - min(med.values())) / statistics.median([sg["rate"] for sg in nar])
        stats["narrator_emotion_rate_spread"] = round(spread, 3)
        stats["narrator_emotion_medians"] = {k: round(v, 2) for k, v in med.items()}
        if spread < g["emotion_rate_spread_fail"]:
            if flat_waiver_reason:
                warns.append(f"[ACTING_FLAT_EMOTION WAIVED] narrator emotions differ by only {spread:.0%} in tempo ({', '.join(f'{k} {v:.2f}' for k, v in med.items())} words/s); need ≥ {g['emotion_rate_spread_fail']:.0%} — {flat_waiver_reason}")
                stats["flat_emotion_waived"] = True
                stats["flat_emotion_waiver_reason"] = flat_waiver_reason
            else:
                if flat_waiver_declared:
                    warns.append("[ACTING_FLAT_EMOTION] ACTING_FLAT_EMOTION_WAIVER declared in story.ts without a reason — ignored (a waiver without a reason is not auditable)")
                (warns if legacy else errors).append(f"[ACTING_FLAT_EMOTION] narrator emotions differ by only {spread:.0%} in tempo ({', '.join(f'{k} {v:.2f}' for k, v in med.items())} words/s); need ≥ {g['emotion_rate_spread_fail']:.0%}")
        elif spread < g["emotion_rate_spread_warn"]:
            warns.append(f"[ACTING_FLAT_EMOTION] narrator emotion tempo spread {spread:.0%} is weak (target ≥ {g['emotion_rate_spread_warn']:.0%})")
        if flat_waiver_reason and spread >= g["emotion_rate_spread_fail"]:
            warns.append(f"[ACTING_FLAT_EMOTION] waiver declared in story.ts but narrator emotion tempo spread {spread:.0%} already passes the {g['emotion_rate_spread_fail']:.0%} floor — waiver unused")
    else:
        stats["narrator_emotion_rate_spread"] = None

    if v2 and meta:
        by_line = {m["line"]: m for m in meta["lines"]}
        # declared pauses present in the timeline
        for sg in segs[1:]:
            m = by_line.get(sg["line"])
            prev = segs[segs.index(sg) - 1]
            if not m or m["pause_before"] < 0.2:
                continue
            measured = float(sg["s"]) - float(prev["e"])
            need = m["pause_before"] * g["pause_honored_ratio"] - g["pause_tolerance_s"]
            if measured < need:
                errors.append(f"[ACTING_PAUSE] line #{sg['line'] + 1}: pause_before {m['pause_before']}s declared, {measured:.2f}s measured")
        for sg in segs:
            m = by_line.get(sg["line"])
            if not m or not m["beats"]:
                continue
            ws = sg["words"]
            inner = [float(ws[i + 1]["s"]) - float(ws[i]["e"]) for i in range(len(ws) - 1)]
            if not inner or max(inner) < min(m["beats"]) * g["pause_honored_ratio"] - g["pause_tolerance_s"]:
                errors.append(f"[ACTING_PAUSE] line #{sg['line'] + 1}: [beat {min(m['beats'])}] declared, longest in-line silence {max(inner, default=0):.2f}s")
        # pace direction — v2 lines ONLY (L175): v3/v4 receive stability only, so the model never applies
        # the pace label and a v3 line's measured rate says nothing about its declared pace. A line whose
        # meta has no model is an old v2 line (v2 is the default), so it stays in the comparison.
        # (slower/faster fold into the slow/fast buckets; the schema allows them but no episode uses them yet.)
        tag_models = set(dcfg["engine"]["elevenlabs"].get("tag_models", {}))
        default_model = dcfg["engine"]["elevenlabs"].get("default_model", "eleven_multilingual_v2")
        rate_by = {"slow": [], "normal": [], "fast": []}
        for sg in segs:
            m = by_line.get(sg["line"])
            if m and m.get("model", default_model) not in tag_models:
                rate_by[{"slower": "slow", "slow": "slow", "normal": "normal", "fast": "fast", "faster": "fast"}.get(m["pace"], "normal")].append(sg["rate"])
        mn = statistics.median(rate_by["normal"]) if rate_by["normal"] else None
        stats["pace_v2_lines"] = sum(len(v) for v in rate_by.values())
        for pace, thr, fail_thr, sign in (("slow", g["pace_slow_ratio_warn"], g.get("pace_slow_ratio_fail", 1.10), -1),
                                          ("fast", g["pace_fast_ratio_warn"], g.get("pace_fast_ratio_fail", 0.90), 1)):
            if mn and len(rate_by[pace]) >= 2 and len(rate_by["normal"]) >= 2:
                ratio = statistics.median(rate_by[pace]) / mn
                stats[f"pace_{pace}_ratio"] = round(ratio, 3)
                # fail only on a MATERIAL inversion: medians of n=2-5 lines disperse ~2.4x even for normal
                # lines, so a small wrong-sign ratio (e.g. 1.03) is noise, not a failed direction (L175).
                wrong = ratio >= fail_thr if sign < 0 else ratio <= fail_thr
                weak = ratio > thr if sign < 0 else ratio < thr
                if wrong:
                    errors.append(f"[ACTING_PACE] '{pace}' lines are not {'slower' if sign < 0 else 'faster'} than normal (ratio {ratio:.2f})")
                elif weak:
                    warns.append(f"[ACTING_PACE] '{pace}' lines only {ratio:.2f}× normal tempo (expected {'≤' if sign < 0 else '≥'} {thr})")

    # advisory pitch movement (crude autocorrelation tracker; never fails)
    if f0 and wav_path.exists() and meta:
        y, sr = _load_wav16k(wav_path)
        ar = {"high": [], "low": []}
        by_line = {m["line"]: m for m in meta["lines"]}
        per_voice: dict[str, list[tuple[float, str]]] = {}
        for sg in segs:
            m = by_line.get(sg["line"])
            f = _f0_track(y[int(sg["s"] * sr):int(sg["e"] * sr)], sr)
            if m and len(f) > 15:
                per_voice.setdefault(m["voice"], []).append((float(np.std(12 * np.log2(f / np.median(f)))), dcfg["emotions"][m["emotion"]]["arousal"]))
        for vals in per_voice.values():
            base = statistics.median([v for v, _ in vals])
            for v, a in vals:
                if a in ar and base > 0:
                    ar[a].append(v / base)
        if len(ar["high"]) >= 3 and len(ar["low"]) >= 3:
            ratio = statistics.mean(ar["high"]) / statistics.mean(ar["low"])
            stats["f0_high_vs_low"] = round(ratio, 2)
            if ratio < 1.05:
                warns.append(f"[ACTING_F0] high-arousal lines move pitch only {ratio:.2f}× the low-arousal ones (advisory; check by ear)")
    return errors, warns, stats


def _voice_dir(arg: str) -> pathlib.Path:
    p = pathlib.Path(arg)
    return p if (p / "lines.json").exists() else ROOT / "src" / "series" / arg / "voice"


def _voice_acting_baselines() -> set[str]:
    """Slugs in config/gate_baselines.json `voice_acting`: v2 episodes that shipped before the
    [ACTING_NO_VOCALIZATION] check existed. They are reported by that check but never fail it."""
    try:
        data = json.loads((ROOT / "config" / "gate_baselines.json").read_text(encoding="utf-8"))
        return set(data.get("voice_acting", {}).get("episodes", []))
    except (OSError, ValueError):
        return set()


def cmd_gate(arg: str, report_only: bool) -> int:
    vd = _voice_dir(arg)
    slug = vd.parent.name
    no_voc_ro = slug in _voice_acting_baselines()
    errors, warns, stats = evaluate(vd, no_voc_report_only=no_voc_ro)
    print(f"[ACTING] {vd.parent.name}: {json.dumps(stats, ensure_ascii=False)}")
    if no_voc_ro:
        print("  NOTE [ACTING_NO_VOCALIZATION] is report-only for this episode (config/gate_baselines.json voice_acting — it shipped before the check existed)")
    for w in warns:
        print("  WARN " + w)
    if errors:
        print("[ACTING FAIL]" if not report_only else "[ACTING REPORT — would fail]")
        for e in errors:
            print("  " + e)
        return 0 if report_only else 1
    print("[ACTING PASS] the delivery follows the direction (tempo spread, pauses, pace, runtime, speed band)")
    return 0


def cmd_legacy_report() -> int:
    dcfg = VD.load_config()
    legacy = VD.legacy_slugs()
    rows = []
    for d in sorted((ROOT / "src" / "series").glob("*/voice/voice.wav")):
        slug = d.parent.parent.name
        if slug not in legacy:
            continue
        try:
            _, warns, st = evaluate(d.parent, legacy=True, f0=False, dcfg=dcfg)
        except Exception as exc:  # noqa: BLE001 - diagnostic tool must keep going
            rows.append((slug, f"error: {exc}", "", ""))
            continue
        sp = st.get("narrator_emotion_rate_spread")
        g = dcfg["acting_gate"]
        verdict = "n/a" if sp is None else "FLAT (v2 would fail)" if sp < g["emotion_rate_spread_fail"] else "weak (v2 warns)" if sp < g["emotion_rate_spread_warn"] else "ok"
        rows.append((slug, f"{st['wps']:.2f}", "n/a" if sp is None else f"{sp:.0%}", verdict))
    print(f"{'episode (pre-v2)':36} {'words/s':>8} {'narrator emotion tempo spread':>30}  verdict (v2 needs ≥ {dcfg['acting_gate']['emotion_rate_spread_fail']:.0%})")
    for r in rows:
        print(f"{r[0]:36} {r[1]:>8} {r[2]:>30}  {r[3]}")
    return 0


# ───────────────────────────── self-test ─────────────────────────────
def self_test() -> int:
    import copy
    import os
    import tempfile

    import tts_directed as TD

    dcfg = VD.load_config()
    base = VD._baseline()
    base["elevenlabs_output_format"] = "pcm_44100"
    # the "good" episode tags every high-emotion line on a v3 line (L174): the untagged v2 baseline is
    # exactly the flat pattern the new gate exists to catch, so it cannot be the passing control.
    v3ep = copy.deepcopy(base)
    v3ep["lines"][0].update(model="eleven_v3", text="[excited] Gorengan naik lima ratus rupiah. Satu kampung ngamuk!")
    v3ep["lines"][2].update(model="eleven_v3", text="Maaf ya, Bu! [gasps] Cabai lagi mahal, saya juga pusing!")
    v3ep["lines"][3].update(model="eleven_v3", text="[laughs] Warga datang membawa kalkulator seperti mau audit.")
    v3ep["lines"][4].update(model="eleven_v3", text="[excited] Tenang! Tenang! Rapat darurat RT malam ini!")

    def build(d: str, ep: dict, fetch) -> pathlib.Path:
        vd = pathlib.Path(d) / "voice"
        vd.mkdir(exist_ok=True)
        (vd / "lines.json").write_text(json.dumps(ep), encoding="utf-8")
        TD.synth_directed(ep, str(vd / "lines.json"), str(vd / "voice.wav"), str(vd / "words.json"), fetch=fetch, dcfg=dcfg)
        return vd

    def tags(errs):
        return {e.split("]")[0] + "]" for e in errs}

    def scale_lines(vd: pathlib.Path, pred, rate_mult: float) -> None:
        """Multiply the measured rate of every line matching pred(meta line) by rate_mult, by scaling
        that line's word durations in words.json (durations x 1/rate_mult). Inter-line gaps are
        preserved exactly, so [ACTING_PAUSE]/[ACTING_GAP] are unaffected. voice.wav is untouched:
        the pace check reads words.json timing only."""
        words = json.loads((vd / "words.json").read_text(encoding="utf-8"))
        meta = json.loads((vd / "voice_meta.json").read_text(encoding="utf-8"))
        by_line = {m["line"]: m for m in meta["lines"]}
        grouped: dict[int, list[dict]] = {}
        for w in words:
            grouped.setdefault(w["line"], []).append(w)
        out, prev_new_end, prev_orig_end = [], 0.0, 0.0
        for idx in sorted(grouped):
            ws = grouped[idx]
            f = 1.0 / rate_mult if pred(by_line[idx]) else 1.0
            start0, end0 = float(ws[0]["s"]), float(ws[-1]["e"])
            gap = start0 - prev_orig_end if out else 0.0
            line_start = prev_new_end + gap if out else start0
            for w in ws:
                w = dict(w)
                w["s"] = round(line_start + (float(w["s"]) - start0) * f, 4)
                w["e"] = round(line_start + (float(w["e"]) - start0) * f, 4)
                out.append(w)
            prev_new_end = line_start + (end0 - start0) * f
            prev_orig_end = end0
        (vd / "words.json").write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding="utf-8")

    import contextlib
    import io

    with contextlib.redirect_stdout(io.StringIO()):
        with tempfile.TemporaryDirectory() as d1, tempfile.TemporaryDirectory() as d2, tempfile.TemporaryDirectory() as d3, tempfile.TemporaryDirectory() as d4, tempfile.TemporaryDirectory() as d5, tempfile.TemporaryDirectory() as d6, tempfile.TemporaryDirectory() as d7, tempfile.TemporaryDirectory() as d8, tempfile.TemporaryDirectory() as d9, tempfile.TemporaryDirectory() as d10, tempfile.TemporaryDirectory() as d11, tempfile.TemporaryDirectory() as d12, tempfile.TemporaryDirectory() as d13:
            good = build(d1, v3ep, TD.fake_fetch_factory())
            e, w, st = evaluate(good, f0=True)
            assert not e, f"directed episode must pass, got {e}"
            assert st["narrator_emotion_rate_spread"] and st["narrator_emotion_rate_spread"] >= dcfg["acting_gate"]["emotion_rate_spread_fail"], st
            good_spread = st["narrator_emotion_rate_spread"]

            # engine ignores speed -> every emotion sounds the same -> the exact failure we measured in real episodes
            def ignores_speed(text, vid, settings, model=None):
                return TD.fake_fetch_factory()(text, vid, {**settings, "speed": 1.0}, model)
            flat = build(d2, base, ignores_speed)
            e, _, st = evaluate(flat)
            # the fake engine has a small content-dependent floor, so the robust control is RELATIVE: speed ignored => the spread collapses
            assert st["narrator_emotion_rate_spread"] < 0.6 * good_spread, (e, st, good_spread)

            # rushed (way too fast)
            e, _, st = evaluate(build(d3, base, TD.fake_fetch_factory(sec_per_char=0.03)))
            assert "[ACTING_WPS]" in tags(e), (e, st)

            # too long -> shorten script, don't speed up
            long_ep = copy.deepcopy(base)
            long_ep["lines"] = [{**ln, "intent": f"{ln['intent']} (bagian {k + 1})"} for k in range(3) for ln in long_ep["lines"]]
            e, _, st = evaluate(build(d4, long_ep, TD.fake_fetch_factory(sec_per_char=0.09)))
            assert "[ACTING_RUNTIME]" in tags(e) or "[ACTING_WPS]" in tags(e), (e, st)

            # stale audio: script edited after synthesis
            (good / "lines.json").write_text(json.dumps({**v3ep, "lines": v3ep["lines"][:-1]}), encoding="utf-8")
            e, _, _ = evaluate(good, f0=False)
            assert "[ACTING_STALE_AUDIO]" in tags(e)
            (good / "lines.json").write_text(json.dumps(v3ep), encoding="utf-8")
            assert not evaluate(good, f0=False)[0]

            # declared pause removed from the timeline
            words = json.loads((good / "words.json").read_text(encoding="utf-8"))
            last = max(w["line"] for w in words)
            prev_end = max(w["e"] for w in words if w["line"] == last - 1)
            shift = next(w["s"] for w in words if w["line"] == last) - prev_end - 0.02
            for w in words:
                if w["line"] == last:
                    w["s"] -= shift
                    w["e"] -= shift
            (good / "words.json").write_text(json.dumps(words), encoding="utf-8")
            assert "[ACTING_PAUSE]" in tags(evaluate(good, f0=False)[0])

            # missing / wrong engine meta
            meta = json.loads((good / "voice_meta.json").read_text(encoding="utf-8"))
            meta["engine"] = "edge"
            (good / "voice_meta.json").write_text(json.dumps(meta), encoding="utf-8")
            assert "[ACTING_ENGINE]" in tags(evaluate(good, f0=False)[0])
            (good / "voice_meta.json").unlink()
            assert "[ACTING_ENGINE]" in tags(evaluate(good, f0=False)[0])

            # pace direction wrong: slow/fast swapped in what the engine actually received
            swapped = copy.deepcopy(base)
            for ln in swapped["lines"]:
                ln["pace"] = {"slow": "fast", "fast": "slow"}.get(ln.get("pace", "normal"), ln.get("pace", "normal"))
            swapped["lines"][1]["pace"] = "slow"
            swapped["lines"][3]["pace"] = "slow"
            # the fake engine speeds up what was declared slow -> measured opposite of declared
            def inverted(text, vid, settings, model=None):
                return TD.fake_fetch_factory()(text, vid, {**settings, "speed": round(2.0 - settings["speed"], 3)}, model)
            e, _, st = evaluate(build(d5, swapped, inverted))
            assert "[ACTING_PACE]" in tags(e) or "[ACTING_FLAT_EMOTION]" in tags(e), (e, st)

            # [ACTING_PACE] (L175): v2-only scope + material-inversion fail threshold.
            # (iii) all-v2 data in the harbolnas shape still passes the pace check: the untagged baseline
            # fails [ACTING_NO_VOCALIZATION] by design, but its pace ratio must stay well under the fail
            # threshold (measured 0.825 here; harbolnas itself passed at 0.869).
            e0, _, st0 = evaluate(build(d9, base, TD.fake_fetch_factory()), f0=False)
            assert "[ACTING_PACE]" not in tags(e0), (e0, st0)
            assert st0["pace_slow_ratio"] < dcfg["acting_gate"]["pace_slow_ratio_fail"], st0
            # (i) a CLEAR inversion still FAILS: slow lines pushed to 1.40x normal, fast lines to 0.55x.
            slow_inv = build(d10, base, TD.fake_fetch_factory())
            _, _, st10 = evaluate(slow_inv, f0=False)
            scale_lines(slow_inv, lambda m: m["pace"] == "slow", 1.40 / st10["pace_slow_ratio"])
            e, _, st = evaluate(slow_inv, f0=False)
            assert "[ACTING_PACE]" in tags(e) and st["pace_slow_ratio"] >= 1.10, (e, st)
            fast_ep = copy.deepcopy(base)
            fast_ep["lines"][4]["pace"] = "fast"
            fast_ep["lines"][6]["pace"] = "fast"
            fast_inv = build(d11, fast_ep, TD.fake_fetch_factory())
            _, _, st11 = evaluate(fast_inv, f0=False)
            scale_lines(fast_inv, lambda m: m["pace"] == "fast", 0.55 / st11["pace_fast_ratio"])
            e, _, st = evaluate(fast_inv, f0=False)
            assert "[ACTING_PACE]" in tags(e) and st["pace_fast_ratio"] <= 0.90, (e, st)
            # (ii) a noise-level inversion only WARNS: slow lines at 1.03x normal (the mau-uduk-gak
            # v2-only measurement) must not fail the gate.
            noise = build(d12, base, TD.fake_fetch_factory())
            _, _, st12 = evaluate(noise, f0=False)
            scale_lines(noise, lambda m: m["pace"] == "slow", 1.03 / st12["pace_slow_ratio"])
            e, w, st = evaluate(noise, f0=False)
            assert "[ACTING_PACE]" not in tags(e), (e, st)
            assert "[ACTING_PACE]" in tags(w) and abs(st["pace_slow_ratio"] - 1.03) < 0.02, (w, st)
            # (iv) mixed v3 with correct v2 lines still PASSES — and wild v3 rates cannot move the
            # pace verdict at all: v3 lines are excluded from the comparison.
            mixed = build(d12, v3ep, TD.fake_fetch_factory())
            e, _, st_mixed = evaluate(mixed, f0=False)
            assert not e, f"mixed v3/v2 episode must pass, got {e}"
            v3_wild = build(d13, v3ep, TD.fake_fetch_factory())
            _, _, st_before = evaluate(v3_wild, f0=False)
            scale_lines(v3_wild, lambda m: m.get("model") == "eleven_v3" and m["pace"] == "fast", 2.0)
            scale_lines(v3_wild, lambda m: m.get("model") == "eleven_v3" and m["pace"] == "normal", 0.4)
            e, _, st_after = evaluate(v3_wild, f0=False)
            assert "[ACTING_PACE]" not in tags(e), (e, st_after)
            assert st_after["pace_slow_ratio"] == st_before["pace_slow_ratio"], (st_before, st_after)

            # [ACTING_NO_VOCALIZATION] (L174): every high-emotion line carries a vocalization tag on a v3 line
            e, _, st = evaluate(build(d6, v3ep, TD.fake_fetch_factory()))
            assert "[ACTING_NO_VOCALIZATION]" not in tags(e), f"tagged high-emotion lines must pass, got {e}"
            assert st["tagged_lines"] == 4, st
            # the same episode with the tag stripped from the panic line fails
            no_tag = copy.deepcopy(v3ep)
            no_tag["lines"][2].update(text="Maaf ya, Bu! Cabai lagi mahal, saya juga pusing!")
            e, _, _ = evaluate(build(d7, no_tag, TD.fake_fetch_factory()))
            assert "[ACTING_NO_VOCALIZATION]" in tags(e), f"untagged panic e4 line must fail, got {e}"
            # [pause] is silence, not vocalization — it does not satisfy the check
            pause_only = copy.deepcopy(v3ep)
            pause_only["lines"][2].update(text="[pause] Maaf ya, Bu! Cabai lagi mahal, saya juga pusing!")
            e, _, _ = evaluate(build(d8, pause_only, TD.fake_fetch_factory()))
            assert "[ACTING_NO_VOCALIZATION]" in tags(e), f"a [pause]-only panic line must still fail, got {e}"
            # pre-gate episodes are report-only for this check only
            e, w, _ = evaluate(build(d7, no_tag, TD.fake_fetch_factory()), no_voc_report_only=True)
            assert "[ACTING_NO_VOCALIZATION]" not in tags(e) and "[ACTING_NO_VOCALIZATION]" in tags(w), "report-only must warn, not fail"
            # waiver beralasan: WAIVED dilaporkan, bukan PASS diam; tanpa alasan tetap FAIL
            (pathlib.Path(d7) / "story.ts").write_text(
                'export const ACTING_NO_VOCALIZATION_WAIVER = { reason: "line minor v2 deadpan, tag v3 merusak punchline, take-1 only" };\n', encoding="utf-8")
            e, w, st = evaluate(build(d7, no_tag, TD.fake_fetch_factory()))
            assert "[ACTING_NO_VOCALIZATION]" not in tags(e), f"waived line must not fail, got {e}"
            assert any("[ACTING_NO_VOCALIZATION WAIVED]" in x for x in w), f"waiver must be reported WAIVED, got {w}"
            assert st.get("no_vocalization_waived") is True, st
            (pathlib.Path(d7) / "story.ts").write_text(
                'export const ACTING_NO_VOCALIZATION_WAIVER = { reason: "" };\n', encoding="utf-8")
            e, w, _ = evaluate(build(d7, no_tag, TD.fake_fetch_factory()))
            assert "[ACTING_NO_VOCALIZATION]" in tags(e), "waiver tanpa alasan harus tetap FAIL"
            (pathlib.Path(d7) / "story.ts").unlink()

            # [ACTING_GAP] listens (L174): a 1.2 s word gap filled with audible tag audio is not dead air;
            # the same gap with true silence still fails.
            import wave as _wv

            def gap_fixture(d: str, audible: bool) -> pathlib.Path:
                vd = pathlib.Path(d) / "voice"
                vd.mkdir(exist_ok=True)
                gep = {
                    "direction_version": 2, "lang": "id", "default_voice": "id_male_doc",
                    "lines": [
                        {"text": "[excited] Gorengan naik lima ratus rupiah. Satu kampung ngamuk!", "speaker": "narrator",
                         "emotion": "hook_punchy", "energy": 4, "pace": "normal", "model": "eleven_v3",
                         "intent": "Membuka dengan yakin dan bersemangat."},
                        {"text": "Maaf ya, Bu! [gasps] Cabai lagi mahal, saya juga pusing!", "speaker": "bu_siti",
                         "emotion": "panic", "energy": 4, "pace": "fast", "model": "eleven_v3",
                         "intent": "Panik membela diri di depan kerumunan."},
                        {"text": "Padahal otak kita memang begitu. Rugi terasa lebih sakit.", "speaker": "narrator",
                         "emotion": "wonder_awe", "energy": 2, "pace": "slow",
                         "intent": "Takjub pelan saat fakta terungkap."},
                    ],
                }
                (vd / "lines.json").write_text(json.dumps(gep), encoding="utf-8")
                gw: list[dict] = []

                def add_words(line, speaker, emotion, mood, texts, s0):
                    t = s0
                    for tx in texts:
                        gw.append({"word": tx, "s": round(t, 4), "e": round(t + 0.22, 4), "speaker": speaker,
                                   "mood": mood, "emotion": emotion, "line": line})
                        t += 0.31
                add_words(0, "narrator", "hook_punchy", "hook", "Gorengan naik lima ratus rupiah Satu kampung ngamuk".split(), 0.0)
                add_words(1, "bu_siti", "panic", "shock", "Maaf ya Bu Cabai lagi mahal saya juga".split(), 3.7)
                add_words(2, "narrator", "wonder_awe", "wonder", "Padahal otak kita memang begitu Rugi terasa lebih".split(), 6.3)
                (vd / "words.json").write_text(json.dumps(gw), encoding="utf-8")
                sr = 48000
                tt = np.arange(9 * sr) / sr
                y = (0.3 * np.sin(2 * np.pi * 220 * tt))[:, None] * np.ones((1, 2))
                if not audible:
                    y[int(2.3 * sr):int(3.7 * sr), :] = 0.0  # true silence across the whole 1.31 s word gap (2.39-3.7)
                _pcm = (np.clip(y, -1, 1) * 32767).astype("<i2")
                with _wv.open(str(vd / "voice.wav"), "wb") as _wf_out:
                    _wf_out.setnchannels(2)
                    _wf_out.setsampwidth(2)
                    _wf_out.setframerate(int(sr))
                    _wf_out.writeframes(_pcm.tobytes())
                meta = {"engine": "elevenlabs", "model": "eleven_multilingual_v2", "direction_version": 2,
                        "config_sha": VD.sha256_file(VD.CONFIG_PATH), "lines_sha": VD.sha256_file(vd / "lines.json"),
                        "lines": [{"line": i, "speaker": l["speaker"], "voice": "id_male_doc",
                                   "emotion": l["emotion"], "energy": l["energy"], "pace": l["pace"],
                                   "pause_before": 0.0, "beats": []} for i, l in enumerate(gep["lines"])]}
                (vd / "voice_meta.json").write_text(json.dumps(meta), encoding="utf-8")
                return vd

            with tempfile.TemporaryDirectory() as dg1, tempfile.TemporaryDirectory() as dg2:
                e, _, _ = evaluate(gap_fixture(dg1, audible=True), f0=False)
                assert "[ACTING_GAP]" not in tags(e), f"audible tag audio in the gap must not fail [ACTING_GAP], got {e}"
                e, _, _ = evaluate(gap_fixture(dg2, audible=False), f0=False)
                assert "[ACTING_GAP]" in tags(e), f"true silence in the gap must still fail [ACTING_GAP], got {e}"

            # [ACTING_GAP] waiver (same precedent as [ACTING_WPS] above): a waived deliberate
            # silent beat reports WAIVED, not FAIL; without a waiver (or without a reason) the
            # same silence still FAILs; a waiver on an episode whose gap is already excused by
            # audible audio warns as unused.
            def gap_waiver_case(d: str, audible: bool, waiver: str | None) -> pathlib.Path:
                vd = gap_fixture(d, audible=audible)
                if waiver is not None:
                    (vd.parent / "story.ts").write_text(
                        "export const ACTING_GAP_WAIVER = {\n"
                        f"  reason: '{waiver}',\n"
                        "};\n",
                        encoding="utf-8",
                    )
                return vd

            with tempfile.TemporaryDirectory() as dg3, tempfile.TemporaryDirectory() as dg4, tempfile.TemporaryDirectory() as dg5:
                e, w, st = evaluate(gap_waiver_case(dg3, audible=False, waiver="Jeda visual sengaja: orbit lentera 2,80 dtk — clue harus kelihatan tanpa narasi menimpanya."), f0=False)
                assert "[ACTING_GAP]" not in tags(e), f"waived silent gap must pass, got {e}"
                assert "[ACTING_GAP WAIVED]" in tags(w), f"waiver must be reported WAIVED, got {w}"
                assert st.get("gap_waived") is True, st
                e, w, _ = evaluate(gap_waiver_case(dg4, audible=False, waiver=""), f0=False)
                assert "[ACTING_GAP]" in tags(e), f"waiver without a reason must be ignored (still fail), got {e}"
                assert any("without a reason" in x for x in w), f"empty-reason waiver must warn, got {w}"
                e, w, _ = evaluate(gap_waiver_case(dg5, audible=True, waiver="Jeda visual sengaja."), f0=False)
                assert "[ACTING_GAP]" not in tags(e), f"audible gap must pass, got {e}"
                assert any("waiver unused" in x for x in w), f"waiver on an already-excused gap must warn as unused, got {w}"

            # [ACTING_GAP] declared emotion silence (cue sheet Ep5-10): the same 1.31 s true
            # silence (2.39-3.70) is WAIVED when declared in audio/audio_plan.json, and still
            # FAILs when undeclared (dg2 above), declared without a reason, over-long,
            # over-count, or declared somewhere else. Baked reaction holds excuse too.
            def declared_case(d: str, plan: dict) -> pathlib.Path:
                vd = gap_fixture(d, audible=False)
                (vd.parent / "audio").mkdir(exist_ok=True)
                (vd.parent / "audio" / "audio_plan.json").write_text(json.dumps(plan), encoding="utf-8")
                return vd

            with tempfile.TemporaryDirectory() as ds1, tempfile.TemporaryDirectory() as ds2, tempfile.TemporaryDirectory() as ds3, tempfile.TemporaryDirectory() as ds4, tempfile.TemporaryDirectory() as ds5, tempfile.TemporaryDirectory() as ds6:
                e, w, st = evaluate(declared_case(ds1, {"silences": [
                    {"start": 2.5, "end": 3.5, "reason": "hening sebelum kalimat nusuk, musik minggir"}]}), f0=False)
                assert "[ACTING_GAP]" not in tags(e), f"declared hush must not fail, got {e}"
                assert any("[ACTING_GAP WAIVED]" in x and "hening sebelum" in x for x in w), f"declared hush must report WAIVED+reason, got {w}"
                assert st.get("declared_silence_waived") == 1, st
                e, w, _ = evaluate(declared_case(ds2, {"silences": [{"start": 2.5, "end": 3.5}]}), f0=False)
                assert "[ACTING_GAP]" in tags(e), f"silence without reason must still fail, got {e}"
                assert any("tanpa reason" in x for x in w), f"reasonless declaration must warn, got {w}"
                e, _, _ = evaluate(declared_case(ds3, {"silences": [
                    {"start": 10.0, "end": 11.0, "reason": "hening satu"},
                    {"start": 20.0, "end": 21.0, "reason": "hening dua"},
                    {"start": 2.5, "end": 3.5, "reason": "hening ketiga melebihi maks"}]}), f0=False)
                assert "[ACTING_GAP]" in tags(e), f"third hush over the max-2 bound must not excuse, got {e}"
                e, _, _ = evaluate(declared_case(ds4, {"silences": [
                    {"start": 2.2, "end": 3.7, "reason": "hening 1,5dtk terlalu panjang"}]}), f0=False)
                assert "[ACTING_GAP]" in tags(e), f"over-long declared hush must not excuse, got {e}"
                e, _, _ = evaluate(declared_case(ds5, {"silences": [
                    {"start": 10.0, "end": 11.0, "reason": "hening di tempat lain"}]}), f0=False)
                assert "[ACTING_GAP]" in tags(e), f"declaration elsewhere must not excuse this gap, got {e}"
                e, w, st = evaluate(declared_case(ds6, {"voice_gaps_baked": [
                    {"at": 2.39, "gap": 1.0, "reason": "reaction hold sebelum jawaban"}]}), f0=False)
                assert "[ACTING_GAP]" not in tags(e), f"baked reaction hold must not fail, got {e}"
                assert any("[ACTING_GAP WAIVED]" in x and "reaction hold" in x for x in w), f"baked hold must report WAIVED+reason, got {w}"

            # [ACTING_WPS] waiver (per-episode declaration in story.ts, SHOT_CONTRAST_WAIVERS
            # precedent): a waived slow episode reports WAIVED, not FAIL; without a waiver
            # (or without a reason) the same timing still FAILs; a waiver on passing WPS
            # warns as unused.
            def waiver_case(d: str, slow: bool, waiver: str | None) -> pathlib.Path:
                # Slow the whole synthesis (words AND wav stay in sync): scaling words.json
                # alone would desync it from voice.wav and trip [ACTING_GAP] on real silence.
                fetch = TD.fake_fetch_factory(sec_per_char=0.09) if slow else TD.fake_fetch_factory()
                vd = build(d, v3ep, fetch)
                if waiver is not None:
                    (vd.parent / "story.ts").write_text(
                        "export const ACTING_WPS_WAIVER = {\n"
                        f"  reason: '{waiver}',\n"
                        "};\n",
                        encoding="utf-8",
                    )
                return vd

            with tempfile.TemporaryDirectory() as dw1, tempfile.TemporaryDirectory() as dw2, tempfile.TemporaryDirectory() as dw3, tempfile.TemporaryDirectory() as dw4:
                e, _, st = evaluate(waiver_case(dw1, slow=True, waiver=None), f0=False)
                assert st["wps"] < dcfg["acting_gate"]["wps_min"], st
                assert "[ACTING_WPS]" in tags(e), f"slow episode without a waiver must fail [ACTING_WPS], got {e}"
                e, w, st = evaluate(waiver_case(dw2, slow=True, waiver="Keputusan user 2026-12-09 (gas rekomendasi, opsi A): WPS diterima demi artikulasi jelas."), f0=False)
                assert not e, f"waived slow episode must pass, got {e}"
                assert "[ACTING_WPS WAIVED]" in tags(w), f"waiver must be reported WAIVED, got {w}"
                assert st.get("wps_waived") is True, st
                e, w, _ = evaluate(waiver_case(dw3, slow=True, waiver=""), f0=False)
                assert "[ACTING_WPS]" in tags(e), f"waiver without a reason must be ignored (still fail), got {e}"
                assert any("without a reason" in x for x in w), f"empty-reason waiver must warn, got {w}"
                e, w, _ = evaluate(waiver_case(dw4, slow=False, waiver="Keputusan user 2026-12-09 (gas rekomendasi, opsi A): WPS diterima demi artikulasi jelas."), f0=False)
                assert not e, f"passing episode must pass, got {e}"
                assert any("waiver unused" in x for x in w), f"waiver on passing WPS must warn as unused, got {w}"

            # [ACTING_FLAT_EMOTION] waiver (same precedent): a calm-narrator episode whose
            # emotions differ by < 10% in tempo reports WAIVED, not FAIL; without a waiver (or
            # without a reason) the same delivery still FAILs; a waiver on an episode whose
            # spread already passes warns as unused. The flat fixture is the passing v3 episode
            # with every narrator emotion scaled to the same tempo (the engine-ignores-direction
            # shape); scaling preserves inter-line gaps, so [ACTING_GAP]/[ACTING_PAUSE] are
            # unaffected and the only new failure is the collapsed spread.
            def flat_waiver_case(d: str, waiver: str | None) -> pathlib.Path:
                vd = build(d, v3ep, TD.fake_fetch_factory())
                _, _, st0 = evaluate(vd, f0=False)
                med = st0["narrator_emotion_medians"]
                target = statistics.median(list(med.values()))
                for emo, m in med.items():
                    scale_lines(vd, lambda ml, e=emo: ml.get("emotion") == e and ml.get("speaker") == "narrator", target / m)
                if waiver is not None:
                    (vd.parent / "story.ts").write_text(
                        "export const ACTING_FLAT_EMOTION_WAIVER = {\n"
                        f"  reason: '{waiver}',\n"
                        "};\n",
                        encoding="utf-8",
                    )
                return vd

            with tempfile.TemporaryDirectory() as df1, tempfile.TemporaryDirectory() as df2, tempfile.TemporaryDirectory() as df3, tempfile.TemporaryDirectory() as df4:
                e, _, st = evaluate(flat_waiver_case(df1, waiver=None), f0=False)
                assert st["narrator_emotion_rate_spread"] < dcfg["acting_gate"]["emotion_rate_spread_fail"], st
                assert "[ACTING_FLAT_EMOTION]" in tags(e), f"flat episode without a waiver must fail [ACTING_FLAT_EMOTION], got {e}"
                e, w, st = evaluate(flat_waiver_case(df2, waiver="Narator pendongeng tenang by design: semua emosi low-arousal, spread 6% — retake dilarang (take 1 only)."), f0=False)
                assert "[ACTING_FLAT_EMOTION]" not in tags(e), f"waived flat episode must pass, got {e}"
                assert "[ACTING_FLAT_EMOTION WAIVED]" in tags(w), f"waiver must be reported WAIVED, got {w}"
                assert st.get("flat_emotion_waived") is True, st
                e, w, _ = evaluate(flat_waiver_case(df3, waiver=""), f0=False)
                assert "[ACTING_FLAT_EMOTION]" in tags(e), f"waiver without a reason must be ignored (still fail), got {e}"
                assert any("without a reason" in x for x in w), f"empty-reason waiver must warn, got {w}"
                vd = build(df4, v3ep, TD.fake_fetch_factory())
                (vd.parent / "story.ts").write_text(
                    "export const ACTING_FLAT_EMOTION_WAIVER = {\n"
                    "  reason: 'Narator pendongeng tenang by design.',\n"
                    "};\n",
                    encoding="utf-8",
                )
                e, w, st = evaluate(vd, f0=False)
                assert "[ACTING_FLAT_EMOTION]" not in tags(e), f"passing episode must pass, got {e}"
                assert st["narrator_emotion_rate_spread"] >= dcfg["acting_gate"]["emotion_rate_spread_fail"], st
                assert any("waiver unused" in x for x in w), f"waiver on a passing spread must warn as unused, got {w}"
    print("[ACTING GATE SELF-TEST PASS] directed audio passes; engine-ignores-direction (spread collapses), rushed, too long, stale audio, missing pause, wrong engine meta and inverted pace each fail with their own tag; high-emotion lines without a vocalization tag fail [ACTING_NO_VOCALIZATION] ([pause] does not count) and pre-gate episodes are report-only for it; [ACTING_GAP] listens to the wav, so audible tag audio in a word gap is not dead air but true silence still fails, unless the hush is declared in audio_plan.json silences[] (max 2, 0.6-1.2s, reason mandatory) / voice_gaps_baked, which reports WAIVED with the reason while undeclared, reasonless, over-long, over-count or misplaced declarations still fail; [ACTING_PACE] (L175) compares v2 lines only and fails only a material inversion (clear 1.40x/0.55x inversions fail, a 1.03x noise-level inversion only warns, all-v2 and mixed v3/v2 controls pass, wild v3 rates cannot move the verdict); [ACTING_WPS]/[ACTING_GAP]/[ACTING_FLAT_EMOTION] waivers each report WAIVED with a reason, are ignored without one, and warn as unused when the check already passes.")
    return 0


def main(argv: list[str]) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__)
        return 0
    if argv[0] == "--self-test":
        return self_test()
    if argv[0] == "--legacy-report":
        return cmd_legacy_report()
    return cmd_gate(argv[0], "--report" in argv)


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
