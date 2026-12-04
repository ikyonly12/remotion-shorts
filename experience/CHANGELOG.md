# Learning by Experience — Automatic Skill Evolution Log

All automatic evolutions triggered by `scripts/learn_from_episode.py` (post-render audits + human-in-the-loop critiques) are logged transparently below.

## [2026-12-04] Stage 1 — World-building fix S2+S3+S6 (ditch opt-in, surface registry, hard validation gates)
- World-building audit of ep09 found the ditch, water and validation systems were paper safeguards: `withDrainGutter` defaulted `true` on the hero-lot side in 7/7 episodes, no core function could answer "what is under (x,z)?", and `validateStoryBreakdown` never ran on ep07–09. Root-cause fixes + new hard gates (lessons L061–L069):
  - `L061_DITCH_OPT_IN_FAR_FROM_HERO_LOT` (critical): gutter defaults `false`; when opted in it goes on the far side from `reserveHeroLot`. House setback is now `alleyWidthM/2 + 2.15` ALWAYS (the old no-gutter 1.55 let building fronts project into the road — exposed by flipping the default, fixed in `architecture.ts`).
  - `L062_WATER_IS_DATA_REGISTER_EVERY_SURFACE` (critical): one `createWaterFeature` entry point registers every water surface as `kind: "water"`; `createVillageStreet` returns its full surface list; a ground plane mesh now exists under the house rows (no mesh-less void).
  - `L063_GROUND_CHECK_REJECTS_WATER_AND_VOID` (critical): `placeCC0Model` / `createInstancedGLBCluster` resolve the surface and throw `[WATER_CLIP]` / `[NO_SURFACE]` / `[VOID_SURFACE]` on water/void/no-surface; downward `raycastGroundY` is the second layer.
  - `L064_NO_BLANKET_GROUND_ZONES` (critical): a `ground` zone overlapping registered water fails `[SURFACE_OVERLAP]` — the 50×60 m `street_floor` blanket that swallowed the gutter is now a hard fail.
  - `L065_VALIDATE_BREAKDOWN_IS_A_HARD_PREFLIGHT_GATE` (critical): `validateStoryBreakdown` + the new world audit (`qa_world_audit.mjs`) both run in `check_preflight`; jamu passes the first and fails the second with 9 violations — the two gates are complementary, not redundant.
  - `L066_SUPPORT_RELATIONS_ON_TOP_OF_INSIDE_ATTACHED_TO` (high): `support: { relation, targetId }` for on-top/inside/attached props (exempt from `[CLEARANCE]` vs carrier); the jamu glass+bottle "deliberately NOT separate audit props" exemption no longer exists.
  - `L067_WORLD_AUDIT_READS_REAL_WORLD_TS` (critical): the audit replays the real `createVillageStreet` geometry from `world.ts`; an unreplayable street (non-literal group offset) fails `[WORLD_AUDIT_UNREPLAYABLE]` instead of silently skipping (a NaN offset once made a whole street invisible to every check while the audit printed PASS).
  - `L068_RADIUS_MUST_MATCH_REAL_FOOTPRINT` (high): declared radius must match `actualFootprint` — the twin table's 0.14 m fake radius fails `[RADIUS_FAKE]`.
  - `L069_REAL_EPISODE_SCENARIOS_IN_QA` (high): `qa_contract` §8 + `qa_scene_physics` Test 9 run real-episode scenarios alongside synthetic self-tests.
- Also repaired the committed `experience/lessons.json`: the ep09 agent's L060 rule text (commit `5eec66d`) contained 3 unescaped double quotes (`"HARAPAN"`, `"PAK RT MENANG LOTRE"`, `"mirror"`) making the whole file invalid JSON — escaped them (no content change) so the file parses and `sync_skill.py` can run.
- Gates verified: scratch pair passes (`qa_breakdown` valid, `qa_world_audit` 0 violations); jamu 9, gosip 11, dangdut 8 world-audit violations (expected FAILs — the gates working); `qa_breakdown` tests 5–7, `qa_contract` §8, `qa_scene_physics` Test 9 all green; `tsc` clean; preflight lint scope clean.

