#!/usr/bin/env python3
"""Compare the LOOK of our frames with a reference, dimension by dimension, with numbers.

Inputs can be a video (frames sampled evenly) or image files/folders. No GPU, nothing is rendered: it only READS
frames. Needs: pip install opencv-python numpy

usage:
  python look_compare.py --ref reference.mp4 --ours out/x.mp4 [--n 8] [--tol 0.25] [--sheet sheet.jpg] [--json out.json]
  python look_compare.py --ref ref_frames_dir --ours probe_stills_dir          # folders of png/jpg, paired by sorted order

Dimensions (each is one line of the report and maps to the tuning loop's dimension table):
  tone      luma p1 / p50 / p99 and contrast (std)          -> grade / exposure
  colour    mean saturation, warmth (R-B), palette overlap   -> palette, grade tint
  detail    sharpness (Laplacian variance), edge density     -> material, paper fibre, line quality
  depth     centre-vs-border sharpness ratio                 -> depth of field
  light     vignette (corner/centre luma), highlight share   -> key light, bloom, vignette
  grain     noise in flat areas                              -> film grain / paper noise
Exit code 1 when any dimension is outside the band (so a script or CI can use it).
"""
import argparse
import glob
import json
import os
import sys

import cv2
import numpy as np

W, H = 270, 480


def load_frames(path, n):
    frames = []
    if os.path.isdir(path):
        files = sorted(f for f in glob.glob(os.path.join(path, "*")) if f.lower().endswith((".png", ".jpg", ".jpeg")))
        for f in files:
            im = cv2.imread(f)
            if im is not None:
                frames.append(cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA))
    elif path.lower().endswith((".png", ".jpg", ".jpeg")):
        im = cv2.imread(path)
        if im is not None:
            frames.append(cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA))
    else:
        cap = cv2.VideoCapture(path)
        total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        for k in range(n):
            idx = int((k + 0.5) / n * total)
            cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
            ok, im = cap.read()
            if ok:
                frames.append(cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA))
        cap.release()
    if not frames:
        raise SystemExit(f"no frames read from {path}")
    return frames


def hue_hist(hsv):
    h = hsv[..., 0].astype(np.float32) * 2.0  # 0..360
    wgt = hsv[..., 1].astype(np.float32) / 255.0
    hist, _ = np.histogram(h, bins=36, range=(0, 360), weights=wgt)
    s = hist.sum()
    return hist / s if s > 0 else hist


