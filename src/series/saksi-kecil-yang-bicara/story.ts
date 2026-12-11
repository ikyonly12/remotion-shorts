// Story timeline, 24 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Saksi Kecil yang Bicara" — EPISODE 9 season C "Anak yang Difitnah"
// (saksi-kecil-yang-bicara, Fase 1, 2026-12-11). Titik tanpa kembali:
// anak kecil saksi akhirnya bicara (lewat relay ibunya) + pembalikan
// tasbih (R bukan milik Pak Haji — R itu Ratna).
//
// CERITA KANONIK v5 (jangan ubah — lihat src/series/anak-yang-difitnah/BIBLE.md):
// Bu Ratna bendahara pengajian, sebenarnya yang ambil untuk tutup utang
// arisan Rp500.000 — JUMLAH TIDAK DISEBUT di Ep1–Ep9, hanya Bu Ratna
// yang tahu, dia kepleset sebut di Ep10. Kotak amal bahkan tidak disebut
// di episode ini. Tasbih coklat mirip punya Pak Haji (red herring),
// inisial R kecil di manik ujung, pertama TERBACA di Ep6 di bawah lampu
// pos ronda (Adi hanya tahu hurufnya R); maknanya sebagai milik Bu Ratna
// DIBALIK di episode ini (Ep9) lewat dua macro — tasbih Pak Haji POLOS,
// tasbih Adi berhuruf R — dan dipakai sebagai bukti sidang di Ep10.
// Kang Udin lihat dari jendela atas saat perbaiki lampu musala. Saksi
// anak kecil lihat Bu Ratna dari jendela musala (ditanam Ep4, dibungkam
// ibu); dia BICARA di episode ini — TANPA SUARA ANAK (tidak ada suara
// anak di pool): kesaksian lewat visual (menunjuk/mengangguk) + ibu
// yang mengulang kata-katanya (L10). Deadline: sidang warga Hari 3 jam
// 19:00 (diumumkan Ep8 L13); hanya 1 sidang final (Ep10); Ep8 rapat
// darurat, BUKAN sidang — di Ep8 lembar ledger dirobek Bu Ratna di depan
// warga dan tidak ada tangan terangkat untuk Adi.
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — Adi berjalan sendiri di jalan kampung siang, pintu-pintu
// tertutup di depannya (S1, L1). [NO_TEXT_0_3S] Fase 2 WAJIB menekan
// subtitle/overlay apa pun pada f0–90 (Subtitles.tsx: jangan render kata
// yang jatuh di f0–90); pelanggaran = FAIL gate teks.
//
// TUNING v5 — 3 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Adi (id_male_casual), pilihan moral — L5: "Kalau kalian jadi aku,
// kalian masih jalan, atau pulang?" (2) Narator (v3 id_male_doc), spot
// clue visual — L13: "Lihat tasbih di tangan Pak Haji." (narator hanya
// mengarahkan mata ke benda yang terlihat; penonton melihat sendiri di
// macro S16–S17: tasbih Pak Haji polos, tasbih Adi berhuruf R).
// (3) Narator, prediksi netral — L19: "Sidang malam ini, jam tujuh.
// Siapa yang pulang dengan nama bersih?" DILARANG narator membacakan
// deduksi penonton ("kok...?", "berarti...", "ternyata...", "kalian
// sadar nggak...?", "ini artinya...") — narator di episode ini HANYA
// fakta + celah terbuka; "R... Ratna" (L17) diucapkan KANG UDIN sebagai
// karakter yang mengucapkan pikirannya sendiri — yang dibolehkan v5 —
// bukan oleh narator.
//
// MAKNA TERSIRAT (bukan dialog): jalan kampung yang menutup semua
// pintunya akhirnya dibuka oleh satu pintu kecil — keberanian seorang
// anak dan ibunya (S8–S14: ibu yang tadinya menarik pulang kini
// mengizinkan anaknya bicara); tasbih yang tadinya "bukti buram" kini
// terbaca sebagai sebuah nama (S16–S17: dua macro membandingkan tasbih
// polos vs berhuruf R). Keduanya disampaikan LEWAT GAMBAR, bukan lewat
// narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): anak menunjuk musala +
// mengangguk (S9, L9–L10) — kesaksian visual, bukan narasi;
// (2) Clue 2 MENGUBAH MAKNA clue pertama: tasbih yang sejak Ep1
// dikira milik Pak Haji ternyata polos di tangan Pak Haji (S16) —
// maknanya berbalik: R di tasbih Adi (S17) bukan milik Pak Haji;
// (3) tebakan salah dibantah gambar di shot yang sama: klaim "Adi
// yang ngambil" (diperkuat Ep8: tidak ada tangan terangkat) dibantah
// dua saksi dari dua sudut yang melihat orang yang sama (S11, L11) +
// tasbih berhuruf R (S16–S17); (4) CTA = 1 pertanyaan prediksi (L19)
// yang menunjuk bukti yang sudah ada (saksi + tasbih R), tanpa fakta
// baru.
//
// TIMING — ESTIMASI Fase 1 (retime words.json RIIL Fase 2):
// 19 line, 156 kata script, 24 shot, 20 beat (19 line + 1 beat visual
// sunyi: trio berjalan S22–S24). TOTAL 2070f = 69,00 dtk @ 30fps
// (voice ~64,2 dtk + freeze akhir 4,8 dtk). Mean shot 2,88 dtk (dalam
// band channel 2,5–3,0). Laju estimasi: narator id_male_doc ~2,7
// kata/dtk (60 kata / 22,0 dtk), dialog v3 ~2,3 kata/dtk (96 kata /
// 42,2 dtk). WPS episode ESTIMASI 2,26 (156 kata / 69,00 dtk) — lihat
// [ACTING_WPS] di bawah.
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). Dunia BARU total (aturan user 2026-12-05: tiap episode
// dunia baru): JALAN KAMPUNG, set baru yang belum pernah dipakai.
// Jalan membujur timur-barat (x −14..+16): gapura barat (x −12),
// deretan rumah berpintu di kedua sisi, bale warung di sisi utara
// (x −6, z −5), musala kecil di sisi selatan (x +4, z +6,5), pohon
// besar di tikungan (x +7, z −4,5), balai warga di ujung timur
// (x +16 — hanya terlihat dari kejauhan di S24). Adi berjalan SATU
// arah: barat → tengah → timur (ke balai); perpindahan antar zona
// OFF-SCREEN selama dissolve. Fase 2 me-roll SitePlan BARU (typology +
// seed baru) dan MEMVERIFIKASI ULANG semua posisi; angka di sini BUKAN
// hasil ukur dunia baru. breakdown.ts Fase 2 WAJIB memakai nilai
// story.ts (jangan redeclare; divergensi world.ts vs breakdown.ts
// menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` = stagings — `jalan_kampung_siang` (SATU
// site: jalan kampung + rumah + warung + musala pinggir jalan, siang,
// S1–S24). TIDAK ADA cutaway di episode ini (tanpa dalil — beat agama
// mendarat di resolusi musim Ep10). Dissolves follow Rule B: 12f on a
// scene/subject change, 8f where the subject stays. No `cut` in Fase 1
// (Fase 2 may convert where legal: same subject + size/angle change +
// camera movement).
// Time: Hari 3 SIANG, SATU mood siang terang — DITANDAI cahaya, bukan
// timeJump. Per-shot `light`: "day" semua shot.
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// siang TAMBAH light ray (god rays/volumetric) dari ATAS lewat sela
// atap + dahan pohon — god rays WAJIB dari atas/langit, TIDAK PERNAH
// dari tanah (gate qa_light_above_only). God rays WAJIB terlihat JUGA
// di close-up — verifikasi di pre-viz/stills.
// Cross-axis: S2 follow-track dari belakang Adi menghadap TIMUR
// (sepanjang jalan), S22–S24 kamera menghadap TIMUR ke arah balai,
// S3 kamera di sisi barat menghadap TIMUR ke bale warung —
// [NO_CROSS_AXIS] satisfied; kamera-kamera lain menghadap utara/selatan
// ke deretan rumah.
// Shot 1 (wide jalan + Adi sendirian + pintu tertutup) BEDA dari S1
// episode mana pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 1/4/5/penutup (tren 0,63→0,69→0,82→
// 0,78→0,77, ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 6 family: wide establish
// (S1, S4, S22, S24), follow-track (S2, S23), speaker MCU/CU (S3, S5,
// S8, S10, S12–S14, S18–S21), two/three-shot (S7, S9, S11, S15),
// macro (S16 tasbih Pak Haji, S17 tasbih Adi), crane (S24).
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah).
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama pintu-pintu
// kayu (serat + cat), keranjang kerupuk anyaman Adi, dua tasbih coklat
// (butiran kayu BERTEKSTUR + simpul tali; manik ujung R terukir —
// BUKAN bidang flat), bale warung bambu, jalan tanah/batu. Walk:
// Adi berjalan PELAN dari barat ke timur (S1→S24) — satu arah, tanpa
// teleport; langkah kecil anak berlari (S6–S7) pendek, bukan gait
// panjang yang perlu di-cap.
// SUARA: Narator id_male_doc (v3), Adi id_male_casual (v3), Kang Udin
// id_male_warm (v3, usulan BIBLE — belum dikunci), Ibu saksi
// id_female_ratna (v3, direction ibu — SAMA dengan Ep4; JANGAN pakai
// suara cowok untuk ibu), Ibu-ibu id_ibu_gosip (v3). Pak Haji BISU
// (cameo visual, tanpa line). Anak kecil TANPA line (tidak ada suara
// anak di pool). Tags audio 6 line: L3 [shouts], L5 [sad], L7 [nervous],
// L8 [nervous], L12 [sad], L17 [gasps] (pemetaan: tidak ada tag di luar
// kosakata — semua langsung dari config/audio_tags.allowed).
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  craneSweepShot,
  driftCam,
  followTrackShot,
  fullCam,
  macroInsertShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (pola penutup Rajab: gate
// MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA — sebagian sudah jadi gate scripts/qa_mystery.mjs;
// deklarasi ini ditulis sebagai teks terstruktur supaya gate bisa
// membacanya nanti, dan supaya reviewer manusia bisa mengaudit parity
// narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Siapa yang ngambil isi kotak amal musala?",
  theoryFirst:
    "Adi yang ngambil — warga makin yakin setelah lembar bukti dirobek Ep8 dan tidak ada tangan terangkat untuknya (L2, S2: recall Ep8).",
  clue1:
    "Anak kecil saksi menunjuk ke arah musala lalu mengangguk (S9, L9–L10) — kesaksian visual TANPA SUARA ANAK; ibunya mengulang kata-katanya: 'Dia bilang, dia lihat Bu Ratna di jendela musala.' (L10).",
  clue2Reframe:
    "Tasbih yang sejak Ep1 dikira milik Pak Haji ternyata POLOS di tangan Pak Haji (S16 macro) — maknanya berbalik: huruf R di tasbih Adi (S17 macro) BUKAN milik Pak Haji; R itu Ratna (L17 Kang Udin, pikirannya sendiri). Pembalikan LEWAT DUA MACRO, bukan lewat narasi.",
  wrongGuess: "Adi yang ngambil isi kotak amal (diperkuat Ep8).",
  visibleRefutation:
    "DI EPISODE INI: dua saksi dari dua sudut melihat orang yang sama (S11, L11: Kang Udin di tangga + anak di jendela) + tasbih berhuruf R bukan milik Pak Haji (S16–S17). Putusan sidang + reaksi Bu Ratna tetap di Ep10.",
  ctaQuestion:
    "Sidang malam ini, jam tujuh. Siapa yang pulang dengan nama bersih? (L19 Narator, S21 — 1 pertanyaan prediksi, menunjuk bukti yang sudah ada: saksi + tasbih R.)",
  evidence: ["kesaksian_anak_kecil_relay_ibu", "tasbih_r_bukan_pak_haji", "kang_udin_di_tangga"],
};

