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

    if genre == "village_folk_comedy":
        # Warm G major pentatonic/folk progression (G - Em - C - D)
        chords = [
            (43, [67, 71, 74, 79]),
            (40, [64, 67, 71, 76]),
            (48, [60, 64, 67, 72]),
            (38, [62, 66, 69, 74]),
        ]
        mel_pat = [0, 2, 1, 3, 2, -1, 1, 2]
        lead_kind = "vibes"
    elif genre == "investigative_pulse":
        chords = [
            (38, [62, 65, 69, 72]),
            (36, [60, 65, 69, 72]),
            (34, [58, 62, 65, 69]),
            (33, [57, 61, 64, 69]),
        ]
        mel_pat = [0, 1, 2, 1, 3, 2, 1, 0]
        lead_kind = "pluck"
    elif genre == "tense_cinematic":
        chords = [
            (36, [60, 63, 67, 70]),
            (32, [56, 60, 63, 68]),
            (34, [58, 62, 65, 70]),
            (31, [55, 59, 62, 67]),
        ]
        mel_pat = [0, -1, 1, -1, 2, -1, 1, 0]
        lead_kind = "musicbox"
    elif genre == "warm_acoustic":
        chords = [
            (48, [60, 64, 67, 71]),
            (43, [59, 62, 67, 71]),
            (45, [57, 60, 64, 69]),
            (41, [57, 60, 65, 69]),
        ]
        mel_pat = [0, 1, 2, 3, 2, -1, 1, 2]
        lead_kind = "vibes"
    else:  # playful_quirky
        chords = [
            (48, [60, 64, 67, 72]),
            (45, [57, 60, 64, 69]),
            (41, [53, 57, 60, 65]),
            (43, [55, 59, 62, 67]),
        ]
        mel_pat = [0, 2, 1, 3, 2, 1, 3, 2]
        lead_kind = "pluck"

    bar_dur = beat * 4
    n_bars = int(np.ceil(dur / bar_dur)) + 1

    for bar in range(n_bars):
        t0 = bar * bar_dur
        if t0 >= dur:
            break
        energy = _energy_at(t0 + 0.1, arc)
        bass_m, notes = chords[bar % len(chords)]
        seg_dur = min(bar_dur * 0.92, max(0.25, dur - t0))

        # Section-aware pad layer (sparse in drop/hook, rich in tense/peak)
        if energy in ("groove", "tense", "peak"):
            pad_vel = 0.24 if energy == "peak" else 0.17
            p_stereo = INST.pad([INST.m2f(m) for m in notes[:3]], seg_dur, vel=pad_vel, r=r, att=0.25, rel=0.35, warm=850.0)
            place(out, p_stereo, t0)

        # Sub/timpani impact on hook / tense entry
        if energy in ("hook", "tense") and bar % 2 == 0:
            place(out, st(INST.timpani(INST.m2f(bass_m), vel=0.34 if energy == "tense" else 0.26, r=r, dur=min(1.6, seg_dur))), t0)

        # Bass pulse: held back during "drop", bouncy during "groove"/"peak"
        if energy != "drop":
            bass_beats = [0.0, beat * 2.0] if energy != "peak" else [0.0, beat, beat * 2.0, beat * 3.0]
            for idx_b, b_off in enumerate(bass_beats):
                if t0 + b_off < dur:
                    vel = 0.42 if idx_b == 0 else 0.28
                    place(out, st(_bass_note(INST.m2f(bass_m), beat * 1.1)) * vel, t0 + b_off)

        # Melodic & percussive eighth-note texture modulated by story arc
        if energy == "drop":
            # Dramatic breath pause with a single delicate glock/musicbox chime
            place(out, pan(INST.glock(INST.m2f(notes[2]), vel=0.22, r=r, dur=min(1.2, dur - t0)), 0.15), t0)
            continue

        for s_idx in range(8):
            ts = t0 + s_idx * step
            if ts >= dur:
                break
            pat = mel_pat[(s_idx + (bar % 2)) % len(mel_pat)]
            if pat >= 0 and not (energy == "payoff" and s_idx >= 5):
                m_note = notes[pat % len(notes)]
                f_hz = INST.m2f(m_note)
                vel = (0.34 if s_idx % 2 == 0 else 0.22) * (1.15 if energy == "peak" else 0.9)
                if lead_kind == "vibes":
                    sig = INST.vibes(f_hz, vel=vel, r=r, dur=min(step * 2.2, dur - ts + 0.1), damp=step * 1.9)
                elif lead_kind == "musicbox":
                    sig = INST.musicbox(f_hz, vel=vel * 0.85, r=r, dur=min(step * 2.0, dur - ts + 0.1))
                else:
                    sig = INST.pluck(f_hz, vel=vel, r=r, dur=min(step * 1.8, dur - ts + 0.1), bright=0.45 if energy != "peak" else 0.7)
                place(out, pan(sig, -0.24 if s_idx % 2 == 0 else 0.24), ts)

            # Soft organic brush & snare ghost notes (not mechanical clockwork clicks)
            if energy in ("groove", "peak") and s_idx % 2 == 1:
                br = INST.brush(vel=0.22 if energy == "groove" else 0.30, r=r, dur=0.18, swish=(s_idx == 3))
                place(out, pan(br, 0.28), ts)
            if energy in ("tense", "peak") and s_idx in (2, 6):
                sn = INST.snare(vel=0.14 if energy == "tense" else 0.22, r=r, dur=0.20, snappy=0.75)
                place(out, pan(sn, -0.15), ts)

        # Light comedic/bright glockenspiel cadence at final payoff
        if energy == "payoff" and t0 + beat * 2.5 < dur:
            place(out, pan(INST.glock(INST.m2f(notes[-1] + 12), vel=0.26, r=r, dur=min(1.4, dur - t0)), 0.0), t0 + beat * 2.5)

    ir = make_ir(0.9, seed)
    wet = convolve_st(out, ir)
    mixed = fades(out * 0.84 + wet * 0.16, fin=0.06, fout=0.40)
    peak = max(1e-6, float(np.max(np.abs(mixed))))
    return mixed * (0.28 / peak)
