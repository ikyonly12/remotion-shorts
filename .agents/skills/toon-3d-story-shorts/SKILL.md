---
name: toon-3d-story-shorts
description: >-
  Use when creating, scripting, staging 3D worlds and characters, debugging visual quality,
  mixing adaptive audio, or cloud-rendering 1080x1920 30fps animated toon story shorts with
  Remotion and Three.js.
license: MIT
metadata:
  version: "3.3.0"
  format: "1080x1920@30fps"
  render_mode: "cinematic_pbr"
  learning_automation: "auto-evolve"
  asset_acquisition: "autonomous-cc0"
  cross_llm_portable: "true"
  commercial_clean: "true"
---

# Toon 3D Story Shorts (`1080×1920`, `30 fps`, Cinematic Realism Engine v3.3)

Produce original vertical animated story shorts in a **2D-editorial-characters-in-Blender-grade-3D-PBR-worlds** pipeline (Remotion + Three.js + Volumetric Sunlight/God-Rays + 2D-Welded Handheld Props + Poly Haven & AmbientCG CC0 glTF/PBR/Decals + Commercial-Safe CC0 SFX + Voice DSP + ElevenLabs Character Casting + Python `-14.2 LUFS` mastering + Real-3D `Box3` Physics QA + Automated **Learning by Experience** + Mandatory **Multimodal MP4 Critique**).

> **CRITICAL FOR ANY LLM IN A NEW SESSION OR NEW REPOSITORY**:
> Read [references/LLM_EXECUTION_PLAYBOOK.md](references/LLM_EXECUTION_PLAYBOOK.md) FIRST! It contains exact bootstrap commands, copy-pasteable v3.3 API patterns, the anti-pattern rejection matrix, and the exact exit-code-0 preflight + multimodal MP4 critique protocol.

---

## Step 0: Bootstrap (If New Repo), Experience Recall & Autonomous Asset Acquisition

1. **If bootstrapping a brand-new repository** (copies `src/core/`, `scripts/`, clean sanitized `experience/`, `workflows/`, `public/models/` & `public/sfx/` manifests, and configs — ZERO private creator episodes!):
   ```bash
   python <this-skill-dir>/scripts/bootstrap_workspace.py --target .
   npm install
   python scripts/fetch_cc0_assets.py --build-index --install-pack tier1_full --register-ts
   ```
2. **Run Experience Recall FIRST** (prints active weighted lessons `L001–L022`, self-contained anti-repetition history from `experience/anti_repetition_ledger.json`, & creative surprise recommendations — NEVER peek at old `src/series/*` folders!):
   ```bash
   python scripts/learn_from_episode.py --mode recall --slug <new-slug>
   ```
3. **Write `SCRIPT.md` FIRST** — derive setting, unique buildings, hero props, signage styles, and audio needs strictly from the story (NEVER warp a story to fit generic templates).
4. **Autonomous CC0 Asset & Commercial-Safe SFX Acquisition**:
   - **3D Models / PBR / Decals**: check `public/models/MANIFEST.json` & [references/CATALOG.md](references/CATALOG.md). If missing locally, auto-acquire from the 2,773+ CC0 Poly Haven + AmbientCG Tier 2 catalog:
     ```bash
     python scripts/fetch_cc0_assets.py --auto-acquire "<setting & hero keywords>" --max-models 3 --max-pbr 1 --max-decals 1
     ```
     Respect `CC0_RESTRICTED_CULTURE_TAGS` (`checkPropCulturalFit`) so Western cafe/highway assets never leak into rural Indonesian kampung worlds. For hyper-specific local props not on CC0 APIs, sculpt with `ExtrudeGeometry`/`LatheGeometry`/`TubeGeometry` (zero raw BoxGeometry slabs) and promote into `src/core/`.
   - **Commercial-Safe YouTube SFX (`public/sfx/`)**:
     ```bash
     python scripts/fetch_cc0_sfx.py --list
     python scripts/fetch_cc0_sfx.py --search-wikimedia "<real sound query>"
     ```
     Use ONLY `CC0-1.0` / `Public-Domain` / `CC-BY-4.0` (w/ credit) audio — NEVER `CC-BY-NC` or `Sampling+`. Note: `intent: "real_world"` sounds MUST use real CC0 recordings, while intentional fake recordings / speaker gags (`intent: "comedic_gag" | "speaker_recording"`) are explicitly allowed!

---

## Non-Negotiable Production & Cinematic Realism Rules (`v3.3.0`)

