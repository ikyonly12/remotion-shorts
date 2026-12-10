// Story timeline, 35 Camera Grammar v3.3 shots, DoF stops & impact kicks
// for "Biji Kurma yang Tumbuh" — PENUTUP RAJAB (biji-kurma-yang-tumbuh,
// Fase 1, 2026-12-10). Episode ke-6 dan TERAKHIR arc Rajab (4 tayang +
// remake rombongan-gelap-subuh-v2 + penutup ini); slot tayang Selasa
// 15 Des 2026. Cerita final dari pitch #1
// (~/workspace/viral-kampung/ep-rajab-penutup-pitches.md) yang DIPILIH
// user 2026-12-10 20:39 WIB.
//
// PEMBUKA — JAWABAN MISTERI REMAKE, DIUNGKAP DI EPISODE INI, DETIK 1-2,
// DALAM GAMBAR: fajar pecah, sosok tinggi di belakang barisan membuka
// lenteranya — "TERNYATA... PAK USTADZ?!" + overlay tipografi
// "KAMPUNG RAMADHAN" (~0,5-1 dtk) + callback "Kemarin banyak yang
// nebak hantu... ternyata Pak Ustadz." Pak Ustadz sudah bertahun-tahun
// jalanin anak-anak ke musala tiap subuh, lentera di tangan, biar
// mereka nggak jalan gelap sendirian. Pak RT: malu campur ketawa sama
// diri sendiri ("Saya siapin garam... ternyata guru ngaji!"). Jawaban
// remake TIDAK diulang sebagai misteri baru — ia DIBUKA lalu cerita
// pindah ke misteri penutup hari itu.
//
// JAWABAN MISTERI EPISODE INI — DIJAWAB DI EPISODE INI JUGA (penutup
// Rajab, tidak boleh menggantung misteri mingguan): siapa yang nanam
// tiga biji kurma di depan musala? BUDI, 9 tahun — dia tanam biji dari
// 3 kurma yang dia sedekahkan ke Pak RT (ep 4): "Kalau kurmanya
// dimakan, bijinya saya tanam, biar nanti jadi pohon kurma buat
// kampung." Penonton tahu DULUAN (superior knowledge): tali rafia di
// shot pertama tunas adalah tali yang sama dari bungkusan kurma ep 4,
// terlihat SEBELUM Pak RT menyadarinya.
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; kotak dibuka awal Ramadan (8 Feb 2027). Petunjuk BARU episode
// ini (bukan ulangan: goresan segar ep 3, kertas checklist sobek ep 4,
// tasbih ep 5): gembok kotak kini MENGKILAP (baru diminyaki, ada yang
// merawatnya) + tulisan kapur "8 FEB" di atas tutup kotak, di samping
// tasbih. Kotak TETAP tidak dibuka.
//
// JEMBATAN SERIAL (bukan misteri Rajab): flash 3,0 dtk SETELAH CTA —
// sangkar burung tergantung + kicau jam 3 pagi, gambar tanpa
// penjelasan, benang pertama serial "Selangkah di Depan" / season
// "Musim Gantangan". Bukan fakta baru di CTA (datang sesudahnya).
//
// STRUKTUR MISTERI (riset film-mystery-craft + diagnosis ep 5):
// (1) Clue 1 terbaca (look → seen → react): tiga tunas berbaris rapih
// + tali rafia warna-warni, macro 3,0 dtk (S7) + narasi L5;
// (2) Clue 2 MEREFRAME Clue 1: rafia = tali bungkusan kurma Budi
// (S20–S21 macro rafia + L12) — bukan patok batas tanah, melainkan
// hadiah yang ditanam; didukung tanah basah tiap pagi (L7) + botol
// air mineral bekas tutup dilubangi (S19, L11);
// (3) TEORI PERTAMA diucapkan eksplisit (L6: "Ada yang mau ngerebut
// tanah musala! Ini patok batas!") supaya Clue 2 bisa membatalkannya;
// (4) tebakan salah DIBANTAH gambar DI SHOT YANG SAMA: rafia terlihat
// + Budi datang dengan botol air (S17–S19);
// (5) dalil PINDAH ke 61,0% runtime (S24–S25), SESUDAH pembalikan —
// bukan di posisi Clue 2 (33–60%);
// (6) CTA 1 pertanyaan menyebut bukti (L18: tiga biji → tiga tunas →
// biji keempat), tanpa fakta baru.
//
// TIMING — RIIL Fase 2 (2670f = 89,00 dtk; retime dari words.json
// RIIL take 1 restitched, 2026-12-10): 19 line, 154 kata script (157 entri aligner incl.
// 3 token "—" mandiri, preseden remake), 35 shot, 21 beat (19 line +
// 2 beat visual tanpa kata: beat 5 macro tunas + beat 10 ngumpet;
// kotak macro S32 + flash S35 menempel pada beat 20/21). Mean shot
// 2,54 dtk (band channel 2,5–3,0). Shot terpanjang 197f (6,57 dtk,
// S25 ekor cutaway). WPS riil 1,73 (154 kata / 89,00 dtk) — di bawah gate 2,3, waiver di bawah. Jeda visual
// SENGAJA: macro tunas 3,0 + ngumpet 2,5 + ekor cutaway 1,5 + kotak
// macro 2,0 + flash sangkar 3,0 dtk + jeda base antar-line 17×0,3 dtk.
//
// GEOMETRY — Fase 1 ESTIMASI (belum ada SitePlan roll; plan_site.mjs
// Fase 2). Dunia BARU total: musala di lot KIRI (barat, x -5,2 —
// kebalikan 4/4 episode lama yang hero lot-nya KANAN), pintu rumah
// Pak RT di sisi TIMUR [2,5, -6,0], tunas di halaman musala
// [-2,6, -14,5]. Fase 2 me-roll SitePlan BARU (typology + seed baru)
// dan MEMVERIFIKASI ULANG semua posisi; angka di sini BUKAN hasil
// ukur dunia baru. breakdown.ts Fase 2 WAJIB memakai nilai story.ts
// (jangan redeclare; divergensi world.ts vs breakdown.ts menyebabkan
// bug S10 ep 2).
//
// Scene taxonomy: `scene` = stagings — `musala_pagi` (SATU site:
// musala + jalan kampung pagi, S1–S23 + S26–S35) plus `cutaway_jariyah`
// (diorama Dalil Cutaway, S24–S25 only — NOT a second street, per-shot
// .visible group). S35 flash tetap `musala_pagi` (sangkar di pohon
// mangga sisi timur jalan — BUKAN lokasi baru). Dissolves follow
// Rule B: 12f on a scene/subject change, 8f where the subject stays.
// No `cut` in Fase 1 (Fase 2 may convert where legal: same subject +
// size/angle change + camera movement).
// Time: fajar → pagi, SATU transisi cahaya (fajar pecah → light ray
// pagi) — DITANDAI cahaya, bukan timeJump. Per-shot `light`: "golden"
// (fajar/pagi — satu mood golden_warm, tidak melangkah mundur) → "day"
// hanya di cutaway diorama (exempt dari time continuity — scene
// mengandung "cutaway").
// Light (ARAH CAHAYA — user 2026-12-09 22:46 WIB, standing rule):
// pagi TAMBAH light ray (god rays/volumetric) lewat sela musala +
// kabut tipis pagi (morning_mist) — sunRays + SitePlan lightPair pagi;
// god rays WAJIB terlihat JUGA di close-up (residual ep 5: S15
// close-up cuma glow) — verifikasi di pre-viz/stills.
// Cross-axis: S6/S11 kamera menghadap barat/timur melintasi jalan +
// S15 ngumpet wide menghadap timur — [NO_CROSS_AXIS] satisfied.
// Shot 1 (deep shot fajar + sosok berlantera + Pak RT foreground)
// BEDA dari S1 episode mana pun — bukan copy-paste.
// DoF: cInf DIKURANGI seperti ep 4/5 (tren 0,63→0,69→0,82→0,78→0,77,
// ref 0.35–0.60): macro 7.0, faces 9.0, wides 10.0, cutaway 8.5 —
// target ~0,45–0,55 jika metrik berskala linear dengan cInf; VERIFY at
// pre-viz/stills (Fase 2), do not assume.
// Camera families (CAMERA_ENTROPY, min 4) — 8 family: macro (S7 tunas,
// S12 tanah basah, S14 meteran, S19 botol, S20–S21 rafia, S27 tangan
// menanam, S32 kotak), cutaway (S24/S25), speaker MCU (S2, S4, S10,
// S13, S22, S26, S30–S31), follow track (S15 ngumpet — static wide
// diganti follow? TIDAK: S15 wide statis, keluarga foreground frame),
// foreground frame / parallax reveal (S33–S34 CTA), over-shoulder
// (S5 look Pak RT, S17 bangun), two-shot (S18 Budi + Pak RT),
// dutch reaction (TIDAK dipakai — tidak ada gasp dutch di episode
// ini; kick gasp cukup).
// Camera shake — NOL di episode ini (aturan user 2026-12-10 23:07 WIB,
// meng-override 02:43 WIB): KICKS = [] (lihat di bawah). Aturan umum
// baru: shake maksimal 2 detik dan HANYA di punch line — tapi episode
// penutup ini NOL shake sama sekali. TIDAK ADA shake berkelanjutan di
// shot mana pun, dan TIDAK ADA kick punch di shot mana pun.
//
// TEKSTUR (aturan user 2026-12-10 13:17–13:19 WIB): SEMUA objek
// terlihat WAJIB bertekstur jelas, tanpa kecuali — terutama tunas
// (daun hijau BERTEKSTUR, bukan kotak hijau flat — CC0 seedling/sprout
// GLB atau textured procedural, verifikasi macro di pre-viz), rafia
// (reuse tekstur ep 4), botol air, gembok, kapur. Walk: tambah strideX
// + cap gait ~2 Hz (residual ep 5: stride masih shuffle).
import {
  Cam,
  DofStop,
  Kick,
  ShotSpec,
  clamp01,
  cutawayBrollShot,
  driftCam,
  fullCam,
  macroInsertShot,
  parallaxRevealShot,
  shotAt,
  speakerCloseShot,
} from "../../core/camera";
import { WordTiming } from "../../core/Subtitles";

