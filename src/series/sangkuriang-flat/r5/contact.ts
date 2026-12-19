/**
 * contact.ts — Ronde 5: kontak benda kaku 5 fase (PROMPT-RONDE5
 * Bagian 1.3 + 3.6 + 11.2).
 *
 * Setiap sentuhan dirancang: mendekat → sentuh → tahan → lepas →
 * respons bahan. Dua kasus terhitung penuh:
 *   1. kaki → lambung perahu (tendangan): frame kontak = frame perahu
 *      mulai bergerak; sol tidak pernah menembus lambung; selama tahan
 *      sol menekan mengikuti permukaan lambung yang bergerak; tubuh
 *      penendang menerima reaksi (recoil pinggul, lutut tumpu menekuk,
 *      panggul bergeser ke kaki tumpu).
 *   2. tangan → kain: kain menekuk mengikuti tangan (permukaan kain
 *      bergerak bersama tangan, tangan tidak pernah menembusnya), lalu
 *      pulih berosilasi teredam sesudah lepas.
 * Plus pemicu FX kontak (debu/percikan/riak) sebagai data deterministik.
 *
 * Murni + deterministik dari frame, tanpa dependensi. Renderer membaca
 * posisi/normal/kecepatan dari sini; gate membaca field yang sama.
 */

import type {Vec3, LocationId, SurfaceKind, FootstepEvent} from './grounding';
import {
  v3,
  add,
  sub,
  scale,
  dot,
  normalize,
  lerp,
  lerpVec,
  clamp,
  smoothstep,
  rng,
  solveLeg,
  groundHeightAt,
  waterLevelFor,
  ANKLE_HEIGHT_M,
} from './grounding';

/* ------------------------------------------------------------------ */
/* Fase kontak generik                                                 */
/* ------------------------------------------------------------------ */

export type ContactPhase = 'mendekat' | 'sentuh' | 'tahan' | 'lepas' | 'respons-bahan';

export interface ContactTimeline {
  /** Frame mulai mendekat. */
  approachStart: number;
  /** Frame sentuh pertama = frame benda mulai bergerak. */
  touchFrame: number;
  /** Frame terakhir tahan (tekanan penuh). */
  holdEndFrame: number;
  /** Frame lepas selesai (sudah tidak menyentuh). */
  releaseEndFrame: number;
  /** Frame respons bahan selesai. */
  responseEndFrame: number;
}

export function contactPhaseAt(
  frame: number,
  tl: ContactTimeline,
): {phase: ContactPhase; progress: number} {
  if (frame < tl.touchFrame) {
    return {
      phase: 'mendekat',
      progress: clamp((frame - tl.approachStart) / Math.max(1, tl.touchFrame - tl.approachStart), 0, 1),
    };
  }
  if (frame === tl.touchFrame) return {phase: 'sentuh', progress: 0};
  if (frame <= tl.holdEndFrame) {
    return {
      phase: 'tahan',
      progress: (frame - tl.touchFrame) / Math.max(1, tl.holdEndFrame - tl.touchFrame),
    };
  }
  if (frame <= tl.releaseEndFrame) {
    return {
      phase: 'lepas',
      progress: (frame - tl.holdEndFrame) / Math.max(1, tl.releaseEndFrame - tl.holdEndFrame),
    };
  }
  return {
    phase: 'respons-bahan',
    progress: clamp(
      (frame - tl.releaseEndFrame) / Math.max(1, tl.responseEndFrame - tl.releaseEndFrame),
      0,
      1,
    ),
  };
}

/* ------------------------------------------------------------------ */
/* Tendangan kaki → lambung perahu                                     */
/* ------------------------------------------------------------------ */

export interface KickOptions {
  fps?: number;
  /** Frame sentuh (perahu mulai bergerak tepat di frame ini). */
  touchFrame?: number;
  /** Lama fase tahan menekan (frame). */
  holdFrames?: number;
  thighM?: number;
  shinM?: number;
}

export const KICK_DEFAULTS = {
  fps: 30,
  touchFrame: 36,
  holdFrames: 8,
  thighM: 0.44,
  shinM: 0.42,
};

