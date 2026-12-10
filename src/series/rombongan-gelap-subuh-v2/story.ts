// Story timeline, 38 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Rombongan Gelap Subuh" — REMAKE (rombongan-gelap-subuh-v2, Fase 1,
// 2026-12-10). MEMBATALKAN rekomendasi diagnosis "jangan patch ep 5,
// perbaiki lewat pembuka ep 6" — user 2026-12-10 14:34 WIB memerintahkan
// videonya dibuat ULANG "dengan visual yang bener dan gaya bercerita
// yang bener". Folder shipped rombongan-gelap-subuh TIDAK diedit.
//
// DIAGNOSIS EP 5 ASLI (~/workspace/viral-kampung/diagnosis-ep5-misteri.md):
// misteri ep 5 TIDAK PERNAH PUNYA GAMBAR — skor beat sheet 0/6.
// Yang diperbaiki di remake ini (satu-per-satu, lihat MYSTERY di bawah):
// (1) opening REPLAY macro bungkusan kurma ep 4 (S1 — komposisi SAMA
// dengan ep4_f377: 3 kurma + tali rafia + label "BUAT PAK RT" memenuhi
// frame), lalu 1 detail berubah: tangan kecil Budi meletakkan bungkusan
// (S2) — kwitansi visual, bukan staging baru;
// (2) Clue 1 (S10–S11): 3 PASANG sandal jepit BIRU anak berbaris rapih
// (bukan 2 buah beda warna), macro 2,5 dtk + Pak RT MELIHAT lalu
// MENGAMBIL satu (look → seen → react);
// (3) TEORI PERTAMA diucapkan eksplisit (L7: "anak-anak main
// subuh-subuhan sendiri, nggak ada yang jagain") supaya Clue 2 bisa
// membatalkannya;
// (4) Clue 2 (S18–S19 + S23–S24): sosok tinggi berlantera MUNCUL di
// frame (siluet backlit, wajah TIDAK dikenali — jawaban tetap ep 6) +
// suara dewasa memimpin hafalan BENAR-BENAR TERDENGAR (L9, Pak Ustadz
// id_sesepuh_jawa, "Qul huwallahu ahad...") + sandal besar yang AUS
// (macro closer S24: tumit menipis + tali diperbaiki rafia — aus
// KELIHATAN, bukan cuma dinarasikan);
// (5) tebakan salah (L12) DIBANTAH gambar DI SHOT YANG SAMA (S26):
// lentera bergerak tenang di background + gema suara dewasa, garam +
// HP TERLIHAT di tangan — plus narator menohok (L13);
// (6) dalil PINDAH dari posisi Clue 2 (39,6% di ep 5 asli) ke 76,2%
// runtime (S32–S33), SESUDAH pembalikan — bukan slide di tengah misteri;
// (7) tasbih ditanam 2x SEBELUM CTA (S15 plant lewat jendela loteng +
// S30 remind kilau) — bukan debut di CTA; CTA 1 pertanyaan menyebut
// bukti (L17);
// (8) re-hook petasan/kembang api TERLIHAT: kilat 4,1 dtk wide (S34) +
// close percik 1,0 dtk (S35) — total 5,1 dtk, look → seen → react;
// (9) saksi Mbak Rini TERLIHAT selama kesaksian (S8–S9 two-shot +
// menunjuk).
//
// YANG DIPERTAHANKAN dari ep 5 asli: jawaban misteri TETAP Pak Ustadz
// yang sudah bertahun-tahun mengantar anak-anak ke Subuh berjamaah
// (diungkap di EP 6, BUKAN di remake ini); pembuka tetap membayar
// misteri ep 4 (Budi/kurma); judul upload tetap sama; narator
// id_male_doc; Pak RT id_bapak_tegas; Mbak Rini id_female; dalil HR
// Muslim 657; misteri penutup kotak loteng (tasbih = petunjuk ep 5,
// kotak dibuka awal Ramadan 8 Feb 2027).
//
// TIMING — RIIL Fase 2 (retime 2026-12-10 dari words.json RIIL take 1,
// voice generate + restitch /tmp/restitch_v2.py; preseden ep 5 asli:
// retime dari words.json riil, TOTAL 1634f). Estimasi Fase 1 adalah
// 2697f (89,90 dtk) — voice RIIL lebih cepat 3,90 dtk: TOTAL 2580f
// (86.00 dtk), 17 line, 137 kata aligner (136 kata script +
// token "—" L16, preseden ep 5: 115 aligner vs 112 script), 38 shot,
// 19 beat, WPS riil 1,63 (waiver di bawah, diperbarui dari 1,54).
// Gaps antar-line = target Fase 1 (base 0,30 dtk + beat visual: react
// 0,7 + plant 1,5 + orbit 2,5 + merayap 1,0 + banding 1,5 + garis garam
// 2,0 + remind 1,0 + ekor cutaway 1,0 + kilat close 1,0 + ekor rombongan
// 0,5 dtk) — kecuali L2→L3 yang 0,31 dtk (raw voice 0,31 > target 0,30;
// tidak dipangkas). Split mid-line ~55,5% span line (L4 45,6%);
// S31/S32 split di batas kalimat ("Nabi" f1961). Kicks: k2/k3
// digeser dari anchor kata (+0,29/+0,19 dtk) karena voice riil menaruh
// "hantu"/"DOR!" DI DALAM dissolve masuk — kick tetap di kata yang
// sama (k2) / line yang sama (k3, awal "Cahaya").
// Beat map RIIL: 0–12,7 dtk bayar misteri lama (S1–S5) · 12,7–15,3 dtk
// anomali (L4 mulai 12,7 dtk) · 15,3–31,4 dtk Clue 1 + teori pertama
// (S8–S14) · 31,4–50,8 dtk Clue 2 membalik Clue 1 (S15–S25) ·
// 50,8–63,1 dtk tebakan salah + bantahan terlihat (S26–S30) ·
// 63,1–78,9 dtk dalil (S31–S33, cutaway mulai 76.0%)
// + try/fail kembang api (S34–S36) · 78,9–86,0 dtk freeze + CTA
// (S37–S38). Shot terpanjang 152f (5.07 dtk, S5);
// mean shot 2.26 dtk — DI BAWAH band channel 2,5–3,0 + tol
// 0,2 → [2,3–3,2] (Fase 1: 2,37 LOLOS). Penyebab: voice riil lebih
// cepat (TOTAL 86,00 vs estimasi 89,90) dengan 38 shot yang sama —
// retime mengikuti voice, bukan sebaliknya. DILAPORKAN ke koordinator
// (qa_story_variety [CHANNEL_PACING]); JANGAN tambah shot/padding
// diam-diam untuk mengejar band.
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). Posisi di bawah MENGAMBIL nilai terukur ep 5 asli sebagai
// titik awal (staging yang sama: pintu, jalan, musala di ujung utara)
// — Fase 2 me-roll SitePlan BARU (typology + seed baru, dunia WAJIB baru
// total) dan MEMVERIFIKASI ULANG semua posisi (replay createVillageStreet
// + qa_world_audit); angka di sini BUKAN hasil ukur dunia baru.
// breakdown.ts Fase 2 WAJIB memakai nilai story.ts (jangan redeclare;
// divergensi world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` = stagings — `jalan_gelap` (SATU site: jalan
// kampung gelap sebelum fajar, S1–S31 + S34–S36) plus `cutaway_subuh`
// (diorama Dalil Cutaway, S32–S33 only — NOT a second street, per-shot
// .visible group). S37–S38 tetap `jalan_gelap` (freeze di pinggir jalan,
// fajar pecah — BUKAN lokasi baru). Dissolves follow Rule B: 12f on a
// scene/subject change, 8f where the subject stays. No `cut` in Fase 1
// (Fase 2 may convert where legal: same subject + size/angle change +
// camera movement).
// Time: gelap sebelum fajar → fajar menyingsing, SATU transisi cahaya
// (gelap → light ray fajar) di S37 — DITANDAI cahaya (kilat kembang api
// S34 → langit memutih S37). NO flashback, NO timeJump selain passage
// gelap→fajar yang ditandai cahaya. The cutaway diorama is exempt from
// time continuity (scene contains "cutaway").
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// gelap sebelum fajar PERTAHANKAN atmosfer malam ep 3
// (sodium_vapor_night); fajar TAMBAH light ray matahari terbit
// (god rays/volumetric) lewat sela rumah dan pepohonan. Per-shot
// `light`: "night" (S1–S31, S34–S36, gelap + lentera + senter) → "day"
// (S32–S33 cutaway diorama + S37–S38, fajar + light ray). Fase 2:
// sunRays fajar + SitePlan lightPair; god rays WAJIB terlihat JUGA di
// close-up (residual ep 5: S15 close-up cuma glow) — verifikasi di
// pre-viz/stills.
// Cross-axis: S19 orbit sosok berlantera (east/west sweep) + S6/S18
// follow-track menghadap selatan — [NO_CROSS_AXIS] satisfied. Shot 1
// (replay macro bungkusan ep 4) BEDA dari ep 4 S1 dan ep 5 asli S1
// (bukan staging baru — ini replay yang SENGAJA sama dengan ep 4).
// DoF: cInf DIKURANGI seperti ep 4/5 (tren 0,63→0,69→0,82→0,78→0,77,
// ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0, cutaway 8.5 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 12 family: macro (S1
// bungkusan, S10 sandal kecil, S23–S24 sandal besar, S28 garam, S35
// kembang api), cutaway (S32/S33), speaker MCU (S5, S13, S20, S26–S27,
// S29, S31, S36), follow track (S7, S18), foreground frame / parallax
// reveal (S37 CTA), over-shoulder (S3a Budi, S21b sosok), two-shot
// dialogue (S8 Mbak Rini + Pak RT), dutch reaction (S29 slip, S34
// gasp kembang api), orbit arc (S19 lentera), crane sweep TIDAK dipakai
// (dunia 1 lokasi jalan — crane musala ep 5 asli dihapus bersama S16
// lamanya; payoff fajar dipindah ke freeze S37–S38).
// Camera shake (aturan user 02:43 WIB): KICKS di bawah adalah punch
// 6–7 frame pada 3 beat gasp (S2 "Budi?!", S26 tebakan salah, S34
// "DOR!") — masing-masing bermotivasi jelas, singkat, dan di-timing
// agar TIDAK ketutup dissolve dan TIDAK di frame terakhir (L-MUS-045).
// TIDAK ADA shake berkelanjutan di shot mana pun.
//
// ASET SANDAL (keputusan FINAL user 2026-12-10 13:56 WIB "ini aja yang
// biru"): sandal jepit anak = jepit karet BIRU Mint
// (~/workspace/viral-kampung/assets-cc0/sandal/mint-rubber-flip-flops/rubber-flip-flops.glb
// — CC0 terverifikasi, 3 tekstur, ~19.078 tris). Skala dari panjang
// kaki (anak ≈0,15 m, dewasa ≈0,27 m; targetHeight awal ≈0,03 anak /
// 0,05–0,06 dewasa). JANGAN pakai slide silver, JANGAN pakai 3DAssets
// Flip Flop Pair (flat, 0 tekstur). Sculpt Swallow + file Modeler TIDAK
// dipakai. Sandal besar dewasa = GLB YANG SAMA, skala dewasa + treatment
// AUS YANG KELIHATAN (build note Fase 2, WAJIB diverifikasi pre-viz
// close-up S24 SEBELUM stills): (a) tekstur sol di-scuff — tumit
// menipis/licin (chevron aus) + gradasi debu di footbed; (b) SATU tali
// diperbaiki lilitan rafia (terlihat di macro); (c) tint lebih gelap
// dari pasangan anak supaya terbaca sebagai pasangan BERBEDA, bukan
// klon. Deret anak: 3 pasang (6 sandal) — JANGAN 2 buah (cacat ep 5
// asli: "berbaris rapih" dengan 2 sandal beda warna).
// Semua objek terlihat WAJIB bertekstur, tanpa kecuali (aturan user
// 13:17–13:19 WIB). Walk: tambah strideX + cap gait ~2 Hz (residual
// ep 5: stride masih shuffle, gait 6,5 Hz di S15). Peci/koko anak:
// beri tekstur/naungan supaya peci putih tidak terbaca sebagai papan
// kosong (diagnosis §6.3).
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  cutawayBrollShot,
  driftCam,
  dutchReactionShot,
  followTrackShot,
  fullCam,
  lerp,
  macroInsertShot,
  orbitArcShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
  twoShotDialogue,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (usulan diagnosis §6.4:
// gate MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA / DALIL_NOT_CLUE2 — gate-gate itu BELUM diimplementasi;
// deklarasi ini ditulis sebagai teks terstruktur supaya gate bisa
// membacanya nanti, dan supaya reviewer manusia bisa mengaudit parity
// narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Siapa yang jalan bareng anak-anak ke musala jam 4 pagi — dan siapa yang bawa lentera di belakang?",
  theoryFirst:
    "Anak-anak main subuh-subuhan sendiri, nggak ada yang jagain (L7, diucapkan Pak RT di S13–S14).",
  clue2Reframe:
    "Sosok tinggi berlantera MUNCUL di belakang barisan (S18–S19) + suara dewasa memimpin hafalan BENAR-BENAR TERDENGAR (L9, S18) + sandal besar aus di belakang deret (S23–S24) — Clue 1 dibaca ulang: anak-anak TIDAK sendirian, ada orang dewasa yang mengawal mereka.",
  wrongGuess: "Hantu kepala rombongan (L12, S26–S27).",
  visibleRefutation:
    "Di shot yang SAMA (S26): lentera bergerak tenang di background + gema suara dewasa — hantu tidak memimpin hafalan; garam + HP TERLIHAT di tangan Pak RT; L13 narator menyebut buktinya (hafalan + sandal).",
  ctaQuestion:
    "Sandal kecil rapih, sandal besar aus... siapa yang jalan di belakang mereka?",
  evidence: ["sandal_kecil_biru", "sandal_besar_aus", "lentera_belakang", "suara_dewasa_hafalan"],
};

