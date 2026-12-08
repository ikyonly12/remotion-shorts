/**
 * chunkProbe.ts — T0 probe of the giant-map chunk world (src/core/paperWorldChunks.ts, MASTER_PLAN 6.2 / phase 5a).
 * Run by scripts/qa_paper_chunks.mjs (headless, no WebGL). Bands: config/paper_quality.json "chunks".
 *   [PAPER_CHUNK_EMPTY]  a land chunk of the densest island carries < empty_min pieces per land cell
 *   [PAPER_CHUNK_SEAM]   along a border between two land chunks the density differs from the interior (seam_ratio) or
 *                        two pieces of neighbouring chunks overlap (< min_sep)
 *   [PAPER_CHUNK_ORDER]  a frame drawn directly differs from the same frame drawn after other frames (shards render
 *                        frames out of order)
 *   [PAPER_CHUNK_LOD_POP] a piece's on-screen height jumps between consecutive frames (> pop_max of the frame)
 *   [PAPER_RENDER_BUDGET] the streamed world needs more than draws_max draw calls in one frame
 */
import * as THREE from "three";
import { createPaperKit, resolvePaperLook } from "../../core/paperWorld";
import { PAPER_MAP, project, type InkState } from "../../core/paperMap";
import { DRESS } from "../../core/paperDressing";
import { createChunkWorld, lodKeep, pieceSize, screenFrac, type ChunkPiece, type ChunkWorld } from "../../core/paperWorldChunks";
import { probeFrame, type SceneBands } from "../../core/paperFrameProbe";
import { TRAVEL } from "../../core/paperTravel";

export type ChunkBands = { island: string; empty_min: number; land_share_min: number; seam_ratio: [number, number]; seam_cells: number; min_sep: number; pop_max: number; climb_ratio: number; route: [number, number][] };
export type Issue = { code: string; msg: string };
const ASPECT = 9 / 16;

/** the probe camera: a low oblique flight along `route` ([lon, lat] waypoints), frame f of `frames` */
/** frames of the probe flight: the route flown at the travel pace (pace_w_s frame widths per second, low lens) */
export function routeFrames(b: ChunkBands): number {
  const pts = b.route.map((ll) => project(ll as [number, number]));
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
  const w = 2 * TRAVEL.dist_low * Math.tan(THREE.MathUtils.degToRad(TRAVEL.fov / 2)) * TRAVEL.aspect;
  return Math.max(2, Math.round(len / (TRAVEL.pace_w_s * w) * TRAVEL.fps));
}
const routeCurveCache = new WeakMap<ChunkBands["route"], THREE.CatmullRomCurve3>();
export function routeCam(b: ChunkBands, f: number, climb?: { ratio: number; frames: number }): THREE.PerspectiveCamera {
  // a smooth route (Catmull-Rom): a polyline corner would teleport the camera, which is not a pop of the world
  let curve = routeCurveCache.get(b.route);
  if (!curve) {
    curve = new THREE.CatmullRomCurve3(b.route.map((ll) => { const p = project(ll as [number, number]); return new THREE.Vector3(p.x, 0.08, p.z); }));
    routeCurveCache.set(b.route, curve);
  }
  const u = Math.min(0.999, Math.max(0, f / (routeFrames(b) - 1)));
  const look = curve.getPointAt(u), tg = curve.getTangentAt(u);
  // the travel lens of the Style Pack (low flight): what the world is judged through
  // climb: the cruise zoom of the travel plan (log distance, pitch low -> high) over climb.frames
  const c = climb ? Math.min(1, f / climb.frames) : 0, e = c * c * (3 - 2 * c);
  const dist = TRAVEL.dist_low * Math.pow(climb?.ratio ?? 1, e);
  const dir = new THREE.Vector3(tg.x, 0, tg.z).normalize(), r = THREE.MathUtils.degToRad(TRAVEL.pitch_low + (TRAVEL.pitch_high - TRAVEL.pitch_low) * e);
  const cam = new THREE.PerspectiveCamera(TRAVEL.fov, ASPECT, 0.05, dist * 30);
  cam.position.copy(look).addScaledVector(dir, -dist * Math.cos(r)).setY(look.y + dist * Math.sin(r));
  cam.lookAt(look);
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return cam;
}
// the whole map inked: the data's density is judged, not how far the ink of one shot reaches
const inkAll = (): InkState => ({ visited: [{ x: 0, z: 0, r: 1e5 }], blooms: [] });

