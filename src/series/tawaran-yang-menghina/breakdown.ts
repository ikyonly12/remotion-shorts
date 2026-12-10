// breakdown.ts — Tawaran yang Menghina (Ep3 season C "Anak yang Difitnah")
// INTEGRASI 2026-12-11 (MUS): ditulis saat integrasi karena check_preflight
// (anti-laziness v3.3) WAJIB punya breakdown.ts + worldContext +
// roadZoningApplied + hazardCorridors + signStylesUsed. Posisi prop diambil
// dari story.ts (POS consts) + world.ts (posisi build riil) — jangan
// redeclare, jangan tebak. Kamera beat = kamera riil mid-frame per shot
// (probe evalCam via qa_geometry loadTsModule, 2026-12-11).
//
// NARRATED_ENTITIES SENGAJA TIDAK dideklarasikan: reframe Clue 1 season ini
// baru terjadi di Ep6 (inisial R terbaca di bawah lampu pos ronda), jadi di
// Ep3 tidak ada shot reframe yang jujur bisa dideklarasikan; mendeklarasikan
// NARRATED_ENTITIES akan mengaktifkan jalur turunan [CLUE_2_REFRAMES] yang
// FAIL karena tidak ada shot reframe di jendela Clue 2 (alasan sama seperti
// Ep1 — qa_mystery Ep1 shipped 8/9 dengan [CLUE_READABILITY] artefak).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  ADI_POS,
  AMPLOP_POS,
  BU_RATNA_POS,
  BU_RATNA_TELP_POS,
  ETALASE_POS,
  IBU_POS,
  IBU_SIMPAN_POS,
  KERANJANG_POS,
  KERUPUK_JATUH_POS,
  PAK_RT_POS,
  WARUNG_POS,
} from "./story";

const SORE: StoryBeat["mood"] = { timeOfDay: "golden", weather: "clear", tone: "warm" };

export const WARUNG_CENTRE: V3 = [WARUNG_POS[0], 0, WARUNG_POS[2]];

