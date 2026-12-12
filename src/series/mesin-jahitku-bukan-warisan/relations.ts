// relations.ts — Ep9 mesin-jahitku-bukan-warisan, season RUMAH EMAK
// DIJUAL KAKAKKU. Gang depan rumah + teras SORE, atap ditambal warga,
// mesin jahit Laras diangkut Hendra ke teras. Denah core
// rumahEmakWorld groundY tunggal 0, dinding depan z=1,4 pintu x=-0,9
// jendela x=1,3 slab-cells lubang riil, tiang teras x=+-3,1 z=3,0 +
// tiang gang x=-3,6 z=5,5 luar corridor wajah.
// Kontrak naskah ep09.md (angka final registry = sumber kebenaran):
// - Mesin jahit SUPPORT meja kecil teras topY 0,72 bottom persis,
//   footprint dalam meja; Hendra grip dua tangan sisi mesin y~0,85
//   (pose two_hand_hold, mejaEdgeDist 0,45, silinder tidak tembus
//   meja/mesin), Laras halangi di depan mesin jarak aktor 0,95,
//   tangan kontak tepi meja, Nadia 0,80 dari Hendra gorengan grip.
// - Warga atap CROUCH support permukaan genteng topY 3,77 (kaki di
//   genteng, bukan melayang/tembus atap); dua warga tanah pegang
//   tangga support tanah+dinding, kaki tangga z=2,0 = 0,60 dari
//   dinding z=1,4, tangga AABB tidak tembus atap/aktor.
// - Pegangan bambu kamar mandi annex barat muka terbuka, mount
//   dinding x=-5,05 (bracket kontak dinding, batang di luar muka).
// - Emak sit_chair kursi teras seat 0,45 scale 1 mukena grip
//   pangkuan; akhir BERDIRI ambang pintu groundY 0 tongkat grip
//   tipToSole ujung support lantai (dissolve dari kursi).
// - Laras nampan gorengan grip dua tangan y1,00; Bu Wati berdiri
//   gang; kardus 9 (3 tumpuk x 3 level) tepi timur gang luar disc
//   + corridor; jarak aktor dialog >=0,80, crowd >=0,70.
// Gate qa_relasi_karakter_objek BLOCKING, deklarasi hilang = FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  hendra: [0.95, 0, 3.25] as V3,
  laras: [0, 0, 3.25] as V3,
  laras_nampan: [-0.6, 0, 3.7] as V3,
  nadia: [1.75, 0, 3.25] as V3,
  emak_kursi: [-1.9, 0, 2.3] as V3,
  emak_ambang: [-0.9, 0, 1.8] as V3,
  bu_wati: [-1.75, 0, 4.0] as V3,
  warga_kiri: [1.55, 0, 2.35] as V3,
  warga_kanan: [2.9, 0, 2.35] as V3,
  warga_atap: [2.2, 3.77, 0.9] as V3,
  meja: [0.35, 0, 2.5] as V3,
  mesin: [0.35, 0.72, 2.5] as V3,
  tangga: [2.2, 0, 2.0] as V3,
  kardus: [2.35, 0, 5.05] as V3,
};

const KARDUS: RelasiScene["colliders"] = [4.4, 5.05, 5.7].flatMap((z, i) =>
  [0, 1, 2].map((lvl) => ({
    id: `kardus_${i * 3 + lvl + 1}`, kind: "kardus" as const,
    topY: 0.45 * (lvl + 1),
    min: [2.075, 0.45 * lvl, z - 0.275] as V3,
    max: [2.625, 0.45 * (lvl + 1), z + 0.275] as V3,
  })),
);