/**
 * Geometri adegan tendangan (meter, di tepi danau-perahu dunia):
 * penendang menghadap +x, kaki tumpu kiri menanam di terrain dunia
 * (-0,05, groundHeightAt('tepi-danau',-0,05,0,13), 0,13) — bukan y=0
 * karangan; seluruh rig tendangan digeser vertikal sebesar tinggi
 * terrain di sol tumpu (KICK_GROUND_Y) supaya sol awal/tumpu/mendarat
 * persis di tanah yang sama dengan mesh dunia. Kaki kanan menendang
 * lambung di titik kontak awal (0,78, 0,55+KICK_GROUND_Y, -0,13).
 * Lambung dimodelkan bidang singgung di titik kontak dengan normal
 * keluar n (ke arah penendang, miring ke atas mengikuti lengkung
 * lambung); perahu bergerak translasi +x + rock pitch teredam mengelilingi
 * pusat apungnya. Worker dunia menggambar lambung sungguhan yang
 * permukaan singgungnya di titik ini sama dengan bidang ini — kontrak:
 * boatHullPointAt()/boatSignedDistance() adalah permukaan kontaknya.
 */
/** Tinggi terrain dunia di sol tumpu — datum vertikal rig tendangan. */
export const KICK_GROUND_Y = groundHeightAt('tepi-danau', -0.05, 0.13);
export const HULL_CONTACT_LOCAL = v3(0.78, 0.55 + KICK_GROUND_Y, -0.13);
export const HULL_NORMAL = normalize(v3(-0.92, 0.39, 0));
export const BOAT_PIVOT = v3(1.9, 0.1 + KICK_GROUND_Y, -0.13);
export const SUPPORT_SOLE = v3(-0.05, KICK_GROUND_Y, 0.13);
export const KICK_SOLE_START = v3(
  0.02,
  groundHeightAt('tepi-danau', 0.02, -0.13),
  -0.13,
);
/** Titik mendarat sol penendang sesudah lepas, persis di terrain dunia. */
export const KICK_LAND_SOLE = v3(
  0.16,
  groundHeightAt('tepi-danau', 0.16, -0.13),
  -0.13,
);

/** Kecepatan perahu saat lepas dari dorongan kaki (m/s). */
const BOAT_RELEASE_V_MPS = 1.6;
/** Konstanta peluruhan luncur perahu sesudah lepas (1/s). */
const BOAT_DRAG = 0.55;

export interface BoatState {
  /** Pergeseran +x perahu dari posisi awal (m). */
  offsetM: number;
  /** Kecepatan +x (m/s) — 0 persis sebelum frame sentuh. */
  velocityMps: number;
  /** Rock pitch (rad) mengelilingi BOAT_PIVOT. */
  pitchRad: number;
}

/**
 * Gerak perahu: diam mutlak sebelum sentuh; selama tahan kaki mendorong
 * (percepatan konstan sampai v lepas); sesudah lepas meluncur teredam
 * eksponensial + rock pitch berosilasi teredam (respons bahan/air).
 */
export function boatStateAt(frame: number, o: KickOptions = {}): BoatState {
  const d = {...KICK_DEFAULTS, ...o};
  const dt = 1 / d.fps;
  const holdSec = d.holdFrames * dt;
  const accel = BOAT_RELEASE_V_MPS / holdSec;
  if (frame < d.touchFrame) return {offsetM: 0, velocityMps: 0, pitchRad: 0};
  const tTouch = (frame - d.touchFrame) * dt;
  if (frame <= d.touchFrame + d.holdFrames) {
    return {
      offsetM: 0.5 * accel * tTouch * tTouch,
      velocityMps: accel * tTouch,
      pitchRad: -0.03 * smoothstep(tTouch / holdSec),
    };
  }
  const tFree = (frame - d.touchFrame - d.holdFrames) * dt;
  const offsetAtRelease = 0.5 * accel * holdSec * holdSec;
  const offset =
    offsetAtRelease + (BOAT_RELEASE_V_MPS / BOAT_DRAG) * (1 - Math.exp(-BOAT_DRAG * tFree));
  const velocity = BOAT_RELEASE_V_MPS * Math.exp(-BOAT_DRAG * tFree);
  const pitch =
    -0.03 * Math.exp(-1.1 * tFree) +
    0.055 * Math.exp(-0.9 * tFree) * Math.sin(2 * Math.PI * 0.55 * tFree);
  return {offsetM: offset, velocityMps: velocity, pitchRad: pitch};
}

