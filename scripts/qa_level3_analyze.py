#!/usr/bin/env python3
"""qa_level3_analyze.py — programmatic framebuffer analysis for Level 3 QA.

Reads rendered frames (JPEG/PNG) with PIL+numpy ONLY and returns numbers —
never displays pixels to anyone. No image is written by this script except
in --self-test (synthetic fixtures under a temp dir, deleted afterwards).

Metrics (all per image, plus optional crops given as fractional boxes):
  luminance_mean/std, bloom_pct (Y > 235), laplacian_var (PROOF_FOCUS),
  gradient_energy + grain_8x8 (PROOF_GRAIN), sobel_edge_density
  (PROOF_TEXT_EDGES), nss_score (no-reference naturalness proxy, 0-100,
  lower = more natural; BRISQUE-style MSCN features WITHOUT the trained
  SVR model — labelled a proxy until pyteenybrisque/pyiqa is installable;
  if pyteenybrisque IS importable, the real `brisque` score is emitted too).
  luminance_profile: samples along a line (god-ray shaft: peaks = real
  shaft, flat lift = glow only).
  frame_diff: YIQ colour distance between two consecutive frames
  (pixelmatch-equivalent math: threshold 0.1, anti-alias-aware).
  id_map: per-pixel object identity from a 24-bit RGB ID buffer
  (MRT WebGLRenderTarget count:3 capture — see qa_level3.mjs header).

Usage:
  python3 scripts/qa_level3_analyze.py --job job.json   # job file from qa_level3.mjs
  python3 scripts/qa_level3_analyze.py --self-test
  python3 scripts/qa_level3_analyze.py --id-map id.png --legend legend.json [--expected expected.json]

Job file schema:
  {"tasks": [{"image": path, "crops": {"name": [x,y,w,h] fractions},
              "profile": {"y": frac, "x0": frac, "x1": frac, "n": 200},
              "face_box": [x,y,w,h] fractions}],
   "diffs": [[pathA, pathB], ...]}
Output: one JSON object on stdout.
"""
import json
import math
import os
import sys
import tempfile

import numpy as np
from PIL import Image

BLOOM_Y = 235
EDGE_MAG_THRESHOLD = 100.0  # Sobel magnitude on 0-255 scale


# --------------------------------------------------------------------------
# small numeric helpers (numpy only, no scipy needed)
# --------------------------------------------------------------------------
def _box_blur(a, r=3):
    """Separable box blur, radius r, edge-padded. a: 2D float array."""
    def blur1d(x, axis):
        n0 = x.shape[axis]
        xp = np.pad(x, [(r, r) if i == axis else (0, 0) for i in range(x.ndim)],
                    mode="edge")
        c = np.cumsum(xp, axis=axis, dtype=np.float64)
        zeros = np.zeros_like(np.take(c, [0], axis=axis))
        c = np.concatenate([zeros, c], axis=axis)  # length n0+2r+1
        idx = [slice(None)] * x.ndim
        idx[axis] = slice(2 * r + 1, 2 * r + 1 + n0)
        hi = c[tuple(idx)]
        idx[axis] = slice(0, n0)
        lo = c[tuple(idx)]
        return (hi - lo) / (2 * r + 1)
    return blur1d(blur1d(a, 0), 1)


def _shift(a, dy, dx):
    out = np.zeros_like(a)
    ys = slice(max(0, dy), a.shape[0] + min(0, dy))
    xs = slice(max(0, dx), a.shape[1] + min(0, dx))
    yt = slice(max(0, -dy), a.shape[0] + min(0, -dy))
    xt = slice(max(0, -dx), a.shape[1] + min(0, -dx))
    out[yt, xt] = a[ys, xs]
    return out


def _interior(a, b=2):
    """Drop a b-px border (zero-pad shift artefacts live there)."""
    if a.shape[0] <= 2 * b or a.shape[1] <= 2 * b:
        return a
    return a[b:-b, b:-b]


def _laplacian_var(g):
    lap = (_shift(g, -1, 0) + _shift(g, 1, 0) + _shift(g, 0, -1) +
           _shift(g, 0, 1) - 4 * g)
    return float(np.var(_interior(lap)))


