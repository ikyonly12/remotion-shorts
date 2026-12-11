// Bukti yang Dirobek — season C Ep8 "Anak yang Difitnah" — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table adalah Fase 1
// (TOTAL 2190f, 73,00 dtk; 161 kata script; kata terakhir "tujuh."
// f2050; retime words.json RIIL menyusul di BLUEPRINT.md — story.ts
// BELUM di-retime, world.ts di-stage per shotId jadi tetap valid).
//
// CERITA (kanon v5, BIBLE season C): Hari 3 PAGI, rapat darurat warga
// di balai (BUKAN sidang — tidak ada putusan); Adi + Kang Udin bawa
// lembar sobekan ledger dari musala; Bu Ratna MEREBUT dan MEROBEK
// lembar itu di depan semua orang (bukti fisik musnah, HP Kang Udin
// mati jadi tanpa backup); warga makin yakin Adi bersalah; Pak RT
// umumkan sidang putusan malam ini jam 19:00; Adi sendirian di balai
// kosong, masih pegang tasbih. Makna tersirat: lembar yang dirobek di
// depan warga = kebenaran yang dihancurkan di depan mata semua orang
// tapi tak ada yang berani menghentikan; pintu balai ditutup + Adi
// ditinggal sendirian = sistem yang menutup telinga. Jumlah Rp500.000
// TIDAK disebut (hanya Bu Ratna yang tahu, kepleset Ep10); R = Ratna
// TIDAK diungkap (Ep9); anak kecil TIDAK bicara (kesaksian visual
// saja, bicara Ep9).
//
// MISTERI (pola penutup Rajab): Clue 1 lembar ledger DILIHAT (S1 di
// tangan terangkat Kang Udin + S5 macro, kop "BUKU ARISAN" + nama
// "RATNA" + lingkaran merah tanggal jatuh tempo, TANPA angka rupiah)
// + DIROBEK DILIHAT (S13 rebut + S14 macro robek, serpihan jatuh di
// lantai S14–S29); clue 2 (tasbih coklat) DITANAM ULANG di S26–S28
// (di genggaman Adi, inisial R TIDAK terbaca — pertama terbaca Ep6 di
// bawah lampu, artinya sebagai milik Bu Ratna baru Ep9–Ep10); anak
// kecil di ambang pintu S21 menunduk (saksi yang belum berani bicara
// — payoff Ep9–Ep10). CTA 1 pertanyaan moral Adi (L16) + celah recall
// narator (L3) + tantangan Bu Ratna (L12) — 3 celah kontribusi (v5).
//
// SITEPLAN (L124) — DIPAKAI: roll `plan_site.mjs` typology
// `kampung_pinggir_rel` + secondary `kampung_pinggir_hutan_kebun`,
// seed 258058, street straight 56 m, hero lot KANAN z -3.5 (lot jalan,
// BUKAN balai), vista house [8,0,-33], staging mid, light pair "lampu
// warung kuning" / "langit senja ungu" (keduanya dibaca PAGI: lampu
// warung fisik TIDAK menyala, air selokan memantul langit pagi yang
// dingin — lihat world.ts header correction 7). Street digeser +14 m
// timur (world.ts) supaya tidak menabrak balai.
//
// GEOMETRY — TERUKUR dari world.ts (bukan estimasi): balai
// x -5..+5.5, z -16.5..-7, dinding y 0–3.1, atap pelana bubung
// ~4.3; lantai balai top y 0.06 (ubin terakota); teras z -7..-4.5
// top y 0.06 flush; halaman tanah z -4.5..-0.5 y 0.0; 1 anak tangga
// 0.06. Podium: dais x -2.2..2.2, z -16.5..-14.0, top y 0.12
// (dais HANYA 0.06 m — koreksi terukur Ep5: dais 0.25 m mengangkat
// kepala Pak RT ke ~1.75 m, nyaris terpotong di CU; "podium" dibaca
// dari meja pidato 1.05 m); meja pidato [0,-14.5];
// Pak RT [0,-15] (y 0.12, di atas dais).
//
// KEPUTUSAN TERUKUR LAIN (world.ts header): Ibu 1 / Ibu 2 BERDIRI di
// semua shot (pembicara yang bangkit); warga lain DUDUK di tikar
// (mode "sit" — pinggul ~0.11 m, cocok tikar; bangku 0.45 m di sisi
// dinding KOSONG supaya tidak menembus torso duduk). Ledger 3D HANYA
// S1 + S2 + S5 + S6 + S10 + S11 + S12 + S13 (S14+ diganti 2 belahan
// sobekan + 3 serpihan lantai); tanpa HeldProp 2D custom. Expr
// "angry" TIDAK ADA di union Expr rig — Bu Ratna memakai "stern".
// S18 vote dibaca lewat ekspresi (nervous/shock = diam takut) —
// TIDAK ADA tangan terangkat; bodySide tak dukung sit. S13–S14 Bu
// Ratna di-stage di titik robek [0.3, 0, -12.8] (melangkah maju dari
// [1.9, 0, -13.8]) karena merebut + merobek hanya dalam jangkauan
// lengan. Pintu TERBUKA S1–S22, MENUTUP selama S23, TERTUTUP S24–S29.
// S21 anak kecil scale 0.85, baju kuning #c8a832 (preseden Ep4).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  PAK_RT_POS,
  BU_RATNA_POS,
  ADI_POS,
  KANG_UDIN_POS,
  AYAH_POS,
  IBU1_POS,
  IBU2_POS,
  LEDGER_POS,
  SOBEKAN_POS,
  ANAK_KECIL_POS,
  TASBIH_POS,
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
export const SELOKAN_POS: V3 = [0.25, 0, -1.5]; // Selokan terbuka + air + papan (halaman selatan).
export const TENDA_POS: V3 = [3.5, 0, -3.2]; // Tenda hajatan loreng biru-putih, halaman tenggara.
export const SPANDUK_POS: V3 = [0, 2.62, -6.88]; // Spanduk "MUSYAWARAH WARGA / RT 05" di atas pintu.
export const LAMPU_WARUNG_POS: V3 = [1.6, 1.9, -6.9]; // Lampu warung kuning di dinding teras (pagi: TIDAK menyala, tanpa PointLight).
export const POS_JAGA_POS: V3 = [6.8, 0, -1.0]; // Pos jaga kecil (signature SitePlan sig_pos_jaga_penjaga), tepi timur halaman.
export const LAPAK_POS: V3 = [-6.5, 0, -1.0]; // Lapak dagang dekat rel (signature sig_lapak_dagang_dekat_rel), tepi barat halaman.
export const SAUNG_POS: V3 = [-6.0, 0, -3.5]; // Saung istirahat kebun (signature sig_saung_istirahat_kebun), sudut barat-daya halaman.
export const TIKAR_KIRI_DEPAN_POS: V3 = [-3.25, 0.06, -12.2];
export const TIKAR_KIRI_BELAKANG_POS: V3 = [-3.25, 0.06, -13.8];
export const TIKAR_KANAN_DEPAN_POS: V3 = [3.25, 0.06, -12.2];
export const TIKAR_KANAN_BELAKANG_POS: V3 = [3.25, 0.06, -13.8];
// Re-export story positions so the world audit can corroborate them.
export { PAK_RT_POS, BU_RATNA_POS, ADI_POS, KANG_UDIN_POS, AYAH_POS, IBU1_POS, IBU2_POS, LEDGER_POS, SOBEKAN_POS, ANAK_KECIL_POS, TASBIH_POS };

