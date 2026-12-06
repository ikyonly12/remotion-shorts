# Audit of this workflow (2026-12-05): is it complete, is it the most efficient?

Method: compared the proposed workflow with what the repo already has, with the time lost in the last session
(git history of the studio: 11 commits in ~3.5 h, 3 of them fixes found only after a render), and with outside
practice (eval-driven development: Braintrust, Data Science Dojo; animation review practice: compare the last frame
of a shot with the first of the next, test one hard representative shot before converting everything). The outside
sources are mostly vendor/practitioner content, not studies: used as direction, not proof.

## Already in the repo (reuse, do not rebuild)
- Gates with CODE + FIX lines, `learn` lessons wired to gates (L141 rule: a lesson must name its gate), stills
  checklists, repetition and palette audits, cloud render with a checklist gate, LLM_COMMS protocol, skill sync with a
  private-name denylist, generated agent files (CLAUDE/AGENTS/GEMINI/cursorrules) in the paper studio.

## Gaps found in the first version of the workflow, and the fix applied in this skill
| gap | consequence | fix in the skill |
|---|---|---|
| tied to one style (the 2.5D paper engine) | useless for 3D and for the next channels | process separated from style; every style plugs in through a STYLE CARD |
| fast loop assumed local rendering | the toon/3D engine FORBIDS local WebGL render | tiers T0-T3 where each tier says local or cloud per style card |
| no measurable target | "flat" stays an opinion; tuning can go in circles | `video_bench.py` + reference JSON + per-genre bands |
| tuning and production mixed | look parameters drift episode by episode | look-dev stage S2 and a style LOCK S3 |
| continuity left to the eye | a character vanished from a shot and no gate noticed | data-level continuity rules with CODEs, engine-independent |
| no rule for non-vision models | a text-only model cannot judge a contact sheet | gates + numbers carry the weight; humans/vision only at S2/S3 |
| no stop rule | repeated attempts on one symptom | "two failed attempts = stop and write why" |
| feedback arrived drip by drip | many renders, many rewrites | batch feedback, checklist with a check per item |
| no concrete tuning procedure (found by the user, 2026-12-05: "where is the tuning workflow?") | the skill said "look-dev" in one line; models would tune by feel | `TUNING_LOOP.md` (dimensions, probe set, sweeps, decision rule, log) + `look_compare.py` + `TUNING_LOG_TEMPLATE.md` |
| regression suite too early | the target moves while a style is unstable | suite after S3 lock only |

## What is deliberately NOT included (efficiency)
- No new heavy tooling, no database, no model-specific features. Two scripts (`video_bench.py`, `look_compare.py`), the style's own
  gates and four templates.
- No full-episode regression suite before a lock.
- No automatic visual diffing of finished films: continuity is checked on data; pixels are measured only for motion and look metrics (tone, colour, detail, depth, light, grain).

## Still open (honest)
- Continuity module implemented: `scripts/qa_continuity.mjs` (board rules + paper-world adapter, `--self-test`). Other styles
  still need their own adapter. Sweep stills (`render-stills.yml` input `sweep`) and the trial-clip path
  (`check_and_render.py --stage clip`) now exist (lessons L167/L168).
- Reference numbers come from ONE 30 s reference video. Bands should be refreshed when more references are collected.
- Motion numbers say how fast things move, not whether it is pleasant: taste stays with the user.
