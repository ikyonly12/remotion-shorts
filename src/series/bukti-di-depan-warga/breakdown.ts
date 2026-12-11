// Bukti di Depan Warga — season C Ep10 FINALE "Anak yang Difitnah" — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts` (TOTAL 2330f, 77,67 dtk RIIL retime
// 2026-12-11; 165 kata; kata terakhir "dimaafkan?" f2147; hening 2,0 dtk
// disisipkan f1110–1170 — lihat voice/retime.json).
//
// CERITA (kanon v5, BIBLE season C): Hari 3 MALAM 19:00, SIDANG PUTUSAN
// di balai warga (satu-satunya sidang putusan serial — Ep8 rapat darurat,
// BUKAN sidang); Adi + Kang Udin + ibu-ibu membuktikan tasbih coklat
// berinisial R milik Bu Ratna LEWAT GAMBAR (macro S6/S8 + kesaksian);
// Bu Ratna KEPLESET menyebut Rp500.000 yang tidak pernah disebut siapa
// pun (L9, S13–S14 — SATU-SATUNYA penyebutan jumlah di serial); hening
// 2,0 dtk (S15); saksi anak kecil menunjuk TANPA SUARA, ibunya yang
// bicara (S21–S22); Pak RT memutuskan Adi tidak bersalah (S23); Adi
// menolak menuntut pengusiran Bu Ratna — minta mengaku + mencicil
// (S25–S26); CTA vote moral penonton (S27); freeze wide balai malam
// (S28). Makna tersirat: lampu balai malam menyorot Adi = kebenaran
// akhirnya dapat panggung; tasbih kecil = bukti yang tak bisa diteriaki
// hilang; Adi memaafkan = kemenangan lebih besar dari bebas tuduhan.
// Jumlah Rp500.000 HANYA di episode ini; kotak loteng musala TIDAK
// dipakai/disebut (misteri season lain).
//
// MISTERI (pola penutup Rajab + tuning v5): Clue 1 tasbih DILIHAT (S5
// Adi mengeluarkan dari saku + S6 macro di telapak tangan + S7
// terangkat + S8 macro R TERBACA di bawah lampu) + DIKAITKAN LEWAT
// GAMBAR (S9–S11 Kang Udin + ibu-ibu: tasbih yang dipakai Bu Ratna
// tiap pengajian, manik ujung sama persis); clue 2 kepleset DIDENGAR
// (S13 "Tasbih bisa sama!" + S14 "Saya tidak ambil lima ratus ribu
// itu!") + DITEGASKAN narator (S16 L10: jumlah itu belum pernah
// disebut); clue 3 saksi anak DILIHAT (S22 menunjuk + mengangguk,
// TANPA SUARA — ibunya bicara L13). CTA 1 pertanyaan moral Adi (L17)
// + 2 celah narator (L4 tebak pemilik tasbih, L8 tebak ucapan Bu
// Ratna) — 3 celah kontribusi (v5).
//
// SITEPLAN (L124) — DIPAKAI: roll `plan_site.mjs` typology
// `kampung_tepi_kali`, seed 628590, street variable_width 54 m,
// hero lot KANAN z -3.5 (lot jalan, BUKAN balai), vista house [-6,0,-32],
// staging mid, light pair "obor bambu di tepi kali" / "cahaya bulan di
// air kali" (keduanya dibaca MALAM: obor MENYALA di tepi kali timur
// balai + bulan di langit utara, terlihat S28; key light: 2 lampu sodium
// gantung DI DALAM balai). Roll pertama bend DIBATALKAN (episode
// interior tidak bisa memfilmkan bend — preseden Ep8). Street digeser
// +14 m timur (world.ts) supaya tidak menabrak balai.
// RE-ROLL 2026-12-11: SitePlan v1 kampung_pinggir_hutan_kebun DIGANTI
// kampung_tepi_kali — qa_set_novelty FAIL [WORLD_TOO_SIMILAR] 0,81 vs
// kurma-di-pintu-pak-rt (tipologi + layout + edges + 2 signature sama).
//
// GEOMETRY — TERUKUR dari world.ts (bukan estimasi): balai
// x -5..+5.5, z -18..-7 (DIPERPANJANG ke utara dari Ep8 -16.5..-7 —
// kamera S20 [0,1.6,-17.5] otherwise di luar dinding utara), dinding
// y 0–3.1, atap pelana bubung ~4.3 di z -12.5; lantai balai top y 0.06
// (ubin terakota); teras z -7..-4.5 top y 0.06 flush; halaman tanah
// z -4.5..-0.5 y 0.0; 1 anak tangga 0.06. Podium: dais x -2.2..2.2,
// z -18..-15.0, top y 0.12 (dais HANYA 0.06 m — koreksi terukur Ep5);
// meja pidato [0,0.12,-15.9] (0,6 m di selatan Pak RT — MEJA_SIDANG_POS
// [0,0,-16.5] BERTUMBUKAN dengan PAK_RT_POS, koreksi Fase 2);
// Pak RT [0,-16.5] (y 0.12, di atas dais).
//
// KEPUTUSAN TERUKUR LAIN (world.ts header): Ibu 1 / Ibu 2 BERDIRI di
// semua shot (pembicara yang bangkit); warga lain DUDUK di tikar
// (mode "sit" — pinggul ~0.11 m, cocok tikar; bangku 0.45 m di sisi
// dinding KOSONG supaya tidak menembus torso duduk). Tasbih 3D HANYA
// S6 + S7 + S8 (di tangan Adi terangkat, [0,0.95,-11.6], di bawah
// lampu balai utama; S1–S5 + S9–S28 di saku = DISEMBUNYIKAN).
// S10 + S26 Bu Ratna di-stage di titik maju ([-1.3,0,-11.6] /
// [1.2,0,-12.8]) karena mendekati Kang Udin / Adi selama dissolve.
// S20 wide dari belakang meja sidang: Pak RT (1 m di depan kamera) +
// Bu Ratna (2,5 m) difilmkan dari BELAKANG (facing "back") —
// over-the-shoulder foreground. Pintu TERBUKA sepanjang episode
// (tidak pernah menutup — malam sidang, pintu dibiarkan terbuka).
// S22 anak kecil scale 0.85, baju kuning #c8a832 (preseden Ep4/Ep8),
// TANPA line — ibu saksi di sampingnya [2.5,0,-10.5]. Lampu sodium
// 2 unit (utama [0,3.0,-13] + dais [0,2.55,-16.2] — dais lebih rendah,
// atap miring utara hanya y ~3.49 di z -16.2) + shafts sodium turun
// dari lampu (bottomY >= 0.3). Bulan [-12,12,-60] terlihat S28.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  PAK_RT_POS,
  BU_RATNA_POS,
  ADI_POS,
  KANG_UDIN_POS,
  AYAH_POS,
  IBU_GOSIP_POS,
  IBU_SAKSI_POS,
  ANAK_POS,
  TASBIH_POS,
} from "./story";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — story.ts; world.ts
// memakai nilai yang sama, literal; breakdown TIDAK redeclare posisi
// story.ts. Posisi di bawah ini hanya ada di world.ts — dideklarasikan
// di sini dengan nilai literal yang sama.
// ---------------------------------------------------------------------------
export const MEJA_PODIUM_POS: V3 = [0, 0.12, -15.9]; // Meja pidato kayu jati + plat kuningan, di atas dais (0,6 m di selatan Pak RT — koreksi tumbukan).
export const TEKO_POS: V3 = [0.35, 1.17, -15.9]; // Teko tanah di atas meja podium.
export const LEMBAR_BUKTI_POS: V3 = [-0.35, 1.3, -15.82]; // Lembar daftar hadir sidang, bersandar di atas meja (menghadap selatan).
export const KERANJANG_POS: V3 = [-0.1, 0.06, -11.7]; // Keranjang kerupuk tegak di samping kaki Adi (3 kerupuk di atas).
export const SANDAL_ADI_POS: V3 = [1.0, 0.06, -7.6]; // Sepasang sandal Adi (Mint GLB biru, kid 0,15 m) di ambang pintu.
export const PAPAN_POS: V3 = [3.6, 0.06, -17.88]; // Papan pengumuman di dinding utara ("SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA").
export const BANGKU_BARAT_POS: V3 = [-4.55, 0.06, -9.5]; // Bangku kayu barat (sarung lipat di satu ujung), sisi dinding, KOSONG.
export const BANGKU_TIMUR_POS: V3 = [5.05, 0.06, -9.5]; // Bangku kayu timur, sisi dinding, KOSONG.
export const SELOKAN_POS: V3 = [0.25, 0, -1.5]; // Selokan terbuka + air + papan (halaman selatan).
export const TENDA_POS: V3 = [3.5, 0, -3.2]; // Tenda hajatan loreng biru-putih, halaman tenggara.
export const SPANDUK_POS: V3 = [0, 2.62, -6.88]; // Spanduk "MUSYAWARAH WARGA / RT 05" di atas pintu.
export const LAMPU_UTAMA_POS: V3 = [0, 3.0, -13]; // Lampu balai sodium utama, gantung di atas Adi/tasbih (MENYALA — PointLight y 3,0).
export const LAMPU_DAIS_POS: V3 = [0, 2.55, -16.2]; // Lampu balai sodium dais, gantung di atas meja sidang (MENYALA — PointLight y 2,55; lebih rendah karena atap miring).
export const OBOR_POS: V3 = [10.8, 0, -3.5]; // Obor bambu MENYALA di tepi kali timur balai (light pair warm "obor bambu di tepi kali", api y 1,86 + PointLight kecil).
export const JEMURAN_POS: V3 = [0, 0, -2.5]; // Tali jemuran menyebrang halaman (signature sig_tali_jemuran_menyebrang), tiang x -2,25 / +2,25.
export const KERAMBA_POS: V3 = [10.8, 0, -6.0]; // Keramba ikan kecil mengapung di kali (signature sig_keramba_ikan_kecil), timur balai.
export const POMPA_POS: V3 = [9.5, 0, -2.5]; // Pompa air tangan di tepi kali (signature sig_pompa_air_tangan).
export const BULAN_POS: V3 = [-12, 12, -60]; // Bulan purnama (light pair cool "cahaya bulan di antara pohon"), terlihat S28 kiri atas.
export const TIKAR_KIRI_DEPAN_POS: V3 = [-3.25, 0.06, -12.2];
export const TIKAR_KIRI_BELAKANG_POS: V3 = [-3.25, 0.06, -13.8];
export const TIKAR_KANAN_DEPAN_POS: V3 = [3.75, 0.06, -12.2];
export const TIKAR_KANAN_BELAKANG_POS: V3 = [3.75, 0.06, -13.8];
// Re-export story positions so the world audit can corroborate them.
export { PAK_RT_POS, BU_RATNA_POS, ADI_POS, KANG_UDIN_POS, AYAH_POS, IBU_GOSIP_POS, IBU_SAKSI_POS, ANAK_POS, TASBIH_POS };

