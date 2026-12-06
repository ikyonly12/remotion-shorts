#!/usr/bin/env python3
"""ref_scan.py — measure a reference video (or our render / stills) so a style is tuned against NUMBERS, repeatably.

Reads only finished media (no rendering). Needs ffmpeg + opencv-python + numpy + Pillow.
The REFERENCE PIXELS NEVER ENTER GIT (public repo, copyright): keep the reference video/frames in the gitignored
local/ dir; commit only the numbers this script writes (--bench).

usage:
  python scripts/ref_scan.py <video.mp4 | stills_dir> [--json out.json] [--times 3,9.5,...] [--no-audio]
  python scripts/ref_scan.py <reference.mp4> --bench docs/style_lab/<style>/<name>.json   # numbers-only bench
  python scripts/ref_scan.py <ours.mp4 | stills_dir> --against <bench.json>               # ratio table vs a bench
  python scripts/ref_scan.py --self-test

What it measures (every metric is the same code the MASTER_PLAN §1.1 table came from):
  still (per sampled frame, 640 px wide):  detail_band (high-pass energy of the sharpest of 6 row bands),
      grad (mean |luma gradient|), sat (HSV S 0-255), colourful (Hasler-Suesstrunk), luma_p5/p50/p95
  lens (540 px):   dof_sharp_rows (share of 20 row bands >= 0.5 x the sharpest), dof_peak_med (peak / median)
  palette (320 px, k-means k=8 in LAB, seeded): pal_chroma (share-weighted cluster chroma), pal_L_range
  density:         empty_share (40 px tiles with high-pass < 2.0), ink_share (7 px blackhat > 25 = thin dark lines)
  colour script:   colour_spread (largest CIE76 distance between the mean colours of two samples)
  cuts:            ffmpeg scene score > 0.18 (hits < 0.3 s apart = one cut) -> shot list + per-shot mid-frame stills +
                   shot camera %w/s (phase correlation INSIDE the shot, median; diagnostic — video_bench is the gate number)
  motion:          video_bench.measure (camera/flow %w/s, parallax, static share) + cadence (held-frame share, judder)
  audio:           integrated LUFS, band energy %, spectral flatness, onsets/s, stereo side/mid dB,
                   per-second RMS range (p95-p10) and its deepest dip
Sampling: default = the mid frame of every detected shot (stills dir: every image). --times overrides.
"""
from __future__ import annotations

import argparse
import glob
import json
import os
import re
import subprocess
import sys

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SCENE_T = 0.18
MIN_SHOT_S = 0.3
EMPTY_TILE_HP = 2.0   # 40 px tile high-pass mean below this = empty (ref p10 1.8, bare paper < 0.5)
INK_BLACKHAT = 25     # blackhat (7 px) response above this = a thin dark ink line
SR = 48000
IMG_EXT = (".png", ".jpg", ".jpeg", ".webp")


# ---------------------------------------------------------------- media access
def probe(path: str) -> dict:
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,width,height,r_frame_rate:format=duration",
                        "-of", "json", path], capture_output=True, text=True)
    d = json.loads(r.stdout or "{}")
    v = next((s for s in d.get("streams", []) if s.get("codec_type") == "video"), {})
    num, _, den = (v.get("r_frame_rate") or "30/1").partition("/")
    return {"duration": float(d.get("format", {}).get("duration", 0) or 0), "w": v.get("width"), "h": v.get("height"),
            "fps": float(num) / float(den or 1), "audio": any(s.get("codec_type") == "audio" for s in d.get("streams", []))}


def grab(path: str, t: float, w: int, n: int = 1) -> np.ndarray:
    """n RGB frames starting at t seconds, scaled to width w (shape n,h,w,3)."""
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", str(n), "-vf", f"scale={w}:-2",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    h = len(raw) // (n * w * 3)
    if h <= 0:
        raise RuntimeError(f"[REF_SCAN_READ] no frame at {t:.2f}s in {path}")
    return np.frombuffer(raw, np.uint8)[: n * h * w * 3].reshape(n, h, w, 3)


def resize_w(a: np.ndarray, w: int) -> np.ndarray:
    import cv2
    h = int(round(a.shape[0] * w / a.shape[1] / 2)) * 2
    return cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)


def cuts(path: str) -> list[float]:
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-an", "-vf", f"select='gt(scene,{SCENE_T})',showinfo", "-f", "null", "-"],
                       capture_output=True, text=True)
    out: list[float] = []
    for t in (round(float(m), 2) for m in re.findall(r"pts_time:([0-9.]+)", r.stderr)):
        if not out or t - out[-1] >= MIN_SHOT_S:  # a flash / 1-3 frame insert is part of the cut, not a shot
            out.append(t)
    return out


