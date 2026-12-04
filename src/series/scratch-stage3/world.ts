// Stage 3 scratch world (S1a layout-grammar visual proof — NOT an episode).
// THREE streets, one per layout, offset along Z so they never overlap:
//   A — "bend"    (seed 20261210, z = 0):    the road turns right (+X) at
//        z = +6.55 and runs 17.2 m sideways; a bin + a plant sit ON the
//        side leg, proving the turn is real geometry, not a label.
//   B — "plaza"   (seed 20261211, z = -70):  the road widens to x [-4.01,
//        4.01] for z [-70, -58.25] with a raised sitting pad (terrace,
//        topY 0.14) on the west side; a chair sits ON the pad.
//   C — "dead_end" (seed 20261212, z = -140): the road ends in a
//        turnaround square (z [-127, -119.5]) with an end-cap building
//        facing down the street; a chair sits ON the turnaround.
// Every street has its own warung on its hero lot (right, z = -4 local)
// and its own surface registry (zones offset by the group position), so a
// bad coordinate throws at build time. Layout parameters are NOT passed
// explicitly — they are derived from each street's seed, which is exactly
// what qa_world_audit replays from the call text.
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

// Street zones are local to the street group; the registry a prop is
// ground-checked against must use WORLD coordinates (offset by oz).
function registryFor(zones: SurfaceZone[], oz: number) {
  return registryFromZones(zones.map((z) => ({ ...z, zMin: z.zMin + oz, zMax: z.zMax + oz })));
}

function camForShot(shotId: number): Cam {
  if (shotId === 2) {
    // Plaza B: elevated oblique (y=10) + wide (fov 70) so the warung
    // (right), the widened road and the sitting pad (left) all fit the
    // 9:16 frame. Plaza centre is z = -64 (world). The first attempt
    // (ground-level, fov 50) hid the plaza behind a pole and the warung
    // outside the frame — a layout proof shot must show the SHAPE.
    return { pos: [0, 10, -92], look: [0.5, 0, -62], fov: 70, roll: 0 };
  }
  if (shotId === 3) {
    // Dead end C: from beyond the south end, on the road axis, high
    // enough (y=7) to clear the end houses' roofs — straight down the
    // street at the turnaround + end-cap building (z = -117.5), warung C
    // on the right foreground.
    return { pos: [0, 7, -166], look: [0, 1, -128], fov: 60, roll: 0 };
  }
  // Bend A: elevated oblique (y=11) over the road axis so the sightline
  // to the side leg clears the house roofs — warung (z = -4), corner
  // (z = +6.55) and side leg (to x = +17.2) all in frame. The first
  // attempt (x=-6, y=5) sat INSIDE the west house row and the frame was
  // 90% roof.
  return { pos: [0, 11, -20], look: [6, 0, 3], fov: 65, roll: 0 };
}