> **Multi-LLM Shared-Repo Sync (`LLM_COMMS.md`)**: Before editing files or starting an episode, run `git fetch origin`, inspect & analyze any new commits (`HEAD..origin/main`), fast-forward cleanly (never `--force`), and check `LLM_COMMS.md` (if present at workspace root) for active locks and peer handoffs. Always log your commit summary and lock updates in `LLM_COMMS.md` on every push (keep `LLM_COMMS.md` strictly out of `.agents/skills/`). If the workspace has `comms/README.md` (multi-agent protocol), follow it instead of `LLM_COMMS.md` (frozen archive): `AGENT_ID` + `Agent: <id>` trailer on every commit, `python scripts/agent_guard.py status` at start, lock claims in `comms/locks/`, your own log `comms/<id>.md`, namespaced lesson files `experience/lessons.d/<id>/`.

1. **Zero Local WebGL Rendering**: NEVER run `renderStill`, `renderMedia`, `remotion render`, `remotion studio`, or `scripts/render-still.mjs` locally. All WebGL stills (`render-stills.yml`, `scale=1`) and full 1080p renders (`render-sharded.yml`, 20 shards × 2 tabs, `grain: false`, `<= 55 MB`) execute on GitHub Actions.
2. **Strict Per-Episode Folder Isolation & Clean Commercial Packaging**: Every new episode lives solely in `src/series/<slug>/`. Never edit previous episodes (`src/videos/*`, older `src/series/*`), never peek at old `src/series/*` folders for anti-repetition (rely solely on `experience/anti_repetition_ledger.json`), and never put private episode slugs in `scripts/` or `.agents/skills/`.
3. **2D-Welded Handheld Props ONLY (`[V3.3_HANDHELD_2D_ONLY]`)**: ALL props held or interacted with by a character (`bucket`, `megaphone`, `lantern`, `mallet`, `broom`, `spatula`, `plastic_bag`, `tray`, `fishing_rod`, `umbrella`, `coffee`, `phone`) MUST be drawn in 2D via `HeldProp` inside `src/core/toon.ts` (`bodyFront`/`bodySide`/`bodyBack`) welded directly to wrist pixel coordinates! NEVER use deprecated 3D `attachPropToActorSocket()` on new episodes. Only stationary/world/grounded props remain 3D PBR/CC0.
4. **Visible Golden Sunlight, Volumetric God-Rays & Crisp Shadows**: Golden/dawn/senja exteriors MUST show clear warm directional sunlight (`rig.sunRays` volumetric god-ray shafts + `rig.sunFlare` warm glare + painterly wispy `cloudHD` + tight `shadowRange=28m` + darkened contact blob shadows). Position sun visibly ahead/diagonal (`sunAz: -28..+28`, `sunEl: 12..22`, or `sunMode: "world"`) — NEVER default senja to dark grey-purple overcast!
5. **Zero Green-White Signboards (`[V3.3_NO_GREEN_WHITE_SIGN]`)**: Legacy green-white boards (`plang_rt_rw` and `classic_enamel`) are permanently deleted and hard-blocked. ALWAYS pass explicit authentic `style` (`papan_kayu_cat`, `spanduk_warung`, `papan_kapur`, `seng_jadul`, `neon_box`, `poster_kertas`, `plat_nomor_rumah`) to `signBoardTex()`, `wallArtworkTex()` for interior paintings, and `clockFaceTexAt(key, worldClockTime)` for synced clocks.
6. **Varied Architecture, Road Zoning & Dynamic Cast/Crowds**:
   - NEVER place buildings/warungs mid-road (`createVillageStreet({ reserveHeroLot, layout })` + `hazardCorridors`, `roadZoningApplied: true`).
   - Break brown-brick box monotony with pastel plaster facades, `house_perumahan_kluster`, `house_2f_balkon`, and open hillside garden gaps.
   - Vary speaking cast size naturally per story (2–6+ roles — NEVER lock every episode to 4 characters!) and populate busy streets/markets with `createVillageCrowd()` (4–12 villagers w/ hijabs, pecis, caps, caping, scarves).
6b. **Far-Field Silhouettes & Cast Gender (v3.4 — L122/L123)**:
   - The far background is NEVER bare fog: `createHorizonEnvironment` builds `farField.ts` silhouettes (roofs, palms, bamboo, poles, minaret, saung, stilt houses, shophouses ...) by default. Every call MUST pass `setting: "<what the place is>"` or `farField: { theme, landmarks }` (themes: kampung, sawah, sungai, pesisir, pasar_kota, hutan_bukit); add story landmarks when the script names one; `farField: false` is forbidden. Gate: `node scripts/qa_far_field.mjs <slug>` (preflight) + `--self-test`.
   - The drawn gender, the voice model and the script MUST agree: every speaking hero `Outfit` declares `gender: "female" | "male"` (hero presets already do; `toon.ts` then draws lashes/blush/lips/earrings and visible hair even under a caping), speaker ids like `bu_/ibu_/mbak_/neng_` vs `pak_/mas_/bang_` need a voice of that gender (`voice_direction.py` fails `[VOICE_GENDER_MISMATCH]` before credits are spent), and each speaker id is bound to a named `const OUTFIT_X: Outfit` in the same call. Gate: `node scripts/qa_cast_gender.mjs <slug>` (preflight) + `--self-test`.