## [2026-12-04] Fix Round R1 — Stills QA FAIL (`gosip-tiga-kampung`, run 47168376931)
- Stills QA verdict FAIL: 6 defects + 7 minors. One fix round, root-cause fixes + new hard gates:
  - `L041_MACRO_TARGETS_STANDALONE_3D_PROP` (critical): S9 macro aimed at the actor's chest showed an extreme close-up of the face, no phone — macros must target a standalone 3D prop (docked chat phone on a stool); gate `qa_camera.mjs` G9 hard-fails macro targets < 0.5 m XZ from any hero base.
  - `L042_CUTAWAY_BELT_TEXT_SINGLE_SIDED_OPAQUE` (critical): ring text mirrored through a DoubleSide + transparent belt — belt material now FrontSide + opaque.
  - `L043_CUTAWAY_PORTRAIT_SLICE_FRAMING` (high): 4.2 m rig in 9:16 left ~40% top empty — cutaways now frame a slice per shot, look centred on the rig.
  - `L044_SIDE_DRESSING_TOWARD_FRONT_UPPER_VENT` (high): side windows moved toward the front (along=-d*0.28) + 1-floor upper vent window; S6 blank side wall fixed in `architecture.ts dressSide`.
  - `L045_HERO_VS_HERO_LATERAL_SEPARATION` (critical): S17 blue warga ~70% hidden behind Pak RT; gate `qa_occlusion.mjs` O2-HERO ray-tests 5 rays per staged hero (>= 3/5 blocked = FAIL). Also caught a latent S8 warga2 occlusion (fixed by moving the base 0.3 m left).
  - `L046_HERO_PROP_LEGIBILITY_SCALE` (high): hero props ~2x larger + high-contrast (sarung 60u, key + red fob, open pale wallet, custom koran with red masthead).
  - `L047_CUTAWAY_DATA_GRAPHICS_VISIBLY_STEPPED` (high): graph bars 0.55/0.85/1.15 (was 0.84/0.92/0.94) + dark `papan_kayu_cat` value labels 0.36 m, graph as shot subject.
  - `L048_FROZEN_FRAME_EXPR_LEGIBILITY` (medium): squint `laugh` + closed gap mouth reads ambiguous in a still — grin held through the S4 sample frame (switch at 2.2 s).
