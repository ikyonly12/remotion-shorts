// TEMPORARY verification episode for L035 (`sideDetail` opt-in) — NOT a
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
//
// NOTE (R1 finding): the first cloud run of this episode showed a flat grey
// wall, NOT the dressed side. Root cause is NOT the side-detail code — it is
// the horizon: `createHorizonEnvironment` (`urban_district`, center
// [0,0,-8]) deterministically spawns building b8 at world x[0.4,12.0],
// z[-14.8,-8.4], h 7.8 m — directly on top of house #9, its face 1.1 m in
// front of the dressed side, hiding it (same building also stands behind
// ep07's tent, so the "blank wall" the user saw is largely b8, not the
// house side — follow-up task: keep horizon buildings out of the street
// corridor). This test world therefore OMITS the horizon and uses a plain
// ground disc instead, so the dressed sides are actually visible.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { Cam, V3 } from "../../core/camera";
import { createVillageStreet } from "../../core/architecture";
import { makePBRMat } from "../../core/pbr";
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
  // face sits at z ≈ -9.52 (house #9 spans z -16.19..-9.52, x 3.95..9.01),
  // the lot gap at z -7.25..-1.25 in front of it. Camera on the road,
  // sightline crossing the empty lot. Lower side window projects dead
  // center (NDC ≈ -0.02, -0.07) — verified by headless geometry probe.
  1: { pos: [0.0, 2.0, 0.0], look: [5.5, 1.9, -8.0], fov: 40, roll: 0 },
  // Down the gang: both rows receding, lot gap mid-frame right.
  2: { pos: [0, 1.7, 12], look: [0.5, 1.8, -22], fov: 42, roll: 0 },
};

export function createTestSideDetailWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "test_side_detail_world";
  const assets: LoadedAssets = loadedPack ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });

  // Plain ground disc ONLY (same radius/color/height as the horizon disc).
  // NO horizon environment: its urban buildings overlap the street and
  // occlude the dressed sides (see header note on building b8).
  const groundDisc = new THREE.Mesh(
    new THREE.CircleGeometry(200, 48),
    makePBRMat({ key: "tsd_ground", color: "#3c4147", roughness: 0.96, metalness: 0.0 }),
  );
  groundDisc.rotation.x = -Math.PI / 2;
  groundDisc.position.set(0, -0.18, -23);
  groundDisc.receiveShadow = true;
  root.add(groundDisc);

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
