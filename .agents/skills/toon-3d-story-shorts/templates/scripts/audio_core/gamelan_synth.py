#!/usr/bin/env python3
"""gamelan_synth.py — Nusantara instruments synthesised from their physics (modal / additive), so the paper world
can sound Indonesian even though freesound.org has almost no CC0 kendang, angklung, suling, bonang or kentongan
(measured 2026-12-06: 0 CC0 results each). Generated audio is our own -> CC0 by construction.

Instruments (all deterministic, seeded):
  gong ageng   ~46 Hz, inharmonic partials, 10 s decay, OMBAK: a paired detune that beats ~3.5 Hz (the gamelan's breath)
  kempul       hanging gong ~110 Hz, 4 s           kenong   kettle ~2 oct up, 2.5 s
  kethuk       small dull kettle, short            saron    metal bar (balungan), mallet click, 1.6 s
  bonang       small kettles in detuned pairs      kendang  membrane with pitch fall: dhung / tak / ket
  kentongan    bamboo slit drum (wood modes)      angklung tuned bamboo tubes (octave pair) shaken ~14 Hz
  suling       bamboo flute: breath noise + vibrato + sliding ornaments (cengkok)
Tunings: slendro (5) and pelog (7), cents from a Javanese reference set (sets vary per gamelan; this is ONE set).
Pieces: a colotomic gongan (gong at the end of the cycle, kenong/kempul/kethuk interlocked), balungan on saron,
bonang doubling, kendang setting the irama — rendered as seamless loops per mood.

  python scripts/audio_core/gamelan_synth.py --bank      write every piece to public/sfx/nusantara/ + MANIFEST.json
"""
from __future__ import annotations

import argparse
import datetime
import json
import pathlib
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt

SR = 48000
REPO = pathlib.Path(__file__).resolve().parents[2]
SLENDRO = [0, 231, 474, 717, 955]
PELOG = [0, 120, 258, 539, 675, 785, 943]


def pitch(scale: list[int], deg: int, base: float) -> float:
    n = len(scale)
    o, k = divmod(deg, n)
    return base * 2 ** (o + scale[k] / 1200)


def env_exp(n: int, tau_s: float) -> np.ndarray:
    return np.exp(-np.arange(n) / (tau_s * SR))