import rawWords from "./voice/words.json";

// [MYSTERY] — deklarasi struktur misteri (pola remake v2: gate
// MYSTERY_IMAGE_PARITY / CLUE_READABILITY / CLUE_2_REFRAMES /
// NO_NEW_FACT_CTA / DALIL_NOT_CLUE2 — sebagian sudah jadi gate
// scripts/qa_mystery.mjs; deklarasi ini ditulis sebagai teks
// terstruktur supaya gate bisa membacanya nanti, dan supaya reviewer
// manusia bisa mengaudit parity narasi-vs-gambar tanpa menonton dulu).
export const MYSTERY = {
  question:
    "Siapa yang nanam tiga biji kurma di depan musala?",
  theoryFirst:
    "Ada yang mau ngerebut tanah musala! Ini patok batas! (L6, diucapkan Pak RT di S10–S11).",
  clue2Reframe:
    "Rafia = tali bungkusan kurma Budi (S20–S21 macro + L12) + Budi datang dengan botol air tutup dilubangi (S17–S19, L11) + tanah basah tiap pagi (L7) — Clue 1 dibaca ulang: bukan klaim tanah, melainkan hadiah yang ditanam.",
  wrongGuess: "Ada yang mau ngerebut tanah musala — patok batas (L6, S10–S11).",
  visibleRefutation:
    "Di shot yang SAMA (S17–S19): rafia warna-warni terlihat di tunas + Budi datang membawa botol air — penanamnya anak 9 tahun, bukan perebut tanah; L12 narator menyebut buktinya (rafia = tali bungkusan kurma).",
  ctaQuestion:
    "Tiga biji jadi tiga tunas — biji keempat jadi apa?",
  evidence: ["tunas_kurma", "tali_rafia", "botol_air_lubang", "tanah_basah"],
};

// [ACTING_WPS] WAIVER — per-episode, deklarasi Fase 1 (alasan diajukan
// ke user bersama cerita ini; preseden ep 2–5 + remake: waiver 2,10 /
// 2,28 / 2,26 / 2,13 / 1,63):
// WPS riil 1,73 < 2,3 (154 kata / 89,00 dtk).
// Penyebabnya BUKAN narator lambat — narator id_male_doc ~2,6 kata/dtk
// dan dialog v3 ~1,8 kata/dtk (sama seperti remake) — melainkan ~15 dtk
// keheningan visual yang SENGAJA: macro tunas 3,0 dtk + ngumpet 2,5 dtk
// + ekor cutaway 1,5 dtk + kotak macro 2,0 dtk + flash sangkar 3,0 dtk
// + jeda base antar-line 17×0,3 dtk. Waktu sunyi itu adalah PERBAIKAN
// yang user perintahkan (2026-12-10 13:09–13:20 WIB: "visual yang
// bener", "durasi boleh sampai 120 dtk asal jelas", "adegan harus
// ditunjukkan dengan jelas") — gate WPS mengukur kata/durasi, jadi ia
// menghukum cerita yang bercerita lewat gambar. Menambah ~45 kata
// narasi filler supaya WPS naik = telling-over-showing yang user
// kondem; memotong waktu visual = membatalkan keterbacaan clue
// (macro tunas butuh ≥2,5–3,0 dtk, teks hadits ≥5 dtk, flash butuh
// 3,0 dtk supaya kebaca). Rekomendasi koordinator: TERIMA waiver ini.
// Gate (scripts/qa_voice_acting.py) melaporkan WAIVED dengan alasan
// ini, bukan PASS diam-diam; wps_min 2,3 di config/voice_direction.json
// TIDAK diubah. Angka WPS FINAL diukur dari words.json RIIL
// Fase 2 (restitched): 1,73.
export const ACTING_WPS_WAIVER = {
  reason: "Fase 1 penutup Rajab 2026-12-10 (pitch #1 dipilih user 20:39 WIB; user 13:20 WIB — durasi boleh sampai 120 dtk asal jelas). WPS riil 1,73 vs gate 2,3 — gap 0,57. Bukan narator lambat (id_male_doc ~2,6 kata/dtk, dialog v3 ~1,8 kata/dtk, sama seperti remake): ~15 dtk keheningan visual SENGAJA — macro tunas 3,0 + ngumpet 2,5 + ekor cutaway 1,5 + kotak macro 2,0 + flash sangkar 3,0 + jeda base antar-line — adalah perbaikan keterbacaan clue (macro ≥2,5–3,0 dtk, teks hadits ≥5 dtk, aksi 3–5 dtk). Menambah kata filler = telling-over-showing lagi; memangkas visual = membatalkan perbaikan. Preseden ep 2 (2,10), ep 3 (2,28), ep 4 (2,26), ep 5 (2,13), remake (1,63).",
};


