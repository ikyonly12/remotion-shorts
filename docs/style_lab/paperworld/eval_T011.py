"""Score T011 against the criteria written in docs/style_lab/paperworld/T011_PLAN.md (before the job)."""
import json
import os
import sys

import cv2
import numpy as np

ROOT = sys.argv[1]
RUN = sys.argv[2]
sys.path.insert(0, os.path.join(ROOT, ".agents/skills/style-lab/scripts"))
from albedo_model import image_at, lab_of, swd  # noqa: E402
from gap_audit import load, swd as swd_big  # noqa: E402

P = ["01_hero_closeup", "02_wide_world", "03_interior", "04_night", "05_transition", "06_card", "07_loop"]
VALID = {"04_night": False, "05_transition": False}
probes = os.path.join(ROOT, "out/lab/paperworld", RUN, "probes")
ref = os.path.join(ROOT, "local/ref/paperworld")  # third-party frames: gitignored local copy only
t010 = os.path.join(ROOT, "out/lab/paperworld/47550928486/probes/ngrade_a")
pred = {v: {r["probe"]: r["pred"] for r in json.load(open(os.path.join(ROOT, f"docs/style_lab/paperworld/T011_pred_{v}.json")))["predict"]} for v in ("B", "Balt")}
A_T010 = {"01_hero_closeup": 9.39, "02_wide_world": 15.37, "03_interior": 8.84, "04_night": 13.00, "05_transition": 14.82, "06_card": 5.34, "07_loop": 9.13}
small = lambda d, p: lab_of(image_at(os.path.join(d, p + (".png" if d == ref else ".jpg")), 36, 64))

print("1) A_ctrl vs T010 ngrade_a, mean |pixel diff| /255 (pass < 1.5)")
ok1 = True
for p in P:
    a = cv2.imread(os.path.join(probes, "A_ctrl", p + ".jpg")).astype(np.float32)
    b = cv2.imread(os.path.join(t010, p + ".jpg")).astype(np.float32)
    if a.shape != b.shape:
        b = cv2.resize(b, (a.shape[1], a.shape[0]))
    d = float(np.abs(a - b).mean())
    ok1 &= d < 1.5
    print(f"   {p:<16} {d:5.2f} {'ok' if d < 1.5 else 'FAIL'}")

print("\n2) distance to reference at 36x64 (real vs predicted); B pass band = pred + 1.5 (validated) / + 2.5")
real = {"A_ctrl": {}, "B": {}, "B_alt": {}}
miss = 0
print(f"   {'probe':<16}{'A_ctrl':>7}{'B real':>8}{'B pred':>8}{'pass?':>7}{'Balt real':>10}{'Balt pred':>10}")
for p in P:
    r = small(ref, p)
    for v in real:
        real[v][p] = swd(small(os.path.join(probes, v), p), r)
    band = pred["B"][p] + (1.5 if VALID.get(p, True) else 2.5)
    for v, k in (("B", "B"), ("B_alt", "Balt")):
        if VALID.get(p, True) and abs(real[v][p] - pred[k][p]) > 2.5:
            miss += 1
    print(f"   {p:<16}{real['A_ctrl'][p]:7.2f}{real['B'][p]:8.2f}{pred['B'][p]:8.2f}{'ok' if real['B'][p] <= band else 'FAIL':>7}{real['B_alt'][p]:10.2f}{pred['Balt'][p]:10.2f}")
print(f"   model misses (> 2.5 on validated probes, B and B_alt): {miss}  -> model {'WRONG' if miss >= 3 else 'holds'}")
err = [real[v][p] - pred[k][p] for p in P for v, k in (("B", "B"), ("B_alt", "Balt"))]
print(f"   prediction error mean {np.mean(err):+.2f}, mean |err| {np.mean(np.abs(err)):.2f}, max |err| {np.max(np.abs(err)):.2f}")

print("\n3) ranking")
pal = sum(real["B"][p] < real["B_alt"][p] for p in P)
stg = sum(real["B_alt"][p] < real["A_ctrl"][p] for p in P)
print(f"   B better than B_alt (palette effect): {pal}/7 (pre-registered >= 5)")
print(f"   B_alt better than A_ctrl (staging effect): {stg}/7 (pre-registered >= 4)")

print("\n4) gap_audit scale (270x480): dist_now B vs A_ctrl (pre-registered: B lower on >= 5/7)")
wins = 0
for p in P:
    r = load(os.path.join(ref, p + ".png"))
    da = swd_big(load(os.path.join(probes, "A_ctrl", p + ".jpg")), r)
    db = swd_big(load(os.path.join(probes, "B", p + ".jpg")), r)
    dc = swd_big(load(os.path.join(probes, "B_alt", p + ".jpg")), r)
    wins += db < da
    print(f"   {p:<16} A_ctrl {da:6.2f}   B {db:6.2f}   B_alt {dc:6.2f}")
print(f"   B lower on {wins}/7")

print("\n5) global look_compare: metrics outside band per variant (pre-registered: B <= A_ctrl)")
for v in ("A_ctrl", "B", "B_alt"):
    js = os.path.join(ROOT, "out/lab/paperworld", RUN, f"look_{v}.json")
    if os.path.exists(js):
        r = json.load(open(js))
        bad = [k for k, m in r.items() if not m["ok"]]
        print(f"   {v:<7} {len(bad)} outside: {', '.join(bad) or '-'}")
