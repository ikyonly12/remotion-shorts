#!/usr/bin/env python3
"""Offline re-grade: apply DIFFERENT display-space grade numbers to frames that were already rendered, without a
cloud job. Valid only because the paper-world grade (src/core/paperWorld.ts gradeFrag) is the last colour step
before grain: it is inverted exactly (lift/gain, gamma, saturation, warm tints) to the pre-grade picture, then the
new numbers are applied. Exposure / bloom / lights / tone mapping happen BEFORE the grade and are NOT simulated.

  python regrade.py --validate --src probes/base --truth probes/gain100 --from look.json --to '{"gain": 1.0}'
  python regrade.py --optimise --src probes/x --ref ref_dir --from look.json [--probes 01,02,03,06,07] [--json out]

--from: the grade the src frames were rendered with (a looks.json engine look file or a JSON grade object).
--validate: prints pixel error and metric error of simulated vs a real render of the target grade (trust check).
--optimise: searches lift / gamma / gain / saturation (+ a global tint) that minimise the colour-distribution
distance (gap_audit sliced Wasserstein, Lab) to the reference over the chosen probes; reports the best grade and
the per-probe distance it reaches = the ceiling of what a grade can do on this set.
"""
import argparse
import itertools
import json
import os

import cv2
import numpy as np

from gap_audit import DIRS, files

W8 = np.array([0.2126, 0.7152, 0.0722])
# three.js r18x tonemapping_pars_fragment (GLSL mat3 is column-major: these are the transposed source matrices)
ACES_IN = np.array([[0.59719, 0.07600, 0.02840], [0.35458, 0.90834, 0.13383], [0.04823, 0.01566, 0.83777]]).T
ACES_OUT = np.array([[1.60475, -0.10208, -0.00327], [-0.53108, 1.10813, -0.07276], [-0.07367, -0.00605, 1.07602]]).T
REC2020_TO_SRGB = np.array([[1.6605, -0.1246, -0.0182], [-0.5876, 1.1329, -0.1006], [-0.0728, -0.0083, 1.1187]]).T
SRGB_TO_REC2020 = np.array([[0.6274, 0.0691, 0.0164], [0.3293, 0.9195, 0.0880], [0.0433, 0.0113, 0.8956]]).T
AGX_IN = np.array([[0.856627153315983, 0.137318972929847, 0.11189821299995], [0.0951212405381588, 0.761241990602591, 0.0767994186031903],
                   [0.0482516061458583, 0.101439036467562, 0.811302368396859]]).T
AGX_OUT = np.array([[1.1271005818144368, -0.1413297634984383, -0.14132976349843826], [-0.11060664309660323, 1.157823702216272, -0.11060664309660294],
                    [-0.016493938717834573, -0.016493938717834257, 1.2519364065950405]]).T


def aces(x):
    v = (x / 0.6) @ ACES_IN.T
    a = v * (v + 0.0245786) - 0.000090537
    b = v * (0.983729 * v + 0.4329510) + 0.238081
    return np.clip((a / b) @ ACES_OUT.T, 0, 1)


def aces_inv(y):
    z = np.clip(y, 0, 0.999) @ np.linalg.inv(ACES_OUT).T
    A, B, C = 1 - 0.983729 * z, 0.0245786 - 0.432951 * z, -0.000090537 - 0.238081 * z
    v = (-B + np.sqrt(np.maximum(B * B - 4 * A * C, 0))) / (2 * A)
    return np.maximum(v @ np.linalg.inv(ACES_IN).T * 0.6, 0)


def neutral(c):
    x = c.min(-1, keepdims=True)
    off = np.where(x < 0.08, x - 6.25 * x * x, 0.04)
    c = c - off
    peak = c.max(-1, keepdims=True)
    s0, d = 0.76, 0.24
    newp = 1 - d * d / (peak + d - s0)
    g = 1 - 1 / (0.15 * (peak - newp) + 1)
    comp = c * (newp / np.maximum(peak, 1e-6))
    comp = comp * (1 - g) + newp * g
    return np.clip(np.where(peak < s0, c, comp), 0, 1)


def agx(c):
    c = np.maximum((c @ SRGB_TO_REC2020.T) @ AGX_IN.T, 1e-10)
    c = np.clip((np.log2(c) + 12.47393) / (4.026069 + 12.47393), 0, 1)
    x2 = c * c
    x4 = x2 * x2
    c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + 0.4298 * x2 + 0.1191 * c - 0.00232
    c = np.power(np.maximum(c @ AGX_OUT.T, 0), 2.2) @ REC2020_TO_SRGB.T
    return np.clip(c, 0, 1)