// [ACTING_WPS] WAIVER — per-episode, deklarasi Fase 1 revisi 90 dtk
// (alasan diajukan ke user bersama cerita ini; preseden ep 2–5: waiver
// 2,10 / 2,28 / 2,26 / 2,13 — waiver ini LEBIH BESAR dan alasannya
// struktural):
// WPS riil 1,63 < 2,3 (diukur dari words.json RIIL Fase 2; estimasi 1,54). Penyebabnya BUKAN narator lambat — narator
// id_male_doc ~2,61 kata/dtk dan dialog v3 ~1,79 kata/dtk (sama seperti
// ep 5 asli) — melainkan ~19 dtk keheningan visual yang SENGAJA tersisa
// setelah revisi 90 dtk: lead replay macro 1,5 dtk + tasbih plant 1,5 dtk
// + remind 1,0 dtk + orbit lentera 2,5 dtk + look merayap 1,0 dtk +
// banding 1,5 dtk + garis garam 2,0 dtk + ekor cutaway 1,0 dtk + kilat
// close 1,0 dtk + react sandal 0,7 dtk + ekor rombongan 0,5 dtk + jeda
// base antar-line 16×0,3 dtk. Waktu sunyi itu adalah PERBAIKAN yang user
// perintahkan (2026-12-10 13:09–13:20 WIB: "visual yang bener", "durasi
// boleh sampai 120 dtk asal jelas", "adegan bocah main petasan harus
// ditunjukkan dengan jelas") — gate WPS mengukur kata/durasi, jadi ia
// menghukum cerita yang bercerita lewat gambar. Revisi 90 dtk SUDAH
// memangkas jeda visual dari ~30 dtk ke ~19 dtk + memotong 24 kata;
// memangkas lebih jauh = membatalkan perbaikan diagnosis (clue
// readability butuh ≥1,5–2,5 dtk, aksi butuh 3–5 dtk, teks hadits ≥5 dtk).
// Alternatifnya: (a) tambah ~50 kata narasi filler supaya WPS naik — itu
// mengembalikan telling-over-showing yang user kondem; (b) potong lagi
// waktu visual — itu membatalkan perbaikan diagnosis. Rekomendasi
// koordinator: TERIMA waiver ini. Gate (scripts/qa_voice_acting.py)
// melaporkan WAIVED dengan alasan ini, bukan PASS diam-diam; wps_min 2,3
// di config/voice_direction.json TIDAK diubah. Angka WPS FINAL diukur
// ulang dari words.json RIIL Fase 2: 1,63 (estimasi 1,54).
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 remake revisi 90 dtk 2026-12-10 (user 14:34 WIB — remake dengan visual + gaya bercerita yang bener; user 13:20 WIB — durasi boleh sampai 120 dtk asal jelas; user 15:34 WIB — maksimal 90 dtk). WPS riil 1,63 vs gate 2,3 — gap 0,67. Bukan narator lambat (id_male_doc ~2,61 kata/dtk, dialog v3 ~1,79 kata/dtk, sama seperti ep 5 asli): ~19 dtk keheningan visual SENGAJA — lead replay macro + tasbih plant/remind + orbit lentera + merayap + banding + garis garam + ekor cutaway + kilat close + react sandal + jeda base antar-line — adalah perbaikan diagnosis (clue ≥1,5–2,5 dtk, aksi 3–5 dtk, teks hadits ≥5 dtk). Revisi 90 dtk sudah memangkas jeda visual ~30→~19 dtk + 24 kata; memangkas lebih jauh = membatalkan perbaikan. Menambah kata filler = telling-over-showing lagi. Preseden ep 2 (2,10), ep 3 (2,28), ep 4 (2,26), ep 5 (2,13).",
};

// [CHANNEL_PACING] WAIVER — per-episode, deklarasi Fase 2 (preseden
// [CHANNEL_RUNTIME] commit 85fcda4 + [ACTING_WPS] di atas). Voice RIIL
// lebih cepat 3,90 dtk dari estimasi Fase 1 dengan 38 shot yang SAMA —
// mean shot jatuh di bawah band BUKAN karena shot dipotong/ditambah,
// melainkan karena take 1 riil lebih cepat. Menggabung shot = merusak
// beat perbaikan diagnosis + putaran revisi yang user larang.
export const CHANNEL_PACING_WAIVER = {
  reason: "Voice RIIL Fase 2 2580f/86,00 dtk — 3,90 dtk lebih cepat dari estimasi Fase 1 2697f/89,90 dtk — dengan 38 shot yang SAMA dari cerita yang SUDAH DISETUJUI user (2026-12-10 15:52 WIB, gas Fase 2), jadi mean shot jatuh ke 2,26 dtk di bawah band channel 2,5-3,0 dtk. Menggabung shot = merusak beat perbaikan diagnosis (clue readability, banding kecil-vs-besar, orbit lentera) + putaran revisi yang user larang (jangan kebanyakan revisian — sekali jalan langsung render). Band pacing TIDAK diubah; waiver ini hanya memaafkan sisi cepat episode ini.",
};

// [ACTING_GAP] WAIVER — per-episode, deklarasi Fase 2 (preseden
// [ACTING_WPS] di atas). Keenam jeda di bawah ini BUKAN dead air tak
// sengaja — semuanya beat VISUAL yang disengaja atas perintah user +
// diagnosis: clue harus KELIHATAN tanpa narasi menimpanya. Angka diukur
// dari words.json RIIL (true silence, wav dicek gate — bukan sekadar
// word gap).
export const ACTING_GAP_WAIVER = {
  reason: "6 jeda sunyi SENGAJA (true silence, diukur dari words.json RIIL): orbit lentera 2,80 dtk + garis garam 2,30 dtk + plant tasbih 1,80 dtk + merayap 1,30 dtk + remind tasbih 1,30 dtk + kilat close 1,30 dtk — beat VISUAL perbaikan diagnosis (clue harus KELIHATAN tanpa narasi menimpanya; user 2026-12-10 13:09-13:20 WIB: visual yang bener, adegan jelas, durasi boleh sampai 120 dtk). Mengisi jeda dengan narasi = telling-over-showing yang user kondem; memangkasnya = membatalkan perbaikan diagnosis. max_gap 0,8 dtk TIDAK diubah.",
};

// [ACTING_FLAT_EMOTION] WAIVER — per-episode, deklarasi Fase 2 (preseden
// [ACTING_WPS] di atas). Narator cerita ini memang pendongeng tenang —
// ketiga emosinya low-arousal semua, jadi spread tempo struktural kecil
// dan engine mengabaikan direction. Memperbaiki butuh retake/re-direction
// — DILARANG (take 1 only, perintah user). Emosi datang dari dialog
// karakter v3, bukan dari narator.
export const ACTING_FLAT_EMOTION_WAIVER = {
  reason: "Narator id_male_doc di cerita ini pendongeng TENANG by design: 3 emosi narator (tender_soft 14,58 / deadpan 14,35 / explain_calm 13,78 huruf/dtk) semuanya low-arousal, spread tempo hanya 6% vs gate 10% — engine mengabaikan direction tempo. Memperbaiki butuh retake/re-direction — DILARANG (take 1 only, perintah user). Emosi cerita datang dari dialog karakter v3 (Pak RT, Mbak Rini, Pak Ustadz), bukan dari narator. Ambang spread TIDAK diubah.",
};

