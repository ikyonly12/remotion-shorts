#!/usr/bin/env python3
"""qa_paper_opt_quality.py — MASTER_PLAN phase R quality-first rule: a render-speed optimisation is accepted ONLY if
its frames equal the baseline configuration's frames ("jangan dipangkas sampai level jelek", user 2026-12-07).

  [PAPER_OPT_QUALITY_LOSS]  a config's frames differ from the baseline's beyond the band (config/paper_quality.json
                            opt: SSIM >= ssim_min on luma, mean CIEDE2000 <= de00_mean_max, p99 dE00 <= de00_p99_max)
  [PAPER_OPT_NO_FRAMES]     a config produced no frames (crashed / backend missing) — never "accepted"

usage:
  python scripts/qa_paper_opt_quality.py --bench out/bench/<run_id>     (layout of check_and_render --stage render-bench)
  python scripts/qa_paper_opt_quality.py --a <dir|png> --b <dir|png>    (two frame sets, same file names)
  python scripts/qa_paper_opt_quality.py --self-test
Image maths only (no rendering). Exit 1 when the baseline itself is missing or --a/--b differ.
"""
from __future__ import annotations

import argparse
from concurrent.futures import ProcessPoolExecutor
import glob
import json
import os
import sys

import cv2
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
QUALITY = os.path.join(ROOT, "config", "paper_quality.json")


def ssim(a: np.ndarray, b: np.ndarray) -> float:
    """Gaussian SSIM (Wang 2004, sigma 1.5) on luma in [0, 255]."""
    # float32 keeps GaussianBlur SSE/AVX2 vectorized (~3-4x faster than float64 on HD frames) with <1e-5 diff
    a, b = a.astype(np.float32), b.astype(np.float32)
    c1, c2 = np.float32((0.01 * 255) ** 2), np.float32((0.03 * 255) ** 2)
    g = lambda x: cv2.GaussianBlur(x, (11, 11), 1.5)  # noqa: E731
    ma, mb = g(a), g(b)
    va, vb, cov = g(a * a) - ma * ma, g(b * b) - mb * mb, g(a * b) - ma * mb
    m = ((2 * ma * mb + c1) * (2 * cov + c2)) / ((ma * ma + mb * mb + c1) * (va + vb + c2))
    return float(m.mean(dtype=np.float64))


