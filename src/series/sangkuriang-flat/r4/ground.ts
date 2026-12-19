/**
 * GROUNDING + KEDALAMAN RONDE 4 — Bagian E PROMPT-RONDE4.
 *
 * Satu kamera, satu horizon, satu tanah. Semua penempatan DIHITUNG dari
 * koordinat dunia (x, z, tinggi meter), bukan ditebak di piksel:
 *
 *   x  = posisi lateral (meter, 0 = sumbu kamera, + ke kanan)
 *   z  = jarak dari kamera (meter, > 0; makin kecil makin dekat)
 *   h  = tinggi titik di atas datum tanah (meter)
 *
 * Proyeksi lubang jarum (kamera level, tanpa pitch — pitch digeser lewat y_h):
 *   xPx = cx + f · x / z
 *   yPx = y_h + f · (h_c − h) / z
 *   ppm(z) = f / z                      (piksel per meter di kedalaman z)
 *
 * Di tanah datar (h tanah = 0) ini persis rumus Bagian E1:
 *   y_kaki = y_h + f · h_c / z
 *   tinggi_px = f · H / z = (y_kaki − y_h) × H / h_c
 * dan horizon memotong setiap tokoh setinggi H di fraksi h_c/H dari kaki.
 * Tokoh lebih jauh → y_kaki lebih dekat ke horizon DAN otomatis lebih kecil.
 * Dua tokoh tidak bisa lagi "sejajar sama besar" kecuali z-nya memang sama.
 *
 * File ini MURNI matematika (tanpa React) supaya gate bisa mengimpornya.
 * Renderer React: src/r4/ground/DepthStage.tsx. Doc: src/r4/GROUND-API.md.
 */

export const CANVAS = {width: 1080, height: 1920, fps: 30} as const;

/** Fungsi tinggi tanah: meter di atas datum di titik dunia (x, z). */
export type GroundFn = (x: number, z: number) => number;

export interface KeyLight {
  /** Arah datang cahaya di bidang tanah, derajat: 0 = dari belakang kamera
   *  (bayangan jatuh menjauh/+z), 90 = dari kanan (+x, bayangan ke −x),
   *  −90 = dari kiri. */
  azimuthDeg: number;
  /** Ketinggian matahari di atas horizon, derajat (5–85). */
  elevationDeg: number;
}

export interface ShotCamera {
  /** Tinggi kamera di atas datum tanah, meter. */
  hc: number;
  /** Garis horizon, px dari atas kanvas. */
  yh: number;
  /** Panjang fokus vertikal, px. f=2300 ≈ FOV vertikal 45° di 1920px. */
  f: number;
  /** Sumbu optik horizontal, px (default tengah kanvas). */
  cx: number;
  /** Tinggi tanah per bidang dunia. */
  ground: GroundFn;
  keyLight: KeyLight;
  /** z bidang fokus untuk blur kedalaman (default: z subjek utama). */
  focusZ: number;
}

export const flatGround: GroundFn = () => 0;

/** Lereng seragam: tanah naik `risePerMeter` meter tiap meter menjauh (+z)
 *  dan/atau menyamping (+x). Untuk tebing sungai, bukit, undakan sawah. */
export const slopeGround =
  (risePerMeterZ: number, risePerMeterX = 0, base = 0): GroundFn =>
  (x, z) =>
    base + risePerMeterZ * z + risePerMeterX * x;

/** Undakan/tebing: tanah setinggi `low` sebelum z0, naik mulus (smoothstep)
 *  selebar `width` meter ke `high`. Untuk tepi sungai / teras. */
export const bankGround =
  (z0: number, width: number, low: number, high: number): GroundFn =>
  (_x, z) => {
    const t = Math.min(1, Math.max(0, (z - z0) / width));
    const s = t * t * (3 - 2 * t);
    return low + (high - low) * s;
  };

/** Gabung beberapa bidang: ambil yang tertinggi (tanah tidak pernah bolong). */
export const maxGround =
  (...fns: GroundFn[]): GroundFn =>
  (x, z) =>
    Math.max(...fns.map((fn) => fn(x, z)));

