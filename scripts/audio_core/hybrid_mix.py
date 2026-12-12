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
from music_presets import generate_music, describe_pattern
import instruments as INST
from dsp import bp, hp, lp as dsp_lp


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
    if kind == "kentongan":
        return G.kentongan_pattern(
            r,
            pattern=str(ev.get("pattern", "titir")),
            dur=max(0.45, dur),
            f_helmholtz=float(ev.get("freq", 395.0)),
        )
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
    # --- Rumah Emak foley/motif kinds (2026-12-12): diegetic contact sounds
    # + leitmotifs, synthesised so builders never need a missing CC0 file.
    if kind in ("tape_rip", "lakban"):
        n = ns(float(ev.get("dur", 0.55))); t = np.arange(n) / SR
        nz = r.standard_normal(n)
        env = np.exp(-t / 0.16) * (0.55 + 0.45 * np.sin(2 * np.pi * (26 + 40 * t) * t) ** 2)
        return bp(nz, 1400, 9000, 1) * env * 0.9
    if kind in ("paper_rustle", "paper"):
        n = ns(float(ev.get("dur", 0.5))); t = np.arange(n) / SR
        nz = r.standard_normal(n)
        env = np.sin(np.pi * np.clip(t / max(0.05, t[-1]), 0, 1)) ** 1.5
        return bp(nz, 900, 7000, 1) * env * (0.6 + 0.4 * r.standard_normal(n).clip(-1, 1)) * 0.8
    if kind in ("cardboard_thud", "cardboard"):
        base = G.push_thump(r)
        n = ns(0.35); t = np.arange(n) / SR
        knock = bp(r.standard_normal(n), 180, 900, 1) * np.exp(-t / 0.05)
        out = np.zeros(max(len(base), n)); out[:len(base)] += base * 0.8; out[:n] += knock
        return out
    if kind in ("chair_scrape", "chair"):
        return G.creak(float(ev.get("dur", 0.6)), r, rate0=90, rate1=150, rough=0.25, noise=0.12)
    if kind in ("glass_clink", "glass"):
        return G.clink(r, f0=float(ev.get("freq", 2400)), dur=0.35)
    if kind in ("drip", "rain_drip"):
        n = ns(0.28); t = np.arange(n) / SR
        f = float(ev.get("freq", 1150)) * (1 + 1.6 * np.exp(-40 * t))
        return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-22 * t) * 0.7
    if kind in ("sewing_machine", "sewing"):
        dur_s = float(ev.get("dur", 1.2)); n = ns(dur_s); t = np.arange(n) / SR
        rate = float(ev.get("rate", 9.0))
        pulse = (np.sin(2 * np.pi * rate * t) > 0.55).astype(float)
        nz = bp(r.standard_normal(n), 500, 4500, 1)
        env = np.minimum(1, t / 0.08) * np.minimum(1, (dur_s - t) / 0.12)
        return (nz * pulse * 0.7 + np.sin(2 * np.pi * 110 * t) * 0.12) * env
    if kind in ("tape_measure", "metiran"):
        n = ns(float(ev.get("dur", 0.7))); t = np.arange(n) / SR
        clicks = (np.sin(2 * np.pi * 34 * t) > 0.86).astype(float)
        return hp(r.standard_normal(n), 2500, 1) * clicks * np.exp(-t / 0.5) * 0.8
    if kind in ("book_page", "page"):
        n = ns(0.4); t = np.arange(n) / SR
        return bp(r.standard_normal(n), 700, 5500, 1) * np.sin(np.pi * t / 0.4) ** 2 * 0.75
    if kind in ("fabric", "tikar"):
        n = ns(float(ev.get("dur", 0.7))); t = np.arange(n) / SR
        return dsp_lp(r.standard_normal(n), 900, 1) * np.sin(np.pi * np.clip(t / max(0.05, t[-1]), 0, 1)) * 0.9
    if kind in ("metal_lid", "rantang"):
        return G.clink(r, f0=float(ev.get("freq", 780)), dur=0.6, bright=0.7)
    if kind in ("switch_click", "switch"):
        return G.flashlight_click(r)
    if kind in ("motif_emak", "motif_kardus", "motif"):
        # Emak leitmotif: 3 suling notes (E-G-A pentatonic, unfinished = 1-2).
        # Kardus motif: tape rip + kenong notes, one MORE note each episode
        # (notes = episode number) so the countdown is heard, never explained.
        notes_n = max(1, int(ev.get("notes", 3 if kind == "motif_emak" else 5)))
        if kind == "motif_kardus":
            scale = [64, 67, 69, 72, 74, 76, 79, 81, 84, 86]
            seq = scale[:notes_n]
            step_s, lead = 0.21, 0.35
        else:
            seq = [64, 67, 69][:notes_n]
            step_s, lead = 0.34, 0.0
        total = lead + step_s * len(seq) + 1.4
        out = np.zeros(ns(total))
        if lead:
            rip = synth_sfx_event({"kind": "tape_rip", "dur": 0.4, "seed": int(ev.get("seed", 7))})
            out[:len(rip)] += rip * 0.55
        for i, midi in enumerate(seq):
            at = ns(lead + i * step_s)
            if kind == "motif_kardus":
                sig = INST.glock(INST.m2f(midi), vel=0.5, r=r, dur=1.2)
            else:
                sig = INST.fife(INST.m2f(midi), dur=0.55, vel=0.42, r=r)
            out[at:at + len(sig)] += sig[:max(0, len(out) - at)]
        return out
    return G.whoosh(0.25, r)


