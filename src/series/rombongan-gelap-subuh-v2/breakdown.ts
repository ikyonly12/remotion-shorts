// Rombongan Gelap Subuh — REMAKE — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is ESTIMASI Fase 1
// (TOTAL 2580f, 86,00 dtk — retime RIIL Fase 2 dari words.json take 1;
// estimasi Fase 1 2697f/89,90 dtk).
//
// JAWABAN MISTERI EP 4 — DIUNGKAP DI REMAKE INI: siapa yang naruh kurma
// di pintu Pak RT? BUDI, anak 9 tahun, sedekah diam-diam dari uang
// jajannya — dia dengar Pak Ustadz cerita soal sedekah sembunyi-sembunyi.
// Bedanya dengan ep 5 asli: jawaban ini DIBAYAR DALAM GAMBAR — replay
// macro bungkusan ep 4 (S1) + tangan kecil Budi meletakkan bungkusan (S2).
//
// JAWABAN MISTERI EP 5 — DIUNGKAP DI EPISODE 6, JANGAN DIUNGKAP DI
// REMAKE INI: siapa rombongan gelap subuh itu? Anak-anak kampung jalan
// bareng ke musala buat Subuh berjamaah ("Pejuang Subuh") — TAPI yang jadi
// jawaban adalah sosok di belakang: PAK USTADZ. Sudah bertahun-tahun dia
// jalanin anak-anak ke musala tiap subuh, lentera di tangan, biar mereka
// nggak jalan gelap sendirian. Di remake ini sosoknya MUNCUL (siluet
// backlit, wajah TIDAK dikenali — S18–S19) dan suaranya TERDENGAR (L9,
// hafalan Al-Ikhlas) — TAPI identitasnya TIDAK disebut: tidak ada yang
// mengucapkan "Pak Ustadz" di remake ini.
//
// MISTERI PENUTUP — KOTAK LOTENG MUSALA (jawaban untuk AKHIR MUSIM,
// jangan diungkap): surat + checklist persiapan Ramadan dari generasi
// dulu; tiap episode 1 petunjuk; kotak dibuka awal Ramadan (8 Feb 2027).
// Petunjuk remake ep 5: tasbih tua di atas tutup kotak — DITANAM 2x
// (S13 plant lewat jendela loteng + S24 remind kilau), BUKAN debut di CTA.
//
// kampung_pesantren_masjid + kampung_tepi_kali (SitePlan v2, seed BARU —
// JANGAN reuse seed ep 5 asli 432293; typology menyusul plan_site.mjs)
// x sodium_vapor_night (gelap sebelum fajar → fajar + god rays):
// SATU site jalan kampung gelap (S1–S31, S34–S38) + 1 diorama cutaway
// (S32–S33). SATU transisi cahaya gelap → fajar, DITANDAI cahaya (kilat
// kembang api S34 → langit memutih S37–S38): S1–S31 + S34–S36 night,
// S32–S33 cutaway day, S37–S38 day (fajar pecah + god rays = payoff).
// Dalil Cutaway adalah diorama (exempt dari time continuity — scene
// mengandung "cutaway").
//
// SITE PLAN — Fase 2 me-roll BARU (world building WAJIB baru total:
// typology + seed + komponen rumah + props baru, tidak reuse layout/seed
// ep 5 asli). Posisi story.ts adalah ESTIMASI dari nilai terukur ep 5
// asli (staging sama: pintu, jalan, musala di ujung utara) — Fase 2
// MEMVERIFIKASI ULANG semua posisi (replay createVillageStreet +
// qa_world_audit). Jendela loteng musala di muka SELATAN adalah
// requirement dunia BARU (S13/S24 melihat tasbih lewat jendela itu;
// ep 5 asli memakai interior loteng S14 — di remake ini TIDAK ADA shot
// interior loteng).
//
// GEOMETRY — ESTIMASI Fase 1 (angka di bawah = target awal dari ep 5
// asli, BUKAN hasil ukur dunia baru): street 46 m, alley 3.8 m
// (carriageway |x| <= 1.9, road surface x -2.8..2.8); hero lot kiri
// x -7.3..-3.1, z -12.1..-5.9 (terrace); musala body x -8.5..-3.5,
// z -26.75..-21.25, y 0..3.2, atap ke ~5.1, menara di [-8.2, -26.0] ke
// 7.5 m; pintu rumah Pak RT [-2.5, -6.0] (teras depan rumah hero lot,
// anak tangga di [-2.5, 0.15, -6.3]); pagar bambu S16–S17/S26–S27 di
// [-1.2, -12.3] (panel timur-barat x -1.95..-0.45, Pak RT berdiri 0.5 m
// DI UTARANYA di [-1.2, -12.8] — kepala 1.32 m di atas pagar 1.2 m).
//
// RISIKO / CATATAN PENTING:
// - S1 replay: macro bungkusan HARUS sama komposisinya dengan ep4_f377
//   (ep 4 S5: macroInsertShot target BUNGKUS_POS offset [0.1, 0.35, 1.4]
//   fov 40) — rebuild via builder bungkus_kurma yang sama; penonton ep 4
//   harus langsung mengenali gambarnya. Verifikasi: bandingkan still S1
//   remake vs ep4_f377 (komposisi sama, 1 detail berubah: tangan Budi).
// - S6/S18 follow-track: kamera utara melihat ke SELATAN — rombongan
//   jalan KE ARAH kamera (wajah terlihat). Pak RT BICARA tapi OFF-SCREEN
//   di S6 (voice-over rombongan) — facing-nya ke rombongan (utara-timur),
//   searah kamera.
// - S10/S23/S24 macro: TIDAK ADA aktor di antara kamera macro dan
//   sandal (L-035) — sandal di tanah kosong, kamera 0.9–1.4 m.
// - S19 orbit sosok: wajah Pak Ustadz TIDAK BOLEH dikenali — backlit
//   silhouette, sorban menutupi, kamera dari belakang/samping; lentera
//   2D-welded HeldProp kind "lantern" + 3D PointLight hangat (v3.3 policy:
//   zero floating 3D lanterns; ep 4 flashlight precedent).
// - S26–S27: lentera di BACKGROUND harus TERLIHAT bergerak tenang
//   sementara Pak RT menebak "hantu" — ini bantahan terlihatnya; bila
//   lentera tidak terbaca di stills, beat ini GAGAL (bukan cuma lemah).
//   Garam + HP: SATU HeldProp `custom` (propHand "both") — kantong garam
//   di tangan kiri + HP bercahaya di tangan kanan.
// - S28 garis garam: garis putih HARUS terbaca sebagai garis (bukan
//   titik) — lebar ≥0,15 m di frame, kontras dengan aspal.
// - S30 tasbih remind: kilau tasbih HARUS terbaca dari kamera jalan
//   (jarak ~6 m) — butuh PointLight hangat kecil di loteng + butiran
//   tasbih bertekstur (bukan titik putih).
// - S34–S35 kilat: sparkler HARUS menyala terang 5,1 dtk total (S27
//   4,1 dtk wide + S28 1,0 dtk close) — PointLight kilau + bloom;
//   verifikasi di pre-viz (ep 5 asli: 0 dtk cahaya terlihat).
// - Walk-phase (L-MUS-043): world.ts pakai createMakeHero (src/core/hero.ts)
//   — phase diteruskan ke bodyFront/bodySide/bodyBack + strideX walk +
//   cap gait ~2 Hz (residual ep 5: stride shuffle, gait 6,5 Hz);
//   verifikasi pre-viz 3 frame sekuens jalan S7 + S18.
// - God rays (L-MUS-044/050): S37–S38 WAJIB TERLIHAT di stills (bukan
//   cuma dilabeli) — sunRays + SitePlan lightPair, verifikasi crop 1:1;
//   JUGA di close-up (residual ep 5: S15 close-up cuma glow).
// - Cutaway (L-MUS-046): teks GELAP di atas plakat TERANG; kata hadits
//   tampil di layar + ditahan ~5,1 dtk (S32+S33); label "HR MUSLIM 657"
//   tidak tertutup; font ≥40, label ≥0,5 m.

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
export const BUNGKUS_POS: V3 = [-2.5, 0.15, -6.3]; // Bungkus kurma di anak tangga pintu (S1–S2) — 3 kurma + kertas "BUAT PAK RT" + tali rafia warna-warni. REPLAY ep 4 (komposisi ep4_f377).
export const SANDAL_KECIL_ROW: V3 = [-1.0, 0.15, -10.0]; // Deret 3 pasang sandal jepit BIRU anak (S10 macro, S25 banding, S37–S38 freeze) — Mint GLB, skala anak 0,15 m.
export const SANDAL_BESAR_ROW: V3 = [0.5, 0.15, -11.0]; // Sepasang sandal besar AUS di ujung belakang deret (S23–S24 macro) — GLB sama, skala dewasa 0,27 m + treatment aus.
export const KEMBANG_API_POS2: V3 = [-0.6, 0.3, -10.8]; // Sparkler kecil di tanah di belakang Pak RT (S34–S35) — menyala terang 5,1 dtk.
export const PAGAR_POS: V3 = [-1.2, 0, -12.3]; // Pagar bambu (panel x -1.95..-0.45) — Pak RT [-1.2, -12.8] 0.5 m di utaranya, kepala 1.32 m melewati pagar 1.2 m.
export const KOTAK_LOTENG_POS: V3 = [-6.0, 2.42, -24.0]; // Kotak loteng (centre; atas 2.57) — tasbih di atas tutupnya; terlihat lewat jendela loteng muka selatan (S13 plant, S24 remind).
export const SAJADAH_GULUNG_POS: V3 = [-6.3, 0, -22.35]; // Sajadah digulung bersandar di muka musala (SHIFTED; world.ts:1358 memakai const ini — dulu -20.5, diperbaiki preflight 2026-12-10).
export const RAK_SANDAL_POS: V3 = [-4.0, 0, -20.7]; // Rak sandal santri di muka musala (timur).
export const JEMURAN_SARUNG_POS: V3 = [-4.6, 0, -2.5]; // Jemuran sarung panjang (SitePlan signature) — tali + sarung-sarung di teras musala (world.ts:1380; dulu [-8.5, -20.8], diperbaiki preflight 2026-12-10).
export const TANGGA_KALI_POS: V3 = [4.05, 0, -0.8]; // Tangga cuci kali (SitePlan signature) — tepi timur kali (world.ts:1386; dulu [-10.0, -27.0] di dalam vista house, diperbaiki preflight 2026-12-10).
export const LAMPU_GANTUNG_POS: V3 = [-5.0, 2.2, -21.2]; // Lampu gantung mushola (warm half light pair) — di bawah kanopi muka musala.
export const MENARA_POS: V3 = [-8.2, 0, -26.0]; // Menara musala (7.5 m) — landmark SitePlan.
export const VISTA_HOUSE_POS: V3 = [-8, 0, -28]; // Vista house (SitePlan) — mengintip di barat musala.
export const ANAK_ROMBONGAN_START: V3 = [1.0, 0, -8.0]; // Rombongan: posisi awal S7/S18 (walk ke -12.0).
export const ANAK_ROMBONGAN_END: V3 = [1.0, 0, -12.0]; // Rombongan: posisi akhir S7 = awal S18/S19 (lalu ke -13.0).
export const PAK_USTADZ_START: V3 = [1.5, 0, -7.0]; // Pak Ustadz: 1 m di belakang rombongan (S7 start).
export const PAK_USTADZ_END: V3 = [1.5, 0, -11.0]; // Pak Ustadz: akhir S7 (lalu ke LANTERN_POS [1.5, -12.0] di S18/S19).
export const PAK_RT_FAJAR_END: V3 = [-4.0, 0, -20.0]; // Pak RT: posisi S37–S38 TIDAK dipakai (freeze di pinggir jalan [-1.0, -10.5]) — disimpan untuk konsistensi dengan ep 5 asli; TIDAK ADA shot musala-fajar di remake ini.