export interface ShotOptions {
  hc?: number;
  yh?: number;
  f?: number;
  cx?: number;
  ground?: GroundFn;
  keyLight?: KeyLight;
  focusZ?: number;
}

export function makeShot(opts: ShotOptions = {}): ShotCamera {
  const shot: ShotCamera = {
    hc: opts.hc ?? 1.5,
    yh: opts.yh ?? 760,
    f: opts.f ?? 2300,
    cx: opts.cx ?? CANVAS.width / 2,
    ground: opts.ground ?? flatGround,
    keyLight: opts.keyLight ?? {azimuthDeg: -55, elevationDeg: 38},
    focusZ: opts.focusZ ?? 5,
  };
  if (shot.hc <= 0) throw new Error(`[R4 GROUND] h_c harus > 0, dapat ${shot.hc}`);
  if (shot.f <= 0) throw new Error(`[R4 GROUND] f harus > 0, dapat ${shot.f}`);
  return shot;
}

/** Preset kamera. yh dipilih untuk komposisi portrait (subjek di safe zone). */
export const SHOT_PRESETS = {
  /** Kamera setinggi mata: horizon memotong tokoh dewasa di ~mata/dahi. */
  eyeLevel: (o: ShotOptions = {}) => makeShot({hc: 1.5, yh: 760, ...o}),
  /** Kamera dada: horizon di dada tokoh, kepala semua tokoh di atas horizon. */
  chestLevel: (o: ShotOptions = {}) => makeShot({hc: 1.35, yh: 760, ...o}),
  /** Low angle ancaman: kamera 0,6 m, horizon rendah di badan. */
  lowAngle: (o: ShotOptions = {}) => makeShot({hc: 0.6, yh: 980, ...o}),
  /** High angle: kamera 3,2 m melihat ke bawah, horizon tinggi. */
  highAngle: (o: ShotOptions = {}) => makeShot({hc: 3.2, yh: 420, ...o}),
} as const;

/** Piksel per meter di kedalaman z. */
export const ppmAt = (shot: ShotCamera, z: number): number => shot.f / z;

/** Tinggi tanah (meter di atas datum) di titik dunia (x, z). */
export const groundHeightAt = (shot: ShotCamera, x: number, z: number): number =>
  shot.ground(x, z);

export interface Projected {
  xPx: number;
  yPx: number;
  ppm: number;
}

/** Proyeksi titik dunia (x, h, z) → piksel layar. h = tinggi di atas datum. */
export function project(shot: ShotCamera, x: number, h: number, z: number): Projected {
  if (z <= 0.05) throw new Error(`[R4 GROUND] z harus > 0.05 m, dapat ${z}`);
  const ppm = shot.f / z;
  return {xPx: shot.cx + ppm * x, yPx: shot.yh + ppm * (shot.hc - h), ppm};
}

/** Titik permukaan tanah di (x, z) → piksel. Ini "ground(x,z)" Bagian E1. */
export function groundPoint(shot: ShotCamera, x: number, z: number): Projected {
  return project(shot, x, groundHeightAt(shot, x, z), z);
}

export interface Placement {
  /** Pusat kaki objek di layar, px. */
  xPx: number;
  /** y permukaan tanah di titik kontak (telapak kaki), px. */
  yFootPx: number;
  /** y puncak objek setinggi heightM di atas tanah setempat, px. */
  yTopPx: number;
  /** Tinggi objek di layar, px (= ppm × heightM). */
  heightPx: number;
  /** Lebar objek di layar bila widthM diberikan, px. */
  widthPx: number;
  /** Piksel per meter di z ini — skala rig: scale = heightPx / tinggiRigPx. */
  ppm: number;
  /** Tinggi tanah setempat, meter. */
  groundM: number;
  x: number;
  z: number;
  heightM: number;
}

/**
 * Helper penempatan utama: objek/tokoh di (x, z) setinggi heightM meter
 * → posisi + skala piksel yang benar secara perspektif.
 * Di tanah datar memenuhi tinggi_px = (y_kaki − y_h) × H / h_c persis.
 */
