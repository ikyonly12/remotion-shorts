/**
 * paperDressing.ts — layered dressing of the paper world from DATA (config/paper_dressing.json, MASTER_PLAN phase 5).
 * Every object is a recipe (paperRecipe). Three jobs:
 *   pickMapRecipe   which recipe a map village / forest cell gets, per region (paperMap.buildScatter places them)
 *   buildMapLayers  the depth the travel camera needs: paper clouds between camera and plane sweeping the frame edges
 *                   (foreground, B4), clouds ahead and volcano silhouettes on every island (far field, B9), wave
 *                   cards on the sea (B8)
 *   buildSetDressing the landing stage: houses + flora of the destination region in rings around the glide lane,
 *                   foreground props at the camera side, a far ring of mountains / trees (B1, B3, B5, B6, B9)
 * Seeded, no Math.random; positions only depend on the data and the route.
 */
import * as THREE from "three";
import dressJson from "../../config/paper_dressing.json";
import type { PaperKit } from "./paperWorld";
import { rng } from "./paperWorld";
import { buildRecipe, instanceRecipe, type RegionPal } from "./paperRecipe";
import { PAL } from "./paperStylePack";
import { markCloud } from "./paperFrameProbe";
import qualityJson from "../../config/paper_quality.json";
import recipesJson from "../../config/paper_recipes.json";

// Keep the material's SHAPE: a single material stays single. Wrapping it in an array (the 2026-12-07 version did
// `[ms].map(...)`) makes three.js draw / ray-cast the mesh per geometry group, and these cloud geometries have no
// groups, so the clouds were neither rendered nor hit: qa_paper_travel went 15 -> 21 issues (PAPER_DEPTH_LAYERS,
// PAPER_NO_FOREGROUND on travel/reveal/land) at e44e72f. Bisected 2026-12-11 (claude, gate pra-render Langkah 0).
const liftOne = (mat: THREE.Material) => {
  const m0 = (mat as THREE.MeshStandardMaterial).clone();
  if (m0.emissive) {
    m0.emissive.set(PAL.paper.white);
    m0.emissiveIntensity = 0.2;
  }
  return m0;
};
const liftCloudMat = (g: THREE.Object3D) => {
  g.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const ms = mesh.material;
    if (!ms) return;
    mesh.material = Array.isArray(ms) ? ms.map(liftOne) : liftOne(ms);
  });
};

type Range = [number, number];
export type DressDoc = {
  map: {
    units_per_m: number; cell: number; half_width: number; village_noise: number; open_share: Range; landmark_h: number;
    houses: Record<string, string[]>; flora: Record<string, string[]>; flora_scale: number; landmarks: Record<string, string>;
    sea: { recipe: string; count: number; scale: number; seed: number };
    far: { recipe: string; per_island: number; h: number; clear: number; seed: number };
    fg: { recipe: string; every_s: number; ta_every_s?: number; ta_w_mult?: number; ta_follow?: number; ta_max_in_view?: number; ta_min_in_view?: number; ta_probe_grid?: [number, number]; near: Range; side: Range; w: Range; inner: number; sight_r: number; seed: number };
    sky: { recipe: string; every: number; ahead: Range; side: Range; y: Range; w: Range; seed: number };
    sea_archipelago?: { seed: number; wave_recipe: string; wave_scale: number; wave_count: number; ship_recipes: string[]; ship_scale: number; ship_count: number; islet_recipe: string; islet_scale: number; islet_count: number };
    relief: { mountain_h: number; mountain_recipes: Record<string, string>; smoke_recipe: string; smoke_scale: number; river_step_deg: number };
    mid_clouds?: { recipe: string; seed: number; every_s: number; follow?: number; near_mult: Range; side: Range; inner: number; sight_r: number; w: Range };
    ridge: { every: number; lateral: Range; land: string[]; land_h: Range; sea: string[]; sea_h: Range; keep_clear: number; ahead: number; seed: number };
    chunks: { cells_per_chunk: number; hmax: number; size_max: number; lod: { full: number; thin: number; min: number; keep_far: number; fade: number }; pool_min: number };
  };
  set: {
    views: number; clear_lane: number; min_gap: number; sight_r: number; sight_samples: number;
    fg: { per_view: number; f: Range; side: Range; inner: number; sight_r: number; max_cut: number; gap: number; into: number; cloud_above: number; cloud_min_pitch_deg?: number; slide_up?: number; subject_clear?: number; cloud_w: Range; props: string[]; prop_h: Range; slide_k: number; slide: number };
    mid: { per_view: number; m: Range; lateral: number; house_share: number; house_scale: number; flora_scale: Range };
    far: { per_view: number; m: Range; lateral: number; recipes: string[]; near_r: number; near_scale?: Range; wide_reach: number; clear_frac: number; max_r: number };
  };
};
export const DRESS = dressJson as unknown as DressDoc;
const lerp = (r: Range, u: number) => r[0] + (r[1] - r[0]) * u;
/** a cloud's silhouette key for the clone gate: a jittered puff recipe draws a new outline per seed, a plain one is
 *  the same sticker whatever the seed */
function cloudKey(id: string, seed: number): string {
  const parts = ((recipesJson as unknown as { recipes: Record<string, { parts: { shape?: { puffs?: { jitter?: number } } }[] }> }).recipes[id]?.parts ?? []);
  return parts.some((p) => (p.shape?.puffs?.jitter ?? 0) > 0) ? `${id}:${seed}` : id;
}
const cloud = (kit: PaperKit, id: string, seed: number, region: RegionPal, w: number) => markCloud(sized(kit, id, seed, region, undefined, w), cloudKey(id, seed));

