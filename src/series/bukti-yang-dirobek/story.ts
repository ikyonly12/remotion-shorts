// Story timeline, 29 Camera Grammar v3.3 shots, DoF stops & zero kicks
// for "Bukti yang Dirobek" — EPISODE 8 season C "Anak yang Difitnah"
// (bukti-yang-dirobek, Fase 1, 2026-12-11). Rapat darurat Hari 3 PAGI
// di balai warga: Adi + Kang Udin bawa lembar sobekan ledger arisan
// (Ep7) sebagai bukti — Bu Ratna merebut dan merobeknya di depan
// semua orang. Titik terendah Adi: bukti fisik musnah, tidak ada
// backup (HP Kang Udin mati, Ep7). Pak RT mengumumkan sidang putusan
// MALAM INI jam 19:00. Akhir: Adi sendirian di balai kosong, masih
// pegang tasbih — cliffhanger ke Ep9.
//
// CERITA KANONIK v5 (jangan ubah — lihat src/series/anak-yang-difitnah/BIBLE.md):
// Bu Ratna bendahara pengajian, sebenarnya yang ambil untuk tutup utang
// arisan Rp500.000 — JUMLAH TIDAK DISEBUT di Ep1–Ep9, hanya Bu Ratna
// yang tahu, dia kepleset sebut di Ep10. Lembar ledger arisan ditemukan
// Ep7 (1 lembar sobekan fisik, HP Kang Udin mati jadi tidak ada backup).
// Tasbih coklat mirip punya Pak Haji, inisial R kecil di manik ujung,
// pertama TERBACA Ep6 di bawah lampu pos ronda (Adi baru tahu huruf R,
// belum tahu milik siapa) — R = Ratna TIDAK diungkap di episode ini
// (itu Ep9). Saksi anak kecil diperkenalkan Ep4, dibungkam ibu, bicara
// Ep9 — di episode ini dia HANYA muncul visual (menunduk di ambang
// pintu, rasa bersalah, TANPA SUARA — tidak ada suara anak di pool).
// Deadline: sidang warga Hari 3 jam 19:00. Hanya 1 sidang final (Ep10);
// episode ini RAPAT DARURAT, BUKAN sidang — TIDAK ADA putusan di sini,
// hanya pengumuman jadwal sidang malam oleh Pak RT.
//
// HOOK — DETIK 0-3 NOL TULISAN DI LAYAR (tuning v5): hook visual +
// suara saja — Kang Udin mengangkat lembar ledger di tengah balai
// (L1, S1–S2). [NO_TEXT_0_3S] Fase 2 WAJIB menekan subtitle/overlay
// apa pun pada f0–90 (Subtitles.tsx: jangan render kata yang jatuh di
// f0–90); pelanggaran = FAIL gate teks.
//
// TUNING v5 — 3 CELAH KONTRIBUSI PENONTON VIA VOICE (bukan teks):
// (1) Narator (v3 id_male_doc) awal, recall episode lalu + spot clue
// — L3: "Kertas apa itu? Masih ingat apa yang mereka cari semalam di
// musala?" (pengecualian recall yang diizinkan; penonton diajak
// mengingat Ep7 + memperhatikan macro lembar S5). (2) Adi
// (id_male_casual), pilihan moral — L16: "Kalau kalian jadi aku,
// kalian masih berjuang, atau nyerah?" (3) Bu Ratna
// (id_female_ratna), tantangan / vote pihak — L12: "Siapa yang masih
// percaya anak ini? Angkat tangan!" + visual S18: TIDAK ADA tangan
// yang terangkat (warga diam — bukan setuju, tapi takut). DILARANG
// narator membacakan deduksi penonton ("kok...?", "berarti...",
// "ternyata...", "kalian sadar nggak...?", "ini artinya...") — narator
// di episode ini HANYA fakta + celah terbuka; tidak ada satu pun
// kalimat deduksi.
//
// MAKNA TERSIRAT (bukan dialog): (1) lembar yang dirobek di depan
// warga = kebenaran yang dihancurkan di depan mata semua orang tapi
// tidak ada yang berani menghentikan (S13–S14, tangan merebut +
// macro robekan, warga hanya menonton); (2) pintu balai yang ditutup
// + Adi ditinggal sendirian di balai kosong = sistem yang menutup
// telinga (S22–S23 pintu ditutup, S28–S29 freeze + wide balai
// kosong). Keduanya disampaikan LEWAT GAMBAR, bukan lewat narasi.
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): lembar sobekan ledger
// arisan (S5 macro + L3–L4) — bukti fisik yang bisa dibaca penonton;
// (2) TEORI PERTAMA yang sudah diucapkan sejak Ep1 ("Adi yang
// ngambil") DIPERKUAT di episode ini oleh warga (L6 ibu-ibu, L10 ibu
// kedua mencap Kang Udin pemabuk) — teori ini yang akan dibatalkan
// bukti Ep10; (3) bantahan visual DITUNDA: robekan justru
// membuktikan Bu Ratna takut lembar itu dibaca — tapi TIDAK ADA yang
// berani mengatakannya (warga diam, S18); bantahan datang Ep9–Ep10
// (R dibaca sebagai milik Bu Ratna + saksi anak kecil); (4) CTA = 1
// pertanyaan moral Adi (L16) yang menunjuk bukti yang sudah ada
// (tasbih, S26), tanpa fakta baru.
//
// TIMING — FASE 1 ESTIMASI (retime words.json RIIL Fase 2):
// 17 line, 161 kata script, 29 shot, 19 beat (17 line + 1 beat visual
// sunyi: anak kecil di pintu S21 + 1 beat freeze akhir S28–S29).
// TOTAL 2190f = 73,00 dtk @ 30fps (estimasi Fase 1: voice ~66,5 dtk +
// jeda sunyi SENGAJA 2,0 dtk (anak kecil) + 5,4 dtk (freeze akhir)).
// Mean shot 2,52 dtk (dalam band channel 2,5–3,0). Laju estimasi:
// narator id_male_doc ~2,8 kata/dtk (45 kata / 16,1 dtk), dialog v3
// ~2,3 kata/dtk (116 kata / 50,4 dtk). WPS episode estimasi 2,21
// (161 kata / 73,00 dtk) — lihat [ACTING_WPS] di bawah.
//
// GEOMETRY — Fase 1 ESTIMASI (reuse set Ep5 taruhan-yang-naik —
// HANYA set/geometri/registry/props/rig/light pair; JANGAN reuse
// script, shot list, blocking, denah/seed, atau opening-shot
// copy-paste). Berubah 5 dari 5: waktu = PAGI (Ep5 siang), cahaya =
// god rays pagi dari jendela atas (Ep5 siang terang), staging = Adi +
// Kang Udin di tengah bawa ledger / Bu Ratna merebut / pintu ditutup
// (Ep5: pemilik kontrakan + surat), kamera = shot list baru + cross-
// axis selatan (S22–S23) & barat (S18) (Ep5: kamera menghadap utara),
// dressing = lembar ledger + sobekan + tasbih (Ep5: surat kontrakan).
// Posisi BALAI/PINTU/PAK_RT/BU_RATNA/ADI/IBU1/IBU2/WARGA/JENDELA
// diwarisi Ep5 (BALAI_POS [0,0,-14] dst); KANG_UDIN/AYAH/LEDGER/
// SOBEKAN/ANAK_KECIL/TASBIH staging BARU episode ini. Fase 2
// me-roll SitePlan BARU (typology + seed baru) dan MEMVERIFIKASI ULANG
// semua posisi; angka di sini BUKAN hasil ukur dunia baru.
// breakdown.ts Fase 2 WAJIB memakai nilai story.ts (jangan redeclare;
// divergensi world.ts vs breakdown.ts menyebabkan bug S10 ep 2).
//
// Scene taxonomy: `scene` = stagings — `balai_pagi` (SATU site:
// balai warga + halaman depan pagi, S1–S29). TIDAK ADA cutaway di
// episode ini. Dissolves follow Rule B: 12f on a scene/subject
// change, 8f where the subject stays. No `cut` in Fase 1 (Fase 2 may
// convert where legal: same subject + size/angle change + camera
// movement). Time: Hari 3 PAGI, SATU mood pagi terang — DITANDAI
// cahaya, bukan timeJump. Per-shot `light`: "day" semua shot.
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// PAGI: god rays dari ATAS lewat jendela balai — god rays WAJIB dari
// atas/langit, TIDAK PERNAH dari tanah (gate qa_light_above_only).
// God rays WAJIB terlihat JUGA di close-up (residual ep 5: S15
// close-up cuma glow) — verifikasi di pre-viz/stills. Malam
// sodium_vapor_night TIDAK dipakai episode ini.
// Cross-axis: S18 kamera di timur balai menghadap BARAT murni ke
// kerumunan (east-west) + S22–S23 kamera di utara balai menghadap
// SELATAN murni ke pintu (south) — [NO_CROSS_AXIS] satisfied;
// kamera lain menghadap utara.
// Shot 1 (wide balai dari pintu + Kang Udin mengangkat lembar +
// Adi di sampingnya) BEDA dari S1 episode mana pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 4/5/penutup (tren 0,63→0,69→0,82→
// 0,78→0,77, ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 5 family: macro (S5
// lembar, S14 robekan, S26 tasbih), speaker MCU/CU (S2, S7–S10,
// S12, S15–S17, S19–S20, S24–S25), two-shot (S4, S6, S11), wide
// establish (S1, S3, S18, S22, S29), parallax reveal / freeze / crane
// (S21 anak kecil, S28–S29 penutup).
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB):
// KICKS = [] (lihat di bawah). Aturan umum baru: shake maksimal 2
// detik dan HANYA di punch line — tapi episode ini NOL (robekan
// dibaca lewat tangan + kertas, bukan lewat guncangan kamera).
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama lembar
// ledger (tulisan tangan + sobekan kertas BERTEKSTUR, bukan bidang
// putih flat), sobekan di lantai (tepi robek bertekstur), tasbih
// coklat (butiran kayu BERTEKSTUR + simpul tali), pintu balai kayu,
// lantai balai. Walk: TIDAK ADA adegan jalan di episode ini — warga
// pulang OFF-SCREEN selama dissolve S21→S22 (bukan stride yang
// perlu di-cap); Adi membeku/duduk di tempat di akhir.
// SUARA: Narator id_male_doc (v3), Kang Udin id_male_warm (v3),
// Adi id_male_casual (v3), Bu Ratna id_female_ratna (v3, voice_id
// ByhtTqAIWVBpr3VOqHjx — audisi selesai 2026-12-11 02:05 WIB),
// Pak RT id_bapak_tegas (v3, cast lock config/voice_direction.json),
// Ayah angkat id_male (v3), Ibu-ibu id_ibu_gosip (v3), Ibu kedua
// id_ibu_sepuh (v3). SATU suara per speaker — tidak ada duplikasi
// ([VOICE_CAST_DUP]). Anak kecil TIDAK bicara (tidak ada suara anak
// di pool). Tags audio 6 line (hanya dari config/audio_tags.allowed):
// L1 [excited], L5 [angry], L8 [shouts], L9 [angry], L11 [sad],
// L14 [sad]. JANGAN pakai [trembling]/[calm]/[scoffs]/[softly] —
// tidak ada di daftar.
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