export function place(
  shot: ShotCamera,
  o: {x: number; z: number; heightM: number; widthM?: number},
): Placement {
  const groundM = groundHeightAt(shot, o.x, o.z);
  const foot = project(shot, o.x, groundM, o.z);
  const heightPx = foot.ppm * o.heightM;
  return {
    xPx: foot.xPx,
    yFootPx: foot.yPx,
    yTopPx: foot.yPx - heightPx,
    heightPx,
    widthPx: foot.ppm * (o.widthM ?? 0),
    ppm: foot.ppm,
    groundM,
    x: o.x,
    z: o.z,
    heightM: o.heightM,
  };
}

/** Fraksi tinggi tokoh H yang dipotong horizon, diukur dari kaki (h_c/H). */
export const horizonFraction = (shot: ShotCamera, heightM: number): number =>
  shot.hc / heightM;

/** Kebalikan staging: z yang membuat kaki (tanah datar datum) jatuh di yPx. */
export function zFromFootY(shot: ShotCamera, yPx: number): number {
  const d = yPx - shot.yh;
  if (d <= 0) throw new Error(`[R4 GROUND] y_kaki ${yPx} di atas horizon ${shot.yh}`);
  return (shot.f * shot.hc) / d;
}

/** x dunia dari x layar di kedalaman z. */
export const xFromScreenX = (shot: ShotCamera, xPx: number, z: number): number =>
  ((xPx - shot.cx) * z) / shot.f;

/* ------------------------------------------------------------------ */
/* Registry objek + z-sort per objek (Bagian E2)                       */
/* ------------------------------------------------------------------ */

export type ObjectKind =
  | 'backdrop' // langit/bukit jauh (z sangat besar)
  | 'ground' // bidang tanah/air besar
  | 'water' // permukaan air
  | 'vegetation' // rumput/semak/pohon
  | 'rock'
  | 'prop' // benda (perahu, wadah, pagar…)
  | 'figure' // tokoh
  | 'foreground'; // penutup frame yang nyata lebih dekat (biasanya blur)

/**
 * Urutan seri (z persis sama): yang lebih kecil digambar lebih dulu.
 * Rumput sebidang tokoh digambar SEBELUM tokoh → tidak pernah menutupi
 * badan (bug A1.1 ronde 3). Foreground digambar terakhir hanya bila
 * z-nya memang paling kecil; seri dengan tokoh pun ia di atas karena
 * memang dinyatakan sebagai penutup frame.
 */
export const KIND_TIE_ORDER: Record<ObjectKind, number> = {
  backdrop: 0,
  ground: 1,
  water: 2,
  vegetation: 3,
  rock: 4,
  prop: 5,
  figure: 6,
  foreground: 7,
};

export interface SceneObject {
  id: string;
  kind: ObjectKind;
  /** Jarak dari kamera, meter. Urutan gambar ditentukan INI, bukan kind. */
  z: number;
  x: number;
  /** Tinggi nyata objek, meter (rumput masuk akal 0,2–0,6). */
  heightM: number;
  widthM: number;
  /** Urutan seri manual (setelah kind) — kecil digambar dulu. */
  tie?: number;
}

/**
 * Urutan gambar satu frame: z terbesar (terjauh) → terkecil (terdekat),
 * per objek, dihitung ulang tiap frame dari z nyata. Stabil & deterministik.
 */
export function sortByDepth<T extends SceneObject>(objects: readonly T[]): T[] {
  return objects
    .map((o, i) => ({o, i}))
    .sort((a, b) => {
      if (b.o.z !== a.o.z) return b.o.z - a.o.z;
      const ka = KIND_TIE_ORDER[a.o.kind];
      const kb = KIND_TIE_ORDER[b.o.kind];
      if (ka !== kb) return ka - kb;
      const ta = a.o.tie ?? 0;
      const tb = b.o.tie ?? 0;
      if (ta !== tb) return ta - tb;
      return a.i - b.i;
    })
    .map(({o}) => o);
}

const xOverlap = (a: SceneObject, b: SceneObject): boolean =>
  Math.abs(a.x - b.x) < (a.widthM + b.widthM) / 2;

