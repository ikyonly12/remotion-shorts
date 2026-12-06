# Paper world — atmosphere, mood and sound system (2026-12-06)

User brief: Nusantara stories (dongeng, heroic beats) need atmosphere and mood that feel alive, and the whole thing
must feel Indonesian. This is SYSTEM work: no episode, no render. Everything below is checked by static gates; the
look of it still needs a cloud still/clip job and the user's eyes.

## One knob: the mood
`config/paper_moods.json` holds 10 moods: tenang_pagi, hangat_kampung, misteri_malam, bahaya, badai, duka, magis,
wayang, heroik, kemenangan. A story sets `mood` on each shot. That one id drives all of this at once
(`src/core/paperMood.ts`):

| what | how |
|---|---|
| light | key colour, strength, direction relative to the shot's view (az 180 = backlit); rim/back light; fill |
| grade | exposure, saturation, contrast, tint, vignette (`PaperGradeEffect.applyMood`) |
| set motion | wind, idle and flicker scale (`moodLook`); read at the stop-motion step (L183) |
| air | which atmosphere systems live, and how dense (`src/core/paperAtmos.ts`) |
| camera | pace (speed_mul), ambient tremor |
| sound | bed layers (level = -30 + 12 x energy) + an entry stinger |

Moods blend over 1.2 s (`blend_s`); `mood_snap` makes a hard change. Each mood carries `energy` and `valence`, so
the gate can see the story's shape: `scripts/qa_paper_mood.mjs` (L180) fails a flat curve, a win with no low
before it, a whiplash cut, a mood used at the wrong time, and bed levels that do not follow energy.

## Air made of paper (`src/core/paperAtmos.ts`)
dust motes, falling leaves, kamboja petals, fireflies (punched holes), low vellum mist, embers, smoke curls, rain
and drizzle (paper strips plus splash rings), lightning (a cut-paper bolt plus a cold flash), god-rays (cut strips),
confetti, vellum haze layers between the cast and the far set, and impact bursts (debris or confetti). All of it is
seeded, stepped at `look.motion.fps` and placed around the shot's focus. The gates treat it as air: it never counts
as an occluder.

## Drama beats (`src/core/paperCamera.ts`)
- **Impacts** (`shot.impacts`): hit-stop (the world freezes; the hold is aligned to a step), stepped shake, a warm
  flash and a paper burst.
- **Lightning**: a cold flash and the paper bolt.

## Indonesian identity (`src/core/paperNusantara.ts`)
- **Batik:** procedural kawung, parang, truntum and mega mendung textures, printed on paper with a wax-uneven
  jitter.
- **Mega mendung clouds:** Cirebon style, nested layers from light to dark.
- **Wayang mood:** the kelir screen glows behind the cast with a flickering blencong oil lamp, and the cast become
  silhouettes. `[PAPER_SILHOUETTE_WEAK]` (L182) requires the kelir to be right behind the head.
- **Gunungan transition** (`transition: "gunungan"`): the tree of life rises over the frame, the cut happens behind
  it, and it rises away. It is sized to cover a 9:16 frame. Accepted by `qa_continuity` as a place and time
  transition.

## Sound in sync, Indonesian, CC0 only
- **Freesound, CC0 only:** `scripts/fetch_cc0_sfx.py --search-freesound / --fetch-freesound`. The key is read from
  `FREESOUND_API_KEY` or the gitignored `.env.freesound`, never from the root `.env`, and is never printed. Every
  result's license is re-checked.
- **Palette:** `config/paper_sound.json`, filled by `scripts/paper_sound_bank.py --auto`. Each candidate is
  analysed, and a near-silent or clipped one is skipped.
- **Indonesian instruments have no CC0 recordings to download.** Measured on 2026-12-06: kendang, angklung, suling,
  bonang, kentongan, kecak, jaipong and tokek all return 0 CC0 results. They are synthesised from physics instead in
  `scripts/audio_core/gamelan_synth.py` (CC0 by construction):
  - gong ageng with ombak beating; measured 46.0 Hz and 3.45 Hz beat
  - kempul, kenong, kethuk, saron, bonang (detuned pairs)
  - kendang (dhung / tak / ket)
  - kentongan titir alarm; measured 7.5 strokes/s
  - angklung, suling with cengkok slides
  - slendro and pelog tuning, colotomic gongan structure
  - loops: lancaran, wayang, heroik, suling duka, angklung shimmer, plus stingers