export function createScratchWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "scratch_stage3_world";
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  root.add(
    createHorizonEnvironment({
      key: "sc3_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -70],
      baseY: -0.18,
      outerRadius: 200,
    }),
  );

  // NOTE: every createVillageStreet call below is written out in full —
  // qa_world_audit / qa_set_logic / qa_set_novelty REPLAY the street from
  // the call text alone, so archetype/seed/layout/lengthM/gutter/lot must
  // all be literal in the call (a shared `streetOpts` const spread is
  // invisible to the parser and makes the street UNREPLAYABLE).

  // Street A — bend (seed-derived: turns right at z = +6.55, side leg 17.2 m).
  const streetA = createVillageStreet({
    key: "sc3_a",
    archetype: "kampung_jawa_tradisional",
    assets,
    seed: 20261210,
    lengthM: 40,
    withDrainGutter: true,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
    layout: "bend",
  });
  streetA.group.position.set(0, 0, 0);
  root.add(streetA.group);
  const regA = registryFor(streetA.surfaces, 0);
  const lotA = streetA.zoning.heroLots[0];
  const warungA = createJavaneseWarungSaung({ key: "sc_warung_a", assets, title: "WARUNG MIE", subtitle: "MIE • BAKSO", signStyle: "spanduk_warung" });
  warungA.group.position.set(...lotA.pos);
  warungA.group.rotation.y = lotA.rotY;
  root.add(warungA.group);
  root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [4.2, 0, -2.2], targetHeight: 0.72, rotY: 0.4, surfaceRegistry: regA, label: "meja_warung_a" }));
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [5.2, 0, -2.0], targetHeight: 0.86, rotY: -1.2, surfaceRegistry: regA, label: "kursi_warung_a" }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -8.8], targetHeight: 0.72, surfaceRegistry: regA, label: "trash_can_a" }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [3.3, 0, -0.5], targetHeight: 0.68, surfaceRegistry: regA, label: "pot_anthurium_a" }));
  // Proof the bend is real: a bin ON the side-leg road + a plant on the
  // side-leg ground — both would be void/water under a straight street.
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [10, 0, 6.5], targetHeight: 0.72, surfaceRegistry: regA, label: "trash_can_bend" }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [12, 0, 1.0], targetHeight: 0.68, surfaceRegistry: regA, label: "pot_side_leg" }));

  // Street B — plaza (seed-derived: widened z [-70, -58.25], pad terrace).
  const streetB = createVillageStreet({
    key: "sc3_b",
    archetype: "kampung_jawa_tradisional",
    assets,
    seed: 20261211,
    lengthM: 40,
    withDrainGutter: true,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
    layout: "plaza",
  });
  streetB.group.position.set(0, 0, -70);
  root.add(streetB.group);
  const regB = registryFor(streetB.surfaces, -70);
  const lotB = streetB.zoning.heroLots[0];
  const warungB = createJavaneseWarungSaung({ key: "sc_warung_b", assets, title: "WARUNG KOPI", subtitle: "KOPI • GORENGAN", signStyle: "spanduk_warung" });
  warungB.group.position.set(lotB.pos[0], 0, lotB.pos[2] - 70);
  warungB.group.rotation.y = lotB.rotY;
  root.add(warungB.group);
  root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [4.2, 0, -72.2], targetHeight: 0.72, rotY: 0.4, surfaceRegistry: regB, label: "meja_warung_b" }));
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [5.2, 0, -72.0], targetHeight: 0.86, rotY: -1.2, surfaceRegistry: regB, label: "kursi_warung_b" }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -78.8], targetHeight: 0.72, surfaceRegistry: regB, label: "trash_can_b" }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [3.3, 0, -70.5], targetHeight: 0.68, surfaceRegistry: regB, label: "pot_anthurium_b" }));
  // Proof the plaza is real: a chair ON the raised pad (topY 0.14) + a
  // plant on the widened east ground — both outside a straight street.
  // The pad sits west of the widened road (x [-5.17, -4.01]), clear of
  // the plaza gutter — see the S1a pad fix in architecture.ts.
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [-4.6, 0.14, -64], targetHeight: 0.86, rotY: 1.0, surfaceRegistry: regB, label: "kursi_plaza" }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [5.5, 0, -64], targetHeight: 0.68, surfaceRegistry: regB, label: "pot_plaza" }));

  // Street C — dead end (turnaround z [-127, -119.5], end-cap at -117.5).
  const streetC = createVillageStreet({
    key: "sc3_c",
    archetype: "kampung_jawa_tradisional",
    assets,
    seed: 20261212,
    lengthM: 40,
    withDrainGutter: true,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
    layout: "dead_end",
  });
  streetC.group.position.set(0, 0, -140);
  root.add(streetC.group);
  const regC = registryFor(streetC.surfaces, -140);
  const lotC = streetC.zoning.heroLots[0];
  const warungC = createJavaneseWarungSaung({ key: "sc_warung_c", assets, title: "WARUNG SOTO", subtitle: "SOTO • TEH", signStyle: "spanduk_warung" });
  warungC.group.position.set(lotC.pos[0], 0, lotC.pos[2] - 140);
  warungC.group.rotation.y = lotC.rotY;
  root.add(warungC.group);
  root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: [4.2, 0, -142.2], targetHeight: 0.72, rotY: 0.4, surfaceRegistry: regC, label: "meja_warung_c" }));
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [5.2, 0, -142.0], targetHeight: 0.86, rotY: -1.2, surfaceRegistry: regC, label: "kursi_warung_c" }));
  root.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [2.6, 0, -148.8], targetHeight: 0.72, surfaceRegistry: regC, label: "trash_can_c" }));
  root.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [3.3, 0, -140.5], targetHeight: 0.68, surfaceRegistry: regC, label: "pot_anthurium_c" }));
  // Proof the dead end is real: a chair ON the turnaround square — kept
  // clear of the road corridor (|x| >= 1.95) so it is dressing, not a
  // hazard ([HAZARD_ZONE] fires inside the corridor).
  root.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [2.5, 0, -123], targetHeight: 0.86, rotY: 2.2, surfaceRegistry: regC, label: "kursi_buntu" }));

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
