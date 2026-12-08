# BLUEPRINT — kampung-ini-berubah-sendiri (L118 Shot Synchronization Matrix)

**RETIMED 2026-12-08 — frames below follow the REAL ElevenLabs
`voice/words.json` (22 shots, 2070f = 69.01 s @30fps, 164 aligner words
(160 per script — the 5 audio tags + 4 em-dash tokens count in the
aligner), 2.45 w/s). The voice track carries a 2.0 s leading silence
(visual-only hook S1, f0–60, no words); words.json + voice.wav were both
shifted +2.0 s after TTS so the first word ("Pagi") lands at f60.
Shot starts are round(word.s * 30); each shot starts on the first word of
its phrase and ends on the next shot's first word. Split lines cut at the
phrase boundary: L1 "dan" (S2/S3), L4 "Bedug"/"Tenda" (S6/S7/S8), L5
"Kampung" (S9/S10), L6 "Bukan" (S11/S12), L11 "Hari kedua"/"Hari ketiga"
(S17/S18/S19). Longest shot S20 = 168f (5.6 s, under the 6.5 s [CHECK
SHOTS] cap); shortest S7 = 32f (1.1 s, real voice timing for "Bedug di
pos ronda."); mean 94.1f (3.14 s).**

- Slug: `kampung-ini-berubah-sendiri` (NO episode numbering anywhere).
- Format: `cold_open_rewind`, narrator_vo, look `teal_orange_cinema`,
  hook `visual_only`, ending `twist_reversal`. NO edu beat, NO cutaway
  rig, NO moral line (user order 2026-12-08).
- Time: **morning mist -> night -> rewind mornings -> night**:
  S1–S10 `timeOfDay: "morning"`, weather `mist`, tone `warm`
  (morning_mist); S11–S16 `timeOfDay: "night"`, weather `clear`, tone
  `warm`; S17–S19 rewind mornings (`timeOfDay: "morning"`, weather
  `mist` — three days earlier, `timeJump: true` on S17, said in the
  narration "tiga hari sebelumnya" in S16); S20–S22 present night
  (`timeOfDay: "night"`, `timeJump: true` on S20, said "dalam semalam").
  S11 is also `timeJump: true` (morning -> night, said "Maka malam
  itu"). Mood recipes: `morning_mist` (`synthesizeMoodRecipe`) for
  S1–S10 + S17–S19, `night_clear_warm` for S11–S16 + S20–S22.
- Site: SitePlan v2, tag `kampung-ini-berubah-sendiri` — typology
  `kampung_pesantren_masjid` + `kampung_sawah_pematang`, L=50 m, alley
  4.4 m, layout **straight**, edges tembok|houses, hero lot **RIGHT
  z=-16** (lot x 2.2..8.4, z -19.1..-12.9), staging **north**, vista
  house (8, 0, -30), light pair warm "lampu minyak di serambi masjid" /
  cool "cahaya bulan di kubah" (the cool source is built as a visible
  moon disc + cool spill on the ground, NOT a second warm lamp).
- Signatures (SitePlan, all built): `tempat_wudu_luar` (ablution trough
  by the west wall — reads in S21 at 13.6 deg vs 15.4 half-width, and its south end glimpses at the S8 frame's left edge; moved 1.5 m south in preflight #2 with the gerbang move), `gerbang_pondok_lengkung` (arched gate, filmed S5/S21 — sweeps into frame; moved 1.5 m south onto the road in preflight #2), `jemur_gabah_halaman` (grain drying in the neighbour yard — marginal in frame: S5 edge 17.2 deg vs 14.7 half-width, residual risk for stills).
- Cross-axis: S20 is north→south (camera at the north end [0.5, -26.0]
  looking south down the whole street) — `[NO_CROSS_AXIS]` satisfied.
  Shot 1 (morning-mist MCU at the gate, lampion + blinking Pak RT) is
  not copied from any previous episode's shot 1.

## Bases (breakdown.ts — G9 macro clearance)

- `PAK_RT_BASE = [3.0, 0, -16.0]` (at the gate, 0.5 m east of the lampion).
- `PAK_RT_JALAN = [0.8, 0, -18.0]` (street spot for the S5 wide + S11 ronda walk start).
- `PAK_RT_RONDA = [3.4, 0, -23.4]` (night stakeout spot, crouched BEHIND the becak).
- `BECAK_POS = [2.6, 0, -22.6]` (becak on the east shoulder, clear of the carriageway; 1.98 m from the bedug).
- `BEDUG_POS = [4.0, 0, -24.0]` (bedug at the pos ronda, faces WEST).
- `POS_RONDA_POS = [6.2, 0, -24.6]` (ronda post EAST of the bedug — 2.28 m apart, never on the south-west cameras' bedug ray).
- `TENDA_TAKJIL_POS = [-3.2, 0, -18.4]` (takjil tent, lean-to against the pondok wall, wall face x -3.74; real footprint x -3.74..-2.2, z -19.6..-17.2 — MOVED 1.6 m south from the Fase 1 [-3.2, -20.0]: the street's utility pole [-2.62, -20.0] pierced the old canopy).
- `TEMPAT_WUDU_POS = [-3.3, 0, -22.0]` (moved east from the Fase 1 [-3.8, -23.5], which sat inside the pondok wall x -4.26..-3.74; moved 1.5 m south in preflight #2 with the gerbang move).
- `LAMPION_PAGAR_POS = [2.5, 1.7, -16.4]` (ketupat lampion on the gate, 0.3 m inside the lot edge; moved 0.4 m north in preflight S2 fix).
- `GERBANG_PONDOK_POS = [-2.8, 0, -24.5]` (arched pondok gate at the street's north end, on the road, 2.8 m from the road centre; moved 1.5 m south in preflight #2 — was [-2.8, -26.0], past the street end on void ground).
- `LAMPU_MINYAK_POS = [-2.8, 1.8, -24.5]` (warm oil lamp at the pondok gate; moved with the gate).

## Movement

- Pak RT walks from the street spot [0.8, -18.0] to the becak [3.4,
  -23.4] during S11 (follow-track, on screen, [0.8, -18.0] ->
  [1.6, -20.5]) — the remaining 3.4 m are covered off-screen during the
  S11->S12 cut (fakta-unik precedent: repositioning off-screen between
  shots, never a visible teleport mid-shot). He does not walk again
  until the S19 becak shot (the becak moves, not him).
- The becak carries the bedug up the street during S19 (f1536–f1613),
  from [2.0, -19.5] to BECAK_POS [2.6, -22.6] (3.2 m in 2.6 s — a walking push);
  the bedug is parked at [4.0, -24.0] in every other shot.
- The lampion count changes only in the rewind (S17 one lampion, S18
  two lampions + tent, S19 bedug arrives); in the present (S1–S16,
  S20–S22) the street is full of lampions.

## Shot Synchronization Matrix

| Shot | Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target |
| --- | --- | --- | --- | --- | --- |
| S1 | 0-60 | — (visual-only hook, no words) | Pak RT opens the door in the morning mist — ONE ketupat lampion hangs on his gate, he blinks. Gate + lampion + house front whole in frame. | No speaker in frame speaks; Pak RT's mouth closed (dash) — he only blinks. | MCU from the road south-east, cam (0.6,1.5,-13.2) → (2.5,1.6,-16.4), dist 3.4 m, fov 46. Dissolve 12f IN (open). DoF stop f0 on the lampion. |
| S2 | 60-125 | narrator — "Pagi itu, Pak RT membuka pintu —" | MCU, Pak RT at the gate, the lampion swinging beside him; he looks at it, then at the street. | Narrator is voice-only. Pak RT listens, mouth closed (dash). | MCU from south-west, cam (0.4,1.55,-14.2) → (3.0,1.45,-16.0), fov 42. Dissolve 12f. DoF stop f60 on Pak RT face. |
| S3 | 125-234 | narrator — "dan menemukan satu lampion ketupat tergantung di pagarnya." | Lampion close-up: the woven ketupat lantern fills the frame; Pak RT's shoulder at the right edge, reaching toward it. | Narrator is voice-only. Pak RT mouth closed (dash). | Close-up from the south, cam (1.2,1.6,-14.0) → (2.6,1.6,-16.4), fov 44. Dissolve 12f. DoF stop f125 on the lampion. |
| S4 | 234-337 | pak_rt — "[gasps] Loh... kemarin pagar saya masih kosong!" | Crash-zoom shock: Pak RT gasps, pointing at the gate; the lampion swings gently behind him. | Pak RT speaks (L2). No other mouths in frame. Semua diam (dash). | Crash-zoom, cam (0.7,1.5,-13.5) → (3.0,1.45,-16.0), fov 54→36. [FIX preflight: start was (1.0,-13.5) — the +0.35 m face edge grazed gatePostN.] Dissolve 12f. DoF stop f234 on Pak RT face. |
| S5 | 337-488 | narrator — "Dia berkedip. Lalu menoleh ke jalan — dan jalan itu sudah bukan jalan kemarin." | Wide street reveal (parallax): lampions everywhere, the pondok gate, the pos ronda, the crowd hanging decorations; Pak RT at the gate, right of frame. | Narrator is voice-only. Pak RT mouth closed (dash) while looking down the street. | Parallax reveal wide from the south, cam (-1.6,1.6,-11.0) → (1.6,1.6,-11.0), look (1.0,1.3,-19.0), fov 50. CUT from S4 (same subject Pak RT, CU→wide + parallax movement). DoF stop f337 on Pak RT. |
| S6 | 488-528 | narrator — "Lampion di mana-mana." | Orbit wide of the lantern street: the whole street glows with ketupat lampions; villagers hang the last ones. | Narrator is voice-only. Pak RT off-frame, mouth closed (dash). | Orbit arc around the street centre (0,1.5,-18.0), radius 4.5, height 1.8, -30°→25°, fov 52. Dissolve 12f (scene change). DoF stop f488 on the street centre. |
| S7 | 528-560 | narrator — "Bedug di pos ronda." | Macro insert: the bedug — west skin FACE-ON + rope lacing + stand fill the frame; the pos ronda behind it. | Narrator is voice-only. No mouths in frame. Semua diam (dash). | Macro insert from due WEST, cam (0.5,1.15,-24.0) → (3.05,0.65,-24.0), fov 44. [FIX pre-viz: Fase 1 offset due-south showed a featureless brown blur; FIX preflight: the SW offset aimed at the drum's centre (inside its AABB) and failed the occlusion gate — the target is now 0.4 m west of the skin.] Dissolve 12f. DoF stop f528 on the bedug. |
| S8 | 560-624 | narrator — "Tenda takjil berdiri di ujung gang." | The takjil tent, lean-to against the pondok wall (dressed wall: pilasters + cap + trees above it; gerbang OUT of this frame (21 deg), the wudu trough's south end glimpses at the left edge (12 deg) — both read fully in S5/S21). Both TAKJIL boards + the table read. | Narrator is voice-only. Pak RT off-frame, mouth closed (dash). | Wide from the road, cam (0.5,1.7,-13.5) → (-3.2,1.2,-18.4), fov 46. [FIX pre-viz: the (-0.6,1.6,-15.9) MCU put the tent's south pole dead-centre, blocking the tent.] Dissolve 12f. DoF stop f560 on the tent. |
| S9 | 624-682 | pak_rt — "[excited] Semalam! Pasti semalam!" | Dutch-tilt theory: Pak RT points down the lantern street like it is Exhibit A, leaning in. | Pak RT speaks (L5). No other mouths in frame. Semua diam (dash). | Dutch reaction shot, subject head (3.0,1.45,-16.0), sideOffset -1.2 (camera on the ROAD, west of him), dist 3.0, fov 42, roll 7°. [FIX preflight: +1.2 put the camera inside the house AABB (eave zone).] Dissolve 12f. DoF stop f624 on Pak RT face. |
| S10 | 682-767 | pak_rt — "Kampung ini berubah diam-diam dalam semalam!" | Tight CU, both arms up; different ray from S9 (south, not Dutch side) + tighter fov. | Pak RT speaks (L5). No other mouths in frame. Semua diam (dash). | CU from the south, cam (0.7,1.45,-13.8) → (3.0,1.45,-16.0), fov 36. [FIX preflight: (1.0,-13.8) put the +0.7 m edge behind gatePostN.] Dissolve 8f. DoF stop f682 on Pak RT face. |
| S11 | 767-824 | narrator — "Maka malam itu, Pak RT ronda." | NIGHT (timeJump): follow-track — Pak RT walks north along the road east edge, sarung over his shoulder, lampion glow + oil lamp warm. | Narrator is voice-only. Pak RT walks, mouth closed (dash). | Follow-track, actor walks (0.8,-18.0)→(1.6,-20.5), offset (-1.6,1.4,2.6) — camera on the ROAD, west of the fence. [FIX preflight: +1.6 put the camera on the lot beside the gate leaf.] Dissolve 12f (scene + time change). DoF stop f767 on Pak RT. |
| S12 | 824-917 | narrator — "Bukan ronda biasa — ronda untuk menangkap perubahan itu." | MCU crouch: Pak RT has arrived at the becak and crouches behind it; the becak sits between camera and him, at the bottom of the frame, his face whole above it. | Narrator is voice-only. Pak RT crouches, mouth closed (dash). | MCU from south-west, cam (0.6,1.3,-20.6) → (3.4,1.0,-23.4), fov 42. Dissolve 8f. DoF stop f824 on Pak RT. |
| S13 | 917-1056 | pak_rt — "[whispers] Malam ini, saya tangkap basah siapa yang mengubah kampung saya." | Tight CU whisper behind the becak: the sightline runs at head height (y 1.35) OVER the becak's ~1.1 m top; sarung over his head like a night-vision hood. | Pak RT speaks (L7). No other mouths in frame. Semua diam (dash). | Tight CU from south-west, cam (1.4,1.35,-21.2) → (3.4,1.35,-23.4), fov 36. Dissolve 8f. DoF stop f917 on Pak RT face. |
| S14 | 1056-1184 | narrator — "Dia mengendap di balik becak. Memakai sarung seperti teropong malam." | Orbit around Pak RT: he holds the rolled sarung to his eye like a telescope, scanning the street; becak + bedug in frame. | Narrator is voice-only. Pak RT mimes the telescope, mouth closed (dash). | Orbit arc around Pak RT (3.4,1.2,-23.4), radius 3.2, height 1.5, -40°→10°, fov 44. Dissolve 8f. DoF stop f1056 on Pak RT. |
| S15 | 1184-1268 | pak_rt — "[curious] Bedug... kamu dari kapan di sini? Ngaku!" | Bedug interrogation: Pak RT leans in close to the bedug, finger pointed; the bedug's skin reads at the right edge, the pos ronda behind it. | Pak RT speaks (L9). No other mouths in frame. Semua diam (dash). | MCU from south-west, cam (1.8,1.4,-21.6) → Pak RT's face (3.0,1.2,-23.4), fov 42. [FIX preflight: the look was the bedug centre (inside its AABB) — the gate failed it as a hidden face; Pak RT now stands at (3.0,-23.4).] Dissolve 12f. DoF stop f1184 on Pak RT face. |
| S16 | 1268-1410 | narrator — "Tapi bedug itu tidak menjawab. Karena jawabannya ada tiga hari sebelumnya." | Wider two-subject shot: Pak RT waits with his ear to the bedug; the whole bedug reads at the right side. The NEXT shot jumps three days back. | Narrator is voice-only. Pak RT listens, mouth closed (dash). | Wide from the south-west, cam (0.5,1.6,-20.0) → Pak RT's face (3.0,1.2,-23.4), fov 50. [FIX preflight: the look was (3.7,1.2,-23.8), inside the drum's AABB; camera pulled back so the whole bedug reads.] Dissolve 12f. DoF stop f1268 on Pak RT + bedug. |
| S17 | 1410-1462 | narrator — "Hari pertama, satu lampion." | REWIND day 1 (timeJump): morning mist, the gate with ONE lampion; a villager hangs it while Pak RT walks past without noticing (background). | Narrator is voice-only. Pak RT walks past, mouth closed (dash). | MCU from the south-west, cam (-1.0,1.6,-12.5) → (2.5,1.5,-16.4), fov 46. Dissolve 12f (scene + time change). DoF stop f1410 on the lampion. |
| S18 | 1462-1536 | narrator — "Hari kedua, dua lampion dan satu tenda." | Rewind day 2: parallax reveal — the tent rising against the pondok wall, both TAKJIL boards in frame, the lampion strings overhead. | Narrator is voice-only. No mouths in frame. Semua diam (dash). | Parallax reveal, cam (-1.8,1.7,-13.0) → (1.8,1.7,-13.0), look (-3.2,1.2,-18.4) on the tent, fov 50. [FIX pre-viz: the street-centre look (0,1.5,-18) left the tent 23-34 deg off-axis — an empty road.] Dissolve 12f. DoF stop f1462 on the tent. |
| S19 | 1536-1613 | narrator — "Hari ketiga, bedug datang diangkut becak." | Rewind day 3: follow-track on the BECAK carrying the bedug up the street (2.2 m in 2.6 s — a walking push). | Narrator is voice-only. The becak pusher's mouth closed (dash). | Follow-track, becak moves (2.0,-20.5)→(2.6,-22.6), offset (1.8,1.4,2.4), look y 1.2, fov 46. [FIX preflight: the start (2.0,-19.5) overlapped the fence post; the look was raised so the chin ray clears the handlebar.] Dissolve 12f. DoF stop f1536 on the becak. |
| S20 | 1613-1781 | narrator — "Tidak ada yang berubah dalam semalam. Yang berubah hanya satu hal — perhatian Pak RT." | TWIST (timeJump, present night): CROSS-AXIS — camera NORTH looking SOUTH down the whole street; the lantern street glows behind Pak RT; he lowers the sarung-telescope, realization dawning. | Narrator is voice-only. Pak RT realizes, mouth closed (dash). | Wide from the north, cam (0.5,1.8,-26.0) → (2.8,1.45,-16.0), fov 50. [FIX preflight: the look was (2.6,1.2,-16.0) — crown ray hit the gate lampion + mouth ray grazed the leaf slat; (3.0,1.0,-16.0) put the centre ray on the south fence post; (2.8,1.45,-16.0) clears all three.] Dissolve 12f (scene + time change). DoF stop f1613 on Pak RT. |
| S21 | 1781-1953 | narrator — "Enam puluh dua hari lagi, Ramadan tiba. Dan kampung ini... sudah mulai menyambutnya." | Closing wide (parallax): the glowing lantern street, the minaret in the far field, villagers hanging the last lampions. An invitation, not a lecture. | Narrator is voice-only. Pak RT mouth closed (dash). | Parallax reveal wide, cam (-1.8,1.8,-12.0) → (1.8,1.8,-12.0), look (0,1.6,-19.0), fov 52. Dissolve 8f. DoF stop f1781 on the street centre. |
| S22 | 1953-2070 | pak_rt — "[chuckles] Kalau begitu... saya pasang satu lampion lagi. Biar genap." | Final pull-back (glide): Pak RT hangs one more ketupat lampion on his gate, chuckling; the camera pulls back to the whole lantern street. Last frame = the street, NO fade. | Pak RT speaks (L14). No other mouths in frame. Semua diam (dash). | Pull-back glide, cam (2.0,1.7,-12.5) → (0.8,2.1,-10.5), look (2.8,1.4,-16.0), fov 50→55. [FIX preflight: the old end (1.5,-10.5) looked at Pak RT through gatePostN.] Dissolve 8f. DoF stop f1953 on Pak RT. |
