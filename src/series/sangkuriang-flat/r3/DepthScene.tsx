import React, {useId} from 'react';
import {AbsoluteFill, useVideoConfig} from 'remotion';
import type {CameraState} from './camera';
import {assertPortrait} from './format';

/**
 * DEPTH SCENE RONDE 3 — stack 8–10 layer §4.1 PROMPT-RONDE3.
 *
 * Tiap layer digeser/diskala sebanding `depth` (faktor parallax):
 *   translate = −kamera.xy × depth
 *   scale     = 1 + (kamera.scale − 1) × depth
 *   rotate    = kamera.rotate × depth
 * Langit (0,02) nyaris diam, subjek (1,0) bergerak penuh, foreground
 * ekstrem (2,2) melesat melewati kamera → gerak dalam ruang, bukan
 * zoom 2D rata (§6).
 *
 * ATMOSFER (atmospheric perspective §3.4/§4.1): warna layer dicampur
 * ke warna langit sebesar `atmosphere` (0..1) memakai SVG
 * feColorMatrix:  out = in×(1−a) + skyColor×a, alpha dipertahankan.
 * Jadi bentuk transparan tetap transparan (tidak ada kotak langit
 * menutupi layer belakang), tapi siluet jauh benar-benar mendekati
 * warna langit — terukur untuk gate §8. Kontras/saturasi turun
 * otomatis karena pencampuran ke satu warna.
 *
 * DEPTH OF FIELD: blur per layer = blur dasar layer + blur DOF dari
 * jarak kedalaman ke camera.focusDepth. Latar blur lembut, foreground
 * blur lebih kuat (seperti lensa sungguhan). Rack focus = animasikan
 * camera.focusDepth (cam.rackFocus), blur mengikuti.
 *
 * MOTION BLUR gerak cepat: bila camera.motionBlur > 0, seluruh stack
 * diberi blur arah feGaussianBlur anisotropik sepanjang vektor
 * velocity kamera (pengganti akumulasi subframe — anak layer memakai
 * useCurrentFrame sehingga tidak bisa di-sample ulang per subframe;
 * blur arah memberi kesan yang sama untuk whip).
 *
 * BLEED: layer bergerak, jadi gambar harus lebih lebar/tinggi dari
 * frame. Patokan margin gambar di luar frame per sisi:
 * depth ≤0,4 → 40px · 0,6–0,8 → 90px · 1,0 → 140px ·
 * 1,3–1,6 → 220px · 1,8–2,5 → 340px. (bleedFor(depth) di bawah.)
 * SVG anak sebaiknya viewBox="0 0 1080 1920" + overflow visible,
 * bentuk digambar meluber keluar viewBox.
 */

export type LayerPresetName =
  | 'sky'
  | 'celestial'
  | 'farMountain'
  | 'midHill'
  | 'farForest'
  | 'midSet'
  | 'subject'
  | 'nearForeground'
  | 'extremeForeground'
  | 'fx';

/** Tabel §4.1 persis: parallax, atmosfer, blur dasar. */
export const LAYER_PRESETS: Record<
  LayerPresetName,
  {depth: number; atmosphere: number; blur: number; label: string}
> = {
  sky: {depth: 0.02, atmosphere: 0, blur: 0, label: 'Langit (gradien + awan)'},
  celestial: {depth: 0.05, atmosphere: 0, blur: 0, label: 'Benda langit (bulan/matahari/bintang)'},
  farMountain: {depth: 0.1, atmosphere: 0.65, blur: 0, label: 'Gunung sangat jauh (atmosfer 60–70%)'},
  midHill: {depth: 0.25, atmosphere: 0.4, blur: 0, label: 'Gunung/bukit tengah (atmosfer 35–45%)'},
  farForest: {depth: 0.4, atmosphere: 0.25, blur: 0, label: 'Hutan/kampung jauh (atmosfer 20–30%)'},
  midSet: {depth: 0.7, atmosphere: 0.1, blur: 0, label: 'Set tengah: rumah/perahu/pohon besar (5–15%)'},
  subject: {depth: 1.0, atmosphere: 0, blur: 0, label: 'Bidang subjek — tajam'},
  nearForeground: {depth: 1.45, atmosphere: 0, blur: 2, label: 'Foreground dekat, blur ringan'},
  extremeForeground: {depth: 2.2, atmosphere: 0, blur: 8, label: 'Foreground ekstrem, blur kuat'},
  fx: {depth: 1.15, atmosphere: 0, blur: 0, label: 'FX partikel/kabut depan + grading'},
};

export type DepthLayer = {
  /** Faktor parallax (lihat LAYER_PRESETS). Boleh diisi via preset. */
  depth?: number;
  /** Preset tabel §4.1; field eksplisit di bawah menimpanya. */
  preset?: LayerPresetName;
  /** Blur dasar px (di luar blur DOF). */
  blur?: number;
  /** Campuran warna ke langit 0..1. */
  atmosphere?: number;
  /** Warna langit tujuan atmosfer layer ini (default: prop skyColor scene). */
  skyColor?: string;
  /** Matikan blur DOF untuk layer ini (mis. langit/benda langit). */
  noDof?: boolean;
  children: React.ReactNode;
};