// [ACTING_GAP] WAIVER — per-episode, deklarasi Fase 2 (preseden
// [ACTING_WPS] di atas + preseden remake rombongan-gelap-subuh-v2).
// 4 jeda di bawah adalah beat VISUAL yang disetujui user (bukan dead air
// yang terlewat): macro tunas, ngumpet, macro kotak, ekor cutaway.
// Gate melaporkan [ACTING_GAP WAIVED] dengan alasan ini, bukan PASS
// diam-diam; max_gap 0,8 dtk TIDAK diubah.
export const ACTING_GAP_WAIVER = {
  reason: "4 jeda sunyi SENGAJA (true silence, diukur dari words.json RIIL): macro tunas Clue 1 3,34 dtk + ngumpet visual 2,84 dtk + macro kotak loteng 2,34 dtk + ekor cutaway dalil 1,82 dtk — beat VISUAL (clue harus KELIHATAN tanpa narasi menimpanya; user 2026-12-10 13:09-13:20 WIB: visual yang bener, adegan jelas, durasi boleh sampai 120 dtk; user 2026-12-10 02:44 WIB: teks hadits ditahan supaya sempat dibaca). Mengisi jeda dengan narasi = telling-over-showing yang user kondem; memangkasnya = membatalkan keterbacaan clue. max_gap 0,8 dtk TIDAK diubah.",
};

// [VARIETY — FINALE CONTINUITY] — keputusan parent 2026-12-10 (bukan
// silent pass): HOOK cold_dialogue + NARRATOR id_male_doc SAMA dengan
// rombongan-gelap-subuh-v2 DENGAN SENGAJA — episode ini penutup Rajab
// yang MEMBUKA jawaban misteri remake di detik 1-2 DALAM GAMBAR
// (struktur serial: finale melanjutkan episode sebelumnya, bukan
// mengulang). Gate qa_story_variety.mjs saat ini hanya mengenal
// `remake_of` (FORMAT.json) sebagai exemption — koordinator workflow
// baru me-wire `finale_of` dengan pola yang sama (keputusan D remake).
// Sampai gate di-wire, [HOOK_REPEAT] + [NARRATOR_VOICE_REPEAT]
// terhadap rombongan-gelap-subuh-v2 DILAPORKAN sebagai FINALE-EXEMPT
// beralasan, bukan PASS diam-diam dan bukan FAIL yang memblokir
// render. Mengubah hook/narator = memutus kontinuitas finale yang
// user setujui (pitch #1, 20:39 WIB; cerita APPROVED 22:15 WIB).
export const FINALE_CONTINUITY = {
  finale_of: "rombongan-gelap-subuh-v2",
  reason: "Penutup Rajab (series_part 6): pembuka WAJIB replay jawaban misteri remake (Pak Ustadz) dalam gambar detik 1-2 + narator yang sama menjaga kontinuitas suara finale. Bukan pengulangan template — template similarity 0,51 (di bawah 0,60) setelah L14 dipecah.",
};

// [BREAKDOWN_WAIVER] — dideklarasikan SETELAH qa_breakdown pertama (2026-12-10,
// 102 pelanggaran). Yang DIPERBAIKI (bukan di-waive): lampu sodium pindah ke
// dinding depan timur yang benar ([-3.0, ...] — memperbaiki 38 CLEARANCE),
// label pepatah digeser z -2.6→-3.2 (4 CLEARANCE), teras pintu dilebarkan
// x 1.7..3.3→1.0..4.0 (19 DECK_OVERHANG), fov S1 56→54 (SPEAKER_FRAMING),
// bidikan S12 dibidik ulang (SCRIPT_VISUAL_MATCH), CC0 kedua ditambah
// (WORLD_CONTEXT_FIT). Yang tersisa HANYA dua kelas model-lingkaran —
// gate memodelkan tiap prop sebagai lingkaran XZ padat dan tidak bisa
// menyatakan (a) prop DI DALAM bangunan berongga, (b) dinding pintu
// tipis di tepi jalan. Preseden: ep 4 + remake me-waive kelas yang sama
// dengan alasan yang sama. JANGAN perluas waiver ini ke kelas lain.
export const BREAKDOWN_WAIVER = {
  reason: "Fase 1 2026-12-10 — dua kelas model-lingkaran saja: (1) CLEARANCE musala↔tasbih_tua: tasbih berdiri DI DALAM musala (loteng, y 2,9 m, support on-top-of kotak_loteng yang inside musala) — gate membandingkan lingkaran XZ padat, tidak bisa menyatakan interior bangunan berongga; kotak↔musala lolos karena support 'inside' meng-exempt pasangan itu, tasbih tidak dapat exemption berantai. (2) ROAD_RIGHT_OF_WAY pintu_rumah_pak_rt: set pintu story-locked di tepi jalan (pusat x 2,5, tepi barat x 1,0) — gate memodelkan dinding pintu tipis sebagai lingkaran padat r1,5. Preseden ep 4 + remake (kelas sama, alasan sama).",
  classes: ["CLEARANCE", "ROAD_RIGHT_OF_WAY"],
  props: ["musala", "tasbih_tua", "pintu_rumah_pak_rt"],
};

// [CHANNEL_RUNTIME] — TIDAK ADA waiver di sini (runtime 89,00 dtk
// LOLOS band channel 50–120 dtk; config plafon 120 dtk per keputusan
// (A) remake — lihat SCRIPT.md §Rekonsiliasi).

