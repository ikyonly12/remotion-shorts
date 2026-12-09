# BLUEPRINT — Pak RT Yang Nulis Sendiri?! (REWORK FORMULA, 2026-12-09)

- Episode: `pak-rt-yang-nulis-sendiri` (PAK RT YANG NULIS SENDIRI?!) — tayang 11 Des 2026.
- Format: `micro_series_cliffhanger` (7–11 lines, 12–18 shots, 50–52 s, 1–3 locations, 0–1 cutaway at 40–80%, cast 2–5, narrator_vo, endings cliffhanger, hooks result_first). Hook: `result_first` (buka dengan hasil: macro DUA kertas berdampingan — kertas "RITUAL RAJAB" + papan "JADWAL RONDA", tulisan SAMA PERSIS — + gasp Pak RT). Ending: `cliffhanger` (kotak terkunci di loteng musala + CTA tebak). Look: `fresh_green_daylight` (pagi cerah, kabut pagi biru menipis; pasangan cahaya SitePlan: "lampu gantung mushola" / "kabut pagi biru"). World: `street_kampung` (SitePlan nyata: kampung_pesantren_masjid + kampung_pinggir_rel). Narrator: **`id_male_casual` (v2, REWORK — rotasi dari id_male_warm ep 1; qa_story_variety HIJAU)**.
- Voice: TAKE 3 FINAL — 107 script words / 111 aligner words, 10 lines, 17 shots, TOTAL 1599 f = 53.29 s @30fps, 2.10 w/s. Words start at f15 (0.50 s) — f0–f15 hanya audio [gasps] N1 (hook flash macro, tanpa kata). `[ACTING PASS]` kecuali `[ACTING_WPS]` 2.10 < 2.3 (lihat SCRIPT.md CATATAN PACING — konflik Opsi A, dilaporkan). 5 audio tags, max_gap 0.72 s = laugh tag N5, not dead air.
- Cutaway: exactly 1, shots S12–S13, starts f1131/1599 = 70.7% (format band 40–80%). Dalil Cutaway (visualisasi doa + status dhaif, BUKAN mekanisme sains).
- Transitions (Rule B): dissolve 12f on scene/subject/time change, 8f same-subject continuations, `cut` ONLY S6 (same subject Pak RT, flashback wide→CU sleep-writing + push) and S11 (same subject Pak Ustadz, medium→CU + push).
- Time: SATU pagi + FLASHBACK semalam (S5–S7, night). timeJump: true on shots S5 (day→night, kata "Semalam") and S8 (night→day, kembali ke masa kini) — G14 [TIME_JUMP_UNMARKED]/[TIME_SKIP_UNMARKED] requires the marker on BOTH jumps. Cross-axis: S10–S11 camera north [1.0, 1.6, -26.5] looking SOUTH down the street (Pak Ustadz + pos ronda + jalan di belakangnya).

## JAWABAN MISTERI EP 1 — DIUNGKAP DI EPISODE INI

Siapa yang nempelin kertas "RITUAL RAJAB"? **Pak RT sendiri yang nulis waktu ketiduran di pos ronda malam sebelumnya, ngigau sambil nulis pakai spidol pos ronda.** (Juga dicatat di SCRIPT.md, breakdown.ts, story.ts, comms/muse.md.)

Pencocokan 3 petunjuk ep 1 (adil — penonton BISA menebak):
1. **Visual S1 + S2 + S7:** tulisan tangan di kertas "RITUAL RAJAB" SAMA PERSIS dengan coretan Pak RT di papan "JADWAL RONDA" 0,7 m di sebelahnya — S1 menunjukkan keduanya berdampingan sejak FRAME 1; spidol pos ronda tergantung di papan (tutupnya hilang) — spidol yang sama yang menulis kertas itu.
2. **Dialog N3 + visual S5–S7:** spidol yang dipakai = spidol pos ronda (S7: spidol di tangan Pak RT yang tertidur, tutupnya hilang — sama seperti di ep 1 S18).
3. **Dialog N3 (eksplisit):** "Semalam dia ketiduran di pos ronda." — petunjuk penentu ep 1 (L13 ep 1) kini dikonfirmasi sebagai fakta.

## MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM, jangan diungkap)