const PAGI = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

export const LOCATIONS: LocationBible[] = [
  {
    id: "balai_warga",
    name: "Balai Warga — Pagi Hari 3, 6 Zona, Bukti Dirobek",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0.25, 0, -11.75] },
    worldClockTime: "09:00",
    surfaces: [
      { id: "lantai_balai", kind: "ground", topY: 0.06, xMin: -5, xMax: 5.5, zMin: -16.5, zMax: -7 },
      { id: "teras_balai", kind: "terrace", topY: 0.06, xMin: -5, xMax: 5.5, zMin: -7, zMax: -4.5 },
      { id: "halaman_tanah", kind: "ground", topY: 0, xMin: -7, xMax: 7.5, zMin: -4.5, zMax: -0.5 }, // halaman site (diperlebar integrator 2026-12-11: 3 prop signature SitePlan — pos_jaga x 6,8 / lapak x -6,5 / saung x -6,0 — berdiri di tanah halaman, di luar lebar balai ±5,5; sebelumnya [SURFACE] 57x)
    ],
    heroProps: [
      // Balai warga adalah LOKASI (ruang), bukan prop — TIDAK
      // didaftarkan sebagai heroProp (preseden Ep2: "Ruang shell TIDAK
      // didaftarkan sebagai prop (ruang adalah lokasi)").
      // Pintu selatan (x -1.2..+1.2, y 0–2.1, daun TERBUKA S1–S22,
      // MENUTUP S23, TERTUTUP S24–S29) + spanduk di atasnya (y 2.62,
      // fasad selatan).
      { id: "pintu_balai", role: "hero", kind: "house", x: 0, y: 0, z: -8, radius: 1.2, height: 2.1, explicitColor: "#7a5a3a", shots: "always" },
      // Dais podium (top y 0.12 — HANYA 0.06 m di atas lantai;
      // koreksi terukur, lihat header). Pak RT berdiri di atasnya.
      { id: "podium_balai", role: "hero", kind: "prop", x: 0, y: 0.06, z: -15.25, radius: 2.2, height: 0.12, explicitColor: "#a85c40", shots: "always" },
      // Meja pidato kayu jati + plat kuningan (1.16 m lebar, 1.05 m
      // tinggi) di atas dais; teko + 2 gelas di atasnya (support).
      { id: "meja_podium", role: "hero", kind: "prop", x: MEJA_PODIUM_POS[0], y: 0.12, z: MEJA_PODIUM_POS[2], radius: 0.58, height: 1.05, explicitColor: "#7a5a3a", support: { relation: "on-top-of", targetId: "podium_balai" }, shots: "always" },
      // Lembar ledger (HERO — CLUE 1): kertas BERTEKSTUR (kop "BUKU
      // ARISAN" + "RT 05 • MUSALA AL-IKHLAS" + baris tulisan tangan
      // incl. RATNA 10 DES + lingkaran merah tanggal jatuh tempo +
      // centang di baris lain); TANPA angka rupiah (kanon v5:
      // Rp500.000 hanya Bu Ratna yang tahu, baru disebut Ep10).
      // 3D HANYA S1 + S2 + S5 + S6 + S10 + S11 + S12 + S13; S14+
      // diganti 2 belahan sobekan + 3 serpihan lantai. Jendela BACA:
      // S5 macro.
      { id: "lembar_ledger", role: "hero", kind: "prop", x: LEDGER_POS[0], y: LEDGER_POS[1], z: LEDGER_POS[2], radius: 0.11, height: 0.3, explicitColor: "#f2ead8", shots: [1, 2, 5, 6, 10, 11, 12, 13] },
      // Sobekan ledger (HERO — bukti yang musnah): 2 belahan dengan
      // tepi robek bergerigi komplementer, HANYA S14 (mid-tear, di
      // titik robek [0.3, 1.2, -12.5]).
      { id: "sobekan_ledger", role: "hero", kind: "prop", x: 0.3, y: 1.2, z: -12.5, radius: 0.11, height: 0.3, explicitColor: "#f2ead8", shots: [14] },
      // Serpihan ledger di lantai (3 potongan, S14–S29): bukti yang
      // musnah tetap tergeletak di lantai balai.
      { id: "sobekan_lantai", role: "hero", kind: "prop", x: SOBEKAN_POS[0], y: SOBEKAN_POS[1], z: SOBEKAN_POS[2], radius: 0.15, height: 0.01, explicitColor: "#f2ead8", shots: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29] },
      // Tasbih coklat (HERO — CLUE 2, ditanam ulang): 11 butir kayu
      // BERTEKSTUR + tali + butir ujung; TANPA huruf R (inisial R
      // TIDAK terbaca di episode ini — pertama terbaca Ep6, artinya
      // sebagai milik Bu Ratna baru Ep9–Ep10). HANYA S26–S28 (di
      // genggaman Adi). Jendela BACA: S26 macro.
      { id: "tasbih_coklat", role: "hero", kind: "prop", x: TASBIH_POS[0], y: TASBIH_POS[1], z: TASBIH_POS[2], radius: 0.05, height: 0.12, explicitColor: "#6a4a2a", shots: [26, 27, 28] },
      // Keranjang kerupuk tegak (3 kerupuk bertekstur di atas) di
      // samping kaki Adi.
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
      { id: "jendela_tinggi_balai", role: "hero", kind: "prop", x: 0, y: 2.4, z: -16.5, radius: 0.6, height: 0.8, explicitColor: "#e0d4ba", shots: "always" },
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
      // Signature SitePlan (3 "only here"): pos jaga kecil dekat rel
      // (tepi timur halaman) + lapak dagang dekat rel (tepi barat
      // halaman) + saung istirahat kebun (sudut barat-daya halaman).
      { id: "pos_jaga_penjaga", role: "hero", kind: "prop", x: POS_JAGA_POS[0], y: 0, z: POS_JAGA_POS[2], radius: 1.2, height: 2.6, explicitColor: "#7a5a3a", shots: "always" },
      { id: "lapak_dagang_dekat_rel", role: "hero", kind: "prop", x: LAPAK_POS[0], y: 0, z: LAPAK_POS[2], radius: 0.9, height: 3.2, explicitColor: "#a83226", shots: "always" },
      { id: "saung_istirahat_kebun", role: "hero", kind: "prop", x: SAUNG_POS[0], y: 0, z: SAUNG_POS[2], radius: 1.5, height: 2.8, explicitColor: "#c8b078", shots: "always" },
      // Selokan terbuka + air + papan (8 m, tepi selatan halaman) —
      // radius 1.0 = jejak melintang (lebar ~0.7 m + margin), bukan
      // lingkaran 4 m. Airnya = light pair cool (pantul langit pagi).
      { id: "selokan_terbuka", role: "hero", kind: "prop", x: SELOKAN_POS[0], y: 0, z: SELOKAN_POS[2], radius: 1.0, height: 0.35, explicitColor: "#9a938a", shots: "always" },
      // Tenda hajatan loreng biru-putih (halaman tenggara) + spanduk
      // acara warga di atas pintu.
      { id: "tenda_hajatan", role: "hero", kind: "prop", x: TENDA_POS[0], y: 0, z: TENDA_POS[2], radius: 1.65, height: 2.6, explicitColor: "#305a77", shots: "always" },
      { id: "spanduk_acara_warga", role: "hero", kind: "prop", x: SPANDUK_POS[0], y: 2.62, z: SPANDUK_POS[2], radius: 1.2, height: 0.9, explicitColor: "#305a77", shots: "always" },
      // Lampu warung kuning fisik di dinding teras (light pair warm)
      // — pagi: TIDAK menyala, tanpa PointLight. Pasangan cool:
      // permukaan air selokan (pantul langit pagi yang dingin).
      { id: "lampu_warung_kuning", role: "hero", kind: "lantern", x: LAMPU_WARUNG_POS[0], y: 1.9, z: LAMPU_WARUNG_POS[2], radius: 0.06, height: 0.4, explicitColor: "#e8c85a", shots: "always" },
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
      { id: "kertas_ledger", albedoHex: "#f2ead8", roughness: 0.9 },
      { id: "tikar_pandan", albedoHex: "#c8a86a", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Dais podium HANYA 0.06 m (top y 0.12): Pak RT berdiri di atasnya — kepala ~1.62 m (bukan 1.48 default). Dais 0.25 m GAGAL (kepala ~1.75 m, nyaris terpotong di S19 CU half-height 0.64 m).",
      "Ledger 3D HANYA S1 + S2 + S5 + S6 + S10 + S11 + S12 + S13 (world.ts: ledger.visible per shotId): S14+ lembar utuh DISEMBUNYIKAN — diganti 2 belahan sobekan (S14) + 3 serpihan lantai (S14–S29). S5 macro: Kang Udin di BELAKANG kertas (bukan di antara kamera dan subjek — L-035).",
      "S13–S14 Bu Ratna di-stage di titik robek [0.3, 0, -12.8] (BUKAN BU_RATNA_POS [1.9, 0, -13.8]) — merebut + merobek hanya dalam jangkauan lengan; Kang Udin TETAP di [-1.3, 0, -12.4] (terkejut, tangan kosong).",
      "S18 wide VOTE: TIDAK ADA tangan terangkat — warga diam takut (expr nervous/shock, pose sit). Ayah berdiri di samping Adi, tangan di bahu dibaca lewat PROXIMITAS (0.7 m) — rig tidak punya pose 'hand on shoulder'.",
      "PINTU: terbuka S1–S22, menutup selama S23 (hinge 1.75 → 0 mengikuti u shot), tertutup S24–S29. S22: 3 warga di ambang pintu (punggung ke kamera, ekor rombongan); selebihnya balai SUDAH kosong (pulang OFF-SCREEN selama dissolve S21→S22 — bukan stride).",
      "S21 anak kecil (scale 0.85, baju kuning #c8a832) di ambang pintu, TANPA KATA; ibu saksi di belakangnya [1.3, 0, -8.9] — 'tangan ibu di bahu' dibaca lewat proximitas (residual rig).",
      "S2/S22 wide dari podium menghadap SELATAN (cross-axis) + S18 dari timur menghadap BARAT — kamera TIDAK BOLEH menghadap utara di shot ini (duplikasi S1/S3).",
      "God rays: 5 cone createLightBeam eksplisit (fix v6 2026-12-11, plane shaft lama dihapus) dari jendela tinggi utara + timur, miring TURUN ke lantai y=0, opacity 0.10-0.12, dust hanya di dalam cone; built-in sunRays dimatikan (disableGodRays). Matahari sunEl 42, sunAz 95. Cahaya TIDAK PERNAH dari tanah/lantai.",
      "S5 macro ledger: kop 'BUKU ARISAN' + nama 'RATNA' + lingkaran merah tanggal jatuh tempo HARUS terbaca; TANPA angka rupiah (jangan tulis angka di ledger).",
      "S26 macro tasbih: butiran kayu BERTEKSTUR harus terbaca; inisial R TIDAK BOLEH terbaca (jangan gambar huruf R di butir).",
      "Papan pengumuman HARUS bertuliskan 'SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA' — bukan teks placeholder/kosong.",
      "Jam di lokasi ini (bila ada) HARUS ~09:00 (pagi) — sinkron worldClockTime 09:00.",
      "Street +14 m timur (x ~11–17): dinding timur balai (x 5.5) berjarak ~3.35 m dari rumah deret barat. Balai TIDAK di hero lot (hero lot kanan z -3.5 adalah lot PINGGIR jalan).",
    ],
    hazardCorridors: [
      // [V3.2_ROAD_ZONING] — jalan kampung (createVillageStreet,
      // straight 56 m, digeser +14 m timur di world.ts):
      // carriageway sepanjang Z, z -28..+28, pusat x 14 (dunia).
      // halfWidth 2,75 = LEBAR MAKSIMUM leg tengah (cap builder
      // variable_width: halfWidth = clamp(w/2, 1,5, 2,75); leg
      // masuk 1,5–1,9, leg tengah sampai 2,75) — amplop konservatif,
      // bukan angka ukur leg per leg. TIDAK ADA bangunan di
      // dalamnya: dinding timur balai (x 5,5) berjarak 5,75 m dari
      // tepi carriageway (x 11,25); hero lot kanan z -3.5 adalah lot
      // PINGGIR jalan (lokal x ≈ 5,4..6,1 → dunia ≈ 19,4–20,1),
      // di luar carriageway.
      { id: "jalan_kampung_carriageway", axis: "x", centerCoord: 14, halfWidth: 2.75 },
      // Selokan terbuka: parit 8 m sepanjang X di tepi selatan
      // halaman, z -1,5, lebar ~0,7 m — koridor bahaya terbuka,
      // tidak ada struktur/bangunan di atasnya.
      { id: "selokan_terbuka", axis: "z", centerCoord: -1.5, halfWidth: 0.35 },
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Lihat! Ini Buktinya!", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [0, 1.6, -7.5], look: [-0.9, 1.3, -12.4], fov: 54, roll: 0 }, // S1 wide hook u=0 (dari pintu menghadap utara)
    beatIntent: "HOOK detik 0–3 (S1–S2): Kang Udin (v3) '[excited] Lihat! Ini buktinya! Lembar ini kami temukan di musala semalam!' — NOL tulisan di layar f0–90. Wide balai dari pintu: Kang Udin di tengah mengangkat lembar ledger, Adi membeku di sampingnya, ayah di kiri, warga menoleh; ketiganya dalam satu frame. S2 MCU Kang Udin + lembar terangkat.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "mengangkat_point", ayah: "menunduk_nervous", adi: "membeku_shock" },
    passiveActors: [{ id: "ayah", pos: AYAH_POS }, { id: "adi", pos: ADI_POS, headHeight: 1.25 }],
    requiredInFrameProps: ["lembar_ledger"],
  },
  {
    id: 2, label: "Narator — Pagi Ini, Balai Warga Penuh", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [2.8, 1.7, -9.5], look: [0, 1.3, -13.5], fov: 52, roll: 0 }, // S3 wide kerumunan u=0 (dari timur menghadap barat)
    beatIntent: "VO NARATOR (S3–S4): 'Pagi ini, balai warga penuh. Adi sama Kang Udin bawa selembar kertas dari musala.' — wide kerumunan dari TIMUR menghadap BARAT (cross-axis, bukan duplikasi S1): balai penuh sesak, warga duduk dua sisi, god rays pagi dari jendela tinggi di depan. Semua diam — mulut tertutup. S4 two-shot Adi + Kang Udin.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "idle_neutral", ayah: "menunduk_nervous", adi: "membeku_shock" },
    passiveActors: [{ id: "kang_udin", pos: KANG_UDIN_POS }, { id: "ayah", pos: AYAH_POS }, { id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "ibu_ibu_1", pos: IBU1_POS }, { id: "ibu_ibu_2", pos: IBU2_POS }, { id: "bu_ratna", pos: BU_RATNA_POS }],
  },
  {
    id: 3, label: "Narator — Kertas Apa Itu? (Recall)", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-1.2, 1.85, -11.0], look: [-1.3, 1.55, -12.2], fov: 40, roll: 0 }, // S5 macro ledger u=0
    beatIntent: "VO NARATOR (S5): 'Kertas apa itu? Masih ingat apa yang mereka cari semalam di musala?' — CELAH 1 (tuning v5): recall episode lalu, penonton diajak mengecek lagi. MACRO lembar ledger: kop 'BUKU ARISAN' + nama 'RATNA' + lingkaran merah tanggal jatuh tempo TERBACA, TANPA angka rupiah. Kang Udin di BELAKANG kertas (L-035).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "memegang_ledger" },
    requiredInFrameProps: ["lembar_ledger"],
  },
  {
    id: 4, label: "Adi — Ini Catatan Arisan, Pak", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-0.25, 1.31, -4.25], look: [-0.25, 1.25, -13.5], fov: 44, roll: 0 }, // S6 two-shot Adi + Pak RT u=0 (terhitung twoShotDialogue: sep 3.04 -> dist 9.25)
    beatIntent: "ADI (S6): 'Ini catatan arisan, Pak. Tolong dibaca baik-baik.' — two-shot Adi + Pak RT: Adi menyerahkan lembar ke Pak RT (pose point, tangan terulur). Pak RT di atas dais (y 0.12).",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menyerahkan_point", pak_rt: "tenang_podium" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_POS }],
    requiredInFrameProps: ["lembar_ledger"],
  },
  {
    id: 5, label: "Bu Ratna — Bohong! Kertas Itu Palsu!", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [1.1, 1.37, -11.2], look: [1.8, 1.29, -13.8], fov: 42, roll: 0 }, // S7 Bu Ratna MCU u=0
    beatIntent: "BU RATNA (S7–S8): '[angry] Bohong! Kertas itu palsu! Mana mungkin ada catatan begitu di musala!' — S7 MCU (tangan di pinggang — pose akimbo, marah); S8 CU tighter sisi berlawanan (lengan terlipat — pose arms_crossed). Expr rig 'stern' (union Expr tidak punya 'angry').",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "marah_akimbo" },
  },
  {
    id: 6, label: "Ibu-Ibu — Bu Ratna Benar!", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [0.1, 1.27, -10.4], look: [-0.69, 1.19, -13], fov: 42, roll: 0 }, // S9 Ibu 1 MCU u=0
    beatIntent: "IBU-IBU (S9): 'Iya, Bu Ratna benar! Anak ini memang suka mengada-ada!' — MCU Ibu 1 mengangguk ke Bu Ratna; kerumunan di latar (warga duduk, expr neutral). Warga mulai condong ke Bu Ratna.",
    speakingActor: { id: "ibu_ibu_1", pos: IBU1_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_ibu_1: "mengangguk_neutral" },
  },
  {
    id: 7, label: "Kang Udin — Saya Lihat Sendiri!", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-2.3, 1.37, -9.6], look: [-1.42, 1.29, -12.4], fov: 40, roll: 0 }, // S10 Kang Udin MCU u=0
    beatIntent: "KANG UDIN (S10–S11): 'Saya lihat sendiri! Saya yang nemu lembar ini di lantai musala!' — S10 MCU (membela diri, lembar masih di tangannya — pose point); S11 two-shot Kang Udin + Adi (Adi mengangguk di sampingnya).",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "membela_point", adi: "mengangguk_nervous" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.25 }],
    requiredInFrameProps: ["lembar_ledger"],
  },
  {
    id: 8, label: "Bu Ratna — Cukup! Saya yang Pegang Kotak Ini!", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [0.9, 1.37, -11.95], look: [1.78, 1.29, -13.8], fov: 38, roll: 0 }, // S12 Bu Ratna CU u=0
    beatIntent: "BU RATNA (S12–S13): '[shouts] Cukup! Saya yang pegang kotak ini tiap hari, bukan kalian!' — S12 CU (melangkah maju, tangan terulur ke arah lembar — pose point); S13 CU tangan MEREBUT lembar (VO): Bu Ratna SUDAH di titik robek [0.3, 0, -12.8], Kang Udin terkejut, tangan kosong. 'Bukan kalian' = slip kecil (dia yang pegang kotak — clue untuk penonton).",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "merebut_point", kang_udin: "terkejut_shock" },
    passiveActors: [{ id: "kang_udin", pos: KANG_UDIN_POS }],
    requiredInFrameProps: ["lembar_ledger"],
  },
  {
    id: 9, label: "Bu Ratna — Kertas Palsu Tidak Pantas Dibaca! (Robek)", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [0.45, 1.5, -11.4], look: [0.3, 1.2, -12.5], fov: 40, roll: 0 }, // S14 macro robek u=0
    beatIntent: "BU RATNA VO (S14): '[angry] Kertas palsu tidak pantas dibaca di balai ini!' — MACRO lembar DIROBEK: 2 belahan dengan tepi robek bergerigi komplementer, terpisah di tengah frame; Bu Ratna di BELAKANG kertas (torso di belakang, pola Ep5 S4), Kang Udin terkejut di samping. Bukti fisik musnah DI DEPAN semua orang — tidak ada yang menghentikan. Serpihan jatuh ke lantai (terlihat S14–S29).",
    speakingActor: { id: "bu_ratna", pos: [0.3, 0, -12.8], isDialogue: true }, // titik robek S13-S14 (staging world.ts, BUKAN BU_RATNA_POS)
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "merobek_stern", kang_udin: "terkejut_shock" },
    passiveActors: [{ id: "kang_udin", pos: KANG_UDIN_POS }],
    requiredInFrameProps: ["sobekan_ledger"],
  },
  {
    id: 10, label: "Ibu Kedua — Pemabuk Memang Begitu", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-0.1, 1.27, -10.9], look: [0.69, 1.19, -13.5], fov: 42, roll: 0 }, // S15 Ibu 2 MCU u=0
    beatIntent: "IBU KEDUA (S15): 'Pemabuk memang begitu, ngomong apa saja bisa!' — MCU Ibu 2 menoleh ke Kang Udin, cap pemabuk (masa lalu Kang Udin dipakai melawan kesaksiannya). Warga makin yakin Adi bersalah.",
    speakingActor: { id: "ibu_ibu_2", pos: IBU2_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_ibu_2: "menuduh_stern" },
  },
  {
    id: 11, label: "Kang Udin — Saya Sudah Berhenti Minum", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-0.3, 1.37, -10.2], look: [-1.18, 1.29, -12.4], fov: 40, roll: 0 }, // S16 Kang Udin MCU u=0
    beatIntent: "KANG UDIN (S16): '[sad] Saya sudah berhenti minum. Saya cuma mau yang benar.' — MCU sad (menunduk, suara pelan); slow push-in. Pembelaan yang kalah oleh cap masa lalu — penonton diajak menilai: percaya cap atau bukti?",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "menunduk_pained" },
  },
  {
    id: 12, label: "Bu Ratna — Siapa yang Masih Percaya Anak Ini? (Vote)", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [2.7, 1.37, -11.2], look: [2.0, 1.29, -13.8], fov: 42, roll: 0 }, // S17 Bu Ratna MCU u=0
    beatIntent: "BU RATNA (S17–S18): 'Siapa yang masih percaya anak ini? Angkat tangan!' — S17 MCU tantangan (tangan terangkat menantang — pose point, expr smug); S18 WIDE kerumunan VOTE (VO): TIDAK ADA tangan terangkat — warga diam takut (expr nervous/shock, pose sit). Ayah berdiri di samping Adi, tangan di bahu (proximitas). CELAH 2 (tuning v5): tantangan vote — penonton diajak angkat tangan di komen.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "menantang_point", adi: "membeku_pained", ayah: "mendampingi_nervous" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "ayah", pos: AYAH_POS }, { id: "ibu_ibu_1", pos: IBU1_POS }, { id: "ibu_ibu_2", pos: IBU2_POS }, { id: "pak_rt", pos: PAK_RT_POS }],
  },
  {
    id: 13, label: "Pak RT — Sidang Putusan Malam Ini, Jam Tujuh", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-1.2, 1.37, -12.4], look: [-0.14, 1.29, -15], fov: 42, roll: 0 }, // S19 Pak RT MCU u=0
    beatIntent: "PAK RT (S19): 'Cukup. Sidang putusan malam ini, jam tujuh. Semua datang.' — MCU pengumuman (jari teracung = perintah, bukan tuduhan — pose point, preseden Ep5 S24). TIDAK ADA putusan di episode ini — hanya pengumuman jadwal sidang malam (Ep10).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "mengumumkan_point" },
  },
  {
    id: 14, label: "Ayah — Ayah Percaya Kamu", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [1.0, 1.37, -9.2], look: [0.3, 1.29, -11.8], fov: 42, roll: 0 }, // S20 Ayah MCU u=0
    beatIntent: "AYAH (S20): '[sad] Di, ayah percaya kamu. Ayah selalu percaya kamu.' — MCU ayah berbisik ke Adi; Adi mendengarkan (two-shot ayah + Adi, jangan sampai satu menutup yang lain — kamera dari sisi yang memuat keduanya). Satu-satunya suara yang membela Adi di balai.",
    speakingActor: { id: "ayah", pos: AYAH_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ayah: "percaya_pained", adi: "mendengarkan_pained" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.25 }],
  },
  {
    id: 15, label: "Narator — Warga Pulang, Pintu Ditutup", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [0, 1.6, -15.5], look: [0, 1.2, -8.5], fov: 54, roll: 0 }, // S22 wide selatan u=0 (dari podium menghadap pintu — cross-axis)
    beatIntent: "VO NARATOR (S22–S23): 'Warga pulang satu-satu. Pintu balai ditutup. Adi tinggal sendirian.' — S22 wide dari PODIUM menghadap PINTU (selatan, cross-axis): 3 warga di ambang pintu (punggung ke kamera, ekor rombongan), balai hampir kosong; S23 CU pintu DITUTUP (daun menutup selama shot, hinge 1.75 → 0). Makna tersirat: sistem menutup telinga.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "sendirian_pained" },
    requiredInFrameProps: ["pintu_balai"],
  },
  {
    id: 16, label: "Adi — Kalau Kalian Jadi Aku... (Fourth Wall)", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-0.22, 1.17, -9.8], look: [-0.47, 1.09, -12], fov: 40, roll: 0 }, // S24 Adi MCU u=0
    beatIntent: "ADI (S24–S25): 'Kalau kalian jadi aku, kalian masih berjuang, atau nyerah?' — MCU menatap kamera, tangan teracung ke kamera (fourth wall — pose point, preseden Ep5 S25); S25 CU tighter sisi berlawanan, tangan tetap teracung. CELAH 3 (tuning v5): pilihan moral — penonton diajak memilih.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "bertanya_point" },
  },
  {
    id: 17, label: "Narator — Yang Adi Pegang Sekarang Cuma Tasbih", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-0.4, 1.25, -10.8], look: [-0.5, 0.95, -11.9], fov: 40, roll: 0 }, // S26 macro tasbih u=0
    beatIntent: "VO NARATOR (S26–S27): 'Yang Adi pegang sekarang cuma tasbih. Malam ini, jam tujuh.' — S26 CU tasbih di genggaman (butiran kayu BERTEKSTUR; inisial R TIDAK terbaca); S27 Adi MS + balai kosong (sendirian, tasbih di genggaman, hitung mundur ke sidang). Fakta + celah terbuka (tuning v5).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menggenggam_tasbih" },
    requiredInFrameProps: ["tasbih_coklat"],
  },
  {
    id: 18, label: "Anak Kecil di Ambang Pintu (Sunyi, Tanpa Kata)", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-1.2, 1.3, -10.5], look: [0.9, 0.9, -8.6], fov: 46, roll: 0 }, // S21 anak kecil u=0 (dari barat menghadap timur)
    beatIntent: "SUNYI 2,0 dtk (S21, TANPA KATA — jeda L14→L15 di words.json RIIL f1659–f1693): anak kecil saksi di ambang pintu, menunduk, rasa bersalah; ibu saksi di belakangnya (tangan di bahu lewat proximitas). Dia MELIHAT Bu Ratna dari jendela musala (Ep4) — tapi belum berani bicara (bicara Ep9, saksi Ep10). Kesaksian lewat visual + narator saja.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { anak_kecil: "menunduk_pained", ibu_saksi: "menahan_neutral" },
  },
  {
    id: 19, label: "Freeze Akhir — Adi Sendirian, Balai Kosong", locationId: "balai_warga", mood: PAGI,
    camera: { pos: [-0.9, 1.6, -7.4], look: [-0.5, 1.0, -12], fov: 54, roll: 0 }, // S28 parallax start u=0 (story.ts integrator v2 — breakdown lama usang)
    beatIntent: "FREEZE 4,67 dtk (S28–S29, TANPA KATA — tail f2051–f2190 di words.json RIIL): S28 freeze Adi sendirian di tengah balai kosong, sobekan ledger di lantai di sekelilingnya, god rays pagi dari jendela atas (parallax reveal pelan); S29 WIDE balai kosong dari pintu (crane naik pelan, fov 58→48) — pintu tertutup, kursi-kursi kosong. Pertanyaan L16 menggantung — ruang tebak penonton (tuning v5).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "membeku_pained" },
    requiredInFrameProps: ["sobekan_lantai"],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Bukti yang Dirobek",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  // [worldContext] — WAJIB v3.1 (anti-laziness [LEDGER_REPEAT_BLOCK]:
  // breakdown tanpa worldContext = hard FAIL di check_and_render.py).
  // Semua nilai dari data RIIL episode (site.ts seed 258058,
  // typology kampung_pinggir_rel + kampung_pinggir_hutan_kebun;
  // FORMAT.json look fresh_green_daylight = pagi terang; struktur +
  // aset yang benar-benar dibangun di world.ts/props.ts — bukan karangan).
  // villageArchetype TIDAK mengulang 2 entri terakhir ledger
  // (kampung_betawi_pinggir_kota + unknown) — lolos repeat block.
  worldContext: {
    settingType: "balai_warga_pagi",
    villageArchetype: "ks_kampung_pinggir_rel_58058",
    primaryTimeMood: "pagi_terang",
    contextualStructures: [
      "Balai warga reuse Ep5 (paviliun: plester krem #e0d4ba, atap pelana genteng, jendela tinggi utara + timur, pintu selatan terbuka S1–S22 / menutup S23 / tertutup S24–S29, podium dais 0,06 m + meja pidato kayu jati 1,05 m)",
      "Teras balai + halaman tanah + 1 anak tangga 0,06 m + 4 tikar pandan 2,6x1,6 m + 2 bangku kayu kosong di sisi dinding + papan pengumuman 'SIDANG WARGA / HARI 3 — JAM 19.00'",
      "Jalan kampung straight 56 m (gang 2,8 m) + reserveHeroLot kanan z -3.5 — lot jalan KOSONG, balai BUKAN di hero lot + vista house [8,0,-33]",
      "Pos jaga kecil + lapak dagang dekat rel + saung istirahat kebun (3 signature SitePlan, halaman balai) + selokan terbuka + tenda hajatan loreng biru-putih + spanduk 'MUSYAWARAH WARGA / RT 05' di atas pintu",
      "Lampu warung kuning fisik di dinding teras (light pair warm — pagi: TIDAK menyala, tanpa PointLight) + permukaan air selokan (light pair cool, pantul langit pagi yang dingin)",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi, biru, CC0 terverifikasi Ep1, placeCC0Model)",
      "asphalt_02 (AmbientCG PBR — permukaan jalan kampung; fallback roadPbr SitePlan concrete_floor_damaged_01 yang tidak di-preload)",
      "clay_plaster (AmbientCG PBR — dinding vista house)",
      "clay_roof_tiles_02 (AmbientCG PBR — atap vista house)",
      "concrete_moss (AmbientCG PBR — plinth/pavement vista house + street)",
    ],
    newAssetsAdded: [
      "Lembar ledger set (kertas bertekstur: kop BUKU ARISAN + RT 05 MUSALA AL-IKHLAS + baris tulisan tangan incl. RATNA 10 DES + lingkaran merah, TANPA angka rupiah — hero prop, createLembarLedger di props.ts)",
      "Sobekan ledger set (2 belahan tepi robek bergerigi komplementer + 3 serpihan lantai — createSobekanLedger/createSobekanLantai di props.ts)",
      "Tasbih coklat set (11 butir kayu bertekstur + tali + butir ujung, TANPA huruf R — createTasbih di props.ts)",
      "Lampu warung kuning set (kap kaca kuning + rangka besi + kentongan — createLampuWarung di props.ts)",
      "Pos jaga + lapak dagang + saung kebun set (3 signature SitePlan — createPosJaga/createLapakDagang/createSaungKebun di props.ts)",
      "Meja podium + teko + gelas set (kayu jati + plat kuningan — createMejaPodium/createTekoAir di props.ts, reuse Ep5)",
      "Tikar pandan + bangku balai set (createTikar/createBangkuBalai di props.ts, reuse Ep5)",
      "Keranjang kerupuk balai set (3 kerupuk bertekstur di atas — createKeranjangKerupukBalai di props.ts, reuse Ep5)",
      "Papan pengumuman balai set ('SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA' — createPapanPengumumanBalai di props.ts, reuse Ep5)",
      "Selokan + tenda hajatan + spanduk acara set (createSelokan/createTendaHajatan/createSpandukAcara di props.ts, reuse Ep5)",
      "Balai warga set (paviliun + teras + atap pelana + jendela tinggi — world.ts, reuse Ep5)",
    ],
    surpriseDevices: ["ledger_macro_clue", "ledger_tear_macro", "vote_empty_hands", "door_closing_silence", "freeze_cta_fourth_wall"],
    signStylesUsed: ["spanduk_warung"],
    roadZoningApplied: true,
  },
};

