import React from 'react';
import {interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {assertPortrait, R3_CANVAS, SAFE} from './format';

/**
 * SUBTITLE VERTIKAL RONDE 3 — §1 PROMPT-RONDE3.
 *
 * - Zona y 1180–1450px (di atas zona bawah UI 1540–1920), lebar maks
 *   900px, maks 2 baris.
 * - Dipusatkan di area aman horizontal 0–960px (bukan 0–1080) supaya
 *   panel tidak masuk kolom tombol UI kanan 960–1080.
 * - Panel semi-transparan gelap + shadow teks tebal berlapis:
 *   terbaca di latar terang/gelap/ramai apa pun (gate §8).
 * - Frasa + timing SAMA dengan ronde 2: ambil dari timing.ts
 *   (`cuesFor(beat)`), frame cue relatif ke Sequence tempat komponen
 *   dipasang. Fade 0,25dtk (8 frame @30fps) masuk/keluar.
 *
 * Pola frame: default useCurrentFrame; prop `frame` eksplisit boleh
 * menimpa (untuk still uji / komposisi bersarang).
 */

export type R3SubtitleCue = {
  text: string;
  startFrame: number;
  endFrame: number;
};

const FADE_FRAMES = 8; // 0,27 dtk @30fps (rentang §: 0,2–0,3 dtk)

export const SubtitleR3: React.FC<{
  cues: R3SubtitleCue[];
  frame?: number;
  fontSize?: number;
}> = ({cues, frame: frameProp, fontSize = 54}) => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  const hookFrame = useCurrentFrame();
  const frame = frameProp ?? hookFrame;

  const cue = cues.find(
    (c) => frame >= c.startFrame - FADE_FRAMES && frame <= c.endFrame + FADE_FRAMES,
  );
  if (!cue) return null;

  const opacity = interpolate(
    frame,
    [
      cue.startFrame - FADE_FRAMES,
      cue.startFrame + FADE_FRAMES,
      cue.endFrame - FADE_FRAMES,
      cue.endFrame + FADE_FRAMES,
    ],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );
  if (opacity <= 0.01) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        // Pusatkan di area aman 0–960: sisi kanan berhenti di SAFE.right.
        width: SAFE.right,
        top: SAFE.subtitleTop,
        height: SAFE.subtitleBottom - SAFE.subtitleTop,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'none',
        zIndex: 90,
      }}
    >
      <div
        style={{
          opacity,
          maxWidth: SAFE.subtitleMaxWidth,
          textAlign: 'center',
          fontFamily: "'EB Garamond', Georgia, serif",
          fontWeight: 700,
          fontSize,
          lineHeight: 1.22,
          letterSpacing: '0.005em',
          color: '#FFF6E3',
          background: 'rgba(16,12,24,0.62)',
          borderRadius: 20,
          padding: '14px 34px 18px',
          boxShadow: '0 6px 28px rgba(8,6,16,0.55)',
          textShadow:
            '0 2px 0 rgba(8,6,16,0.95), 0 3px 12px rgba(8,6,16,0.9), ' +
            '0 1px 4px rgba(8,6,16,0.95), 2px 0 5px rgba(8,6,16,0.75), -2px 0 5px rgba(8,6,16,0.75)',
          // Maks 2 baris: frasa timing.ts memang 3–8 kata, ini pengaman.
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
        }}
      >
        {cue.text}
      </div>
    </div>
  );
};

/** Konstanta zona subtitle untuk worker scene (sumber: SAFE). */
export const SUBTITLE_ZONE = {
  top: SAFE.subtitleTop,
  bottom: SAFE.subtitleBottom,
  maxWidth: SAFE.subtitleMaxWidth,
  canvasWidth: R3_CANVAS.width,
} as const;
