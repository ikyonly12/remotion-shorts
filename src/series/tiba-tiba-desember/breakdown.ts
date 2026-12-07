// Tiba-Tiba Desember — StoryBreakdown (v3.3).
// World + shot plan only. NO final frame timing here: `audioCueFrame` /
// `visualCueFrame` live in `story.ts`, whose shot table is RETIMED to the
// REAL `voice/words.json` (148 kata naskah, 149 token alignment, retimed
// total 1933f = 64.42 s @ 30fps; shot starts are round(word.s * 30),
// contiguous tiling — see story.ts header).
//
// kampung_jawa_tradisional (SitePlan v2 — build worker rolls via
// plan_site.mjs; seed/tag TBD at build) x morning_mist: balai desa Jawa
// (aula + ruang rapat + teras + halaman), rapat akhir tahun 1 Desember
// pagi, payoff sore. Far field tema kampung (atap limasan / pohon kelapa /
// menara masjid di kejauhan — build worker sets landmarks).
//
// ===========================================================================
// MONTASE 12 BULAN — SATU KAMERA TETAP (perangkat visual BARU, wajib).
// ===========================================================================
// SATU kamera locked-off merekam spot yang sama di aula balai desa — meja
// rapat, dua kursi, kalender dinding berdiri — bulan demi bulan, Januari
// sampai Desember. Posisi + framing IDENTIK untuk ke-12 bulan:
//   MONTAGE_CAM_POS  [0, 1.55, 1.2]
//   MONTAGE_CAM_LOOK [0, 1.2, -3.0]
//   MONTAGE_CAM_FOV  42
// TIDAK ada gerakan kamera di dalam shot bulan (locked-off, u diabaikan);
// pergantian bulan = HARD CUT pada framing yang identik — cut-nya sendiri
// adalah leluconnya (waktu melompat, dunia tidak berubah). Setiap shot
// bulan membawa `timeJump: true` di story.ts dan narasi menyebut nama
// bulannya, jadi tidak ada lompat cahaya tanpa penanda (L105).
//
// Penanda bulan ada DUA lapis (redundan, sengaja):
//   (1) narasi (L4, v2 deadpan list) menyebut nama bulan tiap pergantian;
//   (2) halaman kalender berdiri di foreground berbalik tiap bulan dan
//       menampilkan nama bulan BESAR (>= 0.5 m, huruf terbaca di still
//       540 px) — halaman dibalik = pattern interrupt visual tiap cut.
// Tiap bulan = 1 shot (S6-S17 di story.ts), durasi mengikuti kata bulan
// di words.json (20-38f, ~0.7-1.3 dtk). Total montase ~11 dtk.
//
// Delta per bulan (SATU aksi rutin per bulan, tidak pernah dua; cahaya +
// prop kecil berubah, adegan sama persis). world.ts WAJIB mengimplementasi
// tabel MONTASE_MONTHS di bawah apa adanya — jangan menebak, jangan
// menambah delta lain:
//   Jan: cahaya pagi cerah; kopi panas beruap; aksi ngopi.
//   Feb: hujan rintik di jendela (suara amb_rain_light); payung bersandar
//     di pintu; aksi ngopi.
//   Mar: pagi terik; gelas es teh menggantikan cangkir kopi; aksi ngopi.
//   Apr: siang menyengat, tirai setengah tertutup; aksi tidur siang.
//   Mei: pagi; koran baru di meja; aksi gosip.
//   Jun: senja masuk jendela (cahaya jingga, light "golden"); teh hangat;
//     aksi tidur siang.
//   Jul: siang; kipas angin menyala + es teh; aksi ngopi.
//   Agu: pagi; bendera kecil 17-an di dinding; aksi gosip.
//   Sep: sore mendung; sarung jadi selimut; aksi tidur siang.
//   Okt: pagi; daun kering di ambang jendela; aksi ngopi.
//   Nov: hujan deras (suara amb_rain_heavy); payung + jas hujan di pintu;
//     aksi gosip.
//   Des: pagi rapat; meja penuh warga, buku resolusi terbuka; aksi rapat.
// Aksi "ngopi" = Pak RT + Joko duduk di kursi montase, cangkir di tangan
// (2D HeldProp "coffee"); "gosip" = Bu Siti ikut duduk, pose
// gossip_whisper; "tidur siang" = Pak RT bersandar, mata terpejam, sarung
// menutupi kaki (Sep). Posisi duduk SELALU sama: Pak RT [0.6, 0, -3.3],
// Joko [-0.6, 0, -3.3], Bu Siti [-1.8, 0, -2.0] (hanya saat gosip).
//
// GEOMETRY (koordinat dunia, satu frame untuk keempat lokasi):
// Aula balai: x -4..4, z -6..2 (lantai kayu, dinding plester krem).
// Ruang rapat: x 6..12, z -6..2 (ruang samping, papan tulis di dinding
// utara). Teras: x -4..4, z 2..6 (lantai teras, atap limasan menjorok).
// Halaman: x -8..8, z 6..16 (tanah + rumput, pohon kelapa di tepi).
// Pintu utama aula di dinding selatan (z=2, x=-3.2); jendela timur aula
// di x=3.9 (cahaya masuk). Sandal putus bersandar di muka selatan meja
// rapat [0, -1.86] (bukan di pintu).
import { LocationBible, StoryBeat, StoryBreakdown } from "../../core/sceneBlueprint";
import { V3 } from "../../core/camera";

