# voice — ElevenLabs, locked per character

Each character has `content/characters/<id>/voice.json` (voice_id, model, settings, gender); the narrator is
`library/voices/narrator.json`. Voices are LOCKED: a character sounds the same in every episode. Never change a
voice_id of a character that already has an episode. Within a cohort no two characters share a voice
(`arc-variety`). The account currently has no child voices: child characters use provisional voices (their voice.json says so);
swapping one is allowed only before its first episode.

`node studio.mjs voice` generates one clip per beat (cached by text+voice, a re-run costs nothing when nothing
changed), reads ELEVENLABS_API_KEY from the environment (or a gitignored `studios/dunia-bungkus/.env` line
`ELEVENLABS_API_KEY=...`), and writes `voice/words.json`. Numbers/Rp/times are spoken correctly by
`studio/lib/pronounce.mjs` while subtitles keep the written text. `--dry` shows what would be sent; `--force`
regenerates. Cost control: 1 episode ≈ 600-900 characters.