/** density per land cell of chunk (cx, cz) and its land share (cells whose centre is land) */
function density(w: ChunkWorld, cx: number, cz: number, pieces: (cx: number, cz: number) => ChunkPiece[], band?: { side: "x0" | "x1" | "z0" | "z1"; cells: number }) {
  const N = w.cfg.cells_per_chunk, cell = w.size / N;
  let land = 0, n = 0;
  const inBand = (x: number, z: number) => {
    if (!band) return true;
    const lx = x - cx * w.size, lz = z - cz * w.size, bw = band.cells * cell;
    return band.side === "x0" ? lx < bw : band.side === "x1" ? lx > w.size - bw : band.side === "z0" ? lz < bw : lz > w.size - bw;
  };
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x = (cx * N + i + 0.5) * cell, z = (cz * N + j + 0.5) * cell;
    if (inBand(x, z) && w.landAt(x, z)) land++;
  }
  for (const p of pieces(cx, cz)) if (inBand(p.x, p.z)) n++;
  return { land, n, per: land ? n / land : 0, share: land / (band ? band.cells * N : N * N) };
}

/** chunks fully inside the bounding box of `island` */
function islandChunks(w: ChunkWorld, island: string): [number, number][] {
  const isl = PAPER_MAP.islands.find((i) => i.id === island)!;
  const pts = isl.outline.map((ll) => project(ll));
  const x0 = Math.min(...pts.map((p) => p.x)), x1 = Math.max(...pts.map((p) => p.x)), z0 = Math.min(...pts.map((p) => p.z)), z1 = Math.max(...pts.map((p) => p.z));
  const out: [number, number][] = [];
  for (let cx = Math.floor(x0 / w.size); cx <= Math.floor(x1 / w.size); cx++) for (let cz = Math.floor(z0 / w.size); cz <= Math.floor(z1 / w.size); cz++) out.push([cx, cz]);
  return out;
}

export function checkEmptyAndSeams(w: ChunkWorld, b: ChunkBands, pieces: (cx: number, cz: number) => ChunkPiece[] = w.chunk): Issue[] {
  const out: Issue[] = [];
  const chunks = islandChunks(w, b.island);
  const land = new Set<string>();
  const empty: string[] = [];
  for (const [cx, cz] of chunks) {
    const d = density(w, cx, cz, pieces);
    if (d.share < b.land_share_min) continue;
    land.add(`${cx},${cz}`);
    if (d.per < b.empty_min) empty.push(`c${cx}_${cz} ${d.per.toFixed(2)}`);
  }
  if (!land.size) out.push({ code: "PAPER_CHUNK_EMPTY", msg: `no land chunk on ${b.island} (land share >= ${b.land_share_min})` });
  if (empty.length) out.push({ code: "PAPER_CHUNK_EMPTY", msg: `${empty.length}/${land.size} land chunk(s) of ${b.island} under ${b.empty_min} pieces per land cell (${empty.slice(0, 4).join(", ")}) — FIX: map.open_share / village_noise / flora lists in config/paper_dressing.json` });
  // seams: each land chunk vs its +x and +z neighbour: border bands against the two interiors, and overlap
  const seams: string[] = [], overlaps: string[] = [];
  for (const key of land) {
    const [cx, cz] = key.split(",").map(Number);
    for (const [dx, dz, sa, sb] of [[1, 0, "x1", "x0"], [0, 1, "z1", "z0"]] as const) {
      if (!land.has(`${cx + dx},${cz + dz}`)) continue;
      const A = density(w, cx, cz, pieces), B = density(w, cx + dx, cz + dz, pieces);
      const bA = density(w, cx, cz, pieces, { side: sa, cells: b.seam_cells }), bB = density(w, cx + dx, cz + dz, pieces, { side: sb, cells: b.seam_cells });
      const inner = (A.per + B.per) / 2, edge = (bA.n + bB.n) / Math.max(1, bA.land + bB.land);
      if (bA.land + bB.land >= b.seam_cells * w.cfg.cells_per_chunk && inner > 0) {
        const r = edge / inner;
        if (r < b.seam_ratio[0] || r > b.seam_ratio[1]) seams.push(`c${cx}_${cz}|c${cx + dx}_${cz + dz} ${r.toFixed(2)}`);
      }
      for (const p of pieces(cx, cz)) for (const q of pieces(cx + dx, cz + dz)) if (Math.hypot(p.x - q.x, p.z - q.z) < b.min_sep) overlaps.push(`${p.chunk}/${q.chunk}`);
    }
  }
  if (seams.length) out.push({ code: "PAPER_CHUNK_SEAM", msg: `${seams.length} chunk border(s) whose density differs from the interior (band ${b.seam_ratio.join("-")}x): ${seams.slice(0, 4).join(", ")} — FIX: place on the global cell lattice, never per-chunk margins or a per-chunk rng` });
  if (overlaps.length) out.push({ code: "PAPER_CHUNK_SEAM", msg: `${overlaps.length} piece pair(s) of neighbouring chunks closer than ${b.min_sep} (${overlaps.slice(0, 3).join(", ")}) — FIX: jitter inside the cell` });
  return out;
}

