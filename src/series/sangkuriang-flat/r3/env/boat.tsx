import React, {useId} from 'react';
import {DAY_LIGHT, EnvProps, litSide, seededRand, smoothOpen, tone, useEnvFrame} from './types';
import {ContactShadow} from './trees';
import {Rock} from './rocks';

/**
 * Perahu raksasa Sangkuriang (riset 03 §7): lambung lesung/papan hybrid
 * satu pohon raksasa, lunas melengkung naik di haluan+buritan (linggi),
 * papan horizontal berserat + rusuk terlihat di bagian belum selesai,
 * TANPA layar/anjungan/naga/kemudi Eropa. Siluet terbaliknya = profil
 * Tangkuban Parahu. Origin = tengah lunas bawah. Satuan: panjang ±860,
 * tinggi lambung ±240 (manusia ±1/8–1/10 tinggi lambung di hook).
 */

export const PerahuRaksasa: React.FC<EnvProps & {
  /** 0 = rangka rusuk saja, 1 = lambung papan selesai */
  progress?: number;
  /** miring derajat (ditendang/terbalik dianimasikan scene) */
  tilt?: number;
}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, contactShadow = true, opacity = 1,
  progress = 1, tilt = 0,
}) => {
  const id = useId().replace(/:/g, '');
  const rnd = seededRand(seed * 181);
  const s = litSide(light);
  // Profil lambung: linggi haluan kanan naik lancip, buritan kiri dipapas naik
  const hull = 'M-430,-196 Q-438,-118 -392,-62 Q-300,-8 -120,2 Q120,10 300,-34 Q398,-72 434,-168 Q442,-206 424,-228 Q396,-196 330,-158 Q180,-96 -40,-88 Q-260,-84 -372,-138 Q-414,-162 -430,-196 Z';
  const planks = Array.from({length: 6}, (_, i) => {
    const t = i / 5;
    const yy = -196 + t * 182;
    return smoothOpen([
      [-424 + t * 46, yy + 26], [-260, yy + 44 - t * 8], [0, yy + 50 - t * 6],
      [260, yy + 34 - t * 14], [424 - t * 30, yy - 6 + t * 30],
    ]);
  });
  const ribs = Array.from({length: 13}, (_, i) => {
    const t = i / 12;
    const rx = -386 + t * 772;
    const topY = -196 + Math.sin(t * Math.PI) * 66 - Math.abs(t - 0.5) * 26;
    const botY = -6 - Math.sin(t * Math.PI) * 4 + Math.abs(t - 0.5) * 44;
    return {rx, topY, botY, done: t < progress};
  });
  const grain = Array.from({length: 42}, () => ({
    gx: -400 + rnd() * 800, gy: -190 + rnd() * 170, len: 26 + rnd() * 66, lit: rnd(),
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) rotate(${tilt})`} opacity={opacity}>
      <defs>
        <linearGradient id={`hull${id}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={tone('#7A5638', light, 0.55)} />
          <stop offset="45%" stopColor={tone('#5E4230', light, 0.05)} />
          <stop offset="100%" stopColor={tone('#3A2A1E', light, -0.55)} />
        </linearGradient>
        <clipPath id={`hullc${id}`}><path d={hull} /></clipPath>
      </defs>
      {contactShadow && <ContactShadow w={420} light={light} opacity={0.42} />}

      {/* Rusuk rangka (terlihat penuh saat progress rendah) */}
      {ribs.map((r, i) => (
        <path
          key={i}
          d={`M${r.rx},${r.botY} Q${r.rx + 16},${(r.topY + r.botY) / 2} ${r.rx + 6},${r.topY}`}
          fill="none" stroke={tone('#8A6F4A', light, r.done ? -0.2 : 0.55)} strokeWidth={11} strokeLinecap="round"
          opacity={r.done ? 0.35 : 0.95}
        />
      ))}
      {/* Lunas */}
      <path d={smoothOpen([[-428, -188], [-360, -66], [-140, -2], [140, 4], [330, -48], [430, -196]])} fill="none" stroke={tone('#4A3424', light, -0.2)} strokeWidth={17} strokeLinecap="round" />

      {/* Papan lambung sejauh progress (clip per fraksi panjang) */}
      <g clipPath={`url(#hullc${id})`}>
        <rect x={-446} y={-240} width={892 * Math.max(0.02, progress)} height={258} fill={`url(#hull${id})`} />
        <g fill="none" strokeLinecap="round">
          {planks.map((d, i) => (
            <g key={i}>
              <path d={d} stroke={tone('#2E2118', light, -0.45)} strokeWidth={4.6} opacity={0.75} />
              <path d={d} transform="translate(0 -5)" stroke={tone('#9A7B52', light, 0.8)} strokeWidth={2.2} opacity={0.55} />
            </g>
          ))}
          {grain.map((g, i) => (
            <path key={i} d={`M${g.gx},${g.gy} q${g.len / 2},${(rnd() - 0.5) * 7} ${g.len},0`} stroke={g.lit > 0.5 ? tone('#9A7B52', light, 0.65) : tone('#33251A', light, -0.35)} strokeWidth={2} opacity={0.5} />
          ))}
        </g>
        {/* Sisi terang/gelap besar mengikuti key */}
        <rect x={s > 0 ? 60 : -446} y={-240} width={386} height={258} fill={light.key.color} opacity={0.13 * light.key.intensity} />
        <rect x={s > 0 ? -446 : 60} y={-240} width={386} height={258} fill="#0B141C" opacity={0.3 + light.ambient * 0.25} />
        {/* Garis air/lumut di lunas */}
        <path d={smoothOpen([[-380, -44], [-160, -8], [120, -4], [330, -44]])} fill="none" stroke={tone('#4E6B3A', light, -0.1)} strokeWidth={9} opacity={0.55} strokeLinecap="round" />
      </g>
      <path d={hull} fill="none" stroke={tone('#2A1E12', light, -0.4)} strokeWidth={4} opacity={0.8} />

      {/* Bibir lambung + papan belum terpasang di ujung progress */}
      <path d={smoothOpen([[-430, -196], [-320, -128], [-60, -90], [220, -112], [424, -228]])} fill="none" stroke={tone('#9A7B52', light, 0.85)} strokeWidth={9} strokeLinecap="round" />
      {progress < 0.98 && (
        <g transform={`translate(${-446 + 892 * progress} -128) rotate(-24)`}>
          <rect x={-12} y={-96} width={26} height={196} rx={6} fill={tone('#8A6F4A', light, 0.6)} stroke={tone('#4A3424', light, -0.3)} strokeWidth={3} />
          {Array.from({length: 6}, (_, i) => (
            <line key={i} x1={-6} y1={-80 + i * 32} x2={8} y2={-74 + i * 32} stroke={tone('#5E4630', light, -0.2)} strokeWidth={2.2} opacity={0.7} />
          ))}
        </g>
      )}
      {/* Pasak kayu deretan papan atas */}
      {Array.from({length: 15}, (_, i) => {
        const t = i / 14;
        if (t > progress) return null;
        const px = -396 + t * 792;
        const py = -168 + Math.sin(t * Math.PI) * 52;
        return <circle key={i} cx={px} cy={py} r={4.6} fill={tone('#33251A', light, -0.3)} opacity={0.85} />;
      })}
    </g>
  );
};

/** Perancah pembangunan: tiang bambu berikat + papan pijakan bertingkat. */
export const Scaffold: React.FC<EnvProps & {width?: number; levels?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, contactShadow = true, opacity = 1,
  width = 520, levels = 3,
}) => {
  const rnd = seededRand(seed * 191);
  const poles = Array.from({length: 6}, (_, i) => ({
    px: -width / 2 + (i / 5) * width, h: 150 + levels * 74 + (rnd() - 0.5) * 26,
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={width * 0.54} light={light} opacity={0.3} />}
      {poles.map((p, i) => (
        <g key={i}>
          <path d={`M${p.px - 7},0 L${p.px - 5},${-p.h} L${p.px + 5},${-p.h} L${p.px + 7},0 Z`} fill={tone(i % 2 ? '#7E9A56' : '#6E8B4E', light, 0.1)} />
          {Array.from({length: 5}, (_, j) => (
            <path key={j} d={`M${p.px - 7},${-p.h * (j + 1) / 6} Q${p.px},${-p.h * (j + 1) / 6 + 4} ${p.px + 7},${-p.h * (j + 1) / 6}`} stroke={tone('#4E6B38', light, -0.3)} strokeWidth={2.6} fill="none" />
          ))}
          <path d={`M${p.px},${-p.h * 0.52} L${p.px + (i % 2 ? -58 : 58)},0`} stroke={tone('#5E7D46', light, -0.2)} strokeWidth={6} strokeLinecap="round" />
        </g>
      ))}
      {Array.from({length: levels}, (_, lv) => {
        const ly = -118 - lv * 86;
        return (
          <g key={lv}>
            <rect x={-width / 2 - 16} y={ly} width={width + 32} height={11} rx={4} fill={tone('#8A6F4A', light, 0.45)} />
            {Array.from({length: 9}, (_, i) => (
              <line key={i} x1={-width / 2 + i * width / 8} y1={ly + 1} x2={-width / 2 + i * width / 8} y2={ly + 10} stroke={tone('#5E4630', light, -0.3)} strokeWidth={2.4} opacity={0.7} />
            ))}
            {poles.map((p, i) => (
              <g key={i} stroke={tone('#4A3826', light, -0.25)} strokeWidth={3.4}>
                <line x1={p.px - 10} y1={ly - 7} x2={p.px + 10} y2={ly + 16} />
                <line x1={p.px + 10} y1={ly - 7} x2={p.px - 10} y2={ly + 16} />
              </g>
            ))}
          </g>
        );
      })}
      {/* Tali + papan terangkat */}
      <g>
        <line x1={width * 0.3} y1={-150 - levels * 74} x2={width * 0.3} y2={-196} stroke={tone('#8A7A5E', light, 0.2)} strokeWidth={3} />
        <g transform={`translate(${width * 0.3} -168) rotate(7)`}>
          <rect x={-86} y={-11} width={172} height={22} rx={5} fill={tone('#9A7B52', light, 0.55)} stroke={tone('#5E4630', light, -0.3)} strokeWidth={3} />
          {Array.from({length: 5}, (_, i) => (
            <line key={i} x1={-70 + i * 34} y1={-4} x2={-58 + i * 34} y2={4} stroke={tone('#6E5636', light, -0.2)} strokeWidth={2.2} opacity={0.7} />
          ))}
        </g>
      </g>
    </g>
  );
};

/** Bendungan batu+gelondongan di celah lembah (Sanghyang Tikoro): batu bersudut bertumpuk, rembesan air. */
export const Bendungan: React.FC<EnvProps & {width?: number; height?: number; seep?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, frame, light = DAY_LIGHT, contactShadow = true, opacity = 1,
  width = 640, height = 230, seep = 0.6,
}) => {
  const f = useEnvFrame(frame);
  const rnd = seededRand(seed * 197);
  const rows = 4;
  const stones: Array<{dx: number; dy: number; w: number; h: number; sd: number; fl: boolean}> = [];
  for (let r = 0; r < rows; r++) {
    const rowW = width * (1 - r * 0.13);
    const n = 6 - (r > 1 ? 1 : 0);
    for (let i = 0; i < n; i++) {
      stones.push({
        dx: (i / (n - 1) - 0.5) * rowW + (rnd() - 0.5) * 22,
        dy: -r * (height / rows) * 0.82,
        w: rowW / n * (1.06 + rnd() * 0.22), h: height / rows * (1.12 + rnd() * 0.3),
        sd: seed * 100 + r * 17 + i * 3, fl: rnd() > 0.5,
      });
    }
  }
  const logs = Array.from({length: 5}, (_, i) => ({
    x1: -width * 0.44 + i * width * 0.2, y1: -height * (0.2 + rnd() * 0.55),
    x2: -width * 0.3 + i * width * 0.2, y2: -height * (0.34 + rnd() * 0.55),
  }));
  const trickles = Array.from({length: Math.round(7 * seep)}, (_, i) => ({
    tx: (rnd() - 0.5) * width * 0.72, ty: -height * (0.3 + rnd() * 0.55), ph: rnd() * 6,
  }));
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={width * 0.56} light={light} opacity={0.4} />}
      {stones.map((st, i) => (
        <Rock key={i} x={st.dx} y={st.dy} w={st.w} h={st.h} seed={st.sd} flip={st.fl} light={light} contactShadow={false} moss={0.85} />
      ))}
      {logs.map((l, i) => (
        <g key={i}>
          <line x1={l.x1} y1={l.y1} x2={l.x2} y2={l.y2} stroke={tone('#5E4630', light, -0.05)} strokeWidth={21} strokeLinecap="round" />
          <line x1={l.x1} y1={l.y1 - 5} x2={l.x2} y2={l.y2 - 5} stroke={tone('#8A6F4A', light, 0.6)} strokeWidth={5} strokeLinecap="round" opacity={0.8} />
          <circle cx={l.x2} cy={l.y2} r={11} fill={tone('#A98A5E', light, 0.4)} stroke={tone('#4A3424', light, -0.3)} strokeWidth={3} />
          <circle cx={l.x2} cy={l.y2} r={5.5} fill="none" stroke={tone('#6B5236', light, -0.1)} strokeWidth={2} />
        </g>
      ))}
      {/* Rembesan + buih di kaki bendungan */}
      {trickles.map((t, i) => (
        <path
          key={i}
          d={smoothOpen([[t.tx, t.ty], [t.tx + Math.sin(f / 30 * 3 + t.ph) * 5, t.ty * 0.55], [t.tx + 4, -6]])}
          fill="none" stroke={tone('#BFD9D2', light, 0.9)} strokeWidth={3.4} opacity={0.65} strokeLinecap="round"
        />
      ))}
      <g fill="none" stroke={tone('#E8EFEA', light, 0.85)} strokeWidth={3.6} opacity={0.7} strokeLinecap="round">
        {[0, 1, 2].map((i) => (
          <path key={i} d={smoothOpen(Array.from({length: 9}, (_, j) => [
            -width * 0.46 + j * width * 0.115,
            -4 + i * 11 + Math.sin(j * 1.6 + f / 30 * 2.4 + i) * 3.4,
          ] as [number, number]))} />
        ))}
      </g>
    </g>
  );
};

/** Gelondongan pohon raksasa terbaring + tunggul (asal perahu satu pohon). */
export const Gelondongan: React.FC<EnvProps & {length?: number}> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, contactShadow = true, opacity = 1, length = 420,
}) => {
  const rnd = seededRand(seed * 199);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={length * 0.54} light={light} />}
      <path d={`M${-length / 2},-58 L${length / 2 - 30},-66 Q${length / 2},-34 ${length / 2 - 30},-4 L${-length / 2},0 Q${-length / 2 - 16},-30 ${-length / 2},-58 Z`} fill={tone('#5E4630', light, 0)} />
      {Array.from({length: 9}, (_, i) => (
        <path key={i} d={`M${-length / 2 + 14},${-52 + i * 6.4} q${length * 0.4},${(rnd() - 0.5) * 9} ${length - 70},${(rnd() - 0.5) * 12}`} stroke={i % 2 ? tone('#3E2E1E', light, -0.35) : tone('#8A6F4A', light, 0.6)} strokeWidth={2.6} fill="none" opacity={0.65} />
      ))}
      <ellipse cx={-length / 2} cy={-29} rx={17} ry={29} fill={tone('#A98A5E', light, 0.45)} stroke={tone('#4A3424', light, -0.3)} strokeWidth={3.4} />
      {[0.68, 0.42, 0.2].map((t, i) => (
        <ellipse key={i} cx={-length / 2} cy={-29} rx={17 * t} ry={29 * t} fill="none" stroke={tone('#6B5236', light, -0.1)} strokeWidth={2} opacity={0.85} />
      ))}
      {/* Cabang patah + lumut atas */}
      <path d={`M${length * 0.16},-62 q16,-34 44,-46 l7,10 q-26,12 -36,40 Z`} fill={tone('#4A3826', light, -0.2)} />
      <path d={smoothOpen([[-length * 0.3, -60], [-length * 0.05, -68], [length * 0.24, -64]])} fill="none" stroke={tone('#4E6B3A', light, 0.15)} strokeWidth={10} opacity={0.7} strokeLinecap="round" />
    </g>
  );
};

/** Tumpukan papan siap pasang. */
export const PapanStack: React.FC<EnvProps> = ({
  x = 0, y = 0, scale = 1, flip = false, seed = 1, light = DAY_LIGHT, contactShadow = true, opacity = 1,
}) => {
  const rnd = seededRand(seed * 211);
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`} opacity={opacity}>
      {contactShadow && <ContactShadow w={150} light={light} />}
      {[0, 1, 2, 3].map((row) => (
        <g key={row} transform={`translate(${(rnd() - 0.5) * 16} ${-row * 24}) rotate(${(rnd() - 0.5) * 2.4})`}>
          <rect x={-138} y={-22} width={276} height={22} rx={4} fill={tone(row % 2 ? '#8A6F4A' : '#9A7B52', light, 0.35)} stroke={tone('#4A3424', light, -0.35)} strokeWidth={2.6} />
          {Array.from({length: 4}, (_, i) => (
            <path key={i} d={`M-126,${-17 + i * 5} q120,${(rnd() - 0.5) * 5} 248,0`} stroke={tone('#6E5636', light, -0.2)} strokeWidth={1.9} fill="none" opacity={0.7} />
          ))}
          <rect x={126} y={-22} width={12} height={22} fill={tone('#C4A878', light, 0.6)} />
        </g>
      ))}
    </g>
  );
};
