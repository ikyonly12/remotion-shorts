// breakdown.ts — Adi Dituduh Maling (Ep1 season C "Anak yang Difitnah")
// INTEGRASI 2026-12-11 (MUS): ditulis saat integrasi karena check_preflight
// (anti-laziness v3.3) WAJIB punya breakdown.ts + worldContext +
// roadZoningApplied + hazardCorridors + signStylesUsed. Posisi prop diambil
// dari story.ts (POS consts) + world.ts (posisi build riil) — jangan
// redeclare, jangan tebak.
//
// NARRATED_ENTITIES SENGAJA TIDAK dideklarasikan: reframe Clue 1 season ini
// baru terjadi di Ep6 (R terbaca di bawah lampu pos ronda), jadi di Ep1
// tidak ada shot reframe yang jujur bisa dideklarasikan; mendeklarasikan
// NARRATED_ENTITIES akan mengaktifkan jalur turunan [CLUE_2_REFRAMES] yang
// FAIL karena tidak ada shot reframe di jendela Clue 2. Akibatnya qa_mystery
// tetap memakai kamus fallback pra-P2 dan FAIL 1x [CLUE_READABILITY]
// tasbih_tua (artefak kamus ep5 — prop itu tidak ada di episode ini),
// sama seperti penutup yang shipped dengan 8/9. P2 (breakdown + reframes)
// dijadwalkan saat Ep6 ditulis.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  ADI_POS,
  BU_RATNA_POS,
  JENDELA_POS,
  KANG_UDIN_POS,
  KERUPUK_POS,
  KOTAK_AMAL_POS,
  LAMPU_POS,
  MUSALA_POS,
  PAK_RT_POS,
  PENGAJIAN_POS,
  SERAMBI_POS,
  TASBIH_POS,
} from "./story";

const DAY: StoryBeat["mood"] = { timeOfDay: "morning", weather: "clear", tone: "warm" };

export const MUSALA_CENTRE: V3 = [MUSALA_POS[0], 0, MUSALA_POS[2]];
export const SERAMBI_CENTRE: V3 = [SERAMBI_POS[0], 0, SERAMBI_POS[2]];

