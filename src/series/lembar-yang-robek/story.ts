// Story timeline, 28 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Lembar yang Robek" — EPISODE 7 season C "Anak yang Difitnah"
// (lembar-yang-robek, Fase 1, 2026-12-11). Hari 3 SUBUH: Adi + Kang
// Udin menyelinap ke musala sebelum sidang jam 19:00, menemukan lembar
// sobekan buku arisan Bu Ratna — dan Bu Ratna memergoki mereka.
//
// CERITA KANONIK v5 (jangan ubah — lihat src/series/anak-yang-difitnah/BIBLE.md):
// Jumlah Rp500.000 TIDAK DISEBUT di Ep1–Ep9, hanya Bu Ratna yang tahu,
// dia kepleset sebut di Ep10 — lembar arisan di episode ini TIDAK
// menampilkan angka jumlah (hanya kop "BUKU ARISAN", nama "RATNA", dan
// tanda jatuh tempo). R = Ratna TIDAK diungkap di sini (itu Ep9);
// lembar ini membuktikan Bu Ratna punya utang arisan jatuh tempo,
// BUKAN menghubungkannya dengan clue episode lain. Clue lama TIDAK
// ditampilkan/ditanyakan lagi di sini (v6: 1 clue 1x muncul, recall
// dihapus); L3 celah spot narator ("Kalian lihat sesuatu yang aneh?").
// Kotak amal sudah kosong dari kemarin (Ep1). Kang Udin menyerah di
// Ep6 ("Maaf, Di. Saya nggak bisa bantu lagi.") — dia kembali di sini
// karena semalam nggak bisa tidur (L4, motivasi eksplisit). HP Kang
// Udin MATI (L12) — tidak ada salinan/backup, bukti hanya lembar fisik.
// Bu Ratna merobek lembar itu di Ep8 (rapat darurat, BUKAN sidang);
// sidang final HANYA Ep10, Hari 3 jam 19:00.
//
// REUSE SET Ep1 (aturan BIBLE §7): reuse HANYA set/geometri/registry/
// props/rig/light pair musala Ep1 — JANGAN reuse script, shot list,
// blocking, denah/seed, atau opening-shot copy-paste. Berubah 5 dari 5:
// waktu = subuh gelap (bukan siang); cahaya = satu lampu sodium dari
// atas + biru subuh tipis lewat jendela (bukan god rays siang);
// staging = Adi + Kang Udin menyelinap mencari bukti (bukan kerumunan
// menuduh); kamera = sudut baru + macro lembar arisan (S1 BUKAN wide
// serambi siang — S1 di sini low wide dari dalam aula gelap, dua sosok
// masuk lewat pintu); dressing = sajadah imam tersingkap + lembar
// sobekan + HP mati. Geometri yang dipakai ulang: MUSALA_POS,
// SERAMBI_POS, SERAMBI_FLOOR_TOP, KOTAK_AMAL_POS, LAMPU_POS (satu
// lampu yang nyala), JENDELA_POS. Zona baru: Z4 sajadah imam + mihrab
// (ledger), Z6 halaman luar gelap (backlight pintu Bu Ratna).
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — bisikan Kang Udin "Pelan, Di. Jangan nyalain lampu
// lain." (L1, S1). [NO_TEXT_0_3S] Fase 2 WAJIB menekan subtitle/
// overlay apa pun pada f0–90; pelanggaran = FAIL gate teks.
//
// TUNING v5 — 3 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Narator (awal, spot) — L3: "Kalian lihat sesuatu yang aneh?"
// (2) Adi (tengah, pilihan moral) — L14: "Kalian jadi aku, bawa atau
// tinggal?" (3) Narator (akhir, prediksi) — L18: "Menurut kalian, Bu
// Ratna bakal ngapain duluan?" DILARANG narator membacakan deduksi
// penonton ("kok...?", "berarti...", "ternyata...", "kalian sadar
// nggak...?", "ini artinya...") — narator di episode ini HANYA fakta
// + celah terbuka; tidak ada satu pun kalimat deduksi.
//
// MAKNA TERSIRAT (bukan dialog): subuh gelap + satu lampu musala =
// kebenaran kecil yang dicari dalam gelap (S2–S3 wide aula gelap,
// S8 pencarian); lembar sobekan yang dilipat ke saku = bukti yang
// rapuh, bisa hilang kapan saja (S24 masuk saku). Keduanya disampaikan LEWAT GAMBAR, bukan lewat narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): ujung kertas menyembul
// dari bawah sajadah imam (S12, L8) + macro lembar (S13/S16, L9–L10);
// (2) TEORI PERTAMA diucapkan eksplisit (L10 Kang Udin: "Ini... buku
// arisan. Nama Bu Ratna ada di sini.") — teori ini yang akan dibuktikan
// Ep8–Ep10; (3) clue kedua mengubah makna clue pertama: HP mati (S18,
// L12) mengubah lembar dari "satu bukti di antara banyak" menjadi
// "SATU-SATUNYA bukti, tanpa salinan" (L11 sudah menanamnya); (4) CTA
// = 1 pertanyaan prediksi narator (L18) yang menunjuk situasi yang
// sudah ada (Bu Ratna sudah tahu + sidang jam tujuh malam), tanpa
// fakta baru.
//
// TIMING — RIIL, retime words.json 2026-12-11 (voice engineer):
// 18 line, 146 kata, 28 shot, 19 beat (18 line + 1 beat visual sunyi:
// freeze akhir S28). TOTAL 2119f = 70,63 dtk @ 30fps (kata terakhir
// L18 "duluan?" berakhir f1969 = 65,63 dtk + freeze akhir 150f = 5,0 dtk).
// Mean shot 2,52 dtk. Retime v6 2026-12-11: L3/L12/L15 re-voice 1 line
// saja (hapus recall clue lama + kata foto + kalimat clue lama), L12
// baru 5,25 dtk (bukan 10,17) sehingga cascade L13+ maju 4,92 dtk dan
// L16+ maju 6,48 dtk; S18–S20 tetap tiga shot Kang Udin/HP; jumlah
// shot tetap 28. WPS RIIL episode 2,07 (146 kata / 70,63 dtk),
// voice-only 2,22 (146 kata / 65,63 dtk) — lihat [ACTING_WPS].
//
// GEOMETRY — reuse geometri Ep1, SitePlan BARU di-roll Fase 2
// (kampung_sawah_pematang, seed 876998, hero lot KIRI z=-11,5 —
// SITE_PLAN.md). Posisi di bawah TERVERIFIKASI ulang terhadap dunia
// baru di world.ts (sightline kamera story.ts).
// breakdown.ts Fase 2 WAJIB memakai nilai story.ts (jangan redeclare;
// divergensi world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` = stagings — `musala_subuh` (SATU site:
// musala + serambi + halaman depan subuh gelap, S1–S28). TIDAK ADA
// cutaway di episode ini. Dissolves follow Rule B: 12f on a
// scene/subject change, 8f where the subject stays. No `cut` in Fase 1
// (Fase 2 may convert where legal: same subject + size/angle change +
// camera movement).
// Time: Hari 3 SUBUH (~04:45), SATU mood gelap — DITANDAI cahaya,
// bukan timeJump. Per-shot `light`: "night" semua shot.
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// malam sodium_vapor_night — SATU lampu gantung musala dari ATAS,
// cahaya TURUN ke bawah; biru subuh tipis HANYA lewat jendela atas
// (dari langit). TIDAK PERNAH cahaya dari tanah (gate
// qa_light_above_only). God rays siang TIDAK dipakai episode ini.
// Cross-axis: S24 kamera di dalam aula menghadap SELATAN murni ke
// pintu (Bu Ratna muncul) — [NO_CROSS_AXIS] satisfied; S8 wide
// pencarian dari sisi timur menghadap barat. Kamera lain menghadap
// utara/timur.
// Shot 1 (low wide aula gelap + dua sosok masuk lewat pintu) BEDA
// dari S1 episode mana pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 1/6 (tren 0,63→0,69→0,82→0,78→0,77,
// ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 — target ~0,45–0,55
// jika metrik berskala linear dengan cInf; VERIFY at pre-viz/stills
// (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 5 family: macro (S10 kotak
// amal, S13 lembar, S16 lembar, S18 HP mati, S23 saku), speaker MCU/CU
// (S4, S5, S7, S9, S11, S15, S17, S19, S21, S25, S27), two-shot (S6,
// S20, S26), wide establish (S1, S2, S3, S8, S24, S28), parallax
// reveal / freeze (S28 CTA).
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah).
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama lembar
// arisan (serat kertas + tepi robek tidak rata + lipatan + tulisan
// tangan), sajadah imam (motif tenun), kotak amal kayu (serat + cat),
// HP Kang Udin
// (layar hitam MATI — jangan tampilkan UI menyala). Walk: Adi +
// Kang Udin menyelinap langkah pendek pelan (S1, S8) — tidak ada
// lari, tidak ada stride panjang yang perlu di-cap.
// SUARA: Narator id_male_doc (v3), Kang Udin id_male_warm (v3), Adi
// id_male_casual (v3), Bu Ratna id_female_ratna (v3, voice_id
// ByhtTqAIWVBpr3VOqHjx, "Ratna – Striking and Assured", female
// middle-aged, eleven_v3, stability 0.5 — audisi selesai 2026-12-11
// 02:05 WIB, terdaftar di config/channels.json + scripts/tts_engine.py,
// qa_channels PASS). Tags audio 7 line: L1 [whispers], L4 [nervous],
// L7 [whispers], L8 [curious], L10 [gasps], L12 [nervous], L16
// [whispers] — semua dari config/voice_direction.json audio_tags.
// allowed (JANGAN pakai [trembling]/[calm]/[scoffs]/[softly] — tidak
// ada di daftar). SATU suara per speaker (validator [VOICE_CAST_DUP]).
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  craneSweepShot,
  driftCam,
  fullCam,
  lowRevealShot,
  macroInsertShot,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