6c. **Story-Driven Site Plan (v3.5 — L124)**:
   - World building is rolled from the story, not copied: run `node scripts/plan_site.mjs --slug <slug> --brief "<lokasi/kejadian>"` BEFORE `world.ts`. It picks one of 14 place typologies (`config/kampung_typologies.json`), then derives street shape/layout, edge scenery (`edgeLeft`/`edgeRight` = houses|sawah|kebun|lapangan|kali|tembok|rel), house grammar (`houseGrammar.ts`: floors/roof/wall/facade/extras/stilt + neighbour anti-repeat), plot rhythm (setback, fences, yards via `frontage.ts`), palette, far-field theme/landmarks and 3 "only here" signatures.
   - Paste the literals from `SITE_PLAN.md` into `createVillageStreet({... site: SITE_PLAN })` (`import { SITE_PLAN } from "./site"`), pass the far-field line to `createHorizonEnvironment`, build every signature as an object named `sig_<id>` and put each in a shot. NEVER hand-edit `site.ts` and NEVER copy another episode's street.
   - Gates: `qa_site_plan.mjs <slug>` (hard-fail preflight for new episodes), `qa_set_novelty.mjs` (`[TYPOLOGY_REPEAT]`, `[WORLD_TOO_SIMILAR]`), self-test in `qa_contract` §13. Stills review adds `site_reads_as_its_own_place`, `houses_differ_from_each_other`, `signatures_visible`. Visual lab: composition `ScratchSiteLab` (4 typologies) via `render-stills.yml`.
7. **Kinetic Character Acting, Camera Grammar v3.3 & Real-3D Physics (`qa_scene_physics.mjs`)**:
   - Use `createPBRRoomShell({ roomType: "empty_shell" | "bedroom" })`, `bodyBack()` (when moving/facing away + `hat: "helmet"` on moto), `mode: "run"`, `squash`, `poseAtBeat()` (`<= 2.2s`), `groundY` blob shadows, `actorShadow: true`, `stateTransitions`, `propTimelines`, and Rule B transitions (L040): a location/subject change uses a cross-dissolve (`transition: "dissolve"`, 12f), NEVER a jump cut; a hard cut is allowed ONLY when the camera stays on the SAME subject and only the shot size and/or camera angle changes, paired with camera movement inside the incoming shot (`transition: "cut"`).
   - Use Camera Grammar v3.3 (`crashZoomShot`, `orbitArcShot`, `followTrackShot`, `parallaxRevealShot`, `rackFocusDof`) + immersive animated micro-world cutaways (`cutawayBrollShot`) rather than static flat diagrams.
8. **Bilingual Flexibility (`en` | `id`)**: Match the user's language across narration, dialogue, signage, and `Subtitles.tsx`.
9. **Water, Surfaces & World Audit — Stage 1 (L061–L069)**:
   - **Ditch opt-in, far side from the hero lot (L061)**: `withDrainGutter` defaults to `false` — a street with no explicit opt-in has NO gutter. A gutter is appropriate only on an ordinary kampung road, away from the warung door / hero lot / staging area; NEVER in front of a warung, a door, or the hero lot. When opted in, the builder puts it on the FAR side from `reserveHeroLot` (hero lot right → gutter left) — this is enforced in code, not by convention.
   - **Water is data (L062–L063)**: every water surface is registered as a `SurfaceZone` `kind: "water"` through `createWaterFeature`; `createVillageStreet` returns its full surface list. Every placement (`placeCC0Model`, `createInstancedGLBCluster`) calls `resolveSurfaceAt(x, z)` and REJECTS (throws `[WATER_CLIP]` / `[NO_SURFACE]` / `[VOID_SURFACE]`) on water, void, or no surface — never silently accept raw XZ. Reuse a street's surfaces with `registryFromZones(street.surfaces)`.
   - **No blanket ground zones (L064)**: never declare a giant `ground` zone that swallows the gutter — declare the water zone and split the ground around it. A ground zone overlapping registered water fails `[SURFACE_OVERLAP]`.
   - **Support relations & honest radii (L066, L068)**: a prop on/in/attached to another declares `support: { relation: "on-top-of" | "inside" | "attached-to", targetId }` (supported pairs are exempt from `[CLEARANCE]` against their carrier). A declared radius must match the real footprint (`actualFootprint`) — a faked radius fails `[RADIUS_FAKE]`.
   - **Validation is a hard gate (L065, L067, L069)**: `validateStoryBreakdown` + the world audit (`qa_world_audit.mjs`, which replays the REAL `world.ts` street geometry) both run in preflight for every episode; a breakdown that passes the first can still fail the second. Use literal numbers for `.group.position.set(...)` — a non-literal offset makes the street unreplayable and fails `[WORLD_AUDIT_UNREPLAYABLE]`.
