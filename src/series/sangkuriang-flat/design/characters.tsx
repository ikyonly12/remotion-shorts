import {createContext, useContext, type CSSProperties} from 'react';
import {Patterns, fillPattern, type PatternId} from './patterns';

/**
 * KARAKTER SANGKURIANG — rig TEKNIK + isi Production Bible (R2.2).
 *
 * Hukum: naskah = sumber ISI, referensi Kongo hanya TEKNIK
 * (shared/produksi/00-teknik-vs-isi.md, 04-production-bible.md §4,
 * 06-spesifikasi-aset.md §A). Default komponen ini = bible:
 * kulit sawo matang, Dayang sanggul rendah + giwang emas kecil
 * menempel + atasan gading kerah U + sinjang rereng diagonal
 * indigo-sogan; Sangkuriang iket totopong sogan (dahi tengah
 * terbuka) + pangsi wulung pudar + celana komprang sebetis +
 * bekas luka terkunci di dahi kiri-atas penonton (default tampil
 * pada pemuda). NOL motif diamond, nol mega mendung, nol siger/
 * brokat/kembang goyang, nol hoop besar, nol kulit plum.
 * Isi tetap terparameter lewat `theme` (+ prop pola eksplisit lama
 * tetap dihormati bila scene memintanya) supaya bible bisa
 * diamendemen tanpa membongkar rig.
 *
 * Rig (kontrak R2.1, aditif — API lama tidak berubah):
 * - `face`: 'profile' | 'three-quarter' | 'front' | 'back'
 *   (front/back = sudut character sheet, dipakai pose 'stand';
 *   mata TERBUKA di semua sudut depan/¾/samping).
 * - `expression`: neutral|smile|surprised|sad|angry|love.
 * - `phase` 0..1: siklus tubuh (weave/walk/hold-cloth/carry/push/
 *   ekor Tumang), digerakkan scene dari frame.
 * - `silhouette`: render hitam-putih untuk uji siluet bible §4.1.
 * Semua menghadap KANAN; `flip` membalik. Anchor kaki y=414,5 dan
 * viewBox 260x430 TIDAK berubah. Koordinat tangan yang dijanjikan
 * ke scene dipertahankan: weave (184,243)/(164,222), point ujung
 * jari ~(227,140), lead ~(228,58), bow grip (218,152), hold-cloth
 * (208,80)/(172,100), propose tangan ~(196,194)/(188,208) bunga ~(224,146), badan turun 26 (berlutut).
 */

export type FaceMode = 'profile' | 'three-quarter' | 'front' | 'back';
export type Expression = 'neutral' | 'smile' | 'surprised' | 'sad' | 'angry' | 'love';

export type CharacterProps = {
  width?: number;
  height?: number;
  flip?: boolean;
  style?: CSSProperties;
  className?: string;
  /** Warna rim light sisi sumber cahaya adegan (default amber obor/matahari) */
  rimColor?: string;
  rimOpacity?: number;
  face?: FaceMode;
  expression?: Expression;
  /** 0..1 siklus animasi tubuh. Tanpa phase = pose statis. */
  phase?: number;
  /** Tema ISI karakter dari Production Bible. Default = bible. */
  theme?: CharacterTheme;
  /** true = siluet hitam pekat (uji beda siluet) */
  silhouette?: boolean;
};

export type JewelryStyle = 'gold-hoop' | 'simple' | 'none';
export type HairStyle = 'sanggul' | 'long' | 'bun-high' | 'ikat' | 'bare' | 'destar';

export type CharacterTheme = {
  skin?: string;
  skinDeep?: string;
  skinLit?: string;
  skinLight?: string;
  hairColor?: string;
  hairSheen?: string;
  jewelryColor?: string;
  jewelryLight?: string;
  /** bible: 'simple' (giwang kecil menempel). 'gold-hoop' hanya bila bible diamendemen. */
  jewelry?: JewelryStyle;
  hairStyle?: HairStyle;
  faceWidth?: number;
  /** Pola eksplisit lama; tanpa ini kain = rereng/tenun bible. */
  kebayaPattern?: PatternId;
  kainPattern?: PatternId;
  vestPattern?: PatternId;
  sarungPattern?: PatternId;
  headwrapPattern?: PatternId;
  robeColor?: string;
  /* --- isi bible terparameter --- */
  /** atasan gading Dayang */
  topColor?: string;
  topShade?: string;
  /** sinjang rereng: dasar indigo / pita sogan / garis gading */
  clothBase?: string;
  clothStripe?: string;
  clothLine?: string;
  selendangColor?: string;
  /** pangsi wulung + celana komprang Sangkuriang */
  pangsiColor?: string;
  pangsiShade?: string;
  celanaColor?: string;
  /** iket totopong sogan + rereng kecilnya */
  iketColor?: string;
  iketLine?: string;
  /** kain merah fajar buatan */
  redCloth?: string;
  redClothLight?: string;
  redClothDark?: string;
  scarColor?: string;
};

type CharKind = 'dayang' | 'sangkuriang' | 'child' | 'villager-f' | 'villager-m' | 'spirit';

/** Default ISI per tokoh — persis hex Production Bible §4 / aset §A. */
const BIBLE: Record<CharKind, CharacterTheme> = {
  dayang: {
    skin: '#B87A52', skinDeep: '#8A5636', skinLit: '#D29A6E', skinLight: '#C48A5E',
    hairStyle: 'sanggul',
  },
  sangkuriang: {
    skin: '#9C5F3B', skinDeep: '#6F4028', skinLit: '#BC7F52', skinLight: '#A96B44',
    hairStyle: 'ikat',
  },
  child: {
    skin: '#A96B44', skinDeep: '#7A4A2C', skinLit: '#C48A5E', skinLight: '#B87A52',
    hairStyle: 'bare', pangsiColor: '#5A4632', pangsiShade: '#42301F', celanaColor: '#4A3B2E',
  },
  'villager-f': {skin: '#B87A52', skinDeep: '#8A5636', skinLit: '#D29A6E', skinLight: '#C48A5E', hairStyle: 'sanggul'},
  'villager-m': {skin: '#9C5F3B', skinDeep: '#6F4028', skinLit: '#BC7F52', skinLight: '#A96B44', hairStyle: 'ikat'},
  spirit: {robeColor: '#2A4A52'},
};

const BIBLE_COMMON: Required<Omit<CharacterTheme,
  'kebayaPattern' | 'kainPattern' | 'vestPattern' | 'sarungPattern' | 'headwrapPattern' | 'robeColor'>> = {
  skin: '#B87A52', skinDeep: '#8A5636', skinLit: '#D29A6E', skinLight: '#C48A5E',
  hairColor: '#1E1712', hairSheen: '#4A3626',
  jewelryColor: '#C9A227', jewelryLight: '#E3C766', jewelry: 'simple',
  hairStyle: 'sanggul', faceWidth: 1,
  topColor: '#E8DCC2', topShade: '#C9B48E',
  clothBase: '#2E4057', clothStripe: '#8A5A33', clothLine: '#D8C49A',
  selendangColor: '#7D8B5F',
  pangsiColor: '#2B2E33', pangsiShade: '#4A3B2E', celanaColor: '#33302B',
  iketColor: '#7A4E2C', iketLine: '#C8A165',
  redCloth: '#B3231B', redClothLight: '#D93A22', redClothDark: '#7E140F',
  scarColor: '#D9A583',
};

let defaultTheme: CharacterTheme = {};
/** Amendemen bible global (dipanggil sekali saat integrasi bila perlu). */
export const setDefaultCharacterTheme = (t: CharacterTheme) => {
  defaultTheme = {...t};
};
const resolveTheme = (kind: CharKind, t?: CharacterTheme) => ({
  ...BIBLE_COMMON,
  ...BIBLE[kind],
  ...defaultTheme,
  ...t,
});
type ResolvedTheme = ReturnType<typeof resolveTheme>;
const ThemeCtx = createContext<ResolvedTheme>(resolveTheme('dayang'));
const themeVars = (t: ResolvedTheme): CSSProperties =>
  ({
    '--char-skin': t.skin,
    '--char-skin-deep': t.skinDeep,
    '--char-skin-lit': t.skinLit,
    '--char-skin-light': t.skinLight,
    '--char-hair': t.hairColor,
    '--char-hair-sheen': t.hairSheen,
    '--char-jewelry': t.jewelryColor,
    '--char-jewelry-light': t.jewelryLight,
  }) as CSSProperties;
const SKIN = 'var(--char-skin)';
const SKIN_DEEP = 'var(--char-skin-deep)';
const SKIN_LIT = 'var(--char-skin-lit)';
const SKIN_LIGHT = 'var(--char-skin-light)';
const HAIR = 'var(--char-hair)';
const HAIR_SHEEN = 'var(--char-hair-sheen)';
const GOLD = 'var(--char-jewelry)';

const cyc = (phase?: number) => (phase === undefined ? 0 : Math.sin(phase * Math.PI * 2));
const silStyle = (silhouette?: boolean, style?: CSSProperties): CSSProperties => ({
  ...style,
  ...(silhouette ? {filter: 'brightness(0)'} : {}),
});

/**
 * Defs lokal: gradasi kulit + pola kain BIBLE (rereng diagonal,
 * tenun gading, pangsi, poleng, rereng iket). Pola referensi dari
 * patterns.tsx tetap tersedia untuk prop eksplisit lama, tapi tidak
 * dipakai default karakter lagi.
 */
