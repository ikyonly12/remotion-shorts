// Stage 5 scratch world (S9/S10 visual proof — NOT an episode).
// THREE sub-worlds offset along Z (scratch-stage3 pattern), one per
// structural archetype, plus a market location:
//   z=0   — kampung_pesisir_panggung: stilt-deck street that BUILDS its
//           sea (x -60..-13) + pier + 2 boats; houses are stilt-only.
//   z=-70 — gang_padat_kota: alleyWidthM 4.6 passed in, CLAMPED to 3.2 m
//           by the narrow structure; two-storey ruko rows.
//   z=-140 — pasar (createMarketRow): 3 stalls, the S9c location proof.
// The jamu glass on the coastal lot table is the S10 positive example:
// ONE definition (defineHeroProp, called once) + macro: true + support
// on the table in the breakdown — a close-up subject, never a monument.
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createVillageStreet } from "../../core/architecture";
import { CC0_MODELS, placeCC0Model } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { Cam, V3, macroInsertShot } from "../../core/camera";
import { registryFromZones } from "../../core/surfaceRegistry";
import { StoryWorld } from "../../core/ShortComposition";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { createMarketRow } from "../../core/locations";
import { createJamuGlassRig } from "../../core/jamuProps";
import { defineHeroProp } from "../../core/heroProps";
import { createPBRSignPost } from "../../core/pbrProps";
import { GELAS_JAMU_POS } from "./breakdown";

let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitScratchAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: { morning: "pbr/hdri/kiara_3_morning_1k.hdr" },
      pbr: ["concrete_floor_damaged_01", "concrete_moss", "clay_plaster", "clay_roof_tiles_02", "asphalt_02", "chipped_concrete", "brown_planks_05"],
      glbs: {
        metal_trash_can: CC0_MODELS.metal_trash_can,
        anthurium_botany_01: CC0_MODELS.anthurium_botany_01,
        fern_02: CC0_MODELS.fern_02,
        woodentable_01: CC0_MODELS.woodentable_01,
        woodenchair_01: CC0_MODELS.woodenchair_01,
        exterior_aircon_unit: CC0_MODELS.exterior_aircon_unit,
        utility_box_01: CC0_MODELS.utility_box_01,
        water_manhole_cover: CC0_MODELS.water_manhole_cover,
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
    // Pier close-up: deck + moored boats + sea.
    return { pos: [-4, 1.9, 15], look: [-20, 0.1, 11], fov: 42, roll: 0 };
  }
  if (shotId === 3) {
    // Down the narrow kota alley: two-storey ruko rows both sides.
    return { pos: [0, 2.2, -58], look: [0, 2.2, -82], fov: 42, roll: 0 };
  }
  if (shotId === 4) {
    // Market row frontal: three stall canopies in a row.
    return { pos: [0, 2.4, -130], look: [0, 1.2, -140], fov: 42, roll: 0 };
  }
  if (shotId === 5) {
    // Macro close-up on the glass (S10a done right): the glass fills the
    // frame because the CAMERA is close, not because the glass is huge.
    // macroInsertShot returns a CamPatch (fov optional) — pin fov: 34.
    return { ...macroInsertShot({ target: [GELAS_JAMU_POS[0], 0.8, GELAS_JAMU_POS[2]] }), fov: 34, roll: 0 };
  }
  // Coastal wide: across the plank street toward the sea + pier + stilts.
  return { pos: [2, 2.6, 16], look: [-16, 0.3, -2], fov: 42, roll: 0 };
}

export function createScratchWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "scratch_stage5_world";
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  // coastal_bay horizon WITH a sea (the coastal street below builds it)
  // — the positive case for [ARCHETYPE_COASTAL_NO_SEA].
  root.add(
    createHorizonEnvironment({
      key: "sc5_hor",
      biome: "coastal_bay",
      assets,
      center: [0, 0, -4],
      baseY: -0.18,
      outerRadius: 200,
    }),
  );

  // Street A — pesisir: stilt deck + sea + pier + boats.
  const streetA = createVillageStreet({
    key: "s5_coast",
    archetype: "kampung_pesisir_panggung",
    assets,
    seed: 20261210,
    lengthM: 40,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
  });
  root.add(streetA.group);
  const regA = registryFromZones(streetA.surfaces);
  const lotA = streetA.zoning.heroLots[0];
  // Lot table + the ONE jamu glass (S10b: a single definition for the
  // whole world — every shot's glass IS this glass). Table sits on the
  // lot terrace, 1 m road-side of the lot centre.
  defineHeroProp("gelas_jamu", { kind: "glass", shape: "tumbler", colorHex: "#e8c832", heightM: 0.12 });
  const tablePos: V3 = [lotA.pos[0] - 1.0, 0, lotA.pos[2] + 1.8];
  root.add(placeCC0Model(assets.glbs.woodentable_01, { pos: tablePos, targetHeight: 0.72, rotY: 0.4, surfaceRegistry: regA, label: "meja_lot_a" }));
  const glass = createJamuGlassRig({ key: "s5_glass" });
  // Position imported from breakdown.ts (GELAS_JAMU_POS) — the audit
  // corroborates the declared prop by construction.
  glass.group.position.set(GELAS_JAMU_POS[0], GELAS_JAMU_POS[1], GELAS_JAMU_POS[2]);
  root.add(glass.group);

  // Street B — gang kota at z=-70: 4.6 m passed in, clamped to 3.2 m.
  const streetB = createVillageStreet({
    key: "s5_kota",
    archetype: "gang_padat_kota",
    assets,
    seed: 20261211,
    lengthM: 40,
    alleyWidthM: 4.6,
    reserveHeroLot: { side: "right", z: -4.0, width: 6.0 },
    sideDetail: "both",
  });
  streetB.group.position.set(0, 0, -70);
  root.add(streetB.group);

  // Location C — pasar at z=-140 (S9c framework proof in the render).
  const market = createMarketRow({ key: "s5_pasar", center: [0, 0, -140], stalls: 3 });
  root.add(market.group);
  // Painted-wood market sign (papan_kayu_cat) at the aisle's east end —
  // the sign style the breakdown declares for this world.
  const pasarSign = createPBRSignPost("s5_pasar", ["PASAR PAGI", "SAYUR • BUAH • JAMU"], { w: 1.6, h: 0.9, postH: 1.5 });
  pasarSign.position.set(7.2, 0, -136.2);
  root.add(pasarSign);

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