Pas bersih-bersih musala, Pak RT nemu kotak terkunci di loteng — berdebu, gembok tua berkarat, label pudar yang TIDAK terbaca (sengaja — petunjuk, bukan jawaban). **Jawaban (misteri semusim): surat + checklist persiapan Ramadan dari generasi dulu. Tiap episode 1 petunjuk; kotak baru dibuka pas awal Ramadan (8 Feb 2027).** (Juga dicatat di SCRIPT.md, breakdown.ts, story.ts, comms/muse.md.) JANGAN pakai lampion (user menolak 2026-12-08 18:57 WIB). Bedug + kurma = cadangan, tidak dipilih.

## Dalil Cutaway — desain rig untuk Fase 2 (qa_edu_cutaway)

Diorama papan doa: teks doa "Allahumma barik lana fi Rajab wa Sya'ban wa ballighna Ramadan" + label status "DHAIF — kata para ulama" yang MENYALA BERGILIRAN (stepped state change pada material emissive) + nomor riwayat (Musnad Ahmad 2346, At-Thabrani Al-Ausath 3939) + backdrop musala ≥2 m + label ≥0,5 m font ≥40 (judul, teks doa, status dhaif, nomor riwayat). TIDAK ADA otak/belt di rig ini (token terkait SKIP). Teks doa di layar HARUS cocok kata-per-kata dengan riset §4.3; narasi N8 hanya menyampaikan statusnya.

Dalil yang dipakai (dari `~/workspace/viral-kampung/riset-ramadhan-edukasi.md` §4.3 — JANGAN mengarang nomor hadits):
- Doa Rajab: "Allahumma barik lana fi Rajab wa Sya'ban wa ballighna Ramadan" (Anas bin Malik; Musnad Ahmad 2346, At-Thabrani Al-Ausath 3939). Status: **DHAIF** (An-Nawawi, Al-Adhkar hlm. 189; Ibnu Rajab, Latha'if Al-Ma'arif hlm. 121; Al-Albani, Dha'if Al-Jami' 4395). Boleh dibaca sebagai doa, BUKAN hadits shahih.
- "Harus dibaca tujuh kali" (N6) adalah **KARANGAN PAK RT yang panik** — bukan ajaran. Pak Ustadz (N7) + narator (N8) langsung meluruskannya.
- Rajab bulan haram (QS 9:36; Bukhari 4662 / Muslim 1679) — sudah dipakai ep 1; di episode ini cukup disinggung lewat konteks, JANGAN diulang jadi beat utama.

## Bases (posisi kunci — lihat breakdown.ts untuk daftar lengkap)

| Elemen | Posisi |
|---|---|
| Papan pos ronda | [4.0, 0, -21.0] (bahu timur utara, menghadap barat) |
| Kertas "RITUAL RAJAB" | [4.0, 1.6, -21.0] (menempel di papan) |
| Jadwal ronda (tulisan Pak RT) | [4.0, 1.6, -21.6] (0,6 m di utara kertas — S1 FIX Fase 2, 2026-12-09: was 0,7 m) |
| Titik tengah dua kertas (target macro S1) | [3.85, 1.6, -21.3] (S1 FIX: kamera mundur ke 2,70 m, offset [-2.65, 0.17, -0.5]) |
| Spidol pos ronda | [3.2, 1.2, -20.5] (tergantung di papan, 0,8 m di depan muka papan, tutup hilang, ujung selatan papan) |
| Meja ronda | [3.5, 0, -19.3] (meja kecil 1,7 m di selatan papan) |
| Pak RT (papan) | [3.0, 0, -21.0] |
| Pak RT (tidur, flashback) | [3.0, 0, -19.3] (terlelap di meja ronda) |
| Bu RT (teras) | [4.5, 0, -17.0] (sisi rumah timur) |
| Pak RT (dengar, di Bu RT) | [2.8, 0, -17.5] (tepi jalan timur) |
| Pak Darto (tertawa visual) | [2.0, 0, -18.5] |
| Pak Ustadz (jalan utara) | [1.0, 0, -22.5] (masuk dari [1.0, -24.0]) |
| Musala (lot kanan) | [5.4, 0, 2.5] (hero lot x 2.3..8.5, z -0.6..5.6) |
| Jemuran sarung panjang | [4.6, 0, -14.0] (signature SitePlan, sisi timur) |
| Rak sandal santri | musala interior, lokal [2.5, 0, 1.5] |
| Kotak loteng musala | musala interior, lokal [0, 2.6, -3.0] (loteng, lantai y 2.4) |
| Lampu gantung mushola | [5.0, 2.4, 2.5] (warm half of light pair) |
| Vista house | [6, 0, -34] |
| Papan doa (cutaway) | [0, 0, -2.0] (diorama terpisah, koordinat lokal) |

