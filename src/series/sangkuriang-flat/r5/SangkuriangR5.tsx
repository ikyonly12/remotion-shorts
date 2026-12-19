/**
 * RONDE 5 — komposisi utama Sangkuriang portrait 1080x1920 @30fps,
 * 1800 frame, 21 shot (shots.ts). Transisi visual dirakit di sini:
 * - dissolve lompat waktu 16-24f: shot sebelumnya dirender memanjang
 *   (aksi berlanjut melewati batas) di atas shot baru, opacity turun;
 * - light-flash 7B: frame merah 3f lalu memudar (kain -> langit);
 * - cut-on-action/match/hard cut: potong keras, gerak berlanjut dari
 *   staging pose akhir/awal + kamera yang sudah bergerak di tepi shot;
 * - J/L-cut adalah data audio (transitions.ts jlCutFrames) — mix
 *   sementara belum menggeser bunyi; desain retiming audio menyusul.
 *
 * AUDIO SEMENTARA: public/audio/mix-r4.wav (mix ronde 4). Audio final
 * menunggu desain retiming Indonesia (jeda, ambience, foley) — jangan
 * anggap mix ini final. Render penuh hanya sesudah user menyetujui
 * bukti uji (stills + pasangan shot).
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

export const R5_FRAMES = 1800;
export const R5_FPS = 30;
export const R5_AUDIO_TEMPORARY = 'audio/mix-r4.wav (mix ronde 4, SEMENTARA)';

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

export const SangkuriangR5: React.FC = () => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotTimeline shots={SHOTS} frame={frame} />
      {/* SEMENTARA: mix ronde 4; audio final menunggu retiming */}
      <Audio src={staticFile('audio/mix-r4.wav')} />
    </AbsoluteFill>
  );
};
