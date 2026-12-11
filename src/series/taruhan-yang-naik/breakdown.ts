// Taruhan yang Naik — season C Ep5 "Anak yang Difitnah" — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RIIL Fase 2
// (TOTAL 2340f, 78,00 dtk — retime dari words.json RESTITCHED;
// 156 kata script; kata terakhir "Ratna?" f2288; shot di-jangkar ulang
// ke words.json restitched, bukan scale uniform — lihat story.ts).
//
// CERITA (kanon v6, BIBLE season C): Hari 2 siang, balai warga —
// pemilik kontrakan mengancam mengusir ayah angkat Adi + Adi (nunggak
// 2 bulan, ditanam Ep2) bila Adi terbukti bersalah; warga terbelah dua
// kelompok soal Bu Ratna (Ibu 1 curiga kenapa Bu Ratna buru-buru
// bubarin pengajian, Ibu 2 membela citra dermawan Bu Ratna); Bu Ratna
// berkata "Saya yang paling tahu" (ironi: dia memang yang ambil);
// Pak RT menegaskan sidang TIDAK dimajukan — tetap Hari 3 jam 19:00,
// putusan berdasarkan bukti; Adi berjanji di depan ayahnya ("Aku
// buktikan, Yah") lalu bertanya ke penonton: percaya Adi atau Bu
// Ratna? Jumlah uang TIDAK disebut. Sidang final HANYA Ep10.
//
// MISTERI (pola penutup Rajab): Clue 1 surat kontrakan DILIHAT
// (S1 di tangan pemilik + S4 macro, kop + stempel + lipatan
// BERTEKSTUR, TANPA angka tunggakan) + warga terbelah DILIHAT
// (S18 wide, kiri ragu / kanan percaya — dibaca lewat ekspresi,
// bukan profil duduk); teori pertama "Adi yang ngambil" masih hidup
// dan diperkuat (ancaman usir + pembelaan Bu Ratna); bantahan visual
// DITUNDA ke Ep10 (tasbih berinisial R + saksi anak kecil); TIDAK ADA
// clue baru soal baju di sini — bukti baju biru hanya 1x di Ep4
// (flashback 1 dtk, tanpa narasi); saksi palsu Ep4 bohong soal WAKTU
// (Adi jam 17:30 masih di warung), bukan soal warna baju (fix v6).
// CTA 1 pertanyaan Adi (L16) mengarah ke pihak yang sudah ada, tanpa fakta baru.
//
// SITEPLAN (L124) — DIPAKAI: roll `plan_site.mjs` typology
// `kampung_betawi_pinggir_kota`, seed 560426, street variable_width
// 50 m, hero lot KIRI z=2 (lot jalan, BUKAN balai), vista house
// [6,0,-30], staging mid, light pair "lampu minyak di teras" /
// "cahaya bulan di kali kecil" (keduanya dibaca SIANG: lampu minyak
// fisik TIDAK menyala, air selokan memantul langit dingin).
// Street digeser +14 m timur (world.ts) supaya tidak menabrak balai.
//
// GEOMETRY — TERUKUR dari world.ts (bukan estimasi): balai
// x -5..+5.5, z -16.5..-7, dinding y 0–3.1, atap pelana bubung
// ~4.3; lantai balai top y 0.06 (ubin terakota); teras z -7..-4.5
// top y 0.06 flush; halaman tanah z -4.5..-0.5 y 0.0; 1 anak tangga
// 0.06. Podium: dais x -2.2..2.2, z -16.5..-14.0, top y 0.12
// (dais HANYA 0.06 m — koreksi terukur world builder: dais 0.25 m
// mengangkat kepala Pak RT ke ~1.75 m, nyaris terpotong di S16 CU;
// "podium" dibaca dari meja pidato 1.05 m); meja pidato [0,-14.5];
// Pak RT [0,-15] (y 0.12, di atas dais).
//
// KEPUTUSAN TERUKUR LAIN (world.md): Ibu 1 / Ibu 2 BERDIRI di semua
// shot (pembicara yang bangkit); warga lain DUDUK di tikar (mode
// "sit" — pinggul ~0.11 m, cocok tikar; bangku 0.45 m di sisi
// dinding KOSONG supaya tidak menembus torso duduk). Surat 3D
// HANYA S1 + S4 (S5/S6 surat sudah diturunkan; tanpa HeldProp 2D
// custom). Expr "angry" TIDAK ADA di union Expr rig — pemilik
// memakai "stern". S18 terbelah dibaca lewat ekspresi (kiri "shock",
// kanan "neutral"); bodySide tak dukung sit. S21: Pak RT + Bu Ratna
// + Ibu 2 di luar frame (di luar half-FOV 16°) — tetap di-stage.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  BALAI_POS,
  PINTU_POS,
  PEMILIK_POS,
  AYAH_POS,
  ADI_POS,
  PAK_RT_POS,
  BU_RATNA_POS,
  IBU1_POS,
  IBU2_POS,
  WARGA_POS,
  SURAT_POS,
  JENDELA_POS,
} from "./story";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — story.ts; world.ts
// memakai nilai yang sama, literal; breakdown TIDAK redeclare posisi
// story.ts. Posisi di bawah ini hanya ada di world.ts — dideklarasikan
// di sini dengan nilai literal yang sama.
// ---------------------------------------------------------------------------
export const MEJA_PODIUM_POS: V3 = [0, 0.12, -14.5]; // Meja pidato kayu jati + plat kuningan, di atas dais.
export const TEKO_POS: V3 = [0.35, 1.17, -14.5]; // Teko tanah di atas meja podium.
export const GELAS_1_POS: V3 = [0.19, 1.17, -14.38]; // Gelas kaca 1 di atas meja podium (lokal teko x -0.16, z +0.12).
export const GELAS_2_POS: V3 = [0.29, 1.17, -14.38]; // Gelas kaca 2 di atas meja podium (lokal teko x -0.06, z +0.12).
export const KERANJANG_POS: V3 = [-0.1, 0.06, -11.7]; // Keranjang kerupuk tegak di samping kaki Adi (3 kerupuk di atas).
export const SANDAL_ADI_POS: V3 = [1.0, 0.06, -7.6]; // Sepasang sandal Adi (Mint GLB biru, kid 0,15 m) di ambang pintu.
export const PAPAN_POS: V3 = [3.6, 0.06, -16.38]; // Papan pengumuman di dinding utara ("SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA").
export const BANGKU_BARAT_POS: V3 = [-4.55, 0.06, -9.5]; // Bangku kayu barat (sarung lipat di satu ujung), sisi dinding, KOSONG.
export const BANGKU_TIMUR_POS: V3 = [5.05, 0.06, -9.5]; // Bangku kayu timur, sisi dinding, KOSONG.
export const SELOKAN_POS: V3 = [0.25, 0, -1.5]; // Selokan terbuka + air + papan (signature SitePlan sig_selokan_terbuka_papan).
export const TENDA_POS: V3 = [3.5, 0, -3.2]; // Tenda hajatan loreng biru-putih (signature), halaman tenggara.
export const SPANDUK_POS: V3 = [0, 2.62, -6.88]; // Spanduk "MUSYAWARAH WARGA / RT 05" di atas pintu (signature).
export const LAMPU_MINYAK_POS: V3 = [1.6, 1.9, -6.9]; // Lampu minyak fisik di dinding teras (siang: TIDAK menyala, tanpa PointLight).
export const TIKAR_KIRI_DEPAN_POS: V3 = [-3.25, 0.06, -12.2];
export const TIKAR_KIRI_BELAKANG_POS: V3 = [-3.25, 0.06, -13.8];
export const TIKAR_KANAN_DEPAN_POS: V3 = [3.25, 0.06, -12.2];
export const TIKAR_KANAN_BELAKANG_POS: V3 = [3.25, 0.06, -13.8];
// Re-export story positions so the world audit can corroborate them.
export { BALAI_POS, PINTU_POS, PEMILIK_POS, AYAH_POS, ADI_POS, PAK_RT_POS, BU_RATNA_POS, IBU1_POS, IBU2_POS, WARGA_POS, SURAT_POS, JENDELA_POS };

