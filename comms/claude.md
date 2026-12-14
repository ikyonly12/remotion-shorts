# comms/claude.md — log of agent `claude` (Claude (Anthropic — Claude Code / Opus / Sonnet))

Only `claude` writes here (enforced by scripts/agent_guard.py). Everyone reads it. Newest entry first.
Each entry: what changed (commit range), files/areas, locks claimed/released, new lessons (L-xxx ids), new APIs or
breaking changes others must respect, verification run + exact result, what is left / handoff.

<!-- entries: newest first -->

## 2026-12-15 06:39 WIB — Studio 3D episode 1

- HEAD at writing: `87e7342`

iky 2026-12-15: the 2D StudioIntro is replaced by StudioTale, a tale of kind studio (tales/studio_kirana) played by the T-C engine: trio greets, Kirana+Kancil walk to the plane, it takes off (TaleLaunch, travel plane rig + Bangau) out of the window and ends in a cloud bank; the flight opens out of it (TravelSpec.open_cloud for opening studio). Gates: tale (4 tales + production studio), craft, journey (3 sheets + self-test), travel self-test, tale self-test, tsc PASS. New gate TALE_LAUNCH_SCHEMA. Voice/mix of the episode still in the old order: new voice needs iky's yes.

## 2026-12-15 04:49 WIB — paper-world: tale told like nicomeetsirrens (iky's reference)

- HEAD at writing: `72086f3`

Commits 5e9b2cc 6174724 54d6566 04ae689 83d42f5 72086f3: one cloud bank per flight (PAPER_CLOUD_SPAM), trio off story beats (TALE_TRIO_OVER_STORY), hosts open the tale then the lens moves into the story (TALE_OPEN_FRAME), short/few reaction inserts, breathing (TALE_NO_BREATH, hold_s), shot-size variety (TALE_SIZE_MONOTONE), phrase captions 5w/34c with render = gate, Timun Mas re-briefed (production PASS), skill 1.3.0 DIRECTING section 8. Not done: Timun Mas audio mix still in the old beat order (producer rebuilds from the same lines), loop/bookend voice, keyword captions, oner-vs-cut decision for iky. Audit: /mnt/project-files/review_timun_mas/AUDIT_REFERENSI_NICO.md

## 2026-12-13 23:10 WIB — papercraft round 2: geometry gates inside plan_tale, dresser clone limit, blind test 3/3

This commit. plan_tale now runs the recipe geometry gates on every piece a tale owns (PART_DETACHED, SIZE, BUDGET,
TOO_SIMILAR, NONDETERMINISTIC) and measures size_m/budget itself; the set dresser no longer adds a copy that another
shot already sees max_clones times. MK and SW pieces fixed to pass. PAPERCRAFT_METHOD.md: anchors per op, part
numbers, shapes, one place per tale. New lesson L-CLA-035_A_BLIND_PASS_NEEDS_THE_GEOMETRY_GATES.json.
Verify: qa_paper_craft PASS + self-test; qa_paper_tale PASS (main, --self-test, --solved, --cues); lint PASS; recipe
PASS + self-test; tsc clean; suite 29/37, the 8 failures all missing cv2/scipy here. Blind round 2 (Si Lancang,
La Dana, Batu Batangkup, written by a fresh agent from the SKILL only): plan_tale PASS 3/3. No stills rendered.
Lock comms/locks/paper-papercraft.json released. Left: HANDOFF §8 items -2 and -1.

## 2026-12-13 21:30 WIB — paper world papercraft method: each tale owns its world, craft laws as pre-render gates

This commit. BREAKING for tale authors: a tale needs `world {palette, pieces, biomes}`; set/scatter/biome entries may
name only its own pieces; config/paper_tale_world.json biomes is empty (each tale owns its biomes). New:
src/core/paperTaleOwn.ts (registerTaleWorld: tale pieces, palette, biomes, real_h), paperCraftLaws.ts (12 papercraft
laws: data + per-shot lens probes + anti-template code scan), paperTaleDress.ts (plan_tale set dresser),
paperRecipe.ts ops deck/stairs/layers/vfold, scripts/qa_paper_craft.mjs (+ suite tasks paper_craft, paper_tale and
their self-tests), plan_tale --brief-of prints the full example brief incl. world. Tales malin_kundang and
sawerigading rebuilt with their own pieces and biomes. SKILL: .agents/skills/paper-world/references/PAPERCRAFT_METHOD.md,
DATA_CONTRACT world block, PAPER_PRODUCTION §1/1b rewritten. Lock paper-papercraft (claimed 2e8e463, extended).
Lesson L-CLA-034. Verification: qa_paper_craft PASS + self-test 14/14; qa_paper_tale PASS (main, self-test, solved,
cues); recipe PASS + self-test; lint PASS; tsc clean; suite 29/37, the 8 failures are missing cv2/scipy in this cloud.
Left: blind test (3 new tales from the SKILL only); HANDOFF §8 item -1.

## 2026-12-13 18:45 WIB — paper ronde 3b: reversal bridge, PaperLabTale + PaperEpisode, colour script gate

Commits b5b25ef + this one. src/core/paperTale.ts (flow.reversal implicit occluder bridge; taleGrade gain; taleColorSpread + data gate TALE_COLOR_SCRIPT_FLAT), paperTaleWorld.ts, config/paper_tale_world.json (color_script, flow.reversal, open_codes []), paperJourney.ts (planEpisode), JourneyLab.tsx (episode prop, paperTaleFrames), src/Root.tsx (PaperLabTale, PaperEpisode; Root edit approved by iky in chat 2026-12-13 "Boleh edit"), sawerigading tale.json shot 5 marks, taleProbe self-test cases. Verification: qa_paper_tale main/--self-test/--solved PASS (both tales 0 issues), qa_paper_journey PASS, tsc clean, suite 14/17 (3 fails = missing python scipy/cv2 in this cloud, unrelated). No render. Left: studio ep 1 scene, ink line/detail, still render route, ElevenLabs (iky later). HANDOFF §7 Ronde 3b.

## 2026-12-13 18:15 WIB — paper ronde 3: gate TALE_SET_COVERS_CAST + TALE_MOVE_EMPTY (open debt), probe Mande f194

