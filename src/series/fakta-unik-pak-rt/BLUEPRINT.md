# BLUEPRINT — fakta-unik-pak-rt (L118 Shot Synchronization Matrix)

**RETIMED 2026-12-08 — frames below follow the REAL ElevenLabs
`voice/words.json` (22 shots, 2007f = 66.89 s @30fps, 165 aligner words
(164 per script — "Satu-satu" counts as 2 tokens), 2.47 w/s).
Shot starts are round(word.s * 30); each shot starts on the first word of
its phrase and ends on the next shot's first word. Split lines cut at the
phrase boundary: L1 "Semuanya" (S1/S2), L2 "Satu-satu" (S3/S4), L3
"lemak" (S5/S6), L4 "Yang" (S7/S8), L5 "belum" (S9/S10), L7 "semalaman"
(S12/S13), L8 "Bangun" (S14/S15), L9 "Karena" (S16/S17), L10 "Hasher"
(S18/S19), L11 "Eh" (S19/S20), L12 "Cek" (S21/S22).
Longest shot S18 = 158f (5.3 s, under the 6.5 s [CHECK SHOTS] cap);
shortest S4 = 56f (1.9 s, real voice timing); mean 91.2f (3.04 s).**

- Slug: `fakta-unik-pak-rt` (NO episode numbering anywhere).
- Format: `live_experiment`, narrator_vo, look `sodium_vapor_night`.
- Time: **night — `timeOfDay: "night"`, weather `clear`, tone `warm`**
  (sodium-vapor night at the pos ronda; S15–S22 are the morning after,
  `timeOfDay: "morning"` — a FORWARD step, marked `timeJump: true` on
  S15 and said in the narration "Bangun pagi"). Mood recipe:
  `night_clear_warm` (`synthesizeMoodRecipe`) for S1–S14,
  `morning_clear` for S15/S20–S22.
- Site: SitePlan v2, tag `fakta-unik-pak-rt` — typology
  `perumahan_klaster_tua`, L=44 m, alley 4.8 m, layout **t_junction**,
  edges houses|houses, hero lot **RIGHT z=-9** (lot x 2.4..8.6,
  z -12.1..-5.9), staging **south**, vista house (-6, 0, -27), light pair
  warm "lampu jalan oranye" / cool "cahaya bulan di aspal" (the cool
  source is built as a visible moon disc + cool spill on the asphalt,
  NOT a second warm lamp).
