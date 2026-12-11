#!/usr/bin/env python3
"""paper_score.py — the paper-world SCORE synthesiser (MASTER_PLAN 6.3, phase 7b). Lesson L-CLA-026.

The score is made by the system from DATA, so any LLM gets music that fits the tale without writing any:
  score sheet (src/core/paperScore.ts, inside the cue sheet as "score")  -> what the picture does: tale, region palette,
      theme, intensity curve (the arc), beat grid fitted so every cut lands on a beat, accents (cuts)
  config/paper_score.json                                                -> instruments per region, scales, layers by
      intensity, arc level span, the hall
  this file                                                              -> synthesis (physical / additive models, ours,
      so CC0 by construction; Nusantara instruments have ~0 CC0 recordings on Freesound, 2026-12-06)

Layers (switched on by intensity): drone (always: the sub-bass and the tonal floor of the quiet valley), melody (the
tale's theme on the region's lead: suling / saluang / sarune / sape ...), pulse (colotomic: kenong / talempong / ogung /
kolintang), strings (orchestral swell), ostinato (bonang / reyong / angklung / talempong elaboration), hand drum
(kendang / gendang / taganing / tifa), low drum (bedug / tambua / gordang / tifa besar), the octave double, gongs at
every phrase end and on every cut.

  python scripts/paper_score.py --sheet cues.json --out score.wav     render the score of a cue sheet (its "score")
  python scripts/paper_score.py --demo REGION [--tale ID] --out x.wav a 16 s demo of one palette (listening)
  python scripts/paper_score.py --bank                                write the synthesised world SFX (sea waves,
                                                                      volcano rumble) to public/sfx/paper + MANIFEST
  python scripts/paper_score.py --self-test
"""
from __future__ import annotations

import argparse
import datetime
import hashlib
import json
import pathlib
import subprocess
import sys

import numpy as np
from scipy.signal import butter, sosfilt

REPO = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(REPO / "scripts" / "audio_core"))
import gamelan_synth as G  # noqa: E402

SR = G.SR
CFG = json.loads((REPO / "config/paper_score.json").read_text(encoding="utf-8"))
MAP = json.loads((REPO / "config/paper_map.json").read_text(encoding="utf-8"))


def db(x: float) -> float:
    return 10 ** (x / 20)


# ---------------------------------------------------------------- data resolution (shared with the gate)
def tale_region(tale: str | None) -> str | None:
    if not tale:
        return None
    pin = next((p for p in MAP["pins"] if p["id"] == tale), None)
    return pin["region"] if pin else (tale if any(r["id"] == tale for r in MAP["regions"]) else None)


def palette_for(region: str | None, cfg: dict = CFG) -> str:
    """region id -> the palette key in cfg.regions (its own, else its island's, else _default)."""
    regs = cfg["regions"]
    if region in regs:
        return region
    isl = next((r["island"] for r in MAP["regions"] if r["id"] == region), None)
    return cfg["islands"].get(isl, cfg["islands"]["_default"])


def theme_for(tale: str | None, scale_len: int, cfg: dict = CFG) -> list[int]:
    """the tale's theme (degrees, one per half beat, 16 = two bars): from data, else generated from the tale id."""
    t = cfg["tales"].get(tale or "", {})
    if t.get("theme"):
        return list(t["theme"])
    h = int(hashlib.sha1((tale or "paper").encode()).hexdigest(), 16)
    r = np.random.default_rng(h % (2 ** 32))
    # an arch: rise to a peak around the middle, fall home to the tonic; steps mostly by one degree
    out, d = [0], 0
    peak = int(r.integers(scale_len - 1, scale_len + 2))
    for i in range(1, 15):
        goal = peak if i < 8 else 0
        step = int(np.sign(goal - d)) if r.random() < 0.7 else int(r.choice([-1, 0, 1]))
        d = int(np.clip(d + step, -2, scale_len + 2))
        out.append(d)
    out.append(0)
    return out


def degree_hz(scale: list[int], deg: int, base: float) -> float:
    return G.pitch(scale, deg, base)


