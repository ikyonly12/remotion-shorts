// Rombongan Gelap Subuh — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (take FINAL, 115 aligner words / 112 script
// words, last word ends 54.47 s, 2.13 w/s WAIVED; shot starts are
// round(word.s * 30), split lines cut at the phrase boundary — see
// story.ts header). Words start at f16 (0.55 s) — f0-f16 is the [gasps]
// tag audio over the S1 reveal (no words in S1's first 16f).
//
// JAWABAN MISTERI EP 4 — DIUNGKAP DI EPISODE INI: siapa yang naruh kurma
// di pintu Pak RT? BUDI, anak 9 tahun, sedekah diam-diam dari uang
// jajannya — dia dengar Pak Ustadz cerita soal sedekah sembunyi-sembunyi,
// dan dia pengen nyoba tanpa ada yang tahu.
//
// JAWABAN MISTERI EP 5 — DIUNGKAP DI EPISODE 6, JANGAN DIUNGKAP DI
// EPISODE INI: siapa rombongan gelap subuh itu? Anak-anak kampung jalan
// bareng ke musala buat Subuh berjamaah ("Pejuang Subuh") — TAPI yang jadi
// jawaban episode ini adalah sosok di belakang: PAK USTADZ. Sudah
// bertahun-tahun dia jalanin anak-anak ke musala tiap subuh, lentera di
// tangan, biar mereka nggak jalan gelap sendirian.
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; tiap episode 1 petunjuk; kotak dibuka awal Ramadan (8 Feb 2027).
// Petunjuk ep 5: tasbih tua di atas tutup kotak loteng.
//
// kampung_pesantren_masjid + kampung_tepi_kali (SitePlan v2, seed 432293,
// tag rombongan-gelap-subuh) x sodium_vapor_night (gelap sebelum fajar
// → fajar + god rays): jalan lurus 46 m di kampung pesantren tepi kali,
// layout "straight", hero lot LEFT z=-9 (rumah Pak RT), staging south
// (plan) / north (terukur — centroid kamera z -6..-24), vista house
// (-8, 0, -28) (off-centre, mengintip di barat musala), light pair warm
// "lampu gantung mushola" / cool "kabut pagi biru". Far field theme
// "kampung", landmarks minaret / pohon_rimbun / menara_air. SATU transisi
// cahaya gelap → fajar, DITANDAI cahaya (bukan timeJump): S1–S5 + S8–S14
// night, S15–S17 day (fajar pecah + god rays = payoff). Dalil Cutaway
// adalah diorama (exempt dari time continuity — scene mengandung
// "cutaway").
//
// SITE PLAN RE-ROLL (world build, 2026-12-10 — lihat BLUEPRINT.md): roll
// pertama layout `bend` (bendAt positif, ujung selatan) TIDAK MUNGKIN
// difilmkan kamera story.ts yang terkunci (bendAt selalu positif untuk
// layout bend; tidak ada sampel kamera di side leg / look ke selatan
// sejauh itu) — re-roll sah `--avoid-layout bend,dead_end --force`:
// layout `straight`, staging `south`, seed/typologi/hero/vista/light
// pair/signatures TETAP SAMA (432293). Tidak ada hand-edit site.ts.
//
// MUSALA SITING (terukur, didokumentasi): musala di [-6.0, -24.0]
// (story.ts MUSALA_POS) TIDAK berada di hero lot hasil roll (left z=-9
// — itu rumah Pak RT; pintu [-2.5, -6.0] adalah teras depan rumah hero
// lot). Jalan 46 m membentang z -23..+23; musala berdiri di ujung UTARA
// jalan — muka selatan (z ~-21,25) di dalam jalan, badan (z -26,75..-21,25)
// di tanah utara — jalan berakhir DI musala (vista house (-8, -28) di
// belakangnya, mengintip di barat musala). S17 Pak RT di [-4.0, -20.0]
// (DIPINDAH Fase 2 dari [-5.0, -20.0] — posisi lama di dalam footprint
// rumah b1, pre-viz pv_1596 jadi interior).
// berdiri 1,5 m di depan muka musala. RISIKO: rumah tepi barat hasil roll
// di z -21..-24 bisa bertabrakan dengan musala — diverifikasi replay
// createVillageStreet + Box3 di world.ts; bila tabrakan, musala digeser
// ≤1 m dengan dokumentasi (S16/S17 masih membingkainya).
//
// GEOMETRY — MEASURED (replay createVillageStreet + createModularBuilding,
// Box3 — BUKAN estimasi; angka di bawah adalah TARGET yang world.ts
// ukur ulang): street 46 m, alley 3.8 m (carriageway |x| <= 1.9, road
// surface x -2.8..2.8); hero lot kiri x -7.3..-3.1, z -12.1..-5.9
// (terrace); musala body x -8.5..-3.5, z -26.75..-21.25, y 0..3.2, atap
// ke ~5.1, menara di [-8.2, -26.0] ke 7.5 m; pintu rumah Pak RT
// [-2.5, -6.0] (teras depan rumah hero lot, anak tangga di [-2.5, 0.15,
// -6.3]); pagar bambu S13 di [-1.2, -12.3] (panel timur-barat
// x -1.95..-0.45, Pak RT berdiri 0.5 m DI UTARANYA di [-1.2, -12.8]
// — kepala 1.32 m di atas pagar 1.2 m, sightline S13 lewat 0.135 m di
// atas pagar). DIPINDAH Fase 2 (dari [1.0, -9.5]): posisi lama DI JALUR
// rombongan S4 (x 0.6..1.5) + di sightline kamera S4 (pre-viz pv_418:
// pagar menutupi rombongan, rombongan jalan menembus pagar).
//
// RISIKO / CATATAN PENTING:
// - S4: Pak RT BICARA tapi TIDAK DI FRAME (kamera [2.99, -11.0] look
//   [1.0, -7.7]; Pak RT di pintu [-2.5, -6.0] 16.6° off-axis vs half-FOV
//   12.2° — suaranya voice-over rombongan; facing-nya ke arah rombongan
//   (utara-timur), searah kamera, jadi sightline-nya tidak patah.
// - Kembang api S10: posisi DIPINDAH ke [-0.6, -10.8] (2026-12-10,
//   DIHITUNG): posisi awal [0.0, -9.0] menabrak Pak RT; [0.5, -10.5]
//   12.8° off-axis vs half-FOV 12.2° (di luar frame!); [-0.6, -10.8]
//   1.4° off-axis (tengah frame, di belakang bahu kiri Pak RT).
// - Pagar S13 vs sandal besar S9: pagar DIPINDAH ke [-1.2, -12.3]
//   (Fase 2, pre-viz pv_418 — posisi lama [1.0, -9.5] DI JALUR
//   rombongan S4 + di sightline kamera S4; [-2.0, -10.5] gagal
//   [CLEARANCE] vs sandal kecil 1.12 m < 1.37 m + jalan S15 x -2.5
//   menembus panelnya): di [-1.2, -12.3] sandal kecil 2.31 m, sandal
//   besar 2.14 m, kembang api 1.62 m, kursi 3.35 m (semua lolos);
//   0.55 m dari jalur jalan S15; 1.05 m dari jalur rombongan.
// - Lentera Pak Ustadz: 2D-welded HeldProp kind "lantern" (carved wood,
//   lit) di tangan Pak Ustadz + 3D PointLight hangat — BUKAN heroProp 3D
//   (v3.3 policy: zero floating 3D lanterns; ep 4 flashlight precedent).
//   Verifikasi visual di pre-viz S11 (bukan gate prop).
// - Garam + HP S13: SATU HeldProp `custom` (propHand "both") — gambar
//   kantong garam di tangan kiri + HP bercahaya di tangan kanan (cabang
//   dari hx vs tengah kanvas). Garam BUKAN prop 3D terpisah.
// - Loteng S14: grup terisolasi (L090) — lantai loteng y 2.27, kotak
//   (centre 2.42, atas 2.57), tasbih (centre 2.60 = TASBIH_POS) di atas
//   tutup kotak; atap musala DISEMBUNYIKAN di S14 (visible toggle),
//   grup loteng HANYA tampil di S14.
// - Walk-phase (L-MUS-043): world.ts pakai createMakeHero (src/core/hero.ts)
//   — phase diteruskan ke bodyFront/bodySide/bodyBack; verifikasi pre-viz
//   3 frame sekuens jalan S4 + S15.
// - God rays (L-MUS-044/050): S15–S17 WAJIB TERLIHAT di stills (bukan
//   cuma dilabeli) — sunRays + SitePlan lightPair, verifikasi crop 1:1.
// - Cutaway (L-MUS-046): teks GELAP di atas plakat TERANG; kata hadits
//   tampil di layar + ditahan 3–5 dtk; label ≥0,5 m font ≥40.