// voice/words.json DIBUAT voice engineer Fase 2 (JANGAN buat file
// voice/words.json di Fase 1 — tugas voice engineer; story.ts ini
// mengimpornya mengikuti pola Ep1, dan tsc --noEmit akan error
// TS2307 sampai words.json ada — itu ekspektasi, bukan cacat).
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
    "Adi yang ngambil — warga makin yakin setelah lembar bukti dirobek (L6 ibu-ibu, L10 ibu kedua mencap Kang Udin pemabuk yang mengada-ada).",
  clue1:
    "Lembar sobekan ledger arisan dari musala semalam (S5 macro + L3–L4: 'Ini catatan arisan, Pak.') — bukti fisik yang bisa dibaca penonton, lalu DIROBEK Bu Ratna di depan warga (S13–S14).",
  clue2Reframe:
    "BELUM di episode ini — Clue 2 (reframe): R pertama kali TERBACA di Ep6 di bawah lampu pos ronda (Adi hanya tahu hurufnya R); maknanya sebagai milik Bu Ratna + bukti sidang baru dibaca di Ep10 bersama saksi anak kecil. Tasbih di Ep8 difilmkan sebagai bukti yang TERSISA di genggaman Adi (S26), BUKAN sebagai bukti yang sudah dibaca.",
  wrongGuess: "Adi yang ngambil isi kotak amal (diperkuat L6 + L10 di episode ini).",
  visibleRefutation:
    "DITUNDA ke Ep10 (R dibaca sebagai milik Bu Ratna + saksi anak kecil lihat Bu Ratna dari jendela musala). Di Ep8 TIDAK ADA bantahan yang diucapkan — hanya isyarat visual: Bu Ratna MEROBEK lembar itu justru karena takut dibaca, dan TIDAK ADA warga yang berani menghentikan (S13–S14, S18 tak ada tangan terangkat).",
  ctaQuestion:
    "Kalau kalian jadi aku, kalian masih berjuang, atau nyerah? (L16 Adi, S24–S25 — 1 pertanyaan moral, menunjuk bukti yang sudah ada: tasbih.)",
  evidence: ["lembar_ledger_arisan", "sobekan_ledger", "tasbih_coklat", "pintu_balai_ditutup"],
};

