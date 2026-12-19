/**
 * FISIKA RONDE 4 — Bagian F PROMPT-RONDE4 (gravitasi & fisika DIHITUNG).
 *
 * Prinsip:
 * - g = 9,81 m/s² SAMA di seluruh video. Yang boleh dilebihkan untuk mitos
 *   hanyalah kecepatan awal / skala, dan angkanya WAJIB tercatat (lihat
 *   KICK_MYTH di bawah + PHYSICS-API.md).
 * - ppm (px per meter) ditetapkan per shot/bidang kedalaman dari tokoh
 *   referensi: ppm = tinggi_tokoh_px / tinggi_tokoh_m.
 * - Benda kaku (perahu, kayu, batu, rumah) HANYA translasi + rotasi mengelilingi
 *   pusat massa dengan kecepatan sudut KONSTAN di udara. Tidak pernah berubah
 *   bentuk (bug ronde 3: perahu melengkung seperti karet — dilarang).
 * - Semua fungsi murni & deterministik: posisi adalah fungsi analitik waktu,
 *   bukan integrasi langkah, jadi gate F5 bisa memeriksa percepatan vertikal
 *   hasil ekspor per frame terhadap g_frame secara eksak.
 *
 * Konvensi sumbu layar: x ke kanan, y ke BAWAH (px). Kecepatan vertikal
 * vy positif = ke ATAS dalam rumus lempar (y = y0 − vy·t + ½·g·t²).
 */

export const G = 9.81; // m/s² — konstan seluruh video
export const FPS = 30;

// ---------------------------------------------------------------- skala (F1)

/** px per meter dari tokoh referensi di bidang kedalaman yang sama. */
export const ppmFromFigure = (figureHeightPx: number, figureHeightM: number): number =>
  figureHeightPx / figureHeightM;

/** Gravitasi di layar, px/s². */
export const gPx = (ppm: number): number => G * ppm;

/** Gravitasi per frame² pada fps tertentu (30 → penyebut 900). */
export const gFrame = (ppm: number, fps: number = FPS): number =>
  (G * ppm) / (fps * fps);

/** Meter → px pada ppm shot. */
export const mToPx = (m: number, ppm: number): number => m * ppm;
/** Px → meter pada ppm shot. */
export const pxToM = (px: number, ppm: number): number => px / ppm;

// ------------------------------------------------------------ jatuh bebas (F2)

export type FreeFall = {
  /** Posisi awal y (px, sumbu ke bawah). */
  y0: number;
  /** Kecepatan awal ke bawah (m/s); 0 = dari diam. */
  v0DownMps?: number;
};

/** y(t) = y0 + v0·t + ½·g·t²  (t detik, hasil px). */
export const freeFallY = (fall: FreeFall, ppm: number, tSec: number): number =>
  fall.y0 + mToPx((fall.v0DownMps ?? 0) * tSec + 0.5 * G * tSec * tSec, ppm);

/** Kecepatan ke bawah sesaat (m/s): v = v0 + g·t. */
export const freeFallSpeedMps = (fall: FreeFall, tSec: number): number =>
  (fall.v0DownMps ?? 0) + G * tSec;

/** Waktu jatuh sejauh h meter dari diam: t = √(2h/g). Jatuh 1 m ≈ 0,45 dtk. */
export const fallTimeSec = (heightM: number): number => Math.sqrt((2 * heightM) / G);

/** Kecepatan bentur setelah jatuh sejauh h meter dari diam (m/s). */
export const impactSpeedMps = (heightM: number): number => Math.sqrt(2 * G * heightM);

// ------------------------------------------------------- lintasan lempar (F2)

