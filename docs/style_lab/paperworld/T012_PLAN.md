# T012 plan (written BEFORE the cloud job; predictions are pre-registered and may not be edited after the run)

User (2026-12-06): fix T011's defects; ONE T job left. Look file UNCHANGED (evidence below).

## 1. Every T011 defect -> measured cause -> fix -> local check that proves it (no render)

| T011 defect | measured cause | fix | local proof |
|---|---|---|---|
| black strips under B 01/04/07, top of A 04/06 | albedo ray map: B floors end before the camera (misses in the bottom rows); A cameras see over the tin rim / past the table | B: floors run past every camera; A: table 60x41 m + a navy paper room (back-side cylinder r 24) | `[PAPER_VOID_VISIBLE]` 0 findings on 14 probes (was 8) |
| night face too dark (B 04) | render: face L 26 vs day faces L 65-74, A night L 78; new face-light estimate: B night 0.31 = 16 % of the day median, A night 2.45 | paper lantern + practical light IN FRONT of the hero | new `[PAPER_FACE_DARK]` (L162): flags only B night before, passes after (1.62 = 86 %) |
| girl reads as a boy | short fringe = cap silhouette | `hairStyle: "bob"` (side locks, fringe, clip) in `src/core/paperPuppet.ts`; new `[PAPER_GENDER_CUE]` (L163): a gender f puppet without a cue throws | albedo map 135x240 viewed: bob + clip reads as a girl |
| surau crops the hero, misses the door | camera aimed at a blank wall; the arch was a window | back-wall arch is a blue door to the floor; high camera behind the hero walking to it (ref interior staging); frame contract `whole: ["door"]` | the first re-stage still cut the hero at the left edge (seen on the albedo map, head check passed) -> new `[PAPER_HERO_CROPPED]` (L164) flagged exactly it; re-aimed: pass (hero 0.47, feet in frame) |
| look_compare depth_ratio 6.41 vs 3.46 | one probe: B 02 wide 35.8 (blank sky band); albedo proxy reproduces it (29.4) | minaret into the sky, poles with sagging wires (a foreground fence was tried: proxy 0.48, dropped) | albedo proxy, see §3 |
| look_compare vignette 0.90 vs 1.11 | corners of B 01/05/07 are the void strips (0.71/0.65/0.65) | void fix | prediction only (lighting not in the proxy) |
| close-ups 01/07 missed the band (5.25 vs 3.10) | the model was fitted on fixture A; B's open sets render brighter and yellower (B 01 L 55 b 30 vs predicted 49/24) | refit on the REAL T011 B renders: LOO 0.44 (max 0.92); cross-palette check (fit B, predict B_alt colours it never saw) mean 0.58, max 1.35 | then `palette_opt.py` (new) recolours the set |

## 2. Look: offline re-optimised on REAL A + B renders -> keep
`regrade.py --optimise` (A_ctrl + B, day probes, ACES, + warm-tint scale): mean 7.68 -> 7.38 (-4 %), the best grade removes
warm highlights and lifts blacks; A 06 and A 01 get worse. Palette (set design) on B: day sum 26.65 -> 17.99 (-32 %).
The look stays; design is the lever.

## 3. Variants (sweep `sweeps/T012_fixes_palette.json`)
| id | props | question |
|---|---|---|
| A2 | `{}` | does closing A's void (navy room, colour chosen by the model over 8 candidates) behave as predicted? |
| B2 | `{fixture: "B"}` | do the defect fixes hold in a real render (void, night face, girl, surau)? |
| B3 | `{fixture: "B", palette: "t012"}` | does a palette chosen by `palette_opt.py` close the gap as predicted? |

## 4. Pre-registered predictions (36x64 distance to the reference, albedo_model scale)
Model: B variants = fitted on T011 B real renders; A2 = fitted on T011 A_ctrl. `*` = unvalidated (night: one probe,
new lantern light not in the model; transition: flash).

| probe | T011 B real | B2 pred | B3 pred | A2 pred | T011 A real |
|---|---|---|---|---|---|
| 01_hero_closeup | 5.25 | 5.39 | 3.07 | 8.50 | 9.39 |
| 02_wide_world | 4.80 | 5.27 | 4.21 | 14.43 | 15.37 |
| 03_interior | 7.05 | 4.68 | 3.60 | 9.39 | 8.84 |
| 04_night * | 6.85 | 7.43 | 7.43 | 13.08 | 13.00 |
| 05_transition * | 5.20 | 4.85 | 4.85 | 15.58 | 14.82 |
| 06_card | 4.93 | 4.98 | 3.62 | 6.23 | 5.34 |
| 07_loop | 5.21 | 5.72 | 3.42 | 8.35 | 9.13 |

