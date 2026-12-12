# Paper-world production guide (naskah → render)

The ONE production guide for the paper-world channel (paper diorama, Remotion + Three.js). Later packages ADD sections
here; they never fork a second guide. Every number lives in `config/paper_*.json`; every step below is a command.
No local renders: every pixel is made on GitHub Actions (`AGENTS.md`).

An episode is three Ts:
- **T-A** is the map flight.
- **T-B** is the landing.
- **T-C** is the tale stage, played as a seamless **oner**: there are no cuts inside a T, so the camera moves from shot to shot. A place change or a time skip uses a **scene bridge**.
- A cloud transition sits between the Ts.

Kirana, Bangau and Kancil watch every tale as invisible eyewitnesses. They stand on the front layer at the frame edges. Each T-C shot is in one of three modes:
- `tale`: a tale actor speaks.
- `witness`: the trio reacts, and the lens turns to their faces.
- `kancil_narrates`: Kancil's voice plays over the tale scene.

## 0. Session setup

```bash
export AGENT_ID=<id>
git fetch origin && git merge --ff-only origin/main
python scripts/agent_guard.py status
python scripts/agent_guard.py lock claim <area> --paths src/lab/paperworld/tales/<id> --note "<tale>" --push
```

## 1. Naskah brief (story facts only)

Write a brief JSON in your scratch folder. A brief carries **only** story facts. It has no coordinates, no cameras and no frame numbers.

```json
{
  "id": "<tale_id>", "title": "<Title>", "region": "<region key>", "culture": "<people>", "fps": 30,
  "extras": [ { "place": "<place>", "who": "warga_<people>", "n": 3 } ],
  "places": { "<place>": { "biome": "<config biomes key>", "shore_z": -16, "sun_az_deg": 190 } },
  "cast": { "<actor>": { "card": "NAME TAG", "sub": "one line who they are" } },
  "set": [ { "recipe": "<recipe>", "sig": "<signature>" }, { "recipe": "<recipe>", "sig": "<signature>", "myth": true } ],
  "beats": [
    { "mode": "kancil_narrates", "mood": "<mood>", "cast": ["<actor>"], "lines": [{ "who": "kancil", "text": "..." }] },
    { "mode": "tale", "mood": "<mood>", "cast": ["<actor>", "<actor2>"], "lines": [{ "who": "<actor>", "text": "..." }] },
    { "mode": "witness", "mood": "<mood>", "lines": [{ "who": "kirana", "text": "..." }, { "who": "bangau", "text": "..." }] },
    { "mode": "tale", "mood": "<mood>", "situation": "time_short", "cast": ["<actor>"], "lines": [{ "who": "<actor>", "text": "..." }], "transform": { "who": "<actor>", "to": "batu" } }
  ]
}
```

Rules that the gates enforce:
- **Set:** at least 2 story signatures (`sig`), meaning objects only THIS tale has. Recipes come from `config/paper_recipes.json`; they are placed in a biome zone that allows them, at real size.
- **Lines:**
  - Words set the shot length. Each line takes `max(line_min_s, words × word_s)`, the shot lasts its last line plus `hold_s`, and the length is clamped to `min_s..max_s` (`config/paper_tale_world.json` → `timing`).
  - A line too long for the band fails `[TALE_LINE_UNFIT]`. Fix it by cutting words or splitting the line over two beats. Never speed the voice up.
- **Modes:**
  - Every beat has words.
  - Tale actors never name or see the trio.
  - The trio only speaks in `witness` beats.
  - Only Kancil narrates.
  - At least one witness beat is required.
- **Bridges:**
  - A place change, or a declared `situation` (a key of `config/paper_tale_world.json` → `bridges.situations`), makes the planner pick the fittest **built** bridge that has not already been used `max_uses` times.
  - Never write a cut.
- **Duration per T:** the bands are config values (`config/paper_journey.json`). The per-T split is still to be agreed with the user, so do not hard-code it.

To see a complete example brief, rebuild one from a registered tale:

```bash
node scripts/plan_tale.mjs --brief-of <registered_tale_id>
```

## 1b. When the library lacks the story's place or building

Never borrow another people's building, never reuse the nearest biome "because it is close", never paint a landmark as anonymous dressing. Each of these is a gate.