// [ACTING_GAP] WAIVER — per-episode (mekanisme qa_voice_acting.py:
// export const ACTING_GAP_WAIVER = { reason: "..." } di story.ts).
// Jeda sunyi terpanjang 4,8 dtk di akhir (S22–S24, trio berjalan ke
// balai TANPA KATA) — jeda visual SENGAJA supaya pertanyaan prediksi
// L19 menggantung dan penonton sempat menebak hasil sidang (tuning
// v5). Bukan dead air — v3 mengucapkannya sebagai keheningan penutup,
// bukan kata hilang. Preseden Ep1: freeze akhir 5,2 dtk; Ep8: 5,4 dtk.
export const ACTING_GAP_WAIVER = {
  reason: "Ep9 season C 2026-12-11, estimasi Fase 1. Jeda sunyi akhir 4,8 dtk (S22–S24, trio berjalan ke balai TANPA KATA) — jeda visual SENGAJA (ruang tebak penonton atas prediksi sidang L19, tuning v5), bukan dead air. Preseden Ep1 5,2 dtk, Ep8 5,4 dtk.",
};

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs): Ep9, Hari 3
// siang, sidang final BUKAN di episode ini (Ep10 jam 19:00), kotak amal
// TIDAK disebut, inisial R pertama terbaca Ep6 (koreksi kanon
// 2026-12-11 02:31 WIB) dan DIBALIK di episode ini (R bukan Pak Haji,
// R itu Ratna).
export const STORY_CHAIN = {
  season: "C",
  episode: 9,
  day: 3,
  hour: 13,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};