export type Launch = {
  /** Kecepatan awal total (m/s). */
  v0: number;
  /** Sudut lempar terhadap horizontal (derajat, ke atas). */
  thetaDeg: number;
  /** Komponen horizontal (m/s). */
  vx: number;
  /** Komponen vertikal awal ke atas (m/s). */
  vy: number;
  /** Waktu di udara sampai kembali ke ketinggian awal (detik). */
  airTimeSec: number;
  /** Ketinggian puncak di atas titik awal (meter). */
  hMaxM: number;
  /** Jarak horizontal sampai kembali ke ketinggian awal (meter). */
  rangeM: number;
};

const launchFromComponents = (vx: number, vy: number): Launch => {
  const airTimeSec = (2 * vy) / G;
  return {
    v0: Math.hypot(vx, vy),
    thetaDeg: (Math.atan2(vy, vx) * 180) / Math.PI,
    vx,
    vy,
    airTimeSec,
    hMaxM: (vy * vy) / (2 * G),
    rangeM: vx * airTimeSec,
  };
};

/** Lemparan dari kecepatan awal v0 (m/s) dan sudut θ (derajat). */
export const launchFromSpeedAngle = (v0: number, thetaDeg: number): Launch => {
  const th = (thetaDeg * Math.PI) / 180;
  return launchFromComponents(v0 * Math.cos(th), v0 * Math.sin(th));
};

/** Kecepatan yang dibutuhkan untuk mendarat sejauh D meter pada sudut θ:
 *  v = √(D·g / sin 2θ)  (tanah sejajar titik awal). */
export const launchForRange = (rangeM: number, thetaDeg: number): Launch => {
  const th = (thetaDeg * Math.PI) / 180;
  const v0 = Math.sqrt((rangeM * G) / Math.sin(2 * th));
  return launchFromSpeedAngle(v0, thetaDeg);
};

/** Lemparan dari waktu udara yang diinginkan T (detik) dan sudut θ.
 *  Berguna saat timing shot sudah terkunci narasi: vy = g·T/2. */
export const launchForAirTime = (airTimeSec: number, thetaDeg: number): Launch => {
  const vy = (G * airTimeSec) / 2;
  const th = (thetaDeg * Math.PI) / 180;
  return launchFromComponents(vy / Math.tan(th), vy);
};

export type BodyState = {
  /** Posisi pusat massa (px). */
  x: number;
  y: number;
  /** Kecepatan sesaat (m/s); vyDown positif = bergerak ke bawah. */
  vxMps: number;
  vyDownMps: number;
  /** Sudut benda kaku (derajat, positif = searah jarum jam di layar). */
  angleDeg: number;
};

/**
 * Keadaan benda terlempar pada t detik setelah lepas kontak.
 * x(t) = x0 + vx·t ;  y(t) = y0 − vy·t + ½·g·t².
 * Rotasi mengelilingi pusat massa dengan ω KONSTAN (tanpa torsi di udara).
 */
export const projectileAt = (
  launch: Launch,
  originPx: {x: number; y: number},
  ppm: number,
  tSec: number,
  rotation?: {angle0Deg: number; omegaDegPerSec: number},
): BodyState => ({
  x: originPx.x + mToPx(launch.vx * tSec, ppm),
  y: originPx.y + mToPx(-launch.vy * tSec + 0.5 * G * tSec * tSec, ppm),
  vxMps: launch.vx,
  vyDownMps: -launch.vy + G * tSec,
  angleDeg: rotation
    ? rotation.angle0Deg + rotation.omegaDegPerSec * tSec
    : 0,
});

/** Sama seperti projectileAt, tetapi waktu dalam frame sejak lepas kontak. */
export const projectileAtFrame = (
  launch: Launch,
  originPx: {x: number; y: number},
  ppm: number,
  frame: number,
  rotation?: {angle0Deg: number; omegaDegPerSec: number},
  fps: number = FPS,
): BodyState => projectileAt(launch, originPx, ppm, frame / fps, rotation);

// ------------------------------------------------------------- odd rule (F2)

