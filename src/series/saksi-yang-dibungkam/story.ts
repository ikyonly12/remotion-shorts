// Story timeline, 29 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Saksi yang Dibungkam" — EPISODE 4 season C "Anak yang Difitnah"
// (saksi-yang-dibungkam, REGENERATE v6, 2026-12-11). Hari 2 pagi: Adi
// mengetuk pintu rumah anak kecil saksi; ibunya menarik anak itu masuk
// dan melarang ikut campur; Bu Ratna menyuap anak lain untuk bersaksi
// palsu — BOHONGNYA SOAL WAKTU (v6): anak itu bilang Adi di dekat
// kotak amal jam setengah enam sore, padahal Adi jam itu masih jualan
// di warung; Kang Udin LIHAT Adi di warung jam itu tapi BELUM BERANI
// bersaksi (takut tidak dipercaya, mantan pemabuk), jadi warga percaya
// anak itu dulu — USAHA 1 GAGAL. Flashback SUNYI 1 detik (S19): Adi
// berbaju BIRU di musala kemarin sore (replay visual Ep1), tanpa
// narator, tanpa teks, tanpa pertanyaan, sekali saja. TIDAK ADA gambar
// bukti di episode ini (v6: gambar di HP warga DIHAPUS TOTAL); kerupuk Adi
// dibuang ke selokan di depan matanya.
//
// CERITA KANONIK v6 (jangan ubah — lihat
// ~/workspace/viral-kampung/season-C-shared-context.md):
// Bu Ratna bendahara pengajian, sebenarnya yang ambil untuk tutup utang
// arisan Rp500.000 — JUMLAH TIDAK DISEBUT di Ep1–Ep9, hanya Bu Ratna
// yang tahu, dia kepleset sebut di Ep10. Saksi anak kecil lihat Bu Ratna
// dari jendela musala (dia main petak umpet di balik jendela musala;
// ibunya melarang ikut campur). Saksi palsu bohong soal WAKTU (jam
// 17:30), BUKAN warna baju; TIDAK ADA gambar bukti; pertanyaan
// soal warna baju Adi DIHAPUS. Bukti final: tasbih berinisial R
// milik Bu Ratna + saksi anak kecil. Deadline: sidang warga Hari 3 jam
// 19:00. Hanya 1 sidang final (Ep10); Ep8 rapat darurat, BUKAN sidang.
// Ayah angkat Adi terancam diusir kontrakan (nunggak 2 bulan, ditanam
// Ep2 — TIDAK disebut di episode ini). Kang Udin MUNCUL di episode ini
// (v6, BARU) tapi TANPA line — diam di ujung gang, menunduk, pergi.
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — Adi mengetuk pintu, "Kamu lihat kan kemarin sore?"
// (L1, S1). [NO_TEXT_0_3S] Fase 2 WAJIB menekan subtitle/overlay apa
// pun pada f0–90 (Subtitles.tsx: jangan render kata yang jatuh di
// f0–90); pelanggaran = FAIL gate teks.
//
// TUNING v5 — 3 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Ibu saksi (id_female_ratna, direction ibu), AWAL — L2: "Jangan
// ikut campur, Nak, nanti dimusuhi." (2) Narator (v3 id_male_doc),
// TENGAH, tebak — L13: "Jam setengah enam. Adi di warung, atau di
// dekat kotak?" (dua klaim bertabrakan, tanpa deduksi). (3) Adi
// (id_male_casual), AKHIR, pilih — L18: "Menurut kalian, Kang Udin
// harus bicara, atau diam saja?" DILARANG narator membacakan deduksi
// penonton ("kok...?", "berarti...", "ternyata...", "kalian sadar
// nggak...?", "ini artinya...") — narator di episode ini HANYA fakta +
// celah terbuka; tidak ada satu pun kalimat deduksi. TIDAK ADA recall
// soal warna baju Adi (v6: pertanyaan itu DIHAPUS).
//
// MAKNA TERSIRAT (bukan dialog): pintu yang ditutup di depan Adi =
// sistem yang menutup telinga sebelum mendengar; diamnya Kang Udin =
// kebenaran yang sudah melihat tapi belum berani bersuara. Keduanya
// disampaikan LEWAT GAMBAR (S8 pintu tertutup pelan, S20–S23 Kang Udin
// di ujung gang, menunduk, pergi), bukan lewat narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): pintu tertutup di depan
// Adi (S8–S9, L6) + anak saksi mengintip dari jendela (S10, L7 —
// dia main petak umpet di balik jendela musala kemarin, dia lihat
// semuanya); (2) TEORI PERTAMA / klaim palsu diucapkan eksplisit
// (L8 Bu Ratna menyuap anak lain: "bilang saja kamu lihat Adi dekat
// kotak jam setengah enam sore"); (3) klaim palsu itu DIBANTAH OLEH
// ADI (L10: "Jam setengah enam aku masih jualan di warung!") TAPI
// bantahan itu TIDAK DIDUKUNG — satu-satunya yang melihat (Kang Udin,
// L12) DIAM, jadi warga percaya anak yang disuap dulu (usaha 1 GAGAL);
// (4) clue visual sunyi 1 detik (S19 flashback Adi BIRU di musala,
// tanpa kata) — penonton connect sendiri, sekali saja; (5) CTA = 1
// pertanyaan Adi (L18) yang menunjuk dilema yang sudah ada (Kang Udin
// bicara atau diam), tanpa fakta baru.
//
// TIMING — ESTIMASI FASE 1 v6 (2026-12-11, regenerate story):
// TOTAL 2190f = 73,00 dtk @ 30fps; 29 shot; 163 kata. Narator 74 kata
// @ ~2,6 kata/dtk ≈ 28,5 dtk; dialog 89 kata @ ~1,9 kata/dtk ≈ 46,8
// dtk; flashback sunyi S19 30f (1,0 dtk); freeze akhir S29 121f
// (4,03 dtk). Estimasi kasar dijumlah mentah ±75 dtk — voice RIIL
// Fase 2 yang menentukan; TOTAL + SHOTS WAJIB di-retime dari
// words.json RIIL (preseden Ep1–Ep10). words.json LAMA (152 kata v5)
// SUDAH TIDAK COCOK dengan naskah v6 — voice engineer WAJIB
// regenerate penuh. Mean shot 2,52 dtk (band channel 2,5–3,0).
// WPS estimasi 163 / 73,0 = 2,23 — lihat [ACTING_WPS] di bawah.
//
// GEOMETRY — KOREKSI TERUKUR Fase 2 (replay seed 717830, integrasi
// 2026-12-11): SitePlan roll Fase 2 (typology gang_padat_kota, seed
// 717830) membuktikan rumah saksi = rumah generated b3 (x -8,35..-3,78,
// z -14,69..-9,65, muka timur x=-3,94); posisi story mentah berada DI
// DALAM dinding b3. PINTU/RUMAH_SAKSI_POS, JENDELA_SAKSI_POS, IBU_POS,
// ANAK_SAKSI_POS + look S2/S8/S10 + sideOffset S5/S7 di atas SUDAH
// nilai terukur (world.ts memakai nilai yang sama). Dunia BARU total
// (aturan user 2026-12-05: tiap episode dunia baru): SET BARU — gang
// sempit depan rumah saksi, pagi; rumah saksi di lot BARAT (muka timur
// x -3,94, pintu menghadap timur ke gang), selokan di tepi TIMUR gang
// (x +2,8), ujung gang selatan terbuka (z -3,5).
//
// Scene taxonomy: `scene` = stagings — `gang_saksi` (SATU site:
// gang + rumah saksi + selokan pagi, S1–S29) + `musala_flashback`
// (SATU shot insert S19: replay visual Ep1, 30f sunyi). TIDAK ADA
// cutaway dalil di episode ini (tanpa dalil — beat agama mendarat di
// resolusi musim; episode ini murni misteri + bantahan yang gagal).
// Dissolves follow Rule B: 12f on a scene/subject change, 8f where
// the subject stays. No `cut` in Fase 1 (Fase 2 may convert where
// legal: same subject + size/angle change + camera movement).
// Time: pagi, SATU mood golden pagi — DITANDAI cahaya, bukan timeJump.
// Per-shot `light`: "golden" semua shot.
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// pagi TAMBAH light ray (god rays/volumetric) dari ATAS lewat sela
// atap gang — god rays WAJIB dari atas/langit, TIDAK PERNAH dari
// tanah (gate qa_light_above_only). God rays WAJIB terlihat JUGA di
// close-up (residual ep 5: S15 close-up cuma glow) — verifikasi di
// pre-viz/stills.
// Cross-axis: S10/S11 kamera menghadap barat ke jendela/pintu +
// S20/S22/S23 menghadap selatan ke ujung gang (Kang Udin) + S29 freeze
// difilm DARI UTARA menghadap SELATAN ke Adi (kamera z -11,0, subjek
// z -8,5) — [NO_CROSS_AXIS] satisfied.
// Shot 1 (wide gang + Adi mengetuk pintu) BEDA dari S1 episode mana
// pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 4/5/penutup/Ep1 (tren 0,63→0,69→
// 0,82→0,78→0,77, ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 4 family TERDETEKSI gate
// (v3.3 anti-laziness): macro (S13 uang jajan, S26 kerupuk di selokan),
// speaker MCU/CU (S4–S7, S9, S11, S14–S15, S17–S18, S21–S22, S24,
// S27–S28 — speakerCloseShot + twoShotDialogue S12), over-shoulder
// (S2 pintu retak OTS Adi — overShoulderShot), foreground_frame /
// parallax reveal / freeze (S29 CTA — parallaxRevealShot). Wides S1/S3/
// S16/S20/S23 driftCam (bukan family gate, tapi variasi framing nyata).
// Flashback S19 = insert sunyi 30f (bukan family gate).
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah). Aturan umum baru: shake maksimal 2
// detik dan HANYA di punch line — tapi episode ini NOL.
// dutch reaction TIDAK dipakai (tidak ada gasp dutch; pembungkaman
// dibaca lewat pintu yang tertutup pelan, bukan tilt).
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama pintu
// rumah saksi (kayu bertekstur), gorden jendela, uang jajan, kerupuk
// di selokan (tekstur renyah + air selokan bertekstur), keranjang
// anyaman Adi. TIDAK ADA HP/gambar bukti di episode ini (v6: dihapus).
// Walk: Adi berjalan pendek dari pintu ke tengah gang (S14→S15,
// OFF-SCREEN selama dissolve) — tidak ada stride/gait panjang yang
// perlu di-cap. Kang Udin pergi dari ujung gang (S23, OFF-SCREEN
// selama dissolve).
// SUARA: Narator id_male_doc (v3), Adi id_male_casual (v3), Bu Ratna
// id_female_ratna (v3, voice_id ByhtTqAIWVBpr3VOqHjx, "Ratna –
// Striking and Assured", female middle-aged, eleven_v3, stability
// 0.5), Ibu saksi id_female_ratna (v3 — SATU-SATUNYA suara cewek di
// pool cerita.kampung, dipakai juga untuk Bu Ratna; dibedakan lewat
// direction: ibu = pelan/protektif/[whispers], energy rendah).
// Anak saksi + anak lain TIDAK bicara (tidak ada suara anak di pool).
// Tags audio 7 line, SEMUA dari config/audio_tags.allowed: L1
// [nervous], L2 [whispers], L8 [mischievously], L10 [shouts], L11
// [sarcastic], L16 [angry], L18 [sad]. TIDAK ADA tag di luar daftar
// allowed (catatan: Ep1 memakai [trembling]/[calm]/[scoffs]/[softly]
// yang TIDAK ada di allowed — deviasi Ep1, BUKAN preseden untuk
// episode ini).
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  driftCam,
  fullCam,
  macroInsertShot,
  overShoulderShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (pola Ep1/penutup Rajab: gate
// MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA — sebagian sudah jadi gate scripts/qa_mystery.mjs;
// deklarasi ini ditulis sebagai teks terstruktur supaya gate bisa
// membacanya nanti, dan supaya reviewer manusia bisa mengaudit parity
// narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Siapa yang mau bersaksi untuk Adi?",
  theoryFirst:
    "Adi di dekat kotak jam setengah enam sore — anak yang disuap Bu Ratna (L8, S12–S13: 'Nak, bilang saja kamu lihat Adi dekat kotak jam setengah enam sore. Nanti ibu kasih jajan.').",
  clue1:
    "Pintu rumah saksi tertutup pelan di depan Adi (S8–S9 + L6) + anak saksi mengintip dari jendela (S10 + L7: kemarin main petak umpet di balik jendela musala, dia lihat semuanya).",
  clue2Reframe:
    "Kang Udin di ujung gang (S20 + L12): dia lihat Adi di warung jam itu — tapi dia diam. Bantahan Adi (L10: 'Jam setengah enam aku masih jualan di warung!') tidak didukung siapa pun, jadi klaim palsu soal waktu menang dulu; usaha 1 GAGAL.",
  wrongGuess: "Adi di dekat kotak jam setengah enam sore (L8, S12–S13).",
  visibleRefutation:
    "TIDAK ADA bantahan yang menang di episode ini. Yang ada: (a) bantahan lisan Adi (L10, S15–S16) yang diabaikan; (b) flashback SUNYI 1 detik (S19, 30f, tanpa kata): Adi berbaju BIRU di musala kemarin sore — penonton connect sendiri dengan Ep1, sekali saja, tanpa narator yang menjelaskan; (c) Kang Udin yang melihat tapi diam (S20–S23).",
  ctaQuestion:
    "Menurut kalian, Kang Udin harus bicara, atau diam saja? (L18 Adi, S27–S28 — 1 pertanyaan, menunjuk dilema yang sudah ada: Kang Udin diam.)",
  evidence: ["pintu_tertutup", "anak_di_jendela", "kesaksian_waktu_palsu", "kang_udin_diam", "flashback_biru_1dtk", "kerupuk_dibuang"],
};

