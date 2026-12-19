// R6 WORLD — procedural OBJECT-space textures + alpha foliage cards (Bagian 9): pigment grain and
// brush dabs live in UV space and move with the object. No screen-space
// hatching, no diagonal scratch overlay. One matte-pigment material
// language for mountain / tree / house / boat / character card alike.
import * as THREE from "three";

/** deterministic PRNG; seed everything, never Math.random */
export const mulberry32 = (seed: number): (() => number) => {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

export type TextureKind =
  | "pigment" // generic matte pigment + paper grain
  | "wood" // planks along U
  | "thatch" // ijuk/alang rows along V
  | "stone" // rounded river stones
  | "cloth" // woven threads
  | "woven" // anyaman bilik bambu (over-under strips, pondok walls)
  | "canopy" // leaf dabs
  | "earth"; // soil + sparse grass flecks

const SIZE = 256;

/** tileable value-noise fbm in [0,1] */
const fbmField = (seed: number, octaves = 4): Float32Array => {
  const rand = mulberry32(seed);
  const out = new Float32Array(SIZE * SIZE);
  let amp = 0.55;
  let cells = 4;
  let total = 0;
  for (let o = 0; o < octaves; o++) {
    const lattice = new Float32Array(cells * cells);
    for (let i = 0; i < lattice.length; i++) lattice[i] = rand();
    const at = (cx: number, cy: number) =>
      lattice[(((cy % cells) + cells) % cells) * cells + (((cx % cells) + cells) % cells)];
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const fx = (x / SIZE) * cells;
        const fy = (y / SIZE) * cells;
        const ix = Math.floor(fx);
        const iy = Math.floor(fy);
        const tx = fx - ix;
        const ty = fy - iy;
        const sx = tx * tx * (3 - 2 * tx);
        const sy = ty * ty * (3 - 2 * ty);
        const v =
          at(ix, iy) * (1 - sx) * (1 - sy) +
          at(ix + 1, iy) * sx * (1 - sy) +
          at(ix, iy + 1) * (1 - sx) * sy +
          at(ix + 1, iy + 1) * sx * sy;
        out[y * SIZE + x] += v * amp;
      }
    }
    total += amp;
    amp *= 0.55;
    cells *= 2;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
};

const shade = (hex: string, f: number): string => {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  c.r = Math.min(1, c.r);
  c.g = Math.min(1, c.g);
  c.b = Math.min(1, c.b);
  return `#${c.getHexString()}`;
};

const cache = new Map<string, THREE.CanvasTexture>();

