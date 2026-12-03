// LIP-SYNC TEST WORLD (QA-only, NOT a shipped episode — delete after verification).
// Minimal two-shot stage proving the L034 wiring pattern end to end: one
// character on screen per shot, driven by the shared `lipSyncAt` helper from
// src/core/cast.ts — cue + cache key + mouthOverride from a single call, so
// the three cannot drift apart the way ep07's world did (it wired none of
// them). expr is "neutral" on purpose: the mouth you see in stills is 100%
// the lip-sync cue, not an expression mouth.
import * as THREE from "three";
import { Actor, ActorPlace, Fx, Pool, blinkAt, idleBreath, lipSyncAt, stageScene } from "../../core/cast";
import { Expr, Outfit, bodyFront } from "../../core/toon";
import { FPS, V3 } from "../../core/camera";
import { StoryWorld } from "../../core/ShortComposition";
import { WORDS } from "./story";

const OUTFIT_PAK_RT: Outfit = {
  jacket: "#7a2e2e",
  pattern: "parang",
  patternCol: "#d9a24e",
  collar: "#e2d5bd",
  pants: "#2e2a26",
  boots: "#241d18",
  skin: "#e8b98d",
  hair: "#1c191d",
  hairStyle: "sidepart",
  hat: "peci",
  hatCol: "#14141a",
  moustache: "#1e1a18",
  build: "stout",
};

const OUTFIT_WARGA: Outfit = {
  jacket: "#e0a92e",
  pants: "#29425a",
  boots: "#3c2b1e",
  skin: "#dfb189",
  hair: "#221a16",
  hairStyle: "sidepart",
  hat: "cap",
  hatCol: "#c63d28",
  build: "adult",
};

export function createLipsyncTestWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "lipsync_test_world";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];

  // Flat dark backdrop so the face/mouth reads at 0.5 still scale.
  const backdrop = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshBasicMaterial({ color: "#232a33" }),
  );
  backdrop.position.set(0, 1.5, -0.8);
  root.add(backdrop);
  root.add(new THREE.AmbientLight(0xffffff, 1.4));
  const key = new THREE.DirectionalLight(0xfff2dd, 1.6);
  key.position.set(2, 4, 3);
  root.add(key);

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera): V3 => {
    const t = f / FPS;
    // Fixed MCU framing: single speaker centred, face ~1/3 of frame height.
    cam.position.set(0, 1.5, 2.3);
    cam.lookAt(0, 1.35, 0);
    cam.fov = 40;
    cam.updateProjectionMatrix();

    const lipRt = lipSyncAt(t, WORDS, "pak_rt");
    const lipWarga = lipSyncAt(t, WORDS, "warga_sebelah");
    const active = shotId === 2
      ? { id: "warga_sebelah", outfit: OUTFIT_WARGA, lip: lipWarga, seed: 7 }
      : { id: "pak_rt", outfit: OUTFIT_PAK_RT, lip: lipRt, seed: 3 };
    const blink = blinkAt(t, active.seed, FPS);
    const breath = idleBreath(t, active.seed);
    const expr: Expr = "neutral";
    const actors: ActorPlace[] = [{
      // L034: the lip mouth MUST be in the key — otherwise Pool reuses the
      // texture and the mouth never visibly moves.
      key: `${active.id}_l${active.lip.key}_b${blink}_r${breath.keyBucket}`,
      x: 0,
      y: 0,
      z: 0,
      scale: 1.45,
      groundY: 0,
      shadow: false,
      draw: (p) => bodyFront(p, active.outfit, {
        expr,
        blink,
        mouthOverride: active.lip.mouth,
        headTilt: active.lip.cue.headNodDeg + breath.headTilt,
        tilt: breath.tilt,
        breath: t,
        light: Math.PI / 4,
        seed: active.seed,
        editorial: true,
      }),
    }];
    // Light key "golden" only feeds the (disabled) blob shadow + card light.
    stageScene(root, pool, actorsPool, fxsPool, cam, "golden", actors, []);
    return [0, 1.35, 0];
  };

  return { root, update };
}
