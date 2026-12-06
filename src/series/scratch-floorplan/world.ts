// scratch-floorplan — POSITIVE CONTROL harness for SitePlan v2 + the
// floor-plan gate (DESIGN.md §9.9). NOT an episode: no Root registration,
// no voice, no render. Minimal dead-end street (kampung_pinggir_rel,
// hero lot left z=-9.5, staging north, vista x=-8) with the 3 plan
// signatures + warm/cool light pair as visible objects, so the gates
// replay real geometry instead of passing on an empty model.
//
// Geometry literals below are VERBATIM from SITE_PLAN.md (rolled by
// scripts/plan_site.mjs, tag rel-buntu-7) — qa_site_plan replays them.
import * as THREE from "three";
import { createVillageStreet, createModularBuilding } from "../../core/architecture";
import { createHorizonEnvironment } from "../../core/horizon";
import { Cam, V3 } from "../../core/camera";
import { StoryWorld } from "../../core/ShortComposition";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { SITE_PLAN } from "./site";

/** Hero stall front (the camera subject): 0.4 m east of the lapak counter face. */
export const HERO_LOOK: V3 = [-3.6, 1.35, -9.5];
/** Hero lot centre (left side, z=-9.5) — from the street builder's zoning. */
export const HERO_LOT_POS: V3 = [-5.1, 0, -9.5];

const MAT = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.9 });

