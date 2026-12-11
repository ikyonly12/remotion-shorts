// THREE-TIER DIRECTING of the paper world (MASTER_PLAN 6.1, phase 5b). Data: config/paper_tiers.json.
//   tierTimeline(plan)        PURE: splits any travel plan into tier segments (A antar-pulau, B tiba di pulau, C dunia
//                             dongeng) and tags every tier change with its transition (tier_out of one, tier_in of the
//                             next): the cloud sweep at a declared cut, a crane where the camera climbs without a cut,
//                             'hard_cut' where the picture jumps with nothing over it.
//   measureTierThreads(...)   reads the BUILT world (no WebGL): per segment the paper stock, the destination's island
//                             motif, the palette region, the cast specs + vehicle/rider scale, the destination landmarks
//                             seen, and the key light's side of the frame.
//   checkTierContinuity(...)  PURE: [PAPER_TIER_CONTINUITY] (a thread breaks between tiers) and [PAPER_TIER_HARD_CUT]
//                             (a tier change that is not a tagged transition). Self-test: tierSelfTest().
// Nothing here knows a fixture: any destination, any route, any scene an LLM writes goes through the same data.
import * as THREE from "three";
import tiersJson from "../../config/paper_tiers.json";
import { MOTIFS } from "./paperPrint";
import { RECIPES } from "./paperRecipe";
import { DRESS } from "./paperDressing";
import { type PaperMapDoc, PAPER_MAP, pinById, regionById } from "./paperMap";
import type { TravelPlan } from "./paperTravel";

export type TierId = "A" | "B" | "C";
export type SegmentKind = "map_high" | "map_low" | "set" | "story";
export type TiersDoc = {
  tiers: Record<TierId, { label: string; camera: { pitch_deg: [number, number]; subject: [number, number] }; world: string }>;
  segment_tier: Record<SegmentKind, TierId>;
  transitions: Record<string, string[]>;
  cut_transition: string;
  shot_tiers: Record<string, [TierId, TierId] | string>;
  aliases: Record<string, string>;
  threads: {
    stock: { min_share: number }; motif: { min_hits: number }; palette: Record<string, unknown>;
    cast: { scale_tol: number }; landmark: { min_frame_h: number }; light: { max_turn_deg: number };
  };
  plane_motif: { source: string; tile_m: number };
  motif_island?: Record<string, string>;
};
export const TIERS = tiersJson as unknown as TiersDoc;

export type TierTransition = { frame: number; from: TierId; to: TierId; kind: string; out: "tier_out"; in: "tier_in" };
export type TierSegment = { kind: SegmentKind; tier: TierId; f0: number; f1: number };
export type TierTimeline = { fps: number; segments: TierSegment[]; transitions: TierTransition[] };
export type TierIssue = { code: "PAPER_TIER_CONTINUITY" | "PAPER_TIER_HARD_CUT"; frame?: number; finding: string[]; msg: string };

/** a map shot is tier A when the lens is far above the page compared with the plane (the T-A rule used by the lens) */
export const isHighShot = (cp: { ground: number; dist: number }) => cp.ground > cp.dist * 2.5;
export function segmentKindAt(plan: TravelPlan, t: number): SegmentKind {
  const cp = plan.camera(t);
  if (cp.stage === "set") return "set";
  return isHighShot(cp) ? "map_high" : "map_low";
}

/** Tier segments + tagged transitions of a travel plan (every frame classified; runs merged). */
export function tierTimeline(plan: TravelPlan, doc: TiersDoc = TIERS, fps = Math.round(plan.frames / Math.max(1e-6, plan.totalS))): TierTimeline {
  const segments: TierSegment[] = [];
  for (let f = 0; f < plan.frames; f++) {
    const kind = segmentKindAt(plan, f / fps);
    const last = segments[segments.length - 1];
    if (last && last.kind === kind) last.f1 = f + 1;
    else segments.push({ kind, tier: doc.segment_tier[kind], f0: f, f1: f + 1 });
  }
  const transitions: TierTransition[] = [];
  for (let i = 1; i < segments.length; i++) {
    const a = segments[i - 1], b = segments[i];
    if (a.tier === b.tier) continue;
    const f = b.f0;
    transitions.push({ frame: f, from: a.tier, to: b.tier, kind: transitionKind(plan, f, fps, doc), out: "tier_out", in: "tier_in" });
  }
  return { fps, segments, transitions };
}