// ---------------------------------------------------------------------------
// Montase 12 bulan — kamera tetap + tabel delta (world.ts implements this).
// ---------------------------------------------------------------------------
export const MONTAGE_CAM_POS: V3 = [0, 1.55, 1.2];
export const MONTAGE_CAM_LOOK: V3 = [0, 1.2, -3.0];
export const MONTAGE_CAM_FOV = 42;

export type MontageMonth = {
  month: string;
  light: "pagi_cerah" | "hujan_rintik" | "pagi_terik" | "siang_menyengat" | "pagi" | "senja" | "siang" | "sore_mendung" | "hujan_deras" | "pagi_rapat";
  delta: string;
  action: "ngopi" | "gosip" | "tidur_siang" | "rapat";
};

export const MONTASE_MONTHS: MontageMonth[] = [
  { month: "Januari", light: "pagi_cerah", delta: "kopi panas beruap; buku resolusi baru di meja", action: "ngopi" },
  { month: "Februari", light: "hujan_rintik", delta: "payung bersandar di tepi meja; rintik di jendela", action: "ngopi" },
  { month: "Maret", light: "pagi_terik", delta: "gelas es teh menggantikan cangkir kopi", action: "ngopi" },
  { month: "April", light: "siang_menyengat", delta: "tirai jendela setengah tertutup", action: "tidur_siang" },
  { month: "Mei", light: "pagi", delta: "koran baru di meja", action: "gosip" },
  { month: "Juni", light: "senja", delta: "cahaya jingga masuk jendela; teh hangat", action: "tidur_siang" },
  { month: "Juli", light: "siang", delta: "kipas angin menyala + es teh", action: "ngopi" },
  { month: "Agustus", light: "pagi", delta: "bendera kecil 17-an di dinding", action: "gosip" },
  { month: "September", light: "sore_mendung", delta: "sarung jadi selimut", action: "tidur_siang" },
  { month: "Oktober", light: "pagi", delta: "daun kering di tepi meja", action: "ngopi" },
  { month: "November", light: "hujan_deras", delta: "payung bersandar di tepi meja; cahaya paling gelap", action: "gosip" },
  { month: "Desember", light: "pagi_rapat", delta: "meja penuh warga; buku resolusi terbuka", action: "rapat" },
];

