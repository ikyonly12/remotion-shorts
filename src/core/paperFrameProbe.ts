// paperFrameProbe — T0 composition probe of ANY paper-world frame (no WebGL, Node-safe): what the camera will see,
// measured on the scene graph. Generic engine code: objects say what they are with a role tag
// (`tagRole(obj, "dressing")`, inherited by every child); the bands live in data (config/paper_quality.json "scene").
//
// Per frame: depth layers (rays bucketed by distance relative to the subject), foreground / far occupancy, subject
// and lead size on screen, the lead's facing + head size + printed face, edge-on cards (slivers), practicals, a rim
// light, texel and shadow-texel density, and a snapshot of world objects for the "is anything alive" check.
// Shot level: dead world, static cast, shot-size variety. Used by src/lab/paperworld/travelProbe.ts (runQuality) and
// any later fixture / episode probe. MASTER_PLAN phase 1 (findings B3 B4 B9 C8 C10 C11 D1 D2 D3 D6 E3 E4 E5 E6 F1 F2 F6).
import * as THREE from "three";

export type PaperRole = "hero" | "lead" | "cast" | "ground" | "sky" | "dressing" | "fx" | "wipe" | "practical" | "ignore";
export const ROLE_KEY = "paperRole";

export function tagRole<T extends THREE.Object3D>(o: T, role: PaperRole): T {
  o.userData[ROLE_KEY] = role;
  return o;
}
export function roleOf(o: THREE.Object3D | null): PaperRole | null {
  for (let p = o; p; p = p.parent) if (p.userData?.[ROLE_KEY]) return p.userData[ROLE_KEY] as PaperRole;
  return null;
}
const shown = (o: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false; return true; };
/** the rig a mesh belongs to: its nearest ancestor carrying a role tag */
export function rigOf(o: THREE.Object3D): THREE.Object3D | null {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p.userData?.[ROLE_KEY]) return p;
  return null;
}
const within = (o: THREE.Object3D, root: THREE.Object3D) => { for (let p: THREE.Object3D | null = o; p; p = p.parent) if (p === root) return true; return false; };
/** the on-screen footprint of the part of a mesh that its own rig does not hide (rays, no WebGL): area-weighted
 * surface samples -> visible share + the pixel extent of the visible samples. Only the own rig
 * occludes here: a part tucked under its own body (keel under the wings) is no sliver on screen. */
function visibleExtent(m: THREE.Mesh, meshes: THREE.Mesh[], cam: THREE.Camera, frameW: number, frameH: number, samples = 48): { share: number; w: number; h: number } {
  const rig = rigOf(m);
  const occ = rig ? meshes.filter((x) => x !== m && within(x, rig) && roleOf(x) !== "wipe") : [];
  const pos = m.geometry.getAttribute("position"), idx = m.geometry.getIndex();
  // area-weighted surface samples (deterministic barycentric pattern): the visible share is the visible AREA, so two
  // tiny visible tips of a hidden strip do not count as the whole strip
  const at = (k: number) => new THREE.Vector3().fromBufferAttribute(pos, idx ? idx.getX(k) : k).applyMatrix4(m.matrixWorld);
  const tris: THREE.Triangle[] = [];
  for (let k = 0; k + 2 < (idx ? idx.count : pos.count); k += 3) tris.push(new THREE.Triangle(at(k), at(k + 1), at(k + 2)));
  const areas = tris.map((t) => t.getArea()), total = areas.reduce((x, y) => x + y, 0) || 1;
  const pts: THREE.Vector3[] = [];
  let carry = 0;
  tris.forEach((t, i) => {
    carry += (areas[i] / total) * samples;
    for (; carry >= 0.5; carry -= 1) {
      const j = pts.length + 1, u = (j * 0.7548776662) % 1, v = (j * 0.5698402910) % 1;   // R2 sequence
      const [a, c] = u + v > 1 ? [1 - u, 1 - v] : [u, v];
      pts.push(t.a.clone().multiplyScalar(1 - a - c).addScaledVector(t.b, a).addScaledVector(t.c, c));
    }
  });
  const ray = new THREE.Raycaster(), o = new THREE.Vector3().setFromMatrixPosition(cam.matrixWorld);
  let seen = 0, x0 = 9, x1 = -9, y0 = 9, y1 = -9;
  for (const p of pts) {
    const d = p.distanceTo(o);
    ray.set(o, p.clone().sub(o).normalize()); ray.far = d * (1 - 1e-5);
    if (occ.length && ray.intersectObjects(occ, false).length) continue;
    seen++;
    const q = p.clone().project(cam);
    x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y);
  }
  return seen ? { share: seen / pts.length, w: ((x1 - x0) / 2) * frameW, h: ((y1 - y0) / 2) * frameH } : { share: 0, w: 0, h: 0 };
}

/** [PAPER_PART_DETACHED] for every hero / lead / cast rig under root (call at a rest pose). */
export function checkRigs(root: THREE.Object3D, bands: Pick<SceneBands, "part_gap_frac">, frame = 0): ProbeIssue[] {
  const out: ProbeIssue[] = [];
  root.traverse((o) => {
    const r = o.userData?.[ROLE_KEY] as PaperRole | undefined;
    if (r !== "hero" && r !== "lead" && r !== "cast") return;
    const { parts, loose } = checkRigParts(o, bands.part_gap_frac);
    if (parts > 1) out.push({ code: "PAPER_PART_DETACHED", frame, finding: ["C10", "C9"], msg: `${r}:${o.name || "?"} is ${parts} separate pieces (${loose.slice(0, 4).join(", ")} touch nothing else of the rig) — FIX: assemble the part onto its rig (hinge it on the body / wing edge); loose cards read as stray paper` });
  });
  return out;
}

/** [PAPER_PART_DETACHED] structural check of one rig (no camera): every visible mesh must lie within gapFrac x the rig
 * size of some other mesh of the rig (vertex -> triangle distance, both ways), so the rig is ONE connected paper
 * object. Catches parts assembled at the wrong place (C10: a crane of three loose cards, winglets off the wing). */
