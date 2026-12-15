# Journey beat sheet: the data contract

One JSON object. Allowed words for every id field: `node scripts/paper_contract.mjs` (live from the configs; it
prints the same list as `--json`). Limits marked *(band)* come from `config/paper_journey.json`,
`config/paper_shot_grammar.json` or `config/paper_quality.json`; the vocabulary prints their current values.
Working example: `src/lab/paperworld/scene_journey.json`.

## Time

All times are **seconds from the start of the film**. The film has two segments on one clock:

```
0 ............ travel.duration_s ............ duration_s + land_s ........ end
   map flight (tier A, then B)   | landing set (tier B, title card) | the tale (tier C)
```

- The flight cuts to the landing set behind a cloud wipe at `travel.duration_s`.
- That is the ONLY cloud bank of the flight (`travel.cloud: "single"`, the default). Every other boundary of the plane ride (the montage skip, map_low -> landing set) is a hard cut; a second wipe in tiers A/B fails `PAPER_CLOUD_SPAM`. `"every_cut"` exists only for old sheets.
- The travel segment ends at `duration_s + land_s`; the first tale shot starts exactly there.
- The film ends where the last shot ends. Runtime *(band 20-30 s)*.
- The plane ride is about 20 s (iky 2026-12-15): tier A about 10 s (choose `duration_s` so `--marks` puts `ta_cut` near 10; tier B map_low is `tb_s` 3.6 s of it) and tier B about 10 s (map_low + `land_s`). Example: `duration_s` 13.6, `land_s` 6.4 (`PAPER_JOURNEY_TIER_TIME`).

## Top level

| field | type | meaning |
|---|---|---|
| `fps` | number | 30 |
| `world_state` | string | where the last episode ended; the lab uses `src/lab/paperworld/world_state_fixture.json` (the plane starts in Jawa Tengah) |
| `travel` | object | the flight (below) |
| `shots` | array | the travel plan's map shots `{ id, kind: "travel" or "land", place, from?, to?, transition? }`; copy the example's two entries and change `to` / `place` to your pin, or `[]`. These entries belong to the flight planner and use its own words (`kind`, `transition: "land"`) and number ids; they are not beat shots and do not use the beat transition vocabulary |
| `probes` | array | frames the gates inspect `{ probe: "J1_name", t }`, `t` = seconds or a mark (`reveal`, `cut`, `ta_cut`); one per beat is enough |
| `beats` | array | the story (below) *(band 6-8 beats)* |
| `title_card` | object | the printed banner in the landing set (below) |
| `tale` | object | which tale fixture plays the tier-C shots (below) |

## `travel`

| field | type | meaning |
|---|---|---|
| `from` | `"@world_state"`, a pin id or `[lon, lat]` | start; use `"@world_state"` |
| `to` | pin id | the destination tale's pin (vocabulary `travel.to`) |
| `duration_s` | number | map flight seconds (the example: 14) |
| `land_s` | number | landing-set seconds after the cloud wipe (the example: 7) |
| `reveal` | `"auto"` | climbs over long sea crossings; keep `"auto"` |
| `mood_from` | mood id | the light / sound mood at the start |
| `mood_keys` | array | mood changes `{ t, mood }`: `t` = seconds or a mark: `skip` (montage cut, long routes only), `ta_cut` (the plane dives toward the place), `cut` (the cloud wipe), `reveal`, `reveal_end`. Which marks a route has, and when: `qa_paper_journey.mjs --scene <sheet> --marks`. The last key is the arrival mood |
| `seed` | number | any integer; same seed = same film |

## `beats[]`

`{ id, role?, event, lines?, shots, key_shot? }`

- `id`: `"b1"`, `"b2"`, ... unique.
- `role`: an arc role, each used once, in the vocabulary's order (depart, danger, climax, arrive, resolve). A beat
  may have no role (e.g. the title-card beat).
- `event`: one plain sentence, who does what (it labels the board frame for the user).
- `key_shot`: index of the shot used for the board frame (default 0).

### `beats[].shots[]`

| field | type | meaning |
|---|---|---|
| `id` | string | unique across the whole sheet: `"1"`, `"2"`, ... |
| `t` | `[t0, t1]` | the shot's window; windows are back to back with no gap, the first starts at 0 |
| `tier` | A, B or C | A = the map from high, B = map low / landing set, C = inside the tale. Run A, then B, then C, once each |
| `size` | size id | extreme_wide, wide, medium, close |
| `move` | move id | one committed camera move; `follow` locks onto the plane (use it for the flight and the set) |
| `anchor` | anchor id | where the subject sits (thirds) |
| `angle` | angle id | low shows more horizon and reads depth best in the set |
| `view` | view id | where the lens stands around the subject (optional) |
| `place` | `"map"`, a pin id or a tale set id | map shots: `"map"`; set shots: the destination pin; tale shots: the tale fixture shot's place |
| `subject` | `"vehicle"`, `"landscape"` or a cast id | what the lens frames |
| `transition` | transition id | the transition INTO this shot. A change of tier needs one allowed for that pair (A>B: cloud_sweep or crane; B>C: enter_gate or title_card). A change of place inside one tier (e.g. two tale places) needs a sweep (`cloud_sweep`, `wave_sweep`, `smoke_sweep`) or `travel_sweep` on one map, else `PAPER_TRANSITION_MISSING`. Leave it out only to continue the same place |

