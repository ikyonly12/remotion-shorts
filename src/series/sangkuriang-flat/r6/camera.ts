/**
 * R6 kamera 3D deterministik (PROMPT-RONDE5 Bagian 5 + 1.4).
 *
 * Prinsip:
 * - Pose kamera murni fungsi frame (tanpa clock, tanpa state): jalur posisi
 *   spline Catmull-Rom (start -> mid -> end) dengan kurva kecepatan
 *   ease-in-out; target tatapan disaring critically damped spring yang
 *   disimulasikan ulang dari frame 0 shot (deterministik, O(frame)).
 * - Tahan kamera saat perubahan ada di wajah: `holdWindow` menekan profil
 *   kecepatan jalur sampai ~8% selama jendela itu (bukan berhenti mendadak,
 *   jadi tidak ada lonjakan jitter di batas jendela).
 * - Motion blur shutter 180 derajat: `subframePoses` mengambil pose pada
 *   frame +/- 0,25 (paparan setengah frame) untuk akumulasi subframe.
 * - Handheld hanya bila dinyatakan di data shot (panik/benturan), noise
 *   sinus deterministik 1-3 Hz amplitudo kecil; jitter di luar shake yang
 *   dinyatakan wajib <= 0,5 px/frame (gate di shots.ts).
 *
 * Satuan dunia meter, kanvas 1080x1920 @30fps. Koordinat shot adalah
 * jangkar staging lokal per lokasi; scene koordinator menggeser dunia ke
 * jangkar ini (atau sebaliknya) — relasi kamera-target yang mengikat.
 */

export type Vec3 = readonly [number, number, number];

export const FPS = 30;
export const FRAME_W = 1080;
export const FRAME_H = 1920;

export type CameraMoveKind =
  | 'dolly-in'
  | 'dolly-out'
  | 'truck-track'
  | 'truck'
  | 'crane-up'
  | 'crane'
  | 'pedestal'
  | 'orbit'
  | 'arc'
  | 'foreground-reveal'
  | 'push-in-hold'
  | 'pull-back-crane'
  | 'rack-orbit'
  | 'rack-focus'
  | 'whip'
  | 'dolly-zoom'
  | 'aerial-drift';

export type ShotSize = 'ECU' | 'CU' | 'MCU' | 'MS' | 'WS' | 'EWS' | 'peta';

export type CameraSpec = {
  kind: CameraMoveKind;
  /** Posisi kamera awal/akhir (meter, jangkar lokal shot). */
  camStart: Vec3;
  camEnd: Vec3;
  /** Titik kontrol spline di tengah jalur; default titik tengah lurus. */
  camMid?: Vec3;
  /** Target tatapan awal/akhir (meter). */
  targetStart: Vec3;
  targetEnd: Vec3;
  /** FOV vertikal derajat awal/akhir. */
  fovStart: number;
  fovEnd: number;
  /**
   * Jendela tahan [u0,u1] (fraksi durasi shot): kecepatan jalur ditekan
   * saat perubahan ada di wajah (Bagian 1.4). Gerak shot tetap 8-15%,
   * terkonsentrasi sebelum/sesudah jendela.
   */
  holdWindow?: readonly [number, number];
  /** Omega spring tatapan (rad/dtk); lebih besar = tatapan lebih kaku. */
  gazeOmega?: number;
  /** Handheld dinyatakan: amplitudo px di layar + frekuensi Hz (1-3). */
  handheld?: {ampPx: number; hz: number};
  /** Frame benturan (relatif shot) dengan hentakan dinyatakan. */
  impactFrames?: readonly number[];
  /** R6: azimut kartu wajah dirancang [awal,akhir] derajat (CU<=10, utama<=15). */
  cardAzimuthDeg?: readonly [number, number];
  shotSize?: ShotSize;
  /** R6 whip tepat sekali: pan cepat keluar shot ini / masuk shot berikut. */
  whip?: {edge: 'in' | 'out'; frames: number; panDeg: number};
  /** R6 dolly-zoom tepat sekali (8A sadar): latar membesar, wajah tetap. */
  dollyZoom?: {startFrame: number; endFrame: number; releaseFrame: number; bgScale: number};
  /** R6 rack focus: jarak fokus meter awal->akhir pada jendela frame. */
  rackFocus?: {fromM: number; toM: number; startFrame: number; endFrame: number};
  /** R6 shake tendangan terarah: peak px + peluruhan per frame sesudahnya. */
  impactShake?: {frame: number; peakPx: number; decayPx: readonly number[]};
};

