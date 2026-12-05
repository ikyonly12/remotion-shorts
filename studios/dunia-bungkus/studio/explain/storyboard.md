# storyboard.json — the picture of ONE episode (stage 3: `shots`)

Written by hand (by you, the model) into `content/episodes/<arc>/<NN-slug>/storyboard.json`.
It is DATA only. Never write drawing code for an episode; if something cannot be drawn, add a reusable
part to `previz/` (and to `library/props/props.json`) so every later episode gets it.

```
{ "audio": { "mood": "hopeful", "ambience": "room|outdoor|night", "music": "box|none", "render_scale": 0.75 },
  "shots": [ <shot>, ... ] }
```
`look` and `cast` are filled in for you: look from the arc's world, each `who` actor from
`content/characters/<who>/bible.json`. Only add `"cast"` for a one-off extra (never for the lead).

## a shot = previz data (see `explain previz`) + timing
- `lines`: [beat indexes of episode.json]. The shot lasts as long as those lines are spoken. EVERY beat belongs
  to exactly ONE shot, in order (`[SB_LINES_ORDER]`). Or `hold`: seconds, for a silent shot (an insert, a reaction).
- `transition`: cut | dissolve | paper_wipe (+ `transition_frames`, default 10). Rule: a new PLACE or SUBJECT =
  dissolve or paper_wipe; same subject with a new size/angle = cut with camera movement inside.
- `sfx`: [{kind: paper|tick|chime|knock|step|pop|rustle|clink, at: seconds into the shot, gain?}]
- `no_subtitles`: true for a shot where the picture must stay clean (a letter close-up). Rare.

## rules the gates and `compile` enforce
- Shot 1 shows the hook card (`episode.hook.card`) in its `ui`. First 2 seconds must already move.
- The LAST shot of a choice episode shows BOTH option labels and the CTA card text in its `ui`
  (`[SB_OPTION_CARD]`, `[SB_CTA_CARD]`). That IS the vote screen. Put A and B as two cards or one card with two parts.
- A speaker must be drawn in the shot where they speak (`[SB_SPEAKER_OFFSCREEN]`); at most 2 speakers per shot.
- Card `parts` are drawn glued together: put the space INSIDE the part ("40 hari " + "tanpa surat"); the hook/option/CTA checks read the text exactly as drawn.
- Pace: 18-24 shots for 60-70 s (mean 2.4-3.4 s in a sad story, shorter in a funny one). Vary size (wide/medium/close/insert) and view; never 3 shots
  in a row of the same size. EVERY shot moves (`move`), `locked` only for a held beat (at most ~12 % of the shots).
- Warmth first: close-ups on faces and hands at the emotional lines; the honest shadow (see `explain previz`)
  once per episode where a character hides a feeling.
- Duration must land in the format window (60-70 s) ±3 s or `compile` stops. Cut words, NEVER speed up the voice.

## the camera and the world MOVE (Motion v2, `previz/motion.py`)
- Never type `camera.zoom/center` for a shot with a character (gate `T_FRAMING_BY_HAND`). Write `"frame": {"on": "<actor id>", "size": "wide|medium|close", "shift": [dx, dy]}`: the system puts the head on the upper third, leaves lead room, never crops a face.
- Every shot also needs a camera move (gate `T_CAM_STATIC`): `"move": "push_in | pull_out | pan_l | pan_r | rise | drop | drift | track | orbit | whip"`; its size comes from the story's tempo (a slow story moves gently but always moves). Free path: `camera_path` [{t, zoom, center, ease}].
- Transitions: `cut` (same subject, new size, camera moving), `dissolve`, `paper_wipe`, `slide_l`, `slide_r`, `zoom_through` (the camera dives through a point, `transition_center: [x, y]` 0..1; use it to enter the container world and for every change of place), `whip_l` (only in fast, funny passages). A moving transition gets a whoosh automatically.
- Alive by default: clouds drift, trees sway, glows flicker, characters breathe and gesture while they speak, paper confetti floats through the light (`motes: false` to switch off).
- OPENING: shot 1 shows the container with the little world inside (`tin`/`rantang`/`kotak_bekal` item with `contents`) and the hook card, camera pushing in; shot 2 is the lead in that world, entered with `zoom_through`. The LAST shot goes back out to the container (the loop) with the vote cards.
- Retention: `node studio.mjs explain retention`.

## tempo (the story's rhythm applies to the picture too)
Camera speed, character speed, shot length, transitions, handheld, breathing and music all follow the arc's genre pace
(`node studio.mjs explain tempo`). Leave `handheld`, `ease` and `transition_frames` out unless you need them: the
defaults already match. `shots` and `compile` fail with `[T_...]` codes when the storyboard contradicts the tempo.

## one-QA rule (team rule)
`node studio.mjs shots` renders keyframes + QA ONCE. Findings go into the SYSTEM (previz, library, gates) or are
fixed in the data; `--rerun` is for a genuine typo. Do not polish an episode by re-running QA.
