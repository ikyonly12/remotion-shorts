#!/usr/bin/env python3
"""Gap audit: is the difference to the reference something a GRADE can fix, or is it DESIGN (set colours, layout,
lighting setup)? Run it BEFORE tuning grade parameters, so tuning effort goes where the gap actually is.

  python gap_audit.py --ref ref_dir --ours probes_dir [--before probes_dir_old] [--json out.json] [--sheet out.jpg]

Per probe (paired by sorted file name), in CIELAB:
  dist_now        colour-distribution distance ours vs ref (sliced Wasserstein over Lab pixels, 0 = identical stats)
  dist_graded     same after the BEST global colour grade (Reinhard mean/std transfer in Lab = what any lift/gain/
                  saturation/tint/exposure combination can at most achieve)
  grade_share     (dist_now - dist_graded) / dist_now   share of the gap a grade could close
  palette_gap     after the best grade: mean Lab distance from each ref palette colour (k=6, area-weighted) to the
                  nearest of ours. High = the set does not contain the reference's colours (design gap)
  moved           (with --before) dist(before -> now) / dist(before -> ref): how far the tuning moved us,
                  as a fraction of the way to the reference
No GPU, no render: reads image files only.
"""
import argparse
import glob
import json
import os

import cv2
import numpy as np

W, H = 270, 480
RNG = np.random.default_rng(7)
DIRS = RNG.normal(size=(64, 3))
DIRS /= np.linalg.norm(DIRS, axis=1, keepdims=True)


def load(p):
    im = cv2.imread(p)
    im = cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
    return cv2.cvtColor(im, cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32) * [100 / 255, 1, 1] - [0, 128, 128]


def swd(a, b):
    """sliced Wasserstein distance between two Lab pixel sets (same size)."""
    pa, pb = a @ DIRS.T, b @ DIRS.T
    pa.sort(axis=0)
    pb.sort(axis=0)
    return float(np.abs(pa - pb).mean())


def reinhard(src, ref):
    return (src - src.mean(0)) / (src.std(0) + 1e-6) * ref.std(0) + ref.mean(0)


def palette(x, k=6):
    crit = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 30, 0.5)
    _, lab, cen = cv2.kmeans(x.astype(np.float32), k, None, crit, 3, cv2.KMEANS_PP_CENTERS)
    share = np.bincount(lab.ravel(), minlength=k) / len(lab)
    return cen, share


def palette_gap(ours, ref):
    rc, rs = palette(ref)
    oc, _ = palette(ours, 10)
    d = np.linalg.norm(rc[:, None, :] - oc[None, :, :], axis=2).min(1)
    return float((d * rs).sum()), rc, rs


def lab2hex(c):
    lab = np.array([[[(c[0]) * 255 / 100, c[1] + 128, c[2] + 128]]], np.uint8)
    b, g, r = cv2.cvtColor(lab, cv2.COLOR_LAB2BGR)[0, 0]
    return f"#{r:02x}{g:02x}{b:02x}"


def files(d):
    return sorted(f for f in glob.glob(os.path.join(d, "*")) if f.lower().endswith((".png", ".jpg", ".jpeg")))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref", required=True)
    ap.add_argument("--ours", required=True)
    ap.add_argument("--before")
    ap.add_argument("--json")
    a = ap.parse_args()
    R, O = files(a.ref), files(a.ours)
    B = files(a.before) if a.before else [None] * len(O)
    rows = []
    print(f"{'probe':<18}{'dist_now':>9}{'graded':>8}{'grade%':>8}{'pal_gap':>9}{'moved%':>8}   ref palette (area)")
    for r, o, b in zip(R, O, B):
        ref, ours = load(r), load(o)
        dn = swd(ours, ref)
        dg = swd(reinhard(ours, ref), ref)
        pg, rc, rs = palette_gap(reinhard(ours, ref), ref)
        mv = None
        if b:
            bef = load(b)
            mv = swd(bef, ours) / max(swd(bef, ref), 1e-6)
        name = os.path.splitext(os.path.basename(o))[0]
        pal = " ".join(f"{lab2hex(c)}:{s:.0%}" for c, s in sorted(zip(rc, rs), key=lambda t: -t[1]))
        print(f"{name:<18}{dn:9.2f}{dg:8.2f}{(dn - dg) / dn:8.0%}{pg:9.1f}{(f'{mv:.0%}' if mv is not None else '-'):>8}   {pal}")
        rows.append({"probe": name, "dist_now": dn, "dist_graded": dg, "grade_share": (dn - dg) / dn, "palette_gap": pg,
                     "moved": mv, "ref_palette": [{"hex": lab2hex(c), "share": float(s)} for c, s in zip(rc, rs)]})
    if a.json:
        with open(a.json, "w", encoding="utf-8") as fh:
            json.dump(rows, fh, indent=1)


if __name__ == "__main__":
    main()