export function checkRigParts(rig: THREE.Object3D, gapFrac: number): { parts: number; loose: string[] } {
  rig.updateMatrixWorld(true);
  const ms: THREE.Mesh[] = [];
  rig.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && shown(m) && roleOf(m) !== "ignore" && !(m as unknown as THREE.InstancedMesh).isInstancedMesh) ms.push(m); });
  if (ms.length < 2) return { parts: ms.length, loose: [] };
  const eps = gapFrac * new THREE.Box3().setFromObject(rig).getSize(new THREE.Vector3()).length();
  const geo = ms.map((m) => {
    const pos = m.geometry.getAttribute("position"), idx = m.geometry.getIndex();
    const vs: THREE.Vector3[] = [];
    const step = Math.max(1, Math.floor(pos.count / 160));
    for (let i = 0; i < pos.count; i += step) vs.push(new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld));
    const tri: THREE.Triangle[] = [];
    const n = idx ? idx.count : pos.count;
    const at = (k: number) => new THREE.Vector3().fromBufferAttribute(pos, idx ? idx.getX(k) : k).applyMatrix4(m.matrixWorld);
    for (let k = 0; k + 2 < n; k += 3) tri.push(new THREE.Triangle(at(k), at(k + 1), at(k + 2)));
    return { vs, tri, box: new THREE.Box3().setFromObject(m).expandByScalar(eps) };
  });
  const par = ms.map((_, i) => i);
  const find = (i: number): number => (par[i] === i ? i : (par[i] = find(par[i])));
  const q = new THREE.Vector3();
  const near = (a: { vs: THREE.Vector3[] }, b: { tri: THREE.Triangle[] }) => a.vs.some((v) => b.tri.some((t) => t.closestPointToPoint(v, q).distanceTo(v) <= eps));
  // a post that pierces a roof touches it with no vertex near the roof (a cylinder has vertices only at its ends):
  // an edge of one part crossing a triangle of the other also joins them
  const ray = new THREE.Ray(), hit = new THREE.Vector3(), d = new THREE.Vector3();
  const crosses = (a: { tri: THREE.Triangle[] }, b: { tri: THREE.Triangle[] }) => {
    const sa = a.tri.filter((_, k) => k % Math.max(1, Math.floor(a.tri.length / 240)) === 0);
    const sb = b.tri.filter((_, k) => k % Math.max(1, Math.floor(b.tri.length / 240)) === 0);
    for (const t of sa) for (const [p, r] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]] as const) {
      const len = d.subVectors(r, p).length();
      if (len < 1e-9) continue;
      ray.set(p, d.divideScalar(len));
      for (const u of sb) if (ray.intersectTriangle(u.a, u.b, u.c, false, hit) && hit.distanceTo(p) <= len) return true;
    }
    return false;
  };
  for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) {
    if (find(i) === find(j) || !geo[i].box.intersectsBox(geo[j].box)) continue;
    if (near(geo[i], geo[j]) || near(geo[j], geo[i]) || crosses(geo[i], geo[j]) || crosses(geo[j], geo[i])) par[find(i)] = find(j);
  }
  const groups = new Map<number, number[]>();
  ms.forEach((_, i) => groups.set(find(i), [...(groups.get(find(i)) ?? []), i]));
  const sorted = [...groups.values()].sort((a, c) => c.length - a.length);
  const label = (m: THREE.Mesh) => { for (let p: THREE.Object3D | null = m; p; p = p.parent) if (p.name) return p.name; return m.type; };
  return { parts: sorted.length, loose: [...new Set(sorted.slice(1).flat().map((i) => label(ms[i])))] };
}

/** the "scene" section of config/paper_quality.json */
export type SceneBands = {
  rays: [number, number];
  depth_bins: number[];             // edges as multiples of the subject distance, e.g. [0.6, 1.6, 3, 8]
  layer_min_share: number;          // a depth bin counts as a layer when this share of rays hits objects in it
  depth_layers_min: number;
  foreground_min_share: number;
  /** a foreground piece may cover at most this share of the subject screen box (B11), on at most subject_cover_frame_share of a shot; nearer than subject_cover_near x the subject distance counts as cover */
  subject_cover_max?: number; subject_cover_frame_share?: number; subject_cover_near?: number;
  /** paper clouds in one frame (B13/B14): at most this share of the rays, this many distinct clouds, and at least
   *  cloud_shapes_min distinct silhouettes once 3+ clouds show (one sticker repeated reads as a pasted pattern) */
  cloud_share_max?: number; cloud_count_max?: number; cloud_shapes_min?: number; cloud_frame_share?: number;
  /** B16: sea dressing under speck_min_px on screen counts as a speck; at most specks_max per frame */
  speck_min_px?: number; specks_max?: number;
  /** D9: least median on-screen height (share of frame height) of each cast member in the set shots; key = cast id or default */
  cast_min_h?: Record<string, number>;
  far_min_share: number;
  /** geometry-aware far edge: a downward oblique lens cannot see past where its top ray meets the ground, so the far
   * bin starts at min(depth_bins[2], far_reach_frac x that reach) and the set bin is compressed with it; a lens whose
   * capped reach stays under 1 + far_min_gap (x subject) is top-down (no far field exists: not required, one layer fewer) */
  far_reach_frac: number;
  far_min_gap: number;
  top_down_layers: number;
  depth_layers_frame_share: number;  // share of a shot's sampled frames allowed under the layer count          // layers a top-down lens needs (no depth range below it: fg + subject band)
  subject_band: [number, number];   // subject height / frame height in a subject shot
  lead_min_h: number;               // lead (main character) height / frame height when the lead is in the shot
  face_min_h: number;               // head height / frame height for a face to read
  face_toward_min_dot: number;      // cos of the angle between the face normal and the face->camera direction
  face_requires_print: boolean;     // the head carries a printed (textured) face
  head_min_segments: number;
  sliver_aspect: number;            // edge-on card: projected long / short side above this
  sliver_min_h: number;             // ... and its long side at least this share of the frame height
  sliver_max_short: number;         // ... and its visible short side at most this share of the frame height (thicker = a surface)
  sliver_min_visible: number;       // ... and at least this share of its surface samples not hidden by its own rig (extent = visible part)
  part_gap_frac: number;            // a rig part further than this x rig size from every other part is loose
  texel_per_px_min: number;
  shadow_texel_px_max: number;
  draws_max?: number;            // colour-pass draw calls per frame (render speed, phase R): more = instance / merge
  subtitle_zone: [number, number];  // frame y (0 top .. 1 bottom) of the subtitle band
  movers_min: number;               // world objects that move inside one shot
  cast_limbs_min: number; cast_limb_rad: number;
  shot_size_classes_min: number; shot_size_edges: [number, number];
  pitch_band_deg: [number, number];
  camera_speed_ratio: [number, number];
  popup_min_h: number;
  asset_parts_min: number;
  night_needs_practical: boolean;
  rim_required: boolean;
};