/** what carries the picture across frame f: a declared cut under the cloud bank, a continuous camera move, or nothing */
function transitionKind(plan: TravelPlan, f: number, fps: number, doc: TiersDoc): string {
  const cut = plan.cuts.find((c) => Math.abs(c * fps - f) <= 1);
  if (cut !== undefined) return plan.wipe(cut).on ? doc.cut_transition : "hard_cut";
  const a = plan.camera((f - 1) / fps), b = plan.camera(f / fps);
  const jump = a.pos.distanceTo(b.pos) / Math.max(1e-6, Math.min(a.dist, b.dist));
  return jump > 0.25 || a.stage !== b.stage ? "hard_cut" : "crane";
}

/** The destination's motif for the plane print, most local first: the pin's own motif; else a motif the destination
 * region's own landmarks are printed with (rumah gadang -> kaluak paku, from config/paper_recipes.json); else one of
 * its island's motifs (seeded). */
export function destinationMotif(to: string, toRegion: string, seed = 1, m: PaperMapDoc = PAPER_MAP, doc: TiersDoc = TIERS): string | null {
  try { const pin = pinById(to, m) as { motif?: string }; if (pin.motif && pin.motif in MOTIFS.motifs) return pin.motif; } catch { /* a region id */ }
  const region = regionById(toRegion, m);
  const key = doc.motif_island?.[region.island] ?? region.island;
  const onIsland = (id: string) => (MOTIFS.motifs[id] as { region?: string } | undefined)?.region === key;
  const printed: string[] = [];
  for (const l of region.landmarks) {
    const recipe = (DRESS.map.landmarks as Record<string, string>)[l.kind] ?? l.kind;
    const mats = (RECIPES.recipes[recipe] as { mats?: Record<string, string> } | undefined)?.mats ?? {};
    for (const ref of Object.values(mats)) if (ref.startsWith("print:") && onIsland(ref.slice(6)) && !printed.includes(ref.slice(6))) printed.push(ref.slice(6));
  }
  if (printed.length) return printed[Math.abs(seed) % printed.length];
  const list = Object.keys(MOTIFS.motifs).filter(onIsland);
  return list.length ? list[Math.abs(seed) % list.length] : null;
}
export const motifIsland = (id: string) => (MOTIFS.motifs[id] as { region?: string } | undefined)?.region ?? null;

// ---------------------------------------------------------------- measuring the built world
export type SegmentThreads = {
  kind: SegmentKind; tier: TierId; f0: number; f1: number; frames: number[];
  /** fibre bump texture uuid -> paper hits */
  stock: Record<string, number>;
  /** hits on a surface printed with a motif of the destination's island */
  motifHits: number;
  /** region whose palette dresses the destination ground in this segment (null = not at the destination yet) */
  palette: string | null;
  /** cast id -> spec hash (what the character is made of) */
  cast: Record<string, string>;
  /** rider height / vehicle length (the vehicle the same size relative to its riders) */
  riderRatio: number | null;
  /** destination landmark kinds seen on screen */
  landmarks: string[];
};
export type TierThreads = { dest: { region: string; island: string; landmarks: string[] }; segments: SegmentThreads[]; light: Record<number, number | null> };

type Hit = { obj: THREE.Object3D; mat: THREE.Material | null };
const shown = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
const roleOf = (o: THREE.Object3D | null) => { for (let p = o; p; p = p.parent) if (p.userData?.paperRole) return p.userData.paperRole as string; return null; };

/** first hit per ray of a nx x ny grid (wipe / ignore skipped), with the hit face's material */
function rayHits(root: THREE.Object3D, cam: THREE.PerspectiveCamera, nx: number, ny: number): Hit[] {
  root.updateMatrixWorld(true);
  cam.updateMatrixWorld();
  const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const meshes: THREE.Mesh[] = [];
  const box = new THREE.Box3();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !shown(m)) return;
    const r = roleOf(m);
    if (r === "wipe" || r === "ignore") return;
    const im = m as unknown as THREE.InstancedMesh;
    if (im.isInstancedMesh) { if (im.count === 0) return; if (!im.boundingBox) im.computeBoundingBox(); box.copy(im.boundingBox!).applyMatrix4(m.matrixWorld); }
    else { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); box.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld); }
    if (!box.isEmpty() && frustum.intersectsBox(box)) meshes.push(m);
  });
  const ray = new THREE.Raycaster();
  const out: Hit[] = [];
  const buf: THREE.Intersection[] = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    ray.setFromCamera(new THREE.Vector2(((i + 0.5) / nx) * 2 - 1, 1 - ((j + 0.5) / ny) * 2), cam);
    buf.length = 0;
    for (const m of meshes) m.raycast(ray, buf);
    if (!buf.length) continue;
    buf.sort((a, b) => a.distance - b.distance);
    const h = buf[0];
    const ms = (h.object as THREE.Mesh).material;
    const mat = Array.isArray(ms) ? ms[h.face?.materialIndex ?? 0] ?? ms[0] : ms;
    out.push({ obj: h.object, mat: mat ?? null });
  }
  return out;
}

