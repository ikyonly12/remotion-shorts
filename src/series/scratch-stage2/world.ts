// Stage 2 scratch world (S7 visual proof — NOT an episode).
// One street, gutter OPTED IN, hero lot on the RIGHT: the gutter MUST
// appear on the LEFT (far side), never in front of the warung. Every
// placement goes through the street's own surface registry
// (registryFromZones), so a bad coordinate throws at build time.
// The two staging bases declared in breakdown.ts (BU_SITI_BASE on the
// lot terrace, PAK_RT_BASE on the road) are dry by construction —
// the set-logic gate proves it from the data, this world proves it
// in the render.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createVillageStreet } from "../../core/architecture";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { Cam, V3 } from "../../core/camera";
import { registryFromZones } from "../../core/surfaceRegistry";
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

function camForShot(shotId: number): Cam {
  if (shotId === 2) {
    // Pulled back + left so the far-side (left) gutter is in frame,
    // with the dry road between it and the warung.
    return { pos: [-0.8, 2.4, 1.5], look: [3.5, 1.2, -4], fov: 42, roll: 0 };
  }
  // Warung from the road's east side, close and near-level: the warung
  // fills the frame and the dry road runs behind it.
  return { pos: [3.5, 2.0, 1.5], look: [5.3, 1.6, -4], fov: 42, roll: 0 };
}

export function createScratchWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "scratch_stage2_world";
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "sc2_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -4],
      baseY: -0.18,
      outerRadius: 200,
    }),
  );

  // Street C — gutter OPTED IN, hero lot on the RIGHT: the gutter must land
  // on the LEFT. No group offset (z = 0).
  const streetC = createVillageStreet({
    key: "sc_c",
    archetype: "kampung_jawa_tradisional",
    assets,
    seed: 20261208,
    lengthM: 40,
    withDrainGutter: true,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
  });
  root.add(streetC.group);
  const regC = registryFromZones(streetC.surfaces);
  const lotC = streetC.zoning.heroLots[0];
  const warungC = createJavaneseWarungSaung({
    key: "sc_warung_c",
    assets,
    title: "WARUNG KOPI C",
    subtitle: "KOPI • GORENGAN",
    signStyle: "spanduk_warung",
  });
  warungC.group.position.set(...lotC.pos);
  warungC.group.rotation.y = lotC.rotY;
  root.add(warungC.group);
  // Lot furniture + shoulder dressing, all ground-checked against street C.
  root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [4.2, 0, -2.2], targetHeight: 0.72, rotY: 0.4, surfaceRegistry: regC, label: "meja_warung_c" }));
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [5.2, 0, -2.0], targetHeight: 0.86, rotY: -1.2, surfaceRegistry: regC, label: "kursi_warung_c" }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -8.8], targetHeight: 0.72, surfaceRegistry: regC, label: "trash_can_c" }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [3.3, 0, -0.5], targetHeight: 0.68, surfaceRegistry: regC, label: "pot_anthurium_c" }));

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