/**
 * Odd rule: dari puncak lintasan, jarak jatuh per frame bertambah
 * 1 : 3 : 5 : 7 : 9 … Satuan dasarnya ½·g_frame px.
 * Mengembalikan spacing px untuk n frame pertama setelah puncak.
 */
export const oddRuleSpacingPx = (ppm: number, frames: number, fps: number = FPS): number[] => {
  const unit = 0.5 * gFrame(ppm, fps);
  return Array.from({length: frames}, (_, i) => (2 * i + 1) * unit);
};

/** Rasio spacing terukur terhadap spacing frame pertama (target 1,3,5,7,9). */
export const oddRuleRatios = (spacingsPx: number[]): number[] =>
  spacingsPx.map((s) => s / spacingsPx[0]);

// ------------------------------------------------- benda kaku & rotasi (F2)

export type RigidTransform = {x: number; y: number; angleDeg: number};

/**
 * Terapkan transform benda kaku (translasi + rotasi SAJA) ke titik lokal.
 * Tidak ada skala/shear di sini dengan sengaja: bentuk tidak bisa berubah.
 */
export const rigidPoint = (
  local: {x: number; y: number},
  t: RigidTransform,
): {x: number; y: number} => {
  const a = (t.angleDeg * Math.PI) / 180;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  return {
    x: t.x + local.x * cos - local.y * sin,
    y: t.y + local.x * sin + local.y * cos,
  };
};

/** Sudut pada t detik dengan kecepatan sudut konstan ω (derajat/detik). */
export const angleAt = (angle0Deg: number, omegaDegPerSec: number, tSec: number): number =>
  angle0Deg + omegaDegPerSec * tSec;

/** ω yang dibutuhkan untuk berputar total Δθ selama T detik (konstan). */
export const omegaForTurn = (totalDeg: number, durationSec: number): number =>
  totalDeg / durationSec;

// ------------------------------------------------------------- benturan (F2)

/** Koefisien restitusi e menurut pasangan permukaan (F2). */
export const RESTITUTION = {
  /** Kayu menghantam tanah padat. */
  kayuTanah: 0.4, // rentang sah 0,3–0,5
  /** Kayu menghantam lumpur/tepi danau dangkal (benturan perahu 8A). */
  kayuLumpur: 0.15,
  /** Masuk air dalam: nyaris tidak memantul. */
  keAir: 0.02, // ±0
} as const;

/** Kecepatan pantul (m/s, ke atas) dari kecepatan bentur ke bawah. */
export const bounceSpeedMps = (impactDownMps: number, e: number): number =>
  e * impactDownMps;

/** Tinggi pantulan berikutnya (meter): h = (e·v)²/(2g). */
export const bounceHeightM = (impactDownMps: number, e: number): number => {
  const v = bounceSpeedMps(impactDownMps, e);
  return (v * v) / (2 * G);
};

/**
 * Tinggi cipratan sebanding kecepatan masuk air: tetesan tercepat keluar
 * dengan ±0,55× kecepatan masuk (faktor empiris animasi, tercatat di sini
 * supaya konsisten antar-shot), lalu mengikuti parabola yang sama.
 */
export const SPLASH_SPEED_FACTOR = 0.55;
export const splashHeightM = (entrySpeedMps: number): number => {
  const v = SPLASH_SPEED_FACTOR * entrySpeedMps;
  return (v * v) / (2 * G);
};

/**
 * Osilasi teredam setelah benturan/apung: A·e^(−ζωt)·cos(ωt).
 * Dipakai untuk ayunan pitch perahu & bob apung yang tenang sendiri.
 * ζ 0,08–0,2 = air tenang; ζ besar = lumpur (cepat diam).
 */
export const dampedOscillation = (
  tSec: number,
  opts: {amplitude: number; freqHz: number; zeta: number; phaseRad?: number},
): number => {
  const omega = 2 * Math.PI * opts.freqHz;
  return (
    opts.amplitude *
    Math.exp(-opts.zeta * omega * tSec) *
    Math.cos(omega * tSec + (opts.phaseRad ?? 0))
  );
};