export function pickMapRecipe(slot: "houses" | "flora", region: string, u: number, d: DressDoc = DRESS): string {
  const list = d.map[slot][region] ?? d.map[slot].default;
  return list[Math.min(list.length - 1, Math.floor(u * list.length))];
}

/** height-normalised recipe: scaled so its bbox height is h (or its width w), origin at the base centre */
function sized(kit: PaperKit, id: string, seed: number, region: RegionPal, h?: number, w?: number): THREE.Group {
  const o = buildRecipe(kit, id, { seed, region });
  const s = new THREE.Box3().setFromObject(o).getSize(new THREE.Vector3());
  o.scale.setScalar(h ? h / Math.max(1e-3, s.y) : (w ?? 1) / Math.max(1e-3, s.x, s.z));
  const g = new THREE.Group();
  g.add(o);
  return g;
}

export type MapLayers = { fg: THREE.Group; far: THREE.Group; sea: THREE.Group; midClouds: THREE.Group; ridge: THREE.Group; /** clouds ahead of a LOW flight: from the high T-A lens they lie on the map as small stickers, so T-A hides them */ sky: THREE.Group; update: (wt: number, t?: number) => void };
/** lens -> subject sightline at one moment (world units) */
export type Sightline = { pos: THREE.Vector3; look: THREE.Vector3 };
/** true when a sphere (centre c, radius r) cuts any sightline: dressing frames the subject, it never covers it */
export function cutsSight<S extends Sightline>(c: THREE.Vector3, r: number, sight: S[], except?: (s: S) => boolean): boolean {
  const ab = new THREE.Vector3(), ac = new THREE.Vector3();
  return sight.some((s) => {
    if (except?.(s)) return false;
    ab.subVectors(s.look, s.pos); ac.subVectors(c, s.pos);
    const u = Math.max(0, Math.min(1, ac.dot(ab) / Math.max(1e-9, ab.lengthSq())));
    return ac.addScaledVector(ab, -u).length() < r;
  });
}
/**
 * Travel diorama layers along a route (corridor = route samples in map units). camHeight(i) is the camera height
 * above the plane at corridor sample i (the fg clouds hang between the two, so they pass between lens and subject).
 */
