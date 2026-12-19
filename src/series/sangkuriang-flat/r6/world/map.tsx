// R6 WORLD — peta relief tanah Sunda / Citarum (2A, 5B).
// Geografi: Cisanti di selatan Bandung -> Citarum mengalir ke utara
// melewati cekungan Bandung -> barat laut -> muara Karawang.
// Tangkuban Parahu di utara Bandung. Bentuk alur akurat, skala tidak
// diklaim akurat. Label = pil gelap huruf besar kontras tinggi,
// muncul berurutan, tidak menutupi rute/titik aktif; papan diposisikan
// scene di zona aman universal (x90-990, y260-1660).
import React, { useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { mulberry32, pigmentMaterial } from "./textures";
import { GlowSprite } from "./atmosphere";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- augmentasi JSX R3F
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const seg = (frame: number, a: number, b: number): number => {
  const t = clamp01((frame - a) / Math.max(1, b - a));
  return t * t * (3 - 2 * t);
};

// Titik alur Citarum di ruang papan (x timur, y utara), papan 2,6x1,9.
const RIVER: readonly (readonly [number, number])[] = [
  [0.86, -0.72], // Cisanti (hulu, selatan)
  [0.72, -0.42],
  [0.58, -0.14], // masuk cekungan Bandung
  [0.42, 0.08],
  [0.24, 0.26],
  [-0.02, 0.4],
  [-0.34, 0.5],
  [-0.68, 0.58],
  [-1.02, 0.66],
  [-1.28, 0.72], // muara barat laut
];
const PONDOK_PT: readonly [number, number] = [0.1, 0.34]; // dekat Tangkuban
const DAM_PT: readonly [number, number] = [-0.3, 0.48];
const PEAKS: readonly {x: number; y: number; h: number; r: number}[] = [
  {x: 0.18, y: 0.44, h: 0.16, r: 0.34}, // Tangkuban Parahu
  {x: 0.95, y: -0.55, h: 0.2, r: 0.42}, // pegunungan selatan
  {x: 0.55, y: -0.78, h: 0.17, r: 0.38},
  {x: -0.55, y: -0.25, h: 0.13, r: 0.4},
  {x: -1.0, y: 0.05, h: 0.1, r: 0.36},
  {x: 1.05, y: 0.25, h: 0.12, r: 0.34},
];

const reliefH = (x: number, y: number): number => {
  let h = 0.012;
  for (const p of PEAKS) {
    const d2 = ((x - p.x) ** 2 + (y - p.y) ** 2) / (p.r * p.r);
    h += p.h * Math.exp(-d2);
  }
  // lembah sungai terukir
  let riverDist = Infinity;
  for (const [rx, ry] of RIVER) {
    riverDist = Math.min(riverDist, Math.hypot(x - rx, y - ry));
  }
  h -= 0.05 * Math.exp(-(riverDist * riverDist) / 0.012);
  // dataran pantai utara rendah
  h *= 1 - 0.75 * clamp01((y - 0.55) / 0.4);
  return Math.max(0.004, h);
};

const mapTexture = (): THREE.CanvasTexture => {
  // Peta = insert grafis perkamen TERANG (cacat still: hijau gelap,
  // label kecil tak terbaca di ponsel). Daratan perkamen-sage, laut
  // biru muda, pantai/sungai bergaris tebal gelap, pegunungan cokelat
  // berkontur — semua terbaca walau rig shot malam.
  const W = 1152;
  const H = 842;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d')!;
  const px = (x: number) => ((x + 1.3) / 2.6) * W;
  const py = (y: number) => (1 - (y + 0.95) / 1.9) * H;
  const grad = ctx.createLinearGradient(0, H, 0, 0);
  grad.addColorStop(0, '#D9C491');
  grad.addColorStop(0.55, '#E7D7AE');
  grad.addColorStop(1, '#EFE0BC');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  const rand = mulberry32(20261219);
  // bercak perkamen + dataran hijau sage
  for (let i = 0; i < 2000; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 4 + rand() * 24;
    ctx.fillStyle =
      rand() > 0.55 ? 'rgba(140,150,96,0.20)' : 'rgba(180,150,96,0.16)';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.55, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  // rumpun hutan: titik hijau tua berkelompok
  for (let i = 0; i < 260; i++) {
    const x = rand() * W;
    const y = H * 0.3 + rand() * H * 0.66;
    ctx.fillStyle = 'rgba(74,104,64,0.55)';
    ctx.beginPath();
    ctx.arc(x, y, 3 + rand() * 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // laut utara biru muda + garis pantai cokelat tebal
  ctx.fillStyle = '#7FA8B8';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(W, 0);
  for (let i = 24; i >= 0; i--) {
    const x = (i / 24) * W;
    const y = py(0.78 + Math.sin(i * 1.35) * 0.045 + Math.sin(i * 0.4) * 0.03);
    ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#5E4630';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(94,70,48,0.35)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i <= 24; i++) {
    const x = (i / 24) * W;
    const y = py(0.72 + Math.sin(i * 1.35) * 0.045 + Math.sin(i * 0.4) * 0.03);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  // pegunungan: isi tan + kontur cokelat sepusat tebal
  for (const p of PEAKS) {
    ctx.fillStyle = 'rgba(168,132,88,0.55)';
    ctx.beginPath();
    ctx.ellipse(
      px(p.x), py(p.y),
      (p.r * 1.7 / 2.6) * W,
      (p.r * 1.7 / 1.9) * H,
      0, 0, Math.PI * 2,
    );
    ctx.fill();
    for (let ring = 5; ring >= 1; ring--) {
      ctx.strokeStyle = `rgba(94,70,48,${0.35 + ring * 0.11})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(
        px(p.x), py(p.y),
        (p.r * ring * 0.34 / 2.6) * W,
        (p.r * ring * 0.34 / 1.9) * H,
        0, 0, Math.PI * 2,
      );
      ctx.stroke();
    }
    // segitiga puncak
    ctx.fillStyle = '#6E5236';
    ctx.beginPath();
    ctx.moveTo(px(p.x), py(p.y) - 26);
    ctx.lineTo(px(p.x) + 20, py(p.y) + 12);
    ctx.lineTo(px(p.x) - 20, py(p.y) + 12);
    ctx.closePath();
    ctx.fill();
  }
  // kawah Tangkuban
  ctx.fillStyle = '#8A7A66';
  ctx.beginPath();
  ctx.ellipse(px(0.18), py(0.44), 34, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5E4630';
  ctx.lineWidth = 4;
  ctx.stroke();
  // sungai Citarum: casing cokelat tebal + inti biru dalam
  const riverPath = () => {
    ctx.beginPath();
    RIVER.forEach(([x, y], i) => {
      if (i === 0) ctx.moveTo(px(x), py(y));
      else {
        const [qx, qy] = RIVER[i - 1];
        ctx.quadraticCurveTo(px(qx), py(qy), px((qx + x) / 2), py((qy + y) / 2));
      }
    });
    ctx.lineTo(px(RIVER[RIVER.length - 1][0]), py(RIVER[RIVER.length - 1][1]));
  };
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#5E4630';
  ctx.lineWidth = 22;
  riverPath();
  ctx.stroke();
  ctx.strokeStyle = '#2E6E9E';
  ctx.lineWidth = 13;
  riverPath();
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,240,248,0.75)';
  ctx.lineWidth = 4;
  riverPath();
  ctx.stroke();
  // anak sungai
  ctx.strokeStyle = 'rgba(46,110,158,0.8)';
  ctx.lineWidth = 7;
  for (const [x0, y0, x1, y1] of [
    [0.2, -0.5, 0.55, -0.18],
    [-0.15, 0.05, 0.05, 0.36],
    [-0.7, 0.2, -0.5, 0.52],
  ] as const) {
    ctx.beginPath();
    ctx.moveTo(px(x0), py(y0));
    ctx.quadraticCurveTo(px((x0 + x1) / 2 + 0.08), py((y0 + y1) / 2), px(x1), py(y1));
    ctx.stroke();
  }
  // bingkai ganda cokelat + kompas
  ctx.strokeStyle = '#5E4630';
  ctx.lineWidth = 8;
  ctx.strokeRect(16, 16, W - 32, H - 32);
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);
  const cx = W - 112;
  const cy = H - 112;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 46, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#5E4630';
  ctx.beginPath();
  ctx.moveTo(cx, cy - 54);
  ctx.lineTo(cx + 13, cy);
  ctx.lineTo(cx - 13, cy);
  ctx.closePath();
  ctx.fill();
  ctx.font = 'bold 40px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('U', cx, cy - 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};
let mapTexCache: THREE.CanvasTexture | null = null;

const labelTexture = (text: string): THREE.CanvasTexture => {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 128;
  const ctx = c.getContext('2d')!;
  // pil gelap di atas perkamen terang: kontras maksimum, huruf besar
  ctx.fillStyle = 'rgba(38,28,18,0.92)';
  const r = 34;
  ctx.beginPath();
  ctx.roundRect(6, 12, 628, 104, r);
  ctx.fill();
  ctx.strokeStyle = '#F2C86B';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#FFF6DC';
  // font menyesuaikan panjang teks: label panjang tidak terpotong pil
  const fontPx = Math.min(58, Math.floor(560 / Math.max(6, text.length * 0.62)));
  ctx.font = `bold ${fontPx}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 320, 66);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
};
const labelCache = new Map<string, THREE.CanvasTexture>();
const getLabel = (text: string): THREE.CanvasTexture => {
  let tex = labelCache.get(text);
  if (!tex) {
    tex = labelTexture(text);
    labelCache.set(text, tex);
  }
  return tex;
};

export const MapRelief: React.FC<{
  variant: '2A' | '5B';
  frame: number;
  duration: number;
}> = ({variant, frame, duration}) => {
  const relief = useMemo(() => {
    const geo = new THREE.PlaneGeometry(2.6, 1.9, 78, 57);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      pos.setZ(i, reliefH(pos.getX(i), pos.getY(i)) * 0.55);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);
  const route = useMemo(() => {
    const pts = RIVER.map(
      ([x, y]) => new THREE.Vector3(x, y, reliefH(x, y) * 0.55 + 0.03),
    );
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.023, 7);
  }, []);
  const routeCasing = useMemo(() => {
    const pts = RIVER.map(
      ([x, y]) => new THREE.Vector3(x, y, reliefH(x, y) * 0.55 + 0.022),
    );
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, 0.036, 7);
  }, []);
  const routeIndexCount = route.index ? route.index.count : 0;
  const casingIndexCount = routeCasing.index ? routeCasing.index.count : 0;
  const routeProgress =
    variant === '2A' ? seg(frame, 4, duration * 0.72) : seg(frame, 3, duration * 0.78);
  if (route.index) {
    route.setDrawRange(0, Math.floor(routeIndexCount * routeProgress));
  }
  if (routeCasing.index) {
    routeCasing.setDrawRange(0, Math.floor(casingIndexCount * routeProgress));
  }
  const woodMat = useMemo(
    () => pigmentMaterial('#5A4230', {kind: 'wood', seed: 111, repeat: [3, 1]}),
    [],
  );
  if (!mapTexCache) mapTexCache = mapTexture();
  const focusPt = variant === '2A' ? PONDOK_PT : DAM_PT;
  const dotPulse =
    variant === '2A'
      ? seg(frame, duration * 0.62, duration * 0.8)
      : seg(frame, duration * 0.8, duration * 0.95);
  const dotScale = 0.7 + dotPulse * 0.7 + Math.sin(frame * 0.3) * 0.08 * dotPulse;
  const fillProgress = variant === '5B' ? seg(frame, duration * 0.42, duration * 0.92) : 0;
  const labels: {text: string; at: readonly [number, number]; w: number; from: number}[] =
    variant === '2A'
      ? [
          {text: 'Cisanti', at: [0.68, -0.48], w: 0.58, from: 0.18},
          {text: 'S. Citarum', at: [-0.4, 0.28], w: 0.76, from: 0.42},
          {text: 'Tangkuban Parahu', at: [0.08, 0.58], w: 0.98, from: 0.66},
        ]
      : [
          {text: 'Cekungan Bandung', at: [0.38, -0.32], w: 0.98, from: 0.3},
          {text: 'S. Citarum', at: [-0.4, 0.28], w: 0.76, from: 0.12},
          {text: 'Bendungan', at: [-0.22, 0.6], w: 0.72, from: 0.82},
        ];
  return (
    <group position={[0, 1.52, 0]} rotation={[-0.3, 0, 0]} scale={0.86}>
      {/* papan + kaki penyangga */}
      <mesh position={[0, 0, -0.07]} material={woodMat} castShadow receiveShadow>
        <boxGeometry args={[2.78, 2.08, 0.09]} />
      </mesh>
      {[-1.05, 1.05].map((x) => (
        <mesh key={x} position={[x, -1.32, -0.34]} rotation={[0.42, 0, 0]} material={woodMat} castShadow>
          <boxGeometry args={[0.11, 1.15, 0.11]} />
        </mesh>
      ))}
      <mesh geometry={relief} receiveShadow castShadow>
        {/* emissiveMap: perkamen tetap terang terbaca di rig malam,
            shading relief tetap hidup dari cahaya shot */}
        <meshStandardMaterial
          map={mapTexCache}
          emissiveMap={mapTexCache}
          emissive="#FFFFFF"
          emissiveIntensity={0.42}
          roughness={0.94}
        />
      </mesh>
      {/* rute emas bercasing gelap, tergambar mengikuti narasi */}
      <mesh geometry={routeCasing} renderOrder={3}>
        <meshBasicMaterial color="#4A2E14" toneMapped={false} />
      </mesh>
      <mesh geometry={route} renderOrder={4}>
        <meshBasicMaterial color="#FFCE54" toneMapped={false} />
      </mesh>
      {/* genangan cekungan terisi (5B) */}
      {variant === '5B' && fillProgress > 0 && (
        <mesh
          position={[0.44, 0.02, reliefH(0.44, 0.02) * 0.55 + 0.045]}
          scale={[0.55 + fillProgress * 0.75, 0.4 + fillProgress * 0.55, 1]}
          renderOrder={2}
        >
          <circleGeometry args={[0.52, 36]} />
          <meshBasicMaterial
            color="#4E7E9E"
            transparent
            opacity={0.28 + fillProgress * 0.42}
            depthWrite={false}
          />
        </mesh>
      )}
      {/* titik emas lokasi */}
      <group
        position={[focusPt[0], focusPt[1], reliefH(focusPt[0], focusPt[1]) * 0.55 + 0.07]}
        scale={dotScale}
      >
        <mesh renderOrder={4}>
          <sphereGeometry args={[0.048, 14, 10]} />
          <meshBasicMaterial color="#F2C86B" toneMapped={false} />
        </mesh>
        <mesh renderOrder={4}>
          <ringGeometry args={[0.075, 0.095, 28]} />
          <meshBasicMaterial
            color="#F2C86B"
            transparent
            opacity={0.75}
            side={THREE.DoubleSide}
            toneMapped={false}
          />
        </mesh>
      </group>
      <GlowSprite
        position={[focusPt[0], focusPt[1], reliefH(focusPt[0], focusPt[1]) * 0.55 + 0.11]}
        scale={0.42 * dotScale}
        color="#F2C86B"
        opacity={0.4 * dotPulse}
      />
      {/* label muncul berurutan */}
      {labels.map((label) => {
        const opacity = seg(frame, duration * label.from, duration * label.from + 9);
        if (opacity <= 0) return null;
        return (
          <mesh
            key={label.text}
            position={[
              label.at[0],
              label.at[1],
              reliefH(label.at[0], label.at[1]) * 0.55 + 0.1,
            ]}
            renderOrder={5}
          >
            <planeGeometry args={[label.w, label.w * 0.2]} />
            <meshBasicMaterial
              map={getLabel(label.text)}
              transparent
              opacity={opacity}
              depthWrite={false}
            />
          </mesh>
        );
      })}
    </group>
  );
};

/** Label peta untuk gate: semua di dalam papan 2,6x1,9 (zona aman scene). */
export const MAP_LABELS: readonly { text: string; at: readonly [number, number]; w: number }[] = [
  { text: "Cisanti", at: [0.68, -0.48], w: 0.58 },
  { text: "S. Citarum", at: [-0.4, 0.28], w: 0.76 },
  { text: "Tangkuban Parahu", at: [0.08, 0.58], w: 0.98 },
  { text: "Cekungan Bandung", at: [0.38, -0.32], w: 0.98 },
  { text: "Bendungan", at: [-0.22, 0.6], w: 0.72 },
];
