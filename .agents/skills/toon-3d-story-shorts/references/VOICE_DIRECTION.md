# Voice Direction v2 — how every episode gets a voice that fits its story

**Why this exists.** Before v2, "how a line should sound" was a free-text `mood` plus raw engine knobs (`voice_settings`, `speed`, `weight`) that each authoring LLM filled differently. Measured on the shipped episodes: narrator moods were audibly the same, newer episodes ran the voice at speed 1.14–1.20 on every line (the old pacing gate rewarded it), unknown moods silently became `narrate`, and recurring characters got different voices in different episodes. v2 removes all of that: the author writes **intent**, a deterministic compiler turns it into engine settings, and an **audio** gate checks that the result actually sounds directed.

Single source of truth: `config/voice_direction.json`. Never hardcode its values elsewhere.

## What you write (`src/series/<slug>/voice/lines.json`)

```json
{
  "direction_version": 2,
  "lang": "id",
  "default_voice": "id_male_doc",
  "lines": [
    { "text": "Uang lima ratus, tapi sekampung ribut.", "speaker": "narrator",
      "emotion": "hook_punchy", "energy": 4, "pace": "normal",
      "intent": "Buka dengan yakin, seolah sudah tahu ujung ceritanya." },
    { "text": "Eh, uang saya hilang! [beat 0.45] Loh, saya kan RT-nya.", "speaker": "pak_rt",
      "emotion": "realization", "energy": 3, "pace": "slow",
      "intent": "Panik dulu, lalu sadar sendiri yang dicari ternyata dirinya." }
  ]
}
```

- `emotion` — one of the 19 in `config/voice_direction.json` (`python scripts/voice_direction.py --brief` prints them with their use).
- `energy` 1–5 (3 = neutral), `pace` `slow|normal|fast`, `intent` = one sentence of *why* the line is said this way (unique per line).
- Optional: `pause_before` (s, ≤ 1.2), inline `[beat]` / `[beat 0.45]` (≤ 2 per line), `voice_fx` (megaphone, phone, …), `breath`, `voice` (non-recurring speakers only).
- **Forbidden** (fail `[VOICE_RAW_KNOB]`): `voice_settings`, `speed`, `rate`, `pitch`, `weight`, `mood`, `pause`, `elevenlabs_voice_id`. Elders: use `elder_wise`, not `weight`.

## Casting is locked

Recurring characters always use the same voice (`pak_rt`→`id_bapak_tegas`, `bu_siti`→`id_ibu_gosip`, `pak_udin`→`id_warga_heboh`, `bagas`→`id_pemuda_enerjik`; `[VOICE_CAST_LOCK]`). Other speakers must name a distinct `voice`. The narrator voice comes from the channel's `narrator_pool` and must not change mid-episode. No voice may be shared by two speakers.

## Tempo is not a fixed number

Shorts live on a **middle-to-fast** delivery: listening tests on this channel rejected both a ~2.4 words/s dragging delivery ('klemar-klemer') and a flat 1.2× one. The authoring LLM sets the tempo **per line from the narration** (`emotion` / `energy` / `pace` = `slower|slow|normal|fast|faster`): panic and excitement run fast, a heavy fact or a deadpan joke breathes for one beat, the rest stays brisk. The gate only rejects extremes (`[ACTING_WPS]` below 2.3 or above 3.8 words/s) and gives a soft advisory outside 2.6–3.4. Expression comes from **contrast around a brisk baseline**, never from dragging the whole episode. Web guidance on exact words-per-minute is thin and contradictory; do not invent a target from it.

## Articulation (words must be heard correctly)

