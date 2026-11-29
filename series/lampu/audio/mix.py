#!/usr/bin/env python3
"""Sound mix for episode 1 — Kota Lampu Terima Kasih.

Voice (take 4, 106.56 s) + a gentle music-box score + lamp 'ting' SFX +
night ambience. Output: mix.wav, 48 kHz stereo, 107.03 s (matches the
3211-frame video incl. the 12-frame tail).

Design (per the cartoon-3d-short skill, step 8):
- Picture timing is locked (words.json / story.ts); sound follows it.
- Music is authored QUIET (-18 dBFS bed) and mixed +3 dB, SFX -6 dB,
  voice unchanged. Music ducks under the voice and swells at the callback.
- Lamp ignition times come from the same lampGlow curve as story.ts, so
  every 'ting' lands exactly when its lamp lights on screen.
"""
import json
import numpy as np
from scipy.io import wavfile

SR = 48000
VOICE = "../voice/voice.wav"
OUT = "mix.wav"
DUR = 3211 / 30  # 107.033 s — the video length incl. the 12 f tail

# ---------------- lamp physics (mirrors story.ts) ----------------
GLOW_PTS = [[0, 0], [12.64, 0], [17.04, 0.1], [20, 0.35], [23.04, 0.55],
            [26, 0.85], [30.0, 0.9], [32, 0.4], [34, 0], [82.46, 0],
            [90.50, 0.05], [93.36, 0.5], [96, 0.8], [101.68, 1], [107.03, 1]]


def lin(pts, x):
    if x <= pts[0][0]:
        return pts[0][1]
    for i in range(1, len(pts)):
        if x <= pts[i][0]:
            x0, y0 = pts[i - 1]
            x1, y1 = pts[i]
            return y0 + (y1 - y0) * (x - x0) / (x1 - x0)
    return pts[-1][1]


def lamp_glow(tau):
    return lin(GLOW_PTS, tau)


def lamp_lit(i, tau):
    u = max(0.0, min(1.0, (lamp_glow(tau) * 20 - i) / 1.5))
    return u * u * (3 - 2 * u)


def ignition_times():
    """When each lamp's lit crosses 0.5 (first time, and the callback wave)."""
    ts = np.arange(0, DUR, 0.01)
    xs = np.array([p[0] for p in GLOW_PTS])
    ys = np.array([p[1] for p in GLOW_PTS])
    glow = np.interp(ts, xs, ys)
    out = []
    for i in range(20):
        u = np.clip((glow * 20 - i) / 1.5, 0, 1)
        lit = u * u * (3 - 2 * u)
        idx = np.where(lit >= 0.5)[0]
        if len(idx):
            # split into the escalation ignition and the callback ignition
            # (a gap of >5 s of darkness separates them)
            groups, cur = [], [idx[0]]
            for j in idx[1:]:
                if j - cur[-1] <= 500:
                    cur.append(j)
                else:
                    groups.append(cur)
                    cur = [j]
            groups.append(cur)
            for g in groups:
                out.append((ts[g[0]], i))
    return sorted(out)


# ---------------- synth helpers ----------------
def sine(f, t, a=1.0):
    return a * np.sin(2 * np.pi * f * t)


def pluck(f, dur, sr=SR, harm=(1.0, 0.35, 0.12)):
    """Music-box note: fundamental + harmonics, fast exponential decay."""
    n = int(dur * sr)
    t = np.arange(n) / sr
    env = np.exp(-t * 6.0)
    y = sum(h * sine(f * (k + 1), t) for k, h in enumerate(harm))
    return y * env


def ting(f, dur=0.9, sr=SR):
    """Lamp ignition ping: bright, short, with a shimmer harmonic."""
    n = int(dur * sr)
    t = np.arange(n) / sr
    env = np.exp(-t * 7.0)
    return (sine(f, t, 0.7) + sine(f * 2.76, t, 0.25)) * env


def place(buf, sig, t0, gain=1.0):
    i0 = int(t0 * SR)
    i1 = min(len(buf), i0 + len(sig))
    if i0 < len(buf):
        buf[i0:i1] += gain * sig[:i1 - i0]


# ---------------- music: I-vi-IV-V music-box arpeggio ----------------
# Chords (Hz): C E G | A C E | F A C | G B D — one bar each, 90 BPM.
CHORDS = [
    [261.63, 329.63, 392.00],   # C
    [220.00, 261.63, 329.63],   # Am
    [174.61, 220.00, 261.63],   # F
    [196.00, 246.94, 293.66],   # G
]
BPM = 90
BEAT = 60 / BPM            # 0.667 s per quarter
BAR = 4 * BEAT             # 2.667 s per bar
EIGHTH = BEAT / 2          # 0.333 s per arpeggio note