/** Gerak apung diam: naik-turun 1–3% tinggi objek, periode 2–4 detik (E3). */
export const buoyancyBobPx = (
  tSec: number,
  objectHeightPx: number,
  periodSec: number = 3,
  fraction: number = 0.02,
): number =>
  objectHeightPx * fraction * Math.sin((2 * Math.PI * tSec) / periodSec);

// ------------------------------------------- aksi–reaksi penendang (F2)

export type KickPhase = 'anticipation' | 'swing' | 'contact' | 'followThrough' | 'recover';

export type KickTiming = {
  /** Frame kontak pertama (kaki menyentuh objek). */
  contactFrame: number;
  /** Anticipation 6–10 frame sebelum swing. */
  anticipationFrames: number;
  /** Swing kaki menuju kontak. */
  swingFrames: number;
  /** Kontak 1–2 frame. */
  contactFrames: number;
  /** Follow-through 8–12 frame. */
  followThroughFrames: number;
};

export const DEFAULT_KICK_TIMING: Omit<KickTiming, 'contactFrame'> = {
  anticipationFrames: 10,
  swingFrames: 8,
  contactFrames: 2,
  followThroughFrames: 12,
};

export type KickPose = {
  phase: KickPhase;
  /** Progres 0..1 di dalam fase berjalan. */
  phaseT: number;
  /** Ayunan kaki penendang 0 (siap) → 1 (kontak) → 1,25 (follow-through). */
  legSwing: number;
  /** Jongkok anticipation 0..1 (pinggul turun, berat pindah ke kaki tumpu). */
  crouch: number;
  /** Tekuk lutut kaki tumpu 0..1 (menahan berat + dorongan balik). */
  supportKneeBend: number;
  /** Recoil badan ke belakang 0..1 sesaat setelah kontak (aksi–reaksi). */
  recoil: number;
  /** Geser pinggul ke arah tendangan (px pada skala tokoh 620px; skalakan). */
  hipShiftPx: number;
};

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number): number => t * t * t;

/**
 * Pose penendang per frame relatif terhadap frame kontak.
 * Kontak adalah SATU-SATUNYA frame perubahan kecepatan objek (gate F5):
 * sebelum contactFrame objek diam, mulai contactFrame+contactFrames objek
 * sudah bergerak dengan v0 penuh. Kaki harus benar-benar menyentuh objek
 * pada frame kontak (worker scene menempatkan ujung kaki di titik kontak).
 */
