// relations.ts — Ep5 cap-jempol-yang-ditolak, season RUMAH EMAK
// DIJUAL KAKAKKU. Posyandu lansia/rumah Bu Wati pagi, interior muka
// terbuka, groundY tunggal 0. Kontrak naskah ep05.md + fondasi core
// relasiKarakterObjek/rumahEmakWorld:
// - Emak sit_chair kursi posyandu seatTop 0,45 = 0,45*scale(1,0),
//   actorY=groundY=0 kaki menapak lantai sandal Mint biru.
// - Meja posyandu createMejaBaku topY 0,75 footprint x[-0,55,0,85]
//   z[0,55,1,20]: buku posyandu SUPPORT meja bottomY 0,75 (top buku
//   0,79), surat kuasa SUPPORT meja sisi berlawanan bottomY 0,75
//   (footprint tidak bertumpuk: buku maxX -0,09, surat minX 0,37,
//   celah 0,46), bantalan cap SUPPORT meja, tensimeter SUPPORT meja.
// - Cap jempol KE BUKU bukan surat: disc tinta bottomY 0,79 persis di
//   permukaan buku (jari menyentuh permukaan, tidak tembus buku),
//   surat tetap kosong tanpa cap. Akhir: Hendra GRIP surat kuasa
//   custom2d y~1,00, Emak jempol bertinta terangkat grip custom2d.
// - Bu Wati BERDIRI groundY pegang/tulis buku+pena grip custom2d,
//   manset tensi melingkar lengan Emak (prop 2D di kartu Emak),
//   timbangan berdiri SUPPORT lantai tepi barat.
// - Laras tas Emak grip, Pak RT BERDIRI groundY tangan kosong ujung
//   meja, Hendra BERDIRI seberang meja jarak Emak 1,80.
// - Kardus kelima: 5 kardus stack tepi timur x2,75 di luar acting
//   disc + corridor kamera-wajah, terlihat tepi frame wide.
// - Dinding belakang slab-cells lubang RIIL pintu x-2,4 + jendela
//   x1,7 (createWallWithOpenings), muka depan terbuka, tiang x+-3,1.
// - Jarak aktor semua pasangan >=0,94 (>=0,45 gate, >=0,85 dialog).
// Gate qa_relasi_karakter_objek BLOCKING, deklarasi hilang = FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  emak: [-0.75, 0, 0.2] as V3,
  bu_wati: [-1.6, 0, -0.2] as V3,
  laras: [-1.75, 0, 0.75] as V3,
  hendra: [1.05, 0, 0.2] as V3,
  pak_rt: [2.0, 0, 0.75] as V3,
  meja: [0.15, 0, 0.875] as V3,
  buku: [-0.25, 0.75, 0.85] as V3,
  surat: [0.5, 0.75, 0.85] as V3,
  bantalan: [0.14, 0.75, 0.85] as V3,
  kardus: [2.75, 0, 1.95] as V3,
};

