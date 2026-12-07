// Scene-graph snapshot of the paper-world builders (no WebGL): every object's transform, visibility, material
// colours / textures, geometry and lights, plus (through the recording canvas stub in scripts/qa_paper_snapshot.mjs)
// every texture draw call. Two snapshots that hash the same = the renderer gets the same input = the same frame.
// Used to prove a refactor (e.g. MASTER_PLAN phase 2: literals -> Style Pack data) changes nothing.
import * as THREE from "three";
import { createTravelWorld } from "../../core/paperTravel";
import { resolvePaperLook } from "../../core/paperWorld";
import { travelFixturePlan } from "./TravelLab";
import { createPaperLabWorld, PAPER_LAB_PROBES, PAPER_LAB_SCENES } from "./PaperLab";

const r = (x: number) => (Math.abs(x) < 5e-5 ? 0 : Math.round(x * 1e4) / 1e4);
type Canvasish = { __log?: () => string };

function hashStr(s: string): string {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 16777619); h2 = Math.imul(h2 + c, 2246822519) ^ (h2 >>> 13); }
  return ((h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0"));
}
function texSig(t: unknown): string {
  const tx = t as THREE.Texture;
  if (!tx || !tx.isTexture) return "";
  const img = tx.image as (Canvasish & { width?: number; height?: number; data?: ArrayLike<number> }) | undefined;
  const log = img?.__log ? hashStr(img.__log()) : img?.data ? hashStr(Array.from(img.data as ArrayLike<number>).join(",")) : "-";
  return `tex(${img?.width ?? 0}x${img?.height ?? 0},${log},rep ${r(tx.repeat.x)},${r(tx.repeat.y)})`;
}
function matSig(m: THREE.Material): string {
  const a = m as THREE.MeshStandardMaterial & { uniforms?: Record<string, { value: unknown }> };
  const parts = [m.type, a.color ? a.color.getHexString() : "", a.emissive ? a.emissive.getHexString() : "", r(a.opacity ?? 1), a.transparent ? "t" : "", texSig(a.map)];
  for (const [k, u] of Object.entries(a.uniforms ?? {})) {
    const v = u?.value as unknown;
    if (v instanceof THREE.Color) parts.push(`${k}:${v.getHexString()}`);
    else if (typeof v === "number") parts.push(`${k}:${r(v)}`);
    else if (v && (v as THREE.Texture).isTexture) parts.push(`${k}:${texSig(v)}`);
    else if (Array.isArray(v)) parts.push(`${k}:${v.map((x) => (x instanceof THREE.Color ? x.getHexString() : x instanceof THREE.Vector3 ? `${r(x.x)},${r(x.y)},${r(x.z)}` : typeof x === "number" ? r(x) : "?")).join("|")}`);
  }
  return parts.join(" ");
}
function geoSig(g: THREE.BufferGeometry): string {
  const p = g.getAttribute("position");
  if (!p) return "nogeo";
  let s = 0, q = 0;
  for (let i = 0; i < p.count; i++) { s += p.getX(i) * 1.3 + p.getY(i) * 1.7 + p.getZ(i) * 2.9; q += (p.getX(i) - p.getZ(i)) * ((i % 7) + 1); }
  return `${p.count}v ${r(s)} ${r(q)}`;
}
export function snapshotLines(root: THREE.Object3D): string[] {
  const out: string[] = [];
  root.updateMatrixWorld(true);
  const walk = (o: THREE.Object3D, path: string) => {
    const name = `${path}/${o.name || o.type}`;
    const e = o.rotation;
    let line = `${name} ${o.visible ? "v" : "h"} p${r(o.position.x)},${r(o.position.y)},${r(o.position.z)} r${r(e.x)},${r(e.y)},${r(e.z)} s${r(o.scale.x)},${r(o.scale.y)},${r(o.scale.z)}`;
    const m = o as THREE.Mesh;
    if (m.isMesh) line += ` | ${geoSig(m.geometry)} | ${(Array.isArray(m.material) ? m.material : [m.material]).map(matSig).join(" ; ")}`;
    const l = o as THREE.Light;
    if (l.isLight) line += ` | light ${l.color.getHexString()} ${r(l.intensity)}${(l as THREE.HemisphereLight).groundColor ? " " + (l as THREE.HemisphereLight).groundColor.getHexString() : ""}`;
    out.push(line);
    o.children.forEach((c, i) => walk(c, `${name}#${i}`));
  };
  walk(root, "");
  return out;
}

/** name -> lines for every builder state the phase-2 refactor touches. */
export function snapshotAll(): Record<string, string[]> {
  const look = resolvePaperLook();
  const res: Record<string, string[]> = {};
  const plan = travelFixturePlan();
  const world = createTravelWorld(look, plan);
  const cam = new THREE.PerspectiveCamera(30, 1080 / 1920, 0.1, 2000);
  for (const f of [0, 36, 114, 162, 216, 270, 288, 419]) { world.update(f, cam); res[`travel f${f}`] = snapshotLines(world.root); }
  world.dispose();
  for (const fx of Object.keys(PAPER_LAB_SCENES)) {
    const w = createPaperLabWorld(look, fx);
    const c = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 120);
    for (const p of PAPER_LAB_PROBES) { w.update(p.frame, c); res[`lab ${fx} ${p.probe}`] = snapshotLines(w.root); }
  }
  return res;
}
export { hashStr };
