# Paper cast — variant sheet (MASTER_PLAN phase 6)

Engine `src/core/paperCharacter.ts`, data `config/paper_characters.json`, gate `scripts/qa_paper_character.mjs`.

The system PROPOSES 3 variants per character (farthest-apart combinations of the character's axes, deterministic).
The user picks one per character; the pick goes in `selected.<id>` of `config/paper_characters.json`. Until then a
scene cannot build the character (`[PAPER_CAST_UNSELECTED]`).

    node scripts/qa_paper_character.mjs --proposal            # the variants as text
    node scripts/qa_paper_character.mjs --sheet out/paper_cast/sheet.json
    python3 scripts/paper_character_sheet.py out/paper_cast/sheet.json out/paper_cast/
    node scripts/qa_paper_character.mjs --actions out/paper_cast/actions.json   # picked variants x every action
    python3 scripts/paper_character_sheet.py out/paper_cast/actions.json out/paper_cast/
    node scripts/qa_paper_character.mjs [--strict]            # the gate (--self-test: broken inputs)

## Dialogue: lips and faces from the voice track

`dialoguePose(t, words, "<character id>")` (`src/core/paperCharacter.ts`) gives pose() the mouth and the face for a
`voice/words.json` ({word, s, e, speaker, emotion, line}; speaker = character id):

- **mouth**: only that speaker's own words move it; each word is cut into syllables, lips close at the syllable edges
  and open to the vowel's shape (`dialogue.vowel_mouth`); an emotion may change it (a whisper stays small, a shout wide)
- **face**: while a line of the speaker runs (held `line_hold_s` after it) the face shows `dialogue.emotion[<line
  emotion>].expression`; the map covers the voice direction vocabulary (hook_punchy, sarcastic, rueful, ...)

```ts
ch.pose({ action: "talk", t, ...dialoguePose(t, WORDS, "kirana") });
```

Gate codes: `[PAPER_LIP_FROZEN]` (mouth still while the speaker talks), `[PAPER_LIP_LEAK]` (mouth moves on someone
else's words or the narrator's), `[PAPER_EXPRESSION_MISMATCH]` (face not the line's emotion), `[PAPER_EMOTION_UNMAPPED]`
(a line emotion with no face), `[PAPER_JAW_INVERTED]` (a beak that opens upward). The gate runs on
`src/lab/paperworld/dialogue_fixture.json`, or on an episode with `--dialogue path/to/voice/words.json`.
`faces_*.png`: each pick at every expression, labelled with the emotions that play it (`--faces out.json`).

The gate also runs in `node scripts/qa_paper_suite.mjs` (`paper_character`, `paper_character_selftest`).

Picked 2026-12-11 by iky: **kirana-A** (penerbang, bob, topi pilot), **kancil-A** (bulu sawo, telinga panjang, selendang mustard),
**bangau-B** (sayap mega mendung, leher pendek, mahkota merah). `actions_*.png` show each pick at every action's extreme key.

`sheet_*.png`, `actions_*.png` and `faces_*.png` here are FLAT VECTOR PREVIEWS (shapes, colours, the printed face; no lighting, no paper texture, a printed
motif shows as its mean colour). They are not stills.

## Frames to render as real stills once stills are available (T1, targeted frames only)

- variant sheet per character: the 3 variants side by side, idle pose, 3/4 front (`buildVariantSheet`) — 3 stills
- after the pick: each picked character close-up, expression row (neutral, happy, surprised, determined, worried, blink)
  — 1 still per character with the 6 heads, or 6 single frames
- after the pick: one acting frame per action at its extreme key (Kirana: wave, point, row, talk, cheer, lean_look, walk;
  Kancil: walk, hop, talk, look_up; Bangau: flap, glide, peck, talk)