// FASE 2 (voice engineer, 2026-12-11): words.json RIIL dari voice.wav
// (ElevenLabs v3 directed, 18 line, 146 kata, kata terakhir berakhir
// 65,63 dtk). RETIME v6 selesai 2026-12-11 oleh MUS:
// TOTAL/shots di-retime ke words.json RIIL — lihat voice/retime.json
// (metode + per-line start/end/shift). words.stub.json dipertahankan
// sebagai arsip estimasi Fase 1, BUKAN dipakai lagi.
import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (pola penutup Rajab: gate
// MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA — sebagian sudah jadi gate scripts/qa_mystery.mjs;
// deklarasi ini ditulis sebagai teks terstruktur supaya gate bisa
// membacanya nanti, dan supaya reviewer manusia bisa mengaudit parity
// narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Bukti apa yang disembunyikan di musala, dan siapa yang menyembunyikannya?",
  theoryFirst:
    "Lembar sobekan buku arisan — nama Bu Ratna ada di situ (L10 Kang Udin, S15–S16: 'Ini... buku arisan. Nama Bu Ratna ada di sini.').",
  clue1:
    "Ujung kertas menyembul dari bawah sajadah imam (S12, L8) + macro lembar robek dari buku (S13–S14, L9) — ditemukan VISUAL, bukan diceritakan.",
  clue2Reframe:
    "HP Kang Udin MATI (S18, L12) — mengubah makna clue 1: lembar itu bukan 'satu bukti di antara banyak', melainkan SATU-SATUNYA bukti, tanpa salinan (L11: 'Satu lembar sobekan. Nggak ada salinannya.').",
  wrongGuess: "Belum ada tebakan salah yang diucapkan di episode ini.",
  visibleRefutation:
    "DITUNDA ke Ep8 (Bu Ratna merobek lembar itu di depan warga — bukti fisik dihancurkan) dan Ep10 (R dibaca sebagai milik Bu Ratna + saksi anak kecil). Di Ep7 TIDAK ADA bantahan — penonton hanya diberi lembar + HP mati + Bu Ratna di pintu sebagai bahan.",
  ctaQuestion:
    "Menurut kalian, Bu Ratna bakal ngapain duluan? (L18 Narator, S27 — 1 pertanyaan prediksi, menunjuk situasi yang sudah ada: Bu Ratna sudah tahu + sidang jam tujuh malam.)",
  evidence: ["lembar_arisan_robek", "kotak_amal_kosong", "hp_mati", "sajadah_imam_tersingkap"],
};

