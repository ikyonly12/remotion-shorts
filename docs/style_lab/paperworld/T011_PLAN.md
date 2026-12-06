# T011 plan (written BEFORE the cloud job; predictions are pre-registered and may not be edited after the run)

Rule from the user (2026-12-06): no guessing; T001-T010 changed too little; T011 uses a different story with diverse
world building; only ONE T job.

## 1. What the evidence says (measured locally on files that already exist, no render)

Tools (new, `.agents/skills/style-lab/scripts/`): `gap_audit.py` (how much of the gap a grade can close),
`albedo_model.py` (set colour -> rendered colour, calibrated on real renders), `regrade.py` (exact offline re-grade).

| fact | number | source |
|---|---|---|
| T001 -> T010 moved the image only part of the way to the reference | 19-60 % per probe | gap_audit `moved` |
| Even a PERFECT global grade leaves a large gap | residual 3.0-6.5 (from 5.5-15.5) | gap_audit `dist_graded` |
| The set does not contain the reference colours | palette_gap 10-17 Lab | gap_audit |
| The grade each probe needs points in OPPOSITE directions | night db -25, transition db +31 / da +17, wide dL +28, interior db -11 | per-probe Lab shift |
| -> one global grade can never fit all probes; this is why T001-T010 stalled | | |
| Set colour predicts the rendered result | leave-one-probe-out error 0.82 mean / 1.32 max (distances 5-15) | albedo_model LOO, day probes |
| The current light+grade maps paper L to about 0.58 L + 15 | cream paper L 90-100 renders median L 69, p90 L 83; ref p90 86, p99 93 | albedo_model, direct bins |
| Ten iterations raised the white ceiling by 6 L only | white paper -> L 66 (T001) -> 72.5 (T010) | albedo fit per past variant |
| The offline re-grade is exact enough to replace a cloud sweep of grade numbers | sim vs real 0.9-1.0 /255, effect size 4-6 /255 | regrade --validate vs T010 gain100 |

Conclusion: the remaining gap is mainly DESIGN (each world needs its own palette and its own dominant surface), plus a
TONAL CEILING (whites too low). Grade numbers are now tuned offline (regrade.py), never in a cloud job.

## 2. Fixture B (new story, six worlds)

`src/lab/paperworld/scene_b.json` + `fixtureB.ts`, prop `fixture: "B"`. The same 7 probe names and frames as A.
Story: a girl's kite breaks loose at the warung; she follows it over the roofs, through the surau, the night market,
a sunset gate, and finds it on the hill. Two puppets (girl, vendor with caping). Places: warung (close stage, warm
wall), atap (roofs under a huge pale sky), surau (white walls, sage dado, blue door), pasar_malam (night: a BLUE
painted stage lit by warm bulbs, not a darkened day set), gerbang (orange/mustard stripes, sun rays, glowing gate),
bukit (sage hill, navy arch, card "LAYANGAN pulang").
Paper colours: the albedo model was inverted on each reference probe's k-means palette (target render colour ->
needed paper colour), then the predicted render of B was checked and adjusted once. Look file: UNCHANGED, so the
only variable between A and B is the set design.
Gates (local): qa_paperworld (now also checks `extra_scenes`), qa_continuity scene_b (8 rules), qa_paperlab_framing
(14 probes: A and B).

## 3. Look numbers: tuned offline, result = keep the current look

`regrade.py` (validated: grade sim vs real 0.9-1.0 /255; exposure 1.0->1.15 sim vs real 0.9-2.3 /255; vignette
0.28->0 sim vs real 0.5-1.2 /255) searched tone mapper (ACES / Neutral / AgX) x exposure x lift / gamma / gain /
saturation, jointly on A (real T010 renders) and B (predicted), day probes:

| | now | best ACES | best Neutral | best AgX |
|---|---|---|---|---|
| mean distance (A real + B predicted, 10 probes) | 7.43 | 7.41 (exp 1.3, lift 0.11) | 7.51 | 7.49 |

Grid-only grade on A (108 combos): 9.72 -> 9.49. No look change is worth a cloud variant: the look is at its optimum
for these sets. The earlier idea "lift the white ceiling with exposure/tone" is REJECTED by this data (exposure 1.3
makes A 02_wide worse, 15.5 -> 16.1): any global curve that lifts whites lifts everything.