/**
 * Validasi aturan oklusi Bagian E2. Mengembalikan daftar pelanggaran
 * (kosong = lulus). Aturan:
 *  1. Vegetasi di depan tokoh (z lebih kecil) yang tumpang-tindih x dan
 *     tingginya > 0,6 m → menutupi badan: pelanggaran. Rumput hanya boleh
 *     menutupi kaki bila benar di depan dan 0,2–0,6 m.
 *  2. Vegetasi sebidang tokoh (|Δz| ≤ 0,05) yang lebih tinggi dari 0,6 m
 *     dan tumpang-tindih → pelanggaran (semak setinggi dada sebidang).
 *  3. Foreground yang menutupi tokoh harus nyata lebih dekat:
 *     z ≤ z_tokoh − 0,8 m, kalau tidak ia cuma layer nakal.
 *  4. Dua tokoh z sama persis → staging sejajar (A3): pelanggaran kecuali
 *     dinyatakan sengaja lewat allowSamePlaneFigures.
 */
export function validateScene(
  objects: readonly SceneObject[],
  opts: {allowSamePlaneFigures?: boolean} = {},
): string[] {
  const violations: string[] = [];
  const figures = objects.filter((o) => o.kind === 'figure');
  for (const o of objects) {
    if (o.z <= 0.05) violations.push(`${o.id}: z=${o.z} tidak valid (harus > 0.05)`);
    if (o.kind === 'vegetation') {
      for (const fig of figures) {
        if (!xOverlap(o, fig)) continue;
        if (o.z < fig.z - 0.05 && o.heightM > 0.6) {
          violations.push(
            `${o.id} (rumput ${o.heightM}m, z=${o.z}) di depan ${fig.id} (z=${fig.z}) ` +
              `lebih tinggi dari 0.6m — menutupi badan, bukan cuma kaki`,
          );
        }
        if (Math.abs(o.z - fig.z) <= 0.05 && o.heightM > 0.6) {
          violations.push(
            `${o.id} (vegetasi ${o.heightM}m) sebidang ${fig.id} (z≈${fig.z}) ` +
              `lebih tinggi dari 0.6m — semak sebidang tidak boleh setinggi dada`,
          );
        }
      }
    }
    if (o.kind === 'foreground') {
      for (const fig of figures) {
        if (xOverlap(o, fig) && o.z > fig.z - 0.8) {
          violations.push(
            `${o.id} (foreground z=${o.z}) menutupi ${fig.id} (z=${fig.z}) ` +
              `tapi tidak nyata lebih dekat (perlu z ≤ ${(fig.z - 0.8).toFixed(2)})`,
          );
        }
      }
    }
  }
  if (!opts.allowSamePlaneFigures) {
    for (let i = 0; i < figures.length; i++) {
      for (let j = i + 1; j < figures.length; j++) {
        if (Math.abs(figures[i].z - figures[j].z) < 0.05) {
          violations.push(
            `${figures[i].id} & ${figures[j].id} sebidang (z≈${figures[i].z}) — ` +
              `staging sejajar sama besar (bug A3); pakai diagonal depan–belakang`,
          );
        }
      }
    }
  }
  return violations;
}

/** Blur kedalaman (px) untuk objek di z terhadap bidang fokus.
 *  Foreground nyata dekat & latar jauh blur; subjek fokus tajam. */
export function depthBlurPx(shot: ShotCamera, z: number, maxBlur = 7): number {
  const ratio = Math.abs(Math.log(z / shot.focusZ));
  return Math.min(maxBlur, Math.max(0, (ratio - 0.35) * 6));
}

/* ------------------------------------------------------------------ */
/* Bayangan kontak + bayangan jatuh (Bagian E3)                        */
/* ------------------------------------------------------------------ */

export interface ContactShadow {
  cxPx: number;
  cyPx: number;
  rxPx: number;
  ryPx: number;
  opacity: number;
}

/** Bayangan kontak di titik sentuh: elips pipih tepat di ground(x,z).
 *  Makin dekat kamera makin besar & pekat; tidak pernah melayang. */