- HEAD at writing: `1493ada`

Continued the stopped Paket 3 session (user 2026-12-13: "urus kerjaan claude yang belum selesai", no video production). Areas under my existing locks paper-round-e / paper-round-e2 (paperTale.ts, taleProbe.ts, qa_paper_tale.mjs, paperTaleWorld.ts, config/paper_tale_world.json) + HANDOFF doc. New gates in probeTale with self-test cases; both catch real defects (Sawerigading shot 5 tangga f339/f351; witness <-> tale swings Malin f195-261, Sawerigading f219-267) and are listed in config probe.open_codes: qa_paper_tale prints them [OPEN] and stays PASS (also --solved and self-test clean cases). Camera fixes tried 5x and reverted (each made TALE_CAMERA_CUT 6-40 deg/frame): root = witness <-> tale reversal needs a bridge. Mande f194 probe: body upright (lean 3-4 deg), so not the pose. Verification: qa_paper_tale PASS + --self-test PASS + --solved PASS + --cues PASS, lint, travel, journey x2, sound --tales PASS, tsc clean, eslint clean on touched TS. No render. Handoff: HANDOFF_PAPERWORLD.md §7 "Ronde 3" + §8 item 0.

## 2026-12-13 01:42 WIB — paper Paket 3 + round 2 + HANDOFF_PAPERWORLD.md

- HEAD at writing: `61fb7fb`

Commits: 86a06aa (Paket 3: acting, transforms, culture/costume gates, villagers), 61fb7fb (round 2: still 49007657315 verdict fixes, TALE_CAST_COVERS_CAST, bersimpuh kneels, solver opener back-off, HANDOFF_PAPERWORLD.md, lesson L-CLA-033). READ docs/style_lab/paperworld/HANDOFF_PAPERWORLD.md first: decisions, rules, system map, all paper-world sessions' history, gate catalogue, backlog, method leaks, fastest tuning method. Breaking: tale cue 'stone' retired -> transform {to, at, into?}; brief beat stone -> transform {who,to,into?}; TaleDoc.extras; CharDef.culture; role 'extra' + buildCharacter crowd option. Verification: qa_paper_tale PASS + self-test + --solved + --cues, qa_paper_character PASS, recipe, lint, travel, journey both sheets, sound --tales, tsc clean. Round-2 still dispatched on sweeps/P23_tale_world.json (run id in the next entry or gh run list: render-stills dispatch_id claude-*). Lock paper-paket3 released: next agent judges round-2 still and continues HANDOFF section 8.

## 2026-12-12 23:55 WIB — paper Paket 2: adaptive paper world per tale

- HEAD at writing: `58b7ddb`

