// TEMPORARY verification world for Rule B (lesson L037) — NOT a shipped
// episode. DELETE after cloud-stills verification.
//
// Same `gang_padat_kota` street as the L034 test episode (seed 20261203,
// lengthM 52, hero lot right z=-4.25 width 6.0), with per-shot lighting:
//   shot 1: golden wide down the gang (from the road end);
//   shot 2: night, same street from the far end looking back;
//   shot 3: night close-up of the same corridor as shot 2, with a slow
//     push-in across the shot — the camera movement that justifies the
//     Rule B `transition: "cut"` on a same-subject size change.
// All three cameras look ALONG the gang (detailed front facades receding on
// both sides), never at a bare house side wall (L033).
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { Cam, V3 } from "../../core/camera";
import { LightKey } from "../../core/lights";
import { createVillageStreet } from "../../core/architecture";
import { createHorizonEnvironment } from "../../core/horizon";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { SHOTS } from "./story";

let loadedPack: LoadedAssets | null = null;
let loadPromise: Promise<LoadedAssets> | null = null;

export function waitRuleBTestAssets(): Promise<LoadedAssets> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        golden: "pbr/hdri/kiara_3_morning_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      },
      pbr: [
        "concrete_floor_damaged_01",
        "concrete_moss",
        "clay_plaster",
        "blue_plaster_weathered",
        "clay_roof_tiles_02",
        "brown_planks_05",
        "corrugated_iron",
        "checkered_pavement_tiles",
        "chipped_concrete",
        "brick_moss_001",
      ],
      glbs: {},
    }).then((assets) => {
      loadedPack = assets;
      return assets;
    });
  }
  return loadPromise;
}

const SHOT_CAMS: Record<number, Cam> = {
  // Wide down the gang from the road end (golden).
  1: { pos: [0, 1.7, 12], look: [0.5, 1.8, -22], fov: 42, roll: 0 },
  // Same street from the far end looking back (night).
  2: { pos: [0.5, 1.8, -20], look: [0, 1.6, 8], fov: 46, roll: 0 },
  // Same corridor as shot 2, closer + tighter (night). Push-in applied per frame.
  3: { pos: [0.3, 1.6, -8], look: [0, 1.5, 2], fov: 36, roll: 0 },
};

export function createRuleBTestWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "rule_b_test_world";
  const assets: LoadedAssets = loadedPack ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "rbt_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, -8],
      baseY: -0.12,
      outerRadius: 200,
    }),
  );

  const street = createVillageStreet({
    key: "rbt_gang",
    archetype: "gang_padat_kota",
    assets,
    seed: 20261203,
    lengthM: 52,
    withDrainGutter: true,
    nightLampsOn: false,
    layout: "straight",
    reserveHeroLot: { side: "right", z: -4.25, width: 6.0 },
  });
  root.add(street.group);

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const base = SHOT_CAMS[shotId] ?? SHOT_CAMS[1];
    const isNight = shot.light === "night";
    // Shot 3 push-in: dolly ~0.45m toward the look target across the shot —
    // the camera movement that makes this same-subject cut legal under Rule B.
    let camSpec: Cam = base;
    if (shotId === 3) {
      const u = Math.min(1, Math.max(0, (f - shot.a) / Math.max(1, shot.b - shot.a)));
      const k = 0.12 * u;
      camSpec = {
        pos: [
          base.pos[0] + (base.look[0] - base.pos[0]) * k,
          base.pos[1] + (base.look[1] - base.pos[1]) * k,
          base.pos[2] + (base.look[2] - base.pos[2]) * k,
        ],
        look: base.look,
        fov: base.fov - 1.5 * u,
        roll: 0,
      };
    }
    const light: LightKey = shot.light;
    applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isNight ? "night" : "golden",
      hdriTex: isNight ? assets.hdris.night : assets.hdris.golden,
      sunMode: "world",
      sunAz: -18,
      sunEl: 16,
      godRaysOpacity: isNight ? 0 : 0.16,
      sunFlareOpacity: isNight ? 0.08 : 0.25,
    });
    street.setNightLamps(isNight);
    return camSpec.look;
  };

  return { root, update };
}