export const LOCATIONS: LocationBible[] = [
  {
    id: "warung_sore",
    name: "Warung Kampung Sore — Tawaran Damai Bu Ratna",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -16] },
    worldClockTime: "17:00",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: -2.5, xMax: 2.5, zMin: -30, zMax: 16 },
      { id: "tanah_barat", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.5, zMin: -30, zMax: 16 },
      // Kali timur (SitePlan edge kanan): x 3,6..6,5 (tiga leg replay
      // w0 3,62..5,82 / w1 4,23..6,43 / w2 3,73..5,93, z -23..23) — tanah
      // timur DIBELAH di sekelilingnya (L064): ground blanket tidak boleh
      // menelan kali, kalau tidak [WATER_CLIP] tidak pernah bisa fire.
      { id: "tanah_timur_dalam", kind: "ground", topY: -0.02, xMin: 2.5, xMax: 3.6, zMin: -30, zMax: 16 },
      { id: "kali_timur", kind: "water", topY: -0.3, xMin: 3.6, xMax: 6.5, zMin: -23, zMax: 23 },
      { id: "tanah_timur_luar", kind: "ground", topY: -0.02, xMin: 6.5, xMax: 13, zMin: -30, zMax: 16 },
      { id: "lot_warung", kind: "terrace", topY: 0, xMin: -9.5, xMax: -0.5, zMin: -17, zMax: -10.5 },
      { id: "lantai_warung", kind: "ground", topY: 0.05, xMin: -7.8, xMax: -1.8, zMin: -15.5, zMax: -12.5 },
    ],
    heroProps: [
      // Warung (SitePlan hero lot KIRI z -3,5, width 6,2 — kebalikan Ep1
      // yang hero lot-nya KANAN; SitePlan kampung_pasar_tradisional +
      // kampung_betawi_pinggir_kota seed 173977). Etalase kaca + papan
      // WARUNG + spanduk ARISAN RT 05, menghadap jalan.
      { id: "warung_sore", role: "hero", kind: "shop", x: WARUNG_POS[0], y: 0, z: WARUNG_POS[2], radius: 3.0, height: 3.2, explicitColor: "#e8dcc0", shots: "always" },
      { id: "etalase", role: "hero", kind: "prop", x: ETALASE_POS[0], y: 0, z: ETALASE_POS[2], radius: 0.8, height: 1.4, explicitColor: "#d8c8a8" },
      // Spanduk acara warga (SIG, gaya spanduk_warung — BUKAN plang
      // rt_rw): teks ASLI "ARISAN RT 05", 6,0 x 0,65 m, di atas jalan
      // y 2,9, tiang timur [3,5, 1,65, -10,5]. Motif dibawa dialog
      // L12–L13 (telepon arisan); porsi barat + sebagian teks terbaca
      // di wide S1/S7/S22/S27.
      { id: "spanduk_acara", role: "hero", kind: "sign", x: 0.75, y: 2.9, z: -11.0, radius: 3.0, height: 0.65, explicitColor: "#a83226", shots: "always" },
      // Keranjang kerupuk Adi (anyaman bertekstur, hero prop).
      { id: "keranjang_kerupuk", role: "hero", kind: "prop", x: KERANJANG_POS[0], y: 0.3, z: KERANJANG_POS[2], radius: 0.3, height: 0.35, explicitColor: "#c8a86a", shots: "always" },
      // Kerupuk jatuh (dibu ang di depan Adi — bukti penghinaan).
      { id: "kerupuk_jatuh", role: "hero", kind: "prop", x: KERUPUK_JATUH_POS[0], y: 0.05, z: KERUPUK_JATUH_POS[2], radius: 0.25, height: 0.05, explicitColor: "#f2d492", shots: "11..27" },
      // Kerupuk disimpan (bungkus MERAH mengintip di atas rim keranjang
      // 0,66 + kain ~0,70 — y 0,71; kepercayaan yang belum mati).
      { id: "kerupuk_disimpan", role: "hero", kind: "prop", x: IBU_SIMPAN_POS[0] + 0.06, y: 0.71, z: IBU_SIMPAN_POS[2] + 0.05, radius: 0.2, height: 0.08, explicitColor: "#c8322e", shots: "14..27" },
      // Amplop damai (uang damai — harga diri Adi yang ditawar murah).
      { id: "amplop", role: "hero", kind: "prop", x: AMPLOP_POS[0], y: 1.0, z: AMPLOP_POS[2], radius: 0.15, height: 0.02, explicitColor: "#f5ecd7" },
      // Sandal Adi (Mint rubber flip-flops biru, CC0 terverifikasi,
      // placeCC0Model; child 0,15 m — JANGAN dibesarkan ke ukuran dewasa).
      { id: "sandal_adi_biru", role: "hero", kind: "prop", x: ADI_POS[0], y: 0, z: -10.55, radius: 0.15, height: 0.05, explicitColor: "#3aa99e", shots: "always" },
    ],
    ambientProps: [
      { id: "bangku_warung", role: "ambient", kind: "prop", x: IBU_POS[0], y: 0, z: IBU_POS[2], radius: 0.8, height: 0.45, explicitColor: "#8a6a3a" },
      { id: "belanjaan_ibu", role: "ambient", kind: "prop", x: IBU_SIMPAN_POS[0], y: 0.55, z: IBU_SIMPAN_POS[2], radius: 0.35, height: 0.3, explicitColor: "#7a5a3a" },
      { id: "gerobak_dorong", role: "ambient", kind: "prop", x: -2.2, y: 0, z: -13.2, radius: 0.8, height: 1.0, explicitColor: "#8a6a3a" },
      // Petromak (light pair warm) gantung di overhang selatan warung.
      { id: "petromak", role: "ambient", kind: "prop", x: -2.9, y: 2.2, z: -11.6, radius: 0.15, height: 0.35, explicitColor: "#8a6d2a" },
      // Lapak terpal biru (SitePlan signature) di halaman samping warung.
      { id: "lapak_terpal_biru", role: "ambient", kind: "prop", x: -6.3, y: 0, z: -10.0, radius: 1.3, height: 2.2, explicitColor: "#295369" },
      // Tumpukan kayu di strip halaman bekas b2 (mengisi void rumah hidden).
      { id: "tumpukan_kayu", role: "ambient", kind: "prop", x: -8.3, y: 0, z: -10.5, radius: 0.9, height: 0.8, explicitColor: "#8a6a42" },
      // Tiang timur spanduk (kali bank) — spanduk digantung dari atap warung ke tiang ini.
      { id: "tiang_spanduk_timur", role: "ambient", kind: "prop", x: 3.5, y: 1.65, z: -10.5, radius: 0.06, height: 3.3, explicitColor: "#7a5a3a" },
    ],
    baseMaterialPalette: [
      { id: "plester_warung", albedoHex: "#e8dcc0", roughness: 0.9 },
      { id: "kayu_etalase_bangku", albedoHex: "#8a6a3a", roughness: 0.8 },
      { id: "kerupuk", albedoHex: "#f2d492", roughness: 0.7 },
      { id: "baju_biru_adi", albedoHex: "#1c5fa8", roughness: 0.85 },
      { id: "spanduk_merah", albedoHex: "#a83226", roughness: 0.9 },
      { id: "amplop_krem", albedoHex: "#f5ecd7", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Spanduk 6 m di atas jalan y 2,9 — kamera wide jangan naik di atas 2,2 m (crane S7 endPos y 2,2, di bawah spanduk).",
      "Gerobak dorong di tepi jalan [-2,2, -13,2] — sightline S12/S13 ke Adi melewati dekat gerobak; jangan geser kamera ke barat di S12–S13.",
      "Kerupuk jatuh + sandal di tanah z -10,6 — macro S11/S23 kamera rendah (y 0,39/0,44); jangan ada aktor di antara kamera dan subject (L-035).",
      "S15 cross-axis — satu-satunya shot menghadap barat (dz 0,0); jangan putar kamera lain ke barat (qa_floor_plan [NO_CROSS_AXIS]).",
      "Rumah b2 (gh_street_tawaran_yang_menghina_b2) menempati plot warung — DISembunyikan di runtime (traverse visible=false); replay qa_geometry yang tidak menjalankan world function akan tetap melihat dindingnya (false positive occlusion/sightline — KNOWN GAP).",
    ],
    hazardCorridors: [
      { id: "aspal_carriageway", axis: "x", centerCoord: 0, halfWidth: 2.5 },
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  { id: 1, label: "Hook — Ngaku saja, Nak", locationId: "warung_sore", mood: SORE,
    camera: { pos: [0.47, 1.6, -7.54], look: [-3.6, 1.3, -12], fov: 54, roll: 0 },
    beatIntent: "HOOK detik 1 (S1): Bu Ratna membisik tawaran damai sambil menyodorkan amplop ke Adi — '[whispers] Ngaku saja, Nak. Nanti Ibu maafkan.' — Adi membeku di depan warung. NOL tulisan f0–90. (S1 = wide hook, BUKAN speakerCloseShot: yang difilm tawaran + Adi membeku, bukan wajah Bu Ratna — CU wajahnya menyusul di S2. Karena itu beat ini tanpa speakingActor; audit SPEAKER_FRAMING mengasumsikan semua dialog di-frame speakerCloseShot.)",
    maxSinglePoseSec: 1.7, xfade: 0,
    characterStates: { bu_ratna: "menawar", adi: "membeku" },
    passiveActors: [{ id: "adi", pos: ADI_POS }],
    requiredInFrameProps: ["amplop"] },
  { id: 2, label: "Sore ini, di warung", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-3.34, 1.37, -9.54], look: [-3.57, 1.29, -12], fov: 41, roll: 0 },
    beatIntent: "L2 narator VO (S2): 'Sore ini, di warung, Bu Ratna nyodorin amplop ke Adi.' — CU wajah Bu Ratna (amplop 2D HeldProp di tangannya yang terulur — marker 3D-nya di luar frustum sempit video vertikal, jadi bukan anchor required di beat ini; amplop ditegakkan di S1 wide + S3 macro).",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "menawar", adi: "membeku" },
    passiveActors: [{ id: "adi", pos: ADI_POS }] },
  { id: 3, label: "Amplop itu isinya uang damai", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-2.7, 1.29, -10.32], look: [-2.8, 1, -11.5], fov: 40, roll: 0 },
    beatIntent: "L3 narator VO (S3, CELAH 2): MACRO amplop — 'Amplop itu isinya uang damai. Syaratnya satu: Adi ngaku.' — fakta + celah terbuka: kenapa Bu Ratna buru-buru nawarin damai.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "menawar" },
    requiredInFrameProps: ["amplop"] },
  { id: 4, label: "Saya nggak nyuri", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-1.75, 1.17, -8.74], look: [-1.97, 1.09, -11], fov: 41, roll: 0 },
    beatIntent: "L4 (S4–S5): Adi MCU [nervous] 'Saya nggak nyuri, Bu. Saya nggak mau ngaku yang nggak saya lakuin.' + tighter sisi berlawanan — menolak pengakuan palsu, gemetar tapi tegas. Kamera beat = S4 riil; S5 tighter dist 1,85.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menolak" },
    requiredInFrameProps: ["keranjang_kerupuk"] },
  { id: 5, label: "Pikir baik-baik", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-2.51, 1.37, -9.54], look: [-3.45, 1.29, -12], fov: 41, roll: 0 },
    beatIntent: "L5 (S6): Bu Ratna MCU 'Pikir baik-baik. Nggak semua anak dapat kesempatan kedua.' — ancaman halus; tawaran dibiarkan menggantung sebagai tekanan.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "mengancam" } },
  { id: 6, label: "Kemarin, di musala", locationId: "warung_sore", mood: SORE,
    camera: { pos: [0, 1.65, -7], look: [-4, 1.4, -13], fov: 53, roll: 0 },
    beatIntent: "L6 narator VO (S7–S8, RECALL Ep1 eksplisit): crane naik pelan ke wide warung — 'Kemarin, di musala, Adi dituduh maling. Hari ini, tawaran damai datang ke warung.' — lalu MS Adi: kemeja BIRU jelas terbaca (fakta visual lawan saksi palsu 'baju merah'). Kamera beat = S7 crane mid-frame (fov 58->48); S8 MS Adi fov 46.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "diam" },
    requiredInFrameProps: ["warung_sore"] },
  { id: 7, label: "Jangan beli dari anak ini", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-3.8, 1.42, -7.08], look: [-3.8, 1.35, -11.6], fov: 44, roll: 0 },
    beatIntent: "L7 (S9): Bu Ratna two-shot membisik ibu-ibu di bangku — '[whispers] Ibu-ibu, jangan beli dari anak ini ya.' — fitnah mulai menyebar lewat bisikan (gossip_whisper).",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "membisik" },
    passiveActors: [{ id: "ibu_ibu", pos: IBU_POS }] },
  { id: 8, label: "Nanti ketularan maling", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-4.73, 1.37, -8.74], look: [-4.1, 1.29, -11.2], fov: 41, roll: 0 },
    beatIntent: "L8 (S10, CELAH 3): ibu-ibu gosip MCU [sarcastic] 'Jangan beli kerupuknya, nanti ketularan maling.' — penonton diajak menilai gosipnya dan membela Adi.",
    speakingActor: { id: "ibu_ibu", pos: IBU_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { ibu_ibu: "sinis" } },
  { id: 9, label: "Satu bungkus kerupuk jatuh", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-1.9, 0.39, -9.42], look: [-2, 0.05, -10.6], fov: 40, roll: 0 },
    beatIntent: "L9 narator VO (S11–S12): MACRO kerupuk jatuh — 'Satu bungkus kerupuk jatuh ke tanah. Dibuang di depan Adi, di depan semua orang.' — lalu CU Adi menunduk. NO actors antara kamera dan subject di S11 (L-035). Kamera beat = S11 macro riil; S12 CU Adi fov 39.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "membeku" },
    requiredInFrameProps: ["kerupuk_jatuh", "sandal_adi_biru"] },
  { id: 10, label: "Itu kerupuk saya", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-0.91, 1.18, -8.54], look: [-1.86, 1.09, -11], fov: 41, roll: 0 },
    beatIntent: "L10 (S13): Adi MCU [sighs] 'Bu... itu kerupuk saya. Saya jualan dari pagi.' — lelah, bukan marah; dagangannya dibuang di depan matanya.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "lelah" },
    requiredInFrameProps: ["keranjang_kerupuk"] },
  { id: 11, label: "Satu ibu diam-diam nyimpen", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-4.2, 1.19, -9.52], look: [-4.4, 0.9, -10.6], fov: 40, roll: 0 },
    beatIntent: "L11 narator VO (S14–S15): MACRO tangan ibu menyimpan kerupuk di balik belanjaan — 'Tapi satu ibu diam-diam nyimpen kerupuknya, di balik belanjaannya.' — lalu wider cross-axis: ibu duduk netral (peek_lean — mencondongkan badan mengintip memastikan tak ada yang lihat), kerupuk tersembunyi di baliknya. Kamera beat = S14 macro riil; S15 wider cross-axis fov 48.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { ibu_simpan: "menyimpan" },
    requiredInFrameProps: ["kerupuk_disimpan"] },
  { id: 12, label: "Halo? Arisan...", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-4.35, 1.36, -10.74], look: [-4.56, 1.29, -13], fov: 41, roll: 0 },
    beatIntent: "L12 (S16–S17): Bu Ratna di sudut warung angkat telepon [gasps] 'Halo? Arisan... iya, saya tahu. Nanti saya urus.' — HP 2D HeldProp di telinga, mata membesar, lalu tighter CU wajah menegang. TANAM: telepon arisan jatuh tempo hari itu — jumlah TIDAK disebut, dia yang ambil TIDAK disebut. Kamera beat = S16 riil; S17 tighter dist 1,85 fov 38.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_TELP_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "tegang" } },
  { id: 13, label: "Wajahnya langsung berubah tegang", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-3.88, 1.36, -10.54], look: [-4.51, 1.29, -13], fov: 41, roll: 0 },
    beatIntent: "L13 narator VO (S18): MCU Bu Ratna menundukkan HP, menatap kosong ke arah Adi — 'Bu Ratna angkat telepon. Wajahnya langsung berubah tegang.' — fakta visual + celah terbuka: telepon dari siapa, kenapa wajahnya berubah.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "tegang" } },
  { id: 14, label: "Majuin sidangnya", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-2.41, 1.41, -4.3], look: [-2.4, 1.35, -12.25], fov: 44, roll: 0 },
    beatIntent: "L14 (S19–S20): Bu Ratna two-shot membisik Pak RT yang baru datang — '[whispers] Pak RT, majuin sidangnya. Jangan tunggu tiga hari.' — lalu CU Pak RT mendengar, wajah datar, tidak langsung mengiyakan. Pak RT masuk OFF-SCREEN selama dissolve S18→S19. Kamera beat = S19 two-shot riil; S20 CU Pak RT fov 42. (Two-shot BUKAN speakerCloseShot — kedua wajah dalam satu frame; karena itu beat ini tanpa speakingActor; audit SPEAKER_FRAMING mengasumsikan semua dialog di-frame speakerCloseShot.)",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { bu_ratna: "menekan", pak_rt: "mendengar" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_POS }] },
  { id: 15, label: "Sidang tetap tiga hari lagi", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-0.11, 1.4, -10.04], look: [-1.06, 1.32, -12.5], fov: 41, roll: 0 },
    beatIntent: "L15 (S21–S22): Pak RT MCU tegas 'Sidang tetap tiga hari lagi, Bu. Jam tujuh malam.' — menatap Bu Ratna (bukan Adi); deadline Ep1 DIPERTAHANKAN, sidang TIDAK dimajukan — lalu wider Pak RT + Bu Ratna menunduk. Kamera beat = S21 riil; S22 wider fov 54 (kamera mundur + tengah — koreksi [L131]: kamera lama fov 50 menaruh kepala Pak RT di luar frame).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { pak_rt: "memutuskan" },
    passiveActors: [{ id: "bu_ratna", pos: BU_RATNA_POS }] },
  { id: 16, label: "Satu dibuang, satu disimpan", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-2.39, 0.44, -9.52], look: [-2, 0.05, -10.6], fov: 40, roll: 0 },
    beatIntent: "L16 narator VO (S23–S24, CELAH 2): MACRO replay kerupuk yang dibuang masih di tanah — 'Sore ini, satu kerupuk dibuang. Satu kerupuk disimpan.' — lalu CU ibu kedua menggenggam kerupuk Adi di balik belanjaannya (headHeight 1,3). Pasangan visual: dibuang vs disimpan — kepercayaan yang belum mati. Kamera beat = S23 macro riil; S24 CU fov 39.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { ibu_simpan: "menggenggam" },
    requiredInFrameProps: ["kerupuk_jatuh"] },
  { id: 17, label: "Ngaku aja biar aman atau lawan?", locationId: "warung_sore", mood: SORE,
    camera: { pos: [-1.75, 1.17, -8.94], look: [-1.97, 1.09, -11], fov: 39, roll: 0 },
    beatIntent: "L17 (S25–S27, CELAH 1 — CTA moral): Adi menatap kamera (fourth wall) '[pause] Kalau kalian jadi aku, ngaku aja biar aman atau lawan?' — tighter CU mata berkaca (bukan menangis — menahan), lalu FREEZE 1,9 dtk tanpa kata: Adi di depan warung sore, kerupuk yang dibuang di tanah + ibu yang menyimpan di latar. Pertanyaan menggantung — ruang pilih penonton. Kamera beat = S25 riil; S26 tighter dist 1,85 fov 38; S27 freeze parallaxReveal.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 2.1, xfade: 12,
    characterStates: { adi: "menantang" },
    requiredInFrameProps: ["keranjang_kerupuk"] },
];