const rotatePitch = (p: Vec3, pivot: Vec3, pitchRad: number): Vec3 => {
  const rel = sub(p, pivot);
  const c = Math.cos(pitchRad);
  const s = Math.sin(pitchRad);
  return add(pivot, v3(rel.x * c - rel.y * s, rel.x * s + rel.y * c, rel.z));
};

/** Titik kontak lambung di dunia pada frame ini. */
export function boatHullPointAt(frame: number, o: KickOptions = {}): Vec3 {
  const boat = boatStateAt(frame, o);
  const moved = add(HULL_CONTACT_LOCAL, v3(boat.offsetM, 0, 0));
  const pivot = add(BOAT_PIVOT, v3(boat.offsetM, 0, 0));
  return rotatePitch(moved, pivot, boat.pitchRad);
}

/** Normal lambung di titik kontak pada frame ini. */
export function boatHullNormalAt(frame: number, o: KickOptions = {}): Vec3 {
  const boat = boatStateAt(frame, o);
  const c = Math.cos(boat.pitchRad);
  const s = Math.sin(boat.pitchRad);
  return normalize(
    v3(HULL_NORMAL.x * c - HULL_NORMAL.y * s, HULL_NORMAL.x * s + HULL_NORMAL.y * c, 0),
  );
}

/**
 * Jarak bertanda titik ke bidang singgung lambung: >0 di luar (belum
 * menyentuh), 0 menyentuh, <0 menembus. Ini definisi PENETRATION
 * tendangan yang dipakai gate.
 */
export function boatSignedDistance(p: Vec3, frame: number, o: KickOptions = {}): number {
  return dot(sub(p, boatHullPointAt(frame, o)), boatHullNormalAt(frame, o));
}

export interface KickPose {
  frame: number;
  phase: ContactPhase;
  phaseProgress: number;
  /** Sol kaki penendang (titik kontak). */
  kickSole: Vec3;
  kickAnkle: Vec3;
  kickKnee: Vec3;
  kickKneeBendDeg: number;
  /** Kaki tumpu: sol terkunci, lutut dari IK. */
  supportSole: Vec3;
  supportAnkle: Vec3;
  supportKnee: Vec3;
  supportKneeBendDeg: number;
  hipCenter: Vec3;
  /** Condong torso (rad, + ke depan; negatif = recoil ke belakang). */
  torsoPitchRad: number;
  boat: BoatState;
  hullPoint: Vec3;
  hullNormal: Vec3;
  /** Jarak bertanda sol penendang ke lambung (m). */
  hullDistanceM: number;
}

export function kickTimeline(o: KickOptions = {}): ContactTimeline {
  const d = {...KICK_DEFAULTS, ...o};
  return {
    approachStart: d.touchFrame - 18,
    touchFrame: d.touchFrame,
    holdEndFrame: d.touchFrame + d.holdFrames,
    releaseEndFrame: d.touchFrame + d.holdFrames + 14,
    responseEndFrame: d.touchFrame + d.holdFrames + 60,
  };
}

/**
 * Pose tendangan per frame (strip uji 0..~110):
 * - mendekat: ancang-ancang (kaki mundur-naik, pinggul bergeser ke kaki
 *   tumpu) lalu ayun mempercepat; segmen akhir lurus sepanjang normal
 *   lambung sehingga jarak ke lambung turun monoton ke 0 tepat di
 *   touchFrame — tidak ada tembus, tidak ada sentuh dini.
 * - sentuh/tahan: sol = titik lambung yang bergerak (menekan perahu
 *   yang mulai bergerak di frame sentuh yang sama).
 * - lepas: sol recoil mundur-turun menanam kembali di tanah.
 * - respons-bahan: perahu meluncur + rock; tubuh pulih.
 * Reaksi tubuh: pinggul bergeser ke kaki tumpu saat ancang-ancang,
 * recoil -x sesudah sentuh, lutut tumpu menekuk lebih dalam (IK dari
 * pinggul yang turun+bergeser), torso condong balik.
 */