/** world-space key light direction -> its angle in the image plane (deg, 0 = from the right, 90 = from above);
 * null when the light runs along the view axis (no side to keep) */
export function keyScreenAngle(key: THREE.DirectionalLight, cam: THREE.Camera): number | null {
  const d = key.position.clone().sub(key.target.position).normalize().transformDirection(cam.matrixWorldInverse);
  return Math.hypot(d.x, d.y) < 0.15 ? null : THREE.MathUtils.radToDeg(Math.atan2(d.y, d.x));
}

/** short stable hash of a spec object (what a character is made of) */
export function specHash(o: unknown): string {
  const s = JSON.stringify(o, Object.keys(o as object ?? {}).sort());
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16);
}

export type ThreadWorld = {
  root: THREE.Object3D;
  update: (frame: number, cam: THREE.PerspectiveCamera) => unknown;
  /** the region whose palette dresses the visible destination ground at a frame (null: not at the destination) */
  paletteAt: (frame: number) => string | null;
};

/** Sample every segment (away from the cloud bank) and read its threads off the built world. */
export function measureTierThreads(world: ThreadWorld, plan: TravelPlan, tl: TierTimeline = tierTimeline(plan), m: PaperMapDoc = PAPER_MAP, grid: [number, number] = [18, 32]): TierThreads {
  const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 2000);
  const dest = regionById(plan.toRegion, m);
  const destMarks: string[] = dest.landmarks.map((l) => l.kind);
  const key = (() => { let k: THREE.DirectionalLight | null = null; world.root.traverse((o) => { if (!k && (o as THREE.DirectionalLight).isDirectionalLight) k = o as THREE.DirectionalLight; }); return k as THREE.DirectionalLight | null; })();
  const covered = (f: number) => plan.wipe(f / tl.fps).on;
  const light: Record<number, number | null> = {};
  const lightAt = (f: number) => { world.update(f, cam); return key ? keyScreenAngle(key, cam) : null; };
  // the light on both sides of every tier change: the last / first frame clear of the bank
  for (const tr of tl.transitions) {
    let a = tr.frame - 1; while (a > 0 && covered(a)) a--;
    let b = tr.frame; while (b < plan.frames - 1 && covered(b)) b++;
    light[a] = lightAt(a); light[b] = lightAt(b);
  }
  const segments: SegmentThreads[] = tl.segments.map((s) => {
    const frames: number[] = [];
    for (const q of [0.2, 0.5, 0.85]) {
      let f = Math.min(s.f1 - 1, Math.max(s.f0, Math.round(s.f0 + q * (s.f1 - 1 - s.f0))));
      while (f < s.f1 - 1 && covered(f)) f++;
      if (!covered(f) && !frames.includes(f)) frames.push(f);
    }
    const st: SegmentThreads = { kind: s.kind, tier: s.tier, f0: s.f0, f1: s.f1, frames, stock: {}, motifHits: 0, palette: null, cast: {}, riderRatio: null, landmarks: [] };
    const marks = new Set<string>();
    for (const f of frames) {
      world.update(f, cam);
      world.root.updateMatrixWorld(true);
      for (const h of rayHits(world.root, cam, grid[0], grid[1])) {
        const mat = h.mat as THREE.MeshStandardMaterial | null;
        if (!mat) continue;
        const role = roleOf(h.obj);
        if (role === "sky") continue;
        if (mat.bumpMap) st.stock[mat.bumpMap.uuid] = (st.stock[mat.bumpMap.uuid] ?? 0) + 1;
        const motif = mat.map?.userData?.motif as string | undefined;
        if (motif && motifIsland(motif) === (TIERS.motif_island?.[dest.island] ?? dest.island)) st.motifHits++;
      }
      // cast specs + the vehicle / rider scale
      world.root.traverse((o) => {
        const c = o.userData?.cast as { id: string; spec: string } | undefined;
        if (c && shown(o)) st.cast[c.id] = c.spec;
        if (o.userData?.vehicle && shown(o)) {
          let rider: THREE.Object3D | null = null;
          o.traverse((c) => { if (!rider && c !== o && c.userData?.paperRole === "lead") rider = c; });
          if (rider) {
            const rh = new THREE.Box3().setFromObject(rider as THREE.Object3D).getSize(new THREE.Vector3()).y;
            st.riderRatio = rh / Math.max(1e-6, o.scale.x);
          }
        }
      });
      // destination landmarks on screen: projected height share of the frame
      world.root.traverse((o) => {
        const kind = (o.userData?.landmark ?? o.userData?.recipeKind) as string | undefined;
        const region = o.userData?.region as string | undefined;
        if (!kind || !destMarks.includes(kind) || !shown(o) || (region && region !== dest.id)) return;
        if (o.scale.x < 1e-3 || (o.parent && o.parent.scale.x < 1e-3)) return;
        const b = new THREE.Box3().setFromObject(o);
        if (b.isEmpty()) return;
        const pts = [b.min, b.max].flatMap((p) => [new THREE.Vector3(p.x, b.min.y, p.z), new THREE.Vector3(p.x, b.max.y, p.z)]).map((p) => p.project(cam));
        const inView = pts.some((p) => Math.abs(p.x) <= 1 && Math.abs(p.y) <= 1 && p.z < 1);
        const h = (Math.max(...pts.map((p) => p.y)) - Math.min(...pts.map((p) => p.y))) / 2;
        if (inView && h >= TIERS.threads.landmark.min_frame_h) marks.add(kind);
      });
      const pal = world.paletteAt(f);
      if (pal) st.palette = pal;
    }
    st.landmarks = [...marks].sort();
    return st;
  });
  return { dest: { region: dest.id, island: dest.island, landmarks: destMarks }, segments, light };
}

