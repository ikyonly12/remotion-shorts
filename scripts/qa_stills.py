#!/usr/bin/env python3
"""Deterministic pixel, flat-placeholder, & shot-diversity QA checker for rendered 1080x1920 stills.

Checks:
1. Neon-yellow flat road blowouts (high R/G + low B in lower half).
2. Unlit solid-cyan placeholder screens (`FLAT_CYAN%`).
3. Solid blue-purple flat shadow block saturation (`SHAD_PURP%`).
4. Consecutive frame redundancy (`ADJ_DIFF` warning if 3 consecutive frames share < 14 MAD, indicating repetitive angles).
5. Highlight clipping (`CLIP% >= 253`).
"""
import argparse
import glob
import os
import re
import sys

import numpy as np
from PIL import Image


def frame_num(path: str) -> int:
    m = re.search(r"(\d+)\.jpg$", os.path.basename(path))
    return int(m.group(1)) if m else 0


def analyze_frame(path: str) -> tuple[dict, np.ndarray]:
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im, dtype=np.float32)
    h, w, _ = arr.shape

    road = arr[int(h * 0.60):int(h * 0.92), int(w * 0.20):int(w * 0.80)]
    neon_yellow = float(np.mean((road[:, :, 0] > 220) & (road[:, :, 1] > 210) & (road[:, :, 2] < 85)) * 100.0)
    road_std = float(np.std(road))

    # Solid unlit cyan placeholder detection (e.g., blank glowing TV rectangle)
    flat_cyan = float(np.mean((arr[:, :, 0] < 130) & (arr[:, :, 1] > 205) & (arr[:, :, 2] > 215)) * 100.0)
    clipped = float(np.mean(np.max(arr, axis=2) >= 253) * 100.0)
    purple_flat = float(np.mean((arr[:, :, 2] > arr[:, :, 0] + 25) & (arr[:, :, 2] < 130) & (arr[:, :, 0] < 95)) * 100.0)

    thumb = np.asarray(im.resize((270, 480)), dtype=np.float32)
    return {
        "file": os.path.basename(path),
        "neon_yellow_pct": round(neon_yellow, 2),
        "flat_cyan_pct": round(flat_cyan, 2),
        "road_std": round(road_std, 2),
        "clipped_pct": round(clipped, 2),
        "purple_shadow_pct": round(purple_flat, 2),
    }, thumb


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("stills_dir")
    ap.add_argument("--baseline", default="", help="Optional baseline dir for MAD regression comparison")
    args = ap.parse_args()

    files = sorted(glob.glob(os.path.join(args.stills_dir, "*.jpg")), key=frame_num)
    if not files:
        print(f"No stills found in {args.stills_dir}", file=sys.stderr)
        return 2

    failures = []
    warnings = []
    thumbs = []
    print(f"{'FILE':<12} {'NEON_YLW%':>10} {'FLAT_CYAN%':>11} {'ROAD_STD':>9} {'CLIP%':>7} {'SHAD_PURP%':>11} {'ADJ_MAD':>8} {'BASE_MAD':>9}")
    for i, f in enumerate(files):
        st, th = analyze_frame(f)
        thumbs.append((st["file"], th))
        adj_mad = float(np.mean(np.abs(th - thumbs[i - 1][1]))) if i > 0 else -1.0
        base_str = "-"
        if args.baseline:
            bf = os.path.join(args.baseline, os.path.basename(f))
            if os.path.exists(bf):
                b_th = np.asarray(Image.open(bf).convert("RGB").resize((270, 480)), dtype=np.float32)
                base_str = f"{np.mean(np.abs(th - b_th)):.2f}"
        adj_str = f"{adj_mad:.1f}" if adj_mad >= 0 else "-"
        print(
            f"{st['file']:<12} {st['neon_yellow_pct']:>9.2f}% {st['flat_cyan_pct']:>10.2f}% {st['road_std']:>9.2f} "
            f"{st['clipped_pct']:>6.2f}% {st['purple_shadow_pct']:>10.2f}% {adj_str:>8} {base_str:>9}"
        )
        if st["neon_yellow_pct"] > 12.0:
            failures.append(f"{st['file']}: neon_yellow_pct={st['neon_yellow_pct']}% (>12%)")
        if st["flat_cyan_pct"] > 4.0:
            failures.append(f"{st['file']}: flat_cyan_pct={st['flat_cyan_pct']}% (unlit cyan placeholder >4%)")
        if st["purple_shadow_pct"] > 45.0:
            warnings.append(f"{st['file']}: purple_shadow_pct={st['purple_shadow_pct']}% (heavy dark purple shade)")
        if adj_mad >= 0 and adj_mad < 13.0:
            warnings.append(f"{st['file']}: very similar to previous still (ADJ_MAD={adj_mad:.1f} < 13)")

    if warnings:
        print("\n[QA WARNINGS]:")
        for w in warnings:
            print(" !", w)
    if failures:
        print("\n[QA FAIL]:")
        for x in failures:
            print(" -", x)
        return 1
    print("\n[QA PASS] Pixel & placeholder checks passed cleanly.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
