#!/usr/bin/env python3
"""qa_paper_media.py — quality gate of paper-world MEDIA against a reference bench (T1 stills, T2 clip, mix audio).

The bands are DATA (config/paper_quality.json: ratios to the bench written by scripts/ref_scan.py --bench); the
metrics are scripts/ref_scan.py's. Reads finished media only (no rendering). The reference pixels never enter git.

usage:
  python scripts/qa_paper_media.py --stills <dir>   [--clip <mp4>] [--audio <wav|mp4>] [--quality config/paper_quality.json]
                                   [--scale 0.5]   (render scale of the media: rules marked needs_scale_1 are skipped below 1, J4)
  python scripts/qa_paper_media.py --self-test
Exit 1 on any [CODE] (each line carries FIX: and the finding ids of MASTER_PLAN 2 it enforces).
Still metrics are judged on the SET mean (the reference itself varies per shot: p5 4..61, sat 59..162 — a per-still
band would fail the reference); the per-still table is printed for diagnosis.
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import tempfile

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))
import ref_scan  # noqa: E402

QUALITY = os.path.join(ROOT, "config", "paper_quality.json")


def dig(d: dict | None, key: str):
    for k in key.split("."):
        if not isinstance(d, dict) or k not in d:
            return None
        d = d[k]
    return d


def judge(section: dict, ours: dict, bench: dict, n_samples: int | None = None, duration: float | None = None,
          scale: float = 1.0, skipped: list | None = None) -> list[dict]:
    """One finding per band rule that the measured value breaks. ours/bench: dicts the metric paths resolve in.
    A rule with needs_scale_1 is not judged on media rendered below scale 1 (it is listed in skipped instead, J4)."""
    out = []
    for code, r in section.items():
        if r.get("needs_scale_1") and scale < 1:
            if skipped is not None:
                skipped.append(code)
            continue
        if r.get("min_samples") and (n_samples or 0) < r["min_samples"]:
            continue
        if r.get("min_duration_s") and (duration or 0) < r["min_duration_s"]:
            continue
        v, b = dig(ours, r["metric"]), dig(bench, r["metric"])
        if v is None:
            continue
        why = None
        if "abs_max" in r and v > r["abs_max"]:
            why = f"{v:.3g} > {r['abs_max']}"
        if b is not None:
            ratio = v / b if b else None
            if ratio is not None and "min_ratio" in r and ratio < r["min_ratio"]:
                why = f"{v:.3g} = {ratio:.2f}x ref {b:.3g} (min {r['min_ratio']}x)"
            if ratio is not None and "max_ratio" in r and ratio > r["max_ratio"]:
                why = f"{v:.3g} = {ratio:.2f}x ref {b:.3g} (max {r['max_ratio']}x)"
            if "db_min_offset" in r and v < b + r["db_min_offset"]:
                why = f"{v:.2f} dB < ref {b:.2f} {r['db_min_offset']:+} dB"
            if "db_max_offset" in r and v > b + r["db_max_offset"]:
                why = f"{v:.2f} dB > ref {b:.2f} {r['db_max_offset']:+} dB"
        if why:
            out.append({"code": code, "metric": r["metric"], "why": why, "fix": r.get("fix", ""), "finding": r.get("finding", [])})
    return out


def report(title: str, issues: list[dict]) -> None:
    for i in issues:
        print(f"[{i['code']}] {title} {i['metric']}: {i['why']} (findings {', '.join(i['finding']) or '-'}) — FIX: {i['fix']}")


def run(stills: str | None, clip: str | None, audio: str | None, quality_path: str = QUALITY, bench: dict | None = None,
        scale: float = 1.0) -> list[dict]:
    q = json.load(open(quality_path, encoding="utf-8"))
    # a board of one kind of stills may have its own reference (T-C tale stage: Nicomeetssiren, user 2026-12-12)
    if stills and bench is None and os.path.isdir(stills):
        names = [f for f in os.listdir(stills) if f.lower().endswith((".jpg", ".png"))]
        for key, alt in (q.get("quality_by_stills") or {}).items():
            if not key.startswith("_doc") and names and all(key in f for f in names):
                print(f"[PAPER_MEDIA_BENCH] every still matches {key!r}: judged with {alt}")
                q = json.load(open(os.path.join(ROOT, alt), encoding="utf-8"))
                break
    if bench is None:
        bench = json.load(open(os.path.join(ROOT, q["bench"]), encoding="utf-8"))
    issues: list[dict] = []
    if stills:
        r = ref_scan.scan_stills(stills)
        keys = ["detail_band", "grad", "sat", "luma_p5", "dof_sharp_rows", "empty_share", "ink_share"]
        print(f"  {'still':<24}" + "".join(f"{k[:11]:>12}" for k in keys))
        for p in r["per_still"]:
            print(f"  {p['file'][:24]:<24}" + "".join(f"{p[k]:>12.3g}" for k in keys))
        print(f"  {'ref (bench mean)':<24}" + "".join(f"{bench['still'].get(k, float('nan')):>12.3g}" for k in keys))
        skipped: list[str] = []
        found = judge(q["still"], r["still"], bench["still"], n_samples=r["count"], scale=scale, skipped=skipped)
        if skipped:
            print(f"[PAPER_MEDIA_DETAIL_SKIPPED] stills rendered at scale {scale:g} < 1: {', '.join(skipped)} not judged "
                  f"(fine paper detail is lost at this scale, J4) — FIX: lab-stills --scale 1 to judge them")
        report(f"stills {'/'.join(os.path.normpath(stills).replace(os.sep, '/').split('/')[-2:])}", found)
        issues += found
    if clip:
        r = ref_scan.scan_video(clip, None, audio=False)
        found = judge(q["clip"], r, bench, duration=r["duration_s"])
        print(f"  clip {os.path.basename(clip)}: {r['duration_s']} s, {r['shot_count']} shot(s), camera {r['motion'].get('camera_tex_pct_w_s', r['motion'].get('camera_pct_w_s'))} %w/s (textured), "
              f"flow {r['motion'].get('flow_pct_w_s')} %w/s, held {r['cadence']['held_share']}")
        report(f"clip {os.path.basename(clip)}", found)
        issues += found
    if audio:
        a = ref_scan.audio_stats(audio)
        if a is None:
            issues.append({"code": "PAPER_NO_AUDIO", "metric": "audio", "why": f"no audio stream in {audio}", "fix": "mix the scene sound (paper_sound_mix.py)", "finding": []})
        else:
            found = judge(q["audio"], a, bench.get("audio") or {})
            print(f"  audio {os.path.basename(audio)}: {a['lufs']:.1f} LUFS, sub-bass {a['sub_bass_pct']:.0f} %, flatness {a['flatness']:.3f}, "
                  f"stereo {a['stereo_side_mid_db']:.1f} dB, range {a['dyn_range_db']:.1f} dB")
            report(f"audio {os.path.basename(audio)}", found)
            issues += found
    return issues


# ---------------------------------------------------------------- self-test: synthetic bench + synthetic media
def self_test() -> int:
    from PIL import Image
    import cv2
    rng = np.random.default_rng(7)
    tmp = tempfile.mkdtemp(prefix="qa_paper_media_")

    def good(i: int) -> np.ndarray:  # dense, inked, saturated, deep blacks, a different hue per sample
        a = (rng.random((360, 640, 3)) * 255).astype(np.uint8)
        hue = np.array([[230, 40, 40], [40, 200, 60], [40, 60, 230], [220, 180, 30]][i % 4], np.uint8)
        a = (a * 0.5 + hue * 0.5).astype(np.uint8)
        a[::18] = 5
        a[:, ::18] = 5
        a[300:] = cv2.GaussianBlur(a[300:], (0, 0), 3)
        a[:40] = cv2.GaussianBlur(a[:40], (0, 0), 3)
        return a

    def write(d: str, imgs: list[np.ndarray]) -> str:
        p = os.path.join(tmp, d)
        os.makedirs(p, exist_ok=True)
        for i, im in enumerate(imgs):
            Image.fromarray(im).save(os.path.join(p, f"s_{i:03d}.png"))
        return p

    goods = [good(i) for i in range(4)]
    bench_still = ref_scan.scan_stills(write("bench", goods))["still"]
    bench = {"still": bench_still, "audio": {"flatness": 0.02, "sub_bass_pct": 40.0, "stereo_side_mid_db": -3.0, "dyn_range_db": 10.0, "lufs": -14.0}}
    qfile = os.path.join(tmp, "q.json")
    q = json.load(open(QUALITY, encoding="utf-8"))
    json.dump({**q, "bench": "unused"}, open(qfile, "w"))
    codes = lambda iss: {i["code"] for i in iss}  # noqa: E731
    cases = []
    cases.append(("bench-like stills pass", not run(write("same", [good(i) for i in range(4)]), None, None, qfile, bench)))
    pale_flat = [np.full((360, 640, 3), [205, 200, 190], np.uint8) for _ in range(4)]
    got = codes(run(write("pale", pale_flat), None, None, qfile, bench))
    half = codes(run(write("pale_half", pale_flat), None, None, qfile, bench, scale=0.5))
    cases.append(("scale 0.5 skips needs_scale_1 rules (J4)", "PAPER_DETAIL_LOW" not in half and "PAPER_NO_INK_LINES" not in half))
    cases.append(("scale 0.5 still judges colour rules", "PAPER_PALE" in half and "PAPER_MILKY_BLACKS" in half))
    for c in ("PAPER_DETAIL_LOW", "PAPER_FLAT_SURFACE", "PAPER_PALE", "PAPER_MILKY_BLACKS", "PAPER_EMPTY_FRAME", "PAPER_NO_INK_LINES", "PAPER_COLOR_SCRIPT_FLAT"):
        cases.append((f"flat pale paper -> {c}", c in got))
    soft = [cv2.GaussianBlur(good(i), (0, 0), 5) for i in range(4)]
    cases.append(("over-blurred -> PAPER_DOF_PROFILE or DETAIL_LOW", bool(codes(run(write("soft", soft), None, None, qfile, bench)) & {"PAPER_DOF_PROFILE", "PAPER_DOF_TOO_SOFT", "PAPER_DETAIL_LOW"})))
    noise = {"flatness": 0.2, "sub_bass_pct": 10.0, "stereo_side_mid_db": -6.0, "dyn_range_db": 2.0, "lufs": -20.0}
    got = codes(judge(q["audio"], noise, bench["audio"]))
    for c in ("PAPER_NO_SCORE", "PAPER_SUB_BASS_LOW", "PAPER_STEREO_NARROW", "PAPER_DYNAMIC_FLAT", "PAPER_LOUDNESS"):
        cases.append((f"noise bed -> {c}", c in got))
    slow = {"motion": {"camera_pct_w_s": 4.0, "camera_tex_pct_w_s": 4.0, "flow_pct_w_s": 5.0, "static_share": 0.3}, "cadence": {"held_share": 0.4}, "mean_shot_s": 20}
    fast_ref = {"motion": {"camera_pct_w_s": 18.0, "camera_tex_pct_w_s": 18.0, "flow_pct_w_s": 26.0, "static_share": 0.0}, "cadence": {"held_share": 0.0}, "mean_shot_s": 3.5}
    got = codes(judge(q["clip"], slow, fast_ref, duration=30))
    for c in ("PAPER_CAMERA_SPEED", "PAPER_FLOW_LOW", "PAPER_STATIC_SHARE", "PAPER_JUDDER", "PAPER_SHOT_RHYTHM"):
        cases.append((f"slow dead clip -> {c}", c in got))
    bad = 0
    for name, ok in cases:
        bad += not ok
        print(f"{'ok  ' if ok else 'FAIL'} {name}")
    print(f"[PAPER_MEDIA SELF-TEST {'FAIL' if bad else 'PASS'}] {len(cases)} cases")
    return 1 if bad else 0


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--stills")
    ap.add_argument("--clip")
    ap.add_argument("--audio")
    ap.add_argument("--quality", default=QUALITY)
    ap.add_argument("--json")
    ap.add_argument("--scale", type=float, default=1.0, help="render scale of the media (needs_scale_1 rules skipped below 1)")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    if a.self_test:
        return self_test()
    if not (a.stills or a.clip or a.audio):
        ap.error("give --stills, --clip and/or --audio")
    issues = run(a.stills, a.clip, a.audio, a.quality, scale=a.scale)
    if a.json:
        json.dump(issues, open(a.json, "w", encoding="utf-8"), indent=1)
    fnd = sorted({f for i in issues for f in i["finding"]})
    if issues:
        print(f"[PAPER_MEDIA FAIL] {len(issues)} issue(s); MASTER_PLAN findings caught: {', '.join(fnd)}")
        return 1
    print("[PAPER_MEDIA PASS] stills / clip / audio inside the reference bands")
    return 0


if __name__ == "__main__":
    sys.exit(main())