- Signatures (SitePlan, all filmed): `papan_iuran_warga` (board on the
  ronda post's west face, part of the post builder), `portal_satpam_portal`
  (cluster gate over the road, [0, 0, -20], posts at x=±2.6 clear of the
  carriageway), `pos_satpam_kecil` (the ronda post itself, [5.0, 0, -9.0]).
- Cross-axis: S11 is north→south (rice close, camera north of the rice
  looking south); S15 is north→south (morning wide, camera at the gate
  looking south down the street) — `[NO_CROSS_AXIS]` satisfied twice.
  Shot 1 (night MCU at the pos ronda, phone raised high) is not copied
  from any previous episode's shot 1.

## Bases (breakdown.ts — G9 macro clearance)

- `PAK_RT_BASE = [2.0, 0, -9.0]` (road east edge, in front of the pos ronda).
- `PAK_DARTO_BASE = [3.6, 0, -10.5]` (1.6 m east + 1.5 m south of Pak RT — diagonal pair, never on his camera axis; fixed in pre-viz 2026-12-08 from [2.0, -10.5]).
- `PAK_RT_JALAN = [1.0, 0, -5.0]` (street spot for trial 2, holds the plate of rice).
- `PAK_RT_SLEEP = [3.2, 0, -10.5]` (lying on the ronda bench, trial 3).
- `NASI_POS = [0.5, 0, -5.0]` (rice on the asphalt).
- `POS_RONDA_POS = [5.0, 0, -9.0]` — small ronda/guard post on the hero lot, front faces WEST.
- `MEJA_RONDA_POS = [3.3, 0, -7.7]` — ronda table with the glass of iced tea.
- `BANGKU_RONDA_POS = [3.2, 0, -10.5]` — ronda bench (sleep spot).
- `KIPAS_POS = [4.2, 0, -11.5]` — standing fan east of the bench, facing Pak RT.
- `PAPAN_UJI_POS = [3.3, 0, -6.2]` — scoreboard chalkboard, lot south edge, faces WEST (moved east from [2.9, -6.2] in pre-viz 2026-12-08: its leg split the S4 two-shot).
- `GERBANG_POS = [0, 0, -20]` — cluster gate (portal) at the north end.
- `LAMPU_JALAN_POS = [-2.8, 0, -6.0]` — orange street lamp, west road edge.

## Movement

- Pak RT walks from the post [2.0, -9.0] to the street spot [1.0, -5.0]
  OFF-SCREEN during the S9 cutaway (hampir-menang/ini-pernah-terjadi
  precedent: repositioning happens off-screen between shots, never as a
  visible teleport mid-shot). He does not walk again until the S20/S22
  morning re-staging (same spot, next morning).
- The rice falls at NASI_POS during S11 (f805–f875) and stays there;
  the ants queue up beside it (a static cluster, not a trajectory).
- The fan blades spin during S13–S14 (trial 3, night) and stop by S15
  (morning).

## Shot Synchronization Matrix

| Shot | Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target |
| --- | --- | --- | --- | --- | --- |
| S1 | 0–87 | pak_rt — "Warga! Saya nemu tiga fakta unik di HP!" | Pak RT at the pos ronda, phone raised high, orange lamp on his face; ronda post whole behind him. Hook, no narrator. | Pak RT speaks (L1). Pak Darto off-frame. All other mouths closed (dash). | MCU from south-west on the road, cam (-0.2,1.55,-6.8) → (1.75,1.45,-9.0), dist 3.4 m, fov 44 (look 0.25 m west of Pak RT — keeps the iuran board's north edge out of the right frame edge; preflight 3 [BOARD_CLIPPED]). Dissolve 12f IN (open). DoF stop f0 on Pak RT face. |
| S2 | 87–180 | pak_rt — "Semuanya... katanya sih, bener!" | Tight CU, Pak RT grins, phone still up; same subject, closer. | Pak RT speaks (L1). Pak Darto off-frame. All other mouths closed (dash). | CU from due south, cam (2.0,1.5,-6.6) → (2.0,1.45,-9.0), fov 38. CUT from S1 (same subject, size x1.5 + push). DoF stop f87 on Pak RT face. |
| S3 | 180–295 | narrator — "Malam ini di pos ronda, Pak RT mau membuktikan tiga fakta itu." | Wide pos ronda night: post + bench + table + portal + orange lamp + ronda crowd at the lot edge; Pak RT + Pak Darto on the road east edge. | Narrator is voice-only. Pak RT + Pak Darto mouths closed (dash) while listening. | Wide from the south, cam (0,1.8,2.0) → (2.5,1.2,-9.0), fov 50. Dissolve 12f. DoF stop f180 on Pak RT. |
| S4 | 295–351 | narrator — "Satu-satu, di depan warga." | Two-shot: Pak RT + Pak Darto side by side, diagonal pair (1.6 m east, 1.5 m south); both whole. | Narrator is voice-only. Both mouths closed (dash). | Two-shot from the south, twoShotDialogue fov 50, cam ≈ (2.8,1.24,-3.36) → (2.8,1.18,-9.75). Dissolve 8f. DoF stop f295 on Pak RT. |
| S5 | 351–428 | pak_rt — "Fakta satu! Minum air es habis makan," | Pak RT points at the glass of iced tea on the ronda table; MCU from the south-east (table just below frame; the pointing gesture indicates it). | Pak RT speaks (L3). Pak Darto mouth closed (dash). | MCU from south-east, cam (4.0,1.55,-7.0) → (2.0,1.45,-9.0), fov 42 (was (3.5,1.55,-6.5) — 0.34 m from the papan uji board, sightline crossed the board; preflight 2). Dissolve 12f. DoF stop f351 on Pak RT. |
| S6 | 428–502 | pak_rt — "lemak di perut langsung membeku!" | Tight CU, both arms up; different ray from S5 (south). | Pak RT speaks (L3). Pak Darto off-frame. All other mouths closed (dash). | CU from the south, cam (0,1.45,-7.0) → (2.0,1.45,-9.0), fov 36. Dissolve 8f. DoF stop f428 on Pak RT. |
| S7 | 502–569 | narrator — "Pak Darto coba. Lemaknya tidak beku." | Close: Pak Darto lifts the glass and drinks the iced tea; ronda post behind him. | Narrator is voice-only. Pak Darto's mouth busy drinking (not speaking — dash). Pak RT off-frame. | Close from the west, cam (0.5,1.5,-8.5) → (2.0,1.4,-10.5), fov 42. Dissolve 12f. DoF stop f502 on Pak Darto. |
| S8 | 569–626 | narrator — "Yang beku cuma giginya, ngilu sampai ke ubun-ubun." | CU: Pak Darto clutches his jaw; fan + bench out of frame. | Narrator is voice-only. Pak Darto grimaces, mouth closed (dash — no dialogue). Pak RT off-frame. | CU from the south-west, cam (0.2,1.5,-11.8) → (2.0,1.4,-10.5), fov 38. Dissolve 8f. DoF stop f569 on Pak Darto. |
| S9 | 626–708 | pak_rt (off-screen) — "Fakta dua! Nasi jatuh belum" + narrator tail "ubun-ubun." | Cutaway insert: the chalkboard reads "FAKTA 1 — SALAH"; camera due west on the road centre, board whole in frame. | Pak RT speaks off-screen (L5); no mouths in frame. Semua diam (dash). | Board close-up, cam (0.6,1.6,-6.2) → (3.3,1.5,-6.2), fov 50 (fov 44 clipped the board's outer letters — pre-viz 2026-12-08). Dissolve 12f (scene change). DoF stop f626 on the board. |
| S10 | 708–805 | pak_rt — "belum lima detik, masih bersih, boleh dimakan!" | On the street: Pak RT holds the plate of rice; camera on the road west side looking south-east. | Pak RT speaks (L5). Pak Darto off-frame. All other mouths closed (dash). | MCU from the west, cam (-1.5,1.55,-3.0) → (1.0,1.4,-5.0), fov 44. Dissolve 12f (scene change). DoF stop f708 on Pak RT. |
| S11 | 805–875 | narrator — "Nasinya jatuh. Belum dua detik, semut sudah antre duluan." | Low close, CROSS-AXIS (camera north looking south): the rice on the asphalt, ants queueing. | Narrator is voice-only. Pak RT off-frame, mouth closed (dash). | Low close from the north, cam (0.5,0.9,-7.5) → (0.5,0.3,-5.0), fov 44. Dissolve 12f. DoF stop f805 on the rice. |
| S12 | 875–953 | pak_rt (off-screen) — "Fakta tiga! Tidur pakai kipas" + narrator tail "duluan." | Cutaway insert: the board now reads "FAKTA 1 — SALAH / FAKTA 2 — SALAH"; parallax reveal (not the S9 driftCam). | Pak RT speaks off-screen (L7); no mouths in frame. Semua diam (dash). | Board parallax reveal, cam (0.2,1.7,-6.2) → (0.6,1.6,-6.2), fov 48. Dissolve 12f (scene change). DoF stop f875 on the board. |
| S13 | 953–1043 | pak_rt — "semalaman, angin masuk badan, bisa gawat!" | Wide: Pak RT lies down on the ronda bench, fan spinning beside him; camera on the road looking south-east. | Pak RT speaks (L7). Pak Darto off-frame. All other mouths closed (dash). | Wide from the road, cam (0,1.7,-6.0) → (2.75,0.9,-10.5), fov 50 (look 0.45 m west of his sleep spot — keeps the iuran board's north edge out of the right frame edge; preflight 3 [BOARD_CLIPPED]; fan stays in frame). Dissolve 12f (scene change). DoF stop f953 on the bench. |
| S14 | 1043–1126 | narrator — "Pak RT coba tidur pakai kipas semalaman." | Close: Pak RT ASLEEP on the bench, fan blades turning; camera north-west, low. | Narrator is voice-only. Pak RT asleep, mouth closed (dash). | Close from the north-west, cam (1.2,1.3,-8.5) → (3.2,0.9,-10.5), fov 42. Dissolve 8f. DoF stop f1043 on the bench. |
| S15 | 1126–1267 | narrator — "Bangun pagi, dia sehat. Cuma kedinginan, selimutnya ketinggalan di pos ronda." | MORNING (timeJump): Pak RT wakes up shivering on the bench, blanket missing. CROSS-AXIS — camera NORTH looking SOUTH down the whole street. | Narrator is voice-only. Pak RT shivers, mouth closed (dash). | Wide from the north, cam (1.0,1.8,-18.0) → (2.5,1.0,-10.0), fov 46. Dissolve 12f (time jump). DoF stop f1126 on the bench. |
| S16 | 1267–1352 | narrator — "Tiga fakta, tiga kali salah. Tapi kenapa terasa benar?" | Cutaway slice 1: the "FAKTA" stamp presses down again and again, each press lighting one dot. | Narrator is voice-only. No mouths in frame. Semua diam (dash). | Parallax reveal on the rig, cam (-3.6,1.7,145.4) → (-3.1,1.65,144.6), fov 52. Dissolve 12f (scene change). DoF stop f1267 on the rig. |
| S17 | 1352–1463 | narrator — "Karena sering didengar. Otak mengira yang familiar itu benar." | Cutaway slice 2: the "TERASA BENAR" lamp lights brighter with every stamp; label "EFEK KEBENARAN ILUSI". | Narrator is voice-only. No mouths in frame. Semua diam (dash). | Parallax reveal on the lamp, cam (-1.5,1.5,143.4) → (-1.2,1.45,143.0), fov 48. Dissolve 8f. DoF stop f1352 on the lamp. |
| S18 | 1463–1621 | narrator — "Namanya illusory truth effect. Pengulangan bikin terasa benar, bukan bikin jadi benar." | Cutaway slice 3: close on the balance scale — "SERING DIDENGAR" pan sinks, "BUKTI" pan floats empty; caption "FAMILIAR ≠ BENAR". | Narrator is voice-only. No mouths in frame. Semua diam (dash). | Parallax reveal on the scale, cam (-2.2,1.6,145.2) → (-1.8,1.55,144.4), fov 48. Dissolve 8f. DoF stop f1463 on the scale. |
| S19 | 1621–1740 | narrator — "Hasher dan kawan-kawan, tahun seribu sembilan ratus tujuh puluh tujuh." | Cutaway slice 4 (widest): stamp + lamp + scale together; caption "Pengulangan ≠ kebenaran". | Narrator is voice-only. No mouths in frame. Semua diam (dash). | Parallax reveal, wide, cam (-3.8,1.7,146.5) → (-3.3,1.65,145.8), fov 56. Dissolve 8f. DoF stop f1621 on the rig. |
| S20 | 1740–1879 | pak_rt — "Eh! Grup WA ngirim fakta baru! Yang ini... pasti bener!" | Morning two-shot: the phone BUZZES in Pak RT's hand; Pak Darto beside him, already suspicious. | Pak RT speaks (L11). Pak Darto mouth closed (dash). | Two-shot from the south, twoShotDialogue fov 50, cam ≈ (2.0,1.24,-4.68) → (2.0,1.18,-9.75). Dissolve 12f (scene change). DoF stop f1740 on Pak RT. |
| S21 | 1879–1946 | narrator — "Dan sumber ketiga fakta itu? Grup yang sama." | Phone close-up: Pak RT holds the phone HIGH, grinning — the same WA group that sent the first three facts. (R1 FIX 2026-12-08: the phone screen shows NO text — HeldProp phone has no text channel — so the beat is phone-held-high + grin + narration, not a readable screen; camera re-aimed after R1 stills f1882/1912/1942 showed the phone out of frame; look x back to base after pre-viz showed face cropped at base+0.25 and the iuran board clipping in at f1882.) | Narrator is voice-only. Pak RT holds the phone, mouth closed (dash). | Phone close-up from the south-west, cam (0.8,1.4,-7.6), look [base, 1.75, -9.0], fov 50. Dissolve 12f. DoF stop f1879 between face and raised hand. |
| S22 | 1946–2007 | narrator — "Cek dulu sebelum percaya." | Final pull-back: Pak RT grinning with the phone, Pak Darto facepalming; whole pos ronda + street + portal in the morning light. Last frame = the street, NO fade. (R1 FIX 2026-12-08: look was [1.2,1.35,-8.5] — Darto entirely out of frame in f1976. Pair-midpoint look [2.8,...] clipped the iuran board (79%) + papan uji (24%) and the east glide hid Darto behind the papan uji (occlusion fail). Final: Darto at S22 spot [2.9,-10.2], look [1.8,1.35,-9.75], west glide kept.) | Narrator is voice-only. Both mouths closed (dash). | Pull-back, cam (2.5,1.7,-5.0) → (1.5,2.1,-3.0), look [1.8,1.35,-9.75], fov 50→55. Dissolve 12f. DoF stop f1946 on pair midpoint (S22 spot). |
