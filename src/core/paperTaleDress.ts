// Paper-world SET DRESSER (claude 2026-12-13, papercraft law 8): a planned tale gets groups of its OWN pieces where each
// shot's lens looks, until the frame law (probeCraft: pieces / kinds in view) holds. Generic: it reads only the tale's
// data (its biome's zones + allow lists, its own pieces, its solved cameras and cast marks) — no tale, place or recipe
// name lives here. Numbers: config/paper_tale_world.json craft.dress.
//   slot   behind the action as the lens sees it (depth = focus x depth_k), left / right of the centre line (ndc)
//   pick   a piece the zone at that slot allows, owned by this tale, not a story signature, preferring a kind and a
//          piece the shot does not show yet (law 8: groups of different pieces, never a row of copies)
//   clear  away from every lens position (brush + pad), every actor mark and every other piece's footprint, and far
//          enough that it never fills the frame (hog_frac of the frame height)
import * as THREE from "three";
import { TALE_WORLD, zoneAt, type TaleSetPiece } from "./paperTaleWorld";
import { RECIPES } from "./paperRecipe";
import { createTaleWorld, TALE_BANDS, type TaleDoc } from "./paperTale";
import { resolveTale, SOLVER, pieceRadius } from "./paperTaleSolve";
import { CRAFT, probeCraft } from "./paperCraftLaws";
import { pieceOwner } from "./paperTaleOwn";
import type { PaperLook } from "./paperWorld";

type Dress = { rounds: number; depth_k: number[]; depth_add_m: number[]; ndc: number[]; lens_pad_m: number; cast_pad_m: number; gap_m: number; hog_frac: number; fill_k: number; min_share: number; nudge_m: number[]; column_k: number; person_r_m: number; per_shot: number; shrink?: number[] };
const D = (CRAFT as unknown as { dress: Dress }).dress;
const r2 = (x: number) => Math.round(x * 100) / 100;

/** world height of a set piece (recipe size_m[1] x scale) */
const heightOf = (recipe: string, scale = 1) => ((RECIPES.recipes[recipe] as { size_m?: number[] } | undefined)?.size_m?.[1] ?? 2) * scale;