// ---------------------------------------------------------------------------
// Shared world landmarks (single source of truth — world.ts imports these).
// Aula: meja rapat [0,-2.5], Pak RT duduk sisi utara [0.6,-3.3] menghadap
// selatan (ke kamera), Joko [-0.6,-3.3]; kalender berdiri [-0.8,-5.3]
// (band nama bulan "1 <BULAN>" 1.4 m di atas halaman, terbaca di still);
// S1: Pak RT berdiri [-0.9,-4.6] menghadap selatan, kalender di belakangnya.
// [FIX 2026-12-07] Kalender digeser -1.6 -> -0.8 (tengah frame montase);
// payung/kipas/bendera dipindah KE DALAM frame montase (dulu di sudut
// ruangan, tak pernah terlihat); Bu Siti gosip duduk di [0,-3.3] (tengah
// meja, dalam frame) via BU_SITI_MONTAGE_BASE — BU_SITI_BASE [-1.8,-2.0]
// tetap untuk S18 (di luar frame montase).
// ---------------------------------------------------------------------------
export const PAK_RT_BASE: V3 = [0.6, 0, -3.3];
export const PAK_RT_KALENDER_BASE: V3 = [-0.9, 0, -4.6];
export const BU_SITI_BASE: V3 = [-1.8, 0, -2.0];
export const BU_SITI_MONTAGE_BASE: V3 = [0, 0, -3.3]; // kursi tengah sisi utara meja (antara Pak RT [0.6] dan Joko [-0.6]) — HANYA untuk bulan gosip montase (Mei/Agu/Nov); S18 tetap pakai BU_SITI_BASE.
export const JOKO_BASE: V3 = [1.8, 0, -2.0];
export const JOKO_MONTAGE_BASE: V3 = [-0.6, 0, -3.3];
export const CROWD_POS: V3[] = [
  [-2.5, 0, 0.2],
  [0, 0, 0.4],
  [2.5, 0, 0.2],
];
export const PAK_RT_RAPAT_BASE: V3 = [7.6, 0, -3.2];
export const PAK_RT_TERAS_BASE: V3 = [0, 0, 2.9];
export const JOKO_TERAS_BASE: V3 = [0.7, 0, 2.9]; // S24: stands beside seated Pak RT on the table's north side, reporting — NOT 1.5 m east of the table (old [1.5, 0, 3.4] put his head outside the 9:16 orbit frame at every u, qa_camera G11 ndc x 1.46->2.52).
export const PAK_RT_HALAMAN_BASE: V3 = [0, 0, 10];
export const JOKO_HALAMAN_BASE: V3 = [0.7, 0, 10]; // [FIX 2026-12-07] 1.2 -> 0.7: trio 1.4 m (bukan 2.4 m) supaya ketiganya muat di frame S25 (fov 50, travel ±1.5).
export const BU_SITI_HALAMAN_BASE: V3 = [-0.7, 0, 10]; // [FIX 2026-12-07] -1.2 -> -0.7 (alasan sama).
export const MEJA_BALAI_POS: V3 = [0, 0, -2.5];
export const KALENDER_POS: V3 = [-0.8, 0, -5.3]; // [FIX 2026-12-07] -1.6 -> -0.8: band "1 DESEMBER" harus utuh di frame S1 + montase (dulu terpotong tepi kiri, terbaca "EM").
export const BUKU_RESOLUSI_POS: V3 = [0.65, 0.8, -3.05]; // [FIX 2026-12-07] layout_search.mjs: buku di depan Pak RT (0.6,-3.3), kolom montase +0.71 — penuh di frame (<=0.85), terpisah dari bendera 0.15.
export const CANGKIR_POS: V3 = [-0.3, 0.8, -2.4]; // [FIX 2026-12-07] layout_search.mjs: z -2.25 -> -2.40 — kolom montase -0.39, terpisah dari kalender 0.18; S2 terpisah dari sandal 0.13 (beda z).
export const KORAN_POS: V3 = [-0.2, 0.8, -3.05]; // [FIX 2026-12-07] layout_search.mjs: x 0.0 -> -0.20 — kolom montase -0.22 (x 0.0 segaris dengan sandal_putus, ndcDx 0.000); z -3.05, jarak ke buku 0.85.
export const SANDAL_BARU_POS: V3 = [0.35, 0.8, -2.3]; // [FIX 2026-12-07] layout_search.mjs: x 0.25/z -2.05 -> 0.35/-2.30 — jarak ke sandal_putus 0.56 (>=0.52); kolom montase +0.46; S20 menatap langsung, sol 487 px.
// [FIX 2026-12-07] Posisi prop meja + dinding dicari oleh layout_search.mjs (random 400k + hill climb 120k, replikasi persis [CLEARANCE] rA+rB+0.22 + [SILHOUETTE] ndcDx>=0.08 di keenam kamera beat + sightline S20 + kipas terlihat di montase): kolom montase payung -0.85 / kalender -0.57 / cangkir -0.39 / koran -0.22 / sandal_putus 0.00 / kipas +0.30 / sandal +0.46 / bendera +0.56 / buku +0.71 — pasangan terdekat sandal-bendera 0.10, semua >= 0.08; jarak XZ antar prop >= 0.52 m (paling ketat sandal-sandal_putus 0.56 vs 0.52).
export const PAYUNG_POS: V3 = [-0.55, 0, -1.8]; // [FIX 2026-12-07] x -0.45 -> -0.55: [CLEARANCE] payung & sandal_putus 0.45 < 0.49 — digeser barat 0.10 m (jarak jadi 0.55); tetap bersandar di bibir selatan meja, DALAM frame montase (ndc -0.85).
export const SANDAL_PUTUS_POS: V3 = [0, 0, -1.86]; // leaning against the meeting table's SOUTH FACE centre (sole out, toe up; top end touches the face at z=-1.9). The SW-leg spot [-0.8,-1.92] FAILED qa_prop_readability [PROP_NEVER_VISIBLE]: its bbox centre sat behind the table leg from every southern camera (all 3 gate rays blocked) AND 14.4 deg off the montage look axis vs the 9:16 horizontal half-FOV of 12.2 deg, so it was out of frame in every aula shot; the only in-frame samples were S24 (blocked by the teras roof slab) and S25 (blocked by the aula south wall). This spot is 0 deg off-axis in the montage wide and its rays from the south clear the table edge. Old flat-by-the-door [-3.2, 0, 0.5] was never in frame (6 px; the gate measures bbox VERTICAL extent and a flat sandal is only 0.025 m tall).
export const KIPAS_POS: V3 = [0.4, 0, -5.0]; // [FIX 2026-12-07] layout_search.mjs: x 1.0 -> 0.40 — kolom montase +0.30 (di antara Joko -0.6 dan Pak RT 0.6, sightline kepala kipas lolos di barat kolom tubuh Pak RT); di S19 terpisah dari buku 0.13, di S4 dari buku 0.41. Jul.
export const BENDERA_POS: V3 = [0.85, 2.2, -5.85]; // [FIX 2026-12-07] x 1.15 -> 0.85: [SILHOUETTE] kipas & bendera ndcDx 0.024 di montase (kipas +0.75, bendera +0.76 segaris) — bendera digeser barat; di atas kepala aktor (y 2.2) jadi tetap terlihat, tidak tertutup Pak RT; di S19 ndcDx kipas-bendera 0.14.
export const PAPAN_TULIS_POS: V3 = [9, 0, -5.85];
export const MEJA_TERAS_POS: V3 = [0, 0, 3.5];
export const BUKU_BARU_POS: V3 = [0.35, 0.75, 3.2]; // [FIX 2026-12-07 R2] x -0.2 -> 0.35, z 3.5 -> 3.2: di S24 buku setengah keluar frame kiri (NDC x -1.25..-0.41 di u=0.5); di x 0.35 buku utuh di frame di semua u (NDC ~-0.45..+0.39), masih di atas meja teras (x -0.7..0.7, z 3.05..3.95). z 3.2 = tepi depan meja: tangan Pak RT (x ~0.31, z 2.87) jatuh tepat di atas halaman — pena menyentuh buku, aksi "menulis" terbaca. Bukan kolom montase — buku ini di teras, di belakang kamera montase.
// Ambient (LIVED_IN_DENSITY: >= 1 per lokasi, >= 6 total).
export const POT_BALAI_BARAT_POS: V3 = [-3.6, 0, -5.5];
export const POT_BALAI_TIMUR_POS: V3 = [3.6, 0, -5.5];
export const POT_RAPAT_POS: V3 = [6.8, 0, -5.5];
export const POT_TERAS_POS: V3 = [-3.5, 0, 5.5];
export const TONG_BALAI_POS: V3 = [3.6, 0, 1.5];
export const TONG_HALAMAN_POS: V3 = [-6.5, 0, 8];

