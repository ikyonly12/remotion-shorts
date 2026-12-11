// Tasbih yang Buram — season C Ep2 "Anak yang Difitnah" — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RIIL Fase 2
// (TOTAL 2156f, 71,87 dtk — retime dari words.json restitched;
// 150 kata script / 151 entri aligner incl. 1 token "—"; shot di-jangkar
// ulang ke words.json restitched, bukan scale uniform — lihat story.ts).
//
// CERITA (kanon v6, BIBLE season C): Ayah angkat bertanya "Kamu beneran
// nggak ngambil, Di?" Adi membuktikan dirinya tidak bersalah dan
// memeriksa tasbih yang ditemukannya di lantai musala — inisial di manik
// ujung BURAM, belum terbaca. Kang Udin muncul sebagai pembela/saksi
// ("Saya lihat Bu Ratna buka kotak itu"), Bu Ratna mengejeknya sebagai
// mantan pemabuk. TANAM: kontrakan nunggak 2 bulan (surat pemilik
// kontrakan). Adi pakai baju BIRU (kontinuitas Ep1 — kostum saja, TIDAK
// diungkit dalam dialog). Jumlah uang TIDAK disebut. Sidang warga
// tinggal 2 hari lagi. v6 (2026-12-11): foto warga + recall "warna apa"
// DIHAPUS — tidak ada foto di dalam cerita; S22-S25 kini beat
// tasbih-satu-satunya-bukti + tekad Adi (L13-L15 baru).
//
// MISTERI (pola penutup Rajab): Clue 1 tasbih buram DILIHAT (S8 macro
// sunyi 2,5 dtk + S9); teori salah "kesaksian Kang Udin bohong karena
// dia mantan pemabuk" (L12) BELUM dibantah di episode ini (bantahan
// saksi palsu soal WAKTU terjadi di Ep4); Clue 2 (inisial R milik Bu
// Ratna) TIDAK dibuka — janji "di bawah lampu" untuk episode berikut.
// CTA 1 pertanyaan menyebut bukti (L16, suara Adi).
//
// SITEPLAN (L124) — TIDAK DIPAKAI, DENGAN ALASAN: episode ini
// interior-only (SATU set kontrakan, tanpa jalan/lokasi luar sama
// sekali). Roll `plan_site.mjs` 2026-12-11 menghasilkan typology
// `gang_padat_kota` (seed 283418, light pair MALAM "lampu neon warung" /
// "cahaya bulan di sela atap") — sebuah jalan malam yang bertentangan
// dengan cerita (kontrakan siang) + aturan cahaya user (siang = god rays
// dari ATAS). Membangun jalan + vista + signature jalan itu ke dalam
// world interior = gate-bait mati yang tidak pernah terfilm (preseden
// penutup: komposisi mati lolos preflight 28/28). site.ts hasil roll
// tersimpan sebagai catatan roll; qa_site_plan / qa_floor_plan
// (street-only, butuh createVillageStreet) N/A untuk episode ini —
// dicatat sebagai kesenjangan sistem (tidak ada typologi interior),
// bukan di-fix dengan membangun jalan palsu.
//
// GEOMETRY — TERUKUR dari world.ts (header §1–§2, bukan estimasi):
// ruang ~6,0 × 5,5 m (x -2,6..3,4, z -3,0..2,5, plafon y 3,0); dinding
// barat x -2,6 (jendela atas z -3,0..-1,8, y 1,35..2,25; surat di x
// -2,5); dinding selatan z 2,5 dengan PINTU GANDA 1,6 m (x 0,9..2,5 —
// pintu 1,0 m GAGAL sinar kepala S18 di x 1,02); teras z 2,5..4,6 +
// atap + tiang (kamera S17–S21 berdiri DI TERAS, memotret ke utara
// lewat pintu terbuka); meja tasbih sudut kamar z -2,3 (0,7 m dari
// dinding utara); tasbih di atas kain lipat (manik y ~0,81, fokus macro
// y 0,82).
//
// KANG UDIN BERPINDAH (off-screen, selama dissolve — preseden ep 4
// S17): pintu [2,0, 2,5] → [1,6, 1,4] (S16, walk on-screen, stride
// 0,65 m, ~1,8 langkah dalam 2,9 dtk). TIDAK ADA teleport di tengah
// shot. Bu Ratna keluar OFF-SCREEN selama dissolve S27→S28 (tidak ada
// di S28).
//
// TASBIH GANDA (jujur, bukan hilang): tasbih 3D di meja HANYA
// S8–S24 + S29 (TASBIH_TABLE_SHOTS di world.ts); S1–S5 tasbih masih di
// saku Adi (3D hidden); S6/S7/S22/S24/S25/S26/S27/S28 tasbih 2D HeldProp
// di tangan (V3.3_HANDHELD_2D_ONLY; v6: S22/S24/S25 baru masuk daftar
// ini — Adi memegang tasbih dari S22 sampai S28; 3D di meja di S22/S24
// di luar frame, lihat world.ts header §6). TIDAK PERNAH ganda DI
// FRAME. S29 Adi BERLUTUT di meja [0,35, -1,95] (pindah selama dissolve
// S28→S29), tangan mengapit tasbih 3D di atas kain — TIDAK ADA 2D held
// prop di S29.
//
// SANDAL (keputusan FINAL user 2026-12-10 13:56 WIB): Mint GLB biru
// (`mint-rubber-flip-flops`, CC0, 3 tekstur) sepasang Adi (0,15 m) +
// sepasang Ayah (0,27 m) di dekat pintu, di dalam. TIDAK PERNAH slide
// silver, TIDAK PERNAH 3DAssets Flip Flop Pair.
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";
import {
  ADI_POS,
  AYAH_POS,
  TASBIH_TABLE_POS,
  TASBIH_POS,
  LAMPU_POS,
  KANG_UDIN_POS,
  BU_RATNA_POS,
  SURAT_POS,
  JENDELA_POS,
  PINTU_POS,
} from "./story";

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — story.ts; world.ts
// memakai nilai yang sama, literal; breakdown TIDAK redeclare posisi
// story.ts. Posisi di bawah ini (sandal, pot, tiang, gelas) hanya ada di
// world.ts — dideklarasikan di sini dengan nilai literal yang sama.
// ---------------------------------------------------------------------------
export const SANDAL_ADI_POS: V3 = [-0.4, 0, -0.5]; // Sepasang Adi (Mint GLB, kid 0,15 m) di tepi tikar — ditendang lepas saat Adi duduk. DIPINDAH 2026-12-11 dari [1,45, 0, 2,15] (dekat pintu) karena di sana tidak pernah masuk frame (0 px); di tepi tikar masuk frame wide S15/S28.
export const SANDAL_AYAH_POS: V3 = [1.75, 0, 2.25]; // Sepasang Ayah (Mint GLB, adult 0,27 m) di samping sandal Adi.
export const POT_TERAS_BARAT_POS: V3 = [-2.3, 0, 4.2]; // Pot teras barat (tidak menghalangi sinar pintu S17–S21).
export const POT_TERAS_TIMUR_POS: V3 = [3.1, 0, 4.2]; // Pot teras timur.
export const TIANG_TERAS_BARAT_POS: V3 = [-2.5, 0, 4.5]; // Tiang atap teras barat.
export const TIANG_TERAS_TIMUR_POS: V3 = [3.3, 0, 4.5]; // Tiang atap teras timur.
export const GELAS_AIR_POS: V3 = [0.48, 0.795, -2.45]; // Gelas air kecil di sudut meja tasbih (meja [0,7, -2,3] + lokal [-0,22, -0,15]).
export const KERANJANG_POS: V3 = [0.55, 0, -0.55]; // Keranjang kerupuk anyaman Adi (BIBLE §3) di lantai ruang tengah.
export const LUKISAN_POS: V3 = [0.4, 1.75, -2.98]; // Lukisan pemandangan berbingkai, dinding utara (anti bare-wall).
export const JAM_POS: V3 = [3.38, 1.9, -1.0]; // Jam dinding, dinding timur — muka jam ~pukul 13:00 (siang).
export const ATAP_TERAS_POS: V3 = [0.4, 3.0, 3.6]; // Atap teras (kamera S17–S21 berdiri di bawahnya).
// Re-export story positions so the world audit can corroborate them.
export { ADI_POS, AYAH_POS, TASBIH_POS, TASBIH_TABLE_POS, LAMPU_POS, KANG_UDIN_POS, BU_RATNA_POS, SURAT_POS, JENDELA_POS, PINTU_POS };

