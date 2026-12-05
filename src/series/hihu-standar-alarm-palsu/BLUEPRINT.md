# BLUEPRINT — HIHU Terakhir: Efek Alarm Palsu (Shot Synchronization Matrix, L118)

Authored BEFORE `world.ts` / `story.ts` scene code. Every shot locks frame
window, active speaker/narration, physical sightline action, closed-mouth
rule (`dash`) for non-speakers, and Camera + Transition + DoF target.
Voice: REAL `voice/words.json` (131 words, 55.66 s, TOTAL 1670f, 12 lines).
Mood: morning (`day`, clear; sun az 22 / el 19), ONE place (SitePlan
`kampung_sawah_pematang` + `pinggir_hutan_kebun`), no cutaways.

Speakers: `narrator` (voice-only, no body — exempt from lip-sync),
`jaka` (id_male_energetic), `bu_tini` (id_ibu_sepuh), `rafi` (id_male_young).
Every on-screen speaker is lip-synced via `lipSyncAt(t, WORDS, speaker)`;
every non-speaker on screen holds a closed mouth (`dash`) for the whole
shot (L119). Riders are silent extras (mouth closed the whole episode).

| Shot | Frames | Speaker | Subject & sightline action | Mouths closed (`dash`) | Camera / Transition / DoF |
|---|---|---|---|---|---|
| S1 | 0–150 | narrator | Macro on Rafi's side stand TUCKED up, rises to Rafi on his parked matic: he looks down at his own foot and kicks the air (the hook question) | Rafi: closed (narrator speaks) | macro-to-MCU rise, fov 32→40 / first shot, opening cut (no incoming dissolve) / DoF f0 stand [1.5,0.35,-2.4] |
| S2 | 150–281 | narrator | Crane over road, sawah and warung settles on Jaka sipping coffee at the warung lot edge, grinning toward the road | Jaka: closed | craneSweep, fov 60→46 / dissolve 8f / DoF f150 Jaka [4.3,1.4,-2.2] |
| S3 | 281–340 | **jaka** | Jaka cups a hand and shouts "Mas! Standar motornya belum naik tuh!" at the road; first rider appears far down the road | Only Jaka speaks; nobody else on screen has an open mouth (dash) | crashZoom fov 52→36 / **cut** (same subject Jaka) / DoF f281 Jaka |
| S4 | 340–390 | narrator | HARI 1: ibu belanja (hijab, groceries bag) rides toward lens, looks down, kicks the air big, bag swings | Ibu: closed (silent reaction) | MCU drift fov 38 / dissolve 8f / DoF f340 ibu lane [1.5,1.25,-3.0] |
| S5 | 390–440 | narrator | HARI 1: driver ojek brakes hard, looks down at his foot, near-miss with a chicken crossing the road | Ojek: closed | low angle fov 46 / dissolve 8f / DoF f390 ojek [1.1,1.2,-3.0] |
| S6 | 440–490 | narrator | HARI 1: anak SMA's foot stuck, embarrassed; Rafi wobbles and looks down (5 of 5 fooled) | SMA + Rafi: closed | high wide fov 56 / dissolve 8f / DoF f440 riders [1.5,1.1,-3.0] |
| S7 | 490–600 | **jaka** + **bu_tini** | Jaka laughs "Hihu! Kena semua!" (laugh_bounce); Bu Tini deadpan behind her counter answers "orang-orang mulai hafal" (arms crossed) | Each is closed while the other speaks (listener rule) | 3/4 road-side two-shot fov 40 / dissolve 8f / DoF f490 Jaka-Bu Tini [5.0,1.4,-3.9] |
| S8 | 600–681 | **bu_tini** (voice-over, off-screen) + narrator | HARI 2 wide: ibu hesitates with a half kick, SMA answers "hihu" back and waves; Jaka at the lot edge, points | Bu Tini off-screen (not drawn); Jaka + riders: closed | wide drift fov 50 / dissolve 8f / DoF f600 riders [1.4,1.1,-3.0] |
| S9 | 681–765 | narrator | HARI 2: kakek bersarung pretends to kick the air to please Jaka; count 3 of 5 | Kakek: closed | MCU drift fov 40 / dissolve 8f / DoF f681 kakek [1.3,1.2,-3.0] |
| S10 | 765–819 | narrator | HARI 3 wide crane: ojek raises one hand "yaelah", SMA ignores, Rafi rolls his eyes and speeds up; 0 of 5 | Ojek, SMA, Rafi: closed | craneSweep fov 56→54 / dissolve 8f / DoF f765 riders [1.4,1.1,-3.0] |
| S11 | 819–966 | narrator | Chalk score board "SKOR HIHU JAKA" (5 / 3 / 0, ILUSTRASI CERITA) beside the warung, firewood stack behind it | No actors on screen — nobody to move a mouth (dash N/A) | macro drift fov 34 / dissolve 8f / DoF f819 board [3.95,1.2,-6.3] |
| S12 | 966–1025 | narrator | Rafi MCU passes Jaka again: eye-roll, ignores the shout | Rafi: closed | MCU drift fov 36 / dissolve 8f / DoF f966 Rafi [1.4,1.3,-3.0] |
| S13 | 1025–1160 | narrator | Macro on a demo bike's side stand: it droops DOWN and the headlamp goes dark (the sensor cuts the engine) | Rafi on the demo bike: closed (lower body only) | macro mix fov 32→28 / dissolve 8f / DoF f1025 stand [1.5,0.25,-4.8] |
| S14 | 1160–1235 | narrator | HARI 4 wide: Rafi rides fast toward the polisi tidur; Jaka at the lot edge, tense; riders gone | Rafi + Jaka: closed | parallaxReveal fov 52 / dissolve 8f / DoF f1160 Rafi [1.4,1.0,-10.0] |
| S15 | 1235–1299 | **jaka** | The stand REALLY drops at the bump; Jaka dashes to the road edge, hands up: "Rafi! Standar motormu turun, beneran!" | Rafi: closed (not speaking yet) | wide drift fov 62 / dissolve 8f / DoF f1235 Jaka |
| S16 | 1299–1417 | **rafi** | Rafi crawls forward, smug, rolls his eyes: "Hihu lagi, kan? Nggak mempan, Jak! Aku udah hafal!" | Jaka off-screen; nobody else visible, all closed | MCU tracking fov 36 / dissolve 8f / DoF f1299 Rafi |
| S17 | 1417–1470 | **rafi** | The engine dies by itself, headlamp out: Rafi panics, hands up, "Loh! Kok mesinnya mati sendiri?!" | Everyone else off-screen, closed | crashZoom fov 44→34 / **cut** (same subject Rafi) / DoF f1417 Rafi |
| S18 | 1470–1520 | **jaka** | Jaka rueful, shrugs and scratches his head: "Itu tadi... bukan hihu, Bang." | Rafi off-screen, closed | MCU drift fov 34 / dissolve 8f / DoF f1470 Jaka |
| S19 | 1520–1590 | narrator | Orbit: the earlier riders sit on their parked bikes watching Rafi; Bu Tini and Jaka at the warung | Every character on screen: closed (narrator speaks) | orbitArc fov 58 / dissolve 8f / DoF f1520 group [0.4,1.0,-3.0] |
| S20 | 1590–1670 | narrator | Low reveal on Rafi stopped on his bike; tips on screen: Cek standar sendiri · Jangan nunduk di jalan · Jangan nge-prank | Rafi: closed (narrator asks the closing question) | lowReveal fov 52 / dissolve 8f / DoF f1590 Rafi [1.4,1.1,-1.8] |