/** Margin gambar (px per sisi) yang disarankan untuk kedalaman ini. */
export function bleedFor(depth: number): number {
  if (depth <= 0.4) return 40;
  if (depth <= 0.85) return 90;
  if (depth <= 1.1) return 140;
  if (depth <= 1.7) return 220;
  return 340;
}

function hexToRgb(hex: string): [number, number, number] {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return [0.85, 0.88, 0.9];
  const n = parseInt(m[1], 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

/** Blur DOF: latar lembut, foreground lebih kuat, cap 18px. */
function dofBlur(depth: number, focusDepth: number): number {
  const d = depth - focusDepth;
  const raw = d < 0 ? Math.max(0, -d - 0.6) * 6 : d * 7;
  return Math.min(18, raw);
}

export const DepthScene: React.FC<{
  camera: CameraState;
  /** Warna langit untuk campuran atmosfer (hex). Wajib bila ada layer ber-atmosfer. */
  skyColor?: string;
  /** Langit sebagai node (gradien+awan), dirender sebagai layer depth 0,02 paling belakang. */
  sky?: React.ReactNode;
  /** Layer belakang→depan. Shot luar ruang wajib ≥8 layer (§8). */
  layers: DepthLayer[];
  /** Overlay FX/grading paling depan, tanpa transform kamera. */
  fx?: React.ReactNode;
  background?: string;
}> = ({camera, skyColor = '#DCE8EC', sky, layers, fx, background}) => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');

  const allLayers: DepthLayer[] = sky
    ? [{preset: 'sky', noDof: true, children: sky}, ...layers]
    : layers;

  const resolved = allLayers.map((layer, i) => {
    const preset = layer.preset ? LAYER_PRESETS[layer.preset] : undefined;
    const depth = layer.depth ?? preset?.depth ?? 1;
    const atmosphere = layer.atmosphere ?? preset?.atmosphere ?? 0;
    const baseBlur = layer.blur ?? preset?.blur ?? 0;
    const blur = baseBlur + (layer.noDof ? 0 : dofBlur(depth, camera.focusDepth));
    return {layer, i, depth, atmosphere, blur, color: layer.skyColor ?? skyColor};
  });

  const motionStd =
    camera.motionBlur > 0.03
      ? {
          x: Math.min(42, Math.abs(camera.velocity.x) * 0.38 * camera.motionBlur + camera.motionBlur * 6),
          y: Math.min(42, Math.abs(camera.velocity.y) * 0.38 * camera.motionBlur),
        }
      : null;

  return (
    <AbsoluteFill style={{background: background ?? skyColor, overflow: 'hidden'}}>
      {/* Definisi filter atmosfer + motion blur (tak terlihat). */}
      <svg width={0} height={0} style={{position: 'absolute'}} aria-hidden>
        <defs>
          {resolved
            .filter((r) => r.atmosphere > 0.001)
            .map((r) => {
              const a = Math.min(1, r.atmosphere);
              const [sr, sg, sb] = hexToRgb(r.color);
              const k = 1 - a;
              return (
                <filter
                  key={r.i}
                  id={`atmo-${uid}-${r.i}`}
                  x="-20%"
                  y="-20%"
                  width="140%"
                  height="140%"
                  colorInterpolationFilters="sRGB"
                >
                  <feColorMatrix
                    type="matrix"
                    values={`${k} 0 0 0 ${a * sr}  0 ${k} 0 0 ${a * sg}  0 0 ${k} 0 ${a * sb}  0 0 0 1 0`}
                  />
                </filter>
              );
            })}
          {motionStd ? (
            <filter
              id={`motion-${uid}`}
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur stdDeviation={`${motionStd.x.toFixed(2)} ${motionStd.y.toFixed(2)}`} />
            </filter>
          ) : null}
        </defs>
      </svg>

      <AbsoluteFill
        style={motionStd ? {filter: `url(#motion-${uid})`} : undefined}
      >
        {resolved.map((r) => {
          const dx = -camera.x * r.depth;
          const dy = -camera.y * r.depth;
          const scale = 1 + (camera.scale - 1) * r.depth;
          const rotate = camera.rotate * r.depth;
          const filters: string[] = [];
          if (r.atmosphere > 0.001) filters.push(`url(#atmo-${uid}-${r.i})`);
          if (r.blur > 0.15) filters.push(`blur(${r.blur.toFixed(2)}px)`);
          return (
            <AbsoluteFill
              key={r.i}
              style={{
                transform: `translate(${dx.toFixed(2)}px, ${dy.toFixed(2)}px) scale(${scale.toFixed(4)}) rotate(${rotate.toFixed(3)}deg)`,
                transformOrigin: '50% 50%',
                filter: filters.length ? filters.join(' ') : undefined,
                willChange: 'transform',
              }}
            >
              {r.layer.children}
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>

      {fx ? <AbsoluteFill style={{pointerEvents: 'none'}}>{fx}</AbsoluteFill> : null}
    </AbsoluteFill>
  );
};
