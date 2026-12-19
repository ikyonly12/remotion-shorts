/**
 * Renderer kedalaman ronde 4 (Bagian E2/E3): daftar objek ber-z digambar
 * ulang urutannya SETIAP FRAME dari z nyata (terjauh → terdekat), bukan
 * per jenis layer. Bayangan kontak + bayangan jatuh otomatis dari
 * ground(x,z) dan key light shot. Mode 'id' menggambar peta ID datar
 * untuk gate z-buffer.
 */
import React, {useId} from 'react';
import {
  CANVAS,
  castShadow,
  contactShadow,
  depthBlurPx,
  floatOffsetPx,
  FloatSpec,
  place,
  Placement,
  ripples,
  SceneObject,
  ShotCamera,
  sortByDepth,
  waterlineY,
} from '../ground';

export interface RenderCtx {
  frame: number;
  fps: number;
  mode: 'color' | 'id';
  /** Warna ID objek ini (mode 'id': gambar siluet solid warna ini). */
  idColor: string;
  shot: ShotCamera;
}

export interface DepthObject extends SceneObject {
  idColor?: string;
  /** Blur px eksplisit, atau 'auto' dari kedalaman vs fokus shot. */
  blurPx?: number | 'auto';
  /** Bayangan kontak+jatuh otomatis (default true kecuali backdrop/
   *  ground/water/foreground). */
  shadow?: boolean;
  render: (p: Placement, ctx: RenderCtx) => React.ReactNode;
}

const NO_SHADOW = new Set(['backdrop', 'ground', 'water', 'foreground']);

export const DepthStage: React.FC<{
  shot: ShotCamera;
  objects: DepthObject[];
  frame: number;
  fps?: number;
  mode?: 'color' | 'id';
}> = ({shot, objects, frame, fps = CANVAS.fps, mode = 'color'}) => {
  const ordered = sortByDepth(objects);
  return (
    <svg
      width={CANVAS.width}
      height={CANVAS.height}
      viewBox={`0 0 ${CANVAS.width} ${CANVAS.height}`}
      style={{position: 'absolute', inset: 0}}
    >
      {ordered.map((o) => {
        const p = place(shot, o);
        const idColor = o.idColor ?? '#ff00ff';
        const blur =
          mode === 'color'
            ? o.blurPx === 'auto'
              ? depthBlurPx(shot, o.z)
              : (o.blurPx ?? 0)
            : 0;
        const withShadow =
          mode === 'color' && o.shadow !== false && !NO_SHADOW.has(o.kind);
        const contact = withShadow
          ? contactShadow(shot, {x: o.x, z: o.z, widthM: o.widthM * 0.85})
          : null;
        const cast = withShadow
          ? castShadow(shot, {
              x: o.x,
              z: o.z,
              heightM: o.heightM,
              widthM: o.widthM * 0.7,
            })
          : null;
        return (
          <g
            key={o.id}
            data-object-id={o.id}
            data-z={o.z}
            style={blur > 0.3 ? {filter: `blur(${blur.toFixed(1)}px)`} : undefined}
          >
            {cast && (
              <polygon
                points={cast.points.map(([x, y]) => `${x},${y}`).join(' ')}
                fill="#14231c"
                opacity={cast.opacity}
              />
            )}
            {contact && (
              <ellipse
                cx={contact.cxPx}
                cy={contact.cyPx}
                rx={contact.rxPx}
                ry={contact.ryPx}
                fill="#0e1a14"
                opacity={contact.opacity}
              />
            )}
            {o.render(p, {frame, fps, mode, idColor, shot})}
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Pembungkus objek air (Bagian E3): bagian di bawah garis air dipotong,
 * diganti pantulan gelap terdistorsi; riak konsentris di garis air;
 * gerak apung naik–turun sesuai FloatSpec (1–3% tinggi, periode 2–4 dtk).
 * `children` menerima placement + offset apung px dan menggambar objek
 * utuh (termasuk bagian bawah air) — pemotongan dilakukan di sini.
 * Mode 'id': hanya siluet di atas garis air (probe di bawahnya = air).
 */
export const FloatingObject: React.FC<{
  shot: ShotCamera;
  x: number;
  z: number;
  widthM: number;
  heightM: number;
  frame: number;
  fps?: number;
  float: FloatSpec;
  waterLevelM?: number;
  mode?: 'color' | 'id';
  idColor?: string;
  children: (p: Placement, dyPx: number, ctx: RenderCtx) => React.ReactNode;
}> = ({
  shot,
  x,
  z,
  widthM,
  heightM,
  frame,
  fps = CANVAS.fps,
  float,
  waterLevelM = 0,
  mode = 'color',
  idColor = '#ffb703',
  children,
}) => {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, '');
  const p = place(shot, {x, z, heightM, widthM});
  const wlY = waterlineY(shot, x, z, waterLevelM);
  const dy = floatOffsetPx(frame, fps, p.heightPx, float);
  const ctx: RenderCtx = {frame, fps, mode, idColor, shot};
  const clipAbove = `clipAbove${rawId}`;
  const clipBelow = `clipBelow${rawId}`;
  const wobble = Math.sin(frame / fps * 2.1) * 3;
  return (
    <g>
      <defs>
        <clipPath id={clipAbove}>
          <rect x={0} y={0} width={CANVAS.width} height={wlY + 1} />
        </clipPath>
        <clipPath id={clipBelow}>
          <rect x={0} y={wlY} width={CANVAS.width} height={CANVAS.height - wlY} />
        </clipPath>
      </defs>
      {mode === 'color' && (
        <>
          {/* Pantulan: cermin terdistorsi + digelapkan di bawah garis air */}
          <g clipPath={`url(#${clipBelow})`} opacity={0.46}>
            <g
              transform={`translate(${wobble} ${wlY * 2 + dy * 0.6}) scale(1 -0.32)`}
              style={{filter: 'blur(1.2px) brightness(0.8) saturate(0.8)'}}
            >
              {children(p, dy, ctx)}
            </g>
            <rect
              x={p.xPx - p.widthPx / 2}
              y={wlY}
              width={p.widthPx}
              height={p.heightPx * 0.4}
              fill="#173f3a"
              opacity={0.35}
            />
          </g>
          {/* Riak di garis air */}
          {ripples(frame, fps, {maxRadiusPx: p.widthPx * 0.62}).map((r, i) => (
            <ellipse
              key={i}
              cx={p.xPx}
              cy={wlY + 4}
              rx={r.rxPx}
              ry={r.ryPx}
              fill="none"
              stroke="#dff3ec"
              strokeWidth={2.2}
              opacity={r.opacity}
            />
          ))}
          <ellipse
            cx={p.xPx}
            cy={wlY + 2}
            rx={p.widthPx * 0.52}
            ry={Math.max(4, p.widthPx * 0.045)}
            fill="none"
            stroke="#f4fbf7"
            strokeWidth={2.6}
            opacity={0.75}
          />
        </>
      )}
      {/* Badan di atas garis air (terpotong persis di garis air) */}
      <g clipPath={`url(#${clipAbove})`}>{children(p, dy, ctx)}</g>
    </g>
  );
};