export const LOCATIONS: LocationBible[] = [
  {
    id: "balai_desa",
    name: "Aula Balai Desa — Spot Tetap Montase 12 Bulan",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 200, center: [0, 0, -2] },
    worldClockTime: "08:00",
    surfaces: [
      { id: "lantai_balai", kind: "ground", topY: 0, xMin: -4, xMax: 4, zMin: -6, zMax: 2 },
    ],
    // NOTE: the room shells (aula_balai, ruang_rapat_gedung) are NOT
    // heroProps here — they are the CONTAINER, not furniture: a 4.5 m
    // radius room makes every prop inside it "overlap" it (48 CLEARANCE +
    // 2 SILHOUETTE false violations), and no shipped episode declares a
    // room shell (adu-sawer / hampir-menang / harbolnas / mau-uduk-gak all
    // pass with 0). The shells stay registered in world.ts
    // (defineHeroProp + qa_prop_readability) — only the clearance model
    // stops pretending they are furniture.
    heroProps: [
      { id: "meja_balai", role: "hero", kind: "table", x: MEJA_BALAI_POS[0], y: 0, z: MEJA_BALAI_POS[2], radius: 0.9, height: 0.8, explicitColor: "#6e4a2e" },
      { id: "kalender_dinding", role: "hero", kind: "board", x: KALENDER_POS[0], y: 0, z: KALENDER_POS[2], radius: 0.5, height: 1.9, explicitColor: "#b94a48" },
      { id: "buku_resolusi", role: "hero", kind: "book", x: BUKU_RESOLUSI_POS[0], y: 0.8, z: BUKU_RESOLUSI_POS[2], radius: 0.25, height: 0.06, explicitColor: "#2f4157", support: { relation: "on-top-of", targetId: "meja_balai" } },
      { id: "cangkir_kopi", role: "hero", kind: "mug", x: CANGKIR_POS[0], y: 0.8, z: CANGKIR_POS[2], radius: 0.09, height: 0.12, explicitColor: "#f2ead8", support: { relation: "on-top-of", targetId: "meja_balai" } },
      { id: "koran", role: "hero", kind: "book", x: KORAN_POS[0], y: 0.8, z: KORAN_POS[2], radius: 0.2, height: 0.02, explicitColor: "#e8eef3", support: { relation: "on-top-of", targetId: "meja_balai" } },
      { id: "sandal_baru", role: "hero", kind: "footwear", x: SANDAL_BARU_POS[0], y: 0.8, z: SANDAL_BARU_POS[2], radius: 0.15, height: 0.08, explicitColor: "#3f7a4e", support: { relation: "on-top-of", targetId: "meja_balai" } },
      { id: "sandal_putus", role: "hero", kind: "footwear", x: SANDAL_PUTUS_POS[0], y: 0, z: SANDAL_PUTUS_POS[2], radius: 0.15, height: 0.26, explicitColor: "#7a5c38", support: { relation: "attached-to", targetId: "meja_balai" } },
      { id: "payung", role: "hero", kind: "umbrella", x: PAYUNG_POS[0], y: 0, z: PAYUNG_POS[2], radius: 0.12, height: 1.1, explicitColor: "#b94a48", scaleVsHead: 5.0, support: { relation: "attached-to", targetId: "meja_balai" } }, // furled umbrella leaning on the south edge of the table (support attached-to: it is SUPPOSED to touch the table — without this [CLEARANCE] flags it, 0.83 < 1.24, exactly like sandal_putus): 1.1 m shaft / 0.22 m canonical head width (qa_camera head box ±0.11 m) = 5.0x — full-size, not a toy.
      { id: "kipas_angin", role: "hero", kind: "fan", x: KIPAS_POS[0], y: 0, z: KIPAS_POS[2], radius: 0.3, height: 1.3, explicitColor: "#5f8a6a" },
      { id: "bendera_17an", role: "hero", kind: "flag", x: BENDERA_POS[0], y: 2.2, z: BENDERA_POS[2], radius: 0.2, height: 0.5, explicitColor: "#b94a48" },
    ],
    ambientProps: [
      { id: "pot_anthurium_barat", role: "ambient", kind: "potted_plant", x: POT_BALAI_BARAT_POS[0], y: 0, z: POT_BALAI_BARAT_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "pot_anthurium_timur", role: "ambient", kind: "potted_plant", x: POT_BALAI_TIMUR_POS[0], y: 0, z: POT_BALAI_TIMUR_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
      { id: "tong_sampah_balai", role: "ambient", kind: "trash_can", x: TONG_BALAI_POS[0], y: 0, z: TONG_BALAI_POS[2], radius: 0.2, height: 0.72, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "kayu_jati_meja", albedoHex: "#6e4a2e", roughness: 0.85 },
      { id: "plester_krem", albedoHex: "#e6dcc3", roughness: 0.9 },
      { id: "lantai_kayu_balai", albedoHex: "#8a6a45", roughness: 0.8 },
    ],
    hazardWatchlist: [
      "Kamera montase TETAP di [0, 1.55, 1.2] untuk S6-S17 — tidak ada gerakan kamera apa pun di shot bulan (locked-off); jangan 'memperbaiki' dengan drift atau sway.",
      "Kalender berdiri [-1.6, -5.3] harus terbaca utuh di setiap shot montase (nama bulan >= 0.5 m); jangan biarkan aktor menutupinya.",
      "Pintu utama di dinding selatan (z=2, x=-3.2); kamera S1/S2 jangan membelakangi pintu sampai menutup frame.",
      "Meja rapat [0, -2.5] r0.9: benda di atasnya (buku/cangkir/koran/sandal) berjarak >= 0.55 m satu sama lain — jangan menumpuk.",
    ],
    hazardCorridors: [],
  },
  {
    id: "ruang_rapat",
    name: "Ruang Rapat Samping Balai — Papan Tulis Edukasi",
    horizon: { biome: "indoor_enclosed", terrainRadiusM: 200, center: [9, 0, -2] },
    worldClockTime: "08:30",
    surfaces: [
      { id: "lantai_ruang_rapat", kind: "ground", topY: 0, xMin: 6, xMax: 12, zMin: -6, zMax: 2 },
    ],
    heroProps: [
      { id: "papan_tulis_edu", role: "hero", kind: "board", x: PAPAN_TULIS_POS[0], y: 0, z: PAPAN_TULIS_POS[2], radius: 0.7, height: 1.9, explicitColor: "#2e4a3a" },
    ],
    ambientProps: [
      { id: "pot_anthurium_rapat", role: "ambient", kind: "potted_plant", x: POT_RAPAT_POS[0], y: 0, z: POT_RAPAT_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "papan_tulis_hijau", albedoHex: "#2e4a3a", roughness: 0.9 },
      { id: "kapur_putih", albedoHex: "#f2ead8", roughness: 0.9 },
      { id: "plester_krem", albedoHex: "#ddd3b8", roughness: 0.9 },
    ],
    hazardWatchlist: [
      "Papan tulis 'RUTINITAS SAMA = JEJAK TIPIS' + '1 JANUARI = HALAMAN BARU' harus utuh di frame S21/S23 (jangan terpotong tepi — L-MUS-012 BOARD_CLIPPED).",
      "Narator hanya VO di sini — jangan ada aktor yang mulutnya bergerak saat narator bicara (L119).",
    ],
    hazardCorridors: [],
  },
  {
    id: "teras_balai",
    name: "Teras Balai — Payoff Menulis Resolusi, Sore",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 4] },
    worldClockTime: "16:30",
    surfaces: [
      { id: "lantai_teras", kind: "terrace", topY: 0, xMin: -4, xMax: 4, zMin: 2, zMax: 6 },
    ],
    heroProps: [
      { id: "meja_teras", role: "hero", kind: "table", x: MEJA_TERAS_POS[0], y: 0, z: MEJA_TERAS_POS[2], radius: 0.7, height: 0.75, explicitColor: "#6e4a2e" },
      { id: "buku_baru", role: "hero", kind: "book", x: BUKU_BARU_POS[0], y: 0.75, z: BUKU_BARU_POS[2], radius: 0.25, height: 0.06, explicitColor: "#2f4157", support: { relation: "on-top-of", targetId: "meja_teras" } },
    ],
    ambientProps: [
      { id: "pot_anthurium_teras", role: "ambient", kind: "potted_plant", x: POT_TERAS_POS[0], y: 0, z: POT_TERAS_POS[2], radius: 0.2, height: 0.68, explicitColor: "#4d6646" },
    ],
    baseMaterialPalette: [
      { id: "kayu_jati_meja", albedoHex: "#6e4a2e", roughness: 0.85 },
      { id: "ubin_teras", albedoHex: "#b9a98e", roughness: 0.85 },
    ],
    hazardWatchlist: [
      "TimeJump sore (08:30 -> 16:30, maju — bukan mundur): S24 membawa timeJump: true; cahaya sore terlihat beda dari pagi (L105).",
      "Pak RT duduk sisi utara meja teras [0, 2.9] menghadap selatan (ke kamera) — jangan membelakangi kamera saat menulis.",
    ],
    // Village street (street_tiba_tiba_desember, group offset +24 x in
    // world.ts, alleyWidthM 4.2): the carriageway runs along Z at x=24
    // (21.9..26.1) — clear of this location (x -4..4), but the corridor
    // must be declared because worldContext.roadZoningApplied is true.
    hazardCorridors: [{ id: "road_street_tiba_tiba_desember", axis: "x", centerCoord: 24, halfWidth: 2.1, structureSetback: 0.35 }],
  },
  {
    id: "halaman_balai",
    name: "Halaman Balai — Wide Penutup + Open Question, Senja",
    horizon: { biome: "forest_valley", terrainRadiusM: 200, center: [0, 0, 11] },
    worldClockTime: "17:00",
    surfaces: [
      { id: "tanah_halaman", kind: "ground", topY: 0, xMin: -8, xMax: 8, zMin: 6, zMax: 16 },
    ],
    heroProps: [
      { id: "pohon_kelapa_halaman", role: "hero", kind: "tree", x: -6.5, y: 0, z: 14.5, radius: 0.6, height: 7.0, explicitColor: "#35523a" },
    ],
    ambientProps: [
      { id: "tong_sampah_halaman", role: "ambient", kind: "trash_can", x: TONG_HALAMAN_POS[0], y: 0, z: TONG_HALAMAN_POS[2], radius: 0.2, height: 0.72, explicitColor: "#505a64" },
    ],
    baseMaterialPalette: [
      { id: "tanah_halaman", albedoHex: "#9a8a6a", roughness: 0.95 },
      { id: "rumput_halaman", albedoHex: "#5f8a6a", roughness: 0.95 },
    ],
    hazardWatchlist: [
      "Wide penutup: Pak RT + Joko + Bu Siti berjajar menghadap kamera (selatan); pohon kelapa [-6.5, 14.5] di tepi frame kiri, jangan menutupi warga.",
    ],
    // Same village-street carriageway as teras_balai (x=24, 21.9..26.1) —
    // clear of this location (x -8..8).
    hazardCorridors: [{ id: "road_street_tiba_tiba_desember", axis: "x", centerCoord: 24, halfWidth: 2.1, structureSetback: 0.35 }],
  },
];