export function kickPoseAt(frame: number, o: KickOptions = {}): KickPose {
  const d = {...KICK_DEFAULTS, ...o};
  const tl = kickTimeline(o);
  const {phase, progress} = contactPhaseAt(frame, tl);
  const boat = boatStateAt(frame, o);
  const hullPoint = boatHullPointAt(frame, o);
  const hullNormal = boatHullNormalAt(frame, o);
  const windupSole = v3(-0.34, 0.3 + KICK_GROUND_Y, -0.13);
  // Titik sebelum sentuh: di sepanjang normal keluar dari lambung awal.
  const preContact = add(HULL_CONTACT_LOCAL, scale(HULL_NORMAL, 0.42));

  let kickSole: Vec3;
  if (frame < tl.approachStart) {
    kickSole = KICK_SOLE_START;
  } else if (frame < tl.touchFrame - 7) {
    // Ancang-ancang: angkat kaki mundur.
    const s = smoothstep((frame - tl.approachStart) / (tl.touchFrame - 7 - tl.approachStart));
    kickSole = lerpVec(KICK_SOLE_START, windupSole, s);
    kickSole.y = lerp(KICK_SOLE_START.y, windupSole.y, s) + 0.06 * Math.sin(Math.PI * s);
  } else if (frame < tl.touchFrame) {
    // Ayun: windup → preContact → lambung, mempercepat (ease-in).
    const s = (frame - (tl.touchFrame - 7)) / 7;
    const e = s * s; // percepatan konstan-ish, kecepatan maks saat sentuh
    if (e < 0.45) {
      kickSole = lerpVec(windupSole, preContact, smoothstep(e / 0.45));
    } else {
      kickSole = lerpVec(preContact, HULL_CONTACT_LOCAL, (e - 0.45) / 0.55);
    }
  } else if (frame <= tl.holdEndFrame) {
    kickSole = hullPoint; // menekan: sol mengikuti lambung persis
  } else if (frame <= tl.releaseEndFrame) {
    const s = (frame - tl.holdEndFrame) / (tl.releaseEndFrame - tl.holdEndFrame);
    const from = boatHullPointAt(tl.holdEndFrame, o);
    const land = KICK_LAND_SOLE;
    kickSole = lerpVec(from, land, smoothstep(s));
    kickSole.y = lerp(from.y, land.y, s * s) + 0.05 * Math.sin(Math.PI * s);
    if (frame === tl.releaseEndFrame) kickSole = land;
  } else {
    kickSole = KICK_LAND_SOLE;
  }

  // Pinggul: dasar di atas kaki tumpu; geser ke tumpu saat ancang-ancang,
  // dorong ke depan saat ayun, recoil + turun sesudah sentuh.
  const hipBase = v3(-0.02, 0.82 + KICK_GROUND_Y, 0.02);
  let hip = {...hipBase};
  let torsoPitchRad = 0.05;
  if (frame >= tl.approachStart && frame < tl.touchFrame - 7) {
    const s = smoothstep((frame - tl.approachStart) / (tl.touchFrame - 7 - tl.approachStart));
    hip = v3(lerp(hipBase.x, -0.1, s), lerp(hipBase.y, 0.78 + KICK_GROUND_Y, s), lerp(hipBase.z, 0.09, s));
    torsoPitchRad = lerp(0.05, -0.1, s);
  } else if (frame >= tl.touchFrame - 7 && frame < tl.touchFrame) {
    const s = (frame - (tl.touchFrame - 7)) / 7;
    hip = v3(lerp(-0.1, 0.1, s * s), lerp(0.78, 0.84, s) + KICK_GROUND_Y, lerp(0.09, 0.05, s));
    torsoPitchRad = lerp(-0.1, 0.16, s);
  } else if (frame >= tl.touchFrame && frame <= tl.holdEndFrame) {
    const s = (frame - tl.touchFrame) / Math.max(1, d.holdFrames);
    hip = v3(lerp(0.1, 0.16, s), lerp(0.84, 0.8, s) + KICK_GROUND_Y, 0.05);
    torsoPitchRad = lerp(0.16, 0.1, s);
  } else if (frame > tl.holdEndFrame && frame <= tl.releaseEndFrame + 10) {
    // Recoil: pinggul terdorong balik + turun, lutut tumpu menyerap.
    const s = clamp((frame - tl.holdEndFrame) / 8, 0, 1);
    const rec = Math.sin(Math.PI * Math.min(1, s * 1.15));
    hip = v3(lerp(0.16, 0.02, smoothstep(s)) - 0.05 * rec, 0.8 + KICK_GROUND_Y - 0.07 * rec, lerp(0.05, 0.06, s));
    torsoPitchRad = lerp(0.1, -0.14, rec);
  } else if (frame > tl.releaseEndFrame + 10) {
    hip = v3(0.02, 0.82 + KICK_GROUND_Y, 0.05);
    torsoPitchRad = 0.02;
  }

  const supportAnkle = add(SUPPORT_SOLE, v3(0, ANKLE_HEIGHT_M, 0));
  const supportHip = add(hip, v3(0, 0, 0.09));
  const supportLeg = solveLeg(supportHip, supportAnkle, d.thighM, d.shinM, v3(1, 0, 0));
  const kickHip = add(hip, v3(0, 0, -0.09));
  // Pergelangan penendang: di belakang sol sepanjang arah tendang.
  const kickDir = normalize(sub(kickSole, kickHip));
  const kickAnkle = sub(kickSole, scale(kickDir, ANKLE_HEIGHT_M));
  const kickLeg = solveLeg(kickHip, kickAnkle, d.thighM, d.shinM, v3(0.4, 1, 0));

  return {
    frame,
    phase,
    phaseProgress: progress,
    kickSole,
    kickAnkle,
    kickKnee: kickLeg.knee,
    kickKneeBendDeg: kickLeg.kneeBendDeg,
    supportSole: SUPPORT_SOLE,
    supportAnkle,
    supportKnee: supportLeg.knee,
    supportKneeBendDeg: supportLeg.kneeBendDeg,
    hipCenter: hip,
    torsoPitchRad,
    boat,
    hullPoint,
    hullNormal,
    hullDistanceM: boatSignedDistance(kickSole, frame, o),
  };
}

