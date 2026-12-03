# Uji Ekspresi — TEMPORARY calibration episode (L034)

**DELETE THIS FOLDER after cloud-stills verification. Never ship.**

Purpose: prove the `exprAtBeat` / `speakingExpr` helpers in `src/core/toon.ts`
actually change the hero's face per beat. One hero, one fixed MCU camera;
the only thing varying across the 4 shots is the resolved `Expr`:

| Shot | Frames | Expression |
| --- | --- | --- |
| 1 | 0–59 | `neutral` (baseline) |
| 2 | 60–119 | `nervous` → `shock` at f90 (`exprAtBeat`, mid-shot swap) |
| 3 | 120–179 | `grin` → `laugh` at f150 (`exprAtBeat`, mid-shot swap) |
| 4 | 180–239 | speaking `grin` → idle `neutral` (`speakingExpr` + `speechLipAt` mouth) |

Stills to render (cloud only): `30,75,105,135,165,195,230` at scale 0.5.