Seconds per shot *(band ~2.5 s)*; vary the sizes (the gate flags a flat run of one size).

During the flight (shots inside `[0, travel.duration_s]`) the map camera follows the route: `size`, `angle`,
`view` and `anchor` on those shots label them for the board and the story gates but do not move the camera. From
the cloud wipe on (the landing set) and in the tale, those fields frame the camera.

### `beats[].lines[]`

`{ who, text, emotion, at? }`

- `who`: `narrator` or a cast id (the cast's mouths move on their lines).
- `text`: what is said, in the film's language. It must fit inside its beat at the speech rate *(band: cast 2.6,
  narrator 2.8 words/s)*.
- `emotion`: an emotion id (it sets the printed face of the cast member).
- `at`: optional seconds into the beat to start; lines without it follow each other.
- Subtitles are cut into chunks of up to 3 words: reword so the last chunk of a line keeps 2+ words; no line may
  start in the last 0.6 s of the film (not the beat); the narrator should speak on most beats.
- The voice gate mixes the lines that fall in the travel sound (flight + landing set); words in the tale are
  listed as a note, because the tale has its own sound.

## `title_card`

`{ text, sub?, t: [t0, t1] }`: `text` = the place or tale name *(band <= 26 chars)*, `sub` = the region. `t` lies
inside the landing set (`duration_s` .. `duration_s + land_s`), held 1.6-4.5 s. Keep the set's shot a calm
`follow` while it stands so the banner stays in frame.

## `tale`

`{ fixture, shots: { "<journey shot id>": <fixture shot id> } }`: every tier-C shot names the fixture shot it plays.
A tale shot may be no longer than one fixture shot (fixture C: 2 s each). Fixture C is a generic village (the
vocabulary lists its shots with place and mood); shot 5 (`gerbang`, the gate) suits the step into the tale.

## A tale's `world` (tale.json and the tale brief)

A tale owns its world; nothing comes from a library or another tale. Method and laws:
`references/PAPERCRAFT_METHOD.md`.

| field | type | meaning |
|---|---|---|
| `world.palette_why` | string | who, where, what hour, what feeling: the reasons for the colours |
| `world.palette` | `{ role: "#rrggbb" }` | required roles `ground, ground_dark, lead, lead_dark, accent, ink, shadow, haze, sky`; any extra roles |
| `world.pieces.<id>` | recipe | `kind`, `real_h` (m), `mats` (`tale:<role>` or `print:<motif>`), `parts` (primitives), `brief {real_h, features, source}` for buildings and boats, optional `stand: "sky"`, `tags`; `size_m` and `budget` are measured by `plan_tale` when left out |
| `world.biomes.<id>` | biome | `label, ground, sea, sky, bands, allow, fill, tufts, creepers, horizon, ambience`; allow and fill name only this tale's pieces |

Places in the tale point at their biome with `places.<place>.biome`; `set[]` and `scatter[]` name only
`world.pieces` ids. Piece ids carry the tale's short prefix so two tales never clash.

## The episode-1 studio (tale `kind: "studio"`)

Episode 1 (`opening: "studio"`) opens in the trio's own 3D paper studio, played by the same T-C engine as a tale
(iky 2026-12-15: no flat 2D studio). It is a tale.json with `kind: "studio"` (example:
`src/lab/paperworld/tales/studio_kirana/tale.json`, played by `src/series/timun-mas-paper/StudioTale.tsx`):

| field | meaning |
|---|---|
| `kind` | `"studio"`: not a story. No `cast`, no `direction`; the story gates (structure, pov, colour script, modes) are skipped, the craft, framing, line and camera gates still run |
| `shots[]` | `mode: "witness"`, the trio hand placed in `cast` (speakers face the lens), hand `camera` per shot; the four host lines (greeting, follow, series rule, "let's fly to <tale>") |
| `launch` | `{ shot, at: [u0, u1], from, via, to, cloud_s?, visible_from }`: on the LAST shot the travel plane rig takes off with Kirana and Kancil on its seat and Bangau beside it, along the curve from -> via -> to (out through the studio window); the last `cloud_s` seconds a cloud bank covers the lens (`TALE_LAUNCH_SCHEMA`). `visible_from` = the first shot the plane stands parked in the set at `from` (empty seat, no crane) while the trio boards it |
| cast cue `climb` | `{ at: [u0, u1], to: [x, y, z], via?, action? }` on any shot's cast cue: the actor climbs / steps up from its mark through `via` to `to` over that window (facing the travel, playing `action`), then holds the cue's own `action` at `to` (e.g. `sit`). General vocabulary: boarding a plane, a boat, a cart |

