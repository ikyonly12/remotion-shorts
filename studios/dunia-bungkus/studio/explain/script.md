# script — write episode.json (stage 1)

`node studio.mjs claim` already wrote `BRIEF.md` and `episode.draft.json` for you: copy the draft to
`episode.json` and replace every `TODO`. The BRIEF holds the canon (facts you must never contradict), open
promises (must be kept by their due day), what viewers chose yesterday, the cast and the plan for today.

## the voice of this studio
Warm Indonesian slice of life in a small world inside a household container (biscuit tin, rantang, lunch box).
Small stakes told with tenderness. Speak like neighbours, not like a script: short sentences, everyday words
("Nak", "Mas", "ya", "sih"), one image per line. No brand names, no politics, no violence, no scolding the viewer.
The shadow is honest: what a character hides in words, the shadow shows (use it once per episode, max).

## the shape (format `tujuh_hari`, days 1-6 end on a choice, day 7 is the finale)
1. hook (the first line is already the consequence happening) 2. one-line recap ("Kemarin kalian pilih B...";
day 1: the goal in one line) 3. today's event 4. a turn 5. the dilemma, two roads, both with a price
6. the choice card: A / B + "Tulis A atau B di komentar" (finale: goal reached, credit the viewers' choices, tease the
next character).

## numbers
- 8-12 beats, ~80-105 spoken words in total (35 s). More than 110 words will not fit: cut, never rush.
- one beat = one sentence or two short ones, max 200 characters. Narrator beats use speaker "narrator".
- write narrator lines to the arc's genre: `haru` = short, quiet, concrete images, room to breathe; `lucu`/`konyol` =
  quick, playful lines (the voice will be fast). The beat's `emotion` shifts the delivery inside the genre. Gender and
  voice are fixed by the system; never name or describe the narrator voice in the script.
- speakers are character ids from the BRIEF cast; the LEAD speaks in at least 3 beats.
- options: label <= 32 chars, an ACTION the character can do on screen tomorrow; consequence <= 200 chars; both
  options move toward the goal, each with a different price; declare `default` (tie / no votes). Take the options
  and their consequences from `plan.json` for this day: they are already planned, refine the wording only.
- `canon_updates`: summary (one factual sentence), mood, situation, milestones_reached (only the ones plan.json
  assigns to THIS day), facts (new things that are now true, <= 6), promises_made / promises_kept.

## after writing
`node studio.mjs gate schema story-format plan` must pass, then `node studio.mjs voice`.
Fields and limits: `node studio.mjs explain episode`.