export const LOCATIONS: LocationBible[] = [
  {
    id: "musala_siang",
    name: "Musala di Lot Kanan + Jalan Kampung — Siang Terang, Tuduhan Kotak Amal",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "09:00",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: 1.05, xMax: 5.35, zMin: 3, zMax: 49 },
      { id: "tanah_barat_kebun", kind: "ground", topY: -0.02, xMin: -13, xMax: 1.05, zMin: -23, zMax: 49 },
      { id: "tanah_timur", kind: "ground", topY: -0.02, xMin: 5.35, xMax: 13, zMin: -23, zMax: 49 },
      { id: "lot_musala", kind: "terrace", topY: 0, xMin: 1.5, xMax: 8.8, zMin: -20.5, zMax: -11.0 },
      { id: "lantai_aula", kind: "ground", topY: 0.05, xMin: 1.7, xMax: 8.7, zMin: -20.5, zMax: -14.0 },
      { id: "serambi", kind: "terrace", topY: 0.06, xMin: 1.0, xMax: 8.0, zMin: -14.0, zMax: -11.0 },
      { id: "halaman", kind: "ground", topY: -0.02, xMin: -2.15, xMax: 7.0, zMin: -11.0, zMax: -3.0 },
    ],
    heroProps: [
      // Musala (SitePlan hero lot KANAN x 5,2 — kebalikan 4/4 episode lama
      // yang hero lot-nya KIRI; SitePlan kampung_jawa_pekarangan seed
      // 130622). Atap pelana, dinding plester, serambi menghadap jalan.
      { id: "musala", role: "hero", kind: "house", x: MUSALA_POS[0], y: 0, z: MUSALA_POS[2], radius: 3.6, height: 6.5, explicitColor: "#e7dbcc" , shots: "always" },
      { id: "serambi", role: "hero", kind: "house", x: SERAMBI_POS[0], y: 0, z: SERAMBI_POS[2], radius: 1.8, height: 0.12, explicitColor: "#b0704a", support: { relation: "attached-to", targetId: "musala" } , shots: "always" },
      // Kotak amal (CLUE — bukti kunci season C): kayu TERBUKA dan KOSONG,
      // di atas meja kecil dekat mihrab. S3 + S14: foreground bawah frame.
      { id: "kotak_amal", role: "hero", kind: "prop", x: KOTAK_AMAL_POS[0], y: 0.9, z: KOTAK_AMAL_POS[2], radius: 0.3, height: 0.35, explicitColor: "#7a5a3a", support: { relation: "inside", targetId: "musala" } , shots: "always" },
      // Tasbih coklat (CLUE 1 season C): 33 butir kayu BERTEKSTUR + simpul
      // tali, jatuh di lantai di samping kerupuk. End bead PLAIN (huruf R
      // BELUM terbaca di Ep1 — pertama terbaca Ep6 di bawah lampu pos
      // ronda). Macro S23, dipungut S24, masuk saku S26.
      { id: "tasbih_coklat", role: "hero", kind: "prop", x: TASBIH_POS[0], y: TASBIH_POS[1], z: TASBIH_POS[2], radius: 0.12, height: 0.03, explicitColor: "#5d3a1e", support: { relation: "on-top-of", targetId: "serambi" } , shots: "always" },
      // Kerupuk berserakan (makna tersirat: harga diri Adi yang jatuh):
      // 12 kerupuk bertekstur di lantai, macro S7. Keranjang terbalik di
      // sampingnya — support on-top-of TIDAK dideklarasikan (keranjang
      // terbalik DI SAMPING kerupuk, bukan di bawahnya).
      { id: "kerupuk_berserakan", role: "hero", kind: "prop", x: KERUPUK_POS[0], y: KERUPUK_POS[1], z: KERUPUK_POS[2], radius: 0.45, height: 0.06, explicitColor: "#f2d492", support: { relation: "on-top-of", targetId: "serambi" } , shots: "always" },
      { id: "keranjang_kerupuk", role: "hero", kind: "prop", x: KERUPUK_POS[0] - 0.15, y: 0.2, z: KERUPUK_POS[2] - 0.1, radius: 0.28, height: 0.3, explicitColor: "#c8a86a", support: { relation: "on-top-of", targetId: "serambi" } , shots: "always" },
      // Tangga kayu + lampu gantung: Kang Udin diam di atas tangga (y 0,9)
      // memperbaiki lampu — saksi yang takut bersaksi. S20 wide timur,
      // S21 CU. Lampu TIDAK menyala (siang).
      { id: "tangga_kayu", role: "hero", kind: "prop", x: KANG_UDIN_POS[0], y: 0.9, z: KANG_UDIN_POS[2], radius: 0.4, height: 2.6, explicitColor: "#8a6a42", support: { relation: "inside", targetId: "musala" } , shots: "always" },
      { id: "lampu_musala", role: "hero", kind: "prop", x: LAMPU_POS[0], y: 2.6, z: LAMPU_POS[2], radius: 0.2, height: 0.4, explicitColor: "#ffd98a", support: { relation: "inside", targetId: "musala" } , shots: "always" },
      // Rak sandal di dekat pintu serambi (sisi barat bukaan).
      { id: "rak_sandal", role: "hero", kind: "prop", x: 2.15, y: 0.12, z: -13.7, radius: 0.4, height: 0.5, explicitColor: "#7a5a3a", support: { relation: "on-top-of", targetId: "serambi" } , shots: "always" },
      // Sandal Adi: Mint GLB biru, sepasang anak 0,15 m (CC0 terverifikasi).
      { id: "sandal_adi_biru", role: "hero", kind: "prop", x: 1.7, y: 0.12, z: -12.2, radius: 0.15, height: 0.05, explicitColor: "#1c5fa8" , shots: "always" },
      // Sajadah aula (grid, tengah aula).
      { id: "sajadah", role: "hero", kind: "prop", x: 5.2, y: 0.01, z: -16.95, radius: 1.9, height: 0.02, explicitColor: "#7a2e35", support: { relation: "inside", targetId: "musala" } , shots: "always" },
      // Rehal + mushaf dekat mihrab.
      { id: "rehal_mushaf", role: "hero", kind: "prop", x: 4.0, y: 0.1, z: -19.6, radius: 0.25, height: 0.4, explicitColor: "#6b4a2f", support: { relation: "inside", targetId: "musala" } , shots: "always" },
      // Papan pengumuman kayu di dekat gapura halaman.
      { id: "papan_pengumuman", role: "hero", kind: "prop", x: 5.6, y: 0, z: -4.2, radius: 0.5, height: 1.75, explicitColor: "#7a5a3a" , shots: "always" },
      // Jendela atas (clerestory): god rays masuk dari sini — cahaya HANYA
      // dari atas, tidak pernah dari tanah.
      { id: "jendela_atas", role: "hero", kind: "prop", x: JENDELA_POS[0], y: 2.2, z: JENDELA_POS[2], radius: 0.7, height: 0.4, explicitColor: "#8a6a42", support: { relation: "inside", targetId: "musala" } , shots: "always" },
      // Mihrab di dinding utara aula.
      { id: "mihrab", role: "hero", kind: "prop", x: 5.2, y: 1.1, z: -20.4, radius: 0.6, height: 2.0, explicitColor: "#e7dbcc", support: { relation: "inside", targetId: "musala" } , shots: "always" },
      // Menara musala (far-field vertikal, timur laut).
      { id: "menara_musala", role: "hero", kind: "house", x: 9.4, y: 0, z: -20.0, radius: 0.6, height: 9.0, explicitColor: "#e7dbcc" , shots: "always" },
      // Pohon ketapang di halaman (peneduh, barat jalan).
      { id: "ketapang", role: "hero", kind: "plant", x: -2.5, y: 0, z: -5.0, radius: 1.0, height: 4.0, explicitColor: "#3f7a3a" , shots: "always" },
      // Pagar bambu di tepi halaman.
      { id: "pagar_bambu", role: "hero", kind: "prop", x: 0.5, y: 0, z: -8.0, radius: 2.0, height: 1.2, explicitColor: "#a8c686" , shots: "always" },
    ],
    ambientProps: [
      { id: "bale_bambu_depan", role: "ambient", kind: "prop", x: 5.2, y: 0, z: -5.0, radius: 0.9, height: 0.5, explicitColor: "#c8a86a" },
      // 4 pot toga riil (world.ts sig_tanaman_toga_pagar: sigToga di (0,0,-3,6),
      // pot lokal x -4,0 / -3,1 / -2,2 / -1,3). Deklarasi per-pot (bukan satu
      // titik x 1,0 yang tidak ada potnya) — LIVED_IN_DENSITY butuh >= 6 total.
      { id: "pot_toga_1", role: "ambient", kind: "plant", x: -4.0, y: 0, z: -3.6, radius: 0.2, height: 0.5, explicitColor: "#3f7d33" },
      { id: "pot_toga_2", role: "ambient", kind: "plant", x: -3.1, y: 0, z: -3.6, radius: 0.2, height: 0.5, explicitColor: "#3f7d33" },
      { id: "pot_toga_3", role: "ambient", kind: "plant", x: -2.2, y: 0, z: -3.6, radius: 0.2, height: 0.5, explicitColor: "#3f7d33" },
      { id: "pot_toga_4", role: "ambient", kind: "plant", x: -1.3, y: 0, z: -3.6, radius: 0.2, height: 0.5, explicitColor: "#3f7d33" },
      // Obor di gapura (world.ts: obor lokal (0,95, 0,9, 0,1) dari gapura
      // (3,2, 0, -3,4) -> dunia [4,15, 0,9, -3,3]).
      { id: "obor_gapura", role: "ambient", kind: "prop", x: 4.15, y: 0.9, z: -3.3, radius: 0.15, height: 1.2, explicitColor: "#7a4a28" },
    ],
    baseMaterialPalette: [
      { id: "plester_musala", albedoHex: "#e7dbcc", roughness: 0.9 },
      { id: "kayu_kotak", albedoHex: "#7a5a3a", roughness: 0.8 },
      { id: "kerupuk", albedoHex: "#f2d492", roughness: 0.7 },
      { id: "baju_biru_adi", albedoHex: "#1c5fa8", roughness: 0.85 },
      { id: "sajadah_merah", albedoHex: "#7a2e35", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Tangga kayu S20–S21: Kang Udin y 0,9 di atas tangga — kamera S20 dari barat aula menghadap timur, sightline melewati atas kotak lemari (~1,0 m) dan sajadah; jangan turunkan kamera di bawah 1,4 m di S20.",
      "Lampu gantung y 2,6 di atas tangga — jangan taruh kamera di bawahnya saat S21 CU.",
      "Kotak amal y 0,9 di meja dekat mihrab — S3/S14 foreground, jangan tutupi dengan Bu Ratna.",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 3.2, halfWidth: 2.15 },
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  { id: 1, label: "Hook — MALING! Tangkap anak itu!", locationId: "musala_siang", mood: DAY,
    camera: { pos: [1.5, 1.6, -8.5], look: [3.6, 1.3, -13.5], fov: 54, roll: 0 },
    beatIntent: "HOOK detik 1 (S1): Bu Ratna menunjuk Adi — '[shouts] MALING! Tangkap anak itu!' — Adi membeku, kerupuk mulai jatuh, pengajian menoleh. NOL tulisan f0–90.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 0,
    characterStates: { bu_ratna: "menuduh", adi: "membeku" },
    passiveActors: [{ id: "adi", pos: ADI_POS }, { id: "pengajian_1", pos: PENGAJIAN_POS }],
    requiredInFrameProps: ["kerupuk_berserakan"] },
  { id: 2, label: "Kotak amal kosong", locationId: "musala_siang", mood: DAY,
    camera: { pos: [3.0, 1.5, -10.8], look: [4.2, 1.2, -14.5], fov: 48, roll: 0 },
    beatIntent: "L2 (S2–S3): Bu Ratna MCU + kotak amal TERBUKA dan KOSONG di foreground — 'Saya baru hitung tadi, terus saya tinggal wudhu sebentar!' Tanam: kotak tidak terkunci.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "menuduh" },
    requiredInFrameProps: ["kotak_amal"] },
  { id: 3, label: "Semua mata ke Adi", locationId: "musala_siang", mood: DAY,
    camera: { pos: [5.2, 1.6, -9.0], look: [2.8, 1.3, -12.5], fov: 52, roll: 0 },
    beatIntent: "L3 narator VO (S4–S5): kerumunan pengajian wide dari sisi timur + CU Adi membeku — 'Semua mata ke satu anak — Adi.' God rays dari jendela atas.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "membeku" },
    passiveActors: [{ id: "pengajian_1", pos: PENGAJIAN_POS }] },
  { id: 4, label: "Saya cuma jualan kerupuk", locationId: "musala_siang", mood: DAY,
    camera: { pos: [2.2, 1.5, -9.1], look: [2.2, 1.1, -12.5], fov: 42, roll: 0 },
    beatIntent: "L4 (S6–S7): Adi MCU [nervous] 'Saya cuma jualan kerupuk, Bu. Saya nggak nyuri.' + MACRO kerupuk berserakan — makna tersirat: harga diri Adi jatuh bersama kerupuknya. Kamera beat: look y 1,10 (bukan 1,25) supaya kerupuk lantai (ndc y 0,83) DAN kepala Adi sama-sama di frustum — S6 riil membidik Adi, S7 macro membidik kerupuk.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "gemetar" },
    requiredInFrameProps: ["kerupuk_berserakan", "keranjang_kerupuk"] },
  { id: 5, label: "Siapa lagi kalau bukan kamu?", locationId: "musala_siang", mood: DAY,
    camera: { pos: [3.6, 1.6, -10.9], look: [3.6, 1.35, -13.5], fov: 42, roll: 0 },
    beatIntent: "L5 (S8–S9): Bu Ratna MCU lalu CU tighter sisi berlawanan — teori pertama diucapkan eksplisit ('Siapa lagi kalau bukan kamu?') — yang akan dibatalkan Ep10.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "menuduh" } },
  { id: 6, label: "Adi, dua belas tahun, anak yatim", locationId: "musala_siang", mood: DAY,
    camera: { pos: [2.2, 1.5, -10.1], look: [2.2, 1.15, -12.5], fov: 42, roll: 0 },
    beatIntent: "L6 narator VO (S10–S11): CU Adi — kemeja BIRU jelas terbaca (fakta visual lawan saksi palsu 'baju merah') + MS Adi + keranjang kerupuk anyaman bertekstur.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "diam" },
    requiredInFrameProps: ["keranjang_kerupuk"] },
  { id: 7, label: "Pak RT: Tenang semua", locationId: "musala_siang", mood: DAY,
    camera: { pos: [3.9, 1.6, -9.0], look: [3.0, 1.35, -11.5], fov: 42, roll: 0 },
    beatIntent: "L7 (S12): Pak RT masuk MCU [exhales] 'Tenang semua. Ini musala, bukan pasar.' — berdiri di antara Bu Ratna dan Adi. Pindah OFF-SCREEN selama dissolve S11→S12.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { pak_rt: "menenangkan" } },
  { id: 8, label: "Saya bendahara pengajian", locationId: "musala_siang", mood: DAY,
    camera: { pos: [3.0, 1.5, -10.8], look: [4.2, 1.2, -14.5], fov: 48, roll: 0 },
    beatIntent: "L8 (S13–S14): Bu Ratna MCU — 'Pak RT, saya bendahara pengajian. Saya yang pegang kotak ini tiap hari!' — menunjuk kotak (bukan Adi); dia pemilik kotak.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "menuntut" },
    requiredInFrameProps: ["kotak_amal"] },
  { id: 9, label: "Sidang tiga hari lagi", locationId: "musala_siang", mood: DAY,
    camera: { pos: [3.0, 1.6, -8.0], look: [2.6, 1.3, -12.0], fov: 48, roll: 0 },
    beatIntent: "L9 (S15–S16, CELAH 3): Pak RT MCU sidang (arms_crossed, tegas) 'Sidang tiga hari lagi, jam tujuh malam.' + two-shot 'Adi, bawa bukti.' — perintah + deadline dalam satu frame. Kamera beat ini = two-shot (lebih lebar, fov 48), BUKAN MCU beat 15.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { pak_rt: "memutuskan", adi: "mengangguk" },
    passiveActors: [{ id: "adi", pos: ADI_POS }] },
  { id: 10, label: "Bukti? Anak ini buktinya cuma kerupuk!", locationId: "musala_siang", mood: DAY,
    camera: { pos: [3.6, 1.6, -11.2], look: [3.6, 1.35, -13.5], fov: 42, roll: 0 },
    beatIntent: "L10 (S17): Bu Ratna scoffs CU [sarcastic] 'Bukti? Anak ini buktinya cuma kerupuk!' — berkacak pinggang (akimbo). Ironi: bukti sebenarnya (tasbih) belum terlihat.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "sinis" } },
  { id: 11, label: "Semua yang lihat, datang", locationId: "musala_siang", mood: DAY,
    camera: { pos: [3.0, 1.6, -8.9], look: [3.0, 1.35, -11.5], fov: 42, roll: 0 },
    beatIntent: "L11 (S18–S19): Pak RT MCU lalu wider + pengajian — 'Semua yang lihat, datang. Yang tidak lihat, jangan tambah-tambah cerita.' Kerumunan mulai tenang.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { pak_rt: "teduh" },
    passiveActors: [{ id: "pengajian_1", pos: PENGAJIAN_POS }] },
  { id: 12, label: "Kang Udin di tangga, diam", locationId: "musala_siang", mood: DAY,
    camera: { pos: [2.2, 1.6, -16.0], look: [5.8, 1.8, -16.0], fov: 50, roll: 0 },
    beatIntent: "L12 narator VO (S20–S21): kamera barat aula menghadap TIMUR murni (cross-axis) ke tangga — Kang Udin (lean_work) memperbaiki lampu, tidak bicara. Tanam: dia takut bersaksi.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { kang_udin: "diam_kerja" } },
  { id: 13, label: "Ini... tasbih siapa?", locationId: "musala_siang", mood: DAY,
    camera: { pos: [2.48, 1.45, -10.3], look: [2.2, 0.95, -12.5], fov: 40, roll: 0 },
    beatIntent: "L13 (S22): Adi jongkok (crouch) [whispers] 'Ini... tasbih siapa?' — menunjuk tasbih coklat di lantai. Clue 1 season C pertama kali terlihat. Kamera = S22 riil (speakerCloseShot headHeight 0,95 — Adi jongkok, kepala ~0,95 m).",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 0.95 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "penasaran" },
    requiredInFrameProps: ["tasbih_coklat"] },
  { id: 14, label: "Tasbih coklat, jatuh di lantai", locationId: "musala_siang", mood: DAY,
    camera: { pos: [2.7, 0.4, -11.4], look: [TASBIH_POS[0], TASBIH_POS[1], TASBIH_POS[2]], fov: 40, roll: 0 },
    beatIntent: "L14 narator VO (S23–S24): MACRO tasbih coklat — butiran kayu BERTEKSTUR + simpul tali — lalu CU tangan Adi memungutnya pelan-pelan. NO actors antara kamera dan subject di S23 (L-035).",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "memungut" },
    requiredInFrameProps: ["tasbih_coklat"] },
  { id: 15, label: "Yang dia pegang sekarang cuma tasbih", locationId: "musala_siang", mood: DAY,
    camera: { pos: [2.2, 1.5, -10.1], look: [2.2, 1.15, -12.5], fov: 42, roll: 0 },
    beatIntent: "L15 narator VO (S25–S26, CELAH 1): Adi CU tasbih di genggaman dua tangan, lalu tasbih masuk saku kemeja BIRU. Makna tersirat: bukti dibawa pulang tanpa sadar.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menyimpan" },
    requiredInFrameProps: ["tasbih_coklat"] },
  { id: 16, label: "Kalau kalian jadi aku, kalian ngapain?", locationId: "musala_siang", mood: DAY,
    camera: { pos: [2.2, 1.5, -10.65], look: [2.2, 1.15, -12.5], fov: 42, roll: 0 },
    beatIntent: "L16 (S27–S28, CELAH 2): Adi menatap kamera (fourth wall) 'Kalau kalian jadi aku, kalian ngapain?' lalu tighter 'Aku nggak nyuri.' — mata berkaca, menahan. 1 pertanyaan CTA. Kamera beat ini = S28 riil (dist 1,85 — tighter dari S27), BUKAN S27.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menantang" } },
  { id: 17, label: "Freeze + wide musala (tanpa kata)", locationId: "musala_siang", mood: DAY,
    camera: { pos: [0.5, 1.6, -6.5], look: [4.0, 1.5, -14.0], fov: 54, roll: 0 },
    beatIntent: "S29–S30 TANPA KATA: freeze Adi di tengah lantai (kerupuk berserakan, god rays) + crane naik pelan ke wide musala — tempat kejadian perkara, tenang setelah tuduhan. Pertanyaan L16 menggantung.",
    maxSinglePoseSec: 2.7, xfade: 12,
    characterStates: { adi: "beku_akhir" } },
];

