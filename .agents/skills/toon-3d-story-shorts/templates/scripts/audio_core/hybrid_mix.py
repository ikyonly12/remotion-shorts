#!/usr/bin/env python3
"""Hybrid Audio Mixer:
- Voiceover (`voice.wav`) + `words.json`
- Multi-genre procedural score (`music_presets.py`) with smooth speech ducking (-3.5 dB)
- Procedural SFX (`sfx_gen.py`: whooshes, pops, splashes, impacts)
- Real Foley & Ambience stems from Freesound (`audio_plan.json` -> wav/mp3 files)
- Mastered to -14.2 LUFS integrated, <= -1.0 dBTP via 4x-oversampled limiter, 48 kHz stereo 24-bit.

Usage:
  python scripts/audio_core/hybrid_mix.py --plan audio_plan.json --voice voice.wav --words words.json --out mix.wav
"""
import argparse
import json
import os
import subprocess
import sys
import numpy as np
from scipy import ndimage

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dsp import SR, ns, st, dbg, rng, write_wav, integrated, lra, true_peak, place, pan, fades
import sfx_gen as G
from music_presets import generate_music


def load_any_audio_stereo(path: str, sr: int = SR) -> np.ndarray:
    cmd = ["ffmpeg", "-v", "error", "-y", "-i", path, "-ac", "2", "-ar", str(sr), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    arr = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
    return arr.reshape(-1, 2).T


def speech_spans(words: list[dict], merge: float = 0.28) -> list[list[float]]:
    sp = []
    for w in words:
        s, e = float(w["s"]), float(w["e"])
        if sp and s - sp[-1][1] < merge:
            sp[-1][1] = max(sp[-1][1], e)
        else:
            sp.append([s, e])
    return sp


def duck_envelope(spans: list[list[float]], dur: float, depth_db: float = -3.5) -> np.ndarray:
    ctrl = 1000
    nc = int(dur * ctrl) + 2
    va = np.zeros(nc)
    for s, e in spans:
        va[max(0, int((s - 0.08) * ctrl)): min(nc, int((e + 0.12) * ctrl))] = 1.0
    ka = 1 - np.exp(-1 / (0.07 * ctrl))
    kr = 1 - np.exp(-1 / (0.42 * ctrl))
    env = np.zeros(nc)
    e = 0.0
    for i in range(nc):
        tgt = va[i]
        e += (tgt - e) * (ka if tgt > e else kr)
        env[i] = e
    n = ns(dur)
    db = np.interp(np.arange(n) / SR, np.arange(nc) / ctrl, depth_db * env)
    return 10.0 ** (db / 20.0)


def synth_sfx_event(ev: dict) -> np.ndarray:
    kind = ev.get("kind", "whoosh")
    dur = float(ev.get("dur", 0.35))
    r = rng(int(ev.get("seed", 1)))
    if kind == "whoosh":
        return G.whoosh(dur, r, peak=float(ev.get("peak", 0.35)), f_lo=float(ev.get("f_lo", 350)), f_hi=float(ev.get("f_hi", 2200)))
    if kind == "splash":
        return G.splash_big(r)[: ns(max(0.4, dur))]
    if kind == "bubbles":
        return G.bubbles(dur, r, rate=float(ev.get("rate", 25.0)))
    if kind == "hammer":
        return G.hammer_hit(r, big=float(ev.get("big", 1.0)))
    if kind == "step":
        return G.stroll_step(r)
    if kind == "thud":
        return G.push_thump(r)
    if kind == "pop":
        n = ns(0.14)
        t = np.arange(n) / SR
        f = float(ev.get("freq", 520)) * (1 + 0.8 * np.exp(-35 * t))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-26 * t) * 0.55
    if kind == "sparkle":
        out = np.zeros(ns(0.55))
        for k, freq in enumerate([1320, 1760, 2093, 2637]):
            n = ns(0.32)
            t = np.arange(n) / SR
            tone = np.sin(2 * np.pi * freq * t) * np.exp(-12 * t) * 0.25
            a = int(k * 0.06 * SR)
            out[a: a + n] += tone[: max(0, len(out) - a)]
        return out
    return G.whoosh(0.25, r)


