#!/usr/bin/env python3
"""qa_paper_encode.py — does the delivered encode keep the paper look? (MASTER_PLAN phase 9, finding J6)

Paper world frames are dense: printed motifs, paper fibre and film grain on every card. The delivery encode caps the
bitrate (H.264 maxrate ~7 Mbps), and dense texture + grain is exactly what such a cap breaks into 8x8 blocks or smears
flat. This gate re-encodes OUR OWN frames through the SAME two generations the render workflow uses and measures what
the encode did to them, frame by frame, against the frames before the encode:

  generation 1   the shard render's crf (.github/workflows/render-sharded.yml input "crf" default)
  generation 2   the final mux line of the same workflow (libx264 ... -maxrate ... -bufsize ... -pix_fmt yuv420p)

  [PAPER_ENCODE_BLOCKY]   8x8 block edges grow: luma steps on the block grid vs off it, encoded / source, above
                          encode.block_gain_max (the eye sees a grid when the grid's steps outgrow the texture's own)
  [PAPER_ENCODE_SMEAR]    fine detail (Laplacian variance: fibre, grain, print lines) kept below encode.detail_keep_min
  [PAPER_ENCODE_SSIM]     structural similarity of the worst frame below encode.ssim_min
  [PAPER_ENCODE_OVERSIZE] the file is above encode.max_mb_per_min (the workflow's "<= 55 MB" delivery target); clips
                          of encode.size_min_s or longer only (a short probe is all keyframe)

Bands: config/paper_quality.json "encode". Input: a rendered clip (the frames the stitch encodes, e.g. video-only.mp4
or a lossless probe clip) or a folder of PNG stills in frame order. Nothing is rendered here; ffmpeg only encodes.

  python scripts/qa_paper_encode.py <clip.mp4 | frames_dir> [--fps 30] [--json report.json]
  python scripts/qa_paper_encode.py --self-test     synthetic paper frames: a calm paper card passes, a texture whose
                                                    grain is new noise every frame at full strength must be caught
"""
import argparse
import glob
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

import cv2
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
WORKFLOW = os.path.join(ROOT, ".github", "workflows", "render-sharded.yml")
QUALITY = os.path.join(ROOT, "config", "paper_quality.json")


def bands() -> dict:
    with open(QUALITY, encoding="utf-8") as f:
        return json.load(f)["encode"]


def workflow_encode() -> tuple[str, list[str]]:
    """(shard crf, final video args) read from the render workflow, so the test follows any change to it."""
    src = open(WORKFLOW, encoding="utf-8").read()
    m = re.search(r"crf:\s*\n(?:\s+\w+:.*\n)*?\s+default:\s*\"?(\d+)\"?", src)
    crf = m.group(1) if m else None
    v = re.search(r"(-c:v libx264[^\\\n]*?-pix_fmt yuv420p)", src)
    if not crf or not v:
        raise SystemExit("[PAPER_ENCODE_WORKFLOW] could not read the shard crf / final libx264 line from render-sharded.yml — FIX: keep the crf input and the final '-c:v libx264 ... -pix_fmt yuv420p' line, or update workflow_encode()")
    return crf, v.group(1).split()


def run(cmd: list[str]) -> None:
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        raise SystemExit(f"[PAPER_ENCODE_FFMPEG] {' '.join(cmd[:6])}... failed: {r.stderr.strip().splitlines()[-1] if r.stderr.strip() else r.returncode}")


def read_frames(path: str) -> list[np.ndarray]:
    """luma frames (float32) of a clip or a folder of stills"""
    out = []
    if os.path.isdir(path):
        for f in sorted(glob.glob(os.path.join(path, "*.png")) + glob.glob(os.path.join(path, "*.jpg"))):
            im = cv2.imread(f, cv2.IMREAD_COLOR)
            if im is not None:
                out.append(cv2.cvtColor(im, cv2.COLOR_BGR2YUV)[:, :, 0].astype(np.float32))
        return out
    cap = cv2.VideoCapture(path)
    while True:
        ok, im = cap.read()
        if not ok:
            break
        out.append(cv2.cvtColor(im, cv2.COLOR_BGR2YUV)[:, :, 0].astype(np.float32))
    cap.release()
    return out


def encode_twice(src: str, fps: int, tmp: str) -> tuple[str, float]:
    crf, final = workflow_encode()
    inp = ["-framerate", str(fps), "-pattern_type", "glob", "-i", os.path.join(src, "*.png")] if os.path.isdir(src) else ["-i", src]
    g1, g2 = os.path.join(tmp, "gen1.mp4"), os.path.join(tmp, "gen2.mp4")
    run(["ffmpeg", "-v", "error", "-y", *inp, "-c:v", "libx264", "-crf", crf, "-pix_fmt", "yuv420p", g1])
    run(["ffmpeg", "-v", "error", "-y", "-i", g1, *final, "-movflags", "+faststart", g2])
    return g2, os.path.getsize(g2) / 1e6


