/**
 * Token style bersama — SATU sumber kebenaran warna/font untuk semua scene.
 * Nilai = hex sampling terukur dari shared/style-spec.md §1 (agen analisis).
 * Palet MUTED: 60%+ navy/plum/teal kusam + krem pucat; warna jenuh hanya
 * aksen kecil (pakaian/properti). Bayangan universal plum, BUKAN hitam.
 * Jangan hardcode hex di scene — impor dari sini.
 */

export const palette = {
  // Bayangan universal (plum/navy, bukan hitam)
  inkPlum: '#2B1B38',
  shadowNavy: '#1E233D',
  shadowPlum: '#442436',

  // Langit
  skyDayTop: '#4A748C',
  skyDayMid: '#7FA8AE',
  skyDayHorizon: '#FDE0B4',
  skyDuskTop: '#55647A',
  skyDuskMid: '#A85A63',
  skyDuskHorizon: '#F58C59',
  skyNightTop: '#302746',
  skyNightMid: '#443964',
  skyNightHorizon: '#816D90',
  sun: '#FEFFD6',
  sunDusk: '#FCF49D',
  moon: '#FDEFC1',
  cream: '#F5EEDD',
  motifCream: '#F2EBBF',

  // Landscape
  forestFar: '#9AA49D',
  forestNear: '#4C676E',
  forestNearDark: '#384D61',
  forestNight: '#2F2943',
  ridgeDusk: '#726375',
  ridgeDuskDark: '#5B4D62',
  waterDay: '#376678',
  waterDeep: '#16344E',
  waterNight: '#142747',

  // Kulit / rambut / rim (agen desain)
  skin: '#3E1936',
  skinLit: '#652945',
  hair: '#3D2441',
  rim: '#E8A37C',
  rimHot: '#F3CD86',

  // Pakaian — aksen jenuh, HANYA bidang kecil
  clothRed: '#C13451',
  clothOrange: '#E14D29',
  clothGold: '#EDA133',
  clothTeal: '#2F7A8B',
  clothTealBright: '#30C0AB',
  clothPurple: '#785BA7',
  clothGreen: '#638B68',
  clothPink: '#E77173',

  // Emas / lampu / properti
  gold: '#E4AC4B',
  goldLight: '#F3CD86',
  labelGold: '#D5B771',
  bulb: '#FFEEC8',
  hull: '#603140',
  counter: '#7B3640',
  basket: '#C2794D',

  // Kartu peta/judul
  mapBg: '#183048',
  mapBgCenter: '#244153',
  mapBgEdge: '#15273B',
  mapGrid: '#2E4A5E',
  mapLandA: '#498264',
  mapLandB: '#F8D15C',
  accentCyan: '#4FC3C8',

  // Teks
  textWhite: '#FEFFFF',
  textCream: '#F5EEDD',
  textSoft: 'rgba(245, 238, 221, 0.85)',
} as const;

/** Gradasi langit per waktu (atas → horizon), stop dari spec §1.1–1.3. */
export const skyGradients = {
  siang: [palette.skyDayTop, palette.skyDayMid, '#AAC3BE', '#E5D4BA', palette.skyDayHorizon],
  senja: ['#3F5269', palette.skyDuskTop, '#8A6A7C', palette.skyDuskMid, '#DE8A63', '#FEE2BB'],
  malam: [palette.skyNightTop, palette.skyNightMid, '#5D476D', palette.skyNightHorizon],
  fajar: ['#2E3A55', '#5D5570', '#9A6A72', '#E08A5F', '#FEE2BB'],
} as const;

export type SkyKind = keyof typeof skyGradients;

export const fonts = {
  /** Judul display + subtitle bold (spec §6: Playfair Bold). */
  display: "'Playfair Display', 'Noto Serif Display', Georgia, serif",
  /** Label + teks serif sekunder. */
  serif: "'EB Garamond', 'Noto Serif', Georgia, serif",
} as const;

/** Ukuran kanvas komposisi utama. */
export const CANVAS = {width: 1920, height: 1080, fps: 30} as const;

/**
 * Finish tekstur painterly (teknik; nilai konkret dari bible ronde 2):
 * grain kertas + blotch cat diperkuat untuk kerapatan detail terukur,
 * vignette netral hangat (plum referensi dicabut sebagai isi).
 */
export const texture = {
  grainOpacity: 0.16,
  blotchOpacity: 0.14,
  vignetteStrength: 0.42,
} as const;
