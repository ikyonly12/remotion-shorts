/**
 * paperWorldChunks.ts — the giant Nusantara paper map as streamed chunks (MASTER_PLAN §6.2, phase 5a).
 *
 * The land is a GLOBAL lattice of cells (config/paper_dressing.json map.cell); a chunk is cells_per_chunk x
 * cells_per_chunk of them, so no piece ever straddles two chunks and neighbours tile without a seam by construction.
 * A chunk's pieces are a pure function of its cells (integer hash per cell, never a running rng): the same chunk is
 * identical whenever, wherever and in whatever frame order it is built — Remotion shards render frames out of order.
 *
 * Rendering: ONE instanced pool per (recipe, region palette) for the whole world, refilled every frame from the chunks
 * in the camera's frustum, so the draw count does not grow with the size of the map. Level of detail is per PIECE
 * (its own distance, its own keep hash), not per chunk: the density thins continuously with distance and a piece
 * shrinks out over `fade` instead of popping, so no LOD ring and no chunk border shows.
 *
 * Ink: a piece folds up once its ground is fully inked (paperMap firstFullInk / riseProgress, on twos); unvisited land
 * stays a pencil sketch with its pieces folded flat.
 */
import * as THREE from "three";
import type { PaperKit } from "./paperWorld";
import { DRESS, pickMapRecipe, type DressDoc } from "./paperDressing";
import { instanceRecipe } from "./paperRecipe";
import { INK_FULL, LAYER, PAPER_MAP, easeOutBack, pickRoof, roofMixOf, footprintInk, pointInPoly, project, regionAt, riseProgress, unproject, vnoise, type InkState, type PaperMapDoc, type ScatterPiece } from "./paperMap";
import { stepped } from "./paperMotion";

export type ChunkCfg = {
  cells_per_chunk: number;      // chunk edge in cells
  hmax: number;                 // map units: tallest piece (frustum test box height)
  size_max: number;             // map units: on-screen size measure of the largest piece (sets the build radius)
  lod: { full: number; thin: number; min: number; keep_far: number; fade: number };   // per-piece thinning by on-screen size
  pool_min: number;             // first capacity of a pool (grows x2)
};
export type ChunkPiece = ScatterPiece & { keep: number; chunk: string; roof?: number };
export type ChunkFrame = { chunks: number; instances: number; pools: number };
export type ChunkWorld = {
  root: THREE.Group;
  cfg: ChunkCfg; size: number;
  /** pieces of chunk (cx, cz), built on first use and cached (pure) */
  chunk: (cx: number, cz: number) => ChunkPiece[];
  /** chunks in the lens at this pose: sorted keys */
  visible: (cam: THREE.PerspectiveCamera) => string[];
  update: (cam: THREE.PerspectiveCamera, t: number) => ChunkFrame;
  /** the drawn state, order-free: one sorted line per pool (count + matrix checksum) — for the frame-order gate */
  state: () => string[];
  landAt: (x: number, z: number) => boolean;
  /** every stored (inked) piece of the chunks within `halfW` of a polyline (ink / pop-up gates) */
  piecesAlong: (line: { x: number; z: number }[], halfW: number) => ChunkPiece[];
  dispose: () => void;
};

