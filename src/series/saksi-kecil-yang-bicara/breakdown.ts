// breakdown.ts — Saksi Kecil yang Bicara (Episode 9, season C "Anak yang
// Difitnah", Fase 2, 2026-12-11). JALAN KAMPUNG SIANG — SET BARU.
// Posisi prop diambil dari story.ts (POS consts, nilai = posisi build
// riil di world.ts) + world.ts (literal placeCC0Model sandal) — jangan
// redeclare, jangan tebak. Arah sumbu: jalan membujur UTARA–SELATAN
// (+Z = selatan, balai di ujung selatan); remap x<->z Fase 2 (lihat
// BLUEPRINT.md §1 + header story.ts) — shots.md masih memakai kata
// arah pra-remap (timur/barat), yang kanon adalah story.ts/world.ts.
//
// HAZARD CORRIDOR: carriageway jalan x ±3,3 (jalan leg_a/leg_b);
// plaza melebar x ±4,7 (z 6,6–15,1). Prop pegangan aktor (dua tasbih,
// keranjang), gapura, balai jauh, obor + panel langit duduk di dalam
// koridor menurut cek XZ-only — penempatan itu SAH (lihat
// BREAKDOWN_WAIVER di story.ts, preseden Ep4 doorstep cluster).
// Rumah di |x| = 4,45 (muka fasad) + warung (-5,75) + musala (6,5)
// lolos setback koridor 3,3 + 0,45 = 3,75 m (jarak bersih terhitung di
// komentar tiap prop).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  ADI_TENGAH_POS,
  ANAK_POS,
  BALAI_JAUH_MESH_POS,
  IBU_SAKSI_POS,
  JEMURAN_POS,
  KANG_UDIN_POS,
  KAYU_POS,
  KERANJANG_POS,
  MUSALA_PINGGIR_POS,
  OBOR_POS,
  PINTU_BARAT_1_POS,
  PINTU_BARAT_2_POS,
  PINTU_TIMUR_2_POS,
  POHON_POS,
  RUMAH_TERTUTUP_POS,
  SANDAL_MUSALA_POS,
  SANDAL_WARUNG_POS,
  SHOTS,
  SUMUR_POS,
  TASBIH_ADI_POS,
  TASBIH_HAJI_POS,
  TEMPAYAN_POS,
  KARUNG_POS,
  SAPU_POS,
  POT_POS,
  TIRAI_WARUNG_POS,
  TOGA_POS,
  WARUNG_POS,
  cameraFor,
} from "./story";

const SIANG = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

// Re-export POS consts (story.ts) supaya qa_world_audit bisa
// mengkoroborasi prop terdeklarasi "by construction" — audit membaca
// array V3 yang di-export modul INI (bukan story.ts).
export {
  JALAN_BARAT_POS,
  ADI_START_POS,
  ADI_TENGAH_POS,
  RUMAH_TERTUTUP_POS,
  WARUNG_POS,
  ANAK_POS,
  IBU_SAKSI_POS,
  KANG_UDIN_POS,
  MUSALA_PINGGIR_POS,
  PAK_HAJI_POS,
  POHON_POS,
  BALAI_JAUH_POS,
  BALAI_JAUH_MESH_POS,
  TASBIH_ADI_POS,
  TASBIH_HAJI_POS,
  KERANJANG_POS,
  SUMUR_POS,
  TOGA_POS,
  JEMURAN_POS,
  KAYU_POS,
  OBOR_POS,
  TIRAI_WARUNG_POS,
  CAHAYA_BULAN_POS,
  PINTU_TIMUR_2_POS,
  PINTU_BARAT_1_POS,
  PINTU_BARAT_2_POS,
  SANDAL_WARUNG_POS,
  SANDAL_MUSALA_POS,
  TEMPAYAN_POS,
  KARUNG_POS,
  SAPU_POS,
  POT_POS,
  PAGAR_BARAT_POS,
  PAGAR_TIMUR_POS,
} from "./story";

// Kamera beat = kamera shot pertama beat itu pada u=0 (cameraFor).
const cam = (shotId: number): { pos: V3; look: V3; fov: number; roll: number } => {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const c = cameraFor(shotId, s.a);
  return { pos: c.pos, look: c.look, fov: c.fov, roll: c.roll };
};