import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  PAK_RT_DOOR,
  BUDI_POS,
  MBAK_RINI_POS,
  MUSALA_POS,
  LANTERN_POS,
  PAK_RT_STREET,
  PAK_RT_FENCE,
  TASBIH_POS,
  PAPAN_SUBUH_POS,
} from "./story";

// ---- Moods (MoodInput) ----
const NIGHT = { timeOfDay: "night", weather: "clear", tone: "mystery", hasWarmSource: true } as const;
const DAWN = { timeOfDay: "dawn", weather: "mist", tone: "hopeful", hasWarmSource: true } as const;
const CUTAWAY = { timeOfDay: "dawn", weather: "clear", tone: "warm", hasWarmSource: true } as const;

// ---- Shared landmarks (single source of truth for world.ts) ----
export const BUNGKUS_POS: V3 = [-2.5, 0.15, -6.3]; // Bungkus kurma di anak tangga pintu (S1–S2) — 3 biji kurma + kertas "BUAT PAK RT" + tali rafia warna-warni.
export const SANDAL_KECIL_POS: V3 = [-1.0, 0.15, -10.0]; // Barisan sandal kecil rapih (S8 macro target).
export const SANDAL_BESAR_POS: V3 = [0.5, 0.15, -11.0]; // Sepasang sandal besar yang aus (S9 macro target).
export const KEMBANG_API_POS: V3 = [-0.6, 0.3, -10.8]; // Sparkler kecil di tanah di belakang Pak RT (S10) — DIPINDAH (lihat header: 1.4° off-axis, tengah frame).
export const PAGAR_POS: V3 = [-1.2, 0, -12.3]; // Pagar bambu S13 (panel x -1.95..-0.45) — Pak RT [-1.2, -12.8] 0.5 m di utaranya, kepala 1.32 m melewati pagar 1.2 m sejauh 0.135 m sightline. DIPINDAH Fase 2 (dari [1.0, -9.5] -> [-2.0, -10.5]): [1.0, -9.5] DI JALUR rombongan S4 + di sightline kamera S4 (pv_418); [-2.0, -10.5] gagal [CLEARANCE] vs sandal kecil (1.12 m < 1.37 m) + jalan S15 (x -2.5) menembus panelnya. Di [-1.2, -12.3]: sandal kecil 2.31 m, sandal besar 2.14 m, sparkler 1.62 m, kursi 3.35 m (semua lolos [CLEARANCE]); 0.55 m dari jalur jalan S15 (x -2.5); 1.05 m dari jalur rombongan (x 0.6..1.5); di luar frame S4 (2.2 m dari sumbu bidik).
export const KOTAK_LOTENG_POS: V3 = [-6.0, 2.42, -24.0]; // Kotak loteng (centre; atas 2.57) — tasbih di atas tutupnya.
export const SAJADAH_GULUNG_POS: V3 = [-6.3, 0, -20.5]; // Sajadah digulung bersandar di muka musala (dekat pintu masuk, tengah). DIPINDAH Fase 2 (dari [-7.6, -20.7]): posisi lama 21.0° azimuth vs tangga 21.0° di kamera S1 ([SILHOUETTE] merge, ndcDx 0.003); di [-6.3, -20.5] azimuthnya 17.3° (terpisah 3.7° dari tangga, ndcDx ~0.23) dan 3.51 m dari musala (≥ 3.22 m).
export const RAK_SANDAL_POS: V3 = [-4.0, 0, -20.7]; // Rak sandal santri di muka musala (timur).
export const JEMURAN_SARUNG_POS: V3 = [-8.5, 0, -20.8]; // Jemuran sarung panjang (SitePlan signature) — tali + sarung-sarung di teras musala, terbaca di S16 (crane, kiri frame, awal shot). DIPINDAH Fase 2 (dari [-8.0, -15.0]): posisi lama DI DALAM rumah b1 hasil roll (ground box b1 x -10.13..-4.77, z -20.28..-13.89); di [-8.5, -20.8] di strip teras musala (z -21.19..-20.28, muka musala -21.19), 0.39 m di depan muka musala, tiang 0.46 m dari tiang kanopi barat. [CLEARANCE] vs musala (4.06 m < 4.47 m) adalah artefak model lingkaran gate (musala r 2.75) — jemuran berdiri DI DEPAN muka musala, tidak menabrak badan (Box3); dicakup BREAKDOWN_WAIVER di story.ts (preseden tasbih).
export const TANGGA_KALI_POS: V3 = [-10.0, 0, -27.0]; // Tangga cuci kali (SitePlan signature) — barat-utara, di tepi kali. (DIPINDAH ke [-12.5, -27.0] lalu DIKEMBALIKAN Fase 2: geser barat sepanjang radial yang sama TIDAK memisahkan azimuth dari jemuran di kamera S1 (26.1° vs 25.6°); yang memisahkan adalah jemuran pindah ke [-8.0, -15.0] — azimuth tangga 21.0° vs jemuran 31.3°.)
// LAMPU SODIUM — DIHAPUS dari world build (Fase 2, 2026-12-10, replay
// createVillageStreet): posisi lama [-5.5, -4.5] ternyata BERADA DI DALAM
// rumah b2 hasil roll (ground box b2 x -8.80..-3.99, z -5.44..0.44 —
// breakdown gate tidak memodelkan rumah jalanan, jadi lolos diam-diam).
// Tiang sodium terpisah TIDAK dibangun; penerangan sodium malam dibawa
// tiang PLN bawaan street builder (3 tiang, z -18.4 / -4.4 / 9.6,
// setNightLamps) + lampu gantung mushola — preseden ep 4 (street lamps
// builder menyala di malam hari). Posisi pengganti di sisi timur
// dipertimbangkan dan DITOLAK: strip timur x 2.9..3.44 sempit dan mesh
// tembok (y 1.76..8.57) menjorok ke x 2.18.
export const LAMPU_GANTUNG_POS: V3 = [-5.0, 2.2, -21.2]; // Lampu gantung mushola (warm half light pair) — di bawah kanopi muka musala.
export const MENARA_POS: V3 = [-8.2, 0, -26.0]; // Menara musala (7.5 m) — landmark SitePlan.
export const VISTA_HOUSE_POS: V3 = [-8, 0, -28]; // Vista house (SitePlan) — mengintip di barat musala.
export const ANAK_ROMBONGAN_START: V3 = [1.0, 0, -8.0]; // Rombongan: posisi awal S4 (walk ke -12.0).
export const ANAK_ROMBONGAN_END: V3 = [1.0, 0, -12.0]; // Rombongan: posisi akhir S4 = awal S11/S12 (lalu ke -13.0).
export const PAK_USTADZ_START: V3 = [1.5, 0, -7.0]; // Pak Ustadz: 1 m di belakang rombongan (S4 start).
export const PAK_USTADZ_END: V3 = [1.5, 0, -11.0]; // Pak Ustadz: akhir S4 (lalu ke LANTERN_POS [1.5, -12.0] di S11/S12).
export const PAK_RT_FAJAR_END: V3 = [-4.0, 0, -20.0]; // Pak RT: posisi S17 (depan musala fajar) — pindah off-screen selama S16. DIPINDAH Fase 2 (dari [-5.0, -20.0], pre-viz pv_1596): posisi lama DI DALAM footprint XZ rumah b1 hasil roll (x -10.13..-4.77, z -20.28..-13.89) — kamera + Pak RT di dalam rumah, frame jadi interior (plafon gelap, tanpa musala/langit fajar). Di [-4.0, -20.0]: 0.77 m di TIMUR muka b1 (x -4.77) + 1.25 m di selatan muka musala (z -21.25) + 0.7 m di selatan rak sandal ([-4.0, -20.7]) + 1.41 m dari tong sampah ([-3.0, -19.0]).

