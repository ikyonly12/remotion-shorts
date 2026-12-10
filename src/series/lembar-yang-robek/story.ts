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
// BUKAN menghubungkannya dengan tasbih. Tasbih coklat: inisial R
// PERTAMA TERBACA di Ep6 di bawah lampu pos ronda (Adi hanya tahu
// hurufnya R); L3 episode ini hanya pertanyaan RECALL narator
// ("Tasbih di episode enam tuh huruf apa ya?"), bukan fakta baru.
// Kotak amal sudah kosong dari kemarin (Ep1). Kang Udin menyerah di
// Ep6 ("Maaf, Di. Saya nggak bisa bantu lagi.") — dia kembali di sini
// karena semalam nggak bisa tidur (L4, motivasi eksplisit). HP Kang
// Udin MATI (L12) — tidak ada backup foto, bukti hanya lembar fisik.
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
// (1) Narator (awal, recall episode lalu) — L3: "Tasbih di episode
// enam tuh huruf apa ya?" (pengecualian recall yang dianjurkan).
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
// rapuh, bisa hilang kapan saja (S22–S23 paralel tasbih Ep1 masuk
// saku). Keduanya disampaikan LEWAT GAMBAR, bukan lewat narasi.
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
// TIMING — ESTIMASI Fase 1 (retime words.json RIIL Fase 2):
// 18 line, 155 kata script, 28 shot, 19 beat (18 line + 1 beat visual
// sunyi: freeze akhir S28). TOTAL 2100f = 70,00 dtk @ 30fps (estimasi).
// Mean shot 2,50 dtk (band channel 2,5–3,0). Laju estimasi: narator
// id_male_doc ~2,8 kata/dtk (72 kata / 25,7 dtk), dialog v3 ~2,3
// kata/dtk (83 kata / 36,1 dtk), jeda sunyi akhir 5,0 dtk (freeze
// tiga sosok di bawah satu lampu). WPS episode ESTIMASI 2,21 (155 kata
// / 70,00 dtk) — lihat [ACTING_WPS] di bawah.
//
// GEOMETRY — Fase 1 ESTIMASI (reuse geometri Ep1, lihat header).
// Fase 2 me-roll SitePlan BARU (typology + seed baru) dan MEMVERIFIKASI
// ULANG semua posisi; angka di sini BUKAN hasil ukur dunia baru.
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
// tasbih coklat (butiran kayu BERTEKSTUR + simpul tali), HP Kang Udin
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
  macroInsertShot,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

