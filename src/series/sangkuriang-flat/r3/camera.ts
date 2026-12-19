/**
 * KAMERA VERTIKAL RONDE 3 — §6 PROMPT-RONDE3.
 *
 * Prinsip:
 * - Kamera TIDAK PERNAH diam total: drift halus selalu ditambahkan
 *   (0,5–1% frame/detik) di atas gerak utama, kecuali dimatikan
 *   eksplisit (melanggar gate §8 — jangan, kecuali whip/freeze sadar).
 * - Gerak dalam RUANG, bukan zoom 2D rata: kamera menghasilkan state
 *   {x, y, scale, rotate, focusDepth}; DepthScene menggeser tiap layer
 *   sebanding kedalamannya (parallax §4.1), jadi push-in/tilt/track
 *   terasa bergerak menembus ruang.
 * - Easing cubic-bezier halus, tanpa perubahan kecepatan mendadak.
 * - Gerak cepat (whip) menghasilkan velocity + motionBlur 0..1;
 *   DepthScene menerapkannya sebagai blur arah (feGaussianBlur
 *   anisotropik sepanjang vektor gerak).
 *
 * Pola pakai (frame eksplisit, fungsi murni — bisa diuji di Node):
 *
 *   const camera = cameraAt(frame, mergeKeyframes(
 *     cam.tilt(0, 120, 170, -140),      // ungkap tanah → gunung
 *     cam.pushIn(0, 120, 1.0, 1.09),    // emosi naik
 *   ), {seed: 7});
 *   <DepthScene camera={camera} skyColor="#FEE2BB" layers={[...]} />
 *
 * Konvensi tanda (koordinat bidang subjek, depth=1):
 * - x > 0  : kamera bergeser ke kanan → subjek tampak bergeser ke kiri
 *            (track mengikuti subjek yang berjalan ke kanan: x naik).
 * - y > 0  : kamera menunduk ke bawah (melihat tanah/kaki);
 *            y < 0: kamera mendongak (melihat gunung/bulan).
 *            Tilt-up = y dari positif ke negatif.
 * - scale  : 1 = normal; >1 push-in (mendekat), <1 pull-out.
 * - rotate : derajat, positif = kamera miring searah jarum jam
 *            (dunia tampak berputar berlawanan). Orbit kecil ±1–2°.
 * - focusDepth: kedalaman bidang tajam (1 = subjek). Rack focus =
 *            animasikan nilai ini ke kedalaman subjek baru.
 */

import {R3_CANVAS} from './format';

export type Bezier = readonly [number, number, number, number];

/** Preset easing cubic-bezier. Hindari linear kecuali drift sangat pelan. */
export const EASE = {
  /** Serbaguna, masuk-keluar lembut. */
  smooth: [0.42, 0, 0.58, 1] as Bezier,
  /** Mulai cepat, mendarat sangat lembut (push-in, reveal). */
  out: [0.16, 1, 0.3, 1] as Bezier,
  /** Mulai pelan, akhir tegas (antisipasi → aksi). */
  in: [0.55, 0, 0.85, 0.36] as Bezier,
  /** Whip pan: lepas cepat, tangkap cepat (puncak ≈280px/frame @920px/8f). */
  whip: [0.55, 0.05, 0.3, 0.95] as Bezier,
  /** Nyaris linear tapi tetap berkurva (drift panjang). */
  drift: [0.37, 0.05, 0.63, 0.95] as Bezier,
} as const;

/** Evaluasi cubic-bezier CSS: x(t) dibalik via Newton+bisection. */
export function cubicBezier(bezier: Bezier, x: number): number {
  const [x1, y1, x2, y2] = bezier;
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const sampleX = (t: number) =>
    3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t;
  const sampleY = (t: number) =>
    3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t;
  const sampleDX = (t: number) =>
    3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2);
  let t = x;
  for (let i = 0; i < 8; i++) {
    const err = sampleX(t) - x;
    if (Math.abs(err) < 1e-6) return sampleY(t);
    const d = sampleDX(t);
    if (Math.abs(d) < 1e-6) break;
    t -= err / d;
  }
  let lo = 0;
  let hi = 1;
  t = x;
  for (let i = 0; i < 32; i++) {
    const v = sampleX(t);
    if (Math.abs(v - x) < 1e-6) break;
    if (v < x) lo = t;
    else hi = t;
    t = (lo + hi) / 2;
  }
  return sampleY(t);
}

export type CameraState = {
  /** Geser kamera horizontal, px di bidang subjek. */
  x: number;
  /** Geser kamera vertikal, px di bidang subjek (+ = menunduk). */
  y: number;
  /** 1 = normal, >1 push-in, <1 pull-out. */
  scale: number;
  /** Derajat. */
  rotate: number;
  /** Kedalaman bidang tajam untuk DOF/rack focus (1 = subjek). */
  focusDepth: number;
  /** Kecepatan kamera px/frame di bidang subjek (untuk motion blur). */
  velocity: {x: number; y: number};
  /** 0..1 — 0 gerak normal, mendekati 1 saat whip. DepthScene blur arah. */
  motionBlur: number;
};