# ---------------------------------------------------------------- instruments (mono unless noted; peak ~1)
def _pluck(rng, f0: float, dur: float, bright: float, decay: float, inharm: float = 0.0004, pos: float = 0.18):
    """plucked string as decaying modes (vectorised stand-in for Karplus-Strong): sasando / sape' / gambus."""
    parts = []
    for k in range(1, 14):
        a = abs(np.sin(k * np.pi * pos)) / k ** (1.4 - 0.6 * bright)
        parts.append((k * np.sqrt(1 + inharm * k * k), a, decay / (1 + 0.35 * (k - 1) ** 1.3)))
    x = G.modal(f0, parts, dur, rng)
    c = G.click(6, rng, 1500, 8000)
    x[: len(c)] += 0.15 * bright * c
    return G.soft_attack(x / (np.max(np.abs(x)) + 1e-9), 1)


def _membrane(rng, f0: float, dur: float, bend: float, slap: float):
    x = G.modal(f0, [(1, 1, 0.22 * dur / 0.6), (1.59, 0.4, 0.1), (2.14, 0.2, 0.06), (2.65, 0.1, 0.04)], dur, rng, bend=bend)
    c = G.click(25, rng, 700, 5000)
    x[: len(c)] += slap * c
    return G.soft_attack(x / (np.max(np.abs(x)) + 1e-9), 0.5)


def low_drum(rng, f0: float, dur: float = 1.6):
    """big barrel drum (bedug / tambua / gordang / tifa besar): sub fundamental with a pitch fall, felt skin slap."""
    x = G.modal(f0, [(1, 1.0, 0.55), (1.5, 0.35, 0.25), (2.3, 0.15, 0.12)], dur, rng, bend=0.45)
    c = G.click(35, rng, 120, 1800)
    x[: len(c)] += 0.35 * c
    return G.soft_attack(x / (np.max(np.abs(x)) + 1e-9), 1.5)


def flute(rng, notes: list[tuple[float, float]], vib_hz: float, breath: float, band: tuple[float, float]):
    """bamboo flute (suling / saluang): vibrato that grows in, a quick slide (cengkok) into each note, each note swells
    and eases; breath = noise share riding on the tone's own envelope (a breathy flute is still a pitched one: the score
    must read tonal, [PAPER_NO_SCORE] measures spectral flatness)."""
    total = sum(d for _, d in notes)
    n = int(total * SR)
    f, amp = np.zeros(n), np.ones(n)
    i, prev = 0, notes[0][0]
    for fr, d in notes:
        k = int(d * SR)
        f[i : i + k] = prev + (fr - prev) * np.minimum(1, np.arange(k) / (0.07 * SR))
        a = np.minimum(1, np.arange(k) / (0.09 * SR)) * np.minimum(1, (k - np.arange(k)) / (0.12 * SR))
        amp[i : i + k] = 0.3 + 0.7 * a
        prev = fr
        i += k
    t = np.arange(n) / SR
    vib = 1 + 0.012 * np.sin(2 * np.pi * vib_hz * t) * np.minimum(1, (t % 1.5) / 0.6)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    tone = np.sin(ph) + 0.22 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)
    air = sosfilt(butter(2, list(band), btype="band", fs=SR, output="sos"), rng.standard_normal(n))
    air /= np.sqrt((air ** 2).mean()) + 1e-9
    return (tone + breath * air) * amp * 0.6


def wind(rng, notes: list[tuple[float, float]], kind: str):
    """suling (bamboo, breathy), saluang (Minang end-blown, more air, slower vibrato), sarune (Batak reed: buzzy).
    Breath and vibrato per instrument from config/paper_score.json winds."""
    if kind in CFG.get("winds", {}):
        w = CFG["winds"][kind]
        return flute(rng, notes, w["vib_hz"], w["breath"], tuple(w["band_hz"]))
    # sarune: reed = odd-rich wave with vibrato, nasal band-pass
    total = sum(d for _, d in notes)
    n = int(total * SR)
    f = np.zeros(n)
    i = 0
    for fr, d in notes:
        k = int(d * SR)
        f[i : i + k] = fr
        i += k
    t = np.arange(n) / SR
    ph = 2 * np.pi * np.cumsum(f * (1 + 0.01 * np.sin(2 * np.pi * 5.8 * t))) / SR
    x = sum(np.sin(h * ph) / h ** 0.9 for h in (1, 3, 5, 7, 9)) + 0.3 * np.sin(2 * ph)
    x = sosfilt(butter(2, [500, 3500], btype="band", fs=SR, output="sos"), x)
    return x / (np.max(np.abs(x)) + 1e-9) * 0.8