- New world elements: standalone 3D chat-phone dock on the right shoulder (x=+2.15, z=-16.0) + dressed balai hall closing the street-end vista behind the S17 confrontation.
- Gates verified green after the fix: preflight PASS (tsc, ESLint, contract, physics, breakdown, anti-laziness, subtitles, camera diversity, TTS, -14 LUFS), `qa_camera` 0 fail / 2 warn, `qa_occlusion` 0 fail / 4 warn, `qa_transitions` 0/0, `qa_lipsync` 0 fail / 1 warn. New gates verified to FAIL on the pre-fix code (negative control via stash).
- Follow-up (same round, after rebase onto ep06's learn pass): preflight then failed on `[LEDGER_REPEAT_BLOCK]` — ep06, ep07 and ep08 all use `gang_padat_kota`, but the ledger was stale when ep08 was built (ep07's entry said `unknown`, ep06's entry was recorded late by a parallel learn pass). Root fix `L049_LEDGER_REPEAT_BUILD_TIME_ONLY`: the repeat check is a BUILD-time gate — it hard-fails only unvoiced episodes and demotes to a warning once `voice/words.json` exists (archetype frozen); the ep07 ledger entry was corrected to its true archetype/mood (`gang_padat_kota` / `dusk_twilight`) from its `breakdown.ts`. Never dodge the gate by editing the archetype string or rewriting ledger history.

## [2026-12-02] v3.0.0 — Initial Seed from Episodes #1 & #2 + Human Forensic Audit
- **Episodes Indexed**:
  - `kampung-bentar-doang` (`d5a12bd`): Composite `41.2/100` (Edge-TTS, LRA `1.8`, `dark<28=24.8%`, `dof=1.12`, walk-in-place, no vehicle rig).
  - `kampung-nyiram-aspal-subuh` (`86f443f`): Composite `61.8/100` (**+20.6 pts**, ElevenLabs 5 voices, `LRA=3.9`, `low_mud=18.9%`, `dark<28=3.3%`, `SNR=15.3dB`, lip-sync + locomotion) — **promoted to Champion Benchmark (`61.8`)**.
- **7 Human Critiques Auto-Converted into Hard Lessons (`L001..L008`)**:
  1. `L001_VOICE_ARCHETYPE_FIT` (`w=1.00`): Banned calm/audiobook voices on angry/gossip/elderly roles; mandated Voice Archetype Casting Matrix with character voices (`Mama Mini`, `Arirang`, `Tigor`, `Alul`, `Dk Tirta`, `Ryan`, `Arsal`).
  2. `L002_ZERO_TEMPORAL_GRAIN_SIZE_CAP` (`w=1.00`): Disabled temporal per-frame `GrainEffect` burning ~11 Mbps; enforced `<= 55 MB` & `<= 7.0 Mbps` on 60–70s 1080p renders.
  3. `L003_NO_RAW_BOX_HERO_VEHICLES` (`w=1.00`): Banned raw `BoxGeometry` vehicles; mandated CC0 GLB/glTF downloads (`public/models/`) or sculpted `ExtrudeGeometry`/`LatheGeometry`/`TubeGeometry` + real PBR maps.
  4. `L004_NON_REPETITIVE_VILLAGE_ARCHETYPE` (`w=1.00`): Banned identical hardcoded houses; enforced 5 rotating village archetypes + 6 distinct modular building types.
  5. `L005_CHARACTER_ACTING_ZERO_STASIS` (`w=0.95`): Added 10 acting poses + continuous idle breathing + enabled real 2D->3D directional `castShadow`.
  6. `L006_DYNAMIC_CAMERA_GRAMMAR_AND_CUTAWAY` (`w=0.95`): Enforced 16–24 shots across >= 4 angle families + mandatory 1+ creative cutaway/B-roll surprise shot.
  7. `L007_LIVED_IN_WORLD_AND_AMBIENT_LIFE` (`w=0.90`): Enforced intimate 3.2–4.2m alley scale, CC0 micro-clutter, foreground framing, and ambient moving life.
- **Next Episode Creative Mandate (Auto-Selected)**: Avoid night-only kampung (`night_rain`/`night_clear` used twice!); prioritize `golden_afternoon` or `morning_mist` + unused regional archetype (`gang_padat_kota` or `kampung_jawa_tradisional`) + `creative_world_cutaway` + `foreground_vehicle_or_fence_frame` + `ambient_animal_cameo`.

## [2026-12-02 23:19] Autonomous CC0 Asset Acquisition (`coffee mug cup bedroom pillow lamp radio`)
- Auto-downloaded & registered into library: PolyHaven Model `CoffeeTable_01`, PolyHaven Model `coffee_table_round_01`, PolyHaven Model `gothic_coffee_table`

## [2026-12-03 01:23] Auto-Learn from Episode `warung-toa-ayam-subuh`
- Evaluated `warung-toa-ayam-subuh`: Composite **80.5/100** (vs Champion `kampung-nyiram-aspal-subuh` `61.8/100` -> NEW CHAMPION!)
- Metrics: size=33.94MB (3.98Mbps), LRA=4.3, dark=3.2%, DoF=0.9, camFams=10, archDiv=0.5
- Boosted lesson `L004_NON_REPETITIVE_VILLAGE_ARCHETYPE` -> w=1.0 (recurrence x3)
- Boosted lesson `L008_AUDIO_SPECTRUM_AND_DOF_PRECISION` -> w=0.85 (recurrence x3)
- Playbook `creative_world_cutaway` uses=1, win_rate -> 0.965
- Playbook `foreground_vehicle_or_fence_frame` uses=1, win_rate -> 0.944
- Playbook `ambient_animal_cameo` uses=1, win_rate -> 0.93
- Weaknesses detected: DoF bokeh separation still mild (native med=0.90 > 0.75); Architecture diversity low (0.50 < 0.70 — avoid hardcoded identical houses)

## [2026-12-03 02:45] Systemic Reality Engine Upgrade (`v3.2.0` — 15 Closed Failure Classes + Cross-LLM Portability)
- Replaced single hardcoded green-white `signBoardTex` with 8-style Indonesian Signage Factory (`spanduk_warung`, `papan_kayu_cat`, `papan_kapur`, `seng_jadul`, `neon_box`, `poster_kertas`, `plang_rt_rw`, `classic_enamel`) + genuine illustrated `wallArtworkTex` + synced `clockFaceTexAt`.
- Added Urban Spatial Zoning (`StreetZoning`, `reserveHeroLot`, `layout: "t_junction"`) in `architecture.ts` + fixed oversized `house_limasan` pyramid roof bounds + corded porch lamps.
- Built headless real-3D `THREE.Box3` collision, road-ROW & zero-floating validator (`scripts/qa_scene_physics.mjs`).
- Upgraded `toon.ts` / `cast.ts` / `lights.ts` / `dressing.ts` / `warungAudioProps.ts` / `ambientLife.ts` / `atmosphere.ts` / `Subtitles.tsx` / `glbRegistry.ts` (`bodyBack`, `sleep_lying`/`sleep_desk`, `poseAtBeat`, single-hand `propHand` fix, `attachPropToActorSocket`, grounded `groundY` blob shadow, `actorShadow=true` day/night/indoor, `createPBRRoomShell` bedroom/empty_shell, cultural coherence tags, auto transmission-glass fix, textured tabby cat & shaped laundry, indoor dust scale clamp).
- Built commercial-YouTube-safe CC0/PD SFX bank (`scripts/fetch_cc0_sfx.py` + `public/sfx/` w/ 4 Wikimedia Commons PD/CC0 starter stems), nuanced `real_world` vs `comedic_gag` gate, and per-line Voice DSP bus (`megaphone`, `pa_horn`, `phone`, `muffled_next_room`, `elder_gravel`).
- Added 9 permanent lessons (`L009–L017`), fixed `learn_from_episode.py` CC0/architecture detectors, upgraded `bootstrap_workspace.py` to copy `experience/` & `public/sfx/`, and authored model-agnostic `references/LLM_EXECUTION_PLAYBOOK.md` so any LLM reproduces v3.2 quality.

## [2026-12-03 03:09] Autonomous CC0 Asset Acquisition (`wooden_bucket_01 wooden_stool_01 wooden_`)
- Auto-downloaded & registered into library: PolyHaven Model `wooden_bucket_01`, PolyHaven Model `wooden_lantern_01`, PolyHaven Model `wooden_stool_01`

## [2026-12-03 04:40] Auto-Learn from Episode `kentongan-salah-kode-ronda`
- Evaluated `kentongan-salah-kode-ronda`: Composite **80.1/100** (vs Champion `warung-toa-ayam-subuh` `80.5/100` -> BELOW CHAMPION)
- Metrics: size=29.93MB (3.24Mbps), LRA=5.7, dark=2.5%, DoF=1.12, camFams=10, archDiv=0.86
- Boosted lesson `L008_AUDIO_SPECTRUM_AND_DOF_PRECISION` -> w=0.9 (recurrence x4)
- Playbook `creative_world_cutaway` uses=2, win_rate -> 0.871
- Playbook `golden_hour_long_shadows` uses=1, win_rate -> 0.853
- Playbook `dutch_action_snap_punch` uses=1, win_rate -> 0.811
- Playbook `macro_prop_insert_closeup` uses=1, win_rate -> 0.832
- Weaknesses detected: DoF bokeh separation still mild (native med=1.12 > 0.75)

## [2026-12-03 14:22] Auto-Learn from Episode `wrapped-akun-patungan-rt05`
- Evaluated `wrapped-akun-patungan-rt05`: Composite **95.0/100** (vs Champion `warung-toa-ayam-subuh` `80.5/100` -> NEW CHAMPION!)
- Metrics: size=32.34MB (3.68Mbps), LRA=4.4, dark=3.5%, DoF=0.66, camFams=12, archDiv=1.0
- Playbook `creative_world_cutaway` uses=3, win_rate -> 0.91
- Playbook `foreground_vehicle_or_fence_frame` uses=2, win_rate -> 0.961
- Playbook `whip_pan_reaction_cut` uses=1, win_rate -> 0.909
- Playbook `silhouette_or_reflection_reveal` uses=1, win_rate -> 0.923

## [2026-12-03 14:30] Human Feedback Ingested (`wrapped-akun-patungan-rt05` / acting)
- [HIGH] In bodyBack() (src/core/toon.ts), never draw a thick-outlined skin ellipse inside the lower back skull (chin - 0.06*HH); tuck a subtle thin shaded nape below the hairline/collar so fleeing characters never look like an open mouth on the back of the head. -> `L_FB_ACTING_IN_BODYBACK_SRC_CORE`

## [2026-12-03 14:30] Human Feedback Ingested (`wrapped-akun-patungan-rt05` / crowd)
- [HIGH] In createVillageCrowd() (src/core/cast.ts), always deduplicate/exclude hero cast outfits via avoidOutfits or excludeKeys so background villagers never wear identical twin hats, scarves, and patterns next to lead characters. -> `L_FB_CROWD_IN_CREATEVILLAGECROWD`

## [2026-12-03 14:30] Human Feedback Ingested (`wrapped-akun-patungan-rt05` / subtitles_framing)
- [HIGH] In Subtitles.tsx & architecture.ts, preserve generous safe vertical clearance below 2-line subtitles before @watermark (and safe top/bottom options), and route cross-alley utility cables cleanly to building eaves at y>=4.5m so wires never end mid-air or graze head height. -> `L_FB_SUBTITLES_FRAMING_IN_SUBTITLES_TSX_ARCHI`

## [2026-12-03 11:28] Autonomous CC0 Asset Acquisition (`hajatan dangdut speaker kambing senja ma`)
- Auto-downloaded & registered into library: PolyHaven Model `ClassicNightstand_01`, PolyHaven Model `brass_diya_lantern`, PolyHaven Model `industrial_caged_sconce`

## [2026-12-03 14:27] Auto-Learn from Episode `dangdut-tiga-kampung`
- Evaluated `dangdut-tiga-kampung`: Composite **89.2/100** (vs Champion `wrapped-akun-patungan-rt05` `95.0/100` -> BELOW CHAMPION)
- Metrics: size=25.95MB (3.04Mbps), LRA=2.6, dark=1.8%, DoF=0.71, camFams=12, archDiv=0.72

## [2026-12-04 02:07] Auto-Learn from Episode `wrapped-audio-twin-gang`
- Evaluated `wrapped-audio-twin-gang`: Composite **92.0/100** (vs Champion `wrapped-akun-patungan-rt05` `95.0/100` -> BELOW CHAMPION)
- Metrics: size=30.16MB (3.91Mbps), LRA=4.0, dark=6.2%, DoF=0.85, camFams=11, archDiv=1.0
- Boosted lesson `L008_AUDIO_SPECTRUM_AND_DOF_PRECISION` -> w=0.95 (recurrence x5)
- Playbook `creative_world_cutaway` uses=4, win_rate -> 0.832
- Playbook `foreground_vehicle_or_fence_frame` uses=3, win_rate -> 0.868
- Playbook `ambient_animal_cameo` uses=2, win_rate -> 0.846
- Playbook `whip_pan_reaction_cut` uses=2, win_rate -> 0.831
- Weaknesses detected: DoF bokeh separation still mild (native med=0.85 > 0.75)

## [2026-12-04 07:04] Auto-Learn from Episode `gosip-tiga-kampung`
- Evaluated `gosip-tiga-kampung`: Composite **92.0/100** (vs Champion `wrapped-akun-patungan-rt05` `95.0/100` -> BELOW CHAMPION)
- Metrics: size=25.52MB (3.6Mbps), LRA=3.6, dark=2.1%, DoF=0.8, camFams=12, archDiv=1.0
- Boosted lesson `L008_AUDIO_SPECTRUM_AND_DOF_PRECISION` -> w=1.0 (recurrence x6)
- Playbook `golden_hour_long_shadows` uses=2, win_rate -> 0.792
- Playbook `ambient_animal_cameo` uses=3, win_rate -> 0.787
- Playbook `silhouette_or_reflection_reveal` uses=2, win_rate -> 0.841
- Weaknesses detected: DoF bokeh separation still mild (native med=0.80 > 0.75)

## [2026-12-04 07:04] Human Feedback Ingested (`gosip-tiga-kampung` / cutaway)
- [CRITICAL] In makeSentenceBelt (src/core/gossipTruthMeter.ts), the sentence-belt texture must read correctly from the cutaway camera side: flip it (tex.repeat.x = -1) so 'PAK RT MENANG LOTRE' is never mirrored on the far side of the ring; S13/S14/S16 shipped mirrored and unreadable. Verify belt legibility at the actual cutaway camera angle in stills QA before render. -> `L_FB_CUTAWAY_IN_MAKESENTENCEBELT_SRC`

## [2026-12-04 07:04] Human Feedback Ingested (`gosip-tiga-kampung` / camera)
- [HIGH] In overShoulder shots the foreground character head/back must sit at the frame edge (max 25 percent width) and never overlap the subject face: S11 shipped with the foreground head covering Pak Udin right eye for the whole 1.27s shot. qa_camera must check subject-face visibility in OTS framing. -> `L_FB_CAMERA_IN_OVERSHOULDER_SHOTS_TH`

## [2026-12-04 07:04] Human Feedback Ingested (`gosip-tiga-kampung` / framing)
- [MEDIUM] Cutaway slice framing must fill the top of the 9:16 frame: S13-S16 top 35-45 percent was empty brown gradient. Tighten slice centre/radius or add a top element so no cutaway shot leaves more than 15 percent empty headroom. -> `L_FB_FRAMING_CUTAWAY_SLICE_FRAMING_MU`

## [2026-12-04 07:04] Human Feedback Ingested (`gosip-tiga-kampung` / staging)
- [MEDIUM] In confrontation shots every hero with a prop must be fully in frame with the prop legible: S17 blue resident at the right edge was half-hidden behind Pak Udin and the lottery newspaper was unreadable. Keep 0.8m lateral separation and verify the prop, not just the character. -> `L_FB_STAGING_IN_CONFRONTATION_SHOTS_E`

## [2026-12-04 07:04] Human Feedback Ingested (`gosip-tiga-kampung` / framing)
- [LOW] Keep sign plaques fully inside the frame: S13/S15 'GOSIP DIULANG 3x' plaque was cut at the left edge and partly hidden behind the meter pole. Shift the slice centre or shrink radius until the whole plaque reads. -> `L_FB_FRAMING_KEEP_SIGN_PLAQUES_FULLY`

## [2026-12-04 07:04] Human Feedback Ingested (`gosip-tiga-kampung` / framing)
- [LOW] Hero props must be fully in frame or fully out: S4 sarung showed only as a red sliver at the right edge. Reframe so the prop is whole or remove it from the shot. -> `L_FB_FRAMING_HERO_PROPS_MUST_BE_FULLY`

## [2026-12-04 07:04] Human Feedback Ingested (`gosip-tiga-kampung` / background)
- [LOW] Never leave a large plain white side wall in the top-left of a follow-track shot: S6 upper-left was bare white plaster. Dress exposed sides or re-angle the track so the background is a dressed facade. -> `L_FB_BACKGROUND_NEVER_LEAVE_A_LARGE_PLAI`