// ke koordinator bersama cerita ini; preseden Ep1 (2,15), Ep2 (2,10),
// Ep5 (2,13), Ep8 (2,21), remake (1,63), penutup (1,73):
// WPS ESTIMASI 2,26 < 2,3 (156 kata / 69,00 dtk — estimasi Fase 1;
// voice-only 156 / 64,2 = 2,43 lolos gate, gap episode dari freeze
// akhir 4,8 dtk). Penyebabnya BUKAN narator lambat — narator
// id_male_doc ~2,7 kata/dtk dan dialog v3 ~2,3 kata/dtk (estimasi
// sejalan ukur words.json RIIL Ep1/Ep8) — melainkan dialog emosional
// yang lambat (keputusan moral ibu saksi, pembalikan tasbih yang
// diucapkan pelan, pengumuman jalan ke balai) + 4,8 dtk keheningan
// visual SENGAJA di akhir (trio berjalan, supaya pertanyaan L19
// menggantung dan penonton sempat menebak hasil sidang). Menambah kata
// narasi filler supaya WPS naik = telling-over-showing yang user
// kondem; memotong freeze akhir = membatalkan ruang tebak penonton
// (tuning v5). Rekomendasi: TERIMA waiver ini. Gate
// (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan ini,
// bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Angka WPS FINAL diukur dari words.json RIIL Fase 2
// (rekonstruksi Whisper atas voice.wav).
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 Ep9 season C 2026-12-11, estimasi. WPS episode ESTIMASI 2,26 vs gate 2,3 — gap 0,04 (156 kata / 69,00 dtk; voice-only 2,43 lolos gate). Bukan narator lambat (id_male_doc ~2,7 kata/dtk, dialog v3 ~2,3 kata/dtk, sejalan ukur words.json RIIL Ep1/Ep8): dialog emosional lambat (keputusan moral ibu saksi L12, pembalikan tasbih L14–L17, ajakan jalan ke balai L18) + 4,8 dtk freeze akhir SENGAJA (ruang tebak penonton atas prediksi sidang, tuning v5). Menambah kata filler = telling-over-showing; memangkas freeze = membatalkan celah kontribusi. Preseden Ep1 2,15, Ep2 2,10, Ep5 2,13, Ep8 2,21, remake 1,63, penutup 1,73.",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep9 season C: hook detik 0–3 hanya Adi berjalan sendiri + pintu tertutup (S1, L1 narator VO). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
// Jalan membujur timur-barat (x −14..+16); balai di ujung timur (x +16);
// musala kecil di sisi selatan jalan; bale warung di sisi utara.
export const JALAN_BARAT_POS: [number, number, number] = [-12, 0, 0];
export const ADI_START_POS: [number, number, number] = [-10, 0, 0];
export const ADI_TENGAH_POS: [number, number, number] = [0, 0, 0];
export const RUMAH_TERTUTUP_POS: [number, number, number] = [-6, 0, 4.5];
export const WARUNG_POS: [number, number, number] = [-6, 0, -5];
export const ANAK_POS: [number, number, number] = [0.6, 0, 0.6];
export const IBU_SAKSI_POS: [number, number, number] = [1.8, 0, 2.2];
export const KANG_UDIN_POS: [number, number, number] = [2.6, 0, -1.6];
export const MUSALA_PINGGIR_POS: [number, number, number] = [4, 0, 6.5];
export const PAK_HAJI_POS: [number, number, number] = [5.5, 0, 0.8];
export const POHON_POS: [number, number, number] = [7, 0, -4.5];
export const BALAI_JAUH_POS: [number, number, number] = [16, 0, 0];
export const TASBIH_ADI_POS: [number, number, number] = [0.2, 0.95, 0.3];
export const TASBIH_HAJI_POS: [number, number, number] = [5.5, 1.0, 0.8];