/** frame-order independence: frame f drawn by a fresh world vs drawn after a sweep over other frames */
export function checkOrder(make: () => ChunkWorld, b: ChunkBands): Issue[] {
  const f = Math.floor(routeFrames(b) * 0.6), t = f / 30;
  const a = make();
  a.update(routeCam(b, f), t);
  const sa = a.state();
  const c = make();
  for (const g of [routeFrames(b) - 1, 0, Math.floor(routeFrames(b) * 0.3), f + 7]) c.update(routeCam(b, g), g / 30);
  c.update(routeCam(b, f), t);
  const sc = c.state();
  a.dispose(); c.dispose();
  const diff = sa.filter((l, i) => l !== sc[i]);
  return sa.length !== sc.length || diff.length ? [{ code: "PAPER_CHUNK_ORDER", msg: `frame ${f} drawn after other frames differs from the same frame drawn first (${diff.slice(0, 2).join(" | ") || `${sa.length} vs ${sc.length} pools`}) — FIX: chunk content from the cell hash only, no state carried between frames` }] : [];
}

/** LOD pop: the largest change of a piece's on-screen height (fraction of the frame) between consecutive frames */
export function lodPop(w: ChunkWorld, b: ChunkBands, climb?: { ratio: number; frames: number }): { max: number; frame: number } {
  // a piece INSIDE the frame now vs one frame earlier: its size change; a piece that was not drawn one frame earlier
  // counts only if it was already inside that frame (it appeared in place = a pop); entering over a frame edge is motion
  // measured: the change of the LOD factor x the on-screen size (a piece growing as the lens nears it is not a pop)
  let prev = new Map<ChunkPiece, number>(), prevCam: THREE.PerspectiveCamera | null = null, max = 0, at = 0;
  const V = new THREE.Vector3();
  const inFrame = (cam: THREE.PerspectiveCamera, p: ChunkPiece) => { V.set(p.x, 0.08, p.z).project(cam); return Math.abs(V.x) < 1 && Math.abs(V.y) < 1 && V.z < 1; };
  const sizes = new Map<ChunkPiece, number>();
  for (let f = 0; f < (climb ? climb.frames : routeFrames(b)); f++) {
    const cam = routeCam(b, f, climb), tanH = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)), now = new Map<ChunkPiece, number>();
    for (const key of w.visible(cam)) {
      const [cx, cz] = key.slice(1).split("_").map(Number);
      for (const p of w.chunk(cx, cz)) {
        const fr = screenFrac(pieceSize(p), cam.position.distanceTo(V.set(p.x, 0.08, p.z)), tanH);
        now.set(p, lodKeep(w.cfg, fr, p.keep));
        sizes.set(p, fr);
      }
    }
    if (prevCam) for (const [p, l] of now) {
      if (!inFrame(cam, p)) continue;
      const was = prev.get(p);
      if (was === undefined && !inFrame(prevCam, p)) continue;
      const dh = Math.abs(l - (was ?? 0)) * sizes.get(p)!;
      if (dh > max) { max = dh; at = f; }
    }
    prev = now; prevCam = cam;
  }
  return { max, frame: at };
}