export type CameraPose = {
  position: Vec3;
  lookAt: Vec3;
  fov: number;
  /** Kecepatan jalur ternormalisasi di frame ini (0..~2, rata-rata 1). */
  pathSpeed: number;
};

// ---------- vektor ----------
export const vAdd = (a: Vec3, b: Vec3): Vec3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const vSub = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const vScale = (a: Vec3, s: number): Vec3 => [a[0] * s, a[1] * s, a[2] * s];
export const vDot = (a: Vec3, b: Vec3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const vCross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
export const vLen = (a: Vec3): number => Math.hypot(a[0], a[1], a[2]);
export const vNorm = (a: Vec3): Vec3 => {
  const l = vLen(a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
export const vLerp = (a: Vec3, b: Vec3, t: number): Vec3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** Posisi kamera dari spesifikasi bola terhadap target (untuk data shot). */
export const orbitCam = (
  target: Vec3,
  dist: number,
  azimuthDeg: number,
  elevationDeg: number,
): Vec3 => {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  return [
    target[0] + dist * Math.cos(el) * Math.sin(az),
    target[1] + dist * Math.sin(el),
    target[2] + dist * Math.cos(el) * Math.cos(az),
  ];
};

// ---------- kurva kecepatan ----------
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));
const smoothstep = (x: number): number => {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
};
/** Quintic: turunan 1+2 nol di ujung (ramp dolly-zoom tanpa sentakan). */
const smootherstep = (x: number): number => {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

/**
 * Warp waktu u -> u' : ease-in-out, dengan penekanan kecepatan di
 * holdWindow. Dibangun dari profil kecepatan yang diintegralkan numerik
 * (400 langkah, deterministik) supaya batas jendela tetap mulus (C1) dan
 * tidak menimbulkan jitter.
 */
const warpCache = new Map<string, number[]>();

export const timeWarp = (u: number, holdWindow?: readonly [number, number]): number => {
  const uu = clamp01(u);
  const key = holdWindow ? `${holdWindow[0]},${holdWindow[1]}` : 'none';
  let table = warpCache.get(key);
  if (!table) {
    table = [];
    for (let i = 0; i <= 400; i++) table.push(timeWarpRaw(i / 400, holdWindow));
    warpCache.set(key, table);
  }
  const pos = uu * 400;
  const i = Math.min(399, Math.floor(pos));
  return table[i] + (table[i + 1] - table[i]) * (pos - i);
};

const timeWarpRaw = (u: number, holdWindow?: readonly [number, number]): number => {
  const uu = clamp01(u);
  const velocity = (x: number): number => {
    // ease-in-out sin^2 dengan lantai kecepatan 0,7x rata-rata dan
    // turunan nol di ujung: kamera sudah bergerak di frame pertama/
    // terakhir shot (gerak berlanjut melewati cut, Bagian 6) tanpa
    // lonjakan akselerasi di tepi shot (jitter).
    let v = 0.7 + 0.6 * Math.sin(Math.PI * x) ** 2;
    if (holdWindow) {
      const [h0, h1] = holdWindow;
      const edge = 0.2;
      const plateau =
        smoothstep((x - (h0 - edge)) / (2 * edge)) *
        (1 - smoothstep((x - (h1 - edge)) / (2 * edge)));
      v *= 1 - 0.92 * plateau;
    }
    return v;
  };
  const N = 400;
  let total = 0;
  let acc = 0;
  for (let i = 0; i < N; i++) {
    const x0 = i / N;
    const seg = (velocity(x0) + velocity(x0 + 1 / N)) / 2 / N;
    total += seg;
    if (uu >= x0 + 1 / N) {
      acc += seg;
    } else if (uu > x0) {
      const f = (uu - x0) * N;
      acc += seg * f;
    }
  }
  return total > 0 ? acc / total : uu;
};

/** Kecepatan jalur ternormalisasi (turunan warp, beda hingga). */
export const pathSpeedAt = (u: number, holdWindow?: readonly [number, number]): number => {
  const e = 0.002;
  const a = timeWarp(Math.max(0, u - e), holdWindow);
  const b = timeWarp(Math.min(1, u + e), holdWindow);
  return (b - a) / (Math.min(1, u + e) - Math.max(0, u - e));
};

// ---------- spline Catmull-Rom (start, mid, end) ----------
const catmullRom = (p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: number): Vec3 => {
  const t2 = t * t;
  const t3 = t2 * t;
  const out: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    out[i] =
      0.5 *
      (2 * p1[i] +
        (-p0[i] + p2[i]) * t +
        (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 +
        (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3);
  }
  return out;
};

/** Jalur posisi: dua segmen Catmull-Rom lewat titik tengah (busur halus). */
export const pathPosition = (spec: CameraSpec, u: number): Vec3 => {
  const mid = spec.camMid ?? vLerp(spec.camStart, spec.camEnd, 0.5);
  // titik bayangan supaya tangen ujung searah gerak (tanpa overshoot)
  const pre = vSub(spec.camStart, vSub(mid, spec.camStart));
  const post = vAdd(spec.camEnd, vSub(spec.camEnd, mid));
  if (u < 0.5) return catmullRom(pre, spec.camStart, mid, spec.camEnd, u * 2);
  return catmullRom(spec.camStart, mid, spec.camEnd, post, u * 2 - 1);
};

// ---------- spring tatapan (critically damped, deterministik) ----------
/**
 * Tatapan mengikuti target yang bergerak (targetStart -> targetEnd dengan
 * ease yang sama) lewat spring kritis: x'' = w^2 (target - x) - 2w x'.
 * Disimulasikan dari frame 0 dengan langkah 1/240 dtk; hasil murni fungsi
 * frame. Omega besar (default 7) = lag kecil tapi tanpa sentakan.
 */
export const gazeAt = (spec: CameraSpec, frame: number, durationFrames: number): Vec3 => {
  const omega = spec.gazeOmega ?? 7;
  const dt = 1 / 120;
  // Pre-roll 1 detik sebelum frame 0 dengan target diekstrapolasi linear
  // mundur: spring tiba di frame 0 dalam keadaan tunak (lag tetap), tanpa
  // transient menyentak — kamera/tatapan sudah bergerak melewati cut.
  const preRoll = Math.round(1 / dt);
  const steps = preRoll + Math.max(0, Math.round((frame / FPS) / dt));
  const v0 = (pathSpeedAt(0) * FPS) / Math.max(1, durationFrames - 1);
  const targetVel0 = vScale(vSub(spec.targetEnd, spec.targetStart), v0);
  let x: Vec3 = vSub(spec.targetStart, vScale(targetVel0, 1));
  let v: Vec3 = targetVel0;
  for (let i = 0; i < steps; i++) {
    const f = (i + 1 - preRoll) * dt * FPS;
    const target =
      f < 0
        ? vAdd(spec.targetStart, vScale(targetVel0, f / FPS))
        : vLerp(
            spec.targetStart,
            spec.targetEnd,
            // tatapan memakai ease polos: jendela tahan menekan jalur
            // kamera, bukan perpindahan tatapan mata->luka itu sendiri
            timeWarp(f / Math.max(1, durationFrames - 1)),
          );
    const accel = vSub(vScale(vSub(target, x), omega * omega), vScale(v, 2 * omega));
    v = vAdd(v, vScale(accel, dt));
    x = vAdd(x, vScale(v, dt));
  }
  return x;
};

// ---------- pose ----------
/**
 * Pose kamera pada frame relatif shot (boleh pecahan untuk subframe).
 * Kontrak antar-worker (R5-BRIEF): cameraPoseAt(shot, frame).
 */
export const cameraPoseAt = (
  spec: CameraSpec,
  frame: number,
  durationFrames: number,
): CameraPose => {
  const u = clamp01(frame / Math.max(1, durationFrames - 1));
  const w = timeWarp(u, spec.holdWindow);
  let position = pathPosition(spec, w);
  let lookAt = gazeAt(spec, frame, durationFrames);
  let fov = spec.fovStart + (spec.fovEnd - spec.fovStart) * w;

  if (spec.handheld) {
    // noise sinus deterministik 1-3 Hz; amplitudo dinyatakan dalam px layar
    // di bidang target, dikonversi ke meter pada jarak kamera-target.
    const dist = vLen(vSub(position, lookAt));
    const pxPerMeter = FRAME_H / (2 * dist * Math.tan(((fov / 2) * Math.PI) / 180));
    const ampM = spec.handheld.ampPx / pxPerMeter;
    const t = frame / FPS;
    const f1 = spec.handheld.hz;
    const dx = ampM * (0.7 * Math.sin(2 * Math.PI * f1 * t) + 0.3 * Math.sin(2 * Math.PI * f1 * 1.7 * t + 1.3));
    const dy = ampM * (0.7 * Math.sin(2 * Math.PI * f1 * 0.83 * t + 0.6) + 0.3 * Math.sin(2 * Math.PI * f1 * 1.31 * t + 2.1));
    const fwd = vNorm(vSub(lookAt, position));
    const right = vNorm(vCross(fwd, [0, 1, 0]));
    const up = vCross(right, fwd);
    const offset = vAdd(vScale(right, dx), vScale(up, dy));
    position = vAdd(position, offset);
    lookAt = vAdd(lookAt, offset);
  }

  // R6 dolly-zoom: kamera mundur menjauhi target sambil fov menyempit
  // sebanding -> ukuran subjek tetap, latar membesar bgScale kali.
  if (spec.dollyZoom) {
    const dz = spec.dollyZoom;
    const ramp = smootherstep((frame - dz.startFrame) / Math.max(1, dz.endFrame - dz.startFrame));
    const release = 1 - smootherstep((frame - dz.endFrame) / Math.max(1, dz.releaseFrame - dz.endFrame));
    const factor = 1 + (dz.bgScale - 1) * ramp * release;
    if (factor > 1.001) {
      const rel = vSub(position, lookAt);
      position = vAdd(lookAt, vScale(rel, factor));
      fov = (2 * Math.atan(Math.tan(((fov / 2) * Math.PI) / 180) / factor) * 180) / Math.PI;
    }
  }

  // R6 whip: pan tatapan cepat mengelilingi sumbu Y kamera. 'out' =
  // frame terakhir shot (ease-in), 'in' = settle frame pertama shot
  // berikut (ease-out dari simpangan penuh) — satu gerak menyeberang cut.
  if (spec.whip) {
    const w = spec.whip;
    let t: number | null = null;
    if (w.edge === 'out') {
      const start = durationFrames - w.frames;
      if (frame >= start) t = clamp01((frame - start) / Math.max(1, w.frames - 1));
    } else if (frame < w.frames) {
      t = 1 - clamp01(frame / Math.max(1, w.frames - 1));
    }
    if (t !== null && t > 0) {
      const eased = w.edge === 'out' ? t * t : 1 - (1 - t) * (1 - t);
      const ang = ((w.panDeg * eased) * Math.PI) / 180;
      const rel = vSub(lookAt, position);
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      lookAt = vAdd(position, [rel[0] * c + rel[2] * sn, rel[1], -rel[0] * sn + rel[2] * c]);
    }
  }

  // R6 shake tendangan terarah: offset horizontal searah gaya (kanan
  // frame = timur), peak dinyatakan, meluruh persis decayPx — bukan acak.
  const shakeEvents: {frame: number; peakPx: number; decayPx: readonly number[]}[] =
    spec.impactShake
      ? [spec.impactShake]
      : (spec.impactFrames ?? []).map((frame) => ({frame, peakPx: 3, decayPx: [2, 1]}));
  if (shakeEvents.length > 0) {
    const dist = vLen(vSub(position, lookAt));
    const pxPerMeter = FRAME_H / (2 * dist * Math.tan(((fov / 2) * Math.PI) / 180));
    for (const ev of shakeEvents) {
      const d = Math.round(frame - ev.frame);
      const ampPx = d === 0 ? ev.peakPx : d > 0 && d <= ev.decayPx.length ? ev.decayPx[d - 1] : 0;
      if (ampPx > 0) {
        const fwd = vNorm(vSub(lookAt, position));
        const right = vNorm(vCross(fwd, [0, 1, 0]));
        const offset = vScale(right, ampPx / pxPerMeter);
        position = vAdd(position, offset);
        lookAt = vAdd(lookAt, offset);
      }
    }
  }

  return {position, lookAt, fov, pathSpeed: pathSpeedAt(u, spec.holdWindow)};
};

/** Jarak fokus rack-focus pada frame (meter); null bila shot tanpa rack. */
export const focusDistanceAt = (spec: CameraSpec, frame: number): number | null => {
  if (!spec.rackFocus) return null;
  const r = spec.rackFocus;
  const t = smoothstep((frame - r.startFrame) / Math.max(1, r.endFrame - r.startFrame));
  return r.fromM + (r.toM - r.fromM) * t;
};

/**
 * Subframe motion blur shutter 180 derajat: n pose merata pada paparan
 * [frame-0,25, frame+0,25]. Scene mengakumulasi render subframe ini
 * (atau memakai vektor blur dari selisih ujungnya).
 */
export const subframePoses = (
  spec: CameraSpec,
  frame: number,
  durationFrames: number,
  n = 4,
): CameraPose[] => {
  const poses: CameraPose[] = [];
  for (let i = 0; i < n; i++) {
    const f = frame - 0.25 + (0.5 * (i + 0.5)) / n;
    poses.push(cameraPoseAt(spec, f, durationFrames));
  }
  return poses;
};

// ---------- proyeksi (untuk gate) ----------
export type ScreenPoint = {x: number; y: number; depth: number};

/** Proyeksi titik dunia ke px layar 1080x1920 (y ke bawah). */
export const project = (pose: CameraPose, point: Vec3): ScreenPoint => {
  const fwd = vNorm(vSub(pose.lookAt, pose.position));
  const right = vNorm(vCross(fwd, [0, 1, 0]));
  const up = vCross(right, fwd);
  const rel = vSub(point, pose.position);
  const depth = vDot(rel, fwd);
  const focalY = FRAME_H / 2 / Math.tan(((pose.fov / 2) * Math.PI) / 180);
  const focalX = focalY; // piksel persegi
  return {
    x: FRAME_W / 2 + (vDot(rel, right) / depth) * focalX,
    y: FRAME_H / 2 - (vDot(rel, up) / depth) * focalY,
    depth,
  };
};

/**
 * Titik probe kedalaman untuk gate parallax: kisi titik di sekitar target
 * pada faktor kedalaman berbeda (foreground s/d background). Shot peta
 * memakai faktor rapat (relief peta) lewat `depthFactors` di data shot.
 */
export const probePoints = (
  spec: CameraSpec,
  depthFactors: readonly number[] = [0.55, 0.8, 1, 1.4, 2.2],
): Vec3[] => {
  const target = vLerp(spec.targetStart, spec.targetEnd, 0.5);
  const camMid = pathPosition(spec, 0.5);
  const fwd = vNorm(vSub(target, camMid));
  const right = vNorm(vCross(fwd, [0, 1, 0]));
  const up = vCross(right, fwd);
  const dist = vLen(vSub(target, camMid));
  const pts: Vec3[] = [];
  for (const df of depthFactors) {
    const center = vAdd(camMid, vScale(fwd, dist * df));
    const spread = dist * df * 0.16;
    for (const [sx, sy] of [
      [-1, -0.6],
      [1, -0.6],
      [-1, 0.6],
      [1, 0.6],
      [0, 0],
    ] as const) {
      pts.push(vAdd(center, vAdd(vScale(right, sx * spread), vScale(up, sy * spread * 1.7))));
    }
  }
  return pts;
};

/**
 * Residual parallax: cocokkan perpindahan layar titik probe (frame awal ->
 * akhir) ke satu transform similaritas 2D (skala+rotasi+translasi) least
 * squares; RMS sisa dalam px. Geser 2D murni -> ~0 (gagal). Kamera 3D
 * yang bertranslasi di antara kedalaman berbeda -> jelas > 2 px.
 */
export const parallaxResidualPx = (
  spec: CameraSpec,
  durationFrames: number,
  depthFactors?: readonly number[],
): number => {
  const pts = probePoints(spec, depthFactors);
  const a = pts.map((p) => project(cameraPoseAt(spec, 0, durationFrames), p));
  const b = pts.map((p) => project(cameraPoseAt(spec, durationFrames - 1, durationFrames), p));
  // similaritas: b = [p -q; q p] a + t  (least squares tertutup)
  const n = pts.length;
  const ma = {x: a.reduce((s, p) => s + p.x, 0) / n, y: a.reduce((s, p) => s + p.y, 0) / n};
  const mb = {x: b.reduce((s, p) => s + p.x, 0) / n, y: b.reduce((s, p) => s + p.y, 0) / n};
  let sxx = 0;
  let sp = 0;
  let sq = 0;
  for (let i = 0; i < n; i++) {
    const ax = a[i].x - ma.x;
    const ay = a[i].y - ma.y;
    const bx = b[i].x - mb.x;
    const by = b[i].y - mb.y;
    sxx += ax * ax + ay * ay;
    sp += ax * bx + ay * by;
    sq += ax * by - ay * bx;
  }
  const p = sp / sxx;
  const q = sq / sxx;
  let err = 0;
  for (let i = 0; i < n; i++) {
    const ax = a[i].x - ma.x;
    const ay = a[i].y - ma.y;
    const px = mb.x + p * ax - q * ay;
    const py = mb.y + q * ax + p * ay;
    err += (px - b[i].x) ** 2 + (py - b[i].y) ** 2;
  }
  return Math.sqrt(err / n);
};

/** Perubahan framing shot: komponen skala subjek + perubahan sudut pandang. */
export const framingChange = (
  spec: CameraSpec,
): {scalePct: number; angleDeg: number; combinedPct: number} => {
  const d0 = vLen(vSub(spec.camStart, spec.targetStart));
  const d1 = vLen(vSub(spec.camEnd, spec.targetEnd));
  // skala subjek efektif termasuk perubahan FOV: ukuran ~ 1/(d*tan(fov/2))
  const eff0 = d0 * Math.tan(((spec.fovStart / 2) * Math.PI) / 180);
  const eff1 = d1 * Math.tan(((spec.fovEnd / 2) * Math.PI) / 180);
  const scalePct = Math.abs(eff0 / eff1 - 1) * 100;
  const o0 = vNorm(vSub(spec.camStart, spec.targetStart));
  const o1 = vNorm(vSub(spec.camEnd, spec.targetEnd));
  const angleDeg = (Math.acos(Math.min(1, Math.max(-1, vDot(o0, o1)))) * 180) / Math.PI;
  // sudut 1 derajat ~ menggeser isi ~0,9% lebar framing pada fov portrait
  const combinedPct = Math.hypot(scalePct, angleDeg * 0.9);
  return {scalePct, angleDeg, combinedPct};
};
