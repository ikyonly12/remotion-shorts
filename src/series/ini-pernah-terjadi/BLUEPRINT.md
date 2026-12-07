# BLUEPRINT — ini-pernah-terjadi (L118 Shot Synchronization Matrix)

**RETIMED 2026-12-07 — frames below follow the REAL ElevenLabs
`voice/words.json` (22 shots, 1926f = 64.2 s @30fps, 150 words, 2.36 w/s).
Shot starts are round(word.s * 30); each shot starts on the first word of
its phrase and ends on the next shot's first word. Split lines cut at the
phrase boundary: L2 "Rute" (S2/S3) + "kucing" (S3/S4), L6 "Yang" (S8/S9),
L9 "Ramal" (S12 — merged into one shot, see note), L11 "Dan" (S14/S15/S16),
L12 "Yang pasti" (S17/S18), L13 "Bilang" (S19/S20), L14 "Itu" (S21/S22).
Longest shot S16 = 170f (5.7 s, under the 6.5 s [CHECK SHOTS] cap); shortest
S4 = 29f (1.0 s, real voice timing); mean 87.5f (2.9 s).**

- Slug: `ini-pernah-terjadi` (NO episode numbering anywhere).
- Format: `cold_open_rewind`, narrator_vo, look `fresh_green_daylight`.
- Time: **pagi — `timeOfDay: "morning"`, weather `clear`, tone `warm`**
  (fresh green daylight; the cold open S1 is late morning `midday`, the
  rewind S2–S14 is early morning — a BACKWARD step, marked `timeJump: true`
  on S2 and said in the narration "Tiga jam sebelumnya"). Mood recipe:
  `morning_clear` (`synthesizeMoodRecipe`).
- Site: SitePlan v2, tag `ini-pernah-terjadi` — typology
  `perumahan_klaster_tua`, L=48 m, alley 4.8 m, layout **straight**,
  edges houses|houses, hero lot **RIGHT z=-9.5** (lot x 2.4..8.6,
  z -12.6..-6.4), staging **north**, vista house (-8, 0, -29), light pair
  warm "lampu teras kuning" / cool "langit senja ungu" (label overridden
  by the brief: PAGI — the cool source is built as bright morning sky
  glow, NOT dusk purple, NOT moonlight).
- Signatures (SitePlan, all filmed): `pos_satpam_kecil` (guard post at
  the gate, [4.0, 0, -20]), `tiang_bendera_klaster` (flag pole,
  [3.5, 0, -18]), `portal_satpam_portal` (cluster gate over the road,
  [0, 0, -20], posts at x=±2.6 clear of the carriageway).
- Cross-axis: S9 is east→west (trip at the curb, camera on the lot);
  S21 is north→south (besok pagi, camera at the gate looking south down
  the street) — `[NO_CROSS_AXIS]` satisfied twice. Shot 1 (frozen MCU at
  the warung door, hand on the frame) is not copied from any previous
  episode's shot 1.

## Bases (breakdown.ts — G9 macro clearance)

- `PAK_RT_BASE = [2.0, 0, -9.5]` (door spot, road east edge in front of the warung door).
- `PAK_RT_STOP = [1.5, 0, -9.5]` (where the morning walk ends; the door is 1.6 m east).
- `BU_SITI_BASE = [1.0, 0, -8.0]` (standing at the warung, 1.0 m lateral from Pak RT — never on his camera axis).
- `PAK_UDIN_BASE = [2.0, 0, -11.0]` (standing at the warung, 1.5 m south of Pak RT).
- `WARUNG_POS = [5.5, 0, -9.5]` — warung kopi on the hero lot, front faces WEST.
- `MOTOR_SITI_HOME = [1.0, 0, -4]` — Bu Siti's parked motor (east side, kickstand down).
- `AYAM_POS = [4.5, 0, -7.0]` — chicken on the lot; `KANDANG_POS = [6.5, 0, -6.8]` (coop).
- `KUCING_POS = [-1.5, 0, -14]` — the same cat, west road edge; `LUBANG_POS = [0.5, 0, -16]` (pothole).
- `GERBANG_POS = [0, 0, -20]` — cluster gate (portal) at the north end.

## Walk / ride / chicken paths (world.ts `pakRTWalkPosAt` / `buSitiMotorPosAt` / `ayamPosAt`)

