# Papercraft method: build a tale's world from its script

A tale (T-C) owns its whole world: its palette, its pieces (buildings, boats, trees, props) and its biomes
(ground, sea, sky, dressing). Nothing is borrowed from a library or from another tale, and the engine holds no
place or story names. You read the script, decide what the place would hold, and build each piece from paper
**primitives**. The gates check every law below from data and geometry, before any still or render.

Method source: the papercraft diorama method (structure primitives, numbered material laws, a palette derived from
the brief, a gallery used only as a quality bar). Only the method is taken, never its content.

## The loop (seconds, no render)

```bash
node scripts/plan_tale.mjs --brief-of malin_kundang > /tmp/ex.json   # a complete example brief (any registered id; read it, never copy its colours or pieces)
# write your own brief in out/<you>/brief.json: story facts + world {palette, pieces, biomes} + set entries
node scripts/plan_tale.mjs --brief out/<you>/brief.json      # plans shots, places and dresses the set, then runs ALL tale gates:
                                                             #   data (checkTale + craft laws) and framing (lens probes + craft frame laws)
node scripts/plan_tale.mjs --brief out/<you>/brief.json --write --out out/<you>/tale.json   # only once it prints PASS
```

Once the user wants the tale in the film, it is registered in `src/lab/paperworld/tales/index.ts` and the
registered gates run by id: `node scripts/qa_paper_craft.mjs --tale <id>` (craft laws + the anti-template scan of
engine code), `node scripts/qa_paper_tale.mjs --tale <id>` (plus `--solved`, `--cues`), and
`node scripts/qa_paper_recipe.mjs --only <piece ids>` for piece geometry.

`plan_tale --brief` prints one verdict line, `[PLAN_TALE PASS] <id>` or `[PLAN_TALE FAIL] n issue(s)`, over every
gate: the tale data, the craft laws, each own piece's geometry and what each lens sees. `info` lines (what the
dresser placed and could not place, what was measured) are hints, not failures.

Repeat until every line is PASS. Each failing line reads `[CODE] what is wrong — FIX: what to change`. Fix the
brief, never `src/core/` or the shared configs. A code you cannot fix from the brief goes to the user with what
you tried.

## 1. Palette from the script (law 10)

Before any piece, answer four questions from the script and write them in `world.palette_why`:
who (people, status, dress), where (island, coast, forest, field, highland), what hour and weather, what feeling.
Then pick colours that answer them. The **required roles** (`TALE_PALETTE_MISSING` when one is absent):

| role | what it paints |
|---|---|
| `ground`, `ground_dark` | the floor of the diorama: paler and greyer than the pieces |
| `lead`, `lead_dark` | the story's main colour (the hero's cloth, the palace roof) |
| `accent` | one contrasting colour that every piece carries somewhere |
| `ink` | lines, dark details, eyes of objects |
| `shadow` | the cool tone that shadows tint toward |
| `haze` | air between the layers, far land |
| `sky` | the horizon sky |

Add as many extra roles as the place needs (`sea`, `sea_far`, `foam`, `leaf`, `trunk`, `wall`, `roof`, `sawah`,
`sky_top`...). Every value is `#rrggbb`.

Laws checked on the palette:
- **Ground muted (law 7).** `ground` is at least `craft.ground_muted.lighter_min` lighter and
  `craft.ground_muted.desat_min` less saturated than `lead` (`TALE_GROUND_NOT_MUTED`). The ground is the table,
  the pieces carry the colour. (A night or dark-soil tale may have a dark ground; then it must still be less
  saturated.)
- **Not copied.** When half or more of your roles fall within dE `craft.copied.de` of the example palette in
  `config/paper_tale_world.json` → `craft.example_palette`, or of another tale's palette, it fails
  `TALE_PALETTE_COPIED`. Derive, do not copy.

## 2. Pieces from primitives

