// Stage 1 scratch world (S2/S3 visual proof — NOT an episode).
// Two streets side by side in one world, same archetype, same hero lot:
//   Street A (z = 0): default build — NO gutter (withDrainGutter defaults
//     to false since Stage 1). The warung frontage must be dry ground.
//   Street B (z = -70): withDrainGutter: true + hero lot on the RIGHT —
//     the gutter MUST appear on the LEFT (far side), never in front of the
//     warung. The old copy-paste dressing coords (fern at x=-2.15) would
//     now sit in the water, so street B dresses ONLY the east side.
// Every placement goes through the street's own surface registry
// (registryFromZones), so a bad coordinate throws at build time instead of
// shipping a stool in the gutter.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createVillageStreet } from "../../core/architecture";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { Cam, V3 } from "../../core/camera";
import { registryFromZones, SurfaceZone } from "../../core/surfaceRegistry";
import { StoryWorld } from "../../core/ShortComposition";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";

let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitScratchAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { morning: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_floor_damaged_01", "concrete_moss", "clay_plaster", "clay_roof_tiles_02", "asphalt_02", "chipped_concrete"],
      glbs: {
        metal_trash_can: CC0_MODELS.metal_trash_can,
        anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
        fern_02: CC0_MODELS.fern_02,
        woodentable_01: CC0_MODELS.woodentable_01,
        woodenchair_01: CC0_MODELS.woodenchair_01,
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

/** Shift a zone list by a street-group offset (world coords = local + offset). */
function shiftZones(zones: SurfaceZone[], ox: number, oz: number): SurfaceZone[] {
  return zones.map((z) => ({ ...z, xMin: z.xMin + ox, xMax: z.xMax + ox, zMin: z.zMin + oz, zMax: z.zMax + oz }));
}

const STREET_B_OFFSET: V3 = [0, 0, -70];

function camForShot(shotId: number): Cam {
  if (shotId === 2) {
    // Pulled back + left so the far-side (left) gutter is in frame.
    return { pos: [-0.8, 2.4, -60.5], look: [3.5, 1.2, -74], fov: 42, roll: 0 };
  }
  // Shot down the road axis from mid-road (y=1.7/z=7.5, then y=2.6/z=10.5)
  // puts 14 m of DoF-blurred asphalt across the bottom 2/3 of the frame.
  // Shoot the warung from the road's east side, close and near-level
  // instead: the warung fills the frame and the dry road runs behind it.
  return { pos: [3.5, 2.0, 1.5], look: [5.3, 1.6, -4], fov: 42, roll: 0 };
}

export function createScratchWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "scratch_stage1_world";
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "sc_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -35],
      baseY: -0.18,
      outerRadius: 200,
    }),
  );

  // Street A — default: NO gutter. Warung on the right hero lot.
  const streetA = createVillageStreet({
    key: "sc_a",
    archetype: "kampung_jawa_tradisional",
    assets,
    seed: 20261205,
    lengthM: 40,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
  });
  root.add(streetA.group);
  const regA = registryFromZones(streetA.surfaces);
  const lotA = streetA.zoning.heroLots[0];
  const warungA = createJavaneseWarungSaung({
    key: "sc_warung_a",
    assets,
    title: "WARUNG KOPI A",
    subtitle: "KOPI • GORENGAN",
    signStyle: "spanduk_warung",
  });
  warungA.group.position.set(...lotA.pos);
  warungA.group.rotation.y = lotA.rotY;
  root.add(warungA.group);
  // Lot furniture + shoulder dressing, all ground-checked against street A.
  // (Table/chair spacing respects the contract's 0.22 m CLEARANCE margin:
  // table [4.2,-2.2] r0.30, chair [5.2,-2.0] r0.20 — 1.02 m apart.)
  root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [4.2, 0, -2.2], targetHeight: 0.72, rotY: 0.4, surfaceRegistry: regA, label: "meja_warung_a" }));
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [5.2, 0, -2.0], targetHeight: 0.86, rotY: -1.2, surfaceRegistry: regA, label: "kursi_warung_a" }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -8.8], targetHeight: 0.72, surfaceRegistry: regA, label: "trash_can_a" }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [3.3, 0, -0.5], targetHeight: 0.68, surfaceRegistry: regA, label: "pot_anthurium_a" }));

  // Street B — gutter OPTED IN, hero lot on the RIGHT: the gutter must land
  // on the LEFT. The group is offset -70 in z; placements use world coords.
  // NOTE: the group offset MUST be literal numbers — qa_world_audit.mjs
  // replays the street from the source text and cannot resolve a spread
  // const (an unparseable offset makes the whole street unreplayable and
  // the audit FAILS loudly instead of silently skipping it).
  const streetB = createVillageStreet({
    key: "sc_b",
    archetype: "kampung_jawa_tradisional",
    assets,
    seed: 20261206,
    lengthM: 40,
    withDrainGutter: true,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
  });
  streetB.group.position.set(0, 0, -70);
  root.add(streetB.group);
  const regB = registryFromZones(shiftZones(streetB.surfaces, STREET_B_OFFSET[0], STREET_B_OFFSET[2]));
  const lotB = streetB.zoning.heroLots[0];
  const warungB = createJavaneseWarungSaung({
    key: "sc_warung_b",
    assets,
    title: "WARUNG KOPI B",
    subtitle: "KOPI • GORENGAN",
    signStyle: "spanduk_warung",
  });
  warungB.group.position.set(lotB.pos[0], lotB.pos[1], lotB.pos[2] + STREET_B_OFFSET[2]);
  warungB.group.rotation.y = lotB.rotY;
  root.add(warungB.group);
  // East-side dressing ONLY: the west side holds the gutter (x ≈ -2.29).
  // The old copy-paste coords (fern x=-2.15, utility box x=-2.2) would now
  // throw [WATER_CLIP] here — that is the point of the ground-check.
  root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [4.2, 0, -72.2], targetHeight: 0.72, rotY: 0.4, surfaceRegistry: regB, label: "meja_warung_b" }));
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [5.2, 0, -72.0], targetHeight: 0.86, rotY: -1.2, surfaceRegistry: regB, label: "kursi_warung_b" }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -78.8], targetHeight: 0.72, surfaceRegistry: regB, label: "trash_can_b" }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [3.3, 0, -70.5], targetHeight: 0.68, surfaceRegistry: regB, label: "pot_anthurium_b" }));

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const camSpec = camForShot(shotId);
    applyPBRShotLighting(sky, shotId, "day", camSpec, cam, scene, {
      sunAz: 18,
      sunEl: 15,
      gl,
      hdriTex: assets.hdris.morning,
    });
    return camSpec.look;
  };

  return { root, update };
}
