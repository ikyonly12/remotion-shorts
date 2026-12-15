#!/usr/bin/env python3
"""paper_sound_mix.py — mix a paper-world cue sheet (src/core/paperSound.ts -> cues JSON) into a stereo 48 kHz stem.

  python scripts/paper_sound_mix.py <cues.json> --out stem.wav [--voice voice.wav] [--report report.json]

  gain_keys  optional [frame, dB] level automation on a span (relative to gain_db, linear in dB)
  beds       looped seamlessly (1 s crossfade at the seam), faded in/out over the mood blend, normalised to -20 dBFS RMS
  one-shots  normalised to -3 dBFS peak, small deterministic pitch variation (cue.vary) so repeats never machine-gun
  pan        constant-power from the cue's screen x
  rooms      two buses: "room" (interior, RT60 0.6 s, wetter) and "open" (RT60 1.8 s, thin) — the space you see is the
             space you hear
  score      the cue sheet's "score" (src/core/paperScore.ts) rendered by scripts/paper_score.py on its own bus at
             config/paper_sound.json score.rms_db; music-category beds (mus_*) drop score.music_bed_db under it (the score
             replaces them); ambience beds stay. Phase 7b: the mix finally HAS music (I1), sub-bass (I2), an arc (I3), width (I4)
  ducking    with --voice: EVERYTHING else dips under speech (50 ms attack, 300 ms release): beds + textures + foley +
             stingers by voice.duck_db, the score by score.duck_db (config/paper_sound.json) — a chase/heroic score sits
             far above its whole-file RMS, so a shallow duck buries the lines there ([PAPER_VOICE_BURIED], qa_paper_voice.py)
             the voice itself is set to config/paper_sound.json voice (score rms_db + over_score_db) whatever the file level
  master     ITU-R BS.1770-4 integrated loudness to config/paper_sound.json loudness_lufs (-14.2), sample-peak limiter
             at true_peak_db (-1 dBFS, 4x oversampled check)
The report carries LUFS, peak and the silent windows (250 ms below -55 dBFS) for scripts/qa_paper_sound.py, plus
"score_arc" (score level per window vs the planned intensity) and "media" (the same statistics scripts/ref_scan.py
audio_stats measures on a reference: flatness, sub-bass share, side/mid, dynamic range) so the reference bands
(config/paper_quality.json audio) are judged before any render.
"""
from __future__ import annotations

import argparse
import json
import pathlib
import subprocess
import sys

import numpy as np
from scipy.ndimage import minimum_filter1d
from scipy.signal import fftconvolve, lfilter, resample_poly

SR = 48000
REPO = pathlib.Path(__file__).resolve().parent.parent
PALETTE = json.loads((REPO / "config/paper_sound.json").read_text(encoding="utf-8"))
MANIFEST = json.loads((REPO / "public/sfx/MANIFEST.json").read_text(encoding="utf-8"))["sounds"]
_cache: dict[str, np.ndarray] = {}


def load(sid: str) -> np.ndarray:
    if sid not in _cache:
        if sid not in MANIFEST:
            raise SystemExit(f"[PAPER_SFX_MISSING] '{sid}' not in public/sfx/MANIFEST.json — run scripts/paper_sound_bank.py --auto")
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(REPO / MANIFEST[sid]["file"]), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        x = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
        if MANIFEST[sid].get("trimmed"):
            x = x[: -2 * SR]  # the bank trim ends in a 2 s fade: drop it so the loop seam does not dip
        _cache[sid] = x
    return _cache[sid]


def db(x: float) -> float:
    return 10 ** (x / 20)


def rms(x: np.ndarray) -> float:
    return float(np.sqrt(np.mean(x ** 2)) + 1e-12)


def pan_gains(p: float) -> tuple[float, float]:
    a = (max(-1.0, min(1.0, p)) + 1) * np.pi / 4
    return float(np.cos(a)), float(np.sin(a))


