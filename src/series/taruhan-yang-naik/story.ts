// Story timeline, 26 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Taruhan yang Naik" — EPISODE 5 season C "Anak yang Difitnah"
// (taruhan-yang-naik, Fase 1, 2026-12-11). MIDPOINT serial misteri
// 10 episode: Hari 2 siang, Balai warga — taruhan naik (pengajian
// terancam bubar, pemilik kontrakan ancam usir ayah angkat Adi);
// Pak RT menegaskan sidang tetap Hari 3 jam 19:00, tidak dimajukan,
// putusan berdasarkan bukti. Slot tayang menunggu keputusan user.
//
// CERITA KANONIK v5 (jangan ubah — lihat src/series/anak-yang-difitnah/BIBLE.md):
// Adi 12 thn, anak yatim penjual kerupuk, dituduh mencuri uang kotak
// amal musala. Bu Ratna bendahara pengajian, sebenarnya yang ambil
// untuk tutup utang arisan Rp500.000 — JUMLAH TIDAK DISEBUT di
// Ep1–Ep9, hanya Bu Ratna yang tahu, dia kepleset sebut di Ep10.
// Ayah angkat Adi terancam diusir kontrakan (nunggak 2 bulan, ditanam
// Ep2, ditegaskan di sini L3). Saksi anak kecil lihat Bu Ratna dari
// jendela musala (bicara Ep9, saksi Ep10). Deadline: sidang warga
// Hari 3 jam 19:00. Hanya 1 sidang final (Ep10); Ep8 rapat darurat,
// BUKAN sidang. Bukti final: tasbih berinisial R milik Bu Ratna +
// saksi anak kecil.
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — pemilik kontrakan: "Kalau tidak terbukti, keluar dari
// kontrakan saya!" (L1, S1). KOREKSI dari draf awal: sidang TIDAK
// dimajukan — hook yang sempat tertulis "Sidang dimajukan, pengajian
// terancam bubar" SALAH dan sudah dibuang; yang benar ancaman usir
// pemilik kontrakan, dan Pak RT menegaskan sidang tetap Hari 3 jam
// 19:00 (L9). [NO_TEXT_0_3S] Fase 2 WAJIB menekan subtitle/overlay
// apa pun pada f0–90 (Subtitles.tsx: jangan render kata yang jatuh di
// f0–90); pelanggaran = FAIL gate teks. Tidak ada overlay "KAMPUNG
// RAMADHAN" di episode ini (pembuka serial baru, bukan arc Ramadan).
//
// TUNING v5 — 4 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Narator (v3 id_male_doc) awal/tengah, hanya fakta + celah
// terbuka — L5: "Sidang tinggal satu hari lagi. Besok jam tujuh
// malam." (2) Narator, tebak — L14 (FIX v6 2026-12-11): "Adi cuma
// punya satu hari. Bukti apa yang bisa dia bawa besok?" (3) Pak RT,
// perintah + deadline — L15: "Besok jam tujuh, sidang final. Bawa
// bukti." (4) Adi (id_male_casual), janji + pilihan moral — L13:
// "Aku buktikan, Yah." + L16: "Kalau kalian jadi aku, kalian percaya
// siapa? Aku, atau Bu Ratna?" Recall "Baju Adi di episode satu warna
// apa ya?" DIHAPUS (fix v6): bukti baju biru hanya 1x di Ep4
// (flashback 1 dtk, tanpa narasi/teks/pertanyaan) — JANGAN diulang.
// Saksi palsu Ep4 bohong soal WAKTU (Adi jam 17:30 masih jualan di
// warung), BUKAN soal warna baju. DILARANG narator membacakan deduksi
// penonton ("kok...?", "berarti...", "ternyata...", "kalian sadar
// nggak...?", "ini artinya...") — narator di episode ini HANYA fakta
// + celah terbuka + 1 tebak; tidak ada satu pun kalimat deduksi.
// Kata "kok" di L6 diucapkan IBU-IBU 1 sebagai karakter (keraguan
// warga) — dibolehkan: karakter BOLEH ucapkan pikirannya sendiri.
//
// MAKNA TERSIRAT (bukan dialog): balai warga yang penuh tapi sunyi
// saat Adi berjanji (S21 wide sunyi 2,0 dtk, TANPA KATA) = seluruh
// kampung menahan napas menunggu bukti; surat kontrakan di tangan
// pemilik (S1 + S4 macro) = rumah Adi yang sudah di ujung tanduk.
// Keduanya disampaikan LEWAT GAMBAR, bukan lewat narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): surat kontrakan di
// tangan pemilik (S1 + S4 macro, L3–L4) + warga terbelah dua kelompok
// (S18 wide, L11); (2) TEORI PERTAMA masih hidup dan diperkuat:
// Adi yang ngambil — didukung ancaman usir pemilik kontrakan (L1,
// L4) dan pembelaan Bu Ratna atas citranya (L7–L8); (3) tebakan salah
// BELUM dibantah di episode ini — bantahan visual datang di Ep10
// (tasbih berinisial R + saksi anak kecil); bantahan saksi palsu di
// Ep4 soal WAKTU (Adi jam 17:30 masih jualan di warung, bukan di
// dekat kotak) TIDAK diulang/dibahas di sini; (4) CTA = 1 pertanyaan
// Adi (L16) yang menunjuk pihak yang sudah ada (Adi vs Bu Ratna),
// tanpa fakta baru.
//
// TIMING — RIIL FASE 2 (retime dari words.json RESTITCHED 2026-12-11,
// METODE REMAKE penutup: antar-line +12f, beat sunyi S21 60f ganti gap
// L13->L14, ekor freeze S26 +52f; simulasi /tmp/words_retimed.json 0 diff):
// 16 line, 156 kata script, 26 shot, 17 beat (16 line + 1 beat visual
// sunyi: wide balai S21). TOTAL 2340f = 78,00 dtk @ 30fps — voice raw
// 68,68 dtk + gap visual 7,60 dtk + ekor 1,73 dtk; kata terakhir "Ratna?"
// berakhir f2288 (76,27 dtk). Mean shot 3,00 dtk (band channel 2,5–3,0).
// WPS RIIL 2,00 (156 kata / 78,00 dtk; 2,05 per kata-terakhir 76,27 dtk)
// — lihat [ACTING_WPS] di bawah. CATATAN: total 78,00 dtk BUKAN 70,68 dtk
// (70,68 = voice raw + S21 saja, tanpa gap antar-line +12f dan ekor +52f
// yang dimandatkan BLUEPRINT — versi itu menghancurkan beat visual).
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). SET BARU TOTAL (aturan user 2026-12-05: tiap episode dunia
// baru): balai warga — PEMAKAIAN PERTAMA balai (dipakai ulang Ep8 +
// Ep10, reuse HANYA set/geometri/registry/props/rig/light pair,
// JANGAN reuse script, shot list, blocking, denah/seed, atau
// opening-shot copy-paste). Podium Pak RT di sisi UTARA (z -15),
// pintu di sisi SELATAN (z -8), deret ibu-ibu kiri/kanan. Fase 2
// me-roll SitePlan BARU (typology + seed baru) dan MEMVERIFIKASI
// ULANG semua posisi; angka di sini BUKAN hasil ukur dunia baru.
// breakdown.ts Fase 2 WAJIB memakai nilai story.ts (jangan redeclare;
// divergensi world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` = stagings — `balai_siang` (SATU site:
// balai warga + pintu/teras siang, S1–S26). TIDAK ADA cutaway di
// episode ini (tanpa dalil — beat agama mendarat di resolusi musim;
// midpoint ini murni taruhan naik). Dissolves follow Rule B: 12f on
// a scene/subject change, 8f where the subject stays. No `cut` in
// Fase 1 (Fase 2 may convert where legal: same subject + size/angle
// change + camera movement).
// Time: Hari 2 siang, SATU mood siang terang — DITANDAI cahaya, bukan
// timeJump. Per-shot `light`: "day" semua shot.
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// siang TAMBAH light ray (god rays/volumetric) dari ATAS lewat
// jendela tinggi balai — god rays WAJIB dari atas/langit, TIDAK PERNAH
// dari tanah (gate qa_light_above_only). God rays WAJIB terlihat JUGA
// di close-up (residual ep 5: S15 close-up cuma glow) — verifikasi di
// pre-viz/stills. Malam sodium_vapor_night TIDAK dipakai episode ini.
// Cross-axis: S21 wide sunyi dari timur menghadap BARAT —
// [NO_CROSS_AXIS] satisfied via S21 (S2 + S18 pindah ke teras
// menghadap UTARA pada koreksi integrasi 2026-12-11 — lihat
// KOREKSI TERUKUR di atas; wide dari podium tidak bisa memuat
// subjek di 9:16).
// Shot 1 (wide balai + pemilik kontrakan mengancam + ayah + Adi)
// BEDA dari S1 episode mana pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 4/5/penutup + Ep1 (tren 0,63→0,69→
// 0,82→0,78→0,77, ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4 gate) — 4 family RIIL di
// story.ts (gate mengukur dari NAMA FUNGSI kamera, bukan label shot):
// macro (macroInsertShot S4 surat, S22 tangan Adi), speaker_mcu
// (speakerCloseShot S3/S5–S6/S8/S10–S14/S16/S19/S23–S25), foreground_
// frame (parallaxRevealShot S26 push-in penutup), crane (craneSweepShot
// S21 wide sunyi — FIX-5 2026-12-11). driftCam/fullCam wide establish
// (S1/S2/S7/S9/S15/S17/S18/S20) TIDAK dihitung gate sebagai family —
// framing wide/two-shot tetap ada, hanya tidak menambah entropi.
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah). Aturan umum baru: shake maksimal 2
// detik dan HANYA di punch line — tapi episode ini NOL.
// dutch reaction TIDAK dipakai (tidak ada gasp dutch; janji Adi
// dibaca lewat balai yang mendadak sunyi, bukan tilt).
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama surat
// kontrakan (kop + stempel + lipatan kertas BERTEKSTUR, bukan bidang
// putih flat), tangan Adi yang terkatup (S22 macro), baju Adi tetap
// biru (kontinuitas Ep1 — BUKAN clue di episode ini, fix v6), lantai
// balai (ubin/kayu), podium + meja + kursi balai, jendela tinggi. Walk: pemilik
// kontrakan masuk satu langkah pendek (S1); Adi TIDAK jalan di
// episode ini (berdiri di tempat saat berjanji) — tidak ada
// stride/gait yang perlu di-cap.
// SUARA: Narator id_male_doc (v3), Pemilik kontrakan id_male (v3,
// direction tegas/marah), Ayah angkat id_male (v3, direction
// nervous/pelan — dibedakan dari pemilik), Ibu-ibu 1 + Ibu-ibu 2
// id_female_ratna (v3, direction berbeda: Ibu 1 [curious]/ragu,
// Ibu 2 [angry]/membela — JANGAN pakai suara cowok untuk ibu-ibu),
// Bu Ratna id_female_ratna (v3, voice_id ByhtTqAIWVBpr3VOqHjx,
// "Ratna – Striking and Assured", female middle-aged, eleven_v3,
// stability 0.5 — audisi selesai 2026-12-11 02:05 WIB), Pak RT
// id_bapak_tegas (v3, cast lock config/voice_direction.json —
// kontinuitas Rajab), Adi id_male_casual (v3). Tags audio 8 line:
// L1 [angry], L3 [nervous], L4 [angry], L6 [curious], L7 [angry],
// L8 [sighs], L9 [exhales], L12 [nervous] — semua dari
// config/audio_tags.allowed (config/voice_direction.json); TIDAK ada
// tag asing seperti [trembling]/[calm]/[scoffs]/[softly].
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  craneSweepShot,
  driftCam,
  fullCam,
  macroInsertShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (pola Ep1 season C: gate
// MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA — sebagian sudah jadi gate scripts/qa_mystery.mjs;
// deklarasi ini ditulis sebagai teks terstruktur supaya gate bisa
// membacanya nanti, dan supaya reviewer manusia bisa mengaudit parity
// narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Siapa yang ngambil isi kotak amal musala — dan apa bukti yang bisa Adi bawa besok jam tujuh?",
  theoryFirst:
    "Adi yang ngambil — didukung ancaman usir pemilik kontrakan (L1/L4, S1/S5–S6: 'Kalau tidak terbukti, keluar dari kontrakan saya!') dan citra dermawan Bu Ratna (L7, S10–S11).",
  clue1:
    "Surat kontrakan di tangan pemilik (S1 + S4 macro + L3–L4: ayah nunggak 2 bulan) + warga terbelah dua kelompok (S18 wide + L11: sebagian ragu pada Bu Ratna, sebagian masih percaya).",
  clue2Reframe:
    "BELUM di episode ini — Clue 2 (reframe) datang di Ep10: tasbih berinisial R milik Bu Ratna + saksi anak kecil. TIDAK ADA clue baru soal baju di sini — bukti baju biru hanya 1x di Ep4 (flashback 1 dtk, tanpa narasi); saksi palsu Ep4 bohong soal WAKTU (Adi jam 17:30 masih di warung), bukan soal warna baju (fix v6).",
  wrongGuess: "Adi yang ngambil isi kotak amal (L1/L4, S1/S5–S6).",
  visibleRefutation:
    "DITUNDA ke Ep10 (tasbih berinisial R + saksi anak kecil lihat Bu Ratna dari jendela musala). Di Ep5 TIDAK ADA bantahan — penonton hanya diberi surat kontrakan + warga terbelah sebagai bahan.",
  ctaQuestion:
    "Kalau kalian jadi aku, kalian percaya siapa? Aku, atau Bu Ratna? (L16 Adi, S25–S26 — 1 pertanyaan, menunjuk pihak yang sudah ada, tanpa fakta baru.)",
  evidence: ["surat_kontrakan", "warga_terbelah", "sidang_hari_3_jam_19"],
};

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs): Ep5, Hari 2 siang,
// sidang final BUKAN di episode ini (Ep10, Hari 3 jam 19:00), kotak amal
// TIDAK terkunci, inisial R pertama terbaca Ep6 (koreksi kanon 2026-12-11).
// Pak RT menegaskan sidang TIDAK dimajukan (L9) — bukan sidang putusan.
export const STORY_CHAIN = {
  season: "C",
  episode: 5,
  day: 2,
  hour: 13,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};

