#!/usr/bin/env python3
"""Measure how a video MOVES, so a style can be tuned against a reference with numbers instead of opinions.

Works on any mp4, at any fps (frames are sampled at 12 Hz so a 60 fps reference and a 24 fps render compare fairly).
No GPU, no rendering: it only READS a finished video. Needs: pip install opencv-python numpy

usage:
  python video_bench.py <video.mp4> [--json out.json]
  python video_bench.py <video.mp4> --against <reference.mp4> [--tol 0.5]   # exit 1 when a metric is outside the band

metrics (all resolution- and fps-independent):
  motion_energy   mean absolute pixel change per sampled step (0-255 scale): how much the picture changes
  flow_pct_w_s    median optical-flow speed, in % of the frame width per second: how fast things move
  camera_pct_w_s  speed of the GLOBAL (camera-like) motion in % of frame width per second
  camera_tex_pct_w_s  the same, median over TEXTURED pixels only (top 30 % gradient): flat areas (plain sea, sky) have
                  no measurable flow and drag the all-pixel median to ~0; on a dense frame both agree (reference
                  travel video 19.6 vs 18.9, a flat paper sea 13.4 vs 4.2)
  parallax        0..1, how different the near/far motion is (1 = strong depth, 0 = flat slide)
  cut_rate_per_s  hard cuts per second (large sudden change)
  mean_shot_s     mean length between hard cuts
  static_share    share of sampled steps that are almost still (flat, dead air)
  luma_p1/p50/p99 tonal range of the grade
"""
import argparse
import json
import sys

import cv2
import numpy as np

W, H = 135, 240
SAMPLE_HZ = 12.0


def measure(path):
    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        raise SystemExit(f"cannot open {path}")
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    step = max(1, int(round(fps / SAMPLE_HZ)))
    dt = step / fps
    grays, lumas = [], []
    i = 0
    while True:
        ok = cap.grab()
        if not ok:
            break
        if i % step == 0:
            ok, f = cap.retrieve()
            if not ok:
                break
            g = cv2.cvtColor(cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
            grays.append(g)
        i += 1
    cap.release()
    if len(grays) < 3:
        raise SystemExit("video too short to measure")
    # pass 1: frame differences; a hard cut is a spike far above its neighbours (relative, so it works for calm and busy videos)
    diffs = [float(np.abs(a.astype(np.float32) - b.astype(np.float32)).mean()) for a, b in zip(grays, grays[1:])]
    is_cut = []
    for k, d in enumerate(diffs):
        nb = [diffs[j] for j in range(max(0, k - 3), min(len(diffs), k + 4)) if j != k]
        med = float(np.median(nb)) if nb else d
        is_cut.append(d > 14.0 and d > 2.6 * med)
    cuts = int(sum(is_cut))
    flows, glob, gtex, par = [], [], [], []
    for (a, b), cut in zip(zip(grays, grays[1:]), is_cut):
        if cut:
            continue
        fl = cv2.calcOpticalFlowFarneback(a, b, None, 0.5, 3, 15, 3, 5, 1.1, 0)
        mag = np.hypot(fl[..., 0], fl[..., 1])
        flows.append(float(np.median(mag)) / W * 100.0 / dt)
        gx, gy = float(np.median(fl[..., 0])), float(np.median(fl[..., 1]))
        glob.append(float(np.hypot(gx, gy)) / W * 100.0 / dt)
        gm = np.hypot(cv2.Sobel(a, cv2.CV_32F, 1, 0), cv2.Sobel(a, cv2.CV_32F, 0, 1))
        tx = gm > np.percentile(gm, 70)
        if tx.any():
            gtex.append(float(np.hypot(np.median(fl[..., 0][tx]), np.median(fl[..., 1][tx]))) / W * 100.0 / dt)
        hi, lo = float(np.percentile(mag, 90)), float(np.percentile(mag, 10))
        par.append(min(1.0, max(0.0, (hi - lo) / (hi + lo + 1e-6))))
    dur = len(grays) * dt
    allg = np.concatenate([g.ravel() for g in grays[:: max(1, len(grays) // 40)]])
    out = {
        "file": path.replace("\\", "/").split("/")[-1],
        "fps": round(fps, 2), "duration_s": round(n / fps, 2), "sampled_hz": SAMPLE_HZ,
        "motion_energy": round(float(np.mean(diffs)), 3),
        "flow_pct_w_s": round(float(np.mean(flows)) if flows else 0.0, 3),
        "camera_pct_w_s": round(float(np.mean(glob)) if glob else 0.0, 3),
        "camera_tex_pct_w_s": round(float(np.mean(gtex)) if gtex else 0.0, 3),
        "parallax": round(float(np.mean(par)) if par else 0.0, 3),
        "cut_rate_per_s": round(cuts / dur, 3),
        "mean_shot_s": round(dur / (cuts + 1), 2),
        "static_share": round(float(np.mean([d < 0.35 for d in diffs])), 3),
        "luma_p1": int(np.percentile(allg, 1)), "luma_p50": int(np.percentile(allg, 50)), "luma_p99": int(np.percentile(allg, 99)),
    }
    return out


BANDED = ["motion_energy", "flow_pct_w_s", "camera_pct_w_s", "parallax", "static_share"]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video")
    ap.add_argument("--against")
    ap.add_argument("--tol", type=float, default=0.5, help="allowed relative gap to the reference (0.5 = within -50%%/+100%%)")
    ap.add_argument("--json")
    a = ap.parse_args()
    m = measure(a.video)
    print(json.dumps(m, indent=1))
    if a.json:
        json.dump(m, open(a.json, "w"), indent=1)
    if not a.against:
        return
    r = measure(a.against)
    print("\nvs reference", r["file"])
    bad = 0
    for k in BANDED:
        ref, got = r[k], m[k]
        lo, hi = ref * (1 - a.tol), ref * (1 + 2 * a.tol)
        ok = (lo <= got <= hi) if k != "static_share" else got <= ref + 0.15
        ratio = (got / ref) if ref else float("nan")
        print(f"  {'OK ' if ok else 'LOW' if got < lo else 'HIGH'} {k:16s} ours {got:8.3f}  ref {ref:8.3f}  x{ratio:.2f}")
        bad += 0 if ok else 1
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