const COLLIDERS: RelasiScene["colliders"] = [
  { id: "lantai_posyandu", kind: "lantai", min: [-3.4, -0.12, -1.6], max: [3.4, 0, 1.6], topY: 0 },
  { id: "teras_depan", kind: "lantai", min: [-4.5, -0.12, 1.6], max: [4.5, 0, 5.5], topY: 0 },
  // Dinding belakang slab-cells lubang RIIL (z -1,675..-1,525):
  // pintu x[-2,85,-1,95] h2,1, jendela x[1,05,2,35] sill0,95 h1,15
  { id: "dinding_belakang_kiri", kind: "dinding", min: [-3.4, 0, -1.675], max: [-2.85, 3, -1.525] },
  { id: "dinding_belakang_atas_pintu", kind: "dinding", min: [-2.85, 2.1, -1.675], max: [-1.95, 3, -1.525] },
  { id: "dinding_belakang_tengah", kind: "dinding", min: [-1.95, 0, -1.675], max: [1.05, 3, -1.525] },
  { id: "dinding_belakang_bawah_jendela", kind: "dinding", min: [1.05, 0, -1.675], max: [2.35, 0.95, -1.525] },
  { id: "dinding_belakang_atas_jendela", kind: "dinding", min: [1.05, 2.1, -1.675], max: [2.35, 3, -1.525] },
  { id: "dinding_belakang_kanan", kind: "dinding", min: [2.35, 0, -1.675], max: [3.4, 3, -1.525] },
  { id: "dinding_samping_kiri", kind: "dinding", min: [-3.475, 0, -1.525], max: [-3.325, 3, 1.6] },
  { id: "dinding_samping_kanan", kind: "dinding", min: [3.325, 0, -1.525], max: [3.475, 3, 1.6] },
  // Meja posyandu createMejaBaku(0.15,0.875,w1.4,d0.65,topY0.75)
  { id: "meja_posyandu", kind: "meja", topY: 0.75, min: [-0.55, 0, 0.55], max: [0.85, 0.75, 1.2] },
  // Kursi Emak createKursiTeras(-0.75,0.2): seat 0,45 back 0,34 arm 0,36
  { id: "kursi_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [-1.11, 0, -0.19], max: [-0.39, 0.95, 0.56] },
  // Buku + surat di permukaan meja (kontak topY, bukan tembus)
  { id: "buku_posyandu", kind: "prop", topY: 0.79, min: [-0.41, 0.75, 0.74], max: [-0.09, 0.79, 0.96] },
  { id: "surat_kuasa", kind: "prop", topY: 0.762, min: [0.37, 0.75, 0.76], max: [0.63, 0.762, 0.94] },
  // Timbangan berdiri support lantai tepi barat + tongkat bersandar
  { id: "timbangan", kind: "prop", topY: 1.05, min: [-2.55, 0, -0.75], max: [-2.15, 1.05, -0.35] },
  { id: "tongkat_emak", kind: "prop", topY: 0.95, min: [-1.42, 0, -1.48], max: [-1.34, 0.95, -1.4] },
  // Kardus kelima: 5 stack tepi timur (2 lantai + 2 + 1)
  { id: "kardus_1", kind: "kardus", topY: 0.45, min: [2.475, 0, 1.675], max: [3.025, 0.45, 2.225] },
  { id: "kardus_2", kind: "kardus", topY: 0.45, min: [2.475, 0, 2.325], max: [3.025, 0.45, 2.875] },
  { id: "kardus_3", kind: "kardus", topY: 0.9, min: [2.475, 0.45, 1.675], max: [3.025, 0.9, 2.225] },
  { id: "kardus_4", kind: "kardus", topY: 0.9, min: [2.475, 0.45, 2.325], max: [3.025, 0.9, 2.875] },
  { id: "kardus_5", kind: "kardus", topY: 1.35, min: [2.475, 0.9, 1.675], max: [3.025, 1.35, 2.225] },
  { id: "tiang_kiri", kind: "tiang", min: [-3.17, 0, 1.53], max: [-3.03, 2.6, 1.67] },
  { id: "tiang_kanan", kind: "tiang", min: [3.03, 0, 1.53], max: [3.17, 2.6, 1.67] },
];

const OPENINGS: RelasiScene["openings"] = [
  { id: "pintu_belakang", kind: "pintu", min: [-2.85, 0, -1.675], max: [-1.95, 2.1, -1.525] },
  { id: "jendela_belakang", kind: "jendela", min: [1.05, 0.95, -1.675], max: [2.35, 2.1, -1.525] },
];

// Semua prop meja: bottomY = topY support persis, footprint di dalam
// meja x[-0,55,0,85] z[0,55,1,20], tidak saling bertumpuk.
const SUPPORTED_MEJA: RelasiScene["supportedProps"] = [
  { id: "buku_posyandu", kind: "buku", x: -0.25, z: 0.85, bottomY: 0.75, supportId: "meja_posyandu", halfW: 0.16, halfD: 0.11 },
  { id: "surat_kuasa", kind: "surat", x: 0.5, z: 0.85, bottomY: 0.75, supportId: "meja_posyandu", halfW: 0.13, halfD: 0.09 },
  { id: "bantalan_cap", kind: "bantalan", x: 0.14, z: 0.85, bottomY: 0.75, supportId: "meja_posyandu", halfW: 0.07, halfD: 0.05 },
  { id: "tensimeter", kind: "tensimeter", x: -0.45, z: 1.05, bottomY: 0.75, supportId: "meja_posyandu", halfW: 0.07, halfD: 0.05 },
];
// Cap jempol di permukaan BUKU: bottomY 0,79 = top buku persis
// (sentuh permukaan, nol tembus), surat tidak kena cap.
const CAP_DI_BUKU: RelasiScene["supportedProps"] = [
  { id: "cap_jempol_buku", kind: "cap_jempol", x: -0.2, z: 0.85, bottomY: 0.79, supportId: "buku_posyandu", halfW: 0.025, halfD: 0.03 },
];

const CAM = { x: 0.1, z: 5.6 };

const baseActors = (shot: string): RelasiScene["actors"] => [
  { id: "emak", shot, mode: "sit_chair", x: POS.emak[0], z: POS.emak[2], actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", mejaId: "meja_posyandu", mejaEdgeDistM: 0.4, held: { kind: "cap_jempol", grip: "custom2d" }, camera: CAM },
  { id: "bu_wati", shot, mode: "stand", x: POS.bu_wati[0], z: POS.bu_wati[2], actorY: 0, groundY: 0, scale: 0.95, held: { kind: "buku_posyandu", grip: "custom2d" }, camera: CAM },
  { id: "laras", shot, mode: "stand", x: POS.laras[0], z: POS.laras[2], actorY: 0, groundY: 0, scale: 0.92, held: { kind: "tas_emak", grip: "custom2d" }, camera: CAM },
  { id: "hendra", shot, mode: "stand", x: POS.hendra[0], z: POS.hendra[2], actorY: 0, groundY: 0, scale: 1, mejaId: "meja_posyandu", mejaEdgeDistM: 0.4, camera: CAM },
  { id: "pak_rt", shot, mode: "stand", x: POS.pak_rt[0], z: POS.pak_rt[2], actorY: 0, groundY: 0, scale: 1, camera: CAM },
];

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    slug: "cap-jempol-yang-ditolak", groundY: 0,
    actingDisc: { x: 0.1, z: 0.45, r: 1.0 },
    discExemptIds: ["meja_posyandu", "kursi_emak", "buku_posyandu", "surat_kuasa"],
    colliders: COLLIDERS, openings: OPENINGS,
    supportedProps: SUPPORTED_MEJA,
    // Hook-tengah L1-L11: surat+buku+bantalan support meja terpisah,
    // Emak sit_chair, Bu Wati tulis grip, Pak RT groundY ujung meja.
    actors: baseActors("hook_tengah_L1-L11"),
  },
  {
    slug: "cap-jempol-yang-ditolak", groundY: 0,
    actingDisc: { x: 0.1, z: 0.45, r: 1.0 },
    discExemptIds: ["meja_posyandu", "kursi_emak", "buku_posyandu", "surat_kuasa"],
    colliders: COLLIDERS, openings: OPENINGS,
    supportedProps: [...SUPPORTED_MEJA, ...CAP_DI_BUKU],
    // Cap L12-L14: jempol Emak ke BUKU (disc tinta di top buku 0,79),
    // surat di meja sebelahnya tetap kosong tanpa cap.
    actors: baseActors("cap_buku_L12-L14"),
  },
  {
    slug: "cap-jempol-yang-ditolak", groundY: 0,
    actingDisc: { x: 0.1, z: 0.45, r: 1.0 },
    discExemptIds: ["meja_posyandu", "kursi_emak", "buku_posyandu", "surat_kuasa"],
    colliders: COLLIDERS, openings: OPENINGS,
    supportedProps: [
      ...SUPPORTED_MEJA.filter((p) => p.id !== "surat_kuasa"),
      ...CAP_DI_BUKU,
    ],
    // Akhir L15-L17: Hendra GRIP surat kuasa belum ditandatangani,
    // Pak RT berbalik lewat muka terbuka (dissolve), kardus kelima
    // stack tepi timur luar corridor.
    actors: baseActors("akhir_L15-L17").map((a) =>
      a.id === "hendra" ? { ...a, held: { kind: "surat_kuasa", grip: "custom2d" as const } } : a),
  },
];