export type CameraKeyframe = {
  frame: number;
  x?: number;
  y?: number;
  scale?: number;
  rotate?: number;
  focusDepth?: number;
  /** Easing segmen DARI keyframe ini KE keyframe berikutnya. */
  easing?: Bezier;
};

export type DriftOptions = {
  /** Amplitudo geser px (default 10 → kecepatan puncak ≈1% lebar/dtk). */
  amplitudePx?: number;
  /** Periode osilasi detik (default 6). */
  periodSec?: number;
  /** Seed fase supaya tiap shot drift-nya beda tapi deterministik. */
  seed?: number;
};

export type CameraOptions = {
  fps?: number;
  /**
   * Drift wajib §6. Default aktif. `false` hanya untuk freeze sadar
   * (mis. frame uji) — shot final tidak boleh diam total.
   */
  drift?: boolean | DriftOptions;
};

type FullKeyframe = Required<Omit<CameraKeyframe, 'easing'>> & {easing: Bezier};

const DEFAULTS = {x: 0, y: 0, scale: 1, rotate: 0, focusDepth: 1};

function fillKeyframes(keyframes: CameraKeyframe[]): FullKeyframe[] {
  const sorted = [...keyframes].sort((a, b) => a.frame - b.frame);
  const filled: FullKeyframe[] = [];
  let carry = {...DEFAULTS};
  for (const kf of sorted) {
    carry = {
      x: kf.x ?? carry.x,
      y: kf.y ?? carry.y,
      scale: kf.scale ?? carry.scale,
      rotate: kf.rotate ?? carry.rotate,
      focusDepth: kf.focusDepth ?? carry.focusDepth,
    };
    filled.push({frame: kf.frame, ...carry, easing: kf.easing ?? EASE.smooth});
  }
  return filled;
}

function sampleKeyframes(filled: FullKeyframe[], frame: number) {
  if (filled.length === 0) return {...DEFAULTS};
  if (frame <= filled[0].frame) return {...filled[0]};
  const last = filled[filled.length - 1];
  if (frame >= last.frame) return {...last};
  let i = 0;
  while (i < filled.length - 2 && filled[i + 1].frame <= frame) i++;
  const a = filled[i];
  const b = filled[i + 1];
  const span = Math.max(1, b.frame - a.frame);
  const t = cubicBezier(a.easing, (frame - a.frame) / span);
  const lerp = (u: number, v: number) => u + (v - u) * t;
  return {
    x: lerp(a.x, b.x),
    y: lerp(a.y, b.y),
    scale: lerp(a.scale, b.scale),
    rotate: lerp(a.rotate, b.rotate),
    focusDepth: lerp(a.focusDepth, b.focusDepth),
  };
}

/**
 * Drift halus tak pernah diam: osilasi sinus beda periode per sumbu
 * (x, y, scale) supaya lintasannya tidak berulang kaku. Kecepatan
 * puncak gabungan ≈0,5–1% frame/detik sesuai §6.
 */
function driftAt(frame: number, fps: number, opts: DriftOptions) {
  const amp = opts.amplitudePx ?? 10;
  const period = opts.periodSec ?? 6;
  const seed = opts.seed ?? 1;
  const t = frame / fps;
  const w = (2 * Math.PI) / period;
  const p1 = seed * 1.618;
  const p2 = seed * 2.399;
  const p3 = seed * 0.927;
  return {
    x: amp * Math.sin(w * t + p1),
    y: amp * 0.72 * Math.sin(w * 0.73 * t + p2),
    scale: 1 + 0.0055 * Math.sin(w * 0.53 * t + p3),
  };
}

/**
 * State kamera di `frame` dari daftar keyframe (+ drift wajib).
 * Keyframe parsial: field yang tidak disebut meneruskan nilai
 * keyframe sebelumnya (fill-forward), jadi gerak simultan dari
 * helper `cam.*` tinggal digabung dengan mergeKeyframes.
 */
export function cameraAt(
  frame: number,
  keyframes: CameraKeyframe[],
  options: CameraOptions = {},
): CameraState {
  const fps = options.fps ?? R3_CANVAS.fps;
  const filled = fillKeyframes(keyframes);
  const driftOpts: DriftOptions | null =
    options.drift === false ? null : options.drift === true || options.drift === undefined ? {} : options.drift;

  const raw = (f: number) => {
    const base = sampleKeyframes(filled, f);
    if (!driftOpts) return base;
    const d = driftAt(f, fps, driftOpts);
    return {
      ...base,
      x: base.x + d.x,
      y: base.y + d.y,
      scale: base.scale * d.scale,
    };
  };

  const now = raw(frame);
  const before = raw(frame - 0.5);
  const after = raw(frame + 0.5);
  const velocity = {x: after.x - before.x, y: after.y - before.y};
  const speed = Math.hypot(velocity.x, velocity.y);
  // Whip ~900px/8frame ≈ 110px/frame puncak → blur 1.
  // Gerak normal (tilt 300px/4dtk ≈ 2,5px/frame) → blur ≈0.
  const motionBlur = Math.min(1, Math.max(0, (speed - 6) / 70));

  return {...now, velocity, motionBlur};
}

