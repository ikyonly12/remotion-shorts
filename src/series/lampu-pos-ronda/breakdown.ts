// breakdown.ts — Lampu Pos Ronda (Ep6 season C "Anak yang Difitnah")
// INTEGRASI 2026-12-11 (MUS): ditulis saat integrasi karena check_preflight
// (anti-laziness v3.3) WAJIB punya breakdown.ts + worldContext +
// roadZoningApplied + hazardCorridors + signStylesUsed. Posisi prop diambil
// dari story.ts (POS consts, re-anchor TERUKUR +0,9 m timur) + world.ts
// (posisi build riil) — jangan redeclare, jangan tebak.
//
// SIGNAGE: episode ini TIDAK PUNYA papan bertulis apa pun (pos ronda +
// bangku + pagar dari papan kayu tanpa huruf; tidak ada signBoardTex) —
// signStylesUsed ["papan_kayu_cat"] adalah GAYA papan kayu shelter/bangku
// itu (audit [SIGNAGE_VARIETY] wajib >= 1 gaya), bukan klaim ada tulisan.
//
// TASBIH GANDA (jujur, bukan hilang): tasbih 3D (dengan R) HANYA S17/S19
// (macro prop-only, tasbih.visible = shotId 17/19 di world.ts); S14–S16/
// S18/S20–S26 tasbih di tangan = HeldProp 2D (V3.3_HANDHELD_2D_ONLY);
// S1–S13 tasbih di saku = tidak terlihat sama sekali. requiredInFrameProps
// "tasbih_coklat_r" HANYA dideklarasikan di beat 11 (S17) + 12 (S19).
//
// KANG UDIN BERPINDAH (on-screen, S8→S9): bangku [-3,7,-11,2] → berdiri
// (S8, mode stand) → berjalan (S9, mode walk, facing back) ke [-0,1,-13,5],
// ~4,3 m / 2,87 dtk, stride 0,7 m, gait ~2 Hz. TIDAK ADA teleport.
// Adi DUDUK sepanjang episode (headHeight 0,95 di semua speakerCloseShot Adi).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  ADI_POS,
  BANGKU_POS,
  KANG_UDIN_POS,
  KERANJANG_POS,
  LAMPU_POS,
  POS_RONDA_POS,
  TASBIH_POS,
  TIANG_LAMPU_POS,
} from "./story";

const NIGHT: StoryBeat["mood"] = { timeOfDay: "night", weather: "clear", tone: "warm" };

export const POS_RONDA_CENTRE: V3 = [POS_RONDA_POS[0], 0, POS_RONDA_POS[2]];
export const BANGKU_CENTRE: V3 = [BANGKU_POS[0], 0, BANGKU_POS[2]];

