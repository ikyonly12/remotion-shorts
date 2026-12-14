# Directing a tale (the director layer)

A tale brief used to be a list of scenes: who stands where and says what. The Timun Mas audit (126 findings,
2026-12-14) showed what that makes: a film nobody directed. The narrator spoke a character's lines as "aku", the
words said "lari", "tenggelam", "jadi lumpur" while the paper actors stood still, every beat felt the same, the
giant was the size of a woman, everything happened in one field and the shots labelled "close" were wide.

The director layer is the part of the brief that answers **why** each beat exists and **what the audience must
feel and see**. Every number has a reason, and every gate reads data, so it holds for any tale. Nothing in it names
a tale: the words and numbers live in `config/paper_tale_world.json` → `direction`.

## 1. Before any beat: `direction`

```json
"direction": {
  "logline": "a girl promised to a giant runs for her life with her mother's four gifts",
  "theme": "a mother's love outwits brute strength",
  "question": "will the giant take her?",
  "pov": "timun",
  "setups": [{ "what": "biji", "setup": 12, "payoff": 15 }]
}
```

- **logline**: the tale in one sentence. If you cannot write it, you do not know the tale yet.
- **theme**: what it is about, under the plot. The last beat shows it (`resolve`).
- **question**: the question the hook asks and the climax answers. The audience stays to hear the answer.
- **pov**: whose story it is (a cast id). That actor is on the stage in at least `pov_share_min` (50 %) of the acted
  beats, in the climax and in the last beat (`TALE_POV`). A viewer who cannot tell whose story it is stops caring.
- **setups**: what is planted early and pays off later (the gifts, the promise, the curse). The setup beat names it
  (a line or a set signature); the payoff beat SHOWS a change: an action, a move, a transform or a world change
  (`TALE_SETUP_PAYOFF`). A payoff that is only said is a missed payoff.

## 2. Every beat: `fn`, `feel`, `why`

| field | meaning | gate |
|---|---|---|
| `fn` | the beat's dramatic job: `hook`, `setup`, `inciting`, `rise`, `climax`, `release`, `resolve` | `TALE_BEAT_FN_UNKNOWN`, `TALE_STRUCTURE` |
| `feel` | intensity 0..1 (how hard the beat hits) | `TALE_EMOTION_CURVE` |
| `why` | one line: what the audience gets from this beat that no other beat gives | read by people, not gated |

The structure (`TALE_STRUCTURE`): the first beat is the `hook`; exactly one `climax`; something rises before it
(`inciting` / `rise`, each harder than the last); after it only `release` / `resolve`; the last beat is `resolve`.
The curve (`TALE_EMOTION_CURVE`): the climax has the highest `feel` (at least `climax_feel_min`, 0.8) and the end
comes down from it. A flat curve is the main reason a short feels long.

If a beat has no job you can name, cut it. A short has no room for a beat that only repeats the one before.

## 3. Show, do not tell

- **The narrator never says "aku"** (`TALE_SPEAKER_PERSON`). A line in the first person is a character's line: give
  it back to the character (mode `tale`) or rewrite it in the third person. Quoting a character inside the
  narration ("Timun berteriak, "Aku lari!"") is fine.
- **A word that names an act is acted in the same beat** (`TALE_WORDS_UNSHOWN`). The words and what each needs are in
  `direction.show_words`: lari / kabur / kejar → a move with gait `run`; lempar → action `throw`; peluk → `hug`;
  tenggelam → transform `tenggelam`; jatuh / roboh → action `fall` (or a world change); tumbuh / jadi / menjadi /
  berubah → a world change (`env`) or a transform; banjir → `env` flood; menangis → `weep`. When the word means
  something else ("lari dari kenyataan"), say so: `said_not_shown: { "lari": "he runs from the truth, not on his feet" }`.
- **No silent acting.** When a beat names no action, the planner guesses one from the mood and now says so
  (`WARN ... acts "point" by default`). A default is a guess, not a choice: write `actions` for every actor.
- **Wordless beats are allowed** when they show something (a move, an acting action, a transform, a world change).
  A pause after the climax is required: at least `climax_pause_s` (0.6 s) of silence (`TALE_CLIMAX_NO_PAUSE`).