The journey's flight then opens out of that bank by itself (`opening: "studio"` sets `TravelSpec.open_cloud`), so
studio -> T-A is one cloud transition. Boarding is shown, never a cut: the plane is parked visible
(`launch.visible_from`), Kirana and Kancil walk to it and `climb` onto the wing into the seat (ending within
`config/paper_tale_world.json` `launch.board_tol_m` of `launch.from`, then `action: "sit"`), Bangau flies to beside
it — a rider who is on the floor before the take-off and seated in it fails `TALE_LAUNCH_TELEPORT`.

## A tale brief's director layer (plan_tale; method: `DIRECTING.md`)

Every new tale brief carries it; `plan_tale` fails without `direction`. Words and numbers: `config/paper_tale_world.json` → `direction`.

| field | type | meaning |
|---|---|---|
| `direction.logline` / `theme` / `question` | text | the tale in one sentence, what it is about, the question the hook asks and the climax answers |
| `direction.pov` | cast id | whose story it is: on the stage in >= 50 % of acted beats, the climax and the last beat (`TALE_POV`) |
| `direction.setups[]` | `{ what, setup, payoff }` | a thing named in beat `setup` (line or set `sig`), SHOWN changing in beat `payoff` (1-based) (`TALE_SETUP_PAYOFF`) |
| `cast.<id>.size` | `adult` / `child` / `baby` / `giant` | scale of the actor (`direction.sizes`); a card saying raksasa / buto / bayi needs it (`TALE_SIZE_WORDS`) |
| `set[].place` | place id | the place the piece stands at (default the first): each place dressed with its own pieces |
| `beats[].fn` | `hook` `setup` `inciting` `rise` `climax` `release` `resolve` | the beat's dramatic job (`TALE_STRUCTURE`) |
| `beats[].feel` | 0..1 | intensity; the climax is the peak (`TALE_EMOTION_CURVE`) |
| `beats[].why` | text | what this beat gives the audience that no other does |
| `beats[].actions.<id>` | action id | what each actor does; left out = a mood default, reported as a WARN |
| `beats[].moves.<id>` | `{ to?, yaw_deg?, m?, gait?, after? }` | a walk / run across the beat (`to` left / right / toward / away); `after` = chase that actor from `moves.gap_m` behind |
| `beats[].env[]` | `{ kind: rise, recipe, at: [u0, u1], n?, between? / near?, spread_m?, scale? }` or `{ kind: flood, tint?, at, level_m? }` | the world changes in the beat (`TALE_ENV_SCHEMA`) |
| `beats[].transform.to` | `tenggelam`, `batu`, `emas`, `kayu`, `garam`, `menjadi` (+ `into`, `at: [u0, u1]`) | who changes over the beat, and when |
| `beats[].trio` | `true` / `false` | the host trio is OFF story beats by default (it is not in the film); `true` puts them back at the frame edge (rare), `false` forces a single-face close-up even with two actors on stage. Hosts belong to `witness` beats (`TALE_TRIO_OVER_STORY`) |
| `beats[].hold_s` | s | silence after the beat's last line before the cut (a breath); the planner adds one by `fn` (`direction.breath.by_fn`) and after the host opener (`open_move_s`) |
| `beats[].frame` | `{ size, angle, side_deg, flip, subject, push_m }` | your frame: locked, never swapped silently (`TALE_FRAMING_REPEAT` reports a repeat) |
| `beats[].said_not_shown` | `{ word: why }` | a show-word said but meant otherwise (`TALE_WORDS_UNSHOWN`) |
| `beats[].lines[].dur` | s | the real spoken length, written by `paper_sync_lines.mjs` from the voice (`TALE_VOICE_UNTIMED` under `--production`). Keep it in the brief too: the planner times lines back to back from `at` + `dur`, so a re-plan keeps the voice timing |

The probe also measures each frame: `TALE_SIZE_LABEL` (the label matches the subject's height on screen, `direction.size_h`)
and `TALE_UI_SAFE` (name cards outside the 9:16 platform UI, `direction.ui_safe`).

## Reading the gate output

- `title card up A/B frames, min width W`: of the B frames the banner stands, A have all four corners in the safe
  frame; W is its smallest width as a share of the frame. A < B is fine while the gate passes (it folds up and down).
- `--marks`: `reveal` / `reveal_end` = the climb that shows the sea crossing (0 = it starts at once); `skip` = the
  montage cut, present only when the flight is long for its `duration_s` (`null` otherwise); `ta_cut` = the dive
  toward the place; `cut` = the cloud wipe, always at `duration_s`.
- `--board`: one entry per frame for the user's eye. `journeyFrame` is the frame on the film clock; `frame` is the
  frame inside the composition named in `comp` (for tale shots that is the tale fixture's own clock).