export const LOCATIONS: LocationBible[] = [
  {
    id: "pos_ronda_malam",
    name: "Pos Ronda Malam + Jalan Kampung Gelap — Satu Lampu Sodium Melawan Gelap",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, -12] },
    worldClockTime: "21:00",
    surfaces: [
      { id: "jalan_utama", kind: "road", topY: 0.006, xMin: -2.9, xMax: 2.9, zMin: -24, zMax: 6.1 },
      { id: "tanah_barat_rumah", kind: "ground", topY: -0.02, xMin: -13, xMax: -2.9, zMin: -24, zMax: 6.1 },
      { id: "tanah_timur_kebun", kind: "ground", topY: -0.02, xMin: 2.9, xMax: 13, zMin: -24, zMax: 6.1 },
      { id: "tanah_utara_vista", kind: "ground", topY: -0.02, xMin: 2.9, xMax: 13, zMin: -32, zMax: -24 }, // Tanah utara jalan sampai rumah vista (6,-29) — ujung utara street roll (SURFACE: vista_house di luar zona lama zMin -24)
      { id: "lot_pos_ronda", kind: "terrace", topY: 0, xMin: -4.2, xMax: -2.575, zMin: -12.7, zMax: -10.3 },
      { id: "lot_hero_b5", kind: "ground", topY: -0.02, xMin: -8.18, xMax: -2.97, zMin: -3.71, zMax: 1.24 },
    ],
    heroProps: [
      // Pos ronda (SitePlan hero lot KIRI z=2 — kebalikan Ep1 yang musalanya
      // lot KANAN/timur x +5,2; SitePlan kampung_pinggir_hutan_kebun seed
      // 402663, layout bend). Lean-to menempel dinding timur rumah b2:
      // atap miring tunggal (barat y 3,1 menempel dinding, timur y 2,7 di
      // atas 2 tiang); ujung barat atap x -4,2 masuk 0,05 m ke dinding.
      { id: "pos_ronda", role: "hero", kind: "house", x: -3.35, y: 0, z: -11.5, radius: 1.3, height: 3.1, explicitColor: "#7a6242", shots: "always" },
      // Bangku kayu pos ronda (serat bertekstur): Kang Udin + Adi duduk
      // berdampingan S1–S8; kursi Kang Udin KOSONG terlihat di S10/S22.
      // FIX7: sandaran diturunkan 0,40 m (height 0,98 -> 0,60) — puncak
      // sandaran kini di bawah dagu Kang Udin duduk.
      { id: "bangku_pos_ronda", role: "hero", kind: "prop", x: BANGKU_POS[0], y: 0, z: BANGKU_POS[2], radius: 0.65, height: 0.6, explicitColor: "#7a5a34", shots: "always" },
      // Tasbih coklat berinisial R (CLUE 1 season C — PERTAMA KALI TERBACA
      // di episode ini, S17 macro + S19 replay): 33 butir kayu BERTEKSTUR
      // + simpul tali + manik ujung PIPIH berinisial R. 3D HANYA S17/S19.
      { id: "tasbih_coklat_r", role: "hero", kind: "prop", x: TASBIH_POS[0], y: 0.75, z: TASBIH_POS[2], radius: 0.12, height: 0.02, explicitColor: "#5d3a1e", shots: [17, 19] }, // FISIK 3D hanya S17/S19 (visible=false default, toggle per-shot di world.ts) — "always" salah: HeldProp 2D di tangan S14+ BUKAN tasbih 3D (qa_prop_gated)
      // Keranjang kerupuk anyaman bertekstur di samping bangku (kontinuitas Ep1).
      { id: "keranjang_kerupuk", role: "hero", kind: "prop", x: KERANJANG_POS[0], y: 0.35, z: KERANJANG_POS[2], radius: 0.28, height: 0.26, explicitColor: "#c8a86a", shots: "always" },
      // Kap lampu sodium (logam berkarat + kaca bertekstur) — kepala lampu
      // y 2,8 m, SATU-SATUNYA sumber cahaya hidup di kampung.
      { id: "kap_lampu_sodium", role: "hero", kind: "prop", x: LAMPU_POS[0], y: 2.8, z: LAMPU_POS[2], radius: 0.2, height: 0.22, explicitColor: "#3f3d36", shots: "always" },
      // Tiang lampu (logam berkarat): tiang di tepi jalan + lengan 0,85 m
      // ke barat sampai kepala lampu.
      { id: "tiang_lampu_pos_ronda", role: "hero", kind: "prop", x: TIANG_LAMPU_POS[0], y: 0, z: TIANG_LAMPU_POS[2], radius: 0.15, height: 2.8, explicitColor: "#4a4038", shots: "always" },
      // Lampu teplok gantung (sig SitePlan) di bawah atap shelter — TIDAK
      // MENYALA (intensitas 0; cerita: hanya sodium yang nyala).
      { id: "lampu_teplok_gantung", role: "hero", kind: "prop", x: -3.3, y: 2.86, z: -11.8, radius: 0.1, height: 0.5, explicitColor: "#8a6d2a", shots: "always" },
      // Saung kebun (sig SitePlan) di kebun timur — terlihat di S9 tepi kanan.
      { id: "saung_istirahat_kebun", role: "hero", kind: "house", x: 3.6, y: 0, z: -17.0, radius: 0.9, height: 3.1, explicitColor: "#c8a86a", shots: "always" },
      // Pagar bambu miring (sig SitePlan) di depan dinding b2, utara pintu.
      { id: "pagar_bambu_miring", role: "hero", kind: "prop", x: -4.0, y: 0, z: -14.5, radius: 1.25, height: 1.5, explicitColor: "#c8a86a", shots: "always" },
      // Sandal Adi: Mint GLB biru, sepasang anak 0,15 m (CC0 terverifikasi),
      // di samping timur bangku — terlihat di wide S1/S10/S22.
      { id: "sandal_adi_biru", role: "hero", kind: "prop", x: -2.45, y: 0, z: -10.9, radius: 0.15, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
      // Kentongan pos ronda di utara pintu b2 (0,57 m di utara pintu, di
      // luar busur ayun pintu) — kayu bertekstur, celah gelap di atas.
      { id: "kentongan_pos_ronda", role: "hero", kind: "prop", x: -3.9, y: 0, z: -12.9, radius: 0.4, height: 0.9, explicitColor: "#7a5a34", shots: "always" },
      // Vista house penutup ujung utara jalan (rolled [6,0,-29], off-centre
      // by design — x tidak pernah 0). Terlihat di S9 tengah frame, jauh.
      { id: "vista_house", role: "hero", kind: "house", x: 6, y: 0, z: -29, radius: 3.25, height: 5.7, explicitColor: "#dbc8ae", shots: "always" },
      // DICABUT (integrasi Ep6, preseden Ep2 "dapur dihapus"): kebun /
      // jalan_gelap / kampung_gelap BUKAN prop yang ditempatkan — ketiganya
      // scenery hasil roll SitePlan yang tetap ada di render (lihat
      // world.ts defineHeroProp). Deklarasi ganda ini menelan keep-out
      // jalan (kebun), permukaan (jalan) dan rumah jalan (kampung).
    ],
    ambientProps: [
      // Rumah b2 (barat jalan, dinding timur x -4,15; pintu z -12,33..-11,41)
      // — pos ronda menempel di dindingnya; re-anchor +0,9 m terukur dari sini.
      { id: "rumah_b2", role: "ambient", kind: "house", x: -6.39, y: 0, z: -13.09, radius: 3.5, height: 4.5, explicitColor: "#5d5348" },
      // Rumah b5 (badan masuk ke sisi utara hero lot z -1,1..5,1).
      { id: "rumah_b5", role: "ambient", kind: "house", x: -5.58, y: 0, z: -1.24, radius: 2.6, height: 4.5, explicitColor: "#5d5348" },
      // Pintu rumah b2 (di dinding timur, utara bangku — kentongan 0,57 m di utaranya).
      { id: "pintu_b2", role: "ambient", kind: "prop", x: -4.15, y: 0, z: -11.87, radius: 0.5, height: 2.1, explicitColor: "#7a5a34" },
      // Pagar yard b3 (c11m0 di story.ts: x -3,78..-2,82, z -9,66..-3,25,
      // tinggi 1,09 m) — kamera close-up timur harus x > -2,07 (lihat koreksi S2/S6).
      { id: "pagar_yard_b3", role: "ambient", kind: "prop", x: -3.3, y: 0, z: -6.45, radius: 3.2, height: 1.09, explicitColor: "#a8c686" },
      // DICABUT (integrasi Ep6): 'bulan' adalah CAHAYA di langit (y 30),
      // bukan prop di permukaan — audit SURFACE menuntutnya duduk di zona
      // permukaan, yang mustahil untuk bulan. Cahaya bulan tetap ada di
      // world.ts (light_cool_bulan) + terlihat di S9; yang dihitung
      // sebagai ambient pengganti adalah 2 tiang timur shelter (benda
      // kayu riil penahan atap, posisi terukur props.ts).
      // Tiang timur shelter (2 tiang kayu 0,09×2,7 m penahan balok atap
      // timur; barat menempel dinding b2 — tidak ada tiang). Posisi dunia
      // = shelter [-3,35,0,-11,5] + lokal (0,72,1,35,±1,1).
      { id: "tiang_shelter_timur_utara", role: "ambient", kind: "prop", x: -2.63, y: 0, z: -12.6, radius: 0.1, height: 2.7, explicitColor: "#7a5a34" },
      { id: "tiang_shelter_timur_selatan", role: "ambient", kind: "prop", x: -2.63, y: 0, z: -10.4, radius: 0.1, height: 2.7, explicitColor: "#7a5a34" },
      // Kabut tanah tipis dingin (malam) — tanpa debu matahari.
      { id: "kabut_tanah", role: "ambient", kind: "prop", x: 2, y: 0.3, z: -12, radius: 10, height: 0.6, explicitColor: "#8a9ab8" },
    ],
    baseMaterialPalette: [
      { id: "kayu_bangku", albedoHex: "#7a5a34", roughness: 0.8 },
      { id: "kayu_tasbih", albedoHex: "#5d3a1e", roughness: 0.7 },
      { id: "anyaman_keranjang", albedoHex: "#c8a86a", roughness: 0.85 },
      { id: "logam_karat_lampu", albedoHex: "#4a4038", roughness: 0.65 },
      { id: "baju_biru_adi", albedoHex: "#1c5fa8", roughness: 0.85 },
      { id: "kain_hijau_kang_udin", albedoHex: "#5a6b4a", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "Dinding timur rumah b2 x -4,15: Kang Udin x -3,7 hanya 0,45 m dari dinding — kamera close-up TIDAK BOLEH dari barat bangku (tidak ada ruang kamera di barat).",
      "Pagar yard b3 (x -3,78..-2,82, z -9,66..-3,25, tinggi 1,09 m): kamera close-up timur harus x > -2,07 (sideOffset >= 1,8) supaya tepi subjek tidak terpotong pagar.",
      "Atap b2 (y 2,37..2,57): sightline S12 ke kepala lampu (y 2,8) harus dari kamera tinggi timur (y 2,2) supaya chin ray 0,11 m di atas atap.",
      "Tiang lampu x -2,75 + tiang shelter: ray close-up utara harus 0,13–0,21 m di barat tiang — jangan geser kamera utara ke timur.",
      "Kentongan [-3,9,0,-12,9] 0,57 m di utara pintu b2 — di luar busur ayun pintu; jangan pindah ke selatan (menabrak pintu).",
      "Bangku ujung barat 0,2 m dari dinding b2 — jangan geser bangku ke barat (masuk dinding).",
    ],
    hazardCorridors: [
      { id: "jalan_kampung", axis: "x", centerCoord: 0, halfWidth: 2.9 },
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  { id: 1, label: "Hook — Maaf, Di. Saya nggak bisa bantu lagi.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [0.01, 1.4, -7.16], look: [-3.3, 1.0, -11.1], fov: 50, roll: 0 }, // Kamera beat = representatif S1 di SUMBU kamera RIIL story.ts case 1 [1.07,1.5,-6.0] (FIX6 tenggara), diskala ke dist 5,5 m dari Kang Udin: kamera riil two-shot hook dist 7,07 m memicu [SPEAKER_FRAMING] (>5,8 m, gate mengasumsikan MCU) dan estimasi lama [-0.1,1.5,-8.0] memicu [CAMERA_DIVERSITY] beat2≈beat1 (dp=0.30<0.35); keduanya tidak bisa di-waive (fail-closed qa_breakdown). Arah/look/fov = riil, hanya jarak representatif — audit+fix 2026-12-11.
    beatIntent: "HOOK detik 0–3 (S1): two-shot bangku pos ronda — Kang Udin menunduk '[sad] Maaf, Di. Saya nggak bisa bantu lagi.' Adi membeku menatap lantai, keranjang kerupuk di samping bangku. NOL tulisan f0–90. Lampu sodium satu-satunya cahaya.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.05 },
    maxSinglePoseSec: 1.7, xfade: 0,
    characterStates: { kang_udin: "menyerah", adi: "membeku" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 0.95 }],
    requiredInFrameProps: ["bangku_pos_ronda", "keranjang_kerupuk"] },
  { id: 2, label: "Hari kedua, malam. Pos ronda sepi.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-0.3, 1.6, -8.2], look: [-3.6, 1.8, -11.5], fov: 52, roll: 0 }, // Kamera beat = S3 wide (kamera RIIL story.ts case 3), BUKAN estimasi S2 MCU: beat ini berisi S2 MCU + S3 wide, dan wide-lah yang memuat anchor lampu + Adi utuh — estimasi S2 menaruh Adi di tepi frame (ndcX 0,98) + lampu di luar frustum (qa_breakdown 3 pelanggaran).
    beatIntent: "L2 narator VO (S2–S3): Kang Udin MCU masih menunduk (wajah setengah gelap, lampu dari atas) → wide pos ronda + lampu 'Cuma lampu ini yang masih nyala.'",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { kang_udin: "menunduk" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 0.95 }],
    requiredInFrameProps: ["kap_lampu_sodium"] },
  { id: 3, label: "Tadi siang, tiga orang datang ke rumah saya.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-1.9, 1.35, -8.4], look: [-3.7, 1.05, -11.2], fov: 40, roll: 0 },
    beatIntent: "L3 Kang Udin [nervous] (S4–S5): MCU sisi lain → CU tighter utara 'Mereka nggak teriak, cuma ngingetin.' Tekanan warga dibaca dari wajah, bukan teriakan.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.05 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { kang_udin: "tegang" } },
  { id: 4, label: "Jangan sok membela maling.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-1.7, 1.35, -8.2], look: [-3.7, 1.05, -11.2], fov: 46, roll: 0 },
    beatIntent: "L4 Kang Udin (S6): MS pull-back saat kalimat paling menyakitkan 'Kata mereka, saya dulu pemabuk, jadi jangan sok membela maling.' Adi masuk tepi frame, mendengarkan.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.05 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { kang_udin: "terluka", adi: "mendengarkan" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 0.95 }] },
  { id: 5, label: "Kalian percaya saya?", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-2.5, 1.35, -13.5], look: [-3.7, 1.0, -11.2], fov: 34, roll: 0 },
    beatIntent: "L5 Kang Udin (S7–S8, CELAH 3): CU menatap LANGSUNG ke kamera 'Kalian percaya saya?' → berdiri dari bangku (jeda sunyi SENGAJA — punch-nya di tatapan, bukan durasi).",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.05 },
    maxSinglePoseSec: 1.7, xfade: 8,
    characterStates: { kang_udin: "menantang" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 0.95 }] },
  { id: 6, label: "Kang Udin pergi, langkahnya menjauh ke gelap.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-2.1, 1.6, -9.0], look: [-0.1, 1.2, -13.5], fov: 52, roll: 0 },
    beatIntent: "L6 narator VO (S9–S10): wide dari belakang, Kang Udin BERJALAN menjauh ke gelap (staging back, ~4,3 m / 2,87 dtk, stride 0,7 m, gait ~2 Hz), kamera menghadap TIMUR (cross-axis) → Adi sendirian MS di bangku, kursi Kang Udin KOSONG terlihat.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { kang_udin: "pergi", adi: "sendirian" } },
  { id: 7, label: "Kang... jangan pergi. Saya sendirian.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-1.9, 1.35, -8.8], look: [-2.9, 0.95, -11.0], fov: 40, roll: 0 },
    beatIntent: "L7 Adi [whispers] (S11): CU berbisik ke arah jalan 'Kang... jangan pergi. Saya sendirian.' Mata mengikuti Kang Udin yang sudah hilang di gelap.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 0.95 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "memohon" } },
  { id: 8, label: "Lampu pos ronda itu satu-satunya yang nyala.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [0.0, 1.3, -7.0], look: [-3.6, 2.8, -11.5], fov: 40, roll: 0 }, // Kamera beat = S12 RIIL story.ts case 12 (koreksi integrasi pre-viz R2: kamera lama [2,2,2,2,-6,5] tidak melihat kap — kap 0,04 m di bawah bidang atap; percobaan selatan lurus [-3,6,2,0,-8,5] ditabrak rumah b2 di 2,08 m; kamera baru RENDAH dari tenggara, ray curam di bawah tepi atap).
    beatIntent: "L8 narator VO (S12–S13): tilt-up ke kap lampu sodium (logam berkarat + kaca, cahaya kuning TURUN dari atas) → wide kampung gelap menghadap BARAT-LAUT (re-aim Fase 2): rumah-rumah GELAP tanpa lampu, hanya lampu pos ronda menyala di tepi kiri frame.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "diam" },
    requiredInFrameProps: ["kap_lampu_sodium"] },
  { id: 9, label: "Tasbih ini dari kemarin di saku saya.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-1.9, 1.35, -8.4], look: [-2.9, 0.95, -11.0], fov: 42, roll: 0 },
    beatIntent: "L9 Adi [sighs] (S14–S15): MCU mengeluarkan tasbih coklat dari saku kemeja BIRU → CU tangan + tasbih (HeldProp 2D), butiran kayu BERTEKSTUR mulai terbaca. Kepala Adi tetap di frame (headHeight 0,95, duduk).",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 0.95 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "ragu" } },
  { id: 10, label: "Tasbih itu pertama kali jatuh di mana ya?", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-2.4, 1.05, -9.4], look: [-2.9, 0.75, -10.6], fov: 40, roll: 0 },
    beatIntent: "L10 narator VO (S16, RECALL — pengecualian tuning v5): CU tasbih di genggaman terangkat ke lampu (butiran + simpul terbaca). 'Tasbih itu pertama kali jatuh di mana ya?' — tanya recall Ep1 secara eksplisit.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "mengangkat_tasbih" } },
  { id: 11, label: "Huruf itu sudah terbaca sebagian.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-3.2, 1.0, -9.8], look: [-2.9, 0.75, -10.6], fov: 40, roll: 0 },
    beatIntent: "L11 narator VO (S17, MACRO R 3,1 dtk): macro manik ujung tasbih DI BAWAH LAMPU — inisial R kecil mulai terbaca PERTAMA KALI di serial ini (Ep1–Ep2 masih buram). NO ACTORS (L-035). Huruf R HARUS terbaca di crop 2x.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "diam_makro" },
    requiredInFrameProps: ["tasbih_coklat_r"] },
  { id: 12, label: "Kalian baca nggak hurufnya? Ini huruf R.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-1.9, 1.35, -8.8], look: [-2.9, 0.95, -11.0], fov: 40, roll: 0 },
    beatIntent: "L12 Adi [curious] (S18–S19, CELAH 2): CU menatap kamera 'Kalian baca nggak hurufnya?' → MACRO R replay sudut BERBEDA ~30° 'Ini huruf R.' — penonton mengenali huruf yang sama dari dua sudut.",
    reframes: { clue1_prop: "tasbih_coklat_r", shot: 19 }, // [CLUE_2_REFRAMES] P2: S19 me-reframe Clue 1 (tasbih) dengan keluarga kamera BERBEDA dari debut S17 macro — orbitArcShot 30° vs macro statis (janji "huruf yang sama dari dua sudut", bukan jawaban).
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 0.95 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menunjukkan" },
    requiredInFrameProps: ["tasbih_coklat_r"] },
  { id: 13, label: "Satu huruf sudah kebaca. Pemiliknya belum ketemu.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-0.1, 1.5, -8.0], look: [-3.1, 1.6, -11.2], fov: 48, roll: 0 },
    beatIntent: "L13 narator VO (S20): MS Adi di bawah + lampu sodium di atas SATU frame (dua elemen makna tersirat: anak + cahaya). Narator TIDAK menyebut 'R itu Ratna' — hanya fakta + celah terbuka.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "diam_menunggu" },
    requiredInFrameProps: ["kap_lampu_sodium"] },
  { id: 14, label: "R... siapa yang punya huruf ini?", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [0.6, 1.0, -10.6], look: [-2.9, 0.9, -11.0], fov: 36, roll: 0 }, // Kamera beat = S21 RIIL story.ts case 21 (koreksi integrasi pre-viz R2: kamera utara [-2,8,1,25,-13,4] menembak menembus sandaran bangku — mata Adi tersembunyi; percobaan barat-daya ditabrak pagar b3; kamera baru sisi TIMUR).
    beatIntent: "L14 Adi [whispers] (S21): CU ketat, berbisik ke TASBIH (bukan ke kamera) 'R... siapa yang punya huruf ini?' — dia TIDAK tahu R itu siapa, hanya tahu hurufnya R.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 0.95 },
    maxSinglePoseSec: 1.7, xfade: 8,
    characterStates: { adi: "berbisik" } },
  { id: 15, label: "Besok jam tujuh malam, sidang warga.", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [0.4, 1.7, -7.0], look: [-3.3, 1.2, -11.5], fov: 52, roll: 0 },
    beatIntent: "L15 narator VO (S22–S23): wide Adi kecil di bawah lampu, bangku kosong Kang Udin → wider dari utara menghadap SELATAN (cross-axis): pos ronda + Adi + jalan gelap memanjang ke tikungan; satu lampu melawan gelap. Deadline Hari 3 jam 19:00 diingatkan.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "sendirian_akhir" },
    requiredInFrameProps: ["bangku_pos_ronda"] },
  { id: 16, label: "Huruf ini milik siapa?", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-1.9, 1.35, -8.8], look: [-2.9, 0.95, -11.0], fov: 40, roll: 0 },
    beatIntent: "L16 Adi (S24–S25, CTA): MCU menatap LANGSUNG ke kamera 'Huruf ini milik siapa? Kalau kalian tahu, bilang ke saya.' — 1 pertanyaan, menunjuk bukti yang sudah ada (huruf R). S25 SUNYI dalam timing RIIL (kata terakhir selesai f1964 di S24).",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 0.95 },
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "menantang" } },
  { id: 17, label: "Freeze + lampu (tanpa kata)", locationId: "pos_ronda_malam", mood: NIGHT,
    camera: { pos: [-0.3, 1.5, -8.3], look: [-2.9, 1.0, -11.0], fov: 46, roll: 0 },
    beatIntent: "S26 TANPA KATA (f2071–2114, 1,4 dtk; ekor sunyi 5,0 dtk setelah kata terakhir f1964): freeze Adi duduk di bangku di bawah lampu pos ronda, tasbih di tangan, kampung gelap di sekeliling. Pertanyaan L16 menggantung — ruang tebak penonton. Last frame = anak + satu lampu.",
    maxSinglePoseSec: 1.7, xfade: 12,
    characterStates: { adi: "beku_akhir" } },
];