// [ACTING_WPS] WAIVER — per-episode, deklarasi Fase 1 (alasan diajukan
// ke koordinator bersama cerita ini; preseden ep 2–5 + remake +
// penutup + Ep1: waiver 2,10 / 2,28 / 2,26 / 2,13 / 1,63 / 1,73 / 1,99):
// WPS RIIL 2,00 < 2,3 (156 kata / 78,00 dtk; 2,05 per kata-terakhir 76,27 dtk; voice raw 2,27 per 68,68 dtk).
// Penyebabnya BUKAN narator lambat — narator id_male_doc ~2,6 kata/dtk
// dan dialog v3 ~1,9 kata/dtk (sama seperti Ep1) — melainkan dialog
// emosional yang lambat (ancaman pemilik kontrakan, pembelaan gemetar
// ayah + Adi, pengumuman sidang Pak RT yang pelan-tegas) + 2,0 dtk
// keheningan visual SENGAJA di tengah (wide balai sunyi S21, supaya
// janji Adi menggantung dan penonton sempat menebak). Menambah kata
// narasi filler supaya WPS naik = telling-over-showing yang user
// kondem; memotong beat sunyi = membatalkan makna tersirat episode
// ini (balai penuh tapi sunyi). Rekomendasi: TERIMA waiver ini. Gate
// (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan ini,
// bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Angka WPS FINAL diukur dari words.json RESTITCHED Fase 2
// (156 kata / 78,00 dtk = 2,00; voice raw 68,68 dtk = 2,27).
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 Ep5 season C 2026-12-11. WPS estimasi 2,00 vs gate 2,3 — gap 0,30. Bukan narator lambat (id_male_doc ~2,6 kata/dtk, dialog v3 ~1,9 kata/dtk, sama seperti Ep1): dialog emosional lambat (ancaman pemilik kontrakan, pembelaan gemetar ayah + Adi, pengumuman sidang Pak RT yang pelan-tegas) + 2,0 dtk wide balai sunyi SENGAJA (makna tersirat: seluruh kampung menahan napas, tuning v5). Menambah kata filler = telling-over-showing; memangkas beat sunyi = membatalkan makna tersirat. Preseden ep 2 (2,10), ep 3 (2,28), ep 4 (2,26), ep 5 (2,13), remake (1,63), penutup (1,73), Ep1 (1,99).",
};