TONE = {"aces": aces, "neutral": neutral, "agx": agx}


def vig(shape, g):
    h, w = shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    q = np.stack([((xx + 0.5) / w - 0.5) * (w / h) * 1.6, ((yy + 0.5) / h - 0.5) * 1.6], -1)
    v = ss(1 - g["vsoft"], 1 + g["vsoft"] * 0.5, np.linalg.norm(q, axis=-1))
    return (1 - g["vig"] * v)[..., None]


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def load_grade(src):
    if os.path.exists(src):
        d = json.load(open(src, encoding="utf-8"))
        d = d.get("engine_looks", {}).get("paper_diorama3d", d)
        g = d.get("grade", d)
    else:
        d = {}
        g = json.loads(src)
    v = d.get("vignette", {}) if isinstance(d, dict) else {}
    return {"lift": g.get("lift", 0.0), "gamma": g.get("gamma", 1.0), "gain": g.get("gain", 1.0), "sat": g.get("saturation", g.get("sat", 1.0)),
            "warmS": np.array(g.get("warm_shadows", [0, 0, 0]), float), "warmH": np.array(g.get("warm_highlights", [0, 0, 0]), float),
            "exposure": g.get("exposure", 1.0), "tone": g.get("tone", "aces"),
            "vig": g.get("vig", v.get("strength", 0.0)), "vsoft": g.get("vsoft", v.get("softness", 0.5))}


def merge(g, over):
    """over: look-file style keys (saturation, warm_shadows, vignette strength as vig ...)"""
    out = dict(g)
    for k, v in over.items():
        k = {"saturation": "sat", "warm_shadows": "warmS", "warm_highlights": "warmH"}.get(k, k)
        out[k] = np.array(v, float) if isinstance(v, list) else v
    return out


def grade(c0, g):
    c = g["lift"] + c0 * (g["gain"] - g["lift"])
    c = np.power(np.maximum(c, 0), 1 / g["gamma"])
    l = (c @ W8)[..., None]
    c = l + (c - l) * g["sat"]
    c = c + g["warmS"] * (1 - ss(0, 0.5, l)) + g["warmH"] * ss(0.5, 1, l)
    if g.get("vig", 0):
        c = c * vig(c.shape, g)
    return np.clip(c, 0, 1)


def ungrade(c, g):
    """display picture (0..1 RGB) -> pre-grade picture, inverting grade() (2 fixed-point passes for the tint's l)."""
    if g.get("vig", 0):
        c = c / np.maximum(vig(c.shape, g), 1e-3)
    x = c.copy()
    for _ in range(3):
        l = (x @ W8)[..., None]
        cs = c - g["warmS"] * (1 - ss(0, 0.5, l)) - g["warmH"] * ss(0.5, 1, l)
        x = cs
    l = (x @ W8)[..., None]
    cg = l + (x - l) / g["sat"]
    cg = np.power(np.maximum(cg, 0), g["gamma"])
    return (cg - g["lift"]) / (g["gain"] - g["lift"])


def scene_linear(display, g):
    """display picture -> scene-linear radiance BEFORE exposure (inverts grade, ACES and exposure)."""
    c0 = np.clip(ungrade(display, g), 0, 1)
    return aces_inv(np.power(c0, 2.2)) / g["exposure"]


def render(lin, g):
    """scene-linear -> display picture with exposure, tone mapper and grade of g (bloom not simulated)."""
    t = TONE[g["tone"]](lin * g["exposure"])
    return grade(np.power(t, 1 / 2.2), g)


def rgb01(path, w=270, h=480):
    im = cv2.resize(cv2.imread(path), (w, h), interpolation=cv2.INTER_AREA)
    return im[:, :, ::-1].astype(np.float32) / 255


def lab(c):
    u8 = (np.clip(c, 0, 1) * 255 + 0.5).astype(np.uint8)
    x = cv2.cvtColor(u8[:, :, ::-1].copy(), cv2.COLOR_BGR2LAB).reshape(-1, 3).astype(np.float32)
    return x * [100 / 255, 1, 1] - [0, 128, 128]


def swd(a, b):
    pa, pb = a @ DIRS.T, b @ DIRS.T
    pa.sort(axis=0)
    pb.sort(axis=0)
    return float(np.abs(pa - pb).mean())