// ---------------------------------------------------------------- the checks (pure)
const FIND_CONT = ["B12"], FIND_CUT = ["G5"];
export function checkTierTransitions(tl: TierTimeline, doc: TiersDoc = TIERS): TierIssue[] {
  const out: TierIssue[] = [];
  for (const tr of tl.transitions) {
    const ok = doc.transitions[`${tr.from}>${tr.to}`] ?? [];
    if (!ok.includes(tr.kind)) out.push({ code: "PAPER_TIER_HARD_CUT", frame: tr.frame, finding: FIND_CUT, msg: `tier ${tr.from} -> ${tr.to} at frame ${tr.frame} is a '${tr.kind}', allowed: ${ok.join(" / ") || "none declared"} (config/paper_tiers.json transitions) — FIX: put the change under the cloud bank (a declared cut) or move the camera through it` });
  }
  return out;
}

/** Scene level: consecutive shots that change tier must name an allowed transition (any scene, any LLM-written
 * shot list; a shot kind not in shot_tiers is a story shot, tier C). */
export function checkSceneTiers(shots: { id: number | string; kind?: string; transition?: string }[], doc: TiersDoc = TIERS): TierIssue[] {
  const out: TierIssue[] = [];
  const span = (k?: string) => { const v = doc.shot_tiers[k ?? "story"]; return Array.isArray(v) ? v : (doc.shot_tiers.story as [TierId, TierId]); };
  for (let i = 1; i < shots.length; i++) {
    const from = span(shots[i - 1].kind)[1], to = span(shots[i].kind)[0];
    if (from === to) continue;
    const word = shots[i].transition ?? "cut";
    const kind = doc.aliases[word] ?? word;
    const ok = doc.transitions[`${from}>${to}`] ?? [];
    if (!ok.includes(kind)) out.push({ code: "PAPER_TIER_HARD_CUT", finding: FIND_CUT, msg: `shot ${shots[i].id} goes from tier ${from} to tier ${to} by '${word}', allowed: ${ok.join(" / ")} (config/paper_tiers.json; aliases ${JSON.stringify(doc.aliases)}) — FIX: shots[].transition` });
  }
  return out;
}