STRUCK = {
    "saron": lambda r, f, d: G.saron(r, f, max(d, 1.2)),
    "bonang": lambda r, f, d: G.bonang(r, f, max(d, 1.0)),
    "reyong": lambda r, f, d: G.bonang(r, f * 2, max(d, 0.8)),
    "kenong": lambda r, f, d: G.kenong(r, f, 2.8),
    "ogung": lambda r, f, d: G.kempul(r, f, 3.5),
    "talempong": lambda r, f, d: G.soft_attack(G.modal(f, [(1, 1, 0.9), (2.02, 0.35, 0.5), (2.93, 0.18, 0.25), (4.15, 0.07, 0.12)], max(d, 1.4), r, ombak_hz=1.2), 1.2),
    "kolintang": lambda r, f, d: G.soft_attack(G.modal(f, [(1, 1, 0.45), (3.93, 0.28, 0.09), (9.2, 0.06, 0.03)], max(d, 0.9), r), 0.6),
    "angklung": lambda r, f, d: G.angklung(r, f, max(0.35, d), 14.0),
    "sasando": lambda r, f, d: _pluck(r, f, max(d, 2.2), 0.55, 1.6, pos=0.13),
    "sape": lambda r, f, d: _pluck(r, f, max(d, 1.6), 0.8, 0.9, inharm=0.0012, pos=0.1),
    "gambus": lambda r, f, d: _pluck(r, f, max(d, 1.2), 0.7, 0.55, pos=0.2),
}
WIND = {"suling", "saluang", "sarune"}
HAND = {  # stroke -> (f0, dur, bend, slap); kendang keeps its own physical strokes
    "gendang": {"low": (110, 0.5, 0.3, 0.3), "high": (330, 0.22, 0.05, 0.9)},
    "taganing": {"low": (180, 0.45, 0.12, 0.4), "high": (260, 0.3, 0.08, 0.6)},
    "tifa": {"low": (150, 0.55, 0.25, 0.35), "high": (290, 0.25, 0.06, 0.8)},
}
LOW_DRUM_HZ = {"bedug": 52.0, "tambua": 62.0, "gordang": 58.0, "tifa_besar": 66.0}


def hand_drum(rng, kind: str, stroke: str):
    if kind == "kendang":
        return G.kendang(rng, {"low": "dhung", "high": "tak", "ghost": "ket"}[stroke])
    f0, d, bend, slap = HAND[kind]["high" if stroke == "ghost" else stroke]
    x = _membrane(rng, f0, d, bend, slap)
    return x * (0.45 if stroke == "ghost" else 1.0)


def sustained(freqs: list[float], n: int, rng, kind: str, detune_hz: float, phase_deg: float = 0.0) -> np.ndarray:
    """stereo sustained tone (drone / string pad): L and R detuned (the gamelan's ombak spread over the field) and offset
    in phase (phase_deg: the low end itself is wide, like a hall, not a mono sub glued to the centre)."""
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for j, f in enumerate(freqs):
        base_ph = rng.uniform(0, 2 * np.pi)
        for ch, sgn in ((0, -1), (1, 1)):
            ff = f + sgn * detune_hz * (0.5 + 0.5 * j)
            ph0 = base_ph + (np.deg2rad(phase_deg) if ch else 0.0) if phase_deg else rng.uniform(0, 2 * np.pi)
            if kind == "drone_gong":  # soft sine stack with a slow swell
                s = np.sin(2 * np.pi * ff * t + ph0) + 0.25 * np.sin(4 * np.pi * ff * t + ph0 * 1.3)
            else:  # bowed strings: band-limited saw, warm
                hmax = max(1, min(14, int(4000 / max(ff, 1))))
                s = sum(np.sin(2 * np.pi * h * ff * t + ph0 * h) / h for h in range(1, hmax + 1))
            out[:, ch] += s / (1 + j)
    if kind != "drone_gong":
        out = sosfilt(butter(2, 1800, fs=SR, output="sos"), out, axis=0)
    return out / (np.max(np.abs(out)) + 1e-9)