export type FrameStats = {
  frame: number;
  subjectDist: number | null;
  subjectH: number | null; subjectBox: [number, number, number, number] | null;
  leadH: number | null; headH: number | null; headY: number | null; facing: number | null; facePrinted: boolean | null; headSegments: number | null;
  layers: number; binShares: number[]; fgShare: number; farShare: number; skyShare: number;
  /** share of the rays inside the subject's screen box whose first hit is something nearer than the subject (null = no subject) */
  subjectCover: number | null;
  /** share of rays whose first hit is a paper cloud (userData.cloud), distinct clouds hit, distinct cloud silhouettes */
  cloudShare: number; cloudCount: number; cloudShapes: number;
  farEdge: number; topDown: boolean;   // the far bin edge used (x subject distance), true = no far field exists
  practicals: number; rim: boolean; slivers: { name: string; h: number; aspect: number }[];
  texel: { role: string; perPx: number }[]; shadowTexelPx: number | null;
  draws: number;                      // colour-pass draw calls: shown meshes the renderer would not frustum-cull, x groups
  snap: Record<string, number[]>;     // world objects in frame: uuid -> pose (for movers)
  limbs: Record<string, number[]>;    // lead joints: name -> euler (for static cast)
};

const V = new THREE.Vector3();
const _M4 = new THREE.Matrix4();
const _M4W = new THREE.Matrix4();
const _TMP_MESH = new THREE.Mesh();

type RayEntry = {
  m: THREE.Mesh;
  role: PaperRole | null;
  box: THREE.Box3;
  instBoxes?: THREE.Box3[];
};

function buildRayEntry(m: THREE.Mesh, role: PaperRole | null): RayEntry | null {
  if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
  const gBox = m.geometry.boundingBox;
  if (!gBox || gBox.isEmpty()) return null;
  const im = m as unknown as THREE.InstancedMesh;
  if (im.isInstancedMesh) {
    if (im.count === 0) return null;
    const instBoxes: THREE.Box3[] = new Array(im.count);
    const totalBox = new THREE.Box3();
    for (let i = 0; i < im.count; i++) {
      im.getMatrixAt(i, _M4);
      _M4W.multiplyMatrices(m.matrixWorld, _M4);
      const b = new THREE.Box3().copy(gBox).applyMatrix4(_M4W);
      instBoxes[i] = b;
      totalBox.union(b);
    }
    return { m, role, box: totalBox, instBoxes };
  }
  return { m, role, box: new THREE.Box3().copy(gBox).applyMatrix4(m.matrixWorld) };
}

function intersectEntries(
  ray: THREE.Raycaster,
  entries: RayEntry[],
  out: THREE.Intersection[] = [],
  pred?: (e: RayEntry) => boolean,
): THREE.Intersection[] {
  out.length = 0;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    if (pred && !pred(e)) continue;
    if (!ray.ray.intersectsBox(e.box)) continue;
    const im = e.m as unknown as THREE.InstancedMesh;
    if (e.instBoxes) {
      _TMP_MESH.geometry = im.geometry;
      _TMP_MESH.material = im.material;
      for (let k = 0; k < e.instBoxes.length; k++) {
        if (!ray.ray.intersectsBox(e.instBoxes[k])) continue;
        im.getMatrixAt(k, _M4);
        _TMP_MESH.matrixWorld.multiplyMatrices(im.matrixWorld, _M4);
        const before = out.length;
        _TMP_MESH.raycast(ray, out);
        for (let h = before; h < out.length; h++) {
          out[h].object = im;
          out[h].instanceId = k;
        }
      }
    } else {
      e.m.raycast(ray, out);
    }
  }
  out.sort((a, b) => a.distance - b.distance);
  return out;
}

function projectBox(objs: THREE.Object3D[], cam: THREE.Camera): [number, number, number, number] | null {
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, any = false;
  for (const root of objs) root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !shown(m)) return;
    const pos = m.geometry.getAttribute("position");
    if (!pos) return;
    const step = Math.max(1, Math.floor(pos.count / 64));
    for (let i = 0; i < pos.count; i += step) {
      V.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld);
      const camSpace = V.clone().applyMatrix4(cam.matrixWorldInverse);
      if (camSpace.z > -1e-4) continue;                 // behind the camera
      V.project(cam);
      x0 = Math.min(x0, V.x); x1 = Math.max(x1, V.x); y0 = Math.min(y0, V.y); y1 = Math.max(y1, V.y); any = true;
    }
  });
  return any ? [x0, y0, x1, y1] : null;
}
const hFrac = (b: [number, number, number, number] | null) => (b ? Math.min(2, b[3] - b[1]) / 2 : null);

function textureWidth(mat: THREE.Material): number {
  let w = 0;
  const take = (t: unknown) => {
    const tx = t as THREE.Texture;
    if (tx && (tx as THREE.Texture).isTexture) {
      const img = tx.image as { width?: number } | undefined;
      w = Math.max(w, (img?.width ?? 0) * Math.max(1, tx.repeat?.x ?? 1));
    }
  };
  const m = mat as THREE.MeshStandardMaterial & { uniforms?: Record<string, { value: unknown }> };
  take(m.map);
  for (const u of Object.values(m.uniforms ?? {})) take(u?.value);
  return w;
}

function textureSize(mat: THREE.Material): [number, number] {
  let best: [number, number] = [0, 0];
  const take = (t: unknown) => {
    const tx = t as THREE.Texture;
    if (!tx || !tx.isTexture) return;
    const img = tx.image as { width?: number; height?: number } | undefined;
    const w = (img?.width ?? 0) * Math.max(1, Math.abs(tx.repeat?.x ?? 1)), h = (img?.height ?? 0) * Math.max(1, Math.abs(tx.repeat?.y ?? 1));
    if (w * h > best[0] * best[1]) best = [w, h];
  };
  const m = mat as THREE.MeshStandardMaterial & { uniforms?: Record<string, { value: unknown }> };
  take(m.map);
  for (const u of Object.values(m.uniforms ?? {})) take(u?.value);
  return best;
}

/** texels per screen pixel over the visible surface of m: area-weighted 10th percentile (p10) and the visible pixel
 * area (px). Each triangle is sampled at barycentric points; at each point the screen size of one texel comes from the
 * projected uv Jacobian (world position is affine in uv on a triangle), so a big map triangle that only partly shows,
 * perspective foreshortening and tiled / atlas uvs are measured where they show. null = no uv or nothing visible. */