// [ACTING_GAP] WAIVER — per-episode (mekanisme qa_voice_acting.py:
// export const ACTING_GAP_WAIVER = { reason: "..." } di story.ts).
// Jeda sunyi terpanjang 2,10 dtk antar-line L13->L14 = beat sunyi S21
// (wide balai sunyi 60f, 2,0 dtk + gap raw 0,12 dtk): seluruh kampung
// menahan napas setelah janji Adi — makna tersirat episode ini, HARUS
// dilihat tanpa narasi di atasnya. Bukan dead air: jeda SENGAJA yang
// diukur dari words.json RESTITCHED (METODE REMAKE). Preseden penutup:
// jeda visual 2,80 dtk; Ep1: 0,96 dtk.
export const ACTING_GAP_WAIVER = {
  reason: "Ep5 season C 2026-12-11, retime words.json RESTITCHED. Jeda sunyi 2,10 dtk L13->L14 = beat sunyi S21 (wide balai sunyi 60f, 2,0 dtk): seluruh kampung menahan napas setelah janji Adi — makna tersirat episode ini, HARUS dilihat tanpa narasi. Jeda SENGAJA, bukan dead air. Preseden penutup 2,80 dtk.",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep5 season C: hook detik 0–3 hanya ancaman pemilik kontrakan + gambar (pemilik mengacungkan surat, ayah menunduk, Adi membeku). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
// KOREKSI TERUKUR — INTEGRASI 2026-12-11 (MUS, verifikasi proyeksi
// 9:16 via projectNdc, BUKAN asumsi): blocking Fase 1/2 dirancang
// seolah frame 16:9 — di 9:16 (fov vertikal 52–54 = horizontal HANYA
// ~32° total) SEMUA wide gagal memuat subjeknya. Terukur sebelum
// koreksi: S1 pemilik ndc x 2,14 + ayah -1,67 (pembicara HOOK DI LUAR
// FRAME — [SPEAKER_FRAMING_BOX] FAIL); S2 ibu1 1,30 / ibu2 -1,62;
// S18 ibu1 1,24 / ibu2 -1,55 (split TIDAK TERBACA — hanya strip
// tengah kosong); S9 ibu2 1,68; S21 pemilik -1,50. Akar: kamera wide
// terlalu dekat (jarak 2,5–4 m) untuk rentang subjek 3–5 m.
// Perbaikan (posisi + 5 kamera, BUKAN scale/zoom): trio dirapatkan
// (pemilik 2,0→1,2; ayah -1,0→-0,7; surat ikut tangan pemilik
// 2,0→1,2); jangkar split Ibu1/Ibu2 ke ±0,8 (dari ±2,5/2,8 — mereka
// bangkit ke depan deret untuk bicara); Bu Ratna 1,5→1,9 (jaga jarak
// 1,0 m dari Ibu2); 4 warga dalam deret ke ±1,4 (world.ts); kamera
// wide pindah ke teras/pintu (jarak 5–7 m) — S1 di ambang pintu
// [0,3, 1,6, -7,4] f58, S2 di teras [0, 1,7, -6] f54, S18 di teras
// [0, 1,8, -5] f56, S21 [4, 1,8, -10,8] f52; S9 mundur ke -9,2.
// Terukur sesudah koreksi (projectNdc, kepala): S1 pemilik 0,80 /
// ayah -0,78 / Adi -0,56 / surat 0,84; S2 10 orang -0,90..0,74;
// S9 ibu1 -0,81 / ibu2 0,64; S18 kiri -0,79..-0,40 vs kanan
// 0,37..0,85 (split TERBACA); S21 pemilik -0,89 / ayah -0,61 /
// Adi -0,20 / ibu1 0,42. S2 + S18 kini menghadap UTARA (dari teras) —
// cross-axis TINGGAL S21 (barat); [NO_CROSS_AXIS] tetap lolos via
// S21. S7 tidak berubah (Pak RT 0,00 + ayah -0,85 + ibu1 -0,65 /
// ibu2 0,58 — sudah benar dengan posisi baru). MCU/CU speakerCloseShot
// menyesuaikan otomatis dari posisi baru (tidak ada perubahan shot).
// BLUEPRINT.md + world.md + breakdown.ts diperbarui mengikuti ini.
export const BALAI_POS: [number, number, number] = [0, 0, -14.0];
export const PINTU_POS: [number, number, number] = [0, 0, -8.0];
export const PEMILIK_POS: [number, number, number] = [1.2, 0, -11.0];
export const AYAH_POS: [number, number, number] = [-0.7, 0, -11.5];
export const ADI_POS: [number, number, number] = [-0.5, 0, -12.0];
export const PAK_RT_POS: [number, number, number] = [0, 0, -15.0];
export const BU_RATNA_POS: [number, number, number] = [1.9, 0, -13.8];
export const IBU1_POS: [number, number, number] = [-0.8, 0, -13.0];
export const IBU2_POS: [number, number, number] = [0.8, 0, -13.5];
export const WARGA_POS: [number, number, number] = [0, 0, -12.5];
export const SURAT_POS: [number, number, number] = [1.2, 1.1, -10.8];
export const JENDELA_POS: [number, number, number] = [0, 2.5, -16.5];

// [BREAKDOWN_WAIVER] — per-episode, deklarasi INTEGRASI 2026-12-11
// (preseden Ep2 tasbih-yang-buram: qa_breakdown PASS dengan 217 waived;
// gate membaca waiver ini dari story.ts, bukan breakdown.ts). Dua kelas,
// SEMUANYA keterbatasan model lingkaran-XZ / pusat-NDC gate (bukan
// geometri yang salah — posisi terukur dari world.ts, TIDAK diubah untuk
// menyenangkan gate):
// (1) CLEARANCE (238) — gate membandingkan lingkaran XZ padat + buffer
// 0,22 m dan tidak bisa melihat SUMBU Y / dinding: (a) stacking
// vertikal — teko + 2 gelas di ATAS meja podium (teko↔gelas_1/2,
// gelas_1↔gelas_2, podium↔teko/gelas_1/2); (b) dinding-vs-lantai —
// jendela tinggi menempel di dinding utara (podium↔jendela), spanduk di
// dinding selatan di atas pintu (pintu↔spanduk), sandal Adi di lantai di
// bawah spanduk (sandal↔spanduk, pintu↔sandal); (c) adjacency yang
// didesain — 4 tikar bersebelahan membentuk lantai duduk (tikar↔tikar,
// depan↔belakang), tikar belakang menyentuh kaki podium (podium↔tikar
// belakang, 3,56 m vs 3,72 m — tikar MEMANG digelar sampai ke podium).
// (2) SILHOUETTE (3, beat 2 + 11) — pintu_balai vs meja_podium /
// podium_balai "merge" di kamera teras S2/S18: gate hanya membandingkan
// pusat NDC (ndcDx 0,000) tanpa depth — pintu 1 m di depan kamera (di
// luar frame: kusen ±1,2 m vs setengah-lebar pandang 0,29–0,37 m di
// bidang pintu), podium 7–9 m di belakangnya; keduanya TIDAK PERNAH
// bertumpuk di frame (kamera melihat MENEMBUS bukaan pintu, bukan
// pintunya). Ruang (balai_warga) SENGAJA TIDAK didaftarkan sebagai hero
// prop — ruang adalah LOKASINYA, bukan prop di dalamnya.
export const BREAKDOWN_WAIVER = {
  reason: "Integrasi season C Ep5 2026-12-11. CLEARANCE: gate lingkaran-XZ + buffer 0,22 m tidak melihat sumbu Y/dinding — stacking vertikal teko + 2 gelas di atas meja podium + jendela tinggi di dinding utara vs podium + spanduk di dinding selatan vs pintu/sandal di lantai + 4 tikar bersebelahan sampai ke kaki podium (adjacency didesain). SILHOUETTE beat 2 + 11: pintu 1 m di depan kamera teras vs podium 7-9 m di belakangnya sepanjang sightline yang sama — terpisah depth + pintu di luar frame, gate hanya bandingkan pusat NDC. Ruang balai TIDAK didaftarkan sebagai prop (ruang adalah lokasi). Posisi TIDAK diubah (terukur world.ts). Preseden Ep2 (217 waived).",
  classes: ["CLEARANCE", "SILHOUETTE"],
  props: ["gelas_air_1", "gelas_air_2", "jendela_tinggi_balai", "pintu_balai", "podium_balai", "sandal_adi_biru", "spanduk_acara_warga", "teko_air", "tikar_warga_kanan_belakang", "tikar_warga_kanan_depan", "tikar_warga_kiri_belakang", "tikar_warga_kiri_depan", "meja_podium"],
};

// [PROP_READABILITY_WAIVERS] — per-episode (preseden Ep2
// tasbih-yang-buram + SHOT_CONTRAST_WAIVERS L-MUS-017; gate hanya
// mengizinkan check "PROP_NEVER_VISIBLE" + "BOARD_CLIPPED").
// (a) sandal_adi_biru + tikar_warga DATAR (0,02–0,03 m): gate mengukur
// HANYA proyeksi vertikal bbox (top.y - bottom.y) — prop datar TIDAK
// PERNAH bisa mencapai 40 px (tikar terbaik 5 px di S21; sandal 0 px
// karena kecil + jauh, bukan karena hilang). Keduanya HADIR +
// BERTEKSTUR + TERLIHAT sebagai area lantai di wide (tikar 2,6x1,6 m
// di bawah warga duduk S1/S2/S7/S18/S21; sandal Mint biru di lantai
// dekat kaki Adi) — yang memverifikasi model + teksturnya adalah
// stills checklist (hero_prop_real_content), backstop yang gate ini
// sendiri tunjuk. (b) tenda_hajatan + selokan_terbuka adalah 2 dari 3
// "only here" SIGNATURE SitePlan (qa_site_plan menuntut keduanya ADA
// di world.ts) — tapi TIDAK PERNAH masuk frame mana pun BY DESIGN:
// semua 26 shot di dalam balai/teras menghadap utara/barat; tenda
// (z -3,2) + selokan (z -1,5) ada di SELATAN kamera teras (di belakang
// kamera S1/S2/S18). 0 px = tidak pernah di frame, BUKAN terhalang.
// Keduanya dressing eksterior jalan, bukan subjek episode ini.
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "sandal_adi_biru",
    check: "PROP_NEVER_VISIBLE",
    reason: "Sandal jepit datar 0,03 m (Mint GLB biru, keputusan FINAL user 2026-12-10) — metrik vertikal gate tidak bisa mencapai 40 px untuk prop datar; sandal HADIR + BERTEKSTUR di lantai dekat kaki Adi, terlihat sebagai area lantai di wide, diverifikasi stills checklist (model + tekstur Mint).",
  },
  {
    prop: "tikar_warga",
    check: "PROP_NEVER_VISIBLE",
    reason: "Tikar lantai datar 0,02 m (4 tikar 2,6x1,6 m) — metrik gate (proyeksi vertikal bbox) tidak bisa mengukur luas lantai (terbaik 5 px di S21); tikar TERLIHAT sebagai area lantai bertekstur di bawah warga duduk di wide S1/S2/S7/S18/S21, diverifikasi stills checklist.",
  },
  {
    prop: "tenda_hajatan",
    check: "PROP_NEVER_VISIBLE",
    reason: "Signature SitePlan tenda_hajatan_terpasang (qa_site_plan menuntutnya ADA) — dressing eksterior di selatan teras (z -3,2), di belakang kamera S1/S2/S18; tidak pernah masuk frame BY DESIGN karena semua 26 shot di dalam balai/teras menghadap utara/barat. 0 px = tidak di frame, bukan terhalang.",
  },
  {
    prop: "selokan_terbuka",
    check: "PROP_NEVER_VISIBLE",
    reason: "Signature SitePlan selokan_terbuka_papan (qa_site_plan menuntutnya ADA) — dressing eksterior di selatan teras (z -1,5), di belakang kamera S1/S2/S18; tidak pernah masuk frame BY DESIGN karena semua 26 shot di dalam balai/teras menghadap utara/barat. 0 px = tidak di frame, bukan terhalang.",
  },
  {
    prop: "podium_balai",
    check: "PROP_NEVER_VISIBLE",
    reason: "Dais podium datar 0,06 m — TERLIHAT 35 px di S15 (hanya 5 px di bawah ambang 40 px gate): alas podium tempat Pak RT berdiri + meja pidato di atasnya, terbaca di wide S7/S15/S17 sebagai strip alas + permukaan pijakan. Ambang 40 px tidak masuk akal untuk anak tangga 6 cm; diverifikasi stills checklist.",
  },
  {
    prop: "lampu_minyak_teras",
    check: "PROP_NEVER_VISIBLE",
    reason: "Lampu minyak FISIK di dinding teras (z -6,9) — jangkar warm light-pair SitePlan (siang: tidak menyala, tanpa PointLight); tidak pernah masuk frame BY DESIGN karena semua kamera teras (S1/S2/S18) menghadap utara, lampu ada di belakang kamera. Perannya penanda light-pair, bukan subjek frame.",
  },
  {
    prop: "teras_balai",
    check: "PROP_NEVER_VISIBLE",
    reason: "Lantai teras (ground) tempat kamera S1/S2/S18 BERDIRI — permukaan tanah yang difilm dari atasnya, bukan subjek 40 px; ambang pintu + strip lantai teras terbaca di bawah frame wide S1/S2/S18, diverifikasi stills checklist.",
  },
];

