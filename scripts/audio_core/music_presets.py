"""Story-Adaptive Procedural Background Score Composer (instruments.py + dynamic story arc sections).

Genres:
- playful_quirky: vibraphone + pizzicato + brush swing (comedy/everyday mystery)
- village_folk_comedy: pentatonic warm marimba/vibes + plucked bass + light wood/brush (kampung satire)
- investigative_pulse: clockwork pizzicato + deep pad + timpani tension (science/psychology/case study)
- warm_acoustic: lush pad + gentle vibraphone + musicbox sparkle + brush (heartwarming/human story)
- tense_cinematic: brooding chord pad + snare pulse + timpani swells (dramatic/thriller)

Supports dynamic `sections` list:
  [{"start": 0.0, "end": 4.0, "energy": "hook"}, ...]
Energies: "hook", "groove", "drop", "tense", "peak", "payoff"
"drop" = music steps aside completely (silence before the line that must land);
declare the exact window in the plan's `silences[]` for sample-accurate drops.

Seed contract (2026-12-12, Rumah Emak Ep5-10): the episode seed MUST change the
music itself, not only instrument noise. describe_pattern() derives chord
rotation, transposition and melody-pattern variant deterministically from the
seed; seed 42 keeps the historical pattern byte-for-byte in structure.
Warm/folk genres breathe: sparse quarter-note melody with rests, suling-like
fife lead, section dynamics groove->peak >= 5 dB.
If `sections` is omitted, derives a 5-part dramatic arc proportionally across [0, dur].
"""
import numpy as np
from dsp import SR, ns, st, place, lp, pan, make_ir, convolve_st, fades
import instruments as INST


def _bass_note(freq, dur):
    return lp(INST.pluck(freq, vel=0.75, dur=dur, bright=0.18, pos=0.28), 380)


def _auto_sections(dur: float) -> list[dict]:
    return [
        {"start": 0.0, "end": dur * 0.08, "energy": "hook"},
        {"start": dur * 0.08, "end": dur * 0.48, "energy": "groove"},
        {"start": dur * 0.48, "end": dur * 0.65, "energy": "tense"},
        {"start": dur * 0.65, "end": dur * 0.90, "energy": "peak"},
        {"start": dur * 0.90, "end": dur + 0.1, "energy": "payoff"},
    ]


def _energy_at(t: float, sections: list[dict]) -> str:
    for sc in sections:
        if float(sc.get("start", 0.0)) <= t < float(sc.get("end", 9999.0)):
            return sc.get("energy", "groove")
    return "groove"


_GENRE_TABLE = {
    "village_folk_comedy": (
        [(43, [67, 71, 74, 79]), (40, [64, 67, 71, 76]), (48, [60, 64, 67, 72]), (38, [62, 66, 69, 74])],
        [0, 2, 1, 3, 2, -1, 1, 2], "vibes"),
    "investigative_pulse": (
        [(38, [62, 65, 69, 72]), (36, [60, 65, 69, 72]), (34, [58, 62, 65, 69]), (33, [57, 61, 64, 69])],
        [0, 1, 2, 1, 3, 2, 1, 0], "pluck"),
    "tense_cinematic": (
        [(36, [60, 63, 67, 70]), (32, [56, 60, 63, 68]), (34, [58, 62, 65, 70]), (31, [55, 59, 62, 67])],
        [0, -1, 1, -1, 2, -1, 1, 0], "musicbox"),
    "warm_acoustic": (
        [(48, [60, 64, 67, 71]), (43, [59, 62, 67, 71]), (45, [57, 60, 64, 69]), (41, [57, 60, 65, 69])],
        [0, 1, 2, 3, 2, -1, 1, 2], "vibes"),
    "playful_quirky": (
        [(48, [60, 64, 67, 72]), (45, [57, 60, 64, 69]), (41, [53, 57, 60, 65]), (43, [55, 59, 62, 67])],
        [0, 2, 1, 3, 2, 1, 3, 2], "pluck"),
}
_WARM_GENRES = ("warm_acoustic", "village_folk_comedy")
# Section dynamics: peak/groove = 1.45/0.75 = +5.7 dB (was ~+2.3 dB, flat).
_ENERGY_GAIN = {"hook": 0.55, "groove": 0.75, "tense": 0.68, "peak": 1.45, "payoff": 0.62, "drop": 0.0}
_MEL_VARIANTS = [
    [0, 1, 2, 3, 2, -1, 1, 2],
    [2, -1, 1, 2, 3, 2, 1, -1],
    [1, 2, -1, 3, 2, 1, 0, -1],
    [3, 2, 1, -1, 2, 3, -1, 1],
    [0, -1, 2, 1, -1, 3, 2, 1],
    [2, 3, -1, 2, 1, -1, 0, 1],
]