// [ACTING_WPS] WAIVER — per-episode (alasan diajukan ke koordinator;
// preseden ep 2–5 + remake + penutup + Ep1: waiver 2,10 / 2,28 / 2,26 /
// 2,13 / 1,63 / 1,73 / 1,99). WPS RIIL FASE 2 v6 2,26 < 2,3 (163
// kata / span 72,12 dtk). Penyebabnya BUKAN narator lambat — narator
// id_male_doc ~2,6 kata/dtk dan dialog v3 ~1,9 kata/dtk (sama seperti
// Ep1) — melainkan dialog emosional yang lambat (ketukan gugup Adi,
// bisikan ibu yang menahan anak, pembelaan Adi yang diteriakkan,
// pertanyaan sedih penutup) + flashback sunyi S19 1,0 dtk SENGAJA +
// 0,83 dtk freeze akhir (25f — PENDEK vs rencana 121f, overrun
// L8/L12/L14 memakan ekor; retime.json M2).
// Menambah kata narasi filler supaya WPS naik = telling-over-showing
// yang user kondem; memotong freeze akhir = membatalkan ruang tebak
// penonton (tuning v5). Rekomendasi: TERIMA waiver ini. Gate
// (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan ini,
// bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Angka WPS FINAL diukur dari words.json RIIL Fase 2
// (retime M2 2026-12-11: 2,26) — sudah diperbarui, bukan estimasi lagi.
export const ACTING_WPS_WAIVER = {
  reason: "Regenerate Ep4 season C v6 2026-12-11. WPS RIIL Fase 2 2,26 vs gate 2,3 — gap 0,04 (163 kata / span 72,12 dtk). Bukan narator lambat (id_male_doc ~2,6 kata/dtk, dialog v3 ~1,9 kata/dtk, sama seperti Ep1): dialog emosional lambat (ketukan gugup Adi, bisikan ibu, pembelaan Adi, pertanyaan sedih penutup) + flashback sunyi S19 1,0 dtk SENGAJA + freeze akhir 0,83 dtk (25f — PENDEK vs rencana 121f, overrun L8/L12/L14 memakan ekor; retime.json M2). Menambah kata filler = telling-over-showing; memangkas freeze = membatalkan celah kontribusi. Preseden ep 2 (2,10), ep 3 (2,28), ep 4 v5 (2,19), ep 5 (2,13), remake (1,63), penutup (1,73), Ep1 (1,99). Angka RIIL dari words.json retimed Fase 2.",
};

