# BLUEPRINT — mau-uduk-gak (L118 Shot Synchronization Matrix)

**RETIMED 2026-12-06 — frames below follow the REAL ElevenLabs
`voice/words.json` (22 shots, 1938f = 64.6 s @30fps, 154 words, 2.39 w/s).
Shot starts are round(word.s * 30); each shot starts on the first word of
its phrase and ends on the next shot's first word. Split lines cut at the
phrase boundary: L7 "Helm" (S7/S8), L10 "Semua" (S11/S12), L12 "Kuping"
(S14/S15), L13 "Itu"/"Warren" (S16/S17/S18), L14 "Sambil" (S19/S20).
Shortest shots are real voice timings: S8 "Helm saya mana?" 30f (1.0 s),
S14 "Namanya mondegreen." 32f (1.1 s). Longest S22 172f (5.7 s); mean 2.94 s.**

- Slug: `mau-uduk-gak` (NO episode numbering anywhere).
- Format: `mockumentary_confessionals`, dialogue-only, no narrator.
- Look: `golden_warm`; channel `cerita.kampung`.
- Time: **bright afternoon — `timeOfDay: "midday"`, weather `clear`, tone `warm`**
  (parent brief wins over breakdown.md's "pagi" wording; "debu pagi" reads as
  siang dust). Mood recipe: `midday_clear` (`synthesizeMoodRecipe`).
- Site: SitePlan v2, tag `mau-uduk-gak-e10` — typology `kampung_lapangan_voli`,
  L=54 m, alley 4.7 m, layout **bend** (bendDir left), edges houses|lapangan,
  hero lot **LEFT z=-11** (lot x -7.8..-3.6, z -14.1..-7.9, curb [-3.0,0,-11]),
  staging **north**, vista house (-8, 0, -32), light pair warm
  "lampu sorot lapangan" / cool "cahaya bulan di lapangan".
- Bend: side-leg road x -17.8..-1.5, z 3.1..9.6 (centre z≈6.35, bendAt≈6.4).
  Main carriageway |x|≤2.35, passable (min clear 2.45 m on the east side past
  the bend-corner house child13, east face x≈-0.1). Side leg fully passable.
- **Builder quirk (residual):** bend-corner houses child9 (x -9.7..-4.5,
  z -0.8..3.7) and child13 (x -6.1..-0.2, z -3.2..1.9, 2 storeys, 7.9 m)
  overlap in plan (x -6.1..-4.5, z -0.8..1.9) — two adjoining houses sharing
  a wall; child9's windows on that stretch are buried inside child13. Do NOT
  frame a tight shot of the merge line (-4.5, z -0.8..1.9). The warung itself
  is CLEAR (verified by 3D box test) and the main road stays passable east
  of child13 — the warung segment and the bend segment are ONE continuous
  space (unlike the rejected f21 roll, where child13 spanned the whole road).

## Bases (breakdown.ts — G9 macro clearance)

- `PAK_RT_BASE = [-3.3, 0, -11]` (confessional spot, east of warung bench).
- `BU_SITI_BASE = [-3.3, 0, -9.6]` (standing at warung).
- `PAK_UDIN_BASE = [-3.3, 0, -12.4]` (standing at warung).
- `HP_DOCK_POS = [-4.85, 1.15, -10.2]` — Pak RT's phone propped on the warung
  counter (east edge). Distances to bases: 1.74 / 1.66 / 2.83 m — G9 safe.
  S1 macro target = the phone; Pak RT stands behind the counter at
  `[-5.6, 0, -10.5]` (facing east, talking on speakerphone), blurred.
- `MOTOR_SITI_HOME = [1.0, 0, 2.5]` — Bu Siti's parked motor (bend edge).
- `MOTOR_ROW` — 5 parked motors, x=-2.6, z -6..2 (pangkalan, west shoulder).
- `TERAS_RT_POS = [0, 0, 80.5]` — Pak RT on his terrace (z=80 set).

## Motor paths (world.ts `buSitiMotorPosAt(frame)`)

- S2: rides SOUTH on the road east side (x=+1.0), z -14 → -4, yaw 0 (facing
  south, +Z). Camera tracks from the south (followTrackShot, TRUE position).