# ---------------------------------------------------------------- per-frame metrics
def still_stats(a: np.ndarray) -> dict:
    """a = RGB uint8 at 640 px wide."""
    from PIL import Image, ImageFilter
    f = a.astype(float)
    L = 0.299 * f[..., 0] + 0.587 * f[..., 1] + 0.114 * f[..., 2]
    rg = f[..., 0] - f[..., 1]
    yb = 0.5 * (f[..., 0] + f[..., 1]) - f[..., 2]
    colourful = np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2)
    grad = (np.abs(np.diff(L, axis=1)).mean() + np.abs(np.diff(L, axis=0)).mean()) / 2
    hp = np.abs(L - np.array(Image.fromarray(L.astype(np.uint8)).filter(ImageFilter.GaussianBlur(2)), dtype=float))
    bands = [hp[i * len(hp) // 6:(i + 1) * len(hp) // 6].mean() for i in range(6)]
    hsv = np.array(Image.fromarray(a).convert("HSV"), dtype=float)
    # empty: 40 px tiles with almost no high-pass energy (bare paper / flat colour / fog); ink: thin dark lines
    T = 40
    tiles = [hp[y:y + T, x:x + T].mean() for y in range(0, hp.shape[0] - T + 1, T) for x in range(0, hp.shape[1] - T + 1, T)]
    import cv2
    bh = cv2.morphologyEx(cv2.cvtColor(a, cv2.COLOR_RGB2GRAY), cv2.MORPH_BLACKHAT, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    lab = cv2.cvtColor(a, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(float).mean(0)
    return {"detail_band": max(bands), "detail_min_band": min(bands), "grad": grad, "sat": hsv[..., 1].mean(),
            "colourful": colourful, "luma_p5": np.percentile(L, 5), "luma_p50": np.median(L), "luma_p95": np.percentile(L, 95),
            "empty_share": float((np.array(tiles) < EMPTY_TILE_HP).mean()), "ink_share": float((bh > INK_BLACKHAT).mean()),
            "mean_lab": [lab[0] * 100 / 255, lab[1] - 128, lab[2] - 128]}


def dof_stats(a: np.ndarray) -> dict:
    """a = RGB at 540 px wide."""
    import cv2
    g = cv2.cvtColor(a, cv2.COLOR_RGB2GRAY).astype(float)
    lap = np.abs(cv2.Laplacian(g, cv2.CV_64F))
    s = len(lap) // 20
    rows = np.array([lap[i:i + s].mean() for i in range(0, len(lap) - s + 1, s)])[:20]
    return {"dof_sharp_rows": float((rows > 0.5 * rows.max()).mean()), "dof_peak_med": float(rows.max() / (np.median(rows) + 1e-6))}


def palette_stats(a: np.ndarray, k: int = 8) -> dict:
    """a = RGB at 320 px wide; seeded k-means so a re-scan gives the same numbers."""
    import cv2
    cv2.setRNGSeed(0)
    Z = cv2.cvtColor(a, cv2.COLOR_RGB2LAB).reshape(-1, 3).astype(np.float32)[::7]
    _, lab, cen = cv2.kmeans(Z, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 20, 1), 2, cv2.KMEANS_PP_CENTERS)
    ch = np.hypot(cen[:, 1] - 128, cen[:, 2] - 128)
    share = np.bincount(lab.ravel(), minlength=k) / len(lab)
    return {"pal_chroma": float((share * ch).sum()), "pal_L_range": float(np.ptp(cen[:, 0])),
            "palette_lab": [[round(float(x), 1) for x in c] for c in cen[np.argsort(-share)]]}


def frame_all(a: np.ndarray) -> dict:
    out = {**still_stats(resize_w(a, 640)), **dof_stats(resize_w(a, 540))}
    out.update(palette_stats(resize_w(a, 320)))
    return out


# ---------------------------------------------------------------- motion
def shot_camera_speed(path: str, t0: float, t1: float, hz: float = 12.0) -> float | None:
    """Global (camera-like) motion inside one shot, % of frame width per second (phase correlation, 12 Hz)."""
    import cv2
    t0, t1 = t0 + 0.15, t1 - 0.15
    n = int((t1 - t0) * hz)
    if n < 3:
        return None
    info = probe(path)
    step = max(1, int(round(info["fps"] / hz)))
    fr = grab(path, t0, 240, n * step)[::step]
    g = [cv2.cvtColor(x, cv2.COLOR_RGB2GRAY).astype(np.float32) for x in fr]
    win = cv2.createHanningWindow((g[0].shape[1], g[0].shape[0]), cv2.CV_32F)
    sp = [np.hypot(*cv2.phaseCorrelate(a, b, win)[0]) for a, b in zip(g, g[1:])]
    return float(np.median(sp) / g[0].shape[1] * 100 * hz)


def cadence(path: str, t: float, n: int = 30) -> dict:
    fr = grab(path, t, 320, n).astype(float)
    d = np.array([np.abs(fr[i] - fr[i - 1]).mean() for i in range(1, len(fr))])
    return {"held_share": float((d < 0.3 * np.median(d) + 1e-9).mean()), "judder_cv": float(d.std() / (d.mean() + 1e-9))}


def bench_motion(path: str) -> dict:
    sys.path.insert(0, os.path.join(ROOT, ".agents", "skills", "style-lab", "scripts"))
    import video_bench
    m = video_bench.measure(path)
    return {k: m[k] for k in ("camera_pct_w_s", "camera_tex_pct_w_s", "flow_pct_w_s", "parallax", "static_share", "motion_energy") if k in m}


# ---------------------------------------------------------------- audio
def audio_stats(path: str) -> dict | None:
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True).stdout
    if not raw:
        return None
    x = np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
    sys.path.insert(0, os.path.join(ROOT, "scripts"))
    import paper_sound_mix as M
    m, s = x.mean(1), (x[:, 0] - x[:, 1]) / 2
    per_s = [10 * np.log10(np.mean(x[i:i + SR] ** 2) + 1e-12) for i in range(0, len(x) - SR, SR)]
    n = min(len(m), SR * 60)
    F = np.abs(np.fft.rfft(m[:n] * np.hanning(n))) ** 2
    f = np.fft.rfftfreq(n, 1 / SR)
    tot = F.sum() + 1e-12
    bands = {f"{a}-{b}": float(100 * F[(f >= a) & (f < b)].sum() / tot) for a, b in [(20, 80), (80, 250), (250, 1000), (1000, 4000), (4000, 10000), (10000, 20000)]}
    hop, w = 1024, 2048
    frames = [np.abs(np.fft.rfft(m[i:i + w] * np.hanning(w))) for i in range(0, len(m) - w, hop)]
    flux = np.array([np.maximum(0, frames[i] - frames[i - 1]).sum() for i in range(1, len(frames))])
    th = np.median(flux) + 2 * flux.std()
    onsets = [i for i in range(1, len(flux) - 1) if flux[i] > th and flux[i] >= flux[i - 1] and flux[i] >= flux[i + 1]]
    flat = [np.exp(np.mean(np.log(fr + 1e-9))) / (np.mean(fr) + 1e-9) for fr in frames[::20]]
    srms = np.sqrt((s ** 2).mean()) + 1e-12
    mrms = np.sqrt((m ** 2).mean()) + 1e-12
    dip = int(np.argmin(per_s)) if per_s else 0
    return {"lufs": float(M.lufs(x)), "band_pct": bands, "sub_bass_pct": bands["20-80"], "flatness": float(np.median(flat)),
            "onsets_per_s": len(onsets) / (len(m) / SR), "stereo_side_mid_db": float(20 * np.log10(srms / mrms)),
            "dyn_range_db": float(np.percentile(per_s, 95) - np.percentile(per_s, 10)) if per_s else 0.0,
            "dip_db": float(min(per_s)) if per_s else 0.0, "dip_s": dip}


# ---------------------------------------------------------------- scan
STILL_KEYS = ["detail_band", "grad", "sat", "colourful", "luma_p5", "luma_p50", "luma_p95", "dof_sharp_rows", "dof_peak_med",
              "pal_chroma", "pal_L_range", "empty_share", "ink_share"]


def colour_spread(rows: list[dict]) -> float:
    """Colour script: the largest CIE76 distance between the mean colours of two samples (1 location = ~0)."""
    labs = [np.array(r["mean_lab"]) for r in rows]
    return float(max((np.linalg.norm(a - b) for i, a in enumerate(labs) for b in labs[i + 1:]), default=0.0))


def mean_of(rows: list[dict]) -> dict:
    return {k: round(float(np.mean([r[k] for r in rows])), 3) for k in STILL_KEYS if rows and k in rows[0]}


def scan_video(path: str, times: list[float] | None, audio: bool) -> dict:
    info = probe(path)
    cs = cuts(path)
    edges = [0.0] + cs + [info["duration"]]
    if info["duration"] - edges[-2] < MIN_SHOT_S and len(edges) > 2:
        edges.pop(-2)
    shots = [{"i": i + 1, "start": round(a, 2), "end": round(b, 2), "len_s": round(b - a, 2)} for i, (a, b) in enumerate(zip(edges, edges[1:]))]
    for s in shots:
        mid = (s["start"] + s["end"]) / 2
        s["mid_s"] = round(mid, 2)
        s["still"] = {k: round(float(v), 3) for k, v in frame_all(grab(path, mid, 640)[0]).items() if k in STILL_KEYS}
        sp = shot_camera_speed(path, s["start"], s["end"])
        s["camera_pct_w_s"] = None if sp is None else round(sp, 2)
    samples = times or [s["mid_s"] for s in shots]
    rows = [frame_all(grab(path, t, 640)[0]) for t in samples]
    lens = [s["len_s"] for s in shots]
    out = {"source": os.path.basename(path), "kind": "video", "duration_s": round(info["duration"], 2), "size": [info["w"], info["h"]],
           "fps": round(info["fps"], 3), "sampling": "times" if times else "shot_mid", "samples_s": samples,
           "cuts_s": cs, "shots": shots, "shot_count": len(shots), "mean_shot_s": round(float(np.mean(lens)), 2) if lens else None,
           "still": {**mean_of(rows), "colour_spread": round(colour_spread(rows), 2)}, "motion": bench_motion(path),
           "cadence": {k: round(v, 3) for k, v in cadence(path, min(12.0, info["duration"] / 2)).items()}}
    cam = [s["camera_pct_w_s"] for s in shots if s["camera_pct_w_s"] is not None]
    out["motion"]["shot_camera_p50"] = round(float(np.median(cam)), 2) if cam else None
    if audio and info["audio"]:
        a = audio_stats(path)
        out["audio"] = {k: (round(v, 3) if isinstance(v, float) else v) for k, v in a.items()} if a else None
    return out


def scan_stills(d: str) -> dict:
    from PIL import Image
    files = sorted(p for p in glob.glob(os.path.join(d, "*")) if p.lower().endswith(IMG_EXT))
    if not files:
        raise SystemExit(f"[REF_SCAN_EMPTY] no images in {d}")
    per = []
    for p in files:
        r = frame_all(np.array(Image.open(p).convert("RGB")))
        per.append({"file": os.path.basename(p), **{k: round(float(r[k]), 3) for k in STILL_KEYS}, "mean_lab": [round(x, 2) for x in r["mean_lab"]]})
    return {"source": os.path.basename(os.path.normpath(d)), "kind": "stills", "count": len(files), "per_still": per,
            "still": {**mean_of(per), "colour_spread": round(colour_spread(per), 2)}}


# ---------------------------------------------------------------- compare
def flat(d: dict, pre: str = "") -> dict:
    out = {}
    for k, v in d.items():
        if isinstance(v, dict) and k not in ("band_pct",):
            out.update(flat(v, f"{pre}{k}."))
        elif isinstance(v, (int, float)) and not isinstance(v, bool):
            out[f"{pre}{k}"] = float(v)
    return out


def compare(ours: dict, bench: dict) -> list[tuple[str, float, float, float | None]]:
    a, b = flat({k: ours.get(k) for k in ("still", "motion", "audio", "cadence") if ours.get(k)}), \
        flat({k: bench.get(k) for k in ("still", "motion", "audio", "cadence") if bench.get(k)})
    return [(k, b[k], a[k], (a[k] / b[k]) if b[k] else None) for k in b if k in a]


def print_scan(r: dict) -> None:
    print(f"[REF_SCAN] {r['source']} ({r['kind']})" + (f": {r['duration_s']} s, {r['size'][0]}x{r['size'][1]}, {r['shot_count']} shots, mean {r['mean_shot_s']} s" if r["kind"] == "video" else f": {r['count']} stills"))
    for k, v in r["still"].items():
        print(f"  still.{k:<16} {v}")
    for sec in ("motion", "cadence", "audio"):
        for k, v in (r.get(sec) or {}).items():
            print(f"  {sec}.{k:<16} {v}")
    if r["kind"] == "video":
        print("  shot  start   end   len  detail  sat  p5   dof  cam%w/s")
        for s in r["shots"]:
            st = s["still"]
            print(f"  {s['i']:>4} {s['start']:>6} {s['end']:>5} {s['len_s']:>5}  {st['detail_band']:>6.1f} {st['sat']:>4.0f} {st['luma_p5']:>3.0f} {st['dof_sharp_rows']:>5.2f}  {s['camera_pct_w_s']}")


# ---------------------------------------------------------------- self-test (synthetic frames only)
def self_test() -> int:
    rng = np.random.default_rng(0)
    flat_img = np.full((360, 640, 3), 128, np.uint8)
    busy = (rng.random((360, 640, 3)) * 255).astype(np.uint8)
    pale = np.full((360, 640, 3), [200, 190, 185], np.uint8)
    vivid = np.zeros((360, 640, 3), np.uint8)
    vivid[:, :213] = [220, 30, 30]
    vivid[:, 213:426] = [30, 200, 40]
    vivid[:, 426:] = [20, 40, 220]
    tilt = busy.copy()
    import cv2
    tilt[:120] = cv2.GaussianBlur(tilt[:120], (0, 0), 6)
    tilt[240:] = cv2.GaussianBlur(tilt[240:], (0, 0), 6)
    a, b, c, d, e = (frame_all(x) for x in (flat_img, busy, pale, vivid, tilt))
    lines = np.full((360, 640, 3), 220, np.uint8)
    lines[::24] = 20
    lines[:, ::24] = 20
    flat_img_d = frame_all(np.full((360, 640, 3), [20, 30, 90], np.uint8))
    cases = [
        ("detail: noise >> flat", b["detail_band"] > 10 * (a["detail_band"] + 0.1)),
        ("grad: noise >> flat", b["grad"] > 10 * (a["grad"] + 0.1)),
        ("sat: vivid > pale", d["sat"] > 3 * c["sat"]),
        ("colourful: vivid > pale", d["colourful"] > 3 * c["colourful"]),
        ("blacks: vivid p5 < pale p5", d["luma_p5"] < c["luma_p5"]),
        ("dof: tilt-shift has fewer sharp rows", e["dof_sharp_rows"] < b["dof_sharp_rows"]),
        ("palette chroma: vivid > pale", d["pal_chroma"] > 3 * c["pal_chroma"]),
        ("palette deterministic", palette_stats(resize_w(vivid, 320)) == palette_stats(resize_w(vivid, 320))),
        ("empty: flat frame is empty, noise is not", a["empty_share"] == 1.0 and b["empty_share"] == 0.0),
        ("ink: drawn lines read as ink", still_stats(lines)["ink_share"] > 0.01 and a["ink_share"] == 0.0),
        ("colour spread: one colour = 0, three moods > 40", colour_spread([c, c]) < 1e-6 and colour_spread([c, d, flat_img_d]) > 40),
        ("compare ratio", compare({"still": {"sat": 50.0}}, {"still": {"sat": 100.0}})[0][3] == 0.5),
    ]
    bad = 0
    for name, ok in cases:
        bad += not ok
        print(f"{'ok  ' if ok else 'FAIL'} {name}")
    print(f"[REF_SCAN SELF-TEST {'FAIL' if bad else 'PASS'}] {len(cases)} cases")
    return 1 if bad else 0


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("src", nargs="?")
    ap.add_argument("--json")
    ap.add_argument("--bench", help="write a numbers-only bench JSON (commit this, never the frames)")
    ap.add_argument("--against", help="bench JSON: print ours/ref ratios")
    ap.add_argument("--times", help="comma list of seconds to sample instead of shot mid frames")
    ap.add_argument("--no-audio", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.src:
        ap.error("src is required")
    times = [float(x) for x in a.times.split(",")] if a.times else None
    r = scan_stills(a.src) if os.path.isdir(a.src) else scan_video(a.src, times, not a.no_audio)
    print_scan(r)
    for p in (a.json, a.bench):
        if p:
            os.makedirs(os.path.dirname(os.path.abspath(p)), exist_ok=True)
            with open(p, "w", encoding="utf-8") as fh:
                json.dump({"_doc": "Numbers only (scripts/ref_scan.py). The media it was measured from stays in local/ (never committed).", **r}, fh, indent=1)
                fh.write("\n")
            print(f"[REF_SCAN] wrote {os.path.relpath(p, ROOT)}")
    if a.against:
        with open(a.against, encoding="utf-8") as fh:
            bench = json.load(fh)
        print(f"  {'metric':<28}{'ref':>10}{'ours':>10}{'ratio':>8}")
        for k, rv, ov, ratio in compare(r, bench):
            print(f"  {k:<28}{rv:>10.3g}{ov:>10.3g}{'' if ratio is None else f'{ratio:>8.2f}'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
