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
    a, b = a.astype(np.float64), b.astype(np.float64)
    c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    g = lambda x: cv2.GaussianBlur(x, (11, 11), 1.5)  # noqa: E731
    ma, mb = g(a), g(b)
    va, vb, cov = g(a * a) - ma * ma, g(b * b) - mb * mb, g(a * b) - ma * mb
    m = ((2 * ma * mb + c1) * (2 * cov + c2)) / ((ma * ma + mb * mb + c1) * (va + vb + c2))
    return float(m.mean())


def de2000(lab1: np.ndarray, lab2: np.ndarray) -> np.ndarray:
    """CIEDE2000 per pixel (Sharma 2005), lab = float L* a* b*."""
    L1, a1, b1 = lab1[..., 0], lab1[..., 1], lab1[..., 2]
    L2, a2, b2 = lab2[..., 0], lab2[..., 1], lab2[..., 2]
    C1, C2 = np.hypot(a1, b1), np.hypot(a2, b2)
    Cm = (C1 + C2) / 2
    G = 0.5 * (1 - np.sqrt(Cm ** 7 / (Cm ** 7 + 25.0 ** 7)))
    a1p, a2p = (1 + G) * a1, (1 + G) * a2
    C1p, C2p = np.hypot(a1p, b1), np.hypot(a2p, b2)
    h1p = np.degrees(np.arctan2(b1, a1p)) % 360
    h2p = np.degrees(np.arctan2(b2, a2p)) % 360
    dLp, dCp = L2 - L1, C2p - C1p
    dh = h2p - h1p
    dh = np.where(C1p * C2p == 0, 0, np.where(dh > 180, dh - 360, np.where(dh < -180, dh + 360, dh)))
    dHp = 2 * np.sqrt(C1p * C2p) * np.sin(np.radians(dh / 2))
    Lpm, Cpm = (L1 + L2) / 2, (C1p + C2p) / 2
    hs = h1p + h2p
    hpm = np.where(C1p * C2p == 0, hs, np.where(np.abs(h1p - h2p) > 180, np.where(hs < 360, (hs + 360) / 2, (hs - 360) / 2), hs / 2))
    T = 1 - 0.17 * np.cos(np.radians(hpm - 30)) + 0.24 * np.cos(np.radians(2 * hpm)) + 0.32 * np.cos(np.radians(3 * hpm + 6)) - 0.20 * np.cos(np.radians(4 * hpm - 63))
    dth = 30 * np.exp(-(((hpm - 275) / 25) ** 2))
    Rc = 2 * np.sqrt(Cpm ** 7 / (Cpm ** 7 + 25.0 ** 7))
    Sl = 1 + 0.015 * (Lpm - 50) ** 2 / np.sqrt(20 + (Lpm - 50) ** 2)
    Sc, Sh = 1 + 0.045 * Cpm, 1 + 0.015 * Cpm * T
    Rt = -np.sin(np.radians(2 * dth)) * Rc
    return np.sqrt((dLp / Sl) ** 2 + (dCp / Sc) ** 2 + (dHp / Sh) ** 2 + Rt * (dCp / Sc) * (dHp / Sh))


def lab(img_bgr: np.ndarray) -> np.ndarray:
    x = cv2.cvtColor(img_bgr.astype(np.float32) / 255.0, cv2.COLOR_BGR2LAB)   # float input -> L 0..100, a/b real
    return x.astype(np.float64)


def compare(pa: str, pb: str) -> dict:
    a, b = cv2.imread(pa), cv2.imread(pb)
    if a is None or b is None or a.shape != b.shape:
        return {"ok": False, "why": f"unreadable or size mismatch {None if a is None else a.shape} vs {None if b is None else b.shape}"}
    d = de2000(lab(a), lab(b))
    return {"ok": True, "ssim": ssim(cv2.cvtColor(a, cv2.COLOR_BGR2GRAY), cv2.cvtColor(b, cv2.COLOR_BGR2GRAY)),
            "de_mean": float(d.mean()), "de_p99": float(np.percentile(d, 99))}


def frames(d: str) -> dict[str, str]:
    return {os.path.basename(p): p for p in sorted(glob.glob(os.path.join(d, "*.png")))}


def judge_sets(base: dict[str, str], cand: dict[str, str], band: dict) -> tuple[list[dict], dict]:
    """Per frame metrics of cand vs base (common names); issues when the WORST frame breaks the band."""
    common = sorted(set(base) & set(cand))
    if not common:
        return [{"code": "PAPER_OPT_NO_FRAMES", "why": "no frame in common with the baseline"}], {}
    ms = [compare(base[n], cand[n]) for n in common]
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
    if ref_id != base_id:
        for v in summ["variants"]:
            cid, comp = v["label"].split("__", 1)
            if cid != base_id or not res.get(v["label"], {}).get("ok") or not res.get(f"{ref_id}__{comp}", {}).get("ok"):
                continue
            iss, s = judge_sets(frames(os.path.join(out_dir, f"bench-{ref_id}__{comp}")), frames(os.path.join(out_dir, f"bench-{v['label']}")), band)
            if iss:
                print(f"  [PAPER_OPT_BASELINE_DRIFT] production {v['label']} differs from the one-tab reference (ssim {s['ssim_min']:.4f}, "
                      f"p99 dE00 {s['de_p99_max']:.2f}) — the CURRENT render setup is not deterministic on {comp}; FIX: adopt an EQUAL config")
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
        iss, s = judge_sets(frames(os.path.join(out_dir, f"bench-{ref_label}")), frames(os.path.join(out_dir, f"bench-{v['label']}")), band)
        speed = rb["s_per_frame"] / rc_["s_per_frame"]
        ok = not iss
        verdicts[v["label"]] = {"accepted": ok and speed > 1.0, "speedup": round(speed, 3), **{k: round(x, 4) for k, x in s.items()},
                                "issues": iss}
        tag = "EQUAL" if ok else "LOSS"
        print(f"  {v['label']:<34} {speed:5.2f}x  {tag:5} " + (f"ssim {s['ssim_min']:.4f} dE {s['de_mean_max']:.2f} p99 {s['de_p99_max']:.2f}" if s else "")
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