10. **Set-Logic Gate, Structured Stills Checklist, Grid Comparison + Callback Coverage, Dimensi 1 Block — Stage 2 (L070–L077)**:
   - **Set-logic gate (L070–L074)**: `qa_set_logic.mjs` runs in preflight after the world audit and checks what objects ARE, not just where they are — `[SET_PLANT_SURFACE]` (a land plant on water / road / plank deck / indoor tile / terrace without a pot; a potted plant is allowed on the shoulder, never in the carriageway), `[SET_FURNITURE_WATER]` / `[SET_FURNITURE_VOID]` (bench / table / chair / crate on water or void), `[SET_CHARACTER_GUTTER]` (a staged `*_BASE` in the gutter water or on its 0.15 m lip), `[SET_LOT_ACCESS]` (dry-land corridor road-centre → hero lot, bridged crossings allowed). Declare every staging position as an exported `*_BASE` const in `breakdown.ts`; a plant / furniture literal placed only in `world.ts` is still checked via its template name.
   - **Stills checklist (L075)**: stills QA is a STRUCTURED checklist per location, not free-text review — `qa_stills_checklist.mjs init` generates it in the stills stage (one section per breakdown location + comparison-frame verdict + callback-beat coverage) and `check` hard-gates the 20-shard render: it must be complete (one verdict + verifying still frame per check, note on every fail) and green (no fail verdicts). A fail verdict means fix round, re-still, update the verdict.
   - **Grid comparison + callback coverage (L076)**: every QA grid carries exactly 1 comparison frame from the previous episode (`build_contact_sheet.py --require-compare`, auto-picked by matching the dominant scene) and covers EVERY shot including the callback beat (`--story` + `--breakdown` fail the build when any shot — or the callback — has no still).
   - **Dimensi 1 block (L077)**: record the 7-dimension multimodal scores with `learn_from_episode.py --mode critique --scores <scores.json>` BEFORE `--mode learn`. Dimensi 1 "Urban Spatial Logic" below 7/10 BLOCKS closing the episode — `--mode learn` refuses until a `--mode feedback --category spatial_logic` lesson for the episode exists.
11. **Street Layout Grammar, Set-Novelty Gate & Cast Rotation — Stage 3 (L078–L087)**:
   - **Layout grammar (L078)**: `createVillageStreet` `layout` is real geometry, not a label — `straight` | `bend` | `variable_width` | `plaza` | `dead_end` | `t_junction`. Pick the layout that fits the story's geography (see playbook §1A for three worked patterns — wide straight market street, bending street + plaza, narrow dead-end patrol alley) and write the call out in full: the gates replay the street from the call text alone, so a shared-opts spread hides archetype/seed and fails `[WORLD_AUDIT_UNREPLAYABLE]`. Layout parameters not passed explicitly derive from the street seed.
   - **Seed unique, dressing from the seed (L079–L080)**: the street seed MUST be unique across ALL earlier episodes (`[STREET_SEED_REPEAT]` hard-fails a reused seed). CC0 dressing MUST be generated from the episode seed, never copied block-for-block — >= 4 identical (template, x, z) triples with one earlier episode hard-fails `[DRESSING_COPY]`.
   - **Set-content hash (L081)**: the novelty gate fingerprints layout + archetype + street + mood + dressing + cast into a set hash stored in the ledger. An exact hash match fails `[SET_HASH_REPEAT]`; weighted similarity >= 0.60 fails `[SET_TOO_SIMILAR]` (archetype +0.25, layout +0.20, mood +0.10, dressing Jaccard ×0.30, shared cast +0.15). Change the set, not the label.
   - **Ledger baseline + fail-closed recall (L082–L083)**: the ledger baseline is filled from all shipped episodes (never empty); every newly closed episode records its set fingerprint. `learn_from_episode.py --mode recall` recommends archetypes unused in the last 2 episodes and FAILS CLOSED (`[RECALL FAIL]`, exit 1) when none is available — never fall back to the most-overused archetype.
   - **No voice demotion (L084)**: `[LEDGER_REPEAT_BLOCK]` is ALWAYS a hard error in `check_and_render.py`, voiced or not. A repeat discovered after voicing blocks preflight — fix the ledger facts and rebuild the world.
   - **Real diversity gates (L085–L086)**: `[ARCH_DIVERSITY]` (archetype not in last 2 + >= 3 distinct `contextualStructures`) and `[LIVED_IN_DENSITY]` (>= 1 ambient prop per exterior location, >= 6 total) are real checks in `scripts/qa_breakdown.mjs` — the tags used to be claimed while existing nowhere.
   - **Cast rotation, N=3 (L087)**: a new episode MUST use a cast/outfit combination unused in the last 3 episodes; the same character must never wear the same outfit in consecutive episodes. The novelty gate hard-fails `[CAST_OUTFIT_REPEAT]` (same outfit fingerprint as the previous episode, under a renamed role too) and `[CAST_NOVELTY_QUOTA]` (no hero outfit new in the last 3). Pick an unworn preset from `src/core/cast.ts` `HERO_OUTFIT_PRESETS` — do not recolor an old outfit.
