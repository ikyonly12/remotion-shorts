# Gate audit — tiba-tiba-desember (2026-12-07)

Question from the user: the gates feel like trash — what are they even for, and
which ones should be deleted? This audit answers from this episode's data only:
R1 stills 51/59, R2 82/28, R3 55/55 + 25/25, preflight baseline (8 red items),
fix round, micro-fix. No gate is killed on vibes; every verdict below cites
what the gate did or did not do on this episode.

## Verdicts

### KEEP — caught a real defect this episode

| Gate | Evidence this episode |
|---|---|
| `qa_prop_readability` | Baseline FAIL: sandal 6 px. R1 confirmed the sandal twist unreadable. Real catch. |
| `qa_camera` | Baseline 6 fails → 0 after fix. Real camera issues. (Blind spot below: phantom-head data.) |
| `qa_sightline` | 161 → 0 during build. Real sightline blocks caught before stills. |
| `qa_breakdown` | 66 declaration violations → 0. Real contract violations. |
| `qa_floor_plan` | `NO_CROSS_AXIS` → fixed with 1 cross-axis shot (S2 west-wall wide). Real catch. |
| `qa_lipsync` | 2 FAIL → WARN; root cause pronounce `regroup()` tag leak (L-MUS-015). Real catch. |
| `qa_shot_contrast` | 11 weak cuts = CORRECT signal (locked-off montage has no contrast by design). Waiver path L-MUS-017, not a gate failure. |
| `qa_occlusion` | Baseline 20 fails were a GATE BUG (missing `updateMatrixWorld` before street-box extraction), fixed with 1 line; 0/0 after, adu-sawer still 0/0. Gate was broken, now fixed — keep the fixed gate. |
| `qa_stills_checklist` (generator + human review) | Generator bug: 19/28 R2 fails were false (kind `balai` → outdoor checks on interiors, no `n/a` verdict) — fixed L-MUS-020. The human review itself caught all 4 real R2 defects. Keep the fixed generator; the review is the last guard. |

### KEEP — flag was correct, the DATA was wrong

| Gate | Evidence this episode |
|---|---|
| `qa_cast_gender` | Flagged Bu Siti → male voice (2 fails → 0). Audio was correct; the declarative voice fields were wrong. The gate did its job; the declaration lied. Same pattern as L-MUS-019. |

### KEEP — no signal this episode, proven by a prior episode

| Gate | Prior proof |
|---|---|
| `qa_edu_cutaway` | harbolnas edu redesign (L152–L156). Edu board S23 verified in stills this episode. |
| `qa_rider_grip` | mau-uduk-gak hands-off-handlebars (L-MUS-009). No rider in this episode — nothing to check. |
| `qa_wide_readability` | mau-uduk-gak floating canopy balls (L-MUS-010). Passed this episode. |

### KEEP — preventive / contract (passed throughout; silence = the build was correct on that axis)

`qa_world_audit`, `qa_world_collapse`, `qa_set_logic`, `qa_set_novelty`,
`qa_archetype`, `qa_scale`, `qa_transitions`, `qa_blueprint`,
`qa_story_variety`, `qa_far_field`, `qa_site_plan`, `qa_scene_physics`,
`qa_contract`, `qa_voice_acting`, `test_subtitles`, `tsc`, `eslint`.
A smoke alarm that did not go off is not a broken alarm. These run in
~4–5 min total (qa_contract cached: 2m19s → 14.6s); they did not cause the
8.5 h episode — the fix rounds and the 2.3 h decision stall did.

### KILL — none

No gate earns KILL on this episode's evidence. Every gate either caught
something real, was already fixed (occlusion, checklist generator), or was
right and fed wrong data (cast_gender). Killing a gate on one silent episode
would remove protection against a whole defect class.

## What the gates COULD NOT see (the real finding)

Every defect that reached stills shares one pattern: **gates read
declarations; the defect was only visible in pixels, or the declaration
was wrong.**

| R1/R2 defect | Why every gate passed |
|---|---|
| (A) Montage months indistinguishable | No gate checks "12 variants distinguishable". Calendar prop passed (readable as a prop); light profile passed (twoTone shader ignores sun color, so `profileOverride` changed nothing). |
| (B) S24 plain orange frame (orbit through roof) | `qa_sightline` path sweep passed: raycast from inside a FrontSide shell does not hit the shell, and the Box3 proximity check is deliberately disabled (S11 clean close-up sits inside a house AABB). No gate checks "camera enclosed in a shell". |
| (D) Face crops in ~7 close-ups | G11 + breakdown framing projected a PHANTOM standing head (1.48 m); rendered seated head was ~1.04 m (L-MUS-019). Gates verified the wrong height. |
| (E) S1 calendar clipped ("EM") | Prop gate passed the calendar; the clip happened at the frame edge in specific frames only. |
| R2: book pages EMPTY | `qa_prop_readability` checks the prop exists and is big enough — not that its pages have real content. |
| R2: writing action invisible | Staging (hands not on book) — no static check stages an action. |
| R2: S17 head cropped (NEW) | Fix-round REGRESSION: the lean→idle pose change moved the head; nothing re-checked the changed shot before R2 stills. |
| R2: light_pair ×4 | Pair declared in plan, never filmed. No static gate checks "declared pair appears in ≥1 shot". |

## What covers the blind spots (implemented in this overhaul)

1. **Local pre-viz (Muse only, L-MUS-021)** — the builder sees rendered
   frames DURING the build. Every defect in the table above is visible in
   one 270×480 frame in ~80 s. Stills grid 3×3 stays the last guard.
2. **Pre-build checklist (L-MUS-023)** — declarations must match the world
   BEFORE building: seated `headHeight` == world's seated head centre;
   hero-prop content must be real (not blank); each declared light pair
   must be named in ≥1 shot; orbit paths must be checked against roof/wall
   geometry (probe, not a new hard gate).
3. **`scripts/prebuild_probe.mjs`** (advisory, exit 0) — NDC head-box probe
   + camera-enclosure raycast probe for shots the pre-viz set does not cover.
4. **Fix-round rule (L-MUS-023)** — any shot changed by a fix round is
   re-verified with pre-viz BEFORE re-stills. S17 was a fix-round
   regression; it must never reach a cloud round again.

## Gate probation rule (standing, from this audit)

A gate that false-positives in an episode MUST be fixed or disabled before
the next episode's preflight. A gate with false positives in 2 episodes is
removed from preflight until proven fixed by its `--self-test`. This is the
mechanism that enforces "unproven → delete" going forward — no gate is
carried on trust.
