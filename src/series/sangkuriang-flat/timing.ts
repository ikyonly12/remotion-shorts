import type {SubtitleCue} from './components/Subtitle';

/**
 * Timing beat Sangkuriang — SATU file konstanta, di-retime ke suara asli
 * (shared/audio/timing.json, mix.wav 59,86 dtk). Beat mulai (detik):
 * 0,00 / 5,64 / 11,52 / 19,56 / 28,48 / 36,28 / 43,20 / 49,40 / 54,96.
 * Komposisi 1800 frame / 60,0 dtk @30fps; hard cut di awal beat berikut
 * (jeda antar-beat 0,2 dtk termasuk durasi scene). Frasa subtitle 3–8 kata
 * mengikuti timing kata asli (startSec/endSec absolut).
 */

export type BeatPhrase = {text: string; startSec: number; endSec: number};

export type Beat = {
  id: string;
  /** Awal beat dalam detik (suara). */
  startSec: number;
  /** Frame mulai (absolut komposisi). */
  start: number;
  /** Durasi frame sampai hard cut beat berikut. */
  duration: number;
  phrases: BeatPhrase[];
};

export const FPS = 30;
export const TOTAL_FRAMES = 1800;

export const BEATS: Beat[] = [
  {
    id: 'hook',
    startSec: 0.0,
    start: 0,
    duration: 169,
    phrases: [
      {text: 'Bayangin kamu disuruh bikin', startSec: 0.0, endSec: 1.44},
      {text: 'perahu raksasa, dan membendung', startSec: 1.5, endSec: 3.04},
      {text: 'sungai jadi danau…', startSec: 3.104, endSec: 4.32},
      {text: 'dalam satu malam.', startSec: 4.36, endSec: 5.44},
    ],
  },
  {
    id: 'dayang',
    startSec: 5.64,
    start: 169,
    duration: 177,
    phrases: [
      {text: 'Di tanah Sunda, hiduplah', startSec: 5.64, endSec: 6.84},
      {text: 'Dayang Sumbi, putri cantik', startSec: 6.88, endSec: 8.28},
      {text: 'yang awet muda, ditemani', startSec: 8.312, endSec: 9.72},
      {text: 'anjing setianya, Tumang.', startSec: 9.8, endSec: 11.32},
    ],
  },
  {
    id: 'merantau',
    startSec: 11.52,
    start: 346,
    duration: 241,
    phrases: [
      {text: 'Anaknya, Sangkuriang, tumbuh jadi', startSec: 11.52, endSec: 13.12},
      {text: 'pemuda tampan dan sakti,', startSec: 13.16, endSec: 14.56},
      {text: 'dengan bekas luka kecil di dahinya.', startSec: 14.606, endSec: 16.72},
      {text: 'Karena kesalahpahaman, ia', startSec: 16.78, endSec: 18.0},
      {text: 'pergi merantau jauh.', startSec: 18.04, endSec: 19.36},
    ],
  },
  {
    id: 'pertemuan',
    startSec: 19.56,
    start: 587,
    duration: 267,
    phrases: [
      {text: 'Bertahun-tahun kemudian ia pulang,', startSec: 19.56, endSec: 21.48},
      {text: 'bertemu Dayang Sumbi yang masih muda,', startSec: 21.528, endSec: 23.4},
      {text: 'lalu jatuh cinta dan melamarnya.', startSec: 23.44, endSec: 25.48},
      {text: 'Ia tak tahu, perempuan', startSec: 25.707, endSec: 26.84},
      {text: 'itu ibunya sendiri.', startSec: 26.94, endSec: 28.28},
    ],
  },
  {
    id: 'syarat',
    startSec: 28.48,
    start: 854,
    duration: 234,
    phrases: [
      {text: 'Dayang Sumbi mengenali bekas luka itu.', startSec: 28.48, endSec: 30.481},
      {text: 'Ia memberi syarat mustahil:', startSec: 30.6, endSec: 32.08},
      {text: 'bendung Sungai Citarum jadi danau,', startSec: 32.128, endSec: 33.84},
      {text: 'dan buat perahu raksasa, sebelum fajar.', startSec: 33.88, endSec: 36.08},
    ],
  },
  {
    id: 'pembangunan',
    startSec: 36.28,
    start: 1088,
    duration: 208,
    phrases: [
      {text: 'Malam itu, Sangkuriang dibantu makhluk-makhluk halus.', startSec: 36.28, endSec: 39.24},
      {text: 'Perahu hampir selesai,', startSec: 39.44, endSec: 41.4},
      {text: 'danau pun mulai terisi.', startSec: 41.44, endSec: 43.0},
    ],
  },
  {
    id: 'kain-merah',
    startSec: 43.2,
    start: 1296,
    duration: 186,
    phrases: [
      {text: 'Panik, Dayang Sumbi', startSec: 43.2, endSec: 44.24},
      {text: 'mengibaskan kain merah ke timur.', startSec: 44.272, endSec: 46.04},
      {text: 'Langit menyala seperti fajar,', startSec: 46.08, endSec: 47.68},
      {text: 'dan ayam pun berkokok.', startSec: 47.72, endSec: 49.2},
    ],
  },
  {
    id: 'tendangan',
    startSec: 49.4,
    start: 1482,
    duration: 167,
    phrases: [
      {text: 'Sangkuriang marah. Ia menendang perahu', startSec: 49.602, endSec: 51.32},
      {text: 'itu hingga terbalik…', startSec: 51.38, endSec: 52.52},
      {text: 'dan jadilah Gunung Tangkuban Parahu.', startSec: 52.54, endSec: 54.76},
    ],
  },
  {
    id: 'cta',
    startSec: 54.96,
    start: 1649,
    duration: 151,
    phrases: [
      {text: 'Menurut kamu, Sangkuriang gagal', startSec: 55.16, endSec: 56.64},
      {text: 'karena takdir, atau karena ibunya?', startSec: 56.686, endSec: 58.72},
      {text: 'Tulis di komentar!', startSec: 58.76, endSec: 59.76},
    ],
  },
];

export const beatById = (id: string): Beat => {
  const beat = BEATS.find((b) => b.id === id);
  if (!beat) throw new Error(`beat tidak dikenal: ${id}`);
  return beat;
};

/**
 * Cue subtitle relatif ke awal beat, sinkron timing kata: frasa muncul saat
 * kata pertamanya diucapkan, bertahan sampai frasa berikut / akhir beat.
 */
export const cuesFor = (beat: Beat): SubtitleCue[] =>
  beat.phrases.map((phrase, i) => {
    const startFrame =
      i === 0 ? 0 : Math.round((phrase.startSec - beat.startSec) * FPS);
    const next = beat.phrases[i + 1];
    const endFrame = next
      ? Math.round((next.startSec - beat.startSec) * FPS)
      : beat.duration - 2;
    return {text: phrase.text, startFrame, endFrame};
  });