/**
 * Gabung beberapa daftar keyframe (gerak simultan). Keyframe pada
 * frame yang sama digabung field-per-field; daftar belakangan menang
 * untuk field yang sama.
 */
export function mergeKeyframes(...lists: CameraKeyframe[][]): CameraKeyframe[] {
  const byFrame = new Map<number, CameraKeyframe>();
  for (const list of lists) {
    for (const kf of list) {
      const prev = byFrame.get(kf.frame);
      byFrame.set(kf.frame, prev ? {...prev, ...kf} : {...kf});
    }
  }
  return [...byFrame.values()].sort((a, b) => a.frame - b.frame);
}

/**
 * Helper gerak termotivasi §6. Semua mengembalikan pasangan keyframe
 * [awal, akhir] yang bisa digabung via mergeKeyframes. Motivasi:
 * push-in = emosi/penemuan; pull-out = skala/akibat; track = perjalanan;
 * tilt/pedestal = ungkap tinggi (kunci di 9:16); orbit kecil = momen
 * dramatis dua karakter; whip = pindah tempat energik; crane/aerial =
 * pembukaan/penutup dunia; rack focus = perhatian pindah subjek.
 */
export const cam = {
  /** Tilt vertikal: y dari→ke (+ menunduk, − mendongak) + miring halus. */
  tilt(start: number, duration: number, fromY: number, toY: number, easing: Bezier = EASE.smooth): CameraKeyframe[] {
    const dir = Math.sign(toY - fromY) || 1;
    return [
      {frame: start, y: fromY, rotate: -0.35 * dir, easing},
      {frame: start + duration, y: toY, rotate: 0},
    ];
  },
  /** Pedestal: kamera naik/turun murni (y saja, tanpa miring). */
  pedestal(start: number, duration: number, fromY: number, toY: number, easing: Bezier = EASE.smooth): CameraKeyframe[] {
    return [
      {frame: start, y: fromY, easing},
      {frame: start + duration, y: toY},
    ];
  },
  /** Push-in: scale naik (mendekat dalam ruang, parallax ikut). */
  pushIn(start: number, duration: number, fromScale: number, toScale: number, easing: Bezier = EASE.out): CameraKeyframe[] {
    return [
      {frame: start, scale: fromScale, easing},
      {frame: start + duration, scale: toScale},
    ];
  },
  /** Pull-out: scale turun (ungkap skala/akibat). */
  pullOut(start: number, duration: number, fromScale: number, toScale: number, easing: Bezier = EASE.smooth): CameraKeyframe[] {
    return [
      {frame: start, scale: fromScale, easing},
      {frame: start + duration, scale: toScale},
    ];
  },
  /** Track/truck lateral mengikuti perjalanan. */
  track(start: number, duration: number, fromX: number, toX: number, easing: Bezier = EASE.drift): CameraKeyframe[] {
    return [
      {frame: start, x: fromX, easing},
      {frame: start + duration, x: toX},
    ];
  },
  /** Orbit kecil: rotasi ±1–2° + busur x, untuk momen dua karakter. */
  orbit(start: number, duration: number, degrees: number, easing: Bezier = EASE.smooth): CameraKeyframe[] {
    return [
      {frame: start, rotate: -degrees / 2, x: -degrees * 14, easing},
      {frame: start + duration, rotate: degrees / 2, x: degrees * 14},
    ];
  },
  /**
   * Whip pan: sapuan x sangat cepat (default 8 frame ≈0,27dtk).
   * Velocity tinggi → motionBlur otomatis mendekati 1 di tengah sapuan.
   * Biasanya dipakai bersama transisi whip (transitions.tsx).
   */
  whip(start: number, direction: 1 | -1, duration = 8, distancePx = 920): CameraKeyframe[] {
    return [
      {frame: start, x: -direction * distancePx, easing: EASE.whip},
      {frame: start + duration, x: 0},
    ];
  },
  /** Crane/aerial: naik sambil menjauh (atau turun sambil mendekat). */
  crane(
    start: number,
    duration: number,
    from: {y: number; scale: number},
    to: {y: number; scale: number},
    easing: Bezier = EASE.smooth,
  ): CameraKeyframe[] {
    return [
      {frame: start, y: from.y, scale: from.scale, easing},
      {frame: start + duration, y: to.y, scale: to.scale},
    ];
  },
  /** Rack focus: bidang tajam pindah kedalaman (blur dihitung DepthScene). */
  rackFocus(start: number, duration: number, fromDepth: number, toDepth: number, easing: Bezier = EASE.smooth): CameraKeyframe[] {
    return [
      {frame: start, focusDepth: fromDepth, easing},
      {frame: start + duration, focusDepth: toDepth},
    ];
  },
  /** Drift saja (shot nyaris diam tapi tetap hidup §6). */
  hold(frame: number): CameraKeyframe[] {
    return [{frame}];
  },
} as const;
