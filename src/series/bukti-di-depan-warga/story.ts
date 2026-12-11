// Story timeline, 28 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Bukti di Depan Warga" — EPISODE 10 / FINALE season C
// "Anak yang Difitnah" (bukti-di-depan-warga, Fase 1, 2026-12-11).
// Sidang final Hari 3 jam 19:00 di balai warga, malam.
//
// CERITA KANONIK v5 (jangan ubah — lihat src/series/anak-yang-difitnah/BIBLE.md):
// Bu Ratna bendahara pengajian, sebenarnya yang ambil untuk tutup utang
// arisan Rp500.000 — JUMLAH HANYA DISEBUT di episode ini, diucapkan Bu
// Ratna sendiri saat kepleset (L9). Tasbih coklat mirip punya Pak Haji,
// inisial R kecil di manik ujung, hanya terbaca dekat di bawah lampu
// (pertama TERBACA di Ep6 di bawah lampu pos ronda, artinya dibalik di
// Ep9, DIBACA sebagai milik Bu Ratna + dipakai sebagai bukti di sini).
// Kang Udin perbaiki lampu musala di tangga, lihat dari jendela atas,
// tidak lapor karena takut tidak dipercaya (bersaksi di sini, L12).
// Saksi anak kecil lihat Bu Ratna dari jendela musala (Ep9 bicara,
// di sini hadir didampingi ibunya — anak TANPA line, ibunya yang
// menyampaikan kata-katanya, L13). Ayah angkat Adi nunggak kontrakan
// 2 bulan, terancam diusir (ditanam Ep2 — taruhannya selamat di sini,
// S24). Deadline: sidang warga Hari 3 jam 19:00 — episode ini ADALAH
// sidang final itu, satu-satunya sidang putusan di serial ini. Ep8
// rapat darurat, BUKAN sidang. Kotak loteng musala TIDAK dipakai di
// sini (misteri season lain — jangan sebut).
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — balai penuh malam hari, Adi berdiri di depan sidang
// (L1, S1). [NO_TEXT_0_3S] Fase 2 WAJIB menekan subtitle/overlay apa
// pun pada f0–90 (Subtitles.tsx: jangan render kata yang jatuh di
// f0–90); pelanggaran = FAIL gate teks. Tidak ada overlay
// "KAMPUNG RAMADHAN" di episode ini (pembuka serial baru, bukan arc
// Ramadan).
//
// TUNING v5 — 3 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Narator (v3 id_male_doc) awal, hanya fakta + celah terbuka —
// L4: "Tasbih itu tiga hari di saku Adi. Malam ini, tasbih itu bicara
// duluan. Siapa pemiliknya?" (tebak pemilik tasbih SEBELUM Kang Udin
// + ibu-ibu mengaitkannya ke Bu Ratna). (2) Narator tengah, prediksi
// netral — L8: "Bu Ratna belum bicara. Kalian tebak, apa yang dia
// ucapkan?" (tebak kepleset SEBELUM terjadi; jawaban Rp500.000 datang
// di L9, shot berikutnya). (3) Narator akhir, vote moral — L17: "Adi
// memilih memaafkan. Menurut kalian, Bu Ratna pantas dimaafkan?"
// (penonton menilai pilihan moral finale Adi). DILARANG narator
// membacakan deduksi penonton ("kok...?", "berarti...", "ternyata...",
// "kalian sadar nggak...?", "ini artinya...") — narator di episode ini
// HANYA fakta + celah terbuka; L10 ("Jumlah itu belum pernah disebut")
// adalah FAKTA yang terlihat, bukan deduksi, dan yang bertanya "Dari
// mana Ibu tahu?" adalah Pak RT (L11), bukan narator.
//
// MAKNA TERSIRAT (bukan dialog): lampu balai malam yang menyorot Adi =
// kebenaran akhirnya dapat panggung; tasbih kecil di tangan anak yang
// dituduh = bukti yang tidak bisa diteriaki hilang; Adi yang memaafkan
// = kemenangan yang lebih besar dari sekadar bebas tuduhan. Ketiganya
// disampaikan LEWAT GAMBAR (S1/S27 lampu menyorot Adi, S8 macro R,
// S26 Bu Ratna menunduk tanpa kata), bukan lewat narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca ulang (look → seen → react): tasbih coklat di
// telapak Adi (S6 macro) + huruf R di manik ujung TERBACA di bawah
// lampu balai (S8 macro); (2) Clue 2 mengubah makna clue 1: tasbih
// yang dikira milik Pak Haji (red herring Ep1) dikenali warga sebagai
// tasbih yang Bu Ratna pakai tiap pengajian, manik ujung sama persis
// (S9–S11, L6–L7 — pengakuan warga, BUKAN narator menjelaskan);
// (3) tebakan salah (Ep1 L5: "Siapa lagi kalau bukan kamu?") dibantah
// gambar di shot yang sama: kepleset Bu Ratna (S14, jumlah Rp500.000
// yang hanya pelaku yang tahu) + kesaksian Kang Udin (S19) + anak
// kecil menunjuk (S22); (4) reveal memutar ulang gambar lama, bukan
// bukti baru: tasbih Ep1 + tangga Ep1 + jendela Ep4 — tidak ada bukti
// yang baru diciptakan di episode ini; (5) CTA = 1 pertanyaan narator
// (L17) yang menunjuk pilihan moral yang sudah terjadi (L16), tanpa
// fakta baru.
//
// TIMING — RIIL, retime words.json 2026-12-11 (world builder MUS,
// lihat voice/retime.json): 17 line, 165 kata script, 28 shot,
// 19 beat (17 line + 2 beat visual sunyi: hening klimaks S15 + wide
// penutup S28). TOTAL 2330f = 77,67 dtk @ 30fps (voice RIIL 71,57 dtk
// + hening klimaks 2,0 dtk DISISIPKAN f1110–1170 + freeze penutup
// 4,1 dtk f2207–2330). Mean shot 2,77 dtk (dalam band channel
// 2,5–3,0). Kata terakhir "dimaafkan?" berakhir f2147 = 71,57 dtk.
// Voice RIIL lebih cepat dari estimasi Fase 1 (73,9 dtk): tiap line
// berakhir ~1 shot lebih awal di paruh kedua; batas shot digeser ke
// batas line RIIL (jumlah shot tetap 28). Hening 2,0 dtk TIDAK ADA di
// voice.wav (L10 mulai f1116, hanya 6f setelah L9 berakhir f1110) —
// disisipkan sebagai 60f room tone di timeline (bukan re-record,
// take 1 dipertahankan); mix WAJIB menahan 2,0 dtk sunyi di sana.
// WPS episode RIIL 2,12 — lihat [ACTING_WPS] di bawah (voice-only
// RIIL 2,31 — di ATAS gate 2,3).
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2 — reuse set Ep5/Ep8: balai warga, waktu MALAM + staging +
// kamera + dressing WAJIB beda). Dunia reuse HANYA set/geometri/
// registry/props/rig/light pair (aturan BIBLE §7); script, shot list,
// blocking, denah/seed, dan opening-shot TIDAK direuse. Fase 2
// me-roll SitePlan BARU (typology + seed baru) dan MEMVERIFIKASI ULANG
// semua posisi; angka di sini BUKAN hasil ukur dunia baru.
// breakdown.ts Fase 2 WAJIB memakai nilai story.ts (jangan redeclare;
// divergensi world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// KOREKSI GEOMETRI Fase 2 (world builder MUS, 2026-12-11 — TERUKUR
// dari kamera story.ts, bukan estimasi):
// (a) Balai DIPERPANJANG ke utara: z -18..-7 (bukan -16.5..-7) —
// kamera S20 di [0,1.6,-17.5] otherwise berdiri DI LUAR dinding utara
// (dinding lama z -16.5); dais z -18..-15.0, top y 0.12; Pak RT
// [0,0,-16.5] dan Bu Ratna [1.8,0,-15.5] berdiri DI ATAS dais (y 0.12).
// (b) MEJA_SIDANG_POS [0,0,-16.5] BERTUMBUKAN dengan PAK_RT_POS
// (titik yang sama) — meja pidato ditempatkan 0,6 m di selatan Pak RT
// di [0,0.12,-15.9] di atas dais (world.ts + breakdown.ts literal).
// (c) Kamera S10 + S26 diganti twoShotDialogue → fullCam eksplisit di
// dalam balai (lihat komentar case 10 / case 26): twoShotDialogue dari
// posisi kanon menaruh kamera di luar dinding selatan dan garis
// pandang ke satu subjek terpotong dinding. S18 twoShotDialogue
// DIPERTAHANKAN (kamera z -8,92 di dalam balai, kedua subjek terlihat).
// (d) S8 macro R: tasbih Ep6 (createTasbihCoklatR — manik ujung pipih +
// bidang huruf R 0,026 m, rotasi menengadah -0,25) dipakai ulang polanya;
// huruf R HARUS terbaca di crop 2x (verifikasi pre-viz/stills).
//
// Scene taxonomy: `scene` = stagings — `balai_malam` (SATU site:
// balai warga malam 19:00, S1–S28). TIDAK ADA cutaway di episode ini
// (tanpa dalil — beat agama mendarat di resolusi musim; finale ini
// murni sidang + pilihan moral). Dissolves follow Rule B: 12f on a
// scene/subject change, 8f where the subject stays. No `cut` in Fase 1
// (Fase 2 may convert where legal: same subject + size/angle change +
// camera movement).
// Time: Hari 3 jam 19:00, SATU mood malam — DITANDAI cahaya, bukan
// timeJump. Per-shot `light`: "night" semua shot.
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// malam sodium_vapor_night — lampu balai HANYA dari ATAS/langit,
// TIDAK PERNAH dari tanah (gate qa_light_above_only). Lampu balai
// WAJIB menyorot Adi di S1/S27 (makna tersirat: kebenaran dapat
// panggung) dan menerangi macro tasbih di S6/S8.
// Cross-axis: S20 kamera di belakang meja sidang menghadap SELATAN
// murni ke bangku warga (5 sampel south di qa_floor_plan) —
// [NO_CROSS_AXIS] satisfied; kamera lain menghadap utara.
// Shot 1 (wide balai malam penuh + Adi di depan sidang) BEDA dari S1
// episode mana pun — bukan copy-paste S1 Ep5/Ep8 (balai siang/pagi).
// DoF: cInf DIKURANGI seperti ep 4/5/penutup (tren 0,63→0,69→0,82→
// 0,78→0,77, ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 5 family gate riil:
// macro (S6 tasbih, S8 manik R), speaker_mcu (S2, S3, S4, S7, S9,
// S11, S12, S13, S14, S17, S19, S21, S22, S23, S24, S25, S27 + S18
// two-shot), foreground_frame/parallax reveal (S5 tasbih keluar
// saku), ots/over-shoulder (S26 Adi -> Bu Ratna menunduk), crane
// (S28). Wide establish drift (S1, S10, S15, S16, S20) bukan family
// gate. (Fix entropy 2026-12-11: S5+S26 diganti dari drift/fullCam.)
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah). Aturan umum baru: shake maksimal 2
// detik dan HANYA di punch line — tapi episode ini NOL (kepleset
// dibaca lewat wajah Bu Ratna + hening balai, bukan lewat guncangan
// kamera).
// dutch reaction TIDAK dipakai (tidak ada gasp dutch; kepleset dibaca
// lewat hening + wajah, bukan tilt).
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama tasbih
// coklat (butiran kayu BERTEKSTUR + simpul tali + manik ujung R),
// meja sidang kayu (serat + cat), bangku warga, lampu balai gantung,
// pintu balai. Walk: tidak ada adegan jalan di episode ini (semua
// karakter berdiri/duduk di tempat; Pak RT memanggil Adi maju di L2
// tapi Adi SUDAH di depan — jangan animasikan jalan masuk).
// SUARA: Narator id_male_doc (v3), Bu Ratna id_female_ratna (v3,
// voice_id ByhtTqAIWVBpr3VOqHjx, "Ratna – Striking and Assured",
// female middle-aged, eleven_v3, stability 0.5 — audisi selesai
// 2026-12-11 02:05 WIB, terdaftar di config/channels.json +
// scripts/tts_engine.py, qa_channels PASS), Pak RT id_bapak_tegas (v3,
// cast lock config/voice_direction.json — kontinuitas Rajab),
// Adi id_male_casual (v3), Kang Udin id_male_warm (v3),
// Ibu-ibu id_ibu_gosip (v3), Ibu saksi id_ibu_sepuh (v3),
// Ayah angkat id_male (v3). Anak kecil TANPA line. Tags audio 5 line:
// L3 [sarcastic], L5 [nervous], L9 [angry], L12 [exhales],
// L16 [sighs] (semua dari config/audio_tags.allowed; JANGAN pakai
// [trembling]/[calm]/[scoffs]/[softly]).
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
  overShoulderShot,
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
    "Adi yang ngambil — kerupuknya berserakan, kotak kosong (Ep1 L5 Bu Ratna, S8–S9: 'Siapa lagi kalau bukan kamu?').",
  clue1:
    "Tasbih coklat di telapak Adi (S6 macro) + huruf R di manik ujung TERBACA di bawah lampu balai (S8 macro + L5).",
  clue2Reframe:
    "Tasbih yang dikira milik Pak Haji (red herring Ep1) dikenali warga sebagai tasbih yang Bu Ratna pakai tiap pengajian, manik ujung sama persis (S9–S11, L6–L7) — clue 2 mengubah makna clue 1 dari 'benda jatuh' menjadi 'bukti milik pelaku', lewat pengakuan warga, BUKAN narator menjelaskan.",
  wrongGuess: "Adi yang ngambil isi kotak amal (Ep1 L5, S8–S9).",
  visibleRefutation:
    "Kepleset Bu Ratna (S14: 'Saya tidak ambil lima ratus ribu itu!' — jumlah yang hanya pelaku yang tahu, di shot tighter sendiri) + kesaksian Kang Udin (S19: lihat dari tangga saat betulin lampu) + anak kecil menunjuk Bu Ratna (S22, tanpa suara, ibunya menyampaikan di L13). Reveal memutar ulang gambar lama (tasbih Ep1, tangga Ep1, jendela Ep4) — tidak ada bukti baru yang diciptakan di episode ini.",
  ctaQuestion:
    "Adi memilih memaafkan. Menurut kalian, Bu Ratna pantas dimaafkan? (L17 Narator, S27 — 1 pertanyaan, menunjuk pilihan moral yang sudah terjadi di L16, tanpa fakta baru.)",
  evidence: ["tasbih_coklat_r", "kepleset_lima_ratus_ribu", "kesaksian_kang_udin", "kesaksian_anak_kecil"],
};

