// TEMPORARY verification episode for L034 (`sideDetail` opt-in) — NOT a
// shipped episode. DELETE after cloud-stills verification (see the removal
// commit that follows the verification run).
//
// Same `gang_padat_kota` street as ep07 (`dangdut-tiga-kampung`): same seed
// 20261203, lengthM 52, hero lot right z=-4.25 width 6.0 — so the street
// layout is identical to ep07 except `sideDetail: "both"`. Two static
// cameras frame the house side that ep07 left bare:
//   shot 1 (f0-44): from the road across the hero-lot gap, straight at the
//     exposed +z side wall of the house just before the lot;
//   shot 2 (f45-89): down the gang, both rows receding (sides at glancing
//     angles + the lot gap on the right).
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { Cam, V3 } from "../../core/camera";
import { createVillageStreet } from "../../core/architecture";
import { createHorizonEnvironment } from "../../core/horizon";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";

let loadedPack: LoadedAssets | null = null;
let loadPromise: Promise<LoadedAssets> | null = null;

export function waitTestSideDetailAssets(): Promise<LoadedAssets> {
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
      // No GLBs: every street GLB use is guarded, and porch clutter is
      // irrelevant to the side-wall question this episode verifies.
      glbs: {},
    }).then((assets) => {
      loadedPack = assets;
      return assets;
    });
  }
  return loadPromise;
}

const SHOT_CAMS: Record<number, Cam> = {
  // Exposed side wall of the house just before the hero lot: its +z side
  // face sits at z ≈ -7.25, spanning x ≈ 3.95..8.5. Camera on the road,
  // sightline crossing the empty lot.
  1: { pos: [0.0, 2.0, 0.0], look: [5.5, 1.9, -8.0], fov: 40, roll: 0 },
  // Down the gang: both rows receding, lot gap mid-frame right.
  2: { pos: [0, 1.7, 12], look: [0.5, 1.8, -22], fov: 42, roll: 0 },
};

export function createTestSideDetailWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "test_side_detail_world";
  const assets: LoadedAssets = loadedPack ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "tsd_hor",
      biome: "urban_district",
      assets,
      center: [0, 0, -8],
      baseY: -0.12,
      outerRadius: 200,
    }),
  );

  // Identical street to ep07, except sideDetail: "both".
  const street = createVillageStreet({
    key: "tsd_gang",
    archetype: "gang_padat_kota",
    assets,
    seed: 20261203,
    lengthM: 52,
    withDrainGutter: true,
    nightLampsOn: false,
    layout: "straight",
    reserveHeroLot: { side: "right", z: -4.25, width: 6.0 },
    sideDetail: "both",
  });
  root.add(street.group);

  const update = (shotId: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    void f;
    void gl;
    const camSpec = SHOT_CAMS[shotId] ?? SHOT_CAMS[1];
    applyPBRShotLighting(sky, shotId, "golden", camSpec, cam, scene, {
      gl,
      hdriKey: "golden",
      hdriTex: assets.hdris.golden,
      sunMode: "world",
      sunAz: -18,
      sunEl: 16,
      godRaysOpacity: 0.16,
      sunFlareOpacity: 0.25,
    });
    return camSpec.look;
  };

  return { root, update };
}
