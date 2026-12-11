// Story timeline, 30 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Adi Dituduh Maling" — EPISODE 1 season C "Anak yang Difitnah"
// (adi-dituduh-maling, Fase 1, 2026-12-11). Episode pembuka serial
// misteri 10 episode: Adi, 12 thn, anak yatim penjual kerupuk, dituduh
// mencuri isi kotak amal musala. Slot tayang menunggu keputusan user.
//
// CERITA KANONIK v5 (jangan ubah — lihat src/series/anak-yang-difitnah/BIBLE.md):
// Bu Ratna bendahara pengajian, sebenarnya yang ambil untuk tutup utang
// arisan Rp500.000 — JUMLAH TIDAK DISEBUT di Ep1–Ep9, hanya Bu Ratna
// yang tahu, dia kepleset sebut di Ep10. Kotak saat itu tidak terkunci
// karena Bu Ratna baru hitung dan tinggal ambil air wudhu (ditanam
// L2). Tasbih coklat mirip punya Pak Haji, inisial R kecil di manik
// ujung, hanya terbaca dekat di bawah lampu (ditanam sebagai macro S23
// — inisial TIDAK terbaca di Ep1; R PERTAMA TERBACA di Ep6 di bawah
// lampu pos ronda, dan baru di Ep10 dibaca sebagai milik Bu Ratna +
// dipakai sebagai bukti sidang — koreksi kanon 2026-12-11 02:31 WIB).
// perbaiki lampu musala di tangga, lihat dari jendela atas, tidak
// lapor karena takut tidak dipercaya (ditanam visual S20–S21, belum
// bicara sebagai saksi). Saksi palsu bohong soal WAKTU (bilang Adi
// di dekat kotak jam 17:30, padahal Adi masih jualan di warung) —
// baju BIRU Adi difilmkan jelas sejak S1 hook (wide) +
// S5–S7 + S10–S11 + S23–S24 + S26 (bukan dialog, melainkan fakta
// visual untuk bantahan nanti — SATU-SATUNYA bukti baju biru di
// serial; v6 2026-12-11: bukti gambar warga DIHAPUS, tidak ada bukti
// gambar di dalam cerita, tidak ada pertanyaan recall warna baju).
//
// FIX v6 2026-12-11 (story fix agent MUS): (1) bukti gambar warga
// DIHAPUS dari semua komentar + MYSTERY.visibleRefutation — tidak ada
// bukti gambar di dalam cerita; (2) pertanyaan recall warna baju
// TIDAK ADA di episode ini (dan tidak boleh dipakai di Ep4/6/9/10); (3) staging visual
// baju BIRU Adi ditulis eksplisit di S1/S5–S7/S10/S23/S24/S26 —
// penonton melihat biru tanpa ada yang memberi tahu (tanpa dialog,
// tanpa teks, tanpa pertanyaan); (4) Rp500.000 tetap TIDAK disebut;
// (5) tasbih: Adi memungut + memasukkan ke saku diam-diam (S22–S26).
// TIDAK ADA line dialog/narasi yang berubah — voice.wav + words.json
// RIIL tetap berlaku apa adanya.
// Ayah angkat Adi terancam diusir kontrakan (nunggak 2 bulan, ditanam
// di Ep2 — TIDAK disebut di Ep1). Deadline: sidang warga Hari 3 jam
// 19:00. Hanya 1 sidang final (Ep10); Ep8 rapat darurat, BUKAN sidang.
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — Bu Ratna teriak "MALING! Tangkap anak itu!" (L1, S1).
// [NO_TEXT_0_3S] Fase 2 WAJIB menekan subtitle/overlay apa pun pada
// f0–90 (Subtitles.tsx: jangan render kata yang jatuh di f0–90);
// pelanggaran = FAIL gate teks. Tidak ada overlay "KAMPUNG RAMADHAN"
// di episode ini (pembuka serial baru, bukan arc Ramadan).
//
// TUNING v5 — 4 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Bu Ratna (id_female_ratna), awal, tebak/spot — L1 + S1 hook:
// "[shouts] MALING! Tangkap anak itu!" + jari menunjuk Adi yang
// membeku (penonton menebak siapa yang ditunjuk, sebelum nama disebut).
// (2) Pak RT, tengah, perintah + deadline — L9: "Sidang tiga hari
// lagi, jam tujuh malam. Adi, bawa bukti." (3) Narator (v3
// id_male_doc), akhir, hanya fakta + celah terbuka — L15: "Tiga hari
// lagi, Adi harus bawa sesuatu. Yang dia pegang sekarang cuma tasbih."
// (4) Adi (id_male_casual), akhir, pilihan moral — L16: "Kalau kalian
// jadi aku, kalian ngapain? Aku nggak nyuri." DILARANG narator membacakan
// deduksi penonton — narator di episode ini HANYA fakta + celah
// terbuka; tidak ada satu pun kalimat deduksi.
//
// MAKNA TERSIRAT (bukan dialog): kerupuk jatuh berserakan = harga
// diri Adi jatuh; tasbih dimasukkan ke saku = bukti yang dibawa
// diam-diam. Keduanya disampaikan LEWAT GAMBAR (S7 macro kerupuk,
// S26 tasbih ke saku), bukan lewat narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): tasbih coklat di lantai
// (S22–S23 macro, L13–L14) + kotak amal TERBUKA dan KOSONG (S3, L2);
// (2) TEORI PERTAMA diucapkan eksplisit (L5 Bu Ratna: "Siapa lagi
// kalau bukan kamu?") — teori ini yang akan dibatalkan bukti Ep10;
// (3) tebakan salah BELUM dibantah di episode ini — bantahan visual
// datang di Ep10 (R dibaca sebagai milik Bu Ratna + saksi anak kecil)
// dan saat saksi palsu bohong soal WAKTU di Ep4 (bilang Adi di dekat
// kotak jam 17:30, padahal Adi masih jualan di warung — flashback
// visual 1 detik Adi BIRU vs saksi palsu, tanpa narator/teks/pertanyaan);
// R sendiri pertama TERBACA di Ep6 di bawah lampu pos ronda.
// (4) CTA = 1 pertanyaan Adi (L16) yang menunjuk bukti yang
// sudah ada (tasbih), tanpa fakta baru.
//
// TIMING — RETIME words.json RIIL (rekonstruksi Whisper 2026-12-11 02:31 WIB):
// 16 line, 155 kata script, 30 shot, 17 beat (16 line + 1 beat visual
// sunyi: freeze akhir S29–S30). TOTAL 2161f = 72,03 dtk @ 30fps (retime words.json RIIL 2026-12-11).
// Mean shot 2,40 dtk (di bawah band channel 2,5–3,0 — FLAG koordinator: retime riil, jangan padding diam-diam). Laju RIIL: narator
// id_male_doc ~2,8 kata/dtk (61 kata / 21,9 dtk), dialog v3 ~2,2
// kata/dtk (94 kata / 40,1 dtk), jeda sunyi akhir 5,2 dtk (freeze
// + wide penutup). WPS episode RIIL 2,15 (155 kata / 72,03 dtk) — lihat [ACTING_WPS] di bawah.
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). Dunia BARU total (aturan user 2026-12-05: tiap episode
// dunia baru): musala di lot KANAN (timur, x +5,2 — kebalikan penutup
// Rajab yang musalanya KIRI x -5,2), serambi menghadap halaman barat.
// Fase 2 me-roll SitePlan BARU (typology + seed baru) dan MEMVERIFIKASI
// ULANG semua posisi; angka di sini BUKAN hasil ukur dunia baru.
// breakdown.ts Fase 2 WAJIB memakai nilai story.ts (jangan redeclare;
// divergensi world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` = stagings — `musala_siang` (SATU site:
// musala + serambi + halaman depan siang, S1–S30). TIDAK ADA cutaway
// di episode ini (tanpa dalil — beat agama/amar ma'ruf mendarat di
// resolusi musim; episode pembuka ini murni hook misteri). Dissolves
// follow Rule B: 12f on a scene/subject change, 8f where the subject
// stays. No `cut` in Fase 1 (Fase 2 may convert where legal: same
// subject + size/angle change + camera movement).
// Time: pagi → siang, SATU mood siang terang — DITANDAI cahaya, bukan
// timeJump. Per-shot `light`: "day" semua shot.
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// siang TAMBAH light ray (god rays/volumetric) dari ATAS lewat
// jendela musala — god rays WAJIB dari atas/langit, TIDAK PERNAH dari
// tanah (gate qa_light_above_only). God rays WAJIB terlihat JUGA di
// close-up (residual ep 5: S15 close-up cuma glow) — verifikasi di
// pre-viz/stills. Malam sodium_vapor_night TIDAK dipakai episode ini.
// Cross-axis: S20 kamera di barat aula menghadap TIMUR murni ke tangga
// (5 sampel east-west) — [NO_CROSS_AXIS] satisfied; kamera lain
// menghadap utara.
// Shot 1 (wide serambi + Bu Ratna menunjuk + Adi membeku) BEDA dari
// S1 episode mana pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 4/5/penutup (tren 0,63→0,69→0,82→
// 0,78→0,77, ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 5 family: macro (S7
// kerupuk, S23 tasbih, S24 tangan memungut), speaker MCU/CU (S2,
// S5–S6, S8–S10, S12–S13, S15, S17–S18, S22, S25–S28), two-shot
// (S3 Bu Ratna + kotak, S14 Bu Ratna + kotak, S16 Pak RT + Adi),
// wide establish (S1 serambi, S4 kerumunan, S19 Pak RT + pengajian,
// S20 tangga, S30 halaman), parallax reveal / freeze (S29–S30 CTA).
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah). Aturan umum baru: shake maksimal 2
// detik dan HANYA di punch line — tapi episode ini NOL.
// dutch reaction TIDAK dipakai (tidak ada gasp dutch; tuduhan dibaca
// lewat wajah membeku Adi, bukan tilt).
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama kerupuk
// (tekstur renyah BERTEKSTUR, bukan bidang krem flat), tasbih coklat
// (butiran kayu BERTEKSTUR + simpul tali), kotak amal kayu (serat +
// cat), keranjang kerupuk (anyaman), tangga + lampu musala. Walk:
// Adi TIDAK jalan di episode ini (membeku di tempat) — tidak ada
// stride/gait yang perlu di-cap; Pak RT masuk satu langkah pendek
// (S12) dengan strideX normal.
// SUARA: Narator id_male_doc (v3), Bu Ratna id_female_ratna (v3,
// voice_id ByhtTqAIWVBpr3VOqHjx, "Ratna – Striking and Assured",
// female middle-aged, eleven_v3, stability 0.5 — audisi selesai
// 2026-12-11 02:05 WIB, terdaftar di config/channels.json +
// scripts/tts_engine.py, qa_channels PASS), Pak RT id_bapak_tegas (v3,
// cast lock config/voice_direction.json — kontinuitas Rajab),
// Adi id_male_casual (v3). Tags audio 8 line: L1 [shouts], L2 [angry],
// L4 [nervous], L5 [angry], L7 [exhales], L8 [angry], L10 [sarcastic],
// L13 [whispers] (pemetaan: [trembling]->[nervous], [calm]->[exhales],
// [scoffs]->[sarcastic], [softly]->[whispers]; [angry] L2/L5/L8
// pasca-gate [ACTING_NO_VOCALIZATION] — kata tidak berubah).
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
    "Adi yang ngambil — kerupuknya berserakan, kotak kosong (L5 Bu Ratna, S8–S9: 'Siapa lagi kalau bukan kamu?').",
  clue1:
    "Tasbih coklat jatuh di lantai, di samping kerupuk yang berserakan (S22–S23 macro + L13–L14) + kotak amal TERBUKA dan KOSONG (S3 + L2: 'Saya baru hitung tadi, terus saya tinggal wudhu sebentar!' — kotak tidak terkunci karena Bu Ratna baru hitung).",
  clue2Reframe:
    "BELUM di episode ini — Clue 2 (reframe): R pertama kali TERBACA di Ep6 di bawah lampu pos ronda (Adi hanya tahu hurufnya R); maknanya sebagai milik Bu Ratna + bukti sidang baru dibaca di Ep10 bersama saksi anak kecil. Tasbih di Ep1 difilmkan sebagai benda jatuh yang dipungut Adi, BUKAN sebagai bukti yang sudah dibaca.",
  wrongGuess: "Adi yang ngambil isi kotak amal (L5, S8–S9).",
  visibleRefutation:
    "DITUNDA ke Ep10 (R dibaca sebagai milik Bu Ratna + saksi anak kecil lihat Bu Ratna dari jendela musala) dan ke Ep4 (saksi palsu bohong soal WAKTU — 'Adi di dekat kotak jam 17:30' padahal Adi masih jualan di warung; flashback visual 1 detik Adi BIRU vs saksi palsu, tanpa narator/teks/pertanyaan). R sendiri pertama TERBACA di Ep6 di bawah lampu pos ronda. Di Ep1 TIDAK ADA bantahan — penonton hanya diberi tasbih + kotak terbuka + baju biru sebagai bahan.",
  ctaQuestion:
    "Kalau kalian jadi aku, kalian ngapain? Aku nggak nyuri. (L16 Adi, S27–S28 — 1 pertanyaan, menunjuk bukti yang sudah ada: tasbih.)",
  evidence: ["tasbih_coklat", "kotak_amal_terbuka_kosong", "kerupuk_berserakan", "baju_biru_adi"],
};