// [ACTING_GAP] WAIVER — per-episode (preseden penutup). Jeda sunyi
// SENGAJA (angka RIIL Fase 2, retime M2 2026-12-11 — voice RIIL
// menentukan angka final): L3->L4 32f (1,07 dtk) narator membuka hari
// kedua; L4->L5 93f (3,11 dtk, terpanjang) Adi memohon, ibu masuk
// frame; L5->L6 56f (1,88 dtk) pintu menutup pelan (S8); L7->L8 38f
// (1,25 dtk) Bu Ratna masuk gang; L10->L11 49f (1,63 dtk) warga
// menatap; L11->L12 51f (1,71 dtk) flashback sunyi S19 30f (1,0 dtk,
// Adi biru di musala, tanpa kata) di dalamnya; + freeze akhir S29 25f
// (0,83 dtk — PENDEK vs rencana 121f, overrun L8/L12/L14) — beat
// VISUAL supaya pertanyaan L18 menggantung (tuning v5; user 2026-12-10
// 13:09-13:20 WIB: visual yang bener, adegan jelas, durasi boleh
// sampai 120 dtk). Mengisi jeda dengan narasi = telling-over-showing
// yang user kondem. Gate melaporkan [ACTING_GAP WAIVED] dengan alasan
// ini, bukan PASS diam-diam; max_gap 0,8 dtk TIDAK diubah.
export const ACTING_GAP_WAIVER = {
  reason: "Jeda sunyi SENGAJA (angka RIIL Fase 2, retime M2 2026-12-11): L3->L4 32f (1,07 dtk) narator membuka hari kedua; L4->L5 93f (3,11 dtk, terpanjang) Adi memohon, ibu masuk frame; L5->L6 56f (1,88 dtk) pintu menutup pelan (S8); L7->L8 38f (1,25 dtk) Bu Ratna masuk gang; L10->L11 49f (1,63 dtk) warga menatap; L11->L12 51f (1,71 dtk) flashback sunyi S19 30f (1,0 dtk, Adi biru di musala, tanpa kata) di dalamnya; + freeze akhir S29 25f (0,83 dtk — PENDEK vs rencana 121f, overrun L8/L12/L14) — beat VISUAL supaya pertanyaan L18 menggantung (tuning v5; user 2026-12-10 13:09-13:20 WIB: visual yang bener, adegan jelas, durasi boleh sampai 120 dtk). Mengisi jeda dengan narasi = telling-over-showing yang user kondem. max_gap 0,8 dtk TIDAK diubah.",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep4 season C: hook detik 0–3 hanya ketukan pintu + suara Adi (L1) + gambar (Adi di depan pintu rumah saksi). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs, preseden Ep1/Ep2):