def modal(f0: float, partials: list[tuple[float, float, float]], dur: float, rng: np.random.Generator, ombak_hz: float = 0.0, bend: float = 0.0) -> np.ndarray:
    """partials: (ratio, amp, decay_s). ombak: each partial is a detuned PAIR (beats at ombak_hz). bend: attack pitch drop."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    bend_curve = 1 + bend * np.exp(-t / 0.08)
    for ratio, amp, dec in partials:
        f = f0 * ratio * bend_curve
        ph = 2 * np.pi * np.cumsum(f) / SR + rng.uniform(0, 2 * np.pi)
        s = np.sin(ph)
        if ombak_hz:
            s = 0.5 * (s + np.sin(ph + 2 * np.pi * (ombak_hz * ratio ** 0.5) * t))
        out += amp * s * env_exp(n, dec)
    return out


def click(n_ms: float, rng: np.random.Generator, lo: float, hi: float) -> np.ndarray:
    n = int(n_ms * SR / 1000)
    x = rng.standard_normal(n) * env_exp(n, n_ms / 4000)
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def soft_attack(x: np.ndarray, ms: float = 2.0) -> np.ndarray:
    k = int(ms * SR / 1000)
    x[:k] *= np.linspace(0, 1, k)
    return x


# ---------------------------------------------------------------- instruments (mono, peak ~1)
def gong_ageng(rng, f0=46.0, dur=10.0):
    x = modal(f0, [(1, 1.0, 6.5), (1.47, 0.35, 4.0), (2.0, 0.7, 5.0), (2.43, 0.25, 2.5), (3.02, 0.2, 2.0), (4.1, 0.08, 1.2)], dur, rng, ombak_hz=3.4, bend=0.012)
    return soft_attack(x + 0.15 * np.pad(click(40, rng, 80, 600), (0, len(x) - int(40 * SR / 1000))), 6)


def kempul(rng, f0=110.0, dur=4.5):
    return soft_attack(modal(f0, [(1, 1, 2.6), (1.5, 0.3, 1.5), (2.0, 0.45, 1.8), (2.7, 0.15, 0.9)], dur, rng, ombak_hz=2.5, bend=0.008), 4)


def kenong(rng, f0=420.0, dur=2.8):
    return soft_attack(modal(f0, [(1, 1, 1.6), (1.53, 0.25, 0.8), (2.0, 0.35, 1.0), (3.4, 0.1, 0.4)], dur, rng, ombak_hz=1.8), 2)


def kethuk(rng, f0=300.0, dur=0.6):
    return soft_attack(modal(f0, [(1, 1, 0.15), (2.1, 0.3, 0.06)], dur, rng), 1)


def saron(rng, f0: float, dur=1.8):
    x = modal(f0, [(1, 1, 1.1), (2.71, 0.25, 0.35), (4.8, 0.1, 0.12)], dur, rng)
    c = click(12, rng, 1500, 7000)
    x[: len(c)] += 0.25 * c
    return soft_attack(x, 1)


def bonang(rng, f0: float, dur=1.4):
    return soft_attack(modal(f0, [(1, 1, 0.75), (1.52, 0.3, 0.35), (2.0, 0.4, 0.5), (2.76, 0.12, 0.2)], dur, rng, ombak_hz=4.0), 1.5)


def kendang(rng, stroke: str):
    if stroke == "dhung":  # open low stroke, pitch falls
        x = modal(95, [(1, 1, 0.28), (1.59, 0.35, 0.15), (2.14, 0.15, 0.08)], 0.7, rng, bend=0.35)
    elif stroke == "tak":  # slap
        x = modal(380, [(1, 0.6, 0.05), (1.7, 0.3, 0.03)], 0.25, rng)
        c = click(30, rng, 800, 5000)
        x[: len(c)] += 0.9 * c
    else:  # ket: small muted
        x = modal(240, [(1, 0.7, 0.04)], 0.18, rng)
        c = click(15, rng, 1200, 6000)
        x[: len(c)] += 0.5 * c
    return soft_attack(x, 0.5)


def kentongan(rng, f0=520.0):
    x = modal(f0, [(1, 1, 0.09), (2.47, 0.45, 0.05), (4.05, 0.2, 0.03)], 0.35, rng)
    c = click(10, rng, 1000, 6000)
    x[: len(c)] += 0.6 * c
    return soft_attack(x, 0.4)


def angklung(rng, f0: float, dur=1.2, rate=14.0):
    """two tuned tubes (octave), shaken: each hit a short bamboo tone; hits at ~rate Hz with jitter and a fade."""
    n = int(dur * SR)
    out = np.zeros(n + SR)
    t = 0.0
    while t < dur:
        hit = modal(f0, [(1, 0.8, 0.06), (2.0, 0.5, 0.05), (3.0, 0.12, 0.03)], 0.25, rng)
        i = int(t * SR)
        g = rng.uniform(0.55, 1.0) * (1 - 0.6 * t / dur)
        out[i : i + len(hit)] += g * hit
        t += 1 / rate * rng.uniform(0.8, 1.2)
    return out[: n + int(0.25 * SR)]


def suling(rng, notes: list[tuple[float, float]], vib_hz=5.2):
    """notes: (freq, seconds). Breathy flute with vibrato that grows in, and a quick slide (cengkok) into each note."""
    total = sum(d for _, d in notes)
    n = int(total * SR)
    f = np.zeros(n)
    i = 0
    prev = notes[0][0]
    for fr, d in notes:
        k = int(d * SR)
        slide = np.minimum(1, np.arange(k) / (0.07 * SR))
        f[i : i + k] = prev + (fr - prev) * slide
        prev = fr
        i += k
    t = np.arange(n) / SR
    vib = 1 + 0.012 * np.sin(2 * np.pi * vib_hz * t) * np.minimum(1, (t % 1.5) / 0.6)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    tone = np.sin(ph) + 0.18 * np.sin(2 * ph) + 0.06 * np.sin(3 * ph)
    breath = sosfilt(butter(2, [900, 4500], btype="band", fs=SR, output="sos"), rng.standard_normal(n)) * 0.35
    amp = np.ones(n)
    i = 0
    for _, d in notes:  # each note breathes: swell in, ease out
        k = int(d * SR)
        a = np.minimum(1, np.arange(k) / (0.09 * SR)) * np.minimum(1, (k - np.arange(k)) / (0.12 * SR))
        amp[i : i + k] = 0.35 + 0.65 * a
        i += k
    return (tone + breath) * amp * 0.6


# ---------------------------------------------------------------- arrangement helpers
def place(buf: np.ndarray, x: np.ndarray, t: float, gain: float, pan: float = 0.0):
    i = int(t * SR) % len(buf)
    L, R = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    seg = x * gain
    end = i + len(seg)
    if end <= len(buf):
        buf[i:end, 0] += seg * L
        buf[i:end, 1] += seg * R
    else:  # wrap the tail to the loop start -> seamless loop
        k = len(buf) - i
        buf[i:, 0] += seg[:k] * L
        buf[i:, 1] += seg[:k] * R
        buf[: end - len(buf), 0] += seg[k:] * L
        buf[: end - len(buf), 1] += seg[k:] * R


def hall(buf: np.ndarray, rt60=1.6, wet=0.18, seed=3) -> np.ndarray:
    """cheap stereo hall: exponentially decaying noise IR (a pendopo, open-sided), circular so loops stay seamless."""
    r = np.random.default_rng(seed)
    n = int(rt60 * SR)
    ir = r.standard_normal((n, 2)) * np.exp(-6.9 * np.arange(n) / n)[:, None]
    ir /= np.sqrt((ir ** 2).sum(axis=0))
    out = buf.copy()
    for c in range(2):
        F = np.fft.rfft(buf[:, c])
        H = np.fft.rfft(ir[:, c], len(buf))
        out[:, c] += wet * np.fft.irfft(F * H, len(buf))
    return out


def gongan(rng, scale, base, beats=16, bpm=60, cycles=2, balungan=None, bonang_on=True, kendang_on=True, saron_gain=0.5):
    """One loop of a colotomic structure: kethuk on odd beats, kempul 6/10/14, kenong every 4, gong on the last beat."""
    beat = 60 / bpm
    L = beats * cycles * beat
    buf = np.zeros((int(L * SR), 2))
    if balungan is None:
        deg, bal = 2, []
        for _ in range(beats * cycles):
            deg = int(np.clip(deg + rng.choice([-2, -1, 1, 1, 2]), 0, len(scale) + 1))
            bal.append(deg)
        bal[-1] = 0  # the melody comes home on the gong
        balungan = bal
    for b in range(beats * cycles):
        t = b * beat
        p = (b % beats) + 1
        d = balungan[b % len(balungan)]
        place(buf, saron(rng, pitch(scale, d, base * 2)), t, saron_gain, -0.25)
        if bonang_on:
            for h in (0, 0.5):
                place(buf, bonang(rng, pitch(scale, d + (1 if h else 0), base * 4)), t + h * beat, 0.22, 0.35)
        if p % 2 == 1:
            place(buf, kethuk(rng), t, 0.35, 0.1)
        if p in (6, 10, 14):
            place(buf, kempul(rng, pitch(scale, d, base / 2)), t, 0.45, -0.1)
        if p % 4 == 0:
            place(buf, kenong(rng, pitch(scale, d, base * 1.5)), t, 0.35, 0.2)
        if p == beats:
            place(buf, gong_ageng(rng), t, 0.9, 0)
        if kendang_on:
            pat = ["dhung", None, "tak", "ket", "dhung", "ket", "tak", None]
            for q, s in enumerate(pat):
                if s:
                    place(buf, kendang(rng, s), t + q * beat / len(pat) * 2 % beat, 0.4, 0.05)
    return hall(buf)


def norm(x: np.ndarray, peak_db=-3.0) -> np.ndarray:
    return x / (np.max(np.abs(x)) + 1e-9) * 10 ** (peak_db / 20)


# ---------------------------------------------------------------- the bank
def pieces() -> dict[str, tuple[np.ndarray, str, str]]:
    R = lambda s: np.random.default_rng(s)  # noqa: E731
    out: dict[str, tuple[np.ndarray, str, str]] = {}
    out["mus_gamelan_lancaran"] = (gongan(R(1), SLENDRO, 262, beats=16, bpm=96, cycles=2), "music", "bed: bright slendro lancaran, kendang-driven (hangat / kemenangan)")
    out["mus_gamelan_wayang"] = (gongan(R(2), PELOG, 247, beats=16, bpm=54, cycles=2, bonang_on=True, kendang_on=False, saron_gain=0.4), "music", "bed: slow pelog gongan for wayang / misteri")
    hero = gongan(R(3), SLENDRO, 220, beats=8, bpm=132, cycles=4, saron_gain=0.6)
    out["mus_gamelan_heroik"] = (hero, "music", "bed: fast slendro, dense kendang, gong every 8 beats (heroik)")
    # suling lament in pelog over sparse gong
    r = R(4)
    notes = [(pitch(PELOG, d, 523), du) for d, du in [(4, 1.4), (3, 0.6), (2, 1.8), (3, 0.5), (1, 1.2), (0, 2.5), (2, 1.0), (1, 0.7), (0, 2.3)]]
    s = suling(r, notes)
    L = len(s) + SR * 2
    buf = np.zeros((L, 2))
    place(buf, s, 0.5, 0.7, 0.1)
    place(buf, gong_ageng(r), 0.0, 0.5, 0)
    place(buf, kempul(r, pitch(PELOG, 0, 130)), len(s) / SR * 0.55, 0.35, -0.2)
    out["mus_suling_duka"] = (hall(buf, 2.2, 0.28), "music", "bed: solo suling lament in pelog over a sparse gong (duka)")
    # kentongan titir: the village danger signal (continuous fast strokes, two tones)
    r = R(5)
    buf = np.zeros((SR * 8, 2))
    for k in range(int(8 * 7.5)):
        place(buf, kentongan(r, 520 if k % 2 else 470), k / 7.5 + r.uniform(-0.01, 0.01), 0.7, -0.3 if k % 2 else 0.3)
    out["sfx_kentongan_titir"] = (hall(buf, 0.9, 0.15), "nusantara", "bed: kentongan titir, the kampung danger alarm (bahaya)")
    # angklung shimmer: slendro chord tones shaken in turn
    r = R(6)
    buf = np.zeros((SR * 10, 2))
    for k, d in enumerate([0, 2, 4, 2, 1, 3, 5, 3, 0, 2]):
        place(buf, angklung(r, pitch(SLENDRO, d, 523), 0.9), k * 1.0, 0.45, (k % 3 - 1) * 0.4)
    out["mus_angklung_shimmer"] = (hall(buf, 1.4, 0.2), "music", "bed: angklung shimmer (magis / kemenangan)")
    # stingers
    out["sting_gong_ageng"] = (hall(np.stack([gong_ageng(R(7))] * 2, axis=1), 2.5, 0.2), "nusantara", "stinger: one gong ageng with ombak")
    r = R(8)
    buf = np.zeros((int(SR * 1.6), 2))
    for k in range(10):
        place(buf, kendang(r, "tak" if k % 3 else "dhung"), k * 0.075 * (1 - k * 0.03), 0.6 + k * 0.04, 0)
    place(buf, kendang(r, "dhung"), 0.8, 1.0, 0)
    out["sting_kendang_roll"] = (buf, "nusantara", "stinger: kendang roll into a dhung (impact / reveal)")
    out["sting_kenong"] = (np.stack([kenong(R(9))] * 2, axis=1), "nusantara", "stinger: kenong (small reveal, scene beat)")
    out["sting_angklung"] = (np.stack([angklung(R(10), 523, 1.4)] * 2, axis=1), "nusantara", "stinger: angklung shake (magic / pop)")
    return out


def write_bank() -> None:
    sys.path.insert(0, str(REPO / "scripts"))
    import fetch_cc0_sfx as F  # noqa: E402
    m = F._load_manifest()
    for sid, (x, cat, what) in pieces().items():
        x = norm(x)
        d = REPO / "public/sfx" / cat
        d.mkdir(parents=True, exist_ok=True)
        dst = d / f"{sid}.ogg"
        pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libvorbis", "-q:a", "5", str(dst)], input=pcm, check=True)
        m["sounds"][sid] = {
            "file": str(dst.relative_to(REPO)).replace("\\", "/"), "category": cat, "license": "CC0-1.0",
            "creator": "generated by scripts/audio_core/gamelan_synth.py (physical-model synthesis)", "source_url": "local-synthesis",
            "intent": "stylized_sfx", "what": what, "duration_s": round(len(x) / SR, 2), "added_at": datetime.date.today().isoformat(),
        }
        print(f"[NUSANTARA SYNTH] {sid:22s} {len(x) / SR:6.1f}s  {what}")
    F._save_manifest(m)


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--bank", action="store_true")
    a = ap.parse_args()
    if a.bank:
        write_bank()
    else:
        ap.print_help()
