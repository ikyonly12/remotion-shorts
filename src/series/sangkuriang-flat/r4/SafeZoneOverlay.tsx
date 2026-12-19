import React from 'react';
import {AbsoluteFill} from 'remotion';
import {
  PLATFORM_SAFE_ZONES,
  R4_CANVAS,
  SUBTITLE_ZONE,
  UI_AREAS,
  UNIVERSAL_SAFE_ZONE,
  checkSafeElement,
  type PlatformId,
  type SafeBox,
  type SafeElement,
} from './safezones';

/**
 * OVERLAY DEBUG SAFE ZONE RONDE 4 — Bagian C butir 2.
 *
 * Menggambar di atas frame uji: kotak universal (hijau tebal), kotak per
 * platform (putus-putus berwarna), zona subtitle (teal), dan area UI
 * platform (merah tembus: bar atas, rel tombol kanan, bar bawah).
 * Elemen penting yang diteruskan lewat prop `elements` digambar
 * bbox-nya: hijau = lulus aturan Bagian C, merah = keluar (dengan
 * alasan px di labelnya).
 *
 * Toggle: prop `show` (default true). Di render final overlay TIDAK
 * dipasang sama sekali — komponen ini hanya untuk still/frame uji.
 *
 * Contoh:
 *   <SafeZoneOverlay show={debug} elements={[
 *     {kind: 'subtitle', label: 'cue 3', bbox: subBox, lines: 2},
 *     {kind: 'face', label: 'Dayang Sumbi', bbox: faceBox},
 *   ]} />
 */

const PLATFORM_STYLE: Record<PlatformId, {color: string; name: string}> = {
  tiktok: {color: '#FF4D8D', name: 'TikTok 900×1492'},
  reels: {color: '#B388FF', name: 'Reels 996×1400'},
  shorts: {color: '#FFB74D', name: 'Shorts 984×1500'},
};

const LABEL_FONT = 'system-ui, -apple-system, sans-serif';

const ZoneRect: React.FC<{
  zone: SafeBox;
  color: string;
  strokeWidth: number;
  dash?: string;
  fill?: string;
}> = ({zone, color, strokeWidth, dash, fill = 'none'}) => (
  <rect
    x={zone.x}
    y={zone.y}
    width={zone.width}
    height={zone.height}
    fill={fill}
    stroke={color}
    strokeWidth={strokeWidth}
    strokeDasharray={dash}
  />
);

const Tag: React.FC<{
  x: number;
  y: number;
  text: string;
  color: string;
  anchor?: 'start' | 'middle' | 'end';
  size?: number;
}> = ({x, y, text, color, anchor = 'start', size = 27}) => (
  <text
    x={x}
    y={y}
    textAnchor={anchor}
    fontFamily={LABEL_FONT}
    fontWeight={700}
    fontSize={size}
    fill={color}
    stroke="rgba(8,6,16,0.92)"
    strokeWidth={5}
    paintOrder="stroke"
  >
    {text}
  </text>
);

export type SafeZoneOverlayProps = {
  /** Toggle overlay (default true). false → render null. */
  show?: boolean;
  /** Platform yang kotaknya digambar (default semua). */
  platforms?: readonly PlatformId[];
  /** Gambar kotak universal (default true). */
  showUniversal?: boolean;
  /** Gambar zona subtitle (default true). */
  showSubtitleZone?: boolean;
  /** Gambar area UI merah + skema tombol (default true). */
  showUiAreas?: boolean;
  /** Elemen penting untuk dicek + digambar bbox lulus/gagalnya. */
  elements?: readonly SafeElement[];
};