def _apply_dsp_chain(seg: np.ndarray, fx: str) -> np.ndarray:
    """Applies diegetic acoustic Voice DSP (megaphone/PA horn, phone/radio, muffled next-room, indoor reverb)."""
    fx = fx.strip().lower()
    if seg.shape[1] < 32:
        return seg
    out = seg.copy()
    nyq = SR * 0.5
    if fx in ("megaphone", "pa_horn", "toa"):
        sos = signal.butter(4, [420.0 / nyq, 3200.0 / nyq], btype="bandpass", output="sos")
        peak_sos = signal.butter(2, [1300.0 / nyq, 2300.0 / nyq], btype="bandpass", output="sos")
        for ch in range(out.shape[0]):
            bp = signal.sosfilt(sos, out[ch])
            pk = signal.sosfilt(peak_sos, bp)
            driven = np.tanh((bp + 0.55 * pk) * 2.4) * 0.62
            # Subtle outdoor horn slapback echo (68ms)
            delay = int(0.068 * SR)
            if len(driven) > delay:
                echo = np.zeros_like(driven)
                echo[delay:] = driven[:-delay] * 0.22
                driven = driven + echo
            out[ch] = driven
    elif fx in ("phone", "radio"):
        sos = signal.butter(4, [340.0 / nyq, 2900.0 / nyq], btype="bandpass", output="sos")
        for ch in range(out.shape[0]):
            out[ch] = np.tanh(signal.sosfilt(sos, out[ch]) * 1.9) * 0.65
    elif fx in ("muffled", "muffled_next_room", "outside_muffled"):
        sos = signal.butter(3, 620.0 / nyq, btype="lowpass", output="sos")
        for ch in range(out.shape[0]):
            lp = signal.sosfilt(sos, out[ch]) * 0.68
            delay = int(0.032 * SR)
            if len(lp) > delay:
                lp[delay:] += lp[:-delay] * 0.18
            out[ch] = lp
    elif fx == "indoor_reverb":
        taps = [(int(0.018 * SR), 0.16), (int(0.036 * SR), 0.11), (int(0.058 * SR), 0.07)]
        for ch in range(out.shape[0]):
            wet = out[ch].copy()
            for d, g in taps:
                if len(wet) > d:
                    wet[d:] += out[ch][:-d] * g
            out[ch] = wet * 0.92
    # Match RMS energy gently to original speech so DSP never drops intelligibility
    rms_in = float(np.sqrt(np.mean(seg ** 2)) + 1e-8)
    rms_out = float(np.sqrt(np.mean(out ** 2)) + 1e-8)
    out *= min(2.2, rms_in / rms_out)
    return out


