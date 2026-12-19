import {palette} from './palette';

/**
 * Pola batik geometris diamond khas referensi: diamond besar berlapis,
 * titik pusat, motif kecil di sudut-sudut ubin. Render <Patterns/> sekali
 * di dalam <svg> mana pun (atau biarkan komponen karakter menyertakannya),
 * lalu pakai fill={fillPattern('batik-orange-teal')}.
 *
 * Ronde 2 menambah tekstil Sunda yang lebih kaya (mega mendung, daun,
 * lereng diagonal, songket emas, bunga, ikat garis) + tekstur set
 * (bilik bambu, batu bendungan). Semua id ronde 1 dipertahankan persis.
 */
export type PatternId =
  | 'batik-orange-teal'
  | 'batik-magenta-purple'
  | 'batik-gold-brown'
  | 'batik-teal-cream'
  | 'batik-pink-orange'
  | 'kawung-magenta'
  | 'diamond-band'
  | 'woven'
  | 'wood-planks'
  | 'thatch-lines'
  // --- ronde 2 ---
  | 'batik-megamendung'
  | 'batik-daun'
  | 'batik-lereng'
  | 'songket-gold'
  | 'batik-bunga'
  | 'ikat-stripes'
  | 'bamboo-weave'
  | 'stone-wall';

export const fillPattern = (id: PatternId) => `url(#${id})`;

type DiamondTileProps = {
  id: PatternId;
  bg: string;
  line: string;
  inner: string;
  dot: string;
  size?: number;
};

/** Satu ubin diamond berlapis (motif utama pakaian di referensi). */
const DiamondTile: React.FC<DiamondTileProps> = ({id, bg, line, inner, dot, size = 38}) => {
  const s = size;
  const c = s / 2;
  return (
    <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
      <rect width={s} height={s} fill={bg} />
      {/* motif sudut (seperempat diamond di tiap pojok) */}
      {[
        [0, 0],
        [s, 0],
        [0, s],
        [s, s],
      ].map(([x, y], i) => (
        <g key={i}>
          <path
            d={`M ${x} ${y - s * 0.3} L ${x + s * 0.3} ${y} L ${x} ${y + s * 0.3} L ${x - s * 0.3} ${y} Z`}
            fill="none"
            stroke={line}
            strokeWidth={2.4}
            opacity={0.85}
          />
          <circle cx={x} cy={y} r={2.6} fill={dot} />
        </g>
      ))}
      {/* diamond utama berlapis */}
      <path
        d={`M ${c} ${c - s * 0.44} L ${c + s * 0.44} ${c} L ${c} ${c + s * 0.44} L ${c - s * 0.44} ${c} Z`}
        fill="none"
        stroke={line}
        strokeWidth={2.6}
        opacity={0.9}
      />
      <path
        d={`M ${c} ${c - s * 0.3} L ${c + s * 0.3} ${c} L ${c} ${c + s * 0.3} L ${c - s * 0.3} ${c} Z`}
        fill={inner}
        stroke={line}
        strokeWidth={1.6}
      />
      <path
        d={`M ${c} ${c - s * 0.15} L ${c + s * 0.15} ${c} L ${c} ${c + s * 0.15} L ${c - s * 0.15} ${c} Z`}
        fill={bg}
        stroke={line}
        strokeWidth={1.3}
        opacity={0.95}
      />
      {/* isian titik halus di antara lapisan diamond (tekstur batik rapat) */}
      {[
        [c, c - s * 0.37],
        [c, c + s * 0.37],
        [c - s * 0.37, c],
        [c + s * 0.37, c],
      ].map(([x, y], i) => (
        <circle key={`f${i}`} cx={x} cy={y} r={1.7} fill={dot} opacity={0.8} />
      ))}
      <circle cx={c} cy={c} r={3.2} fill={dot} />
      {/* titik pengisi di sisi-sisi */}
      {[
        [c, 0],
        [c, s],
        [0, c],
        [s, c],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={2} fill={dot} opacity={0.85} />
      ))}
    </pattern>
  );
};

