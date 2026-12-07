// Universal L1 Horizon Grounding & Far Environment Engine.
// Eliminates "floating island / sky under terrain" look on all outdoor PBR shots by extending
// terrain, treeline/ridge silhouettes, and multi-tier city districts continuously out to the fog horizon (>= 200m).
import * as THREE from "three";
import { LoadedAssets } from "./assets";
import { V3 } from "./camera";
import { makePBRMat } from "./pbr";
import { boxGeo, V } from "./props";
import type { KeepOutZone } from "./keepOut";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { FarFieldOpts, FarFieldTheme, createFarField, inferFarFieldTheme } from "./farField";

export type HorizonBiome = "forest_valley" | "urban_district" | "suburban_rail" | "coastal_bay";

export interface HorizonOpts {
  key: string;
  biome: HorizonBiome;
  assets: LoadedAssets;
  /** Optional world-space [x, y, z] origin for this horizon ring (default [0, 0, 0]). Match location center when staging outside origin! */
  center?: V3;
  /** Y elevation of distant surrounding terrain base (default -0.18; e.g. -9.0 below elevated rooftops). */
  baseY?: number;
  /** Inner radius (meters) kept open around local center for forest_valley / suburban_rail rings. */
  innerClearR?: number;
  /** Outer radius (meters) of ground plane — must reach fog saturation (>= 180m). Default 220m. */
  outerRadius?: number;
  groundColor?: string;
  ridgeColor?: string;
  foliageColor?: string;
  /** Optional safe half-width corridor along X (e.g. for rail tracks/park paths extending far). */
  corridorHalfW?: number;
  /** Optional corridor extension along Z so tracks/trails don't terminate mid-frame. */
  extendTrackAlongZ?: boolean;
  /** True when exterior scenes have warm practical night/dusk streetlights on distant buildings. */
  warmCityLights?: boolean;
  /**
   * Keep-out zones (Stage 4, S4d — L088) in WORLD coordinates: horizon
   * trees / shrubs whose world position (local + `center`) falls inside
   * one are SKIPPED, not planted. With the default centre the trees sit
   * 22 m+ out, so normally nothing is skipped — the guard exists for
   * horizon rings centred near a street / staging area, where the old
   * code (guard L039, buildings only) let trees and shrubs invade the
   * street corridor. Omit = legacy behaviour.
   */
  keepOut?: Array<Pick<KeepOutZone, "xMin" | "xMax" | "zMin" | "zMax"> & Partial<KeepOutZone>>;
  /**
   * L122 — the story's place in plain words ("kampung dengan kolam", "sawah dekat sungai", "pasar kota").
   * Picks the far-field silhouette THEME (roofs/palms/bamboo/saung/stilt houses/shophouses ...) so the
   * far background shows the right place instead of an empty fog wall. Prefer an explicit
   * `farField.theme`; with neither, the biome default applies (generic kampung), which the
   * `qa_far_field.mjs` gate flags as a warning for new episodes.
   */
  setting?: string;
  /** Far-field silhouette layer (default ON). `false` is forbidden for new episodes (gate FAR_FIELD_DISABLED). */
  farField?: false | FarFieldOpts;
}