- S4/S6: parked at (1.0, 0, 2.5), kickstand down, rider seated (ride_moto).
- S10: rides NORTH from (1.0, 2.5) to (1.0, -4) on the east side (past
  child13's east face, x≈-0.1, 2.45 m clear lane), then turns NW across the
  road to the curb (-2.6, -11), parks facing north (yaw PI), kickstand down.
  Rider dismounts OFF-SCREEN between S10 and S11; in S11 she stands at
  `BU_SITI_BASE` next to her parked motor (L120: no mid-ride teleport).
- S7: Pak Udin pushes his motor EAST along the side leg (z=6.3), x -14 → -4,
  yaw PI/2 (facing east), walking behind it (x-0.6). Wheels via setDistance.
- S11 crowd: 5–7 riders east along the side leg (z 5.0..7.6) + 2 south down
  the main leg; slow drift during the shot, wheels via setDistance.

## Root cause — house b6 blocks the main road (found 2026-12-06, qa_occlusion + qa_sightline + real-builder replay)

The e10 roll's bend-corner house **b6** (street child c15, body `c15m0` x -3.81..2.17, z -2.40..1.88, y 0..3.27, roof to 5.86 m) spans the main road, leaving only a 1.13 m clear lane on the east (x 2.17..3.3). The earlier roll checker was WRONG (it used a house list saying child13's body is x -6.1..-0.2, "2.45 m clear"); the real builder replay is ground truth. Decision: **re-stage around b6, NOT re-roll** — the warung (hero lot left z=-11) is CLEAR and the street's character is good. Consequences, applied below:
- The motor NEVER rides x=1.0 through z -2.4..1.88 (on-screen or off): S3 transit, S9 reposition and the S10 ride all swing east to x=2.7 (the clear lane) before passing b6's latitude.
- S10 ends at (2.7, -5.7), north of b6; the turn NW to the warung curb (-2.6, -11) happens OFF-SCREEN during the S10->S11 dissolve (the sightline gate's path sweep interpolates camera/look linearly first->last, and a turn across b6 in one shot makes that straight line cut through b6's body).
- S11 is a push-in from the SOUTH-EAST (the north crane is impossible: b6's roof + b5's east face + the pole block every north->south ray to the side leg).
- S12 is an over-shoulder ON the side leg (the old camera sat 0.03 m from b6's east wall and Pak Udin was hidden 5/5 rays behind it).
- S1: Pak RT is voice-only, off-frame west (a shopkeeper behind the 1.08 m counter has his waist hidden from any east camera — the gate reads it as [HERO_OCCLUSION]).
- S19 is a pull-back reveal with a FIXED look on the phone (the dolly macro->MCU is dropped: the gate's linear look sweep from the screen to Pak RT's face passes through the phone's body).
- S22: look stays on Pak RT (the old end look, inside the warung behind the counter, made the gate treat it as the speaker's face and hit the counter/sachet strip).

## Shot Synchronization Matrix

| Shot | Frames | Speaker | Subject & Sightline Action | Mouths Closed All other mouths closed.| Camera / Transition / DoF |
|---|---|---|---|---|---|
| S1 | 0–38 | pak_rt | Macro HP on counter, chat "MAU UDUK NGGAK?" fills 40–80% frame height; Pak RT VOICE-ONLY (speakerphone), off-frame west — he stands inside the warung 1.65 m west of the phone, never behind the counter in frame (a shopkeeper behind the 1.08 m counter has his waist hidden from any east camera — [HERO_OCCLUSION]). | Pak RT speaks (lip-sync L1, staged off-frame so the blueprint gate sees the speaker). No other mouths in frame. All other mouths closed.| macroInsertShot target HP_DOCK_POS + 0.28 y (screen centre 1.43), offset [1.5,0.35,0.5] (camera 1.6 m EAST of the phone — the old south-east offset put the warung's NE teak column (-4.44,-9.04) 0.28 m in front of the lens), dist 1.62 m, fov 34. Dissolve 12f IN (open). DoF stop f0 (macro focus). |
| S2 (bu_siti_moto) | 38–80 | bu_siti | Bu Siti rides SOUTH toward camera on road east side (x=+1.0), z -14→-4; warung + spanduk pass in background west. | Bu Siti speaks (L2). All other mouths closed.| followTrackShot (TRUE motor pos), camera ~3 m south-east of her (offset [2.2,1.6,2.0]), y 1.6, looking north. Cut (same subject? No — new subject+location staging → dissolve 12f; S1→S2 is a subject change, dissolve). DoF stop f38. |
| S3 | 80–172 | pak_rt | Confessional at warung; Pak RT at PAK_RT_BASE facing east/camera; warung bench/counter/sign/lamp behind. | Pak RT speaks (L3). All other mouths closed.| speakerCloseShot MCU, cam (-0.6,1.55,-11) → [-3.3,1.45,-11], dist 2.7 m, fov 42. Dissolve 12f (subject change). DoF stop f80. |
| S4 | 172–261 | bu_siti | Motor stopped at bend edge (1.0, 2.5); Bu Siti seated, faces north (camera); b6's windowed south face + main leg north behind. | Bu Siti speaks (L4). All other mouths closed.| speakerCloseShot MS, cam (1.5,1.5,6.0) → (1.0,1.45,2.5), dist ~4.2 m, fov 46 — camera SOUTH of her looking north (the old north camera looked through b6's south-wall window frame, O2 [CHARACTER_VISIBILITY] + [OCCLUSION_FACE]). Dissolve 12f (location staging change). DoF stop f172. |
| S5 | 261–356 | pak_rt | Confessional + daun-wrapped nasi uduk bundle on counter (hero prop, foreground of warung). | Pak RT speaks (L5). All other mouths closed.| speakerCloseShot MCU, cam (-0.6,1.5,-13.5) → [-3.3,1.45,-11], dist 2.9 m, fov 42 (camera from the SOUTH-EAST — diversity vs S3/S8 confessionals). Dissolve 12f. DoF stop f261. |
| S6 | 356–417 | bu_siti | MCU low angle on motor; motor mirror (spion) at frame edge, foreground. | Bu Siti speaks (L6). All other mouths closed.| lowRevealShot / speakerCloseShot low, cam (1.6,1.35,4.5) → (1.0,1.45,2.5), dist ~2.5 m, fov 40 — camera SOUTH of the bike (the old north-east camera looked through the bike itself, O2 [OCCLUSION_FACE]); the ray clears the bike box top (y=1.22) by 0.18 m. Dissolve 12f. DoF stop f356. |
| S7 (pak_udin_moto) | 417–497 | pak_udin | Pak Udin enters from side leg pushing motor east (x -14→-4, z 6.3); side-leg houses + road behind. **FILMS THE BEND** (camera looks west into the side leg). | Pak Udin speaks (L7 pt1). All other mouths closed.| FIXED bend-mouth camera (2.0,1.7,9.0) — look tracks his HEAD (motor pos - 0.6 m x, y 1.48; he walks 0.6 m west/behind his motor — the old look tracked the motor itself, so the ray cut its box top, O2 [OCCLUSION_FACE]). Cross-axis (looks WEST). Dissolve 12f. DoF stop f417. |
| S8 | 497–527 | pak_udin | Confessional "Helm saya mana?" at warung (PAK_UDIN_BASE). | Pak Udin speaks (L7 pt2). All other mouths closed.| speakerCloseShot MCU, cam (-0.6,1.55,-9.8) → [-3.3,1.45,-12.4], dist 2.9 m, fov 42 (camera from the NORTH-EAST — diversity vs S3/S5 confessionals). Dissolve 12f. DoF stop f497. |
| S9 | 527–595 | pak_rt | Dutch tilt 8° confessional. | Pak RT speaks (L8). All other mouths closed.| Dutch tilt 8° via fullCam roll (dutchReactionShot helper puts the camera SOUTH; the confessional camera is EAST), cam (-1.78,1.51,-10.16) → [-3.3,1.45,-11], dist 1.74 m, fov 42 — CU PUNCH-IN (shot-contrast fix): camera moved 1.35 m closer along the same east ray vs S8's MCU (size x1.99, aim 1.05), so the S8→S9 cut is felt. Spanduk readability now rests on S3/S5/S13/S22 (this CU frames Pak RT tight). Dissolve 12f. DoF stop f527. |
| S10 (bu_siti_moto) | 595–715 | bu_siti | Rides AWAY (bodyBack) north up the EAST LANE (x=2.7) past b6 to (2.7,-5.7); stops there — the turn NW to the warung curb (-2.6,-11) is OFF-SCREEN during the S10->S11 dissolve. | Bu Siti speaks (L9). All other mouths closed.| followTrackShot (TRUE motor pos), REAR TRACK — camera directly south of her (offset [0,1.7,3.3]), dist 3.3 m, y 1.7, looking north; camera + motor stay in the same east lane (the old north-east offset put the camera east of b6's wall while the motor was west of it). Dissolve 12f. DoF stop f595. |
| S11 | 715–801 | pak_udin | **WIDE BEND** — 5–7 warga on motors from side leg + 2 down main leg; crowd converges on junction. **FILMS THE BEND** (junction + both legs near it, from the south-east). | Pak Udin speaks (L10 pt1, VO over wide — he is a distant rider, mouth not readable; use CLOSED mouth for distant riders). | parallaxRevealShot push-in from the SOUTH-EAST, cam (5.5,2.4,12.5) → (3.5,1.8,10.0), subject rider-cluster centroid (-8.0,1.3,6.2), fov 64 — FIX 2026-12-06: old cam (6.0,3.0,12.0)→(4.0,2.5,10.0) fov 55 at subject (-4.0,1.2,4.0) held only 2 riders (cluster spans ~50 deg, portrait half-FOV ~16 deg); new frame fits 7/7 side-leg riders head-to-wheel, camera near rider eye level, horizon raised. The ray stays at z>=10 (south of b6's south face z=3.14). The north crane is IMPOSSIBLE (b6's roof + b5's east face + the pole block every north->south ray, O2 f940/f967/f995). [BEND_UNFILMED]/[NO_CROSS_AXIS] are covered by S12 (side-leg over-shoulder, west->east). Dissolve 12f. DoF stop f715 (focus moved to cluster centroid). **Deviation:** spanduk NOT readable from this camera (east-facing sign, edge-on) — spanduk readability is covered in S3/S5/S9/S13/S22 instead. |
| S12 | 801–911 | pak_udin | Over-shoulder crowd ON THE SIDE LEG: foreground villager's shoulder at frame edge; the arriving riders (seated on their bikes) ahead. **FILMS THE BEND + CROSS-AXIS** (camera on the side leg, looks west->east). | Pak Udin speaks (L10 pt2) — he is the over-shoulder anchor? NO: the anchor is a crowd villager (CLOSED mouth); Pak Udin speaks from mid-ground (lip-sync L10 pt2, framed MS) — he dismounted off-screen between S11 and S12, his bike parked at (-8,6.5). | Over-shoulder via fullCam at (-11,2.3,9.0) → (-4,1.2,6.0) — distBack ~3.6 m, height 2.3 m (moved 1 m east so the beat-6 speaker distance is 5.29 m, under the 5.8 m [SPEAKER_FRAMING] cap); the overShoulderShot helper puts the camera south-east of the anchor instead. Anchor villager (-7.5,0,8.0) at the side leg's south edge; Pak Udin mid-ground (-6.8,0,6.8) — FIX 2026-12-06: old (-6,0,7.5) sat 0.7 deg off the anchor-camera axis (anchor head ~0.58 m wide needs 8.4 deg separation), so his mouth+chin were covered by the anchor head in every still; new pos gives 11.4 deg separation (2.7 deg margin), whole face clear. The old camera (2.2,2.3,-2) sat 0.03 m from b6's east wall and Pak Udin (-3.3,-3) was hidden 5/5 rays behind it (O2). Dissolve 12f (subject change). DoF stop f801. |
| S13 | 911–1056 | pak_rt | Rack focus crowd→face: Pak RT at PAK_RT_BASE, camera NORTH of him looking SOUTH; parked motors + crowd blurred behind (south), focus pulls to his face. | Pak RT speaks (L11, [sighs]). Crowd behind: CLOSED mouths. | rackFocusDof crowd→face (fromTarget motor row (-2.6,1.2,-2), 8.5 m south — the crowd behind him in THIS shot is the parked row), cam (-0.6,1.6,-14.5) → [-3.3,1.45,-11], dist 3.7 m, fov 42. Cross-axis (looks SOUTH). Dissolve 12f (scene street_bend→warung_front). DoF rack f911→f961. |
| S14 | 1056–1088 | pak_udin | **Cutaway Lab Suara block 1** — 3 word cards UDUK/DUDUK/WUDHU on table; sound-wave rings travel from telephone horn to cards; DUDUK lights up (wrong). Label "MONDEGREEN". | Pak Udin VO (L12 pt1) — NO visible speaker in the cutaway; all mouths N/A (rig only). All other mouths closed.| Cutaway slice, cam (-3.55,1.7,144.6) → (-0.95,1.4,140) (cards block centre), fov 48, radius ~5. Dissolve 12f (scene change). DoF stop f1056. |
| S15 | 1088–1190 | pak_udin | Two-shot at warung: Pak Udin [-3.3,-12.4] → Bu Siti [-3.3,-9.6], both facing east/camera. | Pak Udin speaks (L12 pt2). Bu Siti CLOSED mouth (listening). | Two-shot via fullCam, cam (2.8,1.55,-11) → (-3.3,1.45,-11), dist 6.1 m, fov 44 — Pak Udin (-3.3,-11.8) + Bu Siti (-3.3,-10.2) stepped toward each other (1.6 m apart, off-screen during S14); the blueprint's 3.1 m cannot hold a 2.8 m pair in 9:16 (needs ~8.6 m). Dissolve 12f (scene change). DoF stop f1088. |
| S16 | 1190–1273 | pak_udin | **Cutaway block 2** — wave ribbon with ONE gap; 2D hand places tile "U" into the gap. Label "OTAK MENAMBAL SUARA HILANG". | Pak Udin VO (L13 pt1) — rig only. All other mouths closed.| Cutaway slice, cam (-2.3,1.6,144.2) → (0.3,1.3,140) (ribbon block centre), fov 48. Dissolve 12f. DoF stop f1190. |
| S17 | 1273–1387 | pak_udin | MCU Bu Siti realization; Pak Udin's shoulder foreground at frame edge. | Pak Udin speaks (L13 pt2) — he is the foreground shoulder (back 3/4, mouth not visible); Bu Siti CLOSED mouth (listening, realization expr). | speakerCloseShot MCU, cam (-0.8,1.55,-9.6) → [-3.3,1.45,-9.6], dist 2.5 m, fov 42; Pak Udin staged at [-2.2,0,-10.5] (foreground shoulder). Dissolve 12f. DoF stop f1273. |
| S18 | 1387–1475 | pak_udin | **Cutaway block 3** — bar graph "YANG DIUCAPKAN: UDUK" (short) vs "YANG DIDENGAR: DUDUK" (2× taller); caption "Warren 1970 · Science 167:392–393"; bars change height. | Pak Udin VO (L13 pt3) — rig only. All other mouths closed.| Cutaway slice, cam (-2.2,1.6,145.2) → (0.9,1.25,140), fov 48 — pulled back + look shifted left so the rig centre (0,1.6,140) stays inside the 9:16 frustum ([SCRIPT_VISUAL_MATCH] fix); the bars (x 0.9..1.7) are still in frame. Dissolve 12f. DoF stop f1387. |
| S19 | 1475–1539 | pak_rt | **Teras RT, "Besoknya", timeJump: true.** Macro HP on terrace table ("BU SITI / U-D-U-K!"), pull-back reveal: camera pulls back north + fov widens, Pak RT revealed at the frame edge with the whole terrace (table + east pot + windows + wall + eave + lamp) behind the phone; S20 is his medium shot on the terrace. | Pak RT speaks (L14 pt1). All other mouths closed.| Pull-back reveal, FIXED look on the phone's screen surface (0.9,1.05,79.55), cam lerp (1.5,1.2,78.6)→(0,1.55,75.5), fov 34→54. The dolly macro→MCU is dropped: the sightline gate's linear look sweep from the screen to Pak RT's face passes through the phone's body (O2 S19 path u=0.22). Dissolve 12f (location change). DoF stops f1475 (phone) + f1505 (face). |
| S20 | 1539–1668 | pak_rt | Spelling "U, D, U, K!" at terrace; MEDIUM shot on the terrace (wall + door edge + window + eave + chair + table + both pots behind him). | Pak RT speaks (L14 pt2). All other mouths closed.| Medium shot, cam (0,1.55,76.3) → (0,1.45,80.5), dist 4.2 m, fov 40 (framing width 3.06 m at Pak RT, ~50% frame height; size x1.39 vs S19 end width 4.26 m, so the cut is felt) — the old telephoto CU (fov 24) framed only his face against a flat bare wall. Kick at f1539. Cut (same subject, size change + camera movement in incoming shot — Rule B cut allowed). DoF stop f1539 (scene same, no G10 need — but a stop is harmless; keep f1539). |
| S21 | 1668–1766 | bu_siti | CrashZoom on Bu Siti laughing at warung (BU_SITI_BASE). | Bu Siti speaks/laughs (L15, [laughs]) — lip-sync + laugh expr. All other mouths closed.| crashZoomShot toFov 36 (≥34), cam (-0.5,1.55,-9.6) → [-3.3,1.45,-9.6], dist 2.8 m, fov 50→36. Dissolve 12f (location change teras→street). DoF stop f1668. |
| S22 | 1766–1938 | pak_rt | Deadpan + CTA; pull-back dolly MCU→wide: whole warung + street + warga eating uduk + parked motors. Last frame = whole warung, NO fade. | Pak RT speaks (L16). Warga eating: CLOSED mouths (never grin/laugh for non-speakers). | Pull-back, cam lerp (-0.6,1.55,-11)→(6.0,2.8,-4), look FIXED on Pak RT (-3.3,1.45,-9.6) — he stays centred, the warung + bend are revealed behind him. The old end look (-5.7,-11, inside the warung behind the counter) made the gate treat it as the speaker's face and hit the counter/sachet strip (O2 S22 f2044/f2011). Dissolve 12f IN (location staging change). DoF stops f1766 (face) + f1836 (wide). |

## Transitions (Rule B)

- Location/subject change = cross dissolve 12f (all S-changes above).
- Same subject + size/angle change = cut ONLY with camera movement in the
  incoming shot (S20 only).
- Same-location dissolve ≤ 8f does not apply here (all dissolves are 12f
  location/subject changes).

## DoF (L121 / G10)

- A `DofStop` sits within `[shot.a − 5 .. shot.a + 18]` on EVERY scene change:
  S2 (street_bend), S4, S7, S11, S12, S13 (warung_front), S14 (cutaway_lab),
  S15 (warung_front), S16 (cutaway_lab), S18 (cutaway_lab), S19 (teras_rt),
  S21 (street_bend), S22 (warung_front) — plus mid-shot rack stops S13/S19/S22.
- Targets: MCU/MS 0.35–0.65, macro 0.35–0.50, wide 0.55–0.70.

## Edu rig "Lab Suara" (`src/core/labSuaraCutaway.ts`, NEW — not Diderot)

- One rig, three stations on a long wooden warung table, warm dark room,
  blue-night gradient backdrop panel + warm hanging lamp (backdrop REQUIRED).
- S14 station A (x≈-1.2): old telephone horn + 3 word cards UDUK/DUDUK/WUDHU;
  wave rings travel horn→cards (curve travel); DUDUK card lights up.
  Label "MONDEGREEN" (≥0.5 m, fontSize ≥40).
- S16 station B (x≈0): wave ribbon with ONE gap; 2D hand places tile "U"
  into the gap (tile slides in on a cycle; mechanism MOVES).
  Label "OTAK MENAMBAL SUARA HILANG".
- S18 station C (x≈+1.3): two bars "YANG DIUCAPKAN: UDUK" vs
  "YANG DIDENGAR: DUDUK" (2× taller); bars change height on a cycle;
  caption card "Warren 1970 · Science 167:392–393".
- All rig labels ≥0.5 m wide, fontSize ≥40; no belt (no flip risk); no brain.
  `qa_edu_cutaway` must pass (backdrop + labels + mechanism).

## Pacing note (honest, REAL voice)

- 154 words / 64.59 s = **2.39 w/s** (real ElevenLabs take-1 audio).
  Target ≥2.95 not met; [ACTING_WPS] floor is 2.3 — the real voice sits
  0.09 above it. Inter-line gaps already trimmed by the TTS worker
  (max 0.3 s except declared pause_before L11 0.3 / L12 0.3 / L16 0.5).
  Voice was NEVER sped up. Retime 2026-12-06: TOTAL 2045f → 1938f,
  mean shot 3.10 s → 2.94 s (channel band 2.5–3.0 s). Longest shot S22
  5.7 s (< 6.5 s [CHECK SHOTS] cap); shortest S8 1.0 s / S14 1.1 s are
  real spoken phrases, not padding.