export const LOCATIONS: LocationBible[] = [
  {
    id: "balai_warga",
    name: "Balai Warga — Siang Hari 2, 6 Zona, Taruhan Naik",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0.25, 0, -11.75] },
    worldClockTime: "13:00",
    surfaces: [
      { id: "lantai_balai", kind: "ground", topY: 0.06, xMin: -5, xMax: 5.5, zMin: -16.5, zMax: -7 },
      { id: "teras_balai", kind: "terrace", topY: 0.06, xMin: -5, xMax: 5.5, zMin: -7, zMax: -4.5 },
      { id: "halaman_tanah", kind: "ground", topY: 0, xMin: -5, xMax: 5.5, zMin: -4.5, zMax: -0.5 },
    ],
    heroProps: [
      // Balai warga adalah LOKASI (ruang), bukan prop — TIDAK
      // didaftarkan sebagai heroProp (preseden Ep2: "Ruang shell TIDAK
      // didaftarkan sebagai prop (ruang adalah lokasi)").
      // Pintu selatan (x -1.2..+1.2, y 0–2.1, daun terbuka ke teras
      // ~100°) + spanduk di atasnya (y 2.62, fasad selatan).
      { id: "pintu_balai", role: "hero", kind: "house", x: PINTU_POS[0], y: 0, z: PINTU_POS[2], radius: 1.2, height: 2.1, explicitColor: "#7a5a3a", shots: "always" },
      // Dais podium (top y 0.12 — HANYA 0.06 m di atas lantai;
      // koreksi terukur, lihat header). Pak RT berdiri di atasnya.
      { id: "podium_balai", role: "hero", kind: "prop", x: 0, y: 0.06, z: -15.25, radius: 2.2, height: 0.12, explicitColor: "#a85c40", shots: "always" },
      // Meja pidato kayu jati + plat kuningan (1.16 m lebar, 1.05 m
      // tinggi) di atas dais; teko + 2 gelas di atasnya (support).
      { id: "meja_podium", role: "hero", kind: "prop", x: MEJA_PODIUM_POS[0], y: 0.12, z: MEJA_PODIUM_POS[2], radius: 0.58, height: 1.05, explicitColor: "#7a5a3a", support: { relation: "on-top-of", targetId: "podium_balai" }, shots: "always" },
      // Surat kontrakan (HERO — CLUE 1): kertas BERTEKSTUR (kop
      // "SURAT KONTRAKAN" + stempel merah "RT 05" + lipatan + garis
      // tanda tangan); JUMLAH tunggakan TIDAK tertulis/tidak terbaca
      // (kanon v5: Rp500.000 hanya Bu Ratna yang tahu, baru disebut
      // Ep10). 3D HANYA S1 (di tangan pemilik) + S4 (macro); S5/S6
      // surat sudah diturunkan. Jendela BACA: S4 macro.
      { id: "surat_kontrakan", role: "hero", kind: "prop", x: SURAT_POS[0], y: 1.1, z: SURAT_POS[2], radius: 0.11, height: 0.3, explicitColor: "#f2ead8", shots: [1, 4] },
      // Keranjang kerupuk tegak (3 kerupuk bertekstur di atas) di
      // samping kaki Adi — S19 janji Adi, keranjang di kakinya.
      { id: "keranjang_kerupuk", role: "hero", kind: "prop", x: KERANJANG_POS[0], y: 0.06, z: KERANJANG_POS[2], radius: 0.19, height: 0.25, explicitColor: "#c8a86a", shots: "always" },
      // Sandal Adi (Mint GLB biru, kid 0,15 m, terverifikasi CC0 via
      // Ep1 + LICENSES.md) di ambang pintu + fallback prosedural
      // biru bila GLB hilang. BUKAN silver slide.
      { id: "sandal_adi_biru", role: "hero", kind: "prop", x: SANDAL_ADI_POS[0], y: 0.06, z: SANDAL_ADI_POS[2], radius: 0.1, height: 0.03, explicitColor: "#1c5fa8", shots: "always" },
      // Papan pengumuman di dinding utara: "SIDANG WARGA / HARI 3 —
      // JAM 19.00 / BALAI WARGA" (teks terbaca, bukan placeholder).
      { id: "papan_pengumuman", role: "hero", kind: "prop", x: PAPAN_POS[0], y: 0.06, z: PAPAN_POS[2], radius: 0.43, height: 2.0, explicitColor: "#e8dcc0", shots: "always" },
      // Jendela tinggi utara (x -3.5..3.5, y 2.0–2.8) — god rays
      // masuk DARI ATAS lewat sini; + 2 jendela tinggi timur
      // (x 5.5, y 2.1–2.8, z -13/-15). Cahaya TIDAK PERNAH dari tanah.
      // Radius 0.6 = jejak XZ di dinding (preseden Ep2 jendela_atas),
      // BUKAN lebar bentang 7 m.
      { id: "jendela_tinggi_balai", role: "hero", kind: "prop", x: JENDELA_POS[0], y: 2.4, z: JENDELA_POS[2], radius: 0.6, height: 0.8, explicitColor: "#e0d4ba", shots: "always" },
      // 4 tikar pandan (2.6 × 1.6 m) — warga duduk di atasnya
      // (mode "sit", pinggul ~0.11 m).
      { id: "tikar_warga_kiri_depan", role: "hero", kind: "prop", x: TIKAR_KIRI_DEPAN_POS[0], y: 0.06, z: TIKAR_KIRI_DEPAN_POS[2], radius: 1.3, height: 0.02, explicitColor: "#c8a86a", shots: "always" },
      { id: "tikar_warga_kiri_belakang", role: "hero", kind: "prop", x: TIKAR_KIRI_BELAKANG_POS[0], y: 0.06, z: TIKAR_KIRI_BELAKANG_POS[2], radius: 1.3, height: 0.02, explicitColor: "#c8a86a", shots: "always" },
      { id: "tikar_warga_kanan_depan", role: "hero", kind: "prop", x: TIKAR_KANAN_DEPAN_POS[0], y: 0.06, z: TIKAR_KANAN_DEPAN_POS[2], radius: 1.3, height: 0.02, explicitColor: "#c8a86a", shots: "always" },
      { id: "tikar_warga_kanan_belakang", role: "hero", kind: "prop", x: TIKAR_KANAN_BELAKANG_POS[0], y: 0.06, z: TIKAR_KANAN_BELAKANG_POS[2], radius: 1.3, height: 0.02, explicitColor: "#c8a86a", shots: "always" },
      // 2 bangku kayu (2.2 m) di sisi dinding — KOSONG (bangku 0.45 m
      // akan menembus torso warga duduk, jadi warga duduk di tikar).
      { id: "bangku_balai_barat", role: "hero", kind: "prop", x: BANGKU_BARAT_POS[0], y: 0.06, z: BANGKU_BARAT_POS[2], radius: 1.1, height: 0.48, explicitColor: "#8a6a42", shots: "always" },
      { id: "bangku_balai_timur", role: "hero", kind: "prop", x: BANGKU_TIMUR_POS[0], y: 0.06, z: BANGKU_TIMUR_POS[2], radius: 1.1, height: 0.48, explicitColor: "#8a6a42", shots: "always" },
      // Teko tanah + 2 gelas kaca di atas meja podium (support
      // on-top-of meja_podium — vertikal, gate XZ-only tidak bisa
      // lihat pasangan ini sebagai tabrakan).
      { id: "teko_air", role: "hero", kind: "prop", x: TEKO_POS[0], y: 1.17, z: TEKO_POS[2], radius: 0.09, height: 0.25, explicitColor: "#a85c40", support: { relation: "on-top-of", targetId: "meja_podium" }, shots: "always" },
      // Signature SitePlan (3 "only here"): selokan terbuka + air +
      // papan (z -1.5, halaman) — selokan LINEAR 8 m sepanjang X,
      // radius 1.0 = jejak melintang (lebar ~0.7 m + margin), bukan
      // lingkaran 4 m; tenda hajatan loreng biru-putih
      // (halaman tenggara); spanduk acara warga di atas pintu.
      { id: "selokan_terbuka", role: "hero", kind: "prop", x: SELOKAN_POS[0], y: 0, z: SELOKAN_POS[2], radius: 1.0, height: 0.35, explicitColor: "#9a938a", shots: "always" },
      { id: "tenda_hajatan", role: "hero", kind: "prop", x: TENDA_POS[0], y: 0, z: TENDA_POS[2], radius: 1.65, height: 2.6, explicitColor: "#305a77", shots: "always" },
      { id: "spanduk_acara_warga", role: "hero", kind: "prop", x: SPANDUK_POS[0], y: 2.62, z: SPANDUK_POS[2], radius: 1.2, height: 0.9, explicitColor: "#305a77", shots: "always" },
      // Lampu minyak fisik di dinding teras (light pair warm) —
      // siang: TIDAK menyala, tanpa PointLight. Pasangan cool:
      // permukaan air selokan (pantul langit siang yang dingin).
      { id: "lampu_minyak_teras", role: "hero", kind: "lantern", x: LAMPU_MINYAK_POS[0], y: 1.9, z: LAMPU_MINYAK_POS[2], radius: 0.06, height: 0.4, explicitColor: "#8a6d2a", shots: "always" },
    ],
    ambientProps: [
      // [LIVED_IN_DENSITY]: 2 gelas kaca di atas meja podium
      // (support on-top-of meja_podium) + sarung lipat di ujung
      // bangku barat (posisi lokal bangku, lihat props.ts).
      { id: "gelas_air_1", role: "ambient", kind: "prop", x: GELAS_1_POS[0], y: 1.17, z: GELAS_1_POS[2], radius: 0.03, height: 0.07, explicitColor: "#cfe4ee", support: { relation: "on-top-of", targetId: "meja_podium" } },
      { id: "gelas_air_2", role: "ambient", kind: "prop", x: GELAS_2_POS[0], y: 1.17, z: GELAS_2_POS[2], radius: 0.03, height: 0.07, explicitColor: "#cfe4ee", support: { relation: "on-top-of", targetId: "meja_podium" } },
    ],
    baseMaterialPalette: [
      { id: "plester_balai", albedoHex: "#e0d4ba", roughness: 0.9 },
      { id: "ubin_terakota", albedoHex: "#a85c40", roughness: 0.55 },
      { id: "kayu_jati_podium", albedoHex: "#7a5a3a", roughness: 0.75 },
      { id: "kertas_surat", albedoHex: "#f2ead8", roughness: 0.9 },
      { id: "tikar_pandan", albedoHex: "#c8a86a", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Dais podium HANYA 0.06 m (top y 0.12): Pak RT berdiri di atasnya — kepala ~1.54 m (bukan 1.48 default). Dais 0.25 m GAGAL (kepala ~1.75 m, nyaris terpotong di S16 CU half-height 0.64 m).",
      "Surat 3D HANYA S1 + S4 (world.ts: surat.visible = shotId === 1 || shotId === 4): S5/S6 surat sudah diturunkan — TIDAK BOLEH muncul di tangan pemilik saat gestikulasi. S4 macro: pemilik di BELAKANG kertas (bukan di antara kamera dan subjek — L-035).",
      "S21 wide sunyi: Pak RT + Bu Ratna + Ibu 2 di LUAR frame (di luar half-FOV 16°) — tetap di-stage; 'sunyi' dibaca dari Adi + ayah + pemilik + Ibu 1 + deret kiri yang terlihat. JANGAN tambah aktor/pindah kamera supaya mereka masuk frame.",
      "S18 wide terbelah: split dibaca lewat EKSPRESI (kiri 'shock' ragu, kanan 'neutral' mengangguk) — BUKAN profil duduk (bodySide tak dukung sit; warga duduk digambar menghadap depan). Ibu 1 vs Ibu 2 berdiri di sisi berlawanan sebagai jangkar split.",
      "S2/S18 wide dari podium menghadap SELATAN (cross-axis) + S21 dari timur menghadap BARAT — kamera TIDAK BOLEH menghadap utara di shot ini (duplikasi S1/S7).",
      "God rays: 5 cone beam createLightBeam dari jendela utara (3: x -1.2/0/1.2, y 2.4, z -16.4 -> lantai z -14.7) + timur (2: x 5.45, y 2.45, z -13/-15 -> lantai x 3.75), to lantai y=0, opacity 0.10–0.12 (FIX v6 / root fix 2026-12-11 — plane shaft lama DIGANTI). Matahari sunEl 55, sunAz 100, godRaysOpacity 0.7 di SEMUA shot siang (core clamp 0.14). Cahaya TIDAK PERNAH dari tanah/lantai.",
      "S22 MACRO tangan Adi terkatup (KOSONG) HARUS memenuhi frame dengan jelas — kedua tangan Adi BERTEKSTUR (kulit + kuku + lipatan jari), pose two_hand_hold dari S19, target y 0,59 (KOREKSI TERUKUR 2026-12-11); BUKAN baju biru (fix v6 — bukti baju biru hanya 1x di Ep4).",
      "S4 macro surat: kop + stempel + lipatan HARUS terbaca; JUMLAH tunggakan TIDAK BOLEH terbaca (jangan tulis angka di surat).",
      "Papan pengumuman HARUS bertuliskan 'SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA' — bukan teks placeholder/kosong.",
      "Pemilik kontrakan SATU-SATUNYA yang melangkah di episode ini (S1, satu langkah pendek dari pintu); Adi TIDAK jalan (berdiri di tempat saat berjanji S19–S20). Tidak ada stride/gait lain yang perlu di-cap.",
      "Jam di lokasi ini (bila ada) HARUS ~13:00 (siang) — sinkron worldClockTime 13:00.",
      "Street +14 m timur (x ~11–17): dinding timur balai (x 5.5) berjarak ~3.35 m dari rumah deret barat. Balai TIDAK di hero lot (hero lot kiri z 2 = lot jalan).",
    ],
    hazardCorridors: [
      // [V3.2_ROAD_ZONING] — jalan kampung (createVillageStreet,
      // variable_width 50 m, digeser +14 m timur di world.ts):
      // carriageway sepanjang Z, z -25..+25, pusat x 14 (dunia).
      // halfWidth 2,75 = LEBAR MAKSIMUM leg tengah (cap builder
      // variable_width: halfWidth = clamp(w/2, 1,5, 2,75); leg
      // masuk 1,5–1,9, leg tengah sampai 2,75) — amplop konservatif,
      // bukan angka ukur leg per leg. TIDAK ADA bangunan di
      // dalamnya: dinding timur balai (x 5,5) berjarak 5,75 m dari
      // tepi carriageway (x 11,25); hero lot kiri z 2 adalah lot
      // PINGGIR jalan (lokal x ≈ -5,4..-6,1 → dunia ≈ 7,9–8,6),
      // di luar carriageway.
      { id: "jalan_kampung_carriageway", axis: "x", centerCoord: 14, halfWidth: 2.75 },
      // Selokan terbuka (signature SitePlan): parit 8 m sepanjang
      // X di tepi selatan halaman, z -1,5, lebar ~0,7 m — koridor
      // bahaya terbuka, tidak ada struktur/bangunan di atasnya.
      { id: "selokan_terbuka", axis: "z", centerCoord: -1.5, halfWidth: 0.35 },
    ],
  },
];