/** One dressing round: for every sparse shot (rows from probeCraft), new set pieces in its view. Pure on the tale. */
export function dressRound(t: TaleDoc, rows: Record<string, unknown>[], scaleOf: (recipe: string) => number, round = 0): { tale: TaleDoc; added: number; why: Record<string, number> } {
  const r = resolveTale(t), F = CRAFT.frame;
  const fp = Object.values(t.places)[0];
  const b = TALE_WORLD.biomes[fp.biome] as unknown as { bands: { zone: string; from: number; to: number }[]; allow: Record<string, string[]> } | undefined;
  if (!b) return { tale: t, added: 0, why: {} };
  const sigs = new Set(t.set.filter((s) => s.sig).map((s) => s.recipe));
  const own = (rid: string) => pieceOwner(rid) === t.id && !sigs.has(rid) && RECIPES.recipes[rid]?.kind !== "sky";
  const lenses = r.shots.flatMap((s) => [s.camera.from.pos, s.camera.to.pos]).map((p) => new THREE.Vector3(p[0], 0, p[2]));
  const marks = r.shots.flatMap((s) => s.cast.map((c) => new THREE.Vector3(c.pos[0], 0, c.pos[2])));
  const set: TaleSetPiece[] = [...t.set];
  // the least-used piece first, so the dressing spreads over the tale's whole kit (law 8: no row of copies)
  const uses = (rid: string) => set.filter((q) => q.recipe === rid).length;
  const tanV = Math.tan(THREE.MathUtils.degToRad(SOLVER.fov_deg / 2)), tanH = tanV * SOLVER.aspect;
  const lensNeed = TALE_WORLD.probe.brush_m + SOLVER.clear_pad_m + D.lens_pad_m;
  // every shot's view cone (mid of its move): a piece placed for one shot must not become the 4th copy in another
  const views = r.shots.map((s) => {
    const o = new THREE.Vector3(...s.camera.from.pos).lerp(new THREE.Vector3(...s.camera.to.pos), 0.5).setY(0);
    const f = new THREE.Vector3(...s.camera.from.look).lerp(new THREE.Vector3(...s.camera.to.look), 0.5).setY(0).sub(o).normalize();
    return { o, f, r: new THREE.Vector3(-f.z, 0, f.x) };
  });
  const seenBy = (v: (typeof views)[number], x: number, z: number) => { const d = new THREE.Vector3(x, 0, z).sub(v.o), dd = d.dot(v.f); return dd > 0 && Math.abs(d.dot(v.r)) <= dd * tanH * 1.2; };
  const clonesElsewhere = (rid: string, p: THREE.Vector3) => views.some((v) => seenBy(v, p.x, p.z) && set.filter((q) => q.recipe === rid && seenBy(v, q.pos[0], q.pos[2])).length >= CRAFT.frame.max_clones);
  let added = 0;
  const why: Record<string, number> = {};
  let sid: string | number = 0;
  const no = (k: string) => { why[`${sid}:${k}`] = (why[`${sid}:${k}`] ?? 0) + 1; };
  r.shots.forEach((s, i) => {
    const row = rows.find((x) => x.shot === s.id);
    if (!row || (row.actors as number) >= F.close_actor_share) return;
    const seen = String(row.kinds ?? "").split("/").filter(Boolean);
    const want = Math.max(F.min_pieces - (row.pieces as number), seen.length < F.min_kinds ? 1 : 0);
    if (want <= 0) return;
    sid = s.id;
    const from = new THREE.Vector3(...s.camera.from.pos), to = new THREE.Vector3(...s.camera.to.pos);
    const pos = from.clone().lerp(to, 0.5).setY(0), look = new THREE.Vector3(...s.camera.from.look).lerp(new THREE.Vector3(...s.camera.to.look), 0.5).setY(0);
    const fwd = look.clone().sub(pos), focus = Math.max(2, fwd.length());
    fwd.normalize();
    const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
    const kindsHere = new Set(seen), usedHere = new Set<string>();
    // copies of a piece inside this lens' view cone (the clone law is per frame, not per set)
    const inView = (rid: string) => set.filter((q) => {
      if (q.recipe !== rid) return false;
      const v = new THREE.Vector3(q.pos[0], 0, q.pos[2]).sub(pos), dd = v.dot(fwd);
      return dd > 0 && Math.abs(v.dot(right)) <= dd * tanH * 1.2;
    }).length;
    let n = 0;
    // slots nearest the action first, alternating sides, so a group gathers around it
    // plus where the centre line crosses each zone's middle (a thin waterline or beach band gets its own slots)
    const z0 = fp.centre[2] + fp.shore_z;
    const mids = [...b.bands.map((z) => z0 + (z.from + Math.min(z.to, z.from + 20)) / 2), z0 + b.bands[0].from - 6, z0 + b.bands[0].from - 14];
    const cross = Math.abs(fwd.z) > 0.2 ? mids.map((zm) => (zm - pos.z) / fwd.z).filter((d) => d > focus * 1.1 && d < focus + 40) : [];
    const depths = [...D.depth_k.map((k) => focus * k), ...D.depth_add_m.map((m) => focus + m), ...cross].sort((x, y) => x - y);
    // even rounds fill from the action outward, odd rounds from the far layer in (what a near piece hid gets a far one)
    if (round % 2) depths.reverse();
    const slots = depths.flatMap((d, a) => D.ndc.flatMap((u, c) => D.nudge_m.map((dz) => ({ d: d + dz, u: u * (c % 2 ? 1 : -1) * (a % 2 ? -1 : 1) }))));
    // a frame short of kinds first looks for the missing kind over every slot (near ones may be too small for it)
    const passes = kindsHere.size < F.min_kinds ? [true, false] : [false];
    for (const onlyNew of passes) for (const sl of slots) {
      if (n >= Math.min(want + 1, D.per_shot)) break;
      if (onlyNew && kindsHere.size >= F.min_kinds) break;
      const p = pos.clone().addScaledVector(fwd, sl.d).addScaledVector(right, sl.u * sl.d * tanH);
      const zone = zoneAt(b as never, p.z - (fp.centre[2] + fp.shore_z));
      const cands = (b.allow[zone] ?? []).filter(own).filter((x) => !onlyNew || !kindsHere.has(RECIPES.recipes[x].kind));
      if (!cands.length) { no(`zone ${zone} has no own piece`); continue; }
      // a kind the frame lacks first, then a piece not used here yet, then the smallest footprint (a group, not a wall)
      const ranked = [...cands].sort((x, y) => {
        const kx = kindsHere.has(RECIPES.recipes[x].kind) ? 1 : 0, ky = kindsHere.has(RECIPES.recipes[y].kind) ? 1 : 0;
        const ux = usedHere.has(x) ? 1 : 0, uy = usedHere.has(y) ? 1 : 0;
        return kx - ky || ux - uy || uses(x) - uses(y) || pieceRadius(x, scaleOf(x)) - pieceRadius(y, scaleOf(y)) || (x < y ? -1 : 1);
      });
      for (const rid of ranked) {
        if (CRAFT.frame.clone_kinds.includes(RECIPES.recipes[rid].kind) && (inView(rid) >= CRAFT.frame.max_clones || clonesElsewhere(rid, p))) { no("clones"); continue; }
        // its share of the frame (box over the frame at that depth, crowns and gaps ~ fill_k) under the prop-hog band; a
        // piece too big for a near slot is tried smaller (craft.dress.shrink: a younger tree, a smaller rock) before it is refused
        const shareAt = (k: number) => { const r0 = pieceRadius(rid, scaleOf(rid) * k); return Math.min(1, (r0 / 0.6) * 2 / (2 * sl.d * tanH)) * Math.min(1, heightOf(rid, scaleOf(rid) * k) / (2 * sl.d * tanV)) * D.fill_k; };
        const kFit = (D.shrink ?? [1]).find((k) => shareAt(k) <= TALE_BANDS.hog_max * D.hog_frac);
        if (kFit === undefined) { no("hog"); continue; }
        const sc = scaleOf(rid) * kFit, rad = pieceRadius(rid, sc), share = shareAt(kFit);
        if (share < D.min_share) { no("tiny"); continue; }
        if (lenses.some((l) => l.distanceTo(p) - rad < lensNeed)) { no("lens"); continue; }
        if (marks.some((m) => m.distanceTo(p) - rad < D.cast_pad_m)) { no("cast"); continue; }
        if (set.some((q) => q.pos[1] < 3 && new THREE.Vector3(q.pos[0], 0, q.pos[2]).distanceTo(p) < rad + pieceRadius(q.recipe, q.scale ?? 1) + D.gap_m)) { no("piece"); continue; }
        // in its own column of the frame: neither behind nor in front of a piece the lens already sees (a hidden
        // piece adds nothing, a piece in front hides one that counted)
        const ndcOf = (x: THREE.Vector3, r0: number) => { const v = x.clone().sub(pos), dd = v.dot(fwd); return dd <= 0.5 ? null : { u: v.dot(right) / (dd * tanH), w: r0 / 0.6 / (dd * tanH) }; };
        const me = ndcOf(p, rad)!;
        if (set.some((q) => { if (q.pos[1] >= 3) return false; const o = ndcOf(new THREE.Vector3(q.pos[0], 0, q.pos[2]), pieceRadius(q.recipe, q.scale ?? 1)); return !!o && Math.abs(o.u) < 1.3 && Math.abs(o.u - me.u) < (o.w + me.w) * D.column_k; })) { no("column"); continue; }
        // not straight behind a tale actor of this shot (the mid layer hides what stands in its column; the trio on the
        // front layer is short and at the frame edges, so a piece shows above or beside it)
        if (s.cast.filter((c) => c.layer === "mid").some((c) => { const o = ndcOf(new THREE.Vector3(c.pos[0], 0, c.pos[2]), D.person_r_m * 0.6); return !!o && Math.abs(o.u - me.u) < o.w + me.w * 0.5; })) { no("behind_actor"); continue; }
        set.push({ recipe: rid, pos: [r2(p.x), 0, r2(p.z)], yaw: r2(((i * 7 + n * 3) % 12) * 0.52), seed: 900 + i * 10 + n, scale: r2(sc * 1000) / 1000 });
        kindsHere.add(RECIPES.recipes[rid].kind); usedHere.add(rid); n++; added++;
        break;
      }
    }
  });
  return { tale: { ...t, set }, added, why };
}

/** Dress a planned tale until the frame law holds or the rounds run out (each round re-probes the built scene). */
export function dressTale(look: PaperLook, t: TaleDoc, scaleOf: (recipe: string) => number): { tale: TaleDoc; added: number; rounds: number; why: Record<string, number> } {
  let cur = t, total = 0, k = 0, last: Record<string, number> = {};
  for (; k < D.rounds; k++) {
    const world = createTaleWorld(look, cur);
    const { issues, rows } = probeCraft(world, cur);
    world.dispose();
    if (!issues.some((x) => x.code === "TALE_FRAME_SPARSE")) break;
    const { tale, added, why } = dressRound(cur, rows, scaleOf, k);
    last = why;
    if (!added) break;
    cur = tale; total += added;
  }
  return { tale: cur, added: total, rounds: k, why: last };
}