12. **Keep-Out Zones, Plant Species & Density Quota; QA Defects Become Lessons — Stage 4 (L088, L091–L096)**:
   - **Keep-out zones (L088)**: auto-scatter NEVER lands in a keep-out zone — road carriageway, gutter (+0.15 m lip), hero lot (+0.8 m), staging corridor to the lot (±1.2 m), door swing. The builder filters its own scatter (`filterPlantSpecs`, drop + log in `scatterReport`); the set-logic gate replays the plan-derived zones (`[SET_KEEPOUT]` / `[SET_KEEPOUT_COVERAGE]`). The hero-lot zone is runtime-only — the lot's own deliberate dressing belongs there.
   - **Plant species (L095)**: plants obey ONE species table (`src/core/plantSpecies.ts`, 7 species): land plants grow from soil bare or from a pot on a built surface — never from water, void, road or plank deck; water plants (`reed`) grow ONLY in water. The builder and the gate read the same table. (A lamp is not a plant: `street_lamp` contains `tree` — the classifiers guard the lamp token first.)
   - **Density quota (L096)**: L007 rewritten — dress ONLY where the script / location justifies it: `<= 12` ambient props per location, `<= 20` per episode (`[DENSITY_QUOTA]` ceiling to the `[LIVED_IN_DENSITY]` floor). The old "dress every visible street" order is what buried the ep09 warung terrace under foliage the script never asked for.
   - **QA defects become lessons (L091–L092)**: L032 is SUPERSEDED — `--mode learn` DOES create lessons from QA defects now. QA final writes `qa/<slug>/defects.json` (one entry per defect class: `class`, `severity`, `detail`, `source` — gate tags like `[SET_KEEPOUT]` or stills classes like `MIRROR_TEXT`) and runs `learn_from_episode.py --mode draft-lessons`, which proposes one DRAFT lesson per class for review. `--mode learn` (the close step) then promotes the drafts, boosts an existing active lesson for a recurring class, or creates the lesson on the spot — no defect class survives the close unrecorded.
   - **Gate-claim audit (L093)**: `learn_from_episode.py --mode audit-gates` verifies every lesson's `enforced_by_gate` claim against the code — a claimed `[TOKEN]` must exist in the claimed script. Run it periodically and after any lesson edit; a fictitious claim fails until corrected to the real enforcement point (or the gate is implemented for real).
   - **Recall mood fail-closed (L094)**: `--mode recall` FAILS CLOSED (`[RECALL FAIL]`, exit 1) when no time mood is available in the last-2-episode window — never a silent `["golden_afternoon"]` fallback. Add a new time mood to the ledger catalog instead of shipping a repeat.
