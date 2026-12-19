/**
 * depth.tsx — Kedalaman ruang ronde 4 (Bagian I): kamera z nyata versi
 * terhitung. Tanpa Three.js (belum ada di proyek; menambahkannya =
 * keputusan koordinator): tiap layer punya z (meter relatif bidang subjek
 * z=0), parallax + skala + blur DOF + atmosfer dihitung dari kamera yang
 * sama, jadi gerak kamera konsisten antar-layer seperti kamera 3D.
 *
 * Model: faktor parallax p(z) = focal / (focal + z). Layer jauh (z>0)
 * bergerak lebih lambat & lebih kecil; foreground (z<0) lebih cepat,
 * lebih besar, dan blur bila di luar bidang fokus.
 */
import React from 'react';
import {clamp01, lerp} from '../../r3/light';

export type Camera = {
  /** geser kamera px di bidang subjek (pan/tilt/pedestal) */
  x: number;
  y: number;
  /** push-in/pull-out: 1 = netral */
  zoom: number;
  /** z bidang fokus (0 = subjek) */
  focusZ?: number;
  /** jarak fokal model (meter); kecil = parallax agresif */
  focal?: number;
};

export const parallaxFactor = (z: number, focal = 14): number => focal / Math.max(2.5, focal + z);

/** Blur DOF px untuk layer di z: 0 di bidang fokus, naik menjauh. */
export const dofBlur = (z: number, focusZ = 0, strength = 1.5): number =>
  Math.min(15, Math.abs(z - focusZ) * strength);

/** Faktor atmosfer (campur ke warna langit) dari z: jauh 0.6-0.7, subjek ~0. */
export const atmosphereFactor = (z: number): number =>
  clamp01(z <= 0 ? 0.04 : lerp(0.06, 0.68, clamp01(z / 46)));

/**
 * Layer pada kedalaman z. Anak-anaknya digambar dalam koordinat kanvas
 * 1080x1920 seolah di bidang subjek; komponen ini menerapkan transform
 * kamera (parallax + zoom per kedalaman) dan blur DOF.
 * blurOverride: paksa blur tertentu (mis. foreground bokeh).
 */
export const DepthLayer: React.FC<{
  z: number;
  camera: Camera;
  children: React.ReactNode;
  blurOverride?: number;
  dofStrength?: number;
  /** redup/terang atmosfer sederhana via brightness CSS */
  brightness?: number;
}> = ({z, camera, children, blurOverride, dofStrength = 1.5, brightness}) => {
  const focal = camera.focal ?? 14;
  const p = parallaxFactor(z, focal);
  // skala hanya dari push-in diferensial (>=1 saat zoom>=1): layer jauh
  // membesar lebih lambat. Ukuran relatif antar-layer digambar penulis
  // scene; konten wajib overscan >= geser parallax agar tak ada celah tepi.
  const scale = 1.045 * (1 + (camera.zoom - 1) * p) * (z < 0 ? 1 + -z * 0.01 : 1);
  const tx = -camera.x * p;
  const ty = -camera.y * p;
  const blur = blurOverride ?? dofBlur(z, camera.focusZ ?? 0, dofStrength);
  const filters: string[] = [];
  if (blur > 0.15) filters.push(`blur(${blur.toFixed(2)}px)`);
  if (brightness !== undefined) filters.push(`brightness(${brightness})`);
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(4)})`,
        transformOrigin: '50% 46%',
        filter: filters.length ? filters.join(' ') : undefined,
        pointerEvents: 'none',
      }}
    >
      {children}
    </div>
  );
};

/**
 * Kamera hidup: drift + push-in halus terhitung dari frame (tidak pernah
 * diam mutlak). Kecepatan default: pan ~13px/detik di bidang subjek,
 * push-in 0,55%/detik — cukup untuk frame-diff nyata tanpa terasa goyang.
 * Nol shake: semua gerak adalah easing/noise frekuensi sangat rendah.
 */
export const cameraAt = (
  frame: number,
  opts: {
    panXPerSec?: number;
    panYPerSec?: number;
    pushPerSec?: number;
    startZoom?: number;
    focusZ?: number;
    focal?: number;
  } = {},
): Camera => {
  const t = frame / 30;
  const {
    panXPerSec = 13,
    panYPerSec = -4,
    pushPerSec = 0.0055,
    startZoom = 1,
    focusZ = 0,
    focal = 14,
  } = opts;
  // ease-in lembut 0,8 dtk pertama agar tidak menyentak di cut
  const ease = Math.min(1, t / 0.8);
  const k = ease * ease * (3 - 2 * ease);
  return {
    x: panXPerSec * t * k,
    y: panYPerSec * t * k,
    zoom: startZoom * (1 + pushPerSec * t * k),
    focusZ,
    focal,
  };
};