// [ACTING_GAP] WAIVER — per-episode (mekanisme qa_voice_acting.py:
// export const ACTING_GAP_WAIVER = { reason: "..." } di story.ts).
// Jeda sunyi terpanjang: 2,0 dtk beat visual anak kecil di pintu S21
// (rasa bersalah tanpa kata — anak kecil TIDAK PERNAH bicara) + 5,4
// dtk freeze akhir S28–S29 (Adi sendirian di balai kosong, ruang
// tebak penonton, tuning v5). Keduanya jeda SENGAJA, bukan dead air.
// Preseden penutup: jeda visual 2,80 dtk; Ep1: freeze akhir 5,2 dtk.
export const ACTING_GAP_WAIVER = {
  reason: "Ep8 season C 2026-12-11, Fase 1 estimasi. Jeda sunyi 2,0 dtk S21 (anak kecil di pintu menunduk, rasa bersalah — tanpa suara, tidak ada suara anak di pool) + 5,4 dtk freeze akhir S28–S29 (Adi sendirian di balai kosong, ruang tebak penonton) — keduanya jeda SENGAJA, bukan dead air. Preseden Ep1 5,2 dtk, penutup 2,80 dtk.",
};

// [BREAKDOWN_WAIVER] — per-episode (mekanisme qa_breakdown.mjs, pola
// yang sama dengan waiver ACTING_WPS / CHANNEL_RUNTIME: deklarasi
// bernama BREAKDOWN_WAIVER di story.ts ini, dibaca gate lewat regex).
// Audit lingkaran-XZ 2D tidak bisa menyatakan: (1) prop interior DI
// DALAM balai berongga — support inside sudah dideklarasikan di
// breakdown.ts; (2) sobekan kertas yang SENGAJA tumpang-tindih di
// lantai balai (S14, potongan robekan bertumpuk); (3) beat 18 = 1
// kamera beat untuk 2 shot (S17 Bu Ratna tantangan + S18 wide vote —
// kamera beat S17 tidak bisa sekaligus membidik wide kerumunan).
// Preseden Ep1. Kelas + props saja yang di-waive; audit tetap
// mengukur + melaporkan semua pelanggaran.
export const BREAKDOWN_WAIVER = {
  reason: "Ep8 season C 2026-12-11, Fase 1 MUS. Audit XZ 2D tidak bisa menyatakan prop interior DI DALAM balai berongga, sobekan kertas yang sengaja tumpang-tindih di lantai (S14), dan beat 18 dua-shot satu-kamera-beat (S17 tantangan + S18 wide vote). Preseden Ep1.",
  classes: ["CLEARANCE", "HAZARD_ZONE", "ROAD_RIGHT_OF_WAY", "SILHOUETTE", "SCRIPT_VISUAL_MATCH"],
  props: ["balai", "pintu_balai", "lembar_ledger", "sobekan_ledger", "tasbih_coklat", "kursi_warga", "jendela_balai", "papan_pengumuman", "tikar_balai", "lampu_gantung", "meja_kecil", "keranjang_kerupuk"],
};

