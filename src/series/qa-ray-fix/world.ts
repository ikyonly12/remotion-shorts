// TEMPORARY verification episode for L037/L038 (god-ray world anchor +
// shimmer, volumetric-cone feather) — NOT a shipped episode. DELETE after
// cloud-stills verification (see the removal commit that follows the
// verification run).
//
// Same `gang_padat_kota` street as ep07 (`dangdut-tiga-kampung`): same seed
// 20261203, lengthM 52, hero lot right z=-4.25 width 6.0 — so the beam field
// geometry matches ep07. Two shots share ONE forward dolly down the road
// centre (pos z +10 -> -4, look 10 m ahead, u 0->1), differing ONLY in the
// ray mechanism — the before/after pair lives in a single stills run:
//   shot 1 (f0-59):   default `godRaysAnchor: "camera"` (BEFORE) — the beam
//     field is re-centered on the moving look target every frame, so the
//     beams stay glued to the center of the frame and slide across the
//     sign/lamp/rooflines as the camera dollies.
//   shot 2 (f60-119): `godRaysAnchor: "world"` + `godRaysShimmer: 0.2`
//     (AFTER) — the field freezes at the shot's first-frame anchor, so the
//     beams stay fixed to the world (same rooftop/pole in the u=0.1 and
//     u=0.5 stills; gone by u=0.9 because the camera has driven past the
//     anchor — physically correct) and shimmer subtly.
// The road is only ~3.6 m wide, so the dolly stays on the centreline
// (x=0); the sign + streetlamp stand in the empty hero lot on the right,
// clear of every house front. A streetlamp with a `createVolumetricLightCone`
// (L038) stands in the lot so the cone's feathered rim/silhouette is
// verifiable in the same stills. Stills: f6, f30, f54 (shot 1) +
// f66, f90, f114 (shot 2).
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { Cam, V3 } from "../../core/camera";
import { createVillageStreet } from "../../core/architecture";
import { createVolumetricLightCone } from "../../core/ambientLife";
import { createHorizonEnvironment } from "../../core/horizon";
import { makePBRMat } from "../../core/pbr";
import { createPBRSignPost } from "../../core/pbrProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";

let loadedPack: LoadedAssets | null = null;
let loadPromise: Promise<LoadedAssets> | null = null;

export function waitQaRayFixAssets(): Promise<LoadedAssets> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        golden: "pbr/hdri/kiara_3_morning_1k.hdr",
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

// One forward dolly shared by both shots: the camera drives 14 m down the
// road centreline while the look point stays 10 m ahead, so the
// camera-anchor slide is visible in shot 1.
const trackCam = (u: number): Cam => ({
  pos: [0, 2.1, 10 - 14 * u],
  look: [0.3, 2.0, 0 - 14 * u],
  fov: 42,
  roll: 0,
});

export function createQaRayFixWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "qa_ray_fix_world";
  const assets: LoadedAssets = loadedPack ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "qrf_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, -8],
      baseY: -0.12,
      outerRadius: 200,
    }),
  );

  // Identical street to ep07 (default sideDetail: "none").
  const street = createVillageStreet({
    key: "qrf_gang",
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

  // Sign landmark the ep07 beams washed over (sign text must stay readable).
  // Stands in the empty hero lot (right, z -7.25..-1.25), clear of houses.
  const sign = createPBRSignPost("qrf_sign", ["GANG MELATI", "RT 05 • RW 08"], {
    w: 2.2,
    h: 0.9,
    postH: 2.2,
  });
  sign.position.set(3.0, 0, -4.25);
  root.add(sign);

  // Streetlamp + volumetric cone (L038 feather check), also in the lot.
  const lampMat = makePBRMat({ key: "qrf_lamp_metal", color: "#3a3f45", roughness: 0.6, metalness: 0.6 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4.2, 10), lampMat);
  pole.position.set(2.6, 2.1, -1.5);
  pole.castShadow = true;
  const head = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.16, 0.24),
    makePBRMat({ key: "qrf_lamp_head", color: "#2c2f33", roughness: 0.55, metalness: 0.5 }),
  );
  head.position.set(2.6, 4.22, -1.5);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.09, 10, 8),
    new THREE.MeshBasicMaterial({ color: "#ffe6b0" }),
  );
  bulb.position.set(2.6, 4.12, -1.5);
  root.add(pole, head, bulb);
  const cone = createVolumetricLightCone({
    pos: [2.6, 4.05, -1.5],
    height: 3.9,
    bottomRadius: 1.5,
    color: "#ffd98c",
    opacity: 0.14,
  });
  root.add(cone.group);

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const u = shotId === 1 ? f / 59 : (f - 60) / 59;
    const camSpec = trackCam(Math.max(0, Math.min(1, u)));
    cone.update(f / 30);
    applyPBRShotLighting(sky, shotId, "golden", camSpec, cam, scene, {
      gl,
      hdriKey: "golden",
      hdriTex: assets.hdris.golden,
      sunMode: "world",
      sunAz: -18,
      sunEl: 16,
      godRaysOpacity: 0.16,
      sunFlareOpacity: 0.25,
      // Shot 2 ONLY: world anchor + shimmer. Shot 1 keeps the legacy
      // defaults (camera anchor, no shimmer) as the BEFORE control.
      ...(shotId === 2
        ? { godRaysAnchor: "world" as const, godRaysShimmer: 0.2, godRaysTime: f / 30 }
        : {}),
    });
    return camSpec.look;
  };

  return { root, update };
}
