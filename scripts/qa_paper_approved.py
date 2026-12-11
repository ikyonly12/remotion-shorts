#!/usr/bin/env python3
"""qa_paper_approved.py — approved stills as the regression line of the paper look (MASTER_PLAN phase 9, finding K8).

Once iky approves a still with his own eye, it becomes the line the look may not drift from: every later still of the
same composition + probe is measured against it with the SAME look dimensions the style lab uses
(.agents/skills/style-lab/scripts/look_compare.py: tone, colour, detail, depth, light, grain), at a tighter band
(config/paper_quality.json approved.drift_scale x the look_compare band: a reference match may be loose, a drift from
our own approved still may not).

  approved/<composition>/<probe>.png   the approved still, stored at store_w x store_h (enough for every dimension;
                                       look_compare reads 270 x 480)
  approved/manifest.json               per still: composition, probe, frame, commit, who approved, when, why

  [PAPER_LOOK_DRIFT]      a still drifted from its approved twin on a dimension (names the metric and the numbers)
  [PAPER_NOT_APPROVED]    a probe has no approved still yet (TODO until the board is approved; then a blocker)
  [PAPER_APPROVED_STALE]  the manifest names a still that is not on disk, or a file that the manifest does not name

  python scripts/qa_paper_approved.py approve <still.png> --comp PaperLabTravel --probe T6_eye_level --frame 478 \\
        --who iky --why "board 5a disetujui"          ONLY after the user approved that still, in their own words
  python scripts/qa_paper_approved.py check <still.png | stills_dir> --comp PaperLabTravel [--probe NAME] [--strict]
                                       a dir: every <probe>.png in it; --strict: NOT_APPROVED blocks
  python scripts/qa_paper_approved.py list
  python scripts/qa_paper_approved.py --self-test
"""
import argparse
import datetime
import glob
import json
import os
import shutil
import subprocess
import sys
import tempfile

import cv2
import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
sys.path.insert(0, os.path.join(ROOT, ".agents", "skills", "style-lab", "scripts"))
import look_compare as LC  # noqa: E402  (the style lab's own dimensions; one definition of "the look")

QUALITY = os.path.join(ROOT, "config", "paper_quality.json")


def cfg() -> dict:
    with open(QUALITY, encoding="utf-8") as f:
        return json.load(f)["approved"]


def store_dir(c: dict) -> str:
    return os.path.join(ROOT, c["dir"])


def manifest_path(c: dict) -> str:
    return os.path.join(store_dir(c), "manifest.json")


def load_manifest(c: dict) -> dict:
    p = manifest_path(c)
    if not os.path.exists(p):
        return {"_doc": "approved stills (scripts/qa_paper_approved.py); one entry per composition/probe, written only after the user approved that still", "stills": []}
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def save_manifest(c: dict, m: dict) -> None:
    os.makedirs(store_dir(c), exist_ok=True)
    m["stills"].sort(key=lambda e: (e["comp"], e["probe"]))
    with open(manifest_path(c), "w", encoding="utf-8") as f:
        json.dump(m, f, indent=2, ensure_ascii=False)
        f.write("\n")


def read_small(path: str) -> np.ndarray:
    im = cv2.imread(path, cv2.IMREAD_COLOR)
    if im is None:
        raise SystemExit(f"[PAPER_APPROVED_INPUT] cannot read {path}")
    return cv2.resize(im, (LC.W, LC.H), interpolation=cv2.INTER_AREA)


def drift(still: np.ndarray, ref: np.ndarray, scale: float) -> list[dict]:
    """every look_compare dimension of still vs ref, at scale x its band; returns the metrics outside"""
    a, b = LC.aggregate([still]), LC.aggregate([ref])
    a["palette_overlap"] = float(np.minimum(a["_hue"], b["_hue"]).sum())
    b["palette_overlap"] = 1.0
    out = []
    for dim, metrics in LC.DIMS:
        for name, kind, tol in metrics:
            if kind == "min":   # an overlap floor: the drift band moves it toward 1
                ok, val = LC.verdict(kind, a[name], b[name], 1 - (1 - tol) * scale)
            else:
                ok, val = LC.verdict(kind, a[name], b[name], tol * scale)
            if not ok:
                out.append({"dim": dim, "metric": name, "got": round(a[name], 4), "approved": round(b[name], 4), "delta": round(float(val), 4)})
    return out