def frame_metrics(bgr):
    gray = cv2.cvtColor(bgr, cv2.COLOR_BGR2GRAY)
    hsv = cv2.cvtColor(bgr, cv2.COLOR_BGR2HSV)
    f = bgr.astype(np.float32)
    lap = cv2.Laplacian(gray, cv2.CV_32F)
    edges = cv2.Canny(gray, 60, 140)
    cy0, cy1, cx0, cx1 = H // 4, 3 * H // 4, W // 4, 3 * W // 4
    centre = lap[cy0:cy1, cx0:cx1].var()
    border = np.concatenate([lap[:H // 5].ravel(), lap[-H // 5:].ravel()]).var()
    k = 40
    corners = np.mean([gray[:k, :k].mean(), gray[:k, -k:].mean(), gray[-k:, :k].mean(), gray[-k:, -k:].mean()])
    mid = gray[cy0:cy1, cx0:cx1].mean()
    hp = gray.astype(np.float32) - cv2.GaussianBlur(gray, (0, 0), 2.0).astype(np.float32)
    grad = cv2.magnitude(cv2.Sobel(gray, cv2.CV_32F, 1, 0), cv2.Sobel(gray, cv2.CV_32F, 0, 1))
    flat = grad <= max(np.percentile(grad, 30), 1e-3)
    return {
        "luma_p1": float(np.percentile(gray, 1)), "luma_p50": float(np.percentile(gray, 50)), "luma_p99": float(np.percentile(gray, 99)),
        "contrast_std": float(gray.std()),
        "saturation": float(hsv[..., 1].mean() / 255.0),
        "warmth": float((f[..., 2].mean() - f[..., 0].mean()) / 255.0),
        "sharpness": float(lap.var()),
        "edge_density": float((edges > 0).mean()),
        "depth_ratio": float(centre / (border + 1e-6)),
        "vignette": float(corners / (mid + 1e-6)),
        "highlight_share": float((gray > 235).mean()),
        "grain": float(hp[flat].std()),
        "_hue": hue_hist(hsv),
    }


def aggregate(frames):
    ms = [frame_metrics(f) for f in frames]
    out = {k: float(np.mean([m[k] for m in ms])) for k in ms[0] if k != "_hue"}
    out["_hue"] = np.mean([m["_hue"] for m in ms], axis=0)
    return out


# (metric, band kind, label): 'rel' = relative tolerance, 'abs' = absolute gap
DIMS = [
    ("tone", [("luma_p1", "abs", 18), ("luma_p50", "abs", 22), ("luma_p99", "abs", 14), ("contrast_std", "abs", 10)]),
    ("colour", [("saturation", "abs", 0.10), ("warmth", "abs", 0.06), ("palette_overlap", "min", 0.55)]),
    ("detail", [("sharpness", "rel", 0.6), ("edge_density", "rel", 0.6)]),
    ("depth", [("depth_ratio", "rel", 0.6)]),
    ("light", [("vignette", "abs", 0.15), ("highlight_share", "abs", 0.04)]),
    ("grain", [("grain", "rel", 0.7)]),
]


def verdict(kind, got, ref, tol):
    if kind == "abs":
        return abs(got - ref) <= tol, got - ref
    if kind == "rel":
        return (abs(got - ref) <= tol * max(abs(ref), 1e-6)), (got / ref if ref else float("nan"))
    return got >= tol, got


def sheet(ref_frames, our_frames, path, n=4):
    rows = []
    for a, b in list(zip(ref_frames, our_frames))[:n]:
        rows.append(np.hstack([a, b]))
    if rows:
        cv2.imwrite(path, np.vstack(rows) if len(rows) <= 2 else np.hstack([np.vstack(rows[:2]), np.vstack(rows[2:4])]) if len(rows) >= 4 else np.vstack(rows))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--ref", required=True)
    ap.add_argument("--ours", required=True)
    ap.add_argument("--n", type=int, default=8)
    ap.add_argument("--tol", type=float, default=1.0, help="multiplier on every band (0.5 = twice as strict)")
    ap.add_argument("--sheet")
    ap.add_argument("--json")
    a = ap.parse_args()
    rf, of = load_frames(a.ref, a.n), load_frames(a.ours, a.n)
    R, O = aggregate(rf), aggregate(of)
    overlap = float(np.minimum(R["_hue"], O["_hue"]).sum())
    R["palette_overlap"], O["palette_overlap"] = 1.0, overlap
    res, bad = {}, 0
    print(f"{'dimension':8s} {'metric':16s} {'ours':>9s} {'ref':>9s}  verdict")
    for dim, items in DIMS:
        for m, kind, tol in items:
            ok, delta = verdict(kind, O[m], R[m], tol * a.tol)
            bad += 0 if ok else 1
            res[m] = {"dimension": dim, "ours": round(O[m], 4), "ref": round(R[m], 4), "ok": ok}
            tag = "OK " if ok else ("LOW" if O[m] < R[m] else "HIGH")
            if kind == "min":
                tag = "OK " if ok else "FAR"
            print(f"{dim:8s} {m:16s} {O[m]:9.3f} {R[m]:9.3f}  {tag}")
    worst = sorted({v["dimension"] for v in res.values() if not v["ok"]})
    print("\ndimensions outside the band:", ", ".join(worst) if worst else "none")
    if a.sheet:
        sheet(rf, of, a.sheet)
        print("side-by-side (reference left, ours right):", a.sheet)
    if a.json:
        json.dump(res, open(a.json, "w"), indent=1)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