export const SafeZoneOverlay: React.FC<SafeZoneOverlayProps> = ({
  show = true,
  platforms = ['tiktok', 'reels', 'shorts'],
  showUniversal = true,
  showSubtitleZone = true,
  showUiAreas = true,
  elements = [],
}) => {
  if (!show) return null;
  const u = UNIVERSAL_SAFE_ZONE;
  const sub = SUBTITLE_ZONE;

  return (
    <AbsoluteFill style={{pointerEvents: 'none', zIndex: 999}}>
      <svg
        viewBox={`0 0 ${R4_CANVAS.width} ${R4_CANVAS.height}`}
        width="100%"
        height="100%"
        style={{display: 'block'}}
      >
        {showUiAreas ? (
          <g>
            {/* Area UI: di luar universal = informasi penting terlarang */}
            <rect
              x={UI_AREAS.topBar.x}
              y={UI_AREAS.topBar.y}
              width={UI_AREAS.topBar.width}
              height={UI_AREAS.topBar.height}
              fill="rgba(225,45,41,0.30)"
            />
            <rect
              x={UI_AREAS.bottomBar.x}
              y={UI_AREAS.bottomBar.y}
              width={UI_AREAS.bottomBar.width}
              height={UI_AREAS.bottomBar.height}
              fill="rgba(225,45,41,0.30)"
            />
            <rect x={0} y={u.y} width={u.x} height={u.height} fill="rgba(225,45,41,0.22)" />
            <rect
              x={u.right}
              y={u.y}
              width={R4_CANVAS.width - u.right}
              height={u.height}
              fill="rgba(225,45,41,0.22)"
            />
            {/* Skema rel tombol kanan (like / komentar / share) */}
            <rect
              x={UI_AREAS.rightRail.x}
              y={UI_AREAS.rightRail.y}
              width={UI_AREAS.rightRail.width}
              height={UI_AREAS.rightRail.height}
              fill="rgba(225,45,41,0.38)"
              stroke="#FF6B5E"
              strokeWidth={3}
              strokeDasharray="12 9"
            />
            {[880, 1060, 1240, 1420].map((cy) => (
              <g key={cy}>
                <circle
                  cx={UI_AREAS.rightRail.x + UI_AREAS.rightRail.width / 2}
                  cy={cy}
                  r={34}
                  fill="rgba(8,6,16,0.45)"
                  stroke="#FFF6E3"
                  strokeWidth={3}
                />
                <rect
                  x={UI_AREAS.rightRail.x + 18}
                  y={cy + 46}
                  width={UI_AREAS.rightRail.width - 36}
                  height={12}
                  rx={6}
                  fill="rgba(255,246,227,0.75)"
                />
              </g>
            ))}
            <Tag x={36} y={64} text={`UI atas 0–${u.y}`} color="#FFB3AB" size={30} />
            <Tag
              x={36}
              y={u.bottom + 58}
              text={`UI bawah ${u.bottom}–${R4_CANVAS.height} (caption/channel)`}
              color="#FFB3AB"
              size={30}
            />
            <Tag
              x={UI_AREAS.rightRail.x + UI_AREAS.rightRail.width / 2}
              y={UI_AREAS.rightRail.y - 22}
              text="UI"
              color="#FFB3AB"
              anchor="middle"
              size={30}
            />
          </g>
        ) : null}

        {/* Kotak per platform — label disebar ke tepi berbeda supaya
            tidak bertumpuk (tepi atas ketiganya berdekatan 108/120/210) */}
        {platforms.map((id) => {
          const zone = PLATFORM_SAFE_ZONES[id];
          const style = PLATFORM_STYLE[id];
          const labelPos =
            id === 'tiktok'
              ? {x: zone.x + 14, y: zone.y + 40, anchor: 'start' as const}
              : id === 'reels'
                ? {x: zone.right - 14, y: zone.y + 40, anchor: 'end' as const}
                : {x: zone.x + 14, y: zone.bottom - 18, anchor: 'start' as const};
          return (
            <g key={id}>
              <ZoneRect zone={zone} color={style.color} strokeWidth={3} dash="16 11" />
              <Tag
                x={labelPos.x}
                y={labelPos.y}
                anchor={labelPos.anchor}
                text={`${style.name} · x${zone.x}–${zone.right} y${zone.y}–${zone.bottom}`}
                color={style.color}
                size={25}
              />
            </g>
          );
        })}

        {/* Zona subtitle */}
        {showSubtitleZone ? (
          <g>
            <ZoneRect
              zone={sub}
              color="#2FD4C4"
              strokeWidth={4}
              dash="4 8"
              fill="rgba(47,212,196,0.08)"
            />
            <Tag
              x={sub.x + 14}
              y={sub.y - 18}
              text={`subtitle y${sub.y}–${sub.bottom} · maks ${sub.maxLines} baris`}
              color="#7FE8D4"
              size={27}
            />
          </g>
        ) : null}

        {/* Kotak universal — yang dipakai gate, digambar paling tebal */}
        {showUniversal ? (
          <g>
            <ZoneRect zone={u} color="#39E75F" strokeWidth={7} />
            <Tag
              x={u.right - 16}
              y={u.y + 46}
              anchor="end"
              text={`UNIVERSAL ${u.width}×${u.height}`}
              color="#39E75F"
              size={31}
            />
          </g>
        ) : null}

        {/* Bbox elemen penting: hijau lulus, merah keluar */}
        {elements.map((el, i) => {
          const problems = checkSafeElement(el);
          const ok = problems.length === 0;
          const color = ok ? '#39E75F' : '#FF3B30';
          const name = el.label ? `${el.kind}: ${el.label}` : el.kind;
          return (
            <g key={i}>
              <rect
                x={el.bbox.x}
                y={el.bbox.y}
                width={el.bbox.width}
                height={el.bbox.height}
                fill={ok ? 'rgba(57,231,95,0.10)' : 'rgba(255,59,48,0.22)'}
                stroke={color}
                strokeWidth={5}
              />
              {/* Label di separuh kanan di-anchor ke kanan supaya
                  tidak lari keluar frame */}
              <Tag
                x={el.bbox.x > R4_CANVAS.width / 2 ? Math.min(el.bbox.x + el.bbox.width, R4_CANVAS.width - 16) : el.bbox.x}
                y={Math.max(34, el.bbox.y - 14)}
                anchor={el.bbox.x > R4_CANVAS.width / 2 ? 'end' : 'start'}
                text={ok ? `✓ ${name}` : `✗ ${name}`}
                color={color}
                size={28}
              />
              {!ok
                ? problems.map((p, j) => (
                    <Tag
                      key={j}
                      x={el.bbox.x > R4_CANVAS.width / 2 ? Math.min(el.bbox.x + el.bbox.width, R4_CANVAS.width - 16) : el.bbox.x}
                      y={el.bbox.y + el.bbox.height + 38 + j * 34}
                      anchor={el.bbox.x > R4_CANVAS.width / 2 ? 'end' : 'start'}
                      text={p}
                      color="#FF8A80"
                      size={24}
                    />
                  ))
                : null}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};