def _de2000_core(lab1: np.ndarray, lab2: np.ndarray) -> np.ndarray:
    """Exact CIEDE2000 kernel (Sharma 2005) without pow(7) or radians/degrees overhead."""
    dtype = lab1.dtype if np.issubdtype(lab1.dtype, np.floating) else np.float64
    f25_7 = dtype.type(25.0 ** 7)
    deg2rad = dtype.type(np.pi / 180.0)
    rad2deg = dtype.type(180.0 / np.pi)
    L1, a1, b1 = lab1[..., 0], lab1[..., 1], lab1[..., 2]
    L2, a2, b2 = lab2[..., 0], lab2[..., 1], lab2[..., 2]
    C1, C2 = np.sqrt(a1 * a1 + b1 * b1), np.sqrt(a2 * a2 + b2 * b2)
    Cm = (C1 + C2) * dtype.type(0.5)
    Cm2 = Cm * Cm
    Cm7 = Cm2 * Cm2 * Cm2 * Cm
    G = dtype.type(0.5) * (dtype.type(1.0) - np.sqrt(Cm7 / (Cm7 + f25_7)))
    a1p, a2p = (dtype.type(1.0) + G) * a1, (dtype.type(1.0) + G) * a2
    C1p, C2p = np.sqrt(a1p * a1p + b1 * b1), np.sqrt(a2p * a2p + b2 * b2)
    h1p = (np.arctan2(b1, a1p) * rad2deg) % dtype.type(360.0)
    h2p = (np.arctan2(b2, a2p) * rad2deg) % dtype.type(360.0)
    dLp, dCp = L2 - L1, C2p - C1p
    dh = h2p - h1p
    cprod = C1p * C2p
    zero = dtype.type(0.0)
    dh = np.where(cprod == zero, zero, np.where(dh > dtype.type(180.0), dh - dtype.type(360.0), np.where(dh < dtype.type(-180.0), dh + dtype.type(360.0), dh)))
    dHp = dtype.type(2.0) * np.sqrt(cprod) * np.sin(dh * (dtype.type(0.5) * deg2rad))
    Lpm, Cpm = (L1 + L2) * dtype.type(0.5), (C1p + C2p) * dtype.type(0.5)
    hs = h1p + h2p
    hpm = np.where(cprod == zero, hs, np.where(np.abs(h1p - h2p) > dtype.type(180.0), np.where(hs < dtype.type(360.0), (hs + dtype.type(360.0)) * dtype.type(0.5), (hs - dtype.type(360.0)) * dtype.type(0.5)), hs * dtype.type(0.5)))
    T = (dtype.type(1.0) - dtype.type(0.17) * np.cos((hpm - dtype.type(30.0)) * deg2rad)
         + dtype.type(0.24) * np.cos((dtype.type(2.0) * hpm) * deg2rad)
         + dtype.type(0.32) * np.cos((dtype.type(3.0) * hpm + dtype.type(6.0)) * deg2rad)
         - dtype.type(0.20) * np.cos((dtype.type(4.0) * hpm - dtype.type(63.0)) * deg2rad))
    u = (hpm - dtype.type(275.0)) * dtype.type(0.04)
    dth = dtype.type(30.0) * np.exp(-(u * u))
    Cpm2 = Cpm * Cpm
    Cpm7 = Cpm2 * Cpm2 * Cpm2 * Cpm
    Rc = dtype.type(2.0) * np.sqrt(Cpm7 / (Cpm7 + f25_7))
    L50 = Lpm - dtype.type(50.0)
    L50_2 = L50 * L50
    Sl = dtype.type(1.0) + dtype.type(0.015) * L50_2 / np.sqrt(dtype.type(20.0) + L50_2)
    Sc, Sh = dtype.type(1.0) + dtype.type(0.045) * Cpm, dtype.type(1.0) + dtype.type(0.015) * Cpm * T
    Rt = -np.sin((dtype.type(2.0) * dth) * deg2rad) * Rc
    tC, tH = dCp / Sc, dHp / Sh
    return np.sqrt(np.maximum(zero, (dLp / Sl) ** 2 + tC * tC + tH * tH + Rt * tC * tH))


def de2000(lab1: np.ndarray, lab2: np.ndarray) -> np.ndarray:
    """CIEDE2000 per pixel (Sharma 2005), lab = float L* a* b* (L2-chunked on large 1D pixel slices)."""
    if lab1.ndim == 2 and lab1.shape[0] > 65536:
        out = np.empty(lab1.shape[0], dtype=lab1.dtype)
        for i in range(0, lab1.shape[0], 65536):
            j = min(i + 65536, lab1.shape[0])
            out[i:j] = _de2000_core(lab1[i:j], lab2[i:j])
        return out
    return _de2000_core(lab1, lab2)


def lab(img_bgr: np.ndarray, dtype=np.float64) -> np.ndarray:
    x = cv2.cvtColor(img_bgr.astype(np.float32) * np.float32(1.0 / 255.0), cv2.COLOR_BGR2LAB)   # float input -> L 0..100, a/b real
    return x if dtype == np.float32 else x.astype(dtype)


def compare(pa: str, pb: str) -> dict:
    a, b = cv2.imread(pa), cv2.imread(pb)
    if a is None or b is None or a.shape != b.shape:
        return {"ok": False, "why": f"unreadable or size mismatch {None if a is None else a.shape} vs {None if b is None else b.shape}"}
    diff_mask = np.any(a != b, axis=2)
    n_nz = int(np.count_nonzero(diff_mask))
    if n_nz == 0:
        return {"ok": True, "ssim": 1.0, "de_mean": 0.0, "de_p99": 0.0}
    total_px = a.shape[0] * a.shape[1]
    # Reshape as 1-row image (1, n_nz, 3) so OpenCV cvtColor uses SIMD vector loop across columns, not per-row overhead
    ad = lab(a[diff_mask].reshape(1, n_nz, 3), dtype=np.float32)[0]
    bd = lab(b[diff_mask].reshape(1, n_nz, 3), dtype=np.float32)[0]
    d_nz = de2000(ad, bd)
    de_mean = float(d_nz.sum(dtype=np.float64) / total_px)
    n_zero = total_px - n_nz
    pos = 0.99 * (total_px - 1)
    k0 = int(pos)
    k1 = min(k0 + 1, total_px - 1)
    frac = pos - k0
    if k1 < n_zero:
        de_p99 = 0.0
    else:
        idx0, idx1 = k0 - n_zero, k1 - n_zero
        if k1 == k0 or idx0 < 0:
            v1 = float(np.partition(d_nz, idx1)[idx1])
            de_p99 = v1 if k1 == k0 else frac * v1
        else:
            part = np.partition(d_nz, (idx0, idx1))
            de_p99 = float(part[idx0]) * (1.0 - frac) + float(part[idx1]) * frac
    return {"ok": True, "ssim": ssim(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), cv2.cvtColor(b, cv2.COLOR_BGR2GRAY)),
            "de_mean": de_mean, "de_p99": de_p99}