export function buildMapLayers(kit: PaperKit, corridor: { x: number; z: number; y?: number }[], islands: { x: number; z: number }[][], isLand: (x: number, z: number) => boolean, region: RegionPal, camAt: (u: number) => { dist: number; pitchDeg: number; alt: number; fov: number }, lens: (Sightline & { dir: THREE.Vector3; fov: number; t: number; ta?: boolean; high?: boolean })[], keepClear: { x: number; z: number }[] = [], tbCorridorLen = 3.0, d: DressDoc = DRESS): MapLayers {
  const M = d.map;
  const fg = new THREE.Group(), far = new THREE.Group(), sea = new THREE.Group(), midClouds = new THREE.Group(), ridge = new THREE.Group(), sky = new THREE.Group();
  sky.name = "dress:sky";
  fg.name = "dress:fg"; far.name = "dress:far"; sea.name = "dress:sea"; midClouds.name = "dress:mid_clouds"; ridge.name = "dress:ridge";
  const anims: ((wt: number, t: number) => void)[] = [];
  // route length + heading at each sample
  const acc: number[] = [0];
  for (let i = 1; i < corridor.length; i++) acc.push(acc[i - 1] + Math.hypot(corridor[i].x - corridor[i - 1].x, corridor[i].z - corridor[i - 1].z));
  const at = (s: number) => {
    const i = Math.max(1, acc.findIndex((a) => a >= s));
    const a = corridor[i - 1], b = corridor[Math.min(corridor.length - 1, i)];
    const L = Math.max(1e-6, acc[i] - acc[i - 1]), u = Math.min(1, Math.max(0, (s - acc[i - 1]) / L));
    const dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1;
    return { x: a.x + dx * u, z: a.z + dz * u, y: (a.y ?? 0) + ((b.y ?? 0) - (a.y ?? 0)) * u, tx: dx / n, tz: dz / n };
  };
  const total = acc[acc.length - 1];
  // foreground: paper clouds hung in the REAL lens's view every fg.every_s seconds, at a near fraction of the
  // lens->plane distance, straddling a frame edge; the camera flies on and they slide out past the frame (parallax)
  {
    const R = rng(M.fg.seed);
    const up = new THREE.Vector3(0, 1, 0);
    // lens position at lens time t (lens samples are evenly spaced in t)
    const dtL = lens.length > 1 ? Math.max(1e-6, lens[1].t - lens[0].t) : 1;
    const lensAt = (t: number) => lens[Math.max(0, Math.min(lens.length - 1, Math.round((t - (lens[0]?.t ?? 0)) / dtL)))].pos.clone();
    // T-A clouds (fg + mid) as placed: the post-pass below caps how many the lens sees at once
    const taClouds: { keep: boolean; obj: THREE.Object3D; home: THREE.Vector3; lens0: THREE.Vector3; follow: number; group: THREE.Group; r: number }[] = [];
    let k = 0, last = -Infinity, lastPos: THREE.Vector3 | null = null;
    for (const L of lens) {
      const gapT = L.ta ? (M.fg.ta_every_s ?? 0.1) : M.fg.every_s * 1.8;
      if (L.t - last < gapT) continue;
      if (!L.ta && lastPos && L.pos.distanceTo(lastPos) < 0.28) continue;
      last = L.t;
      lastPos = L.pos.clone();
      const D = L.pos.distanceTo(L.look), dir = L.dir.clone().normalize();
      const right = new THREE.Vector3().crossVectors(dir, up).normalize();
      const f = L.ta ? lerp([0.36, 0.54], R()) : lerp(M.fg.near, R());
      const halfW = f * D * Math.tan(THREE.MathUtils.degToRad(L.fov / 2)) * (9 / 16);
      // the cloud's inner edge stays >= inner x halfW off the centre line: it frames the subject, never covers it
      const sideRange: Range = L.ta ? M.fg.side : [0.76, 1.02];
      const inner = L.ta ? M.fg.inner : 0.6;
      const wf = lerp(M.fg.w, R()) * (L.ta ? (M.fg.ta_w_mult ?? 1.0) : 0.82);
      const side = (k % 2 ? 1 : -1) * Math.max(lerp(sideRange, R()), wf * 0.5 + inner) * halfW;
      const p = L.pos.clone().addScaledVector(dir, f * D).addScaledVector(right, side);
      k++;
      const sightClr = wf * halfW * M.fg.sight_r * (L.ta ? 0.85 : 1);
      if (cutsSight(p, sightClr, lens, (o) => Math.abs(o.t - L.t) < 1e-6)) continue;
      const c = cloud(kit, M.fg.recipe, 20 + k, region, wf * halfW * 1.65);
      c.position.copy(p);
      // Tilt gently toward zenith sky + warm bounce lift so floating paper clouds read crisp cream-white even in low afternoon sun
      const y0 = p.y, yaw0 = Math.atan2(-dir.x, -dir.z) + (R() - 0.5) * 0.45, ph = k * 0.7;
      c.rotation.order = "YXZ";
      c.rotation.set(-0.45, yaw0, 0);
      liftCloudMat(c);
      // a T-A cloud rides the wind with the flight at ta_follow of the lens's own travel: it crosses the frame edge
      // slower (still parallax), so a few big clouds keep a foreground layer where many small ones used to (B3 vs B13)
      const follow = L.ta ? (M.fg.ta_follow ?? 0) : 0, home = p.clone(), lens0 = L.pos.clone();
      // the drift follows the LENS clock t (the world clock wt jumps at the montage skip; the cap below uses t)
      anims.push((wt, t) => {
        if (follow) c.position.copy(home).addScaledVector(lensAt(t).sub(lens0), follow);
        c.position.y = (follow ? c.position.y : y0) + Math.sin(wt * 1.4 + ph) * 0.06;
        c.rotation.y = yaw0 + Math.sin(wt * 0.9 + ph) * 0.08;
      });
      fg.add(c);
      taClouds.push({ keep: !(L.high ?? L.ta), obj: c, home, lens0, follow, group: fg, r: new THREE.Box3().setFromObject(c).getBoundingSphere(new THREE.Sphere()).radius });
    }
    // mid_clouds: flanking outer-sea cloud tufts during high T-A view (leaves Java/Sumatra coastlines unobstructed, fills depth layers)
    if (M.mid_clouds) {
      const MC = M.mid_clouds, RM = rng(MC.seed);
      const taLens = lens.filter((l) => l.ta);
      let mk = 0, lastM = -Infinity;
      for (const L of taLens) {
        if (L.t - lastM < MC.every_s) continue;
        lastM = L.t;
        const D = L.pos.distanceTo(L.look), dir = L.dir.clone().normalize();
        const right = new THREE.Vector3().crossVectors(dir, up).normalize();
        const f = lerp(MC.near_mult, RM());
        const halfW = f * D * Math.tan(THREE.MathUtils.degToRad(L.fov / 2)) * (9 / 16);
        const wf = lerp(MC.w, RM()), side = (mk % 2 ? 1 : -1) * Math.max(lerp(MC.side, RM()), wf * 0.5 + MC.inner) * halfW;
        const p = L.pos.clone().addScaledVector(dir, f * D).addScaledVector(right, side);
        mk++;
        if (p.y < 2.5 || cutsSight(p, Math.max(2.6, wf * halfW * MC.sight_r), taLens, (o) => Math.abs(o.t - L.t) < 1e-6)) continue;
        const c = cloud(kit, MC.recipe, 140 + mk, region, wf * halfW * 1.05);
        c.position.copy(p);
        c.scale.z *= 0.6;
        const y0 = p.y, yaw0 = Math.atan2(-dir.x, -dir.z) + (RM() - 0.5) * 0.35, ph = mk * 0.9;
        c.rotation.order = "YXZ";
        c.rotation.set(-0.48, yaw0, 0);
        liftCloudMat(c);
        const follow = MC.follow ?? 0, home = p.clone(), lens0 = L.pos.clone();
        anims.push((wt, t) => {
          if (follow) c.position.copy(home).addScaledVector(lensAt(t).sub(lens0), follow);
          c.position.y = (follow ? c.position.y : y0) + Math.sin(wt * 1.1 + ph) * 0.12;
          c.rotation.y = yaw0 + Math.sin(wt * 0.7 + ph) * 0.06;
        });
        midClouds.add(c);
        taClouds.push({ keep: false, obj: c, home, lens0, follow, group: midClouds, r: new THREE.Box3().setFromObject(c).getBoundingSphere(new THREE.Sphere()).radius });
      }
    }
    // cap: the map lens (T-A and the climb) never sees more than ta_max_in_view clouds at once, whatever the route's
    // pace (a slow montage would otherwise stack them: still 2026-12-11, 10-27 clouds per frame). A cloud counts when
    // ANY of it is in frame (centre +- its radius in NDC: a wide edge cloud whose centre is outside still shows; that
    // miss let 9-10 through, round A 2026-12-12). Greedy: drop the cloud that sits in the most over-cap frames,
    // mid clouds first (the fg clouds are the high lens's foreground depth layer, B3), until none is over.
    const cap = M.fg.ta_max_in_view;
    // depth band of a distance as a share of the lens -> subject distance (the probe's bins: config/paper_quality.json scene.depth_bins)
    const edges: number[] = (qualityJson as { scene: { depth_bins: number[] } }).scene.depth_bins;
    const depthBin = (r: number) => { const k = edges.findIndex((e) => r < e); return k < 0 ? edges.length : k; };
    if (cap) {
      const cam = new THREE.PerspectiveCamera(30, 9 / 16, 0.1, 5000);
      // only the high lens (T-A + the climb): low-flight fg clouds are that shot's foreground layer and stay
      // which clouds the lens really sees: the probe's own ray grid (cols x rows over the frame) cast at the clouds
      // in their drifted pose (a projected-centre / radius estimate over-counted and dropped needed clouds, round A)
      const ray = new THREE.Raycaster(), ndc = new THREE.Vector2(), objs = taClouds.map((tc) => tc.obj);
      const owner = new Map<THREE.Object3D, number>();
      taClouds.forEach((tc, i) => tc.obj.traverse((o) => owner.set(o, i)));
      const [gc, gr] = M.fg.ta_probe_grid ?? [18, 32];
      const samples = lens.filter((L, i) => (L.high ?? L.ta) && i % 3 === 0).map((L) => {
        cam.fov = L.fov; cam.position.copy(L.pos); cam.lookAt(L.pos.clone().add(L.dir)); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
        const seen = new Set<number>(), bin = new Map<number, number>(), sd = Math.max(1e-3, L.pos.distanceTo(L.look));
        taClouds.forEach((tc) => { tc.obj.position.copy(tc.home).addScaledVector(L.pos.clone().sub(tc.lens0), tc.follow); tc.obj.updateMatrixWorld(true); });
        for (let cx = 0; cx < gc; cx++) for (let cy = 0; cy < gr; cy++) {
          ndc.set(((cx + 0.5) / gc) * 2 - 1, ((cy + 0.5) / gr) * 2 - 1);
          ray.setFromCamera(ndc, cam);
          const h = ray.intersectObjects(objs.filter((o) => o.parent), true)[0];
          if (!h) continue;
          const i = owner.get(h.object);
          if (i == null || seen.has(i)) continue;
          seen.add(i); bin.set(i, depthBin(h.distance / sd));
        }
        return { seen, bin };
      });
      taClouds.forEach((tc) => { tc.obj.position.copy(tc.home); tc.obj.updateMatrixWorld(true); });
      const gone = new Set<number>();
      for (;;) {
        const over = samples.filter((sn) => [...sn.seen].filter((i) => !gone.has(i)).length > cap);
        if (!over.length) break;
        // a low-flight fg cloud (keep) is that shot's foreground: counted, never dropped. A cloud that is the last of its depth band in any sample stays (clouds are the high lens's F and m layers, B3)
        const floor = M.fg.ta_min_in_view ?? 0;
        const lastOfBand = (i: number) => samples.some((sn) => sn.seen.has(i) && ([...sn.seen].filter((j) => !gone.has(j)).length <= floor
          || ((sn.bin.get(i) === 0 || sn.bin.get(i) === 2) && ![...sn.seen].some((j) => j !== i && !gone.has(j) && sn.bin.get(j) === sn.bin.get(i)))));   // clouds carry the F (0) and m (2) bands; s = the plane, f = the ground
        const tally = new Map<number, number>();
        for (const sn of over) for (const i of sn.seen) if (!gone.has(i) && !taClouds[i].keep && !lastOfBand(i)) tally.set(i, (tally.get(i) ?? 0) + 1);
        if (!tally.size) break;
        // mid clouds go first, then the cloud in the most over-cap frames
        const isMid = (i: number) => (taClouds[i].group === fg ? 0 : 1);
        const worst = [...tally].sort((a, b) => isMid(b[0]) - isMid(a[0]) || b[1] - a[1] || b[0] - a[0])[0][0];
        gone.add(worst);
        taClouds[worst].group.remove(taClouds[worst].obj);
      }
    }
    // clouds ahead / above: the far sky of a low flight
    const S = rng(M.sky.seed);
    for (let s = Math.max(0, total - tbCorridorLen), k = 0; s < total + M.sky.ahead[1]; s += M.sky.every, k++) {
      const p = at(Math.min(total, s)), ahead = lerp(M.sky.ahead, S()) * (s > total ? 1 : 0.4), side = lerp(M.sky.side, S());
      const c = cloud(kit, M.sky.recipe, 60 + k, region, lerp(M.sky.w, S()));
      const cy = lerp(M.sky.y, S()), yaw0 = S() * Math.PI, ph = k * 0.8;
      c.position.set(p.x + p.tx * ahead - p.tz * side, cy, p.z + p.tz * ahead + p.tx * side);
      c.rotation.y = yaw0;
      anims.push((wt) => { c.position.y = cy + Math.sin(wt * 1.2 + ph) * 0.08; });
      sky.add(c);
    }
  }
  // far: volcano silhouettes on every island (seeded inside its outline)
  {
    const R = rng(M.far.seed);
    islands.forEach((poly, ii) => {
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const p of poly) { x0 = Math.min(x0, p.x); x1 = Math.max(x1, p.x); z0 = Math.min(z0, p.z); z1 = Math.max(z1, p.z); }
      let placed = 0;
      for (let tries = 0; tries < 40 && placed < M.far.per_island; tries++) {
        const x = x0 + (x1 - x0) * R(), z = z0 + (z1 - z0) * R();
        if (!isLand(x, z) || corridor.some((c) => Math.hypot(c.x - x, c.z - z) < M.far.clear)) continue;   // never on / over the route
        const g = sized(kit, M.far.recipe, 100 + ii * 7 + placed, region, M.far.h * (0.8 + 0.4 * R()));
        g.position.set(x, 0.075, z);
        g.rotation.y = R() * Math.PI * 2;
        far.add(g);
        placed++;
      }
    });
  }
  // ridge: tall silhouettes either side of the T-B low approach (hidden in T-A so no fortress walls ring the islands)
  {
    const R = rng(M.ridge.seed), c0 = camAt(1);
    const Hs = 2 * c0.dist * Math.tan(THREE.MathUtils.degToRad(c0.fov / 2));
    const spots = new Map<string, { x: number; z: number; yaw: number; h: number }[]>();
    const end = at(total);
    const sStart = Math.max(M.ridge.every * Hs * 0.5, total - tbCorridorLen - 0.6 * Hs);
    for (let s = sStart; s < total + M.ridge.ahead * Hs; s += M.ridge.every * Hs) {
      const p = s <= total ? at(s) : { ...end, x: end.x + end.tx * (s - total), z: end.z + end.tz * (s - total) };
      const horizon = s > total + 2.85 * Hs;
      const sides = horizon ? [-1, 0, 1] : [-1, 1];
      for (const sgn of sides) {
        const off = sgn === 0 ? (R() - 0.5) * 0.9 * Hs : sgn * lerp(M.ridge.lateral, R()) * Hs;
        const x = p.x - p.tz * off, z = p.z + p.tx * off;
        if (keepClear.some((c) => Math.hypot(c.x - x, c.z - z) < M.ridge.keep_clear * Hs)) continue;
        // never over the route itself (a bend can bring the other side close)
        if (!horizon && corridor.some((c) => Math.hypot(c.x - x, c.z - z) < M.ridge.lateral[0] * Hs * 0.8)) continue;
        const land = isLand(x, z), list = land ? M.ridge.land : M.ridge.sea;
        if (!list.length) continue;
        const id = horizon ? (R() < 0.7 ? M.ridge.land[0] : M.ridge.land[1]) : list[Math.min(list.length - 1, Math.floor(R() * list.length))];
        const arr = spots.get(id) ?? [];
        const hScale = horizon ? 2.15 : 1;
        arr.push({ x, z, yaw: R() * Math.PI * 2, h: lerp(land ? M.ridge.land_h : M.ridge.sea_h, R()) * Hs * hScale });
        spots.set(id, arr);
      }
    }
    for (const [id, arr] of spots) {
      const inst = instanceRecipe(kit, id, arr.length, { seed: 7, region });
      const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      arr.forEach((p, i) => { const k = p.h / Math.max(1e-3, inst.size.y); inst.set(i, mx.compose(new THREE.Vector3(p.x, 0.075, p.z), q.setFromEuler(e.set(0, p.yaw, 0)), new THREE.Vector3(k, k, k))); });
      inst.commit();
      ridge.add(inst.root);
    }
  }
  // sea: wave cards along route + archipelago ships, wave crests and coastal islets across open waters
  {
    const R = rng(M.sea.seed);
    const waveSpots: { x: number; z: number; yaw: number; s: number }[] = [];
    for (let i = 0; i < M.sea.count * 6 && waveSpots.length < M.sea.count; i++) {
      const p = at(R() * total), off = (R() - 0.5) * 2 * M.half_width;
      const x = p.x - p.tz * off, z = p.z + p.tx * off;
      if (!isLand(x, z)) waveSpots.push({ x, z, yaw: Math.atan2(p.tx, p.tz) + (R() - 0.5), s: M.sea.scale });
    }
    const SA = M.sea_archipelago;
    if (SA) {
      const RS = rng(SA.seed);
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
      for (const poly of islands) for (const pt of poly) { x0 = Math.min(x0, pt.x); x1 = Math.max(x1, pt.x); z0 = Math.min(z0, pt.z); z1 = Math.max(z1, pt.z); }
      const pad = 12;
      let cx0 = Infinity, cx1 = -Infinity, cz0 = Infinity, cz1 = -Infinity;
      for (const c of corridor) { cx0 = Math.min(cx0, c.x); cx1 = Math.max(cx1, c.x); cz0 = Math.min(cz0, c.z); cz1 = Math.max(cz1, c.z); }
      const cpad = 36;
      const sampleSea = (minCorridor = 1.2, nearCorridor = false) => {
        const bx0 = nearCorridor ? Math.max(x0 - pad, cx0 - cpad) : x0 - pad;
        const bx1 = nearCorridor ? Math.min(x1 + pad, cx1 + cpad) : x1 + pad;
        const bz0 = nearCorridor ? Math.max(z0 - pad, cz0 - cpad) : z0 - pad;
        const bz1 = nearCorridor ? Math.min(z1 + pad, cz1 + cpad) : z1 + pad;
        for (let t = 0; t < 35; t++) {
          const x = bx0 + (bx1 - bx0) * RS(), z = bz0 + (bz1 - bz0) * RS();
          if (!isLand(x, z) && !corridor.some((c) => Math.hypot(c.x - x, c.z - z) < minCorridor)) return { x, z };
        }
        return null;
      };
      for (let i = 0; i < SA.wave_count; i++) {
        const pt = sampleSea(0.4, i < Math.round(SA.wave_count * 0.72));
        if (pt) waveSpots.push({ x: pt.x, z: pt.z, yaw: (RS() - 0.5) * 0.65, s: SA.wave_scale * (2.6 + 1.4 * RS()) });
      }
      const shipBy = new Map<string, { x: number; z: number; yaw: number; sc: number }[]>();
      const nearLand = (x: number, z: number) => [[-2.0, 0], [2.0, 0], [0, -2.0], [0, 2.0]].some(([dx, dz]) => isLand(x + dx, z + dz));
      for (let i = 0; i < SA.ship_count; i++) {
        const pt = sampleSea(1.4, i < Math.round(SA.ship_count * 0.75));
        if (!pt) continue;
        const id = SA.ship_recipes[i % SA.ship_recipes.length];
        const yaw = RS() * Math.PI * 2, sc = SA.ship_scale * (0.85 + 0.35 * RS());
        if (i < 8) {
          const g = buildRecipe(kit, id, { seed: 300 + i, region });
          g.scale.setScalar(sc);
          const bx = pt.x, bz = pt.z, ph = i * 0.9, dirX = Math.sin(yaw), dirZ = Math.cos(yaw);
          g.position.set(bx, 0.005, bz);
          g.rotation.y = yaw;
          anims.push((wt) => {
            const dS = Math.sin(wt * 0.7 + ph) * 0.55;
            g.position.set(bx + dirX * dS, 0.005 + Math.sin(wt * 1.9 + ph) * 0.015, bz + dirZ * dS);
            g.rotation.z = Math.sin(wt * 2.1 + ph) * 0.07;
          });
          sea.add(g);
        } else shipBy.set(id, [...(shipBy.get(id) ?? []), { x: pt.x, z: pt.z, yaw, sc }]);
      }
      for (const [id, arr] of shipBy) {
        const inst = instanceRecipe(kit, id, arr.length, { seed: 41, region });
        const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
        arr.forEach((s, i) => inst.set(i, mx.compose(v.set(s.x, 0.005, s.z), q.setFromEuler(e.set(0, s.yaw, 0)), v.set(s.sc, s.sc, s.sc))));
        inst.commit();
        sea.add(inst.root);
      }
      const islets: { x: number; z: number; yaw: number; sc: number }[] = [];
      for (let i = 0; i < SA.islet_count * 4 && islets.length < SA.islet_count; i++) {
        const pt = sampleSea(1.6, i < Math.round(SA.islet_count * 2.5));
        if (pt && nearLand(pt.x, pt.z)) islets.push({ x: pt.x, z: pt.z, yaw: RS() * Math.PI * 2, sc: SA.islet_scale * (0.7 + 0.7 * RS()) });
      }
      if (islets.length) {
        const inst = instanceRecipe(kit, SA.islet_recipe, islets.length, { seed: 43, region });
        const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3();
        islets.forEach((s, i) => inst.set(i, mx.compose(v.set(s.x, 0.004, s.z), q.setFromEuler(e.set(0, s.yaw, 0)), v.set(s.sc, s.sc * 0.7, s.sc))));
        inst.commit();
        sea.add(inst.root);
      }
    }
    if (waveSpots.length) {
      const inst = instanceRecipe(kit, M.sea.recipe, waveSpots.length, { seed: 2, region });
      const unitK = 0.3 / Math.max(1e-3, inst.size.x);
      const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      waveSpots.forEach((s, i) => { const k = unitK * s.s; inst.set(i, mx.compose(new THREE.Vector3(s.x, 0.004, s.z), q.setFromEuler(e.set(0, s.yaw, 0)), new THREE.Vector3(k, k, k))); });
      inst.commit();
      sea.add(inst.root);
    }
  }
  for (const g of [fg, far, midClouds, ridge, sky]) g.traverse((o) => { o.castShadow = false; });   // clouds / far hills never shadow the plane
  const update = (wt: number, t = wt) => { for (const f of anims) f(wt, t); };
  return { fg, far, sea, midClouds, ridge, sky, update };
}