## Movement (pergerakan aktor — lihat breakdown.ts actorMotions)

- **S10 (beat 7):** Pak Ustadz jalan di layar dari [1.0, -24.0] ke [1.0, -22.5] (walk, 1,5 m dalam 3,83 dtk) — menjauh dari kamera utara, masuk ke mark-nya sambil bicara.
- **S7→S8 (beat 4→5):** kembali ke pagi — Pak RT pindah dari meja ronda (tidur) ke posisi dengar di Bu RT [2.8, -17.5] OFF-SCREEN selama dissolve 12f — bukan teleport di tengah shot.
- **S9→S10 (beat 6→7):** Pak RT pindah dari papan [3.0, -21.0] ke posisi dengar [3.0, -21.0] (tetap di papan, mendengarkan Pak Ustadz) — tidak ada pindah; Pak Ustadz yang masuk.
- **S12–S13 (cutaway):** kamera mengorbit setengah busur di sekitar papan doa (arc -0.35→0.35 rad); label "DHAIF" menyala bergiliran; lalu pan ke placard status.
- **S13→S14 (cutaway→musala):** lokasi ganti (diorama→interior) — dissolve 12f; Pak RT sudah di musala (pindah off-screen).

## Shot Matrix (17 shots — retimed dari voice/words.json take 3 FINAL)