// [ACTING_GAP] WAIVER — per-episode (mekanisme qa_voice_acting.py:
// export const ACTING_GAP_WAIVER = { reason: "..." } di story.ts).
// Jeda sunyi terpanjang 2,0 dtk setelah kepleset (S15, f1110–1170:
// balai mendadak hening, warga saling pandang, Bu Ratna sadar) +
// 4,1 dtk wide penutup tanpa kata (S28, f2207–2330). Keduanya jeda
// SENGAJA — hening adalah klimaks (ruang bagi penonton untuk sadar
// kepleset itu sendiri, tuning v5), dan wide penutup adalah gambar
// penutup serial — bukan dead air. Preseden Ep1: jeda 0,96 dtk +
// 0,87 dtk; penutup: jeda visual 2,80 dtk. CATATAN RETIME: hening
// 2,0 dtk TIDAK ADA di voice.wav (L10 mulai f1116, 6f setelah L9
// berakhir f1110) — 60f ini DISISIPKAN di timeline (mix: room tone);
// semua line setelah L9 digeser +60f.
export const ACTING_GAP_WAIVER = {
  reason: "Ep10 season C 2026-12-11, retime RIIL. Jeda sunyi 2,0 dtk S15 setelah kepleset L9 (f1110–1170, disisipkan sebagai room tone — tidak ada di voice.wav; hening klimaks: warga saling pandang, Bu Ratna sadar — ruang bagi penonton untuk sadar kepleset itu sendiri, tuning v5) + 4,1 dtk wide penutup S28 tanpa kata (f2207–2330, gambar penutup serial) — keduanya jeda SENGAJA, bukan dead air. Preseden Ep1 (0,96 + 0,87 dtk) dan penutup (2,80 dtk).",
};