export function runChunks(b: ChunkBands, scene: SceneBands): { issues: Issue[]; rows: Record<string, unknown>[] } {
  const kit = createPaperKit(resolvePaperLook());
  const make = () => createChunkWorld(kit, { ink: inkAll(), duration: 10, stepFps: 15 });
  const w = make();
  const issues = [...checkEmptyAndSeams(w, b), ...checkOrder(make, b)];
  // low flight and a cruise climb (x climb_ratio, the plan's climb time): LOD only acts once the lens rises
  const climb = { ratio: b.climb_ratio, frames: Math.round(Math.max(TRAVEL.climb_min_s, (1.875 * Math.log(b.climb_ratio)) / TRAVEL.zoom_ln_per_s) * TRAVEL.fps) };
  const pops = [{ name: "low flight", ...lodPop(w, b) }, { name: `climb x${b.climb_ratio}`, ...lodPop(w, b, climb) }];
  for (const pop of pops) if (pop.max > b.pop_max) issues.push({ code: "PAPER_CHUNK_LOD_POP", msg: `${pop.name}: a piece's on-screen size jumps ${(pop.max * 100).toFixed(2)} % of the frame between frames ${pop.frame - 1}-${pop.frame} (> ${b.pop_max * 100} %) — FIX: wider lod.fade or a wider full..min band in config/paper_dressing.json map.chunks` });
  const pop = { max: Math.max(...pops.map((p) => p.max)) };
  const rows: Record<string, unknown>[] = [];
  let worst = 0, wf = 0;
  for (const f of [0, Math.floor(routeFrames(b) / 3), Math.floor(routeFrames(b) * 2 / 3), routeFrames(b) - 1]) {
    const cam = routeCam(b, f), st = w.update(cam, 9);
    const draws = probeFrame(w.root, cam, f, scene).draws;
    if (draws > worst) { worst = draws; wf = f; }
    rows.push({ frame: f, chunks: st.chunks, pools: st.pools, instances: st.instances, draws });
  }
  if (scene.draws_max && worst > scene.draws_max) issues.push({ code: "PAPER_RENDER_BUDGET", msg: `the chunk world needs ${worst} draw calls at probe frame ${wf} (> ${scene.draws_max}) — FIX: fewer (recipe, region) pools in view / merged recipes` });
  rows.push({ lod_pop_max: +pop.max.toFixed(4), chunk_cells: w.cfg.cells_per_chunk, chunk_size: +w.size.toFixed(3) });
  w.dispose(); kit.dispose();
  return { issues, rows };
}

/** broken engines: each must raise its code; the real one stays clean */
export function selfTest(b: ChunkBands): { name: string; want: string; got: string[] }[] {
  const kit = createPaperKit(resolvePaperLook());
  const make = () => createChunkWorld(kit, { ink: inkAll(), duration: 10, stepFps: 15 });
  const w = make();
  const codes = (l: Issue[]) => (l.length ? [...new Set(l.map((i) => i.code))] : ["(none)"]);
  const res: { name: string; want: string; got: string[] }[] = [];
  res.push({ name: "real chunks: empty + seams", want: "(none)", got: codes(checkEmptyAndSeams(w, b)) });
  // a per-chunk margin (pieces kept off the chunk border) shows a lane along every border
  const N = w.cfg.cells_per_chunk, cell = w.size / N;
  const margin = (cx: number, cz: number) => w.chunk(cx, cz).filter((p) => { const lx = p.x - cx * w.size, lz = p.z - cz * w.size; return lx > cell && lx < w.size - cell && lz > cell && lz < w.size - cell; });
  res.push({ name: "per-chunk border margin", want: "PAPER_CHUNK_SEAM", got: codes(checkEmptyAndSeams(w, b, margin)) });
  // a chunk that also fills its neighbour's first column (an overflowing jitter) overlaps pieces
  const spill = (cx: number, cz: number) => [...w.chunk(cx, cz), ...w.chunk(cx + 1, cz).filter((p) => p.x - (cx + 1) * w.size < cell).map((p) => ({ ...p, x: p.x - cell * 0.002, chunk: `spill${cx}` }))];
  res.push({ name: "jitter spills into neighbour", want: "PAPER_CHUNK_SEAM", got: codes(checkEmptyAndSeams(w, b, spill)) });
  // sparse island: most cells left open
  res.push({ name: "sparse land", want: "PAPER_CHUNK_EMPTY", got: codes(checkEmptyAndSeams(w, b, (cx, cz) => w.chunk(cx, cz).filter((p) => p.keep < 0.15))) });
  // a world that carries state between frames (a shared running counter) is order-dependent
  res.push({ name: "real world: frame order", want: "(none)", got: codes(checkOrder(make, b)) });
  let calls = 0;
  const leaky = () => { const x = make(); const up = x.update; x.update = (cam, t) => { cam.position.x += 1.5 * (calls++ % 3); cam.updateMatrixWorld(); return up(cam, t); }; return x; };
  res.push({ name: "state carried between frames", want: "PAPER_CHUNK_ORDER", got: codes(checkOrder(leaky, { ...b })) });
  w.dispose(); kit.dispose();
  return res;
}
export { DRESS };
