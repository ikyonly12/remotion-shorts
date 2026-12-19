import React from 'react';
import {
  AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import {BEATS} from '../timing';
import {BeatDayangR4, BeatHookR4, BeatMerantauR4} from './scenes-a';
import {BeatPembangunanR4, BeatPertemuanR4, BeatSyaratR4} from './scenes-b';
import {SHOT_DURATIONS_C, Shot7A, Shot7B, Shot7C, Shot8A, Shot8B, Shot9A} from './scenes-c';

/**
 * Komposisi terpadu RONDE 4 Sangkuriang — portrait 1080×1920 @30fps,
 * 1800 frame / 60,0 dtk, 21 shot (1A–9A), timing narasi tidak berubah
 * (src/timing.ts). Audio: mix-r4.wav (narasi lama + bed/foley/ducking
 * ronde 4, gate H6 PASS — shared/audio/audio-r4-notes.md).
 *
 * Subtitle di luar PostStack di semua scene: scene A subtitle di wrapper
 * beat, scene B/C subtitle internal shot sesudah PostStack shot-nya.
 *
 * Transisi tercatat shotlist (shared/produksi/r4-shotlist.md):
 *  1A→1B cut on action · 1B→2A match dissolve bulan→titik peta (internal
 *  awal 2A) · 2A→2B match cut · 2B→3A cut on action · 3A→3B cut tengah
 *  langkah · 3B→3C hard cut pagi→senja · 3C→4A dissolve lompatan waktu ·
 *  4A→4B cut on action · 4B→4C push-in + L-cut hening · 4C→5A hard cut
 *  reaction · 5A→5B match cut gestur · 5B→5C match bentuk sungai ·
 *  5C→6A hard cut + J-cut ketukan · 6A→6B cut on action papan ·
 *  6B→7A hard cut + J-cut whoosh · 7A→7B light flash fajar buatan ·
 *  7B→7C cut on sound kokok · 7C→8A hard cut dari diam (tarik napas) ·
 *  8A→8B match cut perahu→gunung di benturan · 8B→9A dissolve lambat.
 * Perakitan di sini: Sequence per beat = hard cut di batas beat; transisi
 * internal shot (match/light-flash/cut-on-action) sudah hidup di dalam
 * shot masing-masing. Dua dissolve antar-beat (3C→4A, 8B→9A) BELUM
 * dirakit sebagai overlap — keputusan perakitan render penuh sesudah
 * still disetujui user (overlap menggeser frame shot; timing narasi
 * tidak boleh berubah). Nol camera shake (pengecualian tercatat: hentakan
 * kontak 8A maks 3px × 2f).
 *
 * Render penuh DITAHAN sampai still ronde 4 disetujui user (Bagian J.9).
 */

export const R4_CANVAS = {width: 1080, height: 1920, fps: 30} as const;

/** Assertion format mutlak ronde 4: gagal = stop. */
export function assertR4Canvas(width: number, height: number): void {
  if (width >= height || width !== R4_CANVAS.width || height !== R4_CANVAS.height) {
    throw new Error(
      `[R4 FORMAT] Kanvas ${width}×${height} bukan portrait mutlak ` +
        `${R4_CANVAS.width}×${R4_CANVAS.height} (9:16). Render dihentikan.`,
    );
  }
}

/* Beat scene C (7A–9A) — wrapper di sini karena scenes-c mengekspor shot. */
const BeatKainMerahR4: React.FC = () => {
  const frame = useCurrentFrame();
  const cutB = SHOT_DURATIONS_C['7A'];
  const cutC = cutB + SHOT_DURATIONS_C['7B'];
  if (frame < cutB) return <Shot7A frame={frame} />;
  if (frame < cutC) return <Shot7B frame={frame - cutB} />;
  return <Shot7C frame={frame - cutC} />;
};

const BeatTendanganR4: React.FC = () => {
  const frame = useCurrentFrame();
  const cut = SHOT_DURATIONS_C['8A'];
  if (frame < cut) return <Shot8A frame={frame} />;
  return <Shot8B frame={frame - cut} />;
};

const BeatCtaR4: React.FC = () => {
  const frame = useCurrentFrame();
  return <Shot9A frame={frame} />;
};

const BEAT_COMPONENTS: Record<string, React.FC> = {
  hook: BeatHookR4,
  dayang: BeatDayangR4,
  merantau: BeatMerantauR4,
  pertemuan: BeatPertemuanR4,
  syarat: BeatSyaratR4,
  pembangunan: BeatPembangunanR4,
  'kain-merah': BeatKainMerahR4,
  tendangan: BeatTendanganR4,
  cta: BeatCtaR4,
};

export const SangkuriangR4: React.FC = () => {
  const {width, height} = useVideoConfig();
  assertR4Canvas(width, height);
  return (
    <AbsoluteFill style={{background: '#0B1016'}}>
      {BEATS.map((beat) => {
        const Scene = BEAT_COMPONENTS[beat.id];
        return (
          <Sequence
            key={beat.id}
            from={beat.start}
            durationInFrames={beat.duration}
            name={beat.id}
          >
            <Scene />
          </Sequence>
        );
      })}
      <Audio src={staticFile('audio/mix-r4.wav')} />
    </AbsoluteFill>
  );
};
