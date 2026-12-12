// relations.ts — Ep10 jangan-jual-rumah-ibumu, season RUMAH EMAK
// DIJUAL KAKAKKU. Halaman rumah Emak malam Nisfu Sya'ban, finale
// megengan kecil. Fasad rumah z=-2,2 (pintu x=-0,9 + jendela x=1,3
// lubang RIIL slab-cells), teras z -2,2..-1,2, halaman tanah
// groundY tunggal 0, kamera selatan +z. Lampu teras + lampu gantung
// halaman DARI ATAS (sodium-vapor), wajah Emak front tidak backlit.
// Kontrak naskah ep10.md + task builder (angka tidak diganti tebakan):
// - Emak SATU-SATUNYA kursi: sit_chair kursi tengah halaman (0,-0,35)
//   seatTop 0,45 scale 1,0 kaki lantai tanah groundY 0, mukena GRIP
//   pangkuan y0,62, tongkat bersandar sandaran kursi belakang tip
//   tanah terdaftar, sandal Mint bawah kursi support tikar/tanah.
// - Warga/keluarga LESEHAN tikar arc terdaftar topY tikar 0,02:
//   Laras (-0,85,-0,35) jarak Emak 0,85; Nadia (0,75,-0,35) jarak
//   0,75; Bu Wati (-1,75,0,55); pembeli (1,75,0,55); warga1
//   (-0,85,1,25); warga2 (0,85,1,25). Semua jarak antar-aktor
//   >=0,75 (>=0,45 task, >=0,70 crowd naskah), tepi tikar >=0,45.
//   Tidak campur bangku+lesehan: mode sit hanya di tikar, sit_chair
//   hanya Emak; perubahan mode penutup (Hendra lesehan, Laras
//   berdiri saklar) dideklarasikan per scene di bawah.
// - Hendra BERDIRI (2,55,1,35) seberang tikar surat kuasa GRIP
//   y1,00; Pak RT BERDIRI (-2,55,1,35) ujung tikar.
// - Insert L4: buku posyandu SUPPORT meja kecil topY 0,58 depan
//   Bu Wati + tangan Bu Wati grip buku; surat kuasa SUPPORT meja
//   yang sama sisi berlawanan, tidak bertumpuk buku.
// - Kardus terakhir depan Emak (0,0,38) jarak 0,73 SUPPORT tanah
//   halaman groundY 0 (di atas tikar megengan), belum ditutup lalu dibuka
//   Emak; mukena+sajadah GRIP pangkuan y0,65 penutup, lalu mukena
//   SUPPORT rak lemari topY 1,05 (dissolve).
// - Teh/gelas: gelas SUPPORT tikar topY 0,02 + gelas SUPPORT meja
//   topY 0,58, footprint di dalam support, tidak melayang.
// - Tiang teras hanya x=+-3,4 z=-1,2 margin wajah >0,35+poleR dari
//   semua aktor + corridor kamera-wajah wide.
// Gate qa_relasi_karakter_objek BLOCKING, deklarasi hilang = FAIL.
import type { RelasiScene } from "../../core/relasiKarakterObjek";

export type V3 = [number, number, number];

export const POS = {
  emak: [0, 0, -0.35] as V3,
  laras: [-0.85, 0.02, -0.35] as V3,
  nadia: [0.75, 0.02, -0.35] as V3,
  buWati: [-1.75, 0.02, 0.55] as V3,
  pembeli: [1.75, 0.02, 0.55] as V3,
  warga1: [-0.85, 0.02, 1.25] as V3,
  warga2: [0.85, 0.02, 1.25] as V3,
  hendra: [2.55, 0, 1.35] as V3,
  pakRt: [-2.55, 0, 1.35] as V3,
  meja: [-1.75, 0, 1.28] as V3,
  buku: [-1.95, 0.58, 1.28] as V3,
  surat: [-1.52, 0.58, 1.28] as V3,
  kardus: [0, 0, 0.38] as V3,
  tikar: [0, 0, 0.55] as V3,
  lemari: [2.85, 0, -1.75] as V3,
  saklar: [-2.2, 1.3, -2.1] as V3,
  larasSaklar: [-1.85, 0, -1.65] as V3,
  hendraLesehan: [1.75, 0.02, 0.55] as V3,
  pembeliPamit: [2.95, 0, 1.5] as V3,
  ayat: [0.2, 1.85, -2.08] as V3,
  sandal: [0.1, 0.02, -0.12] as V3,
};

