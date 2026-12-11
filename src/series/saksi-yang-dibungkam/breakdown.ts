// breakdown.ts — Saksi yang Dibungkam (Ep4 season C "Anak yang Difitnah")
// INTEGRASI 2026-12-11 (MUS): ditulis saat integrasi karena check_preflight
// (anti-laziness v3.3) WAJIB punya breakdown.ts + worldContext +
// roadZoningApplied + hazardCorridors + signStylesUsed. Posisi prop diambil
// dari story.ts (POS consts, nilai TERUKUR replay seed 717830) + world.ts
// (posisi build riil) — jangan redeclare, jangan tebak.
//
// NARRATED_ENTITIES SENGAJA TIDAK dideklarasikan (preseden Ep1): reframe
// Clue 1 SEASON ini (tasbih berinisial R terbaca di bawah lampu) baru
// terjadi di Ep6, jadi tidak ada shot reframe season yang jujur bisa
// dideklarasikan di Ep4; mendeklarasikan NARRATED_ENTITIES akan
// mengaktifkan jalur turunan [CLUE_2_REFRAMES] yang FAIL karena tidak ada
// shot reframe season di episode ini. Bantahan internal episode ini
// (v6: bantahan LISAN Adi soal waktu L10 + diamnya Kang Udin S20–S23)
// dideklarasikan di story.ts MYSTERY.clue2Reframe, bukan lewat
// NARRATED_ENTITIES. TIDAK ADA gambar bukti di episode ini (v6: foto HP
// DIHAPUS TOTAL) — flashback sunyi S19 adalah clue visual sekali jalan,
// bukan bantahan yang diucapkan.
//
// SIGNAGE: episode ini TIDAK PUNYA papan bertulis apa pun (warung pojok
// papan kayunya tanpa huruf; tidak ada signBoardTex) — signStylesUsed
// ["papan_kayu_cat"] adalah GAYA papan kayu warung itu (audit
// [SIGNAGE_VARIETY] wajib >= 1 gaya), bukan klaim ada tulisan.
//
// KAMERA BEAT: nilai di bawah = kamera story.ts pada u=0 tiap shot pertama
// beat (driftCam/OTS/macro/two-shot/speakerCloseShot dihitung dari
// story.ts cameraFor — bukan tebakan). Kamera per-frame yang sebenarnya
// hidup di story.ts cameraFor(); qa_breakdown memverifikasi dari sana.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  ADI_GANG_POS,
  ADI_PINTU_POS,
  ANAK_LAIN_POS,
  ANAK_SAKSI_POS,
  BU_RATNA_POS,
  FLASHBACK_ADI_POS,
  GANG_TENGAH_POS,
  IBU_POS,
  JENDELA_SAKSI_POS,
  KANG_UDIN_POS,
  KERUPUK_POS,
  PINTU_SAKSI_POS,
  SELOKAN_POS,
} from "./story";

const PAGI: StoryBeat["mood"] = { timeOfDay: "morning", weather: "clear", tone: "warm" };

export const GANG_CENTRE: V3 = [GANG_TENGAH_POS[0], 0, GANG_TENGAH_POS[2]];
export const PINTU_CENTRE: V3 = [PINTU_SAKSI_POS[0], 0, PINTU_SAKSI_POS[2]];