export const kickPoseAt = (frame: number, timing: KickTiming): KickPose => {
  const {contactFrame, anticipationFrames, swingFrames, contactFrames, followThroughFrames} =
    timing;
  const swingStart = contactFrame - swingFrames;
  const anticipationStart = swingStart - anticipationFrames;
  const followEnd = contactFrame + contactFrames + followThroughFrames;

  if (frame < anticipationStart) {
    return {phase: 'anticipation', phaseT: 0, legSwing: 0, crouch: 0, supportKneeBend: 0.15, recoil: 0, hipShiftPx: 0};
  }
  if (frame < swingStart) {
    const t = clamp01((frame - anticipationStart) / anticipationFrames);
    const e = easeOutCubic(t);
    return {
      phase: 'anticipation', phaseT: t,
      legSwing: -0.18 * e, // kaki ditarik ke belakang
      crouch: e,
      supportKneeBend: 0.15 + 0.55 * e, // berat pindah ke kaki tumpu
      recoil: 0,
      hipShiftPx: -14 * e,
    };
  }
  if (frame < contactFrame) {
    const t = clamp01((frame - swingStart) / swingFrames);
    const e = easeInCubic(t); // kaki mempercepat menuju kontak
    return {
      phase: 'swing', phaseT: t,
      legSwing: -0.18 + 1.18 * e,
      crouch: 1 - 0.7 * e,
      supportKneeBend: 0.7 - 0.25 * e,
      recoil: 0,
      hipShiftPx: -14 + 34 * e,
    };
  }
  if (frame < contactFrame + contactFrames) {
    const t = clamp01((frame - contactFrame) / contactFrames);
    return {
      phase: 'contact', phaseT: t,
      legSwing: 1, // kaki MENYENTUH objek — tidak menembus, tidak melayang
      crouch: 0.3,
      supportKneeBend: 0.45,
      recoil: 0.35 * t, // dorongan balik mulai terasa
      hipShiftPx: 20,
    };
  }
  if (frame < followEnd) {
    const t = clamp01((frame - contactFrame - contactFrames) / followThroughFrames);
    const e = easeOutCubic(t);
    return {
      phase: 'followThrough', phaseT: t,
      legSwing: 1 + 0.25 * Math.sin(Math.PI * Math.min(1, t * 1.15)),
      crouch: 0.3 + 0.25 * Math.sin(Math.PI * t),
      supportKneeBend: 0.45 + 0.3 * Math.sin(Math.PI * t), // menahan recoil
      recoil: Math.sin(Math.PI * Math.min(1, t * 1.4)),
      hipShiftPx: 20 + 16 * e,
    };
  }
  const t = clamp01((frame - followEnd) / 18);
  const e = easeOutCubic(t);
  return {
    phase: 'recover', phaseT: t,
    legSwing: 1.05 * (1 - e),
    crouch: 0.3 * (1 - e),
    supportKneeBend: 0.45 - 0.3 * e,
    recoil: 0,
    hipShiftPx: 36 * (1 - e),
  };
};

// ------------------------------------------------- partikel balistik (F4)

