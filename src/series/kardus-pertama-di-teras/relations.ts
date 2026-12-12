// relations.ts — KONTRAK RELASI KARAKTER-OBJEK Ep1 "kardus-pertama-di-teras"
// Season RUMAH EMAK DIJUAL KAKAKKU (teras sore, kardus pertama).
// Perintah user 2026-12-12: NOL BUG relasi karakter-objek — semua angka di
// sini dihitung dari rig riil (src/core/toon.ts) + geometri set, BUKAN
// estimasi. World/story/breakdown WAJIB mengimpor konstanta ini, jangan
// redeclare literal (divergensi = kelas bug Season C).
//
// RIG SIT (toon.ts bodyFront): canvas sole=975, HH=2*headBlob.b≈222px,
// skala canvas SU=0,00216 m/px (cast.ts). Mode "sit" = duduk RENDAH:
//   torsoBot = sole - 0,2*HH  -> 0,096 m di atas sole (x skala aktor)
//   hipY     = torsoBot - 0,12*HH -> 0,153 m di atas sole
//   knee     = hipY + 0,2*HH (canvas turun) -> 0,058 m di atas sole
//   feet     = sole - 8u -> menapak di sole
// Konsekuensi kursi: hips TIDAK bisa di seat 0,45 m dengan kaki di lantai
// (sole harus naik). Solusi jujur kampung: kursi rotan rendah seat 0,38 m
// di atas lantai teras + DINGKLIK pijakan kaki Emak — sole Emak = permukaan
// atas dingklik, torsoBot Emak = permukaan atas seat. Kaki menapak riil,
// hips tidak tembus, tidak melayang. qa_penetration PEN_GROUND akan
// melaporkan base Emak "floating" vs slab teras -> waiver per-pasangan
// beralasan dingklik di story.ts (PENETRATION_ALLOW), dilaporkan WAIVED.
//
// HELD PROP: 2D HeldProp welded ke wrist (toon.ts drawHeldProp) — jalur
// resmi core (attachPropToActorSocket 3D deprecated/throw). Grip = titik
// tangan rig, bukan tebakan: prop arm hand = [tcx+side*(0,92*T.a+14u),
// shY+0,5*HH]; two_hand_hold hands = [tx-10u,ty] & [tx,ty],
// tx=tcx+dir*(1,15*T.a+18u), ty=chin+0,62*HH.

export type V3 = [number, number, number];

// --- Set: teras sore, kamera selatan menghadap utara (-z) -----------------
export const TERAS_FLOOR_TOP = 0.18; // permukaan atas slab teras (m)
export const TERAS_SLAB = { xMin: -3.2, xMax: 3.2, zMin: -2.6, zMax: 0.6 };
export const WALL_Z = -2.6; // dinding rumah, tebal 0,15, lubang pintu riil
export const DOOR_OPENING = { xMin: 0.85, xMax: 1.85, h: 2.1 }; // lebar 1,0 m
// Tiang teras di tepi luar, JAUH dari corridor wajah semua aktor (>0,35 m
// dari sumbu wajah + radius tiang 0,07): tiang x=±2,95 vs wajah terdekat
// Laras x=1,35 -> jarak sumbu 1,60 m; Emak x=-1,05 -> 1,90 m.
export const TIANG_POS: V3[] = [
  [-2.95, TERAS_FLOOR_TOP, 0.35],
  [2.95, TERAS_FLOOR_TOP, 0.35],
];
export const TIANG_RADIUS = 0.07;
export const FACE_CORRIDOR_MIN = 0.35;

// --- Emak duduk kursi teras + dingklik ------------------------------------
export const EMAK_SCALE = 0.85;
export const KURSI_POS: V3 = [-1.05, TERAS_FLOOR_TOP, -1.6];
export const KURSI_SEAT_TOP = TERAS_FLOOR_TOP + 0.38; // 0,56 seatY riil
export const KURSI_SEAT = { xMin: -1.32, xMax: -0.78, zMin: -1.86, zMax: -1.36 };
export const KURSI_BACK_Z = -1.9; // sandaran di belakang seat, top y 1,15
// torsoBot sit = sole + 0,096*scale -> sole agar torsoBot == seat top:
export const EMAK_SOLE_Y = KURSI_SEAT_TOP - 0.096 * EMAK_SCALE; // ≈0,478
export const EMAK_POS: V3 = [-1.05, EMAK_SOLE_Y, -1.54];
export const EMAK_HIP_Y = EMAK_SOLE_Y + 0.153 * EMAK_SCALE; // ≈0,608 di atas seat
export const DINGKLIK_TOP = EMAK_SOLE_Y; // kaki menapak permukaan ini
export const DINGKLIK = { xMin: -1.34, xMax: -0.76, zMin: -1.48, zMax: -1.12 };
// Mukena di pangkuan: HeldProp custom propHand="both", mode sit.
// Tangan sit-prop di shY+0,5*HH = torsoBot-0,48*HH (canvas) ≈ seat+0,20 m.
// Bundle mukena digambar dari titik tangan ke bawah 38u (≈0,077 m x skala)
// -> dasar bundle ≈ hipY (pangkuan/thigh top), lebar 70u di antara dua
// tangan. Support = pangkuan, lapisan depan torso — tidak tembus badan.
export const MUKENA = { widthU: 70, dropU: 38, support: "pangkuan_emak" } as const;

