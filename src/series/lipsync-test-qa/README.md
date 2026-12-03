# lipsync-test-qa — QA-ONLY test episode (L034, delete after verification)

Proves the lip-sync root fix end to end through cloud stills. NOT a shipped
episode: no SCRIPT.md / breakdown.ts, no mix, no upload, no promotion.

- Audio + timing: 2 real dialogue lines from `dangdut-tiga-kampung`, trimmed
  from its FINAL `voice.wav` (12.0–21.0 s, 9.0 s) with `words.json`
  timestamps shifted by exactly −12.0 s. No new TTS, no re-alignment.
- World: one speaker per shot, `expr="neutral"`, mouth driven ONLY by the
  shared `lipSyncAt` helper (`src/core/cast.ts`) — cue + cache key +
  `mouthOverride` from one call.
- Expected stills (comp `LipsyncTestQa`, scale 0.5):
  - f16 — pause after "Tenang,": mouth CLOSED (dash)
  - f88 — mid-word "Bass-nya": mouth OPEN (grin)
  - f213 — mid-word "joget,": mouth OPEN (teeth/smileWide)
  - f269 — after last word "kondangan!": mouth CLOSED (dash)
- Gate: `node scripts/qa_lipsync.mjs src/series/lipsync-test-qa` must PASS.

DELETE this folder + its `Root.tsx` registration after the stills verify.