// FASE 1: words.json RIIL belum ada (tugas voice engineer Fase 2).
// Import memakai words.stub.json (estimasi timing per kata dari frame
// estimasi) supaya story.ts tetap typecheck — JANGAN pakai stub sebagai
// words.json final; voice engineer WAJIB mengganti import ini dengan
// ./voice/words.json RIIL dari voice.wav (retime Whisper + koreksi
// silence, preseden Ep1–Ep6).
import rawWords from "./voice/words.stub.json";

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
// WPS ESTIMASI 2,21 < 2,3 (155 kata / 70,00 dtk — estimasi Fase 1;
// voice-only ~2,38 lolos gate, gap episode dari freeze akhir 5,0 dtk).
// Penyebabnya BUKAN narator lambat — narator id_male_doc ~2,8 kata/dtk
// dan dialog v3 ~2,3 kata/dtk — melainkan dialog emosional yang lambat
// (bisikan menyelinap + dilema moral Adi yang pelan + bisikan Bu Ratna
// di pintu) + 5,0 dtk keheningan visual SENGAJA di akhir (freeze tiga
// sosok di bawah satu lampu, supaya pertanyaan L18 menggantung dan
// penonton sempat memprediksi). Menambah kata narasi filler supaya WPS
// naik = telling-over-showing yang user kondem; memotong freeze akhir
// = membatalkan ruang tebak penonton (tuning v5). Rekomendasi: TERIMA
// waiver ini. Gate (scripts/qa_voice_acting.py) melaporkan WAIVED
// dengan alasan ini, bukan PASS diam-diam; wps_min 2,3 di
// config/voice_direction.json TIDAK diubah. Angka WPS FINAL diukur
// dari words.json RIIL Fase 2. Preseden Ep1 (2,15), Ep6 (2,32 lolos,
// waiver Fase 1 dipertahankan sebagai dokumentasi), penutup (1,73).
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 Ep7 season C 2026-12-11, estimasi. WPS episode ESTIMASI 2,21 vs gate 2,3 — gap 0,09 (155 kata / 70,00 dtk; voice-only ~2,38 lolos gate). Bukan narator lambat (id_male_doc ~2,8 kata/dtk, dialog v3 ~2,3 kata/dtk): dialog emosional lambat (bisikan menyelinap Kang Udin, dilema moral Adi, bisikan Bu Ratna di pintu) + 5,0 dtk freeze akhir SENGAJA (ruang prediksi penonton, tuning v5). Menambah kata filler = telling-over-showing; memangkas freeze = membatalkan celah kontribusi. Preseden Ep1 (2,15), Ep6 (2,32), penutup (1,73).",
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
// KOTAK_AMAL_POS, LAMPU_POS, JENDELA_POS (nilai sama dengan Ep1).
export const MUSALA_POS: [number, number, number] = [5.2, 0, -17.5];
export const SERAMBI_POS: [number, number, number] = [4.0, 0, -13.0];
export const SERAMBI_FLOOR_TOP = 0.12;
export const KOTAK_AMAL_POS: [number, number, number] = [4.8, 0.9, -15.5];
export const LAMPU_POS: [number, number, number] = [5.8, 2.6, -16.0]; // Satu lampu yang nyala (sodium, dari ATAS)
export const JENDELA_POS: [number, number, number] = [5.2, 2.2, -14.0]; // Biru subuh tipis dari langit
export const SAJADAH_IMAM_POS: [number, number, number] = [5.2, SERAMBI_FLOOR_TOP, -18.2]; // Depan mihrab, zona baru Z4
export const LEMBAR_POS: [number, number, number] = [5.2, SERAMBI_FLOOR_TOP + 0.01, -18.0]; // Terselip di bawah sajadah imam
export const ADI_POS: [number, number, number] = [4.6, 0, -17.6]; // Jongkok dekat sajadah imam
export const KANG_UDIN_POS: [number, number, number] = [4.0, 0, -16.8];
export const PINTU_POS: [number, number, number] = [4.0, 0, -10.5]; // Pintu serambi — Bu Ratna muncul
export const BU_RATNA_POS: [number, number, number] = [4.0, 0, -10.8];
export const HALAMAN_POS: [number, number, number] = [2.5, 0, -8.0]; // Halaman luar gelap (backlight pintu)

