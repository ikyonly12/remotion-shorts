# Tuning loop: how a look is tuned toward a reference (stage S2), step by step

Goal: reach the reference's look and motion with the FEWEST render round trips, with a record of every change, so any
model (or the user) can continue from the log. The loop works one dimension at a time and moves numbers, not feelings.

## 0. Prepare once per style
1. Style card filled (sections 2, 5, 9), reference benchmark saved (`video_bench.py --json`).
2. ONE parameter file holds every look parameter (name it in the card). Groups, so a change touches one group:
   `edge` (cut-edge colour/thickness) · `fibre` (paper grain scale/strength) · `light` (key angle/colour/intensity, fill,
   shadow softness) · `grade` (lift, gamma, gain, saturation, tint) · `dof` (focus range, blur) · `bloom` · `vignette` ·
   `grain` · `camera` (speed scale, easing). Episodes may NOT edit this file after the lock.
3. A PROBE SET: 5-8 fixed frames that never change between iterations (same scene, same camera, same time):
   hero close-up · wide world · interior · night · mid-transition · card/text · loop frame. Each probe is paired with a
   reference frame of the same kind (hand-picked) in `docs/style_lab/<style>/ref_frames/NN_<kind>.png` so comparisons
   are like-for-like.
4. Baseline: run the metrics once, save JSON, write the first row of `TUNING_LOG.md`.

## 0b. Before ANY cloud iteration: find where the gap is (no guessing)
Learned on paperworld3d T001-T010: ten cloud iterations of grade/light numbers moved the picture only 19-60 % of the
way, because most of the gap was in the SET, not in the look. Run these first; they read files only, no render:
1. `gap_audit.py --ref <ref_frames> --ours <probes> [--before <older probes>]`: per probe, how much a perfect global
   grade could close (grade_share), how far the set's colours are from the reference palette (palette_gap), and how
   far past iterations really moved (moved). If the probes need grade shifts in OPPOSITE directions (one bluer, one
   warmer), no global grade can fit them: change the sets/staging, not the look.
2. `regrade.py` (when the grade is the last colour step, as in paperworld3d): any grade / exposure / tone-mapper
   change is simulated exactly on frames already rendered (`--validate` against one real variant first, then
   `--optimise`). Grade numbers are tuned HERE, never in a cloud sweep.
3. `albedo_model.py` (needs an albedo dump of the fixture, e.g. `qa_paperlab_framing.mjs --albedo`): fits set colour
   -> rendered colour on real renders, checks itself leave-one-probe-out, predicts a new set's render and, inverted,
   tells which paper colour gives a target render colour. Design sets with it, then render once to confirm.
Write the predictions in the plan BEFORE the cloud job; the job confirms or refutes them.

## 1. Dimensions, tools, order (highest gap first; re-rank from the baseline numbers)
| dimension | what the viewer sees | metric / tool | parameter group |
|---|---|---|---|
| motion | flat vs alive | `video_bench.py` flow_pct_w_s, camera_pct_w_s, motion_energy, parallax (T2 clip) | `camera`, transitions |
| light | depth, mood, soft shadows | `look_compare.py` vignette, highlight_share, tone | `light`, `bloom`, `vignette` |
| tone/grade | colour script | `look_compare.py` luma p1/p50/p99, contrast_std, saturation, warmth, palette_overlap | `grade` |
| material | "is it paper?" | `look_compare.py` sharpness, edge_density + human check of the side-by-side sheet | `edge`, `fibre` |
| depth of field | focus falls off | `look_compare.py` depth_ratio | `dof` |
| grain | film/paper noise | `look_compare.py` grain | `grain` |
| characters | puppet quality | continuity gates + human review at checkpoints | rig files |
| typography | cards read | style gate (contrast, safe zone) | card styles |

Rule of order: motion first when its ratio to the reference is below the genre band (it is usually the biggest gap and
the cheapest to change), then light, then grade, then material.

## 2. One iteration (target: <= 15 min wall clock)
1. PICK one dimension (table order). Write in `TUNING_LOG.md`: hypothesis, the ONE parameter group, expected metric move.
2. CHANGE only that group in the parameter file. Several values to try? Do a SWEEP: render the same probe with 3-5
   values in ONE job (variant composition ids or a props list) and read a single contact sheet instead of 3-5 round trips.
3. T0: the style's static gates (and the continuity adapter). Red = stop, fix first.
4. T1: render the probe set (local if the style allows, else one cloud stills job, scale 0.5).
5. MEASURE: `look_compare.py --ref <ref_frames_dir> --ours <probe_dir> --sheet sheet.jpg --json run.json`
   (motion: T2 clip + `video_bench.py --against`).
6. DECIDE by numbers:
   - target dimension moved toward the band AND no other dimension left its band -> KEEP (commit the parameter file with
     the log row);
   - otherwise REVERT the parameter file and log why. Two failed attempts on one dimension -> STOP, write the diagnosis,
     change approach or ask the user (see SKILL rule 7).
7. When a dimension is inside its band, move on. When ALL are inside: send ONE batched review (sheet + T2 clip) to the
   user. Their taste decides the last 10 %; their notes become new rows/checks, not a new loop.
8. Lock (S3): tag the parameter file version, record who approved, freeze it.

## 3. Fair comparison (avoid fake gaps)
- The reference is often a compressed, smaller video: it is softer and has less grain than a clean render. Compare
  sharpness/grain/edge with `--tol 2`, or compare against a clean reference still if you have one.
- Compare like with like: a day wide shot against a day wide reference frame, never against a night close-up.
- Genre matters for motion: use the genre band from the style card, not the raw reference number.
- Metrics find what is OFF, they cannot say what is beautiful. Never claim "matches the reference" from numbers alone:
  say which dimensions are inside the band and which were judged by eye.

## 4. Without vision (text-only model)
Run steps 1-6 on numbers. Do not accept or reject a look by yourself at step 7: hand the sheet to a human or a vision
model, and attach the JSON.

## 5. Log (copy `TUNING_LOG_TEMPLATE.md`, one file per style, newest row last)
Every row: id, date, dimension, hypothesis, parameter group + old -> new, metrics before -> after (the 2-3 that matter),
verdict KEEP/REVERT, who. The log is the memory: a new model reads it instead of repeating experiments.

## 6. Time budget (write real numbers in the style card after the first two iterations)
T0 seconds · T1 probe job <= 5 min · T2 clip job <= 10 min · iteration <= 15 min. If an iteration takes longer, the
loop is wrong (too many probes, full renders, several dimensions at once): cut scope.