13. **Structural Archetypes, Scale Conventions & the Dissolve Root Cause — Stage 5 (L097–L108)**:
   - **Archetype = structure, not palette (L097–L099)**: an archetype changes GEOMETRY, not just colours/kinds — pesisir builds a real sea + stilt houses + pier + boats (`computeStreetSea`), lereng builds stepped uphill terraces + retaining walls + door steps (`computeStreetSlope`), gang kota clamps its alley to ≤ 3.2 m. A heavy brick/stone house on a stilt deck fails `[ARCHETYPE_HOUSE_MISMATCH]`; a `coastal_bay` horizon with no sea anywhere fails `[ARCHETYPE_COASTAL_NO_SEA]`; a house overlapping a hero lot fails `[ARCHETYPE_LOT_OVERLAP]`. Enforced by `scripts/qa_archetype.mjs` (preflight). A truly climbing carriageway is NOT built (road stays flat, hillside terraced) — the surface registry is flat-zone only; that is a separate design task.
   - **Locations beyond the street (L100)**: `src/core/locations.ts` ships `createMarketRow`, `createWorkshop`, `createSchoolyard`, `createRiceField`, `createRiverbank` — plain-colour PBR, each returning `{ group, surfaces }` in WORLD coordinates with its water zones registered. Use them instead of returning every episode to the same street. Market is render-proven (scratch-stage5); the other four are headless-proven framework builders.
   - **Macro is a close-up, not a monument (L101)**: a macro model (phone, glass, cutaway prop) MUST declare `macro: true` in the breakdown with a `support` relation (on a table, in a hand, on a dock) — NEVER freestanding in the carriageway. A macro in the road fails `[MACRO_MONUMENT]`; a macro rig built in `world.ts` but declared nowhere fails `[MACRO_UNDECLARED]`. The glass fills the frame because the CAMERA is close (`macroInsertShot`), not because the glass is huge. Enforced by `scripts/qa_scale.mjs` (preflight).
   - **One prop = one definition (L102)**: a hero prop that appears in more than one shot is defined ONCE via `defineHeroProp(id, { kind, shape, colorHex, heightM })` in `world.ts` (`src/core/heroProps.ts`) — same id with a different kind/shape/colour/size throws `[PROP_CONFLICT]` at build time; an identical re-definition is a no-op. The scale gate also flags conflicting `defineHeroProp` literals statically. The jamu glass changed shape/colour between shots because two rigs were built with no shared definition — that is the defect this kills.
   - **Dissolve root cause — the audit was wrong about the duration (L103–L104)**: G5's "dissolve > 1 s" claim does NOT hold — the duration parameter was already 12f = 0.4 s (`RULE_B_DEFAULT_DISSOLVE_FRAMES = 12`, `camera.ts`). The real defect: `layersAt` never faded the OUTGOING layer out (alpha stuck at 1) while the incoming ramped 0→1 — a fade-in over a static frame, mid-dissolve composite 1.55× brightness, a double face. Fixed: `layersAt` now does a TRUE cross-dissolve (outgoing `1 - smooth(u)`, incoming `smooth(u)`), and `RULE_B_DISSOLVE_MAX_FRAMES = 15` (0.5 s) / `MIN 4f` cap it — a declared dissolve > 15f or a legacy `xfade > 15f` hard-fails `[TRANSITION_GHOSTING]` in `qa_transitions.mjs`. Same-location dissolve > 8f warns `[TRANSITION_SAME_SCENE_GHOST]` (prefer ≤ 8f or a hard cut on the same subject — the shipped ep08/ep09 12f same-location dissolves are exactly this pattern). Verify a mid-dissolve frame in stills: alphas must sum to 1.0.
   - **Time lock (L105)**: one timeline, one light mood. `validateTimeContinuity` (in `camera.ts`, enforced by `qa_transitions.mjs`): a BACKWARD light step (night → golden) without `timeJump: true` on the shot hard-fails `[TIME_JUMP_UNMARKED]`; a forward skip > 1 level without a marker warns `[TIME_SKIP_UNMARKED]`; cutaway/diagram scenes are exempt (dioramas are not in story time). A `timeJump` must ALSO be said in the narration ("keesokan harinya", "menjelang magrib").
   - **Lot margin clears the widest house (L106)**: the hero-lot reservation trigger in `createVillageStreet` must clear `MAX_HOUSE_WIDTH_M` (7.4 m) — the old 2.6 m trigger let a house end 1.62 m INSIDE the lot. Before: overlap 1.62 m, scatter dropped 1 plant; after: overlap 0.00 m, 0 drops. Enforced by `[ARCHETYPE_LOT_OVERLAP]`.
   - **Stepped ground needs a stepped floor (L107)**: the scene-physics grounding check resolves the floor per collider from the street's surface zones (`floorAt(x, z)` → terrace `topY`), never a flat y=0 — a lereng house standing on its terrace is NOT floating.
   - **Support pairs are exempt from `[SILHOUETTE]` (L108)**: a prop on-top-of its support shares the support's silhouette column by definition — the check skips support pairs (a glass on its table is the canonical case).