| Shot | Time/Frames | Speaker & Spoken Words | Subject & Sightline Action | Mouths Closed Rule | Camera, Transition & DoF Target |
|---|---|---|---|---|---|
| 1 | f0-f15 · 0.0-0.5 s | Pak RT (v3): [gasps] — audio tag saja, TANPA kata | DUA kertas berdampingan mengisi frame (kertas "RITUAL RAJAB" + papan "JADWAL RONDA", tulisan SAMA PERSIS); teks layar "TULISAN YANG SAMA" + overlay tipografi "KAMPUNG RAMADHAN" ~0,5-1 dtk; TIDAK ADA aktor di antara kamera dan kertas (L-035) | Tidak ada aktor di frame — tidak ada mulut yang perlu ditutup; narator diam (dash); gasp Pak RT off-screen | Macro close-up dua kertas (target titik tengah [3.85, 1.6, -21.3], kamera 2,70 m — S1 FIX); cut-in opening (no incoming transition); DoF target titik tengah kertas [3.85, 1.6, -21.3] cInf 8.5 |
| 2 | f15-f118 · 0.5-3.9 s | Pak RT (v3): "[gasps] Tulisannya... sama persis kayak tulisan saya?!" | Pak RT CU menatap papan "JADWAL RONDA" di sebelah kertas, tulisan SAMA PERSIS, muka pucat; kamera push-in pelan | Pak RT yang bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | CU drift + push; dissolve 12f dari S1; DoF target wajah Pak RT [3.0, 1.45, -21.0] cInf 10.5 |
| 3 | f118-f201 · 3.9-6.7 s | Narator (v2): "Kemarin kalian nebak siapa yang nempelin kertas ini." | Wide pos ronda pagi: Pak RT + papan + jemuran sarung + jalan pesantren; setup misteri | Pak RT diam — mulut tertutup (dash); narator VO | Wide drift; dissolve 8f dari S2 (same subject Pak RT, CU→wide); DoF target Pak RT + papan [3.5, 1.3, -21.0] cInf 11.5 |
| 4 | f201-f354 · 6.7-11.8 s | Narator (v2): "Jawabannya bikin Pak RT sendiri kaget." + "Banyak yang nebak Pak RT sendiri — bener!" | Medium Pak RT di papan: reaksi sadar + reveal jawaban; jemuran sarung + jalan pesantren di belakang | Pak RT diam — mulut tertutup (dash); narator VO | Medium drift; dissolve 8f dari S3 (same subject Pak RT, wide→medium); DoF target Pak RT [3.0, 1.35, -21.0] cInf 11.0 |
| 5 | f354-f417 · 11.8-13.9 s | Narator (v2): "Semalam dia ketiduran di pos ronda." | FLASHBACK malam: pos ronda gelap, Pak RT terlelap di meja ronda, spidol di tangan; lampu pos ronda menyala hangat | Pak RT tidur — mulut tertutup (dash); narator VO | Wide malam; dissolve 12f dari S4 (day→night, timeJump); DoF target Pak RT tidur [3.0, 1.0, -19.3] cInf 11.0 |
| 6 | f417-f528 · 13.9-17.6 s | Pak RT (v3): "[whispers] Puasa sepuluh hari... salat dua belas rakaat..." | CU ngigau menulis: tangan Pak RT menulis di kertas pakai spidol pos ronda, mata terpejam | Pak RT ngigau (whisper) — mulut bergerak pelan; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | CU malam; cut dari S5 (same subject, size change + push); DoF target tangan + spidol [3.2, 1.0, -19.3] cInf 10.5 |
| 7 | f528-f612 · 17.6-20.4 s | Pak RT (v3): "jangan potong kuku..." | Macro close-up kertas di meja + spidol (tutup hilang) — petunjuk visual: kertas yang sama dengan S1 | Pak RT ngigau (whisper) — suara berlanjut, wajah off-frame; tidak ada mulut lain terlihat (dash) | Macro close-up malam (fov 28, 0,9 m — size x2,35 vs S6 supaya dissolve terasa); dissolve 8f dari S6 (same beat, prop reveal); DoF target kertas di meja [3.3, 0.9, -19.3] cInf 10.5 |
| 8 | f612-f765 · 20.4-25.5 s | Bu RT (v3): "[laughs] Pak RT nuduh saya, nuduh Pak Darto — ternyata dia sendiri!" | Two-shot Bu RT + Pak RT (L-034: wajah 1,77 m apart, angular separation ~15,71°, jarak kamera→Bu RT 5,59 m < 5,8 m, horizontal FOV fov 46 = 26,86° — muat + margin); Pak Darto tertawa visual di tepi frame; kembali ke pagi | Pak RT + Pak Darto diam — mulut tertutup (dash) mendengarkan; Bu RT yang bicara (tertawa) | Two-shot drift; dissolve 12f dari S7 (night→day, timeJump); DoF target kedua tokoh [3.65, 1.42, -17.25] cInf 11.0 |
| 9 | f765-f922 · 25.5-30.7 s | Pak RT (v3): "[gasps] Nah! Ini ritualnya! Harus dibaca tujuh kali, kalau salah nggak sah!" | Pak RT menemukan buku doa kecil di meja ronda dan mengangkatnya — panik, doa diperlakukan kayak password | Pak RT bicara; tidak ada karakter lain di frame — mulut karakter lain tidak terlihat (dash) | Medium drift; dissolve 12f dari S8 (subject change Bu RT→Pak RT + lokasi kembali ke papan); DoF target buku doa [3.0, 1.2, -21.0] cInf 10.5 |
| 10 | f922-f1053 · 30.7-35.1 s | Pak Ustadz (v3): "[chuckles] Doa ini terkenal, isinya baik — boleh dibaca." | Pak Ustadz masuk dari utara sambil ketawa, berjalan ke mark-nya; kamera utara melihat ke SELATAN (cross-axis): Pak Ustadz + jalan + pos ronda di belakangnya | Pak RT diam — mulut tertutup (dash) di tepi frame mendengarkan; Pak Ustadz yang bicara | Medium drift; dissolve 12f dari S9; DoF target Pak Ustadz [1.0, 1.4, -22.5] cInf 10.5 |
| 11 | f1053-f1131 · 35.1-37.7 s | Pak Ustadz (v3): "Tapi sanadnya lemah." | Pak Ustadz CU lebih ketat — ajaran jujur mendarat; Pak RT mendengarkan di tepi frame | Pak RT diam — mulut tertutup (dash); Pak Ustadz yang bicara | CU drift; cut dari S10 (same subject, size x~2,0 + push); DoF target Pak Ustadz [1.0, 1.4, -22.5] cInf 10.5 |
| 12 | f1131-f1218 · 37.7-40.6 s | Narator (v2): "Doa ini dhaif kata ulama —" | Dalil Cutaway: papan doa, teks doa lengkap terbaca; label "DHAIF" mulai menyala | Tidak ada karakter di frame — tidak ada mulut yang perlu ditutup; narator VO | Cutaway broll orbit (arc -0.35→0.1 rad); dissolve 12f dari S11; DoF target papan doa [0, 1.2, -2.0] cInf 10.0 |
| 13 | f1218-f1334 · 40.6-44.5 s | Narator (v2): "tapi isinya baik, jadi boleh dibaca." | Dalil Cutaway: label "DHAIF — kata para ulama" menyala penuh + pan ke placard status; teks doa tetap terbaca | Tidak ada karakter di frame — tidak ada mulut yang perlu ditutup; narator VO | Cutaway broll orbit (arc 0.1→0.35 rad) + pan ke placard; dissolve 8f dari S12; DoF target papan doa [0, 1.2, -2.0] cInf 10.0 |
| 14 | f1334-f1403 · 44.5-46.8 s | Pak RT (v3): "Baik... saya baca pelan-pelan saja," | Musala interior: Pak RT baca doa pelan-pelan dengan tenang, warga di sekelilingnya; rak sandal santri terbaca | Warga diam — mulut tertutup (dash); Pak RT yang bicara | CU drift interior; dissolve 12f dari S13 (cutaway→musala); DoF target Pak RT [0, 1.2, -1.0] cInf 10.5 |
| 15 | f1403-f1451 · 46.8-48.4 s | Pak RT (v3): "bareng warga di musala." | Musala interior wide: warga bersih-bersih musala (sapu, ember); Pak RT ikut membersihkan | Warga diam — mulut tertutup (dash); Pak RT yang bicara (ekor line) | Wide drift interior; dissolve 8f dari S14 (same subject, CU→wide); DoF target Pak RT + warga [0, 1.0, -1.0] cInf 11.5 |
| 16 | f1451-f1528 · 48.4-50.9 s | Narator (v2): "Pak RT nemu kotak terkunci di loteng musala." | Loteng musala: Pak RT di tangga loteng menatap kotak kayu berdebu bergembok tua; kamera melihat ke atas | Pak RT diam — mulut tertutup (dash); narator VO | Medium drift loteng (look-up); dissolve 12f dari S15 (subject change); DoF target kotak [0, 2.6, -3.0] cInf 10.5 |
| 17 | f1528-f1599 · 50.9-53.3 s | Narator (v2): "Isinya apa? Komen tebakan kalian!" | Box CU: kotak terkunci + gembok tua berkarat + label pudar TIDAK terbaca; teks layar CTA "KOTAK LOTENG MUSALA — ISINYA APA? KOMEN TEBAKAN KALIAN" | Pak RT diam — mulut tertutup (dash) di luar frame; narator VO | CU drift loteng; dissolve 8f dari S16 (same subject kotak); DoF target kotak [0, 2.6, -3.0] cInf 10.0 |

