/**
 * RONDE 6 — komposisi utama Sangkuriang portrait 1080x1920 @30fps,
 * 1788 frame, 21 shot (shots.ts, timing r6-shotlist.md).
 * Transisi: dissolve lompat waktu 18-24f hanya lanskap/peta/figur jauh
 * (nol hantu wajah); light-flash 7B frame merah 3f (boeh rarang ->
 * langit, satu-satunya lompat kecerahan >40); whip 7B->7C dan
 * dolly-zoom 8A di camera.ts; J/L-cut data audio transitions.ts.
 * Audio: public/audio/mix-r6.wav (worker audio).
 */
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {SHOTS, type Shot} from './shots';
import {ShotStage} from './scenes';
import {assertPortrait, clamp01} from './Stage';
import {useLoadFonts} from '../fonts';

export const R6_FRAMES = 1788;
export const R6_FPS = 30;
export const R6_AUDIO = 'audio/mix-r6.wav';

/**
 * Timeline shot berurutan dengan transisi masuk tiap shot.
 * Dipakai komposisi utama dan pasangan bukti (proof-comps).
 */
export const ShotTimeline: React.FC<{
  shots: readonly Shot[];
  frame: number;
  showSubtitle?: boolean;
}> = ({shots, frame, showSubtitle = true}) => {
  let acc = 0;
  let index = shots.length - 1;
  let local = shots[shots.length - 1].duration - 1;
  for (let i = 0; i < shots.length; i++) {
    if (frame < acc + shots[i].duration) {
      index = i;
      local = frame - acc;
      break;
    }
    acc += shots[i].duration;
  }
  const shot = shots[index];
  const transition = shot.transitionIn;
  const dissolve =
    transition.kind === 'dissolve-waktu' && index > 0
      ? (transition.dissolveFrames ?? 18)
      : 0;
  const prev = index > 0 ? shots[index - 1] : null;
  const flash =
    transition.kind === 'light-flash' && local < 10
      ? local < 3
        ? 0.92
        : 0.92 * (1 - (local - 3) / 7)
      : 0;
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotStage shot={shot} frame={local} showSubtitle={showSubtitle} />
      {dissolve > 0 && prev && local < dissolve && (
        <ShotStage
          shot={prev}
          frame={prev.duration + local}
          opacity={1 - clamp01(local / dissolve)}
          showSubtitle={false}
        />
      )}
      {flash > 0 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#C0392B',
            opacity: flash,
            pointerEvents: 'none',
            zIndex: 60,
          }}
        />
      )}
      {transition.kind === 'light-flash' && local < 2 && (
        <AbsoluteFill
          style={{
            backgroundColor: '#F7E3C8',
            opacity: 0.35 * (1 - local / 2),
            pointerEvents: 'none',
            zIndex: 61,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const SangkuriangR6: React.FC = () => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotTimeline shots={SHOTS} frame={frame} />
      <Audio src={staticFile('audio/mix-r6.wav')} />
    </AbsoluteFill>
  );
};