// Morning mist (hook/rapat) — montase membawa light-nya sendiri per bulan
// (lihat MONTASE_MONTHS); sore/senja hanya di payoff.
const MORNING_MIST = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };
const AFTERNOON = { timeOfDay: "midday" as const, weather: "clear" as const, tone: "warm" as const, hasWarmSource: true };

export const STORY_BEATS: StoryBeat[] = [
  {
    id: 1, label: "Hook — Setahun Ngapain Aja Ya, Tiba-tiba Desember", locationId: "balai_desa", mood: MORNING_MIST,
    camera: { pos: [-0.9, 1.56, -2.73], look: [-0.9, 1.45, -4.6], fov: 48, roll: 0 }, // [FIX 2026-12-07 R2] S1 crash-zoom end: fromPos [-0.9,1.6,-2.0], toFov 48 (dulu -1.18/-2.4/42; kalender "1" terpotong ~95% di tepi kiri R2 — teks band 0.97 m di font fallback DejaVu, lebih lebar dari asumsi probe lama).
    beatIntent: "Hook number_shock: crash zoom MCU Pak RT menatap kalender '1 DESEMBER' lalu menoleh ke kamera — kalimat hook selesai sebelum detik ke-3 (kata pertama 0.70 dtk). Beat camera is the S1 crash-zoom end.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_KALENDER_BASE, isDialogue: false },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "menatap_kalender" },
  },
  {
    id: 2, label: "Setup — Rapat Akhir Tahun, Buku Resolusi Dibuka", locationId: "balai_desa", mood: MORNING_MIST,
    camera: { pos: [-3.4, 1.7, -2.2], look: [0.3, 1.25, -2.9], fov: 44, roll: 0 },
    // [BEAT_CAM] S2 wide — mid-slide of the west-wall cross-axis
    // parallax (story.ts case 2): camera looks EAST across the table,
    // the episode's only cross-axis look (qa_floor_plan NO_CROSS_AXIS).
    beatIntent: "Wide rapat: Pak RT di meja utara membuka buku resolusi di depan warga; lalu MCU Pak RT membacakan. Narator VO setup (L2). Beat camera is the S2 wide.",
    // [FIX 2026-12-07] Pak RT DUDUK di S2/S3 (mode "sit" + SEAT_LIFT 0.20) — kepala di 1.24, bukan 1.48 berdiri. passiveActors supaya G11 (qa_camera) + passive framing (qa_breakdown) memeriksa kepala di tinggi yang benar; tanpa ini gate memakai 1.48 dan lolos padahal render memotong dagu (R1).
    passiveActors: [{ id: "pak_rt", pos: PAK_RT_BASE, headHeight: 1.24 }],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "buka_buku" },
  },
  {
    id: 3, label: "Resolusi Gagah Dibacakan", locationId: "balai_desa", mood: MORNING_MIST,
    camera: { pos: [0.86, 1.16, -0.04], look: [0.63, 1.08, -3.3], fov: 39, roll: 0 }, // [FIX 2026-12-07] S4 speakerCloseShot mid-shot (headHeight 1.24, dist 3.4) — dulu [0.85,1.4,-0.79] fov 39 dengan kepala 1.48.
    beatIntent: "Speaker close-up MCU Pak RT membacakan resolusi dengan gagah (L3, v3 excited); warga makin datar tiap resolusi. [ITEM 9.2 2026-12-07] Beat camera is the S4 speakerCloseShot mid-shot (was crash zoom — S1 already owns whip_pan; the list-reading is the dialogue beat, so speaker_mcu is the honest 4th family).",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true, headHeight: 1.24 }, // duduk (SEAT_LIFT 0.20) — kepala 1.24, bukan 1.48.
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "baca_resolusi" },
  },
  {
    id: 4, label: "MONTASE 12 BULAN — SATU KAMERA TETAP", locationId: "balai_desa", mood: MORNING_MIST,
    camera: { pos: MONTAGE_CAM_POS, look: MONTAGE_CAM_LOOK, fov: MONTAGE_CAM_FOV, roll: 0 },
    beatIntent: "MONTASE (S6-S17, 12 shot, 1 shot per bulan, hard cut, timeJump tiap bulan): SATU kamera locked-off [0,1.55,1.2] look [0,1.2,-3.0] fov 42 — TIDAK ADA gerakan kamera. Narasi v2 deadpan menyebut bulan; halaman kalender berbalik tiap cut (nama bulan >= 0.5 m). Delta per bulan lihat MONTASE_MONTHS — aksi selalu ngopi/gosip/tidur siang, posisi duduk selalu sama. Beat camera IS the montage camera.",
    // [FIX 2026-12-07] Pak RT + Joko DUDUK (mode "sit" + SEAT_LIFT 0.20) — kepala 1.24. passiveActors supaya G11 + passive framing memeriksa kepala duduk di semua 12 bulan (R1: gate memakai 1.48 dan lolos sementara dagu di balik meja). Bu Siti TIDAK di sini: ia hanya di 3 bulan gosip (Mei/Agu/Nov) di BU_SITI_MONTAGE_BASE — world.ts men-stage-nya; gate tidak memeriksa posisi per-bulan.
    passiveActors: [
      { id: "pak_rt", pos: PAK_RT_BASE, headHeight: 1.24 },
      { id: "joko", pos: JOKO_MONTAGE_BASE, headHeight: 1.24 },
    ],
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "montase_rutin", joko: "montase_rutin" },
  },
  {
    id: 5, label: "Bu Siti: Nol Besar!", locationId: "balai_desa", mood: MORNING_MIST,
    camera: { pos: [0.2, 1.63, -0.05], look: [-1.8, 1.24, -2.0], fov: 40, roll: 0 }, // [FIX 2026-12-07] S18 MCU mid-shot (look y 1.24, fov 42->38) — dulu [-0.6,1.55,-0.6] look y 1.4.
    beatIntent: "MCU Bu Siti menyindir sambil tertawa: resolusi gagah semua, yang kejadian nol besar (L5). Pak RT di latar mendengarkan, wajah berubah. Beat camera is the S18 MCU.",
    speakingActor: { id: "bu_siti", pos: BU_SITI_BASE, isDialogue: true, headHeight: 1.24 }, // duduk (SEAT_LIFT 0.20) — kepala 1.24, bukan 1.48.
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { bu_siti: "sindir_tertawa", pak_rt: "terdiam" },
  },
  {
    id: 6, label: "Twist — Satu Resolusi Kejadian: Sandal Baru", locationId: "balai_desa", mood: MORNING_MIST,
    camera: { pos: [1.1, 1.68, -0.75], look: [0.6, 1.24, -3.3], fov: 38, roll: 0 }, // [FIX 2026-12-07] S19 MCU mid-shot (look y 1.24, fov 40->37) — dulu [0.3,1.55,-1.8] look y 1.4.
    beatIntent: "MCU Pak RT sadar (L6): 'Eh, tunggu. Satu ada yang kejadian.' Lalu close-up sandal baru di atas meja — satu-satunya resolusi yang tercapai, yang ia lupa pernah tulis, karena yang lama putus. Beat camera is the S19 MCU.",
    speakingActor: { id: "pak_rt", pos: PAK_RT_BASE, isDialogue: true, headHeight: 1.24 }, // duduk (SEAT_LIFT 0.20) — kepala 1.24, bukan 1.48.
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "sadar_sandal" },
  },
  {
    id: 7, label: "Mekanisme — Holiday Paradox + Fresh Start Effect", locationId: "ruang_rapat", mood: MORNING_MIST,
    camera: { pos: [8.3, 1.6, 1.5], look: [8.3, 1.3, -4.5], fov: 65, roll: 0 }, // [FIX 2026-12-07] S21 edu wide (subject [8.3,1.3,-4.5], slide 8.1->8.5, fov 65) — fov 48 -> 65: qa_shot_contrast [SHOT_TOO_SIMILAR] 21->22 (S21 and the S22 two-shot were the same framing); at fov 65 the size ratio vs S22 is 1.43. TIDAK ada passiveActors di beat ini: S23 adalah cutaway tanpa aktor (ITEM 9.3) — menambahkan Pak RT akan membuat G11 memeriksa kepalanya di S23 dan gagal.
    beatIntent: "Edu di papan tulis: 'RUTINITAS SAMA = JEJAK TIPIS' + '1 JANUARI = HALAMAN BARU'. Narator VO (L7, v2) menjelaskan holiday paradox lalu fresh start effect; Pak RT mendengarkan di samping papan. [ITEM 9.3 2026-12-07] S23 is a cutawayBrollShot arc on the board — the fresh page IS the mechanism visualisation (B-roll, no actor in frame); S21 stays the edu wide. Buktinya sudah tampil di montase barusan. Beat camera is the S21 wide.",
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "dengar_edu" },
  },
  {
    id: 8, label: "Payoff + Open Question — Daftar yang Sama Persis", locationId: "teras_balai", mood: AFTERNOON,
    camera: { pos: [0.48, 1.6, 6.2], look: [0.35, 0.8, 3.2], fov: 48, roll: 0 }, // [FIX 2026-12-07] S24 orbit mid-shot (centre [0.35,1.1,3.2], r 3.0, height 0.5, arc -15..20, fov 48) — dulu [0.22,2.7,6.2] fov 44; kamera lama di y 2.7 menembus atap teras (frame oranye polos). Joko BERDIRI (1.48) — Pak RT duduk di teras TIDAK dicatat di beat ini karena beat yang sama dipakai S25 (ia berdiri di halaman, 1.48); satu headHeight tidak bisa keduanya.
    beatIntent: "Payoff (timeJump sore): Pak RT menulis resolusi tahun depan di teras; Joko melapor daftarnya sama persis (L8). Lalu wide halaman senja (S25): narator bertanya ke penonton — resolusi Januari kamu sudah kejadian belum? Beat camera is the S24 teras medium.",
    speakingActor: { id: "joko", pos: JOKO_TERAS_BASE, isDialogue: true },
    maxSinglePoseSec: 1.7,
    xfade: 0,
    characterStates: { pak_rt: "tulis_lagi", joko: "lapor_daftar" },
  },
];