**Culture.** Put `"culture": "<people>"` in the brief and the tale (bugis, minang, toraja, sasak...). An architecture recipe from another island family, or from another culture when both declare one, fails `[TALE_RECIPE_SUBSTITUTE]` (`config/paper_tale_world.json` → `region_family`). A Minang rumah gadang is never a Bugis palace.

**Building brief (a new recipe).** When the story's building is not in `config/paper_recipes.json`:
1. Research the real building first: its real height, what makes it THAT building (roof form, stilts, gable tiers, horns, stair, carvings).
2. Write the recipe with `"culture"`, `"region"` and `"brief": { "real_h": <m>, "features": ["<named_part>", ...], "source": "<what you checked>" }`.
3. Compose it from the **parts library** (`part_*` recipes: `part_tiang_panggung` undercroft, `part_atap_pelana` gable roof, `part_tangga` stair) with `{"op": "use", "recipe": "part_..."}` plus your own cards/boxes, and put `"name": "<feature>"` on the part that builds each brief feature. A new reusable piece (a gonjong horn roof, a tongkonan saddle roof) becomes a new `part_*` recipe, so the next LLM inherits it.
4. Add `scale.real_h.<recipe>` in `config/paper_tale_world.json` and the recipe to the biome `allow` zone where it stands.
5. `node scripts/qa_paper_recipe.mjs --only <recipe>` then the full run. Gates: `[PAPER_RECIPE_BRIEF_MISSING]` (no brief), `[PAPER_RECIPE_FEATURE_MISSING]` (a brief feature with no named part), `[PAPER_RECIPE_TOO_SIMILAR]` (silhouette fingerprint >= `fingerprint.similar_max` like another building or vessel: a copy under a new name), plus the usual budget/size/one-piece/deterministic gates. Example: `rumah_bola_bugis` (timpa laja tiers, tall kolong, front stair).

**Biome brief (a new place type).** When no biome in `config/paper_tale_world.json` → `biomes` fits the story place (riverbank forest, highland terraces, mangrove, savanna):
1. Copy the fields every biome must carry (`biome_required`): label; ground `base/wet/dry/grass/grass_dark/edge`; sea `near/far/foam` (a river or lake uses the same keys); sky `horizon/zenith`; `bands` (zones by distance from the water line, each starting where the last ends); `allow` per zone (+ `sea`); `fill` (recipes with a real height, only in zones that allow them); `tufts`; `creepers`; `horizon` rings (at least one `land: true`); `ambience`.
2. Colours come from the region's real light, not from another biome.
3. The place bed sound resolves from `config/paper_sound.json` `biome_ambience` (explicit entry, else the biome id's tokens); `node scripts/qa_paper_tale.mjs --cues` fails `[TALE_PLACE_BED_MISSING]` when nothing resolves.
4. Gate: `[TALE_BIOME_INCOMPLETE]` (in `checkTale` and the self-test, every biome). Example: `hutan_sungai`.

**Named landmarks.** A far landmark the story points at (an islet, a holy mountain, a ruined fort) goes in the place as `"landmarks": [{ "name": "<real name>", "why": "<its role in the story>", "kind": "island|headland|hills|mountains|treeline", "real_h": <m>, "real_dist": <m>, "jag": 0.2, "land": false, "az": [<deg>, <deg>] }]`. A ring without a name, or the retired `horizon_extra`, fails `[TALE_LANDMARK_UNNAMED]`.

**Indoor beats.** The T-C world builds open-air dioramas only. A place marked `"interior": true` fails `[TALE_INTERIOR_UNBUILT]`. Stage the beat at the doorway, on the veranda, or under the stilt house, where the house reads as the story's house. A room shell is a later engine job, not a per-tale hack.

## 1c. The tale's people: cast, costumes, acting, curses, villagers

**A new tale character** is a row in `config/paper_characters.json` → `characters` (role `"tale"`), never code:
- `plan`: `biped` (people, giants by `height`, children), `quadruped` (buffalo, tiger, deer, crocodile by proportions), `bird`. A creature that only appears and never acts (a whale, a dragon in the sky) is a **recipe** (kind `creature`), not a character.
- `culture` (minang, bugis, jawa...): it must equal the tale's `culture`, or the tale's cast entry says `"outsider": true` because the story makes them strangers (`[TALE_CAST_CULTURE]`).
- `base` + `axes` (costume / headwear / face). Every costume print (`motif`, `bottom_motif`) in the base and in EVERY option comes from the people's motif family (`config/paper_tale_world.json` → `culture_family`, motifs' `region` in `config/paper_motifs.json`), because the user may pick any option (`[TALE_COSTUME_FOREIGN]`). Research the real dress: baju bodo + lipa sabbe for Bugis, baju kurung + songket for Minang.
- The user picks the variant from the sheet (`selected.<id>`); an unpicked character never enters a scene.

