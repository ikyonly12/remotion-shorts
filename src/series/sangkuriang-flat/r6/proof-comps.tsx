/**
 * RONDE 6 — komposisi bukti scene/kamera/impact:
 * - SangkuriangR6Stills: 21 frame, satu frame kunci tiap shot;
 * - SangkuriangR6PhaseStills: 3 still fase indah (4B lamaran) /
 *   mencekam (6A jin malam) / fajar palsu (7B langit tanpa cakram);
 * - SangkuriangR6ProofPair1/2/3: pasangan ber-cut asli (dissolve
 *   waktu, light-flash kain, kokok->tendangan) + audio mix-r6 dari
 *   frame shot A;
 * - SangkuriangR6KickStrip: strip tendangan anticipation->kontak->
 *   hitstop->recoil->perahu terbalik.
 * Registrasi Root.tsx di akhir file ini diekspor durasinya.
 */
import React from 'react';
import {
  AbsoluteFill,
  Audio,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {PROOF_PAIRS, SHOTS, shotById} from './shots';
import {ShotStage} from './scenes';
import {ShotTimeline} from './SangkuriangR6';
import {assertPortrait} from './Stage';
import {useLoadFonts} from '../fonts';

/* Pasangan shot ber-cut */
const pairShots = (index: number) => {
  const [a, b] = PROOF_PAIRS[index].pair;
  return [shotById(a), shotById(b)] as const;
};

export const R6_PROOF_PAIR_DURATIONS: readonly number[] = PROOF_PAIRS.map(
  (_, i) => {
    const [a, b] = pairShots(i);
    return a.duration + b.duration;
  },
);

const ProofPair: React.FC<{index: number}> = ({index}) => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  const shots = pairShots(index);
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotTimeline shots={shots} frame={frame} />
      <Audio src={staticFile('audio/mix-r6.wav')} startFrom={shots[0].start} />
    </AbsoluteFill>
  );
};

export const R6ProofPair1: React.FC = () => <ProofPair index={0} />;
export const R6ProofPair2: React.FC = () => <ProofPair index={1} />;
export const R6ProofPair3: React.FC = () => <ProofPair index={2} />;

/* Stills 21 shot: frame kunci per shot (bukan selalu tengah) */
const KEY_FRAME: Record<string, number> = {
  '1A': 52, '1B': 58, '2A': 42, '2B': 72, '3A': 70, '3B': 30, '3C': 56,
  '4A': 100, '4B': 40, '4C': 78, '5A': 48, '5B': 70, '5C': 58, '6A': 52,
  '6B': 88, '7A': 56, '7B': 20, '7C': 12, '8A': 69, '8B': 44, '9A': 110,
};

export const R6_STILLS_FRAMES = SHOTS.length;

export const R6Stills: React.FC = () => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  const shot = SHOTS[Math.max(0, Math.min(SHOTS.length - 1, frame))];
  const key = Math.min(shot.duration - 1, KEY_FRAME[shot.id] ?? Math.floor(shot.duration / 2));
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotStage shot={shot} frame={key} label={`${shot.id} · ${shot.phase} · frame ${shot.start + key}`} />
    </AbsoluteFill>
  );
};

/* Tiga still fase look */
const PHASE_STILLS = [
  {shotId: '4B', frame: 40, label: 'INDAH · lamaran 4B'},
  {shotId: '6A', frame: 52, label: 'MENCEKAM · jin malam 6A'},
  {shotId: '7B', frame: 20, label: 'FAJAR PALSU · langit tanpa cakram 7B'},
] as const;

export const R6_PHASE_STILLS_FRAMES = PHASE_STILLS.length;

export const R6PhaseStills: React.FC = () => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  const spec = PHASE_STILLS[Math.max(0, Math.min(PHASE_STILLS.length - 1, frame))];
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotStage shot={shotById(spec.shotId)} frame={spec.frame} label={spec.label} />
    </AbsoluteFill>
  );
};

/* Strip tendangan 8A */
const KICK_STRIP = [54, 62, 66, 68, 69, 70, 72, 73, 80, 87] as const;
export const R6_KICK_STRIP_FRAMES = KICK_STRIP.length;

export const R6KickStrip: React.FC = () => {
  const {width, height} = useVideoConfig();
  assertPortrait(width, height);
  useLoadFonts();
  const frame = useCurrentFrame();
  const local = KICK_STRIP[Math.max(0, Math.min(KICK_STRIP.length - 1, frame))];
  return (
    <AbsoluteFill style={{backgroundColor: '#0B1016'}}>
      <ShotStage shot={shotById('8A')} frame={local} label={`8A tendangan · f+${local}`} />
    </AbsoluteFill>
  );
};