def block_steps(y: np.ndarray) -> float:
    """mean luma step ON the 8x8 grid over the mean step OFF it (both axes); 1 = no grid"""
    dx = np.abs(np.diff(y, axis=1))
    dy = np.abs(np.diff(y, axis=0))
    cx = np.arange(dx.shape[1]) % 8 == 7
    cy = np.arange(dy.shape[0]) % 8 == 7
    on = (dx[:, cx].mean() + dy[cy, :].mean()) / 2
    off = (dx[:, ~cx].mean() + dy[~cy, :].mean()) / 2
    return float(on / max(off, 1e-6))


def ssim(a: np.ndarray, b: np.ndarray) -> float:
    c1, c2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    k = (11, 11)
    mu_a, mu_b = cv2.GaussianBlur(a, k, 1.5), cv2.GaussianBlur(b, k, 1.5)
    va = cv2.GaussianBlur(a * a, k, 1.5) - mu_a ** 2
    vb = cv2.GaussianBlur(b * b, k, 1.5) - mu_b ** 2
    cov = cv2.GaussianBlur(a * b, k, 1.5) - mu_a * mu_b
    m = ((2 * mu_a * mu_b + c1) * (2 * cov + c2)) / ((mu_a ** 2 + mu_b ** 2 + c1) * (va + vb + c2))
    return float(m.mean())


def detail(y: np.ndarray) -> float:
    return float(cv2.Laplacian(y, cv2.CV_32F).var())


def measure(src: str, fps: int = 30) -> dict:
    tmp = tempfile.mkdtemp(prefix="paper_encode_")
    try:
        before = read_frames(src)
        if not before:
            raise SystemExit(f"[PAPER_ENCODE_INPUT] no frames in {src} — FIX: a clip or a folder of PNG stills")
        out, mb = encode_twice(src, fps, tmp)
        after = read_frames(out)
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    n = min(len(before), len(after))
    rows = []
    for i in range(n):
        a, b = before[i], after[i]
        rows.append({
            "frame": i,
            "block_gain": block_steps(b) / max(block_steps(a), 1e-6),
            "detail_keep": detail(b) / max(detail(a), 1e-6),
            "ssim": ssim(a, b),
        })
    dur_min = n / fps / 60
    return {
        "frames": n, "fps": fps, "mb": round(mb, 2), "mb_per_min": round(mb / max(dur_min, 1e-9), 1),
        "block_gain_max": round(max(r["block_gain"] for r in rows), 3),
        "detail_keep_min": round(min(r["detail_keep"] for r in rows), 3),
        "ssim_min": round(min(r["ssim"] for r in rows), 4),
        "worst": {k: max(rows, key=lambda r, k=k: r[k] if k == "block_gain" else -r[k])["frame"] for k in ("block_gain", "detail_keep", "ssim")},
    }


def verdict(rep: dict, b: dict) -> list[dict]:
    out = []
    if rep["block_gain_max"] > b["block_gain_max"]:
        out.append({"code": "PAPER_ENCODE_BLOCKY", "msg": f"8x8 grid steps x{rep['block_gain_max']} at frame {rep['worst']['block_gain']} (max {b['block_gain_max']}) — FIX: less per-frame grain (hold the grain on the stop-motion steps), softer high-frequency print at distance, or a higher maxrate"})
    if rep["detail_keep_min"] < b["detail_keep_min"]:
        out.append({"code": "PAPER_ENCODE_SMEAR", "msg": f"fine detail kept {rep['detail_keep_min']} at frame {rep['worst']['detail_keep']} (min {b['detail_keep_min']}) — FIX: grain larger than 1 px, print lines >= 2 px at 1080 w, fewer moving fine textures in one frame"})
    if rep["ssim_min"] < b["ssim_min"]:
        out.append({"code": "PAPER_ENCODE_SSIM", "msg": f"worst frame SSIM {rep['ssim_min']} at frame {rep['worst']['ssim']} (min {b['ssim_min']}) — FIX: see BLOCKY / SMEAR"})
    if rep["frames"] >= b.get("size_min_s", 10) * rep.get("fps", 30) and rep["mb_per_min"] > b["max_mb_per_min"]:
        out.append({"code": "PAPER_ENCODE_OVERSIZE", "msg": f"{rep['mb_per_min']} MB/min (max {b['max_mb_per_min']}) — FIX: the maxrate in render-sharded.yml"})
    return out