**Acting.** Each cast cue may name an `action` of its body plan (`config/paper_characters.json` → `actions.<plan>`): talk, point, wave, cheer, lean_look, walk, kneel_pray, kneel_plead, refuse, weep, sembah, arms_open. A name the plan lacks used to fall back to idle silently; now it fails `[TALE_ACTION_UNKNOWN]`. Under a strong mood (`acting.strong_moods`: duka, badai, heroik...) a tale or narration shot where every actor only stands, talks or walks fails `[TALE_ACTING_FLAT]`. When the brief names no action, the planner gives the speaker and the listeners the mood's acting (`acting.by_mood`), so brief `actions` are only for story-specific moves. A gesture the library lacks becomes a new action row (keyframes on the plan's joints, t = 0..1, looped; kneeling uses `root_y` = minus the shin length); check it with `node scripts/qa_paper_character.mjs`.

**Curses and changes.** Brief beat `"transform": { "who": "<actor>", "to": "batu" | "emas" | "kayu" | "garam" | "menjadi", "into": "<cast id for menjadi>" }`; the planner writes the cue `transform {to, at: [0.25, 0.8]}`. Tint rows freeze the pose and turn the paper to that colour; `menjadi` folds the actor away and unfolds the `into` character at the same mark (a monkey becoming a prince). A new kind of change is a row in `config/paper_tale_world.json` → `transforms`. Gates: `[TALE_TRANSFORM_UNKNOWN]` (unknown row, `into` not in the cast, the retired `stone` cue), `[TALE_TRANSFORM_UNSEEN]` (the actor's head is off screen at the middle of the change).

**Villagers.** Brief or tale `"extras": [{ "place": "<place>", "who": "warga_<people>", "n": 1..3, "action": "idle" | "cheer" | ... }]`. They stand behind the action as the lens sees it, facing it, one per proposed variant (no twins), and need no pick. A people with no villager row gets a new `warga_<people>` character (role `"extra"`, `culture`, costume options from their motifs). Gates: `[TALE_EXTRAS_UNKNOWN]` (not role extra, unknown place, more than the variants or `acting.extras_max`) and the culture / costume gates above.

## 2. Plan the tale (brief → `tale.json`)

```bash
node scripts/plan_tale.mjs --brief <brief.json>            # dry run: plan + every tale gate (data + framing probe)
node scripts/plan_tale.mjs --brief <brief.json> --write    # only writes when every gate is clean
```

The planner (`src/core/paperTalePlan.ts`) adds:
- line times;
- the tale actors' marks;
- one **frame intent** per shot `{size, angle, side_deg, flip, subject, push_m}`, chosen by `autoFrame`: a wide/high opening, varied sizes, one low angle on the last tale beat, and the trio flipped for the second half;
- bridges;
- the set at real size.

The **camera + trio solver** (`src/core/paperTaleSolve.ts`) turns each intent into a lens and the trio's marks when the tale loads, using `config/paper_tale_world.json` → `solver`:
- The trio stands in camera space, on the front layer.
- The trio steps back on a high lens until the top of each head stays in frame.
- The lens backs off until every listener is clear of the trio's edges.
- A lens that would repeat an earlier shot is solved again with another size or angle.

A hand `camera`, or a trio cue with `pos`, stays an override. A hand `frames` must sit inside the timing band (`[TALE_SHOT_BAND]`).

After `--write`:
1. Register the tale with one line in `src/lab/paperworld/tales/index.ts`.
2. Dress the set until the framing gates are quiet. Add `scatter` and set dressing; the planner's notes say what is still owed.

## 3. Tale gates (static, about 1 minute)

```bash
node scripts/qa_paper_tale.mjs --tale <id>        # data + framing on every 6th frame + set variety
node scripts/qa_paper_tale.mjs --self-test        # every gate proves it fires (run after touching src/core/paperTale*.ts)
node scripts/qa_paper_tale.mjs --frames --tale <id>   # per-shot start / length / mid frame (the stills sweep reads these)
node scripts/qa_paper_tale.mjs --solved           # the solver alone: a registered tale with every hand camera + trio dropped
node scripts/qa_paper_lint.mjs
npx tsc --noEmit --incremental --tsBuildInfoFile "$TEMP/tsc_paper.tsbuildinfo" -p . | grep -E "paper|taleProbe"
```

## 4. Wire the tale into the journey (T-A → T-B → T-C)

The journey scene (`src/lab/paperworld/scene_journey*.json`) names the tale as `"tale": { "fixture": "tale:<id>", "shots": { "<journey shot id>": <tale shot id> } }`:
- A tale is a oner, so a later journey tale shot continues where the previous one stopped.
- Map each journey shot to the tale shot the playhead is in at that point. `[PAPER_JOURNEY_TALE]` names the right shot.

The legacy fixtures A, B and C stay only as look-dev fixtures.

```bash
node scripts/qa_paper_journey.mjs --scene src/lab/paperworld/<scene_journey>.json --quality
node scripts/qa_paper_travel.mjs
```

## 5. Cloud stills (eye verdict)

1. Write or update a sweep in `docs/style_lab/paperworld/sweeps/`. Use one frame per shot, taken from `qa_paper_tale --frames`. One sweep may hold several tale variants; pick frames that fall inside the same shot of each tale.
2. Run ONE still job:

   ```bash
   python scripts/check_and_render.py --stage lab-stills --lab paperworld/travel --comp PaperLabFixtureC --sweep docs/style_lab/paperworld/sweeps/<sweep>.json --scale 0.5
   ```

3. Judge the contact sheet by eye. The user delegates this verdict to Claude. Record the verdict (round, run id, fixed, still failing) in `docs/style_lab/paperworld/travel/grid_status.json`.
4. Turn each complaint into a check first: a gate or a config band. Then fix it in the system (`src/core/paper*.ts`, `config/paper_*.json`), never in the tale.

## 5b. Sound (score, place ambience, voice): static, before the clip

The tale's sound is derived by RULE from data the tale already has; no per-tale sound entry is needed:
- region → instrument palette (`config/paper_score.json` `region_alias`);
- dominant mood → theme contour;
- each shot place's biome → place beds (`config/paper_sound.json` `biome_ambience`; `paperTale.taleCueShots()` passes `biome` into each `CueShot`);
- each character → its locked voice (`config/paper_voice.json`).

Kancil's narrator voice is locked. Every new tale must carry line direction: emotion, energy, pace and intent.

```bash
python scripts/qa_paper_sound.py --tales        # every region / mood / biome resolves without the default
python scripts/qa_paper_voice.py --cast         # casting + direction
python scripts/qa_paper_sound.py --self-test && python scripts/qa_paper_voice.py --self-test && python scripts/paper_score.py --self-test
```

A sound the bank lacks goes into the `wanted` list with a stand-in. Never download one without the user's yes.

## 6. Clip, then render

1. A short clip may only be made after the probe grid in `grid_status.json` is green. The clip is capped at `clip_max_seconds`.

   ```bash
   python scripts/check_and_render.py --stage clip --lab paperworld/travel --comp PaperLabJourney --frame-start <f0> --frame-end <f1> --scale 0.5
   ```

2. Bench the clip against the reference before the full render:

   ```bash
   python scripts/qa_paper_media.py --stills <stills dir> --clip <clip.mp4> --quality config/paper_quality_tale.json --scale 0.5
   python .agents/skills/style-lab/scripts/video_bench.py <clip.mp4> --against <ref.mp4>
   ```

   The T-C reference is Nicomeetssiren (`config/paper_quality_tale.json`).
3. The full render uses ONLY `python scripts/check_and_render.py --stage render`, after a green stills checklist (L140). Never dispatch a render workflow directly.

## 7. Close the session

1. Log one lesson:

   ```bash
   python scripts/agent_guard.py next-lesson
   ```

   Write it to `experience/lessons.d/<id>/`.
2. Add a `comms/<id>.md` log entry.
3. Stage only your own paths.
4. Release the locks.