def git_head() -> str:
    r = subprocess.run(["git", "-C", ROOT, "rev-parse", "--short", "HEAD"], capture_output=True, text=True)
    return r.stdout.strip() or "unknown"


def approve(a, c: dict) -> int:
    if not a.who or not a.why:
        raise SystemExit("[PAPER_APPROVED_WHO] --who and --why are required: a still is approved by a person, for a reason")
    im = cv2.imread(a.src, cv2.IMREAD_COLOR)
    if im is None:
        raise SystemExit(f"[PAPER_APPROVED_INPUT] cannot read {a.src}")
    rel = os.path.join(a.comp, f"{a.probe}.png")
    dst = os.path.join(store_dir(c), rel)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    cv2.imwrite(dst, cv2.resize(im, (c["store_w"], c["store_h"]), interpolation=cv2.INTER_AREA))
    m = load_manifest(c)
    m["stills"] = [e for e in m["stills"] if not (e["comp"] == a.comp and e["probe"] == a.probe)]
    m["stills"].append({"comp": a.comp, "probe": a.probe, "frame": a.frame, "file": rel.replace(os.sep, "/"), "commit": git_head(),
                        "who": a.who, "why": a.why, "at": datetime.date.today().isoformat()})
    save_manifest(c, m)
    print(f"[PAPER_APPROVED] {a.comp}/{a.probe} -> {os.path.relpath(dst, ROOT)}")
    return 0


def stale(c: dict) -> list[dict]:
    m = load_manifest(c)
    named = {e["file"] for e in m["stills"]}
    out = [{"code": "PAPER_APPROVED_STALE", "msg": f"manifest names {f}, which is not on disk — FIX: approve it again or drop the entry"} for f in sorted(named) if not os.path.exists(os.path.join(store_dir(c), f))]
    on_disk = {os.path.relpath(p, store_dir(c)).replace(os.sep, "/") for p in glob.glob(os.path.join(store_dir(c), "*", "*.png"))}
    out += [{"code": "PAPER_APPROVED_STALE", "msg": f"{f} is on disk but not in the manifest (who approved it?) — FIX: approve it with --who/--why or delete it"} for f in sorted(on_disk - named)]
    return out


def check(a, c: dict) -> int:
    m = load_manifest(c)
    by = {(e["comp"], e["probe"]): e for e in m["stills"]}
    pairs = [(a.probe or os.path.splitext(os.path.basename(a.src))[0], a.src)] if os.path.isfile(a.src) else \
        [(os.path.splitext(os.path.basename(p))[0], p) for p in sorted(glob.glob(os.path.join(a.src, "*.png")))]
    if not pairs:
        raise SystemExit(f"[PAPER_APPROVED_INPUT] no PNG stills in {a.src}")
    issues, todo = stale(c), []
    for probe, path in pairs:
        e = by.get((a.comp, probe))
        if not e:
            (issues if a.strict else todo).append({"code": "PAPER_NOT_APPROVED", "msg": f"{a.comp}/{probe} has no approved still — FIX: show it to the user; approve it only on their word"})
            continue
        for d in drift(read_small(path), read_small(os.path.join(store_dir(c), e["file"])), c["drift_scale"]):
            issues.append({"code": "PAPER_LOOK_DRIFT", "msg": f"{a.comp}/{probe} {d['dim']}: {d['metric']} {d['got']} vs approved {d['approved']} (approved {e['at']} by {e['who']}, {e['commit']}) — FIX: find the change since {e['commit']} that moved {d['dim']}, or have the user approve the new look"})
    for i in todo:
        print(f"TODO [{i['code']}] {i['msg']}")
    for i in issues:
        print(f"[{i['code']}] {i['msg']}")
    print(f"[PAPER_APPROVED {'FAIL' if issues else 'PASS'}] {len(pairs)} still(s), {len(pairs) - len(todo)} with an approved twin")
    return 1 if issues else 0