# ---------------------------------------------------------------- arrangement
def smoothstep(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


def render(score: dict, cfg: dict = CFG) -> np.ndarray:
    """score sheet -> stereo float (n, 2) at 48 kHz, unnormalised (the mixer sets the bus level)."""
    fps, frames = score["fps"], score["frames"]
    n = int(round(frames / fps * SR))
    pal = cfg["regions"][score["palette"]]
    scale = cfg["scales"][pal["scale"]]
    base = float(pal["base_hz"])
    L = cfg["layers"]
    lv0, lv1 = cfg["arc"]["level_db"]
    rng = np.random.default_rng(int(score.get("seed", 7)))
    keys = np.array(score["intensity"], dtype=float)
    I_at = lambda t: float(np.interp(t * fps, keys[:, 0], keys[:, 1]))  # noqa: E731
    t_all = np.arange(n) / SR
    I_curve = np.interp(t_all * fps, keys[:, 0], keys[:, 1])

    def layer_gain(name: str, I: np.ndarray | float):
        spec = L[name]
        on = smoothstep((np.asarray(I) - spec["on"]) / max(spec["fade_in"], 1e-3)) if spec["fade_in"] > 0 else (np.asarray(I) >= spec["on"]).astype(float)
        return on * db(spec["gain_db"]) * 10 ** ((lv0 + (lv1 - lv0) * np.asarray(I)) / 20)

    out = np.zeros((n, 2))
    dm = int(cfg["space"].get("decor_ms", 18) * SR / 1000)
    dr_ = np.random.default_rng(int(score.get("seed", 7)) + 99)
    decor = dr_.standard_normal(dm) * np.exp(-4 * np.arange(dm) / dm)
    decor /= np.sqrt((decor ** 2).sum())

    def put(x: np.ndarray, t: float, gain: float, pan: float, width: float = 0.0):
        """place a mono note at pan; width adds a decorrelated copy as side (a note heard in a hall, not a point)."""
        if gain <= 1e-5 or t >= n / SR:
            return
        i = max(0, int(t * SR))
        seg = x[: n - i] * gain
        gl, gr = np.cos((np.clip(pan, -1, 1) + 1) * np.pi / 4), np.sin((np.clip(pan, -1, 1) + 1) * np.pi / 4)
        out[i : i + len(seg), 0] += seg * gl * np.sqrt(2)
        out[i : i + len(seg), 1] += seg * gr * np.sqrt(2)
        if width > 0:
            side = np.convolve(seg, decor)[: len(seg)] * width
            out[i : i + len(seg), 0] += side
            out[i : i + len(seg), 1] -= side

    beats = list(score["beats"])
    if not beats or beats[0] > 0:
        beats = [0.0] + beats
    bpb, ph_bars = int(cfg["tempo"]["beats_per_bar"]), int(cfg["tempo"]["phrase_bars"])
    theme = list(score["theme"])
    beat_len = lambda k: (beats[k + 1] - beats[k]) if k + 1 < len(beats) else (beats[k] - beats[k - 1] if k else 0.7)  # noqa: E731
    root = lambda deg, octv=0: degree_hz(scale, deg, base) * 2 ** octv  # noqa: E731

    # ---- drone (always) + strings pad: sample-wise envelopes follow the arc
    drone_f = base
    while drone_f > 80:
        drone_f /= 2  # tonic in the 40-80 Hz band: the sub-bass the reference has (46 % of the energy)
    width = cfg["space"]["width_detune_hz"]
    dr = sustained([drone_f, drone_f * 2, drone_f * 3], n, rng, pal["drone"], width, cfg["space"].get("drone_phase_deg", 0.0))
    sub = sustained([drone_f], n, rng, "drone_gong", width, cfg["space"].get("drone_phase_deg", 0.0))
    out += (dr * 0.9 + sub * db(cfg["space"].get("sub_db", -6.0))) * layer_gain("drone", I_curve)[:, None]
    pad_env = layer_gain("strings", I_curve)
    if pad_env.max() > 1e-4:
        bar_starts = beats[::bpb]
        for b, tb in enumerate(bar_starts):
            te = bar_starts[b + 1] if b + 1 < len(bar_starts) else n / SR
            k0 = min(len(theme) - 1, (b * bpb * 2) % len(theme))
            deg = theme[k0]
            chord = [root(deg, -1), root(deg + 2, -1), root(deg + 4, -2) * 2]
            a, z = int(tb * SR), min(n, int(te * SR) + int(0.25 * SR))
            if z <= a:
                continue
            seg = sustained(chord, z - a, rng, "strings", width * 1.5)
            ramp = np.minimum(1, np.arange(z - a) / (0.25 * SR))[:, None] * np.minimum(1, (z - a - np.arange(z - a)) / (0.25 * SR))[:, None]
            out[a:z] += seg * ramp * pad_env[a:z, None]

    # ---- per beat: melody, double, pulse, ostinato, drums, gongs
    lead, lead2 = pal["lead"], pal["lead2"]
    phrase_beats = bpb * ph_bars
    for k, tb in enumerate(beats):
        I = I_at(tb)
        bl = beat_len(k)
        phrase = k // phrase_beats
        shift = 2 if phrase % 2 else 0  # the answer phrase climbs a step (sequence), the theme stays recognisable
        octv = 1 if I > 0.88 else 0
        notes = [(theme[(2 * k + h) % len(theme)] + shift, bl / 2) for h in (0, 1)]
        # melody: wind instruments sing a legato bar, struck leads play the notes
        g = float(layer_gain("melody", I))
        if lead in WIND:
            if k % bpb == 0 and g > 1e-4:
                bar = []
                for kk in range(k, min(k + bpb, len(beats))):
                    for h in (0, 1):
                        bar.append((root(theme[(2 * kk + h) % len(theme)] + shift, octv), beat_len(kk) / 2))
                if I < 0.25:  # the valley: half the notes, held
                    bar = [(bar[i][0], bar[i][1] + (bar[i + 1][1] if i + 1 < len(bar) else 0)) for i in range(0, len(bar), 2)]
                put(wind(rng, bar, lead), tb, g * 0.9, L["melody"]["pan"], L["melody"].get("width", 0.0))
        else:
            for h, (deg, d) in enumerate(notes):
                if I < 0.25 and h:
                    continue
                put(STRUCK[lead](rng, root(deg, octv), d * 2), tb + h * bl / 2, g, L["melody"]["pan"], L["melody"].get("width", 0.0))
        g2 = float(layer_gain("double", I))
        if g2 > 1e-4 and lead2 in STRUCK:
            for h, (deg, d) in enumerate(notes):
                put(STRUCK[lead2](rng, root(deg, 1), d * 2), tb + h * bl / 2, g2, L["double"]["pan"], L["double"].get("width", 0.0))
        # pulse: colotomic — on beats 1 and 3 the pulse instrument, on beat 4 a deeper stroke
        gp = float(layer_gain("pulse", I))
        if gp > 1e-4:
            pi_ = pal["pulse"]
            pos = k % bpb
            if pi_ in STRUCK:
                if pos in (0, 2):
                    put(STRUCK[pi_](rng, root(0 if pos == 0 else 2, 0), bl * 2), tb, gp, L["pulse"]["pan"], L["pulse"].get("width", 0.0))
                elif pos == bpb - 1:
                    put(G.kempul(rng, root(0, -2), 3.5), tb, gp * 0.8, -L["pulse"]["pan"], L["pulse"].get("width", 0.0))
            else:
                put(hand_drum(rng, pi_, "low" if pos in (0, 2) else "high"), tb, gp, L["pulse"]["pan"], L["pulse"].get("width", 0.0))
        # ostinato: running eighths of the elaboration instrument (bonang / reyong / angklung / talempong ...)
        go = float(layer_gain("ostinato", I))
        el = pal["elaboration"]
        if go > 1e-4:
            pat = [0, 2, 1, 3, 2, 4, 3, 1]
            for h in (0, 1):
                deg = pat[(2 * k + h) % len(pat)] + theme[(2 * k) % len(theme)]
                x = STRUCK[el](rng, root(deg, 1), bl) if el in STRUCK else hand_drum(rng, el, "ghost" if h else "high")
                put(x, tb + h * bl / 2, go * (1 if h == 0 else 0.75), L["ostinato"]["pan"] * (1 if h == 0 else -0.6), L["ostinato"].get("width", 0.0))
        # hand drum: the irama — low on 1, slaps on the offbeats, ghosts between
        gh = float(layer_gain("hand_drum", I))
        if gh > 1e-4:
            pos = k % bpb
            put(hand_drum(rng, pal["hand_drum"], "low" if pos == 0 else "high"), tb, gh, L["hand_drum"]["pan"], L["hand_drum"].get("width", 0.0))
            put(hand_drum(rng, pal["hand_drum"], "ghost"), tb + bl / 2, gh * 0.8, L["hand_drum"]["pan"] * 0.6, L["hand_drum"].get("width", 0.0))
            if I > 0.7:
                put(hand_drum(rng, pal["hand_drum"], "ghost"), tb + 0.75 * bl, gh * 0.6, L["hand_drum"]["pan"], L["hand_drum"].get("width", 0.0))
        # low drum: the weight (bedug / tambua / gordang / tifa besar) on the downbeat, also beat 3 when it is big
        gl = float(layer_gain("low_drum", I))
        if gl > 1e-4 and (k % bpb == 0 or (I > 0.75 and k % bpb == 2)):
            put(low_drum(rng, LOW_DRUM_HZ.get(pal["low_drum"], 58.0)), tb, gl, L["low_drum"]["pan"], L["low_drum"].get("width", 0.0))
        # gong: the end of every phrase (colotomic cycle) and the very start
        if k % phrase_beats == 0:
            put(G.gong_ageng(rng, f0=root(0, 0) / 2 ** round(np.log2(root(0, 0) / 46.0))), tb, float(layer_gain("gong", max(I, 0.35))), L["gong"]["pan"], L["gong"].get("width", 0.0))

    # ---- accents (every cut): a gong + low drum on the beat, a hand-drum roll into it when there is energy
    for a in score.get("accents", []):
        t = a["t"]
        I = I_at(t + 0.05)
        put(G.gong_ageng(rng, f0=46.0), t, float(layer_gain("gong", max(I, 0.5))) * 1.2, L["gong"]["pan"], L["gong"].get("width", 0.0))
        put(low_drum(rng, LOW_DRUM_HZ.get(pal["low_drum"], 58.0), 2.2), t, float(layer_gain("low_drum", max(I, 0.6))) * 1.1, 0, L["low_drum"].get("width", 0.0))
        Ib = I_at(max(0, t - 0.6))
        if Ib > 0.35:
            for j in range(8):
                tr = t - 0.6 + j * 0.075
                if tr > 0:
                    put(hand_drum(rng, pal["hand_drum"], "high"), tr, float(layer_gain("hand_drum", max(Ib, 0.5))) * (0.35 + 0.08 * j), L["hand_drum"]["pan"], L["hand_drum"].get("width", 0.0))

    # ---- the hall (stereo, L/R decorrelated): an open pendopo under a paper sky
    sp = cfg["space"]
    return G.hall(out, rt60=sp["rt60"], wet=sp["wet"], seed=int(score.get("seed", 7)) + 5)


# ---------------------------------------------------------------- world SFX synthesised for the travel (CC0, ours)
def sea_waves(dur: float = 24.0, seed: int = 4) -> np.ndarray:
    """surf: pink-ish noise swelling in irregular 5-9 s waves, each with a hiss of foam as it breaks; stereo."""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    out = np.zeros((n, 2))
    for ch in range(2):
        w = r.standard_normal(n)
        low = sosfilt(butter(2, [80, 900], btype="band", fs=SR, output="sos"), w)
        hiss = sosfilt(butter(2, [2500, 9000], btype="band", fs=SR, output="sos"), r.standard_normal(n))
        env, t, cur = np.zeros(n), 0.0, 0
        while t < dur + 9:
            per = r.uniform(5, 9)
            a = int(t * SR)
            k = int(per * SR)
            x = np.linspace(0, 1, k)
            shape = np.sin(np.pi * x) ** 2 * (0.6 + 0.4 * r.random())
            e = min(n, a + k)
            if a < n:
                env[a:e] = np.maximum(env[a:e], shape[: e - a])
            t += per * r.uniform(0.55, 0.85)
        foam = np.clip(np.diff(env, prepend=0) * -SR * 0.6, 0, 1)
        foam = np.convolve(foam, np.ones(4800) / 4800, mode="same")
        out[:, ch] = low * (0.25 + 0.75 * env) + hiss * (0.05 + 0.6 * foam)
    xf = SR  # seamless loop: cross-fade the tail into the head
    out[:xf] = out[:xf] * np.linspace(0, 1, xf)[:, None] + out[-xf:] * np.linspace(1, 0, xf)[:, None]
    out = out[:-xf]
    return out / (np.max(np.abs(out)) + 1e-9)


def volcano_rumble(dur: float = 20.0, seed: int = 9) -> np.ndarray:
    """deep earth rumble: 20-90 Hz noise with slow surges and a few distant cracks; stereo, loopable."""
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    out = np.zeros((n, 2))
    t = np.arange(n) / SR
    for ch in range(2):
        x = sosfilt(butter(4, [20, 90], btype="band", fs=SR, output="sos"), r.standard_normal(n))
        surge = 0.55 + 0.45 * np.sin(2 * np.pi * (0.11 + 0.03 * ch) * t + r.uniform(0, 6)) * np.sin(2 * np.pi * 0.047 * t + 1)
        out[:, ch] = x * surge
    for _ in range(5):
        i = int(r.uniform(0.5, dur - 1) * SR)
        c = sosfilt(butter(2, [60, 400], btype="band", fs=SR, output="sos"), r.standard_normal(int(0.6 * SR))) * np.exp(-np.arange(int(0.6 * SR)) / (0.12 * SR))
        out[i : i + len(c), 0] += 0.5 * c
        out[i : i + len(c), 1] += 0.4 * c
    xf = SR
    out[:xf] = out[:xf] * np.linspace(0, 1, xf)[:, None] + out[-xf:] * np.linspace(1, 0, xf)[:, None]
    out = out[:-xf]
    return out / (np.max(np.abs(out)) + 1e-9)


BANK = {
    "sea_waves": (sea_waves, "paper", "texture span: surf under the plane when the frame shows sea up close (travel, ombak)"),
    "volcano_rumble": (volcano_rumble, "paper", "texture span: earth rumble while a volcano is in frame and near (travel, gunung api)"),
}


def write_bank() -> None:
    sys.path.insert(0, str(REPO / "scripts"))
    import fetch_cc0_sfx as F  # noqa: E402
    m = F._load_manifest()
    for sid, (fn, cat, what) in BANK.items():
        x = fn() * db(-3)
        dst = REPO / "public/sfx" / cat / f"{sid}.ogg"
        dst.parent.mkdir(parents=True, exist_ok=True)
        pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", "-c:a", "libvorbis", "-q:a", "4", str(dst)], input=pcm, check=True)
        m["sounds"][sid] = {
            "file": str(dst.relative_to(REPO)).replace("\\", "/"), "category": cat, "license": "CC0-1.0",
            "creator": "generated by scripts/paper_score.py (procedural synthesis)", "source_url": "local-synthesis",
            "intent": "stylized_sfx", "what": what, "duration_s": round(len(x) / SR, 2), "added_at": datetime.date.today().isoformat(),
        }
        print(f"[PAPER SCORE BANK] {sid:16s} {len(x) / SR:5.1f}s  {what}")
    F._save_manifest(m)


# ---------------------------------------------------------------- demo / io / self-test
def demo_sheet(region: str, tale: str | None, seconds: float = 16.0, fps: int = 30, cuts: tuple[float, ...] = (7.0, 11.0)) -> dict:
    """a score sheet like src/core/paperScore.ts builds (beats fitted to the cuts), for listening and the self-test."""
    T = CFG["tempo"]
    frames = int(seconds * fps)
    edges = [0.0, *cuts, seconds]
    beats: list[float] = []
    for a, b in zip(edges, edges[1:]):
        L = b - a
        nb = max(1, round(L * T["default_bpm"] / 60))
        beats += [a + i * L / nb for i in range(nb)]
    pal = palette_for(region)
    keys = [[0, 0.35], [frames * 0.4, 0.75], [(cuts[-1] - 1.4) * fps, 0.12], [(cuts[-1] + 0.3) * fps, 1.0], [frames, 0.5]]
    return {"version": 1, "fps": fps, "frames": frames, "tale": tale, "region": region, "palette": pal, "seed": 11,
            "theme": theme_for(tale, len(CFG["scales"][CFG["regions"][pal]["scale"]])), "intensity": keys,
            "beats": [round(b, 4) for b in beats], "accents": [{"t": c, "kind": "cut"} for c in cuts]}


def write_wav(x: np.ndarray, path: str) -> None:
    pcm = (np.clip(x, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", path], input=pcm, check=True)


def stats(x: np.ndarray) -> dict:
    m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2
    nn = len(m)
    F = np.abs(np.fft.rfft(m * np.hanning(nn))) ** 2
    f = np.fft.rfftfreq(nn, 1 / SR)
    w = 2048
    fr = [np.abs(np.fft.rfft(m[i : i + w] * np.hanning(w))) for i in range(0, nn - w, 1024 * 20)]
    flat = float(np.median([np.exp(np.mean(np.log(a + 1e-9))) / (np.mean(a) + 1e-9) for a in fr]))
    return {"sub_bass_pct": float(100 * F[(f >= 20) & (f < 80)].sum() / (F.sum() + 1e-12)), "flatness": flat,
            "stereo_side_mid_db": float(20 * np.log10((np.sqrt((s ** 2).mean()) + 1e-12) / (np.sqrt((m ** 2).mean()) + 1e-12)))}


def self_test() -> int:
    bad = 0

    def ok(name: str, cond: bool, extra: str = ""):
        nonlocal bad
        bad += not cond
        print(f"{'ok  ' if cond else 'FAIL'} {name}{(' — ' + extra) if extra else ''}")

    # every region palette resolves to known instruments; every map region has a palette (own or island)
    known = set(STRUCK) | WIND | set(HAND) | {"kendang"} | set(LOW_DRUM_HZ) | {"gong_ageng", "drone_gong", "drone_strings", "strings"}
    for rid, p in CFG["regions"].items():
        if rid.startswith("_"):
            continue
        miss = [p[k] for k in ("lead", "lead2", "pulse", "elaboration", "hand_drum", "low_drum", "gong", "drone", "pad") if p[k] not in known]
        ok(f"palette {rid} instruments known", not miss and p["scale"] in CFG["scales"], str(miss))
    ok("every map region resolves to a palette", all(palette_for(r["id"]) in CFG["regions"] for r in MAP["regions"]))
    ok("tale -> region (malin_kundang -> sumatra_barat)", tale_region("malin_kundang") == "sumatra_barat")
    th = theme_for("timun_mas", 5)
    ok("generated theme: 16 notes, home on the tonic, deterministic", len(th) == 16 and th[0] == 0 and th[-1] == 0 and th == theme_for("timun_mas", 5))
    ok("two tales get two themes", theme_for("timun_mas", 5) != theme_for("sangkuriang", 5))
    sh = demo_sheet("sumatra_barat", CFG["self_test_tale"], seconds=8.0, cuts=(4.0,))
    x = render(sh)
    st = stats(x)
    ok("render is not silent", float(np.sqrt((x ** 2).mean())) > 1e-3)
    ok("score is tonal (flatness < 0.06)", st["flatness"] < 0.06, f"{st['flatness']:.3f}")
    ok("score carries the sub-bass (>= 35 % in 20-80 Hz)", st["sub_bass_pct"] >= 35, f"{st['sub_bass_pct']:.1f} %")
    ok("score is wide (side/mid >= -6 dB)", st["stereo_side_mid_db"] >= -6, f"{st['stereo_side_mid_db']:.1f} dB")
    ok("deterministic", np.allclose(x, render(sh)))
    # the arc: the valley is quieter than the climax by the configured span
    fps = sh["fps"]
    lv = lambda a, b: 10 * np.log10(np.mean(x[int(a * SR) : int(b * SR)] ** 2) + 1e-12)  # noqa: E731
    val, pk = sh["intensity"][2][0] / fps, sh["intensity"][3][0] / fps
    ok("valley quieter than climax by >= 6 dB", lv(pk, pk + 1.0) - lv(max(0, val - 0.5), val + 0.3) >= 6, f"{lv(pk, pk + 1.0) - lv(max(0, val - 0.5), val + 0.3):.1f} dB")
    print(f"[PAPER SCORE SELF-TEST {'FAIL' if bad else 'PASS'}]")
    return 1 if bad else 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--sheet")
    ap.add_argument("--demo")
    ap.add_argument("--tale")
    ap.add_argument("--seconds", type=float, default=16.0)
    ap.add_argument("--out")
    ap.add_argument("--bank", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if a.bank:
        write_bank()
        return 0
    if a.sheet:
        sheet = json.loads(pathlib.Path(a.sheet).read_text(encoding="utf-8"))
        sc = sheet.get("score")
        if not sc:
            raise SystemExit("[PAPER_NO_SCORE] the cue sheet has no score — FIX: buildScoreSheet (src/core/paperScore.ts) in the cue builder")
    elif a.demo:
        sc = demo_sheet(a.demo, a.tale, a.seconds)
    else:
        ap.error("--sheet, --demo, --bank or --self-test")
    x = render(sc)
    x = x / (np.max(np.abs(x)) + 1e-9) * db(-1)
    if a.out:
        write_wav(x, a.out)
    st = stats(x)
    print(f"[PAPER SCORE] {sc['palette']} ({CFG['regions'][sc['palette']]['label']}), tale {sc.get('tale')}, {len(sc['beats'])} beats: "
          f"sub-bass {st['sub_bass_pct']:.1f} %, flatness {st['flatness']:.3f}, stereo {st['stereo_side_mid_db']:.1f} dB")
    return 0


if __name__ == "__main__":
    sys.exit(main())
