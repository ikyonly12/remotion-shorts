# BLUEPRINT — Bedug Bunyi Sendiri (ep 3 serial misteri Ramadan, 2026-12-09)

- Episode: `bedug-bunyi-sendiri` — tayang Sabtu 12 Des 2026.
- Format: `micro_series_cliffhanger` (7–11 lines, 12–18 shots + tol 1, 35–52 dtk + tol 3, 1–3 lokasi, 0–1 cutaway at 40–80%, cast 2–5, narrator_vo, endings cliffhanger, hooks cold_dialogue). Hook: `cold_dialogue` (frame 1 = bedug berbunyi sendiri di kegelapan + teks layar "SIAPA YANG MUKUL BEDUG?" + overlay tipografi "KAMPUNG RAMADHAN" ~0,5-1 dtk + gasp Pak RT; TANPA establishing shot dulu). Ending: `cliffhanger` (kotak loteng musala + goresan baru di gembok + CTA tebak "ISINYA APA? KOMEN TEBAKAN KALIAN"). Look: `sodium_vapor_night` (malam jam 2 pagi; lampu sodium musala + senter Pak RT sebagai key light; BUKAN golden_warm sun). World: `street_kampung` (SitePlan v2 BARU: kampung_pesantren_masjid + kampung_sawah_pematang, seed 695774, straight 54 m, alley 4.0 m, edges sawah|houses, hero lot RIGHT z=-17.5, staging north, vista house (6, 0, -32)). Narrator: **`id_male_doc` (v2)**.
- Voice: TAKE id_male_doc FINAL SEMENTARA — 114 script words / 119 aligner words, 11 lines, 19 shots, TOTAL 1580 f = 52.65 s @30fps, 2.28 w/s. Words start at f15 (0.50 s) — f0–f15 hanya audio [gasps] N1 (hook flash macro bedug, tanpa kata). `[ACTING_WPS]` GAGAL 2.28 < 2.3 — waiver menunggu keputusan user (lihat SCRIPT.md CATATAN PACING); JANGAN re-voice tanpa keputusan itu. 5 audio tags, max_gap 1.14 s = [gasps] tag L1→L2, not dead air.
- Cutaway: exactly 1, shots S14–S15, starts f1071/1580 = 68% (format band 40–80%). Dalil Cutaway (visualisasi kata ulama tanam–siram–panen + latihan puasa, BUKAN mekanisme sains).
- Transitions (Rule B): dissolve 12f on scene/subject/time change, 8f same-subject continuations, `cut` TIDAK ADA di Fase 1 (semua dissolve — Fase 2 boleh konversi di mana legal: same subject + size/angle change + camera movement).
- Time: SATU malam (jam 2 pagi), SATU mood cahaya (sodium_vapor_night). TIDAK ADA flashback, TIDAK ADA timeJump. Dalil Cutaway adalah diorama (exempt dari time continuity — scene mengandung "cutaway"); musala interior pakai cahaya indoor "indoor".
- Cross-axis: S12 kamera utara [0.5, 1.4, -24.5] looking SOUTH ke Pak Ustadz yang jalan KE ARAH kamera (wajah terlihat penuh — pelajaran ep 2 S10: jangan film pembicara yang jalan dari belakang); S13 kamera utara [1.0, 1.5, -24.8] looking SOUTH.

## JAWABAN MISTERI EP 3 — DIUNGKAP DI EPISODE 4, JANGAN DIUNGKAP DI EPISODE INI

Siapa yang mukul bedug jam 2 pagi? **PAK SLAMET latihan tabuh bedug diam-diam tiap malam buat bangunin sahur pas Ramadan — dia malu ngaku, soalnya dulu ketukannya pernah diketawain warga berantakan.** (Juga dicatat di SCRIPT.md, breakdown.ts, story.ts, comms/muse.md.)