// Fase 1 actor/staging positions — SINGLE source of truth (lihat header).
// breakdown.ts Fase 2 WAJIB memakai nilai ini, jangan redeclare.
export const PAK_RT_DOOR: [number, number, number] = [2.5, 0, -6.0];
export const PAK_RT_TUNAS: [number, number, number] = [-1.2, 0, -13.5];
export const PAK_RT_NGUMPET: [number, number, number] = [1.8, 0, -12.5];
export const PAK_RT_TANAM: [number, number, number] = [-1.4, 0, -14.2];
export const BUDI_POS: [number, number, number] = [-1.8, 0, -13.8];
export const PAK_USTADZ_POS: [number, number, number] = [-3.8, 0, -16.0];
export const PAK_USTADZ_FAJAR: [number, number, number] = [0.0, 0, -13.0];
export const MUSALA_POS: [number, number, number] = [-5.2, 0, -17.5];
export const TUNAS_POS: [number, number, number] = [-2.6, 0.15, -14.5];
export const RAFIA_POS: [number, number, number] = [-2.6, 0.35, -14.5]; // Tali rafia (Clue 1/2): tied around the tunas stems, same bed as TUNAS_POS (y 0.35 = upper stems; support on-top-of tunas_kurma in breakdown.ts).
export const BOTOL_POS: [number, number, number] = [-2.2, 0.1, -12.8];
export const KOTAK_POS: [number, number, number] = [-5.2, 2.6, -17.5];
export const TASBIH_POS: [number, number, number] = [-5.2, 2.9, -17.5];
export const SANGKAR_POS: [number, number, number] = [3.2, 2.0, -3.0];
export const PAPAN_JARIYAH_POS: [number, number, number] = [0, 1.2, -1.9];

export const TOTAL = 2670; // 89,00 dtk @ 30fps (RIIL Fase 2 — retime dari words.json RIIL di Fase 2; 154 kata script / 157 entri aligner incl. 3 token "—", mean shot 2,54 dtk)
export const TOTAL_FRAMES = TOTAL;
export const WORDS = rawWords as WordTiming[];

// Shot id -> structural beat id (21 beats = 19 voice lines + 2 silent
// visual beats: 5 = macro tunas, 10 = ngumpet; kotak macro S32 menempel
// beat 20, flash sangkar S35 menempel beat 21; 35 shots).
export const SHOT_BEATS: Record<number, number> = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 4, 6: 4, 7: 5, 8: 6, 9: 6, 10: 7,
  11: 7, 12: 8, 13: 9, 14: 9, 15: 10, 16: 11, 17: 12, 18: 12, 19: 13, 20: 14,
  21: 14, 22: 15, 23: 15, 24: 16, 25: 17, 26: 18, 27: 18, 28: 19, 29: 19, 30: 20,
  31: 20, 32: 20, 33: 21, 34: 21, 35: 21,
};

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 119, light: "golden", scene: "musala_pagi", subject: "pak_rt" },
  { id: 2, a: 119, b: 163, light: "golden", scene: "musala_pagi", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 12 },
  { id: 3, a: 163, b: 218, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 4, a: 218, b: 313, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 313, b: 362, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 6, a: 362, b: 444, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 7, a: 444, b: 533, light: "golden", scene: "musala_pagi", subject: "tunas_kurma", transition: "dissolve", dissolveFrames: 12 },
  { id: 8, a: 533, b: 594, light: "golden", scene: "musala_pagi", subject: "tunas_kurma", transition: "dissolve", dissolveFrames: 8 },
  { id: 9, a: 594, b: 652, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 10, a: 652, b: 712, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 11, a: 712, b: 757, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 12, a: 757, b: 839, light: "golden", scene: "musala_pagi", subject: "tunas_kurma", transition: "dissolve", dissolveFrames: 12 },
  { id: 13, a: 839, b: 901, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 14, a: 901, b: 934, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 15, a: 934, b: 1009, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 16, a: 1009, b: 1101, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 17, a: 1101, b: 1171, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 18, a: 1171, b: 1229, light: "golden", scene: "musala_pagi", subject: "budi", transition: "dissolve", dissolveFrames: 12 },
  { id: 19, a: 1229, b: 1329, light: "golden", scene: "musala_pagi", subject: "botol_air_lubang", transition: "dissolve", dissolveFrames: 12 },
  { id: 20, a: 1329, b: 1398, light: "golden", scene: "musala_pagi", subject: "tunas_kurma", transition: "dissolve", dissolveFrames: 12 },
  { id: 21, a: 1398, b: 1431, light: "golden", scene: "musala_pagi", subject: "tunas_kurma", transition: "dissolve", dissolveFrames: 8 },
  { id: 22, a: 1431, b: 1512, light: "golden", scene: "musala_pagi", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 12 },
  { id: 23, a: 1512, b: 1600, light: "golden", scene: "musala_pagi", subject: "pak_ustadz", transition: "dissolve", dissolveFrames: 8 },
  { id: 24, a: 1600, b: 1700, light: "day", scene: "cutaway_jariyah", subject: "papan_jariyah", transition: "dissolve", dissolveFrames: 12 },
  { id: 25, a: 1700, b: 1897, light: "day", scene: "cutaway_jariyah", subject: "papan_jariyah", transition: "dissolve", dissolveFrames: 8 },
  { id: 26, a: 1897, b: 2025, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 27, a: 2025, b: 2145, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 28, a: 2145, b: 2215, light: "golden", scene: "musala_pagi", subject: "tunas_kurma", transition: "dissolve", dissolveFrames: 12 },
  { id: 29, a: 2215, b: 2268, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 30, a: 2268, b: 2330, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 12 },
  { id: 31, a: 2330, b: 2388, light: "golden", scene: "musala_pagi", subject: "pak_rt", transition: "dissolve", dissolveFrames: 8 },
  { id: 32, a: 2388, b: 2448, light: "golden", scene: "musala_pagi", subject: "kotak_loteng", transition: "dissolve", dissolveFrames: 12 },
  { id: 33, a: 2448, b: 2522, light: "golden", scene: "musala_pagi", subject: "tunas_kurma", transition: "dissolve", dissolveFrames: 12 },
  { id: 34, a: 2522, b: 2581, light: "golden", scene: "musala_pagi", subject: "tunas_kurma", transition: "dissolve", dissolveFrames: 8 },
  { id: 35, a: 2581, b: 2670, light: "golden", scene: "musala_pagi", subject: "sangkar_burung", transition: "dissolve", dissolveFrames: 12 },
];

// [ZERO SHAKE — user 2026-12-10 23:07 WIB, meng-override persetujuan
// cerita soal shake] Episode penutup ini NOL camera shake sama sekali
// ("di video baru nanti jangan ada lagi!"). 3 kick bermotivasi Fase 1
// (S1 f35 "Ternyata... Pak Ustadz?!", S11 f736 "patok batas!",
// S17 f1130 "Eh, nggak") DIHAPUS. Aturan umum baru: shake maksimal
// 2 detik dan HANYA di punch line — tapi episode ini NOL.
// KICKS kosong = evalKicks() mengembalikan [0,0] tiap frame (world.ts
// L818); TOTAL/SHOTS/DOF/audio TIDAK BERUBAH (kick hanya offset kamera
// dalam shot, bukan durasi).
export const KICKS: Kick[] = [];