export const LOCATIONS: LocationBible[] = [
  {
    id: "jalan_kampung",
    name: "Jalan Kampung — Siang Hari 3, 6 Zona, Saksi Kecil yang Bicara",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 0] },
    worldClockTime: "12:00",
    surfaces: [
      // Jalan kampung (road leg_a + plaza + leg_b, topY 0,006): lebar
      // x ±3,3 (leg) melebar ±4,7 di plaza (z 6,6–15,1). TIDAK ADA
      // air/selokan di set ini (gutter null di SitePlan) — tidak ada
      // zona water, jadi tidak ada risiko [SURFACE_OVERLAP].
      { id: "jalan_kampung", kind: "ground", topY: 0.006, xMin: -4.7, xMax: 4.7, zMin: -29, zMax: 29 },
      // Pekarangan tanah di kedua sisi jalan (ground plan topY -0,02).
      { id: "pekarangan_barat", kind: "ground", topY: 0, xMin: -13, xMax: -3.3, zMin: -29, zMax: 29 },
      { id: "pekarangan_timur", kind: "ground", topY: 0, xMin: 3.3, xMax: 13, zMin: -29, zMax: 29 },
      // Teras hero lot kiri (warung) — zona terrace plan.
      { id: "lot_warung", kind: "terrace", topY: 0, xMin: -7.8, xMax: -3.6, zMin: -0.6, zMax: 5.6 },
      // Pad plaza timur (terrace plan, topY 0,14).
      { id: "plaza_pad", kind: "terrace", topY: 0.14, xMin: 4.7, xMax: 6.1, zMin: 6.6, zMax: 15.1 },
    ],
    heroProps: [
      // Gapura RT (signature sig_gerbang_gapura_rt, ujung utara jalan,
      // pilar ±2,2): membentang di ATAS jalan — lalu lintas lewat di
      // bawahnya. Kind "house" (struktur) → [ROAD_RIGHT_OF_WAY] di
      // koridor (di-waive, lihat BREAKDOWN_WAIVER story.ts).
      { id: "sig_gerbang_gapura_rt", role: "hero", kind: "house", x: 0, y: 0, z: -12, radius: 2.5, height: 3.2, explicitColor: "#dfd4ba", shots: "always" },
      // Obor bambu FISIK di pilar timur gapura (light pair warm —
      // SIANG: tidak menyala, tanpa PointLight; pasangan cool: panel
      // langit di atas plaza). Menempel di pilar gapura (y 3,15) —
      // [HAZARD_ZONE] XZ-only di-waive (cek buta ketinggian).
      { id: "light_warm_obor_di_gapura", role: "hero", kind: "prop", x: OBOR_POS[0], y: OBOR_POS[1], z: OBOR_POS[2], radius: 0.07, height: 1.35, explicitColor: "#8a6a42", support: { relation: "attached-to", targetId: "sig_gerbang_gapura_rt" }, shots: "always" },
      // Panel langit pucat di atas plaza (light pair cool — SIANG:
      // panel langit siang, BUKAN cahaya bulan; lihat world.ts) TIDAK
      // didaftarkan sebagai prop: panel cahaya y 6 dengan radius
      // 4,7 m menelan semua prop plaza dalam cek CLEARANCE lingkaran
      // — panel langit adalah cahaya, bukan furnitur (preseden Ep8:
      // god rays + sky panel tidak didaftarkan).
      // PINTU (4 daun berengsel, pindah S1–S3): S1 setengah terbuka
      // (1,2 rad), S2 menutup mengikuti u (timur-2/barat-2 tertunda
      // 0,3 u), S3+ tertutup. Kind "house": jarak bersih dari sumbu
      // 4,45 − 0,5 = 3,95 m ≥ setback koridor 3,75 m — LOLOS.
      { id: "pintu_timur_1", role: "hero", kind: "house", x: RUMAH_TERTUTUP_POS[0], y: 0, z: RUMAH_TERTUTUP_POS[2], radius: 0.5, height: 2.0, explicitColor: "#7a5a3a", shots: "always" },
      { id: "pintu_timur_2", role: "hero", kind: "house", x: PINTU_TIMUR_2_POS[0], y: 0, z: PINTU_TIMUR_2_POS[2], radius: 0.5, height: 2.0, explicitColor: "#5a3a5a", shots: "always" },
      { id: "pintu_barat_1", role: "hero", kind: "house", x: PINTU_BARAT_1_POS[0], y: 0, z: PINTU_BARAT_1_POS[2], radius: 0.5, height: 2.0, explicitColor: "#3a5a4a", shots: "always" },
      { id: "pintu_barat_2", role: "hero", kind: "house", x: PINTU_BARAT_2_POS[0], y: 0, z: PINTU_BARAT_2_POS[2], radius: 0.5, height: 2.0, explicitColor: "#7a2e35", shots: "always" },
      // Bale warung bambu di hero lot kiri (kind "shop": jarak bersih
      // 5,75 − 1,5 = 4,25 m ≥ 3,75 m — LOLOS). Tirai bambu di muka
      // timur: terangkat S1–S2, menutup selama S3, tertutup S4+.
      { id: "bale_warung", role: "hero", kind: "shop", x: WARUNG_POS[0], y: 0, z: WARUNG_POS[2], radius: 1.5, height: 2.5, explicitColor: "#c8b078", shots: "always" },
      { id: "tirai_warung", role: "hero", kind: "prop", x: TIRAI_WARUNG_POS[0], y: 1.3, z: TIRAI_WARUNG_POS[2], radius: 0.5, height: 1.35, explicitColor: "#c8b078", support: { relation: "attached-to", targetId: "bale_warung" }, shots: "always" },
      // Musala kecil di pinggir timur jalan (kind "house": jarak bersih
      // 6,5 − 1,6 = 4,9 m ≥ 3,75 m — LOLOS; radius 1,6 = setengah
      // lebar bangunan riil 3,2 m, BUKAN 2,8). Pintu + jendela berjeruji
      // menghadap jalan (barat); menara kecil di sudut timur-laut.
      { id: "musala_pinggir", role: "hero", kind: "house", x: MUSALA_PINGGIR_POS[0], y: 0, z: MUSALA_PINGGIR_POS[2], radius: 1.6, height: 4.5, explicitColor: "#e8dcc0", shots: "always" },
      // Pohon besar di tikungan plaza barat (batang di ground, BUKAN
      // di badan jalan — koreksi terukur Fase 2).
      { id: "pohon_besar", role: "hero", kind: "prop", x: POHON_POS[0], y: 0, z: POHON_POS[2], radius: 1.7, height: 4.5, explicitColor: "#4c6245", shots: "always" },
      // Balai jauh — SILUET di ujung selatan jalan (vista terminus,
      // TANPA interior, TANPA set balai). Kind "house" → di-waive
      // (koridor tak berujung di model XZ; jalan BERAKHIR di balai).
      // Jendela BACA: S24 crane wide (trio kecil + balai di kejauhan).
      { id: "balai_jauh", role: "hero", kind: "house", x: BALAI_JAUH_MESH_POS[0], y: 0, z: BALAI_JAUH_MESH_POS[2], radius: 3.5, height: 4.4, explicitColor: "#d8cbb2", shots: [24] },
      // TASBIH PAK HAJI (HERO — CLUE PEMBALIK 1/2): 33 butir kayu
      // BERTEKSTUR + manik ujung POLOS (tanpa huruf — polosnya HARUS
      // terbaca, bukan buram). 3D HANYA S15 (di tangan, mengikuti
      // walk) + S16 (macro); S16: torso Pak Haji di belakang tasbih
      // (tasbih tidak melayang). Jendela BACA: S16 macro.
      { id: "tasbih_polos", role: "hero", kind: "prop", x: TASBIH_HAJI_POS[0], y: TASBIH_HAJI_POS[1], z: TASBIH_HAJI_POS[2], radius: 0.06, height: 0.12, explicitColor: "#5d3a1e", shots: [15, 16] },
      // TASBIH ADI (HERO — CLUE PEMBALIK 2/2): butir SAMA, manik ujung
      // berhuruf R terukir (initialRTex, Georgia serif tebal — R
      // HARUS terbaca di crop 2x). 3D HANYA S17 (macro) + S18/S20
      // (di tangan Adi); S17: torso Adi di belakang tasbih.
      // Jendela BACA: S17 macro.
      { id: "tasbih_r", role: "hero", kind: "prop", x: TASBIH_ADI_POS[0], y: TASBIH_ADI_POS[1], z: TASBIH_ADI_POS[2], radius: 0.06, height: 0.12, explicitColor: "#5d3a1e", shots: [17, 18, 20] },
      // Keranjang kerupuk anyaman bertekstur (3 kerupuk di atas) di
      // samping kaki Adi saat BERDIRI (S5, S7–S15, S18–S21); saat
      // Adi berjalan = HeldProp 2D; disembunyikan di macro S16–S17.
      { id: "keranjang_kerupuk", role: "hero", kind: "prop", x: KERANJANG_POS[0], y: 0, z: KERANJANG_POS[2], radius: 0.19, height: 0.25, explicitColor: "#c8a86a", shots: [5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 18, 19, 20] },
      // Sandal Mint GLB biru (mint-rubber-flip-flops, CC0
      // terverifikasi Ep1) — 2 pasang: di depan warung + di ambang
      // musala. Titik tengah tiap pasang (literal placeCC0Model
      // ±0,35 m dari titik ini). BUKAN silver slide.
      { id: "sandal_mint_warung", role: "hero", kind: "prop", x: SANDAL_WARUNG_POS[0], y: 0, z: SANDAL_WARUNG_POS[2], radius: 0.3, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
      { id: "sandal_mint_musala", role: "hero", kind: "prop", x: SANDAL_MUSALA_POS[0], y: 0, z: SANDAL_MUSALA_POS[2], radius: 0.3, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
      // Signature SitePlan: sumur timba warga (plaza barat) + bak
      // toga pagar (tepi plaza barat).
      { id: "sig_sumur_timba_warga", role: "hero", kind: "prop", x: SUMUR_POS[0], y: 0, z: SUMUR_POS[2], radius: 0.65, height: 2.3, explicitColor: "#9a938a", shots: "always" },
      { id: "sig_tanaman_toga_pagar", role: "hero", kind: "prop", x: TOGA_POS[0], y: 0, z: TOGA_POS[2], radius: 1.95, height: 0.5, explicitColor: "#4c6245", shots: "always" },
      // Dressing plaza timur: jemuran + tumpukan kayu bakar.
      { id: "jemuran_plaza", role: "hero", kind: "prop", x: JEMURAN_POS[0], y: 0, z: JEMURAN_POS[2], radius: 1.4, height: 1.7, explicitColor: "#c8a832", shots: "always" },
      { id: "tumpukan_kayu", role: "hero", kind: "prop", x: KAYU_POS[0], y: 0, z: KAYU_POS[2], radius: 0.5, height: 0.5, explicitColor: "#5d4630", shots: "always" },
    ],
    ambientProps: [
      // Pagar bambu di tepi plaza (barat + timur) — TIDAK di depan pintu.
      // Pekarangan tanah barat TIDAK didaftarkan sebagai prop: bidang
      // tanah radius 5 m menelan semua prop plaza dalam cek CLEARANCE
      // lingkaran — tanah sudah dinyatakan sebagai surface
      // pekarangan_barat di atas, bukan furnitur.
      { id: "pagar_bambu_barat", role: "ambient", kind: "prop", x: -6.5, y: 0, z: 9.0, radius: 1.5, height: 1.2, explicitColor: "#c8b078" },
      { id: "pagar_bambu_timur", role: "ambient", kind: "prop", x: 6.5, y: 0, z: 14.0, radius: 1.5, height: 1.2, explicitColor: "#c8b078" },
      // Dressing ambient [LIVED_IN_DENSITY] (total 6 ambient): tempayan
      // tanah liat di barat sumur + karung beras goni di timur warung +
      // sapu lidi bersandar di fasad timur-10 + pot tanaman di selatan
      // musala — semua dibangun di world.ts (props.ts), bertekstur.
      { id: "tempayan_air", role: "ambient", kind: "prop", x: TEMPAYAN_POS[0], y: 0, z: TEMPAYAN_POS[2], radius: 0.3, height: 0.7, explicitColor: "#a85c40" },
      { id: "karung_beras", role: "ambient", kind: "prop", x: KARUNG_POS[0], y: 0, z: KARUNG_POS[2], radius: 0.35, height: 0.7, explicitColor: "#d8c49a" },
      { id: "sapu_lidi", role: "ambient", kind: "prop", x: SAPU_POS[0], y: 0, z: SAPU_POS[2], radius: 0.15, height: 1.1, explicitColor: "#a8906a" },
      { id: "pot_tanaman", role: "ambient", kind: "prop", x: POT_POS[0], y: 0, z: POT_POS[2], radius: 0.2, height: 0.6, explicitColor: "#a85c40" },
    ],
    baseMaterialPalette: [
      { id: "aspal_jalan", albedoHex: "#696761", roughness: 0.86 },
      { id: "plester_krem", albedoHex: "#dfd4ba", roughness: 0.9 },
      { id: "kayu_pintu", albedoHex: "#7a5a3a", roughness: 0.75 },
      { id: "genteng_tanah", albedoHex: "#a85c40", roughness: 0.85 },
      { id: "daun_pohon", albedoHex: "#4c6245", roughness: 0.95 },
      { id: "bambu_warung", albedoHex: "#c8b078", roughness: 0.88 },
    ],
    hazardWatchlist: [
      "PINTU (hook): S1 keempat pintu setengah terbuka (1,2 rad); S2 menutup mengikuti u (timur-2/barat-2 tertunda 0,3 u); S3+ TERTUTUP. Pintu menutup = staging animasi engsel, BUKAN dinding statis — verifikasi di pre-viz S1/S2.",
      "S9: anak menunjuk musala (6,5, 4) — musala bisa di tepi frame two-shot; pose 'point' rig TIDAK menjamin arah telunjuk tepat ke musala; verifikasi di pre-viz S9 (residual: tidak bisa diperbaiki tanpa ganti kamera).",
      "S16 vs S17 (CLUE PENENTU): macro tasbih POLOS vs R HARUS terbaca bedanya di crop 2x — polos terbaca polos (bukan buram), R terbaca R. Offset macro [0,3, 0,25, 0,8] (~0,89 m, fov 40 — teknik Ep6). Kalau tidak terbaca: perbaiki cahaya/angle/jarak macro sampai terbaca.",
      "ANAK KECIL: mulut TERTUTUP di semua shot, TIDAK ADA subtitle seolah diucapkan anak — kesaksian HANYA visual (tarik baju S7, tunjuk S9, angguk S10) + relay ibu (L10). Lip anak = null di semua shot (world.ts).",
      "PAK HAJI: cameo BISU — lewat saja (S15), tanpa line, tanpa gestur bicara; lip null; tasbih di tangan (two_hand_hold).",
      "S10 RELAY: ibu bicara + anak mengangguk DALAM SATU FRAME — anak digeser ke [1,5, 1,6] (0,7 m dari ibu) supaya keduanya muat di MCU ibu (dist 2,6, fov 42).",
      "S14 CU genggaman: 'tangan ibu menggenggam tangan anak' dibaca lewat PROXIMITAS (0,7 m) — rig tidak punya pose genggam; kepala ibu tetap di frame.",
      "S7 tarik baju: 'pull' dibaca lewat pose two_hand_hold + jarak 0,85 m — rig tidak punya pose tarik.",
      "S8 tangan di bahu: dibaca lewat proximitas (0,7 m) — rig tidak punya pose 'hand on shoulder' (residual yang sama seperti Ep5/Ep8).",
      "S6: Adi di [0,0,0] ~1 m di belakang kamera S6 (kamera menghadap utara) — di-stage juga, harmless, di luar frame.",
      "BALAI JAUH: hanya siluet di z=22 (muka z≈21,9), TANPA interior — S24 balai hanya dari kejauhan; jangan bangun set balai di episode ini (balai penuh milik Ep8/Ep10).",
      "God rays: 6 shaft eksplisit dari ATAS (sunAz 135, sunEl 62, godRaysOpacity 0,7 di SEMUA shot siang incl. close-up). Cahaya TIDAK PERNAH dari tanah. bottomY shaft ≥ 0,17.",
      "SANDAL: hanya Mint GLB biru (mint-rubber-flip-flops) + fallback prosedural biru; JANGAN silver slide / 3DAssets Flip Flop Pair.",
      "KERANJANG: 3D hanya saat Adi BERDIRI; saat berjalan = HeldProp 2D (V3.3_HANDHELD_2D_ONLY); macro S16–S17 keranjang DISEMBUNYIKAN.",
      "JAM: siang (worldClockTime 12:00) — tidak ada jam dinding di set ini; bila ada, HARUS ~12:00.",
      "KORIDOR: carriageway x ±3,3 — rumah |x| 4,45 + warung + musala lolos setback 3,75 m; yang di dalam koridor (tasbih, keranjang, gapura, balai, obor, panel langit) di-waive via BREAKDOWN_WAIVER story.ts (preseden Ep4).",
    ],
    hazardCorridors: [
      // [V3.2_ROAD_ZONING] — jalan kampung membujur sepanjang Z (z
      // -29..+29), carriageway x ±3,3 (leg_a/leg_b; plaza melebar
      // ±4,7). Sumbu koridor = "x" (koordinat tegak lurus jalan),
      // centerCoord 0.
      { id: "jalan_kampung_carriageway", axis: "x", centerCoord: 0, halfWidth: 3.3 },
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Adi Sendirian, Pintu Menutup", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(1),
    beatIntent: "HOOK detik 0–3 (S1): narator VO 'Siang itu, Adi berjalan sendirian...' — NOL tulisan di layar f0–90. Wide dari ujung utara jalan: Adi berjalan ke selatan (punggung ke kamera), pintu-pintu rumah di kedua sisi SETENGAH TERBUKA; warga di ambang pintu. Keranjang kerupuk 2D di tangan Adi.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "berjalan_sendiri_neutral" },
    passiveActors: [{ id: "warga_timur_1", pos: [4.0, 0, -6] }, { id: "warga_barat_1", pos: [-4.0, 0, -8] }],
  },
  {
    id: 2, label: "Narator — Pintu-Pintu Menutup", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(2),
    beatIntent: "VO NARATOR (S2): follow-track Adi dari belakang menghadap selatan (cross-axis): warga menutup pintu timur-2 + barat-2 saat Adi lewat — pintu MENUTUP mengikuti u shot (timur-2/barat-2 tertunda 0,3 u). Recall Ep8: tidak ada tangan terangkat.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "berjalan_neutral" },
    passiveActors: [{ id: "warga_timur_2", pos: [4.0, 0, -2] }, { id: "warga_barat_2", pos: [-4.0, 0, -3] }],
  },
  {
    id: 3, label: "Ibu-Ibu — Menunjuk + Menutup Warung", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(3),
    beatIntent: "IBU-IBU (S3, L3 [shouts]): dua ibu-ibu di bale warung menunjuk Adi (pose point, satu dengan lip ibu_ibu); tirai warung MENUTUP selama shot (rotation.z 1,2 → 0).",
    speakingActor: { id: "ibu_ibu_1", pos: [-5.4, 0, 2.0], isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_ibu_1: "menunjuk_stern", ibu_ibu_2: "menunjuk_stern" },
  },
  {
    id: 4, label: "Narator — Deretan Pintu Tertutup", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(4),
    beatIntent: "VO NARATOR (S4): wide deretan pintu kayu BERTEKSTUR TERTUTUP; Adi kecil di tengah jalan, sendirian (punggung ke kamera). Semua pintu kini tertutup — jalan yang menutup pintunya.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "berdiri_sendiri_neutral" },
  },
  {
    id: 5, label: "Adi — Menatap Kamera (Celah 1)", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(5),
    beatIntent: "ADI (S5, L5 [sad]): MCU menatap kamera — CELAH 1 (pilihan moral: jalan vs pulang). Adi berhenti; keranjang kerupuk 3D tegak di samping kakinya [0,45, -0,35] (di luar frame bawah MCU — TIDAK di-require sebagai anchor; keranjang ter-require di shot lebar lain via staging world.ts).",
    speakingActor: { id: "adi", pos: ADI_TENGAH_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menatap_kamera_pained" },
  },
  {
    id: 6, label: "Narator — Anak Berlari Mengejar", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(6),
    beatIntent: "VO NARATOR (S6): wide dari belakang Adi — anak kecil (scale 0,85, baju kuning #c8a832) BERLARI dari utara mengejar Adi (run, stride 0,7). Adi di depan (di luar frame, di-stage juga — harmless).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { anak_kecil: "berlari_neutral" },
    passiveActors: [{ id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 }],
  },
  {
    id: 7, label: "Anak — Menarik Baju Adi", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(7),
    beatIntent: "ANAK (S7, L7 [nervous] — line diucapkan ADI sebagai reaksi, anak TIDAK bicara): two-shot Adi + anak — anak menarik ujung baju BIRU Adi (pose two_hand_hold + jarak 0,85 m; rig tanpa pose 'pull'); Adi menoleh kaget. Mulut anak TERTUTUP.",
    speakingActor: { id: "adi", pos: ADI_TENGAH_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menoleh_shock", anak_kecil: "menarik_baju_nervous" },
    passiveActors: [{ id: "anak_kecil", pos: ANAK_POS, headHeight: 1.05 }],
  },
  {
    id: 8, label: "Ibu Saksi — Masuk, Tangan ke Bahu Anak", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(8),
    beatIntent: "IBU SAKSI (S8, L8 [nervous]): MCU sisi berlawanan — ibu masuk dari selatan, tangan ke bahu anak dibaca lewat proximitas (0,7 m); Adi menonton. Ibu bicara (lip ibu_saksi).",
    speakingActor: { id: "ibu_saksi", pos: IBU_SAKSI_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_saksi: "masuk_nervous", anak_kecil: "nervous" },
    passiveActors: [{ id: "anak_kecil", pos: ANAK_POS, headHeight: 1.05 }, { id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 }],
  },
  {
    id: 9, label: "Narator — Anak Menunjuk Musala (Kesaksian Visual)", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(9),
    beatIntent: "VO NARATOR (S9): KESAKSIAN VISUAL TANPA SUARA — two-shot anak + Adi: anak menunjuk ke arah musala (selatan) + mengangguk, menoleh takut ke ibu. Narator hanya mendeskripsikan gerakan (tuning v5: narator tidak mengucapkan deduksi penonton). Musala (6,5, 4) di tepi frame — verifikasi pre-viz (residual).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { anak_kecil: "menunjuk_neutral", adi: "menonton_neutral", ibu_saksi: "menoleh_nervous" },
    passiveActors: [{ id: "anak_kecil", pos: ANAK_POS, headHeight: 1.05 }, { id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 }, { id: "ibu_saksi", pos: IBU_SAKSI_POS }],
  },
  {
    id: 10, label: "Ibu Saksi — Relay: Dia Lihat Bu Ratna", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(10),
    beatIntent: "IBU SAKSI (S10, L10): RELAY — ibu bicara + anak mengangguk membenarkan DALAM SATU FRAME: 'Dia bilang, dia lihat Bu Ratna di jendela musala.' Anak digeser ke [1,5, 1,6] supaya keduanya muat di MCU ibu (dist 2,6, fov 42). Anak TIDAK bicara (lip null).",
    speakingActor: { id: "ibu_saksi", pos: IBU_SAKSI_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_saksi: "relay_nervous", anak_kecil: "mengangguk_neutral" },
    passiveActors: [{ id: "anak_kecil", pos: [1.5, 0, 1.6], headHeight: 1.05 }, { id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 }],
  },
  {
    id: 11, label: "Kang Udin — Koroborasi Dua Saksi", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(11),
    beatIntent: "KANG UDIN (S11, L11): three-shot wide — Kang Udin masuk dari arah musala (walk utara [−1,6, 4,5] → [−1,6, 2,6]); Adi + Kang Udin + ibu/anak satu frame. Koroborasi dua saksi. TANPA speakingActor di beat ini: S11 adalah GROUP wide (4 orang, bentang 3,8 m) — model speaker tunggal gate (1 posisi, kamera u=0) tidak bisa mewakili walk-in kelompok dalam portrait 9:16; lip Kang Udin tetap ter-wire di world.ts S11 (speechLipAt kang_udin). Kamera S11 dikoreksi Fase 2 (pos [-1,0, 2,0, -7,0], fov 54 — keempatnya dalam frame, sudut maks 12,0°).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "masuk_stern", adi: "neutral", ibu_saksi: "neutral" },
    passiveActors: [{ id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 }, { id: "ibu_saksi", pos: IBU_SAKSI_POS }, { id: "anak_kecil", pos: ANAK_POS, headHeight: 1.05 }],
  },
  {
    id: 12, label: "Ibu Saksi — Keputusan Moral (S12–S14)", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(12),
    beatIntent: "IBU SAKSI (S12–S14, L12): KEPUTUSAN MORAL 3 shot — S12 CU wajah menunduk malu ('Semua orang diam waktu kertas itu dirobek'); S13 two-shot ibu menoleh ke anak, menggenggam tangan anak; S14 CU genggaman tangan + kepala ibu ('Hari ini ibu nggak mau diam lagi'). Genggaman dibaca lewat proximitas (residual rig).",
    speakingActor: { id: "ibu_saksi", pos: IBU_SAKSI_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_saksi: "menunduk_pained", anak_kecil: "neutral" },
    passiveActors: [{ id: "anak_kecil", pos: [1.5, 0, 1.6], headHeight: 1.05 }],
  },
  {
    id: 13, label: "Narator — Pak Haji Lewat (Celah 2)", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(15),
    beatIntent: "VO NARATOR (S15, L13 arahan pandang): CELAH 2 — Pak Haji lewat dari arah musala, tasbih coklat di tangan (two_hand_hold), mengangguk pelan. BISU: tanpa line, tanpa gestur bicara. Kelompok (Adi, Kang Udin, ibu, anak) di belakangnya.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_haji: "lewat_neutral" },
    passiveActors: [{ id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 }, { id: "kang_udin", pos: KANG_UDIN_POS }, { id: "ibu_saksi", pos: IBU_SAKSI_POS }, { id: "anak_kecil", pos: ANAK_POS, headHeight: 1.05 }],
  },
  {
    id: 14, label: "Narator — Macro Tasbih Pak Haji: POLOS", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(16),
    beatIntent: "VO NARATOR (S16, L14 bag. 1): PEMBALIKAN (1/2) — MACRO tasbih Pak Haji: butiran kayu BERTEKSTUR, manik ujung POLOS tanpa huruf — polosnya HARUS terbaca (bukan buram). Torso Pak Haji di belakang tasbih (tasbih tidak melayang). Offset macro [0,3, 0,25, 0,8] (~0,89 m, fov 40).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_haji: "memegang_tasbih_neutral" },
    requiredInFrameProps: ["tasbih_polos"],
  },
  {
    id: 15, label: "Narator — Macro Tasbih Adi: Huruf R", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(17),
    beatIntent: "VO NARATOR (S17, L14 ekor + L15): PEMBALIKAN (2/2) — MACRO tasbih Adi: manik ujung bentuk SAMA, huruf R kecil terukir — R HARUS terbaca (verifikasi crop 2x). Torso Adi di belakang tasbih. 'R. Hurufnya R.'",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "memegang_tasbih_neutral" },
    requiredInFrameProps: ["tasbih_r"],
  },
  {
    id: 16, label: "Adi — Menatap Tasbih, Bertanya", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(18),
    beatIntent: "ADI (S18, L16): CU sisi berlawanan — Adi menatap tasbih di tangannya (two_hand_hold), lalu ke Kang Udin. Pertanyaan terbuka karakter (bukan deduksi narator).",
    speakingActor: { id: "adi", pos: ADI_TENGAH_POS, isDialogue: true, headHeight: 1.25 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "bertanya_nervous" },
  },
  {
    id: 17, label: "Kang Udin — R... Ratna.", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(19),
    beatIntent: "KANG UDIN (S19, L17 [gasps]): CU tighter — Kang Udin menatap tasbih, lalu Adi: 'R... Ratna.' Nama terucap sebagai pikiran karakter sendiri (bukan narator). Adi di samping, tasbih di tangan.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "shock", adi: "memegang_tasbih_neutral" },
    passiveActors: [{ id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 }],
  },
  {
    id: 18, label: "Kang Udin — Ajakan ke Balai", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(20),
    beatIntent: "KANG UDIN (S20, L18): two-shot — Kang Udin menoleh ke Adi lalu ke arah balai (selatan); Adi mengangguk, tasbih di tangan. Ajakan jalan ke balai.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true, headHeight: 1.45 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "menoleh_stern", adi: "mengangguk_neutral" },
    passiveActors: [{ id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 }],
  },
  {
    id: 19, label: "Adi — Menatap Balai, Tenang (Celah 3)", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(21),
    beatIntent: "VO NARATOR (S21, L19 prediksi sidang): CELAH 3 — MCU Adi menatap ke arah balai (selatan), wajah TENANG (bukan membeku seperti Ep1); keranjang 2D di tangan. Narator VO prediksi, bukan deduksi.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menatap_balai_neutral" },
  },
  {
    id: 20, label: "Sunyi — Trio Berjalan ke Balai (S22–S24)", locationId: "jalan_kampung", mood: SIANG,
    camera: cam(24),
    beatIntent: "TANPA KATA (S22–S24, 4,8 dtk + freeze): trio berjalan ke selatan — Adi di tengah, Kang Udin di satu sisi, anak + ibu di sisi lain; god rays siang dari ATAS jatuh di jalan. S24 crane wide: trio kecil di tengah jalan, BALAI WARGA terlihat kecil di kejauhan (siluet z=22, TANPA interior). Gambar penutup: jalan yang menutup pintunya kini terbuka ke arah balai.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "berjalan_neutral", kang_udin: "berjalan_neutral", ibu_saksi: "berjalan_neutral", anak_kecil: "berjalan_neutral" },
    passiveActors: [
      { id: "adi", pos: ADI_TENGAH_POS, headHeight: 1.25 },
      { id: "kang_udin", pos: KANG_UDIN_POS },
      { id: "ibu_saksi", pos: IBU_SAKSI_POS },
      { id: "anak_kecil", pos: ANAK_POS, headHeight: 1.05 },
    ],
    requiredInFrameProps: ["balai_jauh"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Saksi Kecil yang Bicara",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  // [worldContext] — WAJIB v3.1 (anti-laziness [LEDGER_REPEAT_BLOCK]:
  // breakdown tanpa worldContext = hard FAIL di check_and_render.py).
  // Semua nilai dari data RIIL episode (site.ts seed 576516, typology
  // kampung_jawa_pekarangan; FORMAT.json look fresh_green_daylight =
  // siang terang; struktur + aset yang benar-benar dibangun di
  // world.ts/props.ts — bukan karangan). villageArchetype
  // ks_kampung_jawa_pekarangan_76516 TIDAK mengulang 2 entri terakhir
  // ledger (kampung_pinggir_hutan_kebun + unknown) — lolos repeat block.
  worldContext: {
    settingType: "jalan_kampung_siang",
    villageArchetype: "ks_kampung_jawa_pekarangan_76516",
    primaryTimeMood: "siang_terang",
    contextualStructures: [
      "Jalan kampung straight 58 m (gang 6,6 m, plaza 9,4 m z 6,6–15,1) + gapura RT di ujung utara (pilar ±2,2, obor bambu fisik di pilar timur — light pair warm, siang: tidak menyala) + vista house [-6,0,-34]",
      "Deretan rumah berpintu kayu di kedua sisi jalan (fasad |x| 4,45, plester #dfd4ba/#c5d7bd, jendela nako + atap pelana genteng) + 4 pintu berengsel (timur-1/-2, barat-1/-2: S1 setengah terbuka, S2 menutup, S3+ tertutup)",
      "Bale warung bambu di hero lot kiri [-5,75, 2,5] (tirai bambu: terangkat S1–S2, menutup S3) + musala kecil pinggir timur [6,5, 4] (pintu + jendela berjeruji menghadap jalan, menara timur-laut) + pohon besar di tikungan plaza barat [-5,2, 7]",
      "Balai jauh siluet di ujung selatan [0, 22] (vista terminus, TANPA interior — balai penuh milik Ep8/Ep10) + sumur timba warga [-7, 10,5] + bak toga pagar [-5, 13] + jemuran + tumpukan kayu di plaza timur",
      "Panel langit pucat di atas plaza (light pair cool — siang: panel langit, bukan cahaya bulan) + 6 cone createLightBeam eksplisit dari ATAS (sunAz 135, sunEl 62, opacity 0,10, to.y=0, built-in sunRays OFF — audit fix v6 mengganti plane shaft opacity 0,5)",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal biru, CC0 terverifikasi Ep1, placeCC0Model — 2 pasang: warung + musala)",
      "asphalt_02 (AmbientCG PBR — permukaan jalan kampung)",
      "clay_plaster (AmbientCG PBR — dinding rumah + vista house)",
      "clay_roof_tiles_02 (AmbientCG PBR — atap pelana genteng)",
      "concrete_moss (AmbientCG PBR — plinth/pavement)",
      "bamboo_wall (AmbientCG PBR — dinding bale warung)",
      "brown_planks_05 (AmbientCG PBR — pintu kayu + lantai)",
      "brick_moss_001 (AmbientCG PBR — dinding musala)",
      "corrugated_iron (AmbientCG PBR — atap warung)",
    ],
    newAssetsAdded: [
      "Tasbih polos set (33 butir kayu bertekstur + manik ujung POLOS tanpa huruf — createTasbihPolos di props.ts)",
      "Tasbih R set (33 butir kayu bertekstur + manik ujung berhuruf R terukir, initialRTex Georgia serif — createTasbihR di props.ts)",
      "Keranjang kerupuk set (anyaman bertekstur + 3 kerupuk di atas — createKeranjangKerupuk di props.ts)",
      "Daun pintu berengsel set (panel + kenop, origin di engsel — createDaunPintu di props.ts)",
      "Bale warung + tirai bambu set (createBaleWarung di props.ts, tirai berengsel di world.ts)",
      "Musala pinggir set (pintu + jendela berjeruji + menara — createMusalaPinggir di props.ts)",
      "Gapura RT + obor set (createGapuraRT/createOborGapura di props.ts)",
      "Pohon besar + balai jauh set (createPohonBesar/createBalaiJauh di props.ts)",
      "Sumur timba + toga + jemuran + tumpukan kayu + pagar bambu set (props.ts)",
    ],
    surpriseDevices: ["tasbih_macro_polvs_R", "child_silent_testimony", "door_closing_hook", "silent_trio_walk"],
    // Papan satu-satunya: papan kayu "RT 05" di gapura (createGapuraRT
    // props.ts, ctex kayu #7c5e2d + huruf krem) = papan_kayu_cat.
    signStylesUsed: ["papan_kayu_cat"],
    roadZoningApplied: true,
  },
};

// [NARRATED_ENTITIES] — deklaratif (qa_mystery.mjs): Clue 1 = tasbih
// polos Pak Haji, debut S16 (macro, jendela BACA 3D S16 SAJA — S15
// tasbih kecil di tangan saat lewat, bukan jendela baca). Clue 2 =
// tasbih R Adi, debut S17 (macro, jendela BACA 3D S17 SAJA — S18/S20
// tasbih di tangan, bukan jendela baca). R pertama terbaca Ep6;
// artinya sebagai milik Bu Ratna baru terucap Ep9 (L17 Kang Udin).
export const NARRATED_ENTITIES = [
  {
    prop: "tasbih_polos",
    kind: "clue",
    alias: ["tasbih", "tasbih pak haji", "tasbih polos"],
    subject: "tasbih_polos",
    shots: [16],
  },
  {
    prop: "tasbih_r",
    kind: "clue",
    alias: ["tasbih", "tasbih adi", "tasbih r", "huruf r"],
    subject: "tasbih_r",
    shots: [17],
  },
];