const COLLIDERS: RelasiScene["colliders"] = [
  { id: "tanah_halaman", kind: "lantai", min: [-4.2, -0.12, -2.2], max: [4.2, 0, 3.4], topY: 0 },
  // Fasad slab-cells lubang RIIL pintu x=-0,9 w0,90 + jendela x=1,3
  // w1,20 sill 0,90 (z -2,275..-2,125)
  { id: "fasad_kiri_pintu", kind: "dinding", min: [-4.2, 0, -2.275], max: [-1.35, 3.1, -2.125] },
  { id: "fasad_atas_pintu", kind: "dinding", min: [-1.35, 2.1, -2.275], max: [-0.45, 3.1, -2.125] },
  { id: "fasad_tengah", kind: "dinding", min: [-0.45, 0, -2.275], max: [0.7, 3.1, -2.125] },
  { id: "fasad_bawah_jendela", kind: "dinding", min: [0.7, 0, -2.275], max: [1.9, 0.9, -2.125] },
  { id: "fasad_atas_jendela", kind: "dinding", min: [0.7, 2.1, -2.275], max: [1.9, 3.1, -2.125] },
  { id: "fasad_kanan", kind: "dinding", min: [1.9, 0, -2.275], max: [4.2, 3.1, -2.125] },
  // Tikar megengan 4,9x2,7 tebal 0,02 topY 0,02 di atas tanah
  { id: "tikar_megengan", kind: "tikar", topY: 0.02, thicknessM: 0.02, min: [-2.45, 0, -0.8], max: [2.45, 0.02, 1.9] },
  // Kursi Emak sit_chair seat 0,45 backDist 0,34 armrest 0,36
  { id: "kursi_emak", kind: "kursi", topY: 0.45, backDistM: 0.34, armrestLateralM: 0.36, min: [-0.36, 0, -0.74], max: [0.36, 0.95, -0.19] },
  // Meja kecil finale topY 0,58 depan Bu Wati (tepi 0,505 dari sumbu)
  { id: "meja_kecil", kind: "meja", topY: 0.58, min: [-2.175, 0.02, 1.055], max: [-1.325, 0.58, 1.505] },
  // Kardus terakhir depan Emak support tikar, top 0,47
  { id: "kardus_terakhir", kind: "kardus", topY: 0.45, min: [-0.275, 0, 0.105], max: [0.275, 0.45, 0.655] },
  // Lemari teras timur, rak mukena topY 1,05 (support mukena finale)
  { id: "lemari", kind: "lemari", topY: 1.05, min: [2.4, 0, -1.975], max: [3.3, 1.9, -1.35] },
  // Tiang teras tepi luar frame
  { id: "tiang_teras_barat", kind: "tiang", min: [-3.47, 0, -1.27], max: [-3.33, 2.9, -1.13] },
  { id: "tiang_teras_timur", kind: "tiang", min: [3.33, 0, -1.27], max: [3.47, 2.9, -1.13] },
  // Tongkat bersandar sandaran belakang kursi, tip tanah belakang
  { id: "tongkat_emak_sandar", kind: "prop", min: [0.4, 0, -0.95], max: [0.56, 0.98, -0.78] },
  // Saklar lampu teras support dinding fasad
  { id: "saklar_lampu_teras", kind: "prop", min: [-2.26, 1.22, -2.13], max: [-2.14, 1.38, -2.08] },
  // Gelas teh support tikar + support meja (bottom = topY support)
  { id: "gelas_teh_tikar", kind: "prop", topY: 0.14, min: [0.3, 0.02, 0.95], max: [0.4, 0.14, 1.05] },
  { id: "gelas_teh_meja", kind: "prop", topY: 0.7, min: [-1.42, 0.58, 1.4], max: [-1.34, 0.7, 1.48] },
  // Sandal Mint bawah kursi Emak support tikar
  { id: "sandal_mint", kind: "prop", topY: 0.055, min: [-0.05, 0.02, -0.22], max: [0.25, 0.055, -0.02] },
];

const OPENINGS: RelasiScene["openings"] = [
  { id: "pintu_depan", kind: "pintu", min: [-1.35, 0, -2.275], max: [-0.45, 2.1, -2.125] },
  { id: "jendela_depan", kind: "jendela", min: [0.7, 0.9, -2.275], max: [1.9, 2.1, -2.125] },
];