def by_name(d):
    return {os.path.splitext(os.path.basename(f))[0]: f for f in files(d)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--src", required=True, action="append", dest="src_all")
    ap.add_argument("--tones", default="aces,neutral,agx")
    ap.add_argument("--from", dest="frm", required=True)
    ap.add_argument("--to")
    ap.add_argument("--truth")
    ap.add_argument("--ref")
    ap.add_argument("--validate", action="store_true")
    ap.add_argument("--optimise", action="store_true")
    ap.add_argument("--probes", default="")
    ap.add_argument("--json")
    a = ap.parse_args()
    g0 = load_grade(a.frm)
    a.src = a.src_all[0]
    src = by_name(a.src)
    pick = [p for p in src if not a.probes or any(p.startswith(q) for q in a.probes.split(","))]
    if a.validate:
        g1 = merge(g0, json.loads(a.to))
        tru = by_name(a.truth)
        print(f"{'probe':<18}{'|sim-real| RGB':>15}{'|src-real| RGB':>15}{'sim L50':>9}{'real L50':>9}")
        for p in pick:
            s = rgb01(src[p])
            sim = render(scene_linear(s, g0), g1)
            real = rgb01(tru[p])
            print(f"{p:<18}{np.abs(sim - real).mean() * 255:15.2f}{np.abs(s - real).mean() * 255:15.2f}{np.median(lab(sim)[:, 0]):9.1f}{np.median(lab(real)[:, 0]):9.1f}")
        return
    if a.optimise:
        # coordinate descent over tone mapper, exposure, lift, gamma, gain, saturation; every --src set counts equally
        ref = by_name(a.ref)
        sets = []
        for d in a.src_all:
            ps = by_name(d)
            for p in ps:
                if p in ref and (not a.probes or any(p.startswith(q) for q in a.probes.split(","))):
                    sets.append((os.path.basename(os.path.normpath(d)), p, scene_linear(rgb01(ps[p], 135, 240), g0), lab(rgb01(ref[p], 135, 240))[::2]))
        def score(g):
            return [swd(lab(render(lin, g))[::2], r) for _, _, lin, r in sets]
        base = score(g0)
        steps = {"exposure": [0.7, 0.85, 1.0, 1.15, 1.3, 1.5, 1.75], "lift": [0.04, 0.08, 0.11, 0.14, 0.18], "gamma": [0.9, 1.0, 1.1, 1.2],
                 "gain": [0.9, 0.95, 1.0, 1.05, 1.12], "sat": [1.0, 1.2, 1.45, 1.7],
                 # warm tints as a scale of the current ones (T012: fixture B rendered b* +6..+9 above the reference)
                 "warmH": [g0["warmH"] * f for f in (0.0, 0.5, 1.0)], "warmS": [g0["warmS"] * f for f in (0.0, 0.5, 1.0)]}
        results = {}
        for tone in a.tones.split(","):
            g = {**g0, "tone": tone}
            s = score(g)
            for _ in range(2):
                for k, vals in steps.items():
                    for v in vals:
                        t = {**g, k: v}
                        ts = score(t)
                        if np.mean(ts) < np.mean(s) - 1e-6:
                            g, s = t, ts
            results[tone] = (g, s)
            print(f"[{tone}] mean {np.mean(s):.2f}  exposure {g['exposure']} lift {g['lift']} gamma {g['gamma']} gain {g['gain']} sat {g['sat']} warmH {np.round(g['warmH'], 3).tolist()} warmS {np.round(g['warmS'], 3).tolist()}", flush=True)
        print(f"{'set/probe':<34}{'now':>7}" + "".join(f"{t:>9}" for t in results))
        for i, (sn, p, _, _) in enumerate(sets):
            print(f"{sn[:14] + '/' + p:<34}{base[i]:7.2f}" + "".join(f"{results[t][1][i]:9.2f}" for t in results))
        print(f"{'mean':<34}{np.mean(base):7.2f}" + "".join(f"{np.mean(results[t][1]):9.2f}" for t in results))
        if a.json:
            json.dump({"sets": [(sn, p) for sn, p, _, _ in sets], "now": base,
                       "results": {t: {"score": s, "grade": {k: (v.tolist() if hasattr(v, "tolist") else v) for k, v in g.items()}} for t, (g, s) in results.items()}},
                      open(a.json, "w"), indent=1)

if __name__ == "__main__":
    main()