function detRand(i: number, k: number, seed = 17): number {
  const v = Math.sin((i + seed) * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Generates a continuous 360-degree far-horizon environment extending >= 200m so outdoor camera
 * sightlines never terminate abruptly against bright sky/clouds.
 */
export function createHorizonEnvironment(opts: HorizonOpts): THREE.Group {
  const {
    key,
    biome,
    baseY = biome === "urban_district" ? -9.0 : -0.18,
    innerClearR = biome === "urban_district" ? 10 : 18,
    outerRadius = 220,
    groundColor = biome === "urban_district" ? "#3c4147" : biome === "suburban_rail" ? "#4b5442" : "#445735",
    ridgeColor = biome === "urban_district" ? "#49525e" : "#344536",
    foliageColor = "#3b5431",
    corridorHalfW = 4.2,
    extendTrackAlongZ = false,
    warmCityLights = false,
    center = [0, 0, 0],
    keepOut = [],
    setting,
    farField,
  } = opts;

  // Stage 4 (S4d): keep-out guard for the far scatter — a tree / shrub
  // whose WORLD position (local + centre) falls in a keep-out zone is
  // skipped. The corridor guards below stay (they are the local
  // road/track rule); this is the street-level rule on top of them.
  const inKeepOut = (x: number, z: number): boolean =>
    keepOut.some((k) => x >= k.xMin && x <= k.xMax && z >= k.zMin && z <= k.zMax);

  const g = new THREE.Group();
  g.position.set(center[0], center[1], center[2]);

  // 1. Continuous outer ground skirt out to `outerRadius` (leaves central arena open if groundColor differs, or underlays completely below baseY)
  const skirtMat = makePBRMat({
    key: `hz_sk_${key}`,
    color: groundColor,
    roughness: 0.96,
    metalness: 0.0,
  });
  const groundDisc = new THREE.Mesh(new THREE.CircleGeometry(outerRadius, 48), skirtMat);
  groundDisc.rotation.x = -Math.PI / 2;
  groundDisc.position.set(0, baseY - 0.06, -15);
  groundDisc.receiveShadow = true;
  g.add(groundDisc);

  // 2. Distant rolling hills / atmospheric mountain ridges encircling 360° (r = 115m .. 195m)
  const hillGeo = new THREE.SphereGeometry(1, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const hillMatA = makePBRMat({ key: `hz_ha_${key}`, color: ridgeColor, roughness: 0.95 });
  const hillMatB = makePBRMat({
    key: `hz_hb_${key}`,
    color: new THREE.Color(ridgeColor).offsetHSL(0.01, -0.04, -0.05).getStyle(),
    roughness: 0.95,
  });
  const hillCount = 16;
  for (let i = 0; i < hillCount; i++) {
    const a = (i / hillCount) * Math.PI * 2 + detRand(i, 1, 31) * 0.16;
    const dist = 128 + detRand(i, 2, 31) * 52;
    const sx = 46 + detRand(i, 3, 31) * 34;
    const sy = (biome === "urban_district" ? 12 : 16) + detRand(i, 4, 31) * 18;
    const sz = 36 + detRand(i, 5, 31) * 28;
    const hMesh = new THREE.Mesh(hillGeo, i % 2 === 0 ? hillMatA : hillMatB);
    hMesh.scale.set(sx, sy, sz);
    hMesh.position.set(Math.cos(a) * dist, baseY - 0.8, Math.sin(a) * dist - 18);
    hMesh.rotation.y = -a;
    hMesh.receiveShadow = true;
    g.add(hMesh);
  }

  // 3. Biome-specific mid-far architectural & woodland enclosure (r = innerClearR .. 92m)
  if (biome === "forest_valley" || biome === "suburban_rail") {
    // [F758_CANOPY] (L-MUS-010): the canopy was a SINGLE smooth sphere —
    // at 30-50 m it reads as a giant dark ball, not a tree (mau-uduk-gak
    // f758: the thin dark trunk vanishes against the hill, so the sphere
    // floats). A 3-lobed cluster breaks the perfect-ball silhouette; the
    // trunk is thickened so it reads at distance. Gate: qa_wide_readability
    // [CANOPY_BALL] (vertex-radius spread of the real canopy geometry).
    const canopyGeo = mergeGeometries([
      new THREE.SphereGeometry(1.15, 9, 7).scale(1.0, 1.05, 1.0).translate(0, 1.65, 0),
      new THREE.SphereGeometry(0.8, 8, 6).scale(1.0, 0.9, 1.0).translate(0.85, 1.15, 0.25),
      new THREE.SphereGeometry(0.7, 8, 6).scale(1.0, 0.9, 1.0).translate(-0.8, 1.25, -0.2),
    ], false);
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.28, 1.15, 6);
    trunkGeo.translate(0, 0.57, 0);
    const leafMat = makePBRMat({ key: `hz_lf_${key}`, color: foliageColor, roughness: 0.88 });
    const trunkMat = makePBRMat({ key: `hz_tr_${key}`, color: "#4d392a", roughness: 0.92 });

    const treeSpecs: Array<{ x: number; z: number; s: number; sy: number; ry: number }> = [];
    for (let i = 0; i < 150; i++) {
      const a = detRand(i, 1, 53) * Math.PI * 2;
      const r = innerClearR + 4 + Math.pow(detRand(i, 2, 53), 0.72) * 74;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 18;
      // L122 bug fix: the scatter ring is centred on (0, -18) but `innerClearR` was only ever applied
      // to THAT centre, so a scaled tree could land 4 m from the stage (a shipped episode had a giant tree behind the
      // pond). Clear the real stage disc (local origin) as well.
      if (Math.hypot(x, z) < innerClearR + 4) continue;
      // Preserve foreground road/track corridor open near center
      if (Math.abs(x) < corridorHalfW + 1.8 && z > -105 && z < 28) continue;
      // Stage 4 (S4d): never plant a horizon tree inside a keep-out zone
      // (world coordinates = local + centre).
      if (inKeepOut(x + center[0], z + center[2])) continue;
      treeSpecs.push({
        x,
        z,
        s: 2.1 + detRand(i, 3, 53) * 2.4,
        sy: 1.8 + detRand(i, 4, 53) * 2.1,
        ry: detRand(i, 5, 53) * Math.PI * 2,
      });
    }
    if (treeSpecs.length > 0) {
      const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeSpecs.length);
      const canopies = new THREE.InstancedMesh(canopyGeo, leafMat, treeSpecs.length);
      canopies.castShadow = canopies.receiveShadow = true;
      const dummy = new THREE.Object3D();
      const tint = new THREE.Color();
      treeSpecs.forEach((t, idx) => {
        dummy.position.set(t.x, baseY - 0.05, t.z);
        dummy.rotation.set(0, t.ry, 0);
        dummy.scale.set(t.s, t.sy, t.s);
        dummy.updateMatrix();
        trunks.setMatrixAt(idx, dummy.matrix);
        canopies.setMatrixAt(idx, dummy.matrix);
        tint.set(foliageColor).offsetHSL((detRand(idx, 6, 7) - 0.5) * 0.04, 0, (detRand(idx, 7, 7) - 0.5) * 0.08);
        canopies.setColorAt(idx, tint);
      });
      trunks.instanceMatrix.needsUpdate = true;
      canopies.instanceMatrix.needsUpdate = true;
      if (canopies.instanceColor) canopies.instanceColor.needsUpdate = true;
      g.add(trunks, canopies);
    }

    // Mid-distance vegetated berms closing gaps under distant tree trunks
    const shrubBandMat = makePBRMat({
      key: `hz_sb_${key}`,
      color: new THREE.Color(foliageColor).offsetHSL(0, -0.05, -0.06).getStyle(),
      roughness: 0.94,
    });
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      const r = 46 + (i % 3) * 14;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 18;
      if (Math.abs(x) < corridorHalfW + 3.0 && z > -65 && z < 20) continue;
      // Stage 4 (S4d): same keep-out guard as the trees above.
      if (inKeepOut(x + center[0], z + center[2])) continue;
      const mound = new THREE.Mesh(hillGeo, shrubBandMat);
      mound.scale.set(14 + (i % 3) * 4, 2.6 + (i % 2) * 1.4, 10 + (i % 4) * 3);
      mound.position.set(x, baseY - 0.2, z);
      g.add(mound);
    }
  }

  if (biome === "urban_district" || biome === "suburban_rail") {
    const bCols = ["#5e6670", "#6e655e", "#4e5863", "#786f65", "#565d66"];
    const roofCol = "#3c4148";
    const bMats = bCols.map((c, idx) => makePBRMat({ key: `hz_bm_${key}_${idx}`, color: c, roughness: 0.88 }));
    const roofM = makePBRMat({ key: `hz_rm_${key}`, color: roofCol, roughness: 0.92 });
    const winMat = warmCityLights
      ? new THREE.MeshBasicMaterial({ color: "#e8bf74" })
      : makePBRMat({ key: `hz_wm_${key}`, color: "#364452", roughness: 0.5 });

    const count = biome === "urban_district" ? 54 : 20;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + detRand(i, 1, 89) * 0.12;
      const ringR = biome === "urban_district"
        ? 11 + detRand(i, 2, 89) * 76
        : 24 + detRand(i, 2, 89) * 60;
      const x = Math.cos(a) * ringR;
      const z = Math.sin(a) * ringR - 14;
      // Footprint dimensions FIRST: the corridor guard below must test the
      // building's footprint, not its centre (see L039).
      const w = 5.5 + detRand(i, 3, 89) * 6.5;
      const d = 5.5 + detRand(i, 4, 89) * 6.5;
      const h = biome === "urban_district"
        ? 5.2 + detRand(i, 5, 89) * 10.8 // Lower & varied buildings visible below & alongside rooftop horizon
        : 3.4 + detRand(i, 5, 89) * 3.8;
      // [L039] Footprint-aware corridor guard: NEVER place a horizon building
      // whose FOOTPRINT overlaps the street/track corridor (|x| < 5.2 urban,
      // 11.5 rail, z -75..22). The old centre-only test (|x| < 5.2) let wide
      // buildings straddle the corridor — e.g. ep07 b8 (i=8, centre x=6.24,
      // w=11.6) spanned x 0.44..12.04 and hid house #9's dressed side behind
      // a blank grey wall. Skipping (not repositioning) keeps every other
      // building's deterministic detRand placement byte-identical.
      const corridorHalfW = biome === "suburban_rail" ? 11.5 : 5.2;
      const footprintInCorridor =
        Math.abs(x) - w / 2 < corridorHalfW && z + d / 2 > -75 && z - d / 2 < 22;
      if (footprintInCorridor) continue;

      const b = new THREE.Mesh(boxGeo(V(-w / 2, baseY, -d / 2), V(w / 2, baseY + h, d / 2), 0, false), bMats[i % bMats.length]);
      b.position.set(x, 0, z);
      b.castShadow = b.receiveShadow = true;
      const cap = new THREE.Mesh(boxGeo(V(-w / 2 - 0.1, baseY + h, -d / 2 - 0.1), V(w / 2 + 0.1, baseY + h + 0.25, d / 2 + 0.1), 0, true), roofM);
      cap.position.set(x, 0, z);
      g.add(b, cap);

      if (warmCityLights && i % 2 === 0) {
        const strip = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.55, 0.22), winMat);
        strip.position.set(x, baseY + h * 0.65, z + d * 0.5 + 0.03);
        g.add(strip);
      }
    }
  }

  // 4. Long corridor extension for railroads/paths out to far fog (`-140m`)
  if (extendTrackAlongZ) {
    const extBallastMat = makePBRMat({ key: `hz_eb_${key}`, color: "#6e685f", roughness: 0.96 });
    const extSteelMat = makePBRMat({ key: `hz_es_${key}`, color: "#858d94", roughness: 0.35, metalness: 0.8 });
    const farBallast = new THREE.Mesh(boxGeo(V(-1.35, baseY + 0.18, -145), V(1.35, baseY + 0.3, -25), 0, false), extBallastMat);
    farBallast.receiveShadow = true;
    g.add(farBallast);
    for (const rx of [-0.56, 0.56]) {
      const rFar = new THREE.Mesh(boxGeo(V(rx - 0.045, baseY + 0.3, -145), V(rx + 0.045, baseY + 0.4, -25), 0, false), extSteelMat);
      g.add(rFar);
    }
  }

  // 5. L122 far-field silhouettes (default ON): readable place-specific skyline in every direction,
  // tinted to the live fog by `toneFarField()` so it survives mist / rain / night.
  if (farField !== false) {
    const ff = farField ?? {};
    const fallbackTheme: FarFieldTheme = biome === "urban_district" ? "pasar_kota" : biome === "coastal_bay" ? "pesisir" : "kampung";
    const theme = ff.theme ?? inferFarFieldTheme(setting, fallbackTheme);
    g.add(
      createFarField({
        ...ff,
        key,
        theme,
        centerWorld: [center[0], center[1], center[2]],
        baseY,
        keepOut,
        corridorHalfW: Math.max(corridorHalfW, 6.5),
        density: ff.density ?? (biome === "urban_district" ? 0.7 : 1),
      }),
    );
  }

  return g;
}
