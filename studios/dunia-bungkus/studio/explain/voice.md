# voice — ElevenLabs, locked per character

Each character has `content/characters/<id>/voice.json` (voice_id, model, settings, gender); the narrator comes from
the pool `library/voices/narrators.json` (see "the narrator" below). Voices are LOCKED: a character sounds the same in every episode. Never change a
voice_id of a character that already has an episode. Within a cohort no two characters share a voice
(`arc-variety`). The account currently has no child voices: child characters use provisional voices (their voice.json says so);
swapping one is allowed only before its first episode.

`node studio.mjs voice` generates one clip per beat (cached by text+voice, a re-run costs nothing when nothing
changed), reads the key from the gitignored `studios/dunia-bungkus/.env` line `ELEVENLABS_API_KEY=...` FIRST, else from the
ELEVENLABS_API_KEY environment variable (the file wins, so a stale shell variable cannot break a good key). Never print or
commit it; to rotate it, edit that one line. `node studio.mjs voice --check` proves the key works (spends at most 3 characters), and writes `voice/words.json`. Numbers/Rp/times are spoken correctly by
`studio/lib/pronounce.mjs` while subtitles keep the written text. `--dry` shows what would be sent; `--force`
regenerates. Cost control: 1 episode ≈ 600-900 characters.

## ONLY native Indonesian voices (gate `narrator`: `NARRATOR_NOT_NATIVE`, `VOICE_NOT_INDONESIAN`)
Every voice we use for Bahasa Indonesia (narrator pool and every character) must be a NATIVE Indonesian voice: its ElevenLabs `language` is `id` (Voice Library, verified id-ID). `node studio.mjs narrator verify` checks each one against ElevenLabs. ElevenLabs is the only engine: no Edge/Google/other TTS anywhere in this studio. The narrator is also a clearly DIFFERENT voice from every character (never the same voice or the same timbre as the lead): soft and warm for a sad story.

## the narrator (two rules, enforced by gate `narrator`)
1. GENDER FOLLOWS THE LEAD. Female lead -> female narrator, male lead -> male narrator. The arc stores its narrator as
   `"narrator": "<pool id>"` in arc.json. `node studio.mjs narrator assign` picks it (native Indonesian voice first, then
   one whose tones fit the genre); `activate-arc` does it automatically. Inside a cohort no two arcs share a narrator
   and no narrator is also the voice of a character who speaks in that cohort. `narrator verify` asks ElevenLabs whether
   every pool voice really has the gender we claim (never trust a label, check it).
2. DELIVERY FOLLOWS THE GENRE. Every arc declares `"genre"`: `haru` (sad/touching), `hangat`, `lucu`, `konyol`, `tegang`.
   Each narrator beat is spoken with the genre profile blended 50/50 with the beat's `emotion`
   (`library/voices/delivery.json`): sad story = slow, calm, deep (speed ~0.86); funny or silly story = fast and bright
   (speed ~1.14); in between are warm-slow, cheerful and tense. Change numbers only in delivery.json, never per episode.
   Slow narration makes the voice longer: after `voice`, check the episode stays inside 60-70 s; cut words, never speed up.

The same pace also drives the camera, the characters, the cuts and the music: `node studio.mjs explain tempo`.

`node studio.mjs narrator` shows every arc's narrator and how each emotion will sound. Characters keep their locked
voice settings; only the narrator adapts. `voice` refuses to run (`VOICE_NARRATOR`) when the narrator is missing, the
wrong gender or the genre is unset.