/** Semua definisi pola. Aman dirender berkali-kali (id identik). */
export const Patterns: React.FC = () => (
  <defs>
    <DiamondTile
      id="batik-orange-teal"
      bg={palette.orange}
      line={palette.motifCream}
      inner={palette.shadowPlum}
      dot={palette.motifCream}
    />
    <DiamondTile
      id="batik-magenta-purple"
      bg={palette.redCloth}
      line={palette.motifCream}
      inner={palette.shadowPlum}
      dot={palette.goldLight}
    />
    <DiamondTile
      id="batik-gold-brown"
      bg={palette.amber}
      line={palette.motifCream}
      inner={palette.shadowPlum}
      dot={palette.motifCream}
    />
    <DiamondTile
      id="batik-teal-cream"
      bg={palette.teal}
      line={palette.motifCream}
      inner="#1E394F"
      dot={palette.motifGold}
    />
    <DiamondTile
      id="batik-pink-orange"
      bg={palette.pink}
      line={palette.motifCream}
      inner="#B94C60"
      dot={palette.motifCream}
    />

    {/* Kawung: lingkaran tumpang tindih */}
    <pattern id="kawung-magenta" width="44" height="44" patternUnits="userSpaceOnUse">
      <rect width="44" height="44" fill={palette.purple} />
      {[
        [0, 0],
        [44, 0],
        [0, 44],
        [44, 44],
        [22, 22],
      ].map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={15} fill="none" stroke={palette.motifCream} strokeWidth={2.4} opacity={0.85} />
          <circle cx={x} cy={y} r={8} fill="none" stroke={palette.motifGold} strokeWidth={1.8} opacity={0.9} />
          <circle cx={x} cy={y} r={2.6} fill={palette.motifCream} />
        </g>
      ))}
    </pattern>

    {/* Pita diamond untuk tepi kain / lis (seperti lis meja pasar di referensi) */}
    <pattern id="diamond-band" width="40" height="40" patternUnits="userSpaceOnUse">
      <rect width="40" height="40" fill={palette.counter} />
      <path d="M20 4 L36 20 L20 36 L4 20 Z" fill="none" stroke={palette.motifGold} strokeWidth={2.6} />
      <path d="M20 12 L28 20 L20 28 L12 20 Z" fill="none" stroke={palette.motifCream} strokeWidth={1.8} opacity={0.85} />
      <circle cx="20" cy="20" r="2.4" fill={palette.goldLight} />
    </pattern>

    {/* Anyaman keranjang */}
    <pattern id="woven" width="26" height="18" patternUnits="userSpaceOnUse">
      <rect width="26" height="18" fill="#C2794D" />
      <path d="M0 9 H26 M6.5 0 V9 M19.5 9 V18" stroke="#9F543B" strokeWidth={3} />
      <path d="M0 1.5 H26 M0 16.5 H26" stroke="#D89A68" strokeWidth={2} />
    </pattern>

    {/* Papan kayu perahu / bendungan */}
    <pattern id="wood-planks" width="90" height="34" patternUnits="userSpaceOnUse">
      <rect width="90" height="34" fill={palette.hull} />
      <rect y="0" width="90" height="4" fill="#7B3640" opacity={0.7} />
      <rect y="30" width="90" height="4" fill={palette.woodDark} />
      <path d="M30 4 V30 M68 4 V30" stroke={palette.woodDark} strokeWidth={2.4} opacity={0.7} />
      <path d="M6 14 q14 -3 26 0 M44 22 q14 -3 26 0" stroke={palette.woodDark} strokeWidth={1.6} fill="none" opacity={0.5} />
    </pattern>

    {/* Garis ijuk atap */}
    <pattern id="thatch-lines" width="16" height="22" patternUnits="userSpaceOnUse">
      <rect width="16" height="22" fill={palette.thatch} />
      <path d="M3 0 L1 22 M8 0 L7 22 M13 0 L14 22" stroke={palette.thatchDark} strokeWidth={2.2} />
      <path d="M5 0 L4 22 M11 0 L11 22" stroke="#96755A" strokeWidth={1.4} opacity={0.7} />
    </pattern>

    {/* ================= RONDE 2: tekstil Sunda kaya ================= */}

    {/* Mega mendung (Cirebon/Sunda): awan berlapis bergelombang */}
    <pattern id="batik-megamendung" width="72" height="44" patternUnits="userSpaceOnUse">
      <rect width="72" height="44" fill={palette.tealDeep} />
      {[
        [0, 8],
        [72, 8],
        [36, 30],
        [0, 52],
        [72, 52],
      ].map(([x, y], i) => (
        <g key={i} fill="none" strokeLinecap="round">
          <path
            d={`M ${x - 30} ${y + 12} C ${x - 22} ${y - 8} ${x - 6} ${y - 12} ${x + 2} ${y - 2}
                C ${x + 8} ${y - 12} ${x + 24} ${y - 10} ${x + 30} ${y + 10}`}
            stroke={palette.tealLight}
            strokeWidth={5}
            opacity={0.85}
          />
          <path
            d={`M ${x - 22} ${y + 10} C ${x - 16} ${y - 2} ${x - 4} ${y - 5} ${x + 2} ${y + 2}
                C ${x + 7} ${y - 5} ${x + 18} ${y - 4} ${x + 22} ${y + 8}`}
            stroke={palette.motifCream}
            strokeWidth={2.6}
            opacity={0.9}
          />
          <circle cx={x + 2} cy={y + 8} r={2.4} fill={palette.motifGold} stroke="none" />
        </g>
      ))}
      <circle cx={18} cy={40} r={1.8} fill={palette.motifCream} opacity={0.8} />
      <circle cx={54} cy={18} r={1.8} fill={palette.motifCream} opacity={0.8} />
    </pattern>

    {/* Daun/ranting: sulur daun kecil di atas dasar hijau-teal */}
    <pattern id="batik-daun" width="48" height="48" patternUnits="userSpaceOnUse">
      <rect width="48" height="48" fill="#3E5C4B" />
      {[
        [12, 14, -30],
        [36, 10, 24],
        [24, 32, -12],
        [6, 40, 30],
        [42, 38, -36],
      ].map(([x, y, r], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
          <path d="M0 -11 C7 -5 7 5 0 12 C-7 5 -7 -5 0 -11 Z" fill={palette.greenLeaf} opacity={0.95} />
          <path d="M0 -9 V10" stroke={palette.motifCream} strokeWidth={1.6} opacity={0.85} />
          <path d="M0 -3 L4 -6 M0 2 L-4 -1 M0 6 L4 3" stroke={palette.motifCream} strokeWidth={1.2} opacity={0.7} />
        </g>
      ))}
      <circle cx={24} cy={6} r={2} fill={palette.motifGold} />
      <circle cx={4} cy={26} r={2} fill={palette.motifCream} opacity={0.85} />
      <circle cx={44} cy={24} r={2} fill={palette.motifCream} opacity={0.85} />
    </pattern>

    {/* Lereng: pita diagonal bergelombang + diamond kecil (kain pinggang/sarung) */}
    <pattern id="batik-lereng" width="56" height="56" patternUnits="userSpaceOnUse" patternTransform="rotate(38)">
      <rect width="56" height="56" fill={palette.magenta} />
      <rect y={0} width={56} height={13} fill={palette.purpleDeep} opacity={0.85} />
      <rect y={28} width={56} height={13} fill={palette.purpleDeep} opacity={0.85} />
      <path d="M0 13 Q14 7 28 13 T56 13 M0 41 Q14 35 28 41 T56 41" stroke={palette.motifGold} strokeWidth={2.4} fill="none" />
      {[14, 42].map((x) => (
        <g key={x}>
          <path d={`M${x} 15 L${x + 6} 21 L${x} 27 L${x - 6} 21 Z`} fill="none" stroke={palette.motifCream} strokeWidth={1.8} />
          <circle cx={x} cy={21} r={1.8} fill={palette.motifGold} />
          <path d={`M${x} 43 L${x + 6} 49 L${x} 55 L${x - 6} 49 Z`} fill="none" stroke={palette.motifCream} strokeWidth={1.8} />
          <circle cx={x} cy={49} r={1.8} fill={palette.motifGold} />
        </g>
      ))}
    </pattern>

    {/* Songket: benang emas diamond di atas plum dalam (kain mewah/finale) */}
    <pattern id="songket-gold" width="44" height="44" patternUnits="userSpaceOnUse">
      <rect width="44" height="44" fill={palette.purpleDeep} />
      {[
        [0, 0],
        [44, 0],
        [0, 44],
        [44, 44],
        [22, 22],
      ].map(([x, y], i) => (
        <g key={i}>
          <path
            d={`M ${x} ${y - 15} L ${x + 15} ${y} L ${x} ${y + 15} L ${x - 15} ${y} Z`}
            fill="none"
            stroke={palette.gold}
            strokeWidth={2.6}
          />
          <path
            d={`M ${x} ${y - 8} L ${x + 8} ${y} L ${x} ${y + 8} L ${x - 8} ${y} Z`}
            fill={palette.magenta}
            stroke={palette.goldLight}
            strokeWidth={1.5}
          />
          <circle cx={x} cy={y} r={2.2} fill={palette.goldLight} />
        </g>
      ))}
      {[
        [22, 0],
        [22, 44],
        [0, 22],
        [44, 22],
      ].map(([x, y], i) => (
        <circle key={`s${i}`} cx={x} cy={y} r={1.9} fill={palette.gold} opacity={0.9} />
      ))}
    </pattern>

    {/* Bunga: kembang kecil bertitik di atas dasar pink-oranye */}
    <pattern id="batik-bunga" width="52" height="52" patternUnits="userSpaceOnUse">
      <rect width="52" height="52" fill={palette.pink} />
      {[
        [14, 16],
        [40, 42],
        [40, -10],
        [-12, 42],
      ].map(([x, y], i) => (
        <g key={i}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse
              key={a}
              cx={x + Math.cos((a * Math.PI) / 180) * 7}
              cy={y + Math.sin((a * Math.PI) / 180) * 7}
              rx={5.4}
              ry={3.6}
              fill={palette.motifCream}
              opacity={0.92}
              transform={`rotate(${a} ${x + Math.cos((a * Math.PI) / 180) * 7} ${y + Math.sin((a * Math.PI) / 180) * 7})`}
            />
          ))}
          <circle cx={x} cy={y} r={3.4} fill={palette.amber} />
          <circle cx={x} cy={y} r={1.5} fill={palette.magenta} />
        </g>
      ))}
      <circle cx={40} cy={14} r={2} fill={palette.motifCream} opacity={0.85} />
      <circle cx={14} cy={42} r={2} fill={palette.motifCream} opacity={0.85} />
      <path d="M26 30 q4 -6 10 -6 M26 30 q-6 -3 -10 1" stroke={palette.greenLeaf} strokeWidth={2.2} fill="none" strokeLinecap="round" />
    </pattern>

    {/* Ikat garis: pita tenun horizontal berjenjang (kain bahu/ikat kepala) */}
    <pattern id="ikat-stripes" width="40" height="36" patternUnits="userSpaceOnUse">
      <rect width="40" height="36" fill={palette.amber} />
      <rect y={4} width={40} height={6} fill={palette.magenta} />
      <rect y={14} width={40} height={3} fill={palette.motifCream} />
      <rect y={21} width={40} height={8} fill={palette.teal} />
      <rect y={32} width={40} height={2.6} fill={palette.motifCream} />
      {[6, 18, 30].map((x) => (
        <path key={x} d={`M${x} 21 L${x + 4} 25 L${x} 29 L${x - 4} 25 Z`} fill={palette.motifCream} opacity={0.9} />
      ))}
      <path d="M0 7 H40" stroke={palette.goldLight} strokeWidth={1.4} strokeDasharray="4 3" />
    </pattern>

    {/* Bilik bambu: dinding anyaman pondok hutan */}
    <pattern id="bamboo-weave" width="44" height="44" patternUnits="userSpaceOnUse">
      <rect width="44" height="44" fill="#8A6A52" />
      <rect x={0} y={0} width={22} height={11} fill="#9A7A5C" />
      <rect x={22} y={11} width={22} height={11} fill="#9A7A5C" />
      <rect x={0} y={22} width={22} height={11} fill="#9A7A5C" />
      <rect x={22} y={33} width={22} height={11} fill="#9A7A5C" />
      <path
        d="M0 0 H44 M0 11 H44 M0 22 H44 M0 33 H44 M22 0 V11 M0 11 V22 M44 11 V22 M22 22 V33 M0 33 V44 M44 33 V44 M22 33 V44"
        stroke="#5E4634"
        strokeWidth={2.4}
      />
      <path d="M3 5.5 H19 M25 16.5 H41 M3 27.5 H19 M25 38.5 H41" stroke="#B08D68" strokeWidth={1.6} opacity={0.8} />
    </pattern>

    {/* Batu bendungan: susunan batu bulat berlis rim */}
    <pattern id="stone-wall" width="92" height="64" patternUnits="userSpaceOnUse">
      <rect width="92" height="64" fill="#3A2E42" />
      {[
        [20, 18, 19],
        [58, 14, 16],
        [86, 22, 15],
        [38, 44, 20],
        [76, 48, 18],
        [4, 50, 15],
      ].map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={['#5D5665', '#66586E', '#4E4445'][i % 3]} />
          <path
            d={`M ${x - r * 0.62} ${y - r * 0.4} Q ${x} ${y - r * 0.92} ${x + r * 0.62} ${y - r * 0.4}`}
            stroke={palette.rim}
            strokeWidth={2.6}
            fill="none"
            opacity={0.4}
            strokeLinecap="round"
          />
        </g>
      ))}
    </pattern>
  </defs>
);
