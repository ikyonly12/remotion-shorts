---
name: paper-world
description: >-
  Use when making a paper-world (Nusantara papercraft diorama) short: a paper-plane journey over the giant
  Nusantara map to a folk-tale's place, an in-set title card, then into the tale, with narration and subtitles.
  You write ONE data file (a journey beat sheet, JSON) and run gates until they pass; you never edit engine code
  to make a video. Any model can follow it: files + commands only.
license: MIT
metadata:
  version: "1.3.0"
  cross_llm_portable: "true"
  scope: "production of paper-world journeys from data (the process of developing the style itself is skill style-lab)"
---

# Paper world: make a journey from data

The paper world is an engine (src/core/paper*.ts) driven by data (config/paper_*.json). A video is a **journey
beat sheet**: where the plane flies, the story beats, each shot's camera, who says what, the title card and which
tale shots follow. You write that sheet. The gates read it and say, with a code and a `FIX:` line, what to change.
Rendering is the very last step and is never yours to start without the user.

You can be any model or a human. Nothing here needs memory of an earlier chat.

## Rules (each one exists because time or money was lost without it)

1. **Data, not code.** Make the video by writing the sheet. If the sheet cannot say what you need, stop and tell
   the user which field is missing; do not patch `src/core/`. (New moods, pins, moves, cast or motifs are added in
   `config/paper_*.json` by the style owner, then they show up in the vocabulary below.)
2. **Never guess an id.** Every word the sheet takes comes from `node scripts/paper_contract.mjs` (live from the
   configs). A word that is not printed there does not exist.
3. **Gates before any render.** All gates below pass first. A render that shows a problem a gate could have
   caught is wasted.
4. **No render from you.** Local WebGL rendering is not allowed in this repo, and cloud renders need the user's
   yes. When the gates pass you hand the user the board (`--board`): a few chosen frames, never a full render
   for a test.
5. **Do not touch other agents' files.** Shared areas need a lock (`python scripts/agent_guard.py lock claim ...`,
   see AGENTS.md). Write your sheet in your own new file, e.g. `out/<your-name>/journey.json` while you work.
6. **Real voice costs money.** Narration with a paid TTS (ElevenLabs) waits for the user's yes; the gates use a
   proxy voice and need no TTS.

## The loop (T0, seconds, no render)

```bash
node scripts/paper_contract.mjs                                   # 1. the words you may use (pins, moods, moves, ...)
cp src/lab/paperworld/scene_journey.json out/me/journey.json      # 2. start from the working example
# 3. edit out/me/journey.json (contract: references/DATA_CONTRACT.md)
node scripts/qa_paper_journey.mjs --scene out/me/journey.json --marks     # 3b. after changing travel: the route's marks in seconds
node scripts/qa_paper_journey.mjs --scene out/me/journey.json     # 4. the journey gate; repeat 3-4 until PASS
node scripts/qa_paper_journey.mjs --scene out/me/journey.json --quality   # 5. composition / depth / cast probes
python3 scripts/qa_paper_voice.py --scene out/me/journey.json     # 6. narration audible over the score (proxy voice)
node scripts/qa_paper_journey.mjs --scene out/me/journey.json --board     # 7. the frames to show the user
```

Read every failing line: `[CODE] what is wrong — FIX: what to change`. Fix the sheet, not the gate. A sheet
mistake (shape, length, tiers, seam, arc, words, title card, marks) always fails the gate. Lines marked
`TODO(later phase)` are known engine work, not yours; they do not fail the gate.

**When a blocking code has no fix in the sheet** (you tried what its FIX line says, plus a different shot size,
angle, mood or timing, and it still fails): stop. Do not edit `src/core/` or `config/`. Tell the user the code,
the destination and what you tried; the style owner fixes the engine. Known today: `PAPER_FAR_EMPTY` on some
arrivals (Bali, parts of Kalimantan) — the landing set has too little in the far field for that place.

**Marks exist per route.** `--marks` prints the flight window `[0, duration_s]`, the set window and the marks
(`reveal`, `reveal_end`, `ta_cut`, `skip`, `cut`) in seconds. `skip` (the montage cut) is `null` on short routes;
a mood key at a mark the route lacks fails with `PAPER_TRAVEL_MARK`. Use seconds or a mark it printed.

**Map shots follow the plane.** While the plane flies (shots inside `[0, duration_s]`) the map camera is driven by
the route itself: `size`, `angle`, `view` and `anchor` there label the shot for the board and the story gates but
do not move the camera. Only shots in the landing set and the tale frame the camera by those fields.

A `[PAPER_JOURNEY_SCHEMA]` line means the sheet is missing a block or names a word that does not exist: compare
with `references/DATA_CONTRACT.md` and the vocabulary.

## Tales: build the world from the script (papercraft method)

A tale (tier C) is built from its own script, never from a template set. Read `references/PAPERCRAFT_METHOD.md`
before writing a tale brief: you derive the palette from the script, build every building, boat, tree and prop
from paper primitives (`box`, `card`, `stack`, `cyl`, `dome`, `prism`, `deck`, `stairs`, `layers`, `vfold`), give
each place its own biome, and run `node scripts/plan_tale.mjs --brief <brief>` until every craft and tale gate
passes. The 12 laws there each have a gate that reads data and geometry; no still is needed to judge them.

## Tales: direct them (the director layer)

A tale is directed before it is staged. Read `references/DIRECTING.md` before writing the beats: the brief carries
`direction` (logline, theme, question, whose story, setups that pay off) and every beat its job (`fn`), intensity
(`feel`) and reason (`why`). Then the staging that shows it: what each actor does, who moves or chases, how big a
giant is, where each place is, how the world changes. The gates hold for any tale (nothing in them names one):