// [ACTING_WPS] WAIVER — per-episode (mekanisme qa_voice_acting.py:
// export const ACTING_WPS_WAIVER = { reason: "..." } di story.ts).
// WPS RIIL 2,07 < 2,3 (146 kata / 70,63 dtk — retime v6 words.json
// 2026-12-11; voice-only 2,22 juga di bawah 2,3).
// Penyebabnya BUKAN narator lambat — narator id_male_doc ~2,8 kata/dtk
// — melainkan dialog emosional yang lambat (bisikan menyelinap +
// dilema moral Adi yang pelan + bisikan Bu Ratna di pintu) + 5,0 dtk keheningan visual SENGAJA di
// akhir (freeze tiga sosok di bawah satu lampu, supaya pertanyaan L18
// menggantung dan penonton sempat memprediksi). Menambah kata narasi
// filler supaya WPS naik = telling-over-showing yang user kondem;
// memotong freeze akhir = membatalkan ruang tebak penonton (tuning v5).
// Rekomendasi: TERIMA waiver ini. Gate (scripts/qa_voice_acting.py)
// melaporkan WAIVED dengan alasan ini, bukan PASS diam-diam; wps_min 2,3
// di config/voice_direction.json TIDAK diubah. Preseden Ep1 (2,15),
// Ep6 (2,32 lolos, waiver Fase 1 dipertahankan sebagai dokumentasi),
// penutup (1,73).
export const ACTING_WPS_WAIVER = {
  reason: "Ep7 season C 2026-12-11, RIIL retime v6 words.json. WPS episode RIIL 2,07 vs gate 2,3 — gap 0,23 (146 kata / 70,63 dtk; voice-only 2,22 juga di bawah gate). Bukan narator lambat (id_male_doc ~2,8 kata/dtk): dialog emosional lambat (bisikan menyelinap Kang Udin, dilema moral Adi, bisikan Bu Ratna di pintu) + 5,0 dtk freeze akhir SENGAJA (ruang prediksi penonton). Menambah kata filler = telling-over-showing; memangkas freeze = membatalkan celah kontribusi. Preseden Ep1 (2,15), Ep6 (2,32), penutup (1,73).",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep7 season C: hook detik 0–3 hanya bisikan Kang Udin + gambar (dua sosok masuk musala gelap, satu lampu nyala). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs): Ep7, Hari 3