export const STORY_BREAKDOWN: StoryBreakdown = {
  title: "Tiba-Tiba Desember (Holiday Paradox + Fresh Start Effect)",
  locations: LOCATIONS,
  beats: STORY_BEATS,
  stateTransitions: [
    { actorId: "pak_rt", fromState: "menatap_kalender", toState: "buka_buku", triggerBeatId: 2 },
    { actorId: "pak_rt", fromState: "buka_buku", toState: "baca_resolusi", triggerBeatId: 3 },
    { actorId: "pak_rt", fromState: "baca_resolusi", toState: "montase_rutin", triggerBeatId: 4 },
    { actorId: "pak_rt", fromState: "montase_rutin", toState: "terdiam", triggerBeatId: 5 },
    { actorId: "pak_rt", fromState: "terdiam", toState: "sadar_sandal", triggerBeatId: 6 },
    { actorId: "pak_rt", fromState: "sadar_sandal", toState: "dengar_edu", triggerBeatId: 7 },
    { actorId: "pak_rt", fromState: "dengar_edu", toState: "tulis_lagi", triggerBeatId: 8 },
    { actorId: "joko", fromState: "montase_rutin", toState: "lapor_daftar", triggerBeatId: 8 },
  ],
  propTimelines: [
    { propId: "kalender_dinding", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "buku_resolusi", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "cangkir_kopi", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sandal_baru", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "sandal_putus", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "papan_tulis_edu", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "payung", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "kipas_angin", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
    { propId: "bendera_17an", statesByBeat: Object.fromEntries(STORY_BEATS.map((b) => [b.id, "parked"])) },
  ],
  worldContext: {
    settingType: "kampung_jawa_tradisional",
    villageArchetype: "kampung_jawa_tradisional",
    primaryTimeMood: "morning_mist",
    contextualStructures: [
      "Balai desa Jawa (aula + ruang rapat + teras + halaman) — interior kayu + plester krem, BUKAN jalan kampung (world_domain interior)",
      "Spot tetap montase: meja rapat kayu jati + dua kursi + kalender berdiri raksasa (nama bulan >= 0.5 m) + jendela timur",
      "Papan tulis edukasi ruang rapat ('RUTINITAS SAMA = JEJAK TIPIS' + '1 JANUARI = HALAMAN BARU', papan_kapur)",
      "Teras balai sore (meja tulis + buku baru) + halaman senja (pohon kelapa, wide penutup)",
      "Signature set pieces: sig_kalender_12_bulan (kalender berdiri yang halamannya berbalik tiap bulan), sig_buku_resolusi (buku Januari yang dibacakan lalu ditulis lagi), sig_sandal_baru (sandal hijau di atas meja, twist)",
      "Cahaya: pagi berkabut (morning_mist) di aula; tiap bulan montase membawa cahayanya sendiri (pagi/hujan/siang/senja/mendung — lihat MONTASE_MONTHS); sore di teras, senja di halaman",
      "Far field kampung: atap limasan + pohon kelapa + menara masjid di kejauhan (build worker sets landmarks)",
    ],
    cc0AssetsUsed: [
      "metal_trash_can",
      "anthurium_botany_01",
    ],
    newAssetsAdded: [
      "Kalender berdiri 12 bulan (standing flip calendar, halaman berbalik per bulan, nama bulan >= 0.5 m)",
      "Buku resolusi Januari (buku tulis + daftar resolusi, dibacakan S4-S5 lalu ditulis lagi S24)",
      "Sandal baru hijau + sandal putus (twist props — yang remeh justru yang beres)",
      "Papan tulis edukasi (papan_kapur, dua baris kapur raksasa)",
      "Montase locked-off rig: satu kamera tetap + tabel delta 12 bulan (MONTASE_MONTHS)",
      "Kipas angin berdiri + payung + bendera 17-an (delta bulanan montase)",
    ],
    surpriseDevices: ["montase_12_bulan_satu_kamera_tetap", "kalender_halaman_berbalik", "twist_sandal_baru", "daftar_sama_persis_callback", "open_question_penonton"],
    signStylesUsed: ["papan_kapur", "papan_kayu_cat", "poster_kertas"],
    roadZoningApplied: true,
  },
};