// [ACTING_GAP] WAIVER — per-episode (mekanisme qa_voice_acting.py:
// export const ACTING_GAP_WAIVER = { reason: "..." } di story.ts).
// Jeda sunyi terpanjang 0,96 dtk antar-line L13->L14 (jeda baca sebelum
// narator membacakan clue tasbih) + 0,87 dtk di dalam L16 sebelum
// "Aku nggak nyuri" (beat dramatis: pertanyaan moral menggantung
// sebelum penyangkalan). Keduanya jeda SENGAJA yang diukur dari
// words.json RIIL (rekonstruksi Whisper + koreksi silence), bukan dead
// air — v3 mengucapkannya sebagai jeda, bukan kata hilang. Preseden
// penutup: jeda visual 2,80 dtk.
export const ACTING_GAP_WAIVER = {
  reason: "Ep1 season C 2026-12-11, retime words.json RIIL. Jeda sunyi 0,96 dtk L13->L14 (jeda baca clue tasbih) + 0,87 dtk di L16 sebelum 'Aku nggak nyuri' (beat dramatis sebelum penyangkalan) — keduanya jeda SENGAJA, bukan dead air. Preseden penutup 2,80 dtk.",
};

// [BREAKDOWN_WAIVER] — per-episode (mekanisme qa_breakdown.mjs, pola yang
// sama dengan waiver ACTING_WPS / CHANNEL_RUNTIME: deklarasi bernama
// BREAKDOWN_WAIVER di story.ts ini, dibaca gate lewat regex).
// Audit lingkaran-XZ 2D tidak bisa menyatakan: (1) prop interior DI DALAM
// musala berongga — support inside sudah dideklarasikan di breakdown.ts;
// (2) koridor jalan tak berujung-z — jalan SitePlan hanya z 3..49, semua
// prop musala di z -20..-4 (7+ m di utara ujung jalan); (3) tumpukan
// kerupuk/keranjang/tasbih yang SENGAJA tumpang-tindih di lantai serambi
// (keranjang terbalik di tengah kerupuk berserakan); (4) lampu gantung DI
// ATAS tangga (jarak vertikal 0,8 m — tangga 1,8 m, lampu y 2,6 — bukan
// menempel); (5) beat 4 = 1 kamera beat untuk 2 shot (S6 Adi bicara + S7
// macro kerupuk) — kamera beat S6 tidak bisa sekaligus membidik macro
// lantai. Preseden penutup: CLEARANCE musala-tasbih + ROAD_RIGHT_OF_WAY
// pintu di-waive dengan alasan. Kelas + props saja yang di-waive; audit
// tetap mengukur + melaporkan semua pelanggaran.
export const BREAKDOWN_WAIVER = {
  reason: "Ep1 season C 2026-12-11, breakdown integrasi MUS. Audit XZ 2D tidak bisa menyatakan prop interior DI DALAM musala berongga, koridor jalan tanpa ujung-z (jalan SitePlan hanya z 3..49; prop musala z -20..-4), tumpukan kerupuk/keranjang/tasbih yang sengaja tumpang-tindih, lampu DI ATAS tangga (0,8 m), dan beat 4 dua-shot satu-kamera-beat. Preseden penutup.",
  classes: ["CLEARANCE", "HAZARD_ZONE", "ROAD_RIGHT_OF_WAY", "SILHOUETTE", "SCRIPT_VISUAL_MATCH"],
  props: ["musala", "serambi", "kotak_amal", "tasbih_coklat", "kerupuk_berserakan", "keranjang_kerupuk", "tangga_kayu", "lampu_musala", "sajadah", "rehal_mushaf", "mihrab", "jendela_atas", "rak_sandal", "sandal_adi_biru", "papan_pengumuman", "bale_bambu_depan", "tanaman_toga_pagar", "pagar_bambu", "obor_gapura", "pot_toga_1", "pot_toga_2", "pot_toga_3", "pot_toga_4"],
};

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs): Ep1, Hari 1 pagi,
// sidang final BUKAN di episode ini (Ep10), kotak amal TIDAK terkunci,
// inisial R pertama terbaca Ep6 (koreksi kanon 2026-12-11 02:31 WIB).
export const STORY_CHAIN = {
  season: "C",
  episode: 1,
  day: 1,
  hour: 9,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};