const COLLIDERS: RelasiScene["colliders"] = [
  { id: "lantai_teras", kind: "lantai", min: [-3.4, -0.12, 1.4], max: [3.4, 0, 3.2], topY: 0 },
  { id: "gang", kind: "lantai", min: [-6, -0.12, 3.2], max: [6, 0, 9], topY: 0 },
  { id: "lantai_dalam", kind: "lantai", min: [-3.4, -0.12, -1.6], max: [3.4, 0, 1.4], topY: 0 },
  { id: "dinding_depan_kiri_pintu", kind: "dinding", min: [-3.4, 0, 1.325], max: [-1.35, 3, 1.475] },
  { id: "dinding_depan_atas_pintu", kind: "dinding", min: [-1.35, 2.1, 1.325], max: [-0.45, 3, 1.475] },
  { id: "dinding_depan_tengah", kind: "dinding", min: [-0.45, 0, 1.325], max: [0.7, 3, 1.475] },
  { id: "dinding_depan_bawah_jendela", kind: "dinding", min: [0.7, 0, 1.325], max: [1.9, 0.9, 1.475] },
  { id: "dinding_depan_atas_jendela", kind: "dinding", min: [0.7, 2.1, 1.325], max: [1.9, 3, 1.475] },
  { id: "dinding_depan_kanan", kind: "dinding", min: [1.9, 0, 1.325], max: [3.4, 3, 1.475] },
  // Kamar mandi annex barat muka terbuka (depan z=2,6 tanpa dinding):
  // dinding barat x=-5,2..-5,05 tempat pegangan bambu mount.
  { id: "dinding_kamar_mandi_barat", kind: "dinding", min: [-5.2, 0, 1.475], max: [-5.05, 2.2, 2.6] },
  { id: "dinding_kamar_mandi_belakang", kind: "dinding", min: [-5.2, 0, 1.325], max: [-3.4, 2.2, 1.475] },
  // Pegangan bambu horizontal y0,85-0,93, bracket kontak dinding barat.
  { id: "pegangan_bambu", kind: "prop", topY: 0.93, min: [-5.02, 0.85, 1.7], max: [-4.94, 0.93, 2.3] },
  // Meja kecil teras topY 0,72 + mesin jahit support di atasnya.
  { id: "meja_teras_mesin", kind: "meja", topY: 0.72, min: [-0.2, 0, 2.2], max: [0.9, 0.72, 2.8] },
  { id: "mesin_jahit", kind: "mesin_jahit", topY: 1.02, min: [0.07, 0.72, 2.32], max: [0.63, 1.02, 2.68] },
  // Kursi teras Emak sit_chair seat 0,45 backDist 0,34 armrest 0,36.
  { id: "kursi_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [-2.26, 0, 1.91], max: [-1.54, 0.95, 2.46] },
  // Tangga bambu sandar dinding/atap: kaki z=2,0 (0,60 dari dinding
  // z=1,4), ujung atas z=1,66 y2,55 di bawah lisplang atap teras, tidak tembus atap.
  { id: "tangga_bambu", kind: "prop", topY: 2.55, min: [2.0, 0, 1.62], max: [2.4, 2.55, 2.05] },
  // Permukaan genteng tambalan tempat warga crouch: topY 3,77.
  { id: "atap_genteng_tambalan", kind: "prop", topY: 3.77, min: [1.7, 3.6, 0.4], max: [2.7, 3.77, 1.4] },
  ...KARDUS,
  { id: "tiang_teras_kiri", kind: "tiang", min: [-3.17, 0, 2.93], max: [-3.03, 2.6, 3.07] },
  { id: "tiang_teras_kanan", kind: "tiang", min: [3.03, 0, 2.93], max: [3.17, 2.6, 3.07] },
  { id: "tiang_gang", kind: "tiang", min: [-3.68, 0, 5.42], max: [-3.52, 5.2, 5.58] },
];

const OPENINGS: RelasiScene["openings"] = [
  { id: "pintu_depan", kind: "pintu", min: [-1.35, 0, 1.325], max: [-0.45, 2.1, 1.475] },
  { id: "jendela_depan", kind: "jendela", min: [0.7, 0.9, 1.325], max: [1.9, 2.1, 1.475] },
];

// Mesin jahit bottomY = topY meja 0,72 persis, footprint dalam meja.
const SUPPORTED: RelasiScene["supportedProps"] = [
  { id: "mesin_jahit", kind: "mesin_jahit", x: 0.35, z: 2.5, bottomY: 0.72, supportId: "meja_teras_mesin", halfW: 0.28, halfD: 0.18 },
];

const CAM_GANG = { x: 0.45, z: 6.8 };
const CAM_ATAP = { x: 0.2, z: 7.4 };

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    slug: "mesin-jahitku-bukan-warisan",
    groundY: 0,
    actingDisc: { x: 0.45, z: 2.9, r: 1.0 },
    discExemptIds: ["meja_teras_mesin", "mesin_jahit", "kursi_emak"],
    colliders: COLLIDERS,
    openings: OPENINGS,
    supportedProps: SUPPORTED,
    actors: [
      // Hook L1/L3/L4 + L10-L14: Hendra grip dua tangan sisi mesin
      // di meja, Laras halangi jarak 0,95, Nadia gorengan grip 0,80.
      { id: "hendra", shot: "mesin_teras", mode: "stand", x: POS.hendra[0], z: POS.hendra[2], actorY: 0, groundY: 0, scale: 1, mejaId: "meja_teras_mesin", mejaEdgeDistM: 0.45, camera: CAM_GANG },
      { id: "laras", shot: "mesin_teras", mode: "stand", x: POS.laras[0], z: POS.laras[2], actorY: 0, groundY: 0, scale: 0.92, mejaId: "meja_teras_mesin", mejaEdgeDistM: 0.45, camera: CAM_GANG },
      { id: "nadia", shot: "mesin_teras", mode: "stand", x: POS.nadia[0], z: POS.nadia[2], actorY: 0, groundY: 0, scale: 0.85, held: { kind: "gorengan", grip: "custom2d" }, camera: CAM_GANG },
    ],
  },
  {
    slug: "mesin-jahitku-bukan-warisan",
    groundY: 0,
    actingDisc: { x: -0.6, z: 3.4, r: 1.0 },
    discExemptIds: ["meja_teras_mesin", "mesin_jahit", "kursi_emak"],
    colliders: COLLIDERS,
    openings: OPENINGS,
    supportedProps: SUPPORTED,
    actors: [
      // Gang sore L2/L5-L9: warga atap crouch support genteng,
      // warga tanah pegang tangga, Emak sit_chair mukena grip,
      // Laras nampan gorengan grip dua tangan, Bu Wati berdiri.
      { id: "warga_atap", shot: "gang_atap", mode: "crouch", x: POS.warga_atap[0], z: POS.warga_atap[2], actorY: 3.77, groundY: 0, scale: 1, supportId: "atap_genteng_tambalan", held: { kind: "genteng_tambalan", grip: "custom2d" }, camera: CAM_ATAP },
      { id: "warga_kiri", shot: "gang_atap", mode: "stand", x: POS.warga_kiri[0], z: POS.warga_kiri[2], actorY: 0, groundY: 0, scale: 1, camera: CAM_ATAP },
      { id: "warga_kanan", shot: "gang_atap", mode: "stand", x: POS.warga_kanan[0], z: POS.warga_kanan[2], actorY: 0, groundY: 0, scale: 0.97, camera: CAM_ATAP },
      { id: "emak", shot: "gang_atap", mode: "sit_chair", x: POS.emak_kursi[0], z: POS.emak_kursi[2], actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: CAM_GANG },
      { id: "laras", shot: "gang_atap", mode: "stand", x: POS.laras_nampan[0], z: POS.laras_nampan[2], actorY: 0, groundY: 0, scale: 0.92, held: { kind: "nampan_gorengan", grip: "custom2d" }, camera: CAM_GANG },
      { id: "bu_wati", shot: "gang_atap", mode: "stand", x: POS.bu_wati[0], z: POS.bu_wati[2], actorY: 0, groundY: 0, scale: 0.95, camera: CAM_GANG },
    ],
  },
  {
    slug: "mesin-jahitku-bukan-warisan",
    groundY: 0,
    actingDisc: { x: 0.45, z: 2.9, r: 1.0 },
    discExemptIds: ["meja_teras_mesin", "mesin_jahit", "kursi_emak"],
    colliders: COLLIDERS,
    openings: OPENINGS,
    supportedProps: SUPPORTED,
    actors: [
      // Akhir L15-L17: Emak BERDIRI ambang pintu riil groundY 0,
      // tongkat grip tipToSole ujung lantai, dissolve dari kursi;
      // mesin tetap support meja teras, atap baru latar atas.
      { id: "emak", shot: "akhir_ambang", mode: "stand", x: POS.emak_ambang[0], z: POS.emak_ambang[2], actorY: 0, groundY: 0, scale: 1, held: { kind: "tongkat", grip: "custom2d", tipToSole: true }, camera: CAM_GANG },
      { id: "laras", shot: "akhir_ambang", mode: "stand", x: POS.laras[0], z: POS.laras[2], actorY: 0, groundY: 0, scale: 0.92, mejaId: "meja_teras_mesin", mejaEdgeDistM: 0.45, camera: CAM_GANG },
      { id: "hendra", shot: "akhir_ambang", mode: "stand", x: POS.hendra[0], z: POS.hendra[2], actorY: 0, groundY: 0, scale: 1, mejaId: "meja_teras_mesin", mejaEdgeDistM: 0.45, camera: CAM_GANG },
      { id: "nadia", shot: "akhir_ambang", mode: "stand", x: POS.nadia[0], z: POS.nadia[2], actorY: 0, groundY: 0, scale: 0.85, camera: CAM_GANG },
    ],
  },
];