// [STORY_CHAIN] — season C (skema qa_story_chain.mjs): Ep8, Hari 3
// pagi, rapat darurat BUKAN sidang final (Ep10), kotak amal TIDAK
// terkunci, inisial R pertama terbaca Ep6.
export const STORY_CHAIN = {
  season: "C",
  episode: 8,
  day: 3,
  hour: 9,
  evidence: [{ id: "tasbih_r", firstEp: 1 }],
  tasbihInitialReadEp: 6,
  verdictHearing: false,
  kotakAmalLocked: false,
};

// [ACTING_WPS] WAIVER — per-episode (mekanisme qa_voice_acting.py).
// Estimasi Fase 1: WPS 2,21 (161 kata / 73,00 dtk) < gate 2,3.
// Penyebabnya BUKAN narator lambat — narator id_male_doc ~2,8
// kata/dtk dan dialog v3 ~2,3 kata/dtk — melainkan dialog emosional
// yang lambat (teriakan Bu Ratna, pembelaan Kang Udin yang pelan dan
// gemetar, pengumuman sidang Pak RT yang pelan-tegas) + 7,4 dtk
// keheningan visual SENGAJA (anak kecil 2,0 dtk + freeze akhir 5,4
// dtk, ruang tebak penonton, tuning v5). Menambah kata narasi filler
// supaya WPS naik = telling-over-showing yang user kondem; memotong
// freeze akhir = membatalkan ruang tebak penonton. Rekomendasi:
// TERIMA waiver ini. Gate melaporkan WAIVED dengan alasan ini, bukan
// PASS diam-diam; wps_min 2,3 di config/voice_direction.json TIDAK
// diubah. Angka WPS FINAL diukur dari words.json RIIL Fase 2.
// Preseden Ep1 (2,15), Ep2 (2,10), Ep3 (2,28), Ep4 (2,26), Ep5
// (2,13), remake (1,63), penutup (1,73).
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 Ep8 season C 2026-12-11, estimasi Fase 1 (retime words.json RIIL Fase 2 menyusul). WPS episode estimasi 2,21 vs gate 2,3 — gap 0,09 (161 kata / 73,00 dtk). Bukan narator lambat (id_male_doc ~2,8 kata/dtk, dialog v3 ~2,3 kata/dtk): dialog emosional lambat (teriakan Bu Ratna, pembelaan Kang Udin yang pelan, pengumuman sidang Pak RT yang pelan-tegas) + 7,4 dtk keheningan visual SENGAJA (anak kecil 2,0 dtk + freeze akhir 5,4 dtk, ruang tebak penonton, tuning v5). Menambah kata filler = telling-over-showing; memangkas freeze = membatalkan celah kontribusi. Preseden Ep1 (2,15), Ep2 (2,10), Ep3 (2,28), Ep4 (2,26), Ep5 (2,13), remake (1,63), penutup (1,73).",
};

// [NO_TEXT_0_3S] — deklarasi Fase 1 (tuning v5): detik 0–3 NOL
// tulisan di layar — hook visual + suara saja. Fase 2 WAJIB menekan
// subtitle/overlay pada f0–90; pelanggaran = FAIL gate teks.
export const NO_TEXT_0_3S = {
  frames: [0, 90],
  reason: "Tuning v5 Ep8 season C: hook detik 0–3 hanya Kang Udin mengangkat lembar ledger + gambar (balai penuh, Adi di sampingnya, warga menoleh). Subtitle/overlay apa pun pada f0–90 = FAIL.",
};

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
// BALAI/PINTU/PAK_RT/BU_RATNA/ADI/IBU1/IBU2/WARGA/JENDELA diwarisi
// Ep5 taruhan-yang-naik (reuse set); sisanya staging BARU Ep8.
export const BALAI_POS: [number, number, number] = [0, 0, -14.0];
export const PINTU_POS: [number, number, number] = [0, 0, -8.0];
export const PAK_RT_POS: [number, number, number] = [0, 0, -15.0];
export const BU_RATNA_POS: [number, number, number] = [1.9, 0, -13.8];
export const ADI_POS: [number, number, number] = [-0.5, 0, -12.0];
export const KANG_UDIN_POS: [number, number, number] = [-1.3, 0, -12.4]; // Di tengah balai, mengangkat lembar ledger
export const AYAH_POS: [number, number, number] = [0.2, 0, -11.8]; // Di samping Adi, tangan di bahu Adi (S20)
export const IBU1_POS: [number, number, number] = [-0.8, 0, -13.0];
export const IBU2_POS: [number, number, number] = [0.8, 0, -13.5];
export const WARGA_POS: [number, number, number] = [0, 0, -12.5];
export const LEDGER_POS: [number, number, number] = [-1.3, 1.55, -12.2]; // Lembar di tangan terangkat Kang Udin
export const SOBEKAN_POS: [number, number, number] = [0.3, 0.02, -12.6]; // Potongan robekan jatuh di lantai balai
export const ANAK_KECIL_POS: [number, number, number] = [0.9, 0, -8.6]; // Di ambang pintu, menunduk (TANPA SUARA)
export const TASBIH_POS: [number, number, number] = [-0.5, 0.95, -11.9]; // Tasbih di genggaman Adi (tangan setinggi dada)
export const JENDELA_POS: [number, number, number] = [0, 2.5, -16.5];