def build_music():
    n = int(DUR * SR)
    mus = np.zeros(n)
    # arpeggio pattern: root, third, fifth, octave, fifth, third (per bar)
    pat = [0, 1, 2, 3, 2, 1]
    bar = 0
    while bar * BAR < DUR:
        chord = CHORDS[bar % 4]
        notes = [chord[p] if p < 3 else chord[0] * 2 for p in pat]
        for k, f in enumerate(notes):
            t0 = bar * BAR + k * EIGHTH
            # phrase structure: verse is low + quiet; callback (82.46 s+) is
            # an octave up and louder; the snap (39-50 s) is pad only.
            if 39.27 <= t0 < 49.92:
                continue  # the dark snap: no music-box, just the pad
            oct_up = 2.0 if t0 >= 82.46 else 1.0
            place(mus, pluck(f * oct_up, 1.2), t0, gain=0.5 if t0 >= 82.46 else 0.32)
        bar += 1
    # soft pad: root + fifth of the current chord, slow swell, whole piece
    pad = np.zeros(n)
    t = np.arange(n) / SR
    for b in range(int(DUR / BAR) + 1):
        chord = CHORDS[b % 4]
        i0, i1 = int(b * BAR * SR), min(n, int((b + 1) * BAR * SR))
        seg = np.arange(i1 - i0) / SR
        swell = np.minimum(1.0, seg / 1.5) * np.minimum(1.0, (i1 - i0 - np.arange(i1 - i0)) / SR / 1.0)
        pad[i0:i1] += (sine(chord[0] / 2, seg, 0.10) + sine(chord[2] / 2, seg, 0.07)) * swell
    # fade the pad out over the last 2 s
    tail = int(2 * SR)
    pad[-tail:] *= np.linspace(1, 0, tail)
    return mus + pad


# ---------------- ambience: soft night wind (filtered noise, very low) ----------------
def build_ambience():
    n = int(DUR * SR)
    rng = np.random.default_rng(7)
    noise = rng.standard_normal(n)
    # gentle lowpass via FFT convolution (a plain np.convolve is far too slow here)
    from scipy.signal import fftconvolve

    k = 400
    ker = np.ones(k) / k
    wind = fftconvolve(noise, ker, mode="same")
    wind /= np.max(np.abs(wind)) + 1e-9
    # breathe: slow amplitude swell, louder in the dark stretch (39-82 s)
    t = np.arange(n) / SR
    breathe = 0.6 + 0.4 * np.sin(2 * np.pi * t / 9.0)
    dark = np.clip((t - 39.27) / 2.0, 0, 1) * np.clip((82.46 - t) / 2.0, 0, 1)
    return wind * 0.05 * breathe * (1.0 + 0.8 * dark)


# ---------------- assemble ----------------
def main():
    sr, voice = wavfile.read(VOICE)
    assert sr == SR, sr
    voice = voice.astype(np.float64) / 32768.0
    n = int(DUR * SR)
    mix = np.zeros((n, 2))

    # voice: unchanged, centred; pad the 12 f tail with silence
    v = np.zeros(n)
    v[:len(voice)] = voice[:n]
    mix[:, 0] += v
    mix[:, 1] += v

    # music: authored quiet, mixed +3 dB (x1.41)
    mus = build_music() * 10 ** (3 / 20)
    # duck the music under the voice: -6 dB while anyone is speaking.
    # (envelope on a coarse 10 ms grid, interpolated — a full-rate
    # convolution here is far too slow for a 107 s stereo bed.)
    hop = int(0.01 * SR)
    n_hop = int(np.ceil(len(v) / hop))
    env_hop = np.array([np.mean(np.abs(v[i * hop:(i + 1) * hop])) for i in range(n_hop)])
    env_hop = np.convolve(env_hop, np.ones(15) / 15, mode="same")
    env = np.interp(np.arange(len(v)), np.arange(n_hop) * hop, env_hop)
    duck = np.where(env > 0.01, 0.5, 1.0)
    duck_hop = np.array([np.mean(duck[i * hop:(i + 1) * hop]) for i in range(n_hop)])
    duck_hop = np.convolve(duck_hop, np.ones(15) / 15, mode="same")
    duck = np.interp(np.arange(len(v)), np.arange(n_hop) * hop, duck_hop)
    mus *= duck
    mix[:, 0] += mus * 0.5
    mix[:, 1] += mus * 0.5

    # ambience: -6 dB
    amb = build_ambience() * 10 ** (-6 / 20)
    mix[:, 0] += amb * 0.5
    mix[:, 1] += amb * 0.5

    # lamp tings: -6 dB; brighter in the callback, softer in the escalation
    ign = ignition_times()
    print(f"lamp ignitions: {len(ign)}")
    for t0, i in ign:
        bright = t0 >= 82.46
        f = 1174.66 + (i % 8) * 74.0  # shimmer across lamps, D6-ish
        place(mix[:, 0], ting(f), t0, gain=(0.55 if bright else 0.30) * 10 ** (-6 / 20))
        place(mix[:, 1], ting(f), t0, gain=(0.55 if bright else 0.30) * 10 ** (-6 / 20))
    # the snap: a soft low drop when the town goes dark (39.27 s)
    t0 = 39.27
    nn = int(1.2 * SR)
    tt = np.arange(nn) / SR
    drop = sine(98.0, tt, 0.5) * np.exp(-tt * 3.0)
    place(mix[:, 0], drop, t0, gain=0.5)
    place(mix[:, 1], drop, t0, gain=0.5)

    # master: peak-normalise to -1 dBFS, fade out the last 1.5 s
    peak = np.max(np.abs(mix))
    print(f"peak before norm: {peak:.3f}")
    mix *= 10 ** (-1 / 20) / peak
    tail = int(1.5 * SR)
    mix[-tail:] *= np.linspace(1, 0, tail)[:, None]
    wavfile.write(OUT, SR, (np.clip(mix, -1, 1) * 32767).astype(np.int16))
    print(f"wrote {OUT}: {DUR:.2f} s, peak after norm ~-1 dBFS")
    print("ignition times (s):", [round(t, 2) for t, _ in ign])


if __name__ == "__main__":
    main()