- **The hook speaks first**: the first word comes within `hook_s` (1.5 s) of the tale (`TALE_HOOK_LATE`). The
  episode around the tale opens on its hook within 3 s; an intro before the question loses most viewers.

## 4. Staging: moves, chases, size, places, the world changing

- **moves** (per beat): `{ "timun": { "to": "left", "gait": "run", "m": 3 }, "raksasa": { "after": "timun", "gait": "run" } }`.
  `to` = left / right / toward / away (or `yaw_deg`), `m` metres, `gait` walk / run. `after` = a chase: the chaser
  starts `moves.gap_m` (1.6 m) behind on the same heading.
- **size** (per cast): `adult` (default), `child`, `baby`, `giant` (2.6x). A card or sub that says raksasa / buto /
  bayi needs its size (`TALE_SIZE_WORDS`). The size is a height against an adult (`direction.adult_h`), measured
  from the character sheet's own drawn height: a sheet already drawn tall or small keeps what it draws (no double
  scaling). Ordinary people inside `direction.size_band` count as adult for the lens and the stage; a giant stands
  deeper on the stage and the lens backs off with it (`solver.size_fit_ratio`), so a giant and a girl share a frame.
- **Narration stays in narration beats**: a line by kancil (or any trio member) inside a `tale` beat fails
  `TALE_MODE_LINES`; give that line to a `kancil_narrates` beat, or to the tale actor who says it.
- **places**: a tale that moves (home, field, river, mountain) has a place for each, and each place gets its own
  set pieces (`set[].place`). The planner warns when every piece stands at the first place.
- **env** (per beat): the world changes in the beat. `{ "kind": "rise", "recipe": "bambu", "at": [0.2, 0.7], "n": 8, "between": ["timun", "raksasa"] }`
  grows a row of pieces between the two; `{ "kind": "flood", "tint": "pal:...", "at": [0.3, 0.8], "level_m": 1.2 }`
  raises water. Limits: `env.rise_n_max`, `env.flood_r`, `env.level_max_m`.
- **transforms**: `tenggelam` sinks the actor (`sink_m` of its POSED height, so a fallen body still goes under)
  besides batu / emas / kayu / garam / menjadi; a sunk actor is hidden. `transform.at: [u0, u1]` sets the window
  (default [0.25, 0.8]): put the change where the lens still sees the head (`TALE_TRANSFORM_UNSEEN`).

## 5. Camera: a size is what the frame shows

The solver turns a frame intent (size, angle, side) into a lens. The probe now measures the result
(`TALE_SIZE_LABEL`): a shot labelled `close` shows its subject at least 38 % of the frame tall, `medium` 18-80 %,
`wide` at most 36 % (`direction.size_h`). With the host trio at the frame edges a face this close is covered, so a
real close-up needs `"trio": false` on that beat; the planner warns when a brief asks for `close` with the trio on
and the solver keeps it from choosing `close` itself there. Use close-ups where `feel` is high (the climax, the
pov's decision). A frame you chose is never swapped silently: if it repeats an earlier lens the gate says so.

Name cards stay out of the platform UI (right column, caption band, status bar: `direction.ui_safe`,
`TALE_UI_SAFE`); the engine slides a card along the lens' right / up axes until its projected box fits.
When a frame reads sparse (`TALE_FRAME_SPARSE`) or a piece brushes the lens, try another `angle` or `stage_s`
in the brief before adding pieces: the set dresser also tries a smaller scale of a piece that would hog the frame
(`craft.dress.shrink`).

## 6. Voice and subtitles

Lines are timed by a guess (0.36 s a word) until the voice exists. After the voice is made (paid TTS: the user's
yes first), `node scripts/paper_sync_lines.mjs --tale <tale.json> --words <words.json> --write` gives every line its
real spoken length (`dur`); subtitles, lip sync and shot lengths then follow the voice. `--production` requires it
(`TALE_VOICE_UNTIMED`).

## 7. Production

An episode is data (a tale + a journey sheet), never a per-tale TSX composition. Before an episode is made:

```bash
node scripts/qa_paper_tale.mjs --production --tale <id>    # every director gate blocks; must PASS
```

Tales written before this layer print their director findings as `[LEGACY]` in the normal run (non-blocking): they
are not production-ready until a director pass fixes them.