def describe_pattern(genre: str, seed: int) -> dict:
    """Deterministic chord/melody pattern for (genre, seed) — the seed proof.

    Two different episode seeds must yield a different chord sequence and/or
    melody pattern; qa_audio_cues + the mixer log print this so a seed that
    silently falls back to 42 is visible, never assumed.
    """
    chords, mel_pat, lead_kind = _GENRE_TABLE.get(genre, _GENRE_TABLE["playful_quirky"])
    if int(seed) == 42:
        transpose, rotation, variant = 0, 0, -1
    else:
        r = np.random.default_rng(int(seed) * 7919 + 17)
        transpose = int(r.choice([-2, -1, 0, 1, 2]))
        rotation = int(r.integers(0, len(chords)))
        variant = int(r.integers(0, len(_MEL_VARIANTS)))
        mel_pat = _MEL_VARIANTS[variant]
    rotated = chords[rotation:] + chords[:rotation]
    out_chords = [(b + transpose, [n + transpose for n in notes]) for b, notes in rotated]
    return {"genre": genre, "seed": int(seed), "transpose": transpose, "rotation": rotation,
            "mel_variant": variant, "chords": out_chords, "mel_pat": list(mel_pat), "lead_kind": lead_kind}


def generate_music(
    dur: float,
    genre: str = "playful_quirky",
    bpm: float = 112.0,
    seed: int = 42,
    sections: list[dict] | None = None,
) -> np.ndarray:
    """Synthesizes a dynamic 48 kHz stereo score spanning [0, dur] that evolves with story sections."""
    n_tot = ns(dur)
    out = np.zeros((2, n_tot), dtype=np.float64)
    beat = 60.0 / bpm
    step = beat / 2.0
    r = np.random.default_rng(seed)
    arc = sections if sections else _auto_sections(dur)

    pat_info = describe_pattern(genre, seed)
    chords, mel_pat, lead_kind = pat_info["chords"], pat_info["mel_pat"], pat_info["lead_kind"]
    warm = genre in _WARM_GENRES

    bar_dur = beat * 4
    n_bars = int(np.ceil(dur / bar_dur)) + 1

    for bar in range(n_bars):
        t0 = bar * bar_dur
        if t0 >= dur:
            break
        energy = _energy_at(t0 + 0.1, arc)
        if energy == "drop":
            # Full step-aside: no pad, no bass, no chime. The silence itself
            # is the accent; a motif/sting is declared separately in the plan.
            continue
        egain = _ENERGY_GAIN.get(energy, 0.75)
        bass_m, notes = chords[bar % len(chords)]
        seg_dur = min(bar_dur * 0.92, max(0.25, dur - t0))

        # Pad: warm genres keep it under everything except the hook, where a
        # single lead line carries (hook must not sound like groove).
        if energy in ("groove", "tense", "peak") or (warm and energy == "payoff"):
            pad_vel = (0.24 if energy == "peak" else 0.15) * egain
            p_stereo = INST.pad([INST.m2f(m) for m in notes[:3]], seg_dur, vel=pad_vel, r=r, att=0.25, rel=0.35, warm=850.0)
            place(out, p_stereo, t0)

        # Timpani belongs to investigative/tense scores, not a family kitchen.
        if not warm and energy in ("hook", "tense") and bar % 2 == 0:
            place(out, st(INST.timpani(INST.m2f(bass_m), vel=(0.34 if energy == "tense" else 0.26) * egain, r=r, dur=min(1.6, seg_dur))), t0)

        bass_beats = [0.0, beat * 2.0] if energy != "peak" else [0.0, beat, beat * 2.0, beat * 3.0]
        if warm and energy == "hook":
            bass_beats = [0.0]
        for idx_b, b_off in enumerate(bass_beats):
            if t0 + b_off < dur:
                vel = (0.42 if idx_b == 0 else 0.28) * egain
                place(out, st(_bass_note(INST.m2f(bass_m), beat * 1.1)) * vel, t0 + b_off)

        # Melody density breathes in warm/folk: quarter notes + rests in
        # hook/groove/payoff, eighth notes only at peak. Other genres keep
        # their eighth-note texture.
        if warm:
            steps = {"hook": (0, 4), "groove": (0, 2, 4, 6), "tense": (0, 3, 4),
                     "peak": tuple(range(8)), "payoff": (0, 2, 4)}.get(energy, (0, 2, 4, 6))
        else:
            steps = tuple(range(8))
        for s_idx in steps:
            ts = t0 + s_idx * step
            if ts >= dur:
                break
            pat = mel_pat[(s_idx + (bar % 2)) % len(mel_pat)]
            if pat >= 0 and not (energy == "payoff" and s_idx >= 5):
                m_note = notes[pat % len(notes)]
                f_hz = INST.m2f(m_note)
                vel = (0.34 if s_idx % 2 == 0 else 0.22) * egain
                if warm and s_idx % 4 == 0:
                    # Suling-like fife on the downbeats: the kampung lead voice.
                    sig = INST.fife(f_hz, dur=min(step * 3.2, dur - ts), vel=vel * 0.8, r=r)
                elif lead_kind == "vibes":
                    sig = INST.vibes(f_hz, vel=vel, r=r, dur=min(step * 2.2, dur - ts + 0.1), damp=step * 1.9)
                elif lead_kind == "musicbox":
                    sig = INST.musicbox(f_hz, vel=vel * 0.85, r=r, dur=min(step * 2.0, dur - ts + 0.1))
                else:
                    sig = INST.pluck(f_hz, vel=vel, r=r, dur=min(step * 1.8, dur - ts + 0.1), bright=0.45 if energy != "peak" else 0.7)
                place(out, pan(sig, -0.24 if s_idx % 2 == 0 else 0.24), ts)

            if energy in ("groove", "peak") and s_idx % 2 == 1:
                br = INST.brush(vel=(0.16 if warm else 0.22) if energy == "groove" else 0.30, r=r, dur=0.18, swish=(s_idx == 3))
                place(out, pan(br, 0.28), ts * 1.0)
            if energy in ("tense", "peak") and s_idx in (2, 6) and not warm:
                sn = INST.snare(vel=0.14 if energy == "tense" else 0.22, r=r, dur=0.20, snappy=0.75)
                place(out, pan(sn, -0.15), ts)

        if energy == "payoff" and t0 + beat * 2.5 < dur:
            place(out, pan(INST.glock(INST.m2f(notes[-1] + 12), vel=0.26 * egain, r=r, dur=min(1.4, dur - t0)), 0.0), t0 + beat * 2.5)

    ir = make_ir(0.9, seed)
    wet = convolve_st(out, ir)
    mixed = fades(out * 0.84 + wet * 0.16, fin=0.06, fout=0.40)
    peak = max(1e-6, float(np.max(np.abs(mixed))))
    return mixed * (0.28 / peak)
