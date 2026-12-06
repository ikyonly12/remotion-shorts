"""Score T012 against the criteria written in docs/style_lab/paperworld/T012_PLAN.md (before the job).
usage: python docs/style_lab/paperworld/eval_T012.py <repo root> <run id>"""
import json
import os
import sys

import cv2
import numpy as np

ROOT, RUN = sys.argv[1], sys.argv[2]
sys.path.insert(0, os.path.join(ROOT, ".agents/skills/style-lab/scripts"))
from albedo_model import image_at, lab_of, swd  # noqa: E402
from gap_audit import load, swd as swd_big  # noqa: E402

P = ["01_hero_closeup", "02_wide_world", "03_interior", "04_night", "05_transition", "06_card", "07_loop"]
DAY = ["01_hero_closeup", "02_wide_world", "03_interior", "06_card", "07_loop"]
VALID = set(DAY)
D = os.path.join(ROOT, "docs/style_lab/paperworld")
probes = os.path.join(ROOT, "out/lab/paperworld", RUN, "probes")
t011 = os.path.join(ROOT, "out/lab/paperworld/47556389236/probes")
ref = os.path.join(ROOT, "local/ref/paperworld")  # third-party frames: gitignored local copy only
pred = {v: {r["probe"]: r["pred"] for r in json.load(open(os.path.join(D, f"T012_pred_{v}.json")))["predict"]} for v in ("A2", "B2", "B3")}
small = lambda d, p: lab_of(image_at(os.path.join(d, p + (".png" if d == ref else ".jpg")), 36, 64))
real = {v: {p: swd(small(os.path.join(probes, v), p), small(ref, p)) for p in P} for v in pred}
t11B = {p: swd(small(os.path.join(t011, "B"), p), small(ref, p)) for p in P}

print("1) model: real vs predicted distance (36x64); validated probes must be within 1.5")
miss = 0
print(f"   {'probe':<16}" + "".join(f"{v + ' real':>9}{v + ' pred':>9}" for v in pred))
for p in P:
    row = f"   {p:<16}"
    for v in pred:
        bad = p in VALID and abs(real[v][p] - pred[v][p]) > 1.5
        miss += bad
        row += f"{real[v][p]:9.2f}{pred[v][p]:9.2f}" + ("!" if bad else "")
    print(row)
err = [real[v][p] - pred[v][p] for v in pred for p in VALID]
print(f"   misses {miss} -> model {'WRONG' if miss >= 3 else 'holds'}; mean err {np.mean(err):+.2f}, mean |err| {np.mean(np.abs(err)):.2f}, max {np.max(np.abs(err)):.2f}")

print("\n2) palette: B3 < B2 on >= 4/5 day probes, B3 day mean <= 5.1")
wins = sum(real["B3"][p] < real["B2"][p] for p in DAY)
m = np.mean([real["B3"][p] for p in DAY])
print(f"   B3 < B2 on {wins}/5; B3 day mean {m:.2f} -> {'PASS' if wins >= 4 and m <= 5.1 else 'FAIL'}")

print("\n3) void: luma < 40 in the top + bottom 10 % bands <= 5 % on every day probe")
ok3 = True
for v in pred:
    r = []
    for p in DAY:
        g = cv2.cvtColor(cv2.resize(cv2.imread(os.path.join(probes, v, p + ".jpg")), (270, 480)), cv2.COLOR_BGR2GRAY)
        s = (np.vstack([g[:48], g[-48:]]) < 40).mean() * 100
        ok3 &= s <= 5
        r.append(f"{p[:2]}:{s:4.1f}")
    print(f"   {v:<3} " + " ".join(r))
print(f"   -> {'PASS' if ok3 else 'FAIL'}")

print("\n4) night face L (B2, B3 04_night) >= 50 (T011 26); head centre from the framing gate")
hx, hy, hh = -0.29, 0.09, 0.163  # fixture B 04_night head ndc + screen height (unchanged camera/cast)
for v in ("B2", "B3"):
    im = cv2.imread(os.path.join(probes, v, "04_night.jpg"))
    H, W = im.shape[:2]
    cx, cy, r = int((hx + 1) / 2 * W), int((1 - hy) / 2 * H), int(hh * H * 0.25)
    L = cv2.cvtColor(im[cy:cy + r, cx - r:cx + r], cv2.COLOR_BGR2LAB)[..., 0].astype(float) * 100 / 255
    print(f"   {v} face L {np.median(L):.1f} -> {'PASS' if np.median(L) >= 50 else 'FAIL'}")

print("\n5) global look_compare: metrics outside band (pre-registered: B3 only depth_ratio, or none)")
for v in pred:
    js = os.path.join(ROOT, "out/lab/paperworld", RUN, f"look_{v}.json")
    if os.path.exists(js):
        r = json.load(open(js))
        bad = [f"{k} {m['ours']:.2f} vs ref {m['ref']:.2f}" for k, m in r.items() if isinstance(m, dict) and not m.get("ok", True)]
        print(f"   {v:<3} {len(bad)} outside: {', '.join(bad) or '-'}")

print("\n6) gap_audit (270x480): B3 lower than T011 B on >= 4/7")
w6 = 0
for p in P:
    rr = load(os.path.join(ref, p + ".png"))
    a = swd_big(load(os.path.join(t011, "B", p + ".jpg")), rr)
    b = {v: swd_big(load(os.path.join(probes, v, p + ".jpg")), rr) for v in pred}
    w6 += b["B3"] < a
    print(f"   {p:<16} T011 B {a:6.2f}   " + "   ".join(f"{v} {b[v]:6.2f}" for v in pred) + f"   T011 A ref {swd_big(load(os.path.join(t011, 'A_ctrl', p + '.jpg')), rr):6.2f}")
print(f"   B3 lower on {w6}/7 -> {'PASS' if w6 >= 4 else 'FAIL'}")