// [CHANNEL_RUNTIME] — TIDAK ADA waiver di sini lagi (dihapus revisi
// 90 dtk 2026-12-10). Alasan: keputusan (A) diterapkan — config bersama
// diperbarui ke plafon 120 dtk (config/story_formats.json
// micro_series_cliffhanger runtime 35–120 + beats 7–18 + shots 12–38;
// config/channels.json cerita.kampung runtime 50–120;
// config/voice_direction.json acting_gate max_runtime_s 72→120), sesuai
// perintah user 2026-12-10 13:20 WIB ("durasi boleh sampai MAKSIMAL
// 2 menit, asal isinya jelas"). Runtime remake ini 86,00 dtk LOLOS di
// bawah plafon 120 — tidak butuh waiver. (D) exemption remake juga
// diterapkan di gate (scripts/lib/variety_rules.mjs + FORMAT.json
// `remake_of`): HOOK/LOOK/NARRATOR repeat terhadap episode yang
// di-remake saja dibebaskan sebagai kontinuitas. Lihat SCRIPT.md
// §Rekonsiliasi untuk alasan lengkap + catatan bahwa plafon umum 90 dtk
// (bukan 120) adalah keputusan terpisah yang menunggu user. JANGAN
// kompres cerita ke 55 dtk untuk mengejar gate — itu melanggar perintah
// user.

// [BREAKDOWN] WAIVER — per-episode, deklarasi Fase 1 (preseden ep 5
// asli, story.ts BREAKDOWN_WAIVER 2026-12-10 — klaster yang SAMA).
// Audit qa_breakdown mengukur 116 pelanggaran kelas model-lingkaran
// gate (bukan cacat staging): (1) tasbih_tua di atas kotak di LOTENG
// (interior musala, y 2.6) — model lingkaran gate tidak bisa menyatakan
// isi bangunan berongga; kotak penopangnya sudah exempt via
// inside-musala, tasbih tetap on-top-of kotak (relasi primer).
// (2) Pintu + 4 prop jalan story-locked (pintu dinding tipis x -2.5 di
// luar carriageway; sandal/kembang api/pagar benda kecil di atas
// permukaan jalan, bukan penghalang) — gate XZ-only buta geometri nyata
// (Box3 + pre-viz). (3) jemuran_sarung_panjang di teras musala
// [-8.5, -20.8]: 0.39 m DI DEPAN muka musala (z -21.19), tidak menabrak
// badan — gate memodelkan musala sebagai lingkaran padat r 2.75
// sehingga apa pun di teras depan 'bertabrakan' (dist 4.06 m < 4.47 m).
// (4) [SILHOUETTE] beat 15 + 17 (dulu 13 + 15): tasbih_tua/kotak_loteng
// vs lampu_gantung_mushola 'merge' di kamera — FALSE POSITIVE: tasbih
// + kotak ada DI DALAM loteng (y 2.6, di balik dinding/atap musala),
// TIDAK TERLIHAT dari kamera luar beat-beat itu; gate memproyeksikan
// posisi 3D ke NDC tanpa oklusi, jadi benda tersembunyi 'bertabrakan'
// dengan lampu gantung yang memang di muka musala. Di layar tidak ada
// merge (tasbih/kotak tidak tampil di beat-beat itu; tampilnya di beat
// 8 + 15 lewat jendela loteng, kamera khusus). Waiver ini HANYA
// memaafkan kelas + prop yang didaftar — [SCRIPT_VISUAL_MATCH] +
// [SPEAKER_FRAMING] TIDAK di-waiver: 4 pelanggaran itu DIPERBAIKI
// (beat 7 kamera wider S14, beat 8 plant + beat 13 banding dipecah,
// beat 19 freeze di-tengah; kamera shot S25 + S37 ikut diperbaiki).
export const BREAKDOWN_WAIVER = {
  reason: "Fase 1 remake 2026-12-10 (preseden ep 5 asli): (1) tasbih_tua di atas kotak di LOTENG (interior musala, y 2.6) — model lingkaran gate tidak bisa menyatakan isi bangunan berongga. (2) Pintu + 4 prop jalan story-locked (pintu dinding tipis x -2.5 di luar carriageway; sandal/kembang api/pagar benda kecil di atas permukaan jalan, bukan penghalang) — gate XZ-only buta geometri nyata (Box3 + pre-viz). (3) jemuran_sarung_panjang — dulu di teras musala [-8.5, -20.8], 0.39 m DI DEPAN muka musala (z -21.19), tidak menabrak badan — gate memodelkan musala sebagai lingkaran padat r 2.75; preflight Fase 2 jemuran PINDAH ke teras rumah lot [-4.6, -2.5] (world.ts:1380) dan tidak lagi menyentuh lingkaran musala sama sekali. (4) [SILHOUETTE] tasbih/kotak vs lampu_gantung_mushola di beat 15 + 17 — FALSE POSITIVE: tasbih + kotak DI DALAM loteng, tidak terlihat dari kamera luar beat itu; gate proyeksi NDC tanpa oklusi. (5) sajadah_gulung — PREFLIGHT Fase 2: breakdown const diperbaiki ke posisi dunia yang SEBENARNYA [-6.3, -22.35] (dulu -20.5, bohong — dunia sudah di -22.35 sejak world build); sajadah bersandar DI MUKA musala yang digeser (front -22.6), 0.25 m di depannya, BUKAN di dalam bangunan — gate memodelkan musala sebagai lingkaran padat r 2.75 sehingga apa pun di muka 'bertabrakan' (dist 1.68 m < 3.22 m), kelas yang sama dengan (3). [SCRIPT_VISUAL_MATCH] + [SPEAKER_FRAMING] TIDAK di-waiver — diperbaiki (beat 7/8/13/19).",
  classes: ["CLEARANCE", "ROAD_RIGHT_OF_WAY", "HAZARD_ZONE", "SILHOUETTE"],
  props: ["musala", "tasbih_tua", "kotak_loteng", "lampu_gantung_mushola", "pintu_rumah_pak_rt", "sandal_kecil_biru", "sandal_besar_aus", "kembang_api_kecil", "pagar_bambu", "jemuran_sarung_panjang", "sajadah_gulung"],
};

// [PROP_READABILITY] WAIVER — per-episode, deklarasi preflight Fase 2
// (preseden pak-rt-yang-nulis-sendiri, PROP_READABILITY_WAIVERS commit
// 277ed21). Semua 10 entri di bawah TERBUKTI di preflight run 1
// (probe out/probe_props_v2.mjs + out/probe_props_v2b.mjs, real-mesh
// raycast + frame pixel count): gate membangun dunia headless TANPA GLB
// dan TANPA updateScene, lalu raycast AABB (Box3) — bukan mesh nyata —
// sehingga (a) prop di balik AABB hedge/rumah padat dilaporkan tak
// terlihat padahal mesh-nya CLEAR, (b) grup GLB kosong dilaporkan tak
// terlihat padahal GLB di-preload di render nyata. bungkus_kurma TIDAK
// di-waiver di sini: toggle-nya diperbaiki (world.ts shotId <= 2).
// sandal_kecil_biru TIDAK bisa di-waiver (check-nya PROP_FEATURE, bukan
// PROP_NEVER_VISIBLE) — tetap merah, lihat laporan preflight.
export const PROP_READABILITY_WAIVERS = [
  {
    prop: "sandal_besar_aus",
    check: "PROP_NEVER_VISIBLE",
    reason: "Headless GLB artifact: gate tidak me-load GLB, grup sandal_besar_aus + sandal_besar_aus_wear terdampar di world origin (0,0,0) tanpa mesh; di render nyata pasangan ini di SANDAL_BESAR_POS [0.5, 0, -11.0] (GLB di-preload, RombonganGelapSubuhV2.tsx:295) dan dibidik macro S23/S24. Verifikasi di stills cloud.",
  },
  {
    prop: "sajadah_gulung",
    check: "PROP_NEVER_VISIBLE",
    reason: "False positive AABB: gate-AABB terhalang yard AABB rumah jalan, tapi real-mesh raycast centre/top/bottom CLEAR di S15 f919/f898 (10 frame real-clear, 631 px di S15 f919).",
  },
  {
    prop: "rak_sandal_santri",
    check: "PROP_NEVER_VISIBLE",
    reason: "False positive AABB: gate-clear 0 frame, real-mesh CLEAR 5 frame — S4 f178/f203/f227 (151-159 px) dan S32 f2097 / S33 f2106 (258 px di S27).",
  },
  {
    prop: "jemuran_sarung_panjang",
    check: "PROP_NEVER_VISIBLE",
    reason: "False positive AABB: real-mesh centre+top CLEAR di S7 f412 (355 px) dan S18 f1035; gate-AABB memblokir semua frame. Prop di teras musala [-4.6, -2.5] (breakdown const diperbaiki preflight).",
  },
  {
    prop: "tangga_cuci_kali",
    check: "PROP_NEVER_VISIBLE",
    reason: "Set dressing by design: di tepi timur kali [4.05, 0, -0.8], tidak ada shot yang membingkai tepi timur kali — bukan prop cerita. Kandidat de-registrasi di episode berikut, bukan di sini.",
  },
  {
    prop: "tasbih_tua",
    check: "PROP_NEVER_VISIBLE",
    reason: "False positive AABB: gate-AABB terhalang yard AABB; real-mesh centre+top CLEAR di S30 f1879/f1893 (66 px) dan S15 f939 (6 frame real-clear; bottom point menyerempet sill bay-nya sendiri, wajar).",
  },
  {
    prop: "kotak_loteng",
    check: "PROP_NEVER_VISIBLE",
    reason: "Sengaja tersembunyi by design: kotak DI DALAM shell musala padat (loteng.visible = false, world.ts updateScene) — misteri semusim, dibuka pas awal Ramadan; yang terlihat episode ini tasbih di atas tutupnya (clue), bukan kotaknya.",
  },
  {
    prop: "papan_subuh",
    check: "PROP_NEVER_VISIBLE",
    reason: "False positive AABB: real-mesh centre+top CLEAR di semua 8 frame px>=40 (1072 px di S32 f2097); gate-AABB terhalang grup STREET padahal wStreet.visible=false di shot cutaway.",
  },
  {
    prop: "dudukan_papan",
    check: "PROP_NEVER_VISIBLE",
    reason: "Self-occlusion di joint: real ray menyerempet slab dasar rig cutaway sendiri (0.25 m di depan pedestal); papan di komposisi yang sama 1072 px real-clear. Verifikasi pedestal terbaca di bawah papan di stills cloud.",
  },
  {
    prop: "lampu_gantung_mushola",
    check: "PROP_NEVER_VISIBLE",
    reason: "FIX R2 (10th entry): set dressing by design — lampu gantung muka musala [-6.8, 2.12, -21.2], bukan prop cerita (tidak ada di requiredInFrameProps beat mana pun). Pre-R2 ia lolos hanya kebetulan di tepi ekstrem frame S8 (ndc -0.92, tepat 40 px) dan S34 (ndc -0.99); reframe S8 R2 (two-shot dipusatkan ke Rini + Pak RT — fix saksi setengah tertutup) mengeluarkannya dari frame, dan melebarkan S8 ke fov 48 hanya mengembalikan centre ke -0.98 pada 36 px (< 40). Lampu + tasbih tidak muat bersama dalam satu frame S15 (terpisah ~35° dari kamera S15, fov horizontal 25,6°). Cahaya hangatnya tetap menerangi muka musala (PointLight [-6.8, 2.0, -21.2], range 7 m). Verifikasi glow-nya di stills cloud S15/S30.",
  },
];