// Teh support tikar/meja + tongkat tip tanah + sandal support tikar:
// bottomY = topY support persis, footprint di dalam support.
const SUPPORTED_BASE: RelasiScene["supportedProps"] = [
  { id: "gelas_teh_tikar", kind: "gelas", x: 0.35, z: 1.0, bottomY: 0.02, supportId: "tikar_megengan", halfW: 0.05, halfD: 0.05 },
  { id: "gelas_teh_meja", kind: "gelas", x: -1.38, z: 1.44, bottomY: 0.58, supportId: "meja_kecil", halfW: 0.04, halfD: 0.04 },
  { id: "tongkat_emak_sandar", kind: "tongkat", x: 0.48, z: -0.86, bottomY: 0, supportId: "tanah_halaman", halfW: 0.08, halfD: 0.08 },
  { id: "sandal_mint", kind: "sandal", x: 0.1, z: -0.12, bottomY: 0.02, supportId: "tikar_megengan", halfW: 0.15, halfD: 0.1 },
  { id: "kardus_terakhir", kind: "kardus", x: 0, z: 0.38, bottomY: 0, supportId: "tanah_halaman", halfW: 0.275, halfD: 0.275 },
];

const CAM_WIDE = { x: 0.3, z: 7.2 };

const base = {
  slug: "jangan-jual-rumah-ibumu",
  groundY: 0,
  actingDisc: { x: 0, z: -0.35, r: 1.0 },
  discExemptIds: ["kursi_emak", "meja_kecil", "kardus_terakhir", "tongkat_emak_sandar", "sandal_mint"],
  colliders: COLLIDERS,
  openings: OPENINGS,
};