Pass criteria:
1. Model: |real - pred| <= 1.5 on validated probes (B2, B3, A2: 15 numbers). Model called wrong if 3+ miss.
2. Palette: B3 < B2 on >= 4 of the 5 day probes, and B3 day mean <= 3.58 + 1.5 = 5.1.
3. Void: share of pixels with luma < 40 in the top + bottom 10 % bands <= 5 % on every DAY probe of every variant
   (T011: A 02 14 %, A 06 32 %, B 01 48 %, B 07 50 %; reference <= 3.6 %). Night excluded (dark floor is legitimate).
4. Night face (B2, B3 04): face L >= 50 (T011 26). Predicted from the face-light estimate: 55-70.
5. look_compare: B3 metrics out of band <= 1 (T011 B: 2). depth_ratio: see §5.
6. gap_audit (270x480): B3 lower than T011 B on >= 4 of 7 probes.
What T012 can NOT decide: whether it looks right. No probe becomes `pass` without the user's eyes.

## 5. depth_ratio proxy (albedo map 135x240, no lights; T011 proxy vs real: 29.4/35.8 on the wide, others within ~1)
| | 01 | 02 | 03 | 04 | 05 | 06 | 07 | mean |
|---|---|---|---|---|---|---|---|---|
| T011 B proxy / real | 3.22 / 2.45 | 29.4 / 35.8 | 1.52 / 0.91 | 1.62 / 1.02 | 2.26 / 1.72 | 1.14 / 0.86 | 2.36 / 2.16 | - / 6.41 |
| B3 proxy (T012) | 2.73 | 0.58 | 0.45* | 1.62 | 2.21 | 1.05 | 2.14 | 1.54 |
| A2 proxy (T012) | 2.74 | 8.51 | 3.25 | 1.30 | 0.82 | 2.07 | 3.00 | 3.10 |
`*` before the last surau re-aim. Real is about 0.75 x proxy on B, so B3 real depth_ratio is predicted about 1.2, just
BELOW the band (ref 3.46, rel 0.6 -> 1.38-5.54): the wide is fixed (35.8 -> ~0.5) but B's close-ups stay sharper at
the edges than the reference's (ref 01 10.4, 07 7.3: strong background blur). Pre-registered: B3 depth_ratio FAILS
low; vignette predicted inside band once the corners are not void. Criterion 5 therefore expects exactly 1 metric
out (depth_ratio) or 0.

## 6. Result (run 47619573618, 401 s wall; appended AFTER the job, predictions above untouched)
Full numbers: `T012_result.txt` (script `eval_T012.py`); sheet `review_T012.jpg` (rows: ref, A2, B2, B3).
1. Model: 2 misses > 1.5, both the re-staged surau (B2 6.88 vs 4.68, B3 7.53 vs 3.60); all other 13 validated
   numbers within 1.5 (mean |err| 0.81). Holds (< 3 misses), but it CANNOT predict a new camera/light layout: the
   high surau camera sees the door wall in the side wall's shadow, which an albedo-only model does not know.
2. Palette: B3 < B2 on 4/5 day probes, B3 day mean 4.38 (<= 5.1). PASS. Close-ups now hit the prediction
   (01 3.08 vs 3.07, 07 3.31 vs 3.42), unlike T011.
3. Void: 0.0 % dark edge bands on every day probe of A2, B2, B3 (T011 up to 50 %). PASS
4. Night face: L 58.8 in B2 and B3 (T011 26; predicted 55-70). PASS
5. look_compare: A2 0, B2 0, B3 1 outside band (luma_p99 199 vs 213: whites too low). depth_ratio came out INSIDE
   the band (B3 3.22) although the proxy predicted ~1.2: the albedo proxy for depth_ratio is NOT reliable once DoF
   and shadows dominate the border; do not use it again without calibration. The pre-registered "only depth_ratio"
   is therefore wrong in kind; count criterion (<= 1) PASS.
6. gap_audit 270x480: B3 lower than T011 B on 5/7 (01 5.45->3.31, 02 5.17->3.79, 05 5.40->4.36, 06 5.18->4.42,
   07 5.42->3.43); worse on 03 (7.16->7.60) and 04 (7.02->7.34). PASS
Eye (not a gate): girl reads as a girl; night face lit by the lantern; no black strips. Surau: hero too large and
the door wall in shadow (the miss in 1). B3 is greyer than B2 (whites low, matches 5).
