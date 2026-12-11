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

The gate also runs in `node scripts/qa_paper_suite.mjs` (`paper_character`, `paper_character_selftest`).

Picked 2026-12-11 by iky: **kirana-A** (penerbang, bob, topi pilot), **kancil-A** (bulu sawo, telinga panjang, selendang mustard),
**bangau-B** (sayap mega mendung, leher pendek, mahkota merah). `actions_*.png` show each pick at every action's extreme key.

`sheet_*.png` and `actions_*.png` here are FLAT VECTOR PREVIEWS (shapes, colours, the printed face; no lighting, no paper texture, a printed
motif shows as its mean colour). They are not stills.

## Frames to render as real stills once stills are available (T1, targeted frames only)

- variant sheet per character: the 3 variants side by side, idle pose, 3/4 front (`buildVariantSheet`) — 3 stills
- after the pick: each picked character close-up, expression row (neutral, happy, surprised, determined, worried, blink)
  — 1 still per character with the 6 heads, or 6 single frames
- after the pick: one acting frame per action at its extreme key (Kirana: wave, point, row, talk, cheer, lean_look, walk;
  Kancil: walk, hop, talk, look_up; Bangau: flap, glide, peck, talk)