// ke koordinator bersama cerita ini; preseden ep 2–5 + remake +
// penutup: waiver 2,10 / 2,28 / 2,26 / 2,13 / 1,63 / 1,73):
// WPS RIIL 2,15 < 2,3 (155 kata / 72,03 dtk — retime words.json RIIL;
// voice-only 2,33 lolos gate, gap episode dari freeze akhir 5,2 dtk).
// Penyebabnya BUKAN narator lambat — narator id_male_doc ~2,8 kata/dtk
// dan dialog v3 ~2,2 kata/dtk (ukur words.json RIIL) — melainkan
// dialog emosional yang lambat (tuduhan + pembelaan gemetar + sidang
// yang diucapkan pelan dan tegas) + 5,2 dtk keheningan visual SENGAJA
// di akhir (freeze Adi + wide musala, supaya pertanyaan L16 menggantung
// dan penonton sempat menebak). Menambah kata narasi filler supaya WPS
// naik = telling-over-showing yang user kondem; memotong freeze akhir
// = membatalkan ruang tebak penonton (tuning v5). Rekomendasi: TERIMA
// waiver ini. Gate (scripts/qa_voice_acting.py) melaporkan WAIVED
// dengan alasan ini, bukan PASS diam-diam; wps_min 2,3 di
// config/voice_direction.json TIDAK diubah. Angka WPS FINAL diukur
// dari words.json RIIL Fase 2 (rekonstruksi Whisper atas voice.wav).
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 Ep1 season C 2026-12-11, retime words.json RIIL 02:31 WIB. WPS episode RIIL 2,15 vs gate 2,3 — gap 0,15 (155 kata / 72,03 dtk; voice-only 2,33 lolos gate). Bukan narator lambat (id_male_doc ~2,8 kata/dtk, dialog v3 ~2,3 kata/dtk, ukur words.json RIIL): dialog emosional lambat (tuduhan Bu Ratna, pembelaan gemetar Adi, pengumuman sidang Pak RT yang pelan-tegas) + 5,2 dtk freeze akhir SENGAJA (ruang tebak penonton, tuning v5). Menambah kata filler = telling-over-showing; memangkas freeze = membatalkan celah kontribusi. Preseden ep 2 (2,10), ep 3 (2,28), ep 4 (2,26), ep 5 (2,13), remake (1,63), penutup (1,73).",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep1 season C: hook detik 0–3 hanya teriakan Bu Ratna + gambar (Bu Ratna menunjuk, Adi membeku, kerupuk jatuh). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const MUSALA_POS: [number, number, number] = [5.2, 0, -17.5];
export const SERAMBI_POS: [number, number, number] = [4.0, 0, -13.0];
// FIX S23/S7 (MUS 2026-12-11): permukaan atas lantai serambi y=0.12
// (world.ts floorSerambi box 0.12 tebal, pusat y=0.06). Tasbih +
// kerupuk scatter SEBELUMNYA ditaruh di y 0.02/0.05 — ~8 cm DI BAWAH
// lantai, terkubur total (frame S23 f1617 = lantai kosong). Semua
// prop lantai serambi WAJIB pakai konstanta ini, jangan literal.
export const SERAMBI_FLOOR_TOP = 0.12;
export const BU_RATNA_POS: [number, number, number] = [3.6, 0, -13.5];
export const ADI_POS: [number, number, number] = [2.2, 0, -12.5];
export const KERUPUK_POS: [number, number, number] = [2.2, SERAMBI_FLOOR_TOP, -12.2];
export const KOTAK_AMAL_POS: [number, number, number] = [4.8, 0.9, -15.5];
export const PAK_RT_POS: [number, number, number] = [3.0, 0, -11.5];
export const KANG_UDIN_POS: [number, number, number] = [5.8, 0.9, -16.0]; // Di anak tangga (y 0,9), perbaiki lampu
export const LAMPU_POS: [number, number, number] = [5.8, 2.6, -16.0];
export const TASBIH_POS: [number, number, number] = [2.6, SERAMBI_FLOOR_TOP + 0.008, -12.8]; // y 0.128 = pusat manik (lantai 0.12 + radius manik ~0.008); world.ts pakai nilai ini langsung sebagai origin grup
export const PENGAJIAN_POS: [number, number, number] = [2.8, 0, -12.0];
export const JENDELA_POS: [number, number, number] = [5.2, 2.2, -14.0];
export const HALAMAN_POS: [number, number, number] = [2.5, 0, -8.0];

