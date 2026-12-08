# BLUEPRINT — Pak RT Nyari Ritual Rajab

- Episode: `pak-rt-cari-ritual-rajab` (Pak RT Nyari Ritual Rajab) — 1 Rajab 1448H, tayang 10–11 Des 2026.
- Format: `paradox_explainer` (11–13 lines, 18–21 shots, 55–70 s, 1–3 locations, exactly 1 cutaway single_mid at 50–72%, cast 3–6, narrator_vo, endings callback/moral_line, hooks paradox/number_shock/question). Hook: `question`. Ending: `callback` (final beat returns to the same pos ronda board with the new paper + CTA text). Look: `golden_warm` (pagi buta, lampu teras kuning + langit fajar ungu). World: `street_kampung`. Narrator: `id_male_warm` (v2).
- Voice: TAKE 6 FINAL — 150 script words / 153 aligner words, 13 lines, 21 shots, TOTAL 1937 f = 64.57 s @30fps, 2.37 w/s. Words start at f0 (NO leading silence — hook detik 1-2). `[ACTING PASS]` (spread 22.4%, 5 audio tags, max_gap 1.00 s = tag audio, not dead air).
- Cutaway: exactly 1, shots S13–S14, starts f1022/1937 = 52.8% (format band 50–72%). Dalil Cutaway (visualisasi ayat/hadits, BUKAN mekanisme sains).
- Transitions (Rule B): dissolve 12f on scene/subject change, 8f same-subject continuations, `cut` ONLY S4 (same subject Pak RT, CU→crash-zoom) and S9 (same subject Pak Darto, CU→medium with drift push).
- Time: ONE morning (pagi buta, 05:30), NO timeJump. Cross-axis: S21 camera north [0.5, 1.8, -22.6] looking south down the street.

## MISTERI A — JANGAN DIUNGKAP DI EPISODE INI (jawaban untuk episode 2)

Siapa yang nempelin kertas "RITUAL RAJAB"? **Ternyata Pak RT sendiri yang nulis waktu ketiduran di pos ronda malam sebelumnya.** (Juga dicatat di story.ts, breakdown.ts, comms/muse.md.)

Petunjuk yang disebar (adil — penonton BISA menebak, tapi jawaban tidak dibocorkan):
1. **Visual S1/S2 + S19/S20:** tulisan tangan di kertas "RITUAL RAJAB" mirip coretan Pak RT di papan "JADWAL RONDA" yang dipasang 0,7 m di sebelahnya; spidol pos ronda tergantung di papan (tutupnya hilang) — spidol yang sama yang menulis kertas itu.
2. **Dialog L7 (S11):** tuduhan Pak RT ke Pak Darto tidak berdasar — Pak Darto cuma menjawab waktu ditanya (L5 adalah jawaban, bukan inisiatif). Detektif salah nebak #1.
3. **Dialog L13 (S20, petunjuk penentu, diucapkan eksplisit di CTA):** "Petunjuk: semalam Pak RT ketiduran di pos ronda."

## Dalil Cutaway — desain rig untuk Fase 2 (qa_edu_cutaway)

Diorama kalender 12 bulan (4 petak bulan haram — Dzulqaidah, Dzulhijjah, Muharram, Rajab — MENYALA BERGILIRAN = stepped state change pada material emissive) + cincin sorot kuning berputar pelan di atas kalender (rotasi kontinu) + backdrop langit gradien ≥2 m + label ≥0,5 m font ≥40 (judul, nama 4 bulan, teks ayat QS At-Taubah 9:36, nomor hadits Bukhari 4662 / Muslim 1679). TIDAK ADA otak/belt di rig ini (token terkait SKIP). Teks ayat di layar HARUS cocok kata-per-kata dengan riset §4.1; narasi L9 hanya menyampaikan maknanya. Caption cutaway (Fase 2): "Tidak ada puasa/shalat khusus Rajab — Ibn Uthaymin" (poin yang dipotong dari L10 demi budget kata, tetap hidup sebagai teks layar).