# ---------------------------------------------------------------- synthetic paper frames (self-test)
def lens_grain() -> tuple[float, float]:
    """(amount in 8-bit levels, cell px) of the shipped lens (src/core/paperCraft3d.ts LENS_DEFAULTS): fresh every frame"""
    src = open(os.path.join(ROOT, "src", "core", "paperCraft3d.ts"), encoding="utf-8").read()
    m = re.search(r"grain:\s*([\d.]+),\s*grainSize:\s*([\d.]+)", src)
    if not m:
        raise SystemExit("[PAPER_ENCODE_LENS] LENS_DEFAULTS grain / grainSize not found in src/core/paperCraft3d.ts — FIX: update lens_grain()")
    return float(m.group(1)) * 255, float(m.group(2))


def paper_frames(out_dir: str, n: int, grain: float, fresh_grain: bool, w: int = 1080, h: int = 1920, seed: int = 7, cell: float = 1.0) -> None:
    """A printed paper card panning at the reference pace: fibre (1/f noise), a printed motif (2-4 px lines), grain."""
    rng = np.random.default_rng(seed)
    W2 = w + n * 8
    fibre = np.zeros((h, W2), np.float32)
    for octave in (64, 16, 4):
        small = rng.standard_normal((h // octave + 2, W2 // octave + 2)).astype(np.float32)
        fibre += cv2.resize(small, (W2, h), interpolation=cv2.INTER_CUBIC) * (octave / 64) ** 0.5
    base = 172 + 7 * fibre / fibre.std()
    yy, xx = np.mgrid[0:h, 0:W2]
    motif = ((np.sin(xx / 9.0) * np.sin(yy / 9.0)) > 0.55) | ((xx + yy) % 46 < 3)
    base[motif] -= 70
    def noise():
        if cell <= 1.0:
            return rng.standard_normal((h, w)).astype(np.float32)
        small = rng.standard_normal((int(h / cell), int(w / cell))).astype(np.float32)
        return cv2.resize(small, (w, h), interpolation=cv2.INTER_LINEAR) * cell ** 0.5
    still_grain = noise()
    os.makedirs(out_dir, exist_ok=True)
    for i in range(n):
        y = base[:, i * 7:i * 7 + w].copy()
        g = noise() if fresh_grain else still_grain
        y += grain * g
        img = np.clip(y, 0, 255).astype(np.uint8)
        tint = np.dstack([img * 0.86, img * 0.95, img]).astype(np.uint8)   # warm paper, BGR
        cv2.imwrite(os.path.join(out_dir, f"{i:04d}.png"), tint)


def self_test() -> int:
    b = bands()
    amt, cell = lens_grain()
    cases = [
        (f"the shipped lens grain ({amt:.1f} lv, {cell} px, fresh)", dict(grain=amt, fresh_grain=True, cell=cell), []),
        ("calm paper card, grain held on the steps", dict(grain=3.0, fresh_grain=False), []),
        ("full-strength fresh grain every frame", dict(grain=28.0, fresh_grain=True), ["PAPER_ENCODE_SMEAR", "PAPER_ENCODE_SSIM"]),
    ]
    bad = 0
    for name, kw, want in cases:
        d = tempfile.mkdtemp(prefix="paper_enc_st_")
        try:
            paper_frames(d, 24, **kw)
            rep = measure(d)
        finally:
            shutil.rmtree(d, ignore_errors=True)
        got = sorted({i["code"] for i in verdict(rep, b)})
        ok = (not want and not got) or (want and any(c in got for c in want))
        bad += 0 if ok else 1
        print(f"{'ok ' if ok else 'BAD'}  {name:42s} want {want or '(none)'} got {got or '(none)'}  "
              f"block x{rep['block_gain_max']} detail {rep['detail_keep_min']} ssim {rep['ssim_min']} {rep['mb_per_min']} MB/min")
    crf, final = workflow_encode()
    print(f"  encode under test: crf {crf} then {' '.join(final)}")
    print(f"[PAPER_ENCODE SELF-TEST {'PASS' if not bad else 'FAIL'}] {len(cases) - bad}/{len(cases)}")
    return 1 if bad else 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("src", nargs="?")
    ap.add_argument("--fps", type=int, default=30)
    ap.add_argument("--json", default="")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not a.src:
        ap.error("a clip or a folder of stills")
    rep = measure(a.src, a.fps)
    issues = verdict(rep, bands())
    rep["issues"] = issues
    if a.json:
        with open(a.json, "w", encoding="utf-8") as f:
            json.dump(rep, f, indent=2)
    for i in issues:
        print(f"[{i['code']}] {i['msg']}")
    print(f"[PAPER_ENCODE {'FAIL' if issues else 'PASS'}] {rep['frames']} frames, {rep['mb_per_min']} MB/min, block x{rep['block_gain_max']}, detail {rep['detail_keep_min']}, ssim {rep['ssim_min']}")
    return 1 if issues else 0


if __name__ == "__main__":
    sys.exit(main())
