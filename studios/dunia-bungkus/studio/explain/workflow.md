# workflow — what ANY model does, in order

You can be Claude, GPT, Gemini, a local model or a human. Everything is in files and one CLI.
Read nothing else first. Run these from `studios/dunia-bungkus`:

1. `node studio.mjs sync`                         see what others pushed (fast-forward only, never force)
2. `node studio.mjs status`                        the board (3 lanes), the canon of each arc, and NEXT
3. `node studio.mjs claim --holder <your-name>`    take the earliest ready episode; writes BRIEF.md + episode.draft.json
   (set `STUDIO_HOLDER=<your-name>` once and drop --holder everywhere). A claim lasts 180 min; an expired claim
   can be taken over; `release` gives it back.
4. `node studio.mjs next`                          always tells you the single next command for YOUR claim
5. the stages, each leaves a marker file; `next` shows which one is open:
   script   write episode.json                 `explain script`
   voice    ElevenLabs per beat + word timings `node studio.mjs voice`   (key: studio .env, else ELEVENLABS_API_KEY; test: `voice --check`)
   shots    write storyboard.json, QA once     `explain storyboard`, `node studio.mjs shots`
   compile  timeline (frame-exact)             `node studio.mjs compile`
   mix      music-box bed + foley, -14 LUFS    `node studio.mjs mix`
   render   cloud only, 16 shards              `node studio.mjs render`, then `render --fetch`
   close    canon + ledger + release claim     `node studio.mjs close`
   (optional) `node studio.mjs publish-kit`   title, caption, PINNED A/B comment, hashtags -> publish.md
6. `node studio.mjs sync push --yes`               hand over your work (commits ONLY the studio folder)
7. after publishing: the viewers vote in the comments; whoever runs next: `node studio.mjs vote --arc <id> --comments <file>`
   (or `--none` for the default). The next episode of that arc stays locked ("WAITING FOR VOTES") until then.

## the schedule
3 videos a day = 3 lanes (pagi 07:00, siang 12:00, malam 19:00 WIB). One cohort = 3 arcs = 3 characters, each
finishing in exactly 7 days (day 7 = finale). `node studio.mjs board` shows today and what is late.
Look of the world: paper layers have depth (z). The camera parallaxes by z, `popup` builds the set like a pop-up book,
`explain storyboard` and `explain previz` list every prop and motion field.
A new cohort needs 3 new arcs: `node studio.mjs new-arc --id <slug> --lead <char-id> ...` (see `explain arc`).

## rules that never bend
- No rendering on your machine. Only `previz` stills (1-3 images) and the cloud workflow render.
- Never edit another model's claimed episode, an earlier episode, or `canon/` by hand (use the commands).
- The narrator is the lead's gender (female lead -> female voice, male lead -> male voice) and speaks to the arc's genre
  (sad = slow, calm, deep; funny/silly = fast). Set `genre` in arc.json; `node studio.mjs narrator` shows the result.
- ONE tempo per story: the genre x emotion pace drives the narrator, the camera speed, how fast characters move, shot
  length, transitions and the music bpm together; nothing may pull against another (`explain tempo`, gate `tempo`).
- Voices: ElevenLabs only, NATIVE Indonesian voices only (narrator pool + every character), the narrator clearly different from the characters.
- The world MOVES: every shot has a camera move and system framing (`frame` + `move`), each episode opens inside the lead's container world and returns to it at the end, 60-70 s (`explain storyboard`, `explain retention`).
- Never print or commit a key. Never skip a gate; read its `FIX:` line, it says what to change.
- Fix a systemic problem in the SYSTEM (previz/, library/, studio/gates/) and note it in `experience/lessons.json`
  (`node studio.mjs learn`), not as a one-episode patch.
- Anything outside the format window or the canon is a gate failure, not a judgment call.