export function surfaceTexelDensity(m: THREE.Mesh, cam: THREE.Camera, ts: [number, number], frameW: number, frameH: number): { p10: number; px: number } | null {
  const g = m.geometry, pos = g.getAttribute("position") as THREE.BufferAttribute, uv = g.getAttribute("uv") as THREE.BufferAttribute;
  if (!pos || !uv) return null;
  const idx = g.getIndex();
  const tris = (idx ? idx.count : pos.count) / 3;
  const step = Math.max(1, Math.floor(tris / 1500));
  const W = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()], U = [new THREE.Vector2(), new THREE.Vector2(), new THREE.Vector2()];
  const f1 = new THREE.Vector3(), f2 = new THREE.Vector3(), du = new THREE.Vector3(), dv = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Vector3();
  const BARY: [number, number][] = [];
  for (let i = 0; i <= 4; i++) for (let j = 0; i + j <= 4; j++) BARY.push([(i + 0.5) / 5.5, (j + 0.5) / 5.5]);
  const toPx = (v: THREE.Vector3): [number, number] | null => {
    Q.copy(v).applyMatrix4(cam.matrixWorldInverse);
    if (Q.z > -1e-4) return null;
    Q.copy(v).project(cam);
    return [Q.x * frameW / 2, Q.y * frameH / 2];
  };
  const samples: [number, number][] = [];
  let px = 0;
  for (let t = 0; t < tris; t += step) {
    for (let k = 0; k < 3; k++) {
      const vi = idx ? idx.getX(t * 3 + k) : t * 3 + k;
      W[k].fromBufferAttribute(pos, vi).applyMatrix4(m.matrixWorld);
      U[k].fromBufferAttribute(uv, vi);
    }
    const e1x = U[1].x - U[0].x, e1y = U[1].y - U[0].y, e2x = U[2].x - U[0].x, e2y = U[2].y - U[0].y;
    const det = e1x * e2y - e1y * e2x;
    if (Math.abs(det) < 1e-12) continue;
    f1.subVectors(W[1], W[0]); f2.subVectors(W[2], W[0]);
    du.copy(f1).multiplyScalar(e2y).addScaledVector(f2, -e1y).divideScalar(det * ts[0]);   // world step of one texel in u
    dv.copy(f2).multiplyScalar(e1x).addScaledVector(f1, -e2x).divideScalar(det * ts[1]);   // ... in v
    const regionTexels = Math.abs(det) / 2 * ts[0] * ts[1] / BARY.length * step;
    for (const [a, b] of BARY) {
      P.copy(W[0]).addScaledVector(f1, a).addScaledVector(f2, b);
      const s0 = toPx(P);
      if (!s0 || Math.abs(s0[0]) > frameW / 2 || Math.abs(s0[1]) > frameH / 2) continue;
      const su = toPx(P.clone().add(du)), sv = toPx(P.clone().add(dv));
      if (!su || !sv) continue;
      const texelPx = Math.abs((su[0] - s0[0]) * (sv[1] - s0[1]) - (su[1] - s0[1]) * (sv[0] - s0[0]));   // px area of one texel
      if (!(texelPx > 0)) continue;
      const w = texelPx * regionTexels;
      samples.push([1 / Math.sqrt(texelPx), w]);
      px += w;
    }
  }
  if (!samples.length) return null;
  samples.sort((x, y) => x[0] - y[0]);
  let acc = 0;
  for (const [d, w] of samples) { acc += w; if (acc >= 0.1 * px) return { p10: d, px }; }
  return { p10: samples[samples.length - 1][0], px };
}

/** World bounding sphere of a mesh as three.js culls it: an instanced mesh by the sphere of ALL its instances (its
 * geometry's sphere sits at the local origin: phase 5a, every instanced ridge / chunk piece was dropped from the depth
 * rays once the giant map moved the route ~100 units off the origin). false = an empty instanced mesh. */
function meshSphere(m: THREE.Mesh, out: THREE.Sphere): boolean {
  const im = m as unknown as THREE.InstancedMesh;
  if (im.isInstancedMesh) {
    if (im.count === 0) return false;
    if (!im.boundingSphere) im.computeBoundingSphere();
    out.copy(im.boundingSphere!).applyMatrix4(m.matrixWorld);
    return true;
  }
  if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
  out.copy(m.geometry.boundingSphere!).applyMatrix4(m.matrixWorld);
  return true;
}

/** Everything the gates need about one frame. cam must be updated (matrixWorld + projection). */
/** the paper cloud a mesh belongs to: the nearest ancestor marked userData.cloud = its silhouette key */
export function cloudOf(o: THREE.Object3D | null): THREE.Object3D | null {
  for (let q = o; q; q = q.parent) if (q.userData?.cloud !== undefined) return q;
  return null;
}
export function markCloud<T extends THREE.Object3D>(o: T, key: string): T { o.userData.cloud = key; return o; }

/**
 * Specks (B16): pieces of `group` inside the frame whose on-screen size is under minPx pixels at frameH. A ship or a
 * wave card a few pixels long reads as a dark fleck of dirt on the print, not as a boat (still 2026-12-11 T-A frames).
 * Instanced meshes count per instance. Returns the count of such specks.
 */
export function countSpecks(group: THREE.Object3D, cam: THREE.PerspectiveCamera, minPx: number, frameH = 1920): number {
  if (!shown(group)) return 0;
  group.updateMatrixWorld(true);
  const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const pxPerUnitAt = (p: THREE.Vector3) => frameH / (2 * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * Math.max(1e-6, p.distanceTo(cam.position)));
  const mx = new THREE.Matrix4(), c = new THREE.Vector3(), sc = new THREE.Vector3(), q = new THREE.Quaternion();
  let n = 0;
  group.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !shown(m)) return;
    if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
    const r0 = m.geometry.boundingSphere!.radius;
    const im = m as unknown as THREE.InstancedMesh;
    const each = (world: THREE.Matrix4) => {
      world.decompose(c, q, sc);
      if (!frustum.containsPoint(c)) return;
      if (2 * r0 * Math.max(sc.x, sc.y, sc.z) * pxPerUnitAt(c) < minPx) n++;
    };
    if (im.isInstancedMesh) for (let i = 0; i < im.count; i++) { im.getMatrixAt(i, mx); each(mx.premultiply(im.matrixWorld)); }
    else each(m.matrixWorld.clone());
  });
  return n;
}