14. **Pre-Production Master Blueprint, Multi-Speaker Lip-Sync Isolation, Motorbike Acting & Scene-Cut DoF (`L118–L121`)**:
   - **Pre-Production Shot Synchronization Matrix (`L118`)**: After story approval (`SCRIPT.md` + `voice/words.json`), author `src/series/<slug>/BLUEPRINT.md` mapping every shot ID, frame window, active speaker/narration, physical visual action + sightlines, closed-mouth rules (`dash`) for non-speakers, and Camera + Transition + DoF focus target. Preflight enforces `scripts/qa_blueprint.mjs` (`[BLUEPRINT_MISSING]` / `[BLUEPRINT_INCOMPLETE]` / `[BLUEPRINT_SPEAKER_OMISSION]`).
   - **Zero Narrator/Foreign-Speaker Mouth Leak (`L119`)**: Never strip `speaker` when exporting `WORDS` in `story.ts` (keep `WordTiming.speaker`). In `toon.ts` `speechLipAt`, tagged speaker timelines reject untagged/foreign/narrator words strictly. Enforced by `scripts/qa_lipsync.mjs` (`[LIPSYNC_SPEAKER_STRIPPED]` + `[LIPSYNC_CROSS_TALK]`).
   - **Seated Motorbike Acting & Zero Dismount Teleport (`L120`)**: Use `legKickLeft` / `lookDown` / `wave` / `point` / `hands_up_shock` inside `bodyFront`/`bodySide` while `mode === "ride_moto"` instead of teleporting riders to `mode: "stand"`. `sceneBlueprint.ts` enforces `[ACTOR_DISMOUNT_TELEPORT]`.
   - **Fresh `DofStop` on Scene Cuts (`L121`)**: Whenever a shot switches `scene` (e.g., street ↔ cutaway), `DOF_STOPS` MUST declare a focus stop within `[shot.a - 5 .. shot.a + 18]` — enforced by `scripts/qa_camera.mjs` G10 (`[DOF_SCENE_CUT_BLUR]`).

> **Bespoke Story Setting, Unique Seed & Anti-Multi-Seed Collapse (`L089–L090`)**:
> - **Never Copy Template Seeds (`L089`)**: Every new video MUST create a **story-tailored visual setting + unique fresh seed** (`createSeedFromStoryTag` + `defineBespokeStreetSetting` / `customPalette` in `src/core/storyWorldSettings.ts`) rather than reusing boilerplate `seed` (`42`, `505`, `20261204`) or forcing a specialized narrative (e.g., roadside mechanic / busy intersection) into an unsuited residential template.
> - **Zero 2-Seed / 2-Horizon Collapse (`L090`)**: Never merge two distinct settings/seeds (e.g., commercial workshop and residential housing) into overlapping XZ street footprints or co-visible `createHorizonEnvironment()` rings. Separate locations in XZ OR isolate each distinct setting's `THREE.Group` + horizon inside mutually exclusive shot `.visible` switches (`qa_world_collapse.mjs` hard-fails `[DUPLICATE_IN_EPISODE_SEED]`, `[TEMPLATE_SEED_COPY]`, `[STREET_SPATIAL_COLLAPSE]`, `[MULTI_HORIZON_COLLAPSE]`, `[EXTERIOR_LOCATION_COLLAPSE]`, `[SETTING_DOMAIN_MIX_COLLAPSE]`).

---

## End-to-End Production Workflow

Read [references/LLM_EXECUTION_PLAYBOOK.md](references/LLM_EXECUTION_PLAYBOOK.md), [references/L1_QUALITY_CONTRACT.md](references/L1_QUALITY_CONTRACT.md), and [references/NARRATIVE_AND_AUDIO.md](references/NARRATIVE_AND_AUDIO.md) before authoring scenes or scripts.

1. **Script (`src/series/<slug>/SCRIPT.md`)**: 55–72s (~165–220 words), punchy hook → escalation → cutaway → twist/mechanism → callback payoff.
2. **Voice & Mix (`-14.2 LUFS`, 48 kHz)**:
   ```bash
   python scripts/voice_direction.py --brief   # Voice Direction v2: write emotion/energy/pace/intent per line (never speed/voice_settings)
   python scripts/tts_engine.py src/series/<slug>/voice/lines.json --check-direction
   python scripts/tts_engine.py src/series/<slug>/voice/lines.json --engine elevenlabs \
     --out-wav src/series/<slug>/voice/voice.wav --out-words src/series/<slug>/voice/words.json
   python scripts/qa_voice_acting.py <slug>   # audio acting gate (tempo spread, pauses, pace, runtime)
   python scripts/fetch_cc0_sfx.py --check-plan src/series/<slug>/audio/audio_plan.json --strict
   python scripts/audio_core/hybrid_mix.py --plan src/series/<slug>/audio/audio_plan.json \
     --voice src/series/<slug>/voice/voice.wav --words src/series/<slug>/voice/words.json \
     --out src/series/<slug>/audio/mix.wav
   ```
   > Keep `ELEVENLABS_API_KEY` strictly in gitignored `.env`. Use `voice_fx` (`megaphone`/`pa_horn`/`phone`/`muffled_next_room`) on lines spoken through horns/phones/walls; 65+ elders use `emotion: "elder_wise"`. New episodes MUST follow [references/VOICE_DIRECTION.md](references/VOICE_DIRECTION.md) (`direction_version: 2`, locked cast, no Edge fallback, no raw engine knobs); the pre-v2 `mood`/`weight`/`speed` format only applies to frozen legacy episodes.