export const pigmentTexture = (kind: TextureKind, base: string, seed = 7): THREE.CanvasTexture => {
  const key = `${kind}|${base}|${seed}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas unavailable");
  const rand = mulberry32(seed * 7919 + kind.length * 131);
  const field = fbmField(seed + kind.length * 17);

  // base pigment modulated by fbm (object-space mottling, same family
  // for every surface so mountain/tree/house share one language)
  const img = ctx.createImageData(SIZE, SIZE);
  const baseColor = new THREE.Color(base);
  for (let i = 0; i < SIZE * SIZE; i++) {
    const f = 0.9 + field[i] * 0.3; // lantai terang: mottling tak boleh menenggelamkan malam
    img.data[i * 4] = Math.min(255, baseColor.r * 255 * f);
    img.data[i * 4 + 1] = Math.min(255, baseColor.g * 255 * f);
    img.data[i * 4 + 2] = Math.min(255, baseColor.b * 255 * f);
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // horizontal brush dabs (never diagonal hatching)
  ctx.globalAlpha = 0.1;
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = rand() > 0.5 ? shade(base, 1.22) : shade(base, 0.9);
    const w = 14 + rand() * 42;
    const h = 2 + rand() * 4;
    ctx.beginPath();
    ctx.ellipse(rand() * SIZE, rand() * SIZE, w / 2, h / 2, (rand() - 0.5) * 0.14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  if (kind === "wood") {
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const y = (r * SIZE) / rows;
      ctx.fillStyle = "rgba(30,18,10,0.38)";
      ctx.fillRect(0, y, SIZE, 2);
      ctx.strokeStyle = "rgba(40,24,12,0.2)";
      for (let g = 0; g < 7; g++) {
        ctx.beginPath();
        const gy = y + 4 + rand() * (SIZE / rows - 8);
        ctx.moveTo(0, gy);
        for (let x = 0; x <= SIZE; x += 32)
          ctx.lineTo(x, gy + Math.sin(x * 0.05 + rand() * 6) * 1.6);
        ctx.stroke();
      }
      // plank end joint, staggered
      ctx.fillStyle = "rgba(30,18,10,0.5)";
      ctx.fillRect(((r * 97) % SIZE), y, 2, SIZE / rows);
    }
  } else if (kind === "thatch") {
    for (let i = 0; i < 900; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const len = 16 + rand() * 26;
      ctx.strokeStyle = rand() > 0.45 ? "rgba(84,64,36,0.42)" : "rgba(232,208,160,0.5)";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 4, y + len);
      ctx.stroke();
    }
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = "rgba(48,34,18,0.3)";
      ctx.fillRect(0, (r * SIZE) / 4, SIZE, 3);
    }
  } else if (kind === "stone") {
    // Granit sungai: bercak lunak + bintik mineral + retak halus.
    // TANPA garis elips (temuan still: batu terbaca kentang bermata).
    for (let i = 0; i < 90; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const rx = 18 + rand() * 44;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rx);
      const tone = rand() > 0.5 ? "255,255,248" : "28,32,28";
      g.addColorStop(0, `rgba(${tone},${0.05 + rand() * 0.1})`);
      g.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, rx * 0.7, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 2600; i++) {
      ctx.fillStyle = rand() > 0.5 ? "rgba(255,255,250,0.16)" : "rgba(24,28,24,0.18)";
      ctx.fillRect(rand() * SIZE, rand() * SIZE, 1.6, 1.6);
    }
    // lumut hijau di celah bawah
    for (let i = 0; i < 130; i++) {
      ctx.fillStyle = `rgba(86,116,66,${0.1 + rand() * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(rand() * SIZE, SIZE * 0.45 + rand() * SIZE * 0.55, 3 + rand() * 9, 2 + rand() * 5, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = "rgba(30,32,28,0.28)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 14; i++) {
      let x = rand() * SIZE;
      let y = rand() * SIZE;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 5; s++) {
        x += (rand() - 0.5) * 44;
        y += rand() * 26;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else if (kind === "cloth") {
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < SIZE; i += 3) {
      ctx.fillStyle = i % 6 === 0 ? "#ffffff" : "#000000";
      ctx.fillRect(i, 0, 1, SIZE);
      ctx.fillRect(0, i, SIZE, 1);
    }
    ctx.globalAlpha = 1;
  } else if (kind === "canopy") {
    // Rumpun tajuk besar bertumpuk (skala lereng gunung/hutan jauh):
    // gumpal daun 12-34px, bukan bintik kecil yang hilang jadi mulus.
    for (let i = 0; i < 340; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const r = 10 + rand() * 24;
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 2, x, y, r);
      g.addColorStop(0, shade(base, 1.18 + rand() * 0.35));
      g.addColorStop(0.75, shade(base, 0.82 + rand() * 0.3));
      g.addColorStop(1, shade(base, 0.58 + rand() * 0.2));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.74, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === "earth") {
    // Bercak tanah/rumput LEBAR kontras rendah — skala besar agar
    // pengulangan tile tidak terbaca wallpaper di horizon (audit R6).
    for (let i = 0; i < 150; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const r = 16 + rand() * 42;
      const g = ctx.createRadialGradient(x, y, 2, x, y, r);
      const tone = rand() > 0.45 ? "126,158,92" : "150,130,92";
      g.addColorStop(0, `rgba(${tone},${0.1 + rand() * 0.14})`);
      g.addColorStop(1, `rgba(${tone},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.5, (rand() - 0.5) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 420; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const r = 2.5 + rand() * 5;
      ctx.fillStyle =
        rand() > 0.45 ? "rgba(126,158,92,0.3)" : "rgba(150,130,92,0.24)";
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.42, (rand() - 0.5) * 0.7, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === "woven") {
    // Anyaman bilik: strip bambu over-under, terang-gelap bergantian.
    const strip = SIZE / 8;
    for (let j = 0; j < 8; j++) {
      for (let i = 0; i < 8; i++) {
        const over = (i + j) % 2 === 0;
        ctx.fillStyle = shade(base, over ? 1.14 : 0.86);
        if (over) ctx.fillRect(i * strip, j * strip + 1, strip, strip - 2);
        else ctx.fillRect(i * strip + 1, j * strip, strip - 2, strip);
        ctx.fillStyle = "rgba(255,244,214,0.16)";
        if (over) ctx.fillRect(i * strip, j * strip + 2, strip, 3);
        else ctx.fillRect(i * strip + 2, j * strip, 3, strip);
      }
    }
    ctx.strokeStyle = "rgba(52,38,20,0.4)";
    for (let k = 0; k <= 8; k++) {
      ctx.beginPath(); ctx.moveTo(k * strip, 0); ctx.lineTo(k * strip, SIZE); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, k * strip); ctx.lineTo(SIZE, k * strip); ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cache.set(key, tex);
  return tex;
};

export interface PigmentMaterialOpts {
  kind?: TextureKind;
  seed?: number;
  repeat?: readonly [number, number];
  roughness?: number;
  flatShading?: boolean;
  vertexColors?: boolean;
  /** slight self-lift so shadow sides never go pure black at night */
  emissiveIntensity?: number;
  /** emissive tint (default: base colour; set explicitly for vertexColors) */
  emissive?: string;
  /** bump strength from the same object-space texture (default 0.5) */
  bumpScale?: number;
}

/** the one matte-pigment material; colour lives in the texture */
export const pigmentMaterial = (base: string, opts: PigmentMaterialOpts = {}): THREE.MeshStandardMaterial => {
  const tex = pigmentTexture(opts.kind ?? "pigment", base, opts.seed ?? 7).clone();
  tex.needsUpdate = true;
  const [rx, ry] = opts.repeat ?? [1, 1];
  tex.repeat.set(rx, ry);
  const bump = tex.clone();
  bump.needsUpdate = true;
  bump.colorSpace = THREE.NoColorSpace;
  return new THREE.MeshStandardMaterial({
    map: tex,
    bumpMap: bump,
    bumpScale: opts.bumpScale ?? 0.5,
    roughness: opts.roughness ?? 0.96,
    metalness: 0,
    flatShading: opts.flatShading ?? false,
    vertexColors: opts.vertexColors ?? false,
    // Basis putih = mode tint instance/vertex: emissive TIDAK boleh
    // putih (audit R6: cucian abu-abu di rumput/batu/semak).
    emissive: new THREE.Color(
      opts.emissive ?? (base.toUpperCase() === "#FFFFFF" ? "#20261E" : base),
    ),
    emissiveIntensity: opts.emissiveIntensity ?? 0,
  });
};

// ---------- R6 alpha foliage cards (5 spesies, bukan blob/lollipop) ----------
//
// Kanopi = kartu alpha-test bertekstur daun sungguhan: siluet kartu
// sendiri sudah bergerigi daun, bukan bola icosahedron bertekstur.
// customDepthMaterial alpha-test membuat bayangan = siluet daun.

export type FoliageKind =
  | "leaf-cluster" // klaster daun pohon hutan/beringin
  | "frond" // daun menyirip aren (rachis + anak daun pita)
  | "banana" // bilah daun pisang raksasa + tulang tengah + sobekan
  | "bamboo-spray" // semprotan daun lanset bambu
  | "grass" // rumpun helai rumput
  | "shrub"; // semak pakis/pandan rendah

const alphaCache = new Map<string, THREE.CanvasTexture>();

export const foliageTexture = (
  kind: FoliageKind,
  base: string,
  seed = 7,
): THREE.CanvasTexture => {
  const key = `${kind}|${base}|${seed}`;
  const hit = alphaCache.get(key);
  if (hit) return hit;
  const S = 256;
  const canvas = document.createElement("canvas");
  canvas.width = S;
  canvas.height = S;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("2d canvas unavailable");
  const rand = mulberry32(seed * 104729 + kind.length * 977);
  ctx.clearRect(0, 0, S, S);
  // Mode tint-instance (base putih): tekstur membawa HUE hijau terang,
  // instanceColor mengalikan nilai — bukan abu-abu putih (audit R6:
  // rumput/semak/daun latar terbaca tambal abu-abu di semua fase).
  const tintMode = base.toUpperCase() === "#FFFFFF";
  const leafFill = (tone: number): string => {
    if (!tintMode) return shade(base, tone);
    const t = Math.max(0.35, Math.min(1.25, tone));
    const r = Math.round(96 + 70 * t);
    const g = Math.round(150 + 78 * t);
    const b = Math.round(72 + 52 * t);
    return `rgb(${Math.min(255, r)},${Math.min(255, g)},${Math.min(255, b)})`;
  };
  const leaf = (x: number, y: number, len: number, wid: number, ang: number, tone: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(ang);
    ctx.fillStyle = leafFill(tone);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(len * 0.5, -wid, len, 0);
    ctx.quadraticCurveTo(len * 0.5, wid, 0, 0);
    ctx.fill();
    ctx.strokeStyle = "rgba(20,34,18,0.35)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();
    ctx.restore();
  };
  if (kind === "leaf-cluster" || kind === "shrub") {
    // Massa daun padat: daun lebar bertumpuk, tepi bergerigi tapi
    // badan kartu penuh (bukan coretan jarang tembus langit).
    const n = kind === "shrub" ? 240 : 300;
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.pow(rand(), 0.55) * S * 0.44;
      const x = S / 2 + Math.cos(a) * r;
      const y = S / 2 + Math.sin(a) * r * 0.8;
      leaf(x, y, 30 + rand() * 34, 10 + rand() * 9, rand() * Math.PI * 2, 0.62 + rand() * 0.72);
    }
    for (let i = 0; i < 50; i++) {
      leaf(rand() * S, S * 0.55 + rand() * S * 0.4, 30 + rand() * 30, 10 + rand() * 8, rand() * Math.PI, 0.45 + rand() * 0.25);
    }
    // sorotan atas: daun terang di 1/3 atas agar kanopi bervolume
    for (let i = 0; i < 60; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.pow(rand(), 0.7) * S * 0.36;
      leaf(S / 2 + Math.cos(a) * r, S * 0.36 + Math.sin(a) * r * 0.6, 26 + rand() * 28, 9 + rand() * 7, rand() * Math.PI * 2, 1.02 + rand() * 0.4);
    }
  } else if (kind === "frond") {
    // Pelepah aren terbaca: rachis melengkung dari pangkal kiri-bawah
    // ke ujung kanan yang menjuntai, anak daun PITA LEBAR terisi penuh
    // dua sisi menyapu ke ujung (audit R6: palem = coretan bintang).
    const x0 = 10, y0 = S * 0.72, x1 = S - 12, y1 = S * 0.34;
    const rachisY = (t: number) =>
      y0 + (y1 - y0) * t - Math.sin(t * Math.PI) * S * 0.22 + t * t * S * 0.1;
    for (let i = 26; i >= 0; i--) {
      const t = 0.04 + (i / 26) * 0.94;
      const x = x0 + (x1 - x0) * t;
      const y = rachisY(t);
      const len = (30 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 74) * (1 - t * 0.25);
      // anak daun menyapu miring ke ujung, lebar 7-10px, tumpang tindih
      leaf(x, y, len, 7.5 + rand() * 3, -0.95 + t * 0.55, 0.78 + rand() * 0.55);
      leaf(x, y, len * 0.94, 7 + rand() * 3, 0.85 - t * 0.5, 0.66 + rand() * 0.5);
    }
    ctx.strokeStyle = tintMode ? "rgb(96,84,44)" : shade(base, 0.55);
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    for (let i = 1; i <= 20; i++) {
      const t = i / 20;
      ctx.lineTo(x0 + (x1 - x0) * t, rachisY(t));
    }
    ctx.stroke();
  } else if (kind === "banana") {
    // one giant paddle blade, base left, tip right, torn slits
    const grad = ctx.createLinearGradient(0, 0, S, 0);
    grad.addColorStop(0, leafFill(0.82));
    grad.addColorStop(0.55, leafFill(1.12));
    grad.addColorStop(1, leafFill(0.95));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(6, S / 2);
    ctx.quadraticCurveTo(S * 0.4, S * 0.06, S - 8, S * 0.42);
    ctx.quadraticCurveTo(S * 0.55, S * 0.78, 6, S / 2 + 10);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = leafFill(1.3);
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(4, S / 2 + 4);
    ctx.quadraticCurveTo(S * 0.5, S * 0.4, S - 10, S * 0.43);
    ctx.stroke();
    ctx.strokeStyle = "rgba(24,44,20,0.4)";
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 26; i++) {
      const x = 18 + i * 9;
      ctx.beginPath();
      ctx.moveTo(x, S / 2 - i * 0.7);
      ctx.lineTo(x + 14, S * 0.16 + rand() * 22);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, S / 2 - i * 0.7 + 6);
      ctx.lineTo(x + 12, S * 0.72 - rand() * 18);
      ctx.stroke();
    }
    // tears: clear slits from the edge (penanda pisang)
    ctx.globalCompositeOperation = "destination-out";
    for (let i = 0; i < 4; i++) {
      const x = 70 + rand() * 140;
      ctx.fillRect(x, S * 0.08, 3.5, S * 0.3);
    }
    ctx.globalCompositeOperation = "source-over";
  } else if (kind === "bamboo-spray") {
    for (let b = 0; b < 7; b++) {
      const bx = 26 + b * 32;
      ctx.strokeStyle = tintMode ? "rgb(110,128,66)" : shade(base, 0.7);
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(bx, S);
      ctx.quadraticCurveTo(bx + 16, S * 0.5, bx + 34, S * 0.14);
      ctx.stroke();
      for (let i = 0; i < 15; i++) {
        const t = i / 15;
        leaf(bx + t * 30, S - t * S * 0.82, 38 + rand() * 30, 6, -0.75 + rand() * 0.5, 0.78 + rand() * 0.6);
        leaf(bx + t * 30, S - t * S * 0.82, 34 + rand() * 26, 5.6, 2.5 + rand() * 0.5, 0.7 + rand() * 0.5);
      }
    }
  } else {
    // Rumput: rumpun kipas dari pangkal sempit di tengah-bawah,
    // helai lebar meruncing tinggi tak rata, pangkal gelap menyatu
    // tanah — siluet BUKAN persegi tambal (audit R6).
    const baseGrad = ctx.createRadialGradient(S / 2, S, 4, S / 2, S, S * 0.42);
    baseGrad.addColorStop(0, leafFill(0.42));
    baseGrad.addColorStop(1, "rgba(40,60,34,0)");
    ctx.fillStyle = baseGrad;
    ctx.beginPath();
    ctx.ellipse(S / 2, S, S * 0.4, S * 0.3, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 44; i++) {
      const spread = (rand() - 0.5) * 2;
      const x = S / 2 + spread * S * 0.16;
      const h = S * (0.34 + rand() * 0.58) * (1 - Math.abs(spread) * 0.28);
      const lean = spread * S * 0.3 + (rand() - 0.5) * 26;
      const wHalf = 3.2 + rand() * 2.6;
      ctx.fillStyle = leafFill(0.55 + rand() * 0.75);
      ctx.beginPath();
      ctx.moveTo(x - wHalf, S);
      ctx.quadraticCurveTo(x - wHalf * 0.4 + lean * 0.35, S - h * 0.62, x + lean, S - h);
      ctx.quadraticCurveTo(x + wHalf * 0.4 + lean * 0.35, S - h * 0.58, x + wHalf, S);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  alphaCache.set(key, tex);
  return tex;
};

export interface FoliageMaterial {
  material: THREE.MeshStandardMaterial;
  depth: THREE.MeshDepthMaterial;
  distance: THREE.MeshDistanceMaterial;
}

/** Alpha-tested foliage card material + matching shadow materials. */
export const foliageMaterial = (
  kind: FoliageKind,
  base: string,
  seed = 7,
): FoliageMaterial => {
  const map = foliageTexture(kind, base, seed);
  return {
    material: new THREE.MeshStandardMaterial({
      map,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.96,
      // Emissive hijau tua, TIDAK PERNAH putih: putih = cucian abu-abu
      // yang membunuh warna fase di semua kartu instancing (audit R6).
      emissive: new THREE.Color("#1E3320"),
      emissiveIntensity: 0.07,
    }),
    depth: new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map,
      alphaTest: 0.42,
    }),
    distance: new THREE.MeshDistanceMaterial({ map, alphaTest: 0.42 }),
  };
};