export const SHOT_BEATS = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 4, 8: 5, 9: 5, 10: 6,
  11: 6, 12: 7, 13: 8, 14: 8, 15: 9, 16: 9, 17: 10, 18: 11, 19: 11, 20: 12,
  21: 12, 22: 13, 23: 14, 24: 14, 25: 15, 26: 15, 27: 16, 28: 16, 29: 17, 30: 17,
};

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Adi Dituduh Maling",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "musala_kampung_si",
    villageArchetype: "kampung_jawa_pekarangan",
    primaryTimeMood: "siang_terang",
    contextualStructures: [
      "Musala on the reserved RIGHT lot (SitePlan kampung_jawa_pekarangan seed 130622; atap pelana, dinding plester; serambi menghadap jalan; loteng TIDAK dipakai episode ini)",
      "Serambi + aula musala dengan sajadah grid, mihrab utara, rehal + mushaf, rak sandal di dekat pintu",
      "Tangga kayu + lampu gantung di aula timur — Kang Udin memperbaiki lampu (saksi diam)",
      "Jalan kampung 4,3 m (variable_width) + gapura RT + bale bambu + tanaman toga pagar + pohon ketapang di halaman",
      "Siang light: matahari tinggi dari atas + god rays lewat jendela atas (clerestory) — cahaya HANYA dari atas",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi, biru, CC0 terverifikasi, placeCC0Model)",
      "asphalt_02 (AmbientCG PBR, permukaan jalan kampung)",
      "clay_plaster (AmbientCG PBR, dinding musala)",
    ],
    newAssetsAdded: [
      "Keranjang kerupuk set (anyaman bertekstur, terbalik — hero prop, createKeranjangKerupuk di props.ts)",
      "Kerupuk berserakan set (12 kerupuk bertekstur — hero prop, createKerupukScatter di props.ts)",
      "Tasbih coklat set (33 butir kayu bertekstur + simpul tali, end bead PLAIN — hero prop, createTasbihCoklat di props.ts)",
      "Kotak amal set (kayu TERBUKA dan KOSONG — hero prop, defineHeroProp kotak_amal)",
      "Tangga kayu + lampu gantung set (hero prop, Kang Udin di atas tangga)",
      "Musala set (bespoke pavilion + serambi + mihrab + menara + jendela clerestory — world.ts)",
    ],
    surpriseDevices: ["kerupuk_macro_clue", "tasbih_macro_clue", "kang_udin_silent_witness", "freeze_cta_fourth_wall", "crane_closing_wide"],
    signStylesUsed: ["papan_kayu_cat"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "adi", fromState: "membeku", toState: "gemetar", triggerBeatId: 4 },
    { actorId: "adi", fromState: "gemetar", toState: "diam", triggerBeatId: 6 },
    { actorId: "adi", fromState: "diam", toState: "mengangguk", triggerBeatId: 9 },
    { actorId: "adi", fromState: "mengangguk", toState: "penasaran", triggerBeatId: 13 },
    { actorId: "adi", fromState: "penasaran", toState: "memungut", triggerBeatId: 14 },
    { actorId: "adi", fromState: "memungut", toState: "menyimpan", triggerBeatId: 15 },
    { actorId: "adi", fromState: "menyimpan", toState: "menantang", triggerBeatId: 16 },
    { actorId: "adi", fromState: "menantang", toState: "beku_akhir", triggerBeatId: 17 },
    { actorId: "bu_ratna", fromState: "menuduh", toState: "menuntut", triggerBeatId: 8 },
    { actorId: "bu_ratna", fromState: "menuntut", toState: "sinis", triggerBeatId: 10 },
    { actorId: "pak_rt", fromState: "menenangkan", toState: "memutuskan", triggerBeatId: 9 },
    { actorId: "pak_rt", fromState: "memutuskan", toState: "teduh", triggerBeatId: 11 },
  ],
  propTimelines: [
    { propId: "musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kotak_amal", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tasbih_coklat", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kerupuk_berserakan", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "keranjang_kerupuk", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tangga_kayu", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "lampu_musala", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