3. **Pre-Production Master Blueprint + Orthogonal Breakdown + 3D World + Cinema Camera v3** (`BLUEPRINT.md`, `breakdown.ts`, `story.ts`, `world.ts`, `<Comp>.tsx`, register in `src/Root.tsx`):
   - Author `BLUEPRINT.md` first (`node scripts/qa_blueprint.mjs src/series/<slug>`) locking exact frame-by-frame sync of speakers, silent closed-mouth rules (`dash`), physical sightline actions, transitions, and `DOF_STOPS` at every scene cut before building scenes.
   - `LocationBible` (with `horizon.terrainRadiusM >= 200`, `hazardCorridors`, `worldClockTime`) × `MoodRecipe`, plus `worldContext` (`signStylesUsed`, `roadZoningApplied`), `stateTransitions`, `propTimelines`, `passiveActors`, `maxSinglePoseSec`.
   - `16–24` shots across `>= 4` Camera Grammar v3 families + `>= 1` `cutawayBrollShot`.
4. **Full Preflight Gate (ALL v3.1 + v3.2 Blockers Must Exit 0!)**:
   ```bash
   python -u scripts/check_and_render.py --slug <slug> --comp <CompId> --stage preflight
   ```
5. **Cloud Stills QA → Cloud 20-Shard 1080p Render → `short_qa.py`**:
   Commit (0 secrets), push, check `gh run list --limit 5` (renders of other agents may run in parallel: the account pool is 40 jobs and `check_and_render.py` finds its own run by `dispatch_id` and sizes the shards from the free slots), run the stills stage (`scale=1`), inspect `sheet.jpg`, fix any visual flaws, then the render stage (`<= 55 MB`), download stitched MP4, and run `python scripts/short_qa.py <mp4> out/qa/<slug>/mp4_qa`.
   - The stills stage builds the grid with a **1-frame comparison vs the previous episode** and **coverage of every shot including the callback beat** (L076) and generates the **structured per-location stills checklist** (`out/qa/<slug>/stills_checklist.json`, L075) — fill one verdict + verifying frame per check after reviewing the grid. The checklist must be complete and green before the render stage will run.
6. **MANDATORY Stage 6.5 — Multimodal MP4 Critique & Post-Episode Auto-Learn**:
   - **Open the stitched MP4 directly** via multimodal `read_file` (watch full video + listen to full audio — NEVER rely on metrics/grids alone!) and audit all 7 dimensions in [references/LLM_EXECUTION_PLAYBOOK.md](references/LLM_EXECUTION_PLAYBOOK.md#4-mandatory-stage-65-multimodal-mp4-critique-never-skip).
   - **Record the critique scores BEFORE closing the episode** (L077):
     ```bash
     python scripts/learn_from_episode.py --mode critique --slug <slug> --scores <scores.json>
     ```
     (`scores.json`: `{"dimensions": {"dim1": 8, ..., "dim7": 7}, "notes": {"dim1": "..."}, "mp4": "out/final/<slug>/<slug>-1080p.mp4"}`.) Dimensi 1 below 7/10 blocks the close — `--mode learn` refuses until a `--mode feedback --category spatial_logic` lesson for the episode exists.
   - **Write the QA defects file and draft its lessons BEFORE closing** (L091–L092): every defect class found in final QA (gate violations + stills defects) goes into `qa/<slug>/defects.json` — `{"episode": "<slug>", "defects": [{"class": "SET_KEEPOUT", "severity": "high", "detail": "...", "source": "qa_set_logic"}]}` — then:
     ```bash
     python scripts/learn_from_episode.py --mode draft-lessons --slug <slug>
     ```
     This proposes one DRAFT lesson per defect class for review. `--mode learn` then promotes the drafts at close (and creates the lesson itself for any class with no draft) — no defect class survives the close unrecorded.
   - Run auto-learning & sync the skill so every LLM & repo inherits the upgrade:
     ```bash
     python scripts/learn_from_episode.py --mode learn --slug <slug> \
       --mp4 out/final/<slug>/<slug>-1080p.mp4 --qa-dir out/qa/<slug>/mp4_qa \
       --archetype <archetype> --time-mood <mood> --surprises "<dev1>,<dev2>" --auto-sync
     ```
   - Ingest any multimodal or user critique immediately via `--mode feedback --auto-sync`.
