// R5 world — procedural OBJECT-space textures (Bagian 9): pigment grain and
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
    const f = 0.82 + field[i] * 0.36;
    img.data[i * 4] = Math.min(255, baseColor.r * 255 * f);
    img.data[i * 4 + 1] = Math.min(255, baseColor.g * 255 * f);
    img.data[i * 4 + 2] = Math.min(255, baseColor.b * 255 * f);
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);

  // horizontal brush dabs (never diagonal hatching)
  ctx.globalAlpha = 0.1;
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = rand() > 0.5 ? shade(base, 1.18) : shade(base, 0.82);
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
      ctx.fillStyle = "rgba(30,18,10,0.55)";
      ctx.fillRect(0, y, SIZE, 2);
      ctx.strokeStyle = "rgba(40,24,12,0.28)";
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
      ctx.strokeStyle = rand() > 0.45 ? "rgba(52,38,20,0.5)" : "rgba(214,188,140,0.4)";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 4, y + len);
      ctx.stroke();
    }
    for (let r = 0; r < 4; r++) {
      ctx.fillStyle = "rgba(30,20,10,0.35)";
      ctx.fillRect(0, (r * SIZE) / 4, SIZE, 3);
    }
  } else if (kind === "stone") {
    for (let i = 0; i < 46; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const rx = 16 + rand() * 30;
      const ry = rx * (0.62 + rand() * 0.25);
      ctx.fillStyle = shade(base, 0.86 + rand() * 0.34);
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, rand() * 0.6 - 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(20,22,20,0.45)";
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.13)";
      ctx.beginPath();
      ctx.ellipse(x - rx * 0.3, y - ry * 0.35, rx * 0.45, ry * 0.3, -0.4, 0, Math.PI * 2);
      ctx.fill();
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
    for (let i = 0; i < 520; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      const r = 4 + rand() * 11;
      ctx.fillStyle = shade(base, 0.78 + rand() * 0.55);
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * 0.72, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === "earth") {
    for (let i = 0; i < 700; i++) {
      const x = rand() * SIZE;
      const y = rand() * SIZE;
      ctx.strokeStyle = rand() > 0.5 ? "rgba(90,120,70,0.5)" : "rgba(40,32,20,0.45)";
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (rand() - 0.5) * 3, y - 3 - rand() * 6);
      ctx.stroke();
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
}

/** the one matte-pigment material; colour lives in the texture */
export const pigmentMaterial = (base: string, opts: PigmentMaterialOpts = {}): THREE.MeshStandardMaterial => {
  const tex = pigmentTexture(opts.kind ?? "pigment", base, opts.seed ?? 7).clone();
  tex.needsUpdate = true;
  const [rx, ry] = opts.repeat ?? [1, 1];
  tex.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({
    map: tex,
    roughness: opts.roughness ?? 0.96,
    metalness: 0,
    flatShading: opts.flatShading ?? false,
    vertexColors: opts.vertexColors ?? false,
  });
};