Dalil yang dipakai (dari `~/workspace/viral-kampung/riset-ramadhan-edukasi.md` §4 — JANGAN mengarang nomor hadits):
- QS At-Taubah 9:36 SHAHIH — "Sesungguhnya bilangan bulan di sisi Allah ialah dua belas bulan… di antaranya ada empat bulan haram." (terjemahan Kemenag, tampil sebagai teks layar di cutaway, tidak diucapkan verbatim).
- Hadits Abu Bakrah, HR Bukhari 4662, Muslim 1679 SHAHIH — empat bulan haram: Dzulqaidah, Dzulhijjah, Muharram, Rajab Mudhar.
- "Dosa lebih berat, pahala lebih besar" di bulan haram (Tafsir Ibnu Katsir atas QS 9:36; As-Sa'di).
- TIDAK ada ritual khusus Rajab (Ibn Uthaymin); puasa Senin-Kamis/Ayyamul Bidh = sunnah umum, bukan "puasa Rajab".
- Doa Rajab ("Allahumma barik lana…") DHAIF — TIDAK dipakai di episode ini.

## Bases (posisi kunci — lihat breakdown.ts untuk daftar lengkap)

| Elemen | Posisi |
|---|---|
| Papan pos ronda | [4.2, 0, -21.5] (bahu timur utara, menghadap barat) |
| Kertas "RITUAL RAJAB???" | [4.2, 1.6, -21.5] (menempel di papan) |
| Jadwal ronda (tulisan Pak RT) | [4.2, 1.6, -22.2] (0,7 m di utara kertas) |
| Spidol pos ronda | [3.7, 1.2, -21.5] (tergantung di papan, 0,5 m di depan muka papan) |
| Papan baru "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL" | [4.2, 1.55, -20.8] (di samping kertas, 0,7 m di selatan) |
| Pak RT (papan) | [3.2, 0, -21.0] |
| Pak RT (jalan) | [0.8, 0, -18.0] |
| Pak RT (lapak) | [-2.4, 0, -18.2] |
| Bu RT (teras) | [-3.4, 0, -17.5] |
| Lapak sayur keliling | [-4.2, 0, -19.5] (bahu barat) |
| Pak Darto (lapak) | [-2.4, 0, -19.0] |
| Pak Ustadz (papan) | [1.2, 0, -22.5] |
| Rumah Pak RT | [5.7, 0, -15.5] (lot kanan) |
| Portal satpam | [0, 0, -23.0] (melengkung di atas jalan) |
| Papan iuran warga | [-3.8, 0, -14.0] |
| Vista house | [-8, 0, -29] |
| Lampu teras kuning | [5.2, 2.2, -15.5] |
| Kalender dalil (cutaway) | [0, 0, -2.0] (diorama terpisah) |

## Movement (pergerakan aktor — lihat breakdown.ts actorMotions)

- **S5 (beat 3):** Pak RT jalan di layar dari [0.8, -18.0] ke [-2.0, -17.9] (follow-track, 2,8 m dalam 2,4 dtk). Langkah terakhir ke Bu RT [-2.5, -17.8] tertutup cut S5→S6 (off-screen).
- **S12 (beat 8):** Pak Ustadz masuk lewat portal dari [1.2, -24.5] ke [1.2, -22.5] (walk, 4,3 dtk) — lewat di bawah lengkung portal.
- **S15→S16 (beat 10→11):** Pak RT pindah dari lapak [-2.4, -18.2] kembali ke papan [3.2, -21.0] OFF-SCREEN selama dissolve 12f — bukan teleport di tengah shot.
- **S13–S14 (cutaway):** kamera mengorbit setengah busur di sekitar kalender (arc -0.35→0.35 rad); petak bulan haram menyala bergiliran; cincin sorot berputar kontinu.

## Shot Matrix (21 shots — retimed dari voice/words.json take 6 FINAL)

| Shot | Time/Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target |
|---|---|---|---|---|---|
| 1 | f0-f48 · 0.0-1.6 s | Narator (v2): "Di papan pos ronda pagi ini — ada" | Kertas "RITUAL RAJAB???" mengisi frame; Pak RT menatap kertas dengan muka tegang dari bahu kamera | Pak RT diam — mulut tertutup (dash) saat narator bicara; hanya mata menatap kertas | Macro close-up kertas; cut-in opening (no incoming transition); DoF target kertas [4.05, 1.6, -21.5] cInf 10.5 |
| 2 | f48-f105 · 1.6-3.5 s | Narator (v2): "kertas yang tidak ada kemarin." | Pak RT CU menatap tegang ke arah kertas di tepi frame; kertas terbaca di tepi | Pak RT diam — mulut tertutup (dash); narator VO, bukan dia yang bicara | CU drift; dissolve 12f dari S1; DoF target wajah Pak RT [3.2, 1.45, -21.0] cInf 13.0 |
| 3 | f105-f189 · 3.5-6.3 s | Pak RT (v3): "[gasps] Ritual Rajab? Puasa sepuluh hari," | Pak RT memegang kertas dan membacanya; mata turun ke daftar, papan di belakangnya | Pak RT bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | Medium drift; dissolve 12f dari S2; DoF target Pak RT + kertas [3.6, 1.5, -21.3] cInf 13.0 |
| 4 | f189-f257 · 6.3-8.6 s | Pak RT (v3): "salat dua belas rakaat?!" | Pak RT kaget — mata membelalak, kertas terangkat; crash-zoom ke wajahnya | Pak RT bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | Crash-zoom 54→36 fov; cut dari S3 (same subject, size change + crash-zoom); DoF target wajah Pak RT [3.2, 1.45, -21.0] cInf 13.0 |
| 5 | f257-f328 · 8.6-10.9 s | Narator (v2): "Pak RT yakin dia ketinggalan ritual wajib." | Pak RT berjalan di jalan kampung menuju Bu RT; kamera mengikuti dari samping | Pak RT diam — mulut tertutup (dash) saat berjalan; narator VO | Follow-track walk; dissolve 12f dari S4; DoF target Pak RT berjalan [0.8, 1.4, -18.0] cInf 13.0 |
| 6 | f328-f379 · 10.9-12.6 s | Narator (v2): "Maka dia keliling kampung bertanya." | Pak RT tiba di teras Bu RT; two-shot Bu RT + Pak RT, papan iuran di frame | Pak RT dan Bu RT diam — mulut tertutup (dash); narator VO | Two-shot drift; dissolve 8f dari S5; DoF target kedua tokoh [-2.9, 1.4, -17.6] cInf 13.0 |
| 7 | f379-f451 · 12.6-15.0 s | Bu RT (v3): "Puasa sepuluh hari berturut-turut, Pak!" | Bu RT CU menjawab dengan yakin; Pak RT di tepi frame mendengarkan sambil mencatat | Pak RT diam — mulut tertutup (dash) mendengarkan; Bu RT yang bicara | CU drift; dissolve 8f dari S6; DoF target wajah Bu RT [-3.4, 1.4, -17.5] cInf 12.0 |
| 8 | f451-f521 · 15.0-17.4 s | Pak Darto (v3): "[excited] Salat dua belas rakaat malam pertama!" | Pak Darto CU di lapak sayur, antusias; sayuran lapak terbaca di bawah frame | Pak RT diam — mulut tertutup (dash) di tepi frame mendengarkan; Pak Darto yang bicara | CU drift; dissolve 12f dari S7; DoF target wajah Pak Darto [-2.4, 1.4, -19.0] cInf 12.0 |
| 9 | f521-f623 · 17.4-20.8 s | Pak Darto (v3): "Terus makan kurma tujuh biji tengah malam!" | Pak Darto medium — Pak Darto + sisi dekat lapak + keranjang kurma terbaca; dia menunjuk keranjang | Pak RT diam — mulut tertutup (dash) di tepi frame; Pak Darto yang bicara | Medium drift; cut dari S8 (same subject, size change + drift); DoF target lapak [-3.1, 1.3, -19.2] cInf 13.0 |
| 10 | f623-f738 · 20.8-24.6 s | Narator (v2): "Dilarang potong kuku sebulan? Daftarnya sudah sepanjang lengan!" | Pak RT membuka gulungan daftar panjang (HeldProp kertas) di lapak; ujung jauh menjuntai ke tanah | Pak RT diam — mulut tertutup (dash); narator VO yang bicara, bukan dia | Medium drift; dissolve 12f dari S9; DoF target Pak RT + daftar [-2.4, 1.2, -18.2] cInf 13.0 |
| 11 | f738-f888 · 24.6-29.6 s | Pak RT (v3): "[whispers] Pasti ini ulah Pak Darto! Cuma dia yang hafal ritual aneh-aneh begini!" | Pak RT menuduh sambil menunjuk Pak Darto (Dutch tilt); Pak Darto di sampingnya bingung | Pak Darto diam — mulut tertutup (dash) bingung dituduh; Pak RT yang bicara | Dutch-tilt reaction; dissolve 8f dari S10; DoF target wajah Pak RT [-2.4, 1.45, -18.2] cInf 13.0 |
| 12 | f888-f1022 · 29.6-34.1 s | Pak Ustadz (v3): "[chuckles] Pak RT, Rajab istimewa bukan karena ada ritual rahasia." | Pak Ustadz masuk lewat portal dan berhenti di jalan utara; portal membingkainya | Pak RT diam — mulut tertutup (dash) mendengarkan di tepi frame; Pak Ustadz yang bicara | Medium drift; dissolve 12f dari S11; DoF target Pak Ustadz [1.2, 1.4, -22.5] cInf 13.0 |
| 13 | f1022-f1164 · 34.1-38.8 s | Narator (v2): "Dalam Al-Qur'an, Allah menyebut empat bulan haram — Rajab salah satunya." | Dalil Cutaway: kalender 12 bulan, petak bulan haram mulai menyala bergiliran; cincin sorot berputar | Tidak ada karakter di frame — tidak ada mulut yang perlu ditutup (dash n/a); narator VO | Cutaway broll orbit (arc -0.35→0.1 rad); dissolve 12f dari S12; DoF target kalender [0, 1.65, -2.0] cInf 12.0 |
| 14 | f1164-f1256 · 38.8-41.9 s | Narator (v2): "Di bulan haram, dosa lebih berat, pahala lebih besar." | Dalil Cutaway: keempat petak haram menyala, Rajab disorot cincin emas; papan ayat QS 9:36 terbaca | Tidak ada karakter di frame — tidak ada mulut yang perlu ditutup (dash n/a); narator VO | Cutaway broll orbit (arc 0.1→0.35 rad); dissolve 8f dari S13; DoF target kalender [0, 1.65, -2.0] cInf 12.0 |
| 15 | f1256-f1386 · 41.9-46.2 s | Pak Ustadz (v3): "Cuma dua: perbanyak amal baik, jangan zalimi diri sendiri." | Pak Ustadz CU — ajaran mendarat; Pak RT di tepi frame mendengarkan, daftar masih di tangannya | Pak RT diam — mulut tertutup (dash) mendengarkan; Pak Ustadz yang bicara | CU drift; dissolve 12f dari S14; DoF target Pak Ustadz [1.2, 1.4, -22.5] cInf 13.0 |
| 16 | f1386-f1452 · 46.2-48.4 s | Pak RT (v3): "Baik! Daftar ritual saya buang —" | Pak RT kembali di papan (pindah off-screen saat dissolve); dia merobek daftar panjang | Pak RT bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | Medium drift; dissolve 12f dari S15; DoF target Pak RT [3.2, 1.3, -21.0] cInf 13.0 |
| 17 | f1452-f1587 · 48.4-52.9 s | Pak RT (v3): "ganti papan baru: banyakin baik, kurangin nakal!" | Parallax reveal papan baru "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL"; Pak RT mundur bangga | Pak RT bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | Parallax reveal; dissolve 8f dari S16; DoF target papan baru [4.05, 1.5, -20.8] cInf 12.0 |
| 18 | f1587-f1727 · 52.9-57.6 s | Pak RT (v3): "[laughs] Pasti Bu RT yang nempelin! Tulisannya rapi, kayak tulisan Bu RT!" | Pak RT tertawa menunjuk ke selatan (rumah Bu RT, off-frame); salah nebak #2 | Pak RT bicara; Bu RT off-frame — mulutnya tidak terlihat (dash) | Medium drift; dissolve 12f dari S17; DoF target Pak RT [3.2, 1.4, -21.0] cInf 13.0 |
| 19 | f1727-f1780 · 57.6-59.3 s | Narator (v2): "Siapa yang nempelin kertas itu?" | Kertas "RITUAL RAJAB???" macro lagi — kini sebagai pertanyaan, bukan pernyataan | Pak RT diam — mulut tertutup (dash) di luar frame; narator VO | Macro close-up kertas; dissolve 12f dari S18; DoF target kertas [4.05, 1.6, -21.5] cInf 10.5 |
| 20 | f1780-f1876 · 59.3-62.5 s | Narator (v2): "Petunjuk: semalam Pak RT ketiduran di pos ronda." | Visual petunjuk: kertas + jadwal ronda + spidol berdampingan di papan; penonton bisa membandingkan tulisan | Pak RT diam — mulut tertutup (dash) di luar frame; narator VO | Medium drift; dissolve 8f dari S19; DoF target papan + kertas [4.1, 1.4, -21.5] cInf 12.0 |
| 21 | f1876-f1937 · 62.5-64.6 s | Narator (v2): "Komen tebakan kalian — jawabannya besok!" | Wide cross-axis ke selatan: papan + Pak RT + seluruh jalan klaster; teks layar CTA | Pak RT diam — mulut tertutup (dash) menunggu tebakan; narator VO | Wide drift cross-axis; dissolve 12f dari S20; DoF target Pak RT + jalan [2.0, 1.4, -16.0] cInf 14.0 |

## On-screen text (Fase 2 — Remotion <Text>/signBoardTex)

- S1/S19: kertas "RITUAL RAJAB???" + daftar ritual (wajib terbaca di piksel — verifikasi glyph high-magnification, L060; JANGAN mirror).
- S17: papan baru "RAJAB: BANYAKIN BAIK, KURANGIN NAKAL".
- S13–S14: judul cutaway + nama 4 bulan haram + teks ayat QS At-Taubah 9:36 (Kemenag) + "HR Bukhari 4662, Muslim 1679" + caption "Tidak ada puasa/shalat khusus Rajab — Ibn Uthaymin".
- S20: "PETUNJUK: SEMALAM PAK RT KETIDURAN DI POS RONDA".
- S21: "SIAPA YANG NEMPELIN KERTAS INI? KOMEN TEBAKAN KALIAN — JAWABANNYA BESOK".