export const LOCATIONS: LocationBible[] = [
  {
    id: "kontrakan_adi",
    name: "Kontrakan Adi — Ruang Sempit Siang, 6 Zona, Tasbih Buram",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 30, center: [0.4, 0, -0.25] },
    worldClockTime: "13:00",
    surfaces: [
      { id: "lantai_dingin", kind: "ground", topY: 0, xMin: -2.6, xMax: 3.4, zMin: -3.0, zMax: 2.5 },
      { id: "teras_depan", kind: "terrace", topY: 0, xMin: -2.6, xMax: 3.4, zMin: 2.5, zMax: 4.6 },
      { id: "tanah_halaman", kind: "ground", topY: -0.08, xMin: -11.6, xMax: 12.4, zMin: 2.5, zMax: 14.0 },
    ],
    heroProps: [
      // Tikar pandan anyaman (Z1): 1,9 × 1,3 m di ruang tengah, Ayah +
      // Adi duduk di atasnya (S1–S3, S10–S12).
      { id: "tikar_ruang_tengah", role: "hero", kind: "prop", x: -0.65, y: 0, z: -1.0, radius: 0.95, height: 0.02, explicitColor: "#c8a86a", shots: "always" },
      // Meja kecil kayu sudut kamar (Z2): top 0,62 × 0,46, tinggi
      // 0,75 — tasbih + lampu di atasnya.
      { id: "meja_tasbih", role: "hero", kind: "prop", x: TASBIH_TABLE_POS[0], y: 0, z: TASBIH_TABLE_POS[2], radius: 0.35, height: 0.75, explicitColor: "#7a5a3a", shots: "always" },
      // Tasbih coklat (HERO — CLUE 1): 33 manik kayu BERTEKSTUR
      // (serat kayu, bukan bola mulus) + manik ujung LEBIH BESAR
      // dengan smudge BURAM (sengaja tidak terbaca — inisial R TIDAK
      // dibuka di Ep2). Di atas kain lipat batik di meja (manik y
      // ~0,81). Support on-top-of meja. Jendela BACA: S8–S9 macro +
      // S11–S12 di bawah lampu + S29 freeze (jendela fisik di
      // `shots:` di bawah + predikat di world.ts update()); S1–S5 di
      // saku (hidden), S6/S7/S26–S28 2D HeldProp di tangan.
      { id: "tasbih_coklat", role: "hero", kind: "prop", x: TASBIH_POS[0], y: 0.82, z: TASBIH_POS[2], radius: 0.07, height: 0.07, explicitColor: "#5d3a1e", support: { relation: "on-top-of", targetId: "meja_tasbih" }, shots: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 29] },
      // Lampu gantung (Z2): kabel dari plafon + kap rattan + bohlam
      // hangat di y 2,3 — cahaya jatuh DARI ATAS ke tasbih (S12).
      // TIDAK didaftarkan support (plafon bukan prop): pasangan
      // lampu↔meja/tasbih/gelas adalah stacking VERTIKAL (lampu y 2,3
      // di atas meja y 0,75) yang gate XZ-only tidak bisa lihat —
      // lihat BREAKDOWN_WAIVER di story.ts.
      { id: "lampu_gantung", role: "hero", kind: "lantern", x: LAMPU_POS[0], y: 2.3, z: LAMPU_POS[2], radius: 0.16, height: 0.7, explicitColor: "#a8824e", shots: "always" },
      // Surat tunggakan (Z3, TANAM): amplop coklat + kertas putih
      // tertempel di dinding barat (x -2,58, menghadap +x) — kertas
      // HANYA garis samar (TIDAK ADA teks legibel). TIDAK didaftarkan
      // support (dinding bukan prop).
      { id: "surat_tunggakan", role: "hero", kind: "prop", x: SURAT_POS[0], y: 1.5, z: SURAT_POS[2], radius: 0.15, height: 0.28, explicitColor: "#c8a86a", shots: "always" },
      // Jendela atas (Z5): bukaan z -3,0..-1,8, y 1,35..2,25 di
      // dinding barat + jeruji + kaca — god ray siang masuk DARI ATAS
      // lewat sini. TIDAK didaftarkan support (dinding bukan prop).
      { id: "jendela_atas", role: "hero", kind: "prop", x: JENDELA_POS[0], y: 1.8, z: JENDELA_POS[2], radius: 0.6, height: 0.9, explicitColor: "#a8824e", shots: "always" },
      // Pintu kontrakan (Z4): pintu GANDA 1,6 m (x 0,9..2,5, y
      // 0..2,1) — dua daun kayu, tertutup S1–S15, terbuka penuh ke
      // dalam dari S16. Kind "house" (set piece pintu, preseden
      // penutup).
      { id: "pintu_kontrakan", role: "hero", kind: "house", x: PINTU_POS[0], y: 0, z: PINTU_POS[2], radius: 0.8, height: 2.1, explicitColor: "#7a5c3e", shots: "always" },
      // Keranjang kerupuk anyaman Adi (BIBLE §3): anyaman + 7 kerupuk
      // bertekstur (bukan cakram polos) di lantai ruang tengah.
      { id: "keranjang_kerupuk", role: "hero", kind: "prop", x: KERANJANG_POS[0], y: 0, z: KERANJANG_POS[2], radius: 0.19, height: 0.18, explicitColor: "#b08d55", shots: "always" },
      // (Sudut dapur / amben DIHAPUS 2026-12-11, MUS qa_prop_readability:
      // tidak pernah masuk frame mana pun — 0 px — dan tidak dirujuk
      // naskah/suara; dipotong dari breakdown + world, bukan di-waive.)
      // Lukisan pemandangan berbingkai (dinding utara, anti
      // bare-wall). TIDAK didaftarkan support (dinding bukan prop):
      // lukisan menempel di dinding utara (z -2,98), meja 0,68 m di
      // depannya — pasangan lukisan↔meja/gelas adalah dinding-vs-lantai
      // yang gate XZ-only tidak bisa lihat (lihat BREAKDOWN_WAIVER).
      { id: "lukisan_dinding", role: "hero", kind: "prop", x: LUKISAN_POS[0], y: 1.75, z: LUKISAN_POS[2], radius: 0.3, height: 0.44, explicitColor: "#4a6b4a", shots: "always" },
      // Jam dinding (dinding timur): muka jam ~pukul 13:00 (siang,
      // sinkron worldClockTime). TIDAK didaftarkan support (dinding
      // bukan prop).
      { id: "jam_dinding", role: "hero", kind: "prop", x: JAM_POS[0], y: 1.9, z: JAM_POS[2], radius: 0.16, height: 0.32, explicitColor: "#5d4126", shots: "always" },
    ],
    ambientProps: [
      // [LIVED_IN_DENSITY]: 7 ambient — semua di posisi literal
      // world.ts, tidak ada di sightline kamera, tidak ada yang
      // menghalangi subjek.
      { id: "sandal_adi_biru", role: "ambient", kind: "prop", x: SANDAL_ADI_POS[0], y: 0, z: SANDAL_ADI_POS[2], radius: 0.1, height: 0.03, explicitColor: "#2e5a8a" },
      { id: "sandal_ayah_biru", role: "ambient", kind: "prop", x: SANDAL_AYAH_POS[0], y: 0, z: SANDAL_AYAH_POS[2], radius: 0.12, height: 0.06, explicitColor: "#2e5a8a" },
      { id: "gelas_air_meja", role: "ambient", kind: "prop", x: GELAS_AIR_POS[0], y: 0.795, z: GELAS_AIR_POS[2], radius: 0.03, height: 0.09, explicitColor: "#cfe4ee", support: { relation: "on-top-of", targetId: "meja_tasbih" } },
      { id: "pot_teras_barat", role: "ambient", kind: "potted_plant", x: POT_TERAS_BARAT_POS[0], y: 0, z: POT_TERAS_BARAT_POS[2], radius: 0.14, height: 0.5, explicitColor: "#a85c40" },
      { id: "pot_teras_timur", role: "ambient", kind: "potted_plant", x: POT_TERAS_TIMUR_POS[0], y: 0, z: POT_TERAS_TIMUR_POS[2], radius: 0.14, height: 0.5, explicitColor: "#a85c40" },
      { id: "tiang_teras_barat", role: "ambient", kind: "prop", x: TIANG_TERAS_BARAT_POS[0], y: 0, z: TIANG_TERAS_BARAT_POS[2], radius: 0.07, height: 3.0, explicitColor: "#5d4126" },
      { id: "tiang_teras_timur", role: "ambient", kind: "prop", x: TIANG_TERAS_TIMUR_POS[0], y: 0, z: TIANG_TERAS_TIMUR_POS[2], radius: 0.07, height: 3.0, explicitColor: "#5d4126" },
    ],
    baseMaterialPalette: [
      { id: "plester_gelap", albedoHex: "#5e5a4c", roughness: 0.92 },
      { id: "ubin_dingin", albedoHex: "#9aa4a8", roughness: 0.42 },
      { id: "kayu_meja", albedoHex: "#7a5a3a", roughness: 0.75 },
      { id: "manik_tasbih", albedoHex: "#5d3a1e", roughness: 0.55 },
      { id: "tikar_pandan", albedoHex: "#c8a86a", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Pintu GANDA 1,6 m (x 0,9..2,5) — pintu 1,0 m GAGAL sinar kepala S18 (x 1,02, 0,48 m di barat bukaan, menembus dinding padat). Kedua daun berayun ke DALAM (timur -PI/2, barat +PI/2, menunjuk utara saat terbuka) dari S16 — TIDAK BOLEH menutupi sinar kamera S17–S21 (semua sinar terukur melintasi bukaan: S17 1,74, S18 1,02, S19 2,19, S20 2,20, S21 1,68). Sebelum S16 pintu TERTUTUP.",
      "Kamera S17–S21 berdiri DI TERAS (z 3,25–4,2, di SELATAN dinding selatan z 2,5), memotret ke UTARA lewat pintu terbuka — teras (slab z 2,5..4,6 + atap + tiang) WAJIB ada; kamera TIDAK BOLEH berdiri di dalam dinding. Pot teras di [-2,3, 4,2] + [3,1, 4,2] TIDAK BOLEH masuk sinar pintu.",
      "Tasbih 3D TIDAK BOLEH ganda dengan 2D HeldProp: 3D hidden S1–S5 (di saku), S6/S7 (di tangan, 2D), S25 (di genggaman, 2D — v6 macro tasbih, BUKAN macro HP), S26/S27/S28 (digenggam, 2D); 3D terlihat S8–S24 + S29 (shots: di heroProps + predikat (shotId >= 8 && shotId <= 24) || shotId === 29 di world.ts). S29 Adi BERLUTUT [0,35, -1,95], tangan mengapit tasbih 3D — TIDAK ADA 2D held prop di S29.",
      "Macro S8/S9 (L-035): TIDAK ADA aktor di antara kamera macro dan tasbih. S25 macro tasbih di genggaman: Adi DI-STAGE (tangannya yang memegang subjek — bukan penghalang; kamera menatap langsung ke genggaman, tasbih 2D HeldProp di genggaman setinggi pangkuan/samping, manik terukur [0.22, 0.33, -1.08] (KOREKSI TERUKUR 2026-12-11)).",
      "S20–S21 Bu Ratna TIDAK BOLEH menutupi Kang Udin — Kang Udin TIDAK di-stage di S20–S21 (OFF-SCREEN di sisi lain pintu); kamera dari sisi berlawanan.",
      "S22 Adi menatap tasbih di tangannya (v6): tasbih 2D HeldProp HARUS terlihat di bawah frame — medium shot, tangan terangkat setinggi dada ([SIT_PROP]).",
      "S25 macro tasbih di genggaman Adi (v6): manik ujung tetap BURAM, tidak terbaca — TIDAK ADA foto/HP di shot ini.",
      "S14 teks surat TIDAK perlu terbaca (bukan teks layar) — amplop + kertas sebagai prop bertekstur (garis samar, bukan glyph).",
      "S16 Kang Udin MELANGKAH masuk ON-SCREEN (pintu [2,0, 2,5] → [1,6, 1,4], stride 0,65 m, ~1,8 langkah dalam 2,9 dtk) — langkah DITUNJUKKAN jelas, bukan shuffle; daun pintu terbuka TIDAK BOLEH bertabrakan dengan jalurnya.",
      "S28 Bu Ratna SUDAH PERGI (keluar OFF-SCREEN selama dissolve S27→S28) — TIDAK ADA teleport di dalam shot; pintu kosong di latar.",
      "Cahaya HANYA dari ATAS: matahari siang di barat (sunAz -90, sunEl 55) lewat jendela ATAS + lampu gantung di atas meja tasbih (S11–S12). TIDAK PERNAH ada cahaya dari tanah/lantai. God-ray eksplisit = createLightBeam() OPEN CONE jendela → lantai (to.y = 0, opacity 0,10, dust hanya di dalam cone) — TIDAK ADA lagi PlaneGeometry shaft.",
      "Jam dinding HARUS ~13:00 (siang) — sinkron worldClockTime 13:00 di semua jam di lokasi ini.",
    ],
  },
];

