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
from scipy import ndimage, signal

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
    if kind == "water_pour":
        return G.water_pour(dur, r, splashy=float(ev.get("splashy", 1.0)))
    if kind == "motorbike":
        return G.motorbike_pass(
            dur, r,
            brong=bool(ev.get("brong", False)),
            f_start=float(ev.get("f_start", 72.0)),
            f_end=float(ev.get("f_end", 48.0)),
        )
    if kind == "brake":
        return G.brake_screech(dur, r)
    if kind == "click":
        return G.flashlight_click(r)
    if kind == "rooster":
        return G.rooster_crow(r, cracked=False, pa_horn=bool(ev.get("pa_horn", True)))
    if kind == "rooster_fals":
        return G.rooster_crow(r, cracked=True, pa_horn=bool(ev.get("pa_horn", True)))
    if kind == "megaphone":
        return G.megaphone_feedback(r, dur=max(0.25, dur))
    if kind == "alarm":
        return G.alarm_ring(r, dur=max(0.5, dur))
    if kind == "kettle":
        return G.kettle_steam(max(0.6, dur), r)
    if kind == "crickets":
        return G.crickets(dur, r, voices=int(ev.get("voices", 4)))
    if kind == "birds":
        return G.bird_chirps(dur, r, density=float(ev.get("density", 0.55)))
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


def lookahead_limiter(x: np.ndarray, ceil_db: float = -1.15) -> np.ndarray:
    ceil = 10.0 ** (ceil_db / 20.0)
    # Measure 4x oversampled inter-sample peaks so final true peak & AAC encode stay strictly <= -1.0 dBTP
    os4 = signal.resample_poly(x, 4, 1, axis=1)
    n = x.shape[1]
    os4_peak = np.max(np.abs(os4[:, : n * 4]).reshape(x.shape[0], n, 4), axis=(0, 2))
    sample_peak = np.max(np.abs(x), axis=0)
    peak = np.maximum(sample_peak, os4_peak)
    win = int(0.005 * SR)
    held = ndimage.maximum_filter1d(peak, size=win)
    gain_req = np.minimum(1.0, ceil / np.maximum(held, 1e-9))
    smooth_g = ndimage.uniform_filter1d(gain_req, size=int(0.007 * SR))
    out = x * smooth_g
    tp_cur = true_peak(out)
    if tp_cur > -1.05:
        out *= dbg(-1.05 - tp_cur)
    return out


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

    # Normalize voice stem around -14.6 LUFS hero reference (matches reference vocal clarity & headroom)
    lv = integrated(voice)
    if np.isfinite(lv):
        voice *= dbg(-14.6 - lv)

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

    spans = speech_spans(words)
    lm = integrated(music)
    # Reference-calibrated BGM headroom: -24.5 LUFS in gaps ducking -5.5 dB -> ~ -29 to -30 LUFS under speech (~14-15 dB SNR)
    target_music_lufs = float(music_cfg.get("target_lufs", -24.5))
    duck_db = float(music_cfg.get("duck_db", -5.5))
    if np.isfinite(lm):
        music *= dbg(target_music_lufs - lm)
    music *= duck_envelope(spans, dur, depth_db=duck_db)

    # SFX + Freesound Foley stem (continuous ambience loops also duck gently during speech)
    amb_duck = duck_envelope(spans, dur, depth_db=-4.5)
    sfx = np.zeros((2, n), dtype=np.float64)
    ambience = np.zeros((2, n), dtype=np.float64)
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
            is_loop = bool(ev.get("loop"))
            if is_loop:
                target_n = ns(float(ev["dur"])) if "dur" in ev else n
                rep = int(np.ceil(target_n / max(1, clip.shape[1])))
                clip = np.tile(clip, (1, rep))[:, :target_n]
            clip = fades(clip, fin=float(ev.get("fade_in", 0.03)), fout=float(ev.get("fade_out", 0.08)))
            c_peak = max(1e-6, float(np.max(np.abs(clip))))
            clip = clip / c_peak * dbg(gain_db)
            if is_loop:
                place(ambience, clip, t0)
            else:
                place(sfx, clip, t0)
        else:
            mono = synth_sfx_event(ev)
            m_peak = max(1e-6, float(np.max(np.abs(mono))))
            clip = pan(mono / m_peak * dbg(gain_db), pan_pos)
            place(sfx, clip, t0)

    ambience *= amb_duck
    # Combine & master to -14.2 LUFS / <= -1.0 dBTP (4x oversampled true-peak safe)
    mix = voice + music + ambience + sfx
    l_mix = integrated(mix)
    target_lufs = float(plan.get("target_lufs", -14.2))
    if np.isfinite(l_mix):
        mix *= dbg(target_lufs - l_mix)
    mix = lookahead_limiter(mix, ceil_db=-1.15)

    out_dir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(out_dir, exist_ok=True)
    write_wav(args.out, mix, SR)
    l_v = integrated(voice)
    l_m = integrated(music)
    snr = (l_v - l_m) if (np.isfinite(l_v) and np.isfinite(l_m)) else 0.0
    print(
        f"MIX -> {args.out} ({dur:.2f}s) | LUFS={integrated(mix):.2f} | LRA={lra(mix):.2f} | TP={true_peak(mix):.2f} dBTP | Voice={l_v:.1f} | Music={l_m:.1f} (SNR={snr:.1f} dB)"
    )


if __name__ == "__main__":
    main()