- **Real CC0 recordings kept:** Balinese instruments at Gunung Kawi, and a bamboo chime.
- **Cue sheet:** `src/core/paperSound.ts` builds it from the world itself:
  - pop-up → paper fold; landing → card tap
  - flutter → paper flap
  - impact → kendang roll, boom and debris
  - lightning → thunder
  - dissolve → page turn; gunungan → whoosh plus kenong
  - walking → footsteps
  - mood → bed plus stinger
  - pan follows screen x; room is interior or open
- **Mixer:** `scripts/paper_sound_mix.py` does seamless loops, room reverb by place, dialogue ducking,
  BS.1770 -14.2 LUFS and a -1 dBFS limiter.
- **Gate:** `scripts/qa_paper_sound.py` (L181) checks CC0, sync, silence, the loudness arc and LUFS.

**Measured on the mood fixture:** energy~loudness r went from 0.56 to 0.78 once bed level came from energy. Grief
was louder than the storm before; after, it is -24.8 vs -18.5 dB.

## Test bed
Fixture C (`src/lab/paperworld/scene_c.json`, composition `PaperLabFixtureC`) uses fixture B's places and cameras
with a full arc: tenang_pagi → badai → duka → wayang (gunungan) → heroik (impact) → kemenangan (confetti) →
hangat_kampung. Fixture B itself is untouched, so it stays the T012 baseline.

## Not done yet / honest limits
- Nothing here has been rendered. Albedo maps (no lights) show rain, kelir, rays and confetti in frame. The batik
  umbul-umbul and the mega mendung clouds fall OUTSIDE fixture C's vertical frames, so they still need
  camera-aware placement.
- The synth instruments are physics approximations. One tuning set out of many real gamelan tunings; ears must
  judge.
- Freesound gives previews only (ogg ~192 kbps) with a token key. Originals need OAuth.

## Backlog: more ideas for the paper world
1. Camera-aware decoration: place umbul-umbul, janur and mega mendung inside the actual frame of each shot (frustum
   test), with a gate that requires ≥ 1 Nusantara motif in frame per place.
2. Wayang kulit puppets proper: jointed flat leather-style puppets on rods (tuding) for legend sequences, with tatahan
   punch patterns casting dotted shadows on the kelir.
3. Story-book frame: the video opens as a paper book or kotak wayang that unfolds (pop-up book open), and closes
   back up.
4. Paper water: sungai and laut as sliding wave strips with foam cut-outs; perahu jukung bobbing; reflections as
   mirrored cut-outs.
5. Time-of-day sky: one paper sky dome with sun and moon on a rail; senja as layered orange/pink tissue.
6. Hand-lettered titles: aksara-inspired cut-paper title cards (Latin text styled with batik borders) with pop-up
   entrance.
7. Light through paper: lanterns (lampion, pelita) with punched patterns casting gobo shadows. Needs point-light
   shadows, so check the cloud budget first.
8. Weather continuity gate: rain must leave wet (darker, shinier) paper and puddles in the next shot of the same
   place.
9. Crowd as layered paper rows: penonton or warga as flat rows sliding with parallax, cheering on stepped
   frames.
10. Leitmotif per character: each hero gets a short slendro/pelog motif from the synth, played on entrances.
11. Narrator-dalang voice treatment: a soft pendopo reverb on narration in wayang mood.
12. Subtitle styling per mood: subtitle paper colour and edge follow the mood (night = indigo paper, triumph = gold).
13. Seasonal or regional palettes: Jawa (sogan browns), Bali (bright temple cloth), Minang (red-gold songket), Dayak
    (black-white-red motifs); mood plus region gives the look.
14. Audio-reactive paper: set flutter amplitude follows the music envelope in heroic/victory moods (still stepped).
15. Mood heatmap report: per-shot mood, energy, valence and measured loudness as one strip image for review.