const SIANG = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// [HEADHEIGHT RULE 2026-12-11 (MUS, proof set R4)] Adi DUDUK (kepala
// 1,1) dan Ayah DUDUK (kepala 1,3) di SELURUH episode — headHeight ini
// dideklarasikan di SETIAP speakingActor/passiveActors mereka, bukan
// per-beat whack-a-mole. Alasan: gate [SPEAKER/PASSIVE_FRAMING_BOX]
// memodelkan kepala dari field ini (default 1,48 = berdiri); kamera
// story.ts JUGA memakai headHeight yang sama (speakerCloseShot +
// overShoulderShot). Kalau keduanya tidak sama-sama 1,1/1,3, model
// gate dan kamera riil menyimpang — R2 hanya menambal 4 beat, R4
// menambal sisanya setelah proof set membuktikan S10/S23 wajah keluar
// frame (kamera membidik 1,48) sementara gate PASS (model 1,48).
// Kang Udin + Bu Ratna BERDIRI — mereka tetap default 1,48.
export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Kamu Beneran Nggak Ngambil, Di?", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [-1.02, 1.4, 1.4], look: [-1.27, 1.32, -0.8], fov: 40, roll: 0 }, // S1 Ayah MCU u=0 (speakerCloseShot dist 2,2)
    beatIntent: "HOOK detik 0–3 (S1): Ayah MCU — '[sighs] Kamu beneran nggak ngambil, Di?' — NOL tulisan di layar (tanpa overlay/teks/tipografi). Ayah duduk di tikar menatap Adi; Adi hanya punggung di tepi frame.",
    speakingActor: { id: "ayah", pos: AYAH_POS, isDialogue: true, headHeight: 1.3 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ayah: "tanya_pelan", adi: "membeku" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }],
  },
  {
    id: 2, label: "Adi Menjawab — Sumpah, Nggak Ngambil", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.28, 1.4, 1.2], look: [0.03, 1.32, -1.2], fov: 42, roll: 0 }, // S2 Adi MCU u=0 (dist 2,4; S3 tighter CU sisi berlawanan)
    beatIntent: "JAWABAN (S2–S3): Adi (v3) '[whispers] Nggak, Yah. Sumpah, aku nggak ngambil apa-apa.' — S2 MCU, S3 tighter CU sisi berlawanan, mata berkaca-kaca. Ayah mendengarkan.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.1 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "takut_tegas", ayah: "mendengar" },
    passiveActors: [{ id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
  },
  {
    id: 3, label: "Narator — Hari Pertama, Satu Barang di Saku", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [1.8, 1.6, 2.2], look: [-0.8, 1.0, -1.5], fov: 50, roll: 0 }, // S4 wide u=0 (S5 Adi merogoh saku)
    beatIntent: "VO NARATOR (S4–S5): 'Hari pertama, siang itu. Adi pulang dari musala dengan satu barang di sakunya.' — S4 wide kontrakan (tikar, meja kecil, god ray dari jendela ATAS); S5 Adi merogoh saku mengeluarkan tasbih.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "merogoh_saku", ayah: "duduk" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }, { id: "ayah", pos: AYAH_POS, headHeight: 1.3 }], // Adi DUDUK di lantai (anak 12 thn) — kepala RIIL ~1,1 m (S5 speakerCloseShot headHeight 1.1), BUKAN default berdiri 1,48 (gate [PASSIVE_FRAMING_BOX] membaca field ini; preseden penutup L-035)
  },
  {
    id: 4, label: "Tasbih Diulurkan — Nemu di Lantai Musala", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [-0.9, 1.2, 0.4], look: [0.0, 0.8, -1.2], fov: 44, roll: 0 }, // S6 medium shot u=0 (S7 OTS ke Ayah)
    beatIntent: "BUKTI PERTAMA (S6–S7): Adi 'Ini tasbihnya. Aku nemu di lantai musala, dekat kotak amal.' — S6 medium shot Adi mengulurkan tasbih di tangan kanan (2D HeldProp, BERTEKSTUR — TERLIHAT di frame, pre-viz pv_361); S7 OTS dari bahu Adi, Ayah menerima tasbih (2D), mengerutkan dahi. Tasbih TIDAK tertutup Ayah. TIDAK ADA speakingActor di beat ini: S6 medium (wajah + tangan sama-sama di frame; subjek tetap tasbih di tangan) + S7 OTS punggung — suara di atas insert, bukan cacat framing; [SPEAKER_FRAMING] hanya berlaku bila pembicara di-frame. (Koreksi R5 2026-12-11: tasbih 2D TIDAK PERNAH tergambar di S6/S7/S13 — akar di toon.ts: lengan sit front:false sehingga drawHeldProp tidak jalan; diperbaiki [SIT_PROP] di toon.ts + kamera S6 jadi medium shot. Koreksi R4 soal mahkota sudah tidak relevan.)",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "mengulur_tasbih", ayah: "menerima" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }, { id: "ayah", pos: AYAH_POS, headHeight: 1.3 }], // Ayah DUDUK di tikar — kepala RIIL ~1,3 m (DoF focus S7 1,3), BUKAN default berdiri 1,48 ([PASSIVE_FRAMING_BOX] S7)
  },
  {
    id: 5, label: "Clue 1 — Macro Tasbih Sunyi", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.8, 1.17, -1.1], look: [0.7, 0.82, -2.3], fov: 40, roll: 0 }, // S8 macro u=0 (target + offset [0,1, 0,35, 1,2])
    beatIntent: "CLUE 1 (S8, 2,5 dtk, TANPA KATA): macro tasbih coklat di meja kecil, manik ujung berhuruf menghadap kamera — huruf BURAM. L-035: TIDAK ADA aktor di antara kamera macro dan tasbih.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["tasbih_coklat"],
  },
  {
    id: 6, label: "Clue 1 Dinamai — Hurufnya Buram", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.2, 1.22, -1.3], look: [0.7, 0.82, -2.3], fov: 40, roll: 0 }, // S9 macro manik u=0 (offset [-0,5, 0,4, 1,0], sudut beda dari S8)
    beatIntent: "CLUE 1 DINAMAI (S9): narator VO 'Tasbih coklat. Di manik ujungnya ada huruf — tapi buram.' — macro bergeser ke manik ujung (sudut beda dari S8); huruf samar, sengaja tidak terbaca.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: {},
    requiredInFrameProps: ["tasbih_coklat"],
  },
  {
    id: 7, label: "Adi Mengintip — Hurufnya Nggak Kebaca", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.28, 1.4, 1.0], look: [0.03, 1.32, -1.2], fov: 40, roll: 0 }, // S10 Adi CU u=0 (dist 2,2)
    beatIntent: "REAKSI (S10): Adi '[sighs] Hurufnya nggak kebaca, Yah. Kecil banget.' — CU mengintip manik dari dekat, lalu menggeleng.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.1 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "mengintip_kecewa", ayah: "mendengar" },
    passiveActors: [{ id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
  },
  {
    id: 8, label: "Celah 1 — Di Bawah Lampu, Mungkin Terbaca", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [1.6, 1.5, 0.6], look: [0.0, 1.2, -1.6], fov: 48, roll: 0 }, // S11 two-shot u=0 (S12 push-in lampu + tasbih)
    beatIntent: "CELAH 1 (S11–S12): narator VO 'Huruf di tasbih ini buram. Di bawah lampu, mungkin terbaca.' — S11 two-shot Adi + Ayah, lampu di atas meja menyala (tasbih di atas meja di luar frame kanan two-shot — terukur 0,98 m dari sumbu pandang vs setengah-lebar frame 0,78 m — BUKAN cacat: tasbih DIUNGKAP di S12); S12 push-in ke lampu + tasbih di bawahnya, cahaya jatuh DARI ATAS. Janji visual episode berikut, bukan jawaban episode ini.",
    reframes: { clue1_prop: "tasbih_coklat", shot: 12 }, // [CLUE_2_REFRAMES] P2: S12 me-reframe Clue 1 (tasbih) dengan keluarga kamera BERBEDA dari debut S8 macro — push-in di bawah lampu vs macro sunyi (janji "mungkin terbaca", bukan jawaban).
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "duduk", ayah: "duduk" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }, { id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
  },
  {
    id: 9, label: "Tanam — Surat Pemilik Kontrakan, Nunggak Dua Bulan", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [-0.5, 1.4, 1.6], look: [-1.2, 1.32, -0.8], fov: 42, roll: 0 }, // S13 Ayah MCU u=0 (dist 2,4, side +0,8; S14 CU surat dinding)
    beatIntent: "TANAM (S13–S14): Ayah '[sighs] Surat dari pemilik kontrakan udah datang. Kita nunggak dua bulan.' — S13 MCU Ayah memegang amplop (2D HeldProp), wajah berat (surat dinding TIDAK di frame S13 — terukur 26° off-axis — BUKAN cacat: surat dinding DIUNGKAP di S14); S14 CU amplop + kertas di dinding barat (teks TIDAK perlu terbaca). Rumah terancam hilang.",
    speakingActor: { id: "ayah", pos: AYAH_POS, isDialogue: true, headHeight: 1.3 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { ayah: "berat_surat", adi: "mendengar" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }],
  },
  {
    id: 10, label: "Narator — Kontrakan Ini Sempit", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [2.2, 1.6, 2.4], look: [-1.5, 1.0, -1.8], fov: 52, roll: 0 }, // S15 wide u=0
    beatIntent: "MAKNA TERSIRAT (S15): narator VO 'Kontrakan ini sempit. Dindingnya gelap, lantainya dingin.' — wide: dinding gelap, lantai dingin, god ray siang dari jendela ATAS memotong ruang; Adi kecil di tengah. Kesimpulan 'rumah terancam' TIDAK diucapkan narator — terbaca dari gambar (S15) + surat (L8).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "duduk", ayah: "duduk" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }, { id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
  },
  {
    id: 11, label: "Kang Udin Masuk — Adi Nggak Bohong", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [-0.8, 1.5, 0.4], look: [1.8, 1.3, 1.6], fov: 48, roll: 0 }, // S16 pintu u=0 (S17 Kang Udin MCU)
    beatIntent: "PEMBELA MASUK (S16–S17): Kang Udin 'Adi nggak bohong. Saya yang lihat sendiri, dari jendela musala.' — S16 pintu depan terbuka, Kang Udin MELANGKAH masuk ON-SCREEN (pintu [2,0, 2,5] → [1,6, 1,4], stride 0,65 m, langkah jelas); S17 MCU tegas menatap Ayah + Adi. Daun pintu terbuka TIDAK BOLEH menutupi sinar kamera.",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "tegas_masuk", adi: "duduk", ayah: "duduk" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }, { id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
    actorMotions: [{ id: "kang_udin", mode: "walk", from: [2.0, 0, 2.5], to: [1.6, 0, 1.4], durationSec: 2.9 }],
    doorClearances: [{ actorId: "kang_udin", actorPos: KANG_UDIN_POS, doorHinge: [0.9, 0, 2.5], doorWidth: 0.8 }],
  },
  {
    id: 12, label: "Celah 2 — Saya Lihat Bu Ratna Buka Kotak Itu", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.6, 1.4, 3.4], look: [1.48, 1.32, 1.4], fov: 40, roll: 0 }, // S18 Kang Udin MCU u=0 (dist 2,0, side -1,0; S19 tighter CU menatap penonton)
    beatIntent: "CELAH 2 (S18–S19): Kang Udin 'Saya lihat Bu Ratna buka kotak itu. Kalian percaya sama saya nggak?' — S18 MCU, suara pelan tapi yakin, tangan menunjuk arah musala (di luar frame, bukan ke Adi); S19 tighter CU menatap kamera/penonton langsung (penonton diminta menjawab).",
    speakingActor: { id: "kang_udin", pos: KANG_UDIN_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { kang_udin: "yakin_menatap", adi: "duduk", ayah: "duduk" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }, { id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
  },
  {
    id: 13, label: "Bu Ratna Mengejek — Mantan Pemabuk Itu?", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [2.38, 1.4, 4.2], look: [2.13, 1.32, 1.8], fov: 42, roll: 0 }, // S20 Bu Ratna MCU u=0 (dist 2,4; S21 tighter CU; kamera DI TERAS)
    beatIntent: "TEORI SALAH (S20–S21): Bu Ratna '[snorts] Kang Udin? Mantan pemabuk itu? Siapa yang mau percaya?' — S20 MCU di ambang pintu, senyum mengejek; S21 tighter CU, dagu terangkat. TIDAK menutupi Kang Udin (Kang Udin OFF-SCREEN, kamera dari sisi berlawanan). Implikasi 'kesaksian Kang Udin bohong' TIDAK dibantah di episode ini (v6: bantahan saksi palsu soal WAKTU terjadi di Ep4).",
    speakingActor: { id: "bu_ratna", pos: BU_RATNA_POS, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_ratna: "mengejek", adi: "duduk", ayah: "duduk" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }, { id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
  },
  {
    id: 14, label: "Tasbih Satu-Satunya Bukti — Yang Adi Pegang", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.9, 1.4, 0.6], look: [0.0, 0.9, -1.2], fov: 44, roll: 0 }, // S22 medium shot u=0 (v6)
    beatIntent: "BUKTI SATU-SATUNYA (S22, v6): narator VO 'Yang Adi pegang sekarang cuma tasbih buram ini.' — medium shot Adi menatap tasbih di tangannya (2D HeldProp, tangan terangkat setinggi dada — TERLIHAT di bawah frame). v6: tilt-down ke baju + recall 'warna apa' DIHAPUS — baju biru hanya kostum kontinuitas Ep1, tidak diungkit.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menatap_tasbih", ayah: "duduk" },
    passiveActors: [{ id: "adi", pos: ADI_POS, headHeight: 1.1 }, { id: "ayah", pos: AYAH_POS, headHeight: 1.3 }], // Adi DUDUK — kepala RIIL ~1,1 m (DoF focus S22 0,9), BUKAN default berdiri 1,48
  },
  {
    id: 15, label: "Tekad — Aku Harus Buktiin Sendiri", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.28, 1.4, 1.0], look: [0.03, 1.32, -1.2], fov: 40, roll: 0 }, // S23 Adi MCU u=0 (dist 1,55 fov 34; S24 wider menggenggam tasbih)
    beatIntent: "TEKAD (S23–S24, v6): Adi 'Aku harus buktiin sendiri. Aku nggak mau kita diusir.' — S23 MCU singkat yakin; S24 wider, Adi menggenggam tasbih (2D HeldProp di tangan kanan). Ancaman usir (tunggakan L8) kini diucapkan Adi sendiri. v6: 'Baju biru' + menunjuk baju DIHAPUS.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.1 },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menggenggam_tasbih", ayah: "mendengar" },
    passiveActors: [{ id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
  },
  {
    id: 16, label: "Macro Tasbih di Genggaman — Tasbih Ini Diam Saja", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.42, 0.65, -0.05], look: [0.22, 0.33, -1.08], fov: 40, roll: 0 }, // S25 macro tasbih di tangan Adi u=0 — [S25_MACRO_FIX] 2026-12-11: kamera render (world.ts override); manik 2D terukur di ~[0.22, 0.33, -1.08] (back-projection piksel S6), BUKAN ADI_POS y 0,85 — kamera story lama hanya membingkai wajah (pre-viz pv_1802 R1)
    beatIntent: "MACRO GENGGAMAN (S25, v6): narator VO 'Tapi mulainya dari mana? Tasbih ini diam saja.' — macro tasbih di genggaman Adi: manik ujung tetap BURAM, tidak terbaca. TIDAK ADA speakingActor/passiveActors di beat ini: subjek macro adalah tangan + tasbih (2D HeldProp di pangkuan/samping, terukur [0.22, 0.33, -1.08]) — bukan wajah; kepala Adi di LUAR frame atas (NDC y ~2.0) — macro yang benar. Macro HP foto warga DIHAPUS (v6: tidak ada foto di dalam cerita) — TIDAK ADA requiredInFrameProps 3D di sini (tasbih 3D hidden di S25, 2D yang tampil; gate statis tidak bisa melihat HeldProp 2D).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "menggenggam_tasbih" },
  },
  {
    id: 17, label: "Celah 3 / CTA — Bukti Apa yang Harus Aku Cari?", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [0.8, 1.4, 1.0], look: [0.1, 1.32, -1.2], fov: 40, roll: 0 }, // S26 Adi MCU u=0 (dist 2,2, side +0,8; S27 tighter CU + tasbih)
    beatIntent: "CELAH 3 / CTA (S26–S27): Adi '[sighs] Bukti apa yang harus aku cari selanjutnya?' — S26 MCU menatap tasbih di tangannya lalu ke kamera; S27 tighter CU, tasbih (2D HeldProp) di tepi bawah frame, Adi menggenggamnya. Satu pertanyaan menyebut bukti, tanpa fakta baru.",
    speakingActor: { id: "adi", pos: ADI_POS, isDialogue: true, headHeight: 1.1 }, // Adi DUDUK — kepala RIIL ~1,1 m (S27 speakerCloseShot headHeight 1,1), BUKAN default berdiri 1,48 ([SPEAKER_FRAMING_BOX] S27)
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "bertanya_cta", ayah: "mendengar" },
    passiveActors: [{ id: "ayah", pos: AYAH_POS, headHeight: 1.3 }],
  },
  {
    id: 18, label: "Penutup — Sidang Tinggal Dua Hari, Tasbih Masih Buram", locationId: "kontrakan_adi", mood: SIANG,
    camera: { pos: [1.8, 1.6, 2.4], look: [-0.5, 1.1, -1.2], fov: 50, roll: 0 }, // S28 wide tiga orang u=0 (S29 freeze push-in tasbih)
    beatIntent: "PENUTUP (S28–S29): narator VO 'Sidang warga tinggal dua hari lagi. Tasbih ini masih buram.' — S28 wide tiga orang (Adi + Ayah + Kang Udin; Bu Ratna SUDAH PERGI, pintu kosong di latar); tasbih 3D TIDAK di frame S28 (terukur 21° off-axis; di S28 tasbih adalah 2D HeldProp di tangan Adi — BUKAN cacat: tasbih 3D DIUNGKAP di S29); S29 FREEZE push-in tasbih 3D di tangan Adi (parallax, 2,5 dtk terakhir TANPA KATA) — last frame = tasbih buram (tesis episode).",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { adi: "berlutut_tasbih", ayah: "duduk", kang_udin: "duduk" },
    passiveActors: [{ id: "ayah", pos: AYAH_POS, headHeight: 1.3 }, { id: "kang_udin", pos: KANG_UDIN_POS }],
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Tasbih yang Buram",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  // [worldContext] — WAJIB v3.1 (anti-laziness [LEDGER_REPEAT_BLOCK]:
  // breakdown tanpa worldContext = hard FAIL di check_and_render.py).
  // Ditambah 2026-12-11 (MUS) saat proof-stills diblokir 3 gate ini.
  // Archetype gang_padat_kota = dunia RIIL episode ini (kontrakan
  // sempit di gang padat — roll SitePlan #1 yang story-fit; 2 re-roll
  // SitePlan sesudahnya hanya artefak gate set_novelty, dunia TIDAK
  // memakai SitePlan). BUKAN kampung_jawa_pekarangan Ep1 (dunia baru
  // tiap episode). Ledger terakhir: 'unknown' x3 (rombongan) — tidak
  // ada pengulangan. signStylesUsed poster_kertas = surat tunggakan
  // (paper notice di dinding barat, tekstur canvas di
  // createSuratTunggakan — TIDAK ADA signBoardTex di interior ini).
  worldContext: {
    settingType: "kontrakan_sempit_siang",
    villageArchetype: "gang_padat_kota",
    primaryTimeMood: "siang_terang",
    contextualStructures: [
      "Kontrakan Adi (ruang tengah 6,0 x 5,5 m, dinding plester gelap + wainscot hijau 0,9 m, lantai ubin dingin, plafon 3,0 m) — 1 lokasi, 6 zona, interior-only",
      "Meja tasbih sudut utara + lampu gantung di atasnya (cahaya jatuh DARI ATAS ke manik — janji 'di bawah lampu, mungkin terbaca')",
      "Pintu kupu-tarung ganda 1,6 m + teras (S16 Kang Udin masuk, S17-S21 teras, S20-S21 Bu Ratna di ambang pintu)",
      "Jendela atas (clerestory) barat — god ray siang masuk dari atas, bukan dari lantai",
      "Surat tunggakan tertempel di dinding barat + jam dinding timur pukul 13:00 (sinkron worldClockTime)",
    ],
    cc0AssetsUsed: [
      "mint-rubber-flip-flops (sandal Adi biru kid 0,15 m + sandal Ayah 0,27 m, CC0 terverifikasi, placeCC0Model)",
      "clay_plaster (AmbientCG PBR, dinding plester gelap)",
      "brown_planks_05 (AmbientCG PBR, atap teras)",
    ],
    newAssetsAdded: [
      "Tasbih coklat set (33 butir kayu bertekstur + simpul tali, manik ujung BURAM — hero prop Clue 1, createTasbihKontrakan di props.ts)",
      "Meja tasbih + lampu gantung set (hero prop, cahaya dari atas)",
      "Keranjang kerupuk set (anyaman bertekstur — hero prop, BIBLE §3)",
      "Surat tunggakan set (kertas berserat, poster_kertas — hero prop)",
    ],
    surpriseDevices: ["tasbih_macro_clue", "kang_udin_entrance_reveal", "tasbih_macro_genggaman", "freeze_cta_fourth_wall"],
    signStylesUsed: ["poster_kertas"],
  },
};

// [NARRATED_ENTITIES] — P2 deklaratif (qa_mystery.mjs): menggantikan kamus
// hardcode MYSTERY_ENTITIES (fallback pra-P2 yang menunjuk "tasbih_tua"
// — prop itu TIDAK ADA di episode ini; prop riilnya "tasbih_coklat").
// Clue 1 = tasbih: debut S6 (2D di tangan — BUKAN jendela baca 3D),
// terbaca 3D di S8 macro + S12 push-in di bawah lampu. `shots:` =
// jendela BACA 3D (bukan semua kemunculan): S6 dikecualikan — tasbih 3D
// hidden di S6 (2D HeldProp), gate readability memakai AABB 3D statis.
export const NARRATED_ENTITIES = [
  {
    prop: "tasbih_coklat",
    kind: "clue",
    alias: ["tasbih"],
    subject: "tasbih_coklat",
    shots: [8, 12],
  },
];