## 4. The one job: variants (sweep `sweeps/T011_fixtureB_design.json`)

| id | props | question it answers |
|---|---|---|
| A_ctrl | `{}` | control: did today's code change alter fixture A? |
| B | `{fixture: "B"}` | does model-chosen set design close the gap, as predicted? |
| B_alt | `{fixture: "B", palette: "alt"}` | same staging, intuitive colours: is the palette or the staging doing the work? and does the model predict colours it did not choose? |

## 5. Pre-registered predictions and pass criteria

Distances at the albedo_model scale (36x64, ours and reference), measured after the job by running
`albedo_model.py --fit-render <A_ctrl stills> --predict ...` replaced by real stills at the same scale
(`T011_pred_B.json`, `T011_pred_Balt.json` hold the predictions, written before the job).

| probe | A real (T010) | B predicted | B pass if real <= | B_alt predicted | model validated? |
|---|---|---|---|---|---|
| 01_hero_closeup | 9.39 | 3.10 | 4.6 | 6.44 | yes (LOO) |
| 02_wide_world | 15.37 | 6.44 | 7.9 | 7.70 | yes |
| 03_interior | 8.84 | 6.63 | 8.1 | 8.41 | yes |
| 04_night | 13.00 | 5.50 | 8.0 | 7.78 | NO (1 probe, in-sample) |
| 05_transition | 14.82 | 6.01 | 8.5 | 11.12 | NO (day model + approx flash) |
| 06_card | 5.34 | 4.44 | 5.9 | 8.48 | yes |
| 07_loop | 9.13 | 3.44 | 4.9 | 6.71 | yes |

Pass band = prediction + 1.5 (validated) / + 2.5 (unvalidated); 1.5 = largest LOO error, rounded up.
- A_ctrl vs T010 ngrade_a: mean |pixel diff| < 1.5 /255 on every probe (else today's change touched A: stop).
- Model check: |real - predicted| per probe for B AND B_alt (14 numbers). Validated probes must be within 2.5; the
  model is called wrong (and not used again) if 3 or more miss.
- Ranking check: B better than B_alt on >= 5 of 7 probes (palette effect), B_alt better than A on >= 4 of 7
  (staging effect). Both are predictions of the model, not facts yet.
- B global look_compare: no more metrics outside band than A_ctrl.
- gap_audit (270x480): B dist_now < A_ctrl dist_now on >= 5 of 7 probes.
What T011 can NOT decide: whether it looks right to the user. No probe becomes `pass` without the user's eyes.

## 6. Result (run 47556389236, 376 s wall; appended AFTER the job, predictions above untouched)
Full numbers: `T011_result.txt` (script `eval_T011.py`); sheet `review_T011.jpg` (rows: ref, A_ctrl, B, B_alt).
- A_ctrl == T010 to 0.00 /255: today's code did not touch fixture A. PASS
- B distance to reference (270x480, gap_audit): lower than A on 7/7 probes: 01 9.5->5.5, 02 15.5->5.2, 03 8.9->7.2,
  04 13.2->7.0, 05 14.8->5.4, 06 5.5->5.2, 07 9.2->5.4. PASS (pre-registered >= 5/7)
- B inside its pre-registered band on 5/7: 01 and 07 (close-up) FAIL (real 5.25/5.21 vs predicted 3.10/3.44).
- Model: 0 misses > 2.5 on validated probes; mean |err| 1.34, max 3.45 (B_alt transition, unvalidated). HOLDS
- Palette effect B < B_alt on 7/7, staging effect B_alt < A on 6/7. Both PASS.
- Global look_compare: B 2 metrics out of band (depth_ratio 6.41 vs 3.46, vignette 0.90 vs 1.11), A_ctrl 0. FAIL
- Eye (not a gate): black void strips under B 01/04/07 (and A 04/06 top) -> new check [PAPER_VOID_VISIBLE] (L148, renumbered L166 at the main merge),
  flags exactly those probes; night face too dark; the girl reads as a boy (hair cut-out looks like a cap);
  surau camera crops the hero and misses the door.