/* ------------------------------------------------------------------ */
/* Tangan → kain                                                       */
/* ------------------------------------------------------------------ */

export interface ClothOptions {
  fps?: number;
  touchFrame?: number;
  holdFrames?: number;
  /** Bidang kain diam: x = clothX, membentang y/z. */
  clothX?: number;
  /** Defleksi maks kain saat ditekan penuh (m). */
  maxDeflectM?: number;
}

export const CLOTH_DEFAULTS = {fps: 30, touchFrame: 30, holdFrames: 16, clothX: 0.55, maxDeflectM: 0.09};
export const HAND_START = v3(0.08, 1.22, 0.02);
export const HAND_PRESS_POINT = {y: 1.28, z: 0.02};

export function clothTimeline(o: ClothOptions = {}): ContactTimeline {
  const d = {...CLOTH_DEFAULTS, ...o};
  return {
    approachStart: d.touchFrame - 16,
    touchFrame: d.touchFrame,
    holdEndFrame: d.touchFrame + d.holdFrames,
    releaseEndFrame: d.touchFrame + d.holdFrames + 12,
    responseEndFrame: d.touchFrame + d.holdFrames + 72,
  };
}

/**
 * Defleksi kain di titik tekan (m, +x): 0 sebelum sentuh; naik mengikuti
 * tangan selama tahan; sesudah lepas berosilasi teredam melewati nol
 * (kain menekuk lalu pulih — respons bahan).
 */
export function clothDeflectionAt(frame: number, o: ClothOptions = {}): number {
  const d = {...CLOTH_DEFAULTS, ...o};
  const tl = clothTimeline(o);
  if (frame < tl.touchFrame) return 0;
  if (frame <= tl.holdEndFrame) {
    const s = (frame - tl.touchFrame) / Math.max(1, d.holdFrames);
    return d.maxDeflectM * smoothstep(Math.min(1, s * 1.6));
  }
  if (frame <= tl.releaseEndFrame) {
    // Selama lepas kain masih mengikuti tangan mundur (kontak belum putus).
    const s = (frame - tl.holdEndFrame) / Math.max(1, tl.releaseEndFrame - tl.holdEndFrame);
    return d.maxDeflectM * (1 - s * s);
  }
  // Sesudah tangan lepas: osilasi teredam dari sisa energi.
  const t = (frame - tl.releaseEndFrame) / d.fps;
  return 0.4 * d.maxDeflectM * Math.exp(-2.2 * t) * Math.sin(2 * Math.PI * 1.9 * t);
}

/**
 * Permukaan kain di (y,z): bidang + tonjolan Gaussian di titik tekan.
 * Renderer menggambar kain dari fungsi ini (vertex shader / grid CPU);
 * tangan tidak pernah menembusnya karena permukaan bergerak bersamanya.
 */