// --- Laras berdiri ambang pintu pegang nampan obat -------------------------
export const LARAS_SCALE = 0.92;
export const LARAS_POS: V3 = [1.35, TERAS_FLOOR_TOP, -2.32]; // di dalam lubang pintu
// Cek ambang: silinder aktor r=0,32*scale=0,294; kusen x 0,85/1,85 ->
// clearance sisi = 0,50-0,294 = 0,206 m > 0. Kaki sole = lantai teras.
export const LARAS_RADIUS = 0.32 * LARAS_SCALE;
// Nampan: armPose two_hand_hold + HeldProp custom propHand="right"
// (anchor tx,ty; tangan kiri tx-10u di bawah tepi kiri nampan). Nampan
// digambar berpusat di antara dua tangan, obat+gelas di atas permukaan
// nampan (dasar botol = permukaan nampan, bukan melayang).
export const NAMPAN = { widthU: 64, support: "dua_tangan_laras" } as const;

// --- Hendra masuk bawa kardus+lakban, letakkan di lantai ------------------
export const HENDRA_SCALE = 0.98;
export const HENDRA_ENTER_POS: V3 = [0.15, TERAS_FLOOR_TOP, 0.25]; // dari halaman naik teras
export const HENDRA_PLACE_POS: V3 = [0.1, TERAS_FLOOR_TOP, -0.55];
// Kardus dibawa: HeldProp custom two_hand_hold (kardus besar di dua tangan,
// lakban roll di atas kardus, dasar lakban = permukaan atas kardus).
// Kardus diletakkan: prop 3D di lantai teras, dasar = TERAS_FLOOR_TOP,
// di luar corridor wajah Emak/Laras (x 0,1 vs wajah -1,05/1,35).
export const KARDUS_SIZE = { w: 0.62, h: 0.48, d: 0.45 };
export const KARDUS_FLOOR_POS: V3 = [
  0.1,
  TERAS_FLOOR_TOP + KARDUS_SIZE.h / 2,
  -1.05,
];
export const LAKBAN_ON_KARDUS_Y =
  TERAS_FLOOR_TOP + KARDUS_SIZE.h; // dasar roll = atas kardus

// Jarak antar aktor (pusat ke pusat, wajib >= 0,45 m):
// Emak-Laras 2,53 m; Emak-Hendra(place) 1,53 m; Laras-Hendra(place) 2,20 m.
export const ACTOR_MIN_DIST = 0.45;

// --- Deklarasi relasi per shot (diisi final mengikuti naskah ep01) --------
// Setiap shot WAJIB punya baris di sini sebelum world dibangun.
export type ShotRelation = {
  shot: number;
  subject: string;
  relations: string[];
  lighting_intent: "front" | "backlit" | "silhouette";
};

// Sore teras: cahaya dari atas-depan (barat-daya), god-ray cone terbuka
// dari celah atap teras ke lantai, opacity 0,06-0,14, debu hanya di beam,
// beam TIDAK menembus atap/dinding, wajah tidak backlit gelap.
export const LIGHTING_INTENT_EP1 =
  "sore teras: front atas-depan, cone terbuka dari celah atap teras ke lantai teras, opacity 0,06-0,14";

export const SHOT_RELATIONS_DRAFT: ShotRelation[] = [
  {
    shot: 1,
    subject: "hendra",
    lighting_intent: "front",
    relations: [
      "emak sit kursi seatY=0,56 sole=dingklik 0,478 kaki menapak",
      "mukena pangkuan emak HeldProp both",
      "laras stand ambang pintu sole=0,18 nampan two_hand_hold grip",
      "hendra masuk bawa kardus+lakban HeldProp two_hand_hold",
      "tiang corridor wajah >=1,60m, aktor >=1,53m",
    ],
  },
];