export const TOTAL = 2100; // 70,00 dtk @ 30fps (ESTIMASI Fase 1 — retime words.json RIIL Fase 2; 155 kata script, mean shot 2,50 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (19 beats = 18 voice lines + 1 silent
// visual beat: 19 = freeze akhir S28; 28 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 4, 6: 4, 7: 5, 8: 6, 9: 7, 10: 7,
  11: 8, 12: 8, 13: 9, 14: 9, 15: 10, 16: 10, 17: 11, 18: 12, 19: 13, 20: 13,
  21: 14, 22: 15, 23: 15, 24: 16, 25: 16, 26: 17, 27: 18, 28: 19,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 90, light: "night", scene: "musala_subuh", subject: "kang_udin" },
  { id: 2, a: 90, b: 140, light: "night", scene: "musala_subuh", subject: "musala", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 140, b: 186, light: "night", scene: "musala_subuh", subject: "lampu", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 186, b: 273, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 273, b: 330, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 330, b: 390, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 390, b: 507, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 507, b: 594, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 594, b: 660, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 660, b: 723, light: "night", scene: "musala_subuh", subject: "kotak_amal", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 723, b: 780, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 780, b: 840, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 13, a: 840, b: 895, light: "night", scene: "musala_subuh", subject: "lembar_arisan", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 895, b: 948, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 948, b: 1005, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1005, b: 1065, light: "night", scene: "musala_subuh", subject: "lembar_arisan", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1065, b: 1140, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1140, b: 1260, light: "night", scene: "musala_subuh", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1260, b: 1340, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1340, b: 1416, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1416, b: 1506, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1506, b: 1570, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1570, b: 1635, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 1635, b: 1680, light: "night", scene: "musala_subuh", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1680, b: 1725, light: "night", scene: "musala_subuh", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 1725, b: 1875, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 27, a: 1875, b: 1950, light: "night", scene: "musala_subuh", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 28, a: 1950, b: 2100, light: "night", scene: "musala_subuh", subject: "musala", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Ketegangan dibaca lewat bisikan + gelap + satu lampu,
// bukan lewat guncangan kamera.
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S1 low wide aula gelap
  { f: 90, cInf: 10.0, focus: () => [4.0, 1.5, -14.0] }, // S2 wide aula satu lampu
  { f: 140, cInf: 9.0, focus: () => [LAMPU_POS[0], LAMPU_POS[1], LAMPU_POS[2]] }, // S3 lampu gantung
  { f: 186, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S4 Adi CU recall
  { f: 273, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S5 Kang Udin MCU
  { f: 330, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S6 two-shot Kang Udin + Adi
  { f: 390, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S7 Adi MCU
  { f: 507, cInf: 10.0, focus: () => [4.6, 1.0, -16.5] }, // S8 wide pencarian
  { f: 594, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S9 Kang Udin di kotak amal
  { f: 660, cInf: 7.0, focus: () => [KOTAK_AMAL_POS[0], KOTAK_AMAL_POS[1], KOTAK_AMAL_POS[2]] }, // S10 macro kotak amal kosong
  { f: 723, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S11 Adi CU menunjuk (jongkok)
  { f: 780, cInf: 7.0, focus: () => [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]] }, // S12 Adi angkat sajadah
  { f: 840, cInf: 7.0, focus: () => [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]] }, // S13 macro lembar di bawah sajadah
  { f: 895, cInf: 9.0, focus: () => [ADI_POS[0], 0.95, ADI_POS[2]] }, // S14 Adi angkat lembar
  { f: 948, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S15 Kang Udin CU gasps
  { f: 1005, cInf: 7.0, focus: () => [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]] }, // S16 macro lembar: BUKU ARISAN + RATNA
  { f: 1065, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S17 two-shot lembar di tengah
  { f: 1140, cInf: 7.0, focus: () => [KANG_UDIN_POS[0], 1.0, KANG_UDIN_POS[2]] }, // S18 HP mati di tangan
  { f: 1260, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S19 Adi CU dilema
  { f: 1340, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S20 Adi menoleh ke pintu
  { f: 1416, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S21 Adi menatap kamera
  { f: 1506, cInf: 9.0, focus: () => [ADI_POS[0], 0.9, ADI_POS[2]] }, // S22 Adi melipat lembar
  { f: 1570, cInf: 7.0, focus: () => [ADI_POS[0], 0.9, ADI_POS[2]] }, // S23 lembar masuk saku
  { f: 1635, cInf: 10.0, focus: () => [PINTU_POS[0], 1.4, PINTU_POS[2]] }, // S24 pintu + bayangan Bu Ratna
  { f: 1680, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S25 Bu Ratna CU di pintu
  { f: 1725, cInf: 10.0, focus: () => [4.3, 1.2, -14.0] }, // S26 three-shot freeze
  { f: 1875, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S27 Adi CU prediksi
  { f: 1950, cInf: 10.0, focus: () => [4.0, 1.5, -14.0] }, // S28 wide freeze tiga sosok
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-90, 3,0 dtk): low wide dari dalam aula gelap —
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
      // S2 Wide aula gelap (f90-140): L2 mulai — "Hari ketiga, subuh."
      // — aula kosong gelap, satu lampu gantung menyala di atas,
      // sajadah-sajadah berbaris redup. Kamera dari serambi menghadap
      // mihrab (utara).
      return driftCam(
        fullCam({ pos: [2.0, 1.6, -9.5], look: [5.0, 1.4, -17.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 Lampu gantung (f140-186): L2 berlanjut — "Musala gelap,
      // cuma satu lampu nyala." — close-up lampu sodium dari bawah,
      // cahaya turun ke lantai; biru subuh tipis di jendela atas di
      // latar. Makna tersirat: kebenaran kecil dalam gelap.
      return driftCam(
        fullCam({ pos: [4.6, 1.6, -14.6], look: [5.8, 2.6, -16.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 Adi CU recall (f186-273): L3 (CELAH 1) — "Tasbih di episode
      // enam tuh huruf apa ya?" — Adi CU, tasbih coklat di genggaman
      // terangkat sebentar ke cahaya lampu. Inisial R TIDAK perlu
      // terbaca di sini (sudah terbaca Ep6).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 5:
      // S5 Kang Udin MCU (f273-330): L4 mulai — "[nervous] Semalam
      // saya pulang, tapi saya nggak bisa tidur." — Kang Udin menunduk,
      // tangan memegang senter kecil yang MATI (tidak dinyalakan).
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.6, fov: 42, headHeight: 1.45, progress: u, t: f });
    case 6:
      // S6 Two-shot Kang Udin + Adi (f330-390): L4 berlanjut — Kang
      // Udin menoleh ke Adi; Adi mengangguk pelan. Kepercayaan kembali
      // terjalin setelah penyerahan Ep6. Kontras vs S5: size x1,5
      // lebih lebar + angle berlawanan.
      return twoShotDialogue({ leftChar: KANG_UDIN_POS, rightChar: ADI_POS, fov: 46, heightOffset: 1.25, t: f });
    case 7:
      // S7 Adi MCU (f390-507): L5 — "Kang Udin balik nemenin saya.
      // Saya nggak sendirian lagi." — Adi menatap Kang Udin, lega;
      // lampu sodium di latar atas. Kontras vs S6: CU tunggal,
      // sideOffset berlawanan.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.6, fov: 42, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 8:
      // S8 Wide pencarian (f507-594): L6 narator VO — "Mereka nyari
      // bukti, sebelum sidang jam tujuh malam." — wide dari sisi TIMUR
      // menghadap BARAT (cross-axis ke-2): Adi + Kang Udin jongkok
      // memeriksa sudut-sudut aula, senter mati di tangan Kang Udin.
      return driftCam(
        fullCam({ pos: [6.4, 1.6, -14.0], look: [3.0, 1.0, -16.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 Kang Udin di kotak amal (f594-660): L7 mulai — "[whispers]
      // Kotak amal udah kosong dari kemarin." — Kang Udin jongkok di
      // depan kotak amal, membuka tutupnya pelan.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.4, fov: 42, headHeight: 0.95, sideOffset: 0.8, progress: u, t: f });
    case 10:
      // S10 MACRO kotak amal kosong (f660-723, 2,1 dtk): L7 ekor VO —
      // "Cari yang lain." — macro kotak amal kayu TERBUKA dan KOSONG
      // (serat + cat bertekstur), tangan Kang Udin menutupnya pelan.
      return driftCam(
        fullCam(macroInsertShot({ target: [KOTAK_AMAL_POS[0], KOTAK_AMAL_POS[1], KOTAK_AMAL_POS[2]], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 Adi CU menunjuk (f723-780): L8 mulai — "[curious] Kang,
      // lihat!" — Adi jongkok, mata membesar, menunjuk ke arah sajadah
      // imam. Ekor dialog WAJIB membingkai pembicara: headHeight 0,95
      // (jongkok), bukan 1,25 (berdiri).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.95, sideOffset: -0.8, progress: u, t: f });
    case 12:
      // S12 Adi angkat sajadah (f780-840): L8 berlanjut — "Di bawah
      // sajadah imam, ada kertas nyelip." — CU tangan Adi mengangkat
      // ujung sajadah imam; ujung kertas putih menyembul dari bawahnya.
      // Clue DILIHAT, bukan dinarasikan (film-mystery-craft).
      return driftCam(
        fullCam(macroInsertShot({ target: [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 13:
      // S13 MACRO lembar di bawah sajadah (f840-895, 1,8 dtk): L9
      // narator VO mulai — "Selembar kertas, robek dari buku." —
      // macro tepi robek tidak rata + serat kertas BERTEKSTUR, masih
      // setengah terselip di bawah sajadah.
      return driftCam(
        fullCam(macroInsertShot({ target: [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]], offset: [-0.1, 0.3, 1.0], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 Adi angkat lembar (f895-948): L9 berlanjut — "Terselip di
      // bawah sajadah." — Adi menarik lembar itu keluar pelan-pelan,
      // memegangnya dengan dua tangan seperti benda rapuh.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.95, sideOffset: 1.0, progress: u, t: f });
    case 15:
      // S15 Kang Udin CU gasps (f948-1005): L10 mulai — "[gasps]
      // Ini... buku arisan." — Kang Udin mengambil lembar dari Adi,
      // mata membesar membaca di bawah cahaya lampu.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.4, fov: 42, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 16:
      // S16 MACRO lembar arisan (f1005-1065, 2,0 dtk): L10 berlanjut
      // — "Nama Bu Ratna ada di sini." — macro tulisan tangan di
      // lembar: kop "BUKU ARISAN", nama "RATNA", lingkaran merah di
      // tanggal jatuh tempo. TANPA angka rupiah (kanon). Verifikasi
      // glyph inspection Fase 2 — tulisan harus TERBACA, bukan coretan.
      return driftCam(
        fullCam(macroInsertShot({ target: [LEMBAR_POS[0], LEMBAR_POS[1], LEMBAR_POS[2]], offset: [0.1, 0.35, 1.1], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 Two-shot lembar di tengah (f1065-1140): L11 narator VO —
      // "Satu lembar sobekan. Nggak ada salinannya." — Kang Udin +
      // Adi menatap lembar yang dipegang Kang Udin di antara mereka;
      // satu lampu di atas mereka.
      return twoShotDialogue({ leftChar: KANG_UDIN_POS, rightChar: ADI_POS, fov: 44, heightOffset: 1.25, t: f });
    case 18:
      // S18 HP mati (f1140-1260, 4,0 dtk): L12 — "[nervous] Saya foto
      // dulu, biar ada bukti. HP saya... mati." — CU tangan Kang Udin
      // mengeluarkan HP, menekan tombol berkali-kali; layar tetap
      // HITAM. Jangan tampilkan UI menyala — HP MATI total. Reframe
      // clue: lembar ini SATU-SATUNYA bukti.
      return driftCam(
        fullCam(macroInsertShot({ target: [KANG_UDIN_POS[0], 1.0, KANG_UDIN_POS[2]], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 19:
      // S19 Adi CU dilema (f1260-1340): L13 mulai — "Kalau kita bawa,
      // ini bukti." — Adi menatap lembar, lalu menatap pintu; wajah
      // ragu. Dilema moral: mengambil = bukti, tapi itu barang orang.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 20:
      // S20 Adi menoleh ke pintu (f1340-1416): L13 berlanjut — "Kalau
      // kita tinggal, dia bisa hilangin." — Adi menoleh ke arah pintu
      // serambi (selatan); kamera mengikuti pandangannya. Kontras vs
      // S19: angle berlawanan + aim ke pintu.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.6, fov: 42, headHeight: 1.25, sideOffset: 1.2, progress: u, t: f });
    case 21:
      // S21 Adi menatap kamera (f1416-1506): L14 (CELAH 2) — "Kalian
      // jadi aku, bawa atau tinggal?" — Adi menatap langsung ke kamera
      // (breaking fourth wall, menantang penonton memilih sikap moral).
      // Tighter CU, sisi berlawanan dari S20.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 22:
      // S22 Adi melipat lembar (f1506-1570): L15 narator VO mulai —
      // "Adi melipat lembar itu, masukin ke saku." — CU tangan Adi
      // melipat lembar sobekan itu hati-hati, sekali lipat.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.9, sideOffset: 0.8, progress: u, t: f });
    case 23:
      // S23 Lembar masuk saku (f1570-1635): L15 berlanjut — "Sama
      // kayak tasbih kemarin." — CU tangan Adi memasukkan lembar yang
      // terlipat ke saku kemeja BIRU. Paralel visual Ep1 S26 (tasbih
      // masuk saku) — bukti yang dibawa diam-diam. Makna tersirat:
      // bukti yang rapuh, bisa hilang kapan saja.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: -1.4, progress: u, t: f });
    case 24:
      // S24 Pintu + bayangan Bu Ratna (f1635-1680): L16 mulai (ekor
      // VO) — "[whispers] Subuh-subuh..." — wide dari dalam aula
      // menghadap SELATAN murni ke pintu (cross-axis: satu-satunya
      // shot menghadap selatan, [NO_CROSS_AXIS] — kamera-kamera lain
      // menghadap utara/barat). Pintu berderit terbuka; SILUET Bu
      // Ratna backlit dari halaman subuh — wajah BELUM jelas.
      return driftCam(
        fullCam({ pos: [5.0, 1.6, -17.0], look: [4.0, 1.4, -10.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 25:
      // S25 Bu Ratna CU di pintu (f1680-1725): L16 berlanjut —
      // "...kalian cari apa di musala saya?" — CU Bu Ratna di ambang
      // pintu, setengah wajah dalam bayangan, setengah kena cahaya
      // lampu dari dalam. Nada tantangan, bukan teriakan — dia sudah
      // tahu. Pertama kali wajahnya terbaca di episode ini.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.4, fov: 42, headHeight: 1.45, progress: u, t: f });
    case 26:
      // S26 Three-shot freeze (f1725-1875): L17 narator VO — "Lembar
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
      // S27 Adi CU prediksi (f1875-1950): L18 (CELAH 3) — "Menurut
      // kalian, Bu Ratna bakal ngapain duluan?" — Adi CU menatap
      // kamera, lalu melirik ke arah pintu. Pertanyaan prediksi
      // menggantung sebelum freeze akhir.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 28:
      // S28 FREEZE wide (f1950-2100, 5,0 dtk, TANPA KATA): freeze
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