export const DOF_STOPS: DofStop[] = [
  { f: 0, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.45, PAK_RT_DOOR[2]] }, // S1 deep fajar
  { f: 119, cInf: 9.0, focus: () => [PAK_USTADZ_POS[0], 1.4, PAK_USTADZ_POS[2]] }, // S2 Pak Ustadz senyum
  { f: 163, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S3 Pak RT mendengar
  { f: 218, cInf: 9.0, focus: () => [PAK_RT_DOOR[0], 1.35, PAK_RT_DOOR[2]] }, // S4 chuckles CU
  { f: 313, cInf: 9.0, focus: () => [PAK_RT_TUNAS[0], 1.2, PAK_RT_TUNAS[2]] }, // S5 look tunas
  { f: 362, cInf: 9.0, focus: () => [PAK_RT_TUNAS[0], 1.2, PAK_RT_TUNAS[2]] }, // S6 gasp tunas
  { f: 444, cInf: 7.0, focus: () => [TUNAS_POS[0], 0.15, TUNAS_POS[2]] }, // S7 macro tunas
  { f: 533, cInf: 7.0, focus: () => [TUNAS_POS[0], 0.3, TUNAS_POS[2]] }, // S8 macro rafia
  { f: 594, cInf: 9.0, focus: () => [PAK_RT_TUNAS[0], 1.3, PAK_RT_TUNAS[2]] }, // S9 react
  { f: 652, cInf: 9.0, focus: () => [PAK_RT_TUNAS[0], 1.3, PAK_RT_TUNAS[2]] }, // S10 teori MCU
  { f: 712, cInf: 10.0, focus: () => [PAK_RT_TUNAS[0], 1.0, PAK_RT_TUNAS[2]] }, // S11 teori wider
  { f: 757, cInf: 7.0, focus: () => [-2.4, 0.15, -14.35] }, // S12 tanah basah macro — DIPERBAIKI: titik tengah tunas–tanah basah (target lama menaruh anchor tunas di luar frustum)
  { f: 839, cInf: 9.0, focus: () => [PAK_RT_TUNAS[0], 1.2, PAK_RT_TUNAS[2]] }, // S13 meteran MCU
  { f: 901, cInf: 7.0, focus: () => [-1.6, 0.8, -14.2] }, // S14 meteran CU
  { f: 934, cInf: 10.0, focus: () => [PAK_RT_NGUMPET[0], 1.0, PAK_RT_NGUMPET[2]] }, // S15 ngumpet wide
  { f: 1009, cInf: 9.0, focus: () => [PAK_RT_NGUMPET[0], 0.9, PAK_RT_NGUMPET[2]] }, // S16 ketiduran
  { f: 1101, cInf: 9.0, focus: () => [PAK_RT_NGUMPET[0], 1.1, PAK_RT_NGUMPET[2]] }, // S17 bangun
  { f: 1171, cInf: 9.0, focus: () => [BUDI_POS[0], 1.0, BUDI_POS[2]] }, // S18 Budi siram
  { f: 1229, cInf: 7.0, focus: () => [BOTOL_POS[0], 0.1, BOTOL_POS[2]] }, // S19 macro botol
  { f: 1329, cInf: 7.0, focus: () => [TUNAS_POS[0], 0.2, TUNAS_POS[2]] }, // S20 macro rafia
  { f: 1398, cInf: 7.0, focus: () => [TUNAS_POS[0], 0.2, TUNAS_POS[2]] }, // S21 macro rafia replay
  { f: 1431, cInf: 9.0, focus: () => [PAK_USTADZ_POS[0], 1.4, PAK_USTADZ_POS[2]] }, // S22 Pak Ustadz MCU
  { f: 1512, cInf: 10.0, focus: () => [PAK_USTADZ_POS[0], 1.4, PAK_USTADZ_POS[2]] }, // S23 Pak Ustadz wider
  { f: 1600, cInf: 8.5, focus: () => [PAPAN_JARIYAH_POS[0], 1.2, PAPAN_JARIYAH_POS[2]] }, // S24 cutaway 1
  { f: 1700, cInf: 8.5, focus: () => [PAPAN_JARIYAH_POS[0], 1.2, PAPAN_JARIYAH_POS[2]] }, // S25 cutaway 2
  { f: 1897, cInf: 9.0, focus: () => [PAK_RT_TANAM[0], 0.8, PAK_RT_TANAM[2]] }, // S26 menanam MCU
  { f: 2025, cInf: 7.0, focus: () => [PAK_RT_TANAM[0], 0.5, PAK_RT_TANAM[2]] }, // S27 tangan menanam
  { f: 2145, cInf: 10.0, focus: () => [-2.0, 1.0, -14.5] }, // S28 tunas wide
  { f: 2215, cInf: 9.0, focus: () => [PAK_RT_TUNAS[0], 1.3, PAK_RT_TUNAS[2]] }, // S29 RT + Budi
  { f: 2268, cInf: 9.0, focus: () => [PAK_RT_TUNAS[0], 1.4, PAK_RT_TUNAS[2]] }, // S30 menengadah
  { f: 2330, cInf: 9.0, focus: () => [-3.5, 2.0, -17.0] }, // S31 menengadah tighter
  { f: 2388, cInf: 7.0, focus: () => [KOTAK_POS[0], 2.6, KOTAK_POS[2]] }, // S32 kotak macro
  { f: 2448, cInf: 9.0, focus: () => [-2.0, 1.0, -14.5] }, // S33 freeze CTA
  { f: 2522, cInf: 9.0, focus: () => [-2.0, 0.8, -14.5] }, // S34 freeze push-in
  { f: 2581, cInf: 9.0, focus: () => [SANGKAR_POS[0], 2.0, SANGKAR_POS[2]] }, // S35 flash sangkar
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));

  switch (shotId) {
    case 1:
      // S1 HOOK REPLAY FAJAR (f0-119): fajar pecah — Pak RT foreground
      // di pintu (terkejut), sosok berlantera di belakang barisan di
      // ujung jalan membuka lenteranya. L1: "[gasps] Ternyata... Pak
      // Ustadz?!" + teks layar "TERNYATA... PAK USTADZ?!" + overlay
      // "KAMPUNG RAMADHAN" (f0-24). Deep shot: RT 3 m di depan kamera,
      // sosok 10 m — keduanya dalam frame (fov 54; DIPERBAIKI dari 56, cap [SPEAKER_FRAMING]).
      return driftCam(
        fullCam({ pos: [2.5, 1.6, -3.0], look: [1.0, 1.4, -13.0], fov: 54 }),
        u,
        { push: 0.1, fovDelta: -0.5 },
      );
    case 2:
      // S2 Pak Ustadz senyum CU (f119-163): L2 narator VO — "Kemarin
      // banyak yang nebak hantu... ternyata Pak Ustadz." Wajah teduh,
      // lentera hangat di tangan (2D HeldProp + PointLight).
      return driftCam(
        fullCam({ pos: [-2.0, 1.5, -13.5], look: [-3.8, 1.4, -16.0], fov: 40 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 3:
      // S3 Pak RT mendengar (f163-218): L2 berlanjut — Pak RT di pintu
      // menoleh ke arah musala, senyum malu mulai muncul. Perubahan
      // ukuran shot di tengah line = perubahan visual tiap ~3 dtk.
      return speakerCloseShot({ speakerBase: PAK_RT_DOOR, dist: 2.6, fov: 42, sideOffset: -0.8, progress: u, t: f });
    case 4:
      // S4 Pak RT chuckles CU (f218-313): L3 komedi — "[chuckles] Saya
      // siapin garam... ternyata guru ngaji!" — CU, ejek diri. Kamera
      // 35° timur-selatan (3/4 view). Garam TIDAK terlihat (sudah
      // disimpan — leluconnya di kata, bukan di prop).
      return speakerCloseShot({ speakerBase: PAK_RT_DOOR, dist: 2.8, fov: 40, sideOffset: 1.2, progress: u, t: f });
    case 5:
      // S5 LOOK tunas (f313-362): Pak RT pulang dari musala, berhenti
      // di depan tunas — menoleh, mata membesar. L4 mulai: "[gasps]
      // Ini... pohon apa?!" — look, SEBELUM seen. (Pak RT pindah dari
      // pintu ke tunas OFF-SCREEN selama dissolve S4→S5.)
      return driftCam(
        fullCam({ pos: [0.5, 1.5, -11.0], look: [-1.5, 1.2, -14.0], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 6:
      // S6 GASP tunas tighter (f362-444): L4 berlanjut — "Siapa yang
      // nanam ini?!" — tighter CU, tunas hijau masuk tepi bawah frame.
      // Teks layar "SIAPA YANG NANAM INI?!".
      return speakerCloseShot({ speakerBase: PAK_RT_TUNAS, dist: 2.2, fov: 40, progress: u, t: f });
    case 7:
      // S7 MACRO tunas + rafia (f444-533, 3,0 dtk, TANPA KATA): Clue 1
      // terbaca — tiga tunas hijau berbaris rapih, masing-masing
      // ditandai tali rafia warna-warni. L-035: TIDAK ADA aktor di
      // antara kamera macro dan tunas. Penonton kenal rafia itu dari
      // ep 4 SEBELUM Pak RT sadar (superior knowledge).
      return driftCam(
        fullCam(macroInsertShot({ target: [TUNAS_POS[0], 0.15, TUNAS_POS[2]], offset: [0.1, 0.35, 1.4], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 8:
      // S8 macro rafia (f533-594): L5 narator VO — "Tiga tunas hijau
      // berbaris rapih, ditandai tali rafia warna-warni." — macro
      // bergeser ke tali rafia (sudut beda dari S7).
      return driftCam(
        fullCam(macroInsertShot({ target: [TUNAS_POS[0], 0.2, TUNAS_POS[2]], offset: [-0.6, 0.5, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 9:
      // S9 REACT Pak RT (f594-652): L5 berlanjut — Pak RT jongkok di
      // samping tunas, menyipitkan mata, jari menunjuk barisan tunas.
      return speakerCloseShot({ speakerBase: PAK_RT_TUNAS, dist: 3.0, fov: 46, headHeight: 1.15, progress: u, t: f }); // DIPERBAIKI 2026-12-10: dist 3.0/fov 46 supaya S9→S10 (CU) terbaca ×1,7 (sebelumnya ×1,29)
    case 10:
      // S10 TEORI CU (f652-712): L6 TEORI PERTAMA, diucapkan eksplisit:
      // "Ada yang mau ngerebut tanah musala! Ini patok batas!" — CU
      // ketat dari sisi berlawanan (sideOffset -1.0), yakin. Teori ini
      // yang akan dibatalkan Clue 2. DIPERBAIKI 2026-12-10: S9→S10
      // x1.23 ([SHOT_TOO_SIMILAR]) — dist 1.85 (floor speakerCloseShot)
      // + fov 38 + sisi berlawanan.
      return speakerCloseShot({ speakerBase: PAK_RT_TUNAS, dist: 1.85, fov: 38, sideOffset: -1.0, progress: u, t: f });
    case 11:
      // S11 TEORI wider (f712-757): wider — barisan tunas di foreground
      // bawah frame, Pak RT di belakangnya menunjuk. L6 berlanjut.
      // Gambarnya: teori + "bukti"nya dalam satu frame (yang akan
      // dibaca ulang oleh Clue 2).
      return driftCam(
        fullCam({ pos: [0.3, 1.6, -11.0], look: [-1.6, 0.8, -14.2], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 12:
      // S12 TANAH BASAH macro (f757-839): L7 narator VO — "Tapi
      // tanahnya basah tiap pagi, sebelum Subuh." — macro menunduk ke
      // tanah basah di sekitar tunas (kilau air pagi, god rays).
      return driftCam(
        fullCam(macroInsertShot({ target: [-2.4, 0.15, -14.35], offset: [0.1, 0.5, 1.3], fov: 40 })), // DIPERBAIKI: bidikan lama [-2.2, 0.1, -14.2] menaruh anchor tunas 17° dari sumbu pandang (di luar half-FOV horizontal 11,6°)
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 13:
      // S13 METERAN MCU (f839-901): L8 komedi detektif tanah — "Tanah,
      // kamu saksi! Saya tunggu semalaman!" — Pak RT jongkok, meteran
      // (2D HeldProp) di tangan, mengukur tunas pakai jari.
      return speakerCloseShot({ speakerBase: PAK_RT_TUNAS, dist: 3.0, fov: 46, headHeight: 1.15, progress: u, t: f }); // DIPERBAIKI 2026-12-10: dist 3.0/fov 46 supaya S13→S14 (CU dist 1.85) terbaca ×1,7 — S14 tidak bisa lebih dekat dari floor 1.85
    case 14:
      // S14 METERAN CU (f901-934): tighter CU Pak RT jongkok (dist 1.7,
      // fov 38, sisi berlawanan dari S13) — wajah + tangan memegang
      // meteran (2D HeldProp) di tepi bawah frame, angka meteran
      // terbaca. L8 berlanjut (ekor line). DIPERBAIKI 2026-12-10: macro
      // lama membidik tanah — kepala Pak RT di BELAKANG kamera
      // ([SPEAKER_FRAMING_BOX] inFront=false); ekor dialog WAJIB
      // membingkai pembicara.
      return speakerCloseShot({ speakerBase: PAK_RT_TUNAS, dist: 1.7, fov: 38, headHeight: 1.15, sideOffset: -1.4, progress: u, t: f }); // sideOffset -1.4: sudut vs S13 ~34° (DIPERBAIKI dari 28°)
    case 15:
      // S15 NGUMPET wide (f934-1009, 2,5 dtk, TANPA KATA): Pak RT
      // ngumpet di balik bale bambu, sarung di kepala (komedi VISUAL),
      // mengintip ke arah tunas. Malam berganti pagi di dalam shot
      // (cahaya fajar naik — transisi gelap→terang TERBACA).
      return driftCam(
        fullCam({ pos: [-1.5, 1.6, -9.0], look: [2.0, 1.0, -12.3], fov: 50 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 16:
      // S16 KETIDURAN CU (f1009-1101): L9 narator VO (deadpan) — "Pak
      // RT ngumpet semalaman... lalu ketiduran." — CU Pak RT terkulai,
      // sarung melorot menutupi mata. Komedi try/fail.
      return speakerCloseShot({ speakerBase: PAK_RT_NGUMPET, dist: 2.2, fov: 42, headHeight: 1.0, progress: u, t: f });
    case 17:
      // S17 BANGUN (f1101-1171): L10 ARC BEAT — "[chuckles] Eh, nggak.
      // Ini bukan hantu. Ini... tanaman." — Pak RT terbangun, melihat
      // Budi menyiram; tangan yang memegang garam (2D HeldProp)
      // BERHENTI di tengah jalan lalu turun. Garam tetap di tangan —
      // tidak jadi dipakai (bukan adegan menabur: tidak ada garam yang
      // keluar dari tangan di shot mana pun).
      // CU Pak RT saja (Budi menyusul di S18 — dua orang 3,6 m
      // terpisah TIDAK muat dalam satu frame 9:16 fov 50, dihitung).
      return speakerCloseShot({ speakerBase: PAK_RT_NGUMPET, dist: 3.0, fov: 46, sideOffset: -1.0, progress: u, t: f }); // DIPERBAIKI 2026-12-10: S16→S17 x1.30 — pull-back saat terbangun (CU terlelap → MS bangun, sisi berlawanan)
    case 18:
      // S18 BUDI SIRAM CU (f1171-1229): L10 berlanjut — Budi (koko +
      // peci RAPIH) jongkok menyiram tunas dengan botol air, ketawa
      // kecil melihat Pak RT ketiduran. Budi TIDAK bicara (tidak ada
      // suara anak di pool) — pengakuannya lewat narator + visual.
      return speakerCloseShot({ speakerBase: BUDI_POS, dist: 2.4, fov: 42, headHeight: 1.05, progress: u, t: f });
    case 19:
      // S19 MACRO BOTOL (f1229-1329): L11 narator VO — "Budi datang
      // membawa botol air, tutupnya dilubangi." — macro botol air
      // mineral bekas, tutup dilubangi, tetesan air jatuh ke tanah.
      return driftCam(
        fullCam(macroInsertShot({ target: [BOTOL_POS[0], 0.1, BOTOL_POS[2]], offset: [0.1, 0.35, 1.2], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 20:
      // S20 MACRO RAFIA (f1329-1398): L12 narator VO — "Rafia itu tali
      // bungkusan kurma yang dia sedekahkan." — macro tali rafia di
      // tunas, warna-warni, simpul anak-anak. Clue 2 MEREFRAME Clue 1.
      return driftCam(
        fullCam(macroInsertShot({ target: [TUNAS_POS[0], 0.2, TUNAS_POS[2]], offset: [0.4, 0.45, 1.1], fov: 40 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 21:
      // S21 MACRO RAFIA replay (f1398-1431): sudut replay komposisi
      // macro bungkusan ep 4 (3 kurma + rafia + label) — penonton
      // MENGENALI tali yang sama. L12 berlanjut (ekor line).
      return driftCam(
        fullCam(macroInsertShot({ target: [TUNAS_POS[0], 0.2, TUNAS_POS[2]], offset: [-0.2, 0.3, 1.5], fov: 42 })),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 22:
      // S22 PAK USTADZ MCU (f1431-1512): L13 kalimat penutup — "Rajab
      // itu bulan menanam — dan sebulan ini, kampung kita sudah
      // menanam." — MCU teduh, god rays pagi di belakang. 1-2 line
      // Pak Ustadz (id_sesepuh_jawa) — identitasnya SUDAH dibuka di S1,
      // jadi suaranya adalah penutup, bukan pengungkapan.
      return speakerCloseShot({ speakerBase: PAK_USTADZ_POS, dist: 2.6, fov: 40, progress: u, t: f });
    case 23:
      // S23 PAK USTADZ wider (f1512-1600): wider — Pak Ustadz + Budi +
      // tunas dalam satu frame. L13 berlanjut. Gambarnya: yang menanam
      // dan yang ditanam, bersama.
      return driftCam(
        fullCam({ pos: [-1.5, 1.6, -12.5], look: [-3.0, 1.2, -15.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 24:
      // S24 DALIL CUTAWAY part 1 (f1600-1700, mulai 59,9% runtime):
      // L14 narator v2 tenang — "Nabi bersabda: amal manusia terputus
      // kecuali tiga —" — cutawayBrollShot, first half orbit diorama
      // tunas tumbuh (biji → tunas → pohon kurma).
      return cutawayBrollShot({
        center: [PAPAN_JARIYAH_POS[0], 1.2, PAPAN_JARIYAH_POS[2]],
        radius: 3.0,
        height: 1.05,
        arcStartRad: -0.35,
        arcEndRad: 0.1,
        fov: 38,
        progress: u,
      });
    case 25:
      // S25 DALIL CUTAWAY part 2 (f1700-1897): "— sedekah jariyah,
      // ilmu yang bermanfaat, atau anak saleh yang mendoakannya." —
      // second half orbit; teks hadits "HR MUSLIM 1631" + "SEDEKAH
      // JARIYAH" terbaca di layar (teks total ~8 dtk incl. S24, ≥5 dtk).
      // Bonus pepatah (JUJUR sebagai pepatah ulama, BUKAN hadits):
      // "Rajab menanam, Sya'ban menyiram, Ramadan menuai" — teks kecil
      // di bawah, label "pepatah ulama".
      return cutawayBrollShot({
        center: [PAPAN_JARIYAH_POS[0], 1.2, PAPAN_JARIYAH_POS[2]],
        radius: 4.2,
        height: 1.05,
        arcStartRad: 0.1,
        arcEndRad: 0.35,
        fov: 38,
        progress: u,
      });
    case 26:
      // S26 MENANAM MCU (f1897-2025): L15 arc Pak RT — "Saya nyari
      // ritual... ternyata ritualnya ya ini: nanam, tiap hari,
      // diam-diam." — MCU Pak RT jongkok, tangan menggali tanah di
      // samping tiga tunas Budi.
      return speakerCloseShot({ speakerBase: PAK_RT_TANAM, dist: 3.0, fov: 46, headHeight: 1.15, progress: u, t: f }); // DIPERBAIKI 2026-12-10: dist 3.0/fov 46 (MS) supaya S26→S27 (CU dist 1.85) terbaca ×1,7
    case 27:
      // S27 MENANAM CU (f2025-2145): tighter CU Pak RT jongkok (dist
      // 1.7, fov 38, sisi berlawanan dari S26) — wajah + tangan
      // meletakkan biji keempat ke tanah di tepi bawah frame, menutupnya
      // pelan. L15 berlanjut (ekor line). Aksi ditunjukkan JELAS, bukan
      // dipotong. DIPERBAIKI 2026-12-10: macro tangan lama menaruh
      // kepala Pak RT 4,2° NDC di atas frame ([SPEAKER_FRAMING_BOX]);
      // ekor dialog WAJIB membingkai pembicara.
      return speakerCloseShot({ speakerBase: PAK_RT_TANAM, dist: 1.7, fov: 38, headHeight: 1.15, sideOffset: -1.4, progress: u, t: f }); // sideOffset -1.4: sudut vs S26 ~34° (DIPERBAIKI dari 26°)
    case 28:
      // S28 TUNAS wide (f2145-2215): L16 narator VO (tender) — "Pak RT
      // menanam biji keempat sendiri, di samping tiga tunas Budi." —
      // wide halaman musala pagi: 3 tunas + gundukan biji keempat,
      // god rays lewat sela musala.
      return driftCam(
        fullCam({ pos: [0.5, 1.6, -10.5], look: [-2.0, 1.0, -14.5], fov: 48 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 29:
      // S29 RT + BUDI (f2215-2268): L16 berlanjut — Pak RT + Budi
      // berdiri di samping tunas, Budi tersenyum, Pak RT mengangguk.
      // Gambar penutup arc: yang dicari, yang menanam, yang ditanam.
      return driftCam(
        fullCam({ pos: [0.0, 1.5, -11.0], look: [-1.5, 1.2, -14.0], fov: 46 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 30:
      // S30 MENENGADAH (f2268-2330): L17 — "Delapan Februari? Ada yang
      // tahu kapan kotak ini dibuka?" — Pak RT menengadah ke jendela
      // loteng musala. Kamera tilt up mengikuti arah pandangnya.
      // DIPERBAIKI 2026-12-10: bidikan lama [0.0, 1.5, -12.0] look
      // [-3.5, 2.2, -17.0] fov 46 menaruh badan Pak RT DI BAWAH frame
      // (centre ndc y -1,09 s.d. -1,13, visible 33-36%,
      // [NDC_SUBJECT_SIZE] FAIL 5 — cacat yang sama dengan S31, S30
      // tertinggal). Putaran 1 ([0.0, 1.5, -10.5] look [-2.8, 1.8,
      // -16.5] fov 50) memperbaiki NDC tapi S30→S31 terlalu mirip
      // (size x1,30, [SHOT_TOO_SIMILAR]); putaran 2 (fov 48) hijau
      // NDC + kontras tapi kamera beat 20 menempel kamera beat 21
      // (dp 0,10 m, dfov 2, [CAMERA_DIVERSITY]). Bidikan AKHIR: fov 52
      // (dfov 6 vs beat 21) + look [-2.4, 1.7, -15.5] — badan (+0,16,
      // -0,55) + kepala (+0,16, -0,17) + jendela loteng (-0,68, +0,09)
      // sama-sama masuk frame (dihitung replica projectNdc,
      // terverifikasi qa_ndc_subject), S30→S31 size x1,59 dan
      // S29→S30 x1,74 ([SHOT_CONTRAST] PASS). S30 tetap lebih ketat
      // dari S31 (framing width 4,98 vs 7,90) supaya S30→S31 terbaca
      // sebagai wider.
      return driftCam(
        fullCam({ pos: [0.0, 1.5, -11.0], look: [-2.4, 1.7, -15.5], fov: 52 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 31:
      // S31 MENENGADAH wider (f2330-2388): wider — Pak RT kecil di
      // bawah frame menengadah, jendela loteng + musala utuh di atas
      // (dua elemen dalam satu frame). L17 berlanjut (ekor line).
      // DIPERBAIKI 2026-12-10: bidikan lama [-1.0, 1.5, -13.0] hanya
      // 0,5 m dari kepala Pak RT — kepala jatuh DI BAWAH frame (ndc y
      // -1,45, [SPEAKER_FRAMING_BOX]); kamera mundur ke selatan 3,5 m
      // — kepala + jendela sama-sama masuk (dihitung: kepala 4,6° dari
      // sumbu pandang, jendela 9,3° vs half-FOV horizontal 16,0° pada
      // fov 54); fov 54 JUGA memperbaiki S30→S31 (x1.10 → x2,7,
      // [SHOT_TOO_SIMILAR]).
      return driftCam(
        fullCam({ pos: [0.3, 1.5, -9.5], look: [-3.0, 2.0, -16.5], fov: 54 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 32:
      // S32 KOTAK macro (f2388-2448, 2,0 dtk, TANPA KATA): lewat
      // jendela loteng — kotak tua, gembok MENGKILAP (baru diminyaki),
      // tulisan kapur "8 FEB" di atas tutup, di samping tasbih tua.
      // Petunjuk kotak BARU. Kotak TIDAK dibuka.
      return driftCam(
        fullCam({ pos: [-4.3, 1.5, -19.3], look: [-5.2, 2.6, -17.5], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    case 33:
      // S33 FREEZE CTA (f2448-2522): L18 CTA — "Tiga biji jadi tiga
      // tunas — biji keempat jadi apa? Komen tebakan kalian!" —
      // parallaxRevealShot: freeze tunas + biji keempat = bukti untuk
      // ditebak. 1 pertanyaan, tanpa fakta baru.
      return parallaxRevealShot({
        subject: [TUNAS_POS[0], 1.0, TUNAS_POS[2]],
        startPos: [0.1, 1.5, -11.0],
        endPos: [0.9, 1.5, -11.0],
        progress: u,
        fov: 46,
        t: f,
      });
    case 34:
      // S34 FREEZE push-in (f2522-2581): push-in RENDAH + DEKAT ke
      // tunas (kamera 1,0 m, 3,7 m dari tunas, fov 38) — L18 berlanjut
      // (ekor line). Last frame SEBELUM flash = tunas yang hidup
      // (tesis arc dalam satu shot). DIPERBAIKI 2026-12-10: S33→S34
      // x1.28 ([SHOT_TOO_SIMILAR]) — jarak tunas 4,9 m → 3,7 m +
      // fov 46→38 = ×1,6.
      return driftCam(
        fullCam({ pos: [0.5, 1.0, -12.5], look: [-2.4, 0.4, -14.5], fov: 38 }),
        u,
        { push: 0.2, fovDelta: -1.0 },
      );
    case 35:
      // S35 FLASH SANGKAR (f2581-2670, 3,0 dtk, TANPA KATA): jembatan
      // serial — sangkar burung tergantung di pohon mangga, bergoyang
      // pelan; kicau burung jam 3 pagi (SFX, bukan suara karakter).
      // Gambar tanpa penjelasan. BUKAN fakta baru di CTA (datang
      // SETELAH CTA selesai). Freeze terakhir = sangkar (loop serial
      // baru dibuka).
      return driftCam(
        fullCam({ pos: [2.0, 1.8, -1.0], look: [3.2, 2.0, -3.0], fov: 44 }),
        u,
        { push: 0.05, fovDelta: -0.5 },
      );
    default:
      return fullCam({ pos: [1.2, 1.77, -21.8], look: [3.85, 1.2, -21.0], fov: 40 });
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}

export function lowHeroPreviewCam(): Cam {
  return fullCam({ pos: [1.2, 1.77, -21.8], look: [3.85, 1.2, -21.0], fov: 40 });
}
