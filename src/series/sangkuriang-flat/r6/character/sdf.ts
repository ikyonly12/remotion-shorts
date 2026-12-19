/**
 * SILUET MENYATU VIA SDF (D2.3): tubuh bukan kotak+tabung terpisah,
 * melainkan satu medan jarak (metaball/kapsul meruncing per tulang)
 * yang disatukan (min) lalu diekstrak jadi satu kontur halus dengan
 * marching squares. Sambungan leher–bahu–dada, ketiak, pinggul–paha,
 * lutut menyatu tanpa celah dan tanpa sudut patah secara konstruksi.
 *
 * Koordinat: satuan H, x kanan, y BAWAH (layar), tanah y=0.
 */
import type {Vec2} from './skeleton';

export type Prim =
  | {k: 'capsule'; a: Vec2; b: Vec2; ra: number; rb: number}
  | {k: 'ellipse'; c: Vec2; rx: number; ry: number; rot?: number};

export const capsule = (a: Vec2, b: Vec2, ra: number, rb = ra): Prim =>
  ({k: 'capsule', a, b, ra, rb});
export const ellipse = (c: Vec2, rx: number, ry: number, rot = 0): Prim =>
  ({k: 'ellipse', c, rx, ry, rot});

const distPrim = (p: Prim, x: number, y: number): number => {
  if (p.k === 'capsule') {
    const abx = p.b.x - p.a.x;
    const aby = p.b.y - p.a.y;
    const t = Math.min(1, Math.max(0,
      ((x - p.a.x) * abx + (y - p.a.y) * aby) / (abx * abx + aby * aby || 1)));
    const dx = x - (p.a.x + abx * t);
    const dy = y - (p.a.y + aby * t);
    return Math.hypot(dx, dy) - (p.ra + (p.rb - p.ra) * t);
  }
  const rot = p.rot ?? 0;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const dx = x - p.c.x;
  const dy = y - p.c.y;
  const lx = dx * c + dy * s;
  const ly = -dx * s + dy * c;
  // Aproksimasi jarak elips (cukup untuk kontur halus).
  const q = Math.hypot(lx / p.rx, ly / p.ry);
  return (q - 1) * Math.min(p.rx, p.ry);
};

/** Medan jarak gabungan: negatif = di dalam siluet. */
export const sdfAt = (prims: Prim[], x: number, y: number): number => {
  let d = Infinity;
  for (const p of prims) {
    const dp = distPrim(p, x, y);
    if (dp < d) d = dp;
  }
  return d;
};

export type Bounds = {x0: number; y0: number; x1: number; y1: number};

export const primBounds = (prims: Prim[], pad = 0.02): Bounds => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const eat = (x: number, y: number, r: number) => {
    x0 = Math.min(x0, x - r); x1 = Math.max(x1, x + r);
    y0 = Math.min(y0, y - r); y1 = Math.max(y1, y + r);
  };
  for (const p of prims) {
    if (p.k === 'capsule') { eat(p.a.x, p.a.y, p.ra); eat(p.b.x, p.b.y, p.rb); }
    else eat(p.c.x, p.c.y, Math.max(p.rx, p.ry));
  }
  return {x0: x0 - pad, y0: y0 - pad, x1: x1 + pad, y1: y1 + pad};
};

/**
 * Ekstrak kontur SDF=0 jadi path SVG (koordinat H, y bawah).
 * cell = ukuran sel grid (H). Interpolasi linear di tepi sel membuat
 * kontur halus, bukan tangga piksel.
 */