export type SetDressPiece = {
  obj: THREE.Object3D; x: number; z: number; r: number; layer: "house" | "flora" | "fg" | "far" | "cloud";
  /** set-stage progress k (0..1) -> move (fg clouds slide out of frame once their view has passed; no pop) */
  drift?: (k: number) => void;
};
/** one camera pose of the landing descent (metres); k = set-stage progress */
export type SetView = { pos: THREE.Vector3; look: THREE.Vector3; fov: number; aspect: number; k: number };

/**
 * Landing-stage dressing in the camera's VIEW CONE (metres). For every sampled pose of the descent:
 *   fg   on the view line at f x the subject distance, at a frame edge: a paper cloud while that point is high, a
 *        ground prop sized up to it once the lens is low (probe: nearer than 0.6 x subject = foreground)
 *   mid  houses + flora of the region behind the subject (m x the distance, across the frame width)
 *   far  silhouettes at m x the distance, scaled to clear the frame's top ray (probe: >= 3 x = far field)
 * lane = the glide path (from -> to): nothing but clouds may stand in it.
 */
/** the landmark kind a recipe stands for (config/paper_dressing.json map.landmarks maps kind -> recipe; else the same id) */
export function landmarkKindOf(recipe: string, d: DressDoc = DRESS): string {
  return Object.entries(d.map.landmarks).find(([, r]) => r === recipe)?.[0] ?? recipe;
}
export function buildSetDressing(kit: PaperKit, region: string, pal: RegionPal, views: SetView[], lane: { from: THREE.Vector3; to: THREE.Vector3 }, seed: number, sight3d: (Sightline & { k: number })[] = [], d: DressDoc = DRESS): SetDressPiece[] {
  const S = d.set, R = rng(seed);
  const out: SetDressPiece[] = [];
  const houses = d.map.houses[region] ?? d.map.houses.default, flora = d.map.flora[region] ?? d.map.flora.default;
  const pick = (l: string[]) => l[Math.min(l.length - 1, Math.floor(R() * l.length))];
  const laneDist = (x: number, z: number) => {
    const ax = lane.from.x, az = lane.from.z, bx = lane.to.x - ax, bz = lane.to.z - az;
    const u = Math.max(0, Math.min(1, ((x - ax) * bx + (z - az) * bz) / Math.max(1e-6, bx * bx + bz * bz)));
    return Math.hypot(x - ax - bx * u, z - az - bz * u);
  };
  // `skip` layers do not collide (far silhouettes overlap one another: a layered ridge, as cut paper)
  const free = (x: number, z: number, r: number, gap = S.min_gap, skip: SetDressPiece["layer"][] = []) => out.every((o) => o.layer === "cloud" || skip.includes(o.layer) || Math.hypot(o.x - x, o.z - z) >= o.r + r + gap);
  /** recipe on a hinge at (x, z), facing the camera, scaled by s; returns its footprint radius */
  const place = (id: string, x: number, z: number, s: number, face: THREE.Vector3, layer: SetDressPiece["layer"], h?: number, w?: number, shift?: (halfWidth: number) => { x: number; z: number }) => {
    const g = buildRecipe(kit, id, { seed: seed + out.length, region: pal });
    const sz = new THREE.Box3().setFromObject(g).getSize(new THREE.Vector3());
    const k = w ? Math.min(w / Math.max(1e-3, sz.x, sz.z), h ? h / Math.max(1e-3, sz.y) : Infinity) : h ? h / Math.max(1e-3, sz.y) : s;
    g.scale.setScalar(k);
    const hinge = new THREE.Group();
    // the recipe it stands for (the tier gate matches the destination's landmarks against it, paperTiers.ts)
    hinge.userData.recipeKind = landmarkKindOf(id, d);
    hinge.userData.region = region;
    hinge.add(g);
    if (shift) ({ x, z } = shift(Math.max(sz.x, sz.z) * k * 0.5));
    hinge.position.set(x, 0, z);
    hinge.rotation.y = Math.atan2(face.x - x, face.z - z) + (R() - 0.5) * 0.5;
    const r = Math.max(sz.x, sz.z) * k * 0.5, H = sz.y * k;
    // nothing may stand between the lens and the subject at any moment of the descent: the piece as a stack of
    // spheres (its real size, so a low stone under a sightline passes and a house across it does not)
    const rr = Math.max(0.05, Math.min(r, H / 2) * S.sight_r);
    // a foreground piece near the lens may wipe across the subject for fg.max_cut sightline samples (a passing
    // occluder, as in the reference); mid / far pieces never cut one
    const allow = layer === "fg" ? S.fg.max_cut : 0;
    const cut = new Set<number>();
    for (let y = rr; y <= H; y += rr) sight3d.forEach((sl, i) => { if (cutsSight(new THREE.Vector3(x, y, z), rr, [sl])) cut.add(i); });
    if (cut.size > allow) return -1;
    out.push({ obj: hinge, x, z, r, layer });
    return r;
  };
  // three passes over the views (fg first: the lens-side props get the free ground, then the far band, then mid)
  const geom = (v: SetView) => {
    const D = v.look.distanceTo(v.pos);
    const fwd = v.look.clone().sub(v.pos).normalize();
    const g = new THREE.Vector3(fwd.x, 0, fwd.z).normalize();
    const right = new THREE.Vector3(-g.z, 0, g.x);
    const tanV = Math.tan(THREE.MathUtils.degToRad(v.fov / 2));
    const halfW = (depth: number) => depth * tanV * v.aspect;
    const pitch = Math.asin(Math.max(-1, Math.min(1, -fwd.y)));
    // reach: where the frame's top ray meets the ground, x D (Infinity = horizon in frame). The probe compresses its
    // set / far bins into it, so mid goes between the subject and 0.8 reach, far into the last stretch before it
    const topA = pitch - THREE.MathUtils.degToRad(v.fov / 2) * 0.95;
    const reach = topA > 0.02 ? v.pos.y / Math.sin(topA) / D : Infinity;
    const cap = Math.min(S.far.m[0], 0.8 * reach);
    const midM: Range = Number.isFinite(reach) && cap < S.mid.m[1] ? [1 + 0.4 * (cap - 1), cap * 0.98] : S.mid.m;
    const farM: Range = Number.isFinite(reach) && reach < S.far.m[1] ? [cap * 1.03, reach * 0.96] : S.far.m;
    return { D, fwd, g, right, tanV, halfW, pitch, reach, midM, farM };
  };
  // a view whose far band an earlier view already frames (band centres closer than half the frame width there) adds
  // no far silhouettes: a lens that holds its direction would otherwise stack per_view mountains in one cone (draws)
  const farBands: { c: THREE.Vector3; hw: number }[] = [];
  for (const pass of ["fg", "far", "mid"] as const) for (const v of views) {
    const { D, fwd, g, right, tanV, halfW, pitch, reach, midM, farM } = geom(v);
    if (pass === "far") {
      const m = (farM[0] + farM[1]) / 2, c = v.pos.clone().addScaledVector(g, m * D * Math.cos(pitch)).setY(0), hw = halfW(m * D);
      if (farBands.some((b) => b.c.distanceTo(c) < Math.min(b.hw, hw))) continue;
      farBands.push({ c, hw });
    }
    if (pass === "fg") {
    // foreground: on the view line, straddling a frame edge
    for (let i = 0; i < S.fg.per_view; i++) {
      const f = lerp(S.fg.f, R()), wf = lerp(S.fg.cloud_w, R()) * 0.5;
      const side = (i % 2 ? 1 : -1) * Math.max(lerp(S.fg.side, R()), wf + S.fg.inner) * halfW(f * D);   // frames the subject, never covers it
      const p = v.pos.clone().addScaledVector(fwd, f * D).addScaledVector(right, side);
      // a paper cloud only hangs in a view that looks DOWN on the stage: in a low, near-level view the point is at the
      // riders' height and the cloud would sit on the grass in front of them (still f567, 2026-12-11, B11)
      // (a level view gets a ground prop at the frame edge instead)
      // the cloud's path (home, then slid / risen once its view has passed) must leave the riders' box clear at every
      // later moment (journey f540-570 cover 22 %, round A 2026-12-12); if not, the slot takes a ground prop instead
      const homeC = p.clone(), dirC = right.clone().multiplyScalar(Math.sign(side) || 1), kv = v.k;
      const posAt = (k: number) => { const u = Math.max(0, Math.min(1, (k - kv) / S.fg.slide_k)), d = u * u * S.fg.slide * halfW(f * D) * 2; return homeC.clone().addScaledVector(dirC, d).setY(homeC.y + d * (S.fg.slide_up ?? 0)); };
      const cloudClear = () => sight3d.filter((s3) => cutsSight(posAt(s3.k), wf * halfW(f * D) * S.fg.sight_r + (S.fg.subject_clear ?? 0), [s3])).length <= S.fg.max_cut;
      if (p.y > S.fg.cloud_above && pitch >= THREE.MathUtils.degToRad(S.fg.cloud_min_pitch_deg ?? 0) && cloudClear()) {
        const c = cloud(kit, "awan", 300 + out.length, pal, wf * halfW(f * D) * 2);
        c.position.copy(p);
        c.rotation.y = Math.atan2(g.x, g.z) + (R() - 0.5) * 0.4;
        liftCloudMat(c);
        const piece: SetDressPiece = { obj: c, x: p.x, z: p.z, r: 0, layer: "cloud" };
        // once this view has passed, the cloud slides out sideways (a paper cloud pulled off stage, never a pop)
        piece.drift = (k) => { c.position.copy(posAt(k)); };
        out.push(piece);
      } else if (free(p.x, p.z, 0.1, S.fg.gap) && sight3d.every((sl) => Math.hypot(sl.look.x - p.x, sl.look.z - p.z) > 0.9 || sl.look.y > 1.6)) {
        // (low props: the glide lane only matters where the plane is low over them — its touchdown run)
        // tall enough to rise `into` of the frame above the frame's bottom edge at its depth (else it sits under it);
        // then slid sideways so its inner edge sits `inner` x halfW off the centre line: it straddles the frame edge
        // (cut by it, as the reference's blurred foreground), never a wall over the lens
        const yb = v.pos.y - f * D * Math.tan(pitch + THREE.MathUtils.degToRad(v.fov / 2));
        const hNeed = Math.max(lerp(S.fg.prop_h, R()), yb + S.fg.into * 2 * f * D * tanV);
        const sg = Math.sign(side) || 1, base = v.pos.clone().addScaledVector(fwd, f * D);
        place(pick(S.fg.props), p.x, p.z, 1, v.pos, "fg", hNeed, undefined, (hw) => { const o = sg * (S.fg.inner * halfW(f * D) + hw); return { x: base.x + right.x * o, z: base.z + right.z * o }; });
      }
    }
    }
    if (pass === "mid") {
    // mid: behind the subject, across the frame
    for (let i = 0; i < S.mid.per_view; i++) {
      const m = lerp(midM, R()), hd = m * D * Math.cos(pitch);
      const lat = (R() * 2 - 1) * S.mid.lateral * halfW(m * D);
      const x = v.pos.x + g.x * hd + right.x * lat, z = v.pos.z + g.z * hd + right.z * lat;
      if (laneDist(x, z) < S.clear_lane || Math.hypot(x, z) > S.far.max_r) continue;
      const house = R() < S.mid.house_share;
      if (!free(x, z, house ? 1.4 : 0.6)) continue;
      place(house ? pick(houses) : pick(flora), x, z, house ? S.mid.house_scale : lerp(S.mid.flora_scale, R()), v.pos, house ? "house" : "flora");
    }
    }
    if (pass === "far") {
    // far: tall enough to clear the frame's top ray at that distance
    for (let i = 0; i < S.far.per_view; i++) {
      const m = lerp(farM, R()), hd = m * D * Math.cos(pitch);
      const lat = (R() * 2 - 1) * S.far.lateral * halfW(m * D);
      let x = v.pos.x + g.x * hd + right.x * lat, z = v.pos.z + g.z * hd + right.z * lat;
      const rr = Math.hypot(x, z);
      if (rr > S.far.max_r) { x *= S.far.max_r / rr; z *= S.far.max_r / rr; }
      const dist = Math.hypot(x - v.pos.x, z - v.pos.z);
      // a short reach puts the far band inside the village: tall trees (small footprint) there, mountains only when
      // the lens sees past it
      const near = Number.isFinite(reach) && reach < S.far.wide_reach;
      const fr = near ? S.far.near_r : 2;
      if (!free(x, z, fr, S.min_gap, near ? [] : ["far"])) continue;
      const topRay = pitch - THREE.MathUtils.degToRad(v.fov / 2);
      // looking down: tall enough to rise clear_frac of the frame above where the top ray meets it; looking at the
      // horizon: clear_frac of the frame height at that distance (a silhouette band, not a wall)
      const rayH = v.pos.y - dist * Math.tan(topRay);
      const need = (topRay > 0 ? Math.max(0, rayH) : 0) + S.far.clear_frac * 2 * dist * tanV;
      // short reach: the village's flora simply continues to the top edge (a raised tree or a house there would wall
      // off every lower pose that follows); wide reach: mountains tall enough to clear the top ray
      if (near) place(pick(flora), x, z, lerp(S.far.near_scale ?? S.mid.flora_scale, R()), v.pos, "flora");   // low flora: no wall for the lower poses
      else place(pick(S.far.recipes), x, z, 1, v.pos, "far", Math.max(2, need));
    }
    }
  }
  return out;
}