// [STILLS_CHECKLIST] WAIVERS — per-episode, deklarasi R2 2026-12-10
// (preseden: SHOT_CONTRAST_WAIVERS L-MUS-017; bentuk { shot, check,
// reason } mengikuti OCCLUSION_WAIVERS di pak-rt-yang-nulis-sendiri).
// CATATAN: scripts/qa_stills_checklist.mjs TIDAK membaca konstanta ini —
// deklarasi ini dokumentasi + jejak audit; render memakai
// --user-override. Hanya memaafkan 4 check yang didaftar di bawah;
// check lain di shot yang sama tetap hard FAIL (S35
// hero_prop_fully_visible dan S38 no_pole_tip_at_edge TIDAK di-waiver).
// Threshold check TIDAK diubah; verdict dilaporkan WAIVED, bukan PASS.
export const STILLS_CHECKLIST_WAIVERS = [
  {
    shot: 21,
    check: "hero_visible",
    reason: "Staging back-view OTS SENGAJA (shot 21, f1254-1340): Pak RT hanya punggung + peci hitam di kiri, TIDAK menutupi rombongan — rombongan 4-5 anak + sosok berlantera (lentera menyala di tangan) terlihat jelas di s_1258/s_1297/s_1335. Wajah Pak RT memang tidak terlihat di shot ini; itu staging, bukan oklusi. Checklist R2 f1297 FAIL literal (wajah tidak terlihat) dimaafkan.",
  },
  {
    shot: 32,
    check: "subject_visible",
    reason: "Close-up dalil SENGAJA (shot 32, f1961-2104): semua teks terbaca penuh di s_2032 — 'DALAM JAMINAN ALLAH', 'barangsiapa shalat Subuh, ia berada dalam jaminan Allah.', 'HR MUSLIM 657' — subtitle 'Subuh,' hanya menimpa latar papan, bukan teks dalil. Papan utuh tampil di shot berikut, S33 s_2119 (S33 subject_visible PASS f2119). Papan terpotong tepi kiri/kanan/bawah di S32 adalah framing close-up, bukan subjek hilang.",
  },
  {
    shot: 35,
    check: "hero_prop_textured",
    reason: "Burst kembang api adalah prop EFEK CAHAYA (shot 35, f2252-2282): starburst putih menyala + gagang cokelat di s_2267/s_2279 — permukaan polos/halus adalah sifat efek cahaya, check tekstur (bump/kerut/serat, L-MUS-044) tidak berlaku seperti prop padat. Hanya check ini yang di-waiver; hero_prop_fully_visible S35 (gagang terpotong tepi bawah, tanpa tangan di frame) TIDAK di-waiver.",
  },
  {
    shot: 37,
    check: "no_pole_tip_at_edge",
    reason: "Tiang gelap + kuning di trotoar S37 (f2367-2480): alas kedua tiang terlihat di s_2373/s_2423/s_2473 dan tiang terbaca jelas sebagai tiang jalanan — bukan ujung hitam misterius di tepi atas yang dijaga check ini (L-MUS-010); di s_2373 tiang gelap tampil utuh ujung+alas. Ujung atas tiang kuning memang keluar tepi atas di s_2423/s_2473 — itulah yang dimaafkan. Hanya S37; S38 no_pole_tip_at_edge (f2485, alas tidak terlihat) TIDAK di-waiver.",
  },
];

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const PAK_RT_DOOR: [number, number, number] = [-2.5, 0, -6.0];
export const BUDI_POS: [number, number, number] = [-2.5, 0.15, -6.3];
// FIX R2 (S3): Budi staged 0.75 m EAST of the door in shot 3 only — at
// BUDI_POS he is collinear directly behind Pak RT from the OTS camera
// and his face is invisible (stills s_147). The cameraFor case 3 aims
// at this staged position, not BUDI_POS.
export const BUDI_S3_POS: [number, number, number] = [-1.75, 0.15, -6.4];
// FIX R2 (S8/S9): Rini was staged at [-3.2,-6.6] — INSIDE the porch,
// west of the front wall, near-collinear behind Pak RT from the south
// camera (bearing separation ~4° vs head widths ~6-10°): S8 half-hidden
// behind Pak RT, S9 face clipped at the right edge (stills s_494/s_565).
// New position: porch apron east edge, clear of the door leaf (x≈-3.0)
// and of the front wall, with a clear sightline from the south.
export const MBAK_RINI_POS: [number, number, number] = [-1.9, 0, -6.3];
export const MUSALA_POS: [number, number, number] = [-6.0, 0, -24.0];
export const LANTERN_POS: [number, number, number] = [1.5, 0, -12.0];
export const PAK_RT_STREET: [number, number, number] = [0.0, 0, -9.0];
export const PAK_RT_FENCE: [number, number, number] = [-1.2, 0, -12.8];
// FIX R2 (S29/S31): Pak RT sits/slips 0.8 m EAST of the fence line —
// at PAK_RT_FENCE he stands IN the fence line and the bamboo poles
// cover ~55% of his face (stills s_1927, s_1815). Same spot for both
// shots: he slips at the line, then sits beside it.
export const PAK_RT_SIT_POS: [number, number, number] = [-0.4, 0, -12.5];
export const TASBIH_POS: [number, number, number] = [-6.0, 2.6, -24.0];
export const PAPAN_SUBUH_POS: [number, number, number] = [1.0, 1.2, -2.5];
export const SANDAL_KECIL_POS: [number, number, number] = [-1.0, 0.15, -10.0];
export const SANDAL_BESAR_POS: [number, number, number] = [0.5, 0.15, -11.0];
export const KEMBANG_API_POS: [number, number, number] = [-0.6, 0.3, -10.8];

export const TOTAL = 2580; // 86.00 dtk @ 30fps (RIIL Fase 2 — retime dari words.json RIIL take 1, 2026-12-10; 137 kata aligner / 136 kata script, mean shot 2.26 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (19 beats = 17 voice lines + 2 silent
// visual beats: 8 = tasbih plant, 13 = banding kecil-vs-besar; 38 shots).
// Silent inserts attach to the nearest line beat (shot 1→1 replay hook,
// shot 11→6 react, shot 15→8 tasbih plant, shot 19→10 figure closer,
// shot 22→11 look, shot 25→13 banding, shot 30→15 tasbih remind,
// shot 35→17 sparkler close). Nomor shot di sini = id tabel SHOTS.
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 4, 8: 5, 9: 5, 10: 6,
  11: 6, 12: 6, 13: 7, 14: 7, 15: 8, 16: 9, 17: 9, 18: 10, 19: 10, 20: 11,
  21: 11, 22: 11, 23: 12, 24: 12, 25: 13, 26: 14, 27: 14, 28: 14, 29: 15,
  30: 15, 31: 16, 32: 16, 33: 16, 34: 17, 35: 17, 36: 18, 37: 19, 38: 19,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 45, light: "night", scene: "jalan_gelap", subject: "bungkus_kurma" },
  { id: 2, a: 45, b: 120, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 120, b: 175, light: "night", scene: "jalan_gelap", subject: "budi", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 175, b: 230, light: "night", scene: "jalan_gelap", subject: "budi", transition: "dissolve", dissolveFrames: 8 },
  { id: 5, a: 230, b: 382, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 382, b: 410, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 410, b: 458, light: "night", scene: "jalan_gelap", subject: "rombongan", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 458, b: 531, light: "night", scene: "jalan_gelap", subject: "mbak_rini", transition: "dissolve", dissolveFrames: 12 },
  { id: 9, a: 531, b: 599, light: "night", scene: "jalan_gelap", subject: "mbak_rini", transition: "dissolve", dissolveFrames: 8 },
  { id: 10, a: 599, b: 681, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 681, b: 755, light: "night", scene: "jalan_gelap", subject: "sandal_kecil", transition: "dissolve", dissolveFrames: 12 },
  { id: 12, a: 755, b: 776, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 776, b: 837, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 837, b: 896, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 896, b: 941, light: "night", scene: "jalan_gelap", subject: "tasbih_tua", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 941, b: 987, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 987, b: 1032, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 18, a: 1032, b: 1084, light: "night", scene: "jalan_gelap", subject: "rombongan", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1084, b: 1159, light: "night", scene: "jalan_gelap", subject: "lentera", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1159, b: 1254, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1254, b: 1340, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1340, b: 1370, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1370, b: 1426, light: "night", scene: "jalan_gelap", subject: "sandal_besar", transition: "dissolve", dissolveFrames: 12 },
  { id: 24, a: 1426, b: 1479, light: "night", scene: "jalan_gelap", subject: "sandal_besar", transition: "dissolve", dissolveFrames: 8 },
  { id: 25, a: 1479, b: 1524, light: "night", scene: "jalan_gelap", subject: "sandal_kecil", transition: "dissolve", dissolveFrames: 12 },
  { id: 26, a: 1524, b: 1621, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 27, a: 1621, b: 1707, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 28, a: 1707, b: 1767, light: "night", scene: "jalan_gelap", subject: "garam_hantu", transition: "dissolve", dissolveFrames: 12 },
  { id: 29, a: 1767, b: 1864, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 30, a: 1864, b: 1894, light: "night", scene: "jalan_gelap", subject: "tasbih_tua", transition: "dissolve", dissolveFrames: 12 },
  { id: 31, a: 1894, b: 1961, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 32, a: 1961, b: 2104, light: "day", scene: "cutaway_subuh", subject: "papan_subuh", transition: "dissolve", dissolveFrames: 12 },
  { id: 33, a: 2104, b: 2134, light: "day", scene: "cutaway_subuh", subject: "papan_subuh", transition: "dissolve", dissolveFrames: 8 },
  { id: 34, a: 2134, b: 2252, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 35, a: 2252, b: 2282, light: "night", scene: "jalan_gelap", subject: "kembang_api_kecil", transition: "dissolve", dissolveFrames: 12 },
  { id: 36, a: 2282, b: 2367, light: "night", scene: "jalan_gelap", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 37, a: 2367, b: 2480, light: "day", scene: "jalan_gelap", subject: "sandal_kecil", transition: "dissolve", dissolveFrames: 12 },
  { id: 38, a: 2480, b: 2580, light: "day", scene: "jalan_gelap", subject: "sandal_kecil", transition: "dissolve", dissolveFrames: 8 },
];