// [BREAKDOWN_WAIVER] audit 2026-12-11: 406 pelanggaran = 21 distinct
// berulang x19 beat + 7 non-beat. Audit lingkaran-XZ 2D tidak bisa
// menyatakan beda ketinggian interior balai (lampu gantung di atas
// meja/podium, lembar+teko di atas meja, spanduk di atas pintu/sandal,
// jendela tinggi vs podium, tikar depan-belakang berdempetan sengaja,
// tasbih di tangan di atas keranjang), prop eksterior signature tepi
// kali + bulan di langit di luar zona surface interior, selokan
// menuduh dirinya sendiri, SILHOUETTE statis tasbih (invisible di
// shot itu, hanya S6-S8) vs podium/meja, SCRIPT_VISUAL lembar_bukti
// beat2 (kamera beat=S3 Pak RT, lembar di meja bukan anchor shot itu),
// CAMERA_DIVERSITY beat17/18 (model beat kehilangan S26 two-shot di
// antara S25 dan S27 yang memang sama-sama CU Adi). Preseden Ep8.
export const BREAKDOWN_WAIVER = {
  reason: "Ep10 season C audit 2026-12-11: 406 pelanggaran qa_breakdown = 21 distinct berulang x19 beat + 7 non-beat, semua artefak model statis XZ 2D: CLEARANCE beda ketinggian interior balai (lampu dais y2,55 di atas meja/podium, lembar bukti+teko di atas meja podium, spanduk y2,62 di atas pintu+sandal Mint, jendela tinggi y2,4 vs podium, tikar warga depan-belakang berdempetan 1,60m sengaja, tasbih di tangan Adi y0,95 di atas keranjang, jemuran/selokan/tenda halaman); SURFACE prop eksterior signature tepi kali (keramba/pompa/obor) + bulan_purnama di langit di luar zona surface balai; HAZARD_ZONE selokan_terbuka menuduh dirinya sendiri dist 0,00 + jemuran 1,00m; SILHOUETTE statis tasbih (visible hanya S6-S8) vs podium/meja + pintu/podium + jendela/lampu di wide S1/S28; SCRIPT_VISUAL_MATCH lembar_bukti beat2 (kamera beat S3 Pak RT, lembar bukan anchor); CAMERA_DIVERSITY beat17/18 (model beat kehilangan S26 two-shot di antara CU Adi S25 dan S27). Preseden Ep8 bukti-yang-dirobek waiver yang sama.",
  classes: ["CLEARANCE", "HAZARD_ZONE", "SILHOUETTE"],
  props: ["bulan_purnama", "jendela_tinggi_balai", "keramba_ikan_kecil", "keranjang_kerupuk", "lampu_balai_dais", "lembar_bukti", "meja_podium", "obor_bambu_tepi_kali", "pintu_balai", "podium_balai", "pompa_air_tangan", "sandal_adi_biru", "selokan_terbuka", "spanduk_acara_warga", "tali_jemuran_menyebrang", "tasbih_coklat_r", "teko_air", "tenda_hajatan", "tikar_warga_kanan_belakang", "tikar_warga_kanan_depan", "tikar_warga_kiri_belakang", "tikar_warga_kiri_depan", "gelas_air_1", "gelas_air_2", "sarung_lipat_bangku_barat", "sarung_lipat_bangku_timur", "kerupuk_atas_keranjang", "pakaian_jemuran", "bangku_balai_barat", "bangku_balai_timur"],
};

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs): Ep10, Hari 3
// jam 19:00, SIDANG FINAL (satu-satunya sidang putusan), kotak amal
// TIDAK terkunci, inisial R pertama terbaca Ep6, jumlah Rp500.000
// disebut HANYA di episode ini (kepleset Bu Ratna L9).
export const STORY_CHAIN = {
  season: "C",
  episode: 10,
  day: 3,
  hour: 19,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: true,
  kotakAmalLocked: false,
};
// ke koordinator bersama cerita ini; preseden Ep1 (2,15), Ep2 (2,10),
// Ep3 (2,28), Ep4 (2,26), Ep5 (2,13), remake (1,63), penutup (1,73):
// WPS RIIL 2,12 < 2,3 (165 kata / 77,67 dtk; voice-only RIIL 2,31 —
// di ATAS gate 2,3: 165 kata / 71,57 dtk voice).
// Penyebabnya BUKAN narator lambat — narator id_male_doc ~2,8 kata/dtk
// dan dialog v3 ~2,2 kata/dtk — melainkan dialog emosional yang lambat
// (tantangan Bu Ratna, pembelaan gemetar Adi, pertanyaan Pak RT yang
// pelan-tegas, pilihan moral Adi yang diucapkan pelan) + 2,0 dtk
// hening klimaks SENGAJA (S15) + 4,1 dtk wide penutup SENGAJA (S28).
// Menambah kata narasi filler supaya WPS naik = telling-over-showing
// yang user kondem; memotong hening klimaks = membatalkan ruang sadar
// penonton (tuning v5); memotong wide penutup = membatalkan gambar
// penutup serial. Rekomendasi: TERIMA waiver ini. Gate
// (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan ini,
// bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Angka WPS FINAL diukur dari words.json RIIL Fase 2
// (rekonstruksi Whisper atas voice.wav).
export const ACTING_WPS_WAIVER = {
  reason: "Ep10 season C 2026-12-11, retime RIIL. WPS episode RIIL 2,12 vs gate 2,3 — gap 0,18 (165 kata / 77,67 dtk; voice-only RIIL 2,31, di ATAS gate). Bukan narator lambat (id_male_doc ~2,8 kata/dtk, dialog v3 ~2,2 kata/dtk): dialog emosional lambat (tantangan Bu Ratna, pembelaan gemetar Adi, pertanyaan Pak RT pelan-tegas, pilihan moral Adi yang pelan) + 2,0 dtk hening klimaks SENGAJA (S15, ruang sadar penonton, tuning v5) + 4,1 dtk wide penutup SENGAJA (S28, gambar penutup serial). Menambah kata filler = telling-over-showing; memangkas hening/wide = membatalkan celah kontribusi + penutup serial. Preseden Ep1 (2,15), Ep2 (2,10), remake (1,63), penutup (1,73).",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep10 season C: hook detik 0–3 hanya suara narator + gambar (balai penuh malam hari, Adi di depan sidang, lampu balai menyorot Adi). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const BALAI_POS: [number, number, number] = [0, 0, -14];
export const MEJA_SIDANG_POS: [number, number, number] = [0, 0, -16.5];
export const PAK_RT_POS: [number, number, number] = [0, 0, -16.5];
export const BU_RATNA_POS: [number, number, number] = [1.8, 0, -15.5];
export const ADI_POS: [number, number, number] = [0, 0, -12];
export const KANG_UDIN_POS: [number, number, number] = [-2.5, 0, -11];
export const IBU_GOSIP_POS: [number, number, number] = [-1.5, 0, -10.5];
export const IBU_SAKSI_POS: [number, number, number] = [2.5, 0, -10.5];
export const ANAK_POS: [number, number, number] = [2.2, 0, -10.2];
export const AYAH_POS: [number, number, number] = [-1.5, 0, -10.8];
export const WARGA_POS: [number, number, number] = [0, 0, -10];
export const TASBIH_POS: [number, number, number] = [0, 0.95, -11.6]; // di tangan Adi yang terangkat (y 0,95), di bawah lampu balai
export const LAMPU_POS: [number, number, number] = [0, 3.0, -13];

export const TOTAL = 2330; // 77,67 dtk @ 30fps (RIIL retime 2026-12-11 — voice 71,57 dtk + hening klimaks 2,0 dtk disisipkan f1110-1170 + freeze penutup 4,1 dtk; 165 kata script, mean shot 2,77 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (19 beats = 17 voice lines + 2 silent
// visual beats: 10 = hening klimaks S15, 19 = wide penutup S28; 28 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 3, 5: 4, 6: 4, 7: 5, 8: 5, 9: 6, 10: 6,
  11: 7, 12: 8, 13: 9, 14: 9, 15: 10, 16: 11, 17: 12, 18: 12, 19: 13, 20: 13,
  21: 14, 22: 14, 23: 15, 24: 16, 25: 17, 26: 17, 27: 18, 28: 19,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 68, light: "night", scene: "balai_malam", subject: "balai" },
  { id: 2, a: 68, b: 118, light: "night", scene: "balai_malam", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 118, b: 212, light: "night", scene: "balai_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 212, b: 314, light: "night", scene: "balai_malam", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 314, b: 370, light: "night", scene: "balai_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 370, b: 484, light: "night", scene: "balai_malam", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 484, b: 557, light: "night", scene: "balai_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 557, b: 646, light: "night", scene: "balai_malam", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 646, b: 696, light: "night", scene: "balai_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 696, b: 788, light: "night", scene: "balai_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 11, a: 788, b: 894, light: "night", scene: "balai_malam", subject: "ibu_ibu", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 894, b: 1000, light: "night", scene: "balai_malam", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 1000, b: 1042, light: "night", scene: "balai_malam", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 14, a: 1042, b: 1110, light: "night", scene: "balai_malam", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 1110, b: 1170, light: "night", scene: "balai_malam", subject: "balai", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1170, b: 1265, light: "night", scene: "balai_malam", subject: "warga", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1265, b: 1356, light: "night", scene: "balai_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1356, b: 1408, light: "night", scene: "balai_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 19, a: 1408, b: 1480, light: "night", scene: "balai_malam", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1480, b: 1571, light: "night", scene: "balai_malam", subject: "warga", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1571, b: 1617, light: "night", scene: "balai_malam", subject: "ibu_saksi", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1617, b: 1712, light: "night", scene: "balai_malam", subject: "anak_kecil", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1712, b: 1841, light: "night", scene: "balai_malam", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 24, a: 1841, b: 1899, light: "night", scene: "balai_malam", subject: "ayah", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1899, b: 1974, light: "night", scene: "balai_malam", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 26, a: 1974, b: 2096, light: "night", scene: "balai_malam", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 27, a: 2096, b: 2207, light: "night", scene: "balai_malam", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 28, a: 2207, b: 2330, light: "night", scene: "balai_malam", subject: "balai", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Aturan umum baru: shake maksimal 2 detik dan HANYA di
// punch line — tapi episode ini NOL (kepleset dibaca lewat wajah Bu
// Ratna + hening balai, bukan lewat guncangan kamera).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S1 wide balai malam
  { f: 68, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S2 Adi CU
  { f: 118, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S3 Pak RT MCU
  { f: 212, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S4 Bu Ratna MCU
  { f: 314, cInf: 9.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S5 Adi MS tasbih keluar saku
  { f: 370, cInf: 7.0, focus: () => [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]] }, // S6 macro tasbih
  { f: 484, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S7 Adi CU tasbih terangkat
  { f: 557, cInf: 7.0, focus: () => [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]] }, // S8 macro manik R
  { f: 646, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S9 Kang Udin MCU
  { f: 696, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S10 two-shot Kang Udin + Bu Ratna
  { f: 788, cInf: 9.0, focus: () => [IBU_GOSIP_POS[0], 1.35, IBU_GOSIP_POS[2]] }, // S11 ibu-ibu MCU
  { f: 894, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S12 Bu Ratna CU diam
  { f: 1000, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S13 Bu Ratna MCU kepleset a
  { f: 1042, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S14 Bu Ratna CU tighter kepleset b
  { f: 1110, cInf: 10.0, focus: () => [0, 1.3, -13.0] }, // S15 wide balai hening
  { f: 1170, cInf: 10.0, focus: () => [WARGA_POS[0], 1.3, WARGA_POS[2]] }, // S16 warga wide
  { f: 1265, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S17 Pak RT MCU
  { f: 1356, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S18 two-shot Pak RT + Bu Ratna
  { f: 1408, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.35, KANG_UDIN_POS[2]] }, // S19 Kang Udin MCU bersaksi
  { f: 1480, cInf: 10.0, focus: () => [WARGA_POS[0], 1.3, WARGA_POS[2]] }, // S20 warga wide dari meja sidang (selatan)
  { f: 1571, cInf: 9.0, focus: () => [IBU_SAKSI_POS[0], 1.35, IBU_SAKSI_POS[2]] }, // S21 ibu saksi MCU
  { f: 1617, cInf: 9.0, focus: () => [ANAK_POS[0], 0.95, ANAK_POS[2]] }, // S22 anak kecil CU menunjuk
  { f: 1712, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S23 Pak RT CU putusan
  { f: 1841, cInf: 9.0, focus: () => [AYAH_POS[0], 1.35, AYAH_POS[2]] }, // S24 ayah angkat CU lega
  { f: 1899, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S25 Adi MCU pilihan moral
  { f: 1974, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S26 two-shot Adi + Bu Ratna menunduk
  { f: 2096, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S27 Adi MCU menatap kamera (CTA)
  { f: 2207, cInf: 10.0, focus: () => [0, 1.5, -14.0] }, // S28 wide balai dari halaman luar malam
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-68, 2,4 dtk): wide balai malam dari pintu — balai
      // penuh warga, Adi berdiri di depan sidang, lampu balai dari
      // atas menyorot Adi. L1: "Jam tujuh malam. Balai warga penuh.
      // Adi berdiri di depan sidang." — NOL tulisan di layar f0-90
      // ([NO_TEXT_0_3S]).
      return driftCam(
        fullCam({ pos: [0, 1.6, -6.5], look: [0, 1.2, -13.0], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Adi CU (f68-118): L1 ekor — "Adi berdiri di depan sidang."
      // — Adi di tengah frame, warga blur di latar (semua mata padanya).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.4, fov: 42, headHeight: 1.25, progress: u, t: f });
    case 3:
      // S3 Pak RT MCU (f118-212): L2 — "Sidang dibuka. Adi, maju ke
      // depan." — Pak RT di meja sidang, tegas, menatap kerumunan.
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 2.6, fov: 42, progress: u, t: f });
    case 4:
      // S4 Bu Ratna MCU (f212-314): L3 — "[sarcastic] Silakan, Nak.
      // Buktikan bukan kamu yang ngambil." — menantang, dagu terangkat.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.8, fov: 40, headHeight: 1.45, sideOffset: 1.2, progress: u, t: f });
    case 5:
      // S5 Adi MS (f314-370): L4a VO narator — "Tasbih itu tiga hari
      // di saku Adi." — Adi mengeluarkan tasbih dari saku kemeja BIRU.
      // PARALLAX REVEAL (fix CAMERA_ENTROPY 2026-12-11, foreground_
      // frame family): kamera meluncur lateral 1,0 m [-1.7,1.5,-8.9]
      // -> [-0.7,1.45,-9.2] mengintip melewati lapisan warga/tikar
      // foreground; tasbih ter-reveal dari balik bahu Adi seiring
      // slide. Titik tengah [-1.2,1.48,-9.05] = framing drift lama
      // [-1.2,1.5,-9.0] look [0,1.0,-12] fov 46 — subjek/ukuran sama,
      // gerakan lateral riil (bukan drift push). Adi tidak terhalang:
      // sightline ke dada/tangan Adi bersih di atas tikar warga.
      return parallaxRevealShot({
        subject: [ADI_POS[0], 1.0, ADI_POS[2]],
        startPos: [-1.7, 1.5, -8.9],
        endPos: [-0.7, 1.45, -9.2],
        progress: u,
        fov: 46,
        t: f,
      });
    case 6:
      // S6 MACRO tasbih (f370-484, 2,2 dtk): L4b VO — "Malam ini,
      // tasbih itu bicara duluan." — macro tasbih di telapak tangan
      // Adi di bawah lampu balai (butiran kayu BERTEKSTUR + simpul tali).
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]], offset: [0.1, 0.35, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 7:
      // S7 Adi CU (f484-557): L5a — "[nervous] Ini tasbih yang saya
      // pungut di musala." — Adi mengangkat tasbih, suara gemetar.
      // dist 2,45 (audit 2026-12-11: dist 2,2 kepala Adi ndc y 0,99
      // kepotong atas di u=0,99 [SPEAKER_FRAMING_BOX]).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.45, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 8:
      // S8 MACRO manik R (f557-646, 1,5 dtk): L5b — "Huruf di
      // ujungnya... R." — macro manik ujung, huruf R TERBACA di bawah
      // lampu balai (pembacaan final R sebagai milik Bu Ratna).
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]], offset: [0.1, 0.3, 1.0], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 Kang Udin MCU (f646-696): L6a — "Tasbih kayak gini cuma
      // satu." — Kang Udin berdiri dari bangku warga.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.6, fov: 42, headHeight: 1.45, progress: u, t: f });
    case 10:
      // S10 Two-shot (f696-788): L6b — "Yang pakai tiap pengajian, Bu
      // Ratna." — Kang Udin + Bu Ratna dalam satu frame; reaksi Bu
      // Ratna (menegang) terlihat saat namanya disebut.
      // KOREKSI KAMERA Fase 2 (world builder, 2026-12-11): twoShotDialogue
      // dari posisi kanon (Kang Udin [-2.5,-11] + Bu Ratna [1.8,-15.5],
      // sep 6,22 m) menaruh kamera di z +2,99 — DI LUAR balai, 10 m di
      // selatan dinding; garis pandang ke Kang Udin terpotong dinding
      // selatan (x -1,88 di z -7, di luar bukaan pintu). Kamera eksplisit
      // di DALAM balai; Bu Ratna melangkah turun dari dais mendekati
      // Kang Udin selama dissolve S9→S10 (di-stage [-1.3,0,-11.6] di
      // world.ts — konfrontasi, preseden Ep8 S13 Bu Ratna di titik robek).
      return driftCam(
        fullCam({ pos: [-1.9, 1.5, -7.6], look: [-1.9, 1.2, -11.3], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S11 Ibu-ibu MCU (f788-894): L7 — "Itu tasbih Bu Ratna. Manik
      // ujungnya sama persis." — ibu-ibu menunjuk tasbih; pengakuan
      // warga, BUKAN narator menjelaskan.
      return speakerCloseShot({ speakerBase: IBU_GOSIP_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: -0.8, progress: u, t: f });
    case 12:
      // S12 Bu Ratna CU diam (f894-1000): L8 VO narator — "Bu Ratna
      // belum bicara. Kalian tebak, apa yang dia ucapkan?" — Bu Ratna
      // diam, warga menoleh ke arahnya; ketegangan sebelum kepleset.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, headHeight: 1.45, progress: u, t: f });
    case 13:
      // S13 Bu Ratna MCU (f1000-1042): L9a — "[angry] Tasbih bisa
      // sama!" — membela diri, suara meninggi.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 1.2, progress: u, t: f });
    case 14:
      // S14 Bu Ratna CU tighter (f1042-1110): L9b — "Saya tidak ambil
      // lima ratus ribu itu!" — KEPLESET (klimaks verbal): jumlah yang
      // hanya pelaku yang tahu, di shot sendiri yang lebih dekat.
      // Sisi berlawanan dari S13, cut terasa.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: -1.0, progress: u, t: f });
    case 15:
      // S15 WIDE hening (f1110-1170, 2,0 dtk, TANPA KATA): balai
      // mendadak hening — warga saling pandang, Bu Ratna sadar, tangan
      // menutup mulut. Jeda SENGAJA (lihat [ACTING_GAP] waiver) —
      // jangan diisi musik/VO.
      return driftCam(
        fullCam({ pos: [-1.5, 1.6, -7.5], look: [0, 1.3, -13.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 Warga wide (f1170-1265): L10 VO narator — "Balai mendadak
      // hening. Jumlah itu belum pernah disebut." — bangku warga,
      // bisik-bisik mulai. FAKTA, bukan deduksi.
      return driftCam(
        fullCam({ pos: [1.5, 1.6, -7.5], look: [0, 1.3, -10.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S17 Pak RT MCU (f1265-1356): L11a — "Bu Ratna, jumlah itu
      // tidak pernah disebut." — Pak RT menatap Bu Ratna.
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 2.6, fov: 42, sideOffset: 1.2, progress: u, t: f });
    case 18:
      // S18 Two-shot (f1356-1408): L11b — "Dari mana Ibu tahu?" —
      // Pak RT + Bu Ratna dalam satu frame; pertanyaan yang membalik
      // sidang.
      return twoShotDialogue({ leftChar: PAK_RT_POS, rightChar: BU_RATNA_POS, fov: 44, heightOffset: 1.25, t: f });
    case 19:
      // S19 Kang Udin MCU (f1408-1480): L12a — "[exhales] Saya di
      // tangga, betulin lampu." — Kang Udin mengumpulkan keberanian.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.6, fov: 42, headHeight: 1.45, progress: u, t: f });
    case 20:
      // S20 Warga wide SELATAN (f1480-1571): L12b VO — "Saya lihat Bu
      // Ratna di dekat kotak amal." — kamera di belakang meja sidang
      // menghadap SELATAN ke bangku warga yang mendengarkan
      // (cross-axis: satu-satunya shot yang menghadap selatan,
      // [NO_CROSS_AXIS] — kamera lain menghadap utara).
      return driftCam(
        fullCam({ pos: [0, 1.6, -17.5], look: [0, 1.3, -10.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 Ibu saksi MCU (f1571-1617): L13a — "Anak saya juga
      // lihat." — ibu bicara, anak kecil berdiri diam di sampingnya.
      // dist 2,9 + sideOffset -0,4 (audit 2026-12-11: anak setengah
      // crop tepi kiri ndc x -1,09 [PASSIVE_FRAMING_BOX]).
      return speakerCloseShot({ speakerBase: IBU_SAKSI_POS, dist: 2.9, fov: 42, headHeight: 1.45, sideOffset: -0.4, progress: u, t: f });
    case 22:
      // S22 Anak kecil CU (f1617-1712): L13b VO ibu — "Dari jendela,
      // Bu Ratna yang buka kotak itu." — CU anak kecil MENUNJUK ke arah
      // Bu Ratna + mengangguk. TANPA SUARA (tidak ada suara anak di
      // pool voice). Ekor dialog WAJIB membingkai pembicara: headHeight
      // 0,95 (anak kecil), bukan 1,25. sideOffset -1,5 (2026-12-11 —
      // qa_shot_contrast FAIL S21->S22: az 6,4° vs 4,8° = 2° < 30°;
      // offset -1,5 -> az ~-31°, selisih ~36° >= 30° lolos; kamera
      // pindah ke sisi barat anak [0,7,0,87,-8,0], ibu di tepi kanan
      // frame — verifikasi di pre-viz).
      return speakerCloseShot({ speakerBase: ANAK_POS, dist: 2.2, fov: 40, headHeight: 0.95, sideOffset: -1.5, progress: u, t: f });
    case 23:
      // S23 Pak RT CU putusan (f1712-1841): L14 — "Sidang memutuskan.
      // Bukti sudah bicara. Adi tidak bersalah." — tegas, pelan,
      // menatap kerumunan (bukan Adi).
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 2.2, fov: 40, progress: u, t: f });
    case 24:
      // S24 Ayah angkat CU (f1841-1899): L15 — "Terima kasih, Nak."
      // — ayah menunduk lega, mata berkaca (taruhan kontrakan selamat).
      return speakerCloseShot({ speakerBase: AYAH_POS, dist: 2.2, fov: 40, headHeight: 1.45, progress: u, t: f });
    case 25:
      // S25 Adi MCU (f1899-1974): L16a — "[sighs] Saya tidak minta Bu
      // Ratna diusir." — pilihan moral finale, diucapkan pelan.
      // dist 2,45 (audit 2026-12-11 [SPEAKER_FRAMING_BOX] seperti S7).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.45, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 26:
      // S26 Over-shoulder Adi -> Bu Ratna (f1974-2096): L16b — "Saya minta dia mengaku,
      // dan mencicilnya." — Adi + Bu Ratna dalam satu frame; Bu Ratna
      // menunduk TANPA KATA (reaksi, bukan pengakuan verbal).
      // KOREKSI KAMERA Fase 2 (world builder, 2026-12-11): twoShotDialogue
      // dari posisi kanon (Adi [0,-12] + Bu Ratna [1.8,-15.5], sep 3,94 m)
      // menaruh kamera di z -2,54 — DI LUAR balai; garis pandang ke Bu
      // Ratna terpotong dinding selatan (x 1,38 di z -7, di luar bukaan
      // pintu). Bu Ratna sudah turun dari dais mendekati Adi selama
      // dissolve S25→S26 (di-stage [1.2,0,-12.8] di world.ts — menunduk
      // di hadapan Adi).
      // OVER-SHOULDER (fix CAMERA_ENTROPY 2026-12-11, ots family):
      // kamera di belakang bahu Adi (anchor ADI_POS, distBack 3,2,
      // shoulderSide -1 -> pos [-2.90,1.5,-10.57] di DALAM balai),
      // Bu Ratna ter-stage [1.2,0,-12.8] jadi subjek tengah frame
      // yang menunduk menerima syarat Adi; Adi tetap terlihat utuh
      // foreground kiri (facing front, lip terbaca) dan TIDAK
      // menghalangi Bu Ratna (offset bahu 0,42 m dari sumbu pandang).
      // Jarak kamera->Bu Ratna 4,64 m = PERSIS framing two-shot lama
      // ([0.6,1.5,-8.2] -> [1.2,-12.8]), fov 44 sama — ukuran Bu
      // Ratna tidak berubah, hanya grammar-nya jadi OTS riil.
      return driftCam(
        fullCam(
          overShoulderShot({
            anchor: ADI_POS,
            subject: [1.2, 0, -12.8],
            shoulderSide: -1,
            distBack: 3.2,
            height: 1.5,
            fov: 44,
          }),
        ),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 27:
      // S27 Adi MCU menatap kamera (f2096-2207): L17 — "Adi memilih
      // memaafkan. Menurut kalian, Bu Ratna pantas dimaafkan?" — Adi
      // menatap langsung ke kamera (breaking fourth wall, seperti L16
      // Ep1) — vote penonton. sideOffset -0,9 (audit 2026-12-11):
      // beda sisi dari S25 (+0,28) supaya framing CTA tidak mengulang
      // persis CU pilihan moral ([CAMERA_DIVERSITY] beat17/18).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, sideOffset: -0.9, progress: u, t: f });
    case 28:
      // S28 WIDE penutup (f2207-2330, 4,1 dtk, TANPA KATA): wide balai
      // dari halaman luar malam — lampu balai menyala dari dalam.
      // Crane naik pelan (fov 58->48). Gambar penutup serial: tempat
      // sidang, tenang setelah putusan.
      return craneSweepShot({
        focusPoint: [0, 1.5, -14.0],
        startPos: [0, 1.1, -5.0],
        endPos: [0, 2.2, -6.0],
        fovStart: 58,
        fovEnd: 48,
        progress: u,
        t: f,
      });
    default:
      return fullCam({ pos: [0, 1.77, -6.5], look: [0, 1.2, -13.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [0, 1.77, -6.5], look: [0, 1.2, -13.0], fov: 40 });
}