def _worker_init() -> None:
    cv2.setNumThreads(1)


def _compare_pair(pair: tuple[str, str]) -> dict:
    return compare(pair[0], pair[1])


def frames(d: str) -> dict[str, str]:
    return {os.path.basename(p): p for p in sorted(glob.glob(os.path.join(d, "*.png")))}


def _score_metrics(ms: list[dict], band: dict) -> tuple[list[dict], dict]:
    bad = [m for m in ms if not m["ok"]]
    if bad:
        return [{"code": "PAPER_OPT_QUALITY_LOSS", "why": bad[0]["why"]}], {}
    s = {"frames": len(ms), "ssim_min": min(m["ssim"] for m in ms), "de_mean_max": max(m["de_mean"] for m in ms),
         "de_p99_max": max(m["de_p99"] for m in ms)}
    iss = []
    if s["ssim_min"] < band["ssim_min"]:
        iss.append({"code": "PAPER_OPT_QUALITY_LOSS", "why": f"SSIM {s['ssim_min']:.4f} < {band['ssim_min']}"})
    if s["de_mean_max"] > band["de00_mean_max"]:
        iss.append({"code": "PAPER_OPT_QUALITY_LOSS", "why": f"mean dE00 {s['de_mean_max']:.2f} > {band['de00_mean_max']}"})
    if s["de_p99_max"] > band["de00_p99_max"]:
        iss.append({"code": "PAPER_OPT_QUALITY_LOSS", "why": f"p99 dE00 {s['de_p99_max']:.2f} > {band['de00_p99_max']} (local damage: lost detail / shadow / particles)"})
    return iss, s


def judge_sets(base: dict[str, str], cand: dict[str, str], band: dict) -> tuple[list[dict], dict]:
    """Per frame metrics of cand vs base (common names); issues when the WORST frame breaks the band."""
    common = sorted(set(base) & set(cand))
    if not common:
        return [{"code": "PAPER_OPT_NO_FRAMES", "why": "no frame in common with the baseline"}], {}
    pairs = [(base[n], cand[n]) for n in common]
    workers = min(len(pairs), os.cpu_count() or 4, 8)
    if workers > 2 and os.path.getsize(pairs[0][0]) > 200_000:
        with ProcessPoolExecutor(max_workers=workers, initializer=_worker_init) as pool:
            ms = list(pool.map(_compare_pair, pairs))
    else:
        ms = [compare(pa, pb) for pa, pb in pairs]
    return _score_metrics(ms, band)