def self_test() -> int:
    c = dict(cfg())
    tmp = tempfile.mkdtemp(prefix="paper_appr_")
    c["dir"] = os.path.relpath(tmp, ROOT)
    bad = 0
    try:
        rng = np.random.default_rng(3)
        h, w = 1920, 1080
        yy, xx = np.mgrid[0:h, 0:w]
        img = np.dstack([110 + 60 * np.sin(xx / 40.0), 150 + 50 * np.cos(yy / 55.0), 200 - 0.04 * yy]).astype(np.float32)
        img += rng.normal(0, 4, img.shape)
        base = np.clip(img, 0, 255).astype(np.uint8)
        p0 = os.path.join(tmp, "src.png")
        cv2.imwrite(p0, base)
        approve(argparse.Namespace(src=p0, comp="Fix", probe="p1", frame=10, who="selftest", why="selftest"), c)
        variants = {
            "the same still": (base, []),
            "a hair of new grain": (np.clip(base.astype(np.float32) + rng.normal(0, 1.0, base.shape), 0, 255).astype(np.uint8), []),
            "the grade went dark": ((base.astype(np.float32) * 0.62).astype(np.uint8), ["tone"]),
            "the colour went grey": (cv2.cvtColor(cv2.cvtColor(base, cv2.COLOR_BGR2GRAY), cv2.COLOR_GRAY2BGR), ["colour"]),
            "the detail went soft": (cv2.GaussianBlur(base, (0, 0), 6), ["detail"]),
        }
        for name, (im, want) in variants.items():
            d = drift(cv2.resize(im, (LC.W, LC.H), interpolation=cv2.INTER_AREA), read_small(os.path.join(store_dir(c), "Fix", "p1.png")), c["drift_scale"])
            got = sorted({x["dim"] for x in d})
            ok = (not want and not got) or (want and all(x in got for x in want))
            bad += 0 if ok else 1
            print(f"{'ok ' if ok else 'BAD'}  {name:24s} want {want or '(none)'} got {got or '(none)'}")
        os.remove(os.path.join(store_dir(c), "Fix", "p1.png"))
        s = stale(c)
        ok = len(s) == 1
        bad += 0 if ok else 1
        print(f"{'ok ' if ok else 'BAD'}  {'manifest names a lost file':24s} want ['PAPER_APPROVED_STALE'] got {[i['code'] for i in s] or '(none)'}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f"[PAPER_APPROVED SELF-TEST {'PASS' if not bad else 'FAIL'}] {6 - bad}/6")
    return 1 if bad else 0


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("cmd", nargs="?", choices=["approve", "check", "list"])
    ap.add_argument("src", nargs="?")
    ap.add_argument("--comp", default="")
    ap.add_argument("--probe", default="")
    ap.add_argument("--frame", type=int, default=-1)
    ap.add_argument("--who", default="")
    ap.add_argument("--why", default="")
    ap.add_argument("--strict", action="store_true")
    ap.add_argument("--self-test", action="store_true")
    a = ap.parse_args()
    c = cfg()
    if a.self_test:
        return self_test()
    if a.cmd == "list":
        m = load_manifest(c)
        for e in m["stills"]:
            print(f"{e['comp']}/{e['probe']} f{e['frame']}  {e['at']} by {e['who']} ({e['commit']}): {e['why']}")
        print(f"{len(m['stills'])} approved still(s)")
        return 0
    if not a.cmd or not a.src or not a.comp:
        ap.error("approve|check <still or dir> --comp NAME")
    if a.cmd == "approve":
        if not a.probe:
            ap.error("approve needs --probe")
        return approve(a, c)
    return check(a, c)


if __name__ == "__main__":
    sys.exit(main())
