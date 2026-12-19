import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {fonts, palette} from '../style';

/**
 * Subtitle referensi (spec §6.1): serif BOLD putih/krem, SATU baris,
 * tengah-bawah, baseline 94,6% tinggi frame, font ±50–57 px @1080,
 * tanpa box, bayangan plum lembut. Frasa 3–8 kata, ganti sinkron ucapan,
 * selalu ada dari detik pertama sampai CTA.
 *
 *   <Subtitle cues={[
 *     {text: 'Bayangin kamu disuruh bikin', startFrame: 0, endFrame: 45},
 *     {text: 'perahu raksasa dan danau…', startFrame: 45, endFrame: 90},
 *   ]} />
 * Frame cue relatif ke Sequence tempat komponen dipasang.
 */
export type SubtitleCue = {
  text: string;
  startFrame: number;
  endFrame: number;
};

const FADE = 4; // pergantian frasa nyaris hard, seperti referensi

export const Subtitle: React.FC<{
  cues: SubtitleCue[];
  fontSize?: number;
}> = ({cues, fontSize = 54}) => {
  const frame = useCurrentFrame();
  const cue = cues.find((c) => frame >= c.startFrame - FADE && frame <= c.endFrame + FADE);
  if (!cue) return null;

  const opacity = interpolate(
    frame,
    [cue.startFrame - FADE, cue.startFrame + FADE, cue.endFrame - FADE, cue.endFrame + FADE],
    [0, 1, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
  );

  return (
    <AbsoluteFill
      style={{
        zIndex: 80,
        justifyContent: 'flex-end',
        alignItems: 'center',
        // Baseline ≈94,6% H (1022px @1080): padding bawah ≈ margin 5,4% − descent
        paddingBottom: 40,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          opacity,
          whiteSpace: 'nowrap',
          textAlign: 'center',
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize,
          lineHeight: 1.15,
          letterSpacing: '0.005em',
          color: palette.textCream,
          // Bayangan tebal berlapis + panel gelap tipis (gate subtitle
          // metodologi: terbaca di atas latar apa pun, zona aman bawah)
          textShadow:
            '0 2px 0 rgba(10,14,10,0.9), 0 3px 10px rgba(10,14,10,0.85), 0 1px 4px rgba(10,14,10,0.95), 2px 0 4px rgba(10,14,10,0.7), -2px 0 4px rgba(10,14,10,0.7)',
          background: 'rgba(12,18,14,0.38)',
          borderRadius: 18,
          padding: '6px 28px 10px',
        }}
      >
        {cue.text}
      </div>
    </AbsoluteFill>
  );
};