A piece is a recipe in `world.pieces.<id>`: `kind` (architecture, vehicle, prop, flora, rock, water, creature,
fx, sky), `real_h` (metres, the real thing's height), `mats` (role → colour), `parts` (primitives), and for
buildings and boats a `brief { real_h, features, source }`. Leave `size_m` and `budget` out: `plan_tale` builds the
piece, measures its size and cost and writes them into the tale (an `info measured` line). If you do write them,
the gates hold the built piece to them (`PAPER_RECIPE_SIZE`, `PAPER_RECIPE_BUDGET`). Prefix your ids with the tale's short code (`mk_`, `sw_`) so no
two tales clash (`TALE_PIECE_ID_CLASH`).

**Colour only from your palette.** Every `mats` value is `tale:<role>` or `print:<motif>`
(`TALE_PIECE_FOREIGN_COLOUR`). The engine rewrites `tale:<role>` to this tale's palette. A `print:<motif>` is a
printed pattern (carved gables, woven walls, sails); the motif ids are the keys of `config/paper_motifs.json` →
`motifs`, each with its `region`: use one of the tale's own people.

**Primitives** (live list: `RECIPE_OPS` in `src/core/paperRecipe.ts`; check one piece with
`node scripts/qa_paper_recipe.mjs --only <id>`):

| op | builds | key fields |
|---|---|---|
| `box` | a folded block: walls, beams, chests | `size [w,h,d]`, `at`, `mat` |
| `card` | one flat card; `cross: 2-3` makes a crossed card (trees, bushes) | `shape`, `size`, `cross` |
| `stack` | stacked shrinking layers (tiered roofs, hills, rock piles) | `shape`, `layers`, `step`, `shrink`, `mats` |
| `cyl` | a rolled tube: posts, trunks, masts, pots | `r [top,bottom]`, `h` |
| `dome` | a half-sphere of folded segments: domes, haystacks, crowns of trees | `r` |
| `prism` | a gable roof or a hull section | `w`, `h`, `d`, `skirt` |
| `deck` | a platform on posts: stilt houses, jetties, granaries | `w`, `d`, `h`, `posts [nx,nz]`, `mat`, `post_mat` |
| `stairs` | a stair with stringers | `w`, `rise`, `run`, `steps`, `mat`, `stringer_mat` |
| `layers` | parallel cards stepped in depth: sails, wave rows, foliage planes, far ridges | `shape`, `n`, `dz`, `grow`, `mats` |
| `vfold` | a V-folded card that stands by itself: fences, screens, low walls | `w`, `h`, `angle (0-180)`, `mat`, `mat_b` |
| `repeat` | n copies of a part along x or z | `n`, `along`, `span`, `part` |
| `use` | another piece of **this** tale inside this one | `recipe` |

Every part takes `at` [x,y,z] (metres, y up, the piece stands on y = 0), `rot` [x,y,z] (degrees), `scale` and an
optional `name`. Name the part that builds each brief feature. Extra fields: `card` `thick` (extrude, metres),
`cross: 2-3`, `seg`; `cyl` `center: true` (centred on `at` instead of standing on it), `seg`; `dome` `squash`;
`stack`/`layers` `thick`, `dy` (rise per layer); `repeat` `along: "ring"` with `radius` and `jitter` (0-1, seeded),
`along: "x" | "z"` with `span`.

**Where each op sits on `at`:** `box` stands on it (bottom at y, centred in x and z); `cyl` stands on its base unless
`center`; `dome` is a hemisphere whose flat side is at `at`; `prism` has its eaves at `at`.y with the ridge along x
(`w`) and the slopes across z (`d`); `deck` posts stand on `at` and the slab sits on top of them (`h`); `stairs`
climb toward +z; `layers` step back -dz in z and up dy per layer. `rot` turns counter-clockwise looking down the axis.
**Part numbers** in `PAPER_PART_DETACHED` count meshes in build order, so every repeat copy, stack layer, deck post
and stair tread is its own number; the message also names the part (`name`), so name every part.

**Shapes** (for `card`, `stack`, `layers`):
- `{ "poly": [[x,y], ...] }`: a closed outline in metres, y up.
- `{ "path": [["M",x,y], ["L",x,y], ["Q",cx,cy,x,y], ["C",c1x,c1y,c2x,c2y,x,y], ["Z"]] }`: curves (hulls, horns, waves).
- `{ "ring": { "r", "n", "wobble", "k" } }`: a closed wobbly blob with k lobes (rocks, bushes, islands).
- `{ "puffs": { "w", "h", "n", "jitter" } }`: a cloud, smoke or foliage silhouette.
- `{ "leaf": { "len", "w", "bend" } }`: a pointed leaf or frond blade.

**One connected paper model (law 2).** Parts must touch: a roof rests on the wall top (lower the roof until its
slope meets the wall corners), posts reach into the roof, sails touch or pierce their mast, culms in a clump touch
each other, leaves start at the stem. A part that floats fails `PAPER_PART_DETACHED` (the line names the loose
part numbers; the touch tolerance is 2 % of the piece's diagonal). A building or boat whose silhouette is 93 % or
more like any other building or boat (library, another tale, or your own) fails `PAPER_RECIPE_TOO_SIMILAR`: give
it the real one's own proportions and parts (a palace has its kitchen wing, a fishing boat has no tall sail).

Laws checked on pieces:
- **Law 1, round things are crossed.** A flora piece is never one flat card: card `cross: 2-3`, or `cyl`,
  `dome`, `stack`, `layers` (`TALE_ROUND_NOT_CROSSED`). A moving lens shows a flat tree edge-on.
- **Law 3, depth from layers, not blur.** Far ridges, waves, foliage and sails are `layers` or `stack`.
- **Law 4 and 9, a building reads as THAT building.** Architecture and vehicles need at least
  `craft.build_min_features` named features in `brief.features`, each built by a part with that `name`, at least
  `craft.build_min_mats` colours, and a folded volume op (`box`, `prism`, `deck`, `stack`, `cyl`, `dome`)
  (`TALE_BUILDING_FLAT`, `PAPER_RECIPE_FEATURE_MISSING`). Research the real building first (real height, roof form,
  stilts, stair, carvings) and write what you checked in `brief.source`.
- **Law 5, real size.** `real_h` on every piece except fx and sky (`TALE_PIECE_SCHEMA`). The set is scaled from
  it; a piece out of the band fails `TALE_SCALE_UNREAL` (a canoe is about 1.2 m, a stilt hut about 4 m).
- **Law 7, an accent on every piece.** Its colours differ by at least dE `craft.accent_de_min`
  (`TALE_ACCENT_FLAT`). A roof ridge, a sash, a painted prow.
- **Law 8, enough to build a place.** At least `craft.min_own_pieces` own pieces (`TALE_WORLD_MISSING`): what
  the place would hold (homes, a boat, nets, trees, rocks, a shrine, livestock).
- **Each tale its own.** A set, scatter, fill or allow entry that names a library recipe or another tale's piece
  fails `TALE_LIBRARY_PIECE`; a signature that another tale also uses fails the same code. Only `fx` and `sky`
  pieces may be shared.
- Optional fields: `stand: "sky"` (birds, clouds), `tags: ["fire"]` (marks a fire: a smoky mood such as `bahaya`
  needs a fire in the set, `TALE_AIR_MISFIT`). Do not build far land (mountains, far islands, tree lines) as
  pieces: a `stand: "far"` piece in the set is dropped. Far land is drawn by the biome's `horizon` rings and the
  place's named `landmarks`.

## 3. Biomes: the place's own ground

Each story place stands on a biome in `world.biomes.<id>` that this tale owns (`TALE_BIOME_BORROWED` otherwise).
A biome carries: `label`; `ground {base, wet, dry, grass, grass_dark, edge}`; `sea {near, far, foam}` (a river or
lake uses the same keys); `sky {horizon, zenith}`; `bands` (zones by distance from the water line, each starting
where the last ends, measured in metres from the place's `shore_z`, the water line); `allow` (zone → your piece
ids, plus `sea`, which must allow at least one piece); `fill` (your pieces with counts, only in zones
that allow them); `tufts`; `creepers`; `horizon` rings (at least one `land: true`); `ambience`. Colours are
`tale:<role>` refs or hexes from your palette. The fields are checked by `TALE_BIOME_INCOMPLETE`. An inland place
(a river, a lake, highland terraces) still has the `sea` block and `shore_z`: they draw its river or lake.

**One place per tale, for now.** The set is built in the tale's first place only; other places are dressed only
by their biome's `fill`, and a place change still brings camera cuts the brief cannot fix (`TALE_CAMERA_CUT`,
`TALE_ACTOR_TELEPORT`, `TALE_MOVE_EMPTY`). Stage the whole tale in one place until the engine builds the others.

## 4. Set and frame: what the lens sees (law 6 and 8)

In the brief, `set` lists the pieces that stand in the story: `{ "recipe": "<your piece>", "sig": "<signature>" }`
for the story's own objects (at least 2), plain entries for dressing. Each entry may take `zone` (a band of the
place's biome), `side` (`"left"`, `"right"` or `"centre"` of the stage) and `x` (metres across the stage). A zone
that does not allow the piece fails `TALE_BIOME_MISPLACED`. The planner places them by zone and, after
planning, a **set dresser** looks through every shot's lens and adds your own pieces to shots that see too little
(`src/core/paperTaleDress.ts`, numbers in `config/paper_tale_world.json` → `craft.dress`). It never puts a piece
in front of the lens path, on a cast mark, straight behind a person or on top of another piece.

What `qa_paper_craft` checks per shot, from the built scene (numbers in `craft.frame`):
- **`TALE_FRAME_SPARSE` (law 8).** Unless actors fill at least `close_actor_share` of the frame, the lens must see
  at least `min_pieces` pieces of at least `min_kinds` kinds. Fix: add set entries in that shot's place with a
  `zone` (a band of the biome that allows the piece), a `side` (`"left"`, `"right"`, `"centre"`) or an `x` in metres.
  `plan_tale` prints `dresser left: <shot>:<reason>=<count>` when it could not fill a shot: `clones` (more copies of
  one kind than `max_clones`), `hog` (the piece would fill too much), `tiny` (under `min_share` of the frame at
  that depth: pieces under about 1 m vanish behind the action, so give the shot a piece over 2 m), `behind_actor`
  (it would stand right behind a person), `lens`, `cast`, `piece` (no room), and `zone <z> has no own piece`
  (that band's `allow` lists none of your pieces: allow more of your pieces in more bands). The quickest fix is
  usually larger non-flora pieces allowed in more bands.
- **`TALE_FRAME_CLONES`.** No more than `max_clones` copies of one building, boat, prop or creature in view.
- **`TALE_FRAME_FOCUS` (law 6).** The sharp band (around the focus distance, `focus_k`) covers between
  `focus_min` and `focus_max` of the frame's rows: put ground and pieces at the action's distance, and layers in
  front of and behind it.

The lens and the trio are solved from the staging, so some framing codes are fixed through the beat, not a
field: `TALE_CAST_COVERS_CAST` and `TALE_TRIO_COVERS_CAST` (one body hides another face) clear when you change an
actor's `actions` entry for that beat (a kneel, a weep or a point changes the body's outline) or the beat's cast.

Moving a piece near a lens path shifts the solved camera: after adding pieces, rerun `qa_paper_tale` for
`TALE_CAST_SEES_TRIO`, `TALE_TRIO_COVERS_CAST`, `TALE_LENS_BRUSH`, and move the piece deeper (further from the
camera) when one fires.

## 5. Anti-template (law 11)

No tale, place, people or piece name of any tale may appear in engine code (`src/core/`) or in the shared
configs' code paths. `qa_paper_craft` scans for every word a tale owns and fails when one is found in code. A need
that only one story has is data in that tale's `world`, never a branch in the engine.

## 6. Gallery as a quality bar only (law 12)

The registered tales (`src/lab/paperworld/tales/*/tale.json`) and the papercraft gallery show the level to reach:
how many pieces a frame holds, how a stilt house reads, how a sea is layered. Look at them to judge your own work.
Never copy their ids, colours, part lists or positions; the copy gates (`TALE_PALETTE_COPIED`,
`TALE_LIBRARY_PIECE`, `PAPER_RECIPE_TOO_SIMILAR`) catch it.

## The laws at a glance

| # | law | gate |
|---|---|---|
| 1 | round things are crossed cards or rolled volumes | `TALE_ROUND_NOT_CROSSED` |
| 2 | everything is folded paper: cards, boxes, tubes, no smooth meshes | primitives only (`validateRecipes`) |
| 3 | depth from stepped layers, not blur | `layers` / `stack` for far land, waves, foliage |
| 4 | a building reads through its named features | `TALE_BUILDING_FLAT`, `PAPER_RECIPE_FEATURE_MISSING` |
| 5 | every piece at its real size | `TALE_PIECE_SCHEMA`, `TALE_SCALE_UNREAL` |
| 6 | a sharp band at the action, layers before and behind | `TALE_FRAME_FOCUS` |
| 7 | muted ground, coloured pieces, an accent on each | `TALE_GROUND_NOT_MUTED`, `TALE_ACCENT_FLAT` |
| 8 | groups of 4-8 different pieces, few copies | `TALE_WORLD_MISSING`, `TALE_FRAME_SPARSE`, `TALE_FRAME_CLONES` |
| 9 | buildings and boats in 3+ paper colours with folded volume | `TALE_BUILDING_FLAT` |
| 10 | the palette comes from the script | `TALE_PALETTE_MISSING`, `TALE_PIECE_FOREIGN_COLOUR` |
| 11 | no template: each tale owns its world, no names in code | `TALE_LIBRARY_PIECE`, `TALE_BIOME_BORROWED`, anti-template scan |
| 12 | the gallery is a bar, never a source | `TALE_PALETTE_COPIED`, `PAPER_RECIPE_TOO_SIMILAR` |