export function checkTierContinuity(tl: TierTimeline, th: TierThreads, doc: TiersDoc = TIERS): TierIssue[] {
  const out: TierIssue[] = [];
  const add = (thread: string, msg: string, frame?: number) => out.push({ code: "PAPER_TIER_CONTINUITY", frame, finding: FIND_CONT, msg: `[${thread}] ${msg}` });
  const segs = th.segments.filter((s) => s.frames.length);
  if (!segs.length) return out;
  // stock: the first segment's dominant fibre carries every paper hit of every segment
  const dom = (s: SegmentThreads) => Object.entries(s.stock).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
  const stock0 = dom(segs[0]);
  for (const s of segs) {
    const total = Object.values(s.stock).reduce((a, b) => a + b, 0);
    if (!total || !stock0) continue;
    const share = (s.stock[stock0] ?? 0) / total;
    if (share < doc.threads.stock.min_share) add("stock", `tier ${s.tier} (${s.kind}, frames ${s.frames.join(",")}) shows ${(share * 100).toFixed(0)} % of its paper on the opening stock (min ${(doc.threads.stock.min_share * 100).toFixed(0)} %) — FIX: one paper look (createPaperKit) for every stage`, s.frames[0]);
  }
  // motif: every tier sees a motif of the destination's island
  const tiers = Array.from(new Set(segs.map((s) => s.tier)));
  for (const t of tiers) {
    const hits = segs.filter((s) => s.tier === t).reduce((a, s) => a + s.motifHits, 0);
    if (hits < doc.threads.motif.min_hits) add("motif", `tier ${t} never shows a motif of ${th.dest.island} (the destination's island) — FIX: print the plane / set cloth with destinationMotif() (config/paper_tiers.json plane_motif)`, segs.find((s) => s.tier === t)!.frames[0]);
  }
  // palette: once at the destination (tier B and C), the ground reads the destination's region
  for (const s of segs) if (s.tier !== "A" && s.palette && s.palette !== th.dest.region) add("palette", `tier ${s.tier} (${s.kind}) is dressed in the palette of ${s.palette}, the destination is ${th.dest.region}`, s.frames[0]);
  // cast: same spec per character across tiers; the vehicle the same size relative to its riders
  const spec: Record<string, { hash: string; tier: TierId }> = {};
  for (const s of segs) for (const [id, h] of Object.entries(s.cast)) {
    const was = spec[id];
    if (was && was.hash !== h) add("cast", `${id} is built from a different spec in tier ${s.tier} than in tier ${was.tier} — FIX: one STYLE.cast entry per character, never a per-stage copy`, s.frames[0]);
    else if (!was) spec[id] = { hash: h, tier: s.tier };
  }
  const ratios = segs.filter((s) => s.riderRatio !== null);
  if (ratios.length > 1) {
    const r0 = ratios[0].riderRatio!;
    for (const s of ratios.slice(1)) if (Math.abs(s.riderRatio! - r0) / r0 > doc.threads.cast.scale_tol) add("cast", `rider / vehicle size ${s.riderRatio!.toFixed(3)} in tier ${s.tier} (${s.kind}) vs ${r0.toFixed(3)} in tier ${ratios[0].tier} — FIX: scale the whole rig, never the riders or the plane alone`, s.frames[0]);
  }
  // landmark: a destination landmark seen in A comes back in B
  const seenA = new Set(segs.filter((s) => s.tier === "A").flatMap((s) => s.landmarks));
  const seenB = new Set(segs.filter((s) => s.tier === "B").flatMap((s) => s.landmarks));
  if (tiers.includes("A") && tiers.includes("B")) {
    if (!seenA.size) add("landmark", `tier A shows none of ${th.dest.region}'s landmarks (${th.dest.landmarks.join(", ")}) large enough to read (>= ${(doc.threads.landmark.min_frame_h * 100).toFixed(1)} % of the frame height) — FIX: the T-A route ends in sight of a destination landmark`);
    else if (![...seenA].some((k) => seenB.has(k))) add("landmark", `the landmark seen in tier A (${[...seenA].join(", ")}) never comes back in tier B (B shows ${[...seenB].join(", ") || "none"}) — FIX: stand the same landmark recipe in the arrival set`);
  }
  // light: the key keeps its side of the frame across each tier change
  for (const tr of tl.transitions) {
    const before = Object.keys(th.light).map(Number).filter((f) => f < tr.frame).sort((a, b) => b - a)[0];
    const after = Object.keys(th.light).map(Number).filter((f) => f >= tr.frame).sort((a, b) => a - b)[0];
    const a = before !== undefined ? th.light[before] : null, b = after !== undefined ? th.light[after] : null;
    if (a === null || b === null || a === undefined || b === undefined) continue;
    let d = Math.abs(a - b) % 360; if (d > 180) d = 360 - d;
    if (d > doc.threads.light.max_turn_deg) add("light", `the key light turns ${d.toFixed(0)} deg in the frame across tier ${tr.from} -> ${tr.to} (frame ${before}: ${a.toFixed(0)} deg, frame ${after}: ${b.toFixed(0)} deg; max ${doc.threads.light.max_turn_deg}) — FIX: carry the key's direction relative to the lens across the cut`, after);
  }
  return out;
}