export const KICKS: Kick[] = [
  // L-MUS-045: kick ep 4 (offset 0,028-0,05 m) TIDAK TERLIHAT di video
  // final — amp di bawah kemungkinan juga sub-visible; VERIFIKASI di
  // pre-viz, jangan naikkan amp membabi buta tanpa cek. Timing: kick
  // TIDAK BOLEH ketutup dissolve dan TIDAK BOLEH mulai <10 frame sebelum
  // akhir video.
  { t: 2.03, amp: 0.04, dur: 6, motivation: "Hook: Pak RT terkejut saat sadar Budi yang naruh kurma — kamera menghentak untuk menjual keterkejutan itu." }, // Punch: "Budi?!" — S2 (f61, sesudah dissolve masuk S2 berakhir f57)
  { t: 51.47, amp: 0.05, dur: 7, motivation: "Tebakan salah: Pak RT yakin hantu kepala rombongan — kamera menghentak karena gasp yakinnya, tepat sebelum gambar membantahnya." }, // Punch: "Pasti hantu!" — S26 (f1544, sesudah dissolve masuk S26 berakhir f1536; DIGESER dari anchor kata "hantu" +0,07 dtk karena voice riil lebih cepat — kata "hantu" mulai DI DALAM dissolve; kick tetap di dalam kata "hantu")
  { t: 71.67, amp: 0.05, dur: 7, motivation: "Re-hook: cahaya hantu tiba-tiba ternyata kembang api — kamera menghentak mengikuti reaksi kaget Pak RT." }, // Re-hook punch: "DOR!" — S34 (f2150, sesudah dissolve masuk S34 berakhir f2146; DIGESER dari anchor "DOR!" -0,04 dtk karena voice riil lebih cepat — "DOR!" berakhir DI DALAM dissolve; kick jatuh di awal kata "Cahaya", masih di line L15 yang sama)
];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 7.0, focus: () => [BUDI_POS[0], 0.15, BUDI_POS[2]] }, // S1 macro bungkusan (replay ep 4)
  { f: 45, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.45, PAK_RT_DOOR[2]] }, // S2 reveal Budi + Pak RT
  { f: 120, cInf: 9.0, focus: () => [BUDI_S3_POS[0], 1.1, BUDI_S3_POS[2]] }, // S3a Budi over-shoulder CU (FIX R2: Budi staged east, see BUDI_S3_POS)
  { f: 175, cInf: 9.0, focus: () => [BUDI_POS[0], 1.1, BUDI_POS[2]] }, // S3b Budi CU
  { f: 230, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S4 Pak RT chuckles CU
  { f: 382, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S5 LOOK Pak RT
  { f: 410, cInf: 10.0, focus: () => [1.0, 1.2, -10.0] }, // S6 SEEN rombongan wide
  { f: 458, cInf: 9.0, focus: () => [-2.2, 1.4, -6.15] }, // S7 Mbak Rini + Pak RT two-shot (FIX R2: focus = two-shot midpoint, Rini moved to MBAK_RINI_POS)
  { f: 531, cInf: 9.0, focus: () => [MBAK_RINI_POS[0], 1.4, MBAK_RINI_POS[2]] }, // S8 Mbak Rini menunjuk CU
  { f: 599, cInf: 9.0, focus: () => [-1.0, 0.9, -10.0] }, // S9 LOOK Pak RT jongkok
  { f: 681, cInf: 7.0, focus: () => [SANDAL_KECIL_POS[0], 0.15, SANDAL_KECIL_POS[2]] }, // S10 macro deret sandal biru
  { f: 755, cInf: 9.0, focus: () => [-1.0, 1.0, -10.0] }, // S11 REACT ambil satu sandal
  { f: 776, cInf: 9.0, focus: () => [PAK_RT_STREET[0], 1.35, PAK_RT_STREET[2]] }, // S12a teori MCU
  { f: 837, cInf: 10.0, focus: () => [-0.5, 1.0, -10.0] }, // S12b teori wider
  { f: 896, cInf: 7.0, focus: () => [-5.53, 2.5, -22.55] }, // S13 tasbih plant (jendela loteng) — FIX R2: focus = ACTUAL beads in the bay, not TASBIH_POS (1.55 m behind the beads); cInf 9→7 sharpens the macro
  { f: 941, cInf: 10.0, focus: () => [PAK_RT_FENCE[0], 1.3, PAK_RT_FENCE[2]] }, // S14a ngumpet wide
  { f: 987, cInf: 9.0, focus: () => [PAK_RT_FENCE[0], 1.3, PAK_RT_FENCE[2]] }, // S14b ngumpet peek CU
  { f: 1032, cInf: 10.0, focus: () => [1.0, 1.2, -10.0] }, // S15 rombongan lewat wide + sosok
  { f: 1084, cInf: 9.0, focus: () => [LANTERN_POS[0], 1.4, LANTERN_POS[2]] }, // S16 sosok closer (lentera)
  { f: 1159, cInf: 9.0, focus: () => [PAK_RT_FENCE[0], 1.3, PAK_RT_FENCE[2]] }, // S17a Pak RT bisik CU
  { f: 1254, cInf: 9.0, focus: () => [LANTERN_POS[0], 1.4, LANTERN_POS[2]] }, // S17b over-shoulder ke rombongan
  { f: 1340, cInf: 9.0, focus: () => [-0.9, 1.1, -12.4] }, // S18 LOOK merayap ke titik sosok (FIX R2: focus = Pak RT's kneeling head mid-path, not the look target)
  { f: 1370, cInf: 7.0, focus: () => [SANDAL_BESAR_POS[0], 0.15, SANDAL_BESAR_POS[2]] }, // S19a macro sandal besar
  { f: 1426, cInf: 7.0, focus: () => [SANDAL_BESAR_POS[0], 0.15, SANDAL_BESAR_POS[2]] }, // S19b macro closer (aus)
  { f: 1479, cInf: 9.0, focus: () => [-0.2, 0.4, -10.5] }, // S20 banding kecil vs besar
  { f: 1524, cInf: 9.0, focus: () => [PAK_RT_FENCE[0], 1.3, PAK_RT_FENCE[2]] }, // S21a tebakan salah
  { f: 1621, cInf: 9.0, focus: () => [PAK_RT_FENCE[0], 1.3, PAK_RT_FENCE[2]] }, // S21b tebakan salah tighter
  { f: 1707, cInf: 7.0, focus: () => [-1.0, 0.05, -11.5] }, // S22 garis garam ditabur
  { f: 1767, cInf: 9.0, focus: () => [-0.4, 1.4, -12.5] }, // S23 terpeleset (FIX R2: focus = Pak RT at PAK_RT_SIT_POS, standing-height head in fall mode)
  { f: 1864, cInf: 7.0, focus: () => [-5.53, 2.5, -22.55] }, // S24 tasbih remind (kilau) — FIX R2: same as f896 (actual beads, cInf 7)
  { f: 1894, cInf: 9.0, focus: () => [PAK_RT_FENCE[0], 1.3, PAK_RT_FENCE[2]] }, // S25a Pak RT menunggu (tanya dalil)
  { f: 1961, cInf: 8.5, focus: () => [PAPAN_SUBUH_POS[0], 1.2, PAPAN_SUBUH_POS[2]] }, // S25b cutaway 1
  { f: 2104, cInf: 8.5, focus: () => [PAPAN_SUBUH_POS[0], 1.2, PAPAN_SUBUH_POS[2]] }, // S26 cutaway 2
  { f: 2134, cInf: 9.0, focus: () => [PAK_RT_STREET[0], 1.35, PAK_RT_STREET[2]] }, // S27 kilat kembang api wide
  { f: 2252, cInf: 7.0, focus: () => [-0.65, 0.6, -11.3] }, // S28 kilat close (FIX R2: focus = midway sparkler tip / kids' faces, not KEMBANG_API_POS ground point)
  { f: 2282, cInf: 9.0, focus: () => [PAK_RT_STREET[0], 1.35, PAK_RT_STREET[2]] }, // S29 reaksi Pak RT
  { f: 2367, cInf: 9.0, focus: () => [-0.5, 0.6, -10.5] }, // S30 FREEZE wide (fajar)
  { f: 2480, cInf: 9.0, focus: () => [-0.5, 0.4, -10.5] }, // S31 FREEZE push-in
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 REPLAY MACRO BUNGKUSAN EP 4 (f0-45): komposisi SAMA dengan
      // ep4_f377 (macro bungkusan "BUAT PAK RT" ep 4) — 3 kurma + tali
      // rafia + label memenuhi frame. Inilah kwitansi visual: penonton
      // ep 4 langsung mengenali gambar kemarin. Tanpa kata (gasp audio
      // mulai f~40). Overlay "KAMPUNG RAMADHAN" (f0-24).
      return driftCam(
        fullCam(macroInsertShot({ target: [BUDI_POS[0], 0.15, BUDI_POS[2]], offset: [0, 0.35, 1.7], fov: 42 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 2:
      // S2 REVEAL (f45-120): SATU detail berubah — tangan kecil Budi
      // meletakkan bungkusan di anak tangga; Budi jongkok, Pak RT
      // menjulang di pintu. L1: "[gasps] Budi?! Kamu yang naruh
      // kurma?!" — gasp + teks layar "TERNYATA... BUDI?!".
      return driftCam(
        fullCam({ pos: [-1.0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 3:
      // S3a Budi over-shoulder (f120-175): L2 pengakuan (narator VO) —
      // Budi malu-malu, koko + peci rapih; bahu Pak RT di tepi frame.
      // FIX R2 (stills s_147): overShoulderShot put Budi DIRECTLY behind
      // Pak RT (BUDI_POS is 0.3 m north of PAK_RT_DOOR on the same
      // bearing) — his face was invisible, Pak RT's back covered ~70%
      // of the frame. Root fix: Budi is staged 0.75 m EAST in this shot
      // only (world.ts, BUDI_S3_POS) and the camera is explicit, aimed
      // BETWEEN the two heads (look [-2.15,1.2,-6.35], fov 48) — Pak RT
      // head ndc -0.44, Budi face ndc +0.54, verified /tmp/camcheck.mjs.
      return driftCam(
        fullCam({ pos: [-2.92, 1.6, -4.0], look: [-2.15, 1.2, -6.35], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S3b Budi CU (f175-230): tighter — Budi menunduk malu, mengangguk
      // pelan. L2 berlanjut (narator VO). Perubahan ukuran shot di
      // tengah line = perubahan visual tiap ~3 dtk.
      // sideOffset 0.95 (was 0.6, preflight 2026-12-10): cut 3→4 di bawah
      // ambang gate (angle 24°) — 0.95 -> angle ~31°, Budi tetap in frame.
      // 1.1 dan 1.0 dicoba dulu tapi memotong kotak kepala Pak RT (passive
      // partner) di ujung shot: [PASSIVE_FRAMING_BOX] corner ndc -1.01 /
      // -0.97 vs limit 0.96; 0.95 menjaga corner di dalam frame.
      return speakerCloseShot({ speakerBase: BUDI_POS, dist: 2.2, fov: 38, sideOffset: 0.95, headHeight: 0.95, progress: u, t: f });
    case 5:
      // S4 Pak RT chuckles CU (f230-382): L3 komedi C1 — "[chuckles]
      // Saya interogasi satu kampung... ternyata anak sembilan tahun!"
      // — CU, ejek diri. Kamera 35° timur-selatan (3/4 view).
      return speakerCloseShot({ speakerBase: PAK_RT_DOOR, dist: 2.8, fov: 40, sideOffset: 1.2, progress: u, t: f });
    case 6:
      // S5 LOOK (f382-410): Pak RT menoleh ke jalan, mata membesar —
      // dia mendengar sesuatu. L4 mulai: "[gasps] Rombongan apa jam
      // empat pagi?!" — look, SEBELUM seen.
      return speakerCloseShot({ speakerBase: PAK_RT_DOOR, dist: 2.6, fov: 42, sideOffset: -0.8, progress: u, t: f });
    case 7: {
      // S6 SEEN rombongan wide (f410-458): yang dilihat Pak RT —
      // rombongan gelap (anak-anak rapih) jalan KE ARAH kamera, cahaya
      // lentera hangat di BELAKANG barisan (baru glow-nya yang terbaca;
      // sosoknya jelas di S18–S19). L4 berlanjut (voice-over rombongan).
      // Teks layar "ROMBONGAN APA JAM 4 PAGI?".
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [1.0, 0, lerp(-8.0, -12.0, walkU)],
        offset: [2.0, 2.0, -5.0],
        lookOffset: [0, 1.1, -0.3],
        fov: 46,
        t: f,
      });
    }
    case 8:
      // S7 two-shot saksi (f458-531): Mbak Rini TERLIHAT berbisik ke
      // Pak RT (L5: "Tiga subuh berturut-turut, Pak RT...") — two-shot,
      // dia menunjuk ke arah rombongan. Perbaikan diagnosis: saksi
      // tidak lagi off-screen.
      // FIX R2 (stills s_494): Rini staged at [-3.2,-6.6] stood INSIDE
      // the porch behind Pak RT (half her face hidden). She now stands
      // at MBAK_RINI_POS [-1.9,-6.3] (porch apron east edge); leftChar
      // is Pak RT (west, screen-left), rightChar is Rini (east).
      return twoShotDialogue({
        leftChar: PAK_RT_DOOR,
        rightChar: MBAK_RINI_POS,
        fov: 42,
        t: f,
      });
    case 9:
      // S8 Mbak Rini menunjuk CU (f531-599): tighter — jarinya menunjuk
      // ke jalan, wajahnya serius-berbisik. L5 berlanjut ("...selalu
      // sebelum azan, ke arah musala!"). Eyeline-nya = arah rombongan.
      // FIX R2 (stills s_565): dist 2.4 + sideOffset 0.9 pushed her
      // face to the right edge (clipped). dist 2.8 + fov 44 + sideOffset
      // 0.5 centers her (face ndc -0.09, pointing hand ndc +0.77).
      return speakerCloseShot({ speakerBase: MBAK_RINI_POS, dist: 2.8, fov: 44, sideOffset: 0.5, progress: u, t: f });
    case 10:
      // S9 LOOK Pak RT jongkok (f599-681): Pak RT jongkok di pinggir
      // jalan, menunjuk ke tanah. L6 mulai: "Sandal jepit biru...
      // berbaris rapih." — look, SEBELUM macro.
      return driftCam(
        fullCam({ pos: [-0.3, 1.0, -7.5], look: [-1.0, 0.52, -10.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 11:
      // S10 MACRO deret sandal biru (f681-755): 3 PASANG sandal jepit
      // BIRU Mint berbaris rapih (6 sandal, bertekstur, mengisi ≥25%
      // lebar frame) + jejak kaki kecil di sampingnya. L6 berlanjut
      // ("Satu... dua... tiga pasang."). L-035: TIDAK ADA aktor di
      // antara kamera macro dan sandal.
      return driftCam(
        fullCam(macroInsertShot({ target: [-1.0, 0.15, -10.0], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S11 REACT ambil satu sandal (f755-776): Pak RT mengangkat satu
      // sandal biru, membaliknya, wajah close-up — dia menghitung dan
      // sadar: ini sandal anak-anak, rapih. Tanpa kata baru (ekor L6).
      // Build note Fase 2 (DIPERBAIKI FIX R2): the GLB-held-sandal design
      // FAILED — the GLB sat on the ground at [-1.0,0,-10.0], invisible
      // in the CU (stills s_765), and a 3D handheld prop violates
      // [V3.3_HANDHELD_2D_ONLY] (AGENTS.md: handheld props are 2D
      // HeldProps welded to the wrist). The lifted sandal is now a 2D
      // HeldProp (SANDAL_HAND_PROP, world.ts) at his wrist with pose
      // "two_hand_hold"; the GLB is gated off in this shot.
      // FIX R2b (pre-viz pv_765): the default headHeight 1.48 aims at
      // STANDING head height, but he KNEELS (head ~1.15 m) — the CU
      // framed only the (huge toon) face and cut the hands + sandal
      // off at the bottom edge. headHeight 1.15 aims at the kneeling
      // head: face stays big, chest + both hands + sandal enter the
      // frame (wrist ~0.7 m, ndc y ~-0.4). DOF stop f755 already
      // focuses y 1.0 — no DOF change needed.
      // FIX R2d (pre-viz pv_765 re-render): headHeight alone did NOT
      // bring the sandal in — the two_hand_hold wrist sits ~0.5 m to
      // his LEFT (frame right), outside the 0.42 m half-width of
      // dist 2.2 / fov 40; only a blue sliver showed at the right
      // edge. dist 2.9 / fov 44 widens the half-width to ~0.64 m
      // (sandal ndc ~+0.78) while the face stays a solid CU (~22%).
      return speakerCloseShot({ speakerBase: [-1.0, 0, -10.0], dist: 2.9, fov: 44, headHeight: 1.15, progress: u, t: f });
    case 13:
      // S12a teori MCU (f776-837): L7 TEORI PERTAMA, diucapkan
      // eksplisit: "Pasti anak-anak main subuh-subuhan sendiri! Nggak
      // ada yang jagain!" — MCU, yakin. Teori ini yang akan dibatalkan
      // Clue 2.
      // FIX R2d (preflight qa_shot_contrast): the S12 widening (dist
      // 2.9 / fov 44, sandal must stay in frame) made 12→13 nearly
      // identical (size x1.03, aim 0.72 < 0.8). Punch S13 in to dist
      // 1.9 — a tighter emphatic CU that fits the "yakin" delivery
      // and restores size x1.40 vs S12.
      return speakerCloseShot({ speakerBase: PAK_RT_STREET, dist: 1.9, fov: 42, progress: u, t: f });
    case 14:
      // S12b teori wider (f837-896): wider — deret sandal biru di
      // foreground bawah frame, Pak RT di belakangnya. L7 berlanjut.
      // Gambarnya: teori + buktinya dalam satu frame.
      // DIPERBAIKI Fase 1 (qa_breakdown [SILHOUETTE] beat 7): kamera
      // lama [2.5, 1.6, -6.5] membuat sajadah_gulung + tangga_cuci_kali
      // (latar jauh barat-utara) merge di frame (ndcDx 0,056 < 0,08);
      // geser ke x 3,2 (ndcDx 0,103, diverifikasi /tmp/camtest.mjs) —
      // speaker + deret tetap PASS.
      return driftCam(
        fullCam({ pos: [3.2, 1.6, -6.5], look: [-0.5, 1.0, -10.0], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15:
      // S13 TASBIH PLANT (f896-941): Pak RT berjalan melewati teras
      // musala; kamera tilt up ke jendela loteng — DI DALAMNYA: kotak
      // tua + tasbih di atas tutupnya, terlihat 1,5 dtk. Pak RT TIDAK
      // menyadarinya (penonton yang melihat — superior knowledge).
      // Surface job: kamera mengikuti Pak RT menuju musala. Tanpa kata.
      // FIX R2 (stills s_918): the old camera aimed at TASBIH_POS
      // [-6.0,2.6,-24.0] but the beads sit in the bay at
      // [-5.53,2.35,-22.51] — 1.55 m in front of the aim point, so the
      // tasbih was small and off-focus. Camera now aims at the bay.
      // FIX R2b (preflight): the first R2 camera (y 1.95) put its
      // centre ray through the musala eave — qa_sightline/qa_occlusion
      // FAILED (20 fails, S15/S30 only; baseline pre-fix: 0 fails).
      // A low camera (y 1.6) clears the REAL raycast (qa_sightline
      // PASS) but still fails the AABB gate: the ray grazes the
      // sloped-roof slab AABB c6m20 (y 2.37-2.57, z -22.13..-16.51) —
      // the real roof triangles at that (x,z) sit ABOVE the ray, so it
      // is an AABB over-approximation, same class as the
      // PROP_READABILITY AABB false positives. Root fix, not a waiver:
      // aim at the loop's LOWER half (y 2.35) from y 1.5 — the
      // centre/eyes/mouth/chin rays then stay UNDER the slab's bottom
      // (max y 2.35 < 2.37) for their whole length, so the AABB gate
      // passes too; only the crown ray (+0.27) still grazes the slab
      // (1/5 = warn, not fail). Loop still ~19% of frame height.
      return driftCam(
        fullCam({ pos: [-4.3, 1.5, -19.3], look: [-5.53, 2.35, -22.55], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S14a ngumpet wide (f941-987): Pak RT ngumpet di balik pagar,
      // sarung di kepala (komedi C4 VISUAL). L8 berbisik: "Kalau memang
      // sendirian... saya tunggu di sini. Saya lihat sendiri!"
      return driftCam(
        fullCam({ pos: [0.5, 1.5, -10.0], look: [-1.2, 1.0, -12.8], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 17:
      // S14b ngumpet peek CU (f987-1032): tighter — Pak RT mengintip
      // di atas pagar, mata waspada. L8 berlanjut.
      return speakerCloseShot({ speakerBase: PAK_RT_FENCE, dist: 2.4, fov: 40, sideOffset: 0.5, progress: u, t: f });
    case 18: {
      // S15 rombongan lewat wide + sosok (f1032-1084): rombongan lewat
      // di depan tempat Pak RT ngumpet — dan DI BELAKANG barisan:
      // SOSOK TINGGI berlantera, MUNCUL di frame (siluet backlit,
      // wajah TIDAK dikenali — jawaban tetap ep 6). L9: suara dewasa
      // memimpin hafalan, "Qul huwallahu ahad..." + anak-anak menggema.
      const walkU = clamp01((f - s.a) / Math.max(1, s.b - s.a));
      return followTrackShot({
        actorPos: [1.0, 0, lerp(-8.0, -12.0, walkU)],
        offset: [2.0, 2.0, -5.0],
        lookOffset: [0, 1.1, -0.3],
        fov: 46,
        t: f,
      });
    }
    case 19:
      // S16 sosok closer (f1084-1159): ORBIT ARC mengelilingi sosok
      // berlantera — lentera DI TANGANNYA, di belakang barisan; langkah
      // pelan penjaga; cahaya hangat. Gema hafalan berlanjut (ambience).
      // Tanpa kata — penonton diberi 2,5 dtk untuk menyerap bukti ini.
      return orbitArcShot({
        center: [LANTERN_POS[0], 0, LANTERN_POS[2]],
        radius: 3.5,
        height: 1.65,
        startDeg: -35,
        endDeg: 35,
        progress: u,
        fov: 44,
        lookYOffset: 1.4,
        t: f,
      });
    case 20:
      // S17a Pak RT bisik CU (f1159-1254): reaksi — teori retak di
      // wajahnya. L10 berbisik: "Suara dewasa... lentera di belakang...
      // jalannya pelan. Jadi mereka nggak sendirian?"
      return speakerCloseShot({ speakerBase: PAK_RT_FENCE, dist: 2.4, fov: 40, sideOffset: -0.6, progress: u, t: f });
    case 21:
      // S17b over-shoulder ke rombongan (f1254-1340): dari balik bahu
      // Pak RT — rombongan menjauh, lentera di belakang. L10 berlanjut.
      // Penonton + Pak RT sama-sama melihat buktinya.
      // FIX R2 (stills s_1297): overShoulderShot places the camera ON
      // the anchor→subject line, so the lantern (and the whole
      // procession) sat directly behind Pak RT's back in all three
      // stills. Root fix: an explicit WIDE camera 6 m south of the
      // fence, looking north — Pak RT's back at the left edge (ndc
      // -0.77), lantern right (ndc +0.88), kids spread center-right
      // (ndc +0.23..+0.61), verified /tmp/camcheck.mjs. The OTS feel
      // is weakened, but the SUBJECT is visible, which is the brief.
      // fov 56 (was 52): qa_breakdown [PASSIVE_FRAMING_BOX] failed at
      // 52 — Pak Ustadz's head-box corner at ndc 0.96–0.97 (half-
      // cropped at the right edge); 56 pulls it to ≈0.88.
      return driftCam(
        fullCam({ pos: [0.15, 1.6, -6.4], look: [0.15, 1.3, -12.4], fov: 56 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 22:
      // S18 LOOK merayap (f1340-1370): Pak RT merayap ke titik tempat
      // sosok tadi berdiri, menunduk. Tanpa kata — ketegangan sebelum
      // macro. Walk-phase HARUS terlihat (L-MUS-043).
      // DIPERBAIKI Fase 1 (qa_breakdown [SPEAKER_FRAMING_BOX] shot 22):
      // kamera lama [-0.5, 1.2, -8.5] menatap titik di tanah dari
      // selatan — Pak RT (di utara titik) keluar frame total (corner
      // ndc x -3,14); shot tentang dia merayap tapi dia tidak terlihat.
      // Kamera baru dari timur (pos [2.5, 1.6, -9.5]) memuat kepala
      // Pak RT (worst 0,58) + titik sosok (ndc [-0,13, -0,67]) dalam
      // satu frame, diverifikasi /tmp/camtest.mjs.
      return driftCam(
        fullCam({ pos: [2.5, 1.6, -9.5], look: [-0.6, 0.7, -12.0], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 23:
      // S19a MACRO sandal besar (f1370-1426): sepasang sandal besar di
      // UJUNG BELAKANG deret — posisi spasialnya sendiri adalah argumen
      // ("ada yang jalan di belakang"). L11: "Sandal besar, aus...
      // yang jalan di belakang, kakinya segede ini?!"
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 0.15, -11.0], offset: [-0.5, 0.4, 1.3], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 24:
      // S19b MACRO closer aus (f1426-1479): tighter — AUS KELIHATAN:
      // tumit menipis/licin, tali diperbaiki lilitan rafia, debu di
      // footbed. L11 berlanjut. Build note: treatment aus WAJIB
      // diverifikasi pre-viz close-up SEBELUM stills.
      return driftCam(
        fullCam(macroInsertShot({ target: [0.5, 0.15, -11.0], offset: [-0.2, 0.25, 0.9], fov: 36 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 25:
      // S20 banding kecil vs besar (f1479-1524): SATU frame — deret
      // kecil biru + sepasang besar aus berdampingan. Pembalikan Clue 1
      // jadi gambar: barisan rapih itu DIKAWAL. Tanpa kata (ekor L11).
      // DIPERBAIKI Fase 1 (qa_breakdown [SCRIPT_VISUAL_MATCH] beat 11):
      // kamera lama [0.0, 0.8, -8.8] fov 42 TIDAK memuat kedua pasang —
      // deret 1,5 m tidak muat di frame vertikal 9:16 dari jarak 2 m
      // (NDC ±1,6–2,8); kamera baru mundur ke ~4,2 m + fov 50
      // (NDC -0,69/+0,56, diverifikasi /tmp/camtest.mjs).
      return driftCam(
        fullCam({ pos: [-0.25, 1.4, -6.0], look: [-0.25, 0.15, -10.5], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 26:
      // S21a tebakan salah (f1524-1621): L12 — "[gasps] Pasti hantu
      // kepala rombongan! Garam, CCTV, mana HP saya?!" — kantong garam
      // di genggaman kiri + HP bercahaya di tangan kanan, KEDUANYA TERLIHAT
      // besar di frame (HeldProp custom). DI BACKGROUND SHOT YANG SAMA:
      // lentera bergerak tenang menjauh + gema suara dewasa — bantahan
      // terlihat SEMENTARA dia menebak. Inilah mesin Columbo.
      // dist 4.2 + push 0 (was 3.6, then 3.0): the 26→27 cut is
      // measured at the CUT frame, where speakerCloseShot has already
      // pushed in (curDist = dist - push*k, push 0.28 default) — so
      // dist 3.6 only read as width 2.46 vs S27's 2.27 (ratio 1.08,
      // need 1.35). push: 0 locks the camera off and dist 4.2 reads
      // width 3.10 vs 2.27 (ratio 1.37 ✓). Face stays a medium CU
      // (~16% frame height), pouch/HP legible (~58 px), and the
      // wider frame lets the lantern rebuttal in the background read
      // better. 25→26 still clears on aim (0.99) even though its
      // size ratio drops to ~1.32.
      return speakerCloseShot({ speakerBase: PAK_RT_FENCE, dist: 4.2, fov: 42, push: 0, progress: u, t: f });
    case 27:
      // S21b tebakan salah tighter (f1621-1707): tighter — garam + HP
      // makin besar di frame; lentera tetap di background. L12
      // berlanjut.
      // FIX R2b (pre-viz pv_1664): dist 2.0 / fov 38 was SO tight the
      // hands_up_shock wrists (±0.44 m from centre) fell OUTSIDE the
      // frame — the HP only grazed the top-right corner and the salt
      // pouch (left wrist) was entirely out of frame left. dist 2.8 /
      // fov 44 / sideOffset 0.2 keeps both wrists in frame (ndc -0.77 /
      // +0.70) while staying tighter than S26 in height (fov 44 vs 42
      // is wider, but dist 2.8 < 3.0 keeps the face big).
      // FIX R2c (preflight qa_shot_contrast): the widening made 26→27
      // nearly identical (size x1.13, angle 0°). NOTE: a dutch roll
      // does NOT clear the gate — qa_shot_contrast compares raw
      // cam.roll (radians in our cameras) against a 6° floor, so
      // roll 0.122 reads as 0°. The real fix is S26 dist 4.2 + push 0
      // (size ratio back ≥1.35 — the push-in had eaten the 3.6 widening).
      // The 7° roll stays as a stylistic shock tilt only, motivated by "Pasti hantu!".
      return { ...speakerCloseShot({ speakerBase: PAK_RT_FENCE, dist: 2.8, fov: 44, sideOffset: 0.2, progress: u, t: f }), roll: 0.122 };
    case 28:
      // S22 garis garam ditabur (f1707-1767): close-up tangan Pak RT
      // menabur garam — garis putih TERLIHAT terbentuk di jalan.
      // Tanpa kata (ekor L12). Prop komedi di layar.
      // CATATAN: subject shot ini "garam_hantu", BUKAN "pak_rt" —
      // ini macro tangan, kepala pembicara memang di luar frame;
      // memberi subject "pak_rt" membuat qa_breakdown L131
      // [SPEAKER_FRAMING_BOX] FAIL (kepala ndc y 3,1). Jangan
      // "betulkan" kembali ke "pak_rt".
      // FIX R2 (stills s_1737): the macro showed only the line — the
      // narrated action ("tangan menabur") had NO hand in frame. The
      // shot is now a medium: Pak RT kneels at the line's west end,
      // "point" pose, pouch HeldProp at the wrist, salt grains falling
      // below the hand (world.ts S28 block). Hand ndc -0.14, line
      // west -0.62 / east +0.86, verified /tmp/camcheck.mjs.
      return driftCam(
        fullCam({ pos: [-1.0, 1.3, -8.8], look: [-1.1, 0.35, -11.6], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 29:
      // S23 terpeleset (f1767-1864): Pak RT menginjak garis garamnya
      // sendiri, terpeleset kecil (slapstick terlihat). L13 narator
      // kering: "Hantu kok ngajarin hafalan? Hantu kok pakai sandal?"
      // — vonis atas tebakannya, menyebut bukti.
      // FIX R2 (stills s_1815): the old dutch CU aimed at his head —
      // the salt line was ~35° below center (out of frame), no slip
      // was visible (he stood upright behind the fence), and expr
      // "shock" left his mouth wide open during narrator VO L13
      // (blueprint: narrator mouth CLOSED). New: explicit wide dutch
      // (roll 7°) aiming low — world.ts stages him EAST of the fence
      // in mode "fall" (legs splayed) + expr "nervous" (closed mouth).
      // Camera WEST of the fence (pos [-2.5,1.2,-8.6], look
      // [-0.6,0.7,-12.2]): head ndc -0.08, feet -0.24/+0.27, whole
      // salt line in frame (west -0.60 / mid +0.23 / east +0.85),
      // verified /tmp/camcheck29b.mjs. (The west position was meant to
      // fix [SHOT_TOO_SIMILAR] 28→29, but the R2b south move cost
      // angle ~29.7°; the low-angle tilt now clears it — see FIX R2c.)
      // FIX R2b (pre-viz pv_1815): the first R2 camera sat at z -9.6,
      // due SOUTH of the fence's south end post — its sightline to his
      // face grazed the post (z -11.52), which covered ~40% of his
      // face (left eye hidden). Moving 1.0 m further south (z -8.6)
      // swings the sightline 0.5 m clear south of the post; his whole
      // face + splayed legs + salt line stay in frame.
      // FIX R2c (preflight qa_shot_contrast): the south move cost
      // angle vs S28 (38.3° → ~29.7°, just under the 30° floor; size
      // 1.30 < 1.35, tilt 12° < 15°) — and the roll axis can't save
      // it (gate compares raw radian roll vs a 6° floor). Fix by
      // TILT, not reframing: camera y 1.2 → 0.9 (low angle on the
      // fall — slapstick reads bigger from below) drops its elevation
      // to ~3°, so tilt vs S28 (~19°) clears at ~16°. Sightline vs
      // the fence end post is unchanged (x-clearance 0.24 m; the ray
      // still passes south of the post).
      return driftCam(
        fullCam({ pos: [-2.5, 0.9, -8.6], look: [-0.6, 0.7, -12.2], fov: 48, roll: 0.122 }),
        u,
        { push: 0.06, fovDelta: -0.6 },
      );
    case 30:
      // S24 TASBIH REMIND (f1864-1894): Pak RT mendongak ke loteng
      // musala — tasbih BERKILAU di cahaya lentera lewat jendela
      // loteng (1 dtk). Tanam (S13) → ingat (S24) → payoff di akhir
      // musim. Tanpa kata; wajahnya bingung sekilas.
      // FIX R2: same tasbih-aim fix as S15 (bay at [-5.53,2.35,-22.51]).
      // FIX R2b: same low-camera fix as S15 (y 1.5, aim y 2.35 — the
      // rays stay under the roof-slab AABB; see case 15).
      return driftCam(
        fullCam({ pos: [-4.3, 1.5, -19.3], look: [-5.53, 2.35, -22.55], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 31:
      // S25a Pak RT menunggu (f1894-1961): Pak RT duduk di dekat garis
      // garam, menatap musala. L14 bagian tanya: "Kenapa mereka
      // segitunya ke musala jam empat pagi?" — pertanyaan ini yang
      // memotivasi cutaway (bukan ceramah tanpa sebab).
      // FIX R2 (stills s_1927): at PAK_RT_FENCE he stood IN the fence
      // line and a bamboo pole covered ~55% of his face; the camera
      // also aimed at standing height (headHeight 1.48) so the seated
      // pose did not read. He now sits at PAK_RT_SIT_POS (0.8 m east
      // of the fence — pole ndc -1.40, out of frame) and the camera
      // aims at seated height (headHeight 1.05; head ndc -0.05, knees
      // -0.52 — the full seated body reads).
      return speakerCloseShot({ speakerBase: PAK_RT_SIT_POS, dist: 2.8, fov: 40, headHeight: 1.05, progress: u, t: f });
    case 32:
      // S25b DALIL CUTAWAY part 1 (f1961-2104): diorama musala fajar +
      // papan "DALAM JAMINAN ALLAH" + KATA hadits tampil di layar.
      // L14 bagian hadits: "Nabi bersabda: barangsiapa shalat Subuh,
      // ia berada dalam jaminan Allah." Teks ditahan S32+S33 total
      // ~5,1 dtk (≥3–5 dtk, aturan user 02:44 WIB).
      return cutawayBrollShot({
        center: [PAPAN_SUBUH_POS[0], 1.2, PAPAN_SUBUH_POS[2]],
        radius: 3.0,
        height: 1.05,
        arcStartRad: -0.35,
        arcEndRad: 0.1,
        fov: 38,
        progress: u,
      });
    case 33:
      // S26 DALIL CUTAWAY part 2 (f2104-2134): orbit berlanjut; label
      // "HR MUSLIM 657" terbaca penuh. Teks hadits TETAP di layar.
      // Cutaway mulai 76,2% runtime — JAUH dari posisi Clue 2.
      return cutawayBrollShot({
        center: [PAPAN_SUBUH_POS[0], 1.2, PAPAN_SUBUH_POS[2]],
        radius: 4.2,
        height: 1.05,
        arcStartRad: 0.1,
        arcEndRad: 0.35,
        fov: 38,
        progress: u,
      });
    case 34:
      // S27 kilat kembang api wide (f2134-2252): TRY/FAIL — Pak RT
      // menunggu di garis garamnya; KILAT TERLIHAT: sparkler menyala
      // terang di belakangnya 4,1 dtk. L15: "[gasps] DOR! Cahaya
      // hantu!... eh, kembang api?!" — Dutch reaction CU.
      // FIX R2 (stills s_2193): the old dutch CU (sideOffset +0.65,
      // dist 2.45, fov 42) put the sparkler ~17° left of center vs a
      // 12.2° horizontal half-fov — out of frame, behind Pak RT, so no
      // flash was visible in the shot. sideOffset -0.3 + dist 3.4 +
      // fov 50 puts the sparkler tip at ndc (-0.63,-0.30), inside the
      // frame beside Pak RT's head; prove with pre-viz at f2193.
      return dutchReactionShot({
        subjectHead: [PAK_RT_STREET[0], 1.4, PAK_RT_STREET[2]],
        sideOffset: -0.3,
        dist: 3.4,
        fov: 50,
        rollDeg: 5.0,
        t: f,
      });
    case 35:
      // S28 kilat close (f2252-2282): close-up sparkler — percik +
      // wajah anak-anak yang gembira diterangi kilau. Kilat total
      // S27+S28 = 5,1 dtk terlihat (≥3–5 dtk, aturan user 13:20 WIB).
      // Tanpa kata baru (ekor L15).
      // FIX R2 (stills s_2254/s_2267/s_2279): the macro aimed at the
      // sparkler's GROUND point (y 0.3) while the kids' faces sit ~31°
      // above center (ndc y 1.36) — faces clipped at the top edge, and
      // the burst was detached from the stick tip. Explicit camera
      // aimed BETWEEN the true burst tip (y 0.667) and the kneeling
      // kids' faces (y ~0.85): tip ndc (-0.34,-0.15), Budi face
      // (+0.41,+0.42), kid2 face (-0.24,+0.44) — all in frame.
      return driftCam(
        fullCam({ pos: [-0.45, 1.15, -9.0], look: [-0.65, 0.5, -11.3], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 36:
      // S29 reaksi Pak RT (f2282-2367): Pak RT belepotan garam,
      // menyadari jebakannya gagal. L16 narator (kering): "Bukan hantu.
      // Bocah main kembang api — jebakan garam resmi gagal."
      return speakerCloseShot({ speakerBase: PAK_RT_STREET, dist: 2.6, fov: 42, sideOffset: -0.8, progress: u, t: f });
    case 37:
      // S30 FREEZE wide (f2367-2480): FREEZE di gambar paling
      // telling — deret sandal biru kecil + sepasang besar aus +
      // lentera hangat di background, fajar pecah + god rays. Pak RT
      // di tepi frame menunjuk sandal. L17 CTA mulai: "Sandal kecil
      // rapih, sandal besar aus... siapa yang jalan di belakang
      // mereka? Komen tebakan kalian!" — SATU pertanyaan, menyebut
      // bukti. Teks layar sama.
      // DIPERBAIKI Fase 1 (qa_breakdown [SCRIPT_VISUAL_MATCH] beat 17):
      // subject lama [-1.0, 0.6, -10.5] + endPos [-3.0, 2.0, -7.0]
      // mendorong sandal besar keluar frame (NDC x=1,12); subject
      // sekarang di TENGAH deret [-0.25, 0.6, -10.5], parallax
      // [-2.0, 2.0, -7.0] → [-1.0, 2.0, -7.0] (NDC -0,53/+0,37 di
      // awal, -0,78/+0,57 di akhir, diverifikasi /tmp/camtest.mjs).
      return parallaxRevealShot({
        subject: [-0.25, 0.6, -10.5],
        startPos: [-2.0, 2.0, -7.0],
        endPos: [-1.0, 2.0, -7.0],
        progress: u,
        fov: 46,
        t: f,
      });
    case 38:
      // S31 FREEZE push-in (f2480-2580): push-in ke deret sandal —
      // frame TERAKHIR = sandal (bukti), bukan wajah generik. L17
      // berlanjut. Last frame = freeze sandal, NO fade.
      // pos z -8.2 (was -7.5, preflight 2026-12-10): cut 37→38 di bawah
      // ambang gate (size 1.19) — straight push-in -> size 1.46, deret
      // sandal tetap in frame di ujung (rowL -0.92, adult 0.92).
      return driftCam(
        fullCam({ pos: [-1.5, 1.55, -8.2], look: [-0.5, 0.4, -10.5], fov: 44 }),
        u,
        { push: 0.15, fovDelta: -0.5 },
      );
    default:
      return fullCam({ pos: [-1.0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [-1.0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50 });
}
