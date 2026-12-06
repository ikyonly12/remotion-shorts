# Vendored: xikhar/papercraft (MIT)

Upstream: https://github.com/xikhar/papercraft, commit `30e9aaf` (papercraft 0.7.0, 2026-11-28). License: `PAPERCRAFT_LICENSE` (MIT).
User decision 2026-12-06: take their proven code for the top-down travel layer; our own work goes into the eye-level story world.

| upstream (skills/papercraft/assets/lib/) | here | changes |
|---|---|---|
| paperkit-2d.js | src/core/paperCraft2d.ts | header (`@ts-nocheck`, eslint off, attribution) only |
| paperkit-3d.js | src/core/paperCraft3d.ts | header; imports `./paperCraft2d`, `./paperCraftMotion` |
| paper-motion.js | src/core/paperCraftMotion.ts | header only |
| paper-life.js | src/core/paperCraftLife.ts | header only |

Not taken: `scripts/capture.py` (renders locally: forbidden here, renders run on GitHub Actions), the browser templates,
`paper-sound.js` / `paper-music.js` (we use the CC0 Freesound bank + `scripts/paper_sound_mix.py`).
Methods taken from the docs (re-implemented, not copied): ink-in reveal (`references/worlds.md` sections 2-3), travel
camera numbers (`references/motion.md` section 10-11, `references/look.md` section 6).

Re-sync: copy the four files again, re-apply the header and the two import lines, run `node scripts/qa_paperlab_framing.mjs`
and the preflight's own lint `npx eslint src/core src/Root.tsx`.
Header ORDER matters: `/* eslint-disable */` on line 1, `// @ts-nocheck` on line 2. The other way round,
`@typescript-eslint/ban-ts-comment` fires on line 1 (the disable does not cover the line above it) and the repo
preflight fails for every agent (broke muse's production dispatch 2026-12-06, fixed by muse in 26913b2; L-CLA-005).

## What the travel layer actually uses (2026-12-06)
- `PaperPost` + `LENS_DEFAULTS` (tilt-shift DOF, AO, grade, haze, vignette, grain): the lens of `src/lab/paperworld/TravelLab.tsx`,
  fed per frame by `moodToLens()` in `src/core/paperTravel.ts` (the mood stays the one source of light and grade).
- `glideSchedule` (with dips through the reveal climbs), `polarCameraPos`, `smootherstep`: the travel camera.
- `checkContinuity`: angle snaps in `scripts/qa_paper_travel.mjs` (positions are judged on screen there, see L-CLA-001).
- `cuts.birdWing`: Bangau's wings.
- NOT used on purpose: `extrudedLayerStack` / `makeCard` for the map, because the ink-in needs the land printed in the
  shader in world space (pencil plan vs colour by the ink field, crisp at any height); the islands are plain extrusions
  with that print material (`src/core/paperMap.ts`). The card builders stay available for later set pieces.