| code | what it catches |
|---|---|
| `TALE_DIRECTION_MISSING`, `TALE_BEAT_FN_UNKNOWN` | no director layer, a beat without a job |
| `TALE_STRUCTURE`, `TALE_EMOTION_CURVE`, `TALE_CLIMAX_TOLD` | hook first, one climax that peaks and is acted, resolve last |
| `TALE_POV`, `TALE_SETUP_PAYOFF` | whose story it is stays on the stage; what is planted is shown paying off |
| `TALE_SPEAKER_PERSON` | the narrator speaking a character's line as "aku" |
| `TALE_WORDS_UNSHOWN` | a word names an act (lari, lempar, tenggelam, jadi...) the beat does not show |
| `TALE_SIZE_WORDS`, `TALE_ENV_SCHEMA` | a "raksasa" the size of a person; a world change that cannot be built |
| `TALE_LAUNCH_SCHEMA` | the episode-1 studio (tale `kind: "studio"`) never takes off, takes off before its last shot, or a story carries a take-off (DATA_CONTRACT "The episode-1 studio") |
| `TALE_HOOK_LATE`, `TALE_CLIMAX_NO_PAUSE`, `TALE_VOICE_UNTIMED` | the first word late, no breath after the climax, lines not timed from the voice |
| `TALE_SIZE_LABEL`, `TALE_UI_SAFE` | a "close" that is wide; name cards under the platform UI |
| `TALE_OPEN_FRAME` | the tale does not open on two hosts talking (short), before the lens moves into the story |
| `TALE_TRIO_OVER_STORY` | the host trio in a story beat (hosts are `witness` beats only; `trio: true` to force) |
| `TALE_WITNESS_LONG`, `TALE_WITNESS_MANY` | a host reaction over 3.5 s, or more than two in the tale |
| `TALE_NO_BREATH`, `TALE_SIZE_MONOTONE` | 12 s of voice with no 0.7 s rest; fewer than 3 shot sizes or 4 alike in a row |

The style these gates hold (the tale is told like the reference iky chose, nicomeetsirrens): DIRECTING.md section 8.
The tale is ONE camera move (iky, 2026-12-15): no hard cuts inside a T (`TALE_CAMERA_CUT`); size changes are pushes and pulls.

`node scripts/qa_paper_tale.mjs --production --tale <id>` must PASS before an episode is made. An episode is data
(a tale + a journey sheet), never a per-tale TSX composition: a story written into code cannot be gated or reused.

## What the gates check (so you can write it right the first time)

| area | codes | the usual fix |
|---|---|---|
| shape | `PAPER_JOURNEY_SCHEMA` | the block it names, a word from the vocabulary |
| length | `PAPER_JOURNEY_RUNTIME`, `PAPER_JOURNEY_BEATS`, `PAPER_JOURNEY_TIER_TIME` | 20-30 s, 6-8 beats; the plane ride is ~20 s: ~10 s tier A (high, up to `ta_cut`) + ~10 s tier B (map_low + landing set) (iky 2026-12-15) |
| path | `PAPER_JOURNEY_TIERS`, `PAPER_JOURNEY_SEAM`, `PAPER_JOURNEY_TALE` | tiers A then B then C once; travel shots end at `duration_s + land_s`; tale shots fit their fixture shot |
| story | `PAPER_NO_ARC`, `PAPER_ARC_ORDER`, `PAPER_TRANSITION_*`, `PAPER_SHOT_*` | roles depart, danger, climax, arrive, resolve in order; a tier change takes a transition allowed for that pair |
| words | `PAPER_DIALOGUE_OVERFLOW`, `PAPER_SUBTITLE_FLASH/FAST/LONG/TAIL`, `PAPER_NARRATION_THIN` | shorter lines, no lone last word (captions are 5-word / 34-char phrases), a narrator line on most beats, nothing in the last 0.6 s |
| clouds | `PAPER_CLOUD_SPAM` | ONE cloud bank per flight, on the T-A -> T-B cut; every other flight boundary is `"cut"` |
| title | `PAPER_NO_TITLE_CARD`, `PAPER_TITLE_CARD_*` | `title_card.t` inside the landing set, 1.6-4.5 s, a calm land shot (follow / hold) while it stands |
| camera | `PAPER_MOTION_CADENCE`, `PAPER_COMPOSITION_*`, `PAPER_DEPTH_LAYERS`, `PAPER_FAR_EMPTY` | keep following the plane in the set; low / medium shots read depth better than wide push-ins |
| sound | `PAPER_VOICE_BURIED`, `PAPER_DUCK_SHALLOW` | fewer words on a loud mood, or move the line off the storm |
| marks | `PAPER_TRAVEL_MARK` | a mark the route has (`--marks`), or seconds |

## When you are done

Tell the user in plain words: the journey (from, to, runtime, beats), which gates passed (and any blocking code
with no sheet fix, as above), the `--board` frames for their eye (`--board` stdout is one JSON document; the
verdict lines go to stderr), and anything you could not do from data. Do not render, do not push to `main` unless the
user asked, and do not register compositions in `src/Root.tsx` (it is shared and locked often).

## Files

- `references/DATA_CONTRACT.md`: every field of the beat sheet and of a tale's `world`, its type, meaning and limits.
- `references/DIRECTING.md`: the director layer of a tale brief (structure, emotion, pov, show-don't-tell, staging, camera, voice) and its gates.
- `references/PAPERCRAFT_METHOD.md`: how a tale's palette, pieces and biomes are built from its script, the 12 laws and their gates.
- `src/lab/paperworld/scene_journey.json`: the working example (Jawa to Malin Kundang, 23 s, 6 beats).
- `docs/style_lab/paperworld/travel/MASTER_PLAN.md`: why each gate exists (finding ids like A5, I7, K7).
