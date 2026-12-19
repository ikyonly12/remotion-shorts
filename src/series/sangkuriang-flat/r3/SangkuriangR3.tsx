import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {assertPortrait} from './format';
import {BeatDayangR3, BeatHookR3, BeatMerantauR3} from './scenes-a';
import {BeatPembangunanR3, BeatPertemuanR3, BeatSyaratR3} from './scenes-b';
import {BeatCtaR3, BeatKainMerahR3, BeatTendanganR3} from './scenes-c';
import {BEATS} from '../timing';

/**
 * Komposisi ronde 3 Sangkuriang — 1080x1920 portrait 9:16 @30fps, 1800 frame.
 * 9 beat / 21 shot vertikal, subtitle di dalam beat, audio mix-r3.wav
 * (narasi ronde 1 utuh, bed Sunda, ducking, -14 LUFS).
 * Transisi antar-beat tercatat di shotlist r3 (dissolve bertahun-tahun
 * 3C->4A, whip+light change 5C->6A, cut panik 6B->7A, match cut
 * perahu->gunung 8A->8B di dalam beat) — dirakit penuh saat render
 * disetujui user. JANGAN render penuh sebelum persetujuan still ronde 3.
 */

const BEAT_COMPONENTS: Record<string, React.FC> = {
  hook: BeatHookR3,
  dayang: BeatDayangR3,
  merantau: BeatMerantauR3,
  pertemuan: BeatPertemuanR3,
  syarat: BeatSyaratR3,
  pembangunan: BeatPembangunanR3,
  'kain-merah': BeatKainMerahR3,
  tendangan: BeatTendanganR3,
  cta: BeatCtaR3,
};

export const SangkuriangR3: React.FC = () => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  return (
    <AbsoluteFill style={{background: '#101820'}}>
      {BEATS.map((beat) => {
        const Scene = BEAT_COMPONENTS[beat.id];
        return (
          <Sequence key={beat.id} from={beat.start} durationInFrames={beat.duration} name={beat.id}>
            <Scene />
          </Sequence>
        );
      })}
      <Audio src={staticFile('audio/mix-r3.wav')} />
    </AbsoluteFill>
  );
};