const CharDefs: React.FC = () => {
  const t = useContext(ThemeCtx);
  return (
    <>
      <Patterns />
      <defs>
        <linearGradient id="char-shade" x1="0" y1="0" x2="0.25" y2="1">
          <stop offset="0" stopColor="#FFF6E0" stopOpacity="0.13" />
          <stop offset="0.4" stopColor="#1E140C" stopOpacity="0" />
          <stop offset="1" stopColor="#1E140C" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id="skin-grad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={t.skinDeep} />
          <stop offset="0.5" stopColor={t.skin} />
          <stop offset="1" stopColor={t.skinLit} />
        </linearGradient>
        <linearGradient id="pangsi-grad" x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor={t.pangsiShade} />
          <stop offset="0.45" stopColor={t.pangsiColor} />
          <stop offset="1" stopColor={t.pangsiColor} />
        </linearGradient>
        {/* Sinjang rereng/lereng: pita diagonal indigo-sogan + garis gading,
            tepi pita sedikit bergelombang (garis tangan, bukan mekanis). */}
        <pattern id="bible-rereng" width="52" height="52" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <rect width="52" height="52" fill={t.clothBase} />
          <path d="M0 2 Q13 -1 26 2 T52 2 L52 16 Q39 19 26 16 T0 16 Z" fill={t.clothStripe} />
          <path d="M0 28 Q13 25 26 28 T52 28 L52 42 Q39 45 26 42 T0 42 Z" fill={t.clothStripe} opacity={0.92} />
          <path d="M0 20 Q13 17 26 20 T52 20 M0 46 Q13 43 26 46 T52 46" stroke={t.clothLine} strokeWidth={1.7} fill="none" opacity={0.9} />
          <path d="M0 9 H52 M0 35 H52" stroke={t.clothLine} strokeWidth={0.9} strokeDasharray="3 4" opacity={0.55} />
        </pattern>
        {/* Rereng kecil iket totopong: dasar sogan, garis krem tipis. */}
        <pattern id="bible-rereng-iket" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(-38)">
          <rect width="30" height="30" fill={t.iketColor} />
          <rect y={3} width={30} height={5} fill={t.iketLine} opacity={0.5} />
          <rect y={18} width={30} height={5} fill={t.iketLine} opacity={0.42} />
          <path d="M0 13 H30 M0 28 H30" stroke="#E8DCC2" strokeWidth={1.1} opacity={0.8} />
        </pattern>
        {/* Atasan tenun polos gading: serat halus dua arah. */}
        <pattern id="bible-tenun-gading" width="18" height="18" patternUnits="userSpaceOnUse">
          <rect width="18" height="18" fill={t.topColor} />
          <path d="M0 4.5 H18 M0 13.5 H18" stroke={t.topShade} strokeWidth={1.5} opacity={0.32} />
          <path d="M4.5 0 V18 M13.5 0 V18" stroke={t.topShade} strokeWidth={1.1} opacity={0.18} />
        </pattern>
        {/* Pangsi wulung pudar: tenun halus + gradasi cokelat tipis. */}
        <pattern id="bible-pangsi" width="20" height="20" patternUnits="userSpaceOnUse">
          <rect width="20" height="20" fill={t.pangsiColor} />
          <path d="M0 5 H20 M0 15 H20" stroke={t.pangsiShade} strokeWidth={2.2} opacity={0.34} />
          <path d="M5 0 V20 M15 0 V20" stroke="#17191D" strokeWidth={1.2} opacity={0.22} />
        </pattern>
        {/* Sarung poleng indigo-cokelat (selempang merantau/pulang saja). */}
        <pattern id="bible-poleng" width="34" height="34" patternUnits="userSpaceOnUse">
          <rect width="34" height="34" fill="#31435C" />
          <rect width={17} height={17} fill="#6E4A2F" opacity={0.9} />
          <rect x={17} y={17} width={17} height={17} fill="#6E4A2F" opacity={0.9} />
          <path d="M0 0 H34 M0 17 H34 M0 34 H34 M0 0 V34 M17 0 V34 M34 0 V34" stroke="#D8C49A" strokeWidth={1} opacity={0.55} />
        </pattern>
      </defs>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* WAJAH — mata terbuka + ekspresi (profil, ¾, depan)                  */
/* ------------------------------------------------------------------ */

const IRIS = '#2E2119';
const Eye: React.FC<{
  cx: number; cy: number; w: number; h: number;
  expression: Expression; female?: boolean; innerDir?: 1 | -1;
}> = ({cx, cy, w, h, expression, female, innerDir = 1}) => {
  if (expression === 'love') {
    const s = w * 0.95;
    return (
      <g>
        <path
          d={`M${cx} ${cy + s * 0.85} C${cx - s * 1.25} ${cy + s * 0.05} ${cx - s * 0.95} ${cy - s * 0.95} ${cx - s * 0.38} ${cy - s * 0.95}
              C${cx - s * 0.1} ${cy - s * 0.95} ${cx} ${cy - s * 0.7} ${cx} ${cy - s * 0.45}
              C${cx} ${cy - s * 0.7} ${cx + s * 0.1} ${cy - s * 0.95} ${cx + s * 0.38} ${cy - s * 0.95}
              C${cx + s * 0.95} ${cy - s * 0.95} ${cx + s * 1.25} ${cy + s * 0.05} ${cx} ${cy + s * 0.85} Z`}
          fill="#C94A3A" stroke="#8A2E22" strokeWidth={1.6}
        />
        <circle cx={cx - s * 0.42} cy={cy - s * 0.42} r={s * 0.16} fill="#F5EEDD" opacity={0.9} />
      </g>
    );
  }
  const hMul = expression === 'surprised' ? 1.45 : expression === 'angry' ? 0.68
    : expression === 'smile' ? 0.82 : expression === 'sad' ? 0.88 : 1;
  const hh = h * hMul;
  const irisR = Math.min(hh * 0.52, w * 0.42) * (expression === 'surprised' ? 0.72 : 1);
  const irisX = cx + innerDir * w * 0.22;
  const droop = expression === 'sad' ? 2.2 : 0;
  return (
    <g>
      <path
        d={`M${cx - w} ${cy + droop * 0.4} Q${cx} ${cy - hh} ${cx + w} ${cy - droop * 0.4}
            Q${cx} ${cy + hh * 0.82} ${cx - w} ${cy + droop * 0.4} Z`}
        fill="#F7F0DE" opacity={0.97}
      />
      <circle cx={irisX} cy={cy} r={irisR} fill={IRIS} />
      <circle cx={irisX + irisR * 0.35} cy={cy - irisR * 0.35} r={irisR * 0.32} fill="#F7F0DE" />
      <path
        d={`M${cx - w} ${cy + droop * 0.4} Q${cx} ${cy - hh - 1.2} ${cx + w} ${cy - droop * 0.4}`}
        stroke={IRIS} strokeWidth={female ? 3.2 : 3.7} fill="none" strokeLinecap="round"
      />
      {female && (
        <path
          d={`M${cx - innerDir * w} ${cy} l${-innerDir * 4.2} -2.4 M${cx - innerDir * w * 0.82} ${cy - hh * 0.55} l${-innerDir * 3.4} -3`}
          stroke={IRIS} strokeWidth={2.1} strokeLinecap="round"
        />
      )}
      {expression === 'smile' && (
        <path
          d={`M${cx - w * 0.8} ${cy + hh * 0.72} Q${cx} ${cy + hh * 0.28} ${cx + w * 0.8} ${cy + hh * 0.72}`}
          stroke={IRIS} strokeWidth={2.1} fill="none" strokeLinecap="round" opacity={0.7}
        />
      )}
    </g>
  );
};

const Brow: React.FC<{
  cx: number; cy: number; w: number;
  expression: Expression; female?: boolean; innerDir?: 1 | -1;
}> = ({cx, cy, w, expression, female, innerDir = 1}) => {
  const xo = cx - innerDir * w;
  const xi = cx + innerDir * w;
  const d =
    expression === 'angry' ? `M${xo} ${cy - 6} Q${cx} ${cy - 1} ${xi} ${cy + 4.5}`
    : expression === 'sad' ? `M${xo} ${cy + 3.5} Q${cx} ${cy - 3} ${xi} ${cy - 7}`
    : expression === 'surprised' ? `M${xo} ${cy - 9} Q${cx} ${cy - 16} ${xi} ${cy - 10}`
    : expression === 'smile' || expression === 'love' ? `M${xo} ${cy - 4} Q${cx} ${cy - 11} ${xi} ${cy - 5}`
    : `M${xo} ${cy - 2} Q${cx} ${cy - 8} ${xi} ${cy - 3}`;
  return (
    <path d={d} stroke={IRIS} strokeWidth={expression === 'angry' ? 5 : female ? 3.3 : 4.4}
      fill="none" strokeLinecap="round" />
  );
};

const lipColor = (female?: boolean) => (female ? '#A85A44' : '#7A4A30');

const MouthProfile: React.FC<{expression: Expression; female?: boolean}> = ({expression, female}) => {
  const lip = lipColor(female);
  switch (expression) {
    case 'smile':
    case 'love':
      return (
        <g>
          <path d="M133 87 Q141 90 145 85 Q144.5 96 138 97.5 Q133.5 94 133 87 Z" fill="#4A2418" />
          <path d="M134.5 88.5 Q140 90.5 143.5 87.5 L143 91 Q139 92.5 135 91 Z" fill="#F7F0DE" />
          <path d="M135 97 Q139 99.5 142.5 96.5" stroke={lip} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'surprised':
      return <ellipse cx={140} cy={92} rx={3.6} ry={5} fill="#4A2418" stroke={lip} strokeWidth={1.6} />;
    case 'sad':
      return <path d="M134 95 Q139.5 89.5 144.5 94" stroke={lip} strokeWidth={3} fill="none" strokeLinecap="round" />;
    case 'angry':
      return (
        <g>
          <path d="M133.5 92.5 L144.5 90" stroke="#4A2418" strokeWidth={3.2} strokeLinecap="round" />
          <path d="M136 96.5 Q140 94.5 143.5 95.5" stroke={lip} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return <path d="M135 89.5 Q140.5 92.5 144 88.5" stroke={lip} strokeWidth={2.8} fill="none" strokeLinecap="round" />;
  }
};

const MouthFront: React.FC<{expression: Expression; female?: boolean; cx?: number; cy?: number}> = ({
  expression, female, cx = 124, cy = 93,
}) => {
  const lip = lipColor(female);
  switch (expression) {
    case 'smile':
    case 'love':
      return (
        <g>
          <path d={`M${cx - 11} ${cy - 3} Q${cx} ${cy + 2} ${cx + 11} ${cy - 3} Q${cx + 8} ${cy + 9} ${cx} ${cy + 9.5} Q${cx - 8} ${cy + 9} ${cx - 11} ${cy - 3} Z`} fill="#4A2418" />
          <path d={`M${cx - 9} ${cy - 2} Q${cx} ${cy + 1.5} ${cx + 9} ${cy - 2} L${cx + 7.5} ${cy + 2.5} Q${cx} ${cy + 5} ${cx - 7.5} ${cy + 2.5} Z`} fill="#F7F0DE" />
          <path d={`M${cx - 7} ${cy + 10} Q${cx} ${cy + 13} ${cx + 7} ${cy + 10}`} stroke={lip} strokeWidth={2.6} fill="none" strokeLinecap="round" />
        </g>
      );
    case 'surprised':
      return <ellipse cx={cx} cy={cy + 2} rx={4.6} ry={6.2} fill="#4A2418" stroke={lip} strokeWidth={1.8} />;
    case 'sad':
      return <path d={`M${cx - 9} ${cy + 5} Q${cx} ${cy - 3} ${cx + 9} ${cy + 5}`} stroke={lip} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
    case 'angry':
      return (
        <g>
          <path d={`M${cx - 9} ${cy + 3} Q${cx - 3} ${cy} ${cx} ${cy + 2.5} Q${cx + 3} ${cy} ${cx + 9} ${cy + 3}`} stroke="#4A2418" strokeWidth={3.4} fill="none" strokeLinecap="round" />
          <path d={`M${cx - 6} ${cy + 8} Q${cx} ${cy + 6} ${cx + 6} ${cy + 8}`} stroke={lip} strokeWidth={2.2} fill="none" strokeLinecap="round" />
        </g>
      );
    default:
      return <path d={`M${cx - 8} ${cy} Q${cx} ${cy + 4.5} ${cx + 8} ${cy}`} stroke={lip} strokeWidth={3} fill="none" strokeLinecap="round" />;
  }
};

const Blush: React.FC<{cx: number; cy: number; strong?: boolean}> = ({cx, cy, strong}) => (
  <ellipse cx={cx} cy={cy} rx={strong ? 9 : 7} ry={strong ? 5.4 : 4.2}
    fill="#C47A52" opacity={strong ? 0.5 : 0.34} />
);

/**
 * Bekas luka TERKUNCI (bible §4.4): garis miring kecil pucat tepi
 * cokelat di dahi kiri-atas PENONTON, bentuk sama di semua sudut.
 * Profil: di dahi depan bawah tepi iket. ¾/depan: sisi kiri penonton.
 */
const Scar: React.FC<{face: FaceMode}> = ({face}) => {
  const t = useContext(ThemeCtx);
  const [x1, y1, x2, y2] =
    face === 'profile' ? [129, 39, 139, 53]
    : face === 'three-quarter' ? [102, 37, 113, 52]
    : [96, 37, 107, 52];
  return (
    <g strokeLinecap="round">
      <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#6F4028" strokeWidth={6.8} opacity={0.9} />
      <path d={`M${x1} ${y1} L${x2} ${y2}`} stroke={t.scarColor} strokeWidth={4.2} />
      <path d={`M${x1 + 2} ${y1 + 4} l4.6 -1.4 M${x1 + 4} ${y1 + 8} l4.6 -1.4`}
        stroke="#6F4028" strokeWidth={1.5} opacity={0.8} />
    </g>
  );
};

/** Giwang emas kecil menempel (bible) — bukan hoop. (x,y)=cuping telinga. */
const Giwang: React.FC<{x: number; y: number}> = ({x, y}) => {
  const t = useContext(ThemeCtx);
  if (t.jewelry === 'none') return null;
  if (t.jewelry === 'gold-hoop') {
    return (
      <g>
        <circle cx={x} cy={y} r={3.2} fill={t.jewelryLight} />
        <circle cx={x} cy={y + 14} r={12} fill="none" stroke={GOLD} strokeWidth={4.2} />
      </g>
    );
  }
  return (
    <g>
      <circle cx={x} cy={y} r={3.6} fill={GOLD} />
      <circle cx={x - 1.1} cy={y - 1.1} r={1.3} fill={t.jewelryLight} />
      <circle cx={x} cy={y + 6.4} r={2.3} fill={GOLD} opacity={0.92} />
    </g>
  );
};

/**
 * Kepala + leher, 4 sudut. Mahkota y~15, dagu y~106, bahu y~130
 * (leher pendek wajar). Dayang: sanggul RENDAH gulungan simetris
 * sederhana + 1 tusuk konde kayu. Sangkuriang: iket totopong sogan
 * simpul depan-samping, dahi tengah terbuka (luka terlihat).
 */
const Head: React.FC<{
  variant: 'dayang' | 'sangkuriang' | 'villager-f' | 'villager-m';
  rimColor: string; rimOpacity: number;
  headwrapPattern?: PatternId;
  headScale?: number;
  face?: FaceMode; expression?: Expression; scar?: boolean; child?: boolean;
}> = ({variant, rimColor, rimOpacity, headwrapPattern, headScale = 1,
  face = 'profile', expression = 'neutral', scar = false, child = false}) => {
  const t = useContext(ThemeCtx);
  const female = variant === 'dayang' || variant === 'villager-f';
  const tq = face === 'three-quarter';
  const front = face === 'front';
  const back = face === 'back';
  const hairStyle: HairStyle = female
    ? (t.hairStyle === 'long' || t.hairStyle === 'bun-high' ? t.hairStyle : 'sanggul')
    : child ? 'bare'
    : (t.hairStyle === 'bare' || t.hairStyle === 'destar' ? t.hairStyle : 'ikat');
  const iketFill = headwrapPattern ? fillPattern(headwrapPattern) : 'url(#bible-rereng-iket)';

  /* sanggul rendah: gulungan kecil di belakang-bawah kepala */
  const sanggulSide = (cx: number, cy: number) => (
    <g>
      <circle cx={cx} cy={cy} r={16.5} fill={HAIR} />
      <path d={`M${cx - 12} ${cy - 6} Q${cx} ${cy - 14} ${cx + 12} ${cy - 6}
                M${cx - 13} ${cy + 3} Q${cx} ${cy - 4} ${cx + 13} ${cy + 3}`}
        stroke={HAIR_SHEEN} strokeWidth={2.6} fill="none" strokeLinecap="round" />
      {/* satu tusuk konde kayu miring, ujung emas kecil */}
      <path d={`M${cx - 17} ${cy - 13} L${cx + 15} ${cy - 3}`} stroke="#6B4630" strokeWidth={3.2} strokeLinecap="round" />
      <circle cx={cx - 18} cy={cy - 13.5} r={3.4} fill={GOLD} />
    </g>
  );

  const hairBack = (
    <>
      {female && hairStyle === 'long' && (
        <g>
          <path d="M96 16 C74 24 62 52 64 92 C65 128 58 162 48 192 C66 200 88 196 98 182 C90 140 90 84 104 44 C110 28 106 14 96 16 Z" fill={HAIR} />
          <path d="M78 40 C70 80 70 130 62 172 M90 34 C84 78 84 128 78 168" stroke={HAIR_SHEEN} strokeWidth={2.8} fill="none" strokeLinecap="round" opacity={0.8} />
        </g>
      )}
      {female && hairStyle === 'bun-high' && (
        <g>
          <circle cx={98} cy={13} r={15} fill={HAIR} />
          <path d="M86 8 Q98 0 110 8" stroke={HAIR_SHEEN} strokeWidth={2.8} fill="none" strokeLinecap="round" />
        </g>
      )}
      {female && hairStyle === 'sanggul' && !front && !back && sanggulSide(tq ? 72 : 78, 66)}
      {female && hairStyle === 'sanggul' && front && sanggulSide(76, 74)}
    </>
  );

  const hairCap = (
    <>
      {female && (
        <g>
          <path
            d={front
              ? 'M148 52 C144 24 128 10 112 10 C96 10 80 24 76 52 C79 38 90 28 104 26 C118 24 138 34 148 52 Z'
              : tq
                ? 'M147 42 C141 17 117 7 98 15 C79 23 71 47 77 75 C80 91 85 103 92 111 C86 84 89 55 103 39 C115 26 134 28 147 42 Z'
                : 'M141 42 C134 20 113 10 96 19 C78 28 71 52 78 78 C81 94 87 106 95 113 C89 90 91 61 103 43 C112 30 127 29 141 42 Z'}
            fill={HAIR}
          />
          <path d="M90 34 C82 48 80 68 84 88 M102 26 C92 40 88 60 91 82"
            stroke={HAIR_SHEEN} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.8} />
          {/* belah tengah halus */}
          {!front && <path d="M104 22 C98 34 94 48 93 62" stroke={HAIR_SHEEN} strokeWidth={2} fill="none" opacity={0.6} />}
        </g>
      )}
      {!female && (
        <g>
          <path
            d={front
              ? 'M148 50 C144 22 128 9 112 9 C96 9 80 22 76 50 C80 34 92 25 106 24 C120 23 138 33 148 50 Z'
              : tq
                ? 'M147 44 C141 19 118 9 99 17 C80 25 72 49 78 75 C81 89 86 101 92 108 C86 83 89 56 102 41 C114 28 134 29 147 44 Z'
                : 'M141 44 C135 22 115 12 98 20 C81 28 74 50 80 75 C83 89 88 100 94 106 C89 85 92 59 104 44 C114 32 128 32 141 44 Z'}
            fill={HAIR}
          />
          {child && (
            <g>
              {/* rambut anak diikat sederhana di belakang, tanpa iket */}
              <circle cx={tq || front ? 78 : 82} cy={44} r={7.5} fill={HAIR} />
              <path d={`M${tq || front ? 76 : 80} 50 C70 62 68 76 71 88 L82 85 C80 72 82 60 86 52 Z`} fill={HAIR} />
            </g>
          )}
          {hairStyle === 'ikat' && !child && (
            <g>
              {/* iket totopong: pita sogan di atas dahi, dahi tengah TERBUKA */}
              <path
                d={front
                  ? 'M77 40 C82 20 96 10 112 10 C128 10 142 20 147 40 L144 29 C136 20 124 15 112 15 C100 15 88 20 80 29 Z'
                  : tq
                    ? 'M79 44 C88 24 108 14 128 17 C140 19 148 26 150 34 L146 45 C132 35 108 33 92 42 C86 45 81 46 79 44 Z'
                    : 'M80 42 C90 24 110 15 128 18 C138 20 145 26 147 33 L143 44 C130 35 108 34 93 42 C87 44 82 45 80 42 Z'}
                fill={iketFill}
              />
              <path
                d={front ? 'M80 29 C88 20 100 15 112 15 C124 15 136 20 144 29'
                  : tq ? 'M92 42 C108 33 132 35 146 45' : 'M93 42 C108 34 130 35 143 44'}
                fill="none" stroke={t.iketLine} strokeWidth={2} opacity={0.85}
              />
              {/* simpul depan-samping + ekor kain pendek */}
              {front ? (
                <g>
                  <circle cx={141} cy={29} r={8} fill={iketFill} />
                  <path d="M144 35 C150 48 152 62 149 74 L138 70 C140 58 139 46 136 37 Z" fill={iketFill} />
                </g>
              ) : (
                <g>
                  <circle cx={tq ? 142 : 139} cy={30} r={8} fill={iketFill} />
                  <path d={`M${tq ? 146 : 143} 36 C150 48 151 62 148 72 L138 68 C140 56 139 45 136 38 Z`} fill={iketFill} opacity={0.95} />
                  {/* ekor belakang pendek */}
                  <path d="M82 50 C74 62 71 76 74 88 L85 85 C83 73 85 61 89 53 Z" fill={iketFill} opacity={0.9} />
                </g>
              )}
            </g>
          )}
          {hairStyle === 'destar' && (
            <path d={front ? 'M76 52 C80 24 96 11 112 11 C128 11 144 24 148 52 C132 40 92 40 76 52 Z'
              : 'M76 58 C78 28 102 11 124 15 C142 18 150 34 147 52 C126 40 98 42 82 64 Z'}
              fill={iketFill} />
          )}
        </g>
      )}
    </>
  );

  let inner: React.ReactNode;
  if (back) {
    inner = (
      <g>
        {/* leher + kepala belakang: rambut menutup, tanpa wajah */}
        <path d="M96 96 L128 96 L130 142 L94 142 Z" fill="url(#skin-grad)" />
        <path d="M112 8 C134 8 148 28 147 56 C146 84 134 104 112 106 C90 104 78 84 77 56 C76 28 90 8 112 8 Z" fill={HAIR} />
        <path d="M88 30 C84 52 86 78 94 96 M136 30 C140 52 138 78 130 96 M112 16 C108 40 108 70 112 94"
          stroke={HAIR_SHEEN} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.75} />
        {female && hairStyle === 'sanggul' && (
          <g>
            <circle cx={112} cy={92} r={17} fill={HAIR} />
            <path d="M99 86 Q112 78 125 86 M98 96 Q112 88 126 96" stroke={HAIR_SHEEN} strokeWidth={2.6} fill="none" strokeLinecap="round" />
            <path d="M92 80 L132 90" stroke="#6B4630" strokeWidth={3.2} strokeLinecap="round" />
            <circle cx={91} cy={79.5} r={3.4} fill={GOLD} />
          </g>
        )}
        {!female && hairStyle === 'ikat' && !child && (
          <g>
            <path d="M78 44 C90 30 134 30 146 44 L144 58 C130 47 94 47 80 58 Z" fill={iketFill} />
            <circle cx={112} cy={50} r={8.5} fill={iketFill} />
            <path d="M106 56 C102 70 102 84 106 96 L118 96 C121 84 121 70 118 56 Z" fill={iketFill} opacity={0.95} />
          </g>
        )}
        <ellipse cx={79} cy={68} rx={5} ry={8.5} fill={SKIN_LIGHT} opacity={0.8} />
        <ellipse cx={145} cy={68} rx={5} ry={8.5} fill={SKIN_LIGHT} opacity={0.8} />
        {female && <Giwang x={79} y={77} />}
        {female && <Giwang x={145} y={77} />}
      </g>
    );
  } else if (front) {
    inner = (
      <g>
        {hairBack}
        <path
          d="M112 12 C132 12 146 30 146 56 C146 82 136 102 122 108 C124 120 125 132 126 142 L98 142
             C99 130 100 118 102 108 C88 102 78 82 78 56 C78 30 92 12 112 12 Z"
          fill="url(#skin-grad)"
        />
        <path d="M98 104 C104 116 112 124 120 128 L116 142 L98 142 C99 128 98 115 98 104 Z" fill="#1E140C" opacity={0.22} />
        {hairCap}
        {scar && <Scar face="front" />}
        <Brow cx={99} cy={55} w={9} expression={expression} female={female} innerDir={1} />
        <Brow cx={125} cy={55} w={9} expression={expression} female={female} innerDir={-1} />
        <Eye cx={99} cy={64} w={9} h={6.8} expression={expression} female={female} innerDir={1} />
        <Eye cx={125} cy={64} w={9} h={6.8} expression={expression} female={female} innerDir={-1} />
        <path d="M112 67 C111 74 110 79 109 83 Q112 86.5 117 85" stroke={SKIN_DEEP} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.85} />
        {(expression === 'smile' || expression === 'love') && (
          <><Blush cx={90} cy={81} strong={expression === 'love'} /><Blush cx={134} cy={81} strong={expression === 'love'} /></>
        )}
        <MouthFront expression={expression} female={female} cx={112} cy={94} />
        <ellipse cx={79} cy={69} rx={5.2} ry={8.6} fill={SKIN_LIGHT} opacity={0.75} />
        <ellipse cx={145} cy={69} rx={5.2} ry={8.6} fill={SKIN_LIGHT} opacity={0.75} />
        {female && <Giwang x={79} y={78} />}
        {female && <Giwang x={145} y={78} />}
        <g stroke={rimColor} fill="none" strokeLinecap="round" opacity={rimOpacity}>
          <path d="M146 40 C147 62 142 88 130 102" strokeWidth={3.4} />
          <path d="M92 16 C106 9 126 12 138 24" strokeWidth={2.8} opacity={0.7} />
        </g>
      </g>
    );
  } else if (tq) {
    inner = (
      <g>
        {hairBack}
        <path
          d="M97 18 C113 9 135 14 144 31 C151 45 150 68 145 86 C142 97 135 106 126 108
             C128 118 129 130 130 142 L90 142 C91 124 90 106 87 90 C82 60 86 30 97 18 Z"
          fill="url(#skin-grad)"
        />
        <path d="M122 34 C136 40 145 56 144 74 C143 92 135 104 124 107 C116 92 115 52 122 34 Z" fill={SKIN_LIT} opacity={0.45} />
        <path d="M90 100 C96 113 104 122 114 128 L108 142 L90 142 C91 128 90 113 90 100 Z" fill="#1E140C" opacity={0.24} />
        {hairCap}
        {scar && <Scar face="three-quarter" />}
        <Brow cx={107} cy={54} w={8.5} expression={expression} female={female} innerDir={1} />
        <Brow cx={133} cy={54} w={9.5} expression={expression} female={female} innerDir={-1} />
        <Eye cx={107} cy={63} w={8.5} h={6.4} expression={expression} female={female} innerDir={1} />
        <Eye cx={133} cy={63} w={9.5} h={7} expression={expression} female={female} innerDir={-1} />
        <path d="M124 66 C123 73 122 78 121 82 Q124 85.5 129 84" stroke={SKIN_DEEP} strokeWidth={2.4} fill="none" strokeLinecap="round" opacity={0.85} />
        {(expression === 'smile' || expression === 'love') && (
          <><Blush cx={101} cy={80} strong={expression === 'love'} /><Blush cx={141} cy={80} strong={expression === 'love'} /></>
        )}
        <MouthFront expression={expression} female={female} />
        <ellipse cx={90} cy={70} rx={5.4} ry={8.4} fill={SKIN_LIGHT} opacity={0.7} />
        {female && <Giwang x={90} y={79} />}
        <g stroke={rimColor} fill="none" strokeLinecap="round" opacity={rimOpacity}>
          <path d="M144 31 C151 45 150 68 145 86 C142 97 135 106 126 108" strokeWidth={3.6} />
          <path d="M82 15 C98 8 120 11 134 24" strokeWidth={2.8} opacity={0.7} />
        </g>
      </g>
    );
  } else {
    inner = (
      <g>
        {hairBack}
        <path
          d="M104 17 C120 12 136 22 141 38 C143 46 142 51 141 55
             C146 62 151 67 151 71 C148 75 144 76 142 77
             C145 81 145 84 142 86 C144 89 143 92 140 94
             C141 99 138 104 132 106 C124 110 117 109 113 105
             C115 114 116 124 119 134 L126 142 L92 142
             C93 124 92 108 89 92 C83 64 88 30 104 17 Z"
          fill="url(#skin-grad)"
        />
        <path d="M116 38 C129 42 139 54 140 70 C141 87 133 101 121 105 C111 93 109 56 116 38 Z" fill={SKIN_LIT} opacity={0.5} />
        <path d="M92 100 C98 113 106 122 116 128 L110 142 L92 142 C93 128 92 113 92 100 Z" fill="#1E140C" opacity={0.24} />
        {hairCap}
        {scar && <Scar face="profile" />}
        <Brow cx={127} cy={54} w={10} expression={expression} female={female} innerDir={1} />
        <Eye cx={127} cy={63} w={9.5} h={7} expression={expression} female={female} innerDir={1} />
        <circle cx={143.5} cy={76.5} r={1.7} fill={SKIN_DEEP} />
        {(expression === 'smile' || expression === 'love') && <Blush cx={126} cy={81} strong={expression === 'love'} />}
        <MouthProfile expression={expression} female={female} />
        <ellipse cx={109} cy={69} rx={6} ry={9} fill={SKIN_LIGHT} opacity={0.65} />
        <path d="M107 63 Q112 69 107 76" stroke={SKIN_DEEP} strokeWidth={2} fill="none" />
        {female && <Giwang x={109} y={79} />}
        <g stroke={rimColor} fill="none" strokeLinecap="round" opacity={rimOpacity}>
          <path d="M141 38 C143 46 142 51 141 55 C146 62 151 67 151 71 C148 75 144 76.5 142 77.5" strokeWidth={3.6} />
          <path d="M139 95 C141 100 137 105 132 107" strokeWidth={3} opacity={0.85} />
          <path d="M82 15 C98 8 119 11 133 24" strokeWidth={2.8} opacity={0.7} />
        </g>
      </g>
    );
  }
  const fw = t.faceWidth;
  if (headScale === 1 && fw === 1) return <>{inner}</>;
  return <g transform={`translate(112 130) scale(${headScale * fw} ${headScale}) translate(-112 -130)`}>{inner}</g>;
};

/** Tangan terlihat berjari. (x,y)=pergelangan. grip/point/open. */
const Hand: React.FC<{x: number; y: number; rotate?: number; grip?: boolean; point?: boolean; open?: boolean}> = ({
  x, y, rotate = 0, grip, point, open,
}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    {point ? (
      <>
        <path d="M-6 -3 C-8 6 -6 14 0 16 C4 16 7 12 7 6 L20 3 C23 2 23 -2 20 -2 L7 -3 C3 -6 -3 -6 -6 -3 Z" fill="url(#skin-grad)" />
        <path d="M-2 6 V13 M3 6 V12" stroke={SKIN_DEEP} strokeWidth={1.8} strokeLinecap="round" />
      </>
    ) : open ? (
      <>
        <path d="M-6 -2 C-8 7 -7 15 -2 19 L6 19 C10 14 10 5 7 -2 C3 -6 -3 -6 -6 -2 Z" fill="url(#skin-grad)" />
        <path d="M-4 12 L-8 22 M0 14 L-1 25 M4 13 L6 24 M7 10 L12 18" stroke={SKIN} strokeWidth={4.6} strokeLinecap="round" />
        <path d="M-4 12 L-8 22 M0 14 L-1 25 M4 13 L6 24" stroke={SKIN_DEEP} strokeWidth={1.4} strokeLinecap="round" opacity={0.6} />
      </>
    ) : (
      <>
        <path d="M-6 -2 C-8 8 -6 18 0 20 C6 18 8 8 6 -2 C3 -5 -3 -5 -6 -2 Z" fill="url(#skin-grad)" />
        {grip ? (
          <>
            <path d="M-6 4 Q0 9 6 4 M-6 9.5 Q0 14.5 6 9.5 M-5 15 Q0 19 5 15" stroke={SKIN_DEEP} strokeWidth={2} fill="none" strokeLinecap="round" />
            <path d="M6 1 Q10 5 7 10" stroke={SKIN_DEEP} strokeWidth={2} fill="none" strokeLinecap="round" opacity={0.7} />
          </>
        ) : (
          <path d="M-3 8 V17 M1 9 V19 M5 7 V15" stroke={SKIN_DEEP} strokeWidth={1.8} strokeLinecap="round" />
        )}
      </>
    )}
  </g>
);

/** Gelang tipis satu untai (bible). */
const Bracelet: React.FC<{x: number; y: number; rotate?: number}> = ({x, y, rotate = 0}) => {
  const t = useContext(ThemeCtx);
  if (t.jewelry === 'none') return null;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} stroke={GOLD} strokeWidth={2.8} fill="none" strokeLinecap="round">
      <path d="M-8 0 Q0 4 8 0" />
      {t.jewelry === 'gold-hoop' && <path d="M-8 6 Q0 10 8 6" strokeWidth={2.4} opacity={0.8} />}
    </g>
  );
};

