"""Multi-genre procedural background score generator (no story lock-in).

Genres:
- playful_quirky: bouncy marimba/pizzicato + warm upright bass + light shaker (comedy/everyday mystery)
- investigative_pulse: muted analog pluck + clockwork pulse + warm pad (science/psychology/case study)
- warm_acoustic: gentle Rhodes/kalimba chords + soft bass + brush feel (heartwarming/human story)
- tense_cinematic: low cello pulse + ticking percussion + atmospheric pad (dramatic/design flaw)
"""
import numpy as np
from dsp import SR, ns, st, place, lp, hp, pan, make_ir, convolve_st, fades


def _midi_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def _pluck(freq, dur, bright=0.6, decay=4.5):
    n = ns(dur)
    t = np.arange(n) / SR
    sig = (
        np.sin(2 * np.pi * freq * t) * np.exp(-decay * t)
        + 0.35 * bright * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-decay * 1.6 * t)
        + 0.14 * bright * np.sin(2 * np.pi * 3 * freq * t) * np.exp(-decay * 2.4 * t)
    )
    sig *= np.minimum(1.0, t / 0.004)
    return sig


def _bass(freq, dur):
    n = ns(dur)
    t = np.arange(n) / SR
    sig = np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * 2 * freq * t)
    sig *= np.minimum(1.0, t / 0.008) * np.exp(-2.8 * t)
    return lp(sig, 420)


def _pad_chord(freqs, dur):
    n = ns(dur)
    t = np.arange(n) / SR
    sig = np.zeros(n)
    for f in freqs:
        sig += np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 1.003 * t)
    sig /= max(1, len(freqs))
    env = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.35)
    return lp(sig * np.maximum(0.0, env), 1200)


def _shaker(dur=0.055, seed=0):
    rng = np.random.default_rng(seed)
    n = ns(dur)
    t = np.arange(n) / SR
    w = rng.normal(0, 1, n) * np.exp(-55 * t) * np.minimum(1.0, t / 0.003)
    return hp(lp(w, 9000), 3200) * 0.28


def _wood_tick(freq=950, dur=0.04):
    n = ns(dur)
    t = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * t) * np.exp(-85 * t) * np.minimum(1.0, t / 0.001) * 0.4


def generate_music(dur: float, genre: str = "playful_quirky", bpm: float = 112.0, seed: int = 42) -> np.ndarray:
    """Synthesizes a continuous 48 kHz stereo score spanning [0, dur]."""
    n_tot = ns(dur)
    out = np.zeros((2, n_tot), dtype=np.float64)
    beat = 60.0 / bpm
    step = beat / 2.0  # eighth-note grid

    if genre == "playful_quirky":
        # C major / A minor bouncy progression
        chords = [
            (48, [60, 64, 67, 72]),
            (45, [57, 60, 64, 69]),
            (41, [53, 57, 60, 65]),
            (43, [55, 59, 62, 67]),
        ]
        mel_pat = [0, 2, 1, 3, 2, 1, 3, 2]
        bright, decay, pad_gain = 0.72, 6.0, 0.14
    elif genre == "investigative_pulse":
        # D minor pulsing ostinato
        chords = [
            (38, [62, 65, 69, 72]),
            (36, [60, 65, 69, 72]),
            (34, [58, 62, 65, 69]),
            (33, [57, 61, 64, 69]),
        ]
        mel_pat = [0, 1, 2, 1, 3, 2, 1, 0]
        bright, decay, pad_gain = 0.48, 7.5, 0.18
    elif genre == "tense_cinematic":
        chords = [
            (36, [60, 63, 67, 70]),
            (32, [56, 60, 63, 68]),
            (34, [58, 62, 65, 70]),
            (31, [55, 59, 62, 67]),
        ]
        mel_pat = [0, -1, 1, -1, 2, -1, 1, 0]
        bright, decay, pad_gain = 0.38, 5.2, 0.24
    else:  # warm_acoustic
        chords = [
            (48, [60, 64, 67, 71]),
            (43, [59, 62, 67, 71]),
            (45, [57, 60, 64, 69]),
            (41, [57, 60, 65, 69]),
        ]
        mel_pat = [0, 1, 2, 3, 2, -1, 1, 2]
        bright, decay, pad_gain = 0.55, 4.2, 0.20

    bar_dur = beat * 4
    n_bars = int(np.ceil(dur / bar_dur)) + 1

    for bar in range(n_bars):
        t0 = bar * bar_dur
        if t0 >= dur:
            break
        bass_m, notes = chords[bar % len(chords)]

        # Pad chord
        pad = _pad_chord([_midi_hz(m) for m in notes[:3]], min(bar_dur, dur - t0 + 0.2))
        place(out, st(pad) * pad_gain, t0)

        # Bass on beats 1 and 3
        for b_off, vel in [(0.0, 0.42), (beat * 2.0, 0.34)]:
            if t0 + b_off < dur:
                place(out, st(_bass(_midi_hz(bass_m), beat * 1.4)) * vel, t0 + b_off)

        # Melodic eighth-note plucks + light rhythm
        for s_idx in range(8):
            ts = t0 + s_idx * step
            if ts >= dur:
                break
            pat = mel_pat[s_idx % len(mel_pat)]
            if pat >= 0:
                m_note = notes[pat % len(notes)]
                pl = _pluck(_midi_hz(m_note), step * 1.6, bright=bright, decay=decay) * (0.24 if s_idx % 2 == 0 else 0.17)
                place(out, pan(pl, -0.25 if s_idx % 2 == 0 else 0.25), ts)
            if genre in ("playful_quirky", "warm_acoustic") and s_idx % 2 == 1:
                place(out, pan(_shaker(seed=bar * 10 + s_idx), 0.32) * 0.16, ts)
            elif genre in ("investigative_pulse", "tense_cinematic"):
                place(out, pan(_wood_tick(860 if s_idx % 2 == 0 else 1120), -0.18) * (0.20 if s_idx % 2 == 0 else 0.10), ts)

    # Subtle room reverb + fade in/out
    ir = make_ir(0.85, seed)
    wet = convolve_st(out, ir)
    mixed = fades(out * 0.85 + wet * 0.15, fin=0.08, fout=0.35)
    peak = max(1e-6, float(np.max(np.abs(mixed))))
    return mixed * (0.28 / peak)
