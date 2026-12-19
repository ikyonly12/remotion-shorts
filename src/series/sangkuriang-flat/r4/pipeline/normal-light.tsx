/**
 * normal-light.tsx — Pencahayaan 2D sungguhan ronde 4 (Bagian I).
 *
 * Teknik: alpha bentuk di-blur = height field mirip SDF (kubah halus di
 * dalam siluet). Gradien height field itu adalah normal map-nya.
 * feDiffuseLighting/feSpecularLighting menghitung cahaya per piksel dari
 * normal tersebut — obor di kiri benar-benar menerangi sisi kiri tokoh,
 * bulan di kanan atas memberi rim dingin, dst. Bukan gradien tempelan.
 *
 * Pass terpisah (urutan komposit yang dianjurkan):
 *   albedo (Painterly) -> ShadowPass (multiply, di tanah, DIGAMBAR DULU)
 *   -> NormalLit (albedo x lightmap + specular) -> RimPass (screen)
 * ShadowPass digambar sebelum albedo subjek; NormalLit membungkus albedo.
 *
 * Biaya: filter per subjek dengan region terbatas — jauh lebih murah
 * daripada filter sekujur frame. Selalu isi `region` sekecil mungkin.
 */
import React from 'react';
import {clamp01, hexToRgb, shade, withAlpha} from '../../r3/light';
import {useSvgId} from './texture';

export type LightSource =
  | {
      kind: 'point';
      x: number;
      y: number;
      /** tinggi sumber di atas bidang gambar (px); kecil = cahaya miring dramatis */
      z?: number;
      color: string;
      intensity?: number; // 0..1.6
    }
  | {
      kind: 'distant';
      /** arah datang cahaya: 0 = dari kanan, 90 = dari atas, 180 = dari kiri */
      azimuthDeg: number;
      elevationDeg?: number; // 15 = rendah/miring, 70 = hampir dari atas
      color: string;
      intensity?: number;
    };

export type Region = {x: number; y: number; w: number; h: number};

/**
 * Albedo diterangi normal-map SDF.
 * ambient: lantai cahaya 0..1 (malam 0.22–0.34, pagi 0.55–0.7) — inilah
 * yang menjaga sisi gelap tidak hitam pekat TANPA kabut/bloom penutup.
 * ambientColor: tint lantai cahaya (biru malam, hijau hutan...).
 * bumpBlur: radius blur alpha = kelembutan kubah normal (18–42 subjek).
 * surfaceScale: kekuatan normal (1.2 halus – 2.6 pahatan kuat).
 * specular: kilau tepi menghadap sumber (kulit/kain basah/kayu).
 */