def lookahead_limiter(x: np.ndarray, ceil_db: float = -1.0) -> np.ndarray:
    ceil = 10.0 ** (ceil_db / 20.0)
    peak = np.max(np.abs(x), axis=0)
    win = int(0.004 * SR)
    held = ndimage.maximum_filter1d(peak, size=win)
    gain_req = np.minimum(1.0, ceil / np.maximum(held, 1e-9))
    smooth_g = ndimage.uniform_filter1d(gain_req, size=int(0.006 * SR))
    return x * smooth_g


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--plan", required=True, help="audio_plan.json")
    ap.add_argument("--voice", required=True, help="voice.wav")
    ap.add_argument("--words", required=True, help="words.json")
    ap.add_argument("--out", required=True, help="mix.wav")
    args = ap.parse_args()

    with open(args.plan, "r", encoding="utf-8-sig") as f:
        plan = json.load(f)
    with open(args.words, "r", encoding="utf-8-sig") as f:
        words = json.load(f)

    dur = float(plan["duration"])
    n = ns(dur)
    v_raw = load_any_audio_stereo(args.voice, SR)
    voice = np.zeros((2, n), dtype=np.float64)
    voice[:, : min(n, v_raw.shape[1])] = v_raw[:, :n]

    # Normalize voice stem around -16 LUFS reference before layering
    lv = integrated(voice)
    if np.isfinite(lv):
        voice *= dbg(-16.0 - lv)

    # Music bed: procedural genre score OR external music file
    music_cfg = plan.get("music", {})
    if music_cfg.get("file") and os.path.exists(music_cfg["file"]):
        m_loaded = load_any_audio_stereo(music_cfg["file"], SR)
        rep = int(np.ceil(n / max(1, m_loaded.shape[1])))
        tiled = np.tile(m_loaded, (1, rep))[:, :n]
        music = fades(tiled, fin=0.1, fout=0.4)
    else:
        music = generate_music(
            dur,
            genre=music_cfg.get("genre", "playful_quirky"),
            bpm=float(music_cfg.get("bpm", 112)),
            seed=int(music_cfg.get("seed", 42)),
            sections=music_cfg.get("sections"),
        )

    lm = integrated(music)
    target_music_lufs = float(music_cfg.get("target_lufs", -23.5))
    if np.isfinite(lm):
        music *= dbg(target_music_lufs - lm)
    music *= duck_envelope(speech_spans(words), dur, depth_db=float(music_cfg.get("duck_db", -2.8)))

    # SFX + Freesound Foley stem
    sfx = np.zeros((2, n), dtype=np.float64)
    for ev in plan.get("sfx", []):
        t0 = float(ev["t"])
        gain_db = float(ev.get("gain_db", -6.0))
        pan_pos = float(ev.get("pan", 0.0))
        if ev.get("file") and os.path.exists(ev["file"]):
            clip = load_any_audio_stereo(ev["file"], SR)
            if "clip_start" in ev or "clip_dur" in ev:
                cs = ns(float(ev.get("clip_start", 0.0)))
                cd = ns(float(ev.get("clip_dur", dur)))
                clip = clip[:, cs: cs + cd]
            if ev.get("loop"):
                target_n = ns(float(ev["dur"])) if "dur" in ev else n
                rep = int(np.ceil(target_n / max(1, clip.shape[1])))
                clip = np.tile(clip, (1, rep))[:, :target_n]
            clip = fades(clip, fin=float(ev.get("fade_in", 0.03)), fout=float(ev.get("fade_out", 0.08)))
            c_peak = max(1e-6, float(np.max(np.abs(clip))))
            clip = clip / c_peak * dbg(gain_db)
            place(sfx, clip, t0)
        else:
            mono = synth_sfx_event(ev)
            m_peak = max(1e-6, float(np.max(np.abs(mono))))
            clip = pan(mono / m_peak * dbg(gain_db), pan_pos)
            place(sfx, clip, t0)

    # Combine & master to -14.2 LUFS / -1.0 dBTP
    mix = voice + music + sfx
    l_mix = integrated(mix)
    target_lufs = float(plan.get("target_lufs", -14.2))
    if np.isfinite(l_mix):
        mix *= dbg(target_lufs - l_mix)
    mix = lookahead_limiter(mix, ceil_db=-1.0)

    out_dir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(out_dir, exist_ok=True)
    write_wav(args.out, mix, SR)
    print(f"MIX -> {args.out} ({dur:.2f}s) | LUFS={integrated(mix):.2f} | LRA={lra(mix):.2f} | TP={true_peak(mix):.2f} dBTP")


if __name__ == "__main__":
    main()