/** Each thread / transition broken on purpose must raise its code (the gate tests itself). */
export function tierSelfTest(tl: TierTimeline, th: TierThreads): { name: string; want: string; got: string[] }[] {
  const codes = (is: TierIssue[]): string[] => Array.from(new Set(is.map((i) => i.code as string)));
  const msgs = (is: TierIssue[]) => is.map((i) => i.msg);
  const res: { name: string; want: string; got: string[] }[] = [];
  const clone = (): TierThreads => JSON.parse(JSON.stringify(th));
  const tr0 = tl.transitions[0] ?? { frame: 10, from: "A" as TierId, to: "B" as TierId, kind: "cloud_sweep", out: "tier_out" as const, in: "tier_in" as const };
  res.push({ name: "tier change with no transition", want: "PAPER_TIER_HARD_CUT", got: codes(checkTierTransitions({ ...tl, transitions: [{ ...tr0, kind: "hard_cut" }] })) });
  res.push({ name: "travel -> story by a dissolve", want: "PAPER_TIER_HARD_CUT", got: codes(checkSceneTiers([{ id: 1, kind: "travel" }, { id: 2, kind: "story", transition: "dissolve" }])) });
  res.push({ name: "travel -> story through a gate", want: "(none)", got: codes(checkSceneTiers([{ id: 1, kind: "travel" }, { id: 2, kind: "land", transition: "land" }, { id: 3, kind: "story", transition: "push_through" }])).concat("(none)").slice(0, 1) });
  res.push({ name: "B -> C by a cloud", want: "PAPER_TIER_HARD_CUT", got: codes(checkTierTransitions({ ...tl, transitions: [{ ...tr0, from: "B", to: "C", kind: "cloud_sweep" }] })) });
  const twoTiers = (mut: (t: TierThreads) => void) => {
    const t = clone();
    if (t.segments.length < 2) t.segments.push({ ...t.segments[0], tier: t.segments[0].tier === "A" ? "B" : "A" });
    mut(t);
    return t;
  };
  const tag = (name: string, thread: string, t: TierThreads, tlx: TierTimeline = tl) => {
    const is = checkTierContinuity(tlx, t);
    res.push({ name, want: "PAPER_TIER_CONTINUITY", got: msgs(is).some((m) => m.startsWith(`[${thread}]`)) ? codes(is) : [] });
  };
  tag("other paper stock in B", "stock", twoTiers((t) => { const s = t.segments[t.segments.length - 1]; s.stock = { other: 100 }; }));
  tag("no island motif in a tier", "motif", twoTiers((t) => { for (const s of t.segments) if (s.tier === t.segments[t.segments.length - 1].tier) s.motifHits = 0; }));
  tag("arrival in another palette", "palette", twoTiers((t) => { const s = t.segments.find((x) => x.tier !== "A")!; s.palette = "jawa_barat"; }));
  tag("character re-specced in B", "cast", twoTiers((t) => { const s = t.segments[t.segments.length - 1]; s.cast = { ...t.segments[0].cast, kirana: "different" }; if (!t.segments[0].cast.kirana) t.segments[0].cast.kirana = "orig"; }));
  tag("plane rescaled alone", "cast", twoTiers((t) => { t.segments[0].riderRatio = 0.3; t.segments[t.segments.length - 1].riderRatio = 0.5; }));
  tag("landmark lost after A", "landmark", twoTiers((t) => { for (const s of t.segments) s.landmarks = s.tier === "A" ? ["gunung_api"] : []; if (!t.segments.some((s) => s.tier === "B")) t.segments[t.segments.length - 1].tier = "B"; }));
  const lt = clone();
  const f = tr0.frame;
  lt.light = { [f - 5]: 30, [f + 5]: 170 };
  tag("light flips side at the cut", "light", lt, { ...tl, transitions: [tr0] });
  return res;
}