export const LOCATIONS: LocationBible[] = [
  {
    id: "jalan_gelap",
    name: "Jalan Kampung Pesantren — Gelap Sebelum Fajar (Malam)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -12] },
    worldClockTime: "04:00",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: -2.8, xMax: 2.8, zMin: -23, zMax: 23 },
      { id: "tanah_barat", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.8, zMin: -23, zMax: 23 },
      { id: "tanah_timur", kind: "ground", topY: -0.02, xMin: 2.8, xMax: 13, zMin: -23, zMax: 23 },
      { id: "tanah_utara", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: -37, zMax: -23 },
      { id: "tanah_selatan", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: 23, zMax: 37 },
      { id: "lot_hero", kind: "terrace", topY: 0, xMin: -7.3, xMax: -3.1, zMin: -12.1, zMax: -5.9 },
    ],
    heroProps: [
      // Musala di ujung utara jalan (SitePlan: bukan hero lot roll — lihat
      // header). Front menghadap SELATAN ke jalan; kanopi muka di z -21.25
      // (lampu gantung di bawahnya); menara di barat-utara badan.
      { id: "musala", role: "hero", kind: "house", x: MUSALA_POS[0], y: 0, z: MUSALA_POS[2], radius: 2.75, height: 5.5, explicitColor: "#e9dfca" },
      // Pintu rumah Pak RT (door set piece — teras + dinding depan + daun
      // pintu) di teras depan rumah hero lot kiri z=-9.
      { id: "pintu_rumah_pak_rt", role: "hero", kind: "house", x: PAK_RT_DOOR[0], y: 0, z: PAK_RT_DOOR[2], radius: 1.5, height: 3.0, explicitColor: "#cfc1a0" },
      // Bungkus kurma di anak tangga pintu (S1–S2): 3 kurma + kertas
      // "BUAT PAK RT" + rafia warna-warni — bertekstur (L-MUS-044).
      { id: "bungkus_kurma", role: "hero", kind: "prop", x: BUNGKUS_POS[0], y: 0.15, z: BUNGKUS_POS[2], radius: 0.18, height: 0.25, explicitColor: "#b59f88", support: { relation: "inside", targetId: "pintu_rumah_pak_rt" } },
      // Barisan sandal kecil rapih (S8 macro): sandal jepit anak, warna
      // beda-beda, berbaris rapih — petunjuk re-watch.
      { id: "sandal_kecil_rapih", role: "hero", kind: "prop", x: SANDAL_KECIL_POS[0], y: 0.15, z: SANDAL_KECIL_POS[2], radius: 0.35, height: 0.12, explicitColor: "#7a5c3e" },
      // Sepasang sandal besar yang aus (S9 macro): sandal Pak Ustadz.
      { id: "sandal_besar_aus", role: "hero", kind: "prop", x: SANDAL_BESAR_POS[0], y: 0.15, z: SANDAL_BESAR_POS[2], radius: 0.4, height: 0.12, explicitColor: "#6b4f33" },
      // Kembang api kecil (S10): sparkler di tanah, ujung menyala +
      // kilau "DOR!" — DIPINDAH ke [-0.6, -10.8] (lihat header).
      { id: "kembang_api_kecil", role: "hero", kind: "prop", x: KEMBANG_API_POS[0], y: 0.3, z: KEMBANG_API_POS[2], radius: 0.08, height: 0.5, explicitColor: "#ffb35c" },
      // Pagar bambu S13: panel timur-barat (x 0.25..1.75) — Pak RT ngumpet
      // 0.5 m di belakangnya, kepala di atas pagar.
      { id: "pagar_bambu", role: "hero", kind: "prop", x: PAGAR_POS[0], y: 0, z: PAGAR_POS[2], radius: 0.8, height: 1.2, explicitColor: "#c9b458" },
      // Lampu gantung mushola (warm half light pair): di bawah kanopi muka
      // musala, y 2.2 — attached-to musala (2.8 m ≤ 2.75+0.15+0.2).
      { id: "lampu_gantung_mushola", role: "hero", kind: "lantern", x: LAMPU_GANTUNG_POS[0], y: 2.2, z: LAMPU_GANTUNG_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ffb35c", support: { relation: "attached-to", targetId: "musala" } },
      // Jemuran sarung panjang (SitePlan signature): tali + sarung-sarung
      // di tanah barat — terbaca di S16 (crane, kiri frame).
      { id: "jemuran_sarung_panjang", role: "hero", kind: "prop", x: JEMURAN_SARUNG_POS[0], y: 0, z: JEMURAN_SARUNG_POS[2], radius: 1.5, height: 2.0, explicitColor: "#d8c49a" },
      // Rak sandal santri (SitePlan signature): rak sandal di muka musala.
      { id: "rak_sandal_santri", role: "hero", kind: "prop", x: RAK_SANDAL_POS[0], y: 0, z: RAK_SANDAL_POS[2], radius: 0.5, height: 1.0, explicitColor: "#8a6d3b" },
      // Sajadah digulung (hero prop): gulungan sajadah bersandar di muka
      // musala — bertekstur (L-MUS-044).
      { id: "sajadah_gulung", role: "hero", kind: "prop", x: SAJADAH_GULUNG_POS[0], y: 0, z: SAJADAH_GULUNG_POS[2], radius: 0.25, height: 1.1, explicitColor: "#7a2e2e" },
      // Tangga cuci kali (SitePlan signature): anak tangga ke kali di
      // barat-utara — terbaca di S16 (crane, tepi kiri frame).
      { id: "tangga_cuci_kali", role: "hero", kind: "prop", x: TANGGA_KALI_POS[0], y: 0, z: TANGGA_KALI_POS[2], radius: 1.5, height: 0.8, explicitColor: "#9a8a6a" },
    ],
    ambientProps: [
      // Tiang lampu sodium DIHAPUS (lihat catatan LAMPU_SODIUM di atas):
      // penerangan sodium malam dibawa tiang PLN bawaan street builder
      // (setNightLamps) + lampu gantung mushola.
      // [LIVED_IN_DENSITY]: 8 lagi — semua di tanah barat/timur atau
      // teras, tidak di sightline, tidak di carriageway.
      { id: "pot_bunga_musala", role: "ambient", kind: "potted_plant", x: -2.9, y: 0, z: -20.3, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "tong_sampah_musala", role: "ambient", kind: "trash_can", x: -3.0, y: 0, z: -19.0, radius: 0.2, height: 0.72, explicitColor: "#505a64" }, // DIPINDAH Fase 2 (dari [-3.0, -21.5] → [-8.6, -20.7] → [-3.0, -19.0]): [-8.6, -20.7] 0.14 m dari jemuran baru [-8.5, -20.8] ([CLEARANCE] lingkaran — tong berdiri DI BAWAH tali jemuran, tidak menabrak, tapi gate menghitung lingkaran); di [-3.0, -19.0] di tanah barat, 1.30 m dari pot bunga, 1.97 m dari rak sandal.
      { id: "bale_bambu", role: "ambient", kind: "prop", x: -4.2, y: 0, z: -13.2, radius: 0.8, height: 0.6, explicitColor: "#c9b458" },
      { id: "tumpukan_kayu", role: "ambient", kind: "prop", x: -11.5, y: 0, z: -17.0, radius: 0.7, height: 0.9, explicitColor: "#674d31" }, // DIPINDAH Fase 2 (dari [-9.0, -18.0]): posisi lama DI DALAM rumah b1 hasil roll (ground box b1 x -10.13..-4.77, z -20.28..-13.89); di [-11.5, -17.0] di tanah barat, 0.37 m di barat muka b1.
      { id: "sepeda_onthel", role: "ambient", kind: "vehicle", x: 3.15, y: 0, z: -3.5, radius: 0.7, height: 1.1, explicitColor: "#3e627a" }, // DIPINDAH Fase 2 (dari [-4.5, -3.5]): posisi lama DI DALAM rumah b2 hasil roll (ground box b2 x -8.80..-3.99, z -5.44..0.44); di [3.15, -3.5] di strip timur (jalan 2.8 / tembok 3.44), menghadap utara-selatan.
      { id: "gentong_air", role: "ambient", kind: "prop", x: -3.4, y: 0, z: -8.5, radius: 0.3, height: 0.8, explicitColor: "#8a6d3b" },
      { id: "kursi_bambu", role: "ambient", kind: "prop", x: -4.5, y: 0, z: -10.5, radius: 0.4, height: 0.8, explicitColor: "#c9b458" }, // DIPINDAH Fase 2 (dari [-6.0, -7.0]): posisi lama DI DALAM rumah hero lot (badan x -10.08..-5.19, z -12.06..-5.94); di [-4.5, -10.5] di teras, 0.69 m di timur muka rumah.
      { id: "ember_cuci", role: "ambient", kind: "prop", x: 3.15, y: 0, z: -14.0, radius: 0.25, height: 0.4, explicitColor: "#505a64" }, // DIPINDAH Fase 2 (dari [3.5, -14.0]): posisi lama DI DALAM kaki tembok (ground box tembok x 3.44..3.96); di [3.15, -14.0] di strip timur, 0.04 m dari kaki tembok.
    ],
    baseMaterialPalette: [
      { id: "jalan_beton_lumut", albedoHex: "#888577", roughness: 0.86 },
      { id: "plaster_musala", albedoHex: "#e9dfca", roughness: 0.85 },
      { id: "kayu_pintu", albedoHex: "#7a5c3e", roughness: 0.88 },
      { id: "genteng_musala", albedoHex: "#864630", roughness: 0.82 },
      { id: "sandal_kulit", albedoHex: "#6b4f33", roughness: 0.9 },
    ],
    hazardWatchlist: [
      "Hero lot kiri x -7.3..-3.1, z -12.1..-5.9 (terrace) — rumah Pak RT + pintu + teras di sini, tidak di carriageway 3.8 m (|x| <= 1.9). Pembicara berdiri di teras pintu [-2.5, -6.0] atau di jalan, tidak di belakang pagar/sandal.",
      "Musala [-6.0, -24.0] r 2.75 BUKAN di hero lot roll — badan x -8.5..-3.5, z -26.75..-21.25 di tanah utara; muka selatan (z -21.25) di dalam jalan. RISIKO tabrakan dengan rumah tepi barat hasil roll di z -21..-24 — verifikasi replay + Box3 di world.ts; bila tabrakan, geser musala ≤1 m dengan dokumentasi.",
      "Pagar bambu [-1.2, -12.3] (panel x -1.95..-0.45, tinggi 1.2 m) — Pak RT [-1.2, -12.8] 0.5 m di utaranya; sightline S13 ke kepalanya (1.32 m) lewat 0.135 m DI ATAS pagar. Kembang api [-0.6, -10.8] 1.62 m di selatan pagar — terlihat saat Pak RT mengintip ke selatan. Pagar 0.55 m dari jalur jalan S15 (x -2.5) + 1.05 m dari jalur rombongan S4 (x 0.6..1.5) + di luar frame S4 (DIPINDAH Fase 2, pre-viz pv_418).",
      "S4 follow-track: kamera utara [3.0, -13.0] melihat ke SELATAN — rombongan jalan KE ARAH kamera (wajah terlihat). Pak RT BICARA tapi off-screen (16.6° off-axis) — suaranya voice-over; facing-nya ke rombongan (utara-timur), searah kamera.",
      "S8/S9 macro: TIDAK ADA aktor di antara kamera macro dan sandal (L-035) — sandal di tanah kosong, kamera 1.3–1.4 m.",
      "S10 Dutch: kembang api [-0.6, -10.8] 1.4° off-axis (tengah frame) — verifikasi pre-viz; kilau + 'DOR!' harus terbaca, bukan cuma titik kecil.",
      "S14 loteng: kamera DI DALAM loteng (y 2.9) — atap musala disembunyikan di S14 (visible toggle); grup loteng HANYA tampil di S14 (L090).",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.9 },
    ],
  },
  {
    id: "musala",
    name: "Musala + Loteng — Fajar Pecah (Pagi)",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -20] },
    worldClockTime: "05:30",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: -2.8, xMax: 2.8, zMin: -23, zMax: 23 },
      { id: "tanah_barat", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.8, zMin: -23, zMax: 23 },
      { id: "tanah_timur", kind: "ground", topY: -0.02, xMin: 2.8, xMax: 13, zMin: -23, zMax: 23 },
      { id: "tanah_utara", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: -37, zMax: -23 },
      { id: "tanah_selatan", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: 23, zMax: 37 },
      { id: "lot_hero", kind: "terrace", topY: 0, xMin: -7.3, xMax: -3.1, zMin: -12.1, zMax: -5.9 },
      { id: "teras_musala", kind: "terrace", topY: 0, xMin: -9, xMax: -3, zMin: -27, zMax: -20 },
      { id: "loteng_lantai", kind: "interior_floor", topY: 2.27, xMin: -8.2, xMax: -3.8, zMin: -26.4, zMax: -21.6 },
    ],
    heroProps: [
      { id: "musala", role: "hero", kind: "house", x: MUSALA_POS[0], y: 0, z: MUSALA_POS[2], radius: 2.75, height: 5.5, explicitColor: "#e9dfca" },
      // Tasbih tua di atas tutup kotak loteng (S14 macro): butiran kayu
      // tua bertekstur (L-MUS-044) — centre y 2.60 = TASBIH_POS.
      { id: "tasbih_tua", role: "hero", kind: "prop", x: TASBIH_POS[0], y: 2.6, z: TASBIH_POS[2], radius: 0.15, height: 0.08, explicitColor: "#5a3a22", support: { relation: "on-top-of", targetId: "kotak_loteng" } },
      // Kotak loteng (petunjuk semusim): peti kayu tua, tutup di y 2.57.
      // Di DALAM musala (loteng) — support inside-musala (exempt CLEARANCE
      // vs musala; tasbih di atasnya pakai on-top-of kotak + BREAKDOWN_WAIVER
      // di story.ts untuk pasangan (musala, tasbih_tua)).
      { id: "kotak_loteng", role: "hero", kind: "prop", x: KOTAK_LOTENG_POS[0], y: 2.42, z: KOTAK_LOTENG_POS[2], radius: 0.4, height: 0.3, explicitColor: "#6b4f33", support: { relation: "inside", targetId: "musala" } },
      { id: "lampu_gantung_mushola", role: "hero", kind: "lantern", x: LAMPU_GANTUNG_POS[0], y: 2.2, z: LAMPU_GANTUNG_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ffb35c", support: { relation: "attached-to", targetId: "musala" } },
      { id: "rak_sandal_santri", role: "hero", kind: "prop", x: RAK_SANDAL_POS[0], y: 0, z: RAK_SANDAL_POS[2], radius: 0.5, height: 1.0, explicitColor: "#8a6d3b" },
      { id: "sajadah_gulung", role: "hero", kind: "prop", x: SAJADAH_GULUNG_POS[0], y: 0, z: SAJADAH_GULUNG_POS[2], radius: 0.25, height: 1.1, explicitColor: "#7a2e2e" },
    ],
    ambientProps: [
      // Menara musala (landmark SitePlan): 7.5 m, di barat-utara badan.
      { id: "menara_musala", role: "ambient", kind: "prop", x: MENARA_POS[0], y: 0, z: MENARA_POS[2], radius: 0.3, height: 7.5, explicitColor: "#e9dfca", support: { relation: "attached-to", targetId: "musala" } },
      { id: "pot_bunga_musala", role: "ambient", kind: "potted_plant", x: -2.9, y: 0, z: -20.3, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "tong_sampah_musala", role: "ambient", kind: "trash_can", x: -3.0, y: 0, z: -19.0, radius: 0.2, height: 0.72, explicitColor: "#505a64" }, // DIPINDAH Fase 2 (lihat jalan_gelap): [-8.6, -20.7] 0.14 m dari jemuran baru.
      { id: "gentong_air", role: "ambient", kind: "prop", x: -3.4, y: 0, z: -8.5, radius: 0.3, height: 0.8, explicitColor: "#8a6d3b" },
      { id: "kursi_bambu", role: "ambient", kind: "prop", x: -6.0, y: 0, z: -7.0, radius: 0.4, height: 0.8, explicitColor: "#c9b458" },
      { id: "ember_cuci", role: "ambient", kind: "prop", x: 3.5, y: 0, z: -14.0, radius: 0.25, height: 0.4, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "plaster_musala", albedoHex: "#e9dfca", roughness: 0.85 },
      { id: "kayu_kotak", albedoHex: "#6b4f33", roughness: 0.88 },
      { id: "tasbih_kayu", albedoHex: "#5a3a22", roughness: 0.9 },
      { id: "genteng_musala", albedoHex: "#864630", roughness: 0.82 },
    ],
    hazardWatchlist: [
      "S14 loteng: kamera DI DALAM loteng (y 2.9) — atap musala disembunyikan di S14; grup loteng (lantai y 2.27 + dinding + kotak + tasbih) HANYA tampil di S14. Lampu kecil hangat di loteng (S14 light 'night').",
      "S15 follow-track: Pak RT jalan 8 m dalam 1.07 dtk KE ARAH kamera utara (cross-axis) — walk-phase HARUS terlihat (L-MUS-043); fajar pecah + god rays MULAI di sini.",
      "S16 crane: god rays WAJIB TERLIHAT (L-MUS-044/050) — sunRays + light pair; musala + menara + vista house + jemuran + tangga kali di frame.",
      "S17 CTA: Pak RT [-4.0, -20.0] 1.25 m di depan muka musala — pindah off-screen selama S16 (bukan teleport di tengah shot). DIPINDAH Fase 2 dari [-5.0, -20.0] (di dalam footprint rumah b1, pv_1596 jadi interior).",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.9 },
    ],
  },
  {
    id: "cutaway_subuh",
    name: "Dalil Cutaway — Diorama Musala Fajar (S6–S7)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 10, center: [1, 1.2, -2.5] },
    worldClockTime: "05:30",
    surfaces: [
      { id: "lantai_diorama", kind: "ground", topY: 0, xMin: -6, xMax: 6, zMin: -6, zMax: 6 },
    ],
    heroProps: [
      // Papan Subuh (plakat terang, teks GELAP — L-MUS-046): "DALAM
      // JAMINAN ALLAH" + "HR MUSLIM 657" + kata hadits "barangsiapa shalat
      // Subuh, ia berada dalam jaminan Allah" — ditahan 3–5 dtk.
      { id: "papan_subuh", role: "hero", kind: "prop", x: PAPAN_SUBUH_POS[0], y: 1.2, z: PAPAN_SUBUH_POS[2], radius: 0.8, height: 1.2, explicitColor: "#f2e4ce", support: { relation: "on-top-of", targetId: "dudukan_papan" } },
      // Dudukan papan (pedestal): papan berdiri di atasnya (atas 0.6).
      { id: "dudukan_papan", role: "hero", kind: "prop", x: PAPAN_SUBUH_POS[0], y: 0, z: PAPAN_SUBUH_POS[2], radius: 0.5, height: 0.6, explicitColor: "#8a6d3b" },
      // Diorama musala mini (backdrop): di belakang papan, menara 2.2 m
      // menjulang di atas papan (1.8 m) — terbaca di orbit S6/S7.
      { id: "diorama_musala", role: "hero", kind: "prop", x: 1.0, y: 0.5, z: -4.8, radius: 0.8, height: 1.0, explicitColor: "#e9dfca" },
      // Menara diorama (2.2 m): attached-to diorama_musala.
      { id: "diorama_menara", role: "hero", kind: "prop", x: 0.2, y: 1.1, z: -4.8, radius: 0.2, height: 2.2, explicitColor: "#e9dfca", support: { relation: "attached-to", targetId: "diorama_musala" } },
    ],
    ambientProps: [
      { id: "pohon_diorama", role: "ambient", kind: "prop", x: -1.5, y: 0, z: -4.0, radius: 0.3, height: 1.2, explicitColor: "#4d6646" },
      { id: "lentera_diorama", role: "ambient", kind: "prop", x: 2.2, y: 0, z: -3.5, radius: 0.15, height: 0.3, explicitColor: "#ffb35c" },
      { id: "bangku_diorama", role: "ambient", kind: "prop", x: -1.8, y: 0, z: -2.0, radius: 0.4, height: 0.5, explicitColor: "#8a6d3b" },
    ],
    baseMaterialPalette: [
      { id: "plakat_terang", albedoHex: "#f2e4ce", roughness: 0.8 },
      { id: "tinta_gelap", albedoHex: "#2e2a26", roughness: 0.85 },
      { id: "diorama_musala", albedoHex: "#e9dfca", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Teks GELAP di atas plakat TERANG (jangan percaya komentar kode — ep 4: teks ternyata krem terang #f4ead2). Label tidak tertutup; kata hadits tampil di layar + ditahan 3–5 dtk (L-MUS-046).",
      "Mekanisme HARUS bergerak (lentera/cahaya bergiliran di diorama — [EDU_MECHANISM_STATIC]).",
      "Kamera orbit S6 (radius 3.0) + S7 (radius 4.2) mengelilingi papan — tidak ada prop di jalur orbit (radius ≥ 4.5 m dari [1.0, -2.5] harus kosong).",
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — TERNYATA... BUDI?!", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-1.0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50, roll: 0 },
    beatIntent: "HOOK detik 1-2 (S1): Pak RT ngumpet di balik pintu subuh, tangan kecil Budi meletakkan bungkusan kurma di anak tangga; teks layar 'TERNYATA... BUDI?!' + overlay tipografi 'KAMPUNG RAMADHAN' (f0-24) + gasp Pak RT [gasps] (audio tag f0-16, tanpa kata). Budi crouch di anak tangga (mode crouch di world.ts).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_DOOR, isDialogue: true },
    maxSinglePoseSec: 1.6,
    xfade: 0,
    characterStates: { pak_rt: "kaget_budi", budi: "malu_ngaku" },
    passiveActors: [{ id: "budi", pos: BUDI_POS }],
    requiredInFrameProps: ["bungkus_kurma", "pintu_rumah_pak_rt"],
  },
  {
    id: 2, label: "Pengakuan Budi — Sedekah Diam-diam", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-2.92, 1.6, -4.0], look: [-2.5, 1.2, -6.3], fov: 40, roll: 0 },
    beatIntent: "PENGAKUAN (S2): narrator VO 'Budi ngaku malu-malu: sedekah diam-diam dari uang jajan, habis dengar cerita Pak Ustadz.' Over-shoulder CU Budi (koko + peci rapih); bahu Pak RT di tepi bawah frame — VERIFIKASI pre-viz: bahu jangan mendominasi frame. Bungkus TIDAK dituntut di beat ini (DIHAPUS 2026-12-10, preseden ep 4 S6): bungkusan di anak tangga, di kaki Budi, 20.9° di bawah sumbu pandang S2 vs half-FOV 20° — di luar frame; bungkusan terbaca di S1 lewat beat 1. SCRIPT_VISUAL_MATCH tidak boleh menuntut prop yang shot-nya memang tidak menunjukkan.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "dengar_budi", budi: "malu_ngaku" },
    passiveActors: [{ id: "budi", pos: BUDI_POS }, { id: "pak_rt", pos: PAK_RT_DOOR }],
  },
  {
    id: 3, label: "Ejek Diri — Interogasi Satu Kampung", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-1.3, 1.4, -3.2], look: [-2.47, 1.32, -6.0], fov: 40, roll: 0 }, // S3 u=0 (DIPERBAIKI Fase 2, qa_shot_contrast: S2->S3 terlalu mirip — sideOffset 1.2, kamera 35° timur-selatan, 3/4 view)
    beatIntent: "KOMEDI C1 (S3): Pak RT (v3) '[chuckles] Saya interogasi satu kampung... ternyata anak sembilan tahun!' — CU Pak RT ketawa sendiri (ejek diri). Pintu di belakangnya (background).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_DOOR, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "ketawa_ejek_diri" },
    requiredInFrameProps: ["pintu_rumah_pak_rt"],
  },
  {
    id: 4, label: "Rombongan Gelap — Jam 4 Pagi?!", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [3.0, 2.0, -13.0], look: [1.0, 1.1, -8.3], fov: 46, roll: 0 }, // S4 u=0 (DIPERBAIKI Fase 2, pre-viz pv_418: kamera lama [2.99, 1.59, -11.0] 3.6 m dari Budi + di belakang pagar — satu wajah memenuhi frame; kamera baru 5.4 m, bidik 0.3 m di belakang Budi supaya Pak Ustadz di ujung selatan kolom tetap di dalam frame, [EDGE_CROP_ACTOR] ndcX -0.85 -> ~-0.68)
    beatIntent: "MISTERI BARU (S4): Pak RT (v3) '[gasps] Rombongan apa jam empat pagi?!' — follow-track rombongan gelap (anak-anak rapih + Pak Ustadz berlantera di belakang) jalan KE ARAH kamera utara yang melihat ke SELATAN (wajah terlihat). Pak RT BICARA tapi OFF-SCREEN (voice-over rombongan — 16.6° off-axis, lihat header); karena itu beat ini TIDAK mendeklarasikan speakingActor (gate [SPEAKER_FRAMING] hanya berlaku untuk pembicara yang dibingkai MCU/MS — lip-sync tetap di story.ts WORDS, speaker pak_rt). Teks layar 'ROMBONGAN APA JAM 4 PAGI?'. Walk-phase HARUS terlihat (L-MUS-043).",
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "kaget_rombongan", budi: "ikut_rombongan" },
    actorMotions: [
      { id: "anak_rombongan", mode: "walk", from: ANAK_ROMBONGAN_START, to: ANAK_ROMBONGAN_END, durationSec: 2.07 },
      { id: "pak_ustadz", mode: "walk", from: PAK_USTADZ_START, to: PAK_USTADZ_END, durationSec: 2.07 },
    ],
    passiveActors: [
      // PAK USTADZ — posisi REPRESENTATIF [1.5, -10.0] (u=0.75 jalan),
      // BUKAN posisi riil di satu frame: gate qa_breakdown memodelkan
      // passiveActors sebagai posisi STATIS lalu mengevaluasinya terhadap
      // kamera follow-track yang BERGERAK di f387/f418/f448 — gate tidak
      // menginterpolasi actorMotions (di atas: jalan START -7.0 ->
      // END -11.0). Posisi START [1.5, -7.0] memberi false positive
      // [PASSIVE_FRAMING_BOX] di f418 (corner -0.99); posisi TENGAH
      // [1.5, -9.0] gagal di f448 (corner 1.00); posisi END [1.5, -11.0]
      // gagal [EDGE_CROP_ACTOR] di kamera beat (ndcX 1.01). [1.5, -10.0]
      // lolos KEDUA check (beat camera centre 0.25; real-camera worst
      // corner 0.39/0.56/0.89 di f387/f418/f448 — diverifikasi THREE).
      // Framing SEBENARNYA (ustadz di posisi jalan riil tiap frame:
      // ndcX +0.69/-0.67/+0.69, selalu di dalam frame) diverifikasi
      // pre-viz pv_418, bukan oleh model statis gate ini. Root-fix gate
      // (interpolasi actorMotions di [PASSIVE_FRAMING_BOX] /
      // [EDGE_CROP_ACTOR]) dicatat sebagai utang sistem, bukan dikerjakan
      // di episode ini. Anak rombongan tetap di START [1.0, -8.0] —
      // posisi itu lolos kedua check (worst 0.30/0.59/0.85).
      { id: "anak_rombongan", pos: ANAK_ROMBONGAN_START },
      { id: "pak_ustadz", pos: [1.5, 0, -10.0] },
    ],
  },
  {
    id: 5, label: "Saksi Mbak Rini — Tiga Subuh Berturut-turut", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-2.85, 1.24, -1.48], look: [-2.85, 1.18, -6.3], fov: 42, roll: 0 }, // S5 two-shot u=0 (DIHITUNG ULANG Fase 2: MBAK_RINI_POS pindah ke [-3.2, -6.6] — kamera lama [-3.0, 0.86] 8.88 m dari Mbak Rini, [SPEAKER_FRAMING]; kamera baru 5.14 m)
    beatIntent: "SAKSI (S5): Mbak Rini (v3) 'Tiga subuh berturut-turut, Pak RT... selalu sebelum azan, ke arah musala!' — two-shot Mbak Rini + Pak RT mendengarkan (mulut tertutup). L-034: twoShotDialogue menghitung separasi angular.",
    speakingActor: { id: "mbak_rini", pos: MBAK_RINI_POS, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "dengar_rini", mbak_rini: "saksi_bisik" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_DOOR }],
  },
  {
    id: 6, label: "Dalil Cutaway — Dalam Jaminan Allah", locationId: "cutaway_subuh", mood: CUTAWAY,
    camera: { pos: [-0.03, 2.25, 0.32], look: [1.0, 1.65, -2.5], fov: 38, roll: 0 },
    beatIntent: "DALIL CUTAWAY (S6–S7): narrator VO 'Nabi bersabda: barangsiapa shalat Subuh, ia berada dalam jaminan Allah.' (HR Muslim 657). Diorama musala fajar + papan 'DALAM JAMINAN ALLAH' + 'HR MUSLIM 657' + KATA hadits tampil di layar, ditahan 3–5 dtk (L-MUS-046). Teks GELAP di plakat TERANG. Mekanisme bergerak (lentera/cahaya bergiliran). TIDAK ADA aktor di frame.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["papan_subuh", "diorama_musala"],
  },
  {
    id: 7, label: "Petunjuk 1 — Sandal Kecil Berbaris Rapih", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-0.9, 0.5, -8.6], look: [-1.0, 0.15, -10.0], fov: 40, roll: 0 },
    beatIntent: "PETUNJUK RE-WATCH (S8): narrator VO 'Sandal kecil berbaris rapih, baju koko rapih.' MACRO sandal kecil berbaris rapih — TIDAK ADA aktor di frame (L-035). Sandal bertekstur (L-MUS-044).",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["sandal_kecil_rapih"],
  },
  {
    id: 8, label: "Petunjuk 2 — Sandal Besar yang Aus", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [0.0, 0.55, -9.7], look: [0.5, 0.15, -11.0], fov: 40, roll: 0 },
    beatIntent: "PETUNJUK 2 (S9): narrator VO 'Dan di belakang, sepasang sandal besar yang aus.' MACRO sandal besar yang aus di belakang barisan — TIDAK ADA aktor di frame (L-035).",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["sandal_besar_aus"],
  },
  {
    id: 9, label: "Re-hook — DOR! Cahaya Hantu!", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [0.66, 1.44, -6.55], look: [0.0, 1.4, -9.0], fov: 42, roll: 0.087 },
    beatIntent: "RE-HOOK f956 (31,9 dtk) + KOMEDI C2 (S10): Pak RT (v3) '[gasps] DOR! Cahaya hantu!... eh, kembang api?!' — Dutch reaction CU (roll 5°), kilau kembang api kecil di belakangnya (1.4° off-axis, tengah frame); teks layar 'DOR!'. Kick f969 (SESUDAH dissolve masuk berakhir f968). Anak-anak TIDAK di frame (18.6° off-axis — verifikasi header).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_STREET, isDialogue: true },
    maxSinglePoseSec: 1.8,
    xfade: 0,
    characterStates: { pak_rt: "kaget_kembang_api" },
    requiredInFrameProps: ["kembang_api_kecil"],
  },
  {
    id: 10, label: "Lentera di Belakang — Suara Dewasa Memimpin Hafalan", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-0.5, 1.65, -9.13], look: [1.5, 1.4, -12.0], fov: 44, roll: 0 },
    beatIntent: "PETUNJUK 3 (S11–S12): narrator VO 'Lenteranya selalu di belakang — dan satu suara dewasa yang dalam, memimpin hafalan.' S11 orbit arc sosok berlantera (siluet backlit, wajah TIDAK dikenali — jawaban ep 6); S12 anak-anak dari belakang (koko + peci rapih, barisan rapih, jalan di tempat). Lentera = 2D HeldProp + PointLight hangat (bukan heroProp 3D — lihat header). Anak-anak diam (hafalan = ambience).",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "dengar_rini", budi: "ikut_rombongan" },
    passiveActors: [
      { id: "anak_rombongan", pos: [1.0, 0, -13.0] },
      { id: "pak_ustadz", pos: LANTERN_POS },
    ],
  },
  {
    id: 11, label: "Tebakan Salah — Hantu Kepala Rombongan!", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-0.92, 1.4, -10.2], look: [-1.17, 1.32, -12.8], fov: 42, roll: 0 }, // S13 u=0 (DIPERBAIKI Fase 2: PAK_RT_FENCE pindah ke [-1.2, -12.8] — kamera lama [0.77, 1.4, -7.4] membingkai posisi lama [0.5, -10.0]; speaker jatuh di luar frame ndc -1.22)
    beatIntent: "KOMEDI C3+C4 (S13): Pak RT (v3) '[gasps] Pasti hantu kepala rombongan! Garam, CCTV, mana HP saya?!' — MCU Pak RT ngumpet di balik pagar (kepala di atas pagar 1.2 m), sarung di kepala (C4), meraba kantong garam + HP bercahaya (C3: HeldProp custom — garam kiri + HP kanan). Shot TERPANJANG (190f, 6,33 dtk) — pose berganti ≤2 dtk.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_FENCE, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "tebak_hantu" },
    requiredInFrameProps: ["pagar_bambu"],
  },
  {
    id: 12, label: "Tasbih Tua + Fajar Walk", locationId: "musala", mood: DAWN,
    camera: { pos: [-5.9, 2.9, -22.8], look: [-6.0, 2.6, -24.0], fov: 40, roll: 0 },
    beatIntent: "PENUTUP (S14–S15): S14 MACRO tasbih tua di atas tutup kotak loteng (narrator VO 'Tasbih tua di atas tutup kotak — punya siapa?') — TIDAK ADA aktor di frame; S15 follow-track walk fajar Pak RT [-2.5, -6.0]→[-2.5, -14.0] KE ARAH kamera (cross-axis, walk-phase terlihat, fajar pecah + god rays MULAI). S14 light 'night' (lampu kecil loteng); S15 day.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "jalan_fajar" },
    actorMotions: [
      { id: "pak_rt", mode: "walk", from: [PAK_RT_DOOR[0], 0, PAK_RT_DOOR[2]], to: [-2.5, 0, -14.0], durationSec: 1.07 },
    ],
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_DOOR }],
    requiredInFrameProps: ["tasbih_tua", "kotak_loteng", "musala"],
  },
  {
    // DIPISAH Fase 2 (qa_camera [CAMERA_HEAD_CROP] S16/S17): beat 12 lama
    // mencakup S14–S17 dengan SATU passiveActors pak_rt di PAK_RT_DOOR.
    // Gate qa_camera G11 memakai posisi STATIS itu untuk semua shot di
    // beat — untuk S16/S17 (kamera di z -10..-17.5 menghadap utara) Pak RT
    // di [-2.5, -6.0] ada DI BELAKANG kamera (ndc 99.00, inFront=false),
    // padahal posisi nyatanya [-4.0, -20.0] (S17) / off-screen (S16).
    // Satu posisi statis tidak bisa melayani S15 (kamera menghadap selatan
    // ke pintu) DAN S17 (kamera menghadap utara ke musala) sekaligus —
    // gate tidak menginterpolasi actorMotions (hutang root-fix tercatat).
    // Beat 13 ini khusus S16 (TANPA aktor — Pak RT off-screen; subjeknya
    // MUSALA), beat 14 khusus S17 (pak_rt di PAK_RT_FAJAR_END).
    id: 13, label: "Crane Musala Dawn", locationId: "musala", mood: DAWN,
    camera: { pos: [-1.75, 3.75, -13.75], look: [-6.0, 5.0, -24.0], fov: 51, roll: 0 },
    beatIntent: "CRANE (S16): crane sweep dawn look ke musala (god rays WAJIB TERLIHAT; kubah + menara di atas atap). TIDAK ADA aktor di frame — Pak RT pindah OFF-SCREEN ke [-4.0, -20.0] selama shot ini; subjek S16 adalah MUSALA. S16 day.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: {},
    passiveActors: [],
    requiredInFrameProps: ["musala"],
  },
  {
    id: 14, label: "CTA Tebak", locationId: "musala", mood: DAWN,
    camera: { pos: [-2.0, 2.0, -14.0], look: [-4.0, 1.8, -20.0], fov: 46, roll: 0 },
    beatIntent: "PENUTUP + MISTERI BARU (S17): parallax reveal CTA Pak RT di depan musala fajar + teks 'MEREKA SIAPA? / DAN KOTAK ITU... / ISINYA APA? / KOMEN TEBAKAN KALIAN'. Pak RT di [-4.0, -20.0], 1.25 m di depan muka musala. S17 day.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "idle_fajar" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_FAJAR_END }],
    requiredInFrameProps: ["musala"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Rombongan Gelap Subuh",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "kaget_budi", toState: "dengar_budi", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "dengar_budi", toState: "ketawa_ejek_diri", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "ketawa_ejek_diri", toState: "kaget_rombongan", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "kaget_rombongan", toState: "dengar_rini", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "dengar_rini", toState: "kaget_kembang_api", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "kaget_kembang_api", toState: "tebak_hantu", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "tebak_hantu", toState: "jalan_fajar", triggerBeatId: 12 },
    { actorId: "budi", fromState: "malu_ngaku", toState: "ikut_rombongan", triggerBeatId: 4 },
  ],
  propTimelines: [
    // Semua prop "parked" (ada di dunia sejak awal, ditampilkan saat
    // shot-nya tiba): bungkus tetap di anak tangga (tidak tampil lagi
    // setelah S2, tapi bendanya ada); kembang api (batang tak menyala)
    // ada sejak awal, menyala di S10; tasbih + kotak di loteng sejak
    // awal, diungkap S14; papan + diorama ada sejak awal, tampil S6–S7.
    { propId: "musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pintu_rumah_pak_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bungkus_kurma", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sandal_kecil_rapih", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sandal_besar_aus", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kembang_api_kecil", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pagar_bambu", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tasbih_tua", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kotak_loteng", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_subuh", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "diorama_musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "lampu_gantung_mushola", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "jemuran_sarung_panjang", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "rak_sandal_santri", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tangga_cuci_kali", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_pesantren_masjid",
    villageArchetype: "ks_kampung_pesantren_masjid_32293",
    primaryTimeMood: "sodium_vapor_night (gelap sebelum fajar → fajar + god rays)",
    contextualStructures: [
      "kampung_pesantren_masjid + kampung_tepi_kali straight street (3.8 m alley, 46 m; edges houses|tembok; hero lot LEFT z -9, staging south (plan) / north (terukur), vista house x -8 z -28; SitePlan v2 seed 432293)",
      "Musala di ujung utara jalan (bukan hero lot roll — muka selatan z -21.25 di dalam jalan, badan di tanah utara; kanopi + lampu gantung mushola + menara 7.5 m; loteng di y 2.27 dengan kotak + tasbih tua)",
      "Rumah Pak RT door set — teras + dinding depan + daun pintu di hero lot kiri z=-9, anak tangga di [-2.5, -6.3] dengan bungkus kurma",
      "Jemuran sarung panjang + rak sandal santri + tangga cuci kali di utara-barat — tiga SitePlan signatures",
      "Pagar bambu S13 (Pak RT ngumpet, kepala di atas pagar) + tiang lampu sodium jalan + sajadah digulung di muka musala",
      "Fajar light: sodium malam dipertahankan (ep 3) → fajar pecah S15–S17 dengan god rays menembus gang (sunRays, world-anchored) + light-pair kabut pagi biru; far field kampung dengan minaret / pohon_rimbun / menara_air",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "Musala set (pelana_genteng roof, plaster wall, kios facade; kanopi muka + lampu gantung mushola + menara 7.5 m + loteng y 2.27 dengan kotak + tasbih tua — defineHeroProp musala + tasbih_tua + kotak_loteng)",
      "Pintu rumah Pak RT set (terrace + front wall + door leaf + doorstep stone di story.ts DOOR_POS — defineHeroProp pintu_rumah_pak_rt)",
      "Bungkus kurma set (3 kurma bertekstur + kertas 'BUAT PAK RT' + tali rafia warna-warni — defineHeroProp bungkus_kurma; kurma/rafia/jejak pakai src/core/texturedProps.ts sebagai referensi, L-MUS-044)",
      "Sandal kecil rapih set (barisan sandal jepit anak warna beda-beda, bertekstur — defineHeroProp sandal_kecil_rapih)",
      "Sandal besar aus set (sepasang sandal dewasa aus, bertekstur — defineHeroProp sandal_besar_aus)",
      "Kembang api kecil set (sparkler di tanah + PointLight kilau 'DOR!' — defineHeroProp kembang_api_kecil; posisi DIHITUNG [-0.6, -10.8])",
      "Sajadah digulung set (gulungan sajadah bertekstur bersandar di muka musala — defineHeroProp sajadah_gulung)",
      "Tasbih tua set (butiran kayu tua bertekstur di atas tutup kotak loteng — defineHeroProp tasbih_tua)",
      "Papan Subuh set (plakat terang + teks GELAP 'DALAM JAMINAN ALLAH' + 'HR MUSLIM 657' + kata hadits di layar 3–5 dtk + diorama musala mini + menara — Dalil Cutaway rig untuk qa_edu_cutaway, dibangun di cutaway.ts)",
      "Lentera Pak Ustadz (2D-welded HeldProp kind 'lantern', carved wood, lit + 3D PointLight hangat — BUKAN prop 3D, v3.3 policy; ep 4 flashlight precedent)",
      "Garam + HP Pak RT S13 (SATU HeldProp custom, propHand 'both' — kantong garam kiri + HP bercahaya kanan)",
    ],
    surpriseDevices: ["reveal_two_shot_hook", "procession_follow_track", "clue_macro_pair", "firework_rehook", "dalil_subuh_cutaway", "tasbih_cliffhanger"],
    signStylesUsed: ["poster_kertas"],
    roadZoningApplied: true,
  },
};
