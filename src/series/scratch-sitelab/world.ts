// L124 site-lab scratch world (visual proof of the story-driven SitePlan — NOT an episode).
// FOUR places rolled by planSite() from different typologies, one per 100 m of Z. Each place owns its
// street group + its own horizon, and only the active place is `.visible` (anti-collapse L090).
// Unlike an episode, the street args come from the plan at runtime (a lab is not replayed by the gates).
import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createVillageStreet } from "../../core/architecture";
import { CC0_MODELS } from "../../core/glbRegistry";
import { createHorizonEnvironment } from "../../core/horizon";
import { Cam, V3 } from "../../core/camera";
import { StoryWorld } from "../../core/ShortComposition";
import { planSite, SitePlan } from "../../core/sitePlan";
import { createJavaneseWarungSaung } from "../../core/warungAudioProps";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";

let loadedPack: { assets: LoadedAssets } | null = null;
let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;

export function waitSiteLabAssets(): Promise<{ assets: LoadedAssets }> {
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

export const LAB_SITES: { id: string; oz: number; typology: string; secondary?: string }[] = [
  { id: "a", oz: 0, typology: "kampung_tepi_kali" },
  { id: "b", oz: -100, typology: "kampung_sawah_pematang" },
  { id: "c", oz: -200, typology: "kampung_pinggir_rel", secondary: "kampung_sentra_usaha" },
  { id: "d", oz: -300, typology: "kampung_pesisir_nelayan" },
];

/** Shot n (1-based): site = (n-1)>>1; even shots = elevated overview, odd = street level. */
export function labSiteOfShot(shotId: number): number {
  return Math.min(LAB_SITES.length - 1, Math.max(0, (shotId - 1) >> 1));
}

function camForShot(shotId: number): Cam {
  const oz = LAB_SITES[labSiteOfShot(shotId)].oz;
  if (shotId % 2 === 1) return { pos: [0.4, 1.7, oz - 16], look: [0, 1.6, oz + 14], fov: 58, roll: 0 };
  return { pos: [0, 12, oz - 24], look: [2, 0, oz + 2], fov: 68, roll: 0 };
}

export function createSiteLabWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "scratch_sitelab_world";
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });

  const places: { group: THREE.Group; plan: SitePlan }[] = [];
  for (const s of LAB_SITES) {
    const plan = planSite({ tag: `sitelab-${s.id}`, typology: s.typology, secondary: s.secondary, heroSide: "auto" });
    const st = plan.street;
    const street = createVillageStreet({
      key: `lab_${s.id}`,
      assets,
      archetype: st.archetype,
      seed: st.seed,
      lengthM: st.lengthM,
      alleyWidthM: st.alleyWidthM,
      layout: st.layout as never,
      bendDir: st.bendDir,
      edgeLeft: st.edgeLeft as never,
      edgeRight: st.edgeRight as never,
      reserveHeroLot: { side: st.heroLotSide, z: -4, width: 6.2 },
      site: plan,
    });
    const place = new THREE.Group();
    place.name = `lab_place_${s.id}`;
    place.position.set(0, 0, s.oz);
    place.add(street.group);
    const lot = street.zoning.heroLots[0];
    if (lot) {
      const warung = createJavaneseWarungSaung({ key: `lab_warung_${s.id}`, assets, title: "WARUNG", subtitle: plan.typology.toUpperCase().slice(0, 18), signStyle: "spanduk_warung" });
      warung.group.position.set(...lot.pos);
      warung.group.rotation.y = lot.rotY;
      place.add(warung.group);
    }
    place.add(
      createHorizonEnvironment({
        key: `lab_hor_${s.id}`,
        biome: "forest_valley",
        assets,
        center: [0, 0, 0],
        baseY: -0.18,
        outerRadius: 200,
        setting: plan.summary,
        farField: { theme: plan.farField.theme as never, landmarks: plan.farField.landmarks as never },
      }),
    );
    root.add(place);
    places.push({ group: place, plan });
  }

  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const active = labSiteOfShot(shotId);
    places.forEach((p, i) => {
      p.group.visible = i === active;
    });
    const camSpec = camForShot(shotId);
    applyPBRShotLighting(sky, shotId, "day", camSpec, cam, scene, { sunAz: 18, sunEl: 15, gl, hdriTex: assets.hdris.morning });
    return camSpec.look;
  };

  return { root, update };
}
