---
name: style-lab
description: >-
  Use when developing, tuning or adding a visual style, channel look or render pipeline (any engine), when a
  video looks flat, inconsistent or "not like the reference", when a user lists quality complaints, or before
  spending a cloud render. Gives the fast test loop, the style-lock stage, data-level continuity checks and the
  measurable reference benchmark. Style-agnostic and model-agnostic: files + commands only.
license: MIT
metadata:
  version: "1.0.0"
  cross_llm_portable: "true"
  scope: "process (how to develop a style), not a style itself"
---

# Style Lab: how to develop, tune and add styles without wasting time

This skill is the PROCESS. A style (toon 3D, paper world, a future channel look) plugs into it through a
**style card** (`references/STYLE_CARD_TEMPLATE.md`). Read the style's own rules too (its `AGENTS.md` / skill):
where they forbid something (e.g. local WebGL rendering), they win.

You can be any model or a human. Nothing here needs memory of a past chat: everything is a file or a command.

## The 8 rules (each one exists because we lost hours without it)

1. **Complaints become checks first.** When the user lists problems, write them as a numbered checklist, give each
   a check (a gate with a CODE and a `FIX:` line, or a measured number), THEN change code. Never "just fix it".
2. **Never produce an episode to test the system.** Test on the style's fixture scene (`STYLE_CARD` field
   `fixture`): a small board that contains every hard case. Episodes are for production only.
3. **Climb the tiers, never skip one** (cost grows 10x per tier):
   - T0 static gates, seconds, local: data checks, continuity, tempo, schema.
   - T1 stills batch of the fixture or the changed shots, minutes (local if the style allows, else cloud stills).
   - T2 a 3-6 s motion clip of the hardest shot, cloud or local per style rules. Run `video_bench.py` on it.
   - T3 full render. Only when T0-T2 are green. A render that fails on a bug T0/T1 could have caught is YOUR fault.
4. **Run what you wrote.** New code is not done until one real frame/clip went through it. "It compiles" and
   "the gate passes" do not count for visuals.
5. **Measure against the reference, do not argue.** Put the reference in the style card with its benchmark JSON
   (`scripts/video_bench.py`). A tuning step is good when a number moves toward the band, not when it "feels better".
   Taste is the user's call, once per iteration, on a T2/T3 result.
6. **One bug = one check.** Every defect the user finds becomes a continuity/tempo/look check in the style's gates
   and a case in the fixture, wired with a lesson (what / fix / gate / file). Fix the SYSTEM, not the episode.
7. **Two failed attempts = stop and write down why.** Do not loop on the same symptom. Write the hypothesis,
   what you measured, what you will try, then continue or ask the user.
8. **Batch the feedback.** One review per iteration: the user watches, sends everything at once; you answer with
   the checklist and the proof (numbers/stills) per item. No drip-feed of renders.

## The stages of a style

| stage | output | done when |
|---|---|---|
| S0 intake | checklist of complaints/requirements, each with a check | every item has a check or an explicit "taste, user decides" |
| S1 style card | `STYLE_CARD_<id>.md` filled from the template + reference benchmark JSON | no empty field; gaps are written as gaps |
| S2 look-dev | the fixture scene renders the look; parameters in ONE config file; follow `references/TUNING_LOOP.md` (one dimension per iteration, probe set, sweeps, `TUNING_LOG.md`) | every dimension inside its band, user nods at T2 |
| S3 style lock | version tag + frozen parameter file | episodes can no longer change look parameters (only a new style version can) |
| S4 production | episodes through the style's own pipeline | its gates pass, one T3 render |
| S5 learn | lessons wired to gates, card updated, audit rerun | no open "UNENFORCED" lesson |

A new channel = new style card + (maybe) new look parameters; it must not fork the engine.

## Data-level continuity (the part gates usually forget)

Continuity is checked on the DATA (the board/scene graph), never by eye, so a model that cannot see images is
stopped by the same rule. List and codes: `references/CONTINUITY_RULES.md`. Minimum set to implement in any style:
`CONT_CAST_ON_SCREEN`, `CONT_VEHICLE_RIDER`, `CONT_SCENE_TIME`, `CONT_PROP_STATE`, `CONT_COSTUME`,
`CONT_SCREEN_DIR`, `CONT_PLACE_CHANGE`, `CONT_LOOP`. Keep the check engine-independent (it reads the board, not pixels)
so it survives a change of renderer (2.5D -> 3D).

## Tuning a look (the S2 procedure)

Read `references/TUNING_LOOP.md`. In short: pick ONE dimension (motion, light, grade, material, depth of field, grain), change ONE
parameter group in the single look file, render the fixed probe set (one job; sweeps for several values), run
`look_compare.py` (stills) or `video_bench.py` (clip), KEEP only if the dimension moves toward the band and nothing else
leaves its band, log the row in `TUNING_LOG.md`. Target: an iteration in 15 minutes or less.

## Measuring a reference or a render

```
python .agents/skills/style-lab/scripts/video_bench.py out/x.mp4
python .agents/skills/style-lab/scripts/video_bench.py out/x.mp4 --against reference.mp4   # exit 1 outside the band
python .agents/skills/style-lab/scripts/look_compare.py --ref ref_frames_or_video --ours probe_frames_or_video --sheet sheet.jpg
```
`look_compare.py` scores tone, colour, detail, depth of field, light (vignette/highlights) and grain, and writes a
side-by-side sheet (reference left, ours right).
Metrics are fps/resolution independent: motion_energy, flow_pct_w_s (speed of things), camera_pct_w_s (speed of the
camera), parallax (depth feel), cut_rate, static_share, luma p1/p50/p99. Compare per genre: a sad slow story should be
slower than a funny reference ON PURPOSE; set per-genre bands in the style card instead of copying the reference blindly.

## Working with other models (shared repo)

- Start: `git fetch`, `python scripts/agent_guard.py status` (protocol `comms/README.md`; `LLM_COMMS.md` is a frozen archive), read the style card, run the style's `status`/`next` or its preflight.
- Every gate prints `CODE where: what` and `FIX:`; obey the FIX line, do not weaken the gate.
- Leave state in files: checklist, card, lessons, an entry in your own `comms/<id>.md` per push (`agent_guard.py log`). Never rely on "I remember".
- A model without vision still works: it trusts T0 gates and the benchmark numbers, and asks for a human/vision
  model only at the S2/S3 review.
- Keep private episode slugs, character names and the user's data OUT of this skill and its templates.

## Stop-doing list

Producing a video to find engine bugs. Re-running the one-shot QA to polish. Patching one episode for a system
bug. Shipping code that never ran. Several cloud renders in parallel (they delete each other's artifacts).
Building a regression suite before the style is stable (stabilise at S3 first).

## Adding a style or channel (checklist)

1. Copy `references/STYLE_CARD_TEMPLATE.md`; fill every field (unknown = write the experiment that finds out).
2. Benchmark the reference; write per-genre bands.
3. Build the fixture scene with every hard case in `CONTINUITY_RULES.md`.
4. Wire gates (reuse the continuity module; add style-specific ones); register each with a lesson.
5. Look-dev to S3 lock; only then produce episodes.