export function createScratchFloorplanWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "scratch_floorplan_world";
  const assets = { hdris: {}, pbr: {}, glbs: {} };
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });

  root.add(
    createHorizonEnvironment({
      key: "sf_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -8],
      baseY: -0.18,
      outerRadius: 200,
      setting: "kampung pinggir rel",
      farField: { theme: "pasar_kota", landmarks: ["tower_bts", "antena_tv", "cerobong"] },
    }),
  );

  // 1. SitePlan v2 dead-end street — literals VERBATIM from SITE_PLAN.md.
  const street = createVillageStreet({
    key: "street_scratch_floorplan",
    assets,
    archetype: "ks_kampung_pinggir_rel_12188",
    seed: 112188,
    lengthM: 48,
    alleyWidthM: 3.5,
    layout: "dead_end",
    edgeLeft: "houses",
    edgeRight: "rel",
    reserveHeroLot: { side: "left", z: -9.5, width: 6.2 },
    site: SITE_PLAN, // palette, house grammar, plot rhythm (setbacks / yards / fences) come from here
  });
  root.add(street.group);

  // 2. Vista house closing the north end, off-centre by design (never x=0).
  const vistaHouse = createModularBuilding({
    key: "sf_vista",
    kind: "house_limasan",
    assets,
    seed: 777,
    wallCol: "#e2d3b8",
    accentCol: "#694a30",
    roofCol: "#b25e3c",
    posterLines: ["LAPAK KOPI", "REL 05"],
    sideDetail: "both",
  });
  vistaHouse.position.set(-8, 0, -29); // vista house closing the north end (off-centre by design — never x=0)
  vistaHouse.rotation.y = 0;
  root.add(vistaHouse);

  // 3. Signatures — real, visible set pieces, each a group at the origin
  //    whose meshes carry world coordinates (the qa_geometry raw-mesh
  //    replay reads `const x = new THREE.Mesh(...)` + `x.position.set(...)`).
  // sig_jemuran_di_pagar_rel — clothesline along the rail fence (east side).
  const sig_jemuran_di_pagar_rel = new THREE.Group();
  sig_jemuran_di_pagar_rel.name = "sig_jemuran_di_pagar_rel";
  const jemurPoleA = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), MAT("#5a4632"));
  jemurPoleA.position.set(5.5, 1.1, -6);
  const jemurPoleB = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), MAT("#5a4632"));
  jemurPoleB.position.set(5.5, 1.1, -2);
  const jemurLine = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 4.0), MAT("#3a3230"));
  jemurLine.position.set(5.5, 2.0, -4);
  const jemurCloth1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.5), MAT("#c96a3b"));
  jemurCloth1.position.set(5.5, 1.6, -5);
  const jemurCloth2 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.5), MAT("#3f6d8e"));
  jemurCloth2.position.set(5.5, 1.6, -4);
  const jemurCloth3 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.7, 0.5), MAT("#d8c9a8"));
  jemurCloth3.position.set(5.5, 1.6, -3);
  sig_jemuran_di_pagar_rel.add(jemurPoleA, jemurPoleB, jemurLine, jemurCloth1, jemurCloth2, jemurCloth3);
  root.add(sig_jemuran_di_pagar_rel);

  // sig_palang_perlintasan_kecil — small crossing barrier by the rail,
  // south end, clear of the turnaround camera (S4 sits at x=0).
  const sig_palang_perlintasan_kecil = new THREE.Group();
  sig_palang_perlintasan_kecil.name = "sig_palang_perlintasan_kecil";
  const palangPostA = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.0, 8), MAT("#8e2f26"));
  palangPostA.position.set(4.8, 1.0, 15);
  const palangPostB = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.0, 8), MAT("#8e2f26"));
  palangPostB.position.set(4.8, 1.0, 18);
  const palangArm = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 3.2), MAT("#e8e0cc"));
  palangArm.position.set(4.8, 1.9, 16.5);
  sig_palang_perlintasan_kecil.add(palangPostA, palangPostB, palangArm);
  root.add(sig_palang_perlintasan_kecil);

  // sig_lapak_terpal_biru — the hero stall on the reserved left lot:
  // counter + blue tarp roof on poles. Front (street-facing) face at x=-4.0;
  // cameras look at HERO_LOOK, 0.4 m east of that face.
  const sig_lapak_terpal_biru = new THREE.Group();
  sig_lapak_terpal_biru.name = "sig_lapak_terpal_biru";
  const lapakCounter = new THREE.Mesh(new THREE.BoxGeometry(2.2, 1.0, 1.2), MAT("#7a5230"));
  lapakCounter.position.set(-5.1, 0.5, -9.5);
  const lapakRoof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 1.8), MAT("#2f5d8a"));
  lapakRoof.position.set(-5.1, 2.2, -9.5);
  const lapakPole1 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), MAT("#5a4632"));
  lapakPole1.position.set(-4.0, 1.1, -10.1);
  const lapakPole2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), MAT("#5a4632"));
  lapakPole2.position.set(-4.0, 1.1, -8.9);
  const lapakPole3 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), MAT("#5a4632"));
  lapakPole3.position.set(-6.2, 1.1, -10.1);
  const lapakPole4 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 8), MAT("#5a4632"));
  lapakPole4.position.set(-6.2, 1.1, -8.9);
  sig_lapak_terpal_biru.add(lapakCounter, lapakRoof, lapakPole1, lapakPole2, lapakPole3, lapakPole4);
  root.add(sig_lapak_terpal_biru);

  // 4. Light pair (SitePlan v2, P7) — both as visible objects.
  // light_warm_lampu_warung: warm yellow warung lamp on the lot's north edge.
  const light_warm_lampu_warung = new THREE.Group();
  light_warm_lampu_warung.name = "light_warm_lampu_warung";
  const warmPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), MAT("#4a4038"));
  warmPole.position.set(-4.5, 1.3, -12.5);
  const warmLamp = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.35), MAT("#ffb84d"));
  warmLamp.position.set(-4.5, 2.7, -12.5);
  light_warm_lampu_warung.add(warmPole, warmLamp);
  root.add(light_warm_lampu_warung);
  // light_cool_langit_senja: cool blue dusk lantern on the rail side, north.
  const light_cool_langit_senja = new THREE.Group();
  light_cool_langit_senja.name = "light_cool_langit_senja";
  const coolPole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.6, 8), MAT("#4a4038"));
  coolPole.position.set(4.2, 1.3, -16);
  const coolLamp = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.3, 0.35), MAT("#7a9cc6"));
  coolLamp.position.set(4.2, 2.7, -16);
  light_cool_langit_senja.add(coolPole, coolLamp);
  root.add(light_cool_langit_senja);

  const SHOT_LOOKS: Record<number, V3> = {
    1: [-3.6, 1.35, -9.5],
    2: [-3.6, 1.3, -9.5],
    3: [-3.6, 1.4, -9.5],
    4: [0, 1.4, -2],
    5: [-3.6, 1.3, -9.5],
    6: [-3.6, 1.5, -9.5],
  };
  const update = (shotId: number, frame: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): V3 => {
    const look = SHOT_LOOKS[shotId] ?? HERO_LOOK;
    const camSpec: Cam = { pos: [0, 1.8, -14], look, fov: 50, roll: 0 };
    applyPBRShotLighting(sky, shotId, "golden", camSpec, cam, scene, { sunAz: 18, sunEl: 15, gl });
    return look;
  };

  return { root, update };
}
