# STYLE CARD: <style id>  (version <n>, status: draft | lookdev | LOCKED)

Copy to `docs/style_lab/<style>/STYLE_CARD_<id>.md` (project file, NOT inside the distributable skill).
Every field must be filled; if unknown write the experiment that will find out and who runs it.

## 1. Identity
- one-line look:
- what makes it recognisable in 1 second (3 bullets):
- channels/series that use it:

## 2. Reference(s) and benchmark
- reference file(s) and what they prove (mark each claim PROVEN = measured, or INFERRED):
- `video_bench.py` JSON of each reference (commit it):
- per-genre bands for our output (genre -> motion_energy, flow_pct_w_s, camera_pct_w_s, parallax, cut_rate):
- known deliberate differences from the reference (e.g. slower because the story is sad):

## 3. Engine and render path
- engine/stack, how a frame is made:
- where each tier runs (T0/T1/T2/T3): local or cloud, command, typical time:
- hard rules of the engine (e.g. "no local WebGL render"):

## 4. World model (the scene graph the continuity gates read)
- how a place, a prop, a character, time of day and camera are described as DATA:
- adapter file that turns a storyboard into the normalized board (see CONTINUITY_RULES.md):

## 5. Look
- materials, light, shadows, depth of field, grade (numbers, one config file path):
- palette rules and anti-repetition rule:

## 6. Camera and transitions
- camera moves allowed, speed limits per genre:
- transitions allowed and what each is for:

## 7. Characters
- rig/puppet type, angles available, expressions, hands/props rule, speech acting:

## 8. Text, audio, tempo
- typography, caption rule, card budget:
- voices (only native-language voices, one engine), music, loudness, foley:
- tempo bands per genre (link to the tempo config):

## 9. Gates and tests
- gates that exist (code, file), gates that must be added (continuity adapters):
- fixture scene id and the hard cases it contains; self-test command:

## 10. Look-dev checklist and lock
- numbered checks for S2 with the number/band each must hit:
- lock: version tag, frozen parameter file, who approved and when:

## 11. Known gaps (honest)
- what this style cannot do yet and what it costs to fix:
