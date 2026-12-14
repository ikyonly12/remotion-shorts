// Studio intro 10 dtk (300f @30fps) Timun Mas paper episode: primitif kertas SVG/React murni
// (tanpa aset, tanpa 3D) — lampu studio, meja diorama, papan judul, properti dapur di meja
// (timun, buntelan, jarum, garam, terasi), Kancil + Bangau bentuk kertas beranimasi
// (bob, telinga, sayap), pesawat kertas lepas landas di akhir menuju segmen travel.
// Dialog studio = STUDIO_LINES di bawah (sumber tunggal subtitle + acuan voice builder audio).
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { Subtitles, type WordTiming } from "../../core/Subtitles";

export const STUDIO_FRAMES = 300; // 10 dtk @30fps
// Teks final yang disuarakan (persis 4 baris pertama audio/lines.json): sapa + ajakan follow +
// penjelasan format channel + masuk dongeng. Slot = durasi suara asli ElevenLabs (1,37/2,07/2,16/1,56 dtk)
// + jeda ~0,23 dtk antarbaris; baris terakhir selesai 8,16 dtk, sebelum pesawat lepas landas (f252).
export const STUDIO_LINES = [
  { who: "kancil", text: "Halo! Kancil di sini.", s: 0.3, e: 1.67 },
  { who: "bangau", text: "Follow dulu, biar nggak ketinggalan!", s: 1.9, e: 3.97 },
  { who: "kancil", text: "Satu perjalanan, satu dongeng.", s: 4.2, e: 6.36 },
  { who: "bangau", text: "Yuk, terbang ke Timun Mas!", s: 6.6, e: 8.16 },
] as const;

const studioWords: WordTiming[] = STUDIO_LINES.flatMap((l) => {
  const ws = l.text.split(/\s+/);
  const d = (l.e - l.s) / ws.length;
  return ws.map((word, i) => ({ word, s: l.s + i * d, e: l.s + (i + 1) * d, speaker: l.who }));
});

const paper = { stroke: "#5b4632", strokeWidth: 5, strokeLinejoin: "round" as const };

const Kancil: React.FC<{ f: number; talk: boolean }> = ({ f, talk }) => {
  const bob = Math.sin(f / 9) * 10;
  const ear = Math.sin(f / 6) * 6;
  const jaw = talk ? Math.abs(Math.sin(f / 2.2)) * 10 : 0;
  return (
    <g transform={`translate(300 ${1080 + bob})`}>
      <polygon points="-120,180 -40,40 90,30 150,180" fill="#c98d4b" {...paper} />
      <polygon points="-110,180 -30,70 80,60 130,180" fill="#e8c48a" {...paper} />
      <g transform={`rotate(${ear} -60 -120)`}><polygon points="-95,-90 -70,-235 -25,-105" fill="#c98d4b" {...paper} /><polygon points="-78,-110 -66,-200 -42,-112" fill="#f2d7ae" /></g>
      <g transform={`rotate(${-ear} 40 -120)`}><polygon points="15,-105 55,-240 85,-95" fill="#b87c3c" {...paper} /><polygon points="38,-112 56,-202 70,-110" fill="#f2d7ae" /></g>
      <polygon points="-105,-95 95,-95 130,35 0,95 -125,30" fill="#d99e57" {...paper} />
      <polygon points="-60,55 60,55 0,150" fill="#f6e3c0" {...paper} />
      <circle cx="-48" cy="-25" r="13" fill="#2b1d12" /><circle cx="52" cy="-25" r="13" fill="#2b1d12" />
      <circle cx="-43" cy="-30" r="4" fill="#fff" /><circle cx="57" cy="-30" r="4" fill="#fff" />
      <polygon points="-16,28 16,28 0,48" fill="#7a3b2e" {...paper} />
      <path d={`M -34 78 Q 0 ${92 + jaw} 34 78`} fill="none" stroke="#5b4632" strokeWidth="6" strokeLinecap="round" />
      <polygon points="-150,190 -60,190 -85,255 -175,255" fill="#b87c3c" {...paper} />
      <polygon points="55,190 145,190 170,255 80,255" fill="#b87c3c" {...paper} />
    </g>
  );
};

const Bangau: React.FC<{ f: number; talk: boolean }> = ({ f, talk }) => {
  const bob = Math.sin(f / 11 + 2) * 8;
  const flap = Math.sin(f / 5) * 16;
  const beak = talk ? Math.abs(Math.sin(f / 2)) * 9 : 0;
  return (
    <g transform={`translate(780 ${1060 + bob})`}>
      <polygon points="-30,190 -12,190 -18,300 -36,300" fill="#e8a13c" {...paper} />
      <polygon points="45,190 63,190 70,300 52,300" fill="#e8a13c" {...paper} />
      <polygon points="-140,60 -30,-60 130,-30 150,110 20,195 -110,160" fill="#f4efe2" {...paper} />
      <g transform={`rotate(${flap} -60 20)`}><polygon points="-70,-10 -235,85 -60,140 30,60" fill="#ddd3ba" {...paper} /></g>
      <polygon points="55,-40 85,-215 140,-225 120,-35" fill="#f4efe2" {...paper} />
      <polygon points="70,-230 175,-245 195,-180 95,-160" fill="#fbf7ea" {...paper} />
      <polygon points="185,-218 330,-185 190,-168" fill="#e8a13c" {...paper} />
      <polygon points={`188,-168 300,${-158 + beak} 192,-142`} fill="#d18a26" {...paper} />
      <circle cx="140" cy="-205" r="12" fill="#2b1d12" /><circle cx="145" cy="-210" r="4" fill="#fff" />
      <polygon points="95,-248 150,-285 168,-240" fill="#c94f3d" {...paper} />
    </g>
  );
};

const Props: React.FC<{ f: number }> = ({ f }) => {
  const pop = (at: number) => interpolate(f, [at, at + 12], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const item = (at: number, x: number, node: React.ReactNode) => (
    <g key={x} transform={`translate(${x} 1510) scale(${pop(at)})`}>{node}</g>
  );
  return (
    <g>
      {item(150, 150, <g transform="rotate(-18)"><rect x="-95" y="-32" width="190" height="64" rx="32" fill="#7fae4c" {...paper} /><path d="M-80 -12 H80 M-80 12 H80" stroke="#5d8434" strokeWidth="7" /></g>)}
      {item(168, 360, <g><polygon points="-75,45 -55,-45 0,-75 60,-40 78,45" fill="#b5533c" {...paper} /><path d="M0 -75 L-12 -118 M0 -75 L28 -112" stroke="#5b4632" strokeWidth="8" strokeLinecap="round" /><path d="M-62 -8 H70" stroke="#8a3b28" strokeWidth="8" /></g>)}
      {item(186, 545, <g transform="rotate(24)"><path d="M-95 30 L85 -35" stroke="#c9ccd4" strokeWidth="11" strokeLinecap="round" /><ellipse cx="-72" cy="22" rx="20" ry="9" fill="none" stroke="#8f96a3" strokeWidth="6" transform="rotate(-20 -72 22)" /></g>)}
      {item(204, 715, <g><polygon points="-80,48 0,-58 82,48" fill="#fdfbf4" {...paper} /><circle cx="-28" cy="22" r="6" fill="#d8d2c0" /><circle cx="24" cy="30" r="6" fill="#d8d2c0" /><circle cx="2" cy="-6" r="6" fill="#d8d2c0" /></g>)}
      {item(222, 905, <g><rect x="-78" y="-42" width="156" height="88" rx="12" fill="#6e3b2a" {...paper} /><path d="M-78 -12 H78 M-78 18 H78" stroke="#4e281b" strokeWidth="7" /></g>)}
    </g>
  );
};

export const StudioIntro: React.FC = () => {
  const f = useCurrentFrame();
  const push = interpolate(f, [0, STUDIO_FRAMES], [1, 1.07]);
  const lamp = 0.82 + Math.sin(f / 7) * 0.05;
  const planeU = interpolate(f, [252, 300], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const planeX = 540 + planeU * planeU * 760;
  const planeY = 1420 - planeU * 980;
  const wipe = interpolate(f, [288, 300], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const talkK = f >= 9 && f < 50 || f >= 126 && f < 191;
  const talkB = f >= 57 && f < 119 || f >= 198 && f < 245;
  return (
    <AbsoluteFill style={{ backgroundColor: "#241a2e" }}>
      <svg viewBox="0 0 1080 1920" width="1080" height="1920">
        <defs>
          <linearGradient id="backdrop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2a4d" /><stop offset="0.62" stopColor="#6b4460" /><stop offset="1" stopColor="#2e1f33" />
          </linearGradient>
          <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#ffe9b0" stopOpacity="0.95" /><stop offset="1" stopColor="#ffe9b0" stopOpacity="0" />
          </radialGradient>
        </defs>
        <g transform={`translate(540 960) scale(${push}) translate(-540 -960)`}>
          <rect width="1080" height="1920" fill="url(#backdrop)" />
          {Array.from({ length: 9 }, (_, i) => (
            <path key={i} d={`M ${i * 135} 0 L ${i * 135 - 60} 1920`} stroke="#ffffff" strokeOpacity="0.05" strokeWidth="26" />
          ))}
          {/* lampu studio kiri/kanan + kerucut cahaya */}
          {[150, 930].map((x, i) => (
            <g key={x}>
              <polygon points={`${x},300 ${i ? 560 : 520},1420 ${i ? 1080 : 0},1420`} fill="#ffd98a" opacity={0.13 * lamp} />
              <path d={`M ${x} 330 L ${x + (i ? 55 : -55)} 760 M ${x} 330 L ${x} 760 M ${x} 330 L ${x + (i ? -55 : 55)} 760`} stroke="#191320" strokeWidth="14" />
              <polygon points={`${x - 85},215 ${x + 85},215 ${x + 48},335 ${x - 48},335`} fill="#191320" {...paper} />
              <ellipse cx={x} cy="335" rx="52" ry="17" fill="#ffe9b0" opacity={lamp} />
              <circle cx={x} cy="360" r="150" fill="url(#glow)" opacity={0.55 * lamp} />
            </g>
          ))}
          {/* papan judul */}
          <g transform="translate(540 470)">
            <rect x="-330" y="-150" width="660" height="300" rx="18" fill="#f6ecd7" {...paper} />
            <rect x="-300" y="-122" width="600" height="244" rx="12" fill="none" stroke="#b5533c" strokeWidth="6" strokeDasharray="16 12" />
            <text x="0" y="-8" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="bold" fontSize="104" fill="#4a2c1a">TIMUN MAS</text>
            <text x="0" y="82" textAnchor="middle" fontFamily="Georgia, serif" fontSize="52" fill="#8a5a33">Jawa Tengah</text>
            <circle cx="-300" cy="-122" r="13" fill="#c94f3d" /><circle cx="300" cy="-122" r="13" fill="#c94f3d" />
          </g>
          <Kancil f={f} talk={talkK} />
          <Bangau f={f} talk={talkB} />
          {/* meja diorama */}
          <polygon points="40,1560 1040,1560 1080,1700 0,1700" fill="#8a5a33" {...paper} />
          <rect x="0" y="1700" width="1080" height="220" fill="#5e3c21" />
          <path d="M0 1760 H1080 M0 1840 H1080" stroke="#4a2e18" strokeWidth="8" />
          <Props f={f} />
          {/* pesawat kertas lepas landas */}
          {planeU > 0 ? (
            <g transform={`translate(${planeX} ${planeY}) rotate(${-38 + planeU * 14}) scale(${0.7 + planeU * 0.9})`}>
              <polygon points="0,0 -190,62 -60,28 -95,110" fill="#fdfbf4" {...paper} />
              <polygon points="0,0 -60,28 -190,62" fill="#e7dfca" {...paper} />
              <path d="M -120 95 Q -260 150 -420 130" fill="none" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="7" strokeDasharray="4 20" strokeLinecap="round" />
            </g>
          ) : null}
        </g>
        <rect width="1080" height="1920" fill="#ffffff" opacity={wipe} />
      </svg>
      <Subtitles words={studioWords} maxWords={5} maxChars={34} subtitleStyle="editorial" />
    </AbsoluteFill>
  );
};