const SIANG = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Kalau Tidak Terbukti, Keluar!", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [0.5, 1.5, -5.6], look: [0.2, 1.3, -11.8], fov: 50, roll: 0 }, // S1 wide hook u=0 (KOREKSI INTEGRASI ronde 2: teras, f50 — ambang pintu f58 gagal [SPEAKER_FRAMING] fov>54)
    beatIntent: "HOOK detik 0–3 (S1): pemilik kontrakan (v3) '[angry] Kalau tidak terbukti, keluar dari kontrakan saya!' — NOL tulisan di layar f0–90. Wide balai dari pintu: pemilik di kanan mengacungkan surat, ayah menunduk di kiri, Adi membeku di tengah; ketiganya dalam satu frame.",
    speakingActor: { id: "pemilik_kontrakan", pos: PEMILIK_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pemilik_kontrakan: "mengancam_point", ayah: "menunduk_nervous", adi: "membeku_shock" },
    passiveActors: [{ id: "ayah", pos: AYAH_POS }, { id: "adi", pos: ADI_POS, headHeight: 1.25 }],
    requiredInFrameProps: ["surat_kontrakan"],
  },
  {
    id: 2, label: "Narator — Hari Kedua, Pengajian Terancam Bubar", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [0, 1.7, -6], look: [0.2, 1.3, -12.5], fov: 61, roll: 0 }, // S2 wide kerumunan u=0 (KOREKSI INTEGRASI: dari teras menghadap utara — dari podium tidak memuat jangkar; f61 2026-12-11: S1->S2 kontras size 1,36 — SHOT_CONTRAST hijau; beat narator VO, batas fov 54 tidak berlaku)
    beatIntent: "VO NARATOR (S2): 'Hari kedua, siang. Balai warga penuh sesak, tapi pengajian terancam bubar.' — wide kerumunan dari TERAS menghadap UTARA (podium): balai penuh sesak, warga duduk dua sisi, god rays dari jendela tinggi di depan. Semua diam — mulut tertutup.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pemilik_kontrakan: "idle_stern", ayah: "menunduk_nervous", adi: "membeku_shock" },
    passiveActors: [{ id: "pemilik_kontrakan", pos: PEMILIK_POS }, { id: "ayah", pos: AYAH_POS }, { id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "ibu_ibu_1", pos: IBU1_POS }, { id: "ibu_ibu_2", pos: IBU2_POS }, { id: "bu_ratna", pos: BU_RATNA_POS }],
  },
  {
    id: 3, label: "Ayah Memohon — Nunggak Dua Bulan", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [-1.5, 1.41, -8.9], look: [-0.79, 1.32, -11.5], fov: 42, roll: 0 }, // S3 ayah MCU u=0
    beatIntent: "AYAH (S3–S4): '[nervous] Pak, saya sudah nunggak dua bulan. Anak saya nggak salah, Pak.' — S3 ayah MCU (menunduk, tangan meremas sarung); S4 MACRO surat kontrakan (ayah VO, pemilik di BELAKANG kertas — L-035). Surat = Clue 1, terbaca di S4.",
    // speakingActor.id = "ayah_angkat" = SHOTS S3 subject (story.ts);
    // speaker di words.json = "ayah" (alias yang sama).
    speakingActor: { id: "ayah_angkat", pos: AYAH_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ayah: "memohon_nervous", pemilik_kontrakan: "idle_stern" },
    passiveActors: [{ id: "pemilik_kontrakan", pos: PEMILIK_POS }],
    // TANPA requiredInFrameProps di beat ini: surat dibaca di S4 macro
    // (qa_mystery CLUE_READABILITY via kamera RIIL S4), bukan di S3 MCU.
  },
  {
    id: 4, label: "Pemilik Menutup Pintu Damai", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [2.4, 1.4, -8.4], look: [1.34, 1.32, -11], fov: 42, roll: 0 }, // S5 pemilik MCU u=0
    beatIntent: "PEMILIK (S5–S6): '[angry] Saya tidak peduli. Besok malam, kalau dia salah, kalian berdua keluar!' — S5 MCU (tangan teracung ke pintu, surat di tangan satunya); S6 CU tighter sisi berlawanan. Surat 3D SUDAH diturunkan di S5/S6 (hanya S1 + S4).",
    speakingActor: { id: "pemilik_kontrakan", pos: PEMILIK_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pemilik_kontrakan: "mengancam_point" },
  },
  {
    id: 5, label: "Narator — Sidang Tinggal Satu Hari Lagi", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [0, 1.6, -8.5], look: [-0.2, 1.4, -15], fov: 52, roll: 0 }, // S7 wide balai u=0 (KOREKSI INTEGRASI ronde 2: look -0,2 — ayah -0,85 -> -0,73 lolos [EDGE_CROP])
    beatIntent: "VO NARATOR (S7): 'Sidang tinggal satu hari lagi. Besok jam tujuh malam.' — CELAH 1 (tuning v5): fakta + celah terbuka, penonton diajak menghitung mundur. Wide balai dari pintu menghadap podium: Pak RT di depan, warga dua sisi. Semua diam.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tenang_podium", pemilik_kontrakan: "idle_stern", ayah: "menunduk_nervous", adi: "membeku_shock" },
    passiveActors: [{ id: "pemilik_kontrakan", pos: PEMILIK_POS }, { id: "ayah", pos: AYAH_POS }, { id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "ibu_ibu_1", pos: IBU1_POS }, { id: "ibu_ibu_2", pos: IBU2_POS }, { id: "bu_ratna", pos: BU_RATNA_POS }],
  },
  {
    id: 6, label: "Ibu 1 Curiga — Kok Bu Ratna Buru-Buru?", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [-1.61, 1.4, -10.4], look: [-0.89, 1.32, -13], fov: 42, roll: 0 }, // S8 ibu 1 MCU u=0
    beatIntent: "IBU-IBU 1 (S8–S9): '[curious] Tapi kok Bu Ratna buru-buru bubarin pengajian... padahal dia bendahara?' — S8 MCU (angkat bahu bingung — pose shrug, menoleh ke Bu Ratna, ragu); S9 wider + Ibu 2 (Ibu 1 berbisik ke Ibu 2 — pose gossip_whisper, dua wajah: ibu 1 ragu, ibu 2 mulai bereaksi). 'Kok' diucapkan KARAKTER (keraguan warga) — dibolehkan. Warga mulai terbelah lewat wajah.",
    speakingActor: { id: "ibu_ibu_1", pos: IBU1_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_ibu_1: "ragu_menoleh", ibu_ibu_2: "mulai_bereaksi" },
    passiveActors: [{ id: "ibu_ibu_2", pos: IBU2_POS }],
  },
  {
    id: 7, label: "Ibu 2 Membela — Bu Ratna Itu Dermawan", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [2, 1.4, -10.9], look: [0.94, 1.32, -13.5], fov: 42, roll: 0 }, // S10 ibu 2 MCU u=0
    beatIntent: "IBU-IBU 2 (S10–S11): '[angry] Jangan asal tuduh! Bu Ratna itu dermawan... tiap minggu sedekah!' — S10 MCU (tangan di dada, membela); S11 CU tighter sisi berlawanan. Citra dermawan Bu Ratna diucapkan pendukungnya — teori pertama diperkuat.",
    speakingActor: { id: "ibu_ibu_2", pos: IBU2_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_ibu_2: "membela_tegas" },
  },
  {
    id: 8, label: "Bu Ratna — Saya yang Paling Tahu", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [1.11, 1.4, -11.2], look: [1.8, 1.32, -13.8], fov: 42, roll: 0 }, // S12 Bu Ratna MCU u=0
    beatIntent: "BU RATNA (S12–S13): '[sighs] Saya juga sedih. Tapi kotak amal itu yang pegang saya tiap hari. Saya yang paling tahu.' — S12 MCU (berdiri, tangan di dada — akimbo, wajah prihatin yang dipentaskan); S13 CU tighter, lengan terlipat (pose arms_crossed — sinis, 'saya yang paling tahu'), mata menatap warga (bukan kamera). Ironi dramatis: dia memang yang paling tahu — dia yang ambil — tapi tidak diucapkan.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "prihatin_dipentaskan_smug" },
  },
  {
    id: 9, label: "Pak RT Menenangkan — Sidang Tidak Dimajukan", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [1.21, 1.4, -12.4], look: [0.14, 1.32, -15], fov: 42, roll: 0 }, // S14 Pak RT MCU u=0
    beatIntent: "PAK RT (S14–S15): '[exhales] Tenang semua. Sidang tidak dimajukan. Besok jam tujuh, di balai ini.' — S14 MCU di podium (tangan terangkat menenangkan); S15 wider (Pak RT + baris warga di belakangnya mendengarkan). Otoritas yang menenangkan, bukan yang menghakimi. Pak RT di atas dais 0.06 m (kepala ~1.54 m).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, headHeight: 1.54, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "menenangkan_tegas" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_POS, headHeight: 1.54 }],
  },
  {
    id: 10, label: "Pak RT — Putusan Berdasarkan Bukti", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [-1, 1.4, -13.15], look: [-0.12, 1.32, -15], fov: 38, roll: 0 }, // S16 Pak RT CU u=0
    beatIntent: "PAK RT (S16–S17): 'Putusan saya nanti berdasarkan bukti. Bukan teriakan, bukan gosip.' — S16 CU (tatapan lurus ke warga); S17 wider sisi berlawanan (Pak RT + balai di belakangnya). Perubahan ukuran shot di tengah line = perubahan visual tiap ~3 dtk.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, headHeight: 1.54, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tegas_lurus" },
  },
  {
    id: 11, label: "Warga Terbelah — Sebagian Ragu, Sebagian Percaya", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [0, 1.8, -5], look: [0, 1.2, -13], fov: 56, roll: 0 }, // S18 wide terbelah u=0 (KOREKSI INTEGRASI: dari teras menghadap utara — dari podium split tidak terbaca)
    beatIntent: "VO NARATOR (S18): 'Warga mulai terbelah. Sebagian mulai ragu pada Bu Ratna, sebagian masih percaya.' — wide terbelah dari TERAS menghadap UTARA: dua kelompok TERPISAH jelas — kiri menatap Bu Ratna dengan ragu (expr 'shock'), kanan mengangguk ke Bu Ratna (expr 'neutral'). Jangan campur jadi satu kerumunan netral. Semua diam.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pemilik_kontrakan: "idle_stern", ayah: "menunduk_nervous", adi: "pained", ibu_ibu_1: "ragu", ibu_ibu_2: "percaya", bu_ratna: "smug", pak_rt: "tenang" },
    passiveActors: [{ id: "pemilik_kontrakan", pos: PEMILIK_POS }, { id: "ayah", pos: AYAH_POS }, { id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "ibu_ibu_1", pos: IBU1_POS }, { id: "ibu_ibu_2", pos: IBU2_POS }, { id: "bu_ratna", pos: BU_RATNA_POS }, { id: "pak_rt", pos: PAK_RT_POS, headHeight: 1.54 }],
  },
  {
    id: 12, label: "Adi Berjanji — Aku Nggak Ngambil", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [-0.22, 1.17, -9.8], look: [-0.46, 1.09, -12], fov: 40, roll: 0 }, // S19 Adi MCU u=0
    beatIntent: "ADI (S19): '[nervous] Yah... aku nggak ngambil. Aku janji.' — Adi MCU menatap ayahnya (bukan kamera), suara gemetar, kedua tangan terkatup di depan dada (pose two_hand_hold — janji bersungguh-sungguh), keranjang kerupuk di samping kaki. Ayah diam — mulut tertutup.",
    speakingActor: { id: "adi", pos: ADI_POS, headHeight: 1.25, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "gemetar_janji", ayah: "mendengar_nervous" },
  },
  {
    id: 13, label: "Janji di Depan Ayah — Aku Buktikan", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [2.2, 1.32, -11.75], look: [-0.6, 1.25, -11.75], fov: 44, roll: 0 }, // S20 two-shot u=0 (KOREKSI INTEGRASI 2026-12-11: kamera samping dari TIMUR — twoShotDialogue dari selatan menutup Adi 100% kepala; ayah -0,38 / Adi +0,41 NDC)
    beatIntent: "ADI (S20): 'Aku buktikan, Yah.' — two-shot Adi + ayah: ayah meletakkan tangan di bahu Adi; janji di depan ayahnya, bukan pidato ke kamera. Satu-satunya sentuhan di episode ini.",
    speakingActor: { id: "adi", pos: ADI_POS, headHeight: 1.25, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "janji_tegas", ayah: "tangan_di_bahu" },
    passiveActors: [{ id: "ayah", pos: AYAH_POS }],
  },
  {
    id: 14, label: "Wide Sunyi — Seluruh Kampung Menahan Napas", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [5.2, 1.85, -11.5], look: [-0.75, 1.2, -11.7], fov: 54, roll: 0 }, // S21 wide sunyi u=0 (KOREKSI FIX-5 2026-12-11: craneSweepShot — titik TENGAH crane y 1,85 / fov 54; start y 2,1 f56 → end y 1,6 f52; kamera tetap di dinding timur menghadap BARAT)
    beatIntent: "BEAT SUNYI (S21, 2,0 dtk, TANPA KATA): wide sunyi dari TIMUR menghadap BARAT (cross-axis) — kamera crane turun pelan (craneSweepShot y 2,1 → 1,6, fov 56 → 52, fokus tetap ke Adi) — semua kepala menatap Adi, tidak ada yang bergerak. Makna tersirat episode ini: seluruh kampung menahan napas menunggu bukti. Jangan isi dengan narasi. Pak RT + Bu Ratna + Ibu 2 di luar frame (di luar half-FOV 16°) — tetap di-stage.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "pained_menunggu", ayah: "menunduk_nervous", pemilik_kontrakan: "idle_stern", ibu_ibu_1: "menatap" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "ayah", pos: AYAH_POS }, { id: "pemilik_kontrakan", pos: PEMILIK_POS }, { id: "ibu_ibu_1", pos: IBU1_POS }, { id: "ibu_ibu_2", pos: IBU2_POS }, { id: "bu_ratna", pos: BU_RATNA_POS }, { id: "pak_rt", pos: PAK_RT_POS, headHeight: 1.54 }],
  },
  {
    id: 15, label: "Tangan Kosong — Bukti Apa yang Bisa Dibawa Besok?", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [-0.21, 0.64, -11.58], look: [-0.26, 0.59, -12], fov: 40, roll: 0 }, // S22 macro tangan Adi u=0 (KOREKSI TERUKUR 2026-12-11: macroInsertShot target [-0.26,0.59,-12] + offset [0.05,0.05,0.42] — revisi 2, tangan mengisi frame — tangan terkatup y 0,59; target lama y 0,95 = mulut, frame lama CU wajah; dagu keluar frame atas)
    beatIntent: "VO NARATOR (S22–S23): 'Adi cuma punya satu hari. Bukti apa yang bisa dia bawa besok?' (L14 BARU, fix v6) — S22 MACRO tangan Adi terkatup di depan dada, KOSONG, belum ada bukti (pose two_hand_hold dari S19, target y 0,59 — KOREKSI TERUKUR 2026-12-11); S23 Adi MCU menatap kamera (fourth wall): penonton diajak menebak bukti. BUKAN recall baju — bukti baju biru hanya 1x di Ep4, jangan diulang.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menatap_kamera" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.25 }],
  },
  {
    id: 16, label: "Pak RT — Besok Jam Tujuh, Sidang Final", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [1.19, 1.4, -12.4], look: [0.14, 1.32, -15], fov: 42, roll: 0 }, // S24 Pak RT MCU u=0
    beatIntent: "PAK RT (S24): 'Besok jam tujuh, sidang final. Bawa bukti.' — MCU tegas, jari teracung pelan ke arah Adi (perintah, bukan tuduhan). CELAH 3 (tuning v5): perintah + deadline.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, headHeight: 1.54, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tegas_memerintah" },
  },
  {
    id: 17, label: "CTA — Kalian Percaya Siapa? Aku, atau Bu Ratna?", locationId: "balai_warga", mood: SIANG,
    camera: { pos: [-0.22, 1.18, -9.8], look: [-0.46, 1.09, -12], fov: 40, roll: 0 }, // S25 Adi MCU u=0
    beatIntent: "ADI (S25–S26): 'Kalau kalian jadi aku, kalian percaya siapa? Aku, atau Bu Ratna?' — S25 MCU menatap kamera (fourth wall), pertanyaan moral ke penonton; S26 CU tighter + push-in sisi berlawanan, last frame = wajah Adi yang menunggu jawaban (freeze penutup 52f, vote pihak). 1 pertanyaan yang mengarah ke pihak yang sudah ada, tanpa fakta baru.",
    speakingActor: { id: "adi", pos: ADI_POS, headHeight: 1.25, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menatap_kamera_bertanya" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Taruhan yang Naik",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  // [worldContext] — WAJIB v3.1 (anti-laziness [LEDGER_REPEAT_BLOCK]:
  // breakdown tanpa worldContext = hard FAIL di check_and_render.py).
  // Semua nilai dari data RIIL episode (site.ts seed 560426,
  // typology kampung_betawi_pinggir_kota; FORMAT.json look
  // fresh_green_daylight = siang terang; struktur + aset yang
  // benar-benar dibangun di world.ts/props.ts — bukan karangan).
  // villageArchetype TIDAK mengulang 2 entri terakhir ledger
  // (kampung_pinggir_hutan_kebun + unknown) — lolos repeat block.
  worldContext: {
    settingType: "balai_warga_siang",
    villageArchetype: "ks_kampung_betawi_pinggir_kota_60426",
    primaryTimeMood: "siang_terang",
    contextualStructures: [
      "Balai warga bespoke (paviliun pemakaian pertama di season C: plester krem #e0d4ba, atap pelana genteng, jendela tinggi utara + timur, pintu selatan terbuka ~100° ke teras, podium dais 0,06 m + meja pidato kayu jati 1,05 m)",
      "Teras balai + halaman tanah + 1 anak tangga 0,06 m + 4 tikar pandan 2,6x1,6 m + 2 bangku kayu kosong di sisi dinding + papan pengumuman 'SIDANG WARGA / HARI 3 — JAM 19.00'",
      "Jalan kampung variable_width 50 m (gang 4,1 m) + reserveHeroLot kiri z 2 — lot jalan KOSONG, balai BUKAN di hero lot + vista house [6,0,-30]",
      "Selokan terbuka + papan (8 m, tepi selatan halaman) + tenda hajatan loreng biru-putih + spanduk 'MUSYAWARAH WARGA / RT 05' di atas pintu — 3 signature SitePlan",
      "Lampu minyak fisik di dinding teras (light pair warm — siang: TIDAK menyala, tanpa PointLight) + permukaan air selokan (light pair cool, pantul langit siang yang dingin)",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi, biru, CC0 terverifikasi Ep1, placeCC0Model)",
      "asphalt_02 (AmbientCG PBR — permukaan jalan kampung; fallback roadPbr SitePlan concrete_floor_damaged_01 yang tidak di-preload)",
      "clay_plaster (AmbientCG PBR — dinding vista house)",
      "clay_roof_tiles_02 (AmbientCG PBR — atap vista house)",
      "concrete_moss (AmbientCG PBR — plinth/pavement vista house + street)",
    ],
    newAssetsAdded: [
      "Surat kontrakan set (kertas bertekstur: kop + stempel merah RT 05 + lipatan, TANPA angka tunggakan — hero prop, createSuratKontrakan di props.ts)",
      "Meja podium + teko + gelas set (kayu jati + plat kuningan — createMejaPodium/createTekoAir di props.ts)",
      "Tikar pandan + bangku balai set (createTikar/createBangkuBalai di props.ts)",
      "Keranjang kerupuk balai set (3 kerupuk bertekstur di atas — createKeranjangKerupukBalai di props.ts)",
      "Papan pengumuman balai set ('SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA' — createPapanPengumumanBalai di props.ts)",
      "Selokan + tenda hajatan + spanduk acara set (3 signature SitePlan — createSelokan/createTendaHajatan/createSpandukAcara di props.ts)",
      "Balai warga set (bespoke pavilion + teras + atap pelana + jendela tinggi — world.ts)",
    ],
    surpriseDevices: ["surat_macro_clue", "tangan_kosong_macro", "wide_sunyi_tanpa_kata", "freeze_cta_fourth_wall"],
    signStylesUsed: ["spanduk_warung"],
    roadZoningApplied: true,
  },
};

// [NARRATED_ENTITIES] — deklaratif (qa_mystery.mjs): Clue 1 = surat
// kontrakan, debut S1 (di tangan pemilik) + terbaca 3D di S4 macro.
// `shots:` = jendela BACA 3D (S4 macro — S1 dikecualikan: surat kecil
// di wide, bukan jendela baca). Tangan Adi KOSONG (L14 + S22, fix v6)
// BUKAN prop registry — buktinya lewat pose two_hand_hold Adi, bukan
// prop; tidak dideklarasikan di sini (sudah di MYSTERY story.ts).
export const NARRATED_ENTITIES = [
  {
    prop: "surat_kontrakan",
    kind: "clue",
    alias: ["surat", "surat kontrakan"],
    subject: "surat_kontrakan",
    shots: [4],
  },
];
