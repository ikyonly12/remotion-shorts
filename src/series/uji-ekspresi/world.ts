// Uji ekspresi world — minimal calibration set: sky rig + ground plane + ONE hero
// actor in a fixed MCU. The ONLY thing varying across shots is the resolved Expr
// (L034 helpers: exprAtBeat for scripted beats, speakingExpr + speechLipAt mouth
// for dialogue). TEMPORARY — delete with the folder after cloud-stills verification.
import * as THREE from "three";
import { StoryWorld } from "../../core/ShortComposition";
import { Actor, Fx, Pool, blinkAt, cardLightAngle, idleBreath, stageScene } from "../../core/cast";
import { Expr, MouthK, Outfit, Pen, bodyFront, exprAtBeat, speakingExpr, speechLipAt } from "../../core/toon";
import { applyShotLighting, createSkyRig, SkyRig } from "../../core/worldHelpers";
import { Cam, FPS } from "../../core/camera";
import { LightKey } from "../../core/lights";
import { cameraFor, HERO_BASE, SHOTS, WORDS } from "./story";

// Plain face: no moustache, no glasses, hair only — eyes/brows/mouth unobstructed.
const OUTFIT_UJI: Outfit = {
  jacket: "#2f6f6a",
  pants: "#2c3446",
  boots: "#1f1b20",
  skin: "#efc299",
  hair: "#1e1a22",
  hairStyle: "short",
  hat: "hair",
};

export function createUjiEkspresiWorld(): StoryWorld {
  const root = new THREE.Group();
  const rig: SkyRig = createSkyRig(root, { shadowRange: 20, withClouds: false });
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 40),
    new THREE.MeshLambertMaterial({ color: "#9a8f80" }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  root.add(ground);

  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const _camRight = new THREE.Vector3();

  const update = (
    shotId: number,
    f: number,
    cam: THREE.PerspectiveCamera,
    scene: THREE.Scene,
    gl?: THREE.WebGLRenderer,
  ): [number, number, number] => {
    const t = f / FPS;
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const shotStartSec = shot.a / FPS;

    let expr: Expr;
    let mouthOverride: MouthK | undefined;
    if (shotId === 2) {
      expr = exprAtBeat(t, shotStartSec, [
        { afterSec: 0, expr: "nervous" },
        { afterSec: 1.0, expr: "shock" },
      ]);
    } else if (shotId === 3) {
      expr = exprAtBeat(t, shotStartSec, [
        { afterSec: 0, expr: "grin" },
        { afterSec: 1.0, expr: "laugh" },
      ]);
    } else if (shotId === 4) {
      expr = speakingExpr(t, WORDS, "uji", "grin", "neutral");
      const lip = speechLipAt(t, WORDS, "uji");
      mouthOverride = lip.speaking ? lip.mouth : undefined;
    } else {
      expr = "neutral";
    }

    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = { pos: baseCam.pos, look: baseCam.look, fov: baseCam.fov, roll: baseCam.roll };
    const sunDir = applyShotLighting(rig, shotId, "day" as LightKey, camSpec, cam, scene, {
      sunMode: "world",
      sunAz: -18,
      sunEl: 16,
    });
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);

    const seed = 7;
    const blink = blinkAt(t, seed, FPS);
    const breath = idleBreath(t, seed);
    // Pool key MUST include the resolved expr or the Pool serves the stale face (L034).
    const key = `uji_front_${expr}_b${blink}_r${breath.keyBucket}`;
    const actors = [
      {
        key,
        x: HERO_BASE[0],
        y: 0,
        z: HERO_BASE[2],
        scale: 1,
        mirror: false,
        groundY: 0,
        shadow: true,
        draw: (p: Pen) =>
          bodyFront(p, OUTFIT_UJI, {
            expr,
            mouthOverride,
            armPose: "idle",
            blink,
            tilt: breath.tilt,
            headTilt: breath.headTilt,
            breath: t,
            light: lightAngle,
            seed,
            editorial: true,
          }),
      },
    ];
    stageScene(root, pool, actorsPool, fxsPool, cam, "day", actors, []);
    return camSpec.look;
  };

  return { root, update };
}