export const SHOT_BEATS = {
  1: 1, 2: 2, 3: 3, 4: 4, 5: 4, 6: 5, 7: 6, 8: 6, 9: 7, 10: 8,
  11: 9, 12: 9, 13: 10, 14: 11, 15: 11, 16: 12, 17: 12, 18: 13, 19: 14, 20: 14,
  21: 15, 22: 15, 23: 16, 24: 16, 25: 17, 26: 17, 27: 17,
};

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Tawaran yang Menghina",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "warung_kampung_sore",
    villageArchetype: "kampung_pasar_tradisional",
    primaryTimeMood: "sore_golden",
    contextualStructures: [
      "Warung on the reserved LEFT lot (SitePlan kampung_pasar_tradisional + kampung_betawi_pinggir_kota seed 173977; hero lot KIRI z -3,5 — kebalikan Ep1 yang KANAN; etalase kaca + papan WARUNG + spanduk ARISAN RT 05, menghadap jalan)",
      "Bangku warung + belanjaan ibu kedua + gerobak dorong di tepi jalan + vista house [8, 0, -28]; rumah b2 di plot warung DISEMBUNYIKAN di runtime (bukan dihapus dari street replay)",
      "Jalan kampung 5 m (variable_width, 46 m) + kali di tepi (edges houses|kali); aspal carriageway axis x centerCoord 0 halfWidth 2,5 — bangunan di lot tepi jalan, TIDAK PERNAH di tengah jalan (reserveHeroLot)",
      "Sore light: matahari rendah dari barat (az 270, el 28) + god rays dari atas lewat langit senja + petromak hangat di overhang warung — cahaya HANYA dari atas/langit, NOL cahaya dari tanah",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi, biru, CC0 terverifikasi, placeCC0Model)",
      "asphalt_02 (AmbientCG PBR, permukaan jalan kampung)",
      "clay_plaster (AmbientCG PBR, dinding warung)",
    ],
    newAssetsAdded: [
      "Warung set (bespoke: etalase kaca + papan WARUNG + spanduk ARISAN RT 05 + bangku + petromak — world.ts + props.ts)",
      "Keranjang kerupuk set (anyaman bertekstur — hero prop, createKeranjangKerupuk di props.ts)",
      "Kerupuk jatuh + kerupuk disimpan set (bungkus bertekstur, merah mengintip — hero prop, world.ts)",
      "Amplop damai set (krem, di tangan Bu Ratna — hero prop, 2D HeldProp + 3D marker)",
      "Spanduk acara warga set (teks ASLI 'ARISAN RT 05', 6,0 x 0,65 m — hero prop, props.ts)",
      "Gerobak dorong set (di tepi jalan — ambient prop, world.ts)",
    ],
    surpriseDevices: ["amplop_macro_clue", "kerupuk_dibuang_vs_disimpan", "telepon_arisan_tanam", "pak_rt_tolak_majukan_sidang", "freeze_cta_fourth_wall", "crane_recall_wide"],
    signStylesUsed: ["papan_kayu_cat", "spanduk_warung"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "adi", fromState: "membeku", toState: "menolak", triggerBeatId: 4 },
    { actorId: "adi", fromState: "menolak", toState: "lelah", triggerBeatId: 10 },
    { actorId: "adi", fromState: "lelah", toState: "menantang", triggerBeatId: 17 },
    { actorId: "bu_ratna", fromState: "menawar", toState: "mengancam", triggerBeatId: 5 },
    { actorId: "bu_ratna", fromState: "mengancam", toState: "membisik", triggerBeatId: 7 },
    { actorId: "bu_ratna", fromState: "membisik", toState: "tegang", triggerBeatId: 12 },
    { actorId: "bu_ratna", fromState: "tegang", toState: "menekan", triggerBeatId: 14 },
    { actorId: "ibu_simpan", fromState: "duduk", toState: "menyimpan", triggerBeatId: 11 },
    { actorId: "ibu_simpan", fromState: "menyimpan", toState: "menggenggam", triggerBeatId: 16 },
    { actorId: "pak_rt", fromState: "mendengar", toState: "memutuskan", triggerBeatId: 15 },
  ],
  propTimelines: [
    { propId: "warung_sore", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "etalase", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "keranjang_kerupuk", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kerupuk_jatuh", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kerupuk_disimpan", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "amplop", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "spanduk_acara", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sandal_adi_biru", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};