export const TOTAL = 2161; // 72,03 dtk @ 30fps (RETIME words.json RIIL Fase 2 — voice 66,82 dtk + freeze akhir 5,2 dtk; 155 kata script, mean shot 2,40 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (17 beats = 16 voice lines + 1 silent
// visual beat: 17 = freeze akhir S29–S30; 30 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 5, 9: 5, 10: 6,
  11: 6, 12: 7, 13: 8, 14: 8, 15: 9, 16: 9, 17: 10, 18: 11, 19: 11, 20: 12,
  21: 12, 22: 13, 23: 14, 24: 14, 25: 15, 26: 15, 27: 16, 28: 16, 29: 17, 30: 17,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 56, light: "day", scene: "musala_siang", subject: "bu_ratna" },
  { id: 2, a: 56, b: 121, light: "day", scene: "musala_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 121, b: 224, light: "day", scene: "musala_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 224, b: 303, light: "day", scene: "musala_siang", subject: "pengajian", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 303, b: 372, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 372, b: 431, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 431, b: 480, light: "day", scene: "musala_siang", subject: "kerupuk", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 480, b: 554, light: "day", scene: "musala_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 554, b: 634, light: "day", scene: "musala_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 634, b: 693, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 693, b: 782, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 782, b: 862, light: "day", scene: "musala_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 862, b: 934, light: "day", scene: "musala_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 934, b: 1015, light: "day", scene: "musala_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1015, b: 1075, light: "day", scene: "musala_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1075, b: 1140, light: "day", scene: "musala_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 17, a: 1140, b: 1232, light: "day", scene: "musala_siang", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1232, b: 1295, light: "day", scene: "musala_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1295, b: 1368, light: "day", scene: "musala_siang", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 20, a: 1368, b: 1419, light: "day", scene: "musala_siang", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1419, b: 1481, light: "day", scene: "musala_siang", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1481, b: 1576, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1576, b: 1659, light: "day", scene: "musala_siang", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 24, a: 1659, b: 1742, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1742, b: 1806, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 1806, b: 1871, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 27, a: 1871, b: 1944, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 28, a: 1944, b: 2005, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 29, a: 2005, b: 2086, light: "day", scene: "musala_siang", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 30, a: 2086, b: 2161, light: "day", scene: "musala_siang", subject: "musala", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Aturan umum baru: shake maksimal 2 detik dan HANYA di
// punch line — tapi episode ini NOL (tuduhan dibaca lewat wajah
// membeku Adi dan kerupuk yang jatuh, bukan lewat guncangan kamera).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S1 wide serambi
  { f: 56, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S2 Bu Ratna MCU
  { f: 121, cInf: 9.0, focus: () => [KOTAK_AMAL_POS[0], 0.9, KOTAK_AMAL_POS[2]] }, // S3 Bu Ratna + kotak
  { f: 224, cInf: 10.0, focus: () => [PENGAJIAN_POS[0], 1.3, PENGAJIAN_POS[2]] }, // S4 kerumunan wide
  { f: 303, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S5 Adi CU membeku
  { f: 372, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S6 Adi MCU
  { f: 431, cInf: 7.0, focus: () => [KERUPUK_POS[0], KERUPUK_POS[1], KERUPUK_POS[2]] }, // S7 macro kerupuk
  { f: 480, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S8 Bu Ratna MCU
  { f: 554, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S9 Bu Ratna CU tighter
  { f: 634, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S10 Adi CU baju BIRU
  { f: 693, cInf: 9.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S11 Adi MS + keranjang
  { f: 782, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S12 Pak RT masuk
  { f: 862, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S13 Bu Ratna MCU
  { f: 934, cInf: 9.0, focus: () => [KOTAK_AMAL_POS[0], 0.9, KOTAK_AMAL_POS[2]] }, // S14 Bu Ratna + kotak
  { f: 1015, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S15 Pak RT MCU sidang
  { f: 1075, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S16 Pak RT + Adi two-shot
  { f: 1140, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S17 Bu Ratna scoffs
  { f: 1232, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S18 Pak RT MCU
  { f: 1295, cInf: 10.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S19 Pak RT wider + pengajian
  { f: 1368, cInf: 10.0, focus: () => [KANG_UDIN_POS[0], 1.8, KANG_UDIN_POS[2]] }, // S20 Kang Udin tangga wide
  { f: 1419, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 2.2, KANG_UDIN_POS[2]] }, // S21 Kang Udin CU tangga
  { f: 1481, cInf: 9.0, focus: () => [ADI_POS[0], 0.9, ADI_POS[2]] }, // S22 Adi jongkok + tasbih
  { f: 1576, cInf: 7.0, focus: () => [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]] }, // S23 macro tasbih
  { f: 1659, cInf: 7.0, focus: () => [ADI_POS[0], 0.6, ADI_POS[2]] }, // S24 tangan memungut tasbih
  { f: 1742, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S25 Adi CU tasbih di tangan
  { f: 1806, cInf: 7.0, focus: () => [ADI_POS[0], 0.9, ADI_POS[2]] }, // S26 tasbih masuk saku
  { f: 1871, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S27 Adi menatap kamera
  { f: 1944, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S28 Adi tighter
  { f: 2005, cInf: 9.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S29 freeze Adi
  { f: 2086, cInf: 10.0, focus: () => [4.0, 1.5, -14.0] }, // S30 wide halaman musala — KOREKSI DoF 2026-12-11 (MUS, [FOCUS_TARGET_MISMATCH]): fokus lama MUSALA_POS [5,2, 1,5, -17,5] berjarak 3,70 m dari look point kamera [4,0, 1,5, -14,0] (pintu serambi); fokus kini = look point kamera
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-56, 2,0 dtk): wide serambi dari halaman — Bu Ratna
      // menunjuk Adi, Adi membeku di tengah lantai, kerupuk mulai
      // jatuh, pengajian menoleh. L1: "[shouts] MALING! Tangkap anak
      // itu!" — NOL tulisan di layar f0-90 ([NO_TEXT_0_3S]).
      // BAJU BIRU v6: kemeja BIRU Adi terbaca jelas di wide ini sejak
      // detik 0 — SATU-SATUNYA bukti baju biru di serial (tanpa dialog,
      // tanpa teks, tanpa pertanyaan).
      return driftCam(
        fullCam({ pos: [1.5, 1.6, -8.5], look: [3.6, 1.3, -13.5], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Bu Ratna MCU (f56-121): L2 mulai — "Kotak amal musala
      // kosong!" — wajah marah, jari menunjuk ke arah kotak.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, progress: u, t: f });
    case 3:
      // S3 Bu Ratna + kotak amal (f121-224): L2 berlanjut — "Saya baru
      // hitung tadi, terus saya tinggal wudhu sebentar!" — kotak amal
      // kayu TERBUKA dan KOSONG terlihat di foreground bawah frame,
      // Bu Ratna di belakangnya. Tanam: kotak tidak terkunci karena
      // Bu Ratna baru hitung.
      return driftCam(
        fullCam({ pos: [3.0, 1.5, -10.8], look: [4.2, 1.2, -14.5], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 Kerumunan pengajian wide (f224-303): L3 narator VO — "Pagi
      // ini, pengajian bubar jadi kerumunan." — ibu-ibu pengajian
      // berdiri, menoleh ke arah Adi; god rays dari jendela atas.
      // KOREKSI KONTRAS 2026-12-11 (MUS, [SHOT_TOO_SIMILAR] 3->4):
      // kamera dipindah ke sisi TIMUR (x 5,2) menghadap barat-daya —
      // sudut vs S3 naik 12° -> ~50°, cut terasa. S4->S5 tetap lolos
      // (size x2,08 + angle ~35°).
      return driftCam(
        fullCam({ pos: [5.2, 1.6, -9.0], look: [2.8, 1.3, -12.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 5:
      // S5 Adi CU membeku (f303-372): L3 berlanjut — "Semua mata ke
      // satu anak — Adi." — Adi membeku, mata membesar, keranjang
      // kerupuk miring di tangan. BAJU BIRU v6: kemeja BIRU Adi
      // mengisi dada/bahu frame CU ini — biru terbaca jelas tanpa
      // ada yang menyebut warna.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.4, fov: 42, headHeight: 1.25, progress: u, t: f });
    case 6:
      // S6 Adi MCU (f372-431): L4 mulai — "[nervous] Saya cuma
      // jualan kerupuk, Bu." — suara gemetar, keranjang makin miring.
      // KOREKSI KONTRAS 2026-12-11 (MUS, [SHOT_TOO_SIMILAR] 5->6):
      // dist 2,6 -> 3,4 (MCU lebih lebar) — size vs S5 naik x1,31 ->
      // ~x1,6, cut terasa. S6->S7 tetap lolos via aim (macro S7).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 3.4, fov: 42, headHeight: 1.25, sideOffset: -0.8, progress: u, t: f });
    case 7:
      // S7 MACRO kerupuk berserakan (f431-480, 1,7 dtk): L4 ekor VO —
      // "Saya nggak nyuri." — macro kerupuk jatuh berserakan di lantai
      // musala (tekstur renyah terbaca, bukan bidang flat). Makna
      // tersirat: harga diri Adi jatuh bersama kerupuknya.
      // BAJU BIRU v6: tepi atas frame — ujung kemeja BIRU Adi (bahu/
      // lengan) masuk frame macro ini, biru tetap terbaca selagi
      // kamera di lantai.
      return driftCam(
        fullCam(macroInsertShot({ target: [KERUPUK_POS[0], KERUPUK_POS[1], KERUPUK_POS[2]], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 Bu Ratna MCU (f480-554): L5 mulai — "Kerupukmu berserakan
      // di mana-mana, tapi kotak amal kosong!" — tuduhan makin tajam.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.8, fov: 40, headHeight: 1.45, sideOffset: 1.2, progress: u, t: f });
    case 9:
      // S9 Bu Ratna CU tighter (f554-634): L5 berlanjut — "Siapa lagi
      // kalau bukan kamu?" — tighter CU, sisi berlawanan dari S8.
      // TEORI PERTAMA diucapkan eksplisit (yang akan dibatalkan Ep10).
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: -1.0, progress: u, t: f });
    case 10:
      // S10 Adi CU — BAJU BIRU (f634-693): L6 narator VO — "Adi, dua
      // belas tahun, anak yatim." — CU Adi, kemeja BIRU jelas terbaca
      // (fakta visual untuk bantahan nanti: saksi palsu bilang "baju
      // merah"). Adi TIDAK bicara di shot ini. v6: ini SATU-SATUNYA
      // bukti baju biru di serial — tanpa bukti gambar, tanpa pertanyaan.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 11:
      // S11 Adi MS + keranjang (f693-782): L6 berlanjut — "Tiap pagi
      // jualan kerupuk keliling kampung." — MS Adi + keranjang kerupuk
      // anyaman (bertekstur) di tangan, baju BIRU masih terbaca.
      return driftCam(
        fullCam({ pos: [1.2, 1.5, -9.8], look: [2.2, 1.0, -12.5], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S12 Pak RT masuk MCU (f782-862): L7 — "[exhales] Tenang semua.
      // Ini musala, bukan pasar." — Pak RT masuk dari halaman, berdiri
      // di antara Bu Ratna dan Adi. (Pak RT pindah dari halaman ke
      // tengah OFF-SCREEN selama dissolve S11→S12.)
      // KOREKSI KONTRAS 2026-12-11 (MUS, [SHOT_TOO_SIMILAR] 11->12):
      // sideOffset +0,9 (sisi berlawanan dari S13 -0,8) — sudut vs S11
      // naik 26° -> ~40°, cut terasa; S12->S13 tetap lolos via aim.
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 2.6, fov: 42, sideOffset: 0.9, progress: u, t: f });
    case 13:
      // S13 Bu Ratna MCU (f862-934): L8 mulai — "Pak RT, saya
      // bendahara pengajian." — nada menuntut pengakuan otoritas.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: -0.8, progress: u, t: f });
    case 14:
      // S14 Bu Ratna + kotak (f934-1015): L8 berlanjut — "Saya yang
      // pegang kotak ini tiap hari!" — kotak amal di foreground,
      // Bu Ratna menunjuk kotak (bukan Adi) — dia pemilik kotak.
      return driftCam(
        fullCam({ pos: [3.0, 1.5, -10.8], look: [4.2, 1.2, -14.5], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15:
      // S15 Pak RT MCU sidang (f1015-1075): L9 mulai (CELAH 3) —
      // "Sidang tiga hari lagi, jam tujuh malam." — tegas, pelan,
      // menatap kerumunan (bukan Adi).
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 2.6, fov: 42, sideOffset: 1.2, progress: u, t: f });
    case 16:
      // S16 Pak RT + Adi two-shot (f1075-1140): L9 berlanjut (CELAH
      // 3) — "Adi, bawa bukti." — Pak RT menoleh ke Adi; Adi
      // mengangguk pelan. Perintah + deadline dalam satu frame.
      return twoShotDialogue({ leftChar: PAK_RT_POS, rightChar: ADI_POS, fov: 44, heightOffset: 1.25, t: f });
    case 17:
      // S17 Bu Ratna scoffs CU (f1140-1232): L10 — "[sarcastic] Bukti?
      // Anak ini buktinya cuma kerupuk!" — sinis, tangan berkacak
      // pinggang. Ironi: bukti yang sebenarnya (tasbih) belum terlihat.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: -1.0, progress: u, t: f });
    case 18:
      // S18 Pak RT MCU (f1232-1295): L11 mulai — "Semua yang lihat,
      // datang." — Pak RT menenangkan kerumunan, tangan terbuka.
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 3.0, fov: 46, progress: u, t: f });
    case 19:
      // S19 Pak RT wider + pengajian (f1295-1368): L11 berlanjut —
      // "Yang tidak lihat, jangan tambah-tambah cerita." — wider:
      // Pak RT + ibu-ibu pengajian dalam satu frame, kerumunan mulai
      // tenang.
      return driftCam(
        fullCam({ pos: [1.0, 1.6, -8.8], look: [3.0, 1.3, -12.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 20:
      // S20 Kang Udin tangga wide (f1368-1419): L12 narator VO — "Di
      // atas tangga, Kang Udin memperbaiki lampu musala." — kamera di
      // barat aula menghadap TIMUR murni ke tangga (cross-axis:
      // satu-satunya shot yang menghadap timur, [NO_CROSS_AXIS] —
      // kamera-kamera lain menghadap utara). Kang Udin di anak tangga
      // sisi timur, obeng di tangan, lampu musala di atasnya. TANAM
      // VISUAL: dia ada di sana, melihat dari jendela atas — belum
      // bicara sebagai saksi.
      return driftCam(
        fullCam({ pos: [2.2, 1.6, -16.0], look: [5.8, 1.8, -16.0], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 Kang Udin CU tangga (f1419-1481): L12 berlanjut — "Dia
      // tidak bicara." — CU Kang Udin menunduk memperbaiki lampu,
      // wajah setengah menghindar dari kerumunan. Tanam: dia takut
      // tidak dipercaya — dibaca dari bahasa tubuh, bukan dialog.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.4, fov: 42, headHeight: 1.45, progress: u, t: f });
    case 22:
      // S22 Adi jongkok (f1481-1576): L13 — "[whispers] Ini... tasbih
      // siapa?" — Adi jongkok, menunjuk tasbih coklat di lantai.
      // Ekor dialog WAJIB membingkai pembicara: headHeight 0,95
      // (jongkok), bukan 1,25 (berdiri).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 0.95, progress: u, t: f });
    case 23:
      // S23 MACRO tasbih coklat (f1576-1659, 2,6 dtk): L14 narator VO
      // — "Tasbih coklat, jatuh di lantai, di samping kerupuk yang
      // berserakan." — macro butiran kayu BERTEKSTUR + simpul tali.
      // Inisial R di manik ujung TIDAK terbaca di jarak ini (pertama
      // terbaca di Ep6, dekat di bawah lampu pos ronda) — jangan paksa
      // terbaca di sini. BAJU BIRU v6: tepi frame — lengan kemeja
      // BIRU Adi yang menunjuk tasbih masuk macro ini.
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]], offset: [0.1, 0.35, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 24:
      // S24 Tangan memungut tasbih (f1659-1742): L14 berlanjut —
      // "Adi memungutnya pelan-pelan." — CU tangan Adi mengambil
      // tasbih dari lantai (tangan + tasbih di tepi bawah frame,
      // kepala Adi tetap di frame — ekor dialog membingkai pembicara).
      // BAJU BIRU v6: lengan kemeja BIRU terlihat jelas saat tangan
      // memungut — biru terbaca di CU tangan ini.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 1.85, fov: 38, headHeight: 0.95, sideOffset: -1.0, progress: u, t: f });
    case 25:
      // S25 Adi CU tasbih di tangan (f1742-1806): L15 narator VO
      // (CELAH 1) mulai — "Tiga hari lagi, Adi harus bawa sesuatu."
      // — Adi berdiri lagi, tasbih di genggaman, menatapnya.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.6, fov: 42, headHeight: 1.25, progress: u, t: f });
    case 26:
      // S26 Tasbih masuk saku (f1806-1871): L15 berlanjut (CELAH 1)
      // — "Yang dia pegang sekarang cuma tasbih." — CU tangan Adi
      // memasukkan tasbih ke saku kemeja BIRU. Makna tersirat: bukti
      // yang dibawa diam-diam.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: -1.4, progress: u, t: f });
    case 27:
      // S27 Adi menatap kamera MCU (f1871-1944): L16 (CELAH 2) mulai
      // — "Kalau kalian jadi aku, kalian ngapain?" — Adi menatap
      // langsung ke kamera (breaking fourth wall, menantang penonton
      // memilih sikap moral).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 28:
      // S28 Adi tighter (f1944-2005): L16 berlanjut (CELAH 2) — "Aku
      // nggak nyuri." — tighter CU, sisi berlawanan, mata berkaca
      // (bukan menangis — menahan). Kalimat terakhir berdialog.
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 29:
      // S29 FREEZE Adi (f2005-2086, 2,7 dtk, TANPA KATA): freeze Adi
      // di tengah lantai musala, kerupuk berserakan di sekelilingnya,
      // god rays dari jendela atas jatuh di lantai. Pertanyaan L16
      // menggantung — ruang tebak penonton (tuning v5).
      return parallaxRevealShot({
        subject: [ADI_POS[0], 1.0, ADI_POS[2]],
        startPos: [0.1, 1.5, -9.8],
        endPos: [0.9, 1.5, -9.8],
        progress: u,
        fov: 46,
        t: f,
      });
    case 30:
      // S30 WIDE halaman musala (f2086-2161, 2,5 dtk, TANPA KATA):
      // wide dari halaman — musala utuh di siang terang, pintu
      // serambi terbuka, cahaya siang masuk. Gambar penutup episode:
      // tempat kejadian perkara, tenang setelah tuduhan.
      // Crane naik pelan (fov 58->48) — keluarga kamera ke-4
      // [V3_CRAFT_HARD_GATE:CAMERA_ENTROPY] (foreground_frame, macro,
      // speaker_mcu + crane).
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