def loop_to(x: np.ndarray, n: int) -> np.ndarray:
    """Seamless loop of x to n samples: each repeat cross-fades (equal power, 1 s) into the next."""
    if len(x) >= n:
        return x[:n].copy()
    xf = min(SR, len(x) // 4)
    hop = len(x) - xf
    lin = np.linspace(0, 1, xf)[:, None]
    fin, fout = np.sqrt(lin), np.sqrt(1 - lin)
    out = np.zeros((n, 2))
    i = 0
    while i < n:
        seg = x.copy()
        if i:
            seg[:xf] *= fin
        seg[-xf:] *= fout
        k = min(len(seg), n - i)
        out[i : i + k] += seg[:k]
        i += hop
    return out


def room_ir(rt60: float, seed: int, early: float) -> np.ndarray:
    r = np.random.default_rng(seed)
    n = int(rt60 * SR)
    ir = r.standard_normal((n, 2)) * np.exp(-6.9 * np.arange(n) / n)[:, None]
    ir[: int(0.004 * SR)] = 0
    for d, g in ((0.011, early), (0.017, early * 0.7), (0.023, early * 0.5)):
        ir[int(d * SR)] += g
    return ir / np.sqrt((ir ** 2).sum(axis=0))


def k_weight(x: np.ndarray) -> np.ndarray:
    """BS.1770 K-weighting at 48 kHz (published biquad coefficients)."""
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)


def lufs(x: np.ndarray) -> float:
    y = k_weight(x)
    blk, hop = int(0.4 * SR), int(0.1 * SR)
    if len(y) < blk:
        return -70.0
    z = np.array([np.mean(y[i : i + blk] ** 2, axis=0).sum() for i in range(0, len(y) - blk + 1, hop)])
    L = -0.691 + 10 * np.log10(z + 1e-12)
    z = z[L > -70]
    if not len(z):
        return -70.0
    rel = -0.691 + 10 * np.log10(np.mean(z)) - 10
    z2 = z[(-0.691 + 10 * np.log10(z)) > rel]
    return float(-0.691 + 10 * np.log10(np.mean(z2)))


