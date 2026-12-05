// Node-side (no WebGL) framing/occlusion probe of the paper-world fixture. Bundled and run by
// scripts/qa_paperlab_framing.mjs. Builds the REAL world (same code the renderer uses), steps it to every probe
// frame and checks the hero puppet with geometry only: head inside the frame, not hidden behind set pieces,
// facing the camera unless the shot says facing "away". Prints one JSON line.
import * as THREE from "three";
import { createPaperLabWorld, PAPER_LAB_PROBES } from "./PaperLab";
import { resolvePaperLook } from "../../core/paperWorld";
import sceneJson from "./scene.json";

type Finding = { code: string; where: string; what: string; fix: string };
const scene = sceneJson as unknown as { segment_frames: number; shots: { id: number; probe: string; cast: { facing?: string }[] }[] };

export function runFraming(): { findings: Finding[]; rows: unknown[] } {
  const look = resolvePaperLook();
  const world = createPaperLabWorld(look);
  const cam = new THREE.PerspectiveCamera(look.camera.fov, 1080 / 1920, 0.05, 120);
  const findings: Finding[] = [];
  const rows: unknown[] = [];
  const ray = new THREE.Raycaster();
  const visibleChain = (o: THREE.Object3D | null): boolean => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  for (const p of PAPER_LAB_PROBES) {
    world.update(p.frame, cam);
    world.root.updateMatrixWorld(true);
    cam.updateMatrixWorld(true);
    const shot = scene.shots[Math.min(scene.shots.length - 1, Math.floor(p.frame / scene.segment_frames))];
    const puppet = world.root.getObjectByName("puppet")!;
    const head = world.root.getObjectByName("puppet:head")!;
    const headC = new THREE.Vector3(0, 0.2, 0).applyMatrix4(head.matrixWorld);
    const feet = new THREE.Vector3().setFromMatrixPosition(puppet.matrixWorld);
    const ndcH = headC.clone().project(cam), ndcF = feet.clone().project(cam);
    const where = `${p.probe} f${p.frame}`;
    if (!Number.isFinite(cam.position.x + cam.position.y + cam.position.z)) findings.push({ code: "PAPER_CAMERA_NAN", where, what: "camera position not finite", fix: "fix scene.json camera" });
    const inFrame = Math.abs(ndcH.x) < 0.88 && Math.abs(ndcH.y) < 0.9 && ndcH.z < 1;
    // wide shots may keep the hero small, but the head must still be in frame
    if (!inFrame) findings.push({ code: "PAPER_HERO_OFFFRAME", where, what: `head NDC (${ndcH.x.toFixed(2)}, ${ndcH.y.toFixed(2)}, z ${ndcH.z.toFixed(2)})`, fix: "re-aim camera.look at the hero or move the cast row" });
    // occlusion: first visible hit along camera -> head centre must belong to the puppet
    ray.set(cam.position, headC.clone().sub(cam.position).normalize());
    ray.far = headC.distanceTo(cam.position) + 0.3;
    const hits = ray.intersectObject(world.root, true).filter((h) => visibleChain(h.object) && (h.object as THREE.Mesh).isMesh);
    let blocker = "";
    if (hits.length) {
      let isPuppet = false;
      for (let o: THREE.Object3D | null = hits[0].object; o; o = o.parent) if (o === puppet) isPuppet = true;
      if (!isPuppet) blocker = `${hits[0].object.type}@${hits[0].point.toArray().map((x) => x.toFixed(2)).join(",")}`;
    }
    if (blocker) findings.push({ code: "PAPER_HERO_OCCLUDED", where, what: `head hidden by ${blocker}`, fix: "move the camera or the set piece; the hero face must be clear" });
    // facing: puppet forward (+z local) vs direction to camera
    const fwd = new THREE.Vector3(0, 0, 1).transformDirection(puppet.matrixWorld);
    const toCam = cam.position.clone().sub(feet).setY(0).normalize();
    const dot = fwd.setY(0).normalize().dot(toCam);
    const away = shot.cast[0]?.facing === "away";
    if (!away && dot < 0.25) findings.push({ code: "PAPER_FACING", where, what: `hero turned away from camera (dot ${dot.toFixed(2)}) but shot is not facing "away"`, fix: "set yaw toward the camera or declare facing: away" });
    if (away && dot > -0.25) findings.push({ code: "PAPER_FACING", where, what: `shot says facing away but hero faces camera (dot ${dot.toFixed(2)})`, fix: "fix yaw" });
    rows.push({ probe: p.probe, frame: p.frame, head_ndc: [+ndcH.x.toFixed(2), +ndcH.y.toFixed(2)], feet_ndc: [+ndcF.x.toFixed(2), +ndcF.y.toFixed(2)], head_screen_h: +(Math.abs(new THREE.Vector3(0, 0.4, 0).applyMatrix4(head.matrixWorld).project(cam).y - new THREE.Vector3(0, 0, 0).applyMatrix4(head.matrixWorld).project(cam).y) / 2).toFixed(3), facing_dot: +dot.toFixed(2), blocker });
  }
  world.dispose();
  return { findings, rows };
}