export const TOTAL = 2070; // 69,00 dtk @ 30fps (ESTIMASI Fase 1 — voice ~64,2 dtk + freeze akhir 4,8 dtk; 156 kata script, mean shot 2,88 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (20 beats = 19 voice lines + 1 silent
// visual beat: 20 = trio berjalan S22–S24; 24 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10,
  11: 11, 12: 12, 13: 12, 14: 12, 15: 13, 16: 14, 17: 15, 18: 16, 19: 17,
  20: 18, 21: 19, 22: 20, 23: 20, 24: 20,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 87, light: "day", scene: "jalan_kampung_siang", subject: "adi" },
  { id: 2, a: 87, b: 198, light: "day", scene: "jalan_kampung_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 198, b: 288, light: "day", scene: "jalan_kampung_siang", subject: "ibu_ibu", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 288, b: 366, light: "day", scene: "jalan_kampung_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 366, b: 483, light: "day", scene: "jalan_kampung_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 483, b: 549, light: "day", scene: "jalan_kampung_siang", subject: "anak", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 549, b: 627, light: "day", scene: "jalan_kampung_siang", subject: "anak", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 627, b: 729, light: "day", scene: "jalan_kampung_siang", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 729, b: 861, light: "day", scene: "jalan_kampung_siang", subject: "anak", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 861, b: 978, light: "day", scene: "jalan_kampung_siang", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 978, b: 1119, light: "day", scene: "jalan_kampung_siang", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 1119, b: 1195, light: "day", scene: "jalan_kampung_siang", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1195, b: 1255, light: "day", scene: "jalan_kampung_siang", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1255, b: 1302, light: "day", scene: "jalan_kampung_siang", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1302, b: 1368, light: "day", scene: "jalan_kampung_siang", subject: "pak_haji", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1368, b: 1436, light: "day", scene: "jalan_kampung_siang", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1436, b: 1515, light: "day", scene: "jalan_kampung_siang", subject: "tasbih", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1515, b: 1632, light: "day", scene: "jalan_kampung_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1632, b: 1677, light: "day", scene: "jalan_kampung_siang", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1677, b: 1806, light: "day", scene: "jalan_kampung_siang", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 21, a: 1806, b: 1926, light: "day", scene: "jalan_kampung_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1926, b: 1978, light: "day", scene: "jalan_kampung_siang", subject: "trio", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1978, b: 2024, light: "day", scene: "jalan_kampung_siang", subject: "trio", transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 2024, b: 2070, light: "day", scene: "jalan_kampung_siang", subject: "balai", transition: "dissolve", dissolveFrames: 8 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Aturan umum baru: shake maksimal 2 detik dan HANYA di
// punch line — tapi episode ini NOL (ketegangan dibaca lewat pintu
// yang tertutup dan wajah ibu saksi, bukan lewat guncangan kamera).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [ADI_START_POS[0], 1.0, ADI_START_POS[2]] }, // S1 wide jalan barat
  { f: 87, cInf: 10.0, focus: () => [ADI_START_POS[0], 1.0, ADI_START_POS[2]] }, // S2 follow-track Adi
  { f: 198, cInf: 9.0, focus: () => [WARUNG_POS[0], 1.35, WARUNG_POS[2]] }, // S3 ibu-ibu di bale warung
  { f: 288, cInf: 10.0, focus: () => [ADI_START_POS[0], 1.0, ADI_START_POS[2]] }, // S4 wide deretan pintu
  { f: 366, cInf: 9.0, focus: () => [ADI_TENGAH_POS[0], 1.15, ADI_TENGAH_POS[2]] }, // S5 Adi MCU menatap kamera
  { f: 483, cInf: 10.0, focus: () => [ANAK_POS[0], 0.9, ANAK_POS[2]] }, // S6 anak berlari dari belakang
  { f: 549, cInf: 9.0, focus: () => [ANAK_POS[0], 0.9, ANAK_POS[2]] }, // S7 anak menarik baju Adi
  { f: 627, cInf: 9.0, focus: () => [IBU_SAKSI_POS[0], 1.35, IBU_SAKSI_POS[2]] }, // S8 ibu saksi masuk frame
  { f: 729, cInf: 9.0, focus: () => [ANAK_POS[0], 0.9, ANAK_POS[2]] }, // S9 anak menunjuk + mengangguk
  { f: 861, cInf: 9.0, focus: () => [IBU_SAKSI_POS[0], 1.35, IBU_SAKSI_POS[2]] }, // S10 ibu saksi relay + anak mengangguk
  { f: 978, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S11 Kang Udin three-shot
  { f: 1119, cInf: 9.0, focus: () => [IBU_SAKSI_POS[0], 1.35, IBU_SAKSI_POS[2]] }, // S12 ibu saksi CU malu
  { f: 1195, cInf: 9.0, focus: () => [IBU_SAKSI_POS[0], 1.35, IBU_SAKSI_POS[2]] }, // S13 ibu saksi + anak
  { f: 1255, cInf: 9.0, focus: () => [IBU_SAKSI_POS[0], 1.0, IBU_SAKSI_POS[2]] }, // S14 ibu + anak genggam tangan
  { f: 1302, cInf: 9.0, focus: () => [PAK_HAJI_POS[0], 1.35, PAK_HAJI_POS[2]] }, // S15 Pak Haji lewat
  { f: 1368, cInf: 7.0, focus: () => [TASBIH_HAJI_POS[0], TASBIH_HAJI_POS[1], TASBIH_HAJI_POS[2]] }, // S16 macro tasbih Pak Haji POLOS
  { f: 1436, cInf: 7.0, focus: () => [TASBIH_ADI_POS[0], TASBIH_ADI_POS[1], TASBIH_ADI_POS[2]] }, // S17 macro tasbih Adi huruf R
  { f: 1515, cInf: 9.0, focus: () => [ADI_TENGAH_POS[0], 1.15, ADI_TENGAH_POS[2]] }, // S18 Adi CU bertanya
  { f: 1632, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S19 Kang Udin CU "R... Ratna."
  { f: 1677, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S20 Kang Udin + Adi two-shot
  { f: 1806, cInf: 9.0, focus: () => [ADI_TENGAH_POS[0], 1.15, ADI_TENGAH_POS[2]] }, // S21 Adi MCU prediksi
  { f: 1926, cInf: 10.0, focus: () => [ADI_TENGAH_POS[0], 1.0, ADI_TENGAH_POS[2]] }, // S22 trio mulai jalan wide
  { f: 1978, cInf: 10.0, focus: () => [ADI_TENGAH_POS[0], 1.0, ADI_TENGAH_POS[2]] }, // S23 follow-track trio
  { f: 2024, cInf: 10.0, focus: () => [BALAI_JAUH_POS[0], 1.5, BALAI_JAUH_POS[2]] }, // S24 wide balai di kejauhan
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-87, 2,9 dtk): wide jalan kampung dari ujung barat —
      // Adi berjalan sendirian ke arah timur, pintu-pintu rumah di
      // kedua sisi tertutup satu-satu, keranjang kerupuk di tangan.
      // L1 narator VO — NOL tulisan di layar f0-90 ([NO_TEXT_0_3S]).
      return driftCam(
        fullCam({ pos: [-13.5, 1.7, -2.5], look: [-9.0, 1.0, 0.5], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Follow-track Adi dari belakang (f87-198): kamera mengikuti
      // Adi menghadap TIMUR sepanjang jalan; tangan warga menutup pintu
      // di sisi kanan-kiri frame saat Adi lewat. L2 recall Ep8.
      // Cross-axis: shot menghadap timur (bukan utara).
      return followTrackShot({
        actorPos: [ADI_START_POS[0] + 2.5 * u, 0, ADI_START_POS[2]],
        offset: [-2.6, 1.5, 1.2],
        lookOffset: [1.2, 1.1, -0.2],
        fov: 50,
        t: f,
      });
    case 3:
      // S3 Ibu-ibu di bale warung (f198-288): kamera di sisi barat
      // menghadap TIMUR ke bale warung sisi utara — dua ibu-ibu
      // menunjuk Adi, satu menutup pintu warung. L3 [shouts].
      return speakerCloseShot({ speakerBase: WARUNG_POS, dist: 3.0, fov: 44, headHeight: 1.4, sideOffset: 1.0, progress: u, t: f });
    case 4:
      // S4 Wide deretan pintu tertutup (f288-366): wide dari tengah
      // jalan — pintu-pintu kayu BERTEKSTUR tertutup, Adi kecil di
      // tengah jalan. L4 narator VO.
      return driftCam(
        fullCam({ pos: [-2.0, 1.8, -3.5], look: [-5.0, 1.2, 2.0], fov: 54 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 Adi MCU menatap kamera (f366-483): CELAH 1 (pilihan moral)
      // — Adi berhenti, menatap langsung ke kamera. L5 [sad].
      return speakerCloseShot({ speakerBase: ADI_TENGAH_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 6:
      // S6 Anak berlari dari belakang (f483-549): wide dari belakang
      // Adi — langkah kecil anak berlari di ujung jalan barat, mengejar
      // Adi. L6 narator VO.
      return driftCam(
        fullCam({ pos: [-1.5, 1.7, -2.5], look: [-4.0, 0.9, 0.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 7:
      // S7 Anak menarik baju Adi (f549-627): two-shot Adi + anak —
      // anak kecil menarik ujung baju BIRU Adi, Adi menoleh kaget.
      // Anak TIDAK bicara (mulut tertutup). L7 [nervous].
      return twoShotDialogue({ leftChar: ADI_TENGAH_POS, rightChar: ANAK_POS, fov: 46, heightOffset: 1.1, t: f });
    case 8:
      // S8 Ibu saksi masuk frame (f627-729): ibu berlari masuk dari
      // sisi selatan, tangan ke bahu anak, menarik pulang. L8 [nervous].
      // Kontras vs S7: kamera lebih dekat + sisi berlawanan.
      return speakerCloseShot({ speakerBase: IBU_SAKSI_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: -1.0, progress: u, t: f });
    case 9:
      // S9 Anak menunjuk + mengangguk (f729-861): two-shot anak + Adi
      // — anak menunjuk ke arah musala (selatan), lalu mengangguk
      // kuat-kuat sambil menoleh takut ke ibu. Narator L9 HANYA
      // mendeskripsikan gerakan yang terlihat. Anak TIDAK bicara.
      return twoShotDialogue({ leftChar: ANAK_POS, rightChar: ADI_TENGAH_POS, fov: 44, heightOffset: 1.0, t: f });
    case 10:
      // S10 Ibu saksi relay + anak mengangguk (f861-978): MCU ibu
      // saksi, anak di sampingnya mengangguk membenarkan — relay L10
      // ("Dia bilang, dia lihat Bu Ratna di jendela musala.") HARUS
      // difilmkan sebagai ibu bicara + anak mengangguk SATU frame.
      return speakerCloseShot({ speakerBase: IBU_SAKSI_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 0.8, progress: u, t: f });
    case 11:
      // S11 Kang Udin masuk, three-shot (f978-1119): Kang Udin masuk
      // dari arah musala (dia baru dari tangga), berdiri di sisi Adi —
      // Adi + Kang Udin + ibu/anak dalam satu frame. L11 koroborasi.
      return driftCam(
        fullCam({ pos: [-1.0, 1.6, -3.0], look: [1.5, 1.1, 0.5], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S12 Ibu saksi CU malu (f1119-1195): L12 bagian 1 — "Semua
      // orang diam waktu kertas itu dirobek." — wajah ibu menunduk,
      // malu (recall Ep8: lembar ledger dirobek di depan warga).
      return speakerCloseShot({ speakerBase: IBU_SAKSI_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: -0.8, progress: u, t: f });
    case 13:
      // S13 Ibu saksi + anak (f1195-1255): L12 bagian 2 — ibu menoleh
      // ke anaknya, tangan menggenggam tangan anak. Keputusan moral
      // dibaca dari bahasa tubuh, bukan cuma dialog.
      return twoShotDialogue({ leftChar: IBU_SAKSI_POS, rightChar: ANAK_POS, fov: 44, heightOffset: 1.3, t: f });
    case 14:
      // S14 Ibu + anak genggam tangan (f1255-1302): L12 ekor — "Hari
      // ini ibu nggak mau diam lagi." — CU tangan ibu menggenggam tangan
      // anak, kepala ibu tetap di frame (ekor dialog membingkai
      // pembicara). Pintu yang dibuka dari dalam.
      return speakerCloseShot({ speakerBase: IBU_SAKSI_POS, dist: 1.85, fov: 38, headHeight: 1.0, sideOffset: 0.8, progress: u, t: f });
    case 15:
      // S15 Pak Haji lewat (f1302-1368): CELAH 2 mulai — Pak Haji
      // berjalan dari arah musala melewati kelompok, tasbih coklat di
      // tangan, mengangguk pelan ke arah Adi. BISU, tanpa line.
      // Narator L13: "Lihat tasbih di tangan Pak Haji." (arahan pandang)
      return driftCam(
        fullCam({ pos: [3.0, 1.6, -2.5], look: [5.5, 1.2, 0.8], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 MACRO tasbih Pak Haji (f1368-1436, 2,3 dtk): L14 bagian 1
      // — "Tasbih Pak Haji polos." — macro butiran kayu BERTEKSTUR,
      // manik ujung POLOS tanpa huruf — polosnya HARUS terbaca (bukan
      // buram), verifikasi crop 2x di pre-viz/stills.
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_HAJI_POS[0], TASBIH_HAJI_POS[1], TASBIH_HAJI_POS[2]], offset: [0.1, 0.35, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 MACRO tasbih Adi (f1436-1515, 2,6 dtk): L14 ekor ("Yang
      // ini ada hurufnya.") + L15 ("R. Hurufnya R.") — macro manik
      // ujung tasbih Adi: huruf R kecil terukir — R HARUS terbaca di
      // stills (preseden Ep6). PEMBALIKAN LEWAT VISUAL: S16 polos vs
      // S17 berhuruf R, bentuk manik SAMA persis.
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_ADI_POS[0], TASBIH_ADI_POS[1], TASBIH_ADI_POS[2]], offset: [0.1, 0.35, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 18:
      // S18 Adi CU bertanya (f1515-1632): L16 — "Kalau bukan Pak
      // Haji... huruf R ini punya siapa?" — Adi menatap tasbih di
      // tangannya, lalu ke arah Kang Udin. Pertanyaan terbuka karakter
      // (bukan deduksi narator).
      return speakerCloseShot({ speakerBase: ADI_TENGAH_POS, dist: 2.2, fov: 40, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 19:
      // S19 Kang Udin CU "R... Ratna." (f1632-1677): L17 [gasps] —
      // Kang Udin menatap tasbih, lalu menatap Adi: nama itu terucap
      // pelan, sebagai pikirannya sendiri (karakter BOLEH — tuning v5).
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: 1.0, progress: u, t: f });
    case 20:
      // S20 Kang Udin + Adi two-shot (f1677-1806): L18 — "Sidang
      // malam ini jam tujuh. Kita jalan ke balai, sama-sama." — Kang
      // Udin menoleh ke Adi, lalu ke arah balai (timur); Adi
      // mengangguk. Kontras vs S19: size lebih lebar (two-shot).
      return twoShotDialogue({ leftChar: KANG_UDIN_POS, rightChar: ADI_TENGAH_POS, fov: 44, heightOffset: 1.25, t: f });
    case 21:
      // S21 Adi MCU prediksi (f1806-1926): CELAH 3 — L19 narator VO
      // ("Sidang malam ini, jam tujuh. Siapa yang pulang dengan nama
      // bersih?") — Adi menatap ke arah balai, keranjang kerupuk di
      // tangan, wajah tenang (bukan lagi membeku seperti Ep1).
      return speakerCloseShot({ speakerBase: ADI_TENGAH_POS, dist: 2.6, fov: 42, headHeight: 1.25, progress: u, t: f });
    case 22:
      // S22 Trio mulai jalan, wide (f1926-1978, TANPA KATA): Adi di
      // tengah, Kang Udin di satu sisi, anak + ibu di sisi lain —
      // berjalan ke arah timur (balai). Freeze akhir dimulai.
      return parallaxRevealShot({
        subject: [ADI_TENGAH_POS[0] + 1.0, 1.0, ADI_TENGAH_POS[2]],
        startPos: [-2.0, 1.6, -3.0],
        endPos: [-1.2, 1.6, -3.0],
        progress: u,
        fov: 48,
        t: f,
      });
    case 23:
      // S23 Follow-track trio (f1978-2024, TANPA KATA): kamera mengikuti
      // trio dari belakang menghadap TIMUR — god rays siang dari ATAS
      // jatuh di jalan. Cross-axis: shot menghadap timur.
      return followTrackShot({
        actorPos: [ADI_TENGAH_POS[0] + 2.0 + 1.0 * u, 0, ADI_TENGAH_POS[2]],
        offset: [-2.6, 1.5, 1.2],
        lookOffset: [1.2, 1.1, -0.2],
        fov: 50,
        t: f,
      });
    case 24:
      // S24 WIDE balai di kejauhan (f2024-2070, TANPA KATA): wide dari
      // jalan — trio kecil di tengah jalan, balai warga di ujung timur
      // (x +16) terlihat kecil di kejauhan, cahaya siang dari atas.
      // Gambar penutup episode: jalan yang tadinya menutup pintu kini
      // terbuka ke arah balai. Crane naik pelan (fov 58->48).
      return craneSweepShot({
        focusPoint: [BALAI_JAUH_POS[0], 1.5, BALAI_JAUH_POS[2]],
        startPos: [2.0, 1.1, -3.0],
        endPos: [2.0, 2.2, -4.0],
        fovStart: 58,
        fovEnd: 48,
        progress: u,
        t: f,
      });
    default:
      return fullCam({ pos: [-2.0, 1.77, -2.5], look: [0, 1.2, 0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [-2.0, 1.77, -2.5], look: [0, 1.2, 0], fov: 40 });
}