def limit(x: np.ndarray, ceiling_db: float) -> np.ndarray:
    c = db(ceiling_db)
    up = resample_poly(x, 4, 1, axis=0)
    env = np.max(np.abs(up), axis=1).reshape(-1, 4).max(axis=1)[: len(x)]
    need = np.minimum(1.0, c / (env + 1e-12))
    # smooth gain: instant attack (5 ms look-ahead via min-filter), 120 ms release
    g = minimum_filter1d(need, size=int(0.01 * SR) + 1)  # 5 ms look-ahead either side
    rel = np.exp(-1 / (0.12 * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i, v in enumerate(g):
        cur = v if v < cur else v + (cur - v) * rel
        out[i] = cur
    return x * out[:, None]


def mix(sheet: dict, voice: np.ndarray | None = None) -> tuple[np.ndarray, dict]:
    fps = sheet["fps"]
    n = int(round(sheet["frames"] / fps * SR))
    bus = {"room": np.zeros((n, 2)), "open": np.zeros((n, 2))}
    bedbus = np.zeros((n, 2))
    score = sheet.get("score")
    SC = PALETTE.get("score", {})
    for ci, c in enumerate(sheet["cues"]):
        spec = PALETTE["ids"].get(c["id"], {"role": "foley", "gain_db": 0})
        music_bed = score and spec.get("role") == "bed" and (spec.get("category") == "music" or MANIFEST.get(c["id"], {}).get("category") == "music")
        x = load(c["id"])
        a = int(c["frame"] / fps * SR)
        if c.get("end") is not None:  # bed / texture span
            b = min(n, int(c["end"] / fps * SR))
            if b <= max(0, a):
                continue
            y = loop_to(x, b - max(0, a)) / rms(x) * db(-20)
            f = int(c.get("fade_s", 1.0) * SR)
            f = min(f, len(y) // 2)
            if f:
                # cross-fade only at mood changes INSIDE the video: the first bed starts at level, the last ends at level
                # (a fade from silence at t=0 is a dead first 250 ms -> [PAPER_SILENCE_GAP])
                ramp = np.sin(np.linspace(0, np.pi / 2, f)) ** 2
                if a > 0:
                    y[:f] *= ramp[:, None]
                if b < n:
                    y[-f:] *= ramp[::-1, None]
        else:
            y = x / (np.max(np.abs(x)) + 1e-12) * db(-3)
            vary = c.get("vary", 0)
            if vary:
                r = np.random.default_rng(ci * 7919 + c["frame"])
                ratio = 1 + r.uniform(-vary, vary)
                up, down = int(round(1000 * ratio)), 1000
                y = resample_poly(y, down, up, axis=0)
            if a < 0:
                y, a = y[-a:], 0
            y = y[: max(0, n - a)]
            b = a + len(y)
        keys = c.get("gain_keys")
        if keys and c.get("end") is not None:
            # level automation (travel wind follows the height): [frame, dB] pairs relative to gain_db, linear in dB
            t = (max(0, a) + np.arange(len(y))) / SR * fps
            y = y * (10 ** (np.interp(t, [k[0] for k in keys], [k[1] for k in keys]) / 20))[:, None]
        gL, gR = pan_gains(c.get("pan", 0))
        under = SC.get("music_bed_db", -18.0) if music_bed else (SC.get("world_db", 0.0) if score and spec.get("role") in ("bed", "texture") else 0.0)
        g = db(c.get("gain_db", 0) + spec.get("gain_db", 0) + under)
        y = y * g
        y[:, 0] *= gL * np.sqrt(2)
        y[:, 1] *= gR * np.sqrt(2)
        a0 = max(0, a)
        target = bedbus if spec.get("role") == "bed" else bus[c.get("room", "open")]
        target[a0 : a0 + len(y)] += y[: n - a0]
    # rooms: the beds are the space itself (dry); everything else gets the room you see
    wet = {"room": (room_ir(0.6, 11, 0.6), 0.32), "open": (room_ir(1.8, 12, 0.25), 0.1)}
    worldbus = bedbus.copy()
    for k, x in bus.items():
        ir, w = wet[k]
        rv = np.stack([fftconvolve(x[:, ch], ir[:, ch])[:n] for ch in range(2)], axis=1)
        worldbus += x + w * rv
    out = worldbus.copy()
    sbus = np.zeros((n, 2))
    if score:
        import paper_score as PS  # noqa: E402  (scripts/ is on sys.path when run as a script)
        y = PS.render(score)[:n]
        sbus[: len(y)] = y
        sbus *= db(SC.get("rms_db", -14.0)) / rms(sbus)
        out += sbus
    if voice is not None:
        v = voice[:n] if len(voice) >= n else np.pad(voice, ((0, n - len(voice)), (0, 0)))
        # the voice level is the mixer's (config/paper_sound.json voice): speech RMS -> score rms_db + over_score_db
        VC = PALETTE.get("voice", {})
        if VC:
            e0 = np.sqrt(np.convolve(np.mean(v ** 2, axis=1), np.ones(2400) / 2400, mode="same"))
            act = 20 * np.log10(e0 + 1e-12) > VC.get("active_db", -45.0) + 20 * np.log10(np.max(e0) + 1e-12)
            if act.any():
                v = v * db(SC.get("rms_db", -14.0) + VC.get("over_score_db", 3.0)) / (np.sqrt(np.mean(v[act] ** 2)) + 1e-12)
        e = np.sqrt(np.convolve(np.mean(v ** 2, axis=1), np.ones(2400) / 2400, mode="same"))
        duck = np.clip((20 * np.log10(e + 1e-9) + 45) / 15, 0, 1)  # 0..1 speech presence; depths are config (below)
        cur, sm = 0.0, np.empty(n)
        for i, d in enumerate(duck):
            k = 1 - np.exp(-1 / ((0.05 if d > cur else 0.3) * SR))
            cur += (d - cur) * k
            sm[i] = cur
        # duck the whole world (beds + textures + foley + stingers) and the score, each by its config depth:
        # one-shots left unducked (the old bed-only duck) mask chase lines exactly where the score is hottest
        out = worldbus * (10 ** (-sm * VC.get("duck_db", 8.0) / 20))[:, None] + v
        if score:
            out = out + sbus * (10 ** (-sm * SC.get("duck_db", 6.0) / 20))[:, None]
    L0 = lufs(out)
    target = PALETTE.get("loudness_lufs", -14.2)
    out *= db(target - L0)
    out = limit(out, PALETTE.get("true_peak_db", -1.0))
    win = int(0.25 * SR)
    m = np.mean(out ** 2, axis=1)
    k = len(m) // win
    st = 10 * np.log10(m[: k * win].reshape(k, win).mean(axis=1) + 1e-12)
    # the arc: level of each mood run (for [PAPER_SOUND_ARC]: the mix must get louder where the story gets wilder)
    moods = json.loads((REPO / "config/paper_moods.json").read_text(encoding="utf-8"))["moods"]
    ks = sheet["events"]["moods"]
    arc = []
    for j, mk in enumerate(ks):
        a = int(mk["frame"] / fps * SR)
        b = int(ks[j + 1]["frame"] / fps * SR) if j + 1 < len(ks) else n
        arc.append({"frame": mk["frame"], "mood": mk["mood"], "energy": moods[mk["mood"]]["energy"], "level_db": round(10 * np.log10(np.mean(out[a:b] ** 2) + 1e-12), 2)})
    rep = {"arc": arc, "media": media_stats(out), "lufs": round(lufs(out), 2), "target_lufs": target, "peak_db": round(20 * np.log10(np.max(np.abs(out)) + 1e-12), 2),
           "silent_windows_s": [round(i * 0.25, 2) for i in np.nonzero(st < -55)[0].tolist()], "seconds": round(n / SR, 2), "cues": len(sheet["cues"])}
    if score:
        # the score's arc: its own level per 0.5 s window (before the master) vs the planned intensity there
        w = SR // 2
        kk = np.array(score["intensity"], dtype=float)
        lv, it = [], []
        for i in range(0, n - w, w):
            lv.append(10 * np.log10(np.mean(sbus[i : i + w] ** 2) + 1e-12))
            it.append(float(np.interp((i + w / 2) / SR * fps, kk[:, 0], kk[:, 1])))
        lv, it = np.array(lv), np.array(it)
        r = float(np.corrcoef(lv, it)[0, 1]) if len(lv) > 2 and lv.std() > 0 and it.std() > 0 else 0.0
        rep["score_arc"] = {"r": round(r, 3), "span_db": round(float(np.percentile(lv, 95) - np.percentile(lv, 10)), 2), "windows": len(lv)}
        rep["score"] = {"palette": score["palette"], "region": score.get("region"), "tale": score.get("tale"), "beats": len(score["beats"]),
                        "sections": score.get("sections", []), "share_db": round(20 * np.log10(rms(sbus) / rms(out - sbus)), 2) if rms(out - sbus) > 1e-9 else 99.0}
    return out, rep


def media_stats(x: np.ndarray) -> dict:
    """the statistics scripts/ref_scan.py audio_stats measures on a reference video's track (same maths), on the mix."""
    m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2
    per_s = [10 * np.log10(np.mean(x[i : i + SR] ** 2) + 1e-12) for i in range(0, len(x) - SR, SR)]
    nn = min(len(m), SR * 60)
    F = np.abs(np.fft.rfft(m[:nn] * np.hanning(nn))) ** 2
    f = np.fft.rfftfreq(nn, 1 / SR)
    tot = F.sum() + 1e-12
    bands = {f"{a}-{b}": float(100 * F[(f >= a) & (f < b)].sum() / tot) for a, b in [(20, 80), (80, 250), (250, 1000), (1000, 4000), (4000, 10000), (10000, 20000)]}
    hop, w = 1024, 2048
    frames = [np.abs(np.fft.rfft(m[i : i + w] * np.hanning(w))) for i in range(0, len(m) - w, hop)]
    flat = [np.exp(np.mean(np.log(fr + 1e-9))) / (np.mean(fr) + 1e-9) for fr in frames[::20]]
    srms, mrms = np.sqrt((s ** 2).mean()) + 1e-12, np.sqrt((m ** 2).mean()) + 1e-12
    return {"lufs": round(float(lufs(x)), 2), "band_pct": {k: round(v, 2) for k, v in bands.items()}, "sub_bass_pct": round(bands["20-80"], 2),
            "flatness": round(float(np.median(flat)), 4), "stereo_side_mid_db": round(float(20 * np.log10(srms / mrms)), 2),
            "dyn_range_db": round(float(np.percentile(per_s, 95) - np.percentile(per_s, 10)), 2) if per_s else 0.0}


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("cues")
    ap.add_argument("--out", required=True)
    ap.add_argument("--voice", default="")
    ap.add_argument("--report", default="")
    a = ap.parse_args()
    sheet = json.loads(pathlib.Path(a.cues).read_text(encoding="utf-8"))
    voice = None
    if a.voice:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.voice, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        voice = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
    out, rep = mix(sheet, voice)
    pcm = (np.clip(out, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(SR), "-ac", "2", "-i", "-", a.out], input=pcm, check=True)
    if a.report:
        pathlib.Path(a.report).write_text(json.dumps(rep, indent=2), encoding="utf-8")
    print(f"[PAPER SOUND MIX] {a.out}: {rep['seconds']} s, {rep['cues']} cues, {rep['lufs']} LUFS (target {rep['target_lufs']}), peak {rep['peak_db']} dBFS, silent windows {len(rep['silent_windows_s'])}")
    md = rep["media"]
    sc = f", score {rep['score']['palette']} {rep['score']['beats']} beats, arc r {rep['score_arc']['r']} span {rep['score_arc']['span_db']} dB" if "score" in rep else ", NO SCORE"
    print(f"   media: sub-bass {md['sub_bass_pct']} %, flatness {md['flatness']}, side/mid {md['stereo_side_mid_db']} dB, range {md['dyn_range_db']} dB{sc}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
