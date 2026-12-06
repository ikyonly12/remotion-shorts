#!/usr/bin/env python3
"""Choose SET paper colours that bring a fixture's predicted render closest to the reference (no render).

Uses the albedo model of albedo_model.py (linear Lab map per light group, fitted on probes that HAVE a real render,
checked by leave-one-probe-out) and searches, per paper colour, a new colour (Lab coordinate descent, bounded change)
that minimises the summed predicted distance (sliced Wasserstein, Lab) to the reference over the chosen probes.
A colour used in several probes is ONE variable, so a change that helps one place and hurts another is weighed.

  python palette_opt.py --fit-albedo B_t011.json --fit-render probes/B --ref ref_dir --target B_now.json \
      --groups 04_night=night,05_transition=glow --probes 01,02,03,06,07 --keep "#e2a87e,#2a160c" --max-de 14 --json remap.json

--keep: colours that are NOT set design (puppet skin, hair, clothes) and must not change.
Output: a remap table {old_hex: new_hex} plus predicted distance per probe before/after.
Only trust it where the model's LOO error is small compared with the predicted gain.
"""
import argparse
import json
import os

import cv2
import numpy as np

from albedo_model import albedo_maps, feats, fit, image_at, lab_of, swd
from gap_audit import files, lab2hex


def hex2lab(h):
    rgb = np.array([[[int(h[i:i + 2], 16) for i in (0, 2, 4)]]], np.uint8)
    return lab_of(rgb)[0]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fit-albedo", required=True)
    ap.add_argument("--fit-render", required=True)
    ap.add_argument("--ref", required=True)
    ap.add_argument("--target", required=True, help="albedo maps of the fixture to recolour (same grid size)")
    ap.add_argument("--groups", default="")
    ap.add_argument("--probes", default="01,02,03,06,07")
    ap.add_argument("--keep", default="")
    ap.add_argument("--only", default="", help="optimise only these colours (comma list); overrides --keep")
    ap.add_argument("--min-share", type=float, default=0.01)
    ap.add_argument("--max-de", type=float, default=14.0)
    ap.add_argument("--json")
    a = ap.parse_args()
    group = dict(kv.split("=") for kv in a.groups.split(",") if kv)
    gid = lambda p: group.get(p, "day")
    alb = albedo_maps(a.fit_albedo)
    h, w = next(iter(alb.values())).shape[:2]
    refs = {os.path.splitext(os.path.basename(f))[0]: lab_of(image_at(f, w, h)) for f in files(a.ref)}
    rend = {os.path.splitext(os.path.basename(f))[0]: lab_of(image_at(f, w, h)) for f in files(a.fit_render)}
    X = {k: lab_of(v) for k, v in alb.items()}
    fitp = [k for k in X if k in rend]
    models = {g: fit([X[p] for p in fitp if gid(p) == g], [rend[p] for p in fitp if gid(p) == g])[0] for g in {gid(p) for p in fitp}}
    keep = {k.strip().lower().lstrip("#") for k in a.keep.split(",") if k.strip()}
    tgt = albedo_maps(a.target)
    probes = [p for p in tgt if p in refs and any(p.startswith(q) for q in a.probes.split(","))]
    # pixel -> hex per probe; variables = set colours with enough share
    hexmap = {}
    for p in probes:
        u8 = tgt[p].reshape(-1, 3)
        hexmap[p] = np.array([f"{r:02x}{g:02x}{b:02x}" for r, g, b in u8])
    share = {}
    for p in probes:
        u, c = np.unique(hexmap[p], return_counts=True)
        for k, n in zip(u, c):
            share[k] = max(share.get(k, 0), n / len(hexmap[p]))
    only = {k.strip().lower().lstrip("#") for k in a.only.split(",") if k.strip()}
    var = sorted([k for k, s in share.items() if s >= a.min_share and k not in keep and k != "000000" and (not only or k in only)], key=lambda k: -share[k])
    base = {k: hex2lab(k) for k in var}
    cur = {k: base[k].copy() for k in var}
    Xt = {p: lab_of(tgt[p]) for p in probes}
    idx = {p: {k: np.where(hexmap[p] == k)[0] for k in var} for p in probes}

    def predict(p, col):
        x = Xt[p].copy()
        for k in var:
            if len(idx[p][k]):
                x[idx[p][k]] = col[k]
        return feats(x) @ models.get(gid(p), models["day"])

    def score(col, ps=None):
        return {p: swd(predict(p, col), refs[p]) for p in (ps or probes)}

    s0 = score(cur)
    best = sum(s0.values())
    steps = [6.0, 3.0, 1.5]
    for st in steps:
        improved = True
        while improved:
            improved = False
            for k in var:
                ps = [p for p in probes if len(idx[p][k])]
                for d in range(3):
                    for sgn in (-1, 1):
                        trial = dict(cur)
                        c = cur[k].copy()
                        c[d] += sgn * st
                        if np.linalg.norm(c - base[k]) > a.max_de or not (0 <= c[0] <= 100):
                            continue
                        trial[k] = c
                        tot = best - sum(s0p for p, s0p in score(cur, ps).items()) + sum(score(trial, ps).values())
                        if tot < best - 1e-4:
                            cur, best, improved = trial, tot, True
    s1 = score(cur)
    remap = {}
    for k in var:
        if np.linalg.norm(cur[k] - base[k]) >= 1.0:
            nh = lab2hex(cur[k]).lower()
            remap["#" + k] = nh if nh.startswith("#") else "#" + nh
    print(f"{'probe':<18}{'before':>8}{'after':>8}")
    for p in probes:
        print(f"{p:<18}{s0[p]:8.2f}{s1[p]:8.2f}")
    print(f"{'sum':<18}{sum(s0.values()):8.2f}{sum(s1.values()):8.2f}")
    for k, v in remap.items():
        print(f"  {k} -> {v}   share {share[k.lstrip('#')]:.0%}  dE {np.linalg.norm(cur[k.lstrip('#')] - base[k.lstrip('#')]):.1f}")
    if a.json:
        json.dump({"remap": remap, "before": s0, "after": s1}, open(a.json, "w"), indent=1)


if __name__ == "__main__":
    main()