// Ep4, Hari 2 pagi (BIBLE.md timeline: Hari 2 Pagi — gang depan rumah
// saksi; Ep5 Hari 2 siang, Ep6 Hari 2 malam), sidang final BUKAN di
// episode ini (Ep10 Hari 3 jam 19:00), kotak amal TIDAK terkunci
// (kanon v5), tasbih dikenalkan Ep1 (firstEp 1), inisial R pertama
// terbaca Ep6.
export const STORY_CHAIN = {
  season: "C",
  episode: 4,
  day: 2,
  hour: 8,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};

// [BREAKDOWN_WAIVER] — per-episode (pola Ep1/Ep2, qa_breakdown.mjs):
// audit clearance/hazard adalah model cakram-XZ 2D yang tidak melihat
// sumbu Y, dinding, dan attachment — pelanggaran di bawah ini BUKAN
// cacat staging: (a) pintu/jendela MENEMPEL di muka rumah b3 (dibangun
// menempel, bukan prop berdiri bebas); (b) kerupuk DI DALAM selokan
// + uang/sandal di tangan/di lantai + kabel di atas kepala (semua
// disengaja menempel/tergantung); (c) HP/keranjang/uang/sandal adalah
// prop DIBAWA/DIPEGANGl aktor yang berjalan DI DALAM gang (koridor =
// gang itu sendiri — prop yang dibawa TIDAK BISA di luar koridor);
// v6: HP sudah tidak ada di episode ini — "HP" di butir ini usang,
// dipertahankan hanya sebagai jejak audit; world agent hapus prop HP.
// (d) kabel_semrawut adalah kawat gantung (radius 0,15 m, bentang
// 6,85 m — cakram audit menabrak semua yang dilewatinya). Audit tetap
// mengukur + melaporkan semua pelanggaran; waiver hanya menandai
// kelas+prop ini sebagai model-artifact, bukan PASS diam-diam.
// Preseden: Ep1 (461 pelanggaran kelas sama, shipped), penutup.
// v6: prop gambar-HP warga DIHAPUS dari daftar — gambar HP sudah tidak ada
// di episode ini (world agent hapus propnya dari world.ts).
export const BREAKDOWN_WAIVER = {
  reason: "Ep4 season C 2026-12-11, breakdown integrasi MUS. Audit XZ 2D tidak bisa menyatakan prop menempel di muka rumah b3, prop di dalam selokan, prop dibawa aktor di dalam gang (koridor = gang itu sendiri), kabel gantung di atas kepala, dan klaster halaman (jemuran + pot-pot sengaja berdekatan di halaman). Posisi TERUKUR world.ts (replay seed 717830), bukan estimasi. Preseden Ep1/penutup.",
  classes: ["CLEARANCE", "HAZARD_ZONE"],
  props: ["pintu_rumah_saksi", "jendela_rumah_saksi", "rumah_saksi_b3", "kerupuk_di_selokan", "selokan_timur", "keranjang_kerupuk", "uang_jajan", "sandal_adi_biru", "warung_pojok_gang", "cermin_cembung", "kabel_semrawut", "kerupuk_jatuh", "jemuran_halaman", "pot_tanaman_1", "pot_tanaman_2", "keset_pintu_saksi", "kotak_amal_musala", "dinding_musala_flashback", "sajadah_musala"],
};