// subuh, sidang final BUKAN di episode ini (Ep10), kotak amal TIDAK
// terkunci, inisial R pertama terbaca Ep6 (bukan Ep7), bukti baru:
// lembar arisan (firstEp 7).
export const STORY_CHAIN = {
  season: "C",
  episode: 7,
  day: 3,
  hour: 5,
  evidence: [{ id: "lembar_arisan", firstEp: 7 }, { id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
// Geometri reuse Ep1: MUSALA_POS, SERAMBI_POS, SERAMBI_FLOOR_TOP,
// LAMPU_POS, JENDELA_POS (nilai sama dengan Ep1). KOTAK_AMAL_POS
// BERBEDA dari Ep1 (lihat di bawah) — staging Ep7.
export const MUSALA_POS: [number, number, number] = [5.2, 0, -17.5];
export const SERAMBI_POS: [number, number, number] = [4.0, 0, -13.0];
export const SERAMBI_FLOOR_TOP = 0.12;
export const KOTAK_AMAL_POS: [number, number, number] = [7.9, 0.9, -15.5]; // Menempel dinding TIMUR (x 8,7) — BUKAN [4,8, ...] Ep1. Pre-viz pv_45 membuktikan lemari di [4,8, -15,5] menutup S1 hook (Kang Udin tinggal kepala di atas lemari) + menutup Kang Udin di S28. Dinding timur = "menempel dinding dalam" (koreksi 3/4 Ep1) yang tidak pernah dipenuhi posisi tengah aula.
export const LAMPU_POS: [number, number, number] = [5.8, 2.6, -16.0]; // Satu lampu yang nyala (sodium, dari ATAS)
export const JENDELA_POS: [number, number, number] = [5.2, 2.2, -14.0]; // Biru subuh tipis dari langit
export const SAJADAH_IMAM_POS: [number, number, number] = [5.2, SERAMBI_FLOOR_TOP, -18.2]; // Depan mihrab, zona baru Z4
export const LEMBAR_POS: [number, number, number] = [5.2, SERAMBI_FLOOR_TOP + 0.01, -17.625]; // Pusat TEPAT di tepi selatan sajadah imam (-17,625): utara 0,14 m di bawah sajadah, selatan 0,14 m menyembul = "setengah terselip" (S13). KOREKSI Fase 2 (MUS): -17,75 hanya menyembulkan 1,5 cm — pre-viz pv_880/pv_1050 membuktikan lembar TAK TERLIHAT di macro (sajadah memenuhi frame).
export const ADI_POS: [number, number, number] = [4.6, 0, -17.6]; // Jongkok dekat sajadah imam
export const KANG_UDIN_POS: [number, number, number] = [4.0, 0, -16.8];
export const PINTU_POS: [number, number, number] = [4.0, 0, -10.5]; // Pintu serambi — Bu Ratna muncul
export const BU_RATNA_POS: [number, number, number] = [4.0, 0, -10.8];
export const HALAMAN_POS: [number, number, number] = [2.5, 0, -8.0]; // Halaman luar gelap (backlight pintu)

export const TOTAL = 2119; // 70,63 dtk @ 30fps (RIIL retime v6 2026-12-11; kata terakhir f1969 + freeze 150f; 146 kata, mean shot 2,52 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// [BREAKDOWN_WAIVER] — per-episode (pola Ep4/Ep6, qa_breakdown.mjs).
// Audit breakdown adalah model cakram-XZ 2D yang tidak melihat sumbu Y,
// dinding, attachment, dan kamera per-shot — pelanggaran di bawah ini
// BUKAN cacat staging (lihat reason). Dideklarasi integrasi 2026-12-11.
export const BREAKDOWN_WAIVER = {
  reason: "Ep7 season C 2026-12-11, breakdown integrasi MUS. (a) CLEARANCE: lampu sodium menggantung y 2,6 m DI ATAS matras sajadah baris 1 — model XZ 2D mengira keduanya bertumpuk di lantai, padahal jarak vertikalnya 2,5 m; lembar vs sajadah imam SUDAH support-exempt (lembar terselip di tepi sajadah, support on-top-of). (b) SILHOUETTE: hero props yang SENGAJA satu kolom pandang di wide subuh gelap (lampu + kotak amal + sajadah imam dalam satu frame gelap) — pemisahan NDC 0,08 model statis tidak melihat cahaya sodium yang memisahkan keduanya di piksel. Posisi TERUKUR world.ts/story.ts (POS consts), bukan estimasi.",
  classes: ["CLEARANCE", "SILHOUETTE"],
  props: ["lampu_sodium", "sajadah_baris1_barat", "sajadah_baris1_tengah", "sajadah_baris1_timur", "sajadah_baris2_barat", "sajadah_baris2_timur", "sajadah_imam", "lembar_arisan", "kotak_amal", "hp_mati", "rehal_mushaf", "sig_gubuk_jaga_sawah", "sig_saluran_irigasi_kecil", "sig_warung_rokok_pinggir", "light_warm_petromak", "ketapang_halaman", "papan_pengumuman", "rumah_tetangga_barat"],
};

// Shot id -> structural beat id (19 beats = 18 voice lines + 1 silent
// visual beat: 19 = freeze akhir S28; 28 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 4, 6: 4, 7: 5, 8: 6, 9: 7, 10: 7,
  11: 8, 12: 8, 13: 9, 14: 9, 15: 10, 16: 10, 17: 11, 18: 12, 19: 12, 20: 12,
  21: 13, 22: 13, 23: 14, 24: 15, 25: 16, 26: 17, 27: 18, 28: 19,
};

export const SHOTS: ShotSpec[] = [
  // Konvensi subject (preseden Ep6): shot MACRO membawa PROP sebagai
  // subject (S10 kotak_amal, S12 lembar_arisan, S13/S16 lembar_arisan,
  // S18 hp_mati) — BUKAN aktornya. Aktor tidak masuk frame macro, jadi
  // subject aktor akan memalsukan gate [SPEAKER_FRAMING_BOX] (L131:
  // kepala aktor "keluar frame" di macro tangan) + checklist stills
  // (hero_visible wajah di shot macro). Koreksi integrasi 2026-12-11 MUS:
  // S12 "adi" -> "lembar_arisan", S18 "kang_udin" -> "hp_mati".
  { id: 1, a: 0, b: 95, light: "night", scene: "musala_subuh", subject: "kang_udin" },
  { id: 2, a: 95, b: 150, light: "night", scene: "musala_subuh", subject: "musala", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 150, b: 200, light: "night", scene: "musala_subuh", subject: "lampu", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 200, b: 274, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 274, b: 312, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 312, b: 377, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 377, b: 504, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 504, b: 600, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 600, b: 672, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 672, b: 724, light: "night", scene: "musala_subuh", subject: "kotak_amal", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 724, b: 780, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 780, b: 848, light: "night", scene: "musala_subuh", subject: "lembar_arisan", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 848, b: 912, light: "night", scene: "musala_subuh", subject: "lembar_arisan", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 912, b: 969, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 969, b: 1020, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1020, b: 1082, light: "night", scene: "musala_subuh", subject: "lembar_arisan", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1082, b: 1166, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1166, b: 1219, light: "night", scene: "musala_subuh", subject: "hp_mati", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1219, b: 1272, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1272, b: 1330, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1330, b: 1410, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1410, b: 1501, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 23, a: 1501, b: 1597, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 24, a: 1597, b: 1680, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1680, b: 1770, light: "night", scene: "musala_subuh", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 26, a: 1770, b: 1900, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 27, a: 1900, b: 1968, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 28, a: 1968, b: 2119, light: "night", scene: "musala_subuh", subject: "musala", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Ketegangan dibaca lewat bisikan + gelap + satu lampu,
// bukan lewat guncangan kamera.
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [4.0, 1.35, -11.0] }, // S1 low wide aula gelap — fokus di PINTU (aktor masuk di f0); KANG_UDIN_POS (-16,8) adalah posisi AKHIR jalan, 6,3 m dari look point (qa_dof_coc FAIL 2026-12-11 MUS)
  { f: 95, cInf: 10.0, focus: () => [5.0, 1.4, -17.5] }, // S2 wide aula satu lampu — fokus di look point (mihrab/aula); fokus lama [4,0, 1,5, -14,0] 3,64 m dari look point (qa_dof_coc FAIL 2026-12-11 MUS)
  { f: 150, cInf: 9.0, focus: () => [LAMPU_POS[0], LAMPU_POS[1], LAMPU_POS[2]] }, // S3 lampu gantung
  { f: 200, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S4 Adi CU spot
  { f: 274, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S5 Kang Udin MCU
  { f: 312, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S6 two-shot Kang Udin + Adi
  { f: 377, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S7 Adi MCU
  { f: 504, cInf: 10.0, focus: () => [4.6, 1.0, -16.5] }, // S8 wide pencarian
  { f: 600, cInf: 9.0, focus: () => [7.6, 1.0, -15.5] }, // S9 Kang Udin di kotak amal (dinding timur; fokus di antara kepala jongkok + kotak)
  { f: 672, cInf: 7.0, focus: () => [KOTAK_AMAL_POS[0], KOTAK_AMAL_POS[1], KOTAK_AMAL_POS[2]] }, // S10 macro kotak amal kosong
  { f: 724, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S11 Adi CU menunjuk (jongkok)
  { f: 780, cInf: 7.0, focus: () => [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]] }, // S12 Adi angkat sajadah
  { f: 848, cInf: 7.0, focus: () => [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]] }, // S13 macro lembar di bawah sajadah
  { f: 912, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S14 Adi angkat lembar
  { f: 969, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S15 Kang Udin CU gasps
  { f: 1020, cInf: 7.0, focus: () => [5.2, 0.11, -16.65] }, // S16 macro lembar: BUKU ARISAN + RATNA (kertas diletakkan di lantai, terbuka penuh)
  { f: 1082, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S17 two-shot lembar di tengah
  { f: 1166, cInf: 7.0, focus: () => [KANG_UDIN_POS[0], 1.0, KANG_UDIN_POS[2]] }, // S18 HP mati di tangan
  { f: 1256, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S19 Kang Udin CU 'HP saya...'
  { f: 1331, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.2, KANG_UDIN_POS[2]] }, // S20 Kang Udin CU 'mati.' (HP hitam)
  { f: 1330, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S21 Adi CU 'Kalau kita bawa, ini bukti.'
  { f: 1410, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S22 Adi CU menoleh ke pintu
  { f: 1501, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S23 Adi CU menatap kamera (CELAH 2)
  { f: 1597, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S24 Adi CU tangan melipat + masuk saku (L15)
  { f: 1680, cInf: 10.0, focus: () => [PINTU_POS[0], 1.4, PINTU_POS[2]] }, // S25 wide pintu push-in ke Bu Ratna (L16)
  { f: 1770, cInf: 10.0, focus: () => [4.3, 1.2, -14.0] }, // S26 three-shot freeze
  { f: 1900, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S27 Adi CU prediksi
  { f: 1968, cInf: 10.0, focus: () => [4.0, 1.5, -14.0] }, // S28 wide freeze tiga sosok
];

// [PROP_READABILITY_WAIVERS — integrasi 2026-12-11 MUS] qa_prop_readability
// menuntut tiap prop terdaftar terbaca >= 40 px di satu still frame. 9 prop
// di bawah ini TIDAK PERNAH jadi subjek shot (set dressing / eksterior /
// kertas datar) — gate mengukurnya dengan model yang tidak cocok untuk
// mereka. Tiap waiver beralasan + wajib DIVERIFIKASI di proof stills
// (bukan alasan diam-diam): lembar di S16, sandal + menara di S28,
// sisanya eksterior yang memang tidak pernah di-frame (kamera Ep7 100%
// interior menghadap utara + S28 menghadap utara dari halaman).
export const PROP_READABILITY_WAIVERS = [
  { prop: "lembar_arisan_robek", check: "PROP_NEVER_VISIBLE", reason: "Kertas datar 0,21x0,28 m di lantai — gate mengukur tinggi VERTIKAL px, jadi lembar yang difilm dari macro rendah terbaca 0 px. Lembar ini TERBACA: pre-viz ronde 3 membuktikan S16 menampilkan BUKU ARISAN + RATNA + lingkaran merah 12 DES legible; verifikasi ulang di proof still S16." },
  { prop: "sandal_adi_biru", check: "PROP_NEVER_VISIBLE", reason: "Set dressing di rak_sandal dekat pintu (jepit Mint biru anak, CC0 terverifikasi, pilihan user); bukan subjek shot. Terbaik 9 px di wide S28 — dressing latar, bukan untuk dibaca 40 px. Verifikasi pasangan sandal terlihat di rak pada proof still S28." },
  { prop: "sandal_kang_udin_biru", check: "PROP_NEVER_VISIBLE", reason: "Set dressing di rak_sandal dekat pintu (jepit Mint biru dewasa, CC0 terverifikasi, pilihan user); bukan subjek shot. Terbaik 5 px di wide S28 — dressing latar. Verifikasi pasangan sandal terlihat di rak pada proof still S28." },
  { prop: "ketapang", check: "PROP_NEVER_VISIBLE", reason: "Pohon ketapang di halaman (x -2,5, z -5,0) — semua kamera Ep7 menghadap utara/interior atau pintu; pohon tidak pernah masuk framing. World-building halaman per SITE_PLAN, bukan subjek shot." },
  { prop: "menara_musala", check: "PROP_NEVER_VISIBLE", reason: "Menara di sudut TIMUR-LAUT musala, di luar dinding timur — dari dalam aula tertutup dinding (frame terbaik gate S26 adalah shot interior, terhalang wajar). Satu-satunya shot eksterior S28 (crane dari halaman menghadap utara) — verifikasi menara terlihat di proof still S28." },
  { prop: "gubuk_jaga_sawah", check: "PROP_NEVER_VISIBLE", reason: "Signature SitePlan (gubuk jaga sawah, x 9,5, z -6,5, timur halaman) — jauh di kanan luar frame S28 yang menghadap utara; kamera lain interior. World-building tepi sawah, bukan subjek shot." },
  { prop: "saluran_irigasi_kecil", check: "PROP_NEVER_VISIBLE", reason: "Signature SitePlan (saluran irigasi, x 10,4, z -7,0, tepi timur halaman) — di timur semua kamera, tidak pernah di-frame. World-building, bukan subjek shot." },
  { prop: "warung_rokok_pinggir", check: "PROP_NEVER_VISIBLE", reason: "Signature SitePlan (warung rokok, x 7,8, z -1,2, selatan dekat gerbang) — di BELAKANG kamera S28, tidak pernah di-frame. World-building, bukan subjek shot." },
  { prop: "lampu_petromak_gubuk", check: "PROP_NEVER_VISIBLE", reason: "Petromak DI DALAM gubuk (x 9,5, y 1,6, z -6,5) — gubuknya sendiri tidak pernah di-frame, jadi lampunya juga tidak. World-building (light_warm pair), bukan subjek shot." },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-95, 3,2 dtk): low wide dari dalam aula gelap —
      // pintu serambi terbuka sedikit, dua sosok (Kang Udin di depan,
      // Adi di belakang) menyelinap masuk; satu lampu sodium menyala
      // di ujung aula. L1: "[whispers] Pelan, Di. Jangan nyalain lampu
      // lain." — NOL tulisan di layar f0-90 ([NO_TEXT_0_3S]).
      return driftCam(
        fullCam({ pos: [5.6, 1.1, -19.0], look: [4.0, 1.3, -10.5], fov: 56 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Wide aula gelap (f95-150): L2 mulai — "Hari ketiga, subuh."
      // — aula kosong gelap, satu lampu gantung menyala di atas,
      // sajadah-sajadah berbaris redup. Kamera dari serambi menghadap
      // mihrab (utara).
      return driftCam(
        fullCam({ pos: [2.0, 1.6, -9.5], look: [5.0, 1.4, -17.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 Lampu gantung (f150-200): L2 berlanjut — "Musala gelap,
      // cuma satu lampu nyala." — LOW HERO REVEAL dari lantai aula:
      // kamera rendah (y 0,85) menengadah ke satu-satunya lampu sodium.
      // lowRevealShot membidik subject.y+0,95, jadi subject = titik
      // glow lampu (y 1,65) supaya bohlam (LAMPU_POS y 2,6) jatuh tepat
      // di tengah frame; biru subuh tipis di jendela atas di latar.
      // Makna tersirat: kebenaran kecil dalam gelap. Keluarga kamera
      // ke-4 episode ini (macro/crane/speaker_mcu + low_hero) —
      // [V3_CRAFT_HARD_GATE:CAMERA_ENTROPY] butuh >= 4 (integrasi
      // 2026-12-11 MUS; sebelumnya hanya 3 keluarga).
      return lowRevealShot({
        subject: [LAMPU_POS[0], 1.65, LAMPU_POS[2]],
        camOffset: [0.5, 0, 2.8],
        height: 0.85,
        fov: 46,
        rollDeg: 0,
        progress: u,
      });
    case 4:
      // S4 Adi CU spot (f200-274): L3 (CELAH 1) — "Kalian lihat
      // sesuatu yang aneh?" — Adi CU menoleh memperhatikan aula
      // gelap, tangan kosong (v6: clue lama tidak diseret).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 5:
      // S5 Kang Udin MCU (f274-312): L4 mulai — "[nervous] Semalam
      // saya pulang, tapi saya nggak bisa tidur." — Kang Udin menunduk,
      // tangan memegang senter kecil yang MATI (tidak dinyalakan).
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.6, fov: 42, headHeight: 1.45, progress: u, t: f });
    case 6:
      // S6 Two-shot Kang Udin + Adi (f312-377): L4 berlanjut — Kang
      // Udin menoleh ke Adi; Adi mengangguk pelan. Kepercayaan kembali
      // terjalin setelah penyerahan Ep6. Kontras vs S5: size x1,5
      // lebih lebar + angle berlawanan.
      return twoShotDialogue({ leftChar: KANG_UDIN_POS, rightChar: ADI_POS, fov: 46, heightOffset: 1.25, t: f });
    case 7:
      // S7 Adi MCU (f377-504): L5 — "Kang Udin balik nemenin saya.
      // Saya nggak sendirian lagi." — Adi menatap Kang Udin, lega;
      // lampu sodium di latar atas. Kontras vs S6: CU tunggal,
      // sideOffset berlawanan.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.6, fov: 42, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 8:
      // S8 Wide pencarian (f504-600): L6 narator VO — "Mereka nyari
      // bukti, sebelum sidang jam tujuh malam." — wide dari sisi TIMUR
      // menghadap BARAT (cross-axis ke-2): Adi + Kang Udin jongkok
      // memeriksa sudut-sudut aula, senter mati di tangan Kang Udin.
      return driftCam(
        fullCam({ pos: [6.4, 1.6, -14.0], look: [3.0, 1.0, -16.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 Kang Udin di kotak amal (f600-672): L7 mulai — "[whispers]
      // Kotak amal udah kosong dari kemarin." — Kang Udin jongkok di
      // depan kotak amal, membuka tutupnya pelan. Kamera custom (BUKAN
      // speakerCloseShot): kotak pindah ke dinding timur [7,9, -15,5]
      // (koreksi pre-viz pv_45) — speakerCloseShot menaruh kamera di
      // selatan anchor, dari [7,5, -15,5] kamera jatuh di z -13,1 =
      // DI BELAKANG flank selatan (x 8,3 > bukaan 7,5). Kamera ini di
      // barat-daya kotak, menatap timur: Kang Udin [7,45, -15,5] +
      // kotak [7,9, -15,5] seframe.
      return driftCam(
        fullCam({ pos: [5.5, 1.25, -14.2], look: [7.6, 0.85, -15.5], fov: 42 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 10:
      // S10 MACRO kotak amal kosong (f672-724, 1,7 dtk): L7 ekor VO —
      // "Cari yang lain." — macro kotak amal kayu TERBUKA dan KOSONG
      // (serat + cat bertekstur), tangan Kang Udin menutupnya pelan.
      return driftCam(
        fullCam(macroInsertShot({ target: [KOTAK_AMAL_POS[0], KOTAK_AMAL_POS[1], KOTAK_AMAL_POS[2]], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 Adi CU menunjuk (f724-780): L8 mulai — "[curious] Kang,
      // lihat!" — Adi jongkok, mata membesar, menunjuk ke arah sajadah
      // imam. Ekor dialog WAJIB membingkai pembicara: headHeight 0,95
      // (jongkok), bukan 1,25 (berdiri).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.95, sideOffset: -0.8, progress: u, t: f });
    case 12:
      // S12 Adi angkat sajadah (f780-848): L8 berlanjut — "Di bawah
      // sajadah imam, ada kertas nyelip." — CU ujung sajadah imam yang
      // tersingkap; ujung kertas putih menyembul dari bawahnya. Flap
      // STATIS ~28° (geometri matras, createSajadahImam) — TIDAK ADA
      // tangan di frame; beatIntent lama yang menulis "tangan mengangkat"
      // dikoreksi (qa_text_checks: aksi itu memang tidak di-stage aktor).
      // Clue DILIHAT, bukan dinarasikan (film-mystery-craft).
      return driftCam(
        fullCam(macroInsertShot({ target: [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 13:
      // S13 MACRO lembar di bawah sajadah (f848-912, 2,1 dtk): L9
      // narator VO mulai — "Selembar kertas, robek dari buku." —
      // macro tepi robek tidak rata + serat kertas BERTEKSTUR, masih
      // setengah terselip di bawah sajadah. Kamera dari BARAT-DAYA
      // (offset x -0,7): azimuth ~48° vs S12 (dari selatan) supaya cut
      // S12->S13 TERASA (qa_shot_contrast FAIL 2026-12-11 MUS: angle
      // 10°); elevasi sama (~16°) jadi keterbacaan kertas tidak berubah.
      return driftCam(
        fullCam(macroInsertShot({ target: [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]], offset: [-0.7, 0.3, 0.75], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 Adi angkat lembar (f912-969): L9 berlanjut — "Terselip di
      // bawah sajadah." — Adi menarik lembar itu keluar pelan-pelan,
      // memegangnya dengan dua tangan seperti benda rapuh.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.95, sideOffset: 1.0, progress: u, t: f });
    case 15:
      // S15 Kang Udin CU gasps (f969-1020): L10 mulai — "[gasps]
      // Ini... buku arisan." — Kang Udin mengambil lembar dari Adi,
      // mata membesar membaca di bawah cahaya lampu.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.4, fov: 42, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 16:
      // S16 MACRO lembar arisan (f1020-1082, 2,1 dtk): L10 berlanjut
      // — "Nama Bu Ratna ada di sini." — macro tulisan tangan di
      // lembar: kop "BUKU ARISAN", nama "RATNA", lingkaran merah di
      // tanggal jatuh tempo. TANPA angka rupiah (kanon). Verifikasi
      // glyph inspection Fase 2 — tulisan harus TERBACA, bukan coretan.
      // KOREKSI pre-viz ronde 2 (MUS): target BUKAN LEMBAR_POS — kertas
      // setengah terselip di bawah sajadah menyembunyikan kop (utara)
      // di bawah matras; pv_1050 membuktikan hanya lingkaran merah yang
      // terbaca. Fiksi S16: Kang Udin MELETAKKAN lembar di lantai (celah
      // antar baris sajadah [5,2, -16,65], di bawah lampu) untuk dibaca
      // — kertas TERBUKA PENUH di sini; world.ts memindah lembar 3D ke
      // posisi ini hanya di S16 (S12/S13 tetap setengah terselip).
      return driftCam(
        fullCam(macroInsertShot({ target: [5.2, 0.11, -16.65], offset: [-0.05, 0.35, 0.8], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 Two-shot lembar di tengah (f1082-1166): L11 narator VO —
      // "Satu lembar sobekan. Nggak ada salinannya." — Kang Udin +
      // Adi menatap lembar yang dipegang Kang Udin di antara mereka;
      // satu lampu di atas mereka.
      return twoShotDialogue({ leftChar: KANG_UDIN_POS, rightChar: ADI_POS, fov: 44, heightOffset: 1.25, t: f });
    case 18:
      // S18 HP mati (f1166-1219, 3,0 dtk): L12a+b — "[nervous] Sebentar, saya salin dulu." — CU tangan Kang Udin mengeluarkan HP,
      // menekan tombol berkali-kali; layar tetap HITAM. Jangan tampilkan
      // UI menyala — HP MATI total. Reframe clue: lembar ini
      // SATU-SATUNYA bukti. (Retime: "HP saya... mati." pindah ke S19–S20.)
      return driftCam(
        fullCam(macroInsertShot({ target: [KANG_UDIN_POS[0], 1.0, KANG_UDIN_POS[2]], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 19:
      // S19 Kang Udin CU (f1219-1272, 2,5 dtk): L12b — "[nervous] HP
      // saya..." — Kang Udin menatap HP yang tidak menyala, suara
      // mengecil; jeda panjang sebelum "mati." Kontras vs S18: dari
      // macro tangan ke wajah yang sadar tidak ada backup.
      // (Retime v6: L12 baru 5,25 dtk, S18-S20 dipadatkan.)
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.4, fov: 42, headHeight: 1.35, sideOffset: -1.0, progress: u, t: f });
    case 20:
      // S20 Kang Udin CU "mati." (f1272-1330, 1,9 dtk): L12c — CU
      // Kang Udin menatap HP mati di
      // tangannya, slow push-in; layar tetap HITAM total. Reframe clue
      // selesai di sini: lembar ini SATU-SATUNYA bukti, tanpa salinan.
      // Kontras vs S19: tighter + sisi berlawanan, push lebih lambat.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.0, fov: 38, headHeight: 1.2, sideOffset: 1.0, progress: u, t: f });
    case 21:
      // S21 Adi CU dilema (f1330-1410, 2,7 dtk): L13a — "Kalau kita
      // bawa, ini bukti." — Adi menatap lembar, lalu menatap pintu;
      // wajah ragu. Dilema moral: mengambil = bukti, tapi itu barang
      // orang. (Retime: dulu S19.) sideOffset -0,6 (kamera dari sisi
      // BARAT): azimuth ~36° vs S20 (dari timur) supaya cut S20->S21
      // TERASA (qa_shot_contrast FAIL 2026-12-11 MUS: angle 14°);
      // -0,6 BUKAN -1,2 supaya Kang Udin [4,0, -16,8] tetap di luar
      // frame kanan (17,5° off-axis > half-fov 11,6°).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, sideOffset: -0.6, progress: u, t: f });
    case 22:
      // S22 Adi menoleh ke pintu (f1410-1501, 3,0 dtk): L13b — "Kalau
      // kita tinggal, dia bisa hilangin." — Adi menoleh ke arah pintu
      // serambi (selatan); kamera mengikuti pandangannya. Kontras vs
      // S21: angle berlawanan + aim ke pintu. (Retime: dulu S20.)
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.6, fov: 42, headHeight: 1.25, sideOffset: 1.2, progress: u, t: f });
    case 23:
      // S23 Adi menatap kamera (f1501-1597, 3,2 dtk): L14 (CELAH 2) —
      // "Kalian jadi aku, bawa atau tinggal?" — Adi menatap langsung ke
      // kamera (breaking fourth wall, menantang penonton memilih sikap
      // moral). Tighter CU, sisi berlawanan dari S22. (Retime: dulu S21.)
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 24:
      // S24 Lipat + masuk saku (f1597-1680, 4,3 dtk): L15 narator VO —
      // "Adi melipat lembar itu, masukin ke saku." — SATU CU berkelanjutan: tangan Adi melipat lembar
      // sobekan hati-hati sekali lipat, lalu memasukkannya ke saku
      // kemeja BIRU — bukti yang dibawa diam-diam. Makna tersirat: bukti yang rapuh,
      // bisa hilang kapan saja. (Retime: gabungan dulu S22+S23 supaya
      // jumlah shot tetap 28.) sideOffset +1,2 (kamera dari sisi TIMUR):
      // azimuth ~49° vs S23 (dari barat) supaya cut S23->S24 TERASA
      // (qa_shot_contrast FAIL 2026-12-11 MUS: angle 6°); Kang Udin
      // [4,0, -16,8] 30° off-axis, jauh di luar frame.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.0, fov: 40, headHeight: 0.95, sideOffset: 1.2, progress: u, t: f });
    case 25:
      // S25 Pintu + Bu Ratna push-in (f1680-1770, 3,0 dtk): L16 —
      // "[whispers] Subuh-subuh... kalian cari apa di musala saya?" —
      // SATU shot: wide dari dalam aula menghadap SELATAN murni ke
      // pintu (cross-axis: satu-satunya shot menghadap selatan,
      // [NO_CROSS_AXIS] — kamera-kamera lain menghadap utara/barat),
      // pintu berderit terbuka, SILUET Bu Ratna backlit dari halaman
      // subuh, kamera push-in pelan ke arahnya sampai wajahnya terbaca:
      // setengah dalam bayangan, setengah kena cahaya lampu dari dalam.
      // Nada tantangan, bukan teriakan — dia sudah tahu. Pertama kali
      // wajahnya terbaca di episode ini. (Retime: gabungan dulu S24+S25
      // supaya jumlah shot tetap 28.)
      return driftCam(
        fullCam({ pos: [5.0, 1.6, -17.0], look: [4.0, 1.4, -10.5], fov: 52 }),
        u,
        { push: 1.4, fovDelta: -10 },
      );
    case 26:
      // S26 Three-shot freeze (f1770-1900): L17 narator VO — "Lembar
      // itu di tangan Adi. Bu Ratna berdiri di pintu. Sidang jam tujuh
      // malam." — wide: Adi + Kang Udin membeku di dekat mihrab,
      // Bu Ratna di pintu; satu lampu di atas ketiganya. Ketiganya
      // tidak bergerak — gambar cliffhanger.
      return driftCam(
        fullCam({ pos: [1.8, 1.6, -9.8], look: [4.3, 1.2, -14.0], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 27:
      // S27 Adi CU prediksi (f1900-1968): L18 (CELAH 3) — "Menurut
      // kalian, Bu Ratna bakal ngapain duluan?" — Adi CU menatap
      // kamera, lalu melirik ke arah pintu. Pertanyaan prediksi
      // menggantung sebelum freeze akhir.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 28:
      // S28 FREEZE wide (f1968-2119, 5,0 dtk, TANPA KATA): freeze
      // tiga sosok di bawah satu lampu musala — Adi + Kang Udin di
      // dekat mihrab, Bu Ratna di pintu; aula gelap, biru subuh tipis
      // di jendela atas. Pertanyaan L18 menggantung — ruang prediksi
      // penonton (tuning v5). Crane naik pelan (fov 58->48).
      return craneSweepShot({
        focusPoint: [4.0, 1.5, -14.0],
        startPos: [0.5, 1.1, -6.5],
        endPos: [0.5, 2.2, -7.5],
        fovStart: 58,
        fovEnd: 48,
        progress: u,
        t: f,
      });
    default:
      return fullCam({ pos: [1.2, 1.77, -8.0], look: [3.5, 1.2, -13.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [1.2, 1.77, -8.0], look: [3.5, 1.2, -13.0], fov: 40 });
}