export function probeFrame(root: THREE.Object3D, cam: THREE.PerspectiveCamera, frame: number, b: SceneBands, frameW = 1080, frameH = 1920): FrameStats {
  root.updateMatrixWorld(true);
  cam.updateMatrixWorld();
  const frustum = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
  const byRole = new Map<PaperRole, THREE.Object3D[]>();
  root.traverse((o) => { const r = o.userData?.[ROLE_KEY] as PaperRole | undefined; if (r) byRole.set(r, [...(byRole.get(r) ?? []), o]); });
  const meshes: THREE.Mesh[] = [];
  const sph = new THREE.Sphere();
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !shown(m) || roleOf(m) === "ignore") return;
    if (!meshSphere(m, sph)) return;
    if (frustum.intersectsSphere(sph)) meshes.push(m);
  });
  // draw calls as three.js issues them: every shown mesh that survives frustum culling (or opts out of it), one per
  // material group (a multi-material extrude = 2+). Instanced meshes count once.
  let draws = 0;
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !shown(m)) return;
    const im = m as unknown as THREE.InstancedMesh;
    if (im.isInstancedMesh && im.count === 0) return;
    if (m.frustumCulled && (!meshSphere(m, sph) || !frustum.intersectsSphere(sph))) return;
    draws += Array.isArray(m.material) ? Math.max(1, m.geometry.groups.length) : 1;
  });
  // subject: hero; its distance sets the depth bins
  const heroes = byRole.get("hero") ?? [];
  const subjectBox = projectBox(heroes, cam);
  let subjectDist: number | null = null;
  if (heroes.length) {
    const c = new THREE.Box3().setFromObject(heroes[0]).getCenter(new THREE.Vector3());
    subjectDist = c.distanceTo(cam.position);
  }
  const rayEntries: RayEntry[] = [];
  for (const m of meshes) {
    const e = buildRayEntry(m, roleOf(m));
    if (e) rayEntries.push(e);
  }
  const hitBuf: THREE.Intersection[] = [];
  const isGround = (e: RayEntry) => e.role === "ground";
  // rays
  const [nx, ny] = b.rays;
  const ray = new THREE.Raycaster();
  // reach: how far the top row can see before the ground stops it (x subject distance; Infinity = horizon in frame)
  let reach = 0;
  for (let i = 0; i < nx && subjectDist; i += Math.max(1, Math.floor(nx / 6))) {
    ray.setFromCamera(new THREE.Vector2(((i + 0.5) / nx) * 2 - 1, 1 - 0.5 / ny * 2), cam);
    const g = intersectEntries(ray, rayEntries, hitBuf, isGround)[0];
    reach = Math.max(reach, g ? g.distance / subjectDist : Infinity);
  }
  if (!subjectDist) reach = Infinity;
  const edges = b.depth_bins.slice();
  const cap = reach * (b.far_reach_frac ?? 1);
  // the bins above the subject (1 .. depth_bins[2]) are compressed into what the lens can reach (1 .. cap): the set
  // stays between subject and far, far = the last stretch before the top ray meets the ground
  const topDown = cap < 1 + (b.far_min_gap ?? 0);
  if (!topDown && cap < edges[2]) { edges[1] = 1 + ((cap - 1) * (edges[1] - 1)) / (edges[2] - 1); edges[2] = cap; }
  const bins = new Array(edges.length + 1).fill(0);
  let fg = 0, far = 0, sky = 0, n = 0, inSub = 0, cov = 0;
  let cloudRays = 0;
  const clouds = new Set<THREE.Object3D>(), cloudShapes = new Set<string>();
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    n++;
    const ndc = new THREE.Vector2(((i + 0.5) / nx) * 2 - 1, 1 - ((j + 0.5) / ny) * 2);
    ray.setFromCamera(ndc, cam);
    const hit = intersectEntries(ray, rayEntries, hitBuf).find((h) => roleOf(h.object) !== "wipe");
    // a foreground piece must FRAME the subject, not cover it (finding B11): rays inside the subject's screen box
    // whose first hit is a non-cast object clearly nearer than the subject
    const inBox = !!subjectBox && !!subjectDist && ndc.x >= subjectBox[0] && ndc.x <= subjectBox[2] && ndc.y >= subjectBox[1] && ndc.y <= subjectBox[3];
    if (inBox) { inSub++; if (hit && !["hero", "lead", "cast", "fx", "sky", "ground"].includes(roleOf(hit.object) ?? "") && hit.distance < subjectDist! * (b.subject_cover_near ?? 0.9)) cov++; }
    if (!hit) { sky++; continue; }
    const cl = cloudOf(hit.object);
    if (cl) { cloudRays++; clouds.add(cl); cloudShapes.add(String(cl.userData.cloud)); }
    const role = roleOf(hit.object);
    if (role === "sky") { sky++; continue; }
    if (role === "ground" || !subjectDist) continue;   // the floor is not a layer
    const rel = hit.distance / subjectDist;
    const k = edges.findIndex((e) => rel < e);
    bins[k < 0 ? edges.length : k]++;
    if (rel < edges[0]) fg++;
    if (!topDown && rel >= edges[Math.min(2, edges.length - 1)]) far++;
  }
  const binShares = bins.map((c) => c / n);
  const layers = binShares.filter((s) => s >= b.layer_min_share).length;
  // lead: size, head, facing, printed face
  const leads = byRole.get("lead") ?? [];
  const leadBox = projectBox(leads, cam);
  let headH: number | null = null, headY: number | null = null, facing: number | null = null, facePrinted: boolean | null = null, headSegments: number | null = null;
  const limbs: Record<string, number[]> = {};
  const head = leads[0]?.getObjectByName("puppet:head") ?? leads[0]?.getObjectByName("head") ?? null;
  if (head && shown(head)) {
    const hb = projectBox([head], cam);
    headH = hFrac(hb);
    headY = hb ? 1 - ((hb[1] + hb[3]) / 2 + 1) / 2 : null;
    const hp = head.getWorldPosition(new THREE.Vector3());
    const fwd = new THREE.Vector3(0, 0, 1).transformDirection(head.matrixWorld);
    facing = fwd.dot(cam.position.clone().sub(hp).normalize());
    facePrinted = false;
    head.traverse((o) => { if (/face/i.test(o.name) && (o as THREE.Mesh).isMesh && textureWidth((o as THREE.Mesh).material as THREE.Material) > 0) facePrinted = true; });
    head.traverse((o) => {
      const g = (o as THREE.Mesh).geometry as THREE.BufferGeometry & { parameters?: { options?: { curveSegments?: number } } };
      if (/headdisc|head$/i.test(o.name) && g) headSegments = g.parameters?.options?.curveSegments ?? 12;
    });
  }
  leads[0]?.traverse((o) => { if (o !== leads[0] && o.type === "Group") limbs[o.uuid] = [o.rotation.x, o.rotation.y, o.rotation.z]; });
  // slivers: thin cards of cast / fx seen edge-on
  const slivers: FrameStats["slivers"] = [];
  for (const m of meshes) {
    const role = roleOf(m);
    if (role !== "cast" && role !== "fx" && role !== "hero") continue;
    if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();
    const s = m.geometry.boundingBox!.getSize(new THREE.Vector3()).multiply(m.getWorldScale(new THREE.Vector3()));
    const dims = [s.x, s.y, s.z].sort((a, c) => a - c);
    if (dims[0] / Math.max(1e-6, dims[2]) > 0.08) continue;          // not a card
    const pb = projectBox([m], cam);
    if (!pb) continue;
    const pw = (pb[2] - pb[0]) / 2 * frameW, ph = (pb[3] - pb[1]) / 2 * frameH;
    if (Math.max(pw, ph) / frameH < b.sliver_min_h) continue;          // too small to read either way
    // judge what is ON SCREEN: the part its own rig does not hide (a keel under the wings shows only its tail end)
    const vis = visibleExtent(m, meshes, cam, frameW, frameH);
    if (vis.share < b.sliver_min_visible) continue;
    const long = Math.max(vis.w, vis.h), short = Math.max(1, Math.min(vis.w, vis.h));
    if (long / frameH < b.sliver_min_h || long / short < b.sliver_aspect || short / frameH > b.sliver_max_short) continue;
    slivers.push({ name: (() => { for (let q: THREE.Object3D | null = m; q; q = q.parent) if (q.name) return `${role}:${q.name}`; return `${role}:?`; })(), h: +(long / frameH).toFixed(3), aspect: +(long / short).toFixed(1) });
  }
  // lights: practicals in frame, a rim light behind the subject, shadow texel size at the subject
  let practicals = 0, rim = false, shadowTexelPx: number | null = null;
  const subj = heroes[0] ? new THREE.Box3().setFromObject(heroes[0]).getCenter(new THREE.Vector3()) : null;
  root.traverse((o) => {
    const l = o as THREE.Light;
    if (!l.isLight || !shown(l) || l.intensity <= 0) return;
    const p = l.getWorldPosition(new THREE.Vector3());
    if (((l as THREE.PointLight).isPointLight || (l as THREE.SpotLight).isSpotLight) && frustum.containsPoint(p)) practicals++;
    if (subj && ((l as THREE.DirectionalLight).isDirectionalLight || (l as THREE.SpotLight).isSpotLight)) {
      const toL = p.clone().sub(subj).normalize(), toC = cam.position.clone().sub(subj).normalize();
      if (toL.dot(toC) < -0.2) rim = true;
    }
    const d = l as THREE.DirectionalLight;
    if (d.isDirectionalLight && d.castShadow && subjectDist) {
      const sc = d.shadow.camera;
      const texelWorld = (sc.right - sc.left) / d.shadow.mapSize.x;
      const pxWorld = (2 * subjectDist * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2))) / frameH;
      shadowTexelPx = +(texelWorld / pxWorld).toFixed(2);
    }
  });
  for (const o of byRole.get("practical") ?? []) if (shown(o) && frustum.containsPoint(o.getWorldPosition(new THREE.Vector3()))) practicals++;
  // texel density of the hero, the lead and the ground: texture texels per screen pixel ON THE VISIBLE SURFACE. Measured
  // per triangle (uv area x texture size vs projected pixel area), so a tiled / atlas UV, a mesh that runs past the
  // frame edge and a part behind the camera count as the eye sees them; the old box-width ratio read a giant map plane
  // as 0 texel/px. The worst 10 % of the visible pixels (area-weighted) is the object's density: the near, magnified
  // part is where blur shows.
  const texel: FrameStats["texel"] = [];
  for (const role of ["hero", "lead", "ground"] as PaperRole[]) {
    let worst = Infinity;
    for (const m of meshes) {
      if (roleOf(m) !== role || (m as unknown as THREE.InstancedMesh).isInstancedMesh) continue;
      const mats = Array.isArray(m.material) ? m.material : [m.material];
      const ts = mats.map(textureSize).reduce((a, b) => (a[0] * a[1] >= b[0] * b[1] ? a : b), [0, 0] as [number, number]);
      if (!ts[0] || !ts[1]) continue;
      const d = surfaceTexelDensity(m, cam, ts, frameW, frameH);
      if (!d || d.px < (0.15 * frameW) ** 2) continue;  // small on screen: magnification does not show
      worst = Math.min(worst, d.p10);
    }
    if (Number.isFinite(worst)) texel.push({ role, perPx: +worst.toFixed(2) });
  }
  // world snapshot: objects in frame that are not the subject / riders / camera followers
  const snap: Record<string, number[]> = {};
  for (const r of ["dressing", "fx", "practical"] as PaperRole[]) for (const top of byRole.get(r) ?? []) top.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || !meshes.includes(m)) return;
    m.matrixWorld.decompose(V, new THREE.Quaternion(), new THREE.Vector3());
    const q = new THREE.Quaternion().setFromRotationMatrix(m.matrixWorld);
    snap[m.uuid] = [V.x, V.y, V.z, q.x, q.y, q.z, q.w];
  });
  return {
    frame, subjectDist, subjectH: hFrac(subjectBox), subjectBox, leadH: hFrac(leadBox), headH, headY, facing, facePrinted, headSegments,
    layers, binShares: binShares.map((s) => +s.toFixed(3)), fgShare: +(fg / n).toFixed(3), subjectCover: inSub ? +(cov / inSub).toFixed(3) : null, cloudShare: +(cloudRays / n).toFixed(3), cloudCount: clouds.size, cloudShapes: cloudShapes.size, farShare: +(far / n).toFixed(3), skyShare: +(sky / n).toFixed(3), farEdge: +Math.min(99, edges[2]).toFixed(2), topDown,
    practicals, rim, slivers, texel, shadowTexelPx, draws, snap, limbs,
  };
}