const MALAM = { timeOfDay: "night" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

export const LOCATIONS: LocationBible[] = [
  {
    id: "balai_warga",
    name: "Balai Warga — Malam Hari 3 (Sidang Putusan), 6 Zona, Bukti di Depan Warga",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0.25, 0, -12.5] },
    worldClockTime: "19:00",
    surfaces: [
      { id: "lantai_balai", kind: "ground", topY: 0.06, xMin: -5, xMax: 5.5, zMin: -18, zMax: -7 },
      { id: "teras_balai", kind: "terrace", topY: 0.06, xMin: -5, xMax: 5.5, zMin: -7, zMax: -4.5 },
      { id: "halaman_tanah", kind: "ground", topY: 0, xMin: -5, xMax: 5.5, zMin: -4.5, zMax: -0.5 },
      { id: "tepi_kali_tanah", kind: "ground", topY: 0, xMin: 5.5, xMax: 12, zMin: -7, zMax: -0.5 }, // keramba/pompa/obor signature tepi kali (audit 2026-12-11 SURFACE root fix)
    ],
    heroProps: [
      // Balai warga adalah LOKASI (ruang), bukan prop — TIDAK
      // didaftarkan sebagai heroProp (preseden Ep2: "Ruang shell TIDAK
      // didaftarkan sebagai prop (ruang adalah lokasi)").
      // Pintu selatan (x -1.2..+1.2, y 0–2.1, daun TERBUKA sepanjang
      // episode — tidak pernah menutup) + spanduk di atasnya (y 2.62,
      // fasad selatan).
      { id: "pintu_balai", role: "hero", kind: "house", x: 0, y: 0, z: -8, radius: 1.2, height: 2.1, explicitColor: "#7a5a3a", shots: "always" },
      // Dais podium (top y 0.12 — HANYA 0.06 m di atas lantai;
      // koreksi terukur, lihat header). Pak RT + Bu Ratna berdiri di atasnya.
      { id: "podium_balai", role: "hero", kind: "prop", x: 0, y: 0.06, z: -16.5, radius: 2.2, height: 0.12, explicitColor: "#a85c40", shots: "always" },
      // Meja pidato kayu jati + plat kuningan (1.16 m lebar, 1.05 m
      // tinggi) di atas dais, 0,6 m di selatan Pak RT; teko di atasnya
      // + lembar bukti bersandar (support on-top-of).
      { id: "meja_podium", role: "hero", kind: "prop", x: MEJA_PODIUM_POS[0], y: 0.12, z: MEJA_PODIUM_POS[2], radius: 0.58, height: 1.05, explicitColor: "#7a5a3a", support: { relation: "on-top-of", targetId: "podium_balai" }, shots: "always" },
      // Lembar bukti sidang (HERO — daftar hadir): kertas A5
      // BERTEKSTUR (kop "SIDANG WARGA" + "HARI 3 — JAM 19.00" +
      // daftar hadir + kolom tanda tangan + kotak "PUTUSAN: —"
      // KOSONG — putusan BELUM ditulis, sidang baru dibuka).
      // BUKAN daftar bukti (barang bukti TIDAK ditulis sebelum
      // sidang); TANPA angka rupiah. Bersandar di atas meja podium.
      // Jendela BACA: S3/S17/S20/S23 (meja di latar close-up Pak RT).
      { id: "lembar_bukti", role: "hero", kind: "prop", x: LEMBAR_BUKTI_POS[0], y: LEMBAR_BUKTI_POS[1], z: LEMBAR_BUKTI_POS[2], radius: 0.11, height: 0.3, explicitColor: "#f2ead8", shots: "always" },
      // Tasbih coklat R (HERO — CLUE 1, pembuktian final): 33 butir
      // kayu BERTEKSTUR + tali + manik ujung PIPIH dengan huruf R
      // terukir (pola Ep6, TERBACA di S8 macro). HANYA S6 + S7 + S8
      // (di tangan Adi terangkat, [0,0.95,-11.6], di bawah lampu
      // balai utama; S1–S5 + S9–S28 di saku = DISEMBUNYIKAN).
      // Jendela BACA: S6 macro + S8 macro R.
      { id: "tasbih_coklat_r", role: "hero", kind: "prop", x: TASBIH_POS[0], y: TASBIH_POS[1], z: TASBIH_POS[2], radius: 0.05, height: 0.12, explicitColor: "#5d3a1e", shots: [6, 7, 8] },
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
      // Jendela tinggi utara (x -3.5..3.5, y 2.0–2.8) — cahaya bulan
      // dingin masuk DARI ATAS lewat sini (moon glow panel di
      // belakangnya); + 2 jendela tinggi timur (x 5.5, y 2.1–2.8,
      // z -13/-15). Cahaya TIDAK PERNAH dari tanah.
      // Radius 0.6 = jejak XZ di dinding (preseden Ep2 jendela_atas),
      // BUKAN lebar bentang 7 m.
      { id: "jendela_tinggi_balai", role: "hero", kind: "prop", x: 0, y: 2.4, z: -18, radius: 0.6, height: 0.8, explicitColor: "#e0d4ba", shots: "always" },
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
      // Teko tanah di atas meja podium (support on-top-of meja_podium
      // — vertikal, gate XZ-only tidak bisa lihat pasangan ini sebagai
      // tabrakan).
      { id: "teko_air", role: "hero", kind: "prop", x: TEKO_POS[0], y: 1.17, z: TEKO_POS[2], radius: 0.09, height: 0.25, explicitColor: "#a85c40", support: { relation: "on-top-of", targetId: "meja_podium" }, shots: "always" },
      // Lampu balai sodium (HERO — key light malam): 2 unit gantung,
      // kap logam berkarat + kaca sodium MENYALA (emissive) + bohlam;
      // PointLight di posisi gantung (y 3,0 / 2,55 — DARI ATAS).
      // Shafts sodium eksplisit turun dari tiap lampu (bottomY >= 0.3).
      { id: "lampu_balai", role: "hero", kind: "lantern", x: LAMPU_UTAMA_POS[0], y: LAMPU_UTAMA_POS[1], z: LAMPU_UTAMA_POS[2], radius: 0.16, height: 0.9, explicitColor: "#ffa030", shots: "always" },
      { id: "lampu_balai_dais", role: "hero", kind: "lantern", x: LAMPU_DAIS_POS[0], y: LAMPU_DAIS_POS[1], z: LAMPU_DAIS_POS[2], radius: 0.16, height: 0.9, explicitColor: "#ffa030", shots: "always" },
      // Signature SitePlan (3 "only here"): tali jemuran menyebrang
      // (halaman) + keramba ikan kecil (di kali timur balai) + pompa
      // air tangan (tepi kali). Ketiganya di HALAMAN / TEPI KALI —
      // minim frame (S1/S28 menghadap utara dari halaman; halaman
      // selatan di belakang kamera), bendanya NYATA dan bernama,
      // terlihat di tepi frame S28 saat crane naik (preseden Ep8).
      { id: "tali_jemuran_menyebrang", role: "hero", kind: "prop", x: JEMURAN_POS[0], y: 0, z: JEMURAN_POS[2], radius: 2.25, height: 1.9, explicitColor: "#c8b078", shots: "always" },
      { id: "keramba_ikan_kecil", role: "hero", kind: "prop", x: KERAMBA_POS[0], y: 0, z: KERAMBA_POS[2], radius: 0.6, height: 0.5, explicitColor: "#a8906a", shots: "always" },
      { id: "pompa_air_tangan", role: "hero", kind: "prop", x: POMPA_POS[0], y: 0, z: POMPA_POS[2], radius: 0.25, height: 1.25, explicitColor: "#3a3230", shots: "always" },
      // Obor bambu (light pair warm — "obor bambu di tepi kali"):
      // tongkat bambu + kepala lilitan kain + api MENYALA (emissive)
      // + PointLight kecil di posisi api (y 1,86).
      { id: "obor_bambu_tepi_kali", role: "hero", kind: "lantern", x: OBOR_POS[0], y: 0, z: OBOR_POS[2], radius: 0.06, height: 1.9, explicitColor: "#ff9a1a", shots: "always" },
      // Selokan terbuka + air + papan (8 m, tepi selatan halaman) —
      // radius 1.0 = jejak melintang (lebar ~0.7 m + margin), bukan
      // lingkaran 4 m. Airnya memantul cahaya bulan (light pair cool).
      { id: "selokan_terbuka", role: "hero", kind: "prop", x: SELOKAN_POS[0], y: 0, z: SELOKAN_POS[2], radius: 1.0, height: 0.35, explicitColor: "#9a938a", shots: "always" },
      // Tenda hajatan loreng biru-putih (halaman tenggara) + spanduk
      // acara warga di atas pintu.
      { id: "tenda_hajatan", role: "hero", kind: "prop", x: TENDA_POS[0], y: 0, z: TENDA_POS[2], radius: 1.65, height: 2.6, explicitColor: "#305a77", shots: "always" },
      { id: "spanduk_acara_warga", role: "hero", kind: "prop", x: SPANDUK_POS[0], y: 2.62, z: SPANDUK_POS[2], radius: 1.2, height: 0.9, explicitColor: "#305a77", shots: "always" },
      // Bulan purnama (light pair cool — "cahaya bulan di antara
      // pohon"): piringan + halo di langit utara, terlihat S28 kiri
      // atas di atas garis atap.
      // bulan_purnama: mesh langit di world.ts, BUKAN heroProp permukaan (audit 2026-12-11).
    ],
    ambientProps: [
      // [LIVED_IN_DENSITY] audit 2026-12-11: sub-prop NYATA yang sudah
      // dibangun world/props (teko+2 gelas, sarung lipat di 2 bangku,
      // kerupuk di keranjang, pakaian jemuran) — bukan label kosong.
      { id: "gelas_air_1", role: "ambient", kind: "prop", x: 0.18, y: 1.17, z: -15.82, radius: 0.03, height: 0.07, explicitColor: "#cfe4ee", support: { relation: "on-top-of", targetId: "meja_podium" } },
      { id: "gelas_air_2", role: "ambient", kind: "prop", x: 0.52, y: 1.17, z: -15.98, radius: 0.03, height: 0.07, explicitColor: "#cfe4ee", support: { relation: "on-top-of", targetId: "meja_podium" } },
      { id: "sarung_lipat_bangku_barat", role: "ambient", kind: "prop", x: -4.55, y: 0.55, z: -10.25, radius: 0.18, height: 0.12, explicitColor: "#4a6b8a" },
      { id: "sarung_lipat_bangku_timur", role: "ambient", kind: "prop", x: 5.05, y: 0.55, z: -10.25, radius: 0.18, height: 0.12, explicitColor: "#4a6b8a" },
      { id: "kerupuk_atas_keranjang", role: "ambient", kind: "prop", x: -0.1, y: 0.31, z: -11.7, radius: 0.12, height: 0.04, explicitColor: "#f2e3c0" },
      { id: "pakaian_jemuran", role: "ambient", kind: "prop", x: 0, y: 1.2, z: -2.5, radius: 0.6, height: 0.7, explicitColor: "#3a5a7a" },
    ],
    baseMaterialPalette: [
      { id: "plester_balai", albedoHex: "#d6c8a3", roughness: 0.9 },
      { id: "ubin_terakota", albedoHex: "#a85c40", roughness: 0.55 },
      { id: "kayu_jati_podium", albedoHex: "#7a5a3a", roughness: 0.75 },
      { id: "kertas_lembar_bukti", albedoHex: "#f2ead8", roughness: 0.9 },
      { id: "tikar_pandan", albedoHex: "#c8a86a", roughness: 0.95 },
      { id: "kaca_sodium", albedoHex: "#ff9a2a", roughness: 0.4 },
    ],
    hazardWatchlist: [
      "Dais podium HANYA 0.06 m (top y 0.12): Pak RT + Bu Ratna berdiri di atasnya — kepala ~1.62 m (bukan 1.48 default). Dais 0.25 m GAGAL (kepala ~1.75 m, nyaris terpotong di CU).",
      "MEJA_SIDANG_POS [0,0,-16.5] BERTUMBUKAN dengan PAK_RT_POS — meja pidato di [0,0.12,-15.9] (0,6 m di selatan Pak RT); lembar bukti bersandar di atasnya [-0.35,1.30,-15.82]. JANGAN kembalikan meja ke -16.5.",
      "Tasbih 3D HANYA S6 + S7 + S8 (world.ts: tasbih.visible per shotId): S1–S5 + S9–S28 tasbih DISEMBUNYIKAN (di saku Adi). S6/S8 Adi di BELAKANG tasbih (torso di belakang prop — L-035); S8 macro R HARUS terbaca (manik ujung pipih + huruf R terukir, rotasi menengadah -0,25, pola Ep6 S17).",
      "S10 + S26 Bu Ratna di-stage di titik maju ([-1.3,0,-11.6] / [1.2,0,-12.8]) — turun dari dais mendekati Kang Udin / Adi selama dissolve; di shot lain dia di BU_RATNA_POS [1.8,0,-15.5] di atas dais (y 0.12). Kamera S10/S26 EKSPLISIT di dalam balai (twoShotDialogue dari posisi kanon menaruh kamera di luar dinding selatan — koreksi Fase 2).",
      "S13–S14 kepleset dua shot: S13 'Tasbih bisa sama!' (MCU) lalu S14 tighter CU 'Saya tidak ambil lima ratus ribu itu!' — kalimat jumlah WAJIB di shot sendiri yang lebih dekat. S12 Bu Ratna DIAM (L8 narator VO) — mulut tertutup, jangan beri lip.",
      "S15 hening 2,0 dtk (TANPA KATA — room tone disisipkan f1110–1170, TIDAK ADA di voice.wav): warga saling pandang, Bu Ratna sadar (expr shock). Lip-time: lipT = (f-60)/30 untuk f>=1170 (world.ts) — WORDS tetap words.json mentah; subtitle shift +60f untuk L10+ tugas integrator.",
      "S18 two-shot Pak RT + Bu Ratna (BUKAN Kang Udin — koreksi staging 2026-12-11): 'Dari mana Ibu tahu?' — kamera z -8,92 di dalam balai. S17 Pak RT MCU, S19 Kang Udin MCU, S23 putusan Pak RT CU, S24 ayah lega CU — JANGAN tertukar (draft pertama world.ts menukar S13/S16/S17/S18/S19/S23/S24 — diperbaiki dari shots.md + SCRIPT.md).",
      "S20 wide dari belakang meja sidang menghadap SELATAN (cross-axis): Pak RT (1 m di depan kamera) + Bu Ratna (2,5 m) difilmkan dari BELAKANG (facing 'back') — over-the-shoulder foreground. WAJIB dicek di pre-viz S20 (wajah raksasa menghadap kamera = defect).",
      "S22 anak kecil (scale 0.85, baju kuning #c8a832) MENUNJUK + mengangguk, TANPA KATA — ibu saksi di sampingnya [2.5,0,-10.5] (lip ibu L13b VO berjalan di atas S22). Jangan beri anak dialog bersuara.",
      "PINTU: TERBUKA sepanjang episode (daun ~100° menempel fasad selatan). Tidak pernah menutup — malam sidang, pintu dibiarkan terbuka (beda Ep8: menutup S23).",
      "Cahaya: 2 lampu sodium gantung (y 3,0 / 2,55) + obor di tepi kali + bulan di ATAS (sunEl 20) — TIDAK PERNAH dari tanah/lantai. GodRaysOpacity 0 (malam, pola Ep6); cone beam sodium dari lampu (bottomY >= 0.3).",
      "Lembar bukti HARUS bertuliskan 'SIDANG WARGA / HARI 3 — JAM 19.00 / DAFTAR HADIR' + kotak 'PUTUSAN: —' KOSONG — bukan daftar bukti, TANPA angka rupiah.",
      "Papan pengumuman HARUS bertuliskan 'SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA' — bukan teks placeholder/kosong.",
      "Jam di lokasi ini (bila ada) HARUS ~19:00 (malam) — sinkron worldClockTime 19:00.",
      "Street +14 m timur (x ~11–17, variable_width 54 m, gang 3,3 m): dinding timur balai (x 5.5) berjarak ~5 m dari tepi kali (sisi barat jalan). Balai TIDAK di hero lot (hero lot kanan z -3.5 adalah lot PINGGIR jalan). Kali di timur balai — keramba + obor + pompa di tepi kali, BUKAN di halaman balai.",
    ],
    hazardCorridors: [
      // [V3.2_ROAD_ZONING] — jalan kampung (createVillageStreet,
      // variable_width 54 m, digeser +14 m timur di world.ts):
      // carriageway sepanjang Z, z -27..+27, pusat x 14 (dunia).
      // halfWidth 1,65 = gang 3,3 m / 2 (SitePlan alleyWidthM 3.3) —
      // TIDAK ADA bangunan di dalamnya: dinding timur balai (x 5,5)
      // berjarak ~5 m dari tepi kali (x ~10,5, sisi barat jalan);
      // hero lot kanan z -3.5 adalah lot PINGGIR jalan (lokal
      // x ≈ 5,4..6,1 → dunia ≈ 19,4–20,1), di luar carriageway.
      { id: "jalan_kampung_carriageway", axis: "x", centerCoord: 14, halfWidth: 1.65 },
      // Selokan terbuka: parit 8 m sepanjang X di tepi selatan
      // halaman, z -1,5, lebar ~0,7 m — koridor bahaya terbuka,
      // tidak ada struktur/bangunan di atasnya.
      { id: "selokan_terbuka", axis: "z", centerCoord: -1.5, halfWidth: 0.35 },
    ],
  },
];

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Jam Tujuh Malam, Balai Penuh", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [0, 1.6, -6.5], look: [0, 1.2, -13.0], fov: 54, roll: 0 }, // S1 wide hook u=0 (dari pintu menghadap utara, drift push-in)
    beatIntent: "HOOK detik 0–3 (S1–S2): VO NARATOR (L1): 'Jam tujuh malam. Balai warga penuh. Adi berdiri di depan sidang.' — NOL tulisan di layar f0–90. Wide balai MALAM dari pintu: balai penuh warga, Adi berdiri sendiri di depan sidang di bawah lampu sodium yang menyorotnya, Pak RT + Bu Ratna di dais; ketiganya dalam satu frame. S2 CU Adi (L1 ekor) — semua mata padanya.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "berdiri_nervous", pak_rt: "tenang_podium", bu_ratna: "menantang_smug" },
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_POS }, { id: "bu_ratna", pos: BU_RATNA_POS }, { id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "kang_udin", pos: KANG_UDIN_POS }, { id: "ayah", pos: AYAH_POS }],
  },
  {
    id: 2, label: "Pak RT — Sidang Dibuka", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [0.28, 1.4, -13.9], look: [0.03, 1.32, -16.5], fov: 42, roll: 0 }, // S3 Pak RT MCU u=0 (speakerCloseShot dist 2.6)
    beatIntent: "PAK RT (S3, L2): 'Sidang dibuka. Adi, maju ke depan.' — MCU Pak RT di atas dais (y 0.12), meja podium + lembar bukti di latar bawah frame. Tegas, pelan.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tegas_podium" },
    // lembar_bukti bukan anchor beat ini (subjek Pak RT) — audit 2026-12-11.
  },
  {
    id: 3, label: "Bu Ratna — Silakan, Buktikan!", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [3.0, 1.37, -12.7], look: [1.94, 1.29, -15.5], fov: 40, roll: 0 }, // S4 Bu Ratna MCU u=0 (dist 2.8, sideOffset 1.2)
    beatIntent: "BU RATNA (S4, L3): '[sarcastic] Silakan, Nak. Buktikan bukan kamu yang ngambil.' — MCU menantang (pose akimbo, expr smug — union Expr tidak punya 'angry'/'defiant'). Tantangan balik yang memaksa Adi mengeluarkan tasbih.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "menantang_akimbo" },
  },
  {
    id: 4, label: "Narator — Tasbih Itu Bicara Duluan", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [-1.7, 1.5, -8.9], look: [0, 1.0, -12.0], fov: 46, roll: 0 }, // S5 Adi MS u=0 (parallaxRevealShot startPos, fix CAMERA_ENTROPY)
    beatIntent: "VO NARATOR (S5–S6, L4): 'Tasbih itu tiga hari di saku Adi. Malam ini, tasbih itu bicara duluan. Siapa pemiliknya?' — CELAH 1 (tuning v5): tebak pemilik tasbih SEBELUM Kang Udin + ibu-ibu mengaitkannya. S5 MS Adi mengeluarkan tasbih dari saku; S6 MACRO tasbih di telapak tangan Adi di bawah lampu balai (Adi di BELAKANG tasbih — L-035).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "mengeluarkan_tasbih" },
    requiredInFrameProps: ["tasbih_coklat_r"],
  },
  {
    id: 5, label: "Adi — Huruf di Ujungnya... R.", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [0.28, 1.17, -9.55], look: [0.03, 1.09, -12], fov: 40, roll: 0 }, // S7 Adi CU u=0 (dist 2.45, headHeight 1.25)
    beatIntent: "ADI (S7–S8, L5): '[nervous] Ini tasbih yang saya pungut di musala. Huruf di ujungnya... R.' — S7 CU Adi, tasbih terangkat di depan dada (two_hand_hold); S8 MACRO manik ujung — huruf R TERBACA di bawah lampu balai (pembacaan final R sebagai milik Bu Ratna; manik ujung pipih + R terukir, rotasi menengadah -0,25, pola Ep6 S17).",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "mengangkat_tasbih" },
    requiredInFrameProps: ["tasbih_coklat_r"],
  },
  {
    id: 6, label: "Kang Udin — Yang Pakai Tiap Pengajian, Bu Ratna", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [-2.22, 1.37, -8.4], look: [-2.47, 1.29, -11], fov: 42, roll: 0 }, // S9 Kang Udin MCU u=0 (dist 2.6)
    beatIntent: "KANG UDIN (S9–S10, L6): 'Tasbih kayak gini cuma satu. Yang pakai tiap pengajian, Bu Ratna.' — S9 MCU Kang Udin bersaksi; S10 two-shot Kang Udin + Bu Ratna (Bu Ratna TURUN dari dais ke [-1.3,0,-11.6] mendekati Kang Udin selama dissolve; kamera eksplisit di dalam balai — koreksi Fase 2). Bukti dikaitkan LEWAT GAMBAR, bukan narator menjelaskan.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "bersaksi_point", bu_ratna: "mendekat_smug" },
    passiveActors: [{ id: "bu_ratna", pos: BU_RATNA_POS }],
  },
  {
    id: 7, label: "Ibu-Ibu — Manik Ujungnya Sama Persis", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [-2.3, 1.37, -7.9], look: [-1.6, 1.29, -10.5], fov: 42, roll: 0 }, // S11 Ibu-ibu MCU u=0 (dist 2.6, sideOffset -0.8)
    beatIntent: "IBU-IBU (S11, L7): 'Itu tasbih Bu Ratna. Manik ujungnya sama persis.' — MCU ibu-ibu menunjuk tasbih; warga di latar mulai condong ke Adi. Penguat visual kedua untuk tasbih.",
    speakingActor: { id: "ibu_ibu", pos: IBU_GOSIP_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_ibu: "menunjuk_neutral" },
  },
  {
    id: 8, label: "Narator — Bu Ratna Belum Bicara (Tebak!)", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [2.08, 1.37, -13.65], look: [1.83, 1.29, -15.5], fov: 38, roll: 0 }, // S12 Bu Ratna CU diam u=0 (dist 1.85)
    beatIntent: "VO NARATOR (S12, L8): 'Bu Ratna belum bicara. Kalian tebak, apa yang dia ucapkan?' — CELAH 2 (tuning v5): prediksi netral SEBELUM kepleset. CU Bu Ratna DIAM (belum bicara — mulut tertutup, jangan beri lip), warga menoleh; ketegangan sebelum klimaks verbal.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "diam_smug" },
  },
  {
    id: 9, label: "Kepleset — Saya Tidak Ambil Lima Ratus Ribu Itu!", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [3.0, 1.37, -12.9], look: [1.94, 1.29, -15.5], fov: 42, roll: 0 }, // S13 Bu Ratna MCU u=0 (dist 2.6, sideOffset 1.2)
    beatIntent: "BU RATNA (S13–S14, L9): '[angry] Tasbih bisa sama! Saya tidak ambil lima ratus ribu itu!' — KLIMAKS VERBAL. Dua shot: S13 MCU 'Tasbih bisa sama!' lalu S14 tighter CU (dist 1.85, sideOffset -1.0) kalimat jumlah di shot sendiri yang lebih dekat. Jumlah Rp500.000 SATU-SATUNYA penyebutan di serial — JANGAN tambah reaksi narator di antara keduanya.",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "kepleset_shock" },
  },
  {
    id: 10, label: "Hening — Balai Mendadak Sunyi", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [-1.5, 1.6, -7.5], look: [0, 1.3, -13.0], fov: 52, roll: 0 }, // S15 wide hening u=0 (fullCam, drift pelan)
    beatIntent: "HENING 2,0 dtk (S15, TANPA KATA — room tone disisipkan f1110–1170): wide balai — warga saling pandang, Bu Ratna sadar (expr shock, tangan menutup mulut DIBACA lewat expr + pose idle — rig tidak punya pose 'hand over mouth'; residual yang sama di Ep5/Ep8 untuk 'hand on shoulder'). Jeda SENGAJA — jangan diisi musik/VO.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "sadar_shock", adi: "menanti_nervous", pak_rt: "menatap_stern" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "pak_rt", pos: PAK_RT_POS }],
  },
  {
    id: 11, label: "Narator — Jumlah Itu Belum Pernah Disebut", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [1.5, 1.6, -7.5], look: [0, 1.3, -10.0], fov: 52, roll: 0 }, // S16 wide bangku warga u=0 (fullCam, drift)
    beatIntent: "VO NARATOR (S16, L10): 'Balai mendadak hening. Jumlah itu belum pernah disebut.' — FAKTA yang terlihat (bukan deduksi — tidak ada yang menyebut jumlah itu di episode mana pun). Wide bangku warga: hening, bisik-bisik mulai. TIDAK ADA close-up pembicara di shot ini.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menanti_nervous" },
  },
  {
    id: 12, label: "Pak RT — Dari Mana Ibu Tahu?", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [1.2, 1.4, -13.9], look: [0.14, 1.32, -16.5], fov: 42, roll: 0 }, // S17 Pak RT MCU u=0 (dist 2.6, sideOffset 1.2)
    beatIntent: "PAK RT (S17–S18, L11): 'Bu Ratna, jumlah itu tidak pernah disebut. Dari mana Ibu tahu?' — S17 MCU Pak RT menatap Bu Ratna; S18 two-shot Pak RT + Bu Ratna (twoShotDialogue DIPERTAHANKAN — kamera [0.9,1.31,-8.91] di dalam balai). Pak RT yang bertanya, BUKAN narator yang menyimpulkan (tuning v5).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "menuntut_stern", bu_ratna: "terpojok_stern" },
    passiveActors: [{ id: "bu_ratna", pos: BU_RATNA_POS }],
  },
  {
    id: 13, label: "Kang Udin — Saya Lihat dari Tangga", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [-2.22, 1.37, -8.4], look: [-2.47, 1.29, -11], fov: 42, roll: 0 }, // S19 Kang Udin MCU u=0 (dist 2.6)
    beatIntent: "KANG UDIN (S19–S20, L12): '[exhales] Saya di tangga, betulin lampu. Saya lihat Bu Ratna di dekat kotak amal.' — S19 MCU Kang Udin bersaksi; S20 WIDE dari belakang meja sidang menghadap SELATAN ke bangku warga (cross-axis — kamera [0,1.6,-17.5]; Pak RT + Bu Ratna over-the-shoulder foreground, facing 'back'; warga MENGHADAP kamera).",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "bersaksi_stern" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.25 }, { id: "pak_rt", pos: PAK_RT_POS }, { id: "bu_ratna", pos: BU_RATNA_POS }],
  },
  {
    id: 14, label: "Ibu Saksi — Anak Saya Juga Lihat", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [2.1, 1.37, -7.6], look: [2.38, 1.29, -10.5], fov: 42, roll: 0 }, // S21 Ibu saksi MCU u=0 (dist 2.9, sideOffset -0,4)
    beatIntent: "IBU SAKSI (S21–S22, L13): 'Anak saya juga lihat. Dari jendela, Bu Ratna yang buka kotak itu.' — S21 MCU ibu bicara, anak di sampingnya diam; S22 CU ANAK KECIL MENUNJUK ke arah Bu Ratna + mengangguk (TANPA SUARA — VO ibu berjalan di atas S22; anak TANPA dialog, tidak ada suara anak di pool voice). 'Ibu di samping' dibaca lewat proximitas (residual rig).",
    speakingActor: { id: "ibu_kedua", pos: IBU_SAKSI_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ibu_kedua: "bersaksi_stern", anak_kecil: "menunjuk_neutral" },
    passiveActors: [{ id: "anak_kecil", pos: ANAK_POS, headHeight: 0.95 }],
  },
  {
    id: 15, label: "Putusan — Adi Tidak Bersalah", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [0.28, 1.4, -14.3], look: [0.03, 1.32, -16.5], fov: 40, roll: 0 }, // S23 Pak RT CU putusan u=0 (dist 2.2)
    beatIntent: "PAK RT (S23, L14): 'Sidang memutuskan. Bukti sudah bicara. Adi tidak bersalah.' — CU putusan Pak RT saja, tegas, pelan. Satu-satunya sidang putusan serial — putusan TIDAK diumumkan Ep8 (rapat darurat, bukan sidang).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "memutuskan_stern" },
  },
  {
    id: 16, label: "Ayah — Terima Kasih, Nak", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [-1.22, 1.37, -8.6], look: [-1.47, 1.29, -10.8], fov: 40, roll: 0 }, // S24 Ayah CU u=0 (dist 2.2)
    beatIntent: "AYAH ANGKAT (S24, L15): 'Terima kasih, Nak.' — CU ayah lega saja (menunduk, mata berkaca; lega = taruhan kontrakan nunggak 2 bulan selamat). Satu-satunya line ayah — jangan tambah dialog ayah.",
    speakingActor: { id: "ayah", pos: AYAH_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ayah: "lega_relief" },
  },
  {
    id: 17, label: "Adi — Saya Tidak Minta Bu Ratna Diusir", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [0.28, 1.17, -9.55], look: [0.03, 1.09, -12], fov: 40, roll: 0 }, // S25 Adi MCU u=0 (dist 2.45, headHeight 1.25)
    beatIntent: "ADI (S25–S26, L16): '[sighs] Saya tidak minta Bu Ratna diusir. Saya minta dia mengaku, dan mencicilnya.' — S25 MCU Adi (pilihan moral); S26 over-shoulder Adi -> Bu Ratna (Bu Ratna mendekati Adi ke [1.2,0,-12.8] selama dissolve, menunduk TANPA KATA — reaksi, bukan pengakuan verbal; kamera OTS [-2.90,1.5,-10.57] di dalam balai, fix CAMERA_ENTROPY).",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "memaafkan_relief", bu_ratna: "menunduk_pained" },
    passiveActors: [{ id: "bu_ratna", pos: BU_RATNA_POS }],
  },
  {
    id: 18, label: "Narator — Pantaskah Bu Ratna Dimaafkan? (CTA)", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [-0.9, 1.17, -9.8], look: [-0.32, 1.09, -12], fov: 40, roll: 0 }, // S27 Adi MCU menatap kamera u=0 (dist 2.2, headHeight 1.25, sideOffset -0,9 audit 2026-12-11)
    beatIntent: "VO NARATOR (S27, L17): 'Adi memilih memaafkan. Menurut kalian, Bu Ratna pantas dimaafkan?' — CELAH 3 (tuning v5): vote moral penonton. Adi menatap langsung ke kamera (breaking fourth wall, preseden Ep1 L16); Bu Ratna jauh di latar utara, di luar frame CU. Pengakuan Bu Ratna diserahkan ke penilaian penonton — TIDAK dijawab episode ini.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menatap_kamera_relief" },
  },
  {
    id: 19, label: "Penutup — Wide Balai Malam Sunyi", locationId: "balai_warga", mood: MALAM,
    camera: { pos: [0, 1.1, -5.0], look: [0, 1.5, -14.0], fov: 58, roll: 0 }, // S28 crane penutup u=0 (startPos, fov 58 -> 48)
    beatIntent: "FREEZE penutup (S28, TANPA KATA, 4,1 dtk): wide balai dari halaman luar malam — lampu balai menyala dari dalam, crane naik pelan (start [0,1.1,-5.0] -> end [0,2.2,-6.0], fov 58->48), bulan di langit utara kiri atas. Gambar penutup serial: tempat sidang, tenang setelah putusan. TIDAK ADA aktor di frame.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Bukti di Depan Warga",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  // [worldContext] — WAJIB v3.1 (anti-laziness [LEDGER_REPEAT_BLOCK]:
  // breakdown tanpa worldContext = hard FAIL di check_and_render.py).
  // Semua nilai dari data RIIL episode (site.ts seed 628590,
  // typology kampung_tepi_kali (RE-ROLL 2026-12-11 — v1 hutan_kebun
  // gagal qa_set_novelty [WORLD_TOO_SIMILAR] 0,81 vs kurma); FORMAT.json
  // look sodium_vapor_night = malam; struktur + aset yang benar-benar
  // dibangun di world.ts/props.ts — bukan karangan).
  // villageArchetype TIDAK mengulang 2 entri terakhir ledger
  // (kampung_pasar_tradisional + kampung_lapangan_voli) — lolos repeat block.
  worldContext: {
    settingType: "balai_warga_malam",
    villageArchetype: "ks_kampung_tepi_kali_28590",
    primaryTimeMood: "malam_sodium",
    contextualStructures: [
      "Balai warga reuse Ep5/Ep8 DIPERPANJANG ke utara (paviliun z -18..-7: plester krem #d6c8a3, atap pelana genteng, jendela tinggi utara + timur, pintu selatan TERBUKA sepanjang episode, podium dais 0,06 m + meja pidato kayu jati 1,05 m di [0,0.12,-15.9])",
      "Teras balai + halaman tanah + 1 anak tangga 0,06 m + 4 tikar pandan 2,6x1,6 m + 2 bangku kayu kosong di sisi dinding + papan pengumuman 'SIDANG WARGA / HARI 3 — JAM 19.00' + lembar daftar hadir di atas meja",
      "Jalan kampung variable_width 54 m (gang 3,3 m, tepi kali di sisi barat) + reserveHeroLot kanan z -3.5 — lot jalan KOSONG, balai BUKAN di hero lot + vista house [-6,0,-32]",
      "Tali jemuran menyebrang + keramba ikan kecil + pompa air tangan (3 signature SitePlan tepi kali, halaman/tepi kali) + selokan terbuka + tenda hajatan loreng biru-putih + spanduk 'MUSYAWARAH WARGA / RT 05' di atas pintu",
      "2 lampu balai sodium gantung MENYALA di dalam balai (key light — utama di atas Adi/tasbih + dais di atas meja sidang; PointLight dari ATAS) + obor bambu MENYALA di tepi kali (light pair warm) + bulan purnama di langit utara (light pair cool 'cahaya bulan di air kali', terlihat S28) + cone beam sodium dari lampu",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi, biru, CC0 terverifikasi Ep1, placeCC0Model)",
      "asphalt_02 (AmbientCG PBR — permukaan jalan kampung; fallback roadPbr SitePlan concrete_floor_damaged_01 yang tidak di-preload)",
      "clay_plaster (AmbientCG PBR — dinding vista house)",
      "clay_roof_tiles_02 (AmbientCG PBR — atap vista house)",
      "concrete_moss (AmbientCG PBR — plinth/pavement vista house + street)",
    ],
    newAssetsAdded: [
      "Tasbih coklat R set (33 butir kayu bertekstur + tali + manik ujung pipih dengan huruf R terukir — hero prop, createTasbihCoklatR di props.ts, pola Ep6)",
      "Lembar bukti sidang set (kertas A5 bertekstur: kop SIDANG WARGA + HARI 3 — JAM 19.00 + daftar hadir + kolom tanda tangan + kotak PUTUSAN kosong, TANPA angka rupiah — createLembarBukti di props.ts)",
      "Lampu balai sodium set (batang gantung + kap logam berkarat + kaca sodium MENYALA + bohlam + sangkar, 2 unit — createLampuBalai di props.ts)",
      "Obor bambu tepi kali set (tongkat bambu + kepala lilitan kain + api MENYALA — createOborBambu di props.ts, light pair warm)",
      "Tali jemuran menyebrang set (2 tiang bambu + tali + 4 helai pakaian bertekstur — createTaliJemuran di props.ts, signature SitePlan)",
      "Keramba ikan kecil set (frame bambu + jaring + 3 ikan + bidang air — createKerambaIkan di props.ts, signature SitePlan)",
      "Pompa air tangan set (alas beton + pipa + tuas + cerat + genangan — createPompaAirTangan di props.ts, signature SitePlan)",
      "Meja podium + teko set (kayu jati + plat kuningan — createMejaPodium/createTekoAir di props.ts, reuse Ep5/Ep8)",
      "Tikar pandan + bangku balai set (createTikar/createBangkuBalai di props.ts, reuse Ep5/Ep8)",
      "Keranjang kerupuk balai set (3 kerupuk bertekstur di atas — createKeranjangKerupukBalai di props.ts, reuse Ep5/Ep8)",
      "Papan pengumuman balai set ('SIDANG WARGA / HARI 3 — JAM 19.00 / BALAI WARGA' — createPapanPengumumanBalai di props.ts, reuse Ep5/Ep8)",
      "Selokan + tenda hajatan + spanduk acara set (createSelokan/createTendaHajatan/createSpandukAcara di props.ts, reuse Ep5/Ep8)",
      "Balai warga set (paviliun DIPERPANJANG utara z -18..-7 + teras + atap pelana + jendela tinggi — world.ts, reuse Ep5/Ep8)",
    ],
    surpriseDevices: ["tasbih_macro_clue", "tasbih_r_macro", "slip_rupiah_macro", "silence_two_seconds", "child_point_no_voice", "forgiveness_cta_fourth_wall", "freeze_empty_hall_moon"],
    signStylesUsed: ["spanduk_warung"],
    roadZoningApplied: true,
  },
};

// [NARRATED_ENTITIES] — deklaratif (qa_mystery.mjs): Clue 1 = tasbih
// coklat R, debut S5 (Adi mengeluarkan dari saku) + terbaca 3D di S6
// macro + S8 macro R (huruf R TERBACA — pembacaan final). `shots:` =
// jendela BACA 3D (S6 macro + S8 macro R — S5/S7 dikecualikan: tasbih
// kecil di MS/CU Adi, bukan jendela baca). Lembar bukti TIDAK
// dinarasikan sebagai clue (daftar hadir, bukan barang bukti) —
// tidak didaftarkan di sini.
export const NARRATED_ENTITIES = [
  {
    prop: "tasbih_coklat_r",
    kind: "clue",
    alias: ["tasbih", "tasbih coklat", "tasbih itu"],
    subject: "tasbih_coklat_r",
    shots: [6, 8],
  },
];
