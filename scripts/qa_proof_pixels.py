#!/usr/bin/env python3
"""Automatic pixel checks on the proof set — Fase C, spec preflight-perfect §5.2.

The five checks ([PROOF_TEXT_EDGES], [PROOF_BRIGHT_BLOB], [PROOF_GRAIN],
[PROOF_WALL_FLAT], [PROOF_FOCUS]) answer "is this READABLE by a human eye"
on the 9-12 proof-set frames, with PIL/numpy only — no ML model, no
eyeballs. Each check takes a crop + the frame it applies to and returns
PASS/FAIL against a threshold calibrated ONCE from shipped v2 stills
(see CALIBRATION below). A missing proof still is a FAIL, never a skip.

This file is the pixel-reader companion to `scripts/qa_stills.py` (which
keeps its own whole-batch checks). It does NOT edit qa_stills.py: the
proof checks have their own tokens, crops and thresholds, and the proof
stage (`check_and_render.py --stage proof-stills`) calls this file, not
qa_stills.py.

Usage:
  python scripts/qa_proof_pixels.py <stills_dir> --proof-set out/qa/<slug>/proof_set.json
  python scripts/qa_proof_pixels.py <stills_dir> --proof-set <proof_set.json> --json-out <report.json>
  python scripts/qa_proof_pixels.py <stills_dir> --proof-set <proof_set.json> --plan <plan.json>
  python scripts/qa_proof_pixels.py --self-test

Stills files are `<frame>.jpg` or `s_<frame>.jpg` (render-stills names them
`s_<frame>.jpg`). `--plan` overrides the default per-category plan with a
JSON list of {"frame": int, "check": str, "crop": [x0,y0,x1,y1]} entries
(crop fractions of the frame; default CENTER for prop checks, FULL for
text/wall checks).

Exit codes: 0 = all proof checks PASS; 1 = any FAIL (incl. missing still);
2 = usage / IO error.

CALIBRATION (2026-12-10, stills `out/qa/rombongan-gelap-subuh-v2/stills/`,
1080x1920, centre crop = x 0.25-0.75 / y 0.30-0.70 unless noted):
  frame  edge%   lapVar  grain  blob%  blobLum/mean  wallFlat%
    22    2.22   170.0   5.08   0.52   202/95        0.00   S1 replay/label
   718    4.63    74.3   4.18   0.00     -/62        0.96   S11 sandal
   918    4.09   169.2   5.53  30.75   210/123       0.00   S15 tasbih
  1121    3.49   386.0   6.70  21.66   214/97        7.71   S19 lentera
  1398    5.15   100.1   4.67   0.00     -/61        0.22   S23 sandal
  1452    4.94    58.3   3.71   0.01     -/58        0.79   S24 sandal
  1572    5.20   488.5   8.55   3.63   214/65        0.31   S26 refutation
  2032    3.69   196.3   4.96  13.61   213/154      13.12   S32 dalil (board)
  2193    5.60   325.7   5.93   2.56   216/47        0.51   S34 transition
  2267    9.37    43.0   6.06  10.75   212/109       8.38   S35 burst
  2423    7.14    60.4   2.65   0.03     -/73        1.92   S37 fajar
  (s_2579.jpg missing locally — S38 CTA frame was rendered as f2485 in
  the 80-frame batch; the proof-stills stage renders f2579 fresh.)
Synthetic separation (self-test): flat grey -> edge 0.00 / lapVar 0.0 /
grain 0.00; sharp stripes -> edge 94.7 / lapVar 6503 / grain 34.2;
heavily blurred stripes -> edge 1.69 / lapVar 2.9 / grain 5.34;
bright blob on dark -> area 4.32% / ratio 5.75x.
Thresholds sit between the shipped-good range and the flat/blurred
synthetics: TEXT_EDGES >= 1.8 (v2 min 2.22, blurred 1.69, flat 0.00);
FOCUS lapVar >= 25 (v2 min 43.0, blurred 2.9, flat 0.0); GRAIN >= 2.0
(v2 min 2.65, flat 0.00); BLOB >= 2% area AND >= 1.5x background
(spec §5.2 verbatim; S35 burst reads 10.75% / 2.21x blob-vs-background); WALL_FLAT <= 25%
(spec §5.2 verbatim; v2 max 13.12%, R1 bare wall ~40%).
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image

# Thresholds — calibrated once from v2 stills, see CALIBRATION above.
TEXT_EDGES_MIN = 1.8        # % of pixels with Sobel magnitude > 12
FOCUS_LAPVAR_MIN = 25.0     # Laplacian variance on the subject crop
GRAIN_STD_MIN = 2.0         # mean std-dev inside 8x8 blocks
BLOB_AREA_MIN_PCT = 2.0     # % of crop brighter than 200
BLOB_LUM_RATIO_MIN = 1.5    # blob luminance / background luminance
WALL_FLAT_MAX_PCT = 25.0    # % of frame that is flat low-sat low-edge

CENTER_CROP = (0.25, 0.30, 0.75, 0.70)
FULL_CROP = (0.0, 0.0, 1.0, 1.0)


def luma(arr: np.ndarray) -> np.ndarray:
    return 0.2126 * arr[:, :, 0] + 0.7152 * arr[:, :, 1] + 0.0722 * arr[:, :, 2]


def sobel_mag(gray: np.ndarray) -> np.ndarray:
    gx = np.abs(gray[:, 2:] - gray[:, :-2])
    gy = np.abs(gray[2:, :] - gray[:-2, :])
    return np.sqrt(np.pad(gx, ((0, 0), (1, 1))) ** 2 + np.pad(gy, ((1, 1), (0, 0))) ** 2)


def edge_density(gray: np.ndarray, thresh: float = 12.0) -> float:
    """% of pixels whose Sobel magnitude exceeds thresh."""
    return float(np.mean(sobel_mag(gray) > thresh) * 100.0)


def laplacian_variance(gray: np.ndarray) -> float:
    lap = np.abs(
        -4.0 * gray[1:-1, 1:-1]
        + gray[:-2, 1:-1]
        + gray[2:, 1:-1]
        + gray[1:-1, :-2]
        + gray[1:-1, 2:]
    )
    return float(np.var(lap))


def grain_std(gray: np.ndarray, block: int = 8) -> float:
    """Mean per-block std-dev over a block grid — ~0 on a flat surface."""
    h, w = gray.shape
    gy, gx = h // block, w // block
    if gy == 0 or gx == 0:
        return 0.0
    cropped = gray[: gy * block, : gx * block].reshape(gy, block, gx, block)
    return float(np.mean(np.std(cropped, axis=(1, 3))))


def bright_blob(arr: np.ndarray, gray: np.ndarray, thresh: float = 200.0):
    """(bright area %, blob mean luminance, background mean luminance)."""
    mask = gray > thresh
    area_pct = float(np.mean(mask) * 100.0)
    blob_lum = float(np.mean(gray[mask])) if mask.any() else 0.0
    bg_lum = float(np.mean(gray[~mask])) if (~mask).any() else 0.0
    return area_pct, blob_lum, bg_lum


def wall_flat_pct(arr: np.ndarray, gray: np.ndarray) -> float:
    """% of frame that is flat cream: low saturation AND low edge."""
    cmax = np.max(arr, axis=2) / 255.0
    cmin = np.min(arr, axis=2) / 255.0
    sat = np.where(cmax > 1e-4, (cmax - cmin) / np.maximum(cmax, 1e-4), 0.0)
    flat = (sat < 0.18) & (sobel_mag(gray) < 8.0)
    return float(np.mean(flat) * 100.0)


def crop_arr(arr: np.ndarray, box) -> np.ndarray:
    h, w = arr.shape[:2]
    x0, y0, x1, y1 = box
    return arr[int(h * y0):int(h * y1), int(w * x0):int(w * x1)]


CHECKS = ("PROOF_TEXT_EDGES", "PROOF_BRIGHT_BLOB", "PROOF_GRAIN", "PROOF_WALL_FLAT", "PROOF_FOCUS")


def run_check(check: str, arr: np.ndarray) -> dict:
    """Run one check on an already-cropped RGB float32 array."""
    gray = luma(arr)
    if check == "PROOF_TEXT_EDGES":
        v = edge_density(gray)
        return {"check": check, "value": round(v, 2), "unit": "edge%",
                "passed": v >= TEXT_EDGES_MIN,
                "detail": f"edge density {v:.2f}% (min {TEXT_EDGES_MIN}%)"}
    if check == "PROOF_BRIGHT_BLOB":
        area, blob_lum, bg_lum = bright_blob(arr, gray)
        ratio = blob_lum / bg_lum if bg_lum > 0 else 0.0
        ok = area >= BLOB_AREA_MIN_PCT and ratio >= BLOB_LUM_RATIO_MIN
        return {"check": check, "value": round(area, 2), "unit": "blob%",
                "blob_lum": round(blob_lum, 1), "bg_lum": round(bg_lum, 1),
                "ratio": round(ratio, 2),
                "passed": ok,
                "detail": f"bright blob {area:.2f}% of crop (min {BLOB_AREA_MIN_PCT}%), "
                          f"lum {blob_lum:.0f} vs bg {bg_lum:.0f} = {ratio:.2f}x (min {BLOB_LUM_RATIO_MIN}x)"}
    if check == "PROOF_GRAIN":
        v = grain_std(gray)
        return {"check": check, "value": round(v, 2), "unit": "8x8 std",
                "passed": v >= GRAIN_STD_MIN,
                "detail": f"local texture std {v:.2f} (min {GRAIN_STD_MIN})"}
    if check == "PROOF_WALL_FLAT":
        v = wall_flat_pct(arr, gray)
        return {"check": check, "value": round(v, 2), "unit": "flat%",
                "passed": v <= WALL_FLAT_MAX_PCT,
                "detail": f"flat low-sat low-edge {v:.2f}% of frame (max {WALL_FLAT_MAX_PCT}%)"}
    if check == "PROOF_FOCUS":
        v = laplacian_variance(gray)
        return {"check": check, "value": round(v, 1), "unit": "lapVar",
                "passed": v >= FOCUS_LAPVAR_MIN,
                "detail": f"Laplacian variance {v:.1f} (min {FOCUS_LAPVAR_MIN})"}
    raise ValueError(f"unknown check {check!r} (known: {', '.join(CHECKS)})")


def default_plan(proof_set: dict) -> list:
    """Per-frame check plan from proof-set categories/subjects (spec §5.2).

    Every frame gets PROOF_WALL_FLAT (bare wall must never dominate).
    Cutaway/replay/cta-freeze get PROOF_TEXT_EDGES (text must read).
    Clue frames get PROOF_GRAIN + PROOF_FOCUS (prop texture + sharpness).
    Sparkler frames get PROOF_BRIGHT_BLOB (burst must be visible).
    Other risky-transition / refutation frames get PROOF_FOCUS.
    """
    plan = []
    for f in proof_set.get("frames", []):
        frame = f["frame"]
        cat = f.get("category", "")
        subj = f.get("subject", "") or ""
        plan.append({"frame": frame, "shot": f.get("shotId"), "check": "PROOF_WALL_FLAT", "crop": list(FULL_CROP)})
        if cat in ("cutaway", "replay", "cta-freeze"):
            plan.append({"frame": frame, "shot": f.get("shotId"), "check": "PROOF_TEXT_EDGES", "crop": list(FULL_CROP)})
        if cat == "clue":
            plan.append({"frame": frame, "shot": f.get("shotId"), "check": "PROOF_GRAIN", "crop": list(CENTER_CROP)})
            plan.append({"frame": frame, "shot": f.get("shotId"), "check": "PROOF_FOCUS", "crop": list(CENTER_CROP)})
        if cat == "risky-transition" and "kembang_api" in subj:
            plan.append({"frame": frame, "shot": f.get("shotId"), "check": "PROOF_BRIGHT_BLOB", "crop": list(CENTER_CROP)})
        elif cat in ("risky-transition", "refutation"):
            plan.append({"frame": frame, "shot": f.get("shotId"), "check": "PROOF_FOCUS", "crop": list(CENTER_CROP)})
    return plan


def find_still(stills_dir: str, frame: int) -> str | None:
    for name in (f"s_{frame}.jpg", f"{frame}.jpg", f"s_{frame}.png", f"{frame}.png"):
        p = os.path.join(stills_dir, name)
        if os.path.isfile(p):
            return p
    return None


def check_proof_set(stills_dir: str, proof_set: dict, plan: list | None = None) -> dict:
    plan = plan if plan is not None else default_plan(proof_set)
    rows = []
    failures = []
    for spec in plan:
        frame = spec["frame"]
        check = spec["check"]
        path = find_still(stills_dir, frame)
        if path is None:
            row = {"frame": frame, "shot": spec.get("shot"), "check": check,
                   "passed": False,
                   "detail": f"[PROOF_STILL_MISSING] no still for f{frame} in {stills_dir}"}
            rows.append(row)
            failures.append(f"f{frame} {check}: still missing")
            continue
        arr = np.asarray(Image.open(path).convert("RGB"), dtype=np.float32)
        cropped = crop_arr(arr, spec.get("crop") or list(FULL_CROP))
        row = run_check(check, cropped)
        row.update({"frame": frame, "shot": spec.get("shot"), "file": os.path.basename(path)})
        rows.append(row)
        if not row["passed"]:
            failures.append(f"f{frame} S{spec.get('shot')} {check}: {row['detail']}")
    return {"rows": rows, "failures": failures,
            "passed": len(rows) - len(failures), "total": len(rows)}


def self_test() -> int:
    fails = []

    def check(name, cond):
        print(f"{'ok' if cond else 'FAIL'} - {name}")
        if not cond:
            fails.append(name)

    rng = np.random.default_rng(7)

    def blur(g, k=5):
        def b1(x):
            p = np.pad(x, ((0, 0), (k // 2, k // 2)), mode="edge")
            c = np.cumsum(p, axis=1)
            c = np.concatenate([np.zeros((x.shape[0], 1)), c], axis=1)
            return (c[:, k:] - c[:, :-k]) / k
        def b2(x):
            p = np.pad(x, ((k // 2, k // 2), (0, 0)), mode="edge")
            c = np.cumsum(p, axis=0)
            c = np.concatenate([np.zeros((1, x.shape[1])), c], axis=0)
            return (c[k:, :] - c[:-k, :]) / k
        return b2(b1(b2(b1(g))))

    def rgb(gray):
        return np.stack([gray, gray, gray], axis=2)

    sharp = rng.normal(128, 30, (480, 270)).astype(np.float32)
    sharp[:, ::12] = 200.0  # vertical stripes = glyph-like edges
    flat = np.full((480, 270), 128.0, dtype=np.float32)
    blurred = blur(sharp)
    bg = np.full((480, 270), 40.0, dtype=np.float32)
    blob = bg.copy()
    blob[200:280, 100:170] = 230.0

    check("TEXT_EDGES sharp stripes PASS", run_check("PROOF_TEXT_EDGES", rgb(sharp))["passed"])
    check("TEXT_EDGES flat grey FAILS", not run_check("PROOF_TEXT_EDGES", rgb(flat))["passed"])
    check("TEXT_EDGES heavily blurred FAILS", not run_check("PROOF_TEXT_EDGES", rgb(blurred))["passed"])
    check("FOCUS sharp PASS", run_check("PROOF_FOCUS", rgb(sharp))["passed"])
    check("FOCUS flat FAILS", not run_check("PROOF_FOCUS", rgb(flat))["passed"])
    check("FOCUS heavily blurred FAILS", not run_check("PROOF_FOCUS", rgb(blurred))["passed"])
    check("GRAIN noisy texture PASS", run_check("PROOF_GRAIN", rgb(sharp))["passed"])
    check("GRAIN flat FAILS", not run_check("PROOF_GRAIN", rgb(flat))["passed"])
    check("BRIGHT_BLOB bright blob on dark PASS", run_check("PROOF_BRIGHT_BLOB", rgb(blob))["passed"])
    check("BRIGHT_BLOB flat dark FAILS", not run_check("PROOF_BRIGHT_BLOB", rgb(bg))["passed"])
    check("WALL_FLAT flat cream FAILS", not run_check("PROOF_WALL_FLAT", np.full((480, 270, 3), 245.0, dtype=np.float32))["passed"])
    check("WALL_FLAT noisy texture PASS", run_check("PROOF_WALL_FLAT", rgb(sharp))["passed"])

    # Default plan mapping on a synthetic proof set.
    synth = {"frames": [
        {"frame": 10, "shotId": 1, "category": "replay", "subject": "kotak"},
        {"frame": 20, "shotId": 5, "category": "clue", "subject": "tasbih_tua"},
        {"frame": 30, "shotId": 9, "category": "cutaway", "subject": "papan"},
        {"frame": 40, "shotId": 12, "category": "risky-transition", "subject": "kembang_api_kecil"},
        {"frame": 50, "shotId": 13, "category": "cta-freeze", "subject": "kotak"},
    ]}
    plan = default_plan(synth)
    by_frame = {}
    for p in plan:
        by_frame.setdefault(p["frame"], set()).add(p["check"])
    check("plan: every frame gets WALL_FLAT", all("PROOF_WALL_FLAT" in v for v in by_frame.values()))
    check("plan: clue gets GRAIN+FOCUS", by_frame[20] >= {"PROOF_GRAIN", "PROOF_FOCUS"})
    check("plan: cutaway gets TEXT_EDGES", "PROOF_TEXT_EDGES" in by_frame[30])
    check("plan: sparkler gets BRIGHT_BLOB", "PROOF_BRIGHT_BLOB" in by_frame[40])
    check("plan: cta-freeze gets TEXT_EDGES", "PROOF_TEXT_EDGES" in by_frame[50])
    try:
        run_check("PROOF_NOPE", rgb(sharp))
        check("plan: unknown check raises ValueError", False)
    except ValueError:
        check("plan: unknown check raises ValueError", True)

    if fails:
        print(f"[PROOF_PIXELS] self-test: {len(fails)} FAILURE(S)")
        return 1
    print("[PROOF_PIXELS] self-test: all checks passed")
    return 0


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description="Automatic pixel checks on the proof set (Fase C §5.2).")
    ap.add_argument("stills_dir", nargs="?", default=None)
    ap.add_argument("--proof-set", default=None, help="proof_set.json (frames + categories)")
    ap.add_argument("--plan", default=None, help="optional plan JSON overriding the default per-category plan")
    ap.add_argument("--json-out", default="", help="optional path to write the JSON report")
    ap.add_argument("--self-test", action="store_true")
    args = ap.parse_args(argv)

    if args.self_test:
        return self_test()
    if not args.stills_dir or not args.proof_set:
        ap.error("stills_dir and --proof-set are required (or --self-test)")
        return 2
    try:
        with open(args.proof_set, "r", encoding="utf-8") as fh:
            proof_set = json.load(fh)
    except (OSError, json.JSONDecodeError) as e:
        print(f"[PROOF_PIXELS] ERROR — cannot read proof set {args.proof_set}: {e}", file=sys.stderr)
        return 2
    plan = None
    if args.plan:
        try:
            with open(args.plan, "r", encoding="utf-8") as fh:
                plan = json.load(fh)
        except (OSError, json.JSONDecodeError) as e:
            print(f"[PROOF_PIXELS] ERROR — cannot read plan {args.plan}: {e}", file=sys.stderr)
            return 2
    if not os.path.isdir(args.stills_dir):
        print(f"[PROOF_PIXELS] ERROR — stills dir not found: {args.stills_dir}", file=sys.stderr)
        return 2

    report = check_proof_set(args.stills_dir, proof_set, plan)
    for r in report["rows"]:
        mark = "PASS" if r["passed"] else "FAIL"
        print(f"[{mark}] f{r['frame']} S{r.get('shot')} [{r['check']}] {r['detail']}")
    if args.json_out:
        os.makedirs(os.path.dirname(os.path.abspath(args.json_out)), exist_ok=True)
        with open(args.json_out, "w", encoding="utf-8") as fh:
            json.dump(report, fh, indent=2)
    if report["failures"]:
        print("\n[PROOF_PIXELS FAIL]:")
        for x in report["failures"]:
            print(" -", x)
        return 1
    print(f"\n[PROOF_PIXELS PASS] {report['passed']}/{report['total']} proof pixel checks passed.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