def apply_voice_dsp_spans(voice: np.ndarray, words: list[dict], plan: dict) -> np.ndarray:
    """Applies per-line/per-span Voice DSP from `words.json` (`voice_fx`) and `audio_plan.json` (`voice_fx[]`)."""
    spans: list[tuple[float, float, str]] = []
    # 1. Group contiguous words with matching `voice_fx`
    cur_fx, cur_s, cur_e = None, 0.0, 0.0
    for w in words:
        wfx = w.get("voice_fx")
        ws, we = float(w["s"]), float(w["e"])
        if wfx:
            if cur_fx == wfx and ws - cur_e < 0.45:
                cur_e = max(cur_e, we)
            else:
                if cur_fx:
                    spans.append((max(0.0, cur_s - 0.04), cur_e + 0.08, cur_fx))
                cur_fx, cur_s, cur_e = str(wfx), ws, we
        elif cur_fx:
            spans.append((max(0.0, cur_s - 0.04), cur_e + 0.08, cur_fx))
            cur_fx = None
    if cur_fx:
        spans.append((max(0.0, cur_s - 0.04), cur_e + 0.08, cur_fx))

    # 2. Merge explicit `plan["voice_fx"]` overrides if present
    for item in plan.get("voice_fx", []):
        if item.get("fx"):
            spans.append((float(item["start"]), float(item["end"]), str(item["fx"])))

    if not spans:
        return voice

    out = voice.copy()
    n = out.shape[1]
    xf = int(0.025 * SR)
    for s_sec, e_sec, fx in spans:
        a = max(0, min(n, ns(s_sec)))
        b = max(a, min(n, ns(e_sec)))
        if b - a < 64:
            continue
        proc = _apply_dsp_chain(out[:, a:b], fx)
        # Smooth crossfade edges so there are zero clicks
        w_len = b - a
        mask = np.ones(w_len, dtype=np.float64)
        fl = min(xf, w_len // 3)
        if fl > 1:
            mask[:fl] = np.linspace(0.0, 1.0, fl)
            mask[-fl:] = np.linspace(1.0, 0.0, fl)
        out[:, a:b] = out[:, a:b] * (1.0 - mask) + proc * mask
        print(f"  [VOICE DSP] Applied '{fx}' on {s_sec:.2f}s..{e_sec:.2f}s", flush=True)
    return out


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


def _line_spans(words):
    spans = {}
    for w in words:
        li = w.get("line")
        if li is None:
            continue
        s0, e0 = float(w["s"]), float(w["e"])
        if li in spans:
            spans[li][0] = min(spans[li][0], s0); spans[li][1] = max(spans[li][1], e0)
        else:
            spans[li] = [s0, e0]
    return spans


def apply_gain_riding(voice, words, plan, words_path):
    """Per-line gain from lines.json tags/energy: shout +3 dB, whisper -3 dB
    (measured shout-whisper distance >= 6 dB; TTS alone flattened it to ~0).
    Plan override: voice_gain:[{line,db}]; disable: voice_riding:false."""
    if plan.get("voice_riding") is False:
        return voice, []
    gains = {}
    lines_path = os.path.join(os.path.dirname(os.path.abspath(words_path)), "lines.json")
    if os.path.exists(lines_path):
        try:
            with open(lines_path, encoding="utf-8-sig") as f:
                lines = json.load(f).get("lines", [])
        except Exception:
            lines = []
        for i, ln in enumerate(lines):
            text = str(ln.get("text", ""))
            if "[shouts]" in text or "[shouting]" in text:
                gains[i] = 3.0
            elif "[whispers]" in text or "[whispering]" in text:
                gains[i] = -3.0
            elif int(ln.get("energy", 3) or 3) >= 5:
                gains[i] = 2.0
            elif int(ln.get("energy", 3) or 3) == 4:
                gains[i] = 1.2
            elif int(ln.get("energy", 3) or 3) <= 1:
                gains[i] = -2.5
            elif int(ln.get("energy", 3) or 3) == 2:
                gains[i] = -1.8
            elif any(k in str(ln.get("emotion", "")) for k in ("tender", "sad", "soft", "elder_wise")):
                gains[i] = -1.2
    for item in plan.get("voice_gain", []):
        gains[int(item["line"])] = float(item["db"])
    if not gains:
        return voice, []
    out = voice.copy()
    applied = []
    for li, (s0, e0) in sorted(_line_spans(words).items()):
        db = gains.get(li)
        if not db:
            continue
        a, b = max(0, ns(s0 - 0.03)), min(out.shape[1], ns(e0 + 0.05))
        if b - a < 64:
            continue
        env = np.ones(b - a)
        fl = min(ns(0.06), (b - a) // 3)
        if fl > 1:
            env[:fl] = np.linspace(0, 1, fl); env[-fl:] = np.linspace(1, 0, fl)
        out[:, a:b] *= (1 - env) + env * dbg(db)
        applied.append((li, db))
    if applied:
        print("  [GAIN RIDING] " + " ".join(f"L{li+1}:{db:+.1f}dB" for li, db in applied), flush=True)
    return out, applied


def silence_envelope(plan, dur, ambience=False):
    """plan.silences[{start,end,ambience_db}] -> gain curve. Music steps
    aside fully (0.0); ambience drops by ambience_db (default -14 dB) so a
    declared foley (rain drip) can carry the hush. 80 ms fades, no clicks."""
    n = ns(dur)
    env = np.ones(n)
    for sil in plan.get("silences", []):
        a, b = max(0, ns(float(sil["start"]))), min(n, ns(float(sil["end"])))
        if b <= a:
            continue
        target = dbg(float(sil.get("ambience_db", -14.0))) if ambience else 0.0
        fl = min(ns(0.08), (b - a) // 2)
        seg = np.full(b - a, target)
        if fl > 1:
            seg[:fl] = np.linspace(1.0, target, fl)
            seg[-fl:] = np.linspace(target, 1.0, fl)
        env[a:b] = np.minimum(env[a:b], seg)
    return env


def crossfade_loop(clip, target_n, xf_s=1.0):
    """Tile a loop with 1 s crossfades instead of raw np.tile clicks."""
    if clip.shape[1] >= target_n:
        return clip[:, :target_n]
    xf = min(ns(xf_s), clip.shape[1] // 2)
    if xf < 64:
        rep = int(np.ceil(target_n / max(1, clip.shape[1])))
        return np.tile(clip, (1, rep))[:, :target_n]
    out = np.zeros((2, target_n + clip.shape[1]))
    pos = 0
    while pos < target_n:
        seg = clip.copy()
        if pos > 0:
            ramp = np.linspace(0, 1, xf)
            seg[:, :xf] *= ramp
            out[:, pos:pos + xf] *= (1 - ramp)
        out[:, pos:pos + seg.shape[1]] += seg
        pos += seg.shape[1] - xf
    return out[:, :target_n]


def apply_film_dynamics(mix, plan):
    """Slow dynamics expansion (plan.dynamics="film"): short-term loudness
    deviations from the median are widened by ~40% with 1.2 s smoothing.
    Dialog at 93% coverage + loudness normalization flattened Ep1-2 to
    LRA 4.0; this restores shout/whisper/hush contrast without pumping
    (gain moves at phrase speed, clamped -3..+2.5 dB)."""
    if str(plan.get("dynamics", "")).lower() != "film":
        return mix
    from dsp import short_term
    st = short_term(mix, hop=0.1)
    med = float(np.median(st[np.isfinite(st)]))
    gain_db = np.clip((st - med) * 0.45, -3.0, 2.5)
    # smooth at phrase speed (~1.2 s box) then interpolate to samples
    k = 12
    gain_db = np.convolve(np.pad(gain_db, k // 2, mode="edge"), np.ones(k) / k, mode="valid")[:len(st)]
    t_ctrl = np.arange(len(st)) * 0.1 + 1.5
    env = dbg(np.interp(np.arange(mix.shape[1]) / SR, t_ctrl, gain_db))
    print(f"  [DYNAMICS] film expansion median={med:.1f} gain {gain_db.min():+.1f}..{gain_db.max():+.1f} dB", flush=True)
    return mix * env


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

    # Optional real hushes: voice_gaps[{at,gap}] inserts silence into the
    # voice stem and shifts everything after it. The remapped words are
    # written next to --out; the builder MUST adopt them + extend TOTAL.
    gaps = sorted(plan.get("voice_gaps", []), key=lambda g: float(g["at"]))
    if gaps:
        shift = 0.0
        for g in gaps:
            at, gap = float(g["at"]) + shift, float(g["gap"])
            a = max(0, min(n, ns(at)))
            voice = np.concatenate([voice[:, :a], np.zeros((2, ns(gap))), voice[:, a:]], axis=1)[:, :n]
            for w in words:
                if float(w["s"]) >= float(g["at"]) + shift:
                    w["s"] = round(float(w["s"]) + gap, 4); w["e"] = round(float(w["e"]) + gap, 4)
            shift += gap
            print(f"  [VOICE GAP] +{gap:.2f}s at {at:.2f}s", flush=True)
        with open(args.out + ".words.json", "w", encoding="utf-8") as f:
            json.dump(words, f, ensure_ascii=False, indent=1)
        print(f"  [VOICE GAP] remapped words -> {args.out}.words.json (adopt + extend TOTAL)", flush=True)

    # Whole-set space: interior gets room reverb, exterior stays dry.
    if str(plan.get("voice_space", "")).lower() == "interior":
        plan.setdefault("voice_fx", []).append({"start": 0.0, "end": dur, "fx": "indoor_reverb"})

    # Apply diegetic per-line Voice DSP (megaphone / PA horn / phone / muffled next room) before master normalization!
    voice = apply_voice_dsp_spans(voice, words, plan)
    voice, _riding = apply_gain_riding(voice, words, plan, args.words)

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
            seed=int(music_cfg.get("seed", plan.get("seed", 42))),
            sections=music_cfg.get("sections"),
        )

    _pat = describe_pattern(music_cfg.get("genre", "playful_quirky"),
                            int(music_cfg.get("seed", plan.get("seed", 42))))
    print(f"  [MUSIC] genre={_pat['genre']} seed={_pat['seed']} transpose={_pat['transpose']:+d} "
          f"chord_rotation={_pat['rotation']} mel_variant={_pat['mel_variant']} "
          f"bass_seq={[c[0] for c in _pat['chords']]} mel_pat={_pat['mel_pat']}", flush=True)
    spans = speech_spans(words)
    lm = integrated(music)
    # Reference-calibrated BGM headroom: -24.5 LUFS in gaps ducking -5.5 dB -> ~ -29 to -30 LUFS under speech (~14-15 dB SNR)
    target_music_lufs = float(music_cfg.get("target_lufs", -24.5))
    duck_db = float(music_cfg.get("duck_db", -5.5))
    if np.isfinite(lm):
        music *= dbg(target_music_lufs - lm)
    music *= duck_envelope(spans, dur, depth_db=duck_db)
    music *= silence_envelope(plan, dur, ambience=False)

    # SFX + Freesound Foley stem (continuous ambience loops also duck gently during speech)
    amb_duck = duck_envelope(spans, dur, depth_db=float(plan.get("ambience_duck_db", -2.5)))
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
                clip = crossfade_loop(clip, target_n)
            clip = fades(clip, fin=float(ev.get("fade_in", 0.03)), fout=float(ev.get("fade_out", 0.08)))
            if "target_rms_dbfs" in ev:
                # Ambience level is an RMS promise (-38..-34 dBFS audible),
                # not a peak gain that buries quiet sources at -49 dBFS.
                rms = float(np.sqrt(np.mean(clip ** 2))) + 1e-12
                clip = clip * dbg(float(ev["target_rms_dbfs"]) - 20 * np.log10(rms))
            else:
                c_peak = max(1e-6, float(np.max(np.abs(clip))))
                clip = clip / c_peak * dbg(gain_db)
            if is_loop or ev.get("role") == "ambience":
                place(ambience, clip, t0)
            else:
                place(sfx, clip, t0)
        else:
            mono = synth_sfx_event(ev)
            m_peak = max(1e-6, float(np.max(np.abs(mono))))
            clip = pan(mono / m_peak * dbg(gain_db), pan_pos)
            place(sfx, clip, t0)

    ambience *= amb_duck
    ambience *= silence_envelope(plan, dur, ambience=True)
    # Combine & master to -14.2 LUFS / <= -1.0 dBTP (4x oversampled true-peak safe)
    mix = voice + music + ambience + sfx
    mix = apply_film_dynamics(mix, plan)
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
    cov = sum(e - s0 for s0, e in spans) / dur if dur else 0.0
    print(
        f"MIX -> {args.out} ({dur:.2f}s) | LUFS={integrated(mix):.2f} | LRA={lra(mix):.2f} | TP={true_peak(mix):.2f} dBTP | Voice={l_v:.1f} | Music={l_m:.1f} (SNR={snr:.1f} dB) | dialog_coverage={cov:.1%}"
    )


if __name__ == "__main__":
    main()
