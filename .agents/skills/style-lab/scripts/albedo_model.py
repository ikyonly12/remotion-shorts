#!/usr/bin/env python3
"""Predict a probe's rendered colours from its SET colours, before spending a cloud render.

The fixture's geometry gate can dump an albedo map per probe (the colour of the paper each pixel ray hits, no
lights, no grade):  node scripts/qa_paperlab_framing.mjs --albedo out/albedo_A.json --fixture A
This tool fits what the renderer + current look does to albedo (a linear Lab map per light group, fitted on probes
that HAVE a real render), checks the fit honestly (leave-one-probe-out: predicted distance to the reference vs the
real render's distance), and then predicts unrendered albedo maps (a new fixture / new set colours).

  python albedo_model.py --fit-albedo A.json --fit-render probes_dir --ref ref_dir [--groups 04_night=night,05_transition=glow]
                         [--predict B.json] [--json out.json]

All comparisons are at the albedo grid size (default 36x64) for ours AND the reference, so they are mutually
comparable but NOT equal to gap_audit.py numbers (which work at 270x480).
No GPU, no render: reads files only.
"""
import argparse
import json
import os

import cv2
import numpy as np

from gap_audit import DIRS, files, lab2hex, palette


def lab_of(rgb_u8):
    lab = cv2.cvtColor(rgb_u8[:, :, ::-1].copy(), cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
    return lab * [100 / 255, 1, 1] - [0, 128, 128]


def albedo_maps(path):
    out = {}
    for p in json.load(open(path, encoding="utf-8")):
        a = np.array([[int(h[i:i + 2], 16) for i in (0, 2, 4)] for h in p["rgb"]], np.uint8).reshape(p["h"], p["w"], 3)
        out[p["probe"]] = a
    return out


def image_at(path, w, h):
    im = cv2.imread(path)
    return cv2.resize(im, (w, h), interpolation=cv2.INTER_AREA)[:, :, ::-1]


def swd(a, b):
    pa, pb = a @ DIRS.T, b @ DIRS.T
    pa.sort(axis=0)
    pb.sort(axis=0)
    return float(np.abs(pa - pb).mean())


def feats(x):
    return np.hstack([x, np.ones((len(x), 1), np.float32)])


def fit(xs, ys):
    X, Y = np.vstack([feats(x) for x in xs]), np.vstack(ys)
    M, *_ = np.linalg.lstsq(X, Y, rcond=None)
    pred = X @ M
    r2 = 1 - ((Y - pred) ** 2).sum(0) / ((Y - Y.mean(0)) ** 2).sum(0)
    return M, r2


def stats(x):
    return {"L": float(x[:, 0].mean()), "a": float(x[:, 1].mean()), "b": float(x[:, 2].mean())}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fit-albedo", required=True)
    ap.add_argument("--fit-render", required=True)
    ap.add_argument("--ref", required=True)
    ap.add_argument("--groups", default="")
    ap.add_argument("--predict")
    ap.add_argument("--predict-groups", default=None, help="light groups of the PREDICTED fixture (default: --groups)")
    ap.add_argument("--flash", default="", help="probe=amount: grade flash at that probe frame (mix to cream in display space)")
    ap.add_argument("--write-pred", help="write each predicted probe as <dir>/<probe>.png (270x480, nearest) for regrade.py")
    ap.add_argument("--json")
    a = ap.parse_args()
    group = dict(kv.split("=") for kv in a.groups.split(",") if kv)
    alb = albedo_maps(a.fit_albedo)
    h, w = next(iter(alb.values())).shape[:2]
    refs = {os.path.splitext(os.path.basename(f))[0]: lab_of(image_at(f, w, h)) for f in files(a.ref)}
    rend = {os.path.splitext(os.path.basename(f))[0]: lab_of(image_at(f, w, h)) for f in files(a.fit_render)}
    X = {k: lab_of(v) for k, v in alb.items()}
    probes = [k for k in X if k in rend and k in refs]
    gid = lambda p: group.get(p, "day")
    models, report = {}, {"fit": {}, "loo": [], "predict": []}
    for g in sorted({gid(p) for p in probes}):
        ps = [p for p in probes if gid(p) == g]
        M, r2 = fit([X[p] for p in ps], [rend[p] for p in ps])
        models[g] = M
        report["fit"][g] = {"probes": ps, "r2_Lab": [round(float(v), 3) for v in r2]}
        print(f"[FIT] group {g}: {len(ps)} probe(s), R2 L/a/b = {' / '.join(f'{v:.2f}' for v in r2)}")
    # honest check: leave one probe out (only groups with >= 2 probes), predicted vs real distance to the reference
    print(f"{'held-out probe':<18}{'real d':>8}{'pred d':>8}{'err':>7}   real L/a/b -> predicted L/a/b")
    for p in probes:
        ps = [q for q in probes if gid(q) == gid(p) and q != p]
        if not ps:
            continue
        M, _ = fit([X[q] for q in ps], [rend[q] for q in ps])
        pred = feats(X[p]) @ M
        dr, dp = swd(rend[p], refs[p]), swd(pred, refs[p])
        sr, sp = stats(rend[p]), stats(pred)
        report["loo"].append({"probe": p, "real": dr, "pred": dp})
        print(f"{p:<18}{dr:8.2f}{dp:8.2f}{dp - dr:+7.2f}   {sr['L']:.0f}/{sr['a']:.0f}/{sr['b']:.0f} -> {sp['L']:.0f}/{sp['a']:.0f}/{sp['b']:.0f}")
    if report["loo"]:
        e = np.array([r["pred"] - r["real"] for r in report["loo"]])
        print(f"[LOO] mean |err| {np.abs(e).mean():.2f}, max |err| {np.abs(e).max():.2f} (distance units at {w}x{h})")
    print(f"{'fitted (in-sample)':<18}{'real d':>8}{'pred d':>8}")
    for p in probes:
        print(f"{p:<18}{swd(rend[p], refs[p]):8.2f}{swd(feats(X[p]) @ models[gid(p)], refs[p]):8.2f}")
    if a.predict:
        pa = albedo_maps(a.predict)
        pgroup = dict(kv.split("=") for kv in (a.predict_groups if a.predict_groups is not None else a.groups).split(",") if kv)
        flash = {k: float(v) for k, v in (kv.split("=") for kv in a.flash.split(",") if kv)}
        cream = lab_of(np.array([[[255, 242, 219]]], np.uint8))[0]
        print(f"{'PREDICT probe':<18}{'pred d':>8}{'A real d':>9}   pred L/a/b   ref L/a/b   predicted palette")
        for p, img in pa.items():
            if p not in refs:
                continue
            pred = feats(lab_of(img)) @ models.get(pgroup.get(p, "day"), models["day"])
            if p in flash:   # approximate: mix in Lab instead of display RGB
                pred = pred * (1 - flash[p]) + cream * flash[p]
            s, r = stats(pred), stats(refs[p])
            c, sh = palette(pred, 6)
            pal = " ".join(f"{lab2hex(c[i])}:{sh[i]:.0%}" for i in np.argsort(-sh))
            ar = swd(rend[p], refs[p]) if p in rend else float("nan")
            if a.write_pred:
                os.makedirs(a.write_pred, exist_ok=True)
                u8 = np.clip((pred + [0, 128, 128]) / [100 / 255, 1, 1], 0, 255).astype(np.uint8).reshape(h, w, 3)
                bgr = cv2.cvtColor(u8, cv2.COLOR_LAB2BGR)
                cv2.imwrite(os.path.join(a.write_pred, p + ".png"), cv2.resize(bgr, (270, 480), interpolation=cv2.INTER_NEAREST))
            report["predict"].append({"probe": p, "pred": swd(pred, refs[p]), "A_real": ar, "pred_Lab": s, "ref_Lab": r})
            print(f"{p:<18}{swd(pred, refs[p]):8.2f}{ar:9.2f}   {s['L']:.0f}/{s['a']:.0f}/{s['b']:.0f}   {r['L']:.0f}/{r['a']:.0f}/{r['b']:.0f}   {pal}")
    if a.json:
        json.dump(report, open(a.json, "w"), indent=1)


if __name__ == "__main__":
    main()