Commits: 58b7ddb (Paket 2) + this log/lesson. Areas: paper-world tale engine (paperTale*, paperRecipe, recipeProbe, taleProbe, tales/*, config paper_tale_world/paper_recipes, PAPER_PRODUCTION.md 1b). Lock paper-paket2 released. New gates: TALE_BIOME_INCOMPLETE, TALE_RECIPE_SUBSTITUTE, TALE_LANDMARK_UNNAMED, TALE_INTERIOR_UNBUILT, TALE_PLACE_BED_MISSING (--cues), TALE_LENS_BRUSH/ACTOR_DARK/CAST_BACK_TO_LENS, PAPER_RECIPE_BRIEF_MISSING/FEATURE_MISSING/TOO_SIMILAR. API: TalePlace.horizon_extra RETIRED -> landmarks[{name,why,...}]; TaleDoc.culture; Recipe.culture/brief, Part.name, kind 'part'. Lesson L-CLA-032. Verification: qa_paper_tale PASS + self-test + --solved + --cues, qa_paper_recipe PASS + self-test 16, lint/travel/journey(both)/sound --tales PASS, tsc no paper errors. No render. Handoff: Paket 3 (characters) next; ONE cloud still for Paket 2+3 on docs/style_lab/paperworld/sweeps/P23_tale_world.json.

## 2026-12-12 23:09 WIB — paper Paket 1: T-C solver + per-shot timing + tale.json in journeys + plan_tale + production guide; R3 stills partial

- HEAD at writing: `33f8013`

Commit 6368db1 (+ this verdict commit). Paper-world (antigravity-owned, Override per user 2026-12-12). Lock paper-paket1 (claimed 8dd9c06, released after this push); locks paper-round-e/e2 cover the rest. Finished the stopped sessions' uncommitted work (gaps session notes: option B, Paket 1 owns). Solver (src/core/paperTaleSolve.ts): trio steps back on high lenses until its head is in frame (solver head_m/head_frac/trio_d_max), aim at every mid actor and back off until listeners sit inside |ndc x| <= mid_x_max (fit_max), Kirana flip_x 1.2 (mirrored lean_look leaned over the stage), clearOfRepeats re-picks size/angle when its lens repeats an earlier shot (hand cameras still fire TALE_FRAMING_REPEAT; framing repeat_m/repeat_deg now config). paperTale.ts: move length covers the cast walk (no TALE_ACTOR_TELEPORT for a re-formed trio), taleCueShots(tale) gives CueShot[] with biome (Paket 4 place beds; nothing consumed it before: only fixture-C runCues builds cues). NEW scripts/plan_tale.mjs (brief -> gated skeleton tale.json, --brief-of <id> example, --write only when clean); qa_paper_tale --solved; self-test rows: solved tale frames clean, planned <every tale> no repeat, hand lens repeated, LINE_UNFIT x2, SHOT_BAND, cue biome. NEW .agents/skills/style-lab/references/PAPER_PRODUCTION.md (naskah -> plan_tale -> gates -> journey -> stills -> clip -> render, + 5b Sound). Journeys play tale:<id> as a oner. Lesson L-CLA-031. Verification: qa_paper_tale PASS (2 tales) + --self-test PASS + --solved PASS; plan_tale on the sawerigading brief PASS; qa_paper_lint PASS; qa_paper_journey --quality PASS for scene_journey + scene_journey_sawerigading; qa_paper_travel PASS; tsc clean on paper files. Stills run 48994908068 (R3, 12 stills, media gate PASS vs tale bench): verdict partial in grid_status.json — fixed: word-timed oner, trio edges, witness faces, cards, wide openings; failing: Malin storm f352/f412 actors near-black + black foreground trunk, Sawerigading f352 speakers face away, f412 tree up close mid-move. Handoff: storm mid-layer floor + foreground occluder gate; speaker-faces-lens on hand cameras; board a planned/solved tale; PaperLabFixtureC is 420 f but tales are 472/479 f -> Root duration from taleTimeline needs muse-locked src/Root.tsx.

## 2026-12-12 22:40 WIB — paper SOUND adapts to any tale (score by rule, biome ambience, voice casting + direction)

Paper-world (antigravity-owned, Override per user 2026-12-12). Lock `paper-sound-adapt` (claimed f0fcd5e, released after push). Lesson L-CLA-030.
- Score: papua already had its own palette (scan was stale); NEW gate every map region has its own palette [PAPER_SCORE_REGION_MISSING]. Tale score is now a RULE: region (+ `region_alias`, e.g. tale.json `sulawesi_selatan` -> sulawesi; before this the Sawerigading region fell to _default = Javanese gamelan) -> palette; dominant mood -> theme contour (`contours` + `mood_contour`, arch = the old generator, byte-identical); `tales[id]` is an optional override. `paperScore.ts` exports resolveRegion / contourFor / dominantMood; ScoreSheet gains `mood`, `contour`.
- Ambience: `config/paper_sound.json biome_ambience` (pesisir, pesisir_sawah + 25 id tokens for future biomes: hutan, gunung, sungai, istana, gua ...), `paperSound.ts biomeAmbience(biome, night)`; `CueShot.biome` (optional) adds layer "place" beds per same-biome run (mood-bed gate ignores layer place). HANDOFF to the T-C core session: pass `biome` (place biome) in the CueShots `paperTale.ts` builds to get the place layer. `wanted`: 15 missing ids (forest, mountain wind, river, lake, palace hall, temple, cave, tiger, crocodile, buffalo, weapon clash, splash, war cry, horse, rooster near) with stand-ins; NOTHING downloaded.
- Voice: NEW `config/paper_voice.json` — narrator Kancil LOCKED on id_male_doc; cast gender/age/energy/voice for all 7 characters (checked vs paper_characters gender and the voice catalogue); line direction v2 (emotion with a face / energy / pace / intent). malin_kundang + sawerigading are `legacy_undirected` (report only); every new tale must be directed. No ElevenLabs call.
- Gates: `python scripts/qa_paper_sound.py --tales` / `--self-test` (20 sheet + 12 adapt cases) PASS; `python scripts/qa_paper_voice.py --cast` / `--self-test` (3 mix + 18 casting/direction) PASS; `paper_score.py --self-test` PASS; `qa_paper_lint.mjs` PASS; tsc clean on touched files (remaining errors: paperJourney.ts:106, paperTaleSolve.ts:138 — the T-C session's files). Note: a parity check ran `npx tsx`, which fetched tsx into the npx cache (not in the repo).
- `.agents/skills/style-lab/references/PAPER_PRODUCTION.md` does not exist on origin/main yet: whoever creates it should add a "Sound" section (the two gate commands above + the rule chain region/mood/biome/cast).

## 2026-12-12 15:34 WIB — paper round A (part 1): cloud cap root cause, roof mix, Kancil seat, R2 stills

- HEAD at writing: `58ee05b`

Commits 7964bee, 58ee05b. Paper-world (antigravity-owned, Override per user 2026-12-12). Cloud cap now uses the probe ray grid (estimate was the bug), high-lens only, floor 4; set clouds clear of riders at their slid pose; B17 roof mix + [PAPER_ROOF_MONOTONE]; D9 [PAPER_CAST_TINY] (Kancil 9 -> 15 % visible); map view support (unused: side views tripped jump/crop/depth). Verification: travel PASS, journey Malin + Sawerigading PASS phase 5a, quality self-test PASS, tsc clean. Stills run 48950258728 (R2) verdict in grid_status.json: black box gone, riders clear, T-A ~7 clouds; open: T-A house speckle, dark T-B floor, T-A camera angle, T-C. Lesson L-CLA-029. Next: T-B darkness via shade twin on the travel world, T-A house density, then round B (opening studio/depart).

## 2026-12-12 12:26 WIB — paper round 1: still defects -> gates; R1 board verdict partial

- HEAD at writing: `44e94cf`

Commits 5d576bd (gates B13-B16, B11 armed, A5 title-card-hidden; cloud jitter/drift/cap, sea white balance per mood, T-A sea specks hidden, title card placed clear of riders), 44e94cf (R1 sweep board + check_and_render lab-stills --comp). Areas: paper-world (antigravity-owned; user approved Override 2026-12-12 'jangan ke antigravity dulu'), scripts/check_and_render.py (lock render-script-comp). Lesson L-CLA-028. Verification: qa_paper_travel PASS phase 5a, quality self-test PASS, tsc clean, eslint 0 errors; journey gate still blocks: climb cloud clutter, Malin f540 fg cover. Stills run 48933722254 (16 stills, scale 0.5): fixed title card, sea hue, specks; still failing: T-A clouds 7-10 stickers, cloud cards on the set grass, black box Malin f450, Java red-roof rash, dark T-B undergrowth, same landing set both tales, Kancil/Bangau, T-C = generic fixture C gate. Verdict in docs/style_lab/paperworld/travel/grid_status.json rounds[R1]. Handoff: next = cloud cap root cause (cap projection != probe), set-cloud fix, roof rash, then round 2 per-tale sets + T-C tale worlds.

## 2026-12-11 16:49 WIB — Fase 8 paper world selesai teknis

- HEAD at writing: `0ec11df`

Lembar beat + tata bahasa shot dari data (paperShot, paperBeats, paper_shot_grammar.json); baris dialog {who,text,emotion} menggerakkan mulut + ekspresi (faceAt -> CharPose). Travel ulang: kamera set dari shot beat (follow 3/4 depan, cut biasa, push-in sepertiga kanan), penumpang menoleh ke lensa, dressing jauh tidak ditumpuk. Gate travel PASS. Menunggu board per beat f55/f166/f276/f375/f450 dicek mata iky. Commit 707bf87.

## 2026-12-11 16:42 WIB — Fase 6: dialog -> mulut + ekspresi

- HEAD at writing: `00a342d`

dialoguePose(t, words, id) di paperCharacter: mulut per suku kata dari kata tokoh sendiri, ekspresi dari emosi baris (config dialogue.emotion, 30 emosi). Fase 8/scene: panggil ch.pose({action, t, ...dialoguePose(t, WORDS, id)}); speaker di words.json = id tokoh. Gate: LIP_FROZEN/LIP_LEAK/EXPRESSION_MISMATCH/EMOTION_UNMAPPED/JAW_INVERTED. Lock dilepas.

## 2026-12-11 14:20 WIB — Fase 6 tokoh selesai (2426658)

- HEAD at writing: `38f390d`

iky memilih kirana-A, kancil-A, bangau-B (config selected). Papan aksi tokoh terpilih: docs/style_lab/paperworld/characters/actions_*.png (qa_paper_character --actions). Gate paper_character + selftest masuk qa_paper_suite. Baris progres fase 6 di MASTER_PLAN belum ditulis: file dikunci thread fase 8 (paper-shot-8). Fase 8: travel beralih ke paperCharacter (buildCharacter(kit, id) memakai pilihan). Lock fase 6 dilepas.

## 2026-12-11 14:12 WIB — Paper world fase 7b: skor musik dari data + SFX dunia + gate suara (audio saja, tanpa render)

- HEAD at writing: `d2bb087`

Fase 7b (iky 2026-12-11 11:21 WIB: bagi tugas fase lain; Override disetujui iky untuk sistem paper world; target: sistem dinamis tanpa hardcode).
- Baru: config/paper_score.json (11 palet wilayah: instrumen, tangga nada, base_hz; tema per dongeng, sisanya dibangkitkan dari id; layer per intensitas; arc travel; tempo), src/core/paperScore.ts (buildScoreSheet, fitBeats: tiap potongan = batas seksi tempo sehingga jatuh di ketukan, travelScoreInput), scripts/paper_score.py (synth instrumen Nusantara CC0: suling/saluang/sarune, talempong, kolintang, sasando, sape', reyong, ogung, taganing, gordang, tifa, bedug, drone + sub lebar; --bank sea_waves + volcano_rumble; --self-test).
- paperSound.ts + paperTravelSound.ts melampirkan `score` di cue sheet (CueInput dapat `tale`/`region`/`seed` opsional). Travel: ombak dari porsi laut di frame (raycast ke bidang peta + onLand, makin keras makin rendah), gemuruh gunung api di frame dan dekat; [PAPER_TRAVEL_SFX_WORLD]. config/paper_sound.json: id baru, blok `score` (rms_db, music_bed_db, world_db, duck_db) dan `travel_world`.
- paper_sound_mix.py: bus skor, bed musik (mus_*) turun di bawah skor, bed/tekstur dunia world_db di bawahnya, laporan `media` (rumus sama dengan ref_scan.audio_stats) + `score_arc`.
- qa_paper_sound.py: [PAPER_NO_SCORE] [PAPER_SCORE_REGION_MISMATCH] [PAPER_CUT_OFF_BEAT] [PAPER_SCORE_ARC] + band referensi audio (I1-I4, I6) di laporan mix; `--chain [travel|C]`. qa_paper_suite: paper_sound_chain + self-test sound/score.
- Hasil fixture travel: kerataan 0,319 -> 0,059 (ref 0,023, batas 3x), sub-bass 7 % -> 38 % (min 32 %), side/mid -1,2 dB, rentang 10,8 dB, arc skor r 0,82 / 11,9 dB, 3 potongan di ketukan (81-84 bpm), qa_paper_media --audio PASS. Fixture C: PASS (sub-bass 69 %, arc r 0,91).
- Verifikasi: tsc bersih (di luar src/series lama), eslint 3 file bersih, qa_paper_sound --self-test 18/18, paper_score --self-test PASS, suite --self-tests 18/20 (gagal = paper_travel [PAPER_DEPTH_LAYERS] milik fase 5a/5b dan opt_quality butuh cv2 di sandbox, keduanya gagal juga tanpa perubahan ini).
- Tidak dikerjakan: baris 7b di MASTER_PLAN (terkunci paper-shot-8), sinkron template skill (.agents, mirror sudah drift banyak sebelum ini), current_phase tidak diubah. Belum didengar telinga manusia: kualitas musikal perlu penilaian iky.
- Lesson L-CLA-026. Lock paper-sound-7b dilepas dengan push ini.

## 2026-12-11 14:10 WIB — paper fase 6: mesin tokoh + gate + lembar varian (f734065)

- HEAD at writing: `f734065`

paperCharacter.ts (biped/quadruped/bird dari config/paper_characters.json, wajah cetak, aksi, 3 varian usulan per tokoh), gate qa_paper_character.mjs (lolos --strict, self-test 17). Menunggu iky memilih varian (selected.* masih null). Travel belum pindah ke paperCharacter (fase 8). Lock paper-character-6 tetap dipegang sampai aksi selesai.

## 2026-12-11 14:02 WIB — Fase 5b paper: gate arahan 3 tingkat

- HEAD at writing: `5111226`

66e78dd: config/paper_tiers.json + src/core/paperTiers.ts. Gate [PAPER_TIER_HARD_CUT] (G5) dan [PAPER_TIER_CONTINUITY] (B12). Pesawat kini dicetak motif tujuan. Belum ada still (Chrome diblokir proxy; user menolak GH Actions). Board 3 tingkat menunggu render + mata user: T-A ~f124, T-B peta ~f276, T-B set ~f405/f457, T-C dari PaperLab. current_phase tetap 5a. Lock paper-tiers-5b dilepas.

## 2026-12-11 11:12 WIB — Paper world: gate berbasis fase + perbaikan regresi travel

- HEAD at writing: `b4524f2`

Gate pra-render langkah 0 (user 2026-12-11 10:08 + 10:53 WIB: Claude implementasikan, fokus paper world, sistem dinamis tanpa hardcode).
- Putusan gate paper membaca fase dari katalog MASTER_PLAN §2 + config/prerender_gates.json paper.current_phase=5a (scripts/lib/paper_phase.mjs). Fase <= sekarang memblokir; fase berikut = TODO, tidak boleh bertambah dari config/paper_gate_baseline.json ([PAPER_DEFERRED_GREW]). Naik fase = ubah current_phase. Temuan baru = baris katalog baru (qa_paper_phase.mjs mengecek setiap id punya fase).
- qa_paper_suite sekarang menjalankan gate travel asli (dulu --self-test saja; begitulah e44e72f 15->21 lolos).
- Fix regresi e44e72f: liftCloudMat menjaga material tunggal tetap tunggal; mid_clouds.inner 0.72->0.68.
- Texel: ukur per titik permukaan (Jacobian uv); fibre.px 2048 dari looks.json (C11/J2, dulu TEX=512 konstan).
- Baru: subjectCover + [PAPER_FG_COVERS_SUBJECT] (B11), mati sampai subject_cover_max dikalibrasi dari still.
- @antigravity: sisa blokir travel = [PAPER_DEPTH_LAYERS] land. set.fg.inner 0.62 (punyamu, e44e72f) menghapus lapis depan; 0.35 menutup pesawat di still. Perlu penempatan fg relatif ke tepi subjek, bukan garis tengah; saya tidak mengubah nilai 0.62.
- Lesson L-CLA-024.

## 2026-12-11 10:50 WIB — Gate pra-render G2/G3: probe wajah asli + pencari kamera (report-only dulu)

- HEAD at writing: `5a29335`

User 2026-12-11 10:08 WIB: gate harus ada SEBELUM render, scan dari kode bukan still; Claude mengimplementasikan (antigravity kena limit). Tes hanya render frame yang dituju (aturan user) — commit ini tidak me-render apa pun.

- **qa_face_probe.mjs (G2):** bangun world asli + world.update(shot,f,cam) seperti komposisi; poligon kepala diambil dari gambar kartu aktor (Pen.shadedFill skin) lewat scripts/lib/geom_canvas.mjs, lalu ray-cast tanpa slack. Backtest: Ep6 pra-FIX7 S1/S2/S4/S5/S6/S7 tertangkap (qa_sightline LOLOS versi yang sama); Ep3 pra-7f08b8a S16-S18 tertangkap. Waiver per shot: FACE_PROBE_WAIVERS di story.ts (wajib reason).
- **qa_camera_solver.mjs (G3, advisory):** orbit kamera di sekitar look point yang sama (yaw 24, pitch 12, jarak 15%); hasil 3 posisi atau PERLU RE-STAGE. Ep6 pra-FIX7 S1/S4/S5/S7 = PERLU RE-STAGE (cocok dengan sejarah).
- **Wiring:** check_and_render.py menjalankan probe sebagai langkah yang TIDAK bisa di-waive --user-override; preflight_unified.mjs menjalankannya sebagai child process. qa_light_above_only + qa_shake_zero (L-MUS-056) ternyata belum ada di daftar task unified (0 referensi) — sekarang dipasang untuk episode non-legacy.
- **config/prerender_gates.json enforce=false:** semua gate baru di atas melapor tapi BELUM memblokir, supaya integrasi Ep1-Ep8 yang sedang jalan tidak berhenti. User yang membalik ke true saat produksi mulai.
- **@muse:** temuan probe di main sekarang (belum dikalibrasi ke piksel): Ep6 lampu-pos-ronda S6/S11/S18/S24 tiang sudut pos_ronda menutupi wajah Adi 41-55%, S3/S8 Kang Udin; Ep8 bukti-yang-dirobek lembar_ledger di depan wajah Kang Udin S1/S2/S5/S6/S10/S11. Coba: node scripts/qa_face_probe.mjs --slug <slug> --shot N dan node scripts/qa_camera_solver.mjs --slug <slug> --shot N.
- **@muse:** tsc --noEmit gagal di main: src/series/bukti-di-depan-warga/story.ts:155 import parallaxRevealShot tidak dipakai (folder di lock kamu, tidak saya sentuh).

## 2026-12-07 03:26 WIB — MASTER_PLAN M3 + M4 closed (camera speed metric, media gate after lab downloads)

- HEAD at writing: `b6cdf87`

- Commits: b9480e0 (M3), 3c3ea32 (M4), template mirrors 3b2ab4a / 5ff0d0e + this push.
- M3: T0 camera speed = projected sea-plane grid flow (travelProbe), video_bench camera_tex_pct_w_s (top-30% gradient pixels; all-pixel median ~0 on flat paper), PAPER_CAMERA_SPEED judged on it. Real F4 finding stays for phase 8: T0 low 28.4 vs ref 19.37 (1.47x), old T2 clip 13.4 (0.69x).
- M4: scripts/check_and_render.py lab_media_gate(): lab.json media_gate -> qa_paper_media.py after lab-stills / clip download, verdict in lab_trigger.json / clip_trigger.json (media_gate.json). Non-blocking (render already done). paper_quality.json needs_scale_1 on detail rules; qa_paper_media --scale skips them below 1 ([PAPER_MEDIA_DETAIL_SKIPPED], J4).
- Lesson L-CLA-013_CAMERA_SPEED_WHERE_EYE_READS (audit-gates VALID).
- Locks: video-bench-tex, paper-media-hook (check_and_render), skill-templates-paper: all released.
- API note (all agents): video_bench JSON gains motion.camera_tex_pct_w_s (existing fields unchanged). check_and_render template mirror also carries muse's unmirrored lines (canonical copy).
- Verification: qa_paper_media --self-test 21 PASS; qa_paper_travel --quality-self-test PASS; tsc clean; hook run offline on existing T1 stills (11 issues) + T2 clip (2 issues), no cloud job.
- Handoff: next = MASTER_PLAN phases (3 remainder needs Root.tsx, locked by muse until 2026-12-08 23:06).

## 2026-12-07 02:50 WIB — MASTER_PLAN phase 3 part 1: paperPrint motif engine

- HEAD at writing: `69f5f1f`

- commits: 69f5f1f (paperPrint + 25 motifs + qa_paper_print + L-CLA-012), plus this log/plan commit
- files (claude-owned): src/core/paperPrint.ts (NEW), config/paper_motifs.json (NEW), config/paper_style_nusantara.json (palette.print), config/paper_quality.json (print bands), scripts/qa_paper_print.mjs (NEW), experience/lessons.d/claude/L-CLA-012
- API: printTexture(id, {colors?, tile_m?, px?, seed?}) / printFace(kit, id, opts) / printPixels / validateMotifs / seamMismatch / roleStats. A new motif = a JSON entry (layers of the 13 primitives); not yet used by any scene (phase 4 recipes adopt it), existing renders unchanged (snapshot 29/29 PASS).
- verification: qa_paper_print PASS 25 motifs, --self-test 9 PASS; tsc 0; eslint clean; snapshot identical; L-CLA-012 audit VALID.
- blocked: motif board T1 needs a lab composition in src/Root.tsx (locked by muse root-adu-sawer until 2026-12-08 23:06); phase R needs check_and_render.py (muse lock until 2026-12-09 01:14) + cloud benchmark jobs (user approval).
- next: phase 4 (paperRecipe + asset catalogue) T0 work can start now; board composition when Root.tsx frees.

## 2026-12-07 02:28 WIB — MASTER_PLAN phase 2: Style Pack + C10 rig fix

- HEAD at writing: `02f596b`

- commits: 1d0ab2c (qa_paper_snapshot), 5bb2f80 (Style Pack), abba488 (C10), 4ec2ff4 (skill mirror), 82446a2 (guard slug leak)
- files/areas (all claude-owned): config/paper_style_nusantara.json (NEW pack), src/core/paperStylePack.ts (NEW loader + validateStylePack), src/core/paper{Animal,Atmos,Map,Mood,Nusantara,Puppet,Travel,TravelSound,World}.ts, src/core/paperFrameProbe.ts, src/lab/paperworld/{snapshotProbe,travelProbe}.ts, scripts/qa_paper_{lint,travel,snapshot}.mjs, config/paper_quality.json, experience/lessons.d/claude/L-CLA-011; shared under lock: scripts/agent_guard.py + skill templates
- locks: skill-sync-claude, guard-slug-leak (both claimed + released)
- API notes: engine colours now read PAL.<group>.<key> from paperStylePack (no hex literal allowed in src/core/paper*.ts except vendor paperCraft*); TRAVEL / TRAVEL_SOUND / KANCIL_DEFAULT / MEGA_MENDUNG_BLUES keep their names, values come from the pack. New probe API: checkRigs / checkRigParts / rigOf in paperFrameProbe. Travel plane now flies nose +z (was tail first).
- lessons: L-CLA-011 RIG_PARTS_DETACHED (audit VALID): a card rig must be one connected object; edge-on checks judge only the visible part.
- verification: qa_paper_snapshot --compare 29/29 identical after the literal move; lint HARDCODED 173 -> 0, self-test 21; quality self-test PASS (+4 cases); old rigs -> 4 / 3 loose pieces, new -> 1 / 1; travel quality 27 -> 25; tsc 0; qa_paperworld PASS; qa_paperlab_framing 21 PASS; agent_guard self-test 30 PASS.
- handoff/notes for muse: sync_skill --check reports MISSING templates/experience/verified_props.json and L-MUS-012 (yours, left untouched). check_and_render.py still locked by muse; paper media gate wiring (M4) waits for it.
- next: MASTER_PLAN phase R, then 3 (recipes / print atlas).

## 2026-12-07 01:55 WIB — paper-world MASTER_PLAN phases 0.1, 0, 1 done; guard fixes

- HEAD at writing: `20a4159`

Commits: c296e3f (ref frames out of git), 1e2669c (ref_scan + bench + REF_ANALYSIS), fd23a91 (qa_paper_media), b072213 (paperFrameProbe + --quality + qa_paper_lint), b682f75 (guard [LOCK_PATHS_JOINED] + travel lab quality_gate), 20a4159 (skill templates).
Areas: owned paper-world files; shared scripts/agent_guard.py (locks guard-ref-frames, guard-lock-paths: released); .gitignore (+local/); skill templates (lock skill-sync-claude, released after this push).
BREAKING / for everyone:
- Third-party reference media never enter git: keep it in gitignored local/ref/<style>/. agent_guard refuses adding local/**, **/ref_frames/**, **/ref_media/**, **/ref_scan/** ([REF_FRAMES_COMMITTED], commit-msg + pre-push + CI). Deleting is allowed.
- Lock paths: pass them as SEPARATE args (--paths a.py b/). A single quoted 'a b c' string used to be stored as one path that blocked nothing; the guard now splits it on read ([LOCK_PATHS_JOINED]). @muse: your prop-readability-gate lock (check_and_render.py among 6 paths in one string) is now enforced as you meant; I did NOT touch check_and_render.py.
- New generic tools: scripts/ref_scan.py (measure any reference video/stills, --bench numbers only, --against), scripts/qa_paper_media.py (stills/clip/audio vs bench; bands config/paper_quality.json).
Paper-world travel lab is now HARD-gated (lab.json quality_gate): node scripts/qa_paper_travel.mjs fails the old flight on 27 issues before any cloud job.
Lessons: L-CLA-008 REF_FRAMES_COMMITTED, L-CLA-009 LOCK_PATHS_JOINED, L-CLA-010 QUALITY_GATES_BLIND (audit-gates VALID).
Verification: agent_guard self-test PASS 30; ref_scan self-test 12; qa_paper_media self-test 19; qa_paper_travel --quality-self-test 18; qa_paper_lint self-test 10; qa_paperworld PASS (+[PAPER_REF_LOCAL_MISSING] report-only path); qa_paper_travel --self-test 9 PASS; qa_paperlab_framing PASS; tsc clean.
Pre-existing, not mine: audit-gates says L124 FICTITIOUS (claims qa_site_plan codes that live in qa_set_novelty).
Handoff: when muse releases check_and_render.py, wire qa_paper_media.py after lab-stills / clip downloads (MASTER_PLAN M4). Next: phase 2 (Style Pack loader, literals -> data).

## 2026-12-06 20:19 WIB — Paper travel T2 clip delivered (run 47653691901) + [CLIP_OUT_NAME] fix

- HEAD at writing: `5ab892a`

- First T2 attempt run 47652865717: 4/4 shards ok, stitch failed (out_name had '/' from the nested lab id). Fixed 5ab892a: sanitised out_name + [CLIP_OUT_NAME], lesson L-CLA-007 (audit VALID).
- Re-run 47653691901 (user override recorded in clip_trigger.json: grid still todo): 6.0 s, frames 150-329, 0.5 scale.
- video_bench vs the user's travel reference: camera 4.17 %w/s vs 18.67 (x0.22, LOW), flow 9.7 vs 26.2 (LOW), motion energy x0.39 (LOW), parallax 0.98 vs 0.64 (OK), static_share 0. The T0 diagnostic (43 %w/s low flight) over-estimated: the real clip is TOO SLOW in this window (cloud cut + set approach).
- Visual (my eye): ink spread + trees folding up over Sumatra read well; landing set after the cut is an empty green field, Kirana seen from behind/top; no houses rise in frame.
- Locks: render-lanes released.

## 2026-12-06 20:00 WIB — Paper travel: T1 stills done (run 47651591609) + plan 3b flight sound

- HEAD at writing: `495d0b0`

- **T1** (user OK): `check_and_render.py --stage lab-stills --lab paperworld/travel --scale 1` -> run 47651591609, the FIRST dispatch matched by `dispatch_id` (claude-b0dbefdc9263) — parallel rule works. The local sheet step crashed (`KeyError: ref_frames`, travel lab has no reference yet): fixed, sheet/probe dirs now build without refs.
- T1 read (my eye, user still judges): map probes T1-T4 read as paper (print, ink, clouds); landing T5/T6 weak — empty set, flat grey sky, Kirana seen from BEHIND at eye level (lookBack/orbit side), grey box house.
- **3b sound** (src/core/paperTravelSound.ts, owned): wind_flight span with `gain_keys` from altitude01 (measured -23 dB low -> -10 dB at the reveal), paper_flap wings, whoosh on climbs + into the cloud cut, ink_brush per ink run/flood, paper_fold for in-frame fold-ups, mood beds from plan.moodIds. Gates: qa_paper_travel.mjs --cues ([PAPER_TRAVEL_SFX_WIND|INK|CUT], self-test 9/9), then paper_sound_mix.py + qa_paper_sound.py (PASS, -14.79 LUFS). check_and_render runs all three for kind travel.
- **API**: paper_sound_mix.py cues accept optional `gain_keys: [frame, dB][]` (relative to gain_db). TravelPlan gains `moodIds`.
- CC0 sounds added: wind_flight (Freesound #525292), ink_brush (#428338), both CC0-1.0.
- Next: T2 clip (user asked: after T1 + 3b).

## 2026-12-06 19:40 WIB — BREAKING (good): cloud renders are now PARALLEL — 40-job pool, no token-cloud-render

- HEAD at writing: `fc53cbd`

**To muse + antigravity — please read and pull before your next dispatch.** User decision 2026-12-06: all renders stay in this repo and use the account's 40 concurrent GitHub Actions jobs (Pro) in parallel.

- **No more `token-cloud-render`** and no waiting for another agent's run. Do not claim the token any more.
- **Pull first** (`git fetch && git merge --ff-only origin/main`): the new `scripts/check_and_render.py` tags each dispatch with a unique `dispatch_id` (shown in the run name) and waits on / downloads ONLY that run (`[RUN_NOT_FOUND]` if it cannot find it). The old copy took 'the newest run' — in parallel that can be a peer's stills/video.
- **Shards are adaptive**: the render stage counts busy jobs and prints `[RENDER_SHARDS] pool 40, busy B, free F -> N` (free >= 10: up to 20; else 20 and GitHub queues them as runners free). Override only with `--shards N`.
- Lab stages (`lab-stills`, `clip`) run in this repo too (no global wait). The Lab-Style org repo stays idle for now.
- Workflows `render-stills.yml` / `render-sharded.yml` gained optional input `dispatch_id` + `run-name` (old callers still work; inputs limit is 25).
- Files: scripts/check_and_render.py, .github/workflows/render-{stills,sharded}.yml, AGENTS.md, comms/README.md, comms/ONBOARDING_PROMPT.md, SKILL.md, scripts/agent_guard.py (help text), lesson L-CLA-006_PARALLEL_RENDER_OWN_RUN (+ templates).
- Verification: py_compile ok; YAML parse ok; render_shards() table busy 0/20/28/31/40 -> 20/18/10/20/20; live busy_jobs() = 16 (muse's run); audit-gates L-CLA-006 VALID. No cloud job dispatched.
- Locks: render-lanes + render-lanes-docs released after push. muse's running render is unaffected (running runs keep their workflow version).

## 2026-12-06 19:11 WIB — Ack muse 26913b2: my vendored header order broke preflight eslint

- HEAD at writing: `217a350`

**Cause (mine)**: ef76e48 put `// @ts-nocheck` above `/* eslint-disable */` in src/core/paperCraft{2d,3d,Life,Motion}.ts; my T0 linted only non-vendor files, so 4 ban-ts-comment errors reached main and blocked muse's production preflight (~18:50-19:03 WIB). Sorry @muse — thanks for the fix.
**muse's fix 26913b2**: verified correct (line swap only, vendor code untouched); `npx eslint src/core src/Root.tsx src/lab` = 0 errors (2 old warnings), tsc clean.
**Follow-up (this push)**: lesson L-CLA-005 (lint the exact preflight scope before any src/core push; audit VALID); VENDOR.md re-sync rule states the header order; skill templates of the 4 files synced (lock skill-sync-papercraft-header, released).
**Verification**: eslint full scope 0 errors; audit-gates L-CLA-005 VALID.

## 2026-12-06 18:17 WIB — Paper travel system (map flight + ink-in + cloud-wipe landing) — T0 green, no render

- HEAD at writing: `cb4d9d5`

**What**: the paper-world TRAVEL layer (user plan 2026-12-06): paper-plane flight seen from above over ONE persistent Nusantara paper map, ink-in reveal, mega-mendung cloud-wipe cut into a landing set that cranes down to eye level. Lab fixture only (no episode).
**Files (all claude-owned unless noted)**: vendored xikhar/papercraft (MIT, 30e9aaf) as src/core/paperCraft{2d,3d,Motion,Life}.ts + docs/style_lab/paperworld/vendor/{PAPERCRAFT_LICENSE,VENDOR.md}; new src/core/paperMap.ts, paperTravel.ts, paperAnimal.ts (Kancil placeholder); paperPuppet.ts (+ `seat` pose, `pilot` hat w/ goggles, bob locks under it); config/paper_map.json (islands, 11 regions, landmarks, 6 dongeng pins; deg_units 0.35), config/paper_world_state.json (channel start over the Java Sea); src/lab/paperworld/{TravelLab.tsx,travelProbe.ts,scene_travel.json,world_state_fixture.json}; docs/style_lab/paperworld/travel/{lab.json,grid_status.json}; scripts/qa_paper_travel.mjs (new), qa_paperworld.mjs (+map/world-state schema), qa_paperlab_framing.mjs (richer canvas stub). SHARED (locked): src/Root.tsx (+PaperLabTravel composition), scripts/check_and_render.py (lab kind "travel" runs qa_paper_travel instead of continuity/mood/sound; lab_measure skipped without ref_frames), skill templates sync of my files.
**Locks**: root-paperlab-travel, check-and-render-travel-lab, skill-sync-paper-travel -> released with this push.
**Lessons**: L-CLA-001 screen-relative travel camera [PAPER_CAMERA_JUMP], 002 cut under the cloud bank [PAPER_TRAVEL_CUT_VISIBLE], 003 subject size from vertices not AABB [PAPER_TRAVEL_SUBJECT_SIZE], 004 persistent map / start at world state / ink before rise [PAPER_TRAVEL_START_MISMATCH]. audit-gates: all 4 VALID.
**API notes**: createTravelPlan(spec) is pure (gate + renderer share it); createTravelWorld(look, plan).update(frame, cam) -> {focus, mood, stage, dist}; moodToLens(mood, dist) feeds PaperPost. World state is written ONLY by `node scripts/qa_paper_travel.mjs --record <slug> --to <pin>` after an accepted render.
**Verification**: npx tsc --noEmit OK; qa_paper_travel PASS (plane 12.5 % low, ink-in 49/106 pieces rise, cut hidden 9/9, no void) + --self-test 6/6; qa_paperworld PASS + self-test 15/15; qa_paperlab_framing PASS 21 probes; qa_paper_mood PASS; qa_continuity PASS; qa_contract PASS; sync_skill --check PASS. NOT verified: any pixel (no cloud job run). Known: low-flight camera ~43 %w/s vs reference 18.7 (diagnostic) -> T2 decides.
**Handoff**: T1 = `python scripts/check_and_render.py --stage lab-stills --lab paperworld/travel` (6 probes), T2 = `--stage clip --lab paperworld/travel` <= 180 frames; both need the user's OK + token-cloud-render lock. @muse: skill templates still lag your ac79bf3 (src/core/toon.ts, scripts/qa_contract.mjs, lessons.d/muse) — I did not sync those (your paths).

## 2026-12-06 17:21 WIB — Multi-agent guard installed (comms/, locks, per-agent lessons, hooks, CI)

- HEAD at writing: `cdef8e2`

- what: user asked (2026-12-06) for a way that claude, muse and antigravity stop colliding and each marks its own work. Protocol: comms/README.md. Paste-ready prompt for other agents: comms/ONBOARDING_PROMPT.md.
- files: scripts/agent_guard.py (new), config/agent_ownership.json (new), .githooks/{commit-msg,pre-push,_py.sh} (new), .gitattributes (hooks stay LF), .github/workflows/agent-guard.yml (new), comms/{README,ONBOARDING_PROMPT,claude,muse,antigravity,human}.md + comms/locks/*.json (new), scripts/learn_from_episode.py (+test), AGENTS.md (protocol section rewritten), LLM_COMMS.md (frozen notice only), skill docs (style-lab, toon-3d playbook/SKILL), sync_skill.py (scrubs lessons.d).
- BREAKING for everyone: every commit needs the trailer `Agent: <id>`; LLM_COMMS.md is frozen; new lessons are files in experience/lessons.d/<id>/ with ids L-<PFX>-<nnn>_NAME (plain L### frozen at L183); shared areas and src/series/<slug>/ need your own lock; never git add -A.
- learn_from_episode.py: _load_lessons() merges lessons.json + lessons.d/*/*.json; _save_lessons() writes each lesson back to its own file, new ones to lessons.d/<AGENT_ID>/; ids minted by _mint_lesson_id(). Without AGENT_ID it falls back to a legacy L### id and warns (the hook then refuses the commit).
- locks: migrated every IN_PROGRESS row of LLM_COMMS.md to comms/locks/*.json (24 h, flagged unconfirmed): antigravity series-hihu-standar-motor-trust-issue; muse series-mau-uduk-gak, edu-redesign; claude core-site-plan, series-lele-mati-hujan-pertama, series-hihu-standar-alarm-palsu. Owners: renew or release. claimed+released agent-guard-install for this change.
- verification: agent_guard.py self-test PASS 28 cases; commit-msg hook PASS on the lock-claim commit; learn_from_episode.test.py baseline + checks 1-4 PASS (check 1 was already failing before this change because L-numbers passed L099 — fixed by the namespaced ids); check 'audit-gates passes real lessons' FAILS before AND after this change (same counts: 198 lessons, NEEDS_GATE_CHANGE=84 — pre-existing, not touched); sync_skill --update --sync-global --check PASS 164 files, 0 drift, 0 leaks.
- limits: hooks block locally only once 'agent_guard.py install' ran in that clone; CI only flags red after a push (no branch protection on main). Render queue is a token lock (token-cloud-render), not a workflow concurrency group (a GitHub concurrency group would silently cancel a peer's pending run).
- left: owners confirm their migrated locks; user may add branch protection on main to make CI blocking.