def _sobel(g):
    gx = (_shift(g, -1, 1) + 2 * _shift(g, 0, 1) + _shift(g, 1, 1)
          - _shift(g, -1, -1) - 2 * _shift(g, 0, -1) - _shift(g, 1, -1))
    gy = (_shift(g, 1, -1) + 2 * _shift(g, 1, 0) + _shift(g, 1, 1)
          - _shift(g, -1, -1) - 2 * _shift(g, -1, 0) - _shift(g, -1, 1))
    mag = np.sqrt(gx * gx + gy * gy)
    return gx, gy, mag


def _grain_8x8(g):
    """Mean within-block std over 8x8 blocks (PROOF_GRAIN). Flat = ~0."""
    h, w = g.shape
    h8, w8 = (h // 8) * 8, (w // 8) * 8
    b = g[:h8, :w8].reshape(h8 // 8, 8, w8 // 8, 8)
    return float(np.mean(np.std(b, axis=(1, 3))))


def _nss_proxy(g):
    """BRISQUE-style MSCN features, no trained SVR (proxy score 0-100).

    MSCN coefficients of natural images are ~unit-Gaussian; blur/flat/
    synthetic frames deviate (low variance, high kurtosis). Score combines
    standardised deviations; it is CALIBRATED, not absolute — see
    --calibrate in qa_level3.mjs. Lower = more natural.
    """
    mu = _box_blur(g, 3)
    sig = np.sqrt(np.maximum(_box_blur((g - mu) ** 2, 3), 1e-6))
    mscn = (g - mu) / (sig + 1.0)
    m = float(np.mean(mscn))
    s = float(np.std(mscn))
    centred = mscn - m
    skew = float(np.mean(centred ** 3) / (s ** 3 + 1e-9))
    kurt = float(np.mean(centred ** 4) / (s ** 4 + 1e-9))  # ~3 gaussian
    # Deviations from natural-image behaviour, mapped to 0-100.
    d_var = abs(math.log(max(s, 1e-3)))          # gaussian s ~= 1
    d_kurt = abs(kurt - 3.0) / 3.0
    d_skew = abs(skew)
    score = 100.0 * (1.0 - math.exp(-(0.9 * d_var + 0.35 * d_kurt + 0.5 * d_skew)))
    return {"mscn_std": round(s, 4), "mscn_skew": round(skew, 4),
            "mscn_kurtosis": round(kurt, 4),
            "nss_score": round(score, 2)}


def _brisque_if_available(path):
    try:
        import pyteenybrisque
        img = Image.open(path)
        return float(pyteenybrisque.estimate_brisque(img))
    except Exception:
        return None


def _profile(g, y_frac, x0_frac, x1_frac, n=200):
    h, w = g.shape
    y = min(h - 1, max(0, int(y_frac * h)))
    x0 = int(x0_frac * w)
    x1 = int(x1_frac * w)
    xs = np.clip(np.linspace(x0, x1, n).astype(int), 0, w - 1)
    vals = g[y, xs].astype(float)
    # peak detection: local max with prominence >= 8 luminance units
    peaks = []
    for i in range(1, n - 1):
        if vals[i] > vals[i - 1] and vals[i] >= vals[i + 1]:
            base = min(float(np.min(vals[max(0, i - 10):i])),
                       float(np.min(vals[i + 1:i + 11])))
            prom = float(vals[i]) - base
            if prom >= 8.0:
                peaks.append({"x": int(xs[i]), "value": round(float(vals[i]), 1),
                              "prominence": round(prom, 1)})
    # merge peaks closer than 5% of the line
    merged = []
    for p in peaks:
        if merged and p["x"] - merged[-1]["x"] < 0.05 * (x1 - x0):
            if p["prominence"] > merged[-1]["prominence"]:
                merged[-1] = p
        else:
            merged.append(p)
    mean = float(np.mean(vals))
    return {"y_px": y, "n": n, "mean": round(mean, 2),
            "std": round(float(np.std(vals)), 2),
            "flatness": round(float(np.std(vals)) / max(mean, 1e-6), 4),
            "max": round(float(np.max(vals)), 1),
            "min": round(float(np.min(vals)), 1),
            "peaks": merged,
            "peak_count": len(merged)}


def _crop(g, box):
    h, w = g.shape
    x, y, cw, ch = box
    x0, y0 = int(x * w), int(y * h)
    x1, y1 = int((x + cw) * w), int((y + ch) * h)
    x1, y1 = max(x0 + 1, x1), max(y0 + 1, y1)
    return g[y0:y1, x0:x1]


def analyze_image(path, crops=None, profile=None, face_box=None):
    im = Image.open(path).convert("RGB")
    rgb = np.asarray(im).astype(np.float64)
    g = 0.2126 * rgb[:, :, 0] + 0.7152 * rgb[:, :, 1] + 0.0722 * rgb[:, :, 2]
    h, w = g.shape
    _, _, mag = _sobel(g)
    mag_i = _interior(mag)
    out = {
        "image": os.path.basename(path),
        "width": int(w), "height": int(h),
        "luminance_mean": round(float(np.mean(g)), 2),
        "luminance_std": round(float(np.std(g)), 2),
        "luminance_p5": round(float(np.percentile(g, 5)), 1),
        "luminance_p95": round(float(np.percentile(g, 95)), 1),
        "bloom_pct": round(100.0 * float(np.mean(g > BLOOM_Y)), 3),
        "laplacian_var": round(_laplacian_var(g), 2),
        "gradient_energy": round(float(np.mean(mag_i ** 2)), 1),
        "sobel_edge_density": round(float(np.mean(mag_i > EDGE_MAG_THRESHOLD)), 4),
        "grain_8x8": round(_grain_8x8(g), 3),
    }
    nss = _nss_proxy(g)
    out.update(nss)
    br = _brisque_if_available(path)
    out["brisque"] = round(br, 2) if br is not None else None
    if face_box:
        fg = _crop(g, face_box)
        out["face_luminance_mean"] = round(float(np.mean(fg)), 2)
        out["face_luminance_p95"] = round(float(np.percentile(fg, 95)), 1)
    if profile:
        out["luminance_profile"] = _profile(
            g, profile.get("y", 0.5), profile.get("x0", 0.0),
            profile.get("x1", 1.0), profile.get("n", 200))
    if crops:
        out["crops"] = {}
        for name, box in crops.items():
            cg = _crop(g, box)
            _, _, cmag = _sobel(cg)
            cmag_i = _interior(cmag)
            out["crops"][name] = {
                "laplacian_var": round(_laplacian_var(cg), 2),
                "gradient_energy": round(float(np.mean(cmag_i ** 2)), 1),
                "sobel_edge_density": round(float(np.mean(cmag_i > EDGE_MAG_THRESHOLD)), 4),
                "grain_8x8": round(_grain_8x8(cg), 3),
                "luminance_mean": round(float(np.mean(cg)), 2),
            }
    return out


def frame_diff(a_path, b_path):
    """pixelmatch-equivalent: YIQ colour distance, threshold 0.1, with an
    anti-alias guard (a pixel that lies between its two neighbours in both
    frames is treated as blended, not changed). Returns changed fraction."""
    def yiq(p):
        im = Image.open(p).convert("RGB")
        rgb = np.asarray(im).astype(np.float64) / 255.0
        r, gr, b = rgb[:, :, 0], rgb[:, :, 1], rgb[:, :, 2]
        y = 0.29889531 * r + 0.58662247 * gr + 0.11448223 * b
        i = 0.59597799 * r - 0.27417610 * gr - 0.32180189 * b
        q = 0.21147017 * r - 0.52261711 * gr + 0.31114694 * b
        return y, i, q
    ya, ia, qa = yiq(a_path)
    yb, ib, qb = yiq(b_path)
    dy, di, dq = ya - yb, ia - ib, qa - qb
    delta = 0.5053 * dy * dy + 0.299 * di * di + 0.1957 * dq * dq
    # pixelmatch: maxDelta = 35215 * 0.1^2 (in 0-255 space); here 0-1 space
    # -> threshold delta > 0.1**2 * 0.5053.. use maxDelta equivalent 0.1:
    changed = delta > 0.01
    # anti-alias guard (pixelmatch-style): a pixel that lies between its two
    # neighbours is a blend edge, not a real change — but only suppress
    # NEAR-threshold deltas; large deltas are real changes regardless.
    def _between(v, lo, hi):
        return (v >= np.minimum(lo, hi)) & (v <= np.maximum(lo, hi))
    aa = (_between(ya, _shift(yb, 0, -1), _shift(yb, 0, 1)) |
          _between(ya, _shift(yb, -1, 0), _shift(yb, 1, 0)))
    changed = changed & ~(aa & (delta < 0.04))
    mad = float(np.mean(np.abs(ya - yb))) * 255.0
    return {"a": os.path.basename(a_path), "b": os.path.basename(b_path),
            "changed_pct": round(100.0 * float(np.mean(changed)), 3),
            "mad_luminance": round(mad, 3)}


def analyze_id_map(path, legend, expected=None):
    """ID buffer: RGB pixel -> 24-bit object id. Legend: {"rrggbb":
    {"name": str, "kind": "wall|subject|prop|face|background|other"}}."""
    im = Image.open(path).convert("RGB")
    arr = np.asarray(im).astype(np.int64)
    ids = (arr[:, :, 0] << 16) | (arr[:, :, 1] << 8) | arr[:, :, 2]
    total = ids.size
    uniq, counts = np.unique(ids, return_counts=True)
    by_object = {}
    wall_px = 0
    for u, c in zip(uniq.tolist(), counts.tolist()):
        hexid = "%06x" % u
        info = (legend or {}).get(hexid, {"name": "id_%s" % hexid, "kind": "other"})
        share = 100.0 * c / total
        entry = {"name": info.get("name", hexid), "kind": info.get("kind", "other"),
                 "pixels": int(c), "share_pct": round(share, 3)}
        if expected and hexid in expected:
            exp = float(expected[hexid])
            entry["expected_pixels"] = exp
            entry["occlusion_pct"] = round(100.0 * max(0.0, 1.0 - c / exp), 2) if exp > 0 else None
        by_object[hexid] = entry
        if info.get("kind") == "wall":
            wall_px += c
    return {"image": os.path.basename(path), "total_pixels": int(total),
            "wall_share_pct": round(100.0 * wall_px / total, 3),
            "objects": by_object}


# --------------------------------------------------------------------------
# self-test (synthetic fixtures only; temp dir deleted afterwards)
# --------------------------------------------------------------------------
def self_test():
    import io
    fails = []

    def check(cond, msg):
        print(("  ok - " if cond else "  FAIL - ") + msg)
        if not cond:
            fails.append(msg)

    rng = np.random.default_rng(7)
    with tempfile.TemporaryDirectory(prefix="qa_l3_selftest_") as d:
        # flat grey vs white-noise texture vs text-like bars
        flat = np.full((240, 320, 3), 128, np.uint8)
        noise = rng.integers(0, 255, (240, 320, 3), dtype=np.uint8)
        bars = np.full((240, 320, 3), 200, np.uint8)
        bars[:, ::16] = 20  # vertical strokes ~ glyph edges
        Image.fromarray(flat).save(os.path.join(d, "flat.png"))
        Image.fromarray(noise).save(os.path.join(d, "noise.png"))
        Image.fromarray(bars).save(os.path.join(d, "bars.png"))
        f = analyze_image(os.path.join(d, "flat.png"))
        n = analyze_image(os.path.join(d, "noise.png"))
        b = analyze_image(os.path.join(d, "bars.png"))
        check(n["laplacian_var"] > 100 * max(f["laplacian_var"], 1e-6),
              "laplacian_var noise >> flat (%s vs %s)" % (n["laplacian_var"], f["laplacian_var"]))
        check(n["grain_8x8"] > 10 * max(f["grain_8x8"], 1e-6),
              "grain noise >> flat (%s vs %s)" % (n["grain_8x8"], f["grain_8x8"]))
        check(b["sobel_edge_density"] > f["sobel_edge_density"] and
              b["sobel_edge_density"] > 0.01,
              "sobel edge density bars > flat (%s vs %s)" % (b["sobel_edge_density"], f["sobel_edge_density"]))
        check(n["nss_score"] < f["nss_score"],
              "nss proxy: noise more natural than flat (%s vs %s)" % (n["nss_score"], f["nss_score"]))
        # luminance profile: a bright shaft band vs a flat lift
        shaft = np.full((100, 400), 60, np.uint8)
        shaft[:, 180:220] = 220  # one sharp shaft
        glow = np.full((100, 400), 120, np.uint8)  # flat lift, no peak
        sp = os.path.join(d, "shaft.png"); gl = os.path.join(d, "glow.png")
        Image.fromarray(np.stack([shaft] * 3, -1)).save(sp)
        Image.fromarray(np.stack([glow] * 3, -1)).save(gl)
        ps = analyze_image(sp, profile={"y": 0.5, "x0": 0.0, "x1": 1.0})["luminance_profile"]
        pg = analyze_image(gl, profile={"y": 0.5, "x0": 0.0, "x1": 1.0})["luminance_profile"]
        check(ps["peak_count"] >= 1, "shaft profile has >=1 peak (%d)" % ps["peak_count"])
        check(pg["peak_count"] == 0, "flat glow profile has 0 peaks (%d)" % pg["peak_count"])
        # frame diff: identical vs shifted
        d0 = frame_diff(os.path.join(d, "flat.png"), os.path.join(d, "flat.png"))
        d1 = frame_diff(os.path.join(d, "flat.png"), os.path.join(d, "noise.png"))
        check(d0["changed_pct"] == 0.0, "diff identical frames = 0%% changed")
        check(d1["changed_pct"] > 50.0, "diff flat vs noise >50%% changed (%s)" % d1["changed_pct"])
        # bloom + face luminance
        bright = np.full((100, 100, 3), 250, np.uint8)
        bp = os.path.join(d, "bright.png")
        Image.fromarray(bright).save(bp)
        ba = analyze_image(bp, face_box=[0.2, 0.1, 0.6, 0.4])
        check(ba["bloom_pct"] > 99.0, "bloom_pct ~100 on white frame (%s)" % ba["bloom_pct"])
        check(ba["face_luminance_mean"] > 240, "face luminance reads bright frame")
        # ID buffer math
        idimg = np.zeros((100, 100, 3), np.uint8)
        idimg[:50, :] = [255, 0, 0]      # ff0000 wall
        idimg[50:, :] = [0, 255, 0]      # 00ff00 subject
        idp = os.path.join(d, "id.png")
        Image.fromarray(idimg).save(idp)
        legend = {"ff0000": {"name": "wall", "kind": "wall"},
                  "00ff00": {"name": "hero", "kind": "subject"}}
        imap = analyze_id_map(idp, legend, expected={"00ff00": 10000})
        check(abs(imap["wall_share_pct"] - 50.0) < 0.01,
              "id-map wall share = 50%% (%s)" % imap["wall_share_pct"])
        check(imap["objects"]["00ff00"]["occlusion_pct"] == 50.0,
              "id-map occlusion vs expected = 50%% (%s)" % imap["objects"]["00ff00"]["occlusion_pct"])
    print("[QA_LEVEL3_ANALYZE] self-test: %d checks, %d failed" %
          (12, len(fails)))
    return 1 if fails else 0


def main(argv):
    if "--self-test" in argv:
        return self_test()
    if "--id-map" in argv:
        i = argv.index("--id-map")
        path = argv[i + 1]
        legend = {}
        expected = None
        if "--legend" in argv:
            legend = json.load(open(argv[argv.index("--legend") + 1]))
        if "--expected" in argv:
            expected = json.load(open(argv[argv.index("--expected") + 1]))
        print(json.dumps(analyze_id_map(path, legend, expected), indent=1))
        return 0
    if "--job" in argv:
        job = json.load(open(argv[argv.index("--job") + 1]))
        results = []
        for t in job.get("tasks", []):
            results.append(analyze_image(t["image"], t.get("crops"),
                                         t.get("profile"), t.get("face_box")))
        diffs = [frame_diff(a, b) for a, b in job.get("diffs", [])]
        print(json.dumps({"frames": results, "diffs": diffs}, indent=1))
        return 0
    print(__doc__)
    return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