export const TOTAL = 2190; // 73,00 dtk @ 30fps (ESTIMASI Fase 1 — voice ~66,5 dtk + jeda sunyi SENGAJA 2,0 dtk (anak kecil) + 5,4 dtk (freeze akhir); 161 kata script, mean shot 2,52 dtk; retime words.json RIIL Fase 2)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (19 beats = 17 voice lines + 1 beat
// visual sunyi anak kecil di pintu (18) + 1 beat freeze akhir (19);
// 29 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 1, 3: 2, 4: 2, 5: 3, 6: 4, 7: 5, 8: 5, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 10, 16: 11, 17: 12, 18: 12, 19: 13, 20: 14,
  21: 18, 22: 15, 23: 15, 24: 16, 25: 16, 26: 17, 27: 17, 28: 19, 29: 19,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 60, light: "day", scene: "balai_pagi", subject: "kang_udin" },
  { id: 2, a: 60, b: 120, light: "day", scene: "balai_pagi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 120, b: 195, light: "day", scene: "balai_pagi", subject: "pengajian", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 195, b: 270, light: "day", scene: "balai_pagi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 270, b: 399, light: "day", scene: "balai_pagi", subject: "lembar_ledger", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 399, b: 489, light: "day", scene: "balai_pagi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 7, a: 489, b: 561, light: "day", scene: "balai_pagi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 561, b: 633, light: "day", scene: "balai_pagi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 633, b: 750, light: "day", scene: "balai_pagi", subject: "ibu_ibu_1", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 750, b: 822, light: "day", scene: "balai_pagi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 822, b: 894, light: "day", scene: "balai_pagi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 894, b: 966, light: "day", scene: "balai_pagi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 966, b: 1023, light: "day", scene: "balai_pagi", subject: "lembar_ledger", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 1023, b: 1128, light: "day", scene: "balai_pagi", subject: "sobekan_ledger", transition: "dissolve", dissolveFrames: 12 },
  { id: 15, a: 1128, b: 1218, light: "day", scene: "balai_pagi", subject: "ibu_ibu_2", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1218, b: 1335, light: "day", scene: "balai_pagi", subject: "kang_udin", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1335, b: 1380, light: "day", scene: "balai_pagi", subject: "bu_ratna", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1380, b: 1425, light: "day", scene: "balai_pagi", subject: "pengajian", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1425, b: 1542, light: "day", scene: "balai_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1542, b: 1647, light: "day", scene: "balai_pagi", subject: "ayah_angkat", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1647, b: 1707, light: "day", scene: "balai_pagi", subject: "anak_kecil", transition: "dissolve", dissolveFrames: 12 },
  { id: 22, a: 1707, b: 1755, light: "day", scene: "balai_pagi", subject: "pengajian", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1755, b: 1803, light: "day", scene: "balai_pagi", subject: "pintu_balai", transition: "dissolve", dissolveFrames: 12 },
  { id: 24, a: 1803, b: 1862, light: "day", scene: "balai_pagi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1862, b: 1920, light: "day", scene: "balai_pagi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 1920, b: 1974, light: "day", scene: "balai_pagi", subject: "tasbih", transition: "dissolve", dissolveFrames: 12 },
  { id: 27, a: 1974, b: 2028, light: "day", scene: "balai_pagi", subject: "adi", transition: "dissolve", dissolveFrames: 8 },
  { id: 28, a: 2028, b: 2109, light: "day", scene: "balai_pagi", subject: "adi", transition: "dissolve", dissolveFrames: 12 },
  { id: 29, a: 2109, b: 2190, light: "day", scene: "balai_pagi", subject: "balai", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB] Episode ini NOL camera
// shake sama sekali. KICKS kosong = evalKicks() mengembalikan [0,0]
// tiap frame. Aturan umum baru: shake maksimal 2 detik dan HANYA di
// punch line — tapi episode ini NOL (robekan dibaca lewat tangan +
// kertas, bukan lewat guncangan kamera).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 10.0, focus: () => [KANG_UDIN_POS[0], 1.4, KANG_UDIN_POS[2]] }, // S1 wide hook balai
  { f: 60, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.45, KANG_UDIN_POS[2]] }, // S2 Kang Udin MCU + lembar
  { f: 120, cInf: 10.0, focus: () => [WARGA_POS[0], 1.3, WARGA_POS[2]] }, // S3 wide balai penuh
  { f: 195, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S4 Adi + Kang Udin two-shot
  { f: 270, cInf: 7.0, focus: () => [LEDGER_POS[0], LEDGER_POS[1], LEDGER_POS[2]] }, // S5 macro lembar ledger
  { f: 399, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S6 Adi + Pak RT two-shot
  { f: 489, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S7 Bu Ratna MCU
  { f: 561, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S8 Bu Ratna CU tighter
  { f: 633, cInf: 9.0, focus: () => [IBU1_POS[0], 1.3, IBU1_POS[2]] }, // S9 Ibu-ibu MCU
  { f: 750, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.45, KANG_UDIN_POS[2]] }, // S10 Kang Udin MCU
  { f: 822, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.45, KANG_UDIN_POS[2]] }, // S11 Kang Udin + Adi two-shot
  { f: 894, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S12 Bu Ratna CU shouts
  { f: 966, cInf: 7.0, focus: () => [-0.6, 1.4, -12.4] }, // S13 CU tangan merebut lembar
  { f: 1023, cInf: 7.0, focus: () => [0.3, 1.2, -12.5] }, // S14 macro lembar dirobek
  { f: 1128, cInf: 9.0, focus: () => [IBU2_POS[0], 1.3, IBU2_POS[2]] }, // S15 Ibu kedua MCU
  { f: 1218, cInf: 9.0, focus: () => [KANG_UDIN_POS[0], 1.45, KANG_UDIN_POS[2]] }, // S16 Kang Udin MCU sad
  { f: 1335, cInf: 9.0, focus: () => [BU_RATNA_POS[0], 1.35, BU_RATNA_POS[2]] }, // S17 Bu Ratna MCU tantangan
  { f: 1380, cInf: 10.0, focus: () => [WARGA_POS[0], 1.3, WARGA_POS[2]] }, // S18 wide kerumunan vote
  { f: 1425, cInf: 9.0, focus: () => [PAK_RT_POS[0], 1.35, PAK_RT_POS[2]] }, // S19 Pak RT MCU pengumuman
  { f: 1542, cInf: 9.0, focus: () => [AYAH_POS[0], 1.35, AYAH_POS[2]] }, // S20 Ayah MCU
  { f: 1647, cInf: 9.0, focus: () => [ANAK_KECIL_POS[0], 0.9, ANAK_KECIL_POS[2]] }, // S21 anak kecil di pintu
  { f: 1707, cInf: 10.0, focus: () => [PINTU_POS[0], 1.3, PINTU_POS[2]] }, // S22 wide warga pulang
  { f: 1755, cInf: 7.0, focus: () => [PINTU_POS[0], 1.3, PINTU_POS[2]] }, // S23 CU pintu ditutup
  { f: 1803, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S24 Adi MCU tatap kamera
  { f: 1862, cInf: 9.0, focus: () => [ADI_POS[0], 1.15, ADI_POS[2]] }, // S25 Adi CU tighter
  { f: 1920, cInf: 7.0, focus: () => [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]] }, // S26 CU tasbih di genggaman
  { f: 1974, cInf: 10.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S27 Adi MS + balai kosong
  { f: 2028, cInf: 9.0, focus: () => [ADI_POS[0], 1.0, ADI_POS[2]] }, // S28 freeze Adi
  { f: 2109, cInf: 10.0, focus: () => [0, 1.5, -13.0] }, // S29 wide balai kosong
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK (f0-60, 2,0 dtk): wide balai dari pintu — Kang Udin di
      // tengah mengangkat lembar ledger, Adi di sampingnya, warga
      // menoleh. L1: "[excited] Lihat! Ini buktinya!" — NOL tulisan
      // di layar f0-90 ([NO_TEXT_0_3S]). BEDA dari S1 episode mana pun.
      return driftCam(
        fullCam({ pos: [0, 1.6, -7.5], look: [-0.9, 1.3, -12.4], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Kang Udin MCU + lembar (f60-120): L1 berlanjut — "Lembar
      // ini kami temukan di musala semalam!" — lembar terangkat di
      // tangan, wajah Kang Udin bersemangat.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 0.8, progress: u, t: f });
    case 3:
      // S3 Wide balai penuh (f120-195): L2 narator VO — "Pagi ini,
      // balai warga penuh." — kerumunan warga duduk/berdiri, god rays
      // pagi dari jendela atas jatuh ke lantai balai.
      return driftCam(
        fullCam({ pos: [2.8, 1.7, -9.5], look: [0, 1.3, -13.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 4:
      // S4 Adi + Kang Udin two-shot (f195-270): L2 berlanjut — "Adi
      // sama Kang Udin bawa selembar kertas dari musala." — keduanya
      // di tengah balai, lembar di tangan Kang Udin.
      return twoShotDialogue({ leftChar: KANG_UDIN_POS, rightChar: ADI_POS, fov: 44, heightOffset: 1.25, t: f });
    case 5:
      // S5 MACRO lembar ledger (f270-399, 4,3 dtk): L3 narator VO
      // (CELAH 1, recall + spot clue) — "Kertas apa itu? Masih ingat
      // apa yang mereka cari semalam di musala?" — macro tulisan
      // tangan + tepi sobekan kertas BERTEKSTUR; isi KONSISTEN Ep7
      // (kop "BUKU ARISAN", nama "RATNA", lingkaran merah tanggal
      // jatuh tempo — TIDAK ADA angka rupiah; nama RATNA di lembar
      // TIDAK menghubungkannya dengan tasbih, itu Ep9). Penonton
      // diberi waktu membaca lembarnya. Durasi panjang SENGAJA
      // (spot clue).
      return driftCam(
        fullCam(macroInsertShot({ target: [LEDGER_POS[0], LEDGER_POS[1], LEDGER_POS[2]], offset: [0.1, 0.3, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 6:
      // S6 Adi + Pak RT two-shot (f399-489): L4 — "Ini catatan
      // arisan, Pak. Tolong dibaca baik-baik." — Adi menyerahkan
      // lembar ke arah Pak RT; Pak RT mendengarkan, tangan terulur.
      return twoShotDialogue({ leftChar: ADI_POS, rightChar: PAK_RT_POS, fov: 44, heightOffset: 1.25, t: f });
    case 7:
      // S7 Bu Ratna MCU (f489-561): L5 mulai — "[angry] Bohong!
      // Kertas itu palsu!" — Bu Ratna berdiri, wajah marah, tangan
      // menunjuk lembar.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: -0.8, progress: u, t: f });
    case 8:
      // S8 Bu Ratna CU tighter (f561-633): L5 berlanjut — "Mana
      // mungkin ada catatan begitu di musala!" — tighter CU, sisi
      // berlawanan dari S7.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: 1.0, progress: u, t: f });
    case 9:
      // S9 Ibu-ibu MCU (f633-750, 3,9 dtk): L6 — "Iya, Bu Ratna
      // benar! Anak ini memang suka mengada-ada!" — ibu-ibu
      // (id_ibu_gosip) mengangguk ke arah Bu Ratna; kerumunan di
      // latar mulai berpihak. Durasi panjang SENGAJA (pergeseran
      // opini warga terbaca di wajah + latar).
      return speakerCloseShot({ speakerBase: IBU1_POS, dist: 2.6, fov: 42, headHeight: 1.35, sideOffset: 0.9, progress: u, t: f });
    case 10:
      // S10 Kang Udin MCU (f750-822): L7 mulai — "Saya lihat
      // sendiri!" — Kang Udin membela diri, lembar masih di tangannya.
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.8, fov: 40, headHeight: 1.45, sideOffset: -1.0, progress: u, t: f });
    case 11:
      // S11 Kang Udin + Adi two-shot (f822-894): L7 berlanjut —
      // "Saya yang nemu lembar ini di lantai musala!" — Adi di
      // samping Kang Udin, mengangguk; keduanya melawan kerumunan.
      return twoShotDialogue({ leftChar: KANG_UDIN_POS, rightChar: ADI_POS, fov: 44, heightOffset: 1.25, t: f });
    case 12:
      // S12 Bu Ratna CU shouts (f894-966): L8 — "[shouts] Cukup!
      // Saya yang pegang kotak ini tiap hari, bukan kalian!" — Bu
      // Ratna melangkah maju, tangan terulur ke arah lembar.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 1.85, fov: 38, headHeight: 1.45, sideOffset: -1.0, progress: u, t: f });
    case 13:
      // S13 CU tangan MEREBUT lembar (f966-1023): L8 ekor VO — tangan
      // Bu Ratna merebut lembar dari tangan Kang Udin; Kang Udin
      // terkejut, tidak sempat menahan. CENTERPIECE 1: kebenaran
      // direbut di depan mata semua orang.
      return driftCam(
        fullCam({ pos: [0.2, 1.5, -10.6], look: [-0.6, 1.4, -12.4], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 14:
      // S14 MACRO lembar DIROBEK (f1023-1128, 3,5 dtk): L9 —
      // "[angry] Kertas palsu tidak pantas dibaca di balai ini!" —
      // macro dua tangan merobek lembar jadi dua, potongan jatuh ke
      // lantai. CENTERPIECE 2: bukti fisik musnah di depan warga.
      // Tepi robekan kertas BERTEKSTUR, bukan bidang putih flat.
      return driftCam(
        fullCam(macroInsertShot({ target: [0.3, 1.2, -12.5], offset: [0.15, 0.3, 1.1], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 15:
      // S15 Ibu kedua MCU (f1128-1218): L10 — "Pemabuk memang
      // begitu, ngomong apa saja bisa!" — ibu kedua (id_ibu_sepuh)
      // menoleh ke Kang Udin; cap pemabuk ditempel di depan warga.
      return speakerCloseShot({ speakerBase: IBU2_POS, dist: 2.6, fov: 42, headHeight: 1.35, sideOffset: -0.9, progress: u, t: f });
    case 16:
      // S16 Kang Udin MCU sad (f1218-1335, 3,9 dtk): L11 — "[sad]
      // Saya sudah berhenti minum. Saya cuma mau yang benar." —
      // Kang Udin menunduk, suara pelan; slow push-in. Durasi panjang
      // SENGAJA (kekalahan pembela terbaca di wajah).
      return speakerCloseShot({ speakerBase: KANG_UDIN_POS, dist: 2.2, fov: 40, headHeight: 1.45, sideOffset: 1.0, progress: u, t: f });
    case 17:
      // S17 Bu Ratna MCU tantangan (f1335-1380): L12 (CELAH 3, vote
      // pihak) mulai — "Siapa yang masih percaya anak ini?" — Bu
      // Ratna menantang kerumunan, tangan terangkat.
      return speakerCloseShot({ speakerBase: BU_RATNA_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 0.8, progress: u, t: f });
    case 18:
      // S18 Wide kerumunan VOTE (f1380-1425): L12 berlanjut —
      // "Angkat tangan!" — wide dari TIMUR balai menghadap BARAT
      // (cross-axis): TIDAK ADA tangan yang terangkat. Warga diam —
      // bukan setuju, tapi takut. Ayah berdiri di samping Adi, tangan
      // di bahu Adi (tidak terangkat — dia percaya, tapi tidak berani
      // melawan kerumunan di depan umum).
      return driftCam(
        fullCam({ pos: [3.0, 1.7, -12.0], look: [-0.5, 1.2, -13.0], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 19:
      // S19 Pak RT MCU pengumuman (f1425-1542, 3,9 dtk): L13 —
      // "Cukup. Sidang putusan malam ini, jam tujuh. Semua datang."
      // — pengumuman RESMI, bukan putusan: sidang final tetap Ep10.
      // Slow push-in, Pak RT menatap kerumunan. Durasi panjang
      // SENGAJA (deadline Hari 3 jam 19:00 ditegaskan).
      return speakerCloseShot({ speakerBase: PAK_RT_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: -1.2, progress: u, t: f });
    case 20:
      // S20 Ayah MCU (f1542-1647, 3,5 dtk): L14 — "[sad] Di, ayah
      // percaya kamu. Ayah selalu percaya kamu." — ayah angkat Adi
      // (id_male) berbisik ke Adi; satu-satunya suara yang membela
      // Adi setelah Kang Udin dikalahkan.
      return speakerCloseShot({ speakerBase: AYAH_POS, dist: 2.6, fov: 42, headHeight: 1.45, sideOffset: 0.8, progress: u, t: f });
    case 21:
      // S21 ANAK KECIL di pintu (f1647-1707, 2,0 dtk, TANPA KATA):
      // beat visual sunyi — anak kecil saksi (Ep4) berdiri di ambang
      // pintu, menunduk, rasa bersalah; tangan ibu di bahunya.
      // TIDAK BICARA (tidak ada suara anak di pool). Jeda SENGAJA.
      return driftCam(
        fullCam({ pos: [-1.2, 1.3, -10.5], look: [ANAK_KECIL_POS[0], 0.9, ANAK_KECIL_POS[2]], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 22:
      // S22 Wide warga pulang (f1707-1755): L15 narator VO — "Warga
      // pulang satu-satu." — kamera di UTARA balai menghadap SELATAN
      // murni ke pintu (cross-axis): warga berjalan keluar satu-satu,
      // balai mengosong.
      return driftCam(
        fullCam({ pos: [0, 1.6, -15.5], look: [0, 1.2, -8.5], fov: 54 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 23:
      // S23 CU pintu balai DITUTUP (f1755-1803): L15 berlanjut —
      // "Pintu balai ditutup." — CU pintu kayu menutup perlahan.
      // Makna tersirat: sistem yang menutup telinga.
      return driftCam(
        fullCam({ pos: [1.4, 1.5, -10.8], look: [PINTU_POS[0], 1.3, PINTU_POS[2]], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 24:
      // S24 Adi MCU menatap kamera (f1803-1862): L16 (CELAH 2, pilihan
      // moral) mulai — "Kalau kalian jadi aku, kalian masih berjuang,"
      // — Adi menatap langsung ke kamera (fourth wall).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 2.2, fov: 40, headHeight: 1.25, progress: u, t: f });
    case 25:
      // S25 Adi CU tighter (f1862-1920): L16 berlanjut — "atau
      // nyerah?" — tighter CU, sisi berlawanan; mata Adi berkaca
      // (bukan menangis — menahan).
      return speakerCloseShot({ speakerBase: ADI_POS, dist: 1.85, fov: 38, headHeight: 1.25, sideOffset: -1.0, progress: u, t: f });
    case 26:
      // S26 CU tasbih di genggaman (f1920-1974): L17 narator VO
      // (fakta + celah terbuka) — "Yang Adi pegang sekarang cuma
      // tasbih." — CU tangan Adi menggenggam tasbih coklat
      // (butiran kayu BERTEKSTUR); inisial R TIDAK terbaca di sini
      // (R pertama terbaca Ep6; artinya sebagai milik Bu Ratna baru
      // Ep9–Ep10) — jangan paksa close-up inisial.
      return driftCam(
        fullCam(macroInsertShot({ target: [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]], offset: [0.1, 0.3, 1.1], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 27:
      // S27 Adi MS + balai kosong (f1974-2028): L17 berlanjut —
      // "Malam ini, jam tujuh." — Adi berdiri sendirian di tengah
      // balai kosong, tasbih di genggaman; hitung mundur ke sidang.
      return driftCam(
        fullCam({ pos: [1.2, 1.5, -9.8], look: [ADI_POS[0], 1.0, ADI_POS[2]], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 28:
      // S28 FREEZE Adi (f2028-2109, 2,7 dtk, TANPA KATA): freeze Adi
      // sendirian di tengah balai kosong, sobekan ledger di lantai di
      // sekelilingnya, god rays pagi dari jendela atas. Pertanyaan
      // L16 menggantung — ruang tebak penonton (tuning v5).
      return parallaxRevealShot({
        subject: [ADI_POS[0], 1.0, ADI_POS[2]],
        startPos: [0.1, 1.5, -9.8],
        endPos: [0.9, 1.5, -9.8],
        progress: u,
        fov: 46,
        t: f,
      });
    case 29:
      // S29 WIDE balai kosong (f2109-2190, 2,7 dtk, TANPA KATA):
      // wide dari pintu — balai utuh di pagi terang, pintu tertutup,
      // kursi-kursi kosong, cahaya pagi masuk lewat jendela atas.
      // Gambar penutup episode: tempat rapat darurat, sunyi setelah
      // kekalahan. Crane naik pelan (fov 58->48).
      return craneSweepShot({
        focusPoint: [0, 1.5, -13.0],
        startPos: [0.5, 1.1, -7.0],
        endPos: [0.5, 2.2, -8.0],
        fovStart: 58,
        fovEnd: 48,
        progress: u,
        t: f,
      });
    default:
      return fullCam({ pos: [0, 1.6, -9.0], look: [0, 1.2, -13.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [0, 1.6, -9.0], look: [0, 1.2, -13.0], fov: 40 });
}