export const NormalLit: React.FC<{
  children: React.ReactNode;
  lights: LightSource[];
  region: Region;
  ambient?: number;
  ambientColor?: string;
  bumpBlur?: number;
  surfaceScale?: number;
  specular?: number;
  specularExponent?: number;
}> = ({
  children,
  lights,
  region,
  ambient = 0.32,
  ambientColor = '#8FA3CC',
  bumpBlur = 26,
  surfaceScale = 1.9,
  specular = 0.35,
  specularExponent = 14,
}) => {
  const fid = useSvgId('nlit');
  const [ar, ag, ab] = hexToRgb(ambientColor);
  const amb = clamp01(ambient);
  const ambFlood = `rgb(${Math.round(ar * amb)},${Math.round(ag * amb)},${Math.round(ab * amb)})`;
  return (
    <>
      <defs>
        <filter
          id={fid}
          filterUnits="userSpaceOnUse"
          x={region.x}
          y={region.y}
          width={region.w}
          height={region.h}
          colorInterpolationFilters="sRGB"
        >
          {/* height field SDF-ish dari alpha */}
          <feGaussianBlur in="SourceAlpha" stdDeviation={bumpBlur} result="bump" />
          {/* lantai ambient ter-clip siluet */}
          <feFlood floodColor={ambFlood} result="ambRaw" />
          <feComposite in="ambRaw" in2="SourceAlpha" operator="in" result="lightSum0" />
          {lights.map((l, i) => (
            <React.Fragment key={i}>
              <feDiffuseLighting
                in="bump"
                lightingColor={l.color}
                diffuseConstant={l.intensity ?? 1}
                surfaceScale={surfaceScale}
                result={`diff${i}`}
              >
                {l.kind === 'point' ? (
                  <fePointLight x={l.x} y={l.y} z={l.z ?? 180} />
                ) : (
                  <feDistantLight azimuth={l.azimuthDeg} elevation={l.elevationDeg ?? 42} />
                )}
              </feDiffuseLighting>
              <feComposite in={`diff${i}`} in2="SourceAlpha" operator="in" result={`diffC${i}`} />
              <feComposite
                in={`lightSum${i}`}
                in2={`diffC${i}`}
                operator="arithmetic"
                k1={0}
                k2={1}
                k3={1}
                k4={0}
                result={`lightSum${i + 1}`}
              />
            </React.Fragment>
          ))}
          {/* alpha lightmap = 1 agar perkalian albedo bersih;
              di luar siluet rgb=0 & alpha hasil akhir 0 (dari albedo) */}
          <feComponentTransfer in={`lightSum${lights.length}`} result="lightMap">
            <feFuncA type="linear" slope={0} intercept={1} />
          </feComponentTransfer>
          <feComposite
            in="lightMap"
            in2="SourceGraphic"
            operator="arithmetic"
            k1={1}
            k2={0}
            k3={0}
            k4={0}
            result="shaded"
          />
          {specular > 0 && lights.length > 0 ? (
            <>
              <feSpecularLighting
                in="bump"
                lightingColor={lights[0].color}
                specularConstant={specular}
                specularExponent={specularExponent}
                surfaceScale={surfaceScale}
                result="spec"
              >
                {lights[0].kind === 'point' ? (
                  <fePointLight x={lights[0].x} y={lights[0].y} z={lights[0].z ?? 180} />
                ) : (
                  <feDistantLight
                    azimuth={lights[0].azimuthDeg}
                    elevation={lights[0].elevationDeg ?? 42}
                  />
                )}
              </feSpecularLighting>
              <feComposite in="spec" in2="SourceAlpha" operator="in" result="specC" />
              <feComposite
                in="shaded"
                in2="specC"
                operator="arithmetic"
                k1={0}
                k2={1}
                k3={1}
                k4={0}
              />
            </>
          ) : (
            <feMerge>
              <feMergeNode in="shaded" />
            </feMerge>
          )}
        </filter>
      </defs>
      <g filter={`url(#${fid})`}>{children}</g>
    </>
  );
};

/**
 * Rim pass: tepi siluet (alpha - erosi alpha) diwarnai cahaya tepi,
 * dimasker gradien arah sumber (rim hanya di sisi menghadap cahaya).
 * children = salinan bentuk yang sama dengan albedo (warna diabaikan).
 * lightFromDeg: 0 = cahaya dari kanan, 90 = atas, 180 = kiri.
 */