const hash01 = (seed: number): number => {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/**
 * Tetesan cipratan/debu ke-i: kecepatan awal deterministik dari seed,
 * lalu parabola yang sama (gravitasi sama untuk benda kecil & besar).
 * Mengembalikan null bila tetesan sudah mendarat (di bawah permukaan).
 */
export const splashDropletAt = (
  index: number,
  originPx: {x: number; y: number},
  ppm: number,
  tSec: number,
  entrySpeedMps: number,
  surfaceYPx: number,
): {x: number; y: number} | null => {
  const r1 = hash01(index + 1);
  const r2 = hash01(index + 101);
  const speed = SPLASH_SPEED_FACTOR * entrySpeedMps * (0.45 + 0.55 * r1);
  const angleDeg = 55 + 70 * r2; // menyebar ke atas
  const launch = launchFromSpeedAngle(speed, angleDeg);
  const dir = index % 2 === 0 ? 1 : -1;
  const x = originPx.x + dir * mToPx(launch.vx * tSec, ppm);
  const y = originPx.y + mToPx(-launch.vy * tSec + 0.5 * G * tSec * tSec, ppm);
  if (y > surfaceYPx && tSec > 0.05) return null;
  return {x, y};
};

// ------------------------------------------- adegan tendangan 8A→8B (F3)

/**
 * ANGKA MITOS TERKUNCI — mengikuti shotlist ronde 4
 * (shared/produksi/r4-shotlist.md §Fisika mitos + shot 8A), diverifikasi
 * hitungannya di sini; selisih proyeksi dilaporkan di PHYSICS-API.md.
 *
 * - Perahu raksasa 24×7×6 m, massa ±25 ton. g tetap 9,81 m/s².
 * - Kontak kaki f48 relatif beat tendangan = 51,0 dtk absolut (kata
 *   "menendang"), lepas f49, udara 60 frame = 2,0 dtk, benturan f109 =
 *   53,03 dtk absolut (kata "jadilah"). Match cut 8A→8B di f94 terjadi saat
 *   perahu MASIH di udara (45/60 frame terbang, sudut −135°) — sesuai
 *   shotlist: siluet terbalik di udara → gunung, pendaratan di 8B.
 * - θ = 20°, v0 = 28,7 m/s (103 km/jam): vy = 9,81, vx = 26,95 m/s,
 *   D = 53,9 m, h_max pusat massa = 4,91 m. Terverifikasi: T = 2·vy/g =
 *   2,00 dtk, h = vy²/2g, D = vx·T — konsisten internal.
 * - Rotasi terbalik −180° selama terbang: ω = −90°/dtk konstan.
 * - Energi kinetik ½·25.000·28,7² ≈ 10,3 MJ; impuls ±717 kN·s. Kecepatan
 *   setara tendangan bola manusia terlatih; yang mitos massanya.
 * - Benturan tanah basah tepi danau: e = 0,2 → pantul 1,96 m/s, hop
 *   0,20 m, satu pantulan kecil teredam lalu transformasi gunung mengambil
 *   alih. Cipratan ±1,49 m. Recoil penendang ±0,4 m. Hentakan kamera
 *   maks 2 frame ±3 px DI KONTAK kaki (satu-satunya pengecualian nol shake).
 * - Proyeksi: ppm bidang perahu ±60→45 selama pull back; sumbu perahu +
 *   arah lempar diagonal kedalaman yaw 62° dari bidang layar (solusi
 *   shotlist supaya 24 m terbaca di portrait). Panjang tampak 676→507 px,
 *   perpindahan layar total ±1.329 px → kamera WAJIB pan mengikuti ±850 px
 *   dan tokoh keluar frame kiri sesudah follow-through. Lihat selisih
 *   tercatat di PHYSICS-API.md (tiga tuntutan framing tidak bisa sekaligus).
 * - Akibat benturan untuk audio: dentum kayu + sub-bass di kontak 51,0 dtk,
 *   hening 0,5 dtk sebelumnya; dentum tanah basah + cipratan di 53,03 dtk.
 */
const KICK_LAUNCH = launchForAirTime(2.0, 20);
const KICK_ORIGIN = {x: 560, y: 1260}; // pusat massa layar saat diam (px)

export const KICK_MYTH = {
  /** Frame relatif beat tendangan (beat mulai 49,40 dtk absolut). */
  contactFrame: 48,
  releaseFrame: 49,
  impactFrame: 109,
  matchCutFrame: 94,
  flightFrames: 60,
  proofFrames: 132,
  thetaDeg: 20,
  boatLengthM: 24,
  boatWidthM: 7,
  boatDepthM: 6,
  boatMassKg: 25000,
  ppmBoatStart: 60,
  ppmBoatEnd: 45,
  yawDeg: 62,
  restitution: 0.2,
  recoilM: 0.4,
  cameraShakePx: 3,
  cameraShakeFrames: 2,
  cameraPanPx: 850,
  omegaDegPerSec: omegaForTurn(-180, 2.0),
  launch: KICK_LAUNCH,
  originPx: KICK_ORIGIN,
} as const;

/** ppm bidang perahu per frame: 60 → 45 selama terbang (pull back). */
export const kickBoatPpmAtFrame = (frame: number): number => {
  const k = KICK_MYTH;
  const t = Math.min(1, Math.max(0, (frame - k.releaseFrame) / k.flightFrames));
  return k.ppmBoatStart + (k.ppmBoatEnd - k.ppmBoatStart) * t;
};

export type KickWorldState = {
  /** Jarak mendatar pusat massa dari titik lepas (meter). */
  xM: number;
  /** Ketinggian pusat massa di atas titik lepas (meter). */
  heightM: number;
  angleDeg: number;
  vyDownMps: number;
  phase: 'rest' | 'flight' | 'settling';
};

/** Keadaan perahu di dunia (meter) — inilah yang digate F5, bebas proyeksi. */
export const kickBoatWorldAtFrame = (frame: number): KickWorldState => {
  const k = KICK_MYTH;
  if (frame < k.releaseFrame) {
    return {xM: 0, heightM: 0, angleDeg: 0, vyDownMps: 0, phase: 'rest'};
  }
  if (frame <= k.impactFrame) {
    const t = (frame - k.releaseFrame) / FPS;
    return {
      xM: k.launch.vx * t,
      heightM: k.launch.vy * t - 0.5 * G * t * t,
      angleDeg: k.omegaDegPerSec * t,
      vyDownMps: -k.launch.vy + G * t,
      phase: 'flight',
    };
  }
  const t = (frame - k.impactFrame) / FPS;
  const bounceVy = bounceSpeedMps(k.launch.vy, k.restitution);
  return {
    xM: k.launch.rangeM,
    heightM: Math.max(0, bounceVy * t - 0.5 * G * t * t),
    angleDeg: -180 + dampedOscillation(t, {amplitude: 6, freqHz: 0.7, zeta: 0.22}),
    vyDownMps: -bounceVy + G * t,
    phase: 'settling',
  };
};

/**
 * Proyeksi layar perahu (px): diagonal kedalaman yaw 62° memampatkan
 * perpindahan mendatar dengan cos(yaw); ppm menyusut 60→45 (pull back).
 * CATATAN GATE: karena ppm berubah selama terbang, percepatan vertikal
 * DI LAYAR menyimpang dari g_frame sesaat — gate F5 memeriksa dunia
 * (meter) + proyeksi ppm konstan, dan melaporkan deviasi layar apa adanya.
 */
export const kickBoatAtFrame = (frame: number): BodyState & {phase: 'rest' | 'flight' | 'settling'} => {
  const k = KICK_MYTH;
  const w = kickBoatWorldAtFrame(frame);
  const ppm = kickBoatPpmAtFrame(frame);
  const cosYaw = Math.cos((k.yawDeg * Math.PI) / 180);
  const groundCenterY = k.originPx.y - 34 * Math.min(1, Math.max(0, (frame - k.releaseFrame) / k.flightFrames));
  return {
    x: k.originPx.x + w.xM * cosYaw * ppm,
    y: groundCenterY - w.heightM * ppm,
    vxMps: w.phase === 'flight' ? k.launch.vx : 0,
    vyDownMps: w.vyDownMps,
    angleDeg: w.angleDeg,
    phase: w.phase,
  };
};

// ------------------------------------------------------------ gate F5 (F5)

/** Percepatan vertikal terukur per frame (beda kedua posisi y), px/frame². */
export const measuredAccelPxPerFrame2 = (ysPx: number[]): number[] => {
  const out: number[] = [];
  for (let i = 1; i < ysPx.length - 1; i++) {
    out.push(ysPx[i + 1] - 2 * ysPx[i] + ysPx[i - 1]);
  }
  return out;
};

export type AccelGateResult = {
  pass: boolean;
  expectedGFrame: number;
  meanMeasured: number;
  maxDeviationPct: number;
  samples: number;
};

/** Gate F5-1: percepatan vertikal ≈ g_frame ±10% untuk semua sampel. */
export const gateVerticalAccel = (ysPx: number[], ppm: number, fps: number = FPS): AccelGateResult => {
  const expected = gFrame(ppm, fps);
  const accels = measuredAccelPxPerFrame2(ysPx);
  const deviations = accels.map((a) => Math.abs(a - expected) / expected);
  const maxDeviationPct = Math.max(...deviations) * 100;
  return {
    pass: maxDeviationPct <= 10,
    expectedGFrame: expected,
    meanMeasured: accels.reduce((s, a) => s + a, 0) / accels.length,
    maxDeviationPct,
    samples: accels.length,
  };
};

export type RigidGateResult = {
  pass: boolean;
  /** Deviasi maksimum jarak antar-titik lokal terhadap frame pertama (%). */
  maxPairDistanceDeviationPct: number;
  /** Deviasi maksimum luas & rasio bbox LOKAL (sebelum rotasi) (%). */
  maxLocalBBoxDeviationPct: number;
};

/**
 * Gate F5-2: bentuk benda kaku konstan. Jarak semua pasangan titik lokal
 * (invarian rotasi) dan bbox lokal tidak berubah > 1% antar-frame.
 */
export const gateRigidBody = (
  localPoints: {x: number; y: number}[],
  transforms: RigidTransform[],
): RigidGateResult => {
  const frames = transforms.map((t) => localPoints.map((p) => rigidPoint(p, t)));
  let maxPairDev = 0;
  for (let i = 0; i < localPoints.length; i++) {
    for (let j = i + 1; j < localPoints.length; j++) {
      const d0 = Math.hypot(frames[0][i].x - frames[0][j].x, frames[0][i].y - frames[0][j].y);
      for (const f of frames) {
        const d = Math.hypot(f[i].x - f[j].x, f[i].y - f[j].y);
        maxPairDev = Math.max(maxPairDev, Math.abs(d - d0) / d0);
      }
    }
  }
  const bbox = (pts: {x: number; y: number}[]) => {
    const xs = pts.map((p) => p.x);
    const ys = pts.map((p) => p.y);
    const w = Math.max(...xs) - Math.min(...xs);
    const h = Math.max(...ys) - Math.min(...ys);
    return {area: w * h, ratio: w / h};
  };
  // Bbox lokal: titik sebelum transform — konstan menurut konstruksi;
  // yang diperiksa adalah bbox hasil un-rotasi titik dunia per frame.
  const base = bbox(localPoints);
  let maxBBoxDev = 0;
  transforms.forEach((t, fi) => {
    const a = (-t.angleDeg * Math.PI) / 180;
    const unrotated = frames[fi].map((p) => {
      const dx = p.x - t.x;
      const dy = p.y - t.y;
      return {x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a)};
    });
    const b = bbox(unrotated);
    maxBBoxDev = Math.max(
      maxBBoxDev,
      Math.abs(b.area - base.area) / base.area,
      Math.abs(b.ratio - base.ratio) / base.ratio,
    );
  });
  return {
    pass: maxPairDev * 100 <= 1 && maxBBoxDev * 100 <= 1,
    maxPairDistanceDeviationPct: maxPairDev * 100,
    maxLocalBBoxDeviationPct: maxBBoxDev * 100,
  };
};