- Pak RT walks SOUTH on the road east side (x=1.0→1.5), z -20 → -9.5, during S2–S4 (f101–f342, 10.5 m at ~1.3 m/s), then STOPS at the door (S5). He does not walk again until the S21/S22 "besok pagi" re-staging (same spot, next morning).
- Bu Siti rides SOUTH on the road east side (x=1.0), z -14 → -6, during S8 only (f661–f699, 8 m at ~6 m/s); before that she approaches from the north off-screen; after that she parks at MOTOR_SITI_HOME off-screen during S9 and stands at BU_SITI_BASE from S21.
- The chicken waddles EAST on the lot, [4.5, -7.0] → [5.6, -6.8] (to the coop door, 0.34 m west of the doorway), during S11 (f868–f1005, 1.1 m at ~0.24 m/s — "pelan-pelan"). [FIX Fase 2: dulu → [6.5, -6.8] (inside the coop) — look/edge rays masuk kotak kandang, occlusion gagal.]

## Shot Synchronization Matrix

| Shot | Frames | Speaker | Subject & Sightline Action | Mouths Closed Rule | Camera / Transition / DoF |
|---|---|---|---|---|---|
| S1 | 0–101 | pak_rt — "Ini... pernah terjadi." | Pak RT FROZEN at the warung door, hand on the door frame, staring east at the door; warung + spanduk behind him. Cold open, no narrator. | Pak RT speaks (L1). No other mouths in frame. All other mouths closed (dash). | MCU from due west on the sign centreline, cam (-2.0,1.55,-9.5) → (2.0,1.45,-9.5), dist 4.0 m, fov 44. [FIX Fase 2: dulu dari barat-daya (-1.2,1.55,-8.2) — spanduk 57% in frame, terpotong mid-word ([BOARD_CLIPPED]); kini spanduk utuh di belakangnya. Lampu jalan geser 0.5 m utara.] Dissolve 12f IN (open). DoF stop f0 on Pak RT face. |
| S2 | 101–188 | narrator — "Tiga jam sebelumnya, Pak RT cuma mau beli kopi." | REWIND: wide street morning, Pak RT walks south from the cluster gate toward camera; portal + pos satpam + flag pole in frame. TimeJump BACKWARD (late morning → early morning), said in the narration. | Narrator is voice-only. Pak RT's mouth closed (dash) while walking. | Wide from the south, cam (0,1.8,2.0) → (0,1.2,-14), fov 50. Dissolve 12f (time jump). DoF stop f101 on Pak RT. |
| S3 | 188–313 | narrator — "Rute yang sama, persis tiap pagi: gerbang yang sama, lubang yang sama," | Follow-track: Pak RT walks south past the gate (z -16.2 → -10.7), same pothole + same cat pass in the background. | Narrator is voice-only. Pak RT's mouth closed (dash). | followTrackShot (TRUE walk pos), offset (2.0,1.6,1.5), fov 44. Dissolve 8f (same subject). DoF stop f188 on Pak RT. |
| S4 | 313–342 | narrator — "kucing yang sama." | Low close on THE CAT at (-1.5,0,-14), sitting on the west road edge; Pak RT's legs pass in the background. | Narrator is voice-only. No speaking mouths in frame; cat has no mouth. All mouths closed (dash). | Low cam (0.5,1.0,-11.5) → (-1.5,0.5,-14), fov 44. Dissolve 12f (subject change → cat). DoF stop f313 on the cat. |
| S5 | 342–443 | pak_rt — "Tunggu. Ini... sudah pernah terjadi, kan?" | Pak RT STOPS mid-step at (1.5,0,-9.5), turns his head, looks around; the warung door is 1.6 m east of him. | Pak RT speaks (L3). No other mouths in frame. All other mouths closed (dash). | MCU from the south-east, cam (3.5,1.55,-6.5) → (1.5,1.45,-9.5), dist 3.6 m, fov 42. Dissolve 12f (subject change). DoF stop f342 on Pak RT face. |
| S6 | 443–595 | narrator — "Pak RT merasa dia bisa melihat masa depan. Dia coba meramal." | Tight CU: Pak RT's face LIGHTS UP (realization → grin); he raises one finger. | Narrator is voice-only. Pak RT's mouth closed (dash) until the finger raise; he does not speak. | Tight CU from the south, cam (0,1.45,-7.5) → (1.5,1.45,-9.5), dist 2.5 m, fov 36 (size ×1.7 vs S5, angle ~70°). Dissolve 8f (same subject). DoF stop f443 on Pak RT face. |
| S7 | 595–661 | pak_rt — "Bu Siti bakal jatuh dari motor!" | Pak RT POINTS north up the road (Bu Siti off-frame north, riding toward him); confident grin. | Pak RT speaks (L5). Bu Siti is off-frame; her mouth closed (dash). | MCU from the south, cam (2.0,1.5,-5.0) → (1.5,1.45,-9.5), dist 4.5 m, fov 44. Dissolve 8f (same subject). DoF stop f595 on Pak RT face. |
| S8 | 661–699 | narrator — "Bu Siti tidak jatuh." | Bu Siti rides SOUTH past the warung, steady, seated (ride_moto, headHeight 1.1); warung + spanduk pass in the background west. | Narrator is voice-only. Bu Siti's mouth closed (dash) while riding. | followTrackShot (TRUE motor pos), offset (2.2,1.6,2.0), fov 44. Dissolve 12f (subject change → Bu Siti). DoF stop f661 on Bu Siti. |
| S9 | 699–802 | narrator — "Yang jatuh... Pak RT sendiri, kesandung trotoar depan warung." | Pak RT TRIPS over the curb at (2.0,0,-9.5): stumble, arms windmill, lands seated on the road edge. CROSS-AXIS (east→west). | Narrator is voice-only. Pak RT's mouth closed (dash) during the fall (a yelp is not dialogue; no lip-sync). | Camera on the lot north edge, cam (5.0,1.4,-5.5) → (1.8,0.9,-9.5), fov 46. Dissolve 12f (subject change). DoF stop f699 on Pak RT. |
| S10 | 802–868 | pak_rt — "Ayam itu bakal lepas dari kandang!" | Pak RT (recovered, standing) POINTS south-east at the chicken on the lot (4.5,0,-7.0); same pede grin as S7. | Pak RT speaks (L7). No other mouths in frame. All other mouths closed (dash). | MCU from the south-west, cam (0.5,1.55,-6.0) → (2.0,1.45,-9.5), dist 3.8 m, fov 42. [FIX Fase 2: dulu (-0.5,1.55,-6.0) — spanduk 9% in frame ([BOARD_CLIPPED] f805).] Dissolve 8f (same subject). DoF stop f802 on Pak RT face. |
| S11 | 868–1005 | narrator — "Ayamnya tidak lepas. Ayamnya masuk kandang sendiri, pelan-pelan, kayak pulang kerja." | Low close: the CHICKEN waddles east across the lot to the coop door (5.6,0,-6.8), slow and deliberate; warung terrace behind. | Narrator is voice-only. No speaking mouths in frame. All mouths closed (dash). | Low profile track from the WEST, cam (m.x-2.4,0.9,m.z) → look (m.x+0.15,0.35,m.z), fov 44. [FIX Fase 2: dulu track dari selatan + look 1.0 m di timur ayam — ayam OUT of frame (pv_936/pv_950) + batang pohon di sightline f868 + ayam jalan KE DALAM kandang bikin look/edge rays masuk kotak kandang (occlusion f936/f970/f1004). Ayam kini berhenti di pintu kandang (5.6,-6.8).] Dissolve 12f (subject change → chicken). DoF stop f868 on the chicken. |
| S12 | 1005–1111 | pak_udin — "Pak RT dukun! Ramal saya, Pak! Saya bakal kaya nggak?" | Pak Udin pushes through the gathering crowd to Pak RT, excited, hands up; 4–6 villagers gather on the road east side. | Pak Udin speaks (L9). Pak RT + crowd mouths closed (dash). | MCU from the lot, cam (4.2,1.55,-8.0) → (2.0,1.45,-11.0), dist 3.7 m, fov 42. Dissolve 12f (subject change). DoF stop f1005 on Pak Udin face. |
| S13 | 1111–1182 | pak_rt — "Hujan bakal turun jam sepuluh!" | Pak RT declares at the SKY, both arms up, in front of the crowd; low angle, bright clear sky behind him. | Pak RT speaks (L10). Crowd mouths closed (dash). | Low angle, cam (2.0,1.1,-6.5) → (2.0,1.6,-9.5), dist 3.0 m, fov 44. Dissolve 12f (subject change). DoF stop f1111 on Pak RT face. |
| S14 | 1182–1224 | narrator — "Tidak ada hujan." | Wide: the crowd looks UP at a bright clear sky; no cloud, no rain; Pak RT lowers his arms. | Narrator is voice-only. All mouths closed (dash). | Wide, cam (0,1.7,-4.0) → (1.0,2.0,-10), fov 50. Dissolve 12f (subject change → crowd+sky). DoF stop f1182 on the crowd. |
| S15 | 1224–1274 | narrator — "Dan tidak ada ramalan." | CUTAWAY OVERLAY 1: the "Alarm Familiaritas" diorama — wall bell + two lamps (FAMILIAR dark, INGATAN dark); the bell starts to swing. | Narrator is voice-only. No mouths in the diorama. All mouths closed (dash). | parallaxRevealShot, subject (0,1.35,140), (-3.6,1.7,145.4)→(-3.1,1.65,144.6), fov 52 [FIX Fase 2: dulu (-3.0,1.7,144.6)→(-2.5,1.65,143.8) fov 48 — cut S15→S16 tidak terasa; S15 kini wide establishing 5.56 m]. Dissolve 12f (scene change → cutaway). DoF stop f1224 on the rig. |
| S16 | 1274–1444 | narrator — "Yang ada cuma deja vu: alarm familiaritas otak menyala, tanpa ingatan yang bisa ditunjuk." | CUTAWAY OVERLAY 2: the bell RINGS (swinging), the FAMILIAR lamp lights green, the drawer slides open EMPTY; label "ALARM FAMILIARITAS" in frame. | Narrator is voice-only. No mouths in the diorama. All mouths closed (dash). | parallaxRevealShot, subject (0,1.0,140), (-1.5,1.5,143.4)→(-1.2,1.45,143.0), fov 48 [FIX Fase 2: dulu subject (0.3,1.3,140), (-2.3,1.6,144.2)→(-1.9,1.55,143.6) — sama ukuran dengan S15; kini medium 3.75 m pada lamps + drawer, bell keluar frame kiri (sudah mapan di S15, kembali di S18)]. Dissolve 8f (same scene). DoF stop f1274 on the rig. |
| S17 | 1444–1531 | narrator — "Ilmuwan masih memperdebatkan mekanismenya." | CUTAWAY OVERLAY 3: close on the open EMPTY drawer; label "INGATAN: KOSONG" in frame; the bell is still. | Narrator is voice-only. No mouths in the diorama. All mouths closed (dash). | parallaxRevealShot, subject (0.9,1.25,140), (-2.2,1.6,145.2)→(-1.8,1.55,144.4), fov 48. Dissolve 8f (same scene). DoF stop f1444 on the rig. |
| S18 | 1531–1668 | narrator — "Yang pasti, ini bukan ramalan, dan bukan ingatan kehidupan lalu." | CUTAWAY OVERLAY 4: wider slice — bell + both lamps + empty drawer together; caption "Mekanisme masih diperdebatkan" in frame. | Narrator is voice-only. No mouths in the diorama. All mouths closed (dash). | parallaxRevealShot, subject (-0.5,1.4,140), (-3.8,1.7,146.5)→(-3.3,1.65,145.8), fov 56 [FIX Fase 2: dulu (-3.2,1.7,144.8)→(-2.7,1.65,144.0) fov 48 — cut S17→S18 tidak terasa; S18 kini widest slice 7.30 m]. Dissolve 8f (same scene). DoF stop f1531 on the rig. |
| S19 | 1668–1777 | pak_rt — "Besok pagi, saya bakal berdiri di pintu warung ini lagi." | Back to the street, LATE MORNING (same time as S1): Pak RT at the door again, calm and certain; the crowd has gone. | Pak RT speaks (L13). No other mouths in frame. All other mouths closed (dash). | MCU from the lot, cam (4.0,1.55,-5.8) → (2.0,1.45,-9.5), dist 4.3 m, fov 44. Dissolve 12f (scene change → street). DoF stop f1668 on Pak RT face. |
| S20 | 1777–1845 | pak_rt — "[beat 0.4] Bilang kalimat yang sama." | Tight CU: Pak RT after the beat, small certain smile; the door frame fills the background. | Pak RT speaks (L13b). No other mouths in frame. All other mouths closed (dash). | Tight CU, cam (3.0,1.5,-7.5) → (2.0,1.45,-9.5), dist 2.9 m, fov 38 (size ×1.5 vs S19) + driftCam push. CUT (same subject, size change + camera movement). DoF stop f1777 on Pak RT face. |
| S21 | 1845–1894 | bu_siti — "Itu bukan ramalan, Pak." | BESOK PAGI (timeJump, said in L13 "Besok pagi"): SAME door, SAME freeze as S1 — Pak RT frozen at the door; Bu Siti foreground-left laughing, 1.0 m lateral from him (never on his axis). CROSS-AXIS (north→south). | Bu Siti speaks (L14a). Pak RT's mouth closed (dash) — he is frozen. | Wide from the gate, cam (1.0,1.8,-18) → (1.5,1.3,-9.0), fov 46. Dissolve 12f (time jump + subject change). DoF stop f1845 on Bu Siti. |
| S22 | 1894–1926 | bu_siti — "Itu rutinitas." | Two-shot pull-back: Bu Siti + frozen Pak RT, the whole warung + street + the SAME CAT crossing the road in the background (visual rhyme of the routine). Last frame = the street, NO fade. | Bu Siti speaks (L14b). Pak RT's mouth closed (dash) — still frozen. | Wide pull-back down the WEST side of the road, cam (2.5,1.7,-5.0) → (1.5,2.1,-3.0) → look (1.2,1.35,-8.5), fov 50→55. [FIX Fase 2: dulu pull-back ke tenggara (4.0,1.7,-5.0)→(5.0,2.1,-3.5) — ujungnya 0.04 m di selatan kanopi pohon halaman, muka kanopi menutup frame, occlusion f1925 gagal (kedua hero hidden).] Dissolve 8f (same subject). DoF stop f1894 on Bu Siti. |