export function contactShadow(
  shot: ShotCamera,
  o: {x: number; z: number; widthM: number},
): ContactShadow {
  const p = groundPoint(shot, o.x, o.z);
  const rx = (p.ppm * o.widthM) / 2;
  return {
    cxPx: p.xPx,
    cyPx: p.yPx,
    rxPx: rx,
    ryPx: Math.max(3, rx * 0.16),
    opacity: Math.min(0.38, Math.max(0.2, 1.25 / o.z)),
  };
}

export interface CastShadow {
  /** Poligon bayangan jatuh di bidang tanah, titik layar [x,y]. */
  points: Array<[number, number]>;
  opacity: number;
}

/**
 * Bayangan jatuh searah key light: ujung bayangan objek setinggi heightM
 * di (x,z) jatuh sejauh L = H / tan(elevasi) meter menjauhi cahaya,
 * lalu diproyeksikan ke layar. Lebar bayangan = widthM di kedua ujung.
 */
export function castShadow(
  shot: ShotCamera,
  o: {x: number; z: number; heightM: number; widthM: number},
): CastShadow {
  const {azimuthDeg, elevationDeg} = shot.keyLight;
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (Math.max(5, Math.min(85, elevationDeg)) * Math.PI) / 180;
  const L = o.heightM / Math.tan(el);
  // Cahaya datang dari arah azimuth; bayangan jatuh ke arah berlawanan.
  const dx = -Math.sin(az) * L;
  const dz = -Math.cos(az) * L;
  const hw = o.widthM / 2;
  const base = groundPoint(shot, o.x, o.z);
  const tipZ = Math.max(0.3, o.z + dz);
  const tip = groundPoint(shot, o.x + dx, tipZ);
  const baseHalf = (base.ppm * hw) / 1;
  const tipHalf = tip.ppm * hw * 0.8;
  return {
    points: [
      [base.xPx - baseHalf, base.yPx],
      [base.xPx + baseHalf, base.yPx],
      [tip.xPx + tipHalf, tip.yPx],
      [tip.xPx - tipHalf, tip.yPx],
    ],
    opacity: 0.2,
  };
}

/* ------------------------------------------------------------------ */
/* IK kaki terkunci (Bagian E3)                                        */
/* ------------------------------------------------------------------ */

export interface Vec2 {
  x: number;
  y: number;
}

export interface KneeSolution {
  knee: Vec2;
  /** true bila jarak pinggul–kaki melebihi panjang kaki (kaki lurus penuh). */
  clamped: boolean;
  /** Jarak pinggul–kaki yang dipakai setelah clamp. */
  reach: number;
}

/**
 * IK dua tulang (paha l1, betis l2): kaki (ankle) TERKUNCI di titik
 * kontak tanah, pinggul bergerak bebas, lutut dihitung. bend = +1 lutut
 * menekuk ke +x (menghadap kanan), −1 ke −x. Satuan bebas (meter/px)
 * asal konsisten. Kaki tumpu tidak pernah digeser oleh solver ini —
 * foot sliding = 0 selama titik kontak tidak diubah pemanggil.
 */
export function solveKnee(
  hip: Vec2,
  ankle: Vec2,
  l1: number,
  l2: number,
  bend: 1 | -1 = 1,
): KneeSolution {
  const dx = ankle.x - hip.x;
  const dy = ankle.y - hip.y;
  const dist = Math.hypot(dx, dy);
  const maxReach = (l1 + l2) * 0.999;
  const minReach = Math.abs(l1 - l2) * 1.001 + 1e-6;
  const reach = Math.min(maxReach, Math.max(minReach, dist));
  const clamped = dist > maxReach;
  const ux = dist > 1e-9 ? dx / dist : 0;
  const uy = dist > 1e-9 ? dy / dist : 1;
  // Jarak dari pinggul ke garis tegak lurus lutut (hukum kosinus).
  const a = (l1 * l1 - l2 * l2 + reach * reach) / (2 * reach);
  const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return {
    knee: {
      x: hip.x + ux * a + -uy * h * bend,
      y: hip.y + uy * a + ux * h * bend,
    },
    clamped,
    reach,
  };
}