export function clothSurfaceXAt(frame: number, y: number, z: number, o: ClothOptions = {}): number {
  const d = {...CLOTH_DEFAULTS, ...o};
  const dy = y - HAND_PRESS_POINT.y;
  const dz = z - HAND_PRESS_POINT.z;
  const fall = Math.exp(-(dy * dy + dz * dz) / (2 * 0.16 * 0.16));
  return d.clothX + clothDeflectionAt(frame, o) * fall;
}

export interface ClothPose {
  frame: number;
  phase: ContactPhase;
  hand: Vec3;
  /** Jarak bertanda tangan ke permukaan kain di titik tekan (>0 belum sentuh). */
  handDistanceM: number;
  deflectionM: number;
}

export function clothPoseAt(frame: number, o: ClothOptions = {}): ClothPose {
  const d = {...CLOTH_DEFAULTS, ...o};
  const tl = clothTimeline(o);
  const {phase} = contactPhaseAt(frame, tl);
  const touchPoint = v3(d.clothX, HAND_PRESS_POINT.y, HAND_PRESS_POINT.z);
  let hand: Vec3;
  if (frame < tl.approachStart) {
    hand = HAND_START;
  } else if (frame < tl.touchFrame) {
    const s = (frame - tl.approachStart) / (tl.touchFrame - tl.approachStart);
    hand = lerpVec(HAND_START, touchPoint, smoothstep(s));
  } else if (frame <= tl.holdEndFrame) {
    // Tangan menempel di permukaan kain yang menekuk bersamanya.
    hand = v3(clothSurfaceXAt(frame, HAND_PRESS_POINT.y, HAND_PRESS_POINT.z, o), HAND_PRESS_POINT.y, HAND_PRESS_POINT.z);
  } else if (frame <= tl.releaseEndFrame) {
    const s = (frame - tl.holdEndFrame) / (tl.releaseEndFrame - tl.holdEndFrame);
    const from = v3(
      clothSurfaceXAt(tl.holdEndFrame, HAND_PRESS_POINT.y, HAND_PRESS_POINT.z, o),
      HAND_PRESS_POINT.y,
      HAND_PRESS_POINT.z,
    );
    hand = lerpVec(from, v3(0.18, 1.1, 0.1), 1 - (1 - s) * (1 - s)); // ease-out: tangan lepas lebih cepat dari kain
  } else {
    hand = v3(0.18, 1.1, 0.1);
  }
  const surfaceX = clothSurfaceXAt(frame, hand.y, hand.z, o);
  return {
    frame,
    phase,
    hand,
    handDistanceM: surfaceX - hand.x,
    deflectionM: clothDeflectionAt(frame, o),
  };
}

/* ------------------------------------------------------------------ */
/* Pemicu FX kontak: debu / percikan / riak                            */
/* ------------------------------------------------------------------ */

export type ContactFxKind = 'debu' | 'percikan' | 'riak' | 'serpih-kayu' | 'jejak';

export interface ContactFxEvent {
  frame: number;
  kind: ContactFxKind;
  origin: Vec3;
  /** Kekuatan 0..1 dari kecepatan bentur. */
  strength: number;
  seed: number;
  /** Parameter partikel deterministik untuk renderer. */
  particles: {count: number; speedMps: number; spreadRad: number; lifeSec: number; gravityMps2: number};
}

/**
 * FX dari peristiwa kontak langkah: tanah kering → debu (+jejak di tanah
 * basah/pasir), air dangkal → percikan + riak. Partikel digambar renderer
 * dari parameter ini dengan seed yang sama (deterministik per frame).
 */