def bench(out_dir: str, band: dict) -> int:
    summ = json.load(open(os.path.join(out_dir, "bench_summary.json"), encoding="utf-8"))
    base_id = summ["grid"]["baseline"]
    # speed is measured against the production baseline; QUALITY against a deterministic reference (one tab): run
    # 47725841872 showed the 2-tab baseline itself drifting on MauUdukGak (p99 dE00 59 vs one tab), which made every
    # config "LOSS" against a wrong picture. The grid file wins over the summary copy (an old bench re-judged).
    grid_now = json.load(open("config/render_bench.json", encoding="utf-8")) if os.path.exists("config/render_bench.json") else {}
    ref_id = grid_now.get("quality_ref") or summ["grid"].get("quality_ref") or base_id
    res = summ["results"]
    verdicts, rc = {}, 0
    jobs: list[tuple[str, str, dict[str, str], dict[str, str], str]] = []
    if ref_id != base_id:
        for v in summ["variants"]:
            cid, comp = v["label"].split("__", 1)
            if cid != base_id or not res.get(v["label"], {}).get("ok") or not res.get(f"{ref_id}__{comp}", {}).get("ok"):
                continue
            f_ref = frames(os.path.join(out_dir, f"bench-{ref_id}__{comp}"))
            f_cand = frames(os.path.join(out_dir, f"bench-{v['label']}"))
            jobs.append(("drift", v["label"], f_ref, f_cand, comp))
    cand_meta: list[tuple[str, str, float]] = []
    for v in summ["variants"]:
        cid, comp = v["label"].split("__", 1)
        if cid in (base_id, ref_id):
            continue
        base_label, ref_label = f"{base_id}__{comp}", f"{ref_id}__{comp}"
        rb, rr, rc_ = res.get(base_label, {}), res.get(ref_label, {}), res.get(v["label"], {})
        if not rb.get("ok") or not rr.get("ok"):
            print(f"[PAPER_OPT_NO_FRAMES] baseline {base_label} / reference {ref_label} has no frames — nothing can be judged")
            rc = 1
            continue
        if not rc_.get("ok"):
            print(f"[PAPER_OPT_NO_FRAMES] {v['label']}: {str(rc_.get('error', 'no artifact'))[:120]}")
            verdicts[v["label"]] = {"accepted": False, "why": "no frames"}
            continue
        f_ref = frames(os.path.join(out_dir, f"bench-{ref_label}"))
        f_cand = frames(os.path.join(out_dir, f"bench-{v['label']}"))
        speed = rb["s_per_frame"] / rc_["s_per_frame"]
        jobs.append(("cand", v["label"], f_ref, f_cand, comp))
        cand_meta.append((v["label"], comp, speed))
    speed_by_label = {lbl: spd for lbl, _, spd in cand_meta}

    # Fan out all image-pair comparisons across one process pool to avoid repeated Windows spawn overhead.
    flat_pairs: list[tuple[str, str]] = []
    job_slices: list[tuple[str, str, str, int, int, bool]] = []
    for kind, lbl, f_ref, f_cand, comp in jobs:
        common = sorted(set(f_ref) & set(f_cand))
        start = len(flat_pairs)
        for n in common:
            flat_pairs.append((f_ref[n], f_cand[n]))
        job_slices.append((kind, lbl, comp, start, len(common), bool(common)))
    all_ms: list[dict] = []
    if flat_pairs:
        for k in ("OMP_NUM_THREADS", "MKL_NUM_THREADS", "OPENBLAS_NUM_THREADS", "NUMEXPR_NUM_THREADS"):
            os.environ.setdefault(k, "1")
        workers = min(len(flat_pairs), os.cpu_count() or 4, 6)
        with ProcessPoolExecutor(max_workers=workers, initializer=_worker_init) as pool:
            all_ms = list(pool.map(_compare_pair, flat_pairs, chunksize=max(2, len(flat_pairs) // (workers * 3))))

    for kind, lbl, comp, start, count, has_common in job_slices:
        if not has_common:
            iss, s = [{"code": "PAPER_OPT_NO_FRAMES", "why": "no frame in common with the baseline"}], {}
        else:
            iss, s = _score_metrics(all_ms[start:start + count], band)
        if kind == "drift":
            if iss:
                print(f"  [PAPER_OPT_BASELINE_DRIFT] production {lbl} differs from the one-tab reference (ssim {s['ssim_min']:.4f}, "
                      f"p99 dE00 {s['de_p99_max']:.2f}) — the CURRENT render setup is not deterministic on {comp}; FIX: adopt an EQUAL config")
        else:
            speed = speed_by_label[lbl]
            ok = not iss
            verdicts[lbl] = {"accepted": ok and speed > 1.0, "speedup": round(speed, 3), **{k: round(x, 4) for k, x in s.items()},
                             "issues": iss}
            tag = "EQUAL" if ok else "LOSS"
            print(f"  {lbl:<34} {speed:5.2f}x  {tag:5} " + (f"ssim {s['ssim_min']:.4f} dE {s['de_mean_max']:.2f} p99 {s['de_p99_max']:.2f}" if s else "")
                  + "".join(f"\n    [{i['code']}] {i['why']} — FIX: reject this config (quality first) or fix what it drops" for i in iss))
    json.dump(verdicts, open(os.path.join(out_dir, "opt_quality.json"), "w", encoding="utf-8"), indent=1)
    acc = sorted(((x["speedup"], k) for k, x in verdicts.items() if x["accepted"]), reverse=True)
    print(f"[PAPER_OPT_QUALITY] accepted (faster + equal): {', '.join(f'{k} {s:.2f}x' for s, k in acc) or 'none'}")
    return rc


def self_test(band: dict) -> int:
    import tempfile
    rng = np.random.default_rng(3)
    tmp = tempfile.mkdtemp(prefix="opt_q_")
    base = (rng.random((240, 160, 3)) * 255).astype(np.uint8)
    base = cv2.GaussianBlur(base, (0, 0), 2)
    base[60:120, 40:120] = (30, 140, 220)

    def put(name: str, imgs: list[np.ndarray]) -> dict[str, str]:
        d = os.path.join(tmp, name)
        os.makedirs(d, exist_ok=True)
        for i, im in enumerate(imgs):
            cv2.imwrite(os.path.join(d, f"element-{i}.png"), im)
        return frames(d)

    B = put("base", [base, base])
    noise = np.clip(base.astype(int) + rng.integers(-1, 2, base.shape), 0, 255).astype(np.uint8)
    blur = cv2.GaussianBlur(base, (0, 0), 2.5)
    tint = np.clip(base.astype(int) + np.array([0, 0, 18]), 0, 255).astype(np.uint8)
    hole = base.copy()
    hole[100:116, 20:60] = 245   # a lost shadow / particle patch: small area, big local error
    cases = [
        ("identical frames equal", put("same", [base, base]), False),
        ("+-1 LSB noise equal", put("noise", [noise, noise]), False),
        ("blur (lost detail) -> loss", put("blur", [base, blur]), True),
        ("colour tint -> loss", put("tint", [tint, tint]), True),
        ("small lost patch -> loss (p99)", put("hole", [base, hole]), True),
        ("no common frame -> no frames", put("none_x", []), True),
    ]
    a = np.full((8, 8, 3), (40, 120, 200), np.uint8)
    de0 = float(de2000(lab(a), lab(a)).mean())
    # CIEDE2000 reference pair (Sharma 2005, table 1 row 1): L 50, a 2.6772, b -79.7751 vs L 50, a 0, b -82.7485 -> 2.0425
    ref = float(de2000(np.array([[[50, 2.6772, -79.7751]]]), np.array([[[50, 0.0, -82.7485]]]))[0, 0])
    bad = 0
    for name, cand, want in cases:
        iss, _ = judge_sets(B, cand, band)
        got = bool(iss)
        bad += got != want
        print(f"{'ok  ' if got == want else 'FAIL'} {name:<34} want {'issue' if want else 'clean'} got {[i['code'] for i in iss] or 'clean'}")
    for name, ok in (("dE00 of a colour with itself = 0", de0 < 1e-9), (f"dE00 Sharma pair 1 = 2.0425 (got {ref:.4f})", abs(ref - 2.0425) < 1e-3)):
        bad += not ok
        print(f"{'ok  ' if ok else 'FAIL'} {name}")
    print(f"[PAPER_OPT_QUALITY SELF-TEST {'FAIL' if bad else 'PASS'}] {len(cases) + 2} cases")
    return 1 if bad else 0


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--bench")
    ap.add_argument("--a")
    ap.add_argument("--b")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    band = json.load(open(QUALITY, encoding="utf-8"))["opt"]
    if a.self_test:
        return self_test(band)
    if a.bench:
        return bench(a.bench, band)
    if a.a and a.b:
        fa = frames(a.a) if os.path.isdir(a.a) else {"f": a.a}
        fb = frames(a.b) if os.path.isdir(a.b) else {"f": a.b}
        iss, s = judge_sets(fa, fb, band)
        print(json.dumps(s, indent=1))
        for i in iss:
            print(f"[{i['code']}] {i['why']}")
        return 1 if iss else 0
    ap.error("give --bench, --a/--b or --self-test")
    return 2


if __name__ == "__main__":
    sys.exit(main())