/**
 * Langkah jalan dengan kaki tumpu terkunci di dunia: badan bergerak
 * bodyX(t) meter; tiap langkah kaki mendarat di titik dunia tetap dan
 * TIDAK bergerak selama fase tumpu (stance), lalu berayun (swing) ke
 * titik berikutnya. Mengembalikan posisi dunia kedua kaki di waktu t.
 * Karena kamera diam dan kaki tumpu tetap di dunia, posisi layarnya
 * tetap persis → foot sliding 0 px (dibuktikan gate).
 */
export interface GaitState {
  left: {x: number; liftM: number; stance: boolean};
  right: {x: number; liftM: number; stance: boolean};
}

export function gaitAt(
  tSec: number,
  o: {speedMps: number; strideM: number; liftM?: number; startX?: number},
): GaitState {
  const lift = o.liftM ?? 0.09;
  const startX = o.startX ?? 0;
  const cycle = o.strideM / o.speedMps; // detik per langkah satu kaki (2 langkah/cycle penuh? di sini per kaki)
  const foot = (phaseOffset: number) => {
    const t = tSec / cycle + phaseOffset;
    const stepIndex = Math.floor(t);
    const frac = t - stepIndex;
    const landX = startX + stepIndex * o.strideM;
    if (frac < 0.5) {
      // Fase tumpu: kaki terkunci di titik dunia landX.
      return {x: landX, liftM: 0, stance: true};
    }
    // Fase ayun: pindah mulus ke titik langkah berikutnya.
    const s = (frac - 0.5) * 2;
    const ease = s * s * (3 - 2 * s);
    return {
      x: landX + o.strideM * ease,
      liftM: lift * Math.sin(Math.PI * s),
      stance: false,
    };
  };
  return {left: foot(0), right: foot(0.5)};
}

/* ------------------------------------------------------------------ */
/* Objek air: garis air, riak, apung (Bagian E3)                       */
/* ------------------------------------------------------------------ */

export interface FloatSpec {
  /** Amplitudo apung sebagai fraksi tinggi objek: sah 0,01–0,03. */
  ampFrac: number;
  /** Periode apung detik: sah 2–4. */
  periodSec: number;
  phase?: number;
}

/** Peringatan bila spesifikasi apung di luar rentang Bagian E3. */
export function floatWarnings(spec: FloatSpec): string[] {
  const w: string[] = [];
  if (spec.ampFrac < 0.01 || spec.ampFrac > 0.03)
    w.push(`ampFrac ${spec.ampFrac} di luar 1–3% tinggi objek`);
  if (spec.periodSec < 2 || spec.periodSec > 4)
    w.push(`periodSec ${spec.periodSec} di luar 2–4 detik`);
  return w;
}

/** Offset apung vertikal (px, + ke bawah) di frame tertentu. */
export function floatOffsetPx(
  frame: number,
  fps: number,
  heightPx: number,
  spec: FloatSpec,
): number {
  const t = frame / fps;
  return (
    Math.sin((2 * Math.PI * t) / spec.periodSec + (spec.phase ?? 0)) *
    spec.ampFrac *
    heightPx
  );
}

/** y garis air (px) untuk permukaan air setinggi waterLevelM di z. */
export function waterlineY(
  shot: ShotCamera,
  x: number,
  z: number,
  waterLevelM = 0,
): number {
  return project(shot, x, waterLevelM, z).yPx;
}

/** Riak konsentris di garis air: jari-jari & opacity per cincin di frame ini. */
export function ripples(
  frame: number,
  fps: number,
  o: {count?: number; periodSec?: number; maxRadiusPx: number; phase?: number},
): Array<{rxPx: number; ryPx: number; opacity: number}> {
  const count = o.count ?? 3;
  const period = o.periodSec ?? 2.6;
  const t = frame / fps + (o.phase ?? 0);
  return Array.from({length: count}, (_, i) => {
    const frac = (t / period + i / count) % 1;
    const rx = o.maxRadiusPx * (0.25 + 0.75 * frac);
    return {rxPx: rx, ryPx: rx * 0.22, opacity: 0.55 * (1 - frac)};
  });
}
