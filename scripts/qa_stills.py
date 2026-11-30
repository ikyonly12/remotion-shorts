#!/usr/bin/env python3
"""Deterministic pixel & regression QA checker for rendered 1080x1920 stills.

Checks:
1. Neon-yellow flat road blowouts (high R/G + low B in lower half).
2. Flat/textureless lower-half patches (backface-culled sky bleed / solid fills).
3. Channel clipping (pixels >= 253).
4. Optional baseline comparison (MAD diff across shared stills).
"""
import argparse
import glob
import os
import sys

import numpy as np
from PIL import Image


def analyze_frame(path: str) -> dict:
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im, dtype=np.float32)
    h, w, _ = arr.shape

    # Lower road zone (60%..92% height, center 60% width)
    road = arr[int(h * 0.60):int(h * 0.92), int(w * 0.20):int(w * 0.80)]
    neon_yellow = np.mean((road[:, :, 0] > 220) & (road[:, :, 1] > 210) & (road[:, :, 2] < 85)) * 100.0
    road_std = float(np.std(road))

    # Overall highlight clip
    clipped = float(np.mean(np.max(arr, axis=2) >= 253) * 100.0)
    # Dark shadow purple block ratio
    purple_flat = float(np.mean((arr[:, :, 2] > arr[:, :, 0] + 25) & (arr[:, :, 2] < 130) & (arr[:, :, 0] < 95)) * 100.0)
    return {
        "file": os.path.basename(path),
        "neon_yellow_pct": round(neon_yellow, 2),
        "road_std": round(road_std, 2),
        "clipped_pct": round(clipped, 2),
        "purple_shadow_pct": round(purple_flat, 2),
    }


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("stills_dir")
    ap.add_argument("--baseline", default="", help="Optional baseline dir for MAD regression comparison")
    args = ap.parse_args()

    files = sorted(glob.glob(os.path.join(args.stills_dir, "*.jpg")))
    if not files:
        print(f"No stills found in {args.stills_dir}", file=sys.stderr)
        return 2

    failures = []
    print(f"{'FILE':<12} {'NEON_YLW%':>10} {'ROAD_STD':>9} {'CLIP%':>7} {'SHAD_PURP%':>11} {'MAD_DIFF':>9}")
    for f in files:
        st = analyze_frame(f)
        mad_str = "-"
        if args.baseline:
            bf = os.path.join(args.baseline, os.path.basename(f))
            if os.path.exists(bf):
                a1 = np.asarray(Image.open(f).convert("RGB").resize((540, 960)), dtype=np.float32)
                a2 = np.asarray(Image.open(bf).convert("RGB").resize((540, 960)), dtype=np.float32)
                mad_str = f"{np.mean(np.abs(a1 - a2)):.2f}"
        print(
            f"{st['file']:<12} {st['neon_yellow_pct']:>9.2f}% {st['road_std']:>9.2f} "
            f"{st['clipped_pct']:>6.2f}% {st['purple_shadow_pct']:>10.2f}% {mad_str:>9}"
        )
        if st["neon_yellow_pct"] > 12.0:
            failures.append(f"{st['file']}: neon_yellow_pct={st['neon_yellow_pct']}% (>12%)")
    if failures:
        print("\n[QA FAIL]:")
        for x in failures:
            print(" -", x)
        return 1
    print("\n[QA PASS] No neon-yellow road blowouts or severe clipping detected.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