## On-screen text (Fase 2 — Remotion <Text>/signBoardTex)

- S1: kertas "RITUAL RAJAB" + papan "JADWAL RONDA" (keduanya wajib terbaca di piksel — verifikasi glyph high-magnification, L060; JANGAN mirror) + teks layar "TULISAN YANG SAMA" + overlay tipografi "KAMPUNG RAMADHAN" (~0,5-1 dtk).
- S2: papan "JADWAL RONDA" (tulisan tangan Pak RT — HARUS MIRIP dengan kertas S1).
- S12–S13: judul cutaway + teks doa "Allahumma barik lana fi Rajab wa Sya'ban wa ballighna Ramadan" + "DHAIF — kata para ulama" + "Musnad Ahmad 2346, At-Thabrani Al-Ausath 3939".
- S17: "KOTAK LOTENG MUSALA — ISINYA APA? KOMEN TEBAKAN KALIAN".

## Kualitas (user 2026-12-09 07:53 WIB: "buat dengan perfect")

- **DoF target 0,35–0,60** (ep 1: 0,63 dengan cInf 10,5–14,0): cInf diturunkan ~15–20% di semua shot (macro 8,5; wajah 10,5; wide 11,5) — target ~0,45–0,55 bila metrik linear terhadap cInf; VERIFIKASI di pre-viz/stills Fase 2, bukan asumsi.
- **Pops minimal** (ep 1: 27 frame): tanpa fade-from-black di opener (S1 cut-in langsung); transisi Rule B dissolve 12f/8f; cut hanya S6 + S11 (same subject + size change + movement).
- **Tidak ada sign/prop terpotong di tepi frame** (ep 1: sign S9 terpotong): semua papan/label diframe penuh dengan margin — S2 fov 38 (bukan 36) supaya papan muat; S1 membidik titik tengah kedua kertas supaya keduanya muat; S12–S13 radius orbit 3,0 supaya judul cutaway tidak terpotong.
- **L-034:** S8 two-shot dihitung (angular separation ~15,7° vs horizontal FOV 26,8°) — bukan ditebak.
- **L-035:** S1 macro tanpa aktor di antara kamera dan kertas (Pak RT masuk di S2).
- **L-036:** speakingActor pos tidak diubah antar entry yang berbagi boundary frame (Pak RT [3.0, -21.0] konsisten di beat 1/6; posisi dengar [2.8, -17.5] konsisten di beat 5).