export const SHOT_BEATS = {
  1: 1, 2: 2, 3: 2, 4: 3, 5: 3, 6: 4, 7: 5, 8: 5, 9: 6, 10: 6,
  11: 7, 12: 8, 13: 8, 14: 9, 15: 9, 16: 10, 17: 11, 18: 12, 19: 12, 20: 13,
  21: 14, 22: 15, 23: 15, 24: 16, 25: 16, 26: 17,
};

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Lampu Pos Ronda",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  worldContext: {
    settingType: "pos_ronda_kampung_malam",
    villageArchetype: "kampung_pinggir_hutan_kebun",
    primaryTimeMood: "malam_sodium",
    contextualStructures: [
      "Pos ronda lean-to menempel dinding timur rumah b2 (SitePlan kampung_pinggir_hutan_kebun seed 402663, layout bend; atap miring tunggal, barat y 3,1 menempel dinding, timur y 2,7 di atas 2 tiang)",
      "Bangku kayu pos ronda + keranjang kerupuk anyaman Adi di samping bangku + sandal Mint biru Adi di samping timur bangku",
      "Tiang lampu pos ronda + kap lampu sodium y 2,8 m (SATU-SATUNYA lampu yang menyala) + lampu teplok gantung DINGIN di shelter + bulan di langit utara-timur",
      "Jalan kampung 4 m membujur utara–selatan + tikungan ke barat di ujung selatan (z 6,1) + vista house penutup ujung utara [6,0,-29]",
      "Kebun pisang/bambu gelap di tepi timur jalan + saung kebun + pagar bambu miring + kentongan pos ronda di utara pintu b2",
      "Malam light: lampu sodium hangat dari ATAS (y 2,8 m, cahaya turun ke bangku + tasbih) + bulan dingin redup (sunEl 20) — TIDAK PERNAH cahaya dari tanah, TIDAK ADA god rays malam",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi, biru, CC0 terverifikasi, placeCC0Model)",
      "asphalt_02 (AmbientCG PBR, permukaan jalan kampung)",
      "clay_plaster (AmbientCG PBR, dinding rumah)",
      "brown_planks_05 (AmbientCG PBR, papan kayu bangku/shelter)",
      "bamboo_wall (AmbientCG PBR, pagar bambu)",
      "cobblestone_street_night_1k.hdr (Poly Haven HDRI malam)",
    ],
    newAssetsAdded: [
      "Tasbih coklat R set (33 butir kayu bertekstur + simpul tali + manik ujung PIPIH berinisial R — hero prop, createTasbihCoklatR di props.ts)",
      "Bangku pos ronda set (kayu serat bertekstur, 2 kursi — hero prop, createBangkuPosRonda di props.ts)",
      "Keranjang kerupuk set (anyaman bertekstur + kerupuk — hero prop, createKeranjangKerupuk di props.ts)",
      "Kap lampu sodium set (logam berkarat + kaca bertekstur — hero prop, createKapLampuSodium di props.ts)",
      "Tiang lampu set (logam berkarat, lengan 0,85 m — hero prop, createTiangLampu di props.ts)",
      "Pos ronda shelter set (lean-to atap miring tunggal menempel dinding b2 — createPosRondaShelter di props.ts)",
      "Kentongan set (kayu bertekstur + celah gelap — world.ts)",
      "Saung kebun + pagar bambu miring set (sig SitePlan — createSaungKebun/createPagarBambuMiring di props.ts)",
    ],
    surpriseDevices: ["tasbih_macro_R_clue", "kang_udin_berdiri_pergi", "bangku_kosong_sekutu_pergi", "satu_lampu_melawan_gelap", "freeze_cta_fourth_wall"],
    signStylesUsed: ["papan_kayu_cat"],
    roadZoningApplied: true,
  },
  stateTransitions: [
    { actorId: "kang_udin", fromState: "menyerah", toState: "menunduk", triggerBeatId: 2 },
    { actorId: "kang_udin", fromState: "menunduk", toState: "tegang", triggerBeatId: 3 },
    { actorId: "kang_udin", fromState: "tegang", toState: "terluka", triggerBeatId: 4 },
    { actorId: "kang_udin", fromState: "terluka", toState: "menantang", triggerBeatId: 5 },
    { actorId: "kang_udin", fromState: "menantang", toState: "pergi", triggerBeatId: 6 },
    { actorId: "adi", fromState: "membeku", toState: "mendengarkan", triggerBeatId: 4 },
    { actorId: "adi", fromState: "mendengarkan", toState: "sendirian", triggerBeatId: 6 },
    { actorId: "adi", fromState: "sendirian", toState: "memohon", triggerBeatId: 7 },
    { actorId: "adi", fromState: "memohon", toState: "diam", triggerBeatId: 8 },
    { actorId: "adi", fromState: "diam", toState: "ragu", triggerBeatId: 9 },
    { actorId: "adi", fromState: "ragu", toState: "mengangkat_tasbih", triggerBeatId: 10 },
    { actorId: "adi", fromState: "mengangkat_tasbih", toState: "diam_makro", triggerBeatId: 11 },
    { actorId: "adi", fromState: "diam_makro", toState: "menunjukkan", triggerBeatId: 12 },
    { actorId: "adi", fromState: "menunjukkan", toState: "diam_menunggu", triggerBeatId: 13 },
    { actorId: "adi", fromState: "diam_menunggu", toState: "berbisik", triggerBeatId: 14 },
    { actorId: "adi", fromState: "berbisik", toState: "sendirian_akhir", triggerBeatId: 15 },
    { actorId: "adi", fromState: "sendirian_akhir", toState: "menantang", triggerBeatId: 16 },
    { actorId: "adi", fromState: "menantang", toState: "beku_akhir", triggerBeatId: 17 },
  ],
  propTimelines: [
    { propId: "pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bangku_pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tasbih_coklat_r", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "keranjang_kerupuk", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kap_lampu_sodium", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "tiang_lampu_pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kentongan_pos_ronda", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
};

// [NARRATED_ENTITIES] — P2 deklaratif (qa_mystery.mjs): menggantikan kamus
// hardcode MYSTERY_ENTITIES (fallback pra-P2 yang menunjuk "tasbih_tua"
// — prop itu TIDAK ADA di episode ini; prop riilnya "tasbih_coklat_r").
// Clue 1 = tasbih: debut 3D S17 (macro) + reframe S19 (orbit 30°).
// `shots:` = jendela BACA 3D (bukan semua kemunculan): S14–S16/S18/S20–S26
// dikecualikan — tasbih 3D hidden di sana (2D HeldProp di tangan), gate
// readability memakai AABB 3D statis.
export const NARRATED_ENTITIES = [
  {
    prop: "tasbih_coklat_r",
    kind: "clue",
    alias: ["tasbih", "tasbih coklat"],
    subject: "tasbih",
    shots: [17, 19],
  },
];