export const RimPass: React.FC<{
  children: React.ReactNode;
  region: Region;
  color: string;
  width?: number;
  opacity?: number;
  lightFromDeg?: number;
}> = ({children, region, color, width = 3, opacity = 0.85, lightFromDeg = 0}) => {
  const fid = useSvgId('rim');
  const rad = (lightFromDeg * Math.PI) / 180;
  // gradien mask: terang di sisi sumber cahaya, gelap di sisi lawan
  const gx = Math.cos(rad);
  const gy = -Math.sin(rad);
  const x1 = 0.5 - gx * 0.5;
  const y1 = 0.5 - gy * 0.5;
  const x2 = 0.5 + gx * 0.5;
  const y2 = 0.5 + gy * 0.5;
  return (
    <>
      <defs>
        <linearGradient id={`${fid}g`} x1={x1} y1={y1} x2={x2} y2={y2}>
          <stop offset="0%" stopColor="#000000" />
          <stop offset="58%" stopColor="#3A3A3A" />
          <stop offset="100%" stopColor="#FFFFFF" />
        </linearGradient>
        <mask
          id={`${fid}m`}
          maskUnits="userSpaceOnUse"
          x={region.x}
          y={region.y}
          width={region.w}
          height={region.h}
        >
          <rect x={region.x} y={region.y} width={region.w} height={region.h} fill={`url(#${fid}g)`} />
        </mask>
        <filter
          id={fid}
          filterUnits="userSpaceOnUse"
          x={region.x}
          y={region.y}
          width={region.w}
          height={region.h}
          colorInterpolationFilters="sRGB"
        >
          <feMorphology in="SourceAlpha" operator="erode" radius={width} result="eroded" />
          <feComposite in="SourceAlpha" in2="eroded" operator="out" result="edge" />
          <feFlood floodColor={color} result="rimColor" />
          <feComposite in="rimColor" in2="edge" operator="in" />
        </filter>
      </defs>
      <g mask={`url(#${fid}m)`} opacity={clamp01(opacity)} style={{mixBlendMode: 'screen'}}>
        <g filter={`url(#${fid})`}>{children}</g>
      </g>
    </>
  );
};

/**
 * Shadow pass: siluet subjek diproyeksikan ke bidang tanah (shear +
 * flatten terhitung dari arah cahaya), blur sesuai jarak, multiply.
 * throwX: px geser horizontal per px tinggi subjek; tanda = menjauhi
 * sumber (obor di kiri -> bayangan ke kanan -> throwX positif).
 * flatten: seberapa pipih bayangan di tanah (0.1–0.2).
 * Gambar SEBELUM albedo subjek, di atas tanah.
 */
export const ShadowPass: React.FC<{
  children: React.ReactNode;
  groundY: number;
  throwX?: number;
  flatten?: number;
  blur?: number;
  opacity?: number;
  color?: string;
}> = ({children, groundY, throwX = 0.55, flatten = 0.14, blur = 9, opacity = 0.5, color = '#0B0714'}) => {
  const fid = useSvgId('shadow');
  const [r, g, b] = hexToRgb(color);
  // x' = x + throwX*(groundY - y) ; y' = groundY + flatten*(groundY - y)
  const matrix = `matrix(1 0 ${-throwX} ${-flatten} ${throwX * groundY} ${groundY * (1 + flatten)})`;
  return (
    <>
      <defs>
        <filter id={fid} x="-40%" y="-40%" width="180%" height="180%" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values={`0 0 0 0 ${r / 255}  0 0 0 0 ${g / 255}  0 0 0 0 ${b / 255}  0 0 0 1 0`}
            result="sil"
          />
          <feGaussianBlur in="sil" stdDeviation={blur} />
        </filter>
      </defs>
      <g
        transform={matrix}
        opacity={clamp01(opacity)}
        style={{mixBlendMode: 'multiply'}}
        filter={`url(#${fid})`}
      >
        {children}
      </g>
    </>
  );
};

/** AO kontak: genangan gelap tepat di titik tumpu (grounding). */
export const ContactAO: React.FC<{
  x: number;
  y: number;
  rx: number;
  ry?: number;
  opacity?: number;
  color?: string;
}> = ({x, y, rx, ry, opacity = 0.62, color = '#090612'}) => {
  const gid = useSvgId('ao');
  return (
    <>
      <defs>
        <radialGradient id={gid}>
          <stop offset="0%" stopColor={color} stopOpacity={opacity} />
          <stop offset="62%" stopColor={color} stopOpacity={opacity * 0.55} />
          <stop offset="100%" stopColor={color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse
        cx={x}
        cy={y}
        rx={rx}
        ry={ry ?? rx * 0.24}
        fill={`url(#${gid})`}
        style={{mixBlendMode: 'multiply'}}
      />
    </>
  );
};

/** Warna albedo siap-cahaya: sedikit lebih terang dari target akhir,
 *  karena NormalLit mengalikan lightmap <= ~1. */
export const albedoOf = (color: string): string => shade(color, 0.14);

export {withAlpha};
