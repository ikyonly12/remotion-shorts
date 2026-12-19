/**
 * Token palet style referensi — hex sampling terukur dari
 * shared/style-spec.md §1.10 (token siap pakai) + §10 (adaptasi Sunda).
 * Palet keseluruhan MUTED: 60%+ navy/plum/teal kusam + krem pucat;
 * warna jenuh hanya aksen kecil pakaian/properti. Bayangan universal
 * plum/navy gelap, BUKAN hitam. Kulit = siluet plum, bukan cokelat.
 */
export const palette = {
  // Bayangan universal + tinta
  inkPlum: '#2B1B38',
  shadowNavy: '#1E233D',
  shadowPlum: '#442436',

  // Kulit siluet plum + rim light peach-emas tipis (§1.6)
  skin: '#3E1936',
  skinDeep: '#241128',
  skinLight: '#51213C',
  skinLit: '#652945',
  skinHighlight: '#652945',
  rim: '#E8A37C',
  rimSoft: '#F3CD86',
  rimHot: '#F3CD86',
  hair: '#3D2441',
  hairSheen: '#5A3A52',

  // Emas perhiasan + lampu (§1.8)
  gold: '#E4AC4B',
  goldLight: '#F3CD86',
  goldDeep: '#7F6836',
  lampGlow: '#F8D58E',
  bulb: '#FFEEC8',

  // Pakaian aksen jenuh (§1.7) — Dayang: kebaya #C13451→#E14D29 (§10)
  orange: '#E14D29',
  amber: '#EDA133',
  ember: '#B64A3B',
  redCloth: '#C13451',
  redClothLight: '#DC4D47',
  magenta: '#B1264D',
  pink: '#E77173',
  purple: '#785BA7',
  purpleDeep: '#432559',
  teal: '#2F7A8B',
  tealLight: '#30C0AB',
  tealDeep: '#1E5A6E',
  greenLeaf: '#638B68',
  motifCream: '#F2EBBF',
  motifGold: '#D5B771',

  // Langit (§1.1–1.3)
  skyDayTop: '#4A748C',
  skyDayMid: '#7FA8AE',
  skyDayHorizon: '#FDE0B4',
  skyDuskTop: '#55647A',
  skyDuskMid: '#A85A63',
  skyDuskWarm: '#F58C59',
  skyDuskHorizon: '#FEE2BB',
  skyNightTop: '#302746',
  skyNightMid: '#443964',
  skyNightWarm: '#5D476D',
  skyNightHorizon: '#816D90',
  // Fajar buatan = senja terbalik: malam → rose → oranye → krem (§10)
  skyDawnTop: '#302746',
  skyDawnMid: '#A85A63',
  skyDawnWarm: '#F58C59',
  skyDawnHorizon: '#FEE2BB',
  sunDisc: '#FEFFD6',
  sunDusk: '#FCF49D',
  moonDisc: '#FDEFC1',
  cloudLight: '#C8C9BB',
  cloudShadow: '#5F5665',

  // Siluet landscape (§1.5): jauh sage pucat, dekat teal gelap, malam plum
  silhouetteFar: '#9AA49D',
  silhouetteMid: '#4C676E',
  silhouetteNear: '#384D61',
  silhouetteForeground: '#2B1B38',
  forestFar: '#9AA49D',
  forestNear: '#4C676E',
  forestNight: '#2F2943',
  forestDusk: '#5B4D62',
  mountainFar: '#9AA49D',
  mountainMid: '#4C676E',
  mountainNear: '#384D61',

  // Air (§1.4)
  waterDeep: '#16344E',
  waterMid: '#376678',
  waterNight: '#142747',
  waterDusk: '#513142',
  waterDuskDeep: '#34172D',
  waterShimmerWarm: '#CA9066',
  waterShimmerPink: '#C48A7A',
  waterShimmerTeal: '#AEC2C3',
  waterShimmerGold: '#F2D8A8',

  // Kayu / lambung / rumah (§1.8, §10: perahu lambung #603140)
  hull: '#603140',
  counter: '#7B3640',
  wood: '#6D4A3A',
  woodDark: '#442436',
  woodLight: '#8A6552',
  thatch: '#7A5A44',
  thatchDark: '#4E3A34',
  hutWall: '#8A6A52',
  earth: '#442436',
  earthDark: '#2B1B38',

  // Teks / kartu judul (§1.9)
  cream: '#F5EEDD',
  titleBg: '#183048',
  labelGold: '#D5B771',
} as const;

export type PaletteKey = keyof typeof palette;

/** Gradasi langit per varian: [offset, warna][] (spec §1.1–1.3) */
export const skyStops = {
  day: [
    [0, palette.skyDayTop],
    [0.42, palette.skyDayMid],
    [0.76, '#E5D4BA'],
    [1, palette.skyDayHorizon],
  ],
  dusk: [
    [0, '#3F5269'],
    [0.3, palette.skyDuskTop],
    [0.52, '#8A6A7C'],
    [0.72, palette.skyDuskMid],
    [0.9, '#DE8A63'],
    [1, palette.skyDuskHorizon],
  ],
  night: [
    [0, palette.skyNightTop],
    [0.4, palette.skyNightMid],
    [0.72, palette.skyNightWarm],
    [1, palette.skyNightHorizon],
  ],
  dawn: [
    [0, palette.skyDawnTop],
    [0.34, '#6E5570'],
    [0.6, palette.skyDawnMid],
    [0.84, palette.skyDawnWarm],
    [1, palette.skyDawnHorizon],
  ],
} as const;

export type SkyVariant = keyof typeof skyStops;