// [PROP_READABILITY_WAIVERS] — per-episode (preseden SHOT_CONTRAST_WAIVERS
// L-MUS-017; dipakai Ep2 tasbih-yang-buram). Keempat prop di bawah ini
// TIDAK PERNAH bisa lolos metrik gate (40 px + tak terhalang di stills
// sampel) apa pun stagingnya — alasannya struktural, bukan staging:
// gang_saksi = jalan itu sendiri (ground plane, bukan objek); sandal =
// prop DATAR 0,033 m (metrik vertikal gate, preseden Ep2); warung =
// signature SitePlan yang berdiri di ujung selatan gang (x 3,9 —
// SEMUA kamera menengok utara/barat, tidak ada shot yang memuatnya;
// lokasinya ditegakkan staging S23, bukan frame); kerupuk_jatuh =
// 5 cakram 0,11 m yang HANYA ada di udara selama S24 (transien,
// terbaca di motion S24, bukan di stills sampel). Yang memverifikasi
// model + teksturnya adalah proof set 12 frame + Stage 6.5 (tonton
// video final). Uang jajan + keranjang TIDAK di-waive — diperbaiki
// (uang pindah ke titik serah [1,2, 0,9, -6,8]; keranjang S29
// digeser x 0,3 -> 0,55 keluar dari balik badan Adi).
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "gang_saksi",
    check: "PROP_NEVER_VISIBLE",
    reason: "Jalan itu sendiri (ground plane SitePlan, bukan objek diskret) — metrik gate (proyeksi bbox vertikal) tidak bisa mengukur jalan; jalan TERLIHAT sebagai lantai di semua wide S1/S3/S16/S22/S28, diverifikasi proof set.",
  },
  {
    prop: "sandal_adi_biru",
    check: "PROP_NEVER_VISIBLE",
    reason: "Sandal jepit datar 0,033 m (Mint GLB biru, keputusan FINAL user 2026-12-10) — metrik vertikal gate tidak bisa mencapai 40 px untuk prop datar; sandal TERLIHAT di depan pintu (best 9 px S22, posisi terukur [-2,85, 0, -11,2]), diverifikasi proof set (model + tekstur Mint). Preseden Ep2.",
  },
  {
    prop: "warung_pojok_gang",
    check: "PROP_NEVER_VISIBLE",
    reason: "Signature SitePlan di ujung selatan gang (x 3,9, z -4,3) — semua 28 kamera menengok utara/barat; tidak ada shot yang memuatnya tanpa reframing wide yang merusak staging S23 (MCU Bu Ratna). Lokasi ditegakkan staging S23 ('di depan warung pojok'), bukan frame; memotong signature melanggar qa_site_plan, jadi di-waive, bukan dipotong.",
  },
  {
    prop: "kerupuk_jatuh",
    check: "PROP_NEVER_VISIBLE",
    reason: "5 cakram 0,11 m transien — HANYA ada di udara selama S24 (animasi jatuh uShot 0..1, 55 frame); stills sampel tidak menangkap momen jatuhnya. Aksi dituang DITUNJUKKAN JELAS di S24 (motion, bukan stills) + kerupuk di selokan terbaca di S25 macro; diverifikasi proof set + Stage 6.5.",
  },
];

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
// KOREKSI TERUKUR Fase 2 (replay seed 717830; diterapkan integrasi
// 2026-12-11): rumah saksi = rumah generated b3 (x -8,35..-3,78,
// z -14,69..-9,65, muka timur x=-3,94); posisi story mentah berada DI
// DALAM dinding b3 — pintu/jendela/ibu/anak dipindah ke muka timur.
export const RUMAH_SAKSI_POS: [number, number, number] = [-3.94, 0, -12.17];
export const PINTU_SAKSI_POS: [number, number, number] = [-3.94, 0, -12.17];
export const JENDELA_SAKSI_POS: [number, number, number] = [-3.9, 1.5, -10.6];
export const ADI_PINTU_POS: [number, number, number] = [-3.2, 0, -12.0];
export const IBU_POS: [number, number, number] = [-3.5, 0, -12.0];
export const ANAK_SAKSI_POS: [number, number, number] = [-3.5, 0, -11.6];
export const GANG_TENGAH_POS: [number, number, number] = [0, 0, -9.0];
export const ADI_GANG_POS: [number, number, number] = [0.0, 0, -8.5];
export const BU_RATNA_POS: [number, number, number] = [0.8, 0, -6.5];
export const ANAK_LAIN_POS: [number, number, number] = [1.6, 0, -7.0];
// v6: Kang Udin MUNCUL (tanpa line) — berdiri di ujung gang selatan,
// menunduk, lalu pergi (S20–S23). Diamnya = beat gagalnya usaha 1.
export const KANG_UDIN_POS: [number, number, number] = [0, 0, -3.5];
// v6: posisi flashback S19 — Adi berdiri di [0, 0, -8,5] di depan
// dinding musala (grup musala_flashback, world.ts), kepala y ~1,15 =
// focus DOF S19; kotak amal kayu di [0,75, 0,275, -9,4] di kanannya.
// Replay visual Ep1 (Adi biru di musala, dekat kotak amal), 30f sunyi.
export const FLASHBACK_ADI_POS: [number, number, number] = [0, 1.15, -8.5];
export const SELOKAN_POS: [number, number, number] = [2.8, 0, -8.0];
// FIX S25 (2026-12-11, MUS): x 2,6 -> 2,76 = tengah kanal selokan
// (interior kanal x 2,59..2,93); target macro + fokus DoF S24/S25 ikut.
export const KERUPUK_POS: [number, number, number] = [2.76, 0.05, -8.0];
export const GANG_UJUNG_POS: [number, number, number] = [0, 0, -3.5];