export type ProbeIssue = { code: string; frame?: number; msg: string; finding: string[] };
const span = (fs: number[]) => `${fs.length} frame(s) (${fs.slice(0, 6).join(", ")}${fs.length > 6 ? ", ..." : ""})`;

/** Frame-level rules over the sampled frames of ONE shot. opts.subjectShot: the hero is the subject of this shot;
 * opts.leadShot: the lead character should read (story / landing shots); opts.night: the mood is night. */
export function checkShotFrames(stats: FrameStats[], b: SceneBands, opts: { shot: string; subjectShot: boolean; leadShot: boolean; night: boolean }): ProbeIssue[] {
  const out: ProbeIssue[] = [];
  const bad = (pred: (s: FrameStats) => boolean) => stats.filter(pred).map((s) => s.frame);
  const tag = `shot ${opts.shot}`;
  const need = (s: FrameStats) => (s.topDown ? (b.top_down_layers ?? b.depth_layers_min - 1) : b.depth_layers_min);   // a top-down lens has no depth range
  // per SHOT (REF_ANALYSIS 8: every shot has 4 layers): a shot fails when more than depth_layers_frame_share of its
  // sampled frames lack them (a passing transition frame is not the shot)
  let f = bad((s) => s.layers < need(s));
  if (f.length > stats.length * (b.depth_layers_frame_share ?? 0)) out.push({ code: "PAPER_DEPTH_LAYERS", frame: f[0], finding: ["B3"], msg: `${tag}: ${Math.min(...stats.map((s) => s.layers))} depth layer(s) < ${b.depth_layers_min} (top-down: ${b.top_down_layers}) on ${span(f)} — FIX: dress foreground / subject / set / far silhouettes (paperDressing layers)` });
  f = bad((s) => s.subjectCover !== null && s.subjectCover > (b.subject_cover_max ?? 1));
  if (f.length > stats.length * (b.subject_cover_frame_share ?? 0)) { const worst = Math.max(...stats.map((s) => s.subjectCover ?? 0)); out.push({ code: "PAPER_FG_COVERS_SUBJECT", frame: f[0], finding: ["B11"], msg: `${tag}: something nearer than the subject covers up to ${Math.round(worst * 100)} % of it (> ${Math.round((b.subject_cover_max ?? 1) * 100)} %) on ${span(f)} — FIX: the foreground frames the subject from the frame edge (paper_dressing fg side / inner), it never sits over it` }); }
  if (b.cloud_share_max !== undefined || b.cloud_count_max !== undefined) {
    const lim = stats.length * (b.cloud_frame_share ?? 0);
    f = bad((s) => s.cloudShare > (b.cloud_share_max ?? 1) || s.cloudCount > (b.cloud_count_max ?? Infinity));
    if (f.length > lim) { const w = stats.reduce((a, s) => (s.cloudShare > a.cloudShare ? s : a)); out.push({ code: "PAPER_CLOUD_CLUTTER", frame: f[0], finding: ["B13"], msg: `${tag}: paper clouds fill ${Math.round(w.cloudShare * 100)} % of the frame with ${Math.max(...stats.map((s) => s.cloudCount))} clouds (max ${Math.round((b.cloud_share_max ?? 1) * 100)} %, ${b.cloud_count_max}) on ${span(f)} — FIX: fewer, larger clouds at the frame edges (paper_dressing fg.ta_every_s / mid_clouds.every_s)` }); }
    f = bad((s) => s.cloudCount >= 3 && s.cloudShapes < Math.min(s.cloudCount, b.cloud_shapes_min ?? 3));
    if (f.length > lim) out.push({ code: "PAPER_CLOUD_CLONES", frame: f[0], finding: ["B14"], msg: `${tag}: ${Math.max(...stats.map((s) => s.cloudCount))} clouds share ${Math.min(...stats.filter((s) => s.cloudCount >= 3).map((s) => s.cloudShapes))} silhouette(s) (< ${b.cloud_shapes_min ?? 3}) on ${span(f)}: one sticker pasted again and again — FIX: a jittered cloud recipe (puffs.jitter) with a seed per cloud` });
  }
  f = bad((s) => s.fgShare < b.foreground_min_share);
  if (f.length > stats.length / 2) out.push({ code: "PAPER_NO_FOREGROUND", frame: f[0], finding: ["B4"], msg: `${tag}: no foreground object (< ${b.foreground_min_share * 100} % of the frame nearer than ${b.depth_bins[0]}x the subject) on ${span(f)} — FIX: an occluder passes the frame edge (rock, post, leaves, smoke card)` });
  f = bad((s) => !s.topDown && s.farShare < b.far_min_share);
  if (f.length > stats.filter((s) => !s.topDown).length / 2) out.push({ code: "PAPER_FAR_EMPTY", frame: f[0], finding: ["B9"], msg: `${tag}: the far field is empty (< ${b.far_min_share * 100} % far objects) on ${span(f)} — FIX: layered silhouettes (town, cliffs, mountains) behind the set` });
  if (opts.subjectShot) {
    f = bad((s) => s.subjectH !== null && (s.subjectH < b.subject_band[0] || s.subjectH > b.subject_band[1]));
    if (f.length) out.push({ code: "PAPER_SUBJECT_SIZE", frame: f[0], finding: ["F1"], msg: `${tag}: subject ${stats.find((s) => s.frame === f[0])!.subjectH!.toFixed(2)} of the frame height, band ${b.subject_band.join("-")} (reference 20-60 %) on ${span(f)} — FIX: camera distance / framing per shot size (paperShot)` });
  }
  if (opts.leadShot) {
    f = bad((s) => s.leadH !== null && s.leadH < b.lead_min_h);
    if (f.length) out.push({ code: "PAPER_CAST_TOO_SMALL", frame: f[0], finding: ["D6"], msg: `${tag}: the lead is ${(stats.find((s) => s.frame === f[0])!.leadH! * 100).toFixed(1)} % of the frame height (< ${b.lead_min_h * 100} %) on ${span(f)} — FIX: a medium / close shot of the lead, or scale the riders` });
    f = bad((s) => s.facing !== null && s.facing < b.face_toward_min_dot);
    if (f.length) out.push({ code: "PAPER_FACE_AWAY", frame: f[0], finding: ["D2"], msg: `${tag}: the lead faces away (face.camera ${stats.find((s) => s.frame === f[0])!.facing!.toFixed(2)} < ${b.face_toward_min_dot}) on ${span(f)} — FIX: front or 3/4 view in character shots (turn the lead or orbit the camera)` });
    f = bad((s) => s.headH !== null && s.headH < b.face_min_h);
    if (f.length) out.push({ code: "PAPER_FACE_UNREADABLE", frame: f[0], finding: ["D6"], msg: `${tag}: the head is ${(stats.find((s) => s.frame === f[0])!.headH! * 100).toFixed(1)} % of the frame (< ${b.face_min_h * 100} %): no expression can read on ${span(f)} — FIX: closer shot for the acting beat` });
    if (b.face_requires_print && stats.some((s) => s.facePrinted === false)) out.push({ code: "PAPER_FACE_BLANK", finding: ["D1", "C8"], msg: `${tag}: the lead's head carries no printed face (no textured *face* card) — FIX: printed face sheet with eyes, brows, mouth shapes (paperCharacter)` });
    if (stats.some((s) => s.headSegments !== null && s.headSegments < b.head_min_segments)) out.push({ code: "PAPER_HERO_FACETED", finding: ["C8"], msg: `${tag}: the head outline has ${stats.find((s) => s.headSegments !== null)!.headSegments} segments (< ${b.head_min_segments}): facets show in a close-up — FIX: curveSegments >= ${b.head_min_segments} for character cards` });
    f = bad((s) => s.headY !== null && s.headY >= b.subtitle_zone[0] && s.headY <= b.subtitle_zone[1]);
    if (f.length) out.push({ code: "PAPER_SUBTITLE_ZONE_BUSY", frame: f[0], finding: ["F6"], msg: `${tag}: the lead's face sits in the subtitle band (y ${b.subtitle_zone.join("-")}) on ${span(f)} — FIX: frame the face in the upper two thirds` });
  }
  const sl = stats.filter((s) => s.slivers.length);
  if (sl.length) { const s0 = sl[0].slivers[0]; out.push({ code: "PAPER_STRAY_CARD", frame: sl[0].frame, finding: ["C10", "C9"], msg: `${tag}: thin card(s) seen edge-on read as stray paper (${s0.name}: ${(s0.h * 100).toFixed(1)} % tall, ${s0.aspect}:1) on ${span(sl.map((s) => s.frame))} — FIX: give the part volume / a readable silhouette (folded body, layered wings) or keep it off edge-on angles` }); }
  if (opts.night && b.night_needs_practical) {
    f = bad((s) => s.practicals === 0);
    if (f.length > stats.length / 2) out.push({ code: "PAPER_NO_PRACTICAL", frame: f[0], finding: ["E3"], msg: `${tag}: night mood with no practical light in frame on ${span(f)} — FIX: torches, lanterns, windows that light their surroundings (paperLightRig practicals)` });
  }
  if (b.rim_required && stats.every((s) => !s.rim)) out.push({ code: "PAPER_NO_RIM", finding: ["E4"], msg: `${tag}: no rim / back light separates the subject from the set — FIX: a back light per mood (paperLightRig)` });
  const tx = stats.flatMap((s) => s.texel.filter((t) => t.perPx < b.texel_per_px_min).map((t) => ({ ...t, frame: s.frame })));
  if (tx.length) out.push({ code: "PAPER_TEXEL_LOW", frame: tx[0].frame, finding: ["C11", "J2"], msg: `${tag}: ${tx[0].role} texture gives ${tx[0].perPx} texel per screen pixel (< ${b.texel_per_px_min}): blurred print at 1080x1920 — FIX: atlas / print textures >= 2048 px, tiled motif repeat` });
  const st = stats.filter((s) => s.shadowTexelPx !== null && s.shadowTexelPx > b.shadow_texel_px_max);
  const dr = b.draws_max ? stats.filter((s) => s.draws > b.draws_max!) : [];
  if (dr.length) out.push({ code: "PAPER_RENDER_BUDGET", frame: dr[0].frame, finding: ["J5"], msg: `${tag}: ${Math.max(...dr.map((s) => s.draws))} draw calls in one frame (> ${b.draws_max}) on ${span(dr.map((s) => s.frame))}: slow cloud render — FIX: instance repeated recipes (paperScatter), merge static cards per piece` });
  if (st.length) out.push({ code: "PAPER_SHADOW_SOFT", frame: st[0].frame, finding: ["E5", "J3"], msg: `${tag}: one shadow texel = ${st[0].shadowTexelPx} screen px at the subject (> ${b.shadow_texel_px_max}): mushy, broken contact shadows — FIX: tighter shadow camera around the subject / cascades / larger map` });
  // shot-level: world life and acting
  const movers = new Set<string>();
  for (let i = 1; i < stats.length; i++) for (const [id, a] of Object.entries(stats[i].snap)) {
    const p = stats[i - 1].snap[id];
    if (p && a.some((x, k) => Math.abs(x - p[k]) > 1e-4)) movers.add(id);
  }
  if (stats.length > 1 && movers.size < b.movers_min) out.push({ code: "PAPER_DEAD_WORLD", frame: stats[0].frame, finding: ["E6", "H1"], msg: `${tag}: ${movers.size} world object(s) move during the shot (< ${b.movers_min}) — FIX: water layers bob, cloth flutters, flocks, particles, smoke (paperFx)` });
  if (opts.leadShot && stats.length > 1) {
    const ids = Object.keys(stats[0].limbs);
    const moving = ids.filter((id) => { const v = stats.map((s) => s.limbs[id]).filter(Boolean); return [0, 1, 2].some((k) => Math.max(...v.map((e) => e[k])) - Math.min(...v.map((e) => e[k])) >= b.cast_limb_rad); });
    if (ids.length && moving.length < b.cast_limbs_min) out.push({ code: "PAPER_CAST_STATIC", frame: stats[0].frame, finding: ["D3"], msg: `${tag}: ${moving.length} joint(s) of the lead move >= ${b.cast_limb_rad} rad (< ${b.cast_limbs_min}): the lead just sits — FIX: an action per beat (row, point, wave, lean) from the cast pose library` });
  }
  return out;
}

/** Across all shots: shot sizes must vary (wide / medium / close) like the reference. */
export function checkShotSizes(shots: { shot: string; subjectH: number | null }[], b: SceneBands): ProbeIssue[] {
  const cls = new Set(shots.filter((s) => s.subjectH !== null).map((s) => (s.subjectH! < b.shot_size_edges[0] ? "wide" : s.subjectH! < b.shot_size_edges[1] ? "medium" : "close")));
  return cls.size < b.shot_size_classes_min ? [{ code: "PAPER_SHOT_SIZE_FLAT", finding: ["F2"], msg: `${cls.size} shot-size class(es) (${[...cls].join(", ") || "none"}) < ${b.shot_size_classes_min}: every shot is the same size — FIX: mix wide / medium / close per beat (paperShot grammar)` }] : [];
}