export const TOTAL = 2340; // 78,00 dtk @ 30fps (RIIL Fase 2 — retime dari words.json RESTITCHED; voice raw 68,68 dtk + gap visual 7,60 dtk + ekor 1,73 dtk; kata terakhir f2288; 156 kata script, mean shot 3,00 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (17 beats = 16 voice lines + 1 silent
// visual beat: 14 = wide balai sunyi S21; 26 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 4, 7: 5, 8: 6, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 9, 16: 10, 17: 10, 18: 11, 19: 12, 20: 13,
  21: 14, 22: 15, 23: 15, 24: 16, 25: 17, 26: 17,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 110, light: "day", scene: "balai_siang", subject: "pemilik_kontrakan" },
  { id: 2, a: 110, b: 261, light: "day", scene: "balai_siang", subject: "pengajian", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 261, b: 331, light: "day", scene: "balai_siang", subject: "ayah_angkat", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 331, b: 403, light: "day", scene: "balai_siang", subject: "surat_kontrakan", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 403, b: 464, light: "day", scene: "balai_siang", subject: "pemilik_kontrakan", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 464, b: 593, light: "day", scene: "balai_siang", subject: "pemilik_kontrakan", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 593, b: 700, light: "day", scene: "balai_siang", subject: "balai", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 700, b: 789, light: "day", scene: "balai_siang", subject: "ibu_ibu_1", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 789, b: 837, light: "day", scene: "balai_siang", subject: "ibu_ibu_1", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 837, b: 931, light: "day", scene: "balai_siang", subject: "ibu_ibu_2", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 931, b: 985, light: "day", scene: "balai_siang", subject: "ibu_ibu_2", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 985, b: 1139, light: "day", scene: "balai_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1139, b: 1196, light: "day", scene: "balai_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1196, b: 1283, light: "day", scene: "balai_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1283, b: 1355, light: "day", scene: "balai_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 16, a: 1355, b: 1428, light: "day", scene: "balai_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1428, b: 1498, light: "day", scene: "balai_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1498, b: 1658, light: "day", scene: "balai_siang", subject: "pengajian", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1658, b: 1761, light: "day", scene: "balai_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1761, b: 1810, light: "day", scene: "balai_siang", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1810, b: 1870, light: "day", scene: "balai_siang", subject: "balai", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1870, b: 1947, light: "day", scene: "balai_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1947, b: 1993, light: "day", scene: "balai_siang", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 1993, b: 2096, light: "day", scene: "balai_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 2096, b: 2198, light: "day", scene: "balai_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 26, a: 2198, b: 2340, light: "day", scene: "balai_siang", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Aturan umum baru: shake maksimal 2 detik dan HANYA di
// punch line — tapi episode ini NOL (janji Adi dibaca lewat balai
// yang mendadak sunyi, bukan lewat guncangan kamera).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [PEMILIK_POS[0], 1.35, PEMILIK_POS[2]] }, // S1 wide hook
  { f: 110, cInf: 10.0, focus: () => [WARGA_POS[0], 1.3, WARGA_POS[2]] }, // S2 kerumunan wide
  { f: 261, cInf: 9.0, focus: () => [AYAH_POS[0], 1.35, AYAH_POS[2]] }, // S3 ayah MCU
  { f: 331, cInf: 7.0, focus: () => [SURAT_POS[0], 1.1, SURAT_POS[2]] }, // S4 macro surat
  { f: 403, cInf: 9.0, focus: () => [PEMILIK_POS[0], 1.35, PEMILIK_POS[2]] }, // S5 pemilik MCU
  { f: 464, cInf: 9.0, focus: () => [PEMILIK_POS[0], 1.35, PEMILIK_POS[2]] }, // S6 pemilik CU
  { f: 593, cInf: 10.0, focus: () => [BALAI_POS[0], 1.3, BALAI_POS[2]] }, // S7 wide balai
  { f: 700, cInf: 9.0, focus: () => [IBU1_POS[0], 1.3, IBU1_POS[2]] }, // S8 ibu 1 MCU
  { f: 789, cInf: 9.0, focus: () => [IBU1_POS[0], 1.3, IBU1_POS[2]] }, // S9 ibu 1 + ibu 2
  { f: 837, cInf: 9.0, focus: () => [IBU2_POS[0], 1.3, IBU2_POS[2]] }, // S10 ibu 2 MCU
  { f: 931, cInf: 9.0, focus: () => [IBU2_POS[0], 1.3, IBU2_POS[2]] }, // S11 ibu 2 CU
  { f: 985, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S12 Bu Ratna MCU
  { f: 1139, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S13 Bu Ratna CU
  { f: 1196, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S14 Pak RT MCU
  { f: 1283, cInf: 10.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S15 Pak RT wider
  { f: 1355, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S16 Pak RT CU
  { f: 1428, cInf: 10.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S17 Pak RT wider
  { f: 1498, cInf: 10.0, focus: () => [WARGA_POS[0], 1.3, WARGA_POS[2]] }, // S18 wide terbelah
  { f: 1658, cInf: 9.0, focus: () => [ADI_POS[0], 1.25, ADI_POS[2]] }, // S19 Adi MCU
  { f: 1761, cInf: 9.0, focus: () => [ADI_POS[0], 1.25, ADI_POS[2]] }, // S20 Adi + ayah
  { f: 1810, cInf: 10.0, focus: () => [ADI_POS[0], 1.25, ADI_POS[2]] }, // S21 wide sunyi
  { f: 1870, cInf: 7.0, focus: () => [-0.26, 0.59, ADI_POS[2]] }, // S22 macro tangan Adi (KOREKSI TERUKUR: tangan y 0,59, bukan 0,95)
  { f: 1947, cInf: 9.0, focus: () => [ADI_POS[0], 1.25, ADI_POS[2]] }, // S23 Adi MCU
  { f: 1993, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S24 Pak RT MCU
  { f: 2096, cInf: 9.0, focus: () => [ADI_POS[0], 1.25, ADI_POS[2]] }, // S25 Adi MCU
  { f: 2198, cInf: 9.0, focus: () => [ADI_POS[0], 1.25, ADI_POS[2]] }, // S26 Adi CU push-in
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-110): wide balai dari TERAS — pemilik kontrakan di
      // kanan mengacungkan surat, ayah menunduk di kiri, Adi membeku
      // di tengah. L1: "[angry] Kalau tidak terbukti, keluar dari
      // kontrakan saya!" — NOL tulisan di layar f0-90 ([NO_TEXT_0_3S]).
      // KOREKSI INTEGRASI ronde 2: ambang pintu [0,3, 1,6, -7,4] f58
      // memuat trio (pemilik 0,80) TAPI gagal beat-level
      // [SPEAKER_FRAMING] (fov 58 > 54 + pemilik 0,80 > 0,78) — kamera
      // pindah ke teras [0,5, 1,5, -5,6] f50 + look [0,2, 1,3, -11,8];
      // terukur pemilik 0,68 / ayah -0,59 / Adi -0,41 / surat 0,70,
      // dist 5,45 m — ketiganya dalam frame DAN lolos gate speaker.
      // Beda dari S2: posisi 0,67 m + fov 50 vs 54 ([CAMERA_DIVERSITY]
      // aman). Kamera di teras (z -5,6), 1,6 m dari pintu — kusen
      // (±1,2 m) di luar frame, bukan keyhole.
      return driftCam(
        fullCam({ pos: [0.5, 1.5, -5.6], look: [0.2, 1.3, -11.8], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 KERUMUNAN (f110-261): L2 narator VO — "Hari kedua, siang.
      // Balai warga penuh sesak, tapi pengajian terancam bubar." —
      // wide kerumunan dari TERAS menghadap UTARA ke podium (KOREKSI
      // INTEGRASI: dari podium menghadap selatan TIDAK memuat jangkar
      // — ibu1 ndc 1,30 / ibu2 -1,62; dari teras [0, 1,7, -6] f54
      // terukur 10 orang -0,78..0,64, balai terbaca penuh sesak;
      // cross-axis tinggal S21 barat). God rays dari jendela tinggi
      // di belakang subjek. F61 = koreksi INTEGRASI 2026-12-11:
      // S1->S2 kontras size 1,18 < 1,35 (SHOT_CONTRAST) — f61
      // menaikkan size ratio ke 1,36; beat 2 narator VO (bukan
      // dialogue) jadi batas fov 54 SPEAKER_FRAMING tidak berlaku.
      return driftCam(
        fullCam({ pos: [0.0, 1.7, -6.0], look: [0.2, 1.3, -12.5], fov: 61 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 AYAH MCU (f261-331): L3 mulai — "[nervous] Pak, saya sudah
      // nunggak dua bulan." — ayah menunduk, tangan meremas sarung.
      return speakerCloseShot({ speakerBase: AYAH_POS, dist: 2.6, fov: 42, sideOffset: -0.8, progress: u, t: f });
    case 4:
      // S4 MACRO SURAT (f331-403): L4 pemilik VO — "[angry] Surat ini
      // buktinya! Tunggakan dua bulan!" — macro surat di tangan pemilik:
      // surat terisi penuh "SURAT PERINGATAN — TUNGGAKAN KONTRAKAN" (tanpa
      // angka — [CLUE_AMOUNT_HIDDEN]; nominal Rp500 ribu TIDAK PERNAH
      // disebut sampai Ep10). KOREKSI INTEGRASI ronde 3 (L131): kamera
      // Fase 1 [1,3, 1,45, -9,5] look 1,1 memotong mahkota kepala pemilik
      // (ndc 1,36–1,43) — kamera mundur/naik ke [1,3, 1,6, -9] look
      // [1,2, 1,25, -10,8]: wajah pemilik kini masuk penuh di atas surat
      // (head-box terburuk 0,80) + surat tetap besar (tengah -0,22,
      // atas 0,00, bawah -0,43) — wajah + surat dalam satu frame,
      // ancaman terbaca lewat ekspresi, bukan cuma kertas.
      return driftCam(
        fullCam({ pos: [1.3, 1.6, -9.0], look: [1.2, 1.25, -10.8], fov: 40 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 5:
      // S5 PEMILIK MCU (f403-464): L4 mulai — "[angry] Saya tidak
      // peduli." — pemilik menunjuk ke arah pintu, surat di tangan
      // satunya (2D HeldProp).
      return speakerCloseShot({ speakerBase: PEMILIK_POS, dist: 2.6, fov: 42, sideOffset: 1.2, progress: u, t: f });
    case 6:
      // S6 PEMILIK CU tighter (f464-593): L4 berlanjut — "Besok malam,
      // kalau dia salah, kalian berdua keluar!" — CU ketat dari sisi
      // berlawanan (sideOffset -1.0), ancaman di wajah.
      return speakerCloseShot({ speakerBase: PEMILIK_POS, dist: 1.85, fov: 38, sideOffset: -1.0, progress: u, t: f });
    case 7:
      // S7 WIDE BALAI (f593-700): L5 narator VO — "Sidang tinggal satu
      // hari lagi. Besok jam tujuh malam." — wide balai dari pintu
      // menghadap podium: Pak RT di depan, warga duduk dua sisi.
      return driftCam(
        fullCam({ pos: [0.0, 1.6, -8.5], look: [-0.2, 1.4, -15.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 IBU 1 MCU (f700-789): L6 mulai — "[curious] Tapi kok Bu
      // Ratna buru-buru bubarin pengajian..." — ibu-ibu 1 di deret
      // kiri, menoleh ke arah Bu Ratna, angkat bahu bingung (pose
      // shrug — FIX-5 ACTING_VARIETY). "Kok" di sini diucapkan
      // KARAKTER (keraguan warga), bukan narator — dibolehkan.
      return speakerCloseShot({ speakerBase: IBU1_POS, dist: 2.6, fov: 42, sideOffset: -0.8, progress: u, t: f });
    case 9:
      // S9 IBU 1 wider + IBU 2 (f789-837): L6 berlanjut — "...padahal
      // dia bendahara?" — wider: ibu 1 berbisik ke ibu 2 (pose
      // gossip_whisper — FIX-5 ACTING_VARIETY) + ibu 2 di sebelahnya
      // mulai bereaksi (menggeleng kecil). Warga mulai terbelah,
      // terbaca lewat dua wajah dalam satu frame. KOREKSI INTEGRASI: kamera
      // Fase 1 [-1, 1,5, -10,5] TIDAK memuat ibu2 (ndc 1,68) — kamera
      // mundur ke [-1, 1,5, -9,2] + look [0, 1,3, -13,2]; terukur
      // ibu1 -0,81 / ibu2 0,64 — dua wajah dalam satu frame.
      return driftCam(
        fullCam({ pos: [-1.0, 1.5, -9.2], look: [-0.15, 1.3, -13.2], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 IBU 2 MCU (f837-931): L7 mulai — "[angry] Jangan asal
      // tuduh! Bu Ratna itu dermawan..." — ibu-ibu 2 di deret kanan,
      // membela dengan tangan di dada.
      return speakerCloseShot({ speakerBase: IBU2_POS, dist: 2.6, fov: 42, sideOffset: 1.2, progress: u, t: f });
    case 11:
      // S11 IBU 2 CU tighter (f931-985): L7 berlanjut — "...tiap
      // minggu sedekah!" — CU ketat dari sisi berlawanan (sideOffset
      // -1.0). Citra dermawan Bu Ratna diucapkan pendukungnya.
      return speakerCloseShot({ speakerBase: IBU2_POS, dist: 1.85, fov: 38, sideOffset: -1.0, progress: u, t: f });
    case 12:
      // S12 BU RATNA MCU (f985-1139): L8 mulai — "[sighs] Saya juga
      // sedih. Tapi kotak amal itu yang pegang saya tiap hari." —
      // Bu Ratna berdiri, tangan di dada, wajah prihatin yang
      // dipentaskan.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, sideOffset: -0.8, progress: u, t: f });
    case 13:
      // S13 BU RATNA CU (f1139-1196): L8 berlanjut — "Saya yang paling
      // tahu." — CU tighter, sisi berlawanan, lengan terlipat (pose
      // arms_crossed — FIX-5 ACTING_VARIETY; S12 akimbo, S13
      // arms_crossed), mata menatap warga (bukan kamera). Ironi
      // dramatis: dia memang yang paling tahu — dia yang ambil —
      // tapi tidak diucapkan.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, sideOffset: 1.0, progress: u, t: f });
    case 14:
      // S14 PAK RT MCU (f1196-1283): L9 mulai — "[exhales] Tenang
      // semua. Sidang tidak dimajukan." — Pak RT di podium, tangan
      // terangkat menenangkan.
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 2.6, fov: 42, sideOffset: 1.2, progress: u, t: f });
    case 15:
      // S15 PAK RT wider (f1283-1355): L9 berlanjut — "Besok jam
      // tujuh, di balai ini." — wider: Pak RT + baris warga di
      // belakangnya mendengarkan. Otoritas yang menenangkan, bukan
      // yang menghakimi.
      return driftCam(
        fullCam({ pos: [1.5, 1.6, -12.0], look: [-0.5, 1.3, -15.0], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 PAK RT CU (f1355-1428): L10 mulai — "Putusan saya nanti
      // berdasarkan bukti." — CU ketat, tatapan lurus ke warga.
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 1.85, fov: 38, sideOffset: -1.0, progress: u, t: f });
    case 17:
      // S17 PAK RT wider (f1428-1498): L10 berlanjut — "Bukan
      // teriakan, bukan gosip." — wider dari sisi berlawanan: Pak RT
      // + balai di belakangnya. Perubahan ukuran shot di tengah line
      // = perubahan visual tiap ~3 dtk.
      return driftCam(
        fullCam({ pos: [-1.5, 1.6, -12.0], look: [0.5, 1.3, -15.0], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 18:
      // S18 WIDE TERBELAH (f1498-1658): L11 narator VO — "Warga mulai
      // terbelah. Sebagian mulai ragu pada Bu Ratna, sebagian masih
      // percaya." — wide dari TERAS menghadap UTARA (KOREKSI INTEGRASI:
      // dari podium menghadap selatan TIDAK memuat split — ibu1 ndc
      // 1,24 / ibu2 -1,55, hanya strip tengah kosong; dari teras
      // [0, 1,8, -5] f56 terukur kiri -0,79..-0,40 vs kanan 0,37..0,85
      // + Bu Ratna 0,72 + Pak RT 0,00: dua kelompok TERPISAH jelas —
      // kiri menatap Bu Ratna dengan ragu, kanan mengangguk ke Bu
      // Ratna. Jangan campur jadi satu kerumunan netral.
      return driftCam(
        fullCam({ pos: [0.0, 1.8, -5.0], look: [0.0, 1.2, -13.0], fov: 56 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 19:
      // S19 ADI MCU (f1658-1761): L12 — "[nervous] Yah... aku nggak
      // ngambil. Aku janji." — Adi menatap ayahnya (bukan kamera),
      // suara gemetar, kedua tangan terkatup di depan dada (pose
      // two_hand_hold — FIX-5 ACTING_VARIETY), keranjang kerupuk di
      // samping kaki.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 20:
      // S20 ADI + AYAH two-shot (f1761-1810): L13 — "Aku buktikan,
      // Yah." — KOREKSI INTEGRASI 2026-12-11: twoShotDialogue()
      // menaruh kamera di SELATAN pasangan (midZ + dist, menghadap
      // utara) sehingga ayah menutup Adi 100% kepala / 69% badan
      // (qa_occlusion [SUBJECT_OCCLUDED], REAL defect) — diganti
      // kamera samping dari TIMUR: ayah -0,38 / Adi +0,41 NDC,
      // separasi 0,79, kedalaman hampir sama, kedua wajah profil
      // terlihat, tangan ayah di bahu Adi terbaca. Kontras
      // S19->S20 (size 1,68, angle 84°) dan S20->S21 (size 2,69)
      // hijau. Janji di depan ayahnya.
      return driftCam(
        fullCam({ pos: [2.2, 1.32, -11.75], look: [-0.6, 1.25, -11.75], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 WIDE SUNYI (f1810-1870, 2,0 dtk, TANPA KATA): beat sunyi
      // SENGAJA — wide balai dari TIMUR menghadap BARAT (cross-axis):
      // semua kepala menatap Adi, tidak ada yang bergerak. Makna
      // tersirat episode ini: seluruh kampung menahan napas menunggu
      // bukti. Jangan isi dengan narasi. KOREKSI INTEGRASI ronde 4
      // ([NO_CROSS_AXIS]): kamera Fase 1 [4,5, 1,7, -12] TIDAK memuat
      // pemilik; ronde 2–3 [4, 1,8, -10,8] look -0,6/-0,75 (dz -1,4)
      // terklasifikasi UTARA oleh qa_floor_plan (dz < -0,5 = north) —
      // gate FAIL 0 south / 0 east-west. Kamera pindah ke dinding timur
      // [5,2, 1,8, -11,5] look [-0,75, 1,2, -11,7] f54: dz -0,2 +
      // dx -5,95 = EAST-WEST murni (cross-axis terpenuhi, 5 sampel);
      // terukur pemilik -0,55 / ayah -0,12 / Adi 0,19 / ibu1 0,75 /
      // w3 0,25 / w7 0,52 — semua dalam frame, L131 head-box terburuk
      // ≤0,96, EDGE_CROP aman (ibu1 0,75 ≤ 0,84). Ibu 2 + deret belakang
      // di luar frame (diterima, world.md keputusan 6).
      // FIX-5 2026-12-11 (CAMERA_ENTROPY): S21 jadi craneSweepShot —
      // family ke-4 (macro S4/S22 + speaker_mcu + foreground_frame
      // S26 + crane S21). Crane turun pelan y 2,1 → 1,6 + fov 56 →
      // 52 sepanjang 60f sunyi: kamera "menunduk" bersama balai yang
      // menahan napas; titik TENGAH (u 0,5) = kamera lama persis
      // ([5,2, 1,85, -11,5] f54) supaya framing terverifikasi tidak
      // berubah. Start/end tetap di dinding timur (x 5,2, dz -0,2 +
      // dx -5,95 = EAST-WEST murni — [NO_CROSS_AXIS] tetap terpenuhi
      // di semua u). NOL shake: crane = gerakan kamera halus, bukan
      // KICKS (KICKS=[] tetap).
      return craneSweepShot({
        focusPoint: [-0.75, 1.2, -11.7],
        startPos: [5.2, 2.1, -11.5],
        endPos: [5.2, 1.6, -11.5],
        fovStart: 56,
        fovEnd: 52,
        progress: u,
        t: f,
      });
    case 22:
      // S22 MACRO TANGAN ADI (f1870-1947, FIX v6 2026-12-11): macro
      // tangan Adi yang terkatup di depan dada — KOSONG, belum ada
      // bukti yang bisa dia bawa; pasangan visual L14 baru ("Bukti
      // apa yang bisa dia bawa besok?"). BUKAN lagi macro baju biru:
      // bukti baju biru hanya 1x di Ep4, jangan diulang. KOREKSI
      // TERUKUR 2026-12-11 (pre-viz pv_1908): target y 0,95 = MULUT,
      // BUKAN tangan — frame lama CU wajah, tangan hanya di tepi
      // bawah. Tangan terkatup (two_hand_hold) terukur y ~0,59,
      // x ~-0,26; target [-0.26, 0.59, -12], offset [0.05, 0.05,
      // 0.42], fov 40 — dagu keluar frame atas, tangan di tengah dan
      // mengisi frame (revisi 2: offset 0,65 tangan terlalu kecil).
      // L14 narator VO — "Adi cuma punya satu hari."
      return driftCam(
        fullCam(macroInsertShot({ target: [-0.26, 0.59, ADI_POS[2]], offset: [0.05, 0.05, 0.42], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 23:
      // S23 ADI MCU menatap kamera (f1947-1993): L14 berlanjut (VO) —
      // "Bukti apa yang bisa dia bawa besok?" — Adi menatap langsung
      // ke kamera (fourth wall): penonton diajak menebak bukti.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 24:
      // S24 PAK RT MCU (f1993-2096): L15 — "Besok jam tujuh, sidang
      // final. Bawa bukti." — MCU tegas, jari menunjuk pelan ke arah
      // Adi (perintah, bukan tuduhan).
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 2.6, fov: 42, sideOffset: 1.2, progress: u, t: f });
    case 25:
      // S25 ADI MCU menatap kamera (f2096-2198): L16 mulai — "Kalau
      // kalian jadi aku, kalian percaya siapa?" — Adi menatap langsung
      // ke kamera (fourth wall), pertanyaan moral ke penonton.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 26:
      // S26 ADI CU tighter + push-in (f2198-2340): L16 berlanjut —
      // "Aku, atau Bu Ratna?" — CU ketat dari sisi berlawanan
      // (sideOffset -1.0) + push-in: last frame = wajah Adi yang
      // menunggu jawaban penonton (freeze penutup, vote pihak).
      // startPos x 1,2 = koreksi INTEGRASI 2026-12-11: S25->S26
      // kontras angle 16° < 30° — arc dari timur menaikkan angle
      // ke 34,7° (SHOT_CONTRAST hijau); endPos tetap tengah.
      return parallaxRevealShot({
        subject: [ADI_POS[0], 1.25, ADI_POS[2]],
        startPos: [1.2, 1.5, -10.0],
        endPos: [0.0, 1.4, -10.6],
        progress: u,
        fov: 38,
        t: f,
      });
    default:
      return fullCam({ pos: [0.3, 1.6, -7.4], look: [0.3, 1.3, -11.8], fov: 58 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [0.3, 1.6, -7.4], look: [0.3, 1.3, -11.8], fov: 58 });
}