/** Toropong gedogan: bambu runcing dua ujung + gulungan benang pakan rereng. */
const Toropong: React.FC<{x: number; y: number; rotate?: number}> = ({x, y, rotate = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    <path d="M-28 0 Q-13 -8 0 -7 L28 0 Q13 8 0 7 Q-13 8 -28 0 Z" fill="#C9A86A" />
    <path d="M-28 0 Q-13 -8 0 -7 L28 0" fill="none" stroke="#E3C766" strokeWidth={2.2} />
    <rect x={-12} y={-4.6} width={24} height={9.2} rx={4} fill="url(#bible-rereng)" />
    <path d="M15 3 Q27 10 23 21" stroke="#E8DCC2" strokeWidth={1.8} fill="none" strokeLinecap="round" />
  </g>
);

/** Barera: bilah kayu perapat tenun di tangan lain. */
const Barera: React.FC<{x: number; y: number; rotate?: number}> = ({x, y, rotate = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
    <path d="M-30 -5 L30 -3 L28 6 L-28 5 Z" fill="#6B4630" />
    <path d="M-30 -5 L30 -3" stroke="#8A5F3D" strokeWidth={2.4} strokeLinecap="round" />
    <path d="M-18 1 H20" stroke="#45301F" strokeWidth={1.6} opacity={0.6} strokeLinecap="round" />
  </g>
);

/** Bunga liar hutan putih-kuning kecil (lamaran 4B, aset §C). */
const Flower: React.FC<{x: number; y: number; sx: number; sy: number}> = ({x, y, sx, sy}) => (
  <g>
    <path d={`M${sx} ${sy} Q${(sx + x) / 2 - 4} ${(sy + y) / 2} ${x} ${y + 8}`}
      stroke="#4E6B4A" strokeWidth={4} fill="none" strokeLinecap="round" />
    <path d={`M${sx + 8} ${sy - 16} Q${sx + 24} ${sy - 22} ${sx + 28} ${sy - 8} Q${sx + 16} ${sy - 4} ${sx + 8} ${sy - 16} Z`} fill="#4E6B4A" />
    <path d={`M${sx + 2} ${sy - 28} Q${sx - 12} ${sy - 36} ${sx - 14} ${sy - 22} Q${sx - 4} ${sy - 18} ${sx + 2} ${sy - 28} Z`} fill="#5E7D5A" opacity={0.9} />
    {[0, 60, 120, 180, 240, 300].map((a) => (
      <ellipse key={a} cx={x} cy={y - 12} rx={7.6} ry={13}
        fill={a % 120 === 0 ? '#F2E8D0' : '#EAD9AE'}
        stroke="#C9B48E" strokeWidth={1}
        transform={`rotate(${a} ${x} ${y})`} />
    ))}
    <circle cx={x} cy={y} r={7} fill="#E8C84A" />
    <circle cx={x} cy={y} r={3.2} fill="#B98A2E" />
  </g>
);

/** Kaki telanjang (bible: telanjang kaki di hutan/tepas). */
const BareFoot: React.FC<{x: number; y: number; deep?: boolean; flipFoot?: boolean}> = ({x, y, deep, flipFoot}) => (
  <g transform={flipFoot ? `translate(${2 * x} 0) scale(-1 1)` : undefined}>
    <path d={`M${x} ${y} L${x} ${y + 11} L${x + 27} ${y + 11} C${x + 32} ${y + 7} ${x + 27} ${y + 2} ${x + 17} ${y} Z`}
      fill={deep ? SKIN_DEEP : 'url(#skin-grad)'} />
    <path d={`M${x + 20} ${y + 8} v3 M${x + 25} ${y + 7} v4`} stroke={SKIN_DEEP} strokeWidth={1.5} strokeLinecap="round" opacity={0.7} />
  </g>
);

/* ------------------------------------------------------------------ */
/* DAYANG SUMBI — sanggul rendah, atasan gading kerah U, sinjang       */
/* rereng indigo-sogan, giwang kecil, telanjang kaki (bible §4.2)      */
/* ------------------------------------------------------------------ */

export type DayangPose = 'stand' | 'wave' | 'sit' | 'weave' | 'point' | 'hold-cloth';

export const DayangSumbi: React.FC<
  CharacterProps & {
    pose?: DayangPose;
    kebayaPattern?: PatternId;
    kainPattern?: PatternId;
    showCloth?: boolean;
    clothPhase?: number;
    /** weave: toropong di tangan depan (default true) */
    showShuttle?: boolean;
    /** weave: barera di tangan belakang (default true) */
    showBarera?: boolean;
    /** selendang hijau daun pucat di bahu (pertemuan 4A–5C) */
    showSelendang?: boolean;
  }
> = ({
  width = 260, height = 430, flip, style, className,
  rimColor = '#F0A24A', rimOpacity = 0.95,
  face = 'profile', expression = 'neutral', phase, silhouette,
  pose = 'stand', kebayaPattern: kebayaProp, kainPattern: kainProp, theme,
  showCloth = true, clothPhase = 0, showShuttle = true, showBarera = true,
  showSelendang = false,
}) => {
  const t = resolveTheme('dayang', theme);
  const topFill = kebayaProp ?? t.kebayaPattern ? fillPattern((kebayaProp ?? t.kebayaPattern)!) : 'url(#bible-tenun-gading)';
  const kainFill = kainProp ?? t.kainPattern ? fillPattern((kainProp ?? t.kainPattern)!) : 'url(#bible-rereng)';
  const ph = phase ?? clothPhase;
  const sway = cyc(phase);
  const seated = pose === 'sit' || pose === 'weave';
  const bob = pose === 'weave' && phase !== undefined ? Math.abs(Math.sin(ph * Math.PI * 2)) * -2.4 : 0;
  const cw = (k: number, amp = 11) => Math.sin(ph * Math.PI * 2 + k) * amp;
  const wave = Math.sin(ph * Math.PI * 2) * 14;

  /* kain merah fajar: dipegang dua tangan, lipatan organik, lis emas kusam + rumbai */
  const holdClothPath = `M208 80 C166 ${14 + cw(0.6)} 96 ${2 + cw(1.7)} 26 ${26 + cw(2.8)}
    C10 ${64 + cw(3.6, 8)} 16 ${114 + cw(4.4, 8)} 34 ${148 + cw(5.2)}
    C88 ${124 + cw(3.9)} 140 ${114 + cw(2.4)} 172 100 C186 92 198 86 208 80 Z`;
  const waveClothPath = `M206 82 C164 ${-6 + wave} 96 ${-24 - wave} 22 ${2 + wave}
    C48 ${36 - wave} 38 ${72 + wave} 8 ${104 - wave}
    C70 ${88 + wave} 150 ${96 - wave} 202 100 Z`;
  const redCloth = (d: string, folds: React.ReactNode) => (
    <g>
      <path d={d} fill={t.redCloth} />
      <path d={d} fill="url(#char-shade)" />
      {folds}
    </g>
  );

  const frontal = (face === 'front' || face === 'back') && pose === 'stand';
  const backView = face === 'back';

  const body = frontal ? (
    <g>
      {/* lengan di sisi badan, lengan ¾, tangan terlihat */}
      {[0, 1].map((s) => {
        const dir = s === 0 ? -1 : 1;
        const shX = 112 + dir * 30;
        return (
          <g key={s} opacity={s === 0 ? 0.95 : 1}>
            <path d={`M${shX} 138 C${shX + dir * 12} 158 ${shX + dir * 14} 184 ${shX + dir * 12} 206 L${shX - dir * 4} 210 C${shX - dir * 2} 186 ${shX - dir * 4} 160 ${shX - dir * 8} 142 Z`}
              fill={topFill} />
            <path d={`M${shX + dir * 12} 200 L${shX - dir * 4} 204 L${shX - dir * 4} 214 L${shX + dir * 12} 210 Z`} fill={t.topShade} />
            <path d={`M${shX + dir * 8} 210 C${shX + dir * 10} 228 ${shX + dir * 9} 244 ${shX + dir * 6} 256 L${shX - dir * 6} 252 C${shX - dir * 4} 238 ${shX - dir * 3} 224 ${shX - dir * 2} 212 Z`}
              fill={s === 0 ? SKIN_DEEP : 'url(#skin-grad)'} />
            <Hand x={shX} y={258} rotate={dir * 4} />
          </g>
        );
      })}
      {/* sinjang rereng panjang */}
      <path d="M84 244 L140 244 C148 300 154 354 158 404 L66 404 C70 354 76 300 84 244 Z" fill={kainFill} />
      <path d="M84 244 L140 244 C148 300 154 354 158 404 L66 404 C70 354 76 300 84 244 Z" fill="url(#char-shade)" />
      <path d="M68 386 L156 386 L158 404 L66 404 Z" fill={t.clothBase} opacity={0.55} />
      <path d="M68 386 L156 386" stroke={t.clothLine} strokeWidth={2.2} />
      <BareFoot x={78} y={402} deep />
      <BareFoot x={116} y={402} />
      {/* atasan gading */}
      <path d="M82 136 C78 172 80 210 86 240 L138 240 C144 210 146 172 142 136 C128 127 96 127 82 136 Z" fill={topFill} />
      <path d="M82 136 C78 172 80 210 86 240 L138 240 C144 210 146 172 142 136 C128 127 96 127 82 136 Z" fill="url(#char-shade)" />
      <path d="M86 232 L138 232 L140 252 L84 252 Z" fill={kainFill} />
      <path d="M86 232 L138 232 M84 252 L140 252" stroke={t.clothLine} strokeWidth={2} />
      {showSelendang && (
        <path d="M84 140 C104 158 126 184 140 214 L128 226 C112 198 94 172 78 152 Z" fill={t.selendangColor} opacity={0.95} />
      )}
      <Head variant="dayang" rimColor={rimColor} rimOpacity={rimOpacity} face={face} expression={expression} headScale={1.12} />
      {!backView && (
        <g>
          {/* kerah U sederhana */}
          <path d="M98 130 Q112 152 126 130 Q112 140 98 130 Z" fill="url(#skin-grad)" />
          <path d="M98 130 Q112 152 126 130" fill="none" stroke={t.topShade} strokeWidth={3.4} strokeLinecap="round" />
          {t.jewelry !== 'none' && (
            <path d="M100 126 Q112 140 124 126" stroke={GOLD} strokeWidth={2.4} fill="none" strokeLinecap="round" />
          )}
        </g>
      )}
    </g>
  ) : (
    <g>
      {pose === 'wave' && showCloth && redCloth(waveClothPath, (
        <>
          <path d={`M198 88 C148 ${22 + wave} 88 ${10 - wave} 38 ${32 + wave}`}
            stroke={t.redClothLight} strokeWidth={5.5} fill="none" strokeLinecap="round" opacity={0.85} />
          <path d={`M22 ${2 + wave} C48 ${36 - wave} 38 ${72 + wave} 8 ${104 - wave}`}
            stroke="#C98F3D" strokeWidth={4} fill="none" strokeLinecap="round" />
        </>
      ))}
      {pose === 'hold-cloth' && showCloth && redCloth(holdClothPath, (
        <>
          <path d={`M196 84 C150 ${34 + cw(1.1)} 96 ${26 + cw(2.2)} 44 ${48 + cw(3.1)}`}
            stroke={t.redClothLight} strokeWidth={6} fill="none" strokeLinecap="round" opacity={0.8} />
          <path d={`M184 94 C140 ${66 + cw(2.0)} 92 ${62 + cw(3.0)} 40 ${92 + cw(4.0, 8)}`}
            stroke={t.redClothDark} strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.75} />
          <path d={`M160 102 C120 ${92 + cw(3.2)} 76 ${104 + cw(4.6, 8)} 36 ${138 + cw(5.2)}`}
            stroke={t.redClothLight} strokeWidth={4.4} fill="none" strokeLinecap="round" opacity={0.55} />
          <path d={`M26 ${26 + cw(2.8)} C10 ${64 + cw(3.6, 8)} 16 ${114 + cw(4.4, 8)} 34 ${148 + cw(5.2)}`}
            stroke="#C98F3D" strokeWidth={4} fill="none" strokeLinecap="round" />
          {[0.25, 0.5, 0.75].map((f) => (
            <path key={f} d={`M${14 + f * 16} ${58 + f * 72 + cw(3.6 + f, 8)} l-7 9`}
              stroke="#C98F3D" strokeWidth={2.4} strokeLinecap="round" opacity={0.85} />
          ))}
        </>
      ))}

      {/* lengan belakang */}
      {pose === 'weave' ? (
        <g opacity={0.96} transform={`rotate(${-sway * 10} 102 142)`}>
          <path d="M98 138 C112 146 122 162 126 182 L112 190 C106 172 100 154 96 146 Z" fill={topFill} />
          <path d="M98 138 C112 146 122 162 126 182 L112 190 C106 172 100 154 96 146 Z" fill="#1E140C" opacity={0.22} />
          <path d="M114 186 C130 196 146 206 158 216 L147 228 C133 218 119 206 108 196 Z" fill={SKIN_DEEP} />
          {showBarera && <Barera x={172} y={230} rotate={42} />}
          <Hand x={164} y={222} rotate={48} grip />
        </g>
      ) : pose === 'hold-cloth' ? (
        <g opacity={0.96} transform={`rotate(${sway * 3.2} 102 142)`}>
          <path d="M96 140 C116 132 134 120 146 106 L160 118 C146 136 126 148 106 152 C98 150 93 146 96 140 Z" fill={topFill} />
          <path d="M96 140 C116 132 134 120 146 106 L160 118 C146 136 126 148 106 152 C98 150 93 146 96 140 Z" fill="#1E140C" opacity={0.2} />
          <path d="M148 108 C156 102 164 98 171 96 L176 108 C168 112 160 116 153 120 Z" fill={SKIN_DEEP} />
          <Hand x={174} y={100} rotate={-64} grip />
        </g>
      ) : (
        <g opacity={0.94} transform={`rotate(${pose === 'stand' ? sway * 2.4 : 0} 100 140)`}>
          <path d="M98 136 C86 152 80 178 82 204 L98 208 C98 184 100 158 107 140 Z" fill={topFill} />
          <path d="M98 136 C86 152 80 178 82 204 L98 208 C98 184 100 158 107 140 Z" fill="#1E140C" opacity={0.22} />
          <path d="M84 204 L99 208 L97 246 C91 250 85 246 84 238 Z" fill={SKIN_DEEP} />
          <Hand x={90} y={244} rotate={6} />
        </g>
      )}

      {/* sinjang rereng */}
      {seated ? (
        <g>
          {/* duduk selonjor: kain melebar, lutut menonjol ke depan, kaki terselip */}
          <path d="M90 244 L142 244 C168 286 186 340 192 402 L42 402 C50 344 68 290 90 244 Z" fill={kainFill} />
          <path d="M90 244 L142 244 C168 286 186 340 192 402 L42 402 C50 344 68 290 90 244 Z" fill="url(#char-shade)" />
          <ellipse cx={158} cy={330} rx={26} ry={34} fill={kainFill} opacity={0.9} />
          <ellipse cx={158} cy={330} rx={26} ry={34} fill="#1E140C" opacity={0.14} />
          {/* pangkuan mendatar + betis selonjor ke depan (duduk, bukan berdiri) */}
          <path d="M104 300 C140 292 172 302 188 326 C176 344 140 350 108 342 C96 328 96 310 104 300 Z" fill={kainFill} />
          <path d="M104 300 C140 292 172 302 188 326 C176 344 140 350 108 342 C96 328 96 310 104 300 Z" fill="#1E140C" opacity={0.16} />
          <path d="M104 300 C140 292 172 302 188 326" stroke={t.clothLine} strokeWidth={2.4} fill="none" opacity={0.8} />
          <path d="M46 382 L188 382 L192 402 L42 402 Z" fill={t.clothBase} opacity={0.5} />
          <path d="M46 382 L188 382" stroke={t.clothLine} strokeWidth={2.2} />
          <BareFoot x={150} y={400} />
          <BareFoot x={64} y={400} deep />
        </g>
      ) : (
        <g>
          <path d="M96 246 L137 246 C148 304 158 356 166 404 L60 404 C68 352 82 298 96 246 Z" fill={kainFill} />
          <path d="M96 246 L137 246 C148 304 158 356 166 404 L60 404 C68 352 82 298 96 246 Z" fill="url(#char-shade)" />
          <path d="M63 384 L163 384 L166 404 L60 404 Z" fill={t.clothBase} opacity={0.5} />
          <path d="M63 384 L163 384" stroke={t.clothLine} strokeWidth={2.2} />
          <path d="M133 254 C142 310 150 360 154 400 M98 254 C88 308 80 356 76 400"
            stroke="#1E140C" strokeOpacity={0.28} strokeWidth={3} fill="none" />
          <path d="M137 250 C148 306 158 356 166 402" stroke={rimColor} strokeWidth={3} fill="none"
            opacity={rimOpacity * 0.7} strokeLinecap="round" />
          <BareFoot x={74} y={402} deep />
          <BareFoot x={104} y={402} />
        </g>
      )}

      <g transform={`translate(0 ${bob})`}>
        {/* atasan gading kerah U, lengan ¾ */}
        <path d="M90 134 C82 172 86 208 96 236 L135 236 C141 204 139 166 127 136 C116 127 98 127 90 134 Z" fill={topFill} />
        <path d="M90 134 C82 172 86 208 96 236 L135 236 C141 204 139 166 127 136 C116 127 98 127 90 134 Z" fill="url(#char-shade)" />
        <path d="M95 229 L136 229 L137 251 L96 251 Z" fill={kainFill} />
        <path d="M95 229 L136 229 M96 251 L137 251" stroke={t.clothLine} strokeWidth={2} />
        {showSelendang && (
          <g>
            <path d="M92 138 C110 156 126 182 136 212 L124 222 C112 194 98 168 84 150 Z"
              fill={t.selendangColor} opacity={0.95} />
            <path d="M92 138 C110 156 126 182 136 212" stroke="#5E6B4A" strokeWidth={2.4} fill="none" opacity={0.8} />
          </g>
        )}
        <Head variant="dayang" rimColor={rimColor} rimOpacity={rimOpacity}
          face={face === 'front' || face === 'back' ? 'three-quarter' : face} expression={expression} headScale={1.12} />
        {/* kerah U + kalung tipis satu untai */}
        <path d="M103 129 Q114 148 125 133 Q114 140 103 129 Z" fill="url(#skin-grad)" />
        <path d="M103 129 Q114 148 125 133" fill="none" stroke={t.topShade} strokeWidth={3.2} strokeLinecap="round" />
        {t.jewelry !== 'none' && (
          <path d="M99 124 Q112 138 125 126" stroke={GOLD} strokeWidth={2.4} fill="none" strokeLinecap="round" />
        )}
      </g>

      {/* lengan depan per pose (sleeve ¾: lengan bawah kulit) */}
      {pose === 'stand' && (
        <g transform={`rotate(${sway * -2.4} 118 140)`}>
          <path d="M111 136 C128 140 138 164 140 192 L138 210 C129 213 120 209 118 198 C114 178 110 156 111 136 Z" fill={topFill} />
          <path d="M111 136 C128 140 138 164 140 192 L138 210 C129 213 120 209 118 198 C114 178 110 156 111 136 Z" fill="url(#char-shade)" />
          <path d="M118 198 L139 194 L138 210 C129 213 120 209 118 198 Z" fill={t.topShade} />
          <path d="M122 208 C130 206 137 210 137 218 L132 252 C126 256 119 252 119 243 C118 230 119 217 122 208 Z" fill="url(#skin-grad)" />
          <path d="M137 218 L132 252" stroke={rimColor} strokeWidth={2.8} opacity={rimOpacity * 0.8} strokeLinecap="round" />
          <Bracelet x={125} y={246} rotate={-6} />
          <Hand x={125} y={254} rotate={-4} />
        </g>
      )}
      {pose === 'wave' && (
        <g transform={`rotate(${sway * 4} 118 142)`}>
          <path d="M110 138 C132 128 150 116 161 100 L178 112 C165 136 145 152 122 156 C112 154 106 146 110 138 Z" fill={topFill} />
          <path d="M110 138 C132 128 150 116 161 100 L178 112 C165 136 145 152 122 156 C112 154 106 146 110 138 Z" fill="url(#char-shade)" />
          <path d="M161 100 L178 112 L170 124 L154 112 Z" fill={t.topShade} />
          <path d="M164 106 C176 96 188 88 200 82 L208 95 C197 105 185 114 174 120 Z" fill="url(#skin-grad)" />
          <Bracelet x={198} y={86} rotate={-38} />
          <Hand x={206} y={84} rotate={-50} grip />
        </g>
      )}
      {pose === 'hold-cloth' && (
        <g transform={`rotate(${sway * -3.6} 118 142)`}>
          <path d="M110 138 C134 126 154 110 166 92 L184 104 C170 128 148 146 124 152 C114 150 107 145 110 138 Z" fill={topFill} />
          <path d="M110 138 C134 126 154 110 166 92 L184 104 C170 128 148 146 124 152 C114 150 107 145 110 138 Z" fill="url(#char-shade)" />
          <path d="M166 92 L184 104 L176 116 L158 104 Z" fill={t.topShade} />
          <path d="M170 98 C182 90 194 84 204 80 L210 92 C200 99 188 106 178 111 Z" fill="url(#skin-grad)" />
          <Bracelet x={200} y={84} rotate={-42} />
          <Hand x={208} y={80} rotate={-58} grip />
        </g>
      )}
      {pose === 'sit' && (
        <g>
          <path d="M111 136 C128 140 138 164 140 192 L138 210 C129 213 120 209 118 198 C114 178 110 156 111 136 Z" fill={topFill} />
          <path d="M111 136 C128 140 138 164 140 192 L138 210 C129 213 120 209 118 198 C114 178 110 156 111 136 Z" fill="url(#char-shade)" />
          <path d="M122 208 C135 216 147 230 153 246 L141 256 C133 242 125 228 119 218 Z" fill="url(#skin-grad)" />
          <Bracelet x={147} y={248} rotate={38} />
          <Hand x={151} y={254} rotate={30} />
        </g>
      )}
      {pose === 'weave' && (
        <g transform={`rotate(${sway * 13} 118 142)`}>
          <path d="M111 136 C129 140 141 160 145 184 L131 194 C125 174 117 154 111 142 Z" fill={topFill} />
          <path d="M111 136 C129 140 141 160 145 184 L131 194 C125 174 117 154 111 142 Z" fill="url(#char-shade)" />
          <path d="M131 194 L145 184 L149 196 L135 206 Z" fill={t.topShade} />
          <path d="M135 200 C152 210 168 222 180 234 L168 247 C154 235 140 222 130 212 Z" fill="url(#skin-grad)" />
          <Bracelet x={172} y={236} rotate={48} />
          {showShuttle && <Toropong x={198} y={254} rotate={38} />}
          <Hand x={184} y={243} rotate={52} grip />
        </g>
      )}
      {pose === 'point' && (
        <g transform={`rotate(${sway * -2.6} 118 144)`}>
          <path d="M111 136 C130 132 148 132 162 138 L158 156 C144 152 128 152 114 154 Z" fill={topFill} />
          <path d="M111 136 C130 132 148 132 162 138 L158 156 C144 152 128 152 114 154 Z" fill="url(#char-shade)" />
          <path d="M150 136 L162 138 L158 156 L146 154 Z" fill={t.topShade} />
          <path d="M158 139 C172 136 186 134 198 133 L198 147 C186 149 172 150 159 151 Z" fill="url(#skin-grad)" />
          <Bracelet x={192} y={140} rotate={84} />
          <Hand x={204} y={140} point />
        </g>
      )}
    </g>
  );

  return (
    <svg viewBox="0 0 260 430" width={width} height={height}
      style={{...themeVars(t), ...silStyle(silhouette, style)}} className={className}
      role="img" aria-label="Dayang Sumbi">
      <ThemeCtx.Provider value={t}>
        <CharDefs />
        <g transform={flip ? 'translate(260 0) scale(-1 1)' : undefined}>{body}</g>
      </ThemeCtx.Provider>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* SANGKURIANG — iket totopong sogan, pangsi wulung pudar lengan       */
/* panjang, celana komprang sebetis, luka dahi terkunci, telanjang     */
/* kaki (bible §4.3–4.4). Anak: pangsi cokelat tanah, tanpa iket.      */
/* ------------------------------------------------------------------ */

export type SangkuriangPose = 'stand' | 'kick' | 'build' | 'bow' | 'lead' | 'walk' | 'propose';

export const Sangkuriang: React.FC<
  CharacterProps & {
    pose?: SangkuriangPose;
    vestPattern?: PatternId;
    kainPattern?: PatternId;
    showPlank?: boolean;
    showBow?: boolean;
    showFlower?: boolean;
    /** bekas luka dahi; default true pemuda, false anak */
    showScar?: boolean;
    child?: boolean;
    /** sarung poleng diselempangkan (merantau/pulang 3C–4A saja) */
    showSarung?: boolean;
    /** bedog terselip pinggang belakang (default true pemuda) */
    showBedog?: boolean;
  }
> = ({
  width = 260, height = 430, flip, style, className,
  rimColor = '#F0A24A', rimOpacity = 0.95,
  face = 'profile', expression = 'neutral', phase, silhouette,
  pose = 'stand', vestPattern: vestProp, kainPattern: kainProp, theme,
  showPlank = true, showBow = true, showFlower = true,
  showScar, child = false, showSarung = false, showBedog,
}) => {
  const t = resolveTheme(child ? 'child' : 'sangkuriang', theme);
  const pangsiFill = vestProp ?? t.vestPattern ? fillPattern((vestProp ?? t.vestPattern)!) : 'url(#bible-pangsi)';
  const celanaFill = kainProp ?? t.sarungPattern ? fillPattern((kainProp ?? t.sarungPattern)!) : t.celanaColor;
  const scar = showScar ?? !child;
  const bedog = showBedog ?? !child;
  const th = (phase ?? 0) * Math.PI * 2;
  const sway = cyc(phase);
  const lean =
    pose === 'kick' ? 'rotate(-7 116 250)'
    : pose === 'build' ? 'rotate(5 116 250)'
    : pose === 'bow' ? 'rotate(2 116 250)'
    : pose === 'lead' ? 'rotate(-2 116 250)'
    : pose === 'propose' ? 'rotate(5 116 250)'
    : '';
  const bob = pose === 'walk' && phase !== undefined ? -3.2 * Math.abs(Math.sin(th)) : pose === 'propose' ? 26 : 0;
  const frontal = (face === 'front' || face === 'back') && pose === 'stand';
  const backView = face === 'back';

  /* kaki jalan: celana komprang sampai betis, lalu kulit + kaki telanjang */
  const walkLeg = (off: number, front: boolean) => {
    const a = th + off;
    const footX = 122 + 38 * Math.sin(a);
    const footY = 410 - 19 * Math.max(0, Math.cos(a));
    const hipX = front ? 120 : 108;
    const hipY = 318;
    const kneeX = (hipX + footX) / 2 + 13 + 6 * Math.max(0, Math.cos(a));
    const kneeY = (hipY + footY) / 2 + 4;
    const calfX = kneeX + (footX - kneeX) * 0.45;
    const calfY = kneeY + (footY - kneeY) * 0.45;
    const col = front ? 'url(#skin-grad)' : SKIN_DEEP;
    return (
      <g key={off}>
        <path d={`M${hipX} ${hipY} Q${kneeX} ${kneeY} ${calfX} ${calfY}`}
          stroke={celanaFill} strokeWidth={24} fill="none" strokeLinecap="round" />
        <path d={`M${calfX} ${calfY} Q${(calfX + footX) / 2 + 4} ${(calfY + footY) / 2} ${footX} ${footY - 4}`}
          stroke={col} strokeWidth={17} fill="none" strokeLinecap="round" />
        <path d={`M${footX - 7} ${footY - 6} L${footX + 21} ${footY - 2} C${footX + 25} ${footY + 2} ${footX + 18} ${footY + 4} ${footX + 8} ${footY + 4} L${footX - 7} ${footY + 3} Z`} fill={col} />
      </g>
    );
  };
  const walkArm = (off: number, front: boolean) => {
    const a = th + off;
    const shX = front ? 118 : 104;
    const shY = 144;
    const handX = shX + 10 + 34 * Math.sin(a);
    const handY = 252 - 7 * Math.abs(Math.cos(a));
    const elbX = (shX + handX) / 2 - 7;
    const elbY = (shY + handY) / 2 + 6;
    return (
      <g key={off} opacity={front ? 1 : 0.94}>
        {/* lengan pangsi panjang penuh sampai pergelangan */}
        <path d={`M${shX} ${shY} Q${elbX} ${elbY} ${handX} ${handY}`}
          stroke={pangsiFill} strokeWidth={20} fill="none" strokeLinecap="round" />
        <path d={`M${shX} ${shY} Q${elbX} ${elbY} ${handX} ${handY}`}
          stroke="#1E140C" strokeWidth={20} fill="none" strokeLinecap="round" opacity={front ? 0.08 : 0.3} />
        <Hand x={handX} y={handY} rotate={Math.sin(a) * 30} grip />
      </g>
    );
  };

  /* celana komprang dua kaki (pose berdiri) + betis kulit */
  const celanaStand = (spread = 0) => (
    <g>
      <path d={`M92 256 L142 256 C146 292 147 326 146 356 L118 356 C116 332 113 310 111 294
                C107 314 102 336 98 356 L${72 - spread} 356 C77 320 84 286 92 256 Z`} fill={celanaFill} />
      <path d={`M92 256 L142 256 C146 292 147 326 146 356 L118 356 C116 332 113 310 111 294
                C107 314 102 336 98 356 L${72 - spread} 356 C77 320 84 286 92 256 Z`} fill="url(#char-shade)" />
      <path d={`M${72 - spread} 348 L98 348 M118 348 L146 348`} stroke={t.clothLine} strokeWidth={2} opacity={0.65} />
      <path d="M80 356 L98 356 L97 402 L82 402 Z" fill={SKIN_DEEP} />
      <path d="M120 356 L140 356 L139 402 L121 402 Z" fill="url(#skin-grad)" />
      <BareFoot x={78} y={402} deep />
      <BareFoot x={116} y={402} />
    </g>
  );

  const torso = (
    <g>
      {/* pangsi kampret longgar lengan panjang (bukan rompi dada terbuka) */}
      <path d="M89 134 C81 172 85 210 95 240 L136 240 C142 208 140 168 128 136 C117 127 98 127 89 134 Z" fill={pangsiFill} />
      <path d="M89 134 C81 172 85 210 95 240 L136 240 C142 208 140 168 128 136 C117 127 98 127 89 134 Z" fill="url(#char-shade)" />
      <path d="M112 140 L112 234" stroke="#17191D" strokeWidth={2.4} opacity={0.65} />
      {[168, 192, 216].map((y) => (
        <circle key={y} cx={112} cy={y} r={2.6} fill={t.iketLine} opacity={0.85} />
      ))}
      {showSarung && (
        <g>
          <path d="M90 142 C108 168 124 198 134 232 L120 240 C108 210 94 182 80 158 Z" fill="url(#bible-poleng)" />
          <path d="M90 142 C108 168 124 198 134 232" stroke="#D8C49A" strokeWidth={2.2} fill="none" opacity={0.8} />
        </g>
      )}
      {/* ikat pinggang sogan + simpul samping */}
      <path d="M94 234 L138 234 L141 260 L92 260 Z" fill="url(#bible-rereng-iket)" />
      <path d="M94 234 L138 234 M92 260 L141 260" stroke={t.iketLine} strokeWidth={2} opacity={0.8} />
      <circle cx={139} cy={247} r={7.5} fill="url(#bible-rereng-iket)" />
      {bedog && (
        <g>
          {/* bedog terselip pinggang belakang: gagang kayu gelap saja */}
          <path d="M92 244 L78 282 L88 286 L98 252 Z" fill="#3A2A1E" />
          <rect x={86} y={232} width={9} height={22} rx={4} fill="#6B4630" transform="rotate(16 90 243)" />
        </g>
      )}
    </g>
  );

  const frontalBody = (
    <g>
      {[0, 1].map((s) => {
        const dir = s === 0 ? -1 : 1;
        const shX = 112 + dir * 30;
        return (
          <g key={s} opacity={s === 0 ? 0.95 : 1}>
            <path d={`M${shX} 138 C${shX + dir * 12} 166 ${shX + dir * 13} 206 ${shX + dir * 10} 244 L${shX - dir * 7} 248 C${shX - dir * 4} 210 ${shX - dir * 5} 170 ${shX - dir * 9} 142 Z`}
              fill={pangsiFill} />
            <Hand x={shX + dir * 2} y={250} rotate={dir * 4} grip />
          </g>
        );
      })}
      <path d="M84 254 L140 254 C144 292 145 326 144 356 L118 356 C116 330 113 308 112 294
               C110 314 107 336 105 356 L80 356 C80 320 81 286 84 254 Z" fill={celanaFill} />
      <path d="M84 254 L140 254 C144 292 145 326 144 356 L118 356 C116 330 113 308 112 294
               C110 314 107 336 105 356 L80 356 C80 320 81 286 84 254 Z" fill="url(#char-shade)" />
      <path d="M84 356 L102 356 L101 402 L86 402 Z M122 356 L140 356 L139 402 L123 402 Z" fill="url(#skin-grad)" />
      <BareFoot x={80} y={402} deep />
      <BareFoot x={116} y={402} />
      <path d="M82 136 C78 174 80 212 86 242 L138 242 C144 212 146 174 142 136 C128 127 96 127 82 136 Z" fill={pangsiFill} />
      <path d="M82 136 C78 174 80 212 86 242 L138 242 C144 212 146 174 142 136 C128 127 96 127 82 136 Z" fill="url(#char-shade)" />
      {!backView && <path d="M112 142 L112 236" stroke="#17191D" strokeWidth={2.4} opacity={0.65} />}
      <path d="M86 236 L138 236 L140 258 L84 258 Z" fill="url(#bible-rereng-iket)" />
      {bedog && backView && (
        <g>
          <path d="M96 248 L84 292 L96 296 L106 256 Z" fill="#3A2A1E" />
          <rect x={98} y={234} width={10} height={24} rx={4} fill="#6B4630" transform="rotate(14 103 246)" />
        </g>
      )}
      <Head variant="sangkuriang" rimColor={rimColor} rimOpacity={rimOpacity}
        face={face} expression={expression} scar={scar} child={child}
        headScale={child ? 1.22 : 1.12} />
      {!backView && (
        <path d="M102 130 Q112 142 122 130 Q112 137 102 130 Z" fill="url(#skin-grad)" />
      )}
    </g>
  );

  const figure = frontal ? frontalBody : (
    <>
      {/* kaki per pose */}
      {pose === 'kick' ? (
        <g>
          <path d="M94 300 L124 300 C122 326 121 344 120 358 L96 358 C94 338 93 318 94 300 Z" fill={celanaFill} />
          <path d="M97 358 L117 358 L116 402 L99 402 Z" fill="url(#skin-grad)" />
          <BareFoot x={94} y={402} />
          <g transform={phase === undefined ? undefined : `rotate(${38 * (1 - phase)} 128 312)`}>
            <path d="M118 300 C142 282 166 264 188 248 L198 264 C178 284 154 304 134 322 Z" fill={celanaFill} />
            <path d="M188 248 C200 240 212 234 222 230 L230 244 C218 252 206 260 196 266 Z" fill="url(#skin-grad)" />
            <path d="M220 228 L248 216 C254 220 252 231 243 235 L228 248 Z" fill="url(#skin-grad)" />
            <path d="M188 248 C200 240 212 234 222 230" stroke={rimColor} strokeWidth={3} fill="none"
              opacity={rimOpacity * 0.8} strokeLinecap="round" />
          </g>
        </g>
      ) : pose === 'bow' ? (
        <g>
          <path d="M76 300 L104 300 C103 322 102 340 101 356 L78 356 C76 336 75 318 76 300 Z" fill={celanaFill} />
          <path d="M80 356 L98 356 L97 400 L82 400 Z" fill={SKIN_DEEP} />
          <BareFoot x={76} y={400} deep />
          <path d="M118 300 L148 300 C150 320 151 340 151 356 L126 356 C123 336 120 318 118 300 Z" fill={celanaFill} />
          <path d="M128 356 L146 356 L145 402 L129 402 Z" fill="url(#skin-grad)" />
          <BareFoot x={124} y={402} />
        </g>
      ) : pose === 'walk' ? (
        <g>{walkLeg(Math.PI, false)}{walkLeg(0, true)}</g>
      ) : pose === 'propose' ? (
        <g>
          {/* lutut belakang di tanah, betis rebah; kaki depan menekuk menapak */}
          {/* paha belakang turun ke lutut di tanah, betis rebah ke belakang */}
          <path d="M98 318 C88 348 84 376 86 398 L112 400 C112 372 116 342 126 324 Z" fill={celanaFill} />
          <ellipse cx={98} cy={403} rx={16} ry={9} fill={celanaFill} />
          <path d="M96 398 L60 402 C52 404 50 412 56 414 L96 412 Z" fill={SKIN_DEEP} />
          <path d="M56 402 C50 406 48 412 52 416 L62 414 C60 409 59 405 60 402 Z" fill={SKIN_DEEP} />
          {/* paha depan mendatar, betis tegak, telapak jauh di depan */}
          <path d="M118 316 C146 322 168 332 182 348 L164 366 C146 352 126 340 108 332 Z" fill={celanaFill} />
          <path d="M164 350 L184 336 C188 358 189 382 188 402 L166 402 C164 384 163 366 164 350 Z" fill="url(#skin-grad)" />
          <BareFoot x={162} y={402} />
        </g>
      ) : celanaStand()}

      {/* pinggul celana di atas kaki pose khusus */}
      {(pose === 'kick' || pose === 'bow' || pose === 'propose' || pose === 'walk') && (
        <g transform={pose === 'walk' ? `rotate(${sway * 2.2} 116 262)` : pose === 'propose' ? 'translate(0 26)' : undefined}>
          <path d="M92 254 L142 254 C146 276 147 294 146 310 L90 310 C88 290 89 270 92 254 Z" fill={celanaFill} />
          <path d="M92 254 L142 254 C146 276 147 294 146 310 L90 310 C88 290 89 270 92 254 Z" fill="url(#char-shade)" />
        </g>
      )}

      <g transform={`${lean} translate(0 ${bob})`}>
        {/* lengan belakang */}
        {pose === 'build' ? (
          <g transform={`rotate(${sway * 3} 104 148)`}>
            <path d="M99 142 C122 148 142 162 156 180 L144 194 C130 178 112 166 95 160 Z" fill={pangsiFill} />
            <path d="M99 142 C122 148 142 162 156 180 L144 194 C130 178 112 166 95 160 Z" fill="#1E140C" opacity={0.28} />
            <Hand x={152} y={188} rotate={58} grip />
          </g>
        ) : pose === 'bow' || pose === 'propose' ? null : pose === 'walk' ? (
          walkArm(0, false)
        ) : (
          <g transform={`rotate(${pose === 'stand' ? sway * 2.6 : 0} 100 142)`}>
            <path d="M97 138 C83 158 76 190 78 220 L96 224 C97 194 100 166 107 144 Z" fill={pangsiFill} />
            <path d="M97 138 C83 158 76 190 78 220 L96 224 C97 194 100 166 107 144 Z" fill="#1E140C" opacity={0.3} />
            <Hand x={87} y={226} rotate={4} grip />
          </g>
        )}

        {torso}

        <Head variant="sangkuriang" rimColor={rimColor} rimOpacity={rimOpacity}
          face={face === 'front' || face === 'back' ? 'three-quarter' : face}
          expression={expression} scar={scar} child={child} headScale={child ? 1.22 : 1.12} />
        <path d="M102 129 Q113 142 124 132 Q113 138 102 129 Z" fill="url(#skin-grad)" />

        {/* lengan depan per pose: pangsi lengan panjang */}
        {pose === 'stand' && (
          <g transform={`rotate(${sway * -2.6} 118 142)`}>
            <path d="M113 136 C131 142 141 166 142 198 L140 232 C130 235 121 230 119 218 C115 190 111 162 113 136 Z" fill={pangsiFill} />
            <path d="M113 136 C131 142 141 166 142 198 L140 232 C130 235 121 230 119 218 C115 190 111 162 113 136 Z" fill="url(#char-shade)" />
            <path d="M142 198 L140 232" stroke={rimColor} strokeWidth={3} opacity={rimOpacity * 0.8} strokeLinecap="round" />
            <Hand x={129} y={238} rotate={-3} grip />
          </g>
        )}
        {pose === 'kick' && (
          <g transform={`rotate(${phase === undefined ? 0 : (phase - 0.5) * 14} 114 144)`}>
            <path d="M113 136 C95 132 75 138 59 152 L69 168 C85 158 101 154 111 154 Z" fill={pangsiFill} />
            <Hand x={61} y={162} rotate={65} grip />
          </g>
        )}
        {pose === 'build' && (
          <g transform={`rotate(${sway * 3} 116 146)`}>
            {showPlank && (
              <g>
                <rect x={156} y={130} width={104} height={24} rx={3} fill="#6B4630" transform="rotate(-6 156 142)" />
                <path d="M162 138 L254 128 M162 147 L254 137" stroke="#45301F" strokeWidth={2.2} opacity={0.7} strokeLinecap="round" />
                <path d="M158 132 L258 122" stroke={rimColor} strokeWidth={3} opacity={rimOpacity * 0.8} strokeLinecap="round" />
              </g>
            )}
            {/* lengan digulung saat membangun: lengan atas pangsi, bawah kulit */}
            <path d="M113 136 C128 132 142 134 152 140 L146 158 C134 152 122 152 111 154 Z" fill={pangsiFill} />
            <path d="M144 138 L154 142 L150 158 L140 154 Z" fill={t.pangsiShade} />
            <path d="M148 142 C158 144 167 148 174 152 L166 166 C157 160 149 156 142 154 Z" fill="url(#skin-grad)" />
            <Hand x={175} y={152} rotate={55} grip />
          </g>
        )}
        {pose === 'lead' && (
          <g transform={`rotate(${sway * -4.5} 118 142)`}>
            <path d="M113 136 C136 126 156 106 172 84 L186 96 C170 120 148 138 124 146 C114 144 109 141 113 136 Z" fill={pangsiFill} />
            <path d="M113 136 C136 126 156 106 172 84 L186 96 C170 120 148 138 124 146 C114 144 109 141 113 136 Z" fill="url(#char-shade)" />
            <path d="M172 84 C182 76 190 70 196 66 L204 78 C196 86 188 93 180 99 Z" fill="url(#skin-grad)" />
            <Hand x={202} y={72} rotate={-38} point />
          </g>
        )}
        {pose === 'bow' && (
          <g>
            {showBow && (
              <g>
                {/* gondewa bambu + jamparing (aset §C) */}
                <path d="M196 56 L132 152 L196 248" stroke="#E8DCC2" strokeWidth={2.2} fill="none" opacity={0.9} />
                <path d="M128 152 L234 152" stroke="#A98A5A" strokeWidth={3.6} strokeLinecap="round" />
                <path d="M234 152 L218 145 L222 152 L218 159 Z" fill="#5A5E5A" />
                <path d="M128 152 L142 142 L146 152 L142 162 Z" fill="#E8DCC2" />
                <path d="M196 56 C214 84 222 118 220 152 C222 186 214 220 196 248"
                  stroke="#A98A5A" strokeWidth={7.5} fill="none" strokeLinecap="round" />
                <path d="M196 56 C214 84 222 118 220 152 C222 186 214 220 196 248"
                  stroke="#C9A86A" strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.8} />
                <rect x={212} y={138} width={13} height={28} rx={5} fill="#6E5638" />
              </g>
            )}
            <path d="M113 136 C142 138 178 142 210 146 L208 162 C176 160 142 158 114 156 Z" fill={pangsiFill} />
            <path d="M113 136 C142 138 178 142 210 146" stroke={rimColor} strokeWidth={3} fill="none"
              opacity={rimOpacity * 0.8} strokeLinecap="round" />
            <Hand x={214} y={150} rotate={90} grip />
            <g transform={`translate(${sway * -3} 0)`}>
              <path d="M97 140 C84 154 78 172 80 190 L96 194 C97 176 101 158 108 146 Z" fill={pangsiFill} />
              <path d="M97 140 C84 154 78 172 80 190 L96 194 C97 176 101 158 108 146 Z" fill="#1E140C" opacity={0.3} />
              <path d="M82 186 C96 174 112 162 126 154 L134 166 C120 176 104 188 92 198 Z" fill={SKIN_DEEP} />
              <Hand x={134} y={158} rotate={-30} grip />
            </g>
          </g>
        )}
        {pose === 'walk' && walkArm(Math.PI, true)}
        {pose === 'propose' && (
          <g transform={`rotate(${sway * 2.2} 112 146)`}>
            <path d="M102 144 Q140 190 186 182" stroke={pangsiFill} strokeWidth={17} fill="none" strokeLinecap="round" />
            <path d="M102 144 Q140 190 186 182" stroke="#1E140C" strokeWidth={17} fill="none" strokeLinecap="round" opacity={0.28} />
            <path d="M118 142 Q156 176 194 168" stroke={pangsiFill} strokeWidth={18} fill="none" strokeLinecap="round" />
            <path d="M118 138 Q156 170 192 164" stroke={rimColor} strokeWidth={2.8} fill="none"
              opacity={rimOpacity * 0.65} strokeLinecap="round" />
            {showFlower && <Flower x={224} y={120} sx={193} sy={176} />}
            <Hand x={188} y={182} rotate={64} grip />
            <Hand x={196} y={168} rotate={72} grip />
          </g>
        )}
      </g>
    </>
  );

  return (
    <svg viewBox="0 0 260 430" width={width} height={height}
      style={{...themeVars(t), ...silStyle(silhouette, style)}} className={className}
      role="img" aria-label="Sangkuriang">
      <ThemeCtx.Provider value={t}>
        <CharDefs />
        <g transform={flip ? 'translate(260 0) scale(-1 1)' : undefined}>
          {child
            ? <g transform="translate(116 414.5) scale(0.8) translate(-116 -414.5)">{figure}</g>
            : figure}
        </g>
      </ThemeCtx.Provider>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* TUMANG — anjing kampung sedang, cokelat punggung hitam-cokelat,     */
/* dada/kaki krem, telinga setengah tegak, ekor melengkung (bible §4.5)*/
/* ------------------------------------------------------------------ */

export const Tumang: React.FC<CharacterProps & {tongue?: boolean; pose?: 'stand' | 'sit'}> = ({
  width = 280, height = 200, flip, style, className,
  rimColor = '#F0A24A', rimOpacity = 0.9, phase, silhouette,
  tongue = true, pose = 'stand',
}) => {
  const wag = cyc(phase) * 16;
  const headBob = phase === undefined ? 0 : Math.sin(phase * Math.PI * 2 + 0.9) * 2.6;
  const sit = pose === 'sit';
  const BODY = '#6E4A2F';
  const SADDLE = '#2E2119';
  const CREAM = '#D9C3A3';
  return (
    <svg viewBox="0 0 280 200" width={width} height={height}
      style={silStyle(silhouette, style)} className={className} role="img" aria-label="Tumang">
      <g transform={flip ? 'translate(280 0) scale(-1 1)' : undefined}>
        <g transform={`rotate(${wag} 64 92)`}>
          <path d="M62 90 C38 80 22 58 27 34 C36 27 47 38 51 55 C55 70 59 81 68 88 Z" fill={SADDLE} />
          <path d="M27 34 C36 27 47 38 51 55" stroke={rimColor} strokeWidth={3} fill="none"
            opacity={rimOpacity * 0.7} strokeLinecap="round" />
        </g>
        {sit ? (
          <g>
            <path d="M66 116 C70 82 104 58 150 54 C188 51 214 66 218 92 C221 116 206 136 178 144
                     L104 150 C80 148 63 136 66 116 Z" fill={BODY} />
            <path d="M70 104 C92 70 140 54 188 60 C170 76 120 88 84 112 C76 112 70 110 70 104 Z" fill={SADDLE} opacity={0.9} />
            <path d="M96 134 C130 146 176 142 206 124 C198 138 176 146 146 147 C120 148 102 143 96 134 Z" fill={CREAM} opacity={0.95} />
            <ellipse cx={92} cy={138} rx={34} ry={40} fill={BODY} />
            <ellipse cx={92} cy={138} rx={34} ry={40} fill="#1E140C" opacity={0.14} />
            <path d="M96 172 L140 172 C148 174 148 184 140 185 L98 185 Z" fill={CREAM} />
            <path d="M188 122 L204 122 L203 180 L190 180 Z" fill="#54382A" />
            <path d="M208 118 L226 118 L224 180 L210 180 Z" fill={BODY} />
            <path d="M206 172 L226 172 L225 184 L208 184 Z M188 172 L205 172 L204 184 L189 184 Z" fill={CREAM} />
          </g>
        ) : (
          <g>
            <path d="M84 128 L100 128 L98 180 L86 180 Z M188 128 L202 128 L201 180 L190 180 Z" fill="#54382A" />
            <path d="M60 86 C92 66 152 62 198 77 C216 83 222 98 215 114 C207 132 180 140 140 140
                     C100 140 66 130 54 111 C46 98 48 89 60 86 Z" fill={BODY} />
            <path d="M64 84 C96 65 154 61 198 76 C184 90 130 98 88 96 C74 94 64 90 64 84 Z" fill={SADDLE} opacity={0.92} />
            <path d="M72 122 C104 134 168 134 204 118 C196 132 170 140 140 140 C108 140 84 134 72 122 Z" fill={CREAM} opacity={0.95} />
            <path d="M66 122 C58 142 58 162 64 180 L80 180 C78 160 80 140 86 126 Z" fill={BODY} />
            <path d="M196 126 L214 126 L212 180 L198 180 Z" fill={BODY} />
            <path d="M62 170 L81 170 L81 182 L63 182 Z M196 170 L213 170 L212 182 L197 182 Z" fill={CREAM} />
          </g>
        )}
        <g transform={`translate(0 ${headBob}) rotate(${headBob * 0.7} 214 92)`}>
          <path d="M194 88 C197 60 215 42 237 44 C253 46 263 57 261 70 L277 80 C280 89 274 96 263 96
                   L245 98 C241 111 228 118 215 113 C201 108 192 100 194 88 Z" fill={BODY} />
          <path d="M200 66 C210 50 226 43 242 45 C234 56 218 64 204 72 Z" fill={SADDLE} opacity={0.9} />
          <path d="M245 98 C241 111 228 118 215 113 C222 104 233 99 245 98 Z" fill={CREAM} />
          {tongue && <path d="M252 99 C258 108 257 117 250 119 C244 115 244 106 248 99 Z" fill="#C47A6A" />}
          <ellipse cx={272} cy={84} rx={7} ry={5.5} fill="#17100C" />
          <path d="M248 97 Q260 95 268 90" stroke="#2E2119" strokeWidth={2.6} fill="none" strokeLinecap="round" />
          <circle cx={239} cy={65} r={4.6} fill="#17100C" />
          <circle cx={240.8} cy={63.2} r={1.7} fill="#F7F0DE" />
          <path d="M232 55 Q239 51 246 55" stroke={CREAM} strokeWidth={2.8} fill="none" strokeLinecap="round" />
          {/* telinga setengah tegak: satu tegak, satu terkulai */}
          <path d="M224 46 C222 32 228 20 238 16 C244 26 243 40 236 50 Z" fill={SADDLE} />
          <g transform={`rotate(${cyc(phase) * 5} 212 46)`}>
            <path d="M212 44 C200 50 196 72 203 92 C212 97 222 90 224 76 C226 59 222 46 212 44 Z" fill={SADDLE} />
            <path d="M210 54 C205 66 204 79 208 89" stroke={CREAM} strokeWidth={2.6} fill="none" strokeLinecap="round" opacity={0.8} />
          </g>
          <path d="M200 66 C208 50 224 43 240 45" stroke={rimColor} strokeWidth={3} fill="none"
            strokeLinecap="round" opacity={rimOpacity * 0.85} />
        </g>
        <path d={sit ? 'M72 104 C92 70 140 54 188 60' : 'M64 84 C96 65 154 61 198 76'}
          stroke={rimColor} strokeWidth={3.6} fill="none" strokeLinecap="round" opacity={rimOpacity} />
      </g>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* VILLAGER — DEPRECATED untuk cerita ini: bible melarang figuran      */
/* manusia (nol warga/kerumunan). Komponen dipertahankan agar API      */
/* lama tidak rusak; bila dipakai di cerita lain, isinya pakaian       */
/* polos rereng/gading, bukan motif referensi.                         */
/* ------------------------------------------------------------------ */

const VILLAGER_TOPS = ['#E8DCC2', '#D9C3A3', '#C9B48E', '#A9B078', '#8A5A33', '#7D8B5F'];
const seedPick = <T,>(arr: T[], seed: number) => arr[Math.abs(Math.floor(seed)) % arr.length];
const seedRand = (seed: number, salt: number) => {
  const v = Math.sin(seed * 127.1 + salt * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

export const Villager: React.FC<
  CharacterProps & {
    gender?: 'female' | 'male';
    pattern?: PatternId;
    headwrapPattern?: PatternId;
    seed?: number;
  }
> = ({
  width = 260, height = 430, flip, style, className,
  rimColor = '#F0A24A', rimOpacity = 0.85,
  face = 'profile', expression = 'neutral', phase, silhouette,
  gender = 'female', pattern, headwrapPattern, seed, theme,
}) => {
  const t = resolveTheme(gender === 'female' ? 'villager-f' : 'villager-m', theme);
  const topFill = pattern ? fillPattern(pattern)
    : seed === undefined ? 'url(#bible-tenun-gading)' : seedPick(VILLAGER_TOPS, seed);
  const scaleY = seed === undefined ? 1 : 0.93 + seedRand(seed, 3) * 0.12;
  const sway = cyc(phase);
  return (
    <svg viewBox="0 0 260 430" width={width} height={height}
      style={{...themeVars(t), ...silStyle(silhouette, style)}} className={className}
      role="img" aria-label="Figur latar">
      <ThemeCtx.Provider value={t}>
        <CharDefs />
        <g transform={flip ? 'translate(260 0) scale(-1 1)' : undefined}>
          <g transform={`translate(116 414.5) scale(1 ${scaleY}) translate(-116 -414.5)`}>
            {gender === 'female' ? (
              <g>
                <path d="M96 246 L137 246 C148 304 158 356 166 404 L60 404 C68 352 82 298 96 246 Z" fill="url(#bible-rereng)" />
                <path d="M96 246 L137 246 C148 304 158 356 166 404 L60 404 C68 352 82 298 96 246 Z" fill="url(#char-shade)" />
                <path d="M90 134 C82 172 86 208 96 240 L135 240 C141 206 139 166 127 136 C116 127 98 127 90 134 Z" fill={topFill} />
                <path d="M90 134 C82 172 86 208 96 240 L135 240 C141 206 139 166 127 136 C116 127 98 127 90 134 Z" fill="url(#char-shade)" />
              </g>
            ) : (
              <g>
                <path d="M92 254 L142 254 C146 292 147 326 146 356 L118 356 C116 332 113 310 111 294
                         C107 314 102 336 98 356 L72 356 C77 320 84 286 92 254 Z" fill={t.celanaColor} />
                <path d="M82 356 L98 356 L97 402 L84 402 Z M120 356 L140 356 L139 402 L121 402 Z" fill="url(#skin-grad)" />
                <path d="M89 134 C81 174 85 212 94 242 L134 242 C140 208 138 168 126 136 C115 127 97 127 89 134 Z" fill={topFill} />
                <path d="M89 134 C81 174 85 212 94 242 L134 242 C140 208 138 168 126 136 C115 127 97 127 89 134 Z" fill="url(#char-shade)" />
              </g>
            )}
            <BareFoot x={78} y={402} deep />
            <BareFoot x={106} y={402} />
            <g transform={`rotate(${sway * -3} 118 142)`}>
              <path d="M111 136 C127 141 136 163 138 191 L136 213 C127 216 118 211 116 199 C112 177 110 156 111 136 Z" fill={topFill} />
              <path d="M120 209 C128 207 135 211 135 219 L130 253 C124 257 117 253 117 244 C116 231 117 219 120 209 Z" fill="url(#skin-grad)" />
              <Hand x={123} y={255} rotate={-4} />
            </g>
            <Head variant={gender === 'female' ? 'villager-f' : 'villager-m'}
              rimColor={rimColor} rimOpacity={rimOpacity} headwrapPattern={headwrapPattern}
              face={face === 'front' || face === 'back' ? 'three-quarter' : face} expression={expression} headScale={1.12} />
          </g>
        </g>
      </ThemeCtx.Provider>
    </svg>
  );
};

/* ------------------------------------------------------------------ */
/* MAKHLUK HALUS — 5 bentuk dasar siluman pekerja samar (bible §4.6):  */
/* 1 tinggi ramping, 2 pendek gempal, 3 bertanduk kecil, 4 berekor,    */
/* 5 membungkuk berlengan panjang. Semi-transparan tepi berasap, mata  */
/* titik cahaya redup, tanpa wajah/mulut/taring. Bukan pocong/         */
/* kuntilanak/genderuwo. `seed` memilih bentuk bila `form` kosong,     */
/* jadi kerumunan scene otomatis bervariasi, nol duplikasi identik.    */
/* ------------------------------------------------------------------ */

export type SpiritPose = 'drift' | 'carry' | 'push';
export type SpiritForm = 1 | 2 | 3 | 4 | 5;

export const SpiritFigure: React.FC<{
  width?: number;
  height?: number;
  flip?: boolean;
  style?: CSSProperties;
  glowColor?: string;
  opacity?: number;
  pose?: SpiritPose;
  phase?: number;
  seed?: number;
  form?: SpiritForm;
  theme?: CharacterTheme;
  silhouette?: boolean;
}> = ({
  width = 90, height = 150, flip, style, glowColor = '#F0A24A',
  opacity = 1, pose = 'drift', phase, seed, form, theme, silhouette,
}) => {
  const robe = theme?.robeColor ?? '#2A4A52';
  const f: SpiritForm = form ?? (((seed === undefined ? 0 : Math.abs(Math.floor(seed))) % 5) + 1) as SpiritForm;
  const th = (phase ?? 0) * Math.PI * 2;
  const stepping = phase !== undefined && pose !== 'drift';
  const bob = phase === undefined ? 0 : pose === 'drift' ? Math.sin(th) * 3 : -2.2 * Math.abs(Math.sin(th));
  const foot = (off: number) => ({
    x: 45 + 11 * Math.sin(th + off),
    y: 143 - 5.5 * Math.max(0, Math.cos(th + off)),
  });
  const fA = foot(0);
  const fB = foot(Math.PI);
  /* proporsi per bentuk: [lebar badan, tinggi skala, kepala r, condong] */
  const shape = {
    1: {w: 15, sy: 1.08, head: 11, lean: 0},
    2: {w: 23, sy: 0.82, head: 13, lean: 0},
    3: {w: 18, sy: 1.0, head: 12, lean: 0},
    4: {w: 17, sy: 1.0, head: 11.5, lean: 2},
    5: {w: 19, sy: 0.94, head: 11, lean: 10},
  }[f];
  const cx = 45;
  const headCy = 34;
  const shoulderY = 52;
  const hipY = 104;
  const armLen = f === 5 ? 46 : 34;
  return (
    <svg viewBox="0 0 90 150" width={width} height={height}
      style={silStyle(silhouette, style)} role="img" aria-label="Makhluk halus">
      <defs>
        <radialGradient id="spirit-glow" cx="0.5" cy="0.42" r="0.55">
          <stop offset="0" stopColor={glowColor} stopOpacity="0.34" />
          <stop offset="0.55" stopColor={glowColor} stopOpacity="0.12" />
          <stop offset="1" stopColor={glowColor} stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform={flip ? 'translate(90 0) scale(-1 1)' : undefined} opacity={opacity}>
        <ellipse cx={45} cy={70} rx={43} ry={64} fill="url(#spirit-glow)" />
        {stepping && (
          <g fill={robe} opacity={0.85}>
            <path d={`M${fB.x - 3} 126 L${fB.x} ${fB.y - 3} L${fB.x + 9} ${fB.y} L${fB.x + 2} 128 Z`} opacity={0.75} />
            <path d={`M${fA.x - 3} 126 L${fA.x} ${fA.y - 3} L${fA.x + 10} ${fA.y} L${fA.x + 2} 128 Z`} />
          </g>
        )}
        <g transform={`translate(45 140) scale(1 ${shape.sy}) translate(-45 -140) translate(0 ${bob})`}>
          <g transform={`rotate(${(pose === 'push' ? 9 + cyc(phase) * 2.6 : 0) + shape.lean} 45 138)`}>
            {/* ekor bentuk 4 */}
            {f === 4 && (
              <path d={`M${cx - shape.w + 4} 108 C18 116 10 130 14 144 C24 138 34 128 40 116 Z`}
                fill={robe} opacity={0.8} />
            )}
            {/* kaki samar di bawah badan (drift: kelim berasap) */}
            {pose === 'drift' ? (
              <path d={`M${cx - shape.w} ${hipY} C${cx - shape.w - 3} 122 ${cx - 8} 134 ${cx - 12} 142
                        C${cx - 4} 136 ${cx + 2} 140 ${cx + 7} 134 C${cx + 12} 140 ${cx + shape.w} 138 ${cx + shape.w + 2} 128
                        C${cx + shape.w + 2} 118 ${cx + shape.w} ${hipY} ${cx + shape.w - 3} ${hipY - 8}
                        L${cx - shape.w + 3} ${hipY - 8} Z`} fill={robe} opacity={0.78} />
            ) : (
              <g fill={robe} opacity={0.88}>
                <path d={`M${cx - 13} ${hipY - 6} L${cx - 3} ${hipY - 6} L${cx - 5} 140 L${cx - 14} 140 Z`} opacity={0.8} />
                <path d={`M${cx + 3} ${hipY - 6} L${cx + 13} ${hipY - 6} L${cx + 15} 140 L${cx + 5} 140 Z`} />
              </g>
            )}
            {/* torso manusiawi samar, tepi berasap (lapis alpha luar) */}
            <path d={`M${cx - shape.w - 3} ${shoulderY} C${cx - shape.w - 5} 76 ${cx - shape.w - 2} 96 ${cx - shape.w + 2} ${hipY + 4}
                      L${cx + shape.w - 2} ${hipY + 4} C${cx + shape.w + 2} 96 ${cx + shape.w + 5} 76 ${cx + shape.w + 3} ${shoulderY}
                      C${cx + 10} ${shoulderY - 9} ${cx - 10} ${shoulderY - 9} ${cx - shape.w - 3} ${shoulderY} Z`}
              fill={robe} opacity={0.38} />
            <path d={`M${cx - shape.w} ${shoulderY} C${cx - shape.w - 2} 76 ${cx - shape.w + 1} 96 ${cx - shape.w + 4} ${hipY}
                      L${cx + shape.w - 4} ${hipY} C${cx + shape.w - 1} 96 ${cx + shape.w + 2} 76 ${cx + shape.w} ${shoulderY}
                      C${cx + 9} ${shoulderY - 8} ${cx - 9} ${shoulderY - 8} ${cx - shape.w} ${shoulderY} Z`}
              fill={robe} opacity={0.88} />
            {/* kepala bulat samar, tanpa wajah */}
            <circle cx={cx + (f === 5 ? 7 : 2)} cy={headCy} r={shape.head + 2.5} fill={robe} opacity={0.38} />
            <circle cx={cx + (f === 5 ? 7 : 2)} cy={headCy} r={shape.head} fill={robe} opacity={0.92} />
            {f === 3 && (
              <g stroke={robe} strokeWidth={4.4} fill="none" strokeLinecap="round" opacity={0.92}>
                <path d={`M${cx - 6} ${headCy - 9} C${cx - 11} ${headCy - 17} ${cx - 10} ${headCy - 22} ${cx - 5} ${headCy - 26}`} />
                <path d={`M${cx + 10} ${headCy - 9} C${cx + 15} ${headCy - 17} ${cx + 14} ${headCy - 22} ${cx + 9} ${headCy - 26}`} />
              </g>
            )}
            {/* mata titik cahaya redup */}
            <circle cx={cx + (f === 5 ? 12 : 7)} cy={headCy + 1} r={2.5} fill="#CFE4DC" />
            <circle cx={cx + (f === 5 ? 3 : -2)} cy={headCy + 1} r={2.1} fill="#CFE4DC" opacity={0.85} />
            {/* rim obor sisi kanan */}
            <path d={`M${cx + shape.w} ${shoulderY} C${cx + shape.w + 2} 76 ${cx + shape.w - 1} 96 ${cx + shape.w - 4} ${hipY}`}
              fill="none" stroke={glowColor} strokeWidth={2.4} opacity={0.75} strokeLinecap="round" />

            {pose === 'drift' && (
              <g stroke={robe} strokeLinecap="round" fill="none" opacity={0.9}>
                <path d={`M${cx - shape.w + 3} ${shoulderY + 6} C${cx - shape.w - 4} ${shoulderY + 22} ${cx - shape.w - 2} ${shoulderY + armLen - 6} ${cx - shape.w + 3} ${shoulderY + armLen}`}
                  strokeWidth={8.5} />
                <path d={`M${cx + shape.w - 3} ${shoulderY + 6} C${cx + shape.w + 5} ${shoulderY + 20} ${cx + shape.w + 4} ${shoulderY + armLen - 8} ${cx + shape.w} ${shoulderY + armLen - 2}`}
                  strokeWidth={8.5} />
              </g>
            )}
            {pose === 'carry' && (
              <g>
                <g transform={`rotate(${-6 + cyc(phase) * 2} 45 30)`}>
                  <rect x={4} y={20} width={82} height={17} rx={8} fill="#6B4630" />
                  <rect x={4} y={20} width={82} height={6} rx={3} fill="#8A5F3D" opacity={0.75} />
                  <ellipse cx={85} cy={28.5} rx={6} ry={8.5} fill="#8A5F3D" />
                  <ellipse cx={85} cy={28.5} rx={3} ry={4.6} fill="none" stroke="#45301F" strokeWidth={1.6} />
                  <path d="M14 31 H72" stroke="#45301F" strokeWidth={2} opacity={0.55} strokeLinecap="round" />
                </g>
                <g stroke={robe} strokeLinecap="round" fill="none" opacity={0.94}>
                  <path d={`M${cx - shape.w + 4} ${shoulderY + 8} C30 52 31 42 36 35`} strokeWidth={8.5} />
                  <path d={`M${cx + shape.w - 4} ${shoulderY + 8} C60 50 63 40 64 31`} strokeWidth={8.5} />
                </g>
                <circle cx={37} cy={35} r={5.2} fill={robe} />
                <circle cx={64} cy={30} r={5.2} fill={robe} />
                <path d="M33 32 Q37 36 41 32 M60 27 Q64 31 68 27" stroke="#CFE4DC" strokeWidth={1.5}
                  fill="none" opacity={0.55} strokeLinecap="round" />
              </g>
            )}
            {pose === 'push' && (
              <g stroke={robe} strokeLinecap="round" fill="none" opacity={0.94}>
                <path d={`M${cx + shape.w - 6} ${shoulderY + 14} C66 66 76 70 84 74`} strokeWidth={8.5} opacity={0.8} />
                <path d={`M${cx + shape.w - 4} ${shoulderY + 6} C68 56 78 58 86 60`} strokeWidth={9} />
              </g>
            )}
            {pose === 'push' && (
              <g fill={robe}>
                <ellipse cx={87} cy={61} rx={4} ry={7} />
                <ellipse cx={85} cy={75} rx={4} ry={6.4} opacity={0.85} />
              </g>
            )}
          </g>
        </g>
      </g>
    </svg>
  );
};