export type ContactGateResult = {
  pass: boolean;
  /** Frame pertama kecepatan berubah dari diam (harus = releaseFrame). */
  velocityChangeFrame: number;
  /** Frame benturan terdeteksi (tanda vy berbalik / fase settling mulai). */
  impactFrame: number;
};

/**
 * Gate F5-3: frame kontak = frame perubahan kecepatan. Kecepatan objek
 * harus 0 sebelum releaseFrame, penuh mulai releaseFrame, dan tanda
 * kecepatan vertikal berbalik tepat di impactFrame.
 */
export const gateContactFrames = (
  states: (BodyState & {phase: string})[],
  expectedReleaseFrame: number,
  expectedImpactFrame: number,
): ContactGateResult => {
  let velocityChangeFrame = -1;
  for (let f = 1; f < states.length; f++) {
    const before = Math.hypot(states[f - 1].vxMps, states[f - 1].vyDownMps);
    const now = Math.hypot(states[f].vxMps, states[f].vyDownMps);
    if (before === 0 && now > 0) {
      velocityChangeFrame = f;
      break;
    }
  }
  let impactFrame = -1;
  for (let f = 1; f < states.length; f++) {
    if (states[f - 1].phase === 'flight' && states[f].phase === 'settling') {
      impactFrame = f - 1; // frame terakhir terbang = frame benturan
      break;
    }
  }
  return {
    pass: velocityChangeFrame === expectedReleaseFrame && impactFrame === expectedImpactFrame,
    velocityChangeFrame,
    impactFrame,
  };
};