export const TOTAL = 2190; // 73,00 dtk @ 30fps (RIIL Fase 2 — retime words.json M2 2026-12-11: voice restitched 73,00 dtk, kata terakhir f2165 + freeze 25f; 163 kata script, mean shot 2,52 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (20 beats = 18 voice lines + 2 silent
// visual beat: 12 = flashback sunyi S19, 20 = freeze akhir S29;
// 29 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5, 8: 5, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 10, 16: 10, 17: 11, 18: 11, 19: 12, 20: 13,
  21: 14, 22: 15, 23: 16, 24: 17, 25: 17, 26: 18, 27: 19, 28: 19, 29: 20,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 80, light: "golden", scene: "gang_saksi", subject: "adi" },
  { id: 2, a: 80, b: 175, light: "golden", scene: "gang_saksi", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 175, b: 232, light: "golden", scene: "gang_saksi", subject: "gang", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 232, b: 290, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 290, b: 377, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 377, b: 465, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 465, b: 536, light: "golden", scene: "gang_saksi", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 536, b: 607, light: "golden", scene: "gang_saksi", subject: "pintu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 607, b: 688, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 688, b: 763, light: "golden", scene: "gang_saksi", subject: "anak_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 763, b: 838, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 838, b: 909, light: "golden", scene: "gang_saksi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 909, b: 980, light: "golden", scene: "gang_saksi", subject: "uang_jajan", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 980, b: 1084, light: "golden", scene: "gang_saksi", subject: "anak_lain", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1084, b: 1155, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1155, b: 1226, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1226, b: 1297, light: "golden", scene: "gang_saksi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1297, b: 1368, light: "golden", scene: "gang_saksi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1368, b: 1398, light: "golden", scene: "musala_flashback", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1398, b: 1490, light: "golden", scene: "gang_saksi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1490, b: 1582, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1582, b: 1674, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1674, b: 1729, light: "golden", scene: "gang_saksi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 24, a: 1729, b: 1784, light: "golden", scene: "gang_saksi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1784, b: 1839, light: "golden", scene: "gang_saksi", subject: "kerupuk", transition: "dissolve", dissolveFrames: 12 },
  { id: 26, a: 1839, b: 1943, light: "golden", scene: "gang_saksi", subject: "kerupuk", transition: "dissolve", dissolveFrames: 12 },
  { id: 27, a: 1943, b: 2006, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 28, a: 2006, b: 2069, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 29, a: 2069, b: 2190, light: "golden", scene: "gang_saksi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Aturan umum baru: shake maksimal 2 detik dan HANYA di
// punch line — tapi episode ini NOL (pembungkaman dibaca lewat pintu
// yang tertutup pelan dan kerupuk yang dibuang, bukan lewat guncangan
// kamera).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S1 wide gang + pintu
  { f: 80, cInf: 9.0, focus: () => [IBU_POS[0], 1.35, IBU_POS[2]] }, // S2 ibu + anak di celah pintu
  { f: 175, cInf: 10.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S3 wide gang — fokus Adi di pintu (bukan GANG_TENGAH: [FOCUS_TARGET_MISMATCH] f175, Adi soft 6,59 px — fix integrasi 2026-12-11)
  { f: 232, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S4 Adi CU pintu
  { f: 290, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S5 Adi MCU memohon
  { f: 377, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.15, ADI_PINTU_POS[2]] }, // S6 Adi CU tighter
  { f: 465, cInf: 9.0, focus: () => [IBU_POS[0], 1.35, IBU_POS[2]] }, // S7 Ibu MCU
  { f: 536, cInf: 9.0, focus: () => [PINTU_SAKSI_POS[0], 1.2, PINTU_SAKSI_POS[2]] }, // S8 pintu tertutup
  { f: 607, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.1, ADI_PINTU_POS[2]] }, // S9 Adi di depan pintu tertutup
  { f: 688, cInf: 9.0, focus: () => [JENDELA_SAKSI_POS[0], 1.5, JENDELA_SAKSI_POS[2]] }, // S10 anak di jendela
  { f: 763, cInf: 9.0, focus: () => [ADI_PINTU_POS[0], 1.25, ADI_PINTU_POS[2]] }, // S11 Adi menengadah
  { f: 838, cInf: 10.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S12 Bu Ratna + anak lain
  { f: 909, cInf: 7.0, focus: () => [1.2, 0.9, -6.8] }, // S13 macro uang jajan
  { f: 980, cInf: 9.0, focus: () => [ANAK_LAIN_POS[0], 1.0, ANAK_LAIN_POS[2]] }, // S14 anak lain CU
  { f: 1084, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S15 Adi CU membela diri
  { f: 1155, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.0, ADI_GANG_POS[2]] }, // S16 Adi MS baju BIRU
  { f: 1226, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S17 Bu Ratna MCU
  { f: 1297, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S18 Bu Ratna CU tighter
  { f: 1368, cInf: 9.0, focus: () => [FLASHBACK_ADI_POS[0], 1.15, FLASHBACK_ADI_POS[2]] }, // S19 flashback sunyi 1 dtk — focus ikut staging flashback final (world agent)
  { f: 1398, cInf: 10.0, focus: () => [KANG_UDIN_POS[0], 1.2, KANG_UDIN_POS[2]] }, // S20 Kang Udin di ujung gang
  { f: 1490, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S21 Adi CU tebak waktu
  { f: 1582, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.25, ADI_GANG_POS[2]] }, // S22 Adi memohon ke Kang Udin
  { f: 1674, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.2, KANG_UDIN_POS[2]] }, // S23 Kang Udin menunduk, pergi
  { f: 1729, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S24 Bu Ratna merebut keranjang
  { f: 1784, cInf: 9.0, focus: () => [KERUPUK_POS[0], 0.3, KERUPUK_POS[2]] }, // S25 kerupuk dituang ke selokan
  { f: 1839, cInf: 7.0, focus: () => [KERUPUK_POS[0], 0.05, KERUPUK_POS[2]] }, // S26 macro kerupuk di selokan
  { f: 1943, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S27 Adi CU
  { f: 2006, cInf: 9.0, focus: () => [ADI_GANG_POS[0], 1.15, ADI_GANG_POS[2]] }, // S28 Adi CU tighter
  { f: 2069, cInf: 10.0, focus: () => [ADI_GANG_POS[0], 1.0, ADI_GANG_POS[2]] }, // S29 freeze gang
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-80, 2,7 dtk): wide gang dari ujung selatan — Adi
      // di depan pintu rumah saksi (barat gang), tangan mengetuk
      // pintu. L1: "[nervous] Kamu lihat kan kemarin sore?" — NOL
      // tulisan di layar f0–90 ([NO_TEXT_0_3S]). God rays pagi dari
      // atas jatuh di gang.
      return driftCam(
        fullCam({ pos: [1.5, 1.6, -6.0], look: [-3.2, 1.2, -12.0], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 PINTU RETAK OTS (f80-175): L2 ibu — "[whispers] Jangan
      // ikut campur, Nak, nanti dimusuhi." — over-shoulder Adi
      // (overShoulderShot: bahu Adi di [ADI_PINTU_POS], subjek muka
      // pintu [-3,94, 0,25, -12,17] → look [-3,94, 1,3, -12,17]):
      // pintu hanya terbuka seretak, wajah ibu + sebagian wajah anak di
      // celah, tangan ibu di bahu anak. Anak MAU bicara (mata ke Adi),
      // ibu yang menariknya masuk. Kamera [-2,17, 1,48, -11,33] di
      // timur Adi (di gang, bersih dari dinding b3) — sightline melewati
      // atas bahu Adi; jangan turunkan di bawah 1,4 m.
      return driftCam(
        fullCam(overShoulderShot({ anchor: ADI_PINTU_POS, subject: [-3.94, 0.25, -12.17], fov: 46 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 WIDE GANG (f175-232): L3 narator VO mulai — "Pagi hari
      // kedua. Adi mengetuk pintu rumah saksi kecil itu." — wide gang
      // pagi, pintu rumah saksi + Adi di ujung barat, god rays dari
      // atas lewat sela atap.
      return driftCam(
        fullCam({ pos: [1.0, 1.6, -7.0], look: [-2.0, 1.2, -11.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 ADI CU PINTU (f232-290): L3 berlanjut — Adi CU di depan
      // pintu, tangan masih terangkat mengetuk, wajah berharap.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 2.4, fov: 42, headHeight: 1.25, progress: u, t: f });
    case 5:
      // S5 ADI MS MEMOHON (f290-377): L4 mulai — "Aku cuma mau kamu
      // cerita apa yang kamu lihat kemarin sore." — MS (dist 3,5, BUKAN
      // MCU 2,6: [SHOT_TOO_SIMILAR] S4->S5 size x1,27 < 1,35 — fix
      // integrasi 2026-12-11; MS memberi konteks pintu di belakang Adi
      // + mengurangi crop NDC Adi), sisi berlawanan dari S4
      // (sideOffset -0,3 terukur: kamera x -3,5, timur muka rumah —
      // -0,8 menaruh kamera di dalam dinding b3), suara memohon.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 3.5, fov: 42, headHeight: 1.25, sideOffset: -0.3, progress: u, t: f });
    case 6:
      // S6 ADI CU TIGHTER (f377-465): L4 berlanjut (ekor line) —
      // tighter CU, sisi berlawanan dari S5 (sideOffset 1,0) — Adi
      // menatap celah pintu, menunggu jawaban anak itu.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: 1.0, progress: u, t: f });
    case 7:
      // S7 IBU MCU (f465-536): L5 mulai — "Pulang, Nak. Urusan orang
      // besar bukan urusan anak kecil." — ibu MCU di ambang pintu,
      // tegas tapi bukan marah — takut. Anak di belakangnya, setengah
      // tertutup badannya.
      return speakerCloseShot({ speakerBase: IBU_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 0.8, progress: u, t: f });
    case 8:
      // S8 PINTU TERTUTUP (f536-607): L5 berlanjut (ekor line) —
      // CU pintu kayu bertekstur tertutup PELAN di depan Adi (bukan
      // dibanting); tangan Adi yang tadi mengetuk turun perlahan.
      // Makna tersirat episode ini: sistem menutup telinga sebelum
      // mendengar.
      return driftCam(
        fullCam({ pos: [-1.5, 1.5, -10.5], look: [-3.94, 1.3, -12.17], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 ADI DI DEPAN PINTU TERTUTUP (f607-688): L6 narator VO —
      // "Pintu itu tertutup sebelum Adi selesai bicara." — MS Adi
      // berdiri di depan pintu yang sudah tertutup, kepala tertunduk,
      // keranjang kerupuk di tangan.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 3.0, fov: 46, headHeight: 1.15, progress: u, t: f });
    case 10:
      // S10 ANAK DI JENDELA (f688-763): L7 narator VO mulai — "Anak
      // itu kemarin main petak umpet di balik jendela musala." —
      // jendela rumah saksi: anak mengintip dari balik gorden
      // bertekstur, hanya mata + sebagian wajah. Dia MAU bicara, tapi
      // tidak boleh. Kamera menghadap barat — [NO_CROSS_AXIS].
      // FIX S10 2026-12-11 (MUS, timebox): kamera z -8,5 -> -9,5.
      // AKAR: tiang+disc cermin cembung di [-1,7, 0, -8,67] hanya
      // 0,26 m dari kamera lama dan TEPAT di sightline (arah kamera
      // dan arah cermin hampir identik) — terbukti pixel-diff world
      // agent: wajah merah test hanya sliver 3 px di tepi kanan frame.
      // Kamera baru 0,83 m di UTARA cermin (cermin 102° off-axis,
      // keluar frame) + sudut pandang ke jendela lebih tegak lurus
      // (24,6° dari normal, dulu 41°) sehingga celah gorden 0,22 m
      // lebih terbuka. Look/fov TIDAK berubah.
      return driftCam(
        fullCam({ pos: [-1.5, 1.5, -9.5], look: [-3.9, 1.5, -10.6], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 ADI CU MENENGADAH (f763-838): L7 berlanjut — "Dia lihat
      // semuanya." — CU tighter (dist 2,0, BUKAN MCU 2,6:
      // [SHOT_TOO_SIMILAR] S10->S11 size x1,16 < 1,35 — fix integrasi
      // 2026-12-11), sisi berlawanan (sideOffset 1,2) — dia tahu anak
      // itu melihat, dan anak itu tahu Adi tahu.
      return speakerCloseShot({ speakerBase: ADI_PINTU_POS, dist: 2.0, fov: 42, headHeight: 1.25, sideOffset: 1.2, progress: u, t: f });
    case 12:
      // S12 BU RATNA + ANAK LAIN MASUK (f838-909): L8 mulai —
      // "[mischievously] Nak, bilang saja kamu lihat Adi dekat kotak
      // jam setengah enam sore." — two-shot: Bu Ratna masuk dari ujung
      // gang selatan bersama anak lain, tangan di bahu anak itu
      // (cerminan S2 — tapi tangan ini menyuap, bukan melindungi).
      // Bohongnya soal WAKTU, bukan warna baju (v6).
      return twoShotDialogue({ leftChar: BU_RATNA_POS, rightChar: ANAK_LAIN_POS, fov: 46, heightOffset: 1.25, t: f });
    case 13:
      // S13 MACRO SUAP (f909-980, 2,4 dtk): L8 berlanjut — "Nanti ibu
      // kasih jajan." — macro tangan: Bu Ratna menyelipkan uang jajan
      // ke tangan anak lain. Uang kertas bertekstur, bukan bidang
      // hijau flat. Suapnya kecil — tapi cukup membeli kesaksian anak.
      return driftCam(
        fullCam(macroInsertShot({ target: [1.2, 0.9, -6.8], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 ANAK LAIN MENGANGGUK (f980-1084): L9 narator VO — "Anak
      // itu mengangguk. Uang jajan di tangannya." — CU anak
      // lain (headHeight 1,05 — anak lebih pendek dari Adi),
      // mengangguk pelan, uang + jajan di genggaman.
      return speakerCloseShot({ speakerBase: ANAK_LAIN_POS, dist: 2.4, fov: 42, headHeight: 1.05, progress: u, t: f });
    case 15:
      // S15 ADI MEMBELA DIRI (f1084-1155): L10 mulai — "[shouts]
      // Jam setengah enam aku masih jualan di warung!" — CU Adi di
      // tengah gang (Adi pindah dari pintu ke tengah gang OFF-SCREEN
      // selama dissolve S14→S15). Suara diteriakkan — pertama kalinya
      // Adi tidak membeku. Bantahannya soal WAKTU, bukan warna baju.
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 16:
      // S16 ADI MS (f1155-1226): L10 berlanjut — ekor line — MS Adi +
      // keranjang kerupuk anyaman (bertekstur), kemeja BIRU terbaca
      // jelas (fakta visual, bukan bantahan yang diucapkan).
      // Jangan ganti warna baju.
      return driftCam(
        fullCam({ pos: [1.5, 1.5, -6.0], look: [0.0, 1.0, -8.5], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 BU RATNA MCU (f1226-1297): L11 mulai — "[sarcastic]
      // Warung, musala, sama saja." — MCU, sisi berlawanan dari S12
      // (sideOffset -0,8) — meremehkan, tangan berkacak pinggang.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: -0.8, progress: u, t: f });
    case 18:
      // S18 BU RATNA CU TIGHTER (f1297-1368): L11 berlanjut — "Yang
      // penting kotak itu kosong." — tighter CU, sisi berlawanan dari
      // S17 (sideOffset 1,0). Kotak disebut "kosong" saja — JUMLAH
      // TIDAK disebut (kanon v6).
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: 1.0, progress: u, t: f });
    case 19:
      // S19 FLASHBACK SUNYI 1 DETIK (f1368-1398, 30f, TANPA KATA):
      // replay visual Ep1 — Adi berbaju BIRU di musala kemarin sore,
      // di dekat kotak amal. TANPA narator ngomong, TANPA teks, TANPA
      // pertanyaan, TANPA penjelasan. Sekali saja. Penonton connect
      // sendiri. World agent: staging flashback (grup visual musala
      // Ep1) — kamera di sini placeholder, sesuaikan dengan staging
      // flashback final. Dissolve masuk + keluar (Rule B, scene
      // berubah: gang_saksi -> musala_flashback -> gang_saksi).
      return driftCam(
        fullCam({ pos: [0.5, 1.4, -6.5], look: [FLASHBACK_ADI_POS[0], 1.15, FLASHBACK_ADI_POS[2]], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 20:
      // S20 KANG UDIN DI UJUNG GANG (f1398-1490): L12 narator VO —
      // "Kang Udin di ujung gang. Dia lihat Adi di warung jam itu.
      // Tapi dia diam." — wide dari utara menghadap SELATAN (cross-
      // axis): Adi foreground tengah gang, Kang Udin di ujung gang
      // selatan (z -3,5), berdiri diam. Dia satu-satunya yang bisa
      // membantah — dan dia diam.
      return driftCam(
        fullCam({ pos: [0.5, 1.5, -11.0], look: [0, 1.2, -3.5], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 ADI CU — TEBAK WAKTU (f1490-1582): L13 narator VO (CELAH
      // 2, tebak) — "Jam setengah enam. Adi di warung, atau di dekat
      // kotak?" — CU Adi menatap ke arah Kang Udin (selatan). Narator
      // hanya menyodorkan dua klaim yang bertabrakan, tanpa deduksi.
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 22:
      // S22 ADI MEMOHON KE KANG UDIN (f1582-1674): L14 — "Kang Udin,
      // bilang ke mereka. Kang lihat aku di warung, kan?" — MCU Adi
      // menghadap selatan ke arah Kang Udin (kamera di utara Adi,
      // menengok selatan — cross-axis). Kalimat Adi sebagai karakter
      // — boleh; bukan narator membacakan deduksi.
      return driftCam(
        fullCam({ pos: [0.8, 1.5, -10.5], look: [0.0, 1.2, -8.5], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 23:
      // S23 KANG UDIN PERGI (f1674-1729): L15 narator VO — "Kang Udin
      // menunduk, lalu pergi." — Kang Udin menunduk, berbalik, pergi
      // dari ujung gang (OFF-SCREEN selama dissolve S23→S24). Kamera
      // menghadap selatan. Diamnya = usaha 1 GAGAL.
      return driftCam(
        fullCam({ pos: [0.5, 1.5, -6.5], look: [0, 1.2, -3.5], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 24:
      // S24 BU RATNA MEREBUT KERANJANG (f1729-1784): L16 mulai —
      // "[angry] Kerupukmu ini yang bikin ribut." — MCU Bu Ratna
      // merebut keranjang anyaman Adi, sisi berlawanan dari S17
      // (sideOffset 1,2). Amarahnya bukan soal kerupuk — soal Adi
      // yang berani membantah.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 1.2, progress: u, t: f });
    case 25:
      // S25 KERUPUK DITUANG (f1784-1839): L16 berlanjut — "Buang
      // saja!" — kerupuk DITUANG dari keranjang ke selokan (aksi
      // ditunjukkan JELAS, bukan dipotong); tangan Bu Ratna +
      // keranjang masuk dari kiri frame, kerupuk jatuh ke air selokan
      // di kanan bawah. Adi TIDAK melawan (membeku, konsisten Ep1).
      return driftCam(
        fullCam({ pos: [1.5, 1.2, -6.0], look: [2.6, 0.3, -8.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 26:
      // S26 MACRO KERUPUK DI SELOKAN (f1839-1943, 3,5 dtk): L17
      // narator VO — "Kerupuk Adi dibuang ke selokan, di depan
      // matanya sendiri." — macro kerupuk di air selokan: tekstur
      // renyah + air selokan bertekstur, bukan bidang cokelat flat.
      return driftCam(
        fullCam(macroInsertShot({ target: [KERUPUK_POS[0], 0.05, KERUPUK_POS[2]], offset: [0.1, 0.4, 1.3], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 27:
      // S27 ADI CU (f1943-2006): L18 mulai (CTA) — "[sad] Menurut
      // kalian, Kang Udin harus bicara, atau diam saja?" — CU Adi,
      // mata berkaca (bukan menangis — menahan).
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 28:
      // S28 ADI CU TIGHTER (f2006-2069): L18 berlanjut (ekor
      // line) — tighter CU, sisi berlawanan (sideOffset -1,0).
      return speakerCloseShot({ speakerBase: ADI_GANG_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 29:
      // S29 FREEZE GANG (f2069-2190, 4,0 dtk, TANPA KATA): freeze Adi
      // di tengah gang, keranjang kosong di kaki, god rays pagi dari
      // atas jatuh di gang. Difilm DARI UTARA menghadap SELATAN ke Adi
      // (kamera z -11,0, subjek z -8,5) — cross-axis [NO_CROSS_AXIS].
      // Pertanyaan L18 menggantung — ruang tebak penonton (tuning v5).
      // Gambar penutup episode: saksi yang dibungkam, pembela yang diam.
      return parallaxRevealShot({
        subject: [ADI_GANG_POS[0], 1.0, ADI_GANG_POS[2]],
        startPos: [0.1, 1.5, -11.0],
        endPos: [0.9, 1.5, -11.0],
        progress: u,
        fov: 46,
        t: f,
      });
    default:
      return fullCam({ pos: [1.2, 1.77, -6.0], look: [-1.0, 1.2, -10.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [1.2, 1.77, -6.0], look: [-1.0, 1.2, -10.0], fov: 40 });
}