export const contourPath = (prims: Prim[], cell = 0.0075): string => {
  if (prims.length === 0) return '';
  const b = primBounds(prims, cell * 2);
  const nx = Math.max(2, Math.ceil((b.x1 - b.x0) / cell));
  const ny = Math.max(2, Math.ceil((b.y1 - b.y0) / cell));
  const grid = new Float32Array((nx + 1) * (ny + 1));
  for (let j = 0; j <= ny; j++) {
    for (let i = 0; i <= nx; i++) {
      grid[j * (nx + 1) + i] = sdfAt(prims, b.x0 + i * cell, b.y0 + j * cell);
    }
  }
  // Segmen marching squares sebagai graf: simpul = tepi grid (kunci),
  // sisi = segmen kontur menghubungkan dua tepi. Dijahit jadi loop.
  type Pt = [number, number];
  type Seg = {aKey: string; bKey: string; aPt: Pt; bPt: Pt; used: boolean};
  const segList: Seg[] = [];
  const byKey = new Map<string, Seg[]>();
  const edgePt = (i: number, j: number, e: number): {key: string; pt: Pt} => {
    // e: 0 atas, 1 kanan, 2 bawah, 3 kiri — kunci global per tepi grid.
    const gi = e === 1 ? i + 1 : i;
    const gj = e === 2 ? j + 1 : j;
    const horiz = e === 0 || e === 2;
    const key = `${horiz ? 'h' : 'v'}${gi},${gj}`;
    const va = grid[gj * (nx + 1) + gi];
    const vb = horiz ? grid[gj * (nx + 1) + gi + 1] : grid[(gj + 1) * (nx + 1) + gi];
    const t = va / (va - vb || 1);
    const pt: Pt = horiz
      ? [b.x0 + (gi + t) * cell, b.y0 + gj * cell]
      : [b.x0 + gi * cell, b.y0 + (gj + t) * cell];
    return {key, pt};
  };
  // Tabel kasus: pasangan tepi yang disambung (bit: TL=1,TR=2,BR=4,BL=8; di dalam = d<0).
  const CASES: Record<number, number[][]> = {
    1: [[3, 0]], 2: [[0, 1]], 3: [[3, 1]], 4: [[1, 2]], 5: [[3, 0], [1, 2]],
    6: [[0, 2]], 7: [[3, 2]], 8: [[2, 3]], 9: [[0, 2]], 10: [[0, 1], [2, 3]],
    11: [[1, 2]], 12: [[1, 3]], 13: [[0, 1]], 14: [[3, 0]],
  };
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const tl = grid[j * (nx + 1) + i] < 0 ? 1 : 0;
      const tr = grid[j * (nx + 1) + i + 1] < 0 ? 2 : 0;
      const br = grid[(j + 1) * (nx + 1) + i + 1] < 0 ? 4 : 0;
      const bl = grid[(j + 1) * (nx + 1) + i] < 0 ? 8 : 0;
      const pairs = CASES[tl | tr | br | bl];
      if (!pairs) continue;
      for (const [e1, e2] of pairs) {
        const a = edgePt(i, j, e1);
        const c = edgePt(i, j, e2);
        const seg: Seg = {aKey: a.key, bKey: c.key, aPt: a.pt, bPt: c.pt, used: false};
        segList.push(seg);
        for (const k of [a.key, c.key]) {
          const arr = byKey.get(k) ?? [];
          arr.push(seg);
          byKey.set(k, arr);
        }
      }
    }
  }
  let d = '';
  for (const first of segList) {
    if (first.used) continue;
    const loop: Pt[] = [];
    let seg: Seg | undefined = first;
    let curKey = first.aKey;
    while (seg && !seg.used) {
      seg.used = true;
      if (seg.aKey === curKey) {
        loop.push(seg.aPt);
        curKey = seg.bKey;
      } else {
        loop.push(seg.bPt);
        curKey = seg.aKey;
      }
      seg = (byKey.get(curKey) ?? []).find((s) => !s.used);
    }
    if (loop.length < 3) continue;
    // Haluskan ringan (Chaikin 1x) supaya tidak ada sudut patah sel.
    const sm: Pt[] = [];
    for (let i = 0; i < loop.length; i++) {
      const p0 = loop[i];
      const p1 = loop[(i + 1) % loop.length];
      sm.push([p0[0] * 0.75 + p1[0] * 0.25, p0[1] * 0.75 + p1[1] * 0.25]);
      sm.push([p0[0] * 0.25 + p1[0] * 0.75, p0[1] * 0.25 + p1[1] * 0.75]);
    }
    d += sm.map((pt, i) =>
      `${i === 0 ? 'M' : 'L'}${pt[0].toFixed(4)},${pt[1].toFixed(4)}`).join('') + 'Z';
  }
  return d;
};