export const LOCATIONS: LocationBible[] = [
  {
    id: "jalan_gelap",
    name: "Jalan Kampung Pesantren — Gelap Sebelum Fajar (Malam) → Fajar",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -12] },
    worldClockTime: "04:00",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: -2.8, xMax: 2.8, zMin: -23, zMax: 23 },
      { id: "tanah_barat", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.8, zMin: -23, zMax: 23 },
      // tanah_timur SPLIT (preflight 2026-12-10): blanket lama x 2.8..13
      // menelan zona air kali (4x [SURFACE_OVERLAP], 33.7 m2 per leg).
      // Kali membelah sisi timur jadi 2 strip per leg — strip barat
      // (jalan->kali) + strip timur (kali->batas) — plus 3 permukaan air
      // kali_timur_w0/w1/w2 dengan batas persis replay street
      // (qa_world_audit replayStreets). Ground di-inset ~0.02 m dari tepi
      // air supaya tidak ada overlap float >0.01 m2. Preseden: adu-sawer
      // tanah_timur_utara/tengah/selatan.
      { id: "tanah_timur_w0_a", kind: "ground", topY: -0.02, xMin: 2.8, xMax: 3.69, zMin: -23, zMax: -7.67 },
      { id: "tanah_timur_w0_b", kind: "ground", topY: -0.02, xMin: 5.93, xMax: 13, zMin: -23, zMax: -7.67 },
      { id: "tanah_timur_w1_a", kind: "ground", topY: -0.02, xMin: 2.8, xMax: 4.27, zMin: -7.67, zMax: 7.67 },
      { id: "tanah_timur_w1_b", kind: "ground", topY: -0.02, xMin: 6.51, xMax: 13, zMin: -7.67, zMax: 7.67 },
      { id: "tanah_timur_w2_a", kind: "ground", topY: -0.02, xMin: 2.8, xMax: 3.64, zMin: 7.67, zMax: 23 },
      { id: "tanah_timur_w2_b", kind: "ground", topY: -0.02, xMin: 5.88, xMax: 13, zMin: 7.67, zMax: 23 },
      { id: "kali_timur_w0", kind: "water", topY: -0.18, xMin: 3.71, xMax: 5.91, zMin: -23, zMax: -7.67 },
      { id: "kali_timur_w1", kind: "water", topY: -0.18, xMin: 4.29, xMax: 6.49, zMin: -7.67, zMax: 7.67 },
      { id: "kali_timur_w2", kind: "water", topY: -0.18, xMin: 3.66, xMax: 5.86, zMin: 7.67, zMax: 23 },
      { id: "tanah_utara", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: -37, zMax: -23 },
      { id: "tanah_selatan", kind: "ground", topY: -0.02, xMin: -13, xMax: 13, zMin: 23, zMax: 37 },
      { id: "lot_hero", kind: "terrace", topY: 0, xMin: -7.3, xMax: -3.1, zMin: -12.1, zMax: -5.9 },
    ],
    heroProps: [
      // Musala di ujung utara jalan (bukan hero lot roll — muka selatan
      // z ~-21,25 di dalam jalan, badan di tanah utara; kanopi + lampu
      // gantung mushola + menara 7.5 m; loteng y 2.27 dengan kotak +
      // tasbih tua; jendela loteng di muka SELATAN (requirement BARU —
      // S13/S24 melihat tasbih lewat jendela itu).
      { id: "musala", role: "hero", kind: "house", x: MUSALA_POS[0], y: 0, z: MUSALA_POS[2], radius: 2.75, height: 5.5, explicitColor: "#e9dfca" },
      // Pintu rumah Pak RT (door set piece — teras + dinding depan + daun
      // pintu) di teras depan rumah hero lot kiri z=-9.
      { id: "pintu_rumah_pak_rt", role: "hero", kind: "house", x: PAK_RT_DOOR[0], y: 0, z: PAK_RT_DOOR[2], radius: 1.5, height: 3.0, explicitColor: "#cfc1a0" },
      // Bungkus kurma di anak tangga pintu (S1–S2): 3 kurma + kertas
      // "BUAT PAK RT" + rafia warna-warni — bertekstur (L-MUS-044);
      // komposisi macro S1 SAMA dengan ep 4 (replay).
      { id: "bungkus_kurma", role: "hero", kind: "prop", x: BUNGKUS_POS[0], y: 0.15, z: BUNGKUS_POS[2], radius: 0.18, height: 0.25, explicitColor: "#b59f88", support: { relation: "inside", targetId: "pintu_rumah_pak_rt" } },
      // Deret 3 pasang sandal jepit BIRU anak (S10 macro, S25 banding,
      // S37–S38 freeze): Mint GLB rubber-flip-flops, skala anak 0,15 m,
      // 3 tekstur — petunjuk re-watch.
      { id: "sandal_kecil_biru", role: "hero", kind: "prop", x: SANDAL_KECIL_ROW[0], y: 0.15, z: SANDAL_KECIL_ROW[2], radius: 0.5, height: 0.12, explicitColor: "#2e7d32" },
      // Sepasang sandal besar AUS (S23–S24 macro): GLB sama, skala dewasa
      // 0,27 m + treatment aus (tumit menipis, tali rafia, debu, tint
      // lebih gelap) — di ujung belakang deret.
      { id: "sandal_besar_aus", role: "hero", kind: "prop", x: SANDAL_BESAR_ROW[0], y: 0.15, z: SANDAL_BESAR_ROW[2], radius: 0.4, height: 0.12, explicitColor: "#1e5c24" },
      // Kembang api kecil (S34–S35): sparkler di tanah, ujung menyala +
      // kilau terang 5,1 dtk — PointLight + bloom.
      { id: "kembang_api_kecil", role: "hero", kind: "prop", x: KEMBANG_API_POS2[0], y: 0.3, z: KEMBANG_API_POS2[2], radius: 0.08, height: 0.5, explicitColor: "#ffb35c" },
      // Pagar bambu (S16–S17, S26–S27): panel timur-barat
      // (x -1.95..-0.45) — Pak RT ngumpet 0.5 m di belakangnya, kepala
      // di atas pagar.
      { id: "pagar_bambu", role: "hero", kind: "prop", x: PAGAR_POS[0], y: 0, z: PAGAR_POS[2], radius: 0.8, height: 1.2, explicitColor: "#c9b458" },
      // Lampu gantung mushola (warm half light pair): di bawah kanopi muka
      // musala, y 2.2 — attached-to musala.
      { id: "lampu_gantung_mushola", role: "hero", kind: "lantern", x: LAMPU_GANTUNG_POS[0], y: 2.2, z: LAMPU_GANTUNG_POS[2], radius: 0.15, height: 0.4, explicitColor: "#ffb35c", support: { relation: "attached-to", targetId: "musala" } },
      // Tasbih tua di atas tutup kotak loteng (S13 plant + S24 remind):
      // butiran kayu tua bertekstur (L-MUS-044) — centre y 2.60 =
      // TASBIH_POS; terlihat lewat jendela loteng muka selatan.
      { id: "tasbih_tua", role: "hero", kind: "prop", x: TASBIH_POS[0], y: 2.6, z: TASBIH_POS[2], radius: 0.15, height: 0.08, explicitColor: "#5a3a22", support: { relation: "on-top-of", targetId: "kotak_loteng" } },
      // Kotak loteng (petunjuk semusim): peti kayu tua, tutup di y 2.57.
      // Di DALAM musala (loteng) — support inside-musala.
      { id: "kotak_loteng", role: "hero", kind: "prop", x: KOTAK_LOTENG_POS[0], y: 2.42, z: KOTAK_LOTENG_POS[2], radius: 0.4, height: 0.3, explicitColor: "#6b4f33", support: { relation: "inside", targetId: "musala" } },
      // Jemuran sarung panjang (SitePlan signature): tali + sarung-sarung
      // di tanah barat — terbaca di S30–S31 (freeze, kiri frame).
      { id: "jemuran_sarung_panjang", role: "hero", kind: "prop", x: JEMURAN_SARUNG_POS[0], y: 0, z: JEMURAN_SARUNG_POS[2], radius: 1.5, height: 2.0, explicitColor: "#d8c49a" },
      // Rak sandal santri (SitePlan signature): rak sandal di muka musala.
      { id: "rak_sandal_santri", role: "hero", kind: "prop", x: RAK_SANDAL_POS[0], y: 0, z: RAK_SANDAL_POS[2], radius: 0.5, height: 1.0, explicitColor: "#8a6d3b" },
      // Sajadah digulung (hero prop): gulungan sajadah bersandar di muka
      // musala — bertekstur (L-MUS-044).
      { id: "sajadah_gulung", role: "hero", kind: "prop", x: SAJADAH_GULUNG_POS[0], y: 0, z: SAJADAH_GULUNG_POS[2], radius: 0.25, height: 1.1, explicitColor: "#7a2e2e" },
      // Tangga cuci kali (SitePlan signature): anak tangga ke kali di
      // barat-utara.
      { id: "tangga_cuci_kali", role: "hero", kind: "prop", x: TANGGA_KALI_POS[0], y: 0, z: TANGGA_KALI_POS[2], radius: 1.5, height: 0.8, explicitColor: "#9a8a6a" },
    ],
    ambientProps: [
      { id: "pot_bunga_musala", role: "ambient", kind: "potted_plant", x: -2.9, y: 0, z: -20.3, radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "tong_sampah_musala", role: "ambient", kind: "trash_can", x: -3.0, y: 0, z: -19.0, radius: 0.2, height: 0.72, explicitColor: "#505a64" },
      { id: "bale_bambu", role: "ambient", kind: "prop", x: -4.2, y: 0, z: -13.2, radius: 0.8, height: 0.6, explicitColor: "#c9b458" },
      { id: "tumpukan_kayu", role: "ambient", kind: "prop", x: -11.5, y: 0, z: -17.0, radius: 0.7, height: 0.9, explicitColor: "#674d31" },
      { id: "sepeda_onthel", role: "ambient", kind: "vehicle", x: 3.15, y: 0, z: -3.5, radius: 0.7, height: 1.1, explicitColor: "#3e627a" },
      { id: "gentong_air", role: "ambient", kind: "prop", x: -3.4, y: 0, z: -8.5, radius: 0.3, height: 0.8, explicitColor: "#8a6d3b" },
      { id: "kursi_bambu", role: "ambient", kind: "prop", x: -4.5, y: 0, z: -10.5, radius: 0.4, height: 0.8, explicitColor: "#c9b458" },
      { id: "ember_cuci", role: "ambient", kind: "prop", x: 3.15, y: 0, z: -14.0, radius: 0.25, height: 0.4, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "jalan_beton_lumut", albedoHex: "#888577", roughness: 0.86 },
      { id: "plaster_musala", albedoHex: "#e9dfca", roughness: 0.85 },
      { id: "kayu_pintu", albedoHex: "#7a5c3e", roughness: 0.88 },
      { id: "genteng_musala", albedoHex: "#864630", roughness: 0.82 },
      { id: "karet_biru", albedoHex: "#2e7d32", roughness: 0.9 },
    ],
    hazardWatchlist: [
      "Hero lot kiri x -7.3..-3.1, z -12.1..-5.9 (terrace) — rumah Pak RT + pintu + teras di sini, tidak di carriageway 3.8 m (|x| <= 1.9). Pembicara berdiri di teras pintu [-2.5, -6.0] atau di jalan, tidak di belakang pagar/sandal.",
      "Musala [-6.0, -24.0] r 2.75 BUKAN di hero lot roll — badan x -8.5..-3.5, z -26.75..-21.25 di tanah utara; muka selatan (z -21.25) di dalam jalan. Jendela loteng muka selatan HARUS ADA (requirement baru S13/S24) — verifikasi sightline kamera S13/S24 ke TASBIH_POS lewat jendela (bukan menembus dinding).",
      "Pagar bambu [-1.2, -12.3] (panel x -1.95..-0.45, tinggi 1.2 m) — Pak RT [-1.2, -12.8] 0.5 m di utaranya; sightline S16/S17/S26/S27 ke kepalanya (1.32 m) lewat DI ATAS pagar. Kembang api [-0.6, -10.8] 1.62 m di selatan pagar — terlihat saat Pak RT mengintip ke selatan.",
      "S7/S18 follow-track: kamera utara melihat ke SELATAN — rombongan jalan KE ARAH kamera (wajah terlihat). Pak RT BICARA tapi off-screen di S7 (voice-over); facing-nya ke rombongan (utara-timur), searah kamera.",
      "S10/S23/S24 macro: TIDAK ADA aktor di antara kamera macro dan sandal (L-035) — sandal di tanah kosong, kamera 0.9–1.4 m.",
      "S19 orbit sosok: wajah Pak Ustadz TIDAK BOLEH dikenali — backlit silhouette; lentera 2D HeldProp + PointLight hangat (bukan heroProp 3D).",
      "S26–S27: lentera di BACKGROUND harus TERLIHAT bergerak tenang sementara Pak RT menebak 'hantu' — bila tidak terbaca di stills, beat bantahan GAGAL.",
      "S28 garis garam: garis putih HARUS terbaca sebagai garis (lebar ≥0,15 m di frame, kontras dengan aspal).",
      "S30 tasbih remind: kilau tasbih HARUS terbaca dari kamera jalan (~6 m) — PointLight hangat kecil di loteng + butiran bertekstur.",
      "S34–S35 kilat: sparkler HARUS menyala terang 5,1 dtk total — PointLight kilau + bloom; verifikasi pre-viz (ep 5 asli: 0 dtk cahaya terlihat).",
      "S37–S38 freeze fajar: god rays WAJIB TERLIHAT (L-MUS-044/050) — sunRays + light pair; musala + menara + vista house di background.",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 1.9 },
    ],
  },
  {
    id: "cutaway_subuh",
    name: "Dalil Cutaway — Diorama Musala Fajar (S32–S33)",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 10, center: [1, 1.2, -2.5] },
    worldClockTime: "05:30",
    surfaces: [
      // interior_floor (was ground, preflight 2026-12-10): lantai chamber
      // cutaway di world origin — blanket ground-nya menelan zona air
      // kali w1 (20.5 m2 [SURFACE_OVERLAP]). Preseden: lantai cutaway
      // episode lain semuanya interior_floor.
      { id: "lantai_diorama", kind: "interior_floor", topY: 0, xMin: -6, xMax: 6, zMin: -6, zMax: 6 },
    ],
    heroProps: [
      // Papan Subuh (plakat terang, teks GELAP — L-MUS-046): "DALAM
      // JAMINAN ALLAH" + "HR MUSLIM 657" + kata hadits "barangsiapa shalat
      // Subuh, ia berada dalam jaminan Allah" — tampil di layar ~5,1 dtk
      // (S32+S33).
      { id: "papan_subuh", role: "hero", kind: "prop", x: PAPAN_SUBUH_POS[0], y: 1.2, z: PAPAN_SUBUH_POS[2], radius: 0.8, height: 1.2, explicitColor: "#f2e4ce", support: { relation: "on-top-of", targetId: "dudukan_papan" } },
      // Dudukan papan (pedestal): papan berdiri di atasnya (atas 0.6).
      { id: "dudukan_papan", role: "hero", kind: "prop", x: PAPAN_SUBUH_POS[0], y: 0, z: PAPAN_SUBUH_POS[2], radius: 0.5, height: 0.6, explicitColor: "#8a6d3b" },
      // Diorama musala mini (backdrop): di belakang papan, menara 2.2 m
      // menjulang di atas papan (1.8 m) — terbaca di orbit S32/S33.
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
      "Teks GELAP di atas plakat TERANG (jangan percaya komentar kode — ep 4: teks ternyata krem terang #f4ead2). Label tidak tertutup; kata hadits tampil di layar + ditahan ~5,1 dtk (L-MUS-046).",
      "Mekanisme HARUS bergerak (lentera/cahaya bergiliran di diorama — [EDU_MECHANISM_STATIC]).",
      "Kamera orbit S32 (radius 3.0) + S33 (radius 4.2) mengelilingi papan — tidak ada prop di jalur orbit (radius ≥ 4.5 m dari [1.0, -2.5] harus kosong).",
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — REPLAY macro bungkusan + TERNYATA... BUDI?!", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-1.0, 1.5, -3.5], look: [-2.5, 1.3, -6.0], fov: 50, roll: 0 },
    beatIntent: "HOOK detik 1-2 (S1–S2): REPLAY macro bungkusan kurma ep 4 (komposisi SAMA dengan ep4_f377) — lalu 1 detail berubah: tangan kecil Budi meletakkan bungkusan di anak tangga; Pak RT: '[gasps] Budi?! Kamu yang naruh kurma?!' + teks layar 'TERNYATA... BUDI?!' + overlay tipografi 'KAMPUNG RAMADHAN' (f0-24). Budi crouch di anak tangga.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_DOOR, isDialogue: true },
    maxSinglePoseSec: 1.6,
    xfade: 0,
    characterStates: { pak_rt: "kaget_budi", budi: "malu_ngaku" },
    passiveActors: [{ id: "budi", pos: BUDI_POS }],
    requiredInFrameProps: ["bungkus_kurma", "pintu_rumah_pak_rt"],
  },
  {
    id: 2, label: "Pengakuan Budi — Sedekah Diam-diam", locationId: "jalan_gelap", mood: NIGHT,
    // FIX R2: S3 camera re-aimed (look [-2.15,1.2,-6.35], fov 48) so
    // Budi's face is between Pak RT's head and the door — see
    // story.ts case 3. NOTE: the beat-2 passiveActors keep Budi at
    // BUDI_POS, NOT BUDI_S3_POS: this beat covers S3 AND S4, and Budi
    // stands at BUDI_S3_POS only in S3 (world.ts shot-3 block); in S4
    // he is back at BUDI_POS. qa_camera G11 reads the beat's actor
    // position for EVERY shot in the beat — modelling him at
    // BUDI_S3_POS made S4's head box leave the frame (ndc 1.22–1.48)
    // even though the real S4 is fine. The S3 offset is verified by
    // pre-viz/stills, not by this gate.
    camera: { pos: [-2.92, 1.6, -4.0], look: [-2.15, 1.2, -6.35], fov: 48, roll: 0 },
    beatIntent: "PENGAKUAN (S3–S4): narrator VO 'Budi ngaku malu-malu: sedekah diam-diam dari uang jajan, habis dengar cerita Pak Ustadz.' Over-shoulder CU Budi (koko + peci rapih); bahu Pak RT di tepi bawah frame — VERIFIKASI pre-viz: bahu jangan mendominasi frame. Budi DIAM di kamera (menunduk, mengangguk) — tidak ada suara anak di pool.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "dengar_budi", budi: "malu_ngaku" },
    // FIX R2 (S4 gate): Pak RT REMOVED from beat-2 passiveActors — he is
    // staged ONLY in S3 (world.ts shot-3 block, OTS); in S4 Budi is alone
    // ("No Pak RT — he would block the macro", world.ts shot-4 block).
    // G11 reads the beat's actors for EVERY shot in the beat, so keeping
    // him here false-failed S4's head box (ndc 1.11–1.38) for an actor
    // who is not in the render. Budi headHeight 0.95: he is a KID (real
    // head centre y ~1.10, DoF focus f175); the 1.48 default is an
    // adult's and made his box leave the frame too.
    passiveActors: [{ id: "budi", pos: BUDI_POS, headHeight: 0.95 }],
  },
  {
    id: 3, label: "Ejek Diri — Interogasi Satu Kampung", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-1.3, 1.4, -3.2], look: [-2.47, 1.32, -6.0], fov: 40, roll: 0 },
    beatIntent: "KOMEDI C1 (S5): Pak RT (v3) '[chuckles] Saya interogasi satu kampung... ternyata anak sembilan tahun!' — CU Pak RT ketawa sendiri (ejek diri). Pintu di belakangnya (background).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_DOOR, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "ketawa_ejek_diri" },
    requiredInFrameProps: ["pintu_rumah_pak_rt"],
  },
  {
    id: 4, label: "Anomali Baru — Rombongan Apa Jam 4 Pagi?!", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [3.0, 2.0, -13.0], look: [1.0, 1.1, -8.3], fov: 46, roll: 0 },
    beatIntent: "MISTERI BARU (S6–S7): LOOK — Pak RT menoleh, mata membesar (L4 mulai); SEEN — rombongan gelap jalan KE ARAH kamera, lentera hangat di belakang barisan (baru glow-nya). Pak RT (v3) '[gasps] Rombongan apa jam empat pagi?!' — voice-over rombongan di S7 (dia off-screen; facing ke rombongan, searah kamera). Teks layar 'ROMBONGAN APA JAM 4 PAGI?'. Walk-phase HARUS terlihat (L-MUS-043).",
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "kaget_rombongan", budi: "ikut_rombongan" },
    actorMotions: [
      { id: "anak_rombongan", mode: "walk", from: ANAK_ROMBONGAN_START, to: ANAK_ROMBONGAN_END, durationSec: 2.27 },
      { id: "pak_ustadz", mode: "walk", from: PAK_USTADZ_START, to: PAK_USTADZ_END, durationSec: 2.27 },
    ],
    passiveActors: [
      { id: "anak_rombongan", pos: ANAK_ROMBONGAN_START },
      { id: "pak_ustadz", pos: [1.5, 0, -10.0] },
    ],
  },
  {
    id: 5, label: "Saksi Mbak Rini — Tiga Subuh Berturut-turut", locationId: "jalan_gelap", mood: NIGHT,
    // FIX R2: S8 camera = twoShotDialogue result (pos [-2.2,1.24,-1.91],
    // look [-2.2,1.18,-6.15], fov 42) — the old camera put Rini
    // near-collinear behind Pak RT (half-hidden). She stands at
    // MBAK_RINI_POS [-1.9,-6.3] now (story.ts).
    camera: { pos: [-2.2, 1.24, -1.91], look: [-2.2, 1.18, -6.15], fov: 42, roll: 0 },
    beatIntent: "SAKSI TERLIHAT (S8–S9): Mbak Rini (v3) 'Tiga subuh berturut-turut, Pak RT... selalu sebelum azan, ke arah musala!' — two-shot Mbak Rini + Pak RT mendengarkan, lalu CU Mbak Rini MENUNJUK ke arah rombongan (eyeline = arah rombongan). Perbaikan diagnosis: saksi tidak lagi off-screen.",
    speakingActor: { id: "mbak_rini", pos: MBAK_RINI_POS, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "dengar_rini", mbak_rini: "saksi_bisik" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_DOOR }],
  },
  {
    id: 6, label: "Clue 1 — Sandal Jepit Biru Berbaris Rapih", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-0.9, 0.5, -8.6], look: [-1.0, 0.15, -10.0], fov: 40, roll: 0 },
    beatIntent: "CLUE 1 (S10–S12): LOOK — Pak RT jongkok, menunjuk ke tanah; SEEN — MACRO 3 PASANG sandal jepit BIRU Mint berbaris rapih (6 sandal, bertekstur, ≥25% lebar frame) + jejak kaki kecil; REACT — Pak RT mengangkat satu, membaliknya. L6: 'Sandal jepit biru... berbaris rapih. Satu... dua... tiga pasang.' TIDAK ADA aktor di antara kamera macro dan sandal (L-035).",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "hitung_sandal" },
    requiredInFrameProps: ["sandal_kecil_biru"],
  },
  {
    id: 7, label: "Teori Pertama", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [3.2, 1.6, -6.5], look: [-0.5, 1.0, -10.0], fov: 48, roll: 0 },
    beatIntent: "TEORI PERTAMA (S13–S14): Pak RT (v3) 'Pasti anak-anak main subuh-subuhan sendiri! Nggak ada yang jagain!' — MCU (S13) lalu wider dengan deret di foreground (S14). Kamera beat ini = S14 wider (audit memodelkan satu kamera per beat; S13 MCU terlalu ketat untuk memuat deret — NDC sandals di luar frame; posisi digeser ke x 3,2 supaya sajadah + tangga kali di latar tidak merge [SILHOUETTE], diverifikasi /tmp/camtest.mjs). Teori ini DIUCAPKAN supaya Clue 2 bisa membatalkannya. Tasbih plant pindah ke beat 8 (kamera sendiri).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_STREET, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "teori_pertama" },
    requiredInFrameProps: ["sandal_kecil_biru"],
  },
  {
    id: 8, label: "Tasbih Plant — Kotak Loteng Terlihat", locationId: "jalan_gelap", mood: NIGHT,
    // FIX R2: S15 camera aims at the ACTUAL beads (tilted loop centre
    // [-5.53,2.5,-22.55]), not TASBIH_POS (1.55 m behind them) — see
    // story.ts case 15.
    // FIX R2b: y 1.95 -> 1.5, aim y 2.5 -> 2.35 (low camera, rays stay
    // under the roof-slab AABB; the y 1.95 centre ray was blocked —
    // qa_sightline/qa_occlusion FAIL).
    camera: { pos: [-4.3, 1.5, -19.3], look: [-5.53, 2.35, -22.55], fov: 44, roll: 0 },
    beatIntent: "TASBIH PLANT (S15, 1,5 dtk, tanpa kata): kamera tilt up ke jendela loteng musala — DI DALAMNYA: kotak tua + tasbih di atas tutupnya, terlihat jelas. Pak RT berjalan melewati teras menuju musala dan TIDAK menyadarinya (penonton yang melihat — superior knowledge). Kamera ini = kamera shot S15 di story.ts (pos [-4.3, 1.95, -19.3]); beat 7 yang lama mencoba memuat plant ini dalam kamera teori dan GAGAL [SCRIPT_VISUAL_MATCH] — plant butuh kameranya sendiri. Petunjuk semusim: tasbih = petunjuk ep 5 (kotak dibuka awal Ramadan).",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "teori_pertama" },
    requiredInFrameProps: ["tasbih_tua", "kotak_loteng"],
  },
  {
    id: 9, label: "Ngumpet — Saya Lihat Sendiri!", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [0.5, 1.5, -10.0], look: [-1.2, 1.0, -12.8], fov: 46, roll: 0 },
    beatIntent: "SETUP CLUE 2 (S16–S17): Pak RT ngumpet di balik pagar, sarung di kepala (komedi C4 VISUAL). L8 berbisik: 'Kalau memang sendirian... saya tunggu di sini. Saya lihat sendiri!' — dia menguji teorinya sendiri.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_FENCE, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "ngumpet_uji_teori" },
    requiredInFrameProps: ["pagar_bambu"],
  },
  {
    id: 10, label: "Clue 2 — Sosok Berlantera + Suara Dewasa", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [3.0, 2.0, -13.0], look: [1.0, 1.1, -8.3], fov: 46, roll: 0 },
    beatIntent: "CLUE 2 — PEMBALIKAN (S18–S19): rombongan lewat di depan tempat Pak RT ngumpet — dan DI BELAKANG barisan: SOSOK TINGGI berlantera MUNCUL (siluet backlit, wajah TIDAK dikenali). L9: suara dewasa memimpin hafalan BENAR-BENAR TERDENGAR ('Qul huwallahu ahad...' + anak-anak menggema). S19 orbit closer: lentera DI TANGANNYA, langkah pelan penjaga. Walk-phase HARUS terlihat (L-MUS-043).",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "ngumpet_uji_teori", budi: "ikut_rombongan" },
    actorMotions: [
      { id: "anak_rombongan", mode: "walk", from: ANAK_ROMBONGAN_START, to: ANAK_ROMBONGAN_END, durationSec: 2.23 },
      { id: "pak_ustadz", mode: "walk", from: PAK_USTADZ_START, to: PAK_USTADZ_END, durationSec: 2.23 },
    ],
    passiveActors: [
      { id: "anak_rombongan", pos: ANAK_ROMBONGAN_START },
      { id: "pak_ustadz", pos: LANTERN_POS },
    ],
  },
  {
    id: 11, label: "Pembalikan — Mereka Nggak Sendirian?", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-0.92, 1.4, -10.2], look: [-1.17, 1.32, -12.8], fov: 42, roll: 0 },
    beatIntent: "REAKSI PEMBALIKAN (S20–S22): Pak RT berbisik (L10): 'Suara dewasa... lentera di belakang... jalannya pelan. Jadi mereka nggak sendirian?' — teori retak di wajahnya. Lalu LOOK merayap ke titik sosok (S22, tanpa kata).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_FENCE, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "teori_retak" },
    passiveActors: [{ id: "pak_ustadz", pos: LANTERN_POS }],
  },
  {
    id: 12, label: "Clue 2 (lanjutan) — Sandal Besar yang Aus", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [0.0, 0.55, -9.7], look: [0.5, 0.15, -11.0], fov: 40, roll: 0 },
    beatIntent: "CLUE 2 LANJUTAN (S23–S24): MACRO sandal besar di ujung belakang deret (L11: 'Sandal besar, aus... yang jalan di belakang, kakinya segede ini?!') — lalu MACRO CLOSER: aus KELIHATAN (tumit menipis, tali diperbaiki rafia, debu). TIDAK ADA aktor di macro (L-035). Banding kecil vs besar pindah ke beat 13 (kamera sendiri — macro tidak bisa memuat kedua pasang).",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "lihat_sandal_besar" },
    requiredInFrameProps: ["sandal_besar_aus"],
  },
  {
    id: 13, label: "Banding — Kecil vs Besar dalam Satu Frame", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-0.25, 1.4, -6.0], look: [-0.25, 0.15, -10.5], fov: 50, roll: 0 },
    beatIntent: "BANDING (S25, tanpa kata — ekor L11): SATU frame — deret kecil biru + sepasang besar aus berdampingan. Pembalikan Clue 1 jadi gambar: barisan rapih itu DIKAWAL. Kamera ini = kamera shot S25 di story.ts (diperbaiki Fase 1: kamera lama [0.0, 0.8, -8.8] fov 42 TIDAK memuat kedua pasang — deret 1,5 m tidak muat di frame vertikal 9:16 dari jarak 2 m, NDC ±1,6–2,8; kamera baru mundur ke ~4,2 m + fov 50, NDC -0,69/+0,56, diverifikasi /tmp/camtest.mjs). TIDAK ADA aktor di antara kamera dan sandal (L-035) — Pak RT di luar frame.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "lihat_sandal_besar" },
    requiredInFrameProps: ["sandal_kecil_biru", "sandal_besar_aus"],
  },
  {
    id: 14, label: "Tebakan Salah — Hantu Kepala Rombongan!", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-0.92, 1.4, -10.2], look: [-1.17, 1.32, -12.8], fov: 42, roll: 0 },
    beatIntent: "TEBAKAN SALAH + BANTAHAN TERLIHAT (S26–S28): Pak RT (v3) '[gasps] Pasti hantu kepala rombongan! Garam, CCTV, mana HP saya?!' — kantong garam kiri + HP bercahaya kanan TERLIHAT (HeldProp custom). DI BACKGROUND SHOT YANG SAMA: lentera bergerak tenang + gema suara dewasa. Lalu S28: garis garam putih TERLIHAT ditabur. Komedi C3 (garam + HP) + bantahan Columbo dalam satu shot.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_FENCE, isDialogue: true },
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "tebak_hantu" },
    requiredInFrameProps: ["pagar_bambu"],
  },
  {
    id: 15, label: "Terpeleset + Tasbih Remind", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [0.66, 1.44, -6.55], look: [0.0, 1.4, -9.0], fov: 42, roll: 0.087 },
    beatIntent: "VONIS + REMIND (S29–S30): Pak RT menginjak garis garamnya sendiri, terpeleset kecil (slapstick terlihat, Dutch 5°). L13 narator kering: 'Hantu kok ngajarin hafalan? Hantu kok pakai sandal?' — lalu S30 TASBIH REMIND: tasbih berkilau lewat jendela loteng (1 dtk, tanpa kata). Tanam (S15) → ingat (S30).",
    maxSinglePoseSec: 2.0,
    xfade: 0,
    characterStates: { pak_rt: "terpeleset_garam" },
    requiredInFrameProps: ["tasbih_tua"],
  },
  {
    id: 16, label: "Dalil Cutaway — Dalam Jaminan Allah", locationId: "cutaway_subuh", mood: CUTAWAY,
    camera: { pos: [-0.03, 2.25, 0.32], look: [1.0, 1.65, -2.5], fov: 38, roll: 0 },
    beatIntent: "DALIL CUTAWAY (S31–S33, mulai 76,2% runtime — JAUH dari posisi Clue 2): S31 Pak RT menunggu, L14 bagian tanya ('Kenapa mereka segitunya ke musala?'); S32–S33 diorama musala fajar + papan 'DALAM JAMINAN ALLAH' + 'HR MUSLIM 657' + KATA hadits tampil di layar ~5,1 dtk (L14 bagian hadits, HR Muslim 657). Teks GELAP di plakat TERANG. Mekanisme bergerak (lentera/cahaya bergiliran). TIDAK ADA aktor di frame.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["papan_subuh", "diorama_musala"],
  },
  {
    id: 17, label: "Try/Fail — DOR! Cahaya Hantu!", locationId: "jalan_gelap", mood: NIGHT,
    // FIX R2: S34 camera re-framed (pos [-0.3,1.44,-5.6], fov 50) so
    // the sparkler tip (at [-0.65,0.6,-11.3]) is in frame — the old
    // dutch (sideOffset 0.65, dist 2.45, fov 42) cut it out. See
    // story.ts case 34.
    camera: { pos: [-0.3, 1.44, -5.6], look: [0, 1.4, -9.0], fov: 50, roll: 0.087 },
    beatIntent: "TRY/FAIL RE-HOOK (S34–S35): Pak RT menunggu di garis garamnya; KILAT TERLIHAT — sparkler menyala terang 4,1 dtk wide (S34, Dutch) + 1,0 dtk close percik + wajah anak gembira (S35). L15: '[gasps] DOR! Cahaya hantu!... eh, kembang api?!' — kilat total 5,1 dtk (≥3–5 dtk, aturan user 13:20 WIB).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_STREET, isDialogue: true },
    maxSinglePoseSec: 1.8,
    xfade: 0,
    characterStates: { pak_rt: "kaget_kembang_api" },
    requiredInFrameProps: ["kembang_api_kecil"],
  },
  {
    id: 18, label: "Vonis Try/Fail — Jebakan Garam Gagal", locationId: "jalan_gelap", mood: NIGHT,
    camera: { pos: [-1.3, 1.4, -3.2], look: [0.0, 1.35, -9.0], fov: 42, roll: 0 },
    beatIntent: "VONIS (S36): Pak RT belepotan garam, menyadari jebakannya gagal. L16 narator (kering): 'Bukan hantu. Bocah main kembang api — jebakan garam resmi gagal.'",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "jebakan_gagal" },
  },
  {
    id: 19, label: "Freeze + CTA Tebak", locationId: "jalan_gelap", mood: DAWN,
    camera: { pos: [-2.0, 2.0, -7.0], look: [-0.25, 0.6, -10.5], fov: 46, roll: 0 },
    beatIntent: "FREEZE + CTA (S37–S38): freeze di gambar paling telling — deret sandal biru kecil + sepasang besar aus + lentera hangat di background, fajar pecah + god rays; Pak RT di tepi frame menunjuk sandal. Kamera beat ini = posisi awal parallax S37 (subject di-tengah deret [-0.25, 0.6, -10.5], endPos [-1.0, 2.0, -7.0] — diperbaiki Fase 1: subject lama [-1.0, ...] + endPos [-3.0, ...] mendorong sandal besar keluar frame, NDC x=1,12; sekarang NDC -0,53/+0,37 di awal dan -0,78/+0,57 di akhir, diverifikasi /tmp/camtest.mjs). L17: 'Sandal kecil rapih, sandal besar aus... siapa yang jalan di belakang mereka? Komen tebakan kalian!' — SATU pertanyaan, menyebut bukti. Frame TERAKHIR = sandal (bukti). Tanpa fakta baru.",
    maxSinglePoseSec: 2.4,
    xfade: 0,
    characterStates: { pak_rt: "tunjuk_sandal" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_STREET }],
    requiredInFrameProps: ["sandal_kecil_biru", "sandal_besar_aus"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Rombongan Gelap Subuh (REMAKE)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "kaget_budi", toState: "dengar_budi", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "dengar_budi", toState: "ketawa_ejek_diri", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "ketawa_ejek_diri", toState: "kaget_rombongan", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "kaget_rombongan", toState: "dengar_rini", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "dengar_rini", toState: "hitung_sandal", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "hitung_sandal", toState: "teori_pertama", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "teori_pertama", toState: "ngumpet_uji_teori", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "ngumpet_uji_teori", toState: "teori_retak", triggerBeatId: 11 },
    { actorId: "pak_rt", fromState: "teori_retak", toState: "lihat_sandal_besar", triggerBeatId: 12 },
    { actorId: "pak_rt", fromState: "lihat_sandal_besar", toState: "tebak_hantu", triggerBeatId: 14 },
    { actorId: "pak_rt", fromState: "tebak_hantu", toState: "terpeleset_garam", triggerBeatId: 15 },
    { actorId: "pak_rt", fromState: "terpeleset_garam", toState: "kaget_kembang_api", triggerBeatId: 17 },
    { actorId: "pak_rt", fromState: "kaget_kembang_api", toState: "jebakan_gagal", triggerBeatId: 18 },
    { actorId: "pak_rt", fromState: "jebakan_gagal", toState: "tunjuk_sandal", triggerBeatId: 19 },
    { actorId: "budi", fromState: "malu_ngaku", toState: "ikut_rombongan", triggerBeatId: 4 },
  ],
  propTimelines: [
    // Semua prop "parked" (ada di dunia sejak awal, ditampilkan saat
    // shot-nya tiba): bungkus tetap di anak tangga; deret sandal biru +
    // sandal besar ada sejak awal (rombongan sudah lewat sebelum Pak RT
    // bangun — jejaknya tertinggal); kembang api (batang tak menyala)
    // ada sejak awal, menyala di S34–S35; tasbih + kotak di loteng sejak
    // awal, diungkap S13 (plant) + S24 (remind); papan + diorama ada
    // sejak awal, tampil S32–S33.
    { propId: "musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "pintu_rumah_pak_rt", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bungkus_kurma", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sandal_kecil_biru", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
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
      "kampung_pesantren_masjid + kampung_tepi_kali straight street (3.8 m alley, 46 m; edges houses|tembok; hero lot LEFT z -9, staging south (plan) / north (terukur), vista house x -8 z -28; SitePlan v2 seed BARU — JANGAN reuse seed ep 5 asli 432293)",
      "Musala di ujung utara jalan (bukan hero lot roll — muka selatan z -21.25 di dalam jalan, badan di tanah utara; kanopi + lampu gantung mushola + menara 7.5 m; loteng di y 2.27 dengan kotak + tasbih tua; JENDELA LOTENG muka selatan — requirement BARU untuk S13/S24)",
      "Rumah Pak RT door set — teras + dinding depan + daun pintu di hero lot kiri z=-9, anak tangga di [-2.5, -6.3] dengan bungkus kurma (replay ep 4)",
      "Jemuran sarung panjang + rak sandal santri + tangga cuci kali di utara-barat — tiga SitePlan signatures",
      "Pagar bambu (Pak RT ngumpet, kepala di atas pagar) + tiang lampu sodium jalan + sajadah digulung di muka musala",
      "Fajar light: sodium malam dipertahankan (ep 3) → fajar pecah S37–S38 dengan god rays menembus gang (sunRays, world-anchored) + light-pair kabut pagi biru; far field kampung dengan minaret / pohon_rimbun / menara_air",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal jepit BIRU — keputusan FINAL user 2026-12-10 13:56 WIB 'ini aja yang biru'; CC0, 3 tekstur, ~19.078 tris; anak 0,15 m + dewasa 0,27 m + treatment aus)",
      "metal_trash_can",
      "anthurium_botany_01",
      "woodenchair_01",
    ],
    newAssetsAdded: [
      "Musala set (pelana_genteng roof, plaster wall, kios facade; kanopi muka + lampu gantung mushola + menara 7.5 m + loteng y 2.27 dengan kotak + tasbih tua + JENDELA LOTENG muka selatan — defineHeroProp musala + tasbih_tua + kotak_loteng)",
      "Pintu rumah Pak RT set (terrace + front wall + door leaf + doorstep stone — defineHeroProp pintu_rumah_pak_rt)",
      "Bungkus kurma set (3 kurma bertekstur + kertas 'BUAT PAK RT' + tali rafia warna-warni — defineHeroProp bungkus_kurma; komposisi macro S1 SAMA dengan ep 4)",
      "Deret sandal biru set (3 pasang sandal jepit BIRU Mint berbaris rapih, bertekstur — defineHeroProp sandal_kecil_biru)",
      "Sandal besar aus set (GLB sama, skala dewasa + treatment aus: tumit menipis + tali rafia + debu + tint gelap — defineHeroProp sandal_besar_aus; verifikasi pre-viz close-up S24 SEBELUM stills)",
      "Kembang api kecil set (sparkler di tanah + PointLight kilau terang 5,1 dtk — defineHeroProp kembang_api_kecil)",
      "Sajadah digulung set (gulungan sajadah bertekstur bersandar di muka musala — defineHeroProp sajadah_gulung)",
      "Tasbih tua set (butiran kayu tua bertekstur di atas tutup kotak loteng — defineHeroProp tasbih_tua; terlihat lewat jendela loteng S13/S24)",
      "Papan Subuh set (plakat terang + teks GELAP 'DALAM JAMINAN ALLAH' + 'HR MUSLIM 657' + kata hadits di layar ~5,1 dtk + diorama musala mini + menara — Dalil Cutaway rig untuk qa_edu_cutaway, dibangun di cutaway.ts)",
      "Lentera Pak Ustadz (2D-welded HeldProp kind 'lantern', carved wood, lit + 3D PointLight hangat — BUKAN prop 3D, v3.3 policy; ep 4 flashlight precedent)",
      "Garam + HP Pak RT S26–S27 (SATU HeldProp custom, propHand 'both' — kantong garam kiri + HP bercahaya kanan; garis garam putih di jalan S28)",
    ],
    surpriseDevices: ["reveal_replay_hook", "procession_follow_track", "clue_macro_pair", "lantern_figure_reveal", "firework_rehook", "dalil_subuh_cutaway", "tasbih_plant_remind", "freeze_cta_evidence"],
    signStylesUsed: ["poster_kertas"],
    roadZoningApplied: true,
  },
};