- The compiler caps extremes because stacking low stability + high style + max speed slurs words: stability floor 0.32, style cap 0.58, speed 0.95–1.2, energy steps ±0.02 stability / ±0.04 style. Energy 5 on every line does not make it livelier, it makes it mushier.
- **Pronunciation layer** (`scripts/pronounce.py`, `config/pronunciation.json`): the engine is sent how a token is *spoken*, the subtitles keep how it is *written*. Numbers, `Rp` amounts, percentages and decimals become Indonesian words automatically (`Rp91.550` → "sembilan puluh satu ribu lima ratus lima puluh rupiah"); acronyms and foreign terms come from the lexicon (`RT-nya` → "er té-nya", `loss aversion` → "los aversyen"). Add a per-episode override with a top-level `"pronounce": {"BPJS": "be pe jé es"}` in `lines.json`. An ALL-CAPS token with no entry warns `[VOICE_PRONOUNCE_ACRONYM]`.
- If a word is still misread when you listen, add it to the lexicon (or the episode's `pronounce`) and regenerate that episode's voice. `python scripts/pronounce.py "kalimatnya"` previews what the engine will be sent.

## Floors (not a prescribed arc)

≥ 4 distinct emotions per episode, ≥ 3 for the narrator, no emotion on more than 60 % of lines, ≥ 80 % unique intents (`[VOICE_FLAT_ARC]`, `[VOICE_INTENT]`). The gates do not tell you *which* emotions or *where* — copying the last episode's emotion sequence is the failure mode, not the goal.

## Making a joke land / a moment hit

Lower arousal, a slightly slower pace on that one beat, a real `pause_before` or `[beat]`. Do not push the whole episode faster or slower: the compiler clamps speed to 0.95–1.2 and `qa_voice_acting.py` fails a rushed episode (`[ACTING_WPS]`) and one that overruns 72 s (`[ACTING_RUNTIME]` → cut words, do not speed up).

## Commands

```powershell
python scripts/voice_direction.py --brief                       # emotions + rules (read before writing lines)
python scripts/voice_direction.py check src/series/<slug>/voice/lines.json
python scripts/tts_engine.py src/series/<slug>/voice/lines.json --check-direction   # same checks + casting
python scripts/tts_engine.py src/series/<slug>/voice/lines.json --engine elevenlabs `
  --out-wav src/series/<slug>/voice/voice.wav --out-words src/series/<slug>/voice/words.json
python scripts/qa_voice_acting.py <slug>                        # audio acting gate
```

- `--engine edge` on a v2 file exits `[VOICE_ENGINE_EDGE_FORBIDDEN]`: there is no silent fallback to the flat engine.
- Preflight (`check_and_render.py`) never synthesizes v2 audio (it spends ElevenLabs credits): a missing voice fails `[VOICE_NOT_GENERATED]` with the command to run. A non-legacy episode whose `lines.json` is not v2 fails `[VOICE_DIRECTION_VERSION]`.
- Synthesis writes `voice_meta.json` (engine, model, compiled per-line settings, `lines_sha`, `config_sha`). Editing `lines.json` after synthesis fails `[ACTING_STALE_AUDIO]`; regenerate.
- `words.json` gains `line` and `emotion` per word and keeps `speaker` verbatim (L119).

## What the acting gate measures (and what it cannot)

Measured from `words.json` timing (reliable) and `voice.wav` pitch (advisory only):

| Tag | Meaning |
|---|---|
| `[ACTING_ENGINE]` / `[ACTING_STALE_AUDIO]` | audio did not come from directed ElevenLabs, or no longer matches the script |
| `[ACTING_WPS]` / `[ACTING_GAP]` / `[ACTING_RUNTIME]` | speech rate outside the extreme band 2.3–3.8 words/s (soft advisory 2.6–3.4), dead air > 0.8 s, speech past 72 s |
| `[ACTING_PAUSE]` | a declared `pause_before` / `[beat]` is missing in the timeline |
| `[ACTING_FLAT_EMOTION]` | the narrator's different emotions are not audibly different in tempo (spread < 10 %) |
| `[ACTING_PACE]` | `slow`/`fast` lines are not slower/faster than `normal` lines |
| `[ACTING_F0]` | advisory: high-arousal lines show no more pitch movement than low-arousal ones |

It proves the audio *follows the direction*; it cannot prove the delivery *sounds right*. Thresholds were checked against synthetic data and the old episodes, not against well-acted audio — treat a borderline result as a reason to listen, and calibrate with `voice_calibration` in the config after listening tests.

`python scripts/qa_voice_acting.py --legacy-report` measures every pre-v2 episode (old moods mapped to emotions) so the gate can be compared against what shipped.