export function footstepFx(events: FootstepEvent[]): ContactFxEvent[] {
  const out: ContactFxEvent[] = [];
  for (const e of events) {
    const strength = clamp(e.impactMps / 1.2, 0.15, 1);
    const seed = 1000 + e.frame * 17 + (e.side === 'left' ? 3 : 5);
    if (e.kind === 'air') {
      out.push({
        frame: e.frame,
        kind: 'percikan',
        origin: e.sole,
        strength,
        seed,
        particles: {count: Math.round(26 * strength) + 8, speedMps: 1.1 * strength + 0.3, spreadRad: 0.7, lifeSec: 0.45, gravityMps2: 9.81},
      });
      out.push({
        frame: e.frame,
        kind: 'riak',
        origin: e.sole,
        strength,
        seed: seed + 1,
        particles: {count: 3, speedMps: 0.35 + 0.3 * strength, spreadRad: 0, lifeSec: 1.6, gravityMps2: 0},
      });
    } else if (e.kind === 'pasir-basah') {
      out.push({
        frame: e.frame,
        kind: 'jejak',
        origin: e.sole,
        strength,
        seed,
        particles: {count: 1, speedMps: 0, spreadRad: 0, lifeSec: 4, gravityMps2: 0},
      });
      out.push({
        frame: e.frame,
        kind: 'percikan',
        origin: e.sole,
        strength: strength * 0.5,
        seed: seed + 2,
        particles: {count: 10, speedMps: 0.5, spreadRad: 0.8, lifeSec: 0.35, gravityMps2: 9.81},
      });
    } else if (e.kind === 'tanah' || e.kind === 'rumput' || e.kind === 'batu') {
      out.push({
        frame: e.frame,
        kind: 'debu',
        origin: e.sole,
        strength,
        seed,
        particles: {count: Math.round(18 * strength) + 6, speedMps: 0.55 * strength + 0.15, spreadRad: 1.0, lifeSec: 0.7, gravityMps2: 1.6},
      });
    }
    // dek-kayu: tanpa debu (suara saja, urusan audio).
  }
  return out;
}

/** FX tendangan: serpih/debu kayu di frame sentuh + riak lambung. */
export function kickFx(o: KickOptions = {}): ContactFxEvent[] {
  const tl = kickTimeline(o);
  return [
    {
      frame: tl.touchFrame,
      kind: 'serpih-kayu',
      origin: boatHullPointAt(tl.touchFrame, o),
      strength: 1,
      seed: 4242,
      particles: {count: 22, speedMps: 1.4, spreadRad: 0.9, lifeSec: 0.55, gravityMps2: 9.81},
    },
    {
      frame: tl.touchFrame,
      kind: 'debu',
      origin: SUPPORT_SOLE,
      strength: 0.7,
      seed: 4243,
      particles: {count: 16, speedMps: 0.5, spreadRad: 1.0, lifeSec: 0.7, gravityMps2: 1.6},
    },
    {
      frame: tl.holdEndFrame,
      kind: 'riak',
      origin: v3(BOAT_PIVOT.x, waterLevelFor('tepi-danau') ?? -0.35, BOAT_PIVOT.z),
      strength: 0.9,
      seed: 4244,
      particles: {count: 4, speedMps: 0.6, spreadRad: 0, lifeSec: 2.2, gravityMps2: 0},
    },
  ];
}

/** Posisi partikel FX deterministik (parabola g=9,81 / debu melayang). */
export function fxParticleAt(ev: ContactFxEvent, index: number, frame: number, fps = 30): Vec3 | null {
  const t = (frame - ev.frame) / fps;
  if (t < 0 || t > ev.particles.lifeSec) return null;
  const rand = rng(ev.seed + index * 131);
  const az = rand() * Math.PI * 2;
  const el = rand() * ev.particles.spreadRad;
  const speed = ev.particles.speedMps * (0.45 + rand() * 0.75);
  const vx = Math.cos(az) * Math.cos(el) * speed;
  const vz = Math.sin(az) * Math.cos(el) * speed;
  const vy = Math.sin(el) * speed + 0.25 * ev.particles.speedMps;
  return v3(
    ev.origin.x + vx * t,
    ev.origin.y + vy * t - 0.5 * ev.particles.gravityMps2 * t * t,
    ev.origin.z + vz * t,
  );
}

/** Riak: jari-jari cincin ke-i pada frame (m), null bila selesai. */
export function rippleRadiusAt(ev: ContactFxEvent, ring: number, frame: number, fps = 30): number | null {
  const t = (frame - ev.frame) / fps - ring * 0.28;
  if (t < 0 || t > ev.particles.lifeSec) return null;
  return 0.06 + ev.particles.speedMps * t;
}

/** Cek bantu: tinggi tanah di titik FX (untuk renderer menempel riak). */
export const fxGroundY = (location: LocationId, p: Vec3): number => groundHeightAt(location, p.x, p.z);
export type {SurfaceKind};