/** integer hash of a lattice cell -> [0, 1) (murmur3 finaliser; no sin, no running state) */
export function cellHash(gx: number, gz: number, salt: number): number {
  let h = Math.imul(gx | 0, 0x27d4eb2d) ^ Math.imul(gz | 0, 0x165667b1) ^ Math.imul(salt | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const chunkKey = (cx: number, cz: number) => `c${cx}_${cz}`;
/** on-screen size of a piece: its size measure / the frame height at its distance (fraction of the frame) */
export const screenFrac = (size: number, dist: number, tanHalfFov: number) => size / (2 * Math.max(1e-6, dist) * tanHalfFov);
/** per-piece level of detail 0..1 by ON-SCREEN size (scale-free: the same at the low flight and at a high cruise):
 * every piece at >= lod.full of the frame, a keep_far share at lod.thin, none at lod.min, linear between; a piece
 * shrinks out over `fade` of its keep hash (no pop, no ring) */
export function lodKeep(C: ChunkCfg, frac: number, keep: number): number {
  const { full, thin, min, keep_far, fade } = C.lod;
  const kp = frac >= full ? 1 : frac >= thin ? keep_far + (1 - keep_far) * ((frac - thin) / (full - thin)) : frac <= min ? 0 : keep_far * ((frac - min) / (thin - min));
  const q = Math.min(1, Math.max(0, (kp - keep) / fade));
  return q * q * (3 - 2 * q);
}
/** size measure of a piece (map units) — the same for the LOD and the pop gate */
export const pieceSize = (p: { r: number; s: number }) => p.r * 4 * p.s;

export function createChunkWorld(kit: PaperKit, opts: { ink: InkState; duration: number; stepFps: number; landY?: number; m?: PaperMapDoc; d?: DressDoc }): ChunkWorld {
  const m = opts.m ?? PAPER_MAP, d = opts.d ?? DRESS, DM = d.map, C: ChunkCfg = DM.chunks;
  const cell = DM.cell, N = C.cells_per_chunk, size = cell * N, landY = opts.landY ?? LAYER.land;
  const polys = m.islands.map((i) => {
    const pts = i.outline.map((ll) => { const p = project(ll, m); return [p.x, p.z]; });
    const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
    return { pts, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) };
  });
  const landAt = (x: number, z: number) => polys.some((p) => x >= p.x0 && x <= p.x1 && z >= p.z0 && z <= p.z1 && pointInPoly(x, z, p.pts));
  // ink only grows (bloom radii never shrink), so: inked at the end of the shot? then bisect the first stepped time
  // at which the whole footprint is inked (= paperMap firstFullInk, in log time)
  const t1 = stepped(opts.duration, opts.stepFps);
  const riseTime = (f: { x: number; z: number; r: number }) => {
    if (footprintInk(opts.ink, f, t1) < INK_FULL) return Infinity;
    if (footprintInk(opts.ink, f, 0) >= INK_FULL) return -Infinity;
    let lo = 0, hi = Math.round(t1 * opts.stepFps);
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (footprintInk(opts.ink, f, mid / opts.stepFps) >= INK_FULL) hi = mid; else lo = mid; }
    return hi / opts.stepFps;
  };
  const cache = new Map<string, ChunkPiece[]>();
  const chunk = (cx: number, cz: number): ChunkPiece[] => {
    const key = chunkKey(cx, cz);
    const hit = cache.get(key);
    if (hit) return hit;
    const out: ChunkPiece[] = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const gx = cx * N + i, gz = cz * N + j, h = (k: number) => cellHash(gx, gz, k);
      const x = (gx + 0.2 + 0.6 * h(1)) * cell, z = (gz + 0.2 + 0.6 * h(2)) * cell;
      if (!landAt(x, z)) continue;
      // the same village / forest / open-field rules as the corridor scatter, on the global lattice
      const roll = h(3), village = vnoise(x * 0.45, z * 0.45) > DM.village_noise;
      if (roll < (village ? DM.open_share[0] : DM.open_share[1])) continue;
      const kind = village && roll < 0.75 ? "house" : "tree", s = 0.8 + 0.4 * h(5);
      const foot = { x, z, r: kind === "house" ? 0.07 * s : 0.06 * s };
      // never inked during this shot: it stays folded flat in the pencil sketch — not stored, not drawn
      const riseT0 = riseTime(foot);
      if (riseT0 === Infinity) continue;
      const region = regionAt(unproject({ x, z }, m), m)?.id ?? "default";
      out.push({ kind, ...foot, yaw: h(4) * Math.PI * 2, s, riseT0, recipe: pickMapRecipe(kind === "house" ? "houses" : "flora", region, h(6), d), region, keep: h(7), chunk: key, roof: kind === "house" ? pickRoof(roofMixOf(m.regions.find((x) => x.id === region) ?? m.regions[0], m), h(8)) : 0 });
    }
    cache.set(key, out);
    return out;
  };
  const frustum = new THREE.Frustum(), PM = new THREE.Matrix4(), box = new THREE.Box3(), RAY = new THREE.Vector3();
  const visible = (cam: THREE.PerspectiveCamera) => {
    cam.updateMatrixWorld();
    frustum.setFromProjectionMatrix(PM.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
    // build radius: where even the largest piece falls under lod.min of the frame
    const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), dmax = C.size_max / (2 * tanH * C.lod.min);
    const keys: string[] = [];
    if (cam.position.y - landY > dmax) return keys;
    // ground footprint of the frustum (edge rays hit y = land or stop at dmax), as a chunk range
    let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
    const add = (x: number, z: number) => { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); };
    add(cam.position.x, cam.position.z);
    for (const [nx, ny] of [[-1, -1], [1, -1], [1, 1], [-1, 1], [0, 1], [0, -1], [-1, 0], [1, 0], [0, 0]]) {
      const dir = RAY.set(nx, ny, 0.5).unproject(cam).sub(cam.position).normalize();
      const hit = dir.y < -1e-6 ? (cam.position.y - landY) / -dir.y : Infinity;
      const tt = Math.min(hit, dmax);
      add(cam.position.x + dir.x * tt, cam.position.z + dir.z * tt);
    }
    for (let cx = Math.floor(x0 / size); cx <= Math.floor(x1 / size); cx++) {
      for (let cz = Math.floor(z0 / size); cz <= Math.floor(z1 / size); cz++) {
        box.min.set(cx * size, 0, cz * size); box.max.set((cx + 1) * size, C.hmax, (cz + 1) * size);
        if (box.distanceToPoint(cam.position) > dmax || !frustum.intersectsBox(box)) continue;
        keys.push(chunkKey(cx, cz));
      }
    }
    return keys.sort();
  };
  // ---- pools: one instanced recipe per (recipe, region), grown x2 when a frame needs more
  const root = new THREE.Group();
  root.name = "paperChunks";
  type Pool = { inst: ReturnType<typeof instanceRecipe>; k: number; recipe: string; region: string };
  const pools = new Map<string, Pool>();
  const pool = (p: ChunkPiece, need: number): Pool => {
    const key = `${p.recipe}|${p.region}|${p.roof ?? 0}`;
    let q = pools.get(key);
    if (!q || q.inst.capacity < need) {
      if (q) root.remove(q.inst.root);
      let cap = q ? q.inst.capacity : C.pool_min;
      while (cap < need) cap *= 2;
      const rg = m.regions.find((x) => x.id === p.region) ?? m.regions[0];
      // B17: the house's roof material from the region's roof mix (one pool per recipe x region x roof)
      const pal = { ...rg.palette, roof: roofMixOf(rg, m)[p.roof ?? 0]?.roof ?? rg.palette.roof };
      const inst = instanceRecipe(kit, p.recipe!, 0, { seed: 3, region: pal, capacity: cap });
      inst.root.name = `pool:${key}`;
      q = { inst, k: DM.units_per_m * (p.kind === "tree" ? DM.flora_scale : 1), recipe: p.recipe!, region: p.region! };
      pools.set(key, q);
      root.add(inst.root);
    }
    return q;
  };
  const M4 = new THREE.Matrix4(), KS = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S = new THREE.Vector3(), P = new THREE.Vector3();


  let drawn = new Map<string, Float32Array>();
  const update = (cam: THREE.PerspectiveCamera, t: number): ChunkFrame => {
    const keys = visible(cam);
    const tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const per = new Map<string, { p: ChunkPiece; lod: number }[]>();
    for (const key of keys) {
      const [cx, cz] = key.slice(1).split("_").map(Number);
      for (const p of chunk(cx, cz)) {
        const lod = lodKeep(C, screenFrac(pieceSize(p), Math.hypot(p.x - cam.position.x, landY - cam.position.y, p.z - cam.position.z), tanH), p.keep);
        if (lod <= 0) continue;
        const pk = `${p.recipe}|${p.region}|${p.roof ?? 0}`;
        if (!per.has(pk)) per.set(pk, []);
        per.get(pk)!.push({ p, lod });
      }
    }
    let instances = 0;
    const now = new Map<string, Float32Array>();
    for (const [key, q] of pools) if (!per.has(key)) q.inst.setCount(0);
    for (const [key, list] of per) {
      const q = pool(list[0].p, list.length);
      KS.makeScale(q.k, q.k, q.k);
      const arr = new Float32Array(list.length * 16);
      list.forEach(({ p, lod }, i) => {
        const k = riseProgress(p, t, opts.stepFps), e = k <= 0 ? 0 : easeOutBack(k);
        E.set(-(1 - e) * Math.PI / 2, p.yaw, 0, "YXZ");
        Q.setFromEuler(E);
        S.setScalar(k <= 0 ? 1e-4 : p.s * lod);
        P.set(p.x, landY, p.z);
        M4.compose(P, Q, S).multiply(KS);
        q.inst.set(i, M4);
        M4.toArray(arr, i * 16);
      });
      q.inst.setCount(list.length);
      q.inst.commit();
      instances += list.length;
      now.set(key, arr);
    }
    drawn = now;
    return { chunks: keys.length, instances, pools: per.size };
  };
  const state = () => [...drawn.entries()].map(([k, a]) => {
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += a[i] * ((i % 13) + 1);
    return `${k} n${a.length / 16} ${sum.toFixed(3)}`;
  }).sort();
  const piecesAlong = (line: { x: number; z: number }[], halfW: number) => {
    const keys = new Set<string>();
    for (let i = 0; i < line.length; i++) {
      const a = line[i], b = line[Math.min(line.length - 1, i + 1)], n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / (size / 2)));
      for (let k = 0; k <= n; k++) {
        const x = a.x + (b.x - a.x) * (k / n), z = a.z + (b.z - a.z) * (k / n);
        for (let cx = Math.floor((x - halfW) / size); cx <= Math.floor((x + halfW) / size); cx++) for (let cz = Math.floor((z - halfW) / size); cz <= Math.floor((z + halfW) / size); cz++) keys.add(`${cx},${cz}`);
      }
    }
    return [...keys].sort().flatMap((k) => { const [cx, cz] = k.split(",").map(Number); return chunk(cx, cz); });
  };
  return { root, cfg: C, size, chunk, visible, update, state, landAt, piecesAlong, dispose: () => { pools.clear(); cache.clear(); } };
}
