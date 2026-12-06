// scratch-floorplan — POSITIVE CONTROL camera table (6 shots, 180f).
// NOT an episode: no voice, no words.json, no Root registration.
// The table is built to exercise the floor-plan gate end to end:
//   - S1 opens from the NORTH end looking SOUTH (cross-axis) onto the hero
//     lapak — subject/startPos/endPos all differ from every shipped S1.
//   - S3 shoots EAST-WEST across the street at the hero lot.
//   - S4 stands IN the dead-end turnaround (camera pos z=20, inside the
//     gate's turnaround zone |x|<=5.5, z 15..30.5) looking north up the street.
//   - Staging centroid lands north (look z mean -8.25 < -L/6 = -8), matching
//     the plan's declared staging zone "north".
import {
  Cam,
  FPS,
  ShotSpec,
  clamp01,
  driftCam,
  fullCam,
  parallaxRevealShot,
  shotAt,
} from "../../core/camera";

export const TOTAL = 180; // 6 shots x 30f @ 30fps (harness timing, no voice)
export const TOTAL_FRAMES = TOTAL;

/** Hero stall front (world.ts HERO_LOOK): 0.4 m east of the lapak counter face. */
export const HERO_LOOK: [number, number, number] = [-3.6, 1.35, -9.5];

export const SHOTS: ShotSpec[] = [
  { id: 1, a: 0, b: 30, light: "golden", scene: "gang_buntu_rel", subject: "lapak_terpal_biru", sunAz: 18, sunEl: 15 },
  { id: 2, a: 30, b: 60, light: "golden", scene: "gang_buntu_rel", subject: "lapak_terpal_biru", sunAz: 18, sunEl: 15, transition: "dissolve", dissolveFrames: 8 },
  { id: 3, a: 60, b: 90, light: "golden", scene: "gang_buntu_rel", subject: "lapak_terpal_biru", sunAz: 18, sunEl: 15, transition: "dissolve", dissolveFrames: 8 },
  { id: 4, a: 90, b: 120, light: "golden", scene: "gang_buntu_rel", subject: "ujung_gang_buntu", sunAz: 18, sunEl: 15, transition: "dissolve", dissolveFrames: 12 },
  { id: 5, a: 120, b: 150, light: "golden", scene: "gang_buntu_rel", subject: "lapak_terpal_biru", sunAz: 18, sunEl: 15, transition: "dissolve", dissolveFrames: 8 },
  { id: 6, a: 150, b: TOTAL, light: "golden", scene: "gang_buntu_rel", subject: "lapak_terpal_biru", sunAz: 18, sunEl: 15, transition: "dissolve", dissolveFrames: 8 },
];

export function cameraFor(shotId: number, f: number): Cam {
  const s = SHOTS.find((x) => x.id === shotId) ?? SHOTS[0];
  const u = clamp01((f - s.a) / Math.max(1, s.b - s.a));
  const t = f / FPS;

  switch (shotId) {
    case 1:
      // CROSS-AXIS establishing: camera at the north end looking SOUTH
      // down the whole street onto the hero lapak (look z -9.5 vs camera
      // z -21..-18). Deliberately unlike every shipped S1 (no south-side
      // camera looking north at a right-lot subject).
      return parallaxRevealShot({
        subject: [-3.6, 1.35, -9.5],
        startPos: [0.8, 2.4, -21],
        endPos: [0.2, 2.0, -18],
        progress: u,
        fov: 54,
        t,
      });
    case 2:
      // Street-level drift onto the lapak from the south-east.
      return driftCam(
        fullCam({ pos: [-1.2, 1.7, -6.5], look: [-3.6, 1.3, -9.5], fov: 46 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    case 3:
      // EAST-WEST cross shot: camera on the rail (east) side looking
      // straight across the carriageway at the hero lot.
      return driftCam(
        fullCam({ pos: [1.5, 1.7, -9.5], look: [-3.6, 1.4, -9.5], fov: 50 }),
        u,
        { push: 0.08, fovDelta: -1.0 },
      );
    case 4:
      // DEAD-END FEATURE shot: the camera STANDS in the turnaround
      // (pos z=20, inside |x|<=5.5 / z 15..30.5) looking north up the street.
      return driftCam(
        fullCam({ pos: [0, 1.8, 20], look: [0, 1.4, -2], fov: 52 }),
        u,
        { push: 0.08, fovDelta: -1.0 },
      );
    case 5:
      // Closer drift on the lapak from the north-east shoulder.
      return driftCam(
        fullCam({ pos: [-2.0, 1.6, -12.5], look: [-3.6, 1.3, -9.5], fov: 44 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
    default:
      // Low drift from the west shoulder, lapak + rail fence behind.
      return driftCam(
        fullCam({ pos: [-1.0, 1.2, -7.0], look: [-3.6, 1.5, -9.5], fov: 48 }),
        u,
        { push: 0.1, fovDelta: -1.0 },
      );
  }
}

/** Frame-based camera evaluation: resolves the shot, then `cameraFor`. */
export function evalCam(f: number): Cam {
  return cameraFor(shotAt(SHOTS, f).id, f);
}