// [NARRATED_ENTITIES] — deklaratif (qa_mystery.mjs): Clue 1 = lembar
// ledger, debut S1 (di tangan Kang Udin) + terbaca 3D di S5 macro.
// `shots:` = jendela BACA 3D (S5 macro SAJA — S1/S2 dikecualikan:
// lembar kecil di wide, bukan jendela baca; S14 DICORET integrator
// 2026-12-11: di S14 yang terbaca adalah SOBEKAN (2 belahan, prop
// sobekan_ledger shots [14]) — lembar utuh disembunyikan S14+ dan
// jendela fisik heroProps lembar_ledger [1,2,5,6,10,11,12,13] tidak
// mencakup 14, jadi deklarasi [5,14] bertentangan [CLUE_READABILITY]).
// Tasbih coklat (clue 2) DITANAM ULANG di S26 macro —
// jendela BACA tasbih, inisial R TIDAK terbaca di sini.
export const NARRATED_ENTITIES = [
  {
    prop: "lembar_ledger",
    kind: "clue",
    alias: ["lembar", "lembar ledger", "kertas", "catatan arisan"],
    subject: "lembar_ledger",
    shots: [5],
  },
  {
    prop: "tasbih_coklat",
    kind: "clue",
    alias: ["tasbih", "tasbih coklat"],
    subject: "tasbih_coklat",
    shots: [26],
  },
];