// Cast lengkap 9 aktor tiap scene, tanpa dup id. Mode per scene
// dideklarasikan benar: Emak sit_chair selalu; lesehan sit tikar;
// berdiri stand tanah. Penutup: Hendra lesehan, Laras stand saklar,
// pembeli stand pamit — perubahan lewat dissolve, bukan teleport
// dalam shot yang sama.
const castMain = (shot: string): RelasiScene["actors"] => [
  { id: "emak", shot, mode: "sit_chair", x: 0, z: -0.35, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena", grip: "custom2d" }, camera: CAM_WIDE },
  { id: "laras", shot, mode: "sit", x: -0.85, z: -0.35, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
  { id: "nadia", shot, mode: "sit", x: 0.75, z: -0.35, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
  { id: "bu_wati", shot, mode: "sit", x: -1.75, z: 0.55, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", mejaId: "meja_kecil", mejaEdgeDistM: 0.505, held: { kind: "buku_posyandu", grip: "custom2d" }, camera: CAM_WIDE },
  { id: "pembeli", shot, mode: "sit", x: 1.75, z: 0.55, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
  { id: "warga1", shot, mode: "sit", x: -0.85, z: 1.25, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
  { id: "warga2", shot, mode: "sit", x: 0.85, z: 1.25, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
  { id: "hendra", shot, mode: "stand", x: 2.55, z: 1.35, actorY: 0, groundY: 0, scale: 1, held: { kind: "surat_kuasa", grip: "custom2d" }, camera: CAM_WIDE },
  { id: "pak_rt", shot, mode: "stand", x: -2.55, z: 1.35, actorY: 0, groundY: 0, scale: 1, camera: CAM_WIDE },
];

export const RELASI_KARAKTER_OBJEK: RelasiScene[] = [
  {
    ...base,
    supportedProps: SUPPORTED_BASE,
    actors: castMain("finale_L1-L3_L5-L14"),
  },
  {
    // Insert L4: buku SUPPORT meja + tangan Bu Wati grip buku,
    // surat kuasa SUPPORT meja sisi berlawanan tidak bertumpuk.
    ...base,
    colliders: [
      ...COLLIDERS,
      { id: "buku_posyandu", kind: "prop", topY: 0.615, min: [-2.1, 0.58, 1.17], max: [-1.8, 0.615, 1.39] },
      { id: "surat_kuasa", kind: "prop", topY: 0.595, min: [-1.64, 0.58, 1.16], max: [-1.4, 0.595, 1.4] },
    ],
    supportedProps: [
      ...SUPPORTED_BASE,
      { id: "buku_posyandu", kind: "buku", x: -1.95, z: 1.28, bottomY: 0.58, supportId: "meja_kecil", halfW: 0.15, halfD: 0.11 },
      { id: "surat_kuasa", kind: "surat", x: -1.52, z: 1.28, bottomY: 0.58, supportId: "meja_kecil", halfW: 0.12, halfD: 0.12 },
    ],
    actors: castMain("insert_L4").map((a) =>
      a.id === "hendra" ? { ...a, held: undefined } : a),
  },
  {
    // Penutup L15-L17: Emak buka kardus terakhir mukena+sajadah
    // GRIP pangkuan, Laras BERDIRI saklar dinding teras, Hendra
    // LESEHAN tikar paling belakang, pembeli BERDIRI pamit timur,
    // Nadia lesehan sebelah Emak. Ayat insert setelah konflik.
    ...base,
    supportedProps: SUPPORTED_BASE,
    actors: [
      { id: "emak", shot: "penutup_L15-L17", mode: "sit_chair", x: 0, z: -0.35, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", held: { kind: "mukena_sajadah", grip: "custom2d" }, camera: CAM_WIDE },
      { id: "laras", shot: "penutup_L15-L17", mode: "stand", x: -1.85, z: -1.65, actorY: 0, groundY: 0, scale: 1, camera: CAM_WIDE },
      { id: "nadia", shot: "penutup_L15-L17", mode: "sit", x: 0.75, z: -0.35, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
      { id: "bu_wati", shot: "penutup_L15-L17", mode: "sit", x: -1.75, z: 0.55, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", mejaId: "meja_kecil", mejaEdgeDistM: 0.505, camera: CAM_WIDE },
      { id: "hendra", shot: "penutup_L15-L17", mode: "sit", x: 1.75, z: 0.55, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
      { id: "warga1", shot: "penutup_L15-L17", mode: "sit", x: -0.85, z: 1.25, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
      { id: "warga2", shot: "penutup_L15-L17", mode: "sit", x: 0.85, z: 1.25, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
      { id: "pembeli", shot: "penutup_L15-L17", mode: "stand", x: 2.95, z: 1.5, actorY: 0, groundY: 0, scale: 1, camera: CAM_WIDE },
      { id: "pak_rt", shot: "penutup_L15-L17", mode: "stand", x: -2.55, z: 1.35, actorY: 0, groundY: 0, scale: 1, camera: CAM_WIDE },
    ],
  },
  {
    // Dissolve lemari: mukena SUPPORT rak lemari topY 1,05,
    // Emak tetap sit_chair tanpa grip (mukena sudah kembali).
    ...base,
    colliders: [
      ...COLLIDERS,
      { id: "mukena_lemari", kind: "prop", topY: 1.13, min: [2.7, 1.05, -1.61], max: [3.0, 1.13, -1.39] },
    ],
    supportedProps: [
      ...SUPPORTED_BASE,
      { id: "mukena_lemari", kind: "mukena", x: 2.85, z: -1.5, bottomY: 1.05, supportId: "lemari", halfW: 0.15, halfD: 0.11 },
    ],
    actors: [
      { id: "emak", shot: "lemari_freeze", mode: "sit_chair", x: 0, z: -0.35, actorY: 0, groundY: 0, scale: 1, supportId: "kursi_emak", camera: CAM_WIDE },
      { id: "laras", shot: "lemari_freeze", mode: "stand", x: -1.85, z: -1.65, actorY: 0, groundY: 0, scale: 1, camera: CAM_WIDE },
      { id: "nadia", shot: "lemari_freeze", mode: "sit", x: 0.75, z: -0.35, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
      { id: "bu_wati", shot: "lemari_freeze", mode: "sit", x: -1.75, z: 0.55, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", mejaId: "meja_kecil", mejaEdgeDistM: 0.505, camera: CAM_WIDE },
      { id: "hendra", shot: "lemari_freeze", mode: "sit", x: 1.75, z: 0.55, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
      { id: "warga1", shot: "lemari_freeze", mode: "sit", x: -0.85, z: 1.25, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
      { id: "warga2", shot: "lemari_freeze", mode: "sit", x: 0.85, z: 1.25, actorY: 0.02, groundY: 0.02, scale: 1, supportId: "tikar_megengan", camera: CAM_WIDE },
      { id: "pembeli", shot: "lemari_freeze", mode: "stand", x: 2.95, z: 1.5, actorY: 0, groundY: 0, scale: 1, camera: CAM_WIDE },
      { id: "pak_rt", shot: "lemari_freeze", mode: "stand", x: -2.55, z: 1.35, actorY: 0, groundY: 0, scale: 1, camera: CAM_WIDE },
    ],
  },
];
