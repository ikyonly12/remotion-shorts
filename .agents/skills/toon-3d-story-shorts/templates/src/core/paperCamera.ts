// Paper-world camera beats for drama: hit-stop and stepped shake.
//   hitStopFrame  an impact FREEZES the world (and camera) for `hold` frames — the punch lands — then time resumes
//                 (the frozen frames are deleted time: the story clock stays behind by `hold` only while it holds)
//   paperShake    camera offset after an impact + the mood's ambient tremor, STEPPED at the stop-motion rate so it
//                 reads as a hand nudging the table, not a phone shake; decays in 0.45 s
// Gate: [PAPER_MOTION_JITTER] (framing probe) still bounds per-step jumps; impacts are excluded only inside their
// own decay window.
import * as THREE from "three";
import { stepped } from "./paperMotion";

export type CamImpact = { frame: number; hold?: number; strength?: number };

/** Stretch a hold so the freeze ends ON a stop-motion step (else the world resumes between steps -> [PAPER_MOTION_CADENCE]). */
export function alignHold(frame: number, hold: number, framesPerStep: number): number {
  const r = (frame + hold) % framesPerStep;
  return r ? hold + framesPerStep - r : hold;
}

/** The frame the world should be evaluated at (frozen during a hold). */
export function hitStopFrame(frame: number, impacts: CamImpact[]): number {
  for (const im of impacts) {
    const h = im.hold ?? 3;
    if (frame >= im.frame && frame < im.frame + h) return im.frame;
  }
  return frame;
}

const n1 = (x: number) => { const s = Math.sin(x * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };

/** World-space offset for the camera at frame (30 fps timeline), stepped at stepFps. ambient = mood.camera.shake. */
export function paperShake(frame: number, fps: number, stepFps: number, impacts: CamImpact[], ambient: number, cam: THREE.Camera): THREE.Vector3 {
  const ts = stepped(frame / fps, stepFps);
  const k = Math.round(ts * stepFps);
  let a = ambient * 0.012;
  for (const im of impacts) {
    const dt = ts - (im.frame + (im.hold ?? 3)) / fps;
    if (dt >= 0 && dt < 0.45) a += (im.strength ?? 1) * 0.05 * (1 - dt / 0.45);
  }
  if (a <= 0) return new THREE.Vector3();
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);
  const up = new THREE.Vector3(0, 1, 0).applyQuaternion(cam.quaternion);
  return right.multiplyScalar(n1(k + 0.3) * a).add(up.multiplyScalar(n1(k + 7.7) * a));
}