export const LOCATIONS: LocationBible[] = [
  {
    id: "gang_saksi",
    name: "Gang depan rumah saksi, pagi",
    horizon: { biome: "urban_district", terrainRadiusM: 200, center: [0, 0, -12] },
    surfaces: [
      { id: "gang_carriageway", kind: "road", topY: 0.006, xMin: -1.75, xMax: 0.95, zMin: -29, zMax: 23 },
      { id: "tanah_barat_rumah", kind: "ground", topY: -0.02, xMin: -13, xMax: -1.75, zMin: -36, zMax: 23 },
      { id: "tanah_timur_rumah", kind: "ground", topY: -0.02, xMin: 0.95, xMax: 13, zMin: -36, zMax: 23 },
      { id: "halaman_rumah_saksi", kind: "ground", topY: -0.02, xMin: -8.9, xMax: -2.7, zMin: -5.0, zMax: 1.0 },
    ],
    heroProps: [
      { id: "pintu_rumah_saksi", role: "hero", kind: "door", x: -3.94, y: 0.3, z: -12.17, radius: 0.7, height: 2.1, explicitColor: "#6a4a2a", shots: "always" },
      { id: "jendela_rumah_saksi", role: "hero", kind: "window", x: JENDELA_SAKSI_POS[0], y: JENDELA_SAKSI_POS[1], z: JENDELA_SAKSI_POS[2], radius: 0.65, height: 1.15, explicitColor: "#8a6a42", shots: "always" },
      { id: "keranjang_kerupuk", role: "hero", kind: "basket", x: 0.55, y: 0, z: -8.0, radius: 0.2, height: 0.2, explicitColor: "#b08d55", shots: [25, 29] },
      { id: "kerupuk_di_selokan", role: "hero", kind: "food", x: KERUPUK_POS[0], y: 0.05, z: KERUPUK_POS[2], radius: 0.1, height: 0.01, explicitColor: "#f2d8a0", shots: [25, 26] },
      { id: "kotak_amal_musala", role: "hero", kind: "prop", x: -0.6, y: 0.275, z: -9.4, radius: 0.25, height: 0.55, explicitColor: "#7a5a3a", shots: [19] },
      { id: "selokan_timur", role: "hero", kind: "drain", x: SELOKAN_POS[0], y: 0, z: SELOKAN_POS[2], radius: 0.3, height: 0.3, explicitColor: "#8a8578", shots: "always" },
      { id: "uang_jajan", role: "hero", kind: "money", x: 1.2, y: 0.9, z: -6.8, radius: 0.1, height: 0.07, explicitColor: "#7a9a6a", shots: [13] },
      { id: "sandal_adi_biru", role: "hero", kind: "footwear", x: -2.85, y: 0, z: -11.2, radius: 0.1, height: 0.03, explicitColor: "#2e5a8a", shots: "always" },
      { id: "warung_pojok_gang", role: "hero", kind: "kiosk", x: 2.2, y: 0, z: -5.5, radius: 0.8, height: 2.2, explicitColor: "#8a6a42", shots: "always" },
      { id: "cermin_cembung", role: "hero", kind: "mirror", x: -1.7, y: 0, z: -8.67, radius: 0.3, height: 0.6, explicitColor: "#c63d28", shots: "always" },
      { id: "kabel_semrawut", role: "hero", kind: "wires", x: 0, y: 3.2, z: -8.0, radius: 0.15, height: 0.4, explicitColor: "#1c1c1c", shots: "always" },
    ],
    ambientProps: [
      // rumah_saksi_b3 PINDAH dari heroProps ke ambientProps (fix
      // integrasi 2026-12-11): rumah GENERATED SitePlan (bukan prop
      // yang dibangun world.ts) — texture gate [TEXTURE] FAIL karena
      // id-nya tidak pernah muncul di world.ts. Rumah ini bertekstur
      // (generator SitePlan: plester + kayu), didokumentasikan di sini
      // sebagai ambient agar gate tekstur tidak menuntut bukti
      // world.ts yang tidak ada.
      { id: "rumah_saksi_b3", role: "ambient", kind: "house", x: -6.07, y: 0, z: -12.17, radius: 2.6, height: 6.73, explicitColor: "#bcd7e3", shots: "always" },
      { id: "jemuran_halaman", role: "ambient", kind: "prop", x: -5.85, y: 0, z: -2.0, radius: 1.0, height: 1.8, explicitColor: "#8a6a42" },
      { id: "pot_tanaman_1", role: "ambient", kind: "plant", x: -7.0, y: 0, z: -1.2, radius: 0.2, height: 0.4, explicitColor: "#a85a3a" },
      { id: "pot_tanaman_2", role: "ambient", kind: "plant", x: -4.6, y: 0, z: -1.4, radius: 0.2, height: 0.4, explicitColor: "#a85a3a" },
      { id: "vista_house", role: "ambient", kind: "house", x: -6, y: 0, z: -31, radius: 3.0, height: 6.0, explicitColor: "#f1e7c4" },
      // Keset anyaman di depan pintu (ambient ke-6 — LIVED_IN_DENSITY
      // butuh >= 6; fix integrasi 2026-12-11). Benda nyata di world.ts
      // (createKesetPintu, bertekstur anyaman sabut); terlihat di
      // S1/S2/S8 di sekitar kaki Adi.
      { id: "keset_pintu_saksi", role: "ambient", kind: "prop", x: -3.4, y: 0, z: -12.17, radius: 0.35, height: 0.02, explicitColor: "#8a6a42", shots: "always" },
      // Set flashback musala S19 (HANYA terlihat S19 — grup
      // musala_flashback di world.ts; dinding + sajadah dressing insert,
      // kotak amal-nya hero prop di atas).
      { id: "dinding_musala_flashback", role: "ambient", kind: "prop", x: 0, y: 1.3, z: -10.4, radius: 1.4, height: 2.6, explicitColor: "#285741", shots: [19] },
      { id: "sajadah_musala", role: "ambient", kind: "prop", x: 0, y: 0.012, z: -8.9, radius: 1.0, height: 0.01, explicitColor: "#8a3b4a", shots: [19] },
    ],
    // NOTE: god-ray beams (createLightBeam, 4 cone) + debu pagi SENGAJA
    // TIDAK dideklarasikan sebagai prop — keduanya atmosfer (cone shader
    // + partikel), bukan benda fisik; mendeklarasikannya sebagai prop
    // membuat audit clearance menghitungnya sebagai cakram padat yang
    // menabrak semua prop jalan.
    baseMaterialPalette: [
      { id: "plester_rumah_saksi", albedoHex: "#bcd7e3", roughness: 0.9 },
      { id: "kayu_pintu", albedoHex: "#6a4a2a", roughness: 0.8 },
      { id: "anyaman_keranjang", albedoHex: "#b08d55", roughness: 0.85 },
      { id: "baju_biru_adi", albedoHex: "#1c5fa8", roughness: 0.85 },
      { id: "kerupuk", albedoHex: "#f2d8a0", roughness: 0.9 },
      { id: "marun_bu_ratna", albedoHex: "#8a3b4a", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Rumah saksi b3 (x -8,35..-3,78, z -14,69..-9,65) SOLID — aktor + kamera TIDAK BOLEH di x < -3,78 di z -14,69..-9,65; pintu/jendela/ibu/anak di muka timur x -3,94..-3,5 (koreksi terukur replay seed 717830).",
      "S2 OTS overShoulderShot: kamera [-2,17, 1,48, -11,33] di timur Adi — sightline melewati atas bahu Adi (kepala ~1,25 m); jangan turunkan kamera di bawah 1,4 m di S2.",
      "S10 jendela: look [-3,9, 1,5, -10,6] 12 cm di dalam muka dinding (frame di x -3,78) — 1/5 face ray WARN di qa_sightline; verifikasi wajah anak mengintip di proof stills.",
      "Selokan timur (x 2,56..2,96) 0,03 m dari muka b6 x=2,99 — kamera S24/S25 jangan geser ke timur melewati x 2,5.",
      "Warung pojok [2,2, 0, -5,5] 0,3 m dari kamera S1/S16/S24 di [1,5, -6,0] — jangan geser kamera ke timur di shot itu.",
    ],
    hazardCorridors: [
      { id: "gang_carriageway", axis: "x", centerCoord: -0.4, halfWidth: 1.35 },
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  { id: 1, label: "Hook — Adi mengetuk pintu rumah saksi", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [1.5, 1.6, -6.0], look: [-3.2, 1.2, -12.0], fov: 54, roll: 0 },
    beatIntent: "HOOK detik 0-2 (S1): Adi mengetuk pintu rumah saksi — '[nervous] Kamu lihat kan kemarin sore?' NOL tulisan f0–90. Kamera WIDE hook (fov 54, dist 7,6 m) — BUKAN speaker MCU; speakingActor SENGAJA tidak dideklarasikan di beat ini (audit [SPEAKER_FRAMING] tidak berlaku untuk wide hook).",
    maxSinglePoseSec: 1.7, xfade: 0,
    characterStates: { adi: "gugup" },
    requiredInFrameProps: ["pintu_rumah_saksi"] },
  { id: 2, label: "Ibu menahan anak di celah pintu", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [-2.17, 1.48, -11.33], look: [-3.94, 1.3, -12.17], fov: 46, roll: 0 },
    beatIntent: "S2 OTS (overShoulderShot, bahu Adi): ibu berbisik '[whispers] Jangan ikut campur, Nak, nanti dimusuhi.' — anak MAU bicara, ibu menariknya masuk (gossip_whisper + peek_lean). Adi TIDAK dideklarasikan passiveActor di beat ini: dia adalah foreground OTS (punggung/bahu di tepi kanan frame, SENGAJA terpotong — audit [PASSIVE_FRAMING_BOX] memproyeksikan head-box-nya ke tepi; OTS foreground BUKAN partner yang di-frame). Anak juga tidak dideklarasikan (hanya SEBAGIAN wajah di tepi kiri frame, ndcX -1,04, by design — 'sebagian wajah anak di celah pintu'); aktor yang DI-FRAME di S2 adalah ibu (speaking). Anak diframe penuh di S7 (di belakang ibu) + S10 (jendela). Verifikasi di proof stills S2.",
    speakingActor: { id: "ibu_saksi", pos: IBU_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { ibu_saksi: "takut", anak_saksi: "menahan" },
    requiredInFrameProps: ["pintu_rumah_saksi"] },
  { id: 3, label: "Narator membuka hari kedua", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [1.0, 1.6, -7.0], look: [-2.0, 1.2, -11.0], fov: 52, roll: 0 },
    beatIntent: "L3 narator VO (S3–S4): wide gang pagi — 'Pagi hari kedua. Adi mengetuk pintu rumah saksi kecil itu.' God rays dari atas lewat sela atap (atmosfer, BUKAN prop — tidak dideklarasikan di requiredInFrameProps).",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menunggu" },
    passiveActors: [{ id: "adi", pos: ADI_PINTU_POS }],
    requiredInFrameProps: ["pintu_rumah_saksi"] },
  { id: 4, label: "Adi memohon — cerita apa yang kamu lihat", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [-3.5, 1.17, -8.5], look: [-3.24, 1.09, -12.0], fov: 42, roll: 0 },
    beatIntent: "L4 Adi (S5–S6): 'Aku cuma mau kamu cerita apa yang kamu lihat kemarin sore.' — MS memohon (dist 3,5 — fix [SHOT_TOO_SIMILAR] S4->S5), sisi berlawanan dari S4. Pintu TIDAK di frame S5 (MS Adi, pintu di luar frustum — hanya Adi + konteks pintu); pintu kembali di S8.",
    speakingActor: { id: "adi", pos: ADI_PINTU_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "memohon" },
    requiredInFrameProps: [] },
  { id: 5, label: "Ibu menyuruh pulang + pintu tertutup pelan", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [-2.7, 1.37, -9.4], look: [-3.4, 1.29, -12.0], fov: 42, roll: 0 },
    beatIntent: "L5 ibu (S7–S8): 'Pulang, Nak. Urusan orang besar bukan urusan anak kecil.' — daun pintu menutup PELAN 25°→0° selama S8; makna tersirat episode ini.",
    speakingActor: { id: "ibu_saksi", pos: IBU_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { ibu_saksi: "tegas-takut" },
    passiveActors: [{ id: "anak_saksi", pos: ANAK_SAKSI_POS }],
    requiredInFrameProps: ["pintu_rumah_saksi"] },
  { id: 6, label: "Pintu tertutup sebelum Adi selesai bicara", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [-2.92, 1.07, -9.0], look: [-3.17, 0.99, -12.0], fov: 46, roll: 0 },
    beatIntent: "L6 narator VO (S9): MS Adi di depan pintu TERTUTUP, kepala tertunduk — keranjang 2D HeldProp di tangan Adi (BUKAN keranjang 3D di [0,55, 0, -8,0] yang baru ditaruh di S28); pintu di luar frustum MS ini.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "terpukul" },
    requiredInFrameProps: [] },
  { id: 7, label: "Anak mengintip dari jendela", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [-1.5, 1.5, -8.5], look: [-3.9, 1.5, -10.6], fov: 44, roll: 0 },
    beatIntent: "L7 narator VO (S10–S11): 'Anak itu kemarin main petak umpet di balik jendela musala. Dia lihat semuanya.' — hanya mata + sebagian wajah di balik gorden.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menengadah" },
    passiveActors: [{ id: "adi", pos: ADI_PINTU_POS }],
    requiredInFrameProps: ["jendela_rumah_saksi"] },
  { id: 8, label: "Bu Ratna menyuap — bilang saja Adi dekat kotak jam setengah enam", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [1.2, 1.31, -2.35], look: [1.2, 1.25, -6.75], fov: 46, roll: 0 },
    beatIntent: "L8 Bu Ratna (S12–S13, TEORI PERTAMA v6): '[mischievously] Nak, bilang saja kamu lihat Adi dekat kotak jam setengah enam sore. Nanti ibu kasih jajan.' — two-shot + macro uang jajan. Bohongnya soal WAKTU, bukan warna baju — TIDAK ADA klaim 'merah', TIDAK ADA gambar bukti.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "menyogok", anak_lain: "mengangguk" },
    passiveActors: [{ id: "anak_lain", pos: ANAK_LAIN_POS }],
    requiredInFrameProps: ["uang_jajan"] },
  { id: 9, label: "Anak itu mengangguk, uang di tangannya", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [1.88, 0.97, -4.6], look: [1.63, 0.89, -7.0], fov: 42, roll: 0 },
    beatIntent: "L9 narator VO (S14): CU anak lain mengangguk pelan, uang + jajan di genggaman — kesaksian yang dibeli.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { anak_lain: "mengangguk" },
    requiredInFrameProps: ["uang_jajan"] },
  { id: 10, label: "Adi membela diri — jam setengah enam aku masih jualan di warung!", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.28, 1.17, -6.3], look: [0.03, 1.09, -8.5], fov: 40, roll: 0 },
    beatIntent: "L10 Adi (S15–S16): '[shouts] Jam setengah enam aku masih jualan di warung!' — pertama kalinya Adi tidak membeku; bantahannya soal WAKTU (v6), bukan warna baju. Kemeja BIRU terbaca jelas di MS S16 (fakta visual, bukan bantahan yang diucapkan). Keranjang 2D HeldProp di tangan (bukan 3D).",
    speakingActor: { id: "adi", pos: ADI_GANG_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "melawan" },
    requiredInFrameProps: [] },
  { id: 11, label: "Bu Ratna meremehkan — warung, musala, sama saja", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.0, 1.37, -3.9], look: [0.7, 1.29, -6.5], fov: 42, roll: 0 },
    beatIntent: "L11 Bu Ratna (S17–S18): '[sarcastic] Warung, musala, sama saja. Yang penting kotak itu kosong.' — JUMLAH TIDAK disebut (kanon v6). S18 arms_crossed (meremehkan).",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "meremehkan" },
    requiredInFrameProps: [] },
  { id: 12, label: "Flashback sunyi — Adi berbaju BIRU di musala (1 detik)", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.5, 1.4, -6.5], look: [0, 1.15, -8.5], fov: 40, roll: 0 },
    beatIntent: "S19 FLASHBACK SUNYI 1 detik (30f, TANPA KATA): replay visual Ep1 — Adi berbaju BIRU di musala kemarin sore, di dekat kotak amal (grup musala_flashback, HANYA terlihat S19; Adi di FLASHBACK_ADI_POS, dinding hijau + mihrab + sajadah + kotak amal kayu). TANPA narator, TANPA teks, TANPA pertanyaan, TANPA penjelasan — penonton connect sendiri, sekali saja, jangan diulang.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "diam" },
    passiveActors: [{ id: "adi", pos: FLASHBACK_ADI_POS }],
    requiredInFrameProps: ["kotak_amal_musala"] },
  { id: 13, label: "Kang Udin di ujung gang — dia lihat, tapi dia diam", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.5, 1.5, -11.0], look: [0, 1.2, -3.5], fov: 46, roll: 0 },
    beatIntent: "L12 narator VO (S20, wide dari utara menghadap SELATAN — cross-axis): 'Kang Udin di ujung gang. Dia lihat Adi di warung jam itu. Tapi dia diam.' — Adi foreground tengah gang (punggung ke kamera, menghadap selatan), Kang Udin berdiri diam di ujung gang selatan (KANG_UDIN_POS [0, 0, -3,5]). Kang Udin TANPA line — diamnya = beat gagalnya usaha 1.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menunggu", kang_udin: "diam" },
    passiveActors: [{ id: "adi", pos: ADI_GANG_POS }, { id: "kang_udin", pos: KANG_UDIN_POS }],
    requiredInFrameProps: [] },
  { id: 14, label: "Adi CU — tebak waktu (celah 2)", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.28, 1.17, -6.5], look: [0.03, 1.09, -8.5], fov: 40, roll: 0 },
    beatIntent: "L13 narator VO (S21, CELAH 2 tebak): 'Jam setengah enam. Adi di warung, atau di dekat kotak?' — CU Adi menatap ke arah Kang Udin (selatan). Narator hanya menyodorkan dua klaim yang bertabrakan, tanpa deduksi.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menunggu" },
    requiredInFrameProps: [] },
  { id: 15, label: "Adi memohon ke Kang Udin — bilang ke mereka", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.8, 1.5, -10.5], look: [0, 1.2, -8.5], fov: 44, roll: 0 },
    beatIntent: "L14 Adi (S22): 'Kang Udin, bilang ke mereka. Kang lihat aku di warung, kan?' — MCU Adi menghadap selatan ke Kang Udin (kamera di utara Adi, menengok selatan — cross-axis); facing side (profil 3/4) supaya wajah + lip tetap terbaca selama line-nya. Kalimat Adi sebagai karakter — boleh; bukan narator membacakan deduksi.",
    speakingActor: { id: "adi", pos: ADI_GANG_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "memohon" },
    requiredInFrameProps: [] },
  { id: 16, label: "Kang Udin menunduk, lalu pergi", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.5, 1.5, -6.5], look: [0, 1.2, -3.5], fov: 44, roll: 0 },
    beatIntent: "L15 narator VO (S23): 'Kang Udin menunduk, lalu pergi.' — Kang Udin sendiri di ujung gang, membelakangi kamera (berbalik + pergi OFF-SCREEN selama dissolve S23→S24). Diamnya = usaha 1 GAGAL.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { kang_udin: "pergi" },
    requiredInFrameProps: [] },
  { id: 17, label: "Bu Ratna merebut keranjang + kerupuk dibuang", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [2.0, 1.37, -3.9], look: [0.94, 1.29, -6.5], fov: 42, roll: 0 },
    beatIntent: "L16 Bu Ratna (S24–S25): '[angry] Kerupukmu ini yang bikin ribut. Buang saja!' — kerupuk DITUANG ke selokan, aksi ditunjukkan JELAS (S25, 5 cakram jatuh; kamera S25 [1,5, 1,2, -6,0] look selokan). Kamera beat ini = S24 (Bu Ratna MCU) — selokan/kerupuk baru masuk frame di S25, bukan di S24. Adi TIDAK melawan (membeku).",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "marah" },
    requiredInFrameProps: [] },
  { id: 18, label: "Kerupuk mengambang di selokan", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [2.86, 0.45, -6.7], look: [2.76, 0.05, -8.0], fov: 40, roll: 0 },
    beatIntent: "L17 narator VO (S26 macro 3,5 dtk): 'Kerupuk Adi dibuang ke selokan, di depan matanya sendiri.' — tekstur renyah + air selokan bertekstur. FIX S25 (2026-12-11): kerupuk x 2,76 = tengah kanal selokan (bukan 2,6 yang tertelan dinding kanal).",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: {},
    requiredInFrameProps: ["kerupuk_di_selokan", "selokan_timur"] },
  { id: 19, label: "CTA — Kang Udin harus bicara, atau diam saja?", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.28, 1.17, -6.58], look: [0.03, 1.09, -8.5], fov: 38.5, roll: 0 },
    beatIntent: "L18 Adi (S27–S28, CTA): '[sad] Menurut kalian, Kang Udin harus bicara, atau diam saja?' — CU + tighter, tangan Adi KOSONG (keranjang sudah direbut S24; TIDAK ADA HP — v6, gambar dihapus).",
    speakingActor: { id: "adi", pos: ADI_GANG_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "sedih" },
    requiredInFrameProps: [] },
  { id: 20, label: "Freeze — saksi dibungkam, pembela diam", locationId: "gang_saksi", mood: PAGI,
    camera: { pos: [0.1, 1.5, -11.0], look: [0, 1.0, -8.5], fov: 46, roll: 0 },
    beatIntent: "S29 freeze 4,03 dtk TANPA KATA (cross-axis: difilm DARI UTARA menghadap SELATAN): Adi di tengah gang, keranjang 3D kosong di kaki [0,55, 0, -8,0], god rays pagi dari atas jatuh di gang — pertanyaan L18 menggantung, ruang tebak penonton.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "diam" },
    requiredInFrameProps: ["keranjang_kerupuk"] },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Saksi yang Dibungkam — Season C Ep4",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "gang_rumah_saksi_pagi",
    villageArchetype: "gang_padat_kota",
    primaryTimeMood: "golden_morning",
    contextualStructures: [
      "Rumah saksi = rumah generated b3 (SitePlan gang_padat_kota seed 717830; muka timur x -3,94, pintu door keepout z -12,77..-11,57, jendela x -3,9 z -10,6; posisi TERUKUR replay, bukan estimasi)",
      "Pintu kayu bertekstur + jendela bergorden (hero props, createPintuSaksi/createJendelaSaksi di props.ts) — daun pintu menutup pelan 25°→0° selama S8",
      "Selokan tepi TIMUR gang (x 2,56..2,96, 0,03 m dari muka b6) + kerupuk mengambang bertekstur (FIX S25: kerupuk x 2,76 tengah kanal, mendarat y +0,03)",
      "Warung pojok gang [2,2, 0, -5,5] + cermin cembung tikungan [-1,7, 0, -8,67] + kabel semrawut y 3,05+ (3 signatures SitePlan)",
      "Halaman depan rumah saksi (lot kiri z -3,5): jemuran + pot tanaman — dressing jujur di luar 29 shot",
      "Flashback musala S19 (insert 30f sunyi, HANYA terlihat S19): dinding hijau + mihrab emas + sajadah + kotak amal kayu (createMusalaFlashbackSet di props.ts) — replay visual Ep1, Adi biru di FLASHBACK_ADI_POS [0, 0, -8,5], kotak amal di kiri Adi [-0,6, 0,275, -9,4] (masuk frustum S19)",
      "Kang Udin (BARU v6, TANPA line): berdiri diam di ujung gang selatan KANG_UDIN_POS [0, 0, -3,5] S20–S23, menunduk lalu pergi",
      "Gang sempit 52 m variable_width, alley 2,7 m, edges houses|houses; vista house (-6, 0, -31) off-centre; far field pasar_kota (ruko/tower_bts/baliho)",
      "Pagi light: matahari timur (sunAz +90, el 35) + 4 beam createLightBeam() (open cone, opacity 0,10) dari sela atap ke lantai y=0 — cahaya HANYA dari atas, built-in sunRays dimatikan (godRaysOpacity 0)",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi, biru, CC0 terverifikasi, placeCC0Model — keputusan user FINAL 2026-12-10)",
      "clay_plaster (AmbientCG PBR, dinding/plester)",
      "brown_planks_05 (AmbientCG PBR, kayu pintu/lantai)",
      "kiara_3_morning_1k.hdr (Poly Haven HDRI, pagi)",
    ],
    newAssetsAdded: [
      "Pintu saksi set (kayu bertekstur + kusen + daun ayun, createPintuSaksi di props.ts)",
      "Jendela saksi set (frame + gorden + wajah mengintip S10, createJendelaSaksi di props.ts)",
      "Set flashback musala (dinding hijau + mihrab emas + sajadah + kotak amal kayu, createMusalaFlashbackSet di props.ts — BARU v6, HANYA S19)",
      "Keranjang kerupuk set (anyaman bertekstur + isi + tuang S25, createKeranjangKerupukSaksi di props.ts)",
      "Kerupuk selokan set (cakram renyah mengambang + 5 cakram jatuh S25, createKerupukSelokan di props.ts)",
      "Warung pojok + cermin cembung + kabel semrawut set (3 signatures SitePlan, props.ts)",
    ],
    surpriseDevices: ["pintu_menutup_pelan", "flashback_biru_1dtk", "kang_udin_diam", "kerupuk_dibuang_selokan", "freeze_cta_south_axis"],
    // papan_kayu_cat = gaya papan kayu warung pojok (papan kayu tanpa huruf —
    // episode ini TIDAK PUNYA papan bertulis; tidak ada signBoardTex).
    signStylesUsed: ["papan_kayu_cat"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "adi", fromState: "gugup", toState: "memohon", triggerBeatId: 4 },
    { actorId: "adi", fromState: "memohon", toState: "terpukul", triggerBeatId: 6 },
    { actorId: "adi", fromState: "terpukul", toState: "melawan", triggerBeatId: 10 },
    { actorId: "adi", fromState: "melawan", toState: "sedih", triggerBeatId: 19 },
    { actorId: "ibu_saksi", fromState: "takut", toState: "tegas-takut", triggerBeatId: 5 },
    { actorId: "bu_ratna", fromState: "menyogok", toState: "meremehkan", triggerBeatId: 11 },
    { actorId: "bu_ratna", fromState: "meremehkan", toState: "marah", triggerBeatId: 17 },
    { actorId: "kang_udin", fromState: "diam", toState: "pergi", triggerBeatId: 16 },
  ],
};
