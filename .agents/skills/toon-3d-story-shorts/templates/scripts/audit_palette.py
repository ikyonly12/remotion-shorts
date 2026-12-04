#!/usr/bin/env python
"""Palette convergence audit for rendered episodes (decode-only: ffmpeg + PIL + numpy, NO rendering).

    python scripts/audit_palette.py                 # every out/final/<slug>/*.mp4
    python scripts/audit_palette.py out/final/x/x-1080p.mp4 ...

Samples one frame / 3 s, then reports mean saturation / value, warm-hue share (hue 330°..90°),
mean RGB and the pairwise HUE-HISTOGRAM OVERLAP (1.0 = identical colour script).
Overlap >= 0.80 between unrelated episodes means the colour script has stopped carrying story mood.
Writes docs/audit/palette_audit.json.
"""
import glob
import json
import os
import subprocess
import sys
import tempfile

import numpy as np
from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))


def hue_stats(frames):
    arr = np.stack(frames)
    mx, mn = arr.max(-1), arr.min(-1)
    df = mx - mn
    sat = np.where(mx > 0, df / np.maximum(mx, 1e-6), 0)
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    h = np.zeros_like(mx)
    m = df > 1e-6
    rc = (mx == r) & m
    gc = (mx == g) & m & ~rc
    bc = (mx == b) & m & ~rc & ~gc
    h[rc] = ((g - b)[rc] / df[rc]) % 6
    h[gc] = ((b - r)[gc] / df[gc]) + 2
    h[bc] = ((r - g)[bc] / df[bc]) + 4
    h = h / 6
    weight = sat * (mx > 0.15)
    hist, _ = np.histogram(h.ravel(), bins=12, range=(0, 1), weights=weight.ravel())
    hist = hist / max(hist.sum(), 1e-9)
    per_frame = arr.reshape(len(arr), -1, 3).mean(1)
    return {
        "frames": int(len(arr)),
        "sat": float(sat.mean()),
        "val": float(mx.mean()),
        "hist": [round(float(x), 3) for x in hist],
        "mean_rgb": [round(float(x), 3) for x in arr.reshape(-1, 3).mean(0)],
        "within_std": float(per_frame.std(0).mean()),
        "warm_share": float(hist[[0, 1, 2, 11]].sum()),
    }


def sample(mp4):
    with tempfile.TemporaryDirectory() as tmp:
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", mp4, "-vf", "fps=1/3,scale=108:192", "-q:v", "3",
             os.path.join(tmp, "f_%03d.jpg")],
            check=True,
        )
        files = sorted(glob.glob(os.path.join(tmp, "f_*.jpg")))
        return [np.asarray(Image.open(f).convert("RGB"), dtype=np.float32) / 255 for f in files]


def main():
    mp4s = sys.argv[1:] or sorted(glob.glob(os.path.join(ROOT, "out", "final", "*", "*.mp4")))
    if not mp4s:
        print("no mp4 found")
        return 1
    res = {os.path.basename(os.path.dirname(p)): hue_stats(sample(p)) for p in mp4s}
    names = list(res)
    print(f"{'episode':34s} sat   val   warm  withinStd")
    for n in names:
        r = res[n]
        print(f"{n:34s} {r['sat']:.2f}  {r['val']:.2f}  {r['warm_share']:.2f}  {r['within_std']:.3f}")
    overlaps = []
    print("\nhue-histogram overlap (1 = identical)")
    for a in names:
        row = []
        for b in names:
            o = float(np.minimum(res[a]["hist"], res[b]["hist"]).sum())
            row.append(o)
            if a < b:
                overlaps.append(o)
        print(a[:20].ljust(20), " ".join(f"{o:.2f}" for o in row))
    mean = float(np.mean(overlaps)) if overlaps else 0.0
    print(f"\nmean off-diagonal overlap = {mean:.2f}")
    out = os.path.join(ROOT, "docs", "audit")
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "palette_audit.json"), "w", encoding="utf-8") as fh:
        json.dump({"episodes": res, "mean_overlap": round(mean, 3)}, fh, indent=1)
    print("wrote docs/audit/palette_audit.json")
    return 0


if __name__ == "__main__":
    sys.exit(main())