Pencocokan 3 petunjuk ep 3 (adil — penonton BISA menebak):
1. **Visual S8:** sarung ketinggalan di dekat bedug — sarung Pak Slamet (kain/pola SAMA dengan sarung yang dipakai Pak Slamet di S7 — Outfit pattern 'stripes' #2e4a6b + gold #e8c95a (SARUNG_SLAMET_*, props.ts)).
2. **Visual S9:** jejak sandal basah di tangga musala, ukurannya kayak sandal Pak Slamet.
3. **Dialog N6 + visual S11:** ketukannya makin rapi tiap malam — bukan asal bunyi, tapi kayak orang latihan.
4. **Perilaku S7:** Pak Slamet paling ketakutan — pura-pura (dia pelakunya, menutupi dengan ikut panik).

## MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM, jangan diungkap)

Pak RT naik loteng cari "hantu" — malah nemu kotak terkunci. Gembok berdebu tebal, TAPI ada goresan baru di sampingnya, kayak ada yang nyoba buka pakai kunci. Siapa yang nyoba buka, isinya apa? **Jawaban (misteri semusim): surat + checklist persiapan Ramadan dari generasi dulu. Tiap episode 1 petunjuk; kotak baru dibuka pas awal Ramadan (8 Feb 2027).** Petunjuk ep 3 (visual saja, tanpa jawaban): kotak kayu berdebu, gembok tua berkarat + GORESAN BARU di samping gembok — harus TERLIHAT, verifikasi via stills. (Juga dicatat di SCRIPT.md, breakdown.ts, story.ts, comms/muse.md.)

## Dalil Cutaway — desain rig untuk Fase 2 (qa_edu_cutaway)

Diorama tiga petak kebun (Rajab: bibit, Sya'ban: disiram, Ramadan: panen) pada papan kebun + label "KATA ULAMA — BUKAN HADITS" yang MENYALA (stepped state change pada material emissive — memenuhi [EDU_MECHANISM_STATIC]) + teks "Senin-Kamis · Ayyamul Bidh" + backdrop musala ≥2 m + label ≥0,5 m font ≥40. TIDAK ADA otak/belt di rig ini (token terkait SKIP). Narasi N9 mengatakannya persis: "Kata ulama, Rajab bulan menanam, Sya'ban menyiram, Ramadan menuai" — ungkapan ulama (Abu Bakr al-Balkhi / Dzun-Nun al-Mishri), BUKAN hadits; JANGAN PERNAH bilang "Nabi bersabda" untuk ungkapan ini. Puasa Senin-Kamis dan Ayyamul Bidh = sunnah umum, BUKAN "puasa Rajab" khusus.

## Bases (posisi kunci — lihat breakdown.ts untuk daftar lengkap)

| Elemen | Posisi |
|---|---|
| Bedug musala | [4.0, 1.2, -21.0] (serambi musala, ujung utara lot; lot z -20.6..-14.4 — bedug 0.4 m di utara tepi lot, serambi menutupinya) |
| Pak RT | [3.0, 0, -20.0] |
| Pak Slamet | [2.0, 0, -19.0] |
| Pak Ustadz | [1.0, 0, -22.5] (jalan masuk dari [1.0, -21.0] selama S12) |
| Sarung ketinggalan | [3.8, 0.4, -20.5] (macro S8 — kain SAMA dengan sarung Pak Slamet) |
| Jejak sandal basah | [2.5, 0.3, -19.0] (macro S9, kaki tangga musala) |
| Musala (lot kanan) | [5.35, 0, -17.5] anchor terukur (pusat visual [7.71, -17.5]; hero lot x 3.25..7.45, z -20.6..-14.4) |
| Pos ronda | [4.4, 0, -27.2] (ujung utara jalan, struktur atap — dibangun world.ts, BUKAN prop clearance) |
| Jemuran sarung panjang | [4.8, 0, -23.0] (signature SitePlan, bahu timur utara) |
| Jemur gabah halaman | [5.4, 0, -25.4] (signature SitePlan, halaman timur utara) |
| Rak sandal santri | musala interior, lokal [2.5, 0, 1.5] (signature SitePlan) |
| Kotak loteng musala | musala interior, lokal [0, 2.6, -3.0] (loteng, lantai y 2.4) |
| Lampu sodium musala | [5.0, 2.0, -17.5] (warm half of light pair — sodium, BUKAN lampu gantung pagi) |
| Vista house | [6, 0, -32] |
| Papan kebun (cutaway) | [0, 1.2, -1.9] (diorama terpisah, koordinat lokal) |

## Movement (pergerakan aktor — lihat breakdown.ts actorMotions)

- **S12 (beat 8):** Pak Ustadz jalan di layar dari [1.0, -21.0] ke [1.0, -22.5] (walk, 1,5 m dalam 2,77 dtk) — KE ARAH kamera utara yang melihat ke SELATAN, wajah terlihat penuh selama shot (followTrackShot, offset z NEGATIF).
- **S15→S16 (beat 9→10):** Pak RT pindah dari jalan (cutaway selesai) ke musala interior + naik tangga loteng OFF-SCREEN selama dissolve 12f — bukan teleport di tengah shot.
- **S14–S15 (cutaway):** kamera mengorbit busur di sekitar papan kebun (S14: arc -0.35→0.1 rad, radius 3.0; S15: arc 0.1→0.35 rad, radius 4.2); label "KATA ULAMA — BUKAN HADITS" menyala bergiliran.

## Shot Matrix (19 shots — retimed dari voice/words.json take id_male_doc)

| Shot | Time/Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target |
|---|---|---|---|---|---|
| 1 | f0-f15 · 0.0-0.5 s | Pak RT (v3): [gasps] — audio tag saja, TANPA kata | Macro bedug berbunyi sendiri di serambi gelap (pemukul bergerak); teks layar "SIAPA YANG MUKUL BEDUG?" + overlay tipografi "KAMPUNG RAMADHAN" ~0,5-1 dtk; TIDAK ADA aktor di antara kamera macro dan bedug (L-035) | Tidak ada aktor di frame — tidak ada mulut yang perlu ditutup; narator diam (dash); gasp Pak RT off-screen | Macro close-up bedug (target muka bedug [3.85, 1.2, -21.0], kamera [1.2, 1.37, -21.5] — offset [-2.65, 0.17, -0.5], fov 40, drift push 0.05); cut-in opening (no incoming transition); DoF target muka bedug [3.85, 1.2, -21.0] cInf 8.5 |
| 2 | f15-f82 · 0.5-2.7 s | Pak RT (v3): "[gasps] Bedugnya... bunyi sendiri?!" | Pak RT CU kebangun panik, senter di tangan, menatap musala; muka + senter terbaca di cahaya sodium | Pak RT yang bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | CU drift + push, kamera [1.2, 1.5, -18.6] look [3.0, 1.45, -20.0] fov 38; dissolve 12f dari S1; DoF target wajah Pak RT [3.0, 1.45, -20.0] cInf 10.5 |
| 3 | f82-f169 · 2.7-5.6 s | Narator (v2): "Tiga malam berturut-turut, bedug musala bunyi jam dua pagi —" | Wide musala malam: Pak RT + bedug + jalan kampung + jemuran sarung + jemur gabah di belakang; setup misteri | Pak RT diam — mulut tertutup (dash); narator VO | Wide drift, kamera [0.5, 1.8, -17.5] look [3.0, 1.3, -21.0] fov 52; dissolve 8f dari S2 (same subject Pak RT, CU→wide); DoF target Pak RT + bedug [3.0, 1.3, -21.0] cInf 11.5 |
| 4 | f169-f236 · 5.6-7.9 s | Narator (v2): "tiap Pak RT sampai, suaranya berhenti," | Wide kedatangan: Pak RT sampai di musala kosong, senter menyapu serambi; pos ronda + jemuran di latar | Pak RT diam — mulut tertutup (dash); narator VO | Wide drift, kamera [0.0, 2.0, -16.0] look [3.0, 1.3, -21.0] fov 54; dissolve 8f dari S3 (same subject, wide→wide sudut beda); DoF target Pak RT [3.0, 1.3, -21.0] cInf 11.5 |
| 5 | f236-f296 · 7.9-9.9 s | Narator (v2): "musala kosong." | Medium kedatangan: Pak RT di musala kosong, lebih ketat dari S4 (size x1.44) supaya dissolve terasa | Pak RT diam — mulut tertutup (dash); narator VO | Medium drift, kamera [1.0, 1.6, -18.0] look [3.0, 1.35, -21.0] fov 44; dissolve 8f dari S4 (same subject, wide→medium); DoF target Pak RT [3.0, 1.35, -21.0] cInf 11.0 |
| 6 | f296-f422 · 9.9-14.1 s | Pak RT (v3): "[gasps] Pasti hantu penunggu musala! Bawa garam, pasang CCTV!" | Speaker MCU: Pak RT memegang kantong garam + HP bekas CCTV; muka panik yakin hantu | Pak RT yang bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | Speaker MCU (speakerCloseShot u=0: kamera [3.28, 1.40, -17.35] look [3.03, 1.32, -20.0] fov 42); dissolve 12f dari S5 (subject change); DoF target wajah Pak RT [3.0, 1.2, -20.0] cInf 10.5 |
| 7 | f422-f577 · 14.1-19.2 s | Pak Slamet (v3): "[gasps] Saya paling takut, Pak RT! Jangan tinggalin saya sendiri!" | Two-shot Pak Slamet + Pak RT (L-034 DIHITUNG: kepala Slamet [2.0, 1.42, -19.0] dan Pak RT [3.0, 1.45, -20.0] dari kamera [-0.5, 1.5, -14.5]: azimuth 29.05° vs 32.47°, separasi 3.42°; look azimuth 30.96° — Slamet -1.91° off-axis, Pak RT +1.51° off-axis; horizontal half-FOV fov 46 = 13.42° — kedua wajah + lebar kepala (~2.7° + ~2.1°) muat dengan margin ~11° tiap sisi; kepala rapat (jarak antar tepi ~1.0°) — VERIFIKASI di pre-viz, wajah Pak RT jangan sampai tertutup bahu Slamet) | Pak RT diam — mulut tertutup (dash) mendengarkan; Pak Slamet yang bicara (pura-pura takut) | Two-shot drift, kamera [-0.5, 1.5, -14.5] look [2.5, 1.42, -19.5] fov 46; dissolve 12f dari S6 (subject change Pak RT→Pak Slamet); DoF target kedua tokoh [2.5, 1.42, -19.5] cInf 10.5 |
| 8 | f577-f706 · 19.2-23.5 s | Narator (v2): "Petunjuknya aneh: sarung ketinggalan dekat bedug, jejak sandal basah di tangga." | Macro sarung ketinggalan di dekat bedug — sarung Pak Slamet (kain/pola SAMA dengan sarungnya di S7); petunjuk visual 1 | Tidak ada aktor di frame — tidak ada mulut yang perlu ditutup; narator VO | Macro close-up (target [3.8, 0.4, -20.5], kamera [2.6, 0.7, -20.8] — offset [-1.2, 0.3, -0.3], fov 40, drift push 0.05); dissolve 8f dari S7 (same beat, prop reveal); DoF target sarung [3.8, 0.4, -20.5] cInf 8.5 |
| 9 | f706-f791 · 23.5-26.4 s | Narator (v2): "Ketukannya makin rapi tiap malam — kayak orang latihan." | Macro jejak sandal basah di tangga musala; petunjuk visual 2 + petunjuk 3 (ketukan rapi = latihan) | Tidak ada aktor di frame — tidak ada mulut yang perlu ditutup; narator VO | Macro close-up (target [2.5, 0.3, -19.0], kamera [1.5, 0.7, -19.5] — offset [-1.0, 0.4, -0.5], fov 42, drift push 0.05); dissolve 8f dari S8 (same beat, prop reveal); DoF target jejak [2.5, 0.3, -19.0] cInf 8.5 |
| 10 | f791-f837 · 26.4-27.9 s | Pak RT (v3): "[gasps] HP ngerekam kosong, tapi bedugnya tetap bunyi!" (bagian 1) | Re-hook bagian 1: CU HP bekas — rekaman CCTV menunjukkan KOSONG; Pak RT memegang HP, muka panik | Pak RT yang bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | CU drift + push, kamera [2.5, 1.4, -19.0] look [3.0, 1.2, -20.0] fov 36; dissolve 12f dari S9 (subject change); DoF target Pak RT + HP [3.0, 1.2, -20.0] cInf 10.5 |
| 11 | f837-f900 · 27.9-30.0 s | Pak RT (v3): "...tapi bedugnya tetap bunyi!" (bagian 2 — punch "bunyi!" f885) | Re-hook bagian 2: bedug berbunyi LAGI, close-up, tidak ada siapa-siapa di sana | Tidak ada aktor di frame — tidak ada mulut yang perlu ditutup; narasi Pak RT berlanjut sebagai VO atas macro bedug | Macro close-up bedug (target [3.85, 1.2, -21.0], kamera [1.85, 1.4, -21.4] — offset [-2.0, 0.2, -0.4], fov 38, drift push 0.05); dissolve 8f dari S10 (same line, prop reveal); DoF target muka bedug [3.85, 1.2, -21.0] cInf 8.5 |
| 12 | f900-f983 · 30.0-32.8 s | Pak Ustadz (v3): "[chuckles] Bedug itu tradisi bangunin sahur." (bagian 1) | Pak Ustadz jalan masuk dari selatan [1.0, -21.0]→[1.0, -22.5] sambil bicara, KE ARAH kamera (followTrack, kamera utara melihat ke SELATAN — cross-axis; wajah terlihat penuh) | Pak RT diam — mulut tertutup (dash) di luar frame mendengarkan; Pak Ustadz yang bicara | Follow-track drift, kamera [0.5, 1.4, -24.5] look [1.0, 1.15, -20.7] fov 46 (u=0; kamera ikut aktor ke selatan); dissolve 12f dari S11 (subject change); DoF target Pak Ustadz [1.0, 1.4, -22.5] cInf 10.5 |
| 13 | f983-f1071 · 32.8-35.7 s | Pak Ustadz (v3): "Rajab ini waktunya latihan." (bagian 2) | Pak Ustadz CU lebih ketat (size x2.58 vs S12) — ajaran mendarat; Pak RT mendengarkan di luar frame (terukur 22.6° off-axis vs half-FOV 9.16° — TIDAK di frame, bukan "tepi frame" seperti komentar story.ts; dicatat, tidak dipindah) | Pak RT diam — mulut tertutup (dash) di luar frame; Pak Ustadz yang bicara | CU drift, kamera [1.0, 1.5, -24.8] look [1.0, 1.4, -22.5] fov 32; dissolve 8f dari S12 (same subject, medium→CU); DoF target Pak Ustadz [1.0, 1.4, -22.5] cInf 10.5 |
| 14 | f1071-f1198 · 35.7-39.9 s | Narator (v2): "Kata ulama, Rajab bulan menanam, Sya'ban menyiram, Ramadan menuai —" (bagian 1) | Dalil Cutaway: tiga petak kebun (Rajab bibit, Sya'ban disiram, Ramadan panen) di papan kebun; label "KATA ULAMA — BUKAN HADITS" mulai menyala; kamera orbit paruh busur pertama | Tidak ada karakter di frame — tidak ada mulut yang perlu ditutup; narator VO | Cutaway broll orbit (arc -0.35→0.1 rad, radius 3.0, kamera u=0 [-1.03, 2.25, 0.92] look [0, 1.65, -1.9] fov 38); dissolve 12f dari S13 (lokasi ganti jalan→diorama); DoF target papan kebun [0, 1.2, -1.9] cInf 10.0 |
| 15 | f1198-f1286 · 39.9-42.9 s | Narator (v2): "latihannya puasa Senin-Kamis dan Ayyamul Bidh." (bagian 2) | Dalil Cutaway: label "KATA ULAMA — BUKAN HADITS" menyala penuh + teks "Senin-Kamis · Ayyamul Bidh" terbaca; paruh busur kedua | Tidak ada karakter di frame — tidak ada mulut yang perlu ditutup; narator VO | Cutaway broll orbit (arc 0.1→0.35 rad, radius 4.2, kamera u=0 [0.42, 2.25, 2.08] look [0, 1.65, -1.9] fov 38); dissolve 8f dari S14 (same subject, orbit lanjut); DoF target papan kebun [0, 1.2, -1.9] cInf 10.0 |
| 16 | f1286-f1383 · 42.9-46.1 s | Narator (v2): "Naik loteng cari hantunya, Pak RT malah nemu kotak terkunci." | Musala interior: Pak RT naik tangga loteng, senter di tangan, menatap ke atas ke arah kotak; tangga + loteng terbaca | Pak RT diam — mulut tertutup (dash); narator VO | Medium drift interior, kamera [0, 1.5, 1.5] look [0, 1.8, -1.0] fov 40; dissolve 12f dari S15 (lokasi ganti diorama→interior); DoF target Pak RT + tangga [0, 1.8, -1.0] cInf 10.5 |
| 17 | f1383-f1459 · 46.1-48.6 s | Narator (v2): "Gembok berdebu tebal, ..." (bagian 1) | Loteng medium: Pak RT di tangga loteng menatap kotak kayu berdebu bergembok tua; kotak + gembok terbaca | Pak RT diam — mulut tertutup (dash); narator VO | Medium drift loteng, kamera [0, 2.0, 0.5] look [0, 2.6, -3.0] fov 44; dissolve 8f dari S16 (same subject kotak, medium→medium); DoF target kotak [0, 2.6, -3.0] cInf 10.5 |
| 18 | f1459-f1516 · 48.6-50.5 s | Narator (v2): "...tapi ada goresan baru —" (bagian 2) | Box CU parallax reveal: gembok + GORESAN BARU di sampingnya harus TERBACA; tepi loteng / tangga menyapu foreground saat reveal | Pak RT diam — mulut tertutup (dash) di luar frame; narator VO | Parallax reveal (foreground_frame): slide lateral ±0.4 m, kamera [-0.4, 2.35, 0.5]→[0.4, 2.35, 0.5], look terkunci [0, 2.6, -3.0] fov 46; dissolve 12f dari S17 (subject change medium→CU reveal); DoF target kotak [0, 2.6, -3.0] cInf 10.0 |
| 19 | f1516-f1580 · 50.5-52.7 s | Narator (v2): "ada yang nyoba buka kotak ini. Isinya apa? Komen tebakan kalian!" (bagian 3) | Scratch + CTA: close-up kotak terkunci + gembok berkarat + goresan baru; teks layar "ISINYA APA? KOMEN TEBAKAN KALIAN"; frame terakhir = kotak, TANPA fade | Pak RT diam — mulut tertutup (dash) di luar frame; narator VO | CU drift loteng, kamera [0, 2.2, -1.0] look [0, 2.6, -3.0] fov 36; dissolve 8f dari S18 (same subject kotak); DoF target kotak [0, 2.6, -3.0] cInf 10.0 |

## On-screen text (Fase 2 — Remotion overlay / signBoardTex)

- S1: teks layar "SIAPA YANG MUKUL BEDUG?" + overlay tipografi "KAMPUNG RAMADHAN" (~0,5-1 dtk).
- S14–S15: judul cutaway + tiga petak kebun (Rajab / Sya'ban / Ramadan) + "KATA ULAMA — BUKAN HADITS" + "Senin-Kamis · Ayyamul Bidh".
- S19: "ISINYA APA? KOMEN TEBAKAN KALIAN".

## Kualitas (user 2026-12-09 07:53 WIB: "buat dengan perfect")

- **DoF target 0,35–0,60** (ep 2: 0,69 — DofStop di setiap pergantian scene, L121): cInf macro 8,5; wajah 10,5; wide 11,5 — target ~0,45–0,55 bila metrik linear terhadap cInf; VERIFIKASI di pre-viz/stills Fase 2, bukan asumsi.
- **Pops minimal** (ep 2: 26 frame): tanpa fade-from-black di opener (S1 cut-in langsung); transisi Rule B dissolve 12f/8f; tidak ada `cut` di Fase 1.
- **Tidak ada sign/prop terpotong di tepi frame** (ep 1: sign S9 terpotong): semua papan/label diframe penuh dengan margin — S14–S15 radius orbit 3,0/4,2 supaya papan kebun tidak terpotong.
- **L-034:** S7 two-shot dihitung (separasi 3,42° vs horizontal FOV 26,84° — muat, tapi kepala rapat; verifikasi pre-viz).
- **L-035:** S1 + S11 macro bedug tanpa aktor di antara kamera dan bedug (Pak RT masuk di S2; S11 tanpa aktor — narasi Pak RT jadi VO atas macro).
- **L-036:** speakingActor pos tidak diubah antar entry yang berbagi boundary frame (Pak RT [3.0, -20.0] konsisten di beat 1/2/3/7; Pak Ustadz [1.0, -22.5] konsisten di beat 8).
- **MALAM HARUS TETAP TERBACA:** lampu sodium musala + senter Pak RT + lampu pos ronda sebagai key light; wajah JANGAN jadi blob gelap (residual ep 2 S16) — verifikasi di pre-viz S1/S7/S12.
