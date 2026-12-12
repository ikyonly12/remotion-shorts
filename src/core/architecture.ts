// Modular Non-Hardcoded Indonesian Regional Village & Building Architecture Generator (v3.0).
// Eliminates repetitive identical houses across streets & episodes by providing:
//   - 5 Regional Village Archetypes (gang_padat_kota, kampung_jawa_tradisional, perumahan_lama_80an,
//     kampung_pesisir_panggung, desa_lereng_gunung)
//   - 6 Distinct Modular Building Types (1F classic roster, 2F kontrakan, limasan Jawa, wooden stilt,
//     warung shophouse, corner kiosk) with seeded widths/heights/roofs/numbers/posters/drop-wires
//   - Seamless streetscape (damaged concrete / mossy gutter / house footbridges / coiled fiber cables /
//     blue water gallons / shoe racks) + automatic CC0 Poly Haven glTF prop scattering!
import * as THREE from "three";
import { LoadedAssets, repPBR } from "./assets";
import { placeCC0Model } from "./glbRegistry";
import { NOINK } from "./ink";
import { canvasToPBRMaps, makePBRMat } from "./pbr";
import { facadeHD, planksHD, rep, roof } from "./paint";
import { boxGeo, quad, V } from "./props";
import { SignStyle, signBoardTex, tileWallHD } from "./textures";
import { addUtilityCableBundle } from "./dressing";
import { SurfaceZone } from "./propContract";
import { SurfaceRegistry, createSurfaceRegistry } from "./surfaceRegistry";
import { createWaterFeature } from "./water";
import { KeepOutZone, computeStreetKeepOutZones, doorKeepOutZone } from "./keepOut";
import { filterPlantSpecs } from "./plantSpecies";
import { DEFAULT_GRAMMAR_MIX, HouseSpec, createGrammarHouse, hashRand, rollHouseSpec } from "./houseGrammar";
import { EdgeKind, EdgePlan, FenceKind, YardKind, computeEdgePlan, createEdgeRow, createYard } from "./frontage";
import { weightedPick } from "./typologies";
import type { SitePlan } from "./sitePlan";

/** Re-exported so headless gates (`qa_world_audit.mjs` → `replayStreets`) can compute keep-out zones from a replayed surface plan without importing a second module. */
export { computeStreetKeepOutZones } from "./keepOut";

export type VillageArchetype =
  | "gang_padat_kota"
  | "kampung_jawa_tradisional"
  | "perumahan_lama_80an"
  | "kampung_pesisir_panggung"
  | "desa_lereng_gunung"
  | (string & {});

export interface StreetPaletteSpec {
  walls: string[];
  accents: string[];
  roofs: string[];
  kinds: BuildingKind[];
  roadPbr: string;
  roadCol: string;
  defaultWidthM: number;
  openGardenChance: number;
  groundCol?: string;
  /** Custom poster text on roadside walls, or `null` to omit residential ronda posters (e.g. commercial/roadside corridors). */
  posterLines?: [string, string] | null;
}

export type BuildingKind =
  | "house_1f_classic"
  | "house_2f_kontrakan"
  | "house_2f_balkon"
  | "house_perumahan_kluster"
  | "house_limasan"
  | "house_stilt_wood"
  | "warung_shophouse"
  | "corner_kiosk"
  /** L124: house assembled by `houseGrammar.ts` from the site's grammar mix (ground / stilt variant). */
  | "house_grammar"
  | "house_grammar_stilt";

/**
 * Stage 5 (S9a/S9b) — an archetype is a STRUCTURE, not a palette (audit
 * M9). Before this stage an archetype only picked colours + house kinds
 * (`ARCHETYPE_PALETTES`): ep09's `kampung_pesisir_panggung` changed the
 * road texture and `openGardenChance` and nothing else — a "pesisir"
 * with no sea, a plank deck under heavy brick houses, a floating
 * village that reads as a mistake (audit J6). Every archetype now
 * declares what it IS, geometrically:
 *
 * - `terrain`: `"flat"` (ordinary street) | `"stilt_deck"` (the whole
 *   street is a raised plank deck over water — houses MUST be stilt
 *   houses, a heavy brick house on a deck is a contradiction) |
 *   `"slope"` (hillside: the uphill house row steps up in terraces) |
 *   `"narrow"` (dense urban alley: carriageway clamped to ≤3.2 m,
 *   two-storey shophouses).
 * - `houseKinds`: the ONLY street-built house kinds this structure can
 *   carry. A palette (built-in or bespoke `customPalette`, L089) whose
 *   `kinds` list anything else is rejected — by the builder
 *   (`[ARCHETYPE_STRUCTURE]`, thrown) and by the preflight gate
 *   (`qa_archetype.mjs`, `[ARCHETYPE_HOUSE_MISMATCH]`). Episode-built
 *   hero buildings (a warung on its own lot) are NOT street-built and
 *   are judged by the set-logic gate instead.
 * - `requiresWater`: `"sea"` (pesisir) | `"river"` | `null`. The builder
 *   constructs the water itself (a pesisir street BUILDS its sea — it
 *   cannot exist without one) and registers it as a `water` zone; the
 *   gate separately fails a `coastal_bay` horizon with no sea anywhere
 *   (`[ARCHETYPE_COASTAL_NO_SEA]`).
 * - `features`: the structural set-pieces the builder constructs for
 *   this terrain (recorded on `group.userData.archetypeStructure` and
 *   asserted headlessly by the gate — if the code that builds them is
 *   ever deleted, the gate fails instead of silently shipping a flat
 *   street).
 */
export type ArchetypeTerrain = "flat" | "stilt_deck" | "slope" | "narrow";

export interface ArchetypeStructure {
  terrain: ArchetypeTerrain;
  houseKinds: BuildingKind[];
  requiresWater: "sea" | "river" | null;
  features: string[];
}

/** Heavy ground-based house kinds — they need solid earth under them, never a stilt deck. */
export const HEAVY_GROUND_KINDS: BuildingKind[] = [
  "house_1f_classic",
  "house_2f_kontrakan",
  "house_2f_balkon",
  "house_perumahan_kluster",
  "house_limasan",
  "warung_shophouse",
  "corner_kiosk",
  "house_grammar",
];

/** The only kind that may stand on a stilt deck: a house built on stilts. */
export const STILT_KINDS: BuildingKind[] = ["house_stilt_wood", "house_grammar_stilt"];

/**
 * Structural identity of every built-in archetype (S9a). A bespoke
 * archetype id (L089) falls back to the flat structure — it must still
 * declare its own structure explicitly if it wants sea / slope / narrow
 * (see `defineBespokeStreetSetting` + the skill rule; the gate fails a
 * bespoke coastal setting with no sea the same way).
 */
export const ARCHETYPE_STRUCTURES: Record<string, ArchetypeStructure> = {
  gang_padat_kota: {
    terrain: "narrow",
    houseKinds: ["house_2f_balkon", "house_2f_kontrakan", "warung_shophouse", "house_1f_classic", "house_perumahan_kluster", "house_grammar"],
    requiresWater: null,
    features: ["narrow_alley", "two_storey_ruko"],
  },
  kampung_jawa_tradisional: {
    terrain: "flat",
    houseKinds: ["house_limasan", "house_1f_classic", "warung_shophouse", "corner_kiosk", "house_grammar"],
    requiresWater: null,
    features: [],
  },
  perumahan_lama_80an: {
    terrain: "flat",
    houseKinds: ["house_perumahan_kluster", "house_2f_balkon", "house_1f_classic", "corner_kiosk", "house_grammar"],
    requiresWater: null,
    features: [],
  },
  kampung_pesisir_panggung: {
    terrain: "stilt_deck",
    houseKinds: ["house_stilt_wood", "house_grammar_stilt"],
    requiresWater: "sea",
    features: ["sea", "stilt_houses", "pier", "boats"],
  },
  desa_lereng_gunung: {
    terrain: "slope",
    houseKinds: ["house_limasan", "house_stilt_wood", "house_1f_classic", "house_2f_balkon", "corner_kiosk", "house_grammar"],
    requiresWater: null,
    features: ["stepped_terraces", "retaining_walls", "door_steps"],
  },
};

export function resolveArchetypeStructure(archetype: string): ArchetypeStructure {
  return (
    ARCHETYPE_STRUCTURES[archetype] ?? {
      terrain: "flat",
      houseKinds: [...HEAVY_GROUND_KINDS, ...STILT_KINDS],
      requiresWater: null,
      features: [],
    }
  );
}

/**
 * Validate a resolved street palette against its archetype's structure
 * (S9b). Returns the offending kinds (empty = consistent). The builder
 * throws on a non-empty result; the preflight gate reports it as
 * `[ARCHETYPE_HOUSE_MISMATCH]` without building anything.
 */
export function archetypeHouseMismatches(archetype: string, kinds: BuildingKind[]): BuildingKind[] {
  const allowed = new Set(resolveArchetypeStructure(archetype).houseKinds);
  return kinds.filter((k) => !allowed.has(k));
}

/**
 * Maximum street-built house width in metres, over all kinds
 * (`createModularBuilding`): `house_perumahan_kluster` 6.0 + 1.4 = 7.4 m
 * (two-floor 5.6 + 1.4 = 7.0, the rest ≤ 6.2, kiosk ≤ 4.0). The hero-lot
 * reservation trigger MUST use at least this (see the lot loop below):
 * the old hardcoded 2.6 m let a house starting just before the lot span
 * 1.62 m INTO it (Stage 5 titipan — the audit's ep09 complaint). The
 * same bound also covers a garden gap (max width 6.4 m < 7.4 m).
 */
export const MAX_HOUSE_WIDTH_M = 7.4;

/**
 * Opt-in side dressing for house side walls (L035).
 * Houses are detailed ONLY on the front face by default (L033): the side
 * faces (x=±w/2) are bare plaster. `sideDetail` dresses a side ONLY when an
 * episode opts in — i.e. a camera will actually see it (next to a hero lot,
 * a gap, or a street end). DEFAULT `"none"` adds ZERO meshes, so every
 * shipped episode renders byte-identical. `"left"` = the x=-w/2 face,
 * `"right"` = the x=+w/2 face (as seen from the front); `"both"` = both.
 * At street level prefer `"both"`: left- and right-row houses are mirrored,
 * so a single `"left"`/`"right"` would dress opposite z-facing sides on the
 * two rows — only `"both"` guarantees every camera-facing side is dressed.
 */
export type HouseSideDetail = "none" | "left" | "right" | "both";

function srnd(seed: number, k: number): number {
  const x = Math.sin(seed * 127.1 + k * 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/** Transparent-wire bamboo birdcage (no solid opaque cylinder!). */
export function createDetailedBirdcage(key: string): THREE.Group {
  const g = new THREE.Group();
  const woodM = makePBRMat({ key: `bc_w_${key}`, color: "#9c7242", roughness: 0.78 });
  const barM = makePBRMat({ key: `bc_b_${key}`, color: "#b68c54", roughness: 0.72 });
  const birdM = makePBRMat({ key: `bc_bd_${key}`, color: "#d9b438", roughness: 0.62 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.15, 0.06, 12), woodM);
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.012, 6, 14), woodM);
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 0.34;
  const midRing = topRing.clone();
  midRing.position.y = 0.18;
  const dome = new THREE.Mesh(new THREE.ConeGeometry(0.165, 0.12, 12), woodM);
  dome.position.y = 0.40;
  const hook = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.14, 6), woodM);
  hook.position.y = 0.50;
  g.add(base, topRing, midRing, dome, hook);

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.32, 4), barM);
    bar.position.set(Math.cos(a) * 0.152, 0.18, Math.sin(a) * 0.152);
    g.add(bar);
  }
  const perch = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.28, 6), woodM);
  perch.rotation.z = Math.PI / 2;
  perch.position.y = 0.13;
  const bird = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), birdM);
  bird.scale.set(1.25, 0.9, 0.85);
  bird.position.set(0, 0.17, 0);
  g.add(perch, bird);
  return g;
}

/** Authentic Indonesian 19L blue water gallon (`galon air mineral`) for lived-in alley porches. */
export function createWaterGallon(key: string): THREE.Group {
  const g = new THREE.Group();
  const jugMat = new THREE.MeshStandardMaterial({
    color: "#3e8ec4",
    roughness: 0.16,
    metalness: 0.05,
    transparent: true,
    opacity: 0.78,
  });
  const capMat = makePBRMat({ key: `gal_c_${key}`, color: "#1d5491", roughness: 0.45 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.34, 14), jugMat);
  body.position.y = 0.17;
  body.castShadow = true;
  const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.135, 0.11, 14), jugMat);
  sh.position.y = 0.395;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.05, 10), capMat);
  neck.position.y = 0.465;
  g.add(body, sh, neck);
  return g;
}

/** Authentic Indonesian utility pole with coiled black fiber-optic loops (`gulungan kabel tiang`). */
export function createIndonesianUtilityPole(opts: {
  key: string;
  assets: LoadedAssets;
  height?: number;
  withStreetLamp?: boolean;
  withCoils?: boolean;
}): { group: THREE.Group; setLampOn: (on: boolean) => void } {
  const { key, assets, height = 6.4, withStreetLamp = true, withCoils = true } = opts;
  const group = new THREE.Group();
  const concMat = makePBRMat({
    key: `ipole_c_${key}`,
    color: "#8f8b82",
    triplet: assets.pbr.concrete_moss ? repPBR(assets.pbr.concrete_moss, 1, 4) : null,
    roughness: 0.9,
  });
  const darkMat = makePBRMat({ key: `ipole_d_${key}`, color: "#25272b", roughness: 0.65, metalness: 0.4 });
  const lampBulbMat = new THREE.MeshBasicMaterial({ color: "#ffe19e" });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.135, height, 12), concMat);
  pole.position.y = height / 2;
  pole.castShadow = pole.receiveShadow = true;
  group.add(pole);

  // Double wooden/metal crossarms + ceramic insulators
  for (const cy of [height - 0.55, height - 1.05]) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.075, 0.075), darkMat);
    arm.position.y = cy;
    arm.castShadow = true;
    group.add(arm);
    for (const ix of [-0.46, -0.18, 0.18, 0.46]) {
      const ins = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.035, 0.08, 8), concMat);
      ins.position.set(ix, cy + 0.06, 0);
      group.add(ins);
    }
  }

  // Iconic Indonesian black coiled fiber-optic loops strapped mid-pole
  if (withCoils) {
    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.24 + i * 0.025, 0.014, 6, 18), darkMat);
      coil.position.set(0.11, height * 0.56 + i * 0.24, 0.05);
      coil.rotation.y = 0.25 * (i - 1);
      coil.castShadow = true;
      group.add(coil);
    }
  }

  let pl: THREE.PointLight | null = null;
  if (withStreetLamp) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, height - 1.45, 0),
      new THREE.Vector3(0.45, height - 1.05, 0),
      new THREE.Vector3(1.18, height - 1.12, 0),
    ]);
    const armPipe = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.026, 8, false), darkMat);
    armPipe.castShadow = true;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.09, 0.20), darkMat);
    head.position.set(1.24, height - 1.14, 0);
    const bulb = new THREE.Mesh(new THREE.PlaneGeometry(0.30, 0.14), lampBulbMat);
    bulb.rotation.x = Math.PI / 2;
    bulb.position.set(1.24, height - 1.19, 0);
    bulb.layers.set(NOINK);
    pl = new THREE.PointLight("#ffd68c", 0, 14, 1.4);
    pl.position.set(1.24, height - 1.35, 0);
    group.add(armPipe, head, bulb, pl);
  }

  const setLampOn = (on: boolean) => {
    lampBulbMat.color.set(on ? "#ffe4a3" : "#787a7e");
    if (pl) pl.intensity = on ? 4.4 : 0;
  };
  return { group, setLampOn };
}

export interface ModularBuildingOpts {
  key: string;
  kind: BuildingKind;
  assets: LoadedAssets;
  seed: number;
  wallCol?: string;
  accentCol?: string;
  roofCol?: string;
  houseNumber?: string;
  posterLines?: string[];
  yearPlaque?: string;
  withNightLamp?: boolean;
  /** Opt-in dressed side wall(s) — see `HouseSideDetail`. Default `"none"`. */
  sideDetail?: HouseSideDetail;
}

/**
 * Generates one of 6 distinct Indonesian building archetypes with seeded proportions,
 * real Poly Haven PBR maps (weathered plaster, mossy brick, planks, corrugated iron, checker tiles),
 * house numbers, concrete ventilation rosters, PLN boxes, wall posters & porches.
 */
export function createModularBuilding(opts: ModularBuildingOpts): THREE.Group {
  const {
    key,
    kind,
    assets,
    seed,
    wallCol = "#d4cbb8",
    accentCol = "#325849",
    roofCol = "#a85c40",
    houseNumber,
    posterLines,
    yearPlaque,
    withNightLamp = false,
    sideDetail = "none",
  } = opts;

  const g = new THREE.Group();
  const r = (k: number) => srnd(seed, k);

  const isTwoFloor = kind === "house_2f_kontrakan" || kind === "house_2f_balkon";
  const w =
    kind === "corner_kiosk"
      ? 3.2 + r(1) * 0.8
      : kind === "house_perumahan_kluster"
        ? 6.0 + r(1) * 1.4
        : isTwoFloor
          ? 5.6 + r(1) * 1.4
          : 4.5 + r(1) * 1.7;
  const h = isTwoFloor ? 6.1 + r(2) * 0.6 : kind === "corner_kiosk" ? 2.9 + r(2) * 0.4 : 3.55 + r(2) * 0.75;
  const d = kind === "corner_kiosk" ? 3.2 : 4.2 + r(3) * 1.1;

  // v3.3: Keep brick rare & intentional (never force dark uniform brick onto every limasan/house!)
  const useBrick = kind !== "house_perumahan_kluster" && kind !== "house_2f_balkon" && r(4) > 0.85;
  const useWoodWall = kind === "house_stilt_wood";
  const wallTri = useWoodWall
    ? assets.pbr.brown_planks_05
    : useBrick
      ? assets.pbr.brick_moss_001 ?? assets.pbr.brick_4
      : r(5) > 0.55
        ? assets.pbr.blue_plaster_weathered ?? assets.pbr.clay_plaster
        : assets.pbr.clay_plaster;

  const wallMat = makePBRMat({
    key: `mb_wl_${key}`,
    color: useWoodWall ? "#c8ab88" : wallCol,
    triplet: wallTri ? repPBR(wallTri, Math.max(1.5, w * 0.38), Math.max(1.2, h * 0.35)) : null,
    roughness: 0.90,
    normalScale: 1.15,
    worldDirt: { bottomY: 0, topY: 1.1, color: "#424a32", strength: 0.38, variation: 0.32 },
  });

  const woodMat = makePBRMat({
    key: `mb_wd_${key}`,
    color: "#6b4a2f",
    triplet: assets.pbr.brown_planks_05 ? repPBR(assets.pbr.brown_planks_05, 1.2, 1.2) : canvasToPBRMaps(`mb_wp_${key}`, rep(planksHD(), 1, 1)),
    roughness: 0.82,
  });
  const metalMat = makePBRMat({ key: `mb_mt_${key}`, color: "#2d3238", roughness: 0.52, metalness: 0.58 });
  const corrMat = makePBRMat({
    key: `mb_cr_${key}`,
    color: kind === "house_stilt_wood" ? accentCol : "#8d959d",
    triplet: assets.pbr.corrugated_iron ? repPBR(assets.pbr.corrugated_iron, 2.2, 1.4) : null,
    roughness: 0.58,
    metalness: 0.42,
  });
  const tileRoofMat = assets.pbr.clay_roof_tiles_02
    ? makePBRMat({ key: `mb_rf_${key}`, color: roofCol, triplet: repPBR(assets.pbr.clay_roof_tiles_02, Math.max(3, Math.round(w * 0.85)), 3), roughness: 0.84, normalScale: 1.4 })
    : makePBRMat({ key: `mb_rfp_${key}`, color: "#cfc5b8", triplet: canvasToPBRMaps(`mb_rft_${key}`, rep(roof(roofCol), 4, 3)), roughness: 0.84 });
  const darkRecess = makePBRMat({ key: `mb_rc_${key}`, color: "#1d2229", roughness: 0.35, metalness: 0.15 });
  const glassWin = new THREE.MeshStandardMaterial({ color: "#3d556b", roughness: 0.12, metalness: 0.25, envMapIntensity: 1.25 });
  const checkerMat = makePBRMat({
    key: `mb_ck_${key}`,
    color: "#e2ddd0",
    triplet: assets.pbr.checkered_pavement_tiles ? repPBR(assets.pbr.checkered_pavement_tiles, Math.max(2, w * 0.5), 1) : null,
    roughness: 0.62,
    worldDirt: { bottomY: 0, topY: 0.55, color: "#3e482e", strength: 0.44 },
  });

  // Elevated stilt base for coastal stilt houses, else mossy concrete plinth
  const baseY = kind === "house_stilt_wood" ? 0.92 : 0.0;
  if (kind === "house_stilt_wood") {
    for (const px of [-w * 0.44, 0, w * 0.44]) {
      for (const pz of [-d + 0.3, -d * 0.5, -0.25]) {
        const stilt = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, baseY + 0.1, 8), woodMat);
        stilt.position.set(px, baseY / 2, pz);
        stilt.castShadow = true;
        g.add(stilt);
      }
    }
    const deck = new THREE.Mesh(boxGeo(V(-w / 2 - 0.1, baseY - 0.12, -d - 0.1), V(w / 2 + 0.1, baseY, 1.05), 0, true), woodMat);
    deck.castShadow = deck.receiveShadow = true;
    g.add(deck);
    // Wooden entry steps
    for (let s = 0; s < 3; s++) {
      const step = new THREE.Mesh(boxGeo(V(-0.55, s * 0.28, 1.05 + (2 - s) * 0.24), V(0.55, (s + 1) * 0.28, 1.30 + (2 - s) * 0.24), 0, true), woodMat);
      step.castShadow = step.receiveShadow = true;
      g.add(step);
    }
  } else {
    const plinth = new THREE.Mesh(
      boxGeo(V(-w / 2 - 0.04, 0, -d - 0.04), V(w / 2 + 0.04, 0.34, 0.06), 0, true),
      makePBRMat({ key: `mb_pl_${key}`, color: "#807e76", triplet: assets.pbr.concrete_moss ? repPBR(assets.pbr.concrete_moss, 2, 0.6) : null, roughness: 0.92 }),
    );
    plinth.castShadow = plinth.receiveShadow = true;
    g.add(plinth);
  }

  // Main building volume
  const body = new THREE.Mesh(boxGeo(V(-w / 2, baseY, -d), V(w / 2, baseY + h, 0), 0, true), wallMat);
  body.castShadow = body.receiveShadow = true;
  g.add(body);

  // Subtle front plaster detail overlay (non-uniform weathered texture)
  const facAlb = facadeHD(`mb_f_${key}`, w, h, { wall: wallCol, shutter: accentCol, door: false, timber: kind === "house_limasan", brick: useBrick });
  const frontSkin = new THREE.Mesh(
    quad(V(-w / 2, baseY, 0.012), V(w / 2, baseY, 0.012), V(w / 2, baseY + h, 0.012), V(-w / 2, baseY + h, 0.012)),
    makePBRMat({ key: `mb_fs_${key}`, color: "#ece4d6", triplet: canvasToPBRMaps(`mb_fm_${key}`, facAlb, { bumpStrength: 1.8 }), roughness: 0.89, worldDirt: { bottomY: baseY, topY: baseY + 1.1, strength: 0.45 } }),
  );
  frontSkin.receiveShadow = true;
  g.add(frontSkin);

  // Lower ceramic tile dado band (`keramik catur bawah tembok` like ref_01/04/09!)
  if (kind === "house_1f_classic" || kind === "house_2f_kontrakan") {
    const dado = new THREE.Mesh(boxGeo(V(-w / 2 - 0.01, baseY + 0.28, 0.0), V(w / 2 + 0.01, baseY + 0.96, 0.032), 0, true), checkerMat);
    dado.receiveShadow = true;
    g.add(dado);
  }

  // Recessed Wooden Door + Concrete Ventilation Roster above Door + House Number Plate
  const doorSide = r(6) > 0.5 ? -1 : 1;
  const doorX = kind === "house_2f_kontrakan" ? -w * 0.25 : doorSide * w * 0.24;
  const addDoorUnit = (dx: number, numLabel?: string) => {
    const rec = new THREE.Mesh(boxGeo(V(dx - 0.48, baseY + 0.05, 0.012), V(dx + 0.48, baseY + 2.08, 0.06), 0, true), darkRecess);
    const panel = new THREE.Mesh(boxGeo(V(dx - 0.43, baseY + 0.07, 0.03), V(dx + 0.43, baseY + 2.02, 0.08), 0, true), woodMat);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), makePBRMat({ key: `mb_kn_${key}_${dx}`, color: "#c9a44c", roughness: 0.3, metalness: 0.78 }));
    knob.position.set(dx + 0.32, baseY + 1.02, 0.10);
    // Iconic Indonesian concrete ventilation holes (`roster atas pintu`)
    const roster = new THREE.Mesh(boxGeo(V(dx - 0.46, baseY + 2.12, 0.014), V(dx + 0.46, baseY + 2.38, 0.055), 0, true), darkRecess);
    for (let rx = -0.34; rx <= 0.35; rx += 0.17) {
      const rib = new THREE.Mesh(boxGeo(V(dx + rx - 0.025, baseY + 2.12, 0.02), V(dx + rx + 0.025, baseY + 2.38, 0.075), 0, true), wallMat);
      g.add(rib);
    }
    panel.castShadow = panel.receiveShadow = true;
    g.add(rec, panel, knob, roster);

    if (numLabel) {
      const nTex = signBoardTex(`mb_num_${key}_${numLabel}`, [numLabel], {
        w: 180,
        h: 88,
        style: "plat_nomor_rumah",
        bg: "#1e4b82",
        textCol: "#f5f2ea",
        fontSize: 40,
        weathered: false,
      });
      const nPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), new THREE.MeshStandardMaterial({ map: nTex, roughness: 0.58, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      nPlate.position.set(dx + 0.58, baseY + 2.06, 0.042);
      nPlate.layers.set(NOINK);
      g.add(nPlate);
    }
  };
  addDoorUnit(doorX, houseNumber);
  if (kind === "house_2f_kontrakan") {
    addDoorUnit(w * 0.24, houseNumber ? `${parseInt(houseNumber.replace(/\D/g, "") || "10", 10) + 2}` : "10");
  }

  // Recessed Barred Windows (ground floor + 2nd floor for kontrakan!)
  const addWindow = (wx: number, wy: number, ww: number, wh: number) => {
    const gl = new THREE.Mesh(boxGeo(V(wx - ww / 2, wy - wh / 2, 0.015), V(wx + ww / 2, wy + wh / 2, 0.055), 0, true), glassWin);
    const top = new THREE.Mesh(boxGeo(V(wx - ww / 2 - 0.07, wy + wh / 2, 0.01), V(wx + ww / 2 + 0.07, wy + wh / 2 + 0.08, 0.14), 0, true), woodMat);
    const bot = new THREE.Mesh(boxGeo(V(wx - ww / 2 - 0.08, wy - wh / 2 - 0.07, 0.01), V(wx + ww / 2 + 0.08, wy - wh / 2, 0.17), 0, true), woodMat);
    g.add(gl, top, bot);
    const bars = Math.max(3, Math.round(ww / 0.22));
    for (let b = 0; b <= bars; b++) {
      const bx = wx - ww / 2 + 0.06 + (b / bars) * (ww - 0.12);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, wh - 0.04, 6), metalMat);
      bar.position.set(bx, wy, 0.08);
      g.add(bar);
    }
  };

  if (kind === "warung_shophouse" || kind === "corner_kiosk") {
    // Open counter window + corrugated awning + non-cloned authentic Indonesian shop signage!
    const cx = -doorSide * w * 0.16;
    const counter = new THREE.Mesh(boxGeo(V(cx - 0.95, baseY + 0.85, 0.0), V(cx + 0.95, baseY + 0.96, 0.45), 0, true), woodMat);
    const opening = new THREE.Mesh(boxGeo(V(cx - 0.92, baseY + 0.96, 0.015), V(cx + 0.92, baseY + 2.15, 0.06), 0, true), darkRecess);
    const shopStyles: SignStyle[] = ["spanduk_warung", "papan_kayu_cat", "seng_jadul", "papan_kapur", "neon_box"];
    const shopTitles: Array<[string, string]> = [
      ["WARUNG BU TINI", "SARAPAN • ES TEH • JAJANAN"],
      ["TOKO SEMBAKO JAYA", "BERAS • TELUR • GAS LPG"],
      ["KEDAI KOPI SUBUH", "KOPI TUBRUK • PISANG GORENG"],
      ["BENGKEL TAMBAL BAN", "ISI ANGIN • GANTI OLI"],
      ["TOKO KELONTONG", "PULSA • AIR GALON • SNACK"],
    ];
    const pickedStyle = shopStyles[Math.abs(seed) % shopStyles.length];
    const pickedTitle = posterLines ?? shopTitles[Math.abs(seed) % shopTitles.length];
    const sTex = signBoardTex(`mb_shop_${key}`, pickedTitle, {
      w: 512, h: 160, accentBg: accentCol, accentCol: "#f5eedc", textCol: "#231c17", weathered: true, style: pickedStyle,
    });
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.72, 2.5), 0.62), new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.88, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    sign.position.set(0, baseY + h - 0.55, 0.055);
    sign.layers.set(NOINK);
    counter.castShadow = counter.receiveShadow = true;
    g.add(counter, opening, sign);
  } else if (kind === "house_2f_kontrakan") {
    addWindow(0, baseY + 1.55, 1.05, 1.15);
    addWindow(-w * 0.24, baseY + 4.35, 1.28, 1.32);
    addWindow(w * 0.24, baseY + 4.35, 1.28, 1.32);
    // 2nd floor recessed molding ledge
    const ledge = new THREE.Mesh(boxGeo(V(-w / 2 - 0.08, baseY + 3.12, -0.02), V(w / 2 + 0.08, baseY + 3.28, 0.34), 0, true), wallMat);
    ledge.castShadow = ledge.receiveShadow = true;
    g.add(ledge);
  } else if (kind === "house_2f_balkon") {
    // Modern/1990s Indonesian 2-story house with projecting concrete balcony, iron balustrade & upper sliding glass door!
    addWindow(-doorSide * w * 0.22, baseY + 1.56, 1.42, 1.22);
    addWindow(-w * 0.22, baseY + 4.42, 1.32, 1.38);
    // Upper sliding glass balcony door on right half
    const bDoor = new THREE.Mesh(boxGeo(V(w * 0.08, baseY + 3.30, 0.015), V(w * 0.36, baseY + 5.15, 0.06), 0, true), glassWin);
    const bFrame = new THREE.Mesh(boxGeo(V(w * 0.21, baseY + 3.30, 0.03), V(w * 0.23, baseY + 5.15, 0.08), 0, true), metalMat);
    const slab = new THREE.Mesh(boxGeo(V(-w / 2 + 0.1, baseY + 3.12, 0), V(w / 2 - 0.1, baseY + 3.30, 1.18), 0, true), wallMat);
    slab.castShadow = slab.receiveShadow = true;
    g.add(bDoor, bFrame, slab);
    // Balcony black iron railing & vertical spindles
    const topRail = new THREE.Mesh(boxGeo(V(-w / 2 + 0.14, baseY + 4.18, 1.10), V(w / 2 - 0.14, baseY + 4.24, 1.16), 0, true), metalMat);
    const sideRailL = new THREE.Mesh(boxGeo(V(-w / 2 + 0.14, baseY + 4.18, 0.02), V(-w / 2 + 0.20, baseY + 4.24, 1.16), 0, true), metalMat);
    const sideRailR = new THREE.Mesh(boxGeo(V(w / 2 - 0.20, baseY + 4.18, 0.02), V(w / 2 - 0.14, baseY + 4.24, 1.16), 0, true), metalMat);
    g.add(topRail, sideRailL, sideRailR);
    for (let rx = -w / 2 + 0.26; rx <= w / 2 - 0.24; rx += 0.32) {
      const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.90, 6), metalMat);
      sp.position.set(rx, baseY + 3.74, 1.13);
      g.add(sp);
    }
  } else if (kind === "house_perumahan_kluster") {
    // Classic Indonesian residential Perumahan house: wide terrace bay window + twin veranda pillars + steel carport + sliding iron gate!
    addWindow(-doorSide * w * 0.18, baseY + 1.56, 1.65, 1.24);
    const accentTrim = makePBRMat({ key: `mb_ptrim_${key}`, color: accentCol, roughness: 0.78 });
    // Twin plastered veranda pillars flanking front porch (strictly within 1.66m yard setback, clear of road!)
    for (const px of [-w * 0.42, w * 0.06]) {
      const pil = new THREE.Mesh(boxGeo(V(px - 0.13, baseY, 0.96), V(px + 0.13, baseY + 2.68, 1.22), 0, true), accentTrim);
      pil.castShadow = pil.receiveShadow = true;
      g.add(pil);
    }
    // Concrete carport slab + corrugated poly/metal carport canopy on opposite side
    const cpX0 = w * 0.08;
    const cpX1 = w * 0.50;
    const cpRoof = new THREE.Mesh(boxGeo(V(cpX0, baseY + 2.52, 0.0), V(cpX1, baseY + 2.60, 1.60), 0, true), corrMat);
    cpRoof.rotation.x = 0.08;
    cpRoof.castShadow = cpRoof.receiveShadow = true;
    const cpPost = new THREE.Mesh(new THREE.BoxGeometry(0.09, 2.52, 0.09), metalMat);
    cpPost.position.set(cpX1 - 0.08, baseY + 1.26, 1.50);
    cpPost.castShadow = true;
    g.add(cpRoof, cpPost);
    // Low perumahan masonry fence + sliding black wrought-iron gate across front yard!
    const lowWall = new THREE.Mesh(boxGeo(V(-w / 2, baseY, 1.44), V(w * 0.05, baseY + 0.88, 1.62), 0, true), checkerMat);
    const capWall = new THREE.Mesh(boxGeo(V(-w / 2 - 0.02, baseY + 0.88, 1.42), V(w * 0.07, baseY + 0.96, 1.65), 0, true), accentTrim);
    lowWall.castShadow = lowWall.receiveShadow = true;
    g.add(lowWall, capWall);
    // Sliding iron gate bars in front of carport
    const gTop = new THREE.Mesh(boxGeo(V(w * 0.08, baseY + 1.28, 1.50), V(w * 0.48, baseY + 1.34, 1.56), 0, true), metalMat);
    const gBot = new THREE.Mesh(boxGeo(V(w * 0.08, baseY + 0.12, 1.50), V(w * 0.48, baseY + 0.18, 1.56), 0, true), metalMat);
    g.add(gTop, gBot);
    for (let gx = w * 0.12; gx <= w * 0.46; gx += 0.22) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.14, 6), metalMat);
      bar.position.set(gx, baseY + 0.73, 1.53);
      bar.castShadow = true;
      g.add(bar);
    }
  } else {
    addWindow(-doorSide * w * 0.20, baseY + 1.58, 1.26, 1.14);
  }

  // v3.3.3 (L035): OPT-IN conditional side detail — dressed house side walls.
  // Runs ONLY when `sideDetail` is set; default "none" adds zero meshes so
  // all shipped episodes render identically. Each dressed side gets four
  // elements, all built from the same materials as the front (glassWin /
  // woodMat / metalMat / darkRecess / checkerMat / wallMat — no new assets):
  // a barred side window at mid-height (one per floor; 1-floor sides add a
  // small vent window above it), a roster vent strip high on the wall
  // toward the front, a checker-tile dado band along the base (keramik bawah
  // tembok wraps the corner on real houses), and a horizontal plaster lis
  // breaking up the blank upper wall. L044: windows/roster sit toward the
  // FRONT of the side (along = -d*0.28), because a camera looking along the
  // gang sees the near half of the side — mid-depth dressing lands on the
  // far half and the near half stays blank. All protrusions
  // stay <= 0.17 m out from the wall — inside the 0.45 m minimum gap between
  // neighbouring houses — and everything sits at z < 0, clear of the front
  // awning/posts/veranda (all at z >= 0).
  if (sideDetail !== "none") {
    const dressSide = (sx: 1 | -1) => {
      // Outward x-range [near, far] for a thin box hugging the side wall.
      const xOut = (a: number, b: number): [number, number] =>
        sx > 0 ? [w / 2 + a, w / 2 + b] : [-w / 2 - b, -w / 2 - a];
      // Barred side window, same recipe as the front windows (`along` = its
      // world z centre, mid-depth so it never meets the front dressing).
      const addSideWindow = (along: number, wy: number, ww: number, wh: number) => {
        const [gx0, gx1] = xOut(0.005, 0.045);
        const gl = new THREE.Mesh(boxGeo(V(gx0, wy - wh / 2, along - ww / 2), V(gx1, wy + wh / 2, along + ww / 2), 0, true), glassWin);
        const [tx0, tx1] = xOut(0.01, 0.14);
        const top = new THREE.Mesh(boxGeo(V(tx0, wy + wh / 2, along - ww / 2 - 0.07), V(tx1, wy + wh / 2 + 0.08, along + ww / 2 + 0.07), 0, true), woodMat);
        const [bx0, bx1] = xOut(0.01, 0.17);
        const bot = new THREE.Mesh(boxGeo(V(bx0, wy - wh / 2 - 0.07, along - ww / 2 - 0.08), V(bx1, wy - wh / 2, along + ww / 2 + 0.08), 0, true), woodMat);
        g.add(gl, top, bot);
        const bars = Math.max(3, Math.round(ww / 0.22));
        const barX = sx * (w / 2 + 0.08);
        for (let b = 0; b <= bars; b++) {
          const bz = along - ww / 2 + 0.06 + (b / bars) * (ww - 0.12);
          const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, wh - 0.04, 6), metalMat);
          bar.position.set(barX, wy, bz);
          g.add(bar);
        }
      };
      // L044: the side window used to sit at mid-depth (along = -d*0.5),
      // which lands on the FAR half of the street-facing side — the half a
      // down-the-gang camera actually sees (the near half, by the front
      // corner) had only the thin lis/dado bands, and a 1-floor side had
      // NO dressing at all in the whole band above the lis (y 2.74..h):
      // gosip S6 R1 showed exactly that as a big blank white upper wall.
      // Windows/roster now sit toward the FRONT of the side (along =
      // -d*0.28, still clear of the front awning/posts at z >= 0), and
      // 1-floor sides get a small upper vent window in the blank band.
      addSideWindow(-d * 0.28, baseY + 1.58, 0.95, 1.05);
      if (isTwoFloor) addSideWindow(-d * 0.28, baseY + 4.35, 1.1, 1.15);
      // 1-floor sides: a small vent window in the gap between the main
      // window top (2.10) and the lis (2.62) — without it the whole band
      // above the lis reads as one blank plaster plane from a close oblique
      // camera (gosip S6 R1). Centred at 2.38 so it clears both (2.16..2.60).
      else addSideWindow(-d * 0.28, baseY + 2.38, 0.75, 0.45);
      // Roster vent strip high on the side toward the front — same dark
      // recess + ribs recipe as the roster above the front door.
      const [rx0, rx1] = xOut(0.014, 0.055);
      const rosterY = baseY + h - 0.55;
      const roster = new THREE.Mesh(boxGeo(V(rx0, rosterY, -1.05), V(rx1, rosterY + 0.26, -0.13), 0, true), darkRecess);
      g.add(roster);
      for (let rz = -0.93; rz <= -0.24; rz += 0.17) {
        const [ribx0, ribx1] = xOut(0.02, 0.075);
        const rib = new THREE.Mesh(boxGeo(V(ribx0, rosterY, rz - 0.025), V(ribx1, rosterY + 0.26, rz + 0.025), 0, true), wallMat);
        g.add(rib);
      }
      // Checker-tile dado band along the side base.
      const [dx0, dx1] = xOut(-0.01, 0.032);
      const dado = new THREE.Mesh(boxGeo(V(dx0, baseY + 0.28, -d + 0.05), V(dx1, baseY + 0.96, -0.05), 0, true), checkerMat);
      dado.receiveShadow = true;
      g.add(dado);
      // Horizontal plaster lis/trim band across the upper side wall.
      const [lx0, lx1] = xOut(0.0, 0.06);
      const lis = new THREE.Mesh(boxGeo(V(lx0, baseY + 2.62, -d + 0.1), V(lx1, baseY + 2.74, -0.1), 0, true), wallMat);
      lis.castShadow = lis.receiveShadow = true;
      g.add(lis);
    };
    if (sideDetail === "left" || sideDetail === "both") dressSide(-1);
    if (sideDetail === "right" || sideDetail === "both") dressSide(1);
  }

  // Distinct Roof Silhouettes per Building Kind!
  const yTop = baseY + h;
  if (kind === "house_limasan") {
    // Stepped Javanese Limasan two-tier clay hip roof (baked 45° pyramid geometry for exact eaves & zero neighbor collision!)
    const lowerGeo = new THREE.ConeGeometry(1.0, 1.05, 4);
    lowerGeo.rotateY(Math.PI / 4);
    const lowerHip = new THREE.Mesh(lowerGeo, tileRoofMat);
    lowerHip.scale.set((w + 0.64) / Math.SQRT2, 1, (d + 0.68) / Math.SQRT2);
    lowerHip.position.set(0, yTop + 0.50, -d / 2);
    const upperGeo = new THREE.ConeGeometry(1.0, 0.88, 4);
    upperGeo.rotateY(Math.PI / 4);
    const upperHip = new THREE.Mesh(upperGeo, tileRoofMat);
    upperHip.scale.set((w * 0.64) / Math.SQRT2, 1, (d * 0.62) / Math.SQRT2);
    upperHip.position.set(0, yTop + 1.18, -d / 2);
    lowerHip.castShadow = upperHip.castShadow = true;
    g.add(lowerHip, upperHip);
  } else if (kind === "house_stilt_wood" || kind === "corner_kiosk" || kind === "house_2f_kontrakan") {
    // Sloped corrugated zinc/iron roof with deep timber eaves
    const mono = new THREE.Mesh(boxGeo(V(-w / 2 - 0.42, 0, -d - 0.45), V(w / 2 + 0.42, 0.14, 0.62), 0, true), corrMat);
    mono.position.set(0, yTop + 0.26, 0);
    mono.rotation.x = 0.14;
    mono.castShadow = mono.receiveShadow = true;
    g.add(mono);
  } else {
    // Classic 1980s Indonesian Front-Facing Gable Roof with Year Plaque & Roster Vent (`1987` like ref_09!)
    const ridgeH = 1.48;
    const over = 0.46;
    const gShape = new THREE.Shape();
    gShape.moveTo(-w / 2 - 0.04, 0);
    gShape.lineTo(w / 2 + 0.04, 0);
    gShape.lineTo(0, ridgeH);
    gShape.closePath();
    const gableWall = new THREE.Mesh(new THREE.ExtrudeGeometry(gShape, { depth: d, bevelEnabled: false }), wallMat);
    gableWall.position.set(0, yTop - 0.02, -d);
    gableWall.castShadow = gableWall.receiveShadow = true;
    g.add(gableWall);

    // Left & Right pitched tiled roof slabs meeting at ridge
    const slopeLen = Math.hypot(w / 2 + over, ridgeH);
    const slopeAng = Math.atan2(ridgeH, w / 2 + over);
    for (const side of [-1, 1]) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.12, 0.12, d + over * 2), tileRoofMat);
      slab.position.set(side * (w / 4 + over / 2), yTop + ridgeH * 0.48, -d / 2);
      slab.rotation.z = -side * slopeAng;
      slab.castShadow = slab.receiveShadow = true;
      g.add(slab);
    }
    // White-cream fascia bargeboard + iconic ventilation strip + year plaque ("1987")
    const ventBar = new THREE.Mesh(boxGeo(V(-w * 0.28, yTop + 0.32, 0.01), V(w * 0.28, yTop + 0.56, 0.06), 0, true), darkRecess);
    g.add(ventBar);
    if (yearPlaque) {
      const yTex = signBoardTex(`mb_yr_${key}`, [yearPlaque], {
        w: 180,
        h: 64,
        style: "papan_kayu_cat",
        bg: "#d9d0bd",
        textCol: "#2b2520",
        fontSize: 38,
        weathered: true,
      });
      const yMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.20), new THREE.MeshStandardMaterial({ map: yTex, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
      yMesh.position.set(0, yTop + 0.88, 0.025);
      yMesh.layers.set(NOINK);
      g.add(yMesh);
    }
  }

  // Veranda Canopy + Optional Diamond Ceramic Tile Fence (clear of doorway!)
  const hasAwning = kind !== "house_2f_kontrakan" && kind !== "house_2f_balkon" && kind !== "house_perumahan_kluster";
  if (hasAwning) {
    const aw = new THREE.Mesh(boxGeo(V(-w / 2 - 0.12, baseY + 2.48, 0), V(w / 2 + 0.12, baseY + 2.57, 1.18), 0, true), corrMat);
    aw.rotation.x = 0.14;
    aw.castShadow = aw.receiveShadow = true;
    g.add(aw);
    for (const px of [-w / 2 + 0.22, w / 2 - 0.22]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.062, 2.38, 8), woodMat);
      post.position.set(px, baseY + 1.19, 1.06);
      post.castShadow = true;
      g.add(post);
    }
  }

  if (kind === "house_1f_classic" && r(8) > 0.28) {
    const tileAlb = rep(tileWallHD(`mb_tf_${key}`, { line: accentCol, cols: 6, rows: 6 }), Math.max(2, Math.round(w / 1.3)), 1);
    const fenceMat = makePBRMat({
      key: `mb_tfm_${key}`,
      color: "#ebe3d3",
      triplet: canvasToPBRMaps(`mb_tfp_${key}`, tileAlb, { bumpStrength: 2.6, minRough: 0.35, maxRough: 0.85 }),
      roughness: 0.72,
      worldDirt: { bottomY: 0, topY: 0.55, color: "#3d4a2c", strength: 0.58 },
    });
    const fx0 = doorSide < 0 ? Math.max(-0.2, doorX + 0.78) : -w / 2;
    const fx1 = doorSide < 0 ? w / 2 : Math.min(0.2, doorX - 0.78);
    if (fx1 > fx0 + 0.4) {
      const fence = new THREE.Mesh(boxGeo(V(fx0, baseY, 1.16), V(fx1, baseY + 0.94, 1.36), 0, true), fenceMat);
      fence.castShadow = fence.receiveShadow = true;
      g.add(fence);
    }
  }

  // Wall Poster (`JADWAL RONDA` / `KETUA RT`) as authentic taped paper flyer + Optional Birdcage + Corded Porch Lamp
  if (posterLines && kind !== "warung_shophouse" && kind !== "corner_kiosk") {
    const pTex = signBoardTex(`mb_pst_${key}`, posterLines, {
      w: 256, h: 320, bg: "#dbd4c4", accentBg: accentCol, textCol: "#231e19", fontSize: 36, weathered: true, style: "poster_kertas",
    });
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.92, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
    poster.position.set(doorX + (doorSide < 0 ? 0.92 : -0.92), baseY + 1.56, 0.032);
    poster.layers.set(NOINK);
    g.add(poster);
  }
  if (r(9) > 0.55 && hasAwning) {
    const cage = createDetailedBirdcage(key);
    cage.position.set(-doorSide * w * 0.24, baseY + 1.88, 0.86);
    g.add(cage);
  }
  if (withNightLamp) {
    // Structural drop-cord + enamel cone shade + bulb attached solidly to awning/wall (ZERO floating bulbs!)
    const lampCord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.18, 6), metalMat);
    lampCord.position.set(doorX, baseY + 2.46, 0.55);
    const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.07, 12), metalMat);
    lampShade.position.set(doorX, baseY + 2.38, 0.55);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color("#ffd891").multiplyScalar(1.55) }));
    bulb.position.set(doorX, baseY + 2.33, 0.55);
    bulb.layers.set(NOINK);
    g.add(lampCord, lampShade, bulb);
  }

  g.userData.buildingWidth = w;
  g.userData.buildingHeight = baseY + h;
  g.userData.collider = { role: "building", kind };
  return g;
}

export interface HeroLotAnchor {
  id: string;
  side: "left" | "right" | "t_junction";
  /** Safe lot center OUTSIDE the road carriageway (never blocks active asphalt!). */
  pos: [number, number, number];
  /** Rotation Y so building frontage faces directly toward the street. */
  rotY: number;
  /** Safe roadside shoulder / parking point right in front of the lot. */
  curbPos: [number, number, number];
  widthM: number;
  depthM: number;
}

export interface StreetZoning {
  alleyWidthM: number;
  roadCorridor: {
    id: string;
    axis: "x" | "z";
    centerCoord: number;
    halfWidth: number;
    structureSetback: number;
  };
  heroLots: HeroLotAnchor[];
  /** The street layout that produced this zoning (Stage 3, S1a). */
  layout: StreetLayout;
  /**
   * The street centreline as data (Stage 3, S1a): one sample per leg
   * (entry point + turn point + end point). Cameras and QA can read the
   * real path instead of assuming a straight Z axis — a `"bend"` street
   * genuinely turns, so `roadCorridor` above only describes the ENTRY leg.
   */
  centerline: Array<{ x: number; z: number; angleDeg: number; halfWidth: number }>;
}

/**
 * Street layout grammar (Stage 3, S1a — breaks the one-mould street, M1).
 *
 * - `"straight"`: one continuous alley along Z (the old default).
 * - `"t_junction"`: the road ends in a cross-street + curb plaza (as before).
 * - `"bend"`: an L-turn — the main leg runs along Z, then the street turns
 *   90° and continues along X for `bendLegM` metres. Houses, poles and the
 *   road follow the turn; the centreline genuinely changes direction.
 * - `"variable_width"`: three width segments along Z (`widthProfile`, e.g.
 *   narrow → wide → narrow) — the carriageway and the house setbacks
 *   change along the street instead of one constant width.
 * - `"plaza"`: a widened plaza section mid-street (local extra half-width
 *   + a raised terrace pad) — houses step back around it.
 * - `"dead_end"`: a cul-de-sac — the road ends in a turnaround square
 *   closed by an end-cap building facing down the street.
 *
 * Every layout stays AXIS-ALIGNED (legs run along Z or along X), so the
 * surface registry keeps exact AABB zones — a rotated road would need
 * over-covering bounding boxes that swallow the gutter strip (the S3d
 * failure mode). Layouts change real geometry: the road planes, the
 * gutter, the house rows, the poles and the registered zones all follow
 * the legs computed by `computeStreetLegs`.
 */
export type StreetLayout = "straight" | "t_junction" | "bend" | "variable_width" | "plaza" | "dead_end";

/** One straight run of a street: axis-aligned, with its own half-width. */
export interface StreetLeg {
  id: string;
  /** `"z"`: the leg runs along Z at fixed x=0; `"x"`: along X at fixed z. */
  axis: "z" | "x";
  /** Fixed coordinate: x for a `"z"` leg (always 0), z for an `"x"` leg. */
  fixed: number;
  /** Start / end along the leg axis (from <= to). */
  from: number;
  to: number;
  /** Carriageway half-width on this leg. */
  halfWidth: number;
  /** Travel direction along the axis (+1 or -1); houses face the leg. */
  dir: 1 | -1;
}

/** The fully resolved layout plan — the single source of truth both
 * `computeStreetSurfaceZones` and `createVillageStreet` build from, so the
 * zones the gate replays are exactly the geometry the builder lays down. */
export interface StreetLayoutPlan {
  legs: StreetLeg[];
  bendDir: "left" | "right" | null;
  /** Z where the main leg ends and the side leg begins (`"bend"` only). */
  bendAt: number | null;
  /** Length of the side leg (`"bend"` only). */
  bendLegM: number | null;
  /** Alley widths per third (`"variable_width"` only). */
  widthProfile: number[] | null;
  /** Plaza section (`"plaza"` only). */
  plaza: { zCenter: number; halfLen: number; extraHalf: number } | null;
  deadEnd: boolean;
}

export interface StreetLayoutOpts {
  layout?: StreetLayout;
  /** `"bend"`: which way the side leg turns (`"left"` = toward -X). Seed-derived when omitted. */
  bendDir?: "left" | "right";
  /** `"bend"`: z where the turn starts. Seed-derived when omitted; clamped past the hero lot. */
  bendAt?: number;
  /** `"bend"`: length of the side leg in metres. Seed-derived when omitted. */
  bendLegM?: number;
  /** `"variable_width"`: alley widths per third, e.g. `[3.2, 5.2, 3.8]`. Seed-derived when omitted. */
  widthProfile?: number[];
  /** `"plaza"`: z centre of the plaza section. Seed-derived when omitted. */
  plazaAt?: number;
  /** `"plaza"`: length of the plaza section in metres. Seed-derived when omitted. */
  plazaLenM?: number;
  /** `"plaza"`: extra half-width (each side) of the plaza section. Seed-derived when omitted. */
  plazaExtraM?: number;
}

/**
 * Resolves a street layout into axis-aligned legs (Stage 3, S1a).
 *
 * Every layout parameter an episode does NOT pass explicitly is derived
 * deterministically from `seed` — so `qa_world_audit.mjs` can replay the
 * EXACT same geometry from the `createVillageStreet({...})` call text
 * alone (archetype + seed + lengthM + layout + explicit overrides). An
 * episode that wants a specific turn/plaza passes the override; the gate
 * parses the same fields (see `parseStreets`).
 */
export function computeStreetLegs(opts: {
  layout?: StreetLayout;
  lengthM: number;
  alleyWidthM: number;
  seed: number;
  bendDir?: "left" | "right";
  bendAt?: number;
  bendLegM?: number;
  widthProfile?: number[];
  plazaAt?: number;
  plazaLenM?: number;
  plazaExtraM?: number;
  reserveHeroLot?: { side: "left" | "right" | "t_junction"; z: number; width?: number };
}): StreetLayoutPlan {
  const layout = opts.layout ?? "straight";
  const lengthM = opts.lengthM;
  const halfW = opts.alleyWidthM / 2;
  const seed = opts.seed;
  const resW = opts.reserveHeroLot?.width ?? 6.2;
  const lotZ = opts.reserveHeroLot?.z;

  if (layout === "bend") {
    const bendDir = opts.bendDir ?? (srnd(seed, 501) < 0.5 ? "left" : "right");
    const dir: 1 | -1 = bendDir === "left" ? -1 : 1;
    let bendAt = opts.bendAt ?? lengthM * (0.05 + 0.2 * srnd(seed, 502));
    // The hero lot lives on the main leg — the turn must start past it,
    // or the lot would never be recorded by the house loop.
    if (lotZ !== undefined && bendAt < lotZ + resW / 2 + 1) bendAt = Math.min(lotZ + resW / 2 + 1, lengthM * 0.38);
    const bendLegM = opts.bendLegM ?? 14 + 8 * srnd(seed, 503);
    return {
      legs: [
        { id: "leg_main", axis: "z", fixed: 0, from: -lengthM / 2, to: bendAt, halfWidth: halfW, dir: 1 },
        { id: "leg_side", axis: "x", fixed: bendAt, from: Math.min(dir * 1.5, dir * bendLegM), to: Math.max(dir * 1.5, dir * bendLegM), halfWidth: halfW, dir },
      ],
      bendDir,
      bendAt,
      bendLegM,
      widthProfile: null,
      plaza: null,
      deadEnd: false,
    };
  }
  if (layout === "variable_width") {
    const prof = opts.widthProfile ?? [
      3.0 + 0.8 * srnd(seed, 511),
      4.6 + 0.9 * srnd(seed, 512),
      3.2 + 0.8 * srnd(seed, 513),
    ];
    const thirds = [-lengthM / 2, -lengthM / 6, lengthM / 6, lengthM / 2];
    return {
      legs: prof.slice(0, 3).map((w, i) => ({
        id: `leg_w${i}`,
        axis: "z" as const,
        fixed: 0,
        from: thirds[i],
        to: thirds[i + 1],
        halfWidth: Math.max(1.5, Math.min(2.75, w / 2)),
        dir: 1 as const,
      })),
      bendDir: null,
      bendAt: null,
      bendLegM: null,
      widthProfile: prof.slice(0, 3),
      plaza: null,
      deadEnd: false,
    };
  }
  if (layout === "plaza") {
    const halfLen = (opts.plazaLenM ?? 8 + 4 * srnd(seed, 505)) / 2;
    const extraHalf = (opts.plazaExtraM ?? 2.0 + 1.0 * srnd(seed, 506)) / 2;
    let zCenter = opts.plazaAt ?? lengthM * (-0.15 + 0.3 * srnd(seed, 504));
    // The plaza must not swallow the hero lot — shift it past the lot.
    if (lotZ !== undefined && Math.abs(zCenter - lotZ) < halfLen + resW / 2 + 1) {
      zCenter = lotZ + resW / 2 + 1 + halfLen;
      if (zCenter + halfLen > lengthM / 2 - 1) zCenter = lotZ - resW / 2 - 1 - halfLen;
    }
    return {
      legs: [
        { id: "leg_a", axis: "z", fixed: 0, from: -lengthM / 2, to: zCenter - halfLen, halfWidth: halfW, dir: 1 },
        { id: "leg_plaza", axis: "z", fixed: 0, from: zCenter - halfLen, to: zCenter + halfLen, halfWidth: halfW + extraHalf, dir: 1 },
        { id: "leg_b", axis: "z", fixed: 0, from: zCenter + halfLen, to: lengthM / 2, halfWidth: halfW, dir: 1 },
      ],
      bendDir: null,
      bendAt: null,
      bendLegM: null,
      widthProfile: null,
      plaza: { zCenter, halfLen, extraHalf },
      deadEnd: false,
    };
  }
  return {
    legs: [{ id: "leg_main", axis: "z", fixed: 0, from: -lengthM / 2, to: lengthM / 2, halfWidth: halfW, dir: 1 }],
    bendDir: null,
    bendAt: null,
    bendLegM: null,
    widthProfile: null,
    plaza: null,
    deadEnd: layout === "dead_end",
  };
}

/** World point + facing for a position `s` along a leg at lateral offset `lat` (signed: negative = the leg's left side). */
export function legPoint(leg: StreetLeg, s: number, lat: number): [number, number] {
  return leg.axis === "z" ? [lat, s] : [s, leg.fixed + lat];
}

/** Rotation Y so a building at lateral `side` (-1 left / +1 right) faces its leg. */
export function legFacingRotY(leg: StreetLeg, side: -1 | 1): number {
  if (leg.axis === "z") return side < 0 ? Math.PI / 2 : -Math.PI / 2;
  return side < 0 ? 0 : Math.PI;
}

export interface VillageStreetOpts {
  key: string;
  archetype: VillageArchetype;
  assets: LoadedAssets;
  seed?: number;
  lengthM?: number;
  alleyWidthM?: number;
  /**
   * Opt-in drainage gutter (S2, L061). DEFAULT `false`: a street has NO
   * gutter unless the episode explicitly asks for one — the old default
   * `true` put a 0.44 m water strip in front of every hero warung (the lot
   * is always on the right, the gutter was always on the right). When `true`,
   * the builder puts the gutter on the side FAR from `reserveHeroLot`
   * (never in front of the hero lot / warung door / staging area), and
   * `computeStreetSurfaceZones` registers it as a `water` zone.
   */
  withDrainGutter?: boolean;
  nightLampsOn?: boolean;
  /**
   * Per-pole lateral offsets (2026-12-10, rombongan-gelap-subuh-v2).
   * `{ z, dx }` shifts the utility pole at street-z `z` laterally by
   * `dx` metres (positive = east). A pole that lands on a face line
   * MUST be declared here — never patched at runtime in world.ts:
   * the QA gates replay the street call from its literals, so a
   * runtime pole.position.x patch is invisible to them and the
   * replay keeps failing a pole the render already moved
   * (rombongan-gelap-subuh-v2 S3/S6/S8: 30 occlusion + 31 sightline
   * fails on a pole the world had shifted 0.54 m west). The overhead
   * cables are deliberately NOT shifted: they still terminate on the
   * 1.15 m crossarm, exactly like the old runtime shift — replay and
   * render agree by construction. Default: no offsets.
   */
  poleOffsets?: Array<{ z: number; dx: number }>;
  /**
   * Street layout grammar (Stage 3, S1a): `"straight"` (default) |
   * `"t_junction"` | `"bend"` (L-turn) | `"variable_width"` (three widths)
   * | `"plaza"` (widened mid-street section) | `"dead_end"` (cul-de-sac).
   * The layout changes REAL geometry — road planes, gutter, house rows,
   * poles and registered zones all follow `computeStreetLegs`. Pick a
   * layout the previous episodes did NOT use (the set-novelty gate checks
   * it); never ship two episodes in a row on the same layout.
   */
  layout?: StreetLayout;
  /** `"bend"` / `"variable_width"` / `"plaza"` overrides — see `StreetLayoutOpts`. Seed-derived when omitted. */
  bendDir?: "left" | "right";
  bendAt?: number;
  bendLegM?: number;
  widthProfile?: number[];
  plazaAt?: number;
  plazaLenM?: number;
  plazaExtraM?: number;
  /** Reserves a real roadside building lot cleanly OUTSIDE the carriageway for the episode's hero warung/shop/house! */
  reserveHeroLot?: {
    side: "left" | "right" | "t_junction";
    z: number;
    width?: number;
  };
  /** Opt-in dressed side wall(s) on every house in the street — see
   * `HouseSideDetail`. Default `"none"`: the street renders exactly as
   * before. Prefer `"both"` (rows are mirrored — see `HouseSideDetail`). */
  sideDetail?: HouseSideDetail;
  /** Story-specific visual setting palette (`L089`) so each episode can author bespoke colors, road material, width & building mix instead of forcing a generic preset template. */
  customPalette?: StreetPaletteSpec;
  /** L124: what lines the left / right side of the road (`houses` | sawah | kebun | lapangan | kali | tembok | rel). Paste from `SITE_PLAN.street`. */
  edgeLeft?: EdgeKind;
  edgeRight?: EdgeKind;
  /** L124: the episode's SitePlan (`src/series/<slug>/site.ts`): house grammar, plot rhythm (setbacks / yards / fences) and palette. Without it the street renders exactly as before. */
  site?: SitePlan;
}

const ARCHETYPE_PALETTES: Record<string, StreetPaletteSpec> = {
  gang_padat_kota: {
    walls: ["#e8e0d2", "#cde0d4", "#eddcc2", "#cad9e6", "#e6d2c4"],
    accents: ["#3c5c75", "#7a4e36", "#46685e", "#8f523b"],
    roofs: ["#a85a3e", "#924f38", "#7d5540"],
    kinds: ["house_1f_classic", "house_2f_balkon", "warung_shophouse", "house_2f_kontrakan", "house_1f_classic"],
    roadPbr: "concrete_floor_damaged_01",
    roadCol: "#a8a296",
    defaultWidthM: 3.6,
    openGardenChance: 0.0,
  },
  kampung_jawa_tradisional: {
    walls: ["#eee4cf", "#e2d3b8", "#d2decb", "#e8d6b4", "#dfd4c4"],
    accents: ["#694a30", "#7c4c34", "#4f6548", "#8a623c"],
    roofs: ["#b25e3c", "#9c5136", "#ba6844"],
    kinds: ["house_limasan", "house_1f_classic", "warung_shophouse", "house_limasan", "corner_kiosk"],
    roadPbr: "asphalt_02",
    roadCol: "#807d75",
    defaultWidthM: 3.9,
    openGardenChance: 0.14,
  },
  perumahan_lama_80an: {
    walls: ["#f0e8d8", "#d0e2d5", "#ede0bc", "#cde0ec", "#ecd3c2"],
    accents: ["#3a5d78", "#7a583b", "#496c59", "#8c523c"],
    roofs: ["#b05f40", "#965139", "#a35a3e"],
    kinds: ["house_perumahan_kluster", "house_2f_balkon", "house_1f_classic", "house_perumahan_kluster", "corner_kiosk"],
    roadPbr: "concrete_floor_damaged_01",
    roadCol: "#a6a298",
    defaultWidthM: 4.6,
    openGardenChance: 0.08,
  },
  kampung_pesisir_panggung: {
    walls: ["#dfd0b4", "#b8d6dc", "#eadbc2", "#c8dccb"],
    accents: ["#2d6a80", "#8f523a", "#4e6d7a"],
    roofs: ["#7a8b96", "#965844", "#5c7584"],
    // Stage 5 (S9b): ONLY stilt houses — a pesisir street is a deck over
    // water, and a heavy ground house (warung_shophouse / kiosk / brick)
    // on it is the audit-J6 contradiction. The old list mixed in
    // `warung_shophouse` + `corner_kiosk`, which is how ep09 got brick
    // houses on a plank deck. The hero warung is episode-built on its
    // own lot, not a street house — it is unaffected by this list.
    kinds: ["house_stilt_wood", "house_stilt_wood", "house_stilt_wood"],
    roadPbr: "brown_planks_05",
    roadCol: "#a88f70",
    defaultWidthM: 3.7,
    openGardenChance: 0.18,
  },
  desa_lereng_gunung: {
    walls: ["#ece5d6", "#d2ded4", "#e6dbc6", "#cedae2"],
    accents: ["#5e4b3c", "#3e5b6a", "#78533b", "#4a6552"],
    roofs: ["#9c543a", "#6e7a82", "#a86042"],
    kinds: ["house_limasan", "house_stilt_wood", "house_1f_classic", "house_2f_balkon", "corner_kiosk"],
    roadPbr: "concrete_moss",
    roadCol: "#949488",
    defaultWidthM: 4.1,
    openGardenChance: 0.28,
  },
};

const BESPOKE_ARCHETYPE_PALETTES = new Map<string, StreetPaletteSpec>();

/** Register a story-specific street palette at runtime without mutating built-in presets (`L089`). */
export function registerBespokeStreetPalette(archetypeId: string, spec: StreetPaletteSpec): StreetPaletteSpec {
  BESPOKE_ARCHETYPE_PALETTES.set(archetypeId, spec);
  return spec;
}

/** Resolve built-in, runtime-registered, or inline custom street palette with deterministic width fallback for headless QA replay. */
export function resolveStreetPalette(
  archetype: string,
  customPalette?: StreetPaletteSpec,
  fallbackWidthM = 4.4,
): StreetPaletteSpec {
  if (customPalette) return customPalette;
  const reg = BESPOKE_ARCHETYPE_PALETTES.get(archetype);
  if (reg) return reg;
  const base = ARCHETYPE_PALETTES[archetype];
  if (base) return base;
  return {
    walls: ["#e8e0d2", "#d8d4c8", "#cad6dc", "#e2ceb8"],
    accents: ["#3f586e", "#784f36", "#4b6b59"],
    roofs: ["#7a5442", "#5d6870", "#96583e"],
    kinds: ["warung_shophouse", "corner_kiosk", "house_2f_balkon", "house_1f_classic"],
    roadPbr: "asphalt_02",
    roadCol: "#5f6368",
    defaultWidthM: fallbackWidthM,
    openGardenChance: 0.08,
    posterLines: null,
  };
}

export interface StreetSurfaceOpts {
  key: string;
  archetype: VillageArchetype;
  /** Street seed — layout parameters derived from it (bend dir/leg, width profile, plaza) MUST match the builder's, or the replayed zones diverge from the real geometry. */
  seed?: number;
  alleyWidthM?: number;
  lengthM?: number;
  withDrainGutter?: boolean;
  reserveHeroLot?: {
    side: "left" | "right" | "t_junction";
    z: number;
    width?: number;
  };
  /** Street layout grammar (Stage 3, S1a) — see `StreetLayout`. */
  layout?: StreetLayout;
  bendDir?: "left" | "right";
  bendAt?: number;
  bendLegM?: number;
  widthProfile?: number[];
  plazaAt?: number;
  plazaLenM?: number;
  plazaExtraM?: number;
  /** Optional custom visual setting palette (passed automatically by `createVillageStreet`). */
  customPalette?: StreetPaletteSpec;
  /** L124: what lines the left / right side of the road (default `houses`). Non-house edges need a straight-ish layout and a hero lot on the other side. */
  edgeLeft?: EdgeKind;
  edgeRight?: EdgeKind;
}

export interface StreetSurfacePlan {
  /** L124: canal water / footbridge decks / ground split / keep-out of the non-house edges. */
  edges: EdgePlan;
  edgeKeepOut: EdgePlan["keepOut"];
  zones: SurfaceZone[];
  /** Which side the gutter ended up on (null when no gutter — the default). */
  gutterSide: "left" | "right" | null;
  gutterX: number | null;
  roadEdge: number;
  wallFaceDist: number;
  heroLots: Array<{
    id: string;
    side: "left" | "right" | "t_junction";
    pos: [number, number, number];
    widthM: number;
    depthM: number;
  }>;
  /** The resolved legs (Stage 3, S1a) — the builder lays meshes along these. */
  legs: StreetLeg[];
  layoutPlan: StreetLayoutPlan;
  /** Stage 5 (S9a): sea + pier for a stilt-deck street (nulls otherwise). */
  sea: StreetSeaPlan;
  /** Stage 5 (S9a): hillside terraces for a slope street (null otherwise). */
  slope: StreetSlopePlan | null;
}

/** Half-width (m) of the packed-earth ground plane the street lays under the house rows (S3a). */
export const STREET_GROUND_HALF = 13;

/** Sea surface Y for a pesisir street (S9a): above the horizon disc (-0.24), below the street ground (-0.02). */
export const SEA_TOP_Y = -0.1;
/** Pier deck Y (S9a): a raised plank walkway over the sea, walkable. */
export const PIER_DECK_TOP_Y = 0.35;
/** Hillside terrace rise per step (S9a): 3 steps × 0.55 m = 1.65 m total. */
export const SLOPE_TERRACE_STEP_M = 0.55;
export const SLOPE_TERRACE_LEVELS = 3;

export interface StreetSeaPlan {
  sea: SurfaceZone | null;
  pier: SurfaceZone | null;
  pierZ: number;
}

/**
 * Pure sea + pier plan for a stilt-deck street (Stage 5, S9a). The sea is
 * WEST of the street ground plane (x -60..-13); the pier runs from the
 * road edge out over the sea at the street end FURTHEST from the hero
 * lot, so it never crosses the lot. The builder meshes exactly these
 * bounds; the gate replays them from the street call alone.
 */
export function computeStreetSea(
  key: string,
  archetype: string,
  lengthM: number,
  roadEdge: number,
  reserveHeroLot?: { side: "left" | "right" | "t_junction"; z: number; width?: number },
): StreetSeaPlan {
  const structure = resolveArchetypeStructure(archetype);
  if (structure.terrain !== "stilt_deck" || structure.requiresWater !== "sea") {
    return { sea: null, pier: null, pierZ: 0 };
  }
  const lotZ = reserveHeroLot?.z ?? null;
  const pierZ = lotZ !== null && lotZ > 0 ? -lengthM * 0.3 : lengthM * 0.3;
  return {
    sea: {
      id: `${key}_sea`,
      kind: "water",
      xMin: -60,
      xMax: -STREET_GROUND_HALF,
      zMin: -lengthM / 2 - 10,
      zMax: lengthM / 2 + 10,
      topY: SEA_TOP_Y,
    },
    pier: {
      id: `${key}_pier_deck`,
      kind: "deck",
      xMin: -20,
      xMax: -roadEdge,
      zMin: pierZ - 1.2,
      zMax: pierZ + 1.2,
      topY: PIER_DECK_TOP_Y,
    },
    pierZ,
  };
}

export interface StreetSlopePlan {
  zones: SurfaceZone[];
  /**
   * Ground level for a house front at along-leg coordinate z: 0.55 / 1.10 /
   * 1.65 m rising toward the far (-z) end, 0 inside a carved-out hero lot
   * (a hillside lot is a flat pad cut into the slope — the warung sits at
   * road level there, never sunk under a terrace).
   */
  levelAt: (z: number) => number;
}

/**
 * Pure hillside-terrace plan for a slope street (Stage 5, S9a). Three
 * stepped stone terraces on the UPHILL (left, -x) side, one per third of
 * the entry leg, rising toward the far end. The builder meshes exactly
 * these boxes and raises the uphill houses onto them (with door steps);
 * the gate replays the zones from the street call alone. A hero lot on
 * the uphill side is carved OUT of the terraces (flat pad, level 0).
 */
export function computeStreetSlope(
  key: string,
  entryLeg: StreetLeg,
  wallFaceDist: number,
  reserveHeroLot?: { side: "left" | "right" | "t_junction"; z: number; width?: number },
): StreetSlopePlan {
  const legLen = entryLeg.to - entryLeg.from;
  const segLen = legLen / SLOPE_TERRACE_LEVELS;
  const xMin = -(wallFaceDist + 5.5);
  const xMax = -(wallFaceDist - 0.3);
  const lotSpan =
    reserveHeroLot?.side === "left"
      ? { z0: reserveHeroLot.z - (reserveHeroLot.width ?? 6.2) / 2, z1: reserveHeroLot.z + (reserveHeroLot.width ?? 6.2) / 2 }
      : null;
  const zones: SurfaceZone[] = [];
  for (let i = 0; i < SLOPE_TERRACE_LEVELS; i++) {
    // Segment i runs from the NEAR (+z) end: i=0 is the lowest terrace.
    const s0 = entryLeg.to - (i + 1) * segLen;
    const s1 = entryLeg.to - i * segLen;
    const level = SLOPE_TERRACE_STEP_M * (i + 1);
    // Carve the hero lot out of the terrace (flat pad, no terrace here).
    const pieces: Array<[number, number]> = [];
    if (lotSpan && lotSpan.z0 < s1 && lotSpan.z1 > s0) {
      if (lotSpan.z0 > s0) pieces.push([s0, lotSpan.z0]);
      if (lotSpan.z1 < s1) pieces.push([lotSpan.z1, s1]);
    } else {
      pieces.push([s0, s1]);
    }
    pieces.forEach(([z0, z1], pi) => {
      zones.push({
        id: `${key}_terrace_${i}${pieces.length > 1 ? `_${pi}` : ""}`,
        kind: "terrace",
        xMin,
        xMax,
        zMin: z0,
        zMax: z1,
        topY: level,
      });
    });
  }
  const levelAt = (z: number): number => {
    if (lotSpan && z >= lotSpan.z0 && z <= lotSpan.z1) return 0;
    const idx = Math.min(SLOPE_TERRACE_LEVELS - 1, Math.max(0, Math.floor((entryLeg.to - z) / segLen)));
    return SLOPE_TERRACE_STEP_M * (idx + 1);
  };
  return { zones, levelAt };
}

/**
 * Pure surface plan for a village street (Stage 1, S3a — L062).
 *
 * The SINGLE source of truth for "what is under (x, z)?" on a street, used
 * by `createVillageStreet` itself AND by headless QA (`qa_world_audit.mjs`)
 * so the gate replays the exact same geometry the builder lays down — no
 * duplicated palette math in scripts.
 *
 * Zones mirror the meshes the builder creates, nothing more:
 * - `road`: the carriageway plane, SPLIT around the gutter corridor when a
 *   gutter is on (the road mesh physically continues under the water, but
 *   as data the gutter strip is not road — a prop there is in the water).
 * - `water`: the gutter strip itself (via `createWaterFeature` semantics).
 * - `ground`: packed-earth strips beyond the road edge (the ground-plane
 *   mesh the builder lays under the house rows — the old code left this
 *   strip a mesh-less void, so bench legs hung over nothing).
 * - `terrace`: hero-lot pads and the T-junction plaza curb.
 * Ground strips NEVER overlap the water strip: a `ground` blanket over
 * water is exactly what made `[WATER_CLIP]` un-fireable (S3d).
 */
export function computeStreetSurfaceZones(opts: StreetSurfaceOpts): StreetSurfacePlan {
  const pal = resolveStreetPalette(opts.archetype, opts.customPalette, opts.alleyWidthM ?? 4.4);
  const lengthM = opts.lengthM ?? 48;
  // Stage 5 (S9a): the narrow-alley clamp lives HERE, in the pure plan —
  // the builder (`createVillageStreet`) applies the same clamp, and the
  // two must agree exactly: a plan that replayed 4.6 m while the builder
  // meshed 3.2 m would check the wrong ground (the S3d divergence the
  // plan exists to prevent). A "gang kota" is ≤3.2 m, plan and mesh alike.
  const structure = resolveArchetypeStructure(opts.archetype);
  const alleyWidthM =
    structure.terrain === "narrow"
      ? Math.min(opts.alleyWidthM ?? pal.defaultWidthM, 3.2)
      : (opts.alleyWidthM ?? pal.defaultWidthM);
  const withDrainGutter = opts.withDrainGutter ?? false;
  const reserveHeroLot = opts.reserveHeroLot;
  const layout = opts.layout ?? "straight";
  const key = opts.key;
  const resW = reserveHeroLot?.width ?? 6.2;

  // L124: non-house edges (sawah / kali / rel ...) replace a house row — they cannot share the street with a
  // cross-road / widened plaza pad, and the hero lot must stand on the side that still has houses.
  const edgeIsOpen = (e?: EdgeKind): boolean => Boolean(e) && e !== "houses";
  if (edgeIsOpen(opts.edgeLeft) || edgeIsOpen(opts.edgeRight)) {
    if (layout === "plaza" || layout === "t_junction" || reserveHeroLot?.side === "t_junction") {
      throw new Error(`[EDGE_LAYOUT] Street '${key}': edge ${opts.edgeLeft ?? "houses"}|${opts.edgeRight ?? "houses"} cannot combine with layout '${layout}' (cross-road / plaza pad would cut through the edge). Use straight / bend / variable_width / dead_end.`);
    }
    if ((reserveHeroLot?.side === "left" && edgeIsOpen(opts.edgeLeft)) || (reserveHeroLot?.side === "right" && edgeIsOpen(opts.edgeRight))) {
      throw new Error(`[EDGE_HERO_LOT] Street '${key}': the hero lot is on the '${reserveHeroLot?.side}' side, which is a '${reserveHeroLot?.side === "left" ? opts.edgeLeft : opts.edgeRight}' edge — a hero lot needs a house side.`);
    }
  }

  // Stage 3 (S1a): the legs are the plan — every zone below is derived
  // from them, so a `"bend"` / `"plaza"` / `"dead_end"` street registers
  // the zones its meshes actually build (same function the builder uses).
  const seed = (opts as { seed?: number }).seed ?? 42;
  const plan = computeStreetLegs({
    layout,
    lengthM,
    alleyWidthM,
    seed,
    bendDir: opts.bendDir,
    bendAt: opts.bendAt,
    bendLegM: opts.bendLegM,
    widthProfile: opts.widthProfile,
    plazaAt: opts.plazaAt,
    plazaLenM: opts.plazaLenM,
    plazaExtraM: opts.plazaExtraM,
    reserveHeroLot,
  });
  const entryLeg = plan.legs[0];
  const edges = computeEdgePlan({ key, legs: plan.legs, edgeLeft: opts.edgeLeft, edgeRight: opts.edgeRight });
  const roadEdge = entryLeg.halfWidth + 0.9;
  // House setback is INDEPENDENT of the gutter: every building kind
  // projects a porch roof / eaves / carport / stilt stair 0.63–1.80 m in
  // FRONT of its wall face (measured: house_perumahan_kluster 1.80 m,
  // house_stilt_wood 1.78 m), so the wall face must sit 2.15 m beyond the
  // road half-width or the projection lands in the carriageway. The old
  // no-gutter setback (1.55) only "worked" because the gutter-on 2.15
  // masked it — flipping the gutter default to off exposed
  // [ROAD_RIGHT_OF_WAY_3D] intrusions on perumahan streets.
  const wallFaceDist = entryLeg.halfWidth + 2.15;

  // S2b: the gutter NEVER sits on the hero lot's side. A hero lot on the
  // right pushes the gutter to the left (and vice versa); with no hero lot
  // the gutter stays on the legacy right side. The gutter follows the
  // main (Z) run only — a `"bend"` side leg has no gutter.
  const gutterSide: "left" | "right" | null = !withDrainGutter
    ? null
    : reserveHeroLot?.side === "right"
      ? "left"
      : "right";
  const gutterSideSign = gutterSide === "left" ? -1 : 1;
  // Entry-leg gutter position (kept for gate compat — `replayStreets`
  // reports the entry leg's gutter, as before).
  const gutterX = gutterSide === null ? null : gutterSideSign * (entryLeg.halfWidth + 0.34);

  const zones: SurfaceZone[] = [];
  for (const leg of plan.legs) {
    const re = leg.halfWidth + 0.9;
    const gx = leg.axis === "z" && gutterSide !== null ? gutterSideSign * (leg.halfWidth + 0.34) : null;
    if (leg.axis === "z") {
      const z0 = leg.from;
      const z1 = leg.to;
      if (gx === null) {
        zones.push({ id: `${key}_road_${leg.id}`, kind: "road", xMin: -re, xMax: re, zMin: z0, zMax: z1, topY: 0.006 });
      } else {
        zones.push({ id: `${key}_road_${leg.id}_a`, kind: "road", xMin: -re, xMax: gx - 0.34, zMin: z0, zMax: z1, topY: 0.006 });
        zones.push({ id: `${key}_road_${leg.id}_b`, kind: "road", xMin: gx + 0.34, xMax: re, zMin: z0, zMax: z1, topY: 0.006 });
        zones.push({ id: `${key}_gutter_water_${leg.id}`, kind: "water", xMin: gx - 0.22, xMax: gx + 0.22, zMin: z0, zMax: z1, topY: 0.025 });
      }
      const splitL = edges.groundSplit[`${leg.id}:left`];
      const splitR = edges.groundSplit[`${leg.id}:right`];
      if (splitL) splitL.forEach((sp, i) => zones.push({ id: `${key}_ground_${leg.id}_west${i}`, kind: "ground", xMin: sp.xMin, xMax: sp.xMax, zMin: z0 - 2, zMax: z1 + 2, topY: -0.02 }));
      else zones.push({ id: `${key}_ground_${leg.id}_west`, kind: "ground", xMin: -STREET_GROUND_HALF, xMax: -re, zMin: z0 - 2, zMax: z1 + 2, topY: -0.02 });
      if (splitR) splitR.forEach((sp, i) => zones.push({ id: `${key}_ground_${leg.id}_east${i}`, kind: "ground", xMin: sp.xMin, xMax: sp.xMax, zMin: z0 - 2, zMax: z1 + 2, topY: -0.02 }));
      else zones.push({ id: `${key}_ground_${leg.id}_east`, kind: "ground", xMin: re, xMax: STREET_GROUND_HALF, zMin: z0 - 2, zMax: z1 + 2, topY: -0.02 });
    } else {
      // Side leg along X: road + ground strips run along X.
      const x0 = leg.from;
      const x1 = leg.to;
      zones.push({ id: `${key}_road_${leg.id}`, kind: "road", xMin: x0, xMax: x1, zMin: leg.fixed - re, zMax: leg.fixed + re, topY: 0.006 });
      zones.push({ id: `${key}_ground_${leg.id}_south`, kind: "ground", xMin: x0 - 2, xMax: x1 + 2, zMin: leg.fixed - STREET_GROUND_HALF, zMax: leg.fixed - re, topY: -0.02 });
      zones.push({ id: `${key}_ground_${leg.id}_north`, kind: "ground", xMin: x0 - 2, xMax: x1 + 2, zMin: leg.fixed + re, zMax: leg.fixed + STREET_GROUND_HALF, topY: -0.02 });
    }
  }
  if (plan.bendAt !== null) {
    // The L-turn corner is a road square centred on the turn point — the
    // two legs' rectangles alone leave the outer corner quadrant uncovered.
    const re = entryLeg.halfWidth + 0.9;
    zones.push({ id: `${key}_road_corner`, kind: "road", xMin: -re, xMax: re, zMin: plan.bendAt - re, zMax: plan.bendAt + re, topY: 0.006 });
  }
  if (plan.plaza) {
    // Plaza sitting pad: a raised terrace on the side opposite the hero
    // lot (or the right side with no lot) — the widened road alone would
    // read as "just a wide road", the pad makes it a plaza. The pad sits
    // OUTSIDE the widened road: its inner edge is the PLAZA leg's road
    // edge (plaza halfWidth + 0.9), NOT the entry leg's — using the entry
    // leg's 1.95 m put the pad over the plaza gutter (water x [-3.67,
    // -3.23]) and any chair on it failed [SET_FURNITURE_WATER].
    const { zCenter, halfLen, extraHalf } = plan.plaza;
    const plazaLeg = plan.legs.find((l) => l.id === "leg_plaza") ?? entryLeg;
    const padSide = reserveHeroLot?.side === "left" ? 1 : -1;
    const padInner = padSide * (plazaLeg.halfWidth + 0.9);
    const padOuter = padSide * (plazaLeg.halfWidth + 0.9 + extraHalf);
    zones.push({
      id: `${key}_plaza_pad`,
      kind: "terrace",
      xMin: Math.min(padInner, padOuter),
      xMax: Math.max(padInner, padOuter),
      zMin: zCenter - halfLen,
      zMax: zCenter + halfLen,
      topY: 0.14,
    });
  }
  if (plan.deadEnd) {
    // Cul-de-sac turnaround square + the end-cap building's terrace.
    zones.push({ id: `${key}_road_turnaround`, kind: "road", xMin: -3.5, xMax: 3.5, zMin: lengthM / 2 - 7, zMax: lengthM / 2 + 0.5, topY: 0.006 });
    zones.push({ id: `${key}_endcap_terrace`, kind: "terrace", xMin: -3, xMax: 3, zMin: lengthM / 2 + 0.5, zMax: lengthM / 2 + 4.5, topY: 0 });
  }

  // Stage 5 (S9a): structural water + hillside terraces are part of the
  // pure plan, so the gate replays exactly the geometry the builder lays
  // down. The sea touches the ground strip at x=-13 exactly (zero
  // overlap, so the ground/water clip below leaves both alone); the pier
  // deck overlaps sea + ground by design (a solid deck over water —
  // `resolveSurfaceAt` prioritises deck, so a prop on the pier resolves
  // to the pier, not the sea below it).
  zones.push(...edges.water, ...edges.decks);
  const seaPlan = computeStreetSea(key, opts.archetype, lengthM, roadEdge, reserveHeroLot);
  if (seaPlan.sea) zones.push(seaPlan.sea);
  if (seaPlan.pier) zones.push(seaPlan.pier);
  const slopePlan: StreetSlopePlan | null =
    structure.terrain === "slope" ? computeStreetSlope(key, entryLeg, wallFaceDist, reserveHeroLot) : null;
  if (slopePlan) zones.push(...slopePlan.zones);

  // S1a fix: a ground strip must never swallow a water zone. Adjacent
  // Z-legs' ground strips overhang ±2 m past their leg span, and a WIDER
  // neighbour (plaza leg, variable-width segment) puts its gutter INSIDE
  // that overhang — plaza water x [-3.67,-3.23] vs leg_a ground xMax
  // -2.85, overlapping 0.9 m². That is the same blanket-over-water
  // defect [SURFACE_OVERLAP] the S3d gate was built to catch, generated
  // by the street builder itself. Clip each ground strip at the water's
  // nearest edge. The overlap can only sit in the ±2 m overhang, i.e. at
  // one end of the strip, so a one-sided clip along the strip's long axis
  // always removes it (the water extends past the strip's end; the
  // neighbouring leg's own ground covers the far side).
  for (const g of zones) {
    if (g.kind !== "ground") continue;
    for (const w of zones) {
      if (w.kind !== "water") continue;
      const xOverlap = Math.min(g.xMax, w.xMax) - Math.max(g.xMin, w.xMin);
      const zOverlap = Math.min(g.zMax, w.zMax) - Math.max(g.zMin, w.zMin);
      if (xOverlap <= 0 || zOverlap <= 0) continue;
      if (g.zMax - g.zMin >= g.xMax - g.xMin) {
        if (w.zMin > g.zMin && w.zMin < g.zMax) g.zMax = w.zMin;
        else if (w.zMax > g.zMin && w.zMax < g.zMax) g.zMin = w.zMax;
      } else {
        if (w.xMin > g.xMin && w.xMin < g.xMax) g.xMax = w.xMin;
        else if (w.xMax > g.xMin && w.xMax < g.xMax) g.xMin = w.xMax;
      }
    }
  }

  const heroLots: StreetSurfacePlan["heroLots"] = [];
  if (layout === "t_junction" || reserveHeroLot?.side === "t_junction") {
    const tjZ = reserveHeroLot?.z ?? -lengthM * 0.38;
    heroLots.push({ id: "hero_lot_t_junction", side: "t_junction", pos: [0, 0.14, tjZ - 1.6], widthM: resW, depthM: 4.5 });
    zones.push({ id: `${key}_lot_t_junction`, kind: "terrace", xMin: -resW / 2, xMax: resW / 2, zMin: tjZ - 1.6 - 2.25, zMax: tjZ - 1.6 + 2.25, topY: 0.14 });
    zones.push({ id: `${key}_cross_road`, kind: "road", xMin: -12, xMax: 12, zMin: tjZ + 0.6, zMax: tjZ + 5.0, topY: 0.008 });
    zones.push({ id: `${key}_plaza_terrace`, kind: "terrace", xMin: -6.5, xMax: 6.5, zMin: tjZ - 4.8, zMax: tjZ + 0.6, topY: 0.14 });
  }
  if (reserveHeroLot && (reserveHeroLot.side === "left" || reserveHeroLot.side === "right")) {
    const sideSign = reserveHeroLot.side === "right" ? 1 : -1;
    // The lot's setback follows the leg the lot actually sits on (a
    // `"variable_width"` lot in the wide middle leg sits further out than
    // the entry leg's setback) — the builder records the lot from the same
    // leg, so the zone and the meshes agree.
    const lotLeg = plan.legs.find((l) => l.axis === "z" && reserveHeroLot.z >= l.from && reserveHeroLot.z <= l.to) ?? entryLeg;
    const lotWfd = lotLeg.halfWidth + 2.15;
    const lotX = sideSign * (lotWfd + 1.2);
    const lotZ = reserveHeroLot.z;
    heroLots.push({ id: `hero_lot_${reserveHeroLot.side}`, side: reserveHeroLot.side, pos: [lotX, 0, lotZ], widthM: resW, depthM: 4.2 });
    // Lot width runs ALONG the street (z), depth runs outward (x).
    zones.push({ id: `${key}_lot_${reserveHeroLot.side}`, kind: "terrace", xMin: lotX - 2.1, xMax: lotX + 2.1, zMin: lotZ - resW / 2, zMax: lotZ + resW / 2, topY: 0 });
  }

  return { zones, gutterSide, gutterX, roadEdge, wallFaceDist, heroLots, legs: plan.legs, layoutPlan: plan, sea: seaPlan, slope: slopePlan, edges, edgeKeepOut: edges.keepOut };
}

/**
 * Minimal procedural fishing boat (Stage 5, S9a — pesisir set-piece).
 * A flattened half-cylinder hull (reads as a canoe/perahu from any
 * street distance) + two seat thwarts + a mast. No assets needed; the
 * boat floats on the street's sea (`onWater` by construction — the
 * builder places it directly, never through `placeCC0Model`).
 */
export function createSimpleBoat(opts: { key: string; hullCol?: string; lengthM?: number }): THREE.Group {
  const { key, hullCol = "#7a4a28", lengthM: boatLen = 3.4 } = opts;
  const g = new THREE.Group();
  g.name = key;
  const hullMat = makePBRMat({ key: `${key}_hull`, color: hullCol, roughness: 0.85 });
  // Half-cylinder shell, pre-rotated by geometry transforms (unambiguous
  // order): rotateZ(-90°) turns the open half upward (bowl), rotateY(90°)
  // lays the axis along Z, then flatten vertically. Rim at y≈+0.33,
  // keel at y≈0 — the boat floats with its keel at the waterline.
  const hullGeo = new THREE.CylinderGeometry(0.55, 0.55, boatLen, 10, 1, false, 0, Math.PI);
  hullGeo.rotateZ(-Math.PI / 2);
  hullGeo.rotateY(Math.PI / 2);
  hullGeo.scale(1, 0.6, 1);
  const hull = new THREE.Mesh(hullGeo, hullMat);
  hull.position.y = 0.33;
  hull.castShadow = true;
  g.add(hull);
  const seatMat = makePBRMat({ key: `${key}_seat`, color: "#5d3a20", roughness: 0.9 });
  for (const sz of [-boatLen * 0.28, boatLen * 0.28]) {
    const seat = new THREE.Mesh(boxGeo(V(-0.5, 0.05, sz - 0.12), V(0.5, 0.14, sz + 0.12), 0, true), seatMat);
    g.add(seat);
  }
  const mastMat = makePBRMat({ key: `${key}_mast`, color: "#4a3423", roughness: 0.9 });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 2.2, 6), mastMat);
  mast.position.set(0, 1.2, 0);
  g.add(mast);
  return g;
}

/**
 * High-level Non-Hardcoded Indonesian Streetscape Builder (v3.0).
 * Assembles an intimate lived-in village alley (3.2-4.2m wide) with varied multi-type buildings,
 * cracked PBR concrete/asphalt, mossy drainage gutter + footbridges, coiled utility poles + cables,
 * water gallons, and automatic CC0 Poly Haven glTF micro-clutter (AC units, PLN boxes, trash cans,
 * potted tropical plants, wooden chairs/tables, streetlamps).
 */
export function createVillageStreet(opts: VillageStreetOpts): {
  group: THREE.Group;
  setNightLamps: (on: boolean) => void;
  zoning: StreetZoning;
  /** Every surface this street built, as data (S3a): road, gutter water, ground, hero-lot terraces. Pass it to `placeCC0Model` / `createInstancedGLBCluster` as the registry so nothing can be placed on water or void. */
  surfaces: SurfaceZone[];
  /**
   * Every keep-out zone for this street (Stage 4, S4a): plan-derived
   * (road / gutter / hero lot / staging) PLUS one door zone per house
   * front, appended while the house loop builds. Pass it to scatterers
   * (`filterPlantSpecs`, foliage builders, `createInstancedGLBCluster`)
   * so auto-scatter never lands in the carriageway, the gutter lip,
   * the hero lot, the staging corridor, or a door swing.
   */
  keepOut: KeepOutZone[];
  /**
   * Audit trail of the street's OWN auto-scatter (Stage 4, S4a):
   * every porch / garden-gap plant placed, and every candidate dropped
   * by the keep-out / species filter (with reason). The gate cannot
   * replay builder scatter from `world.ts` text, so this report is the
   * evidence that the builder's scatter complied — read it in stills QA
   * (`group.userData.scatterReport` carries the same object).
   */
  scatterReport: {
    placed: Array<{ species: string; x: number; z: number; source: "porch" | "garden_gap" }>;
    dropped: Array<{ species: string; x: number; z: number; source: "porch" | "garden_gap"; reason: string }>;
  };
  /**
   * Structural identity of this street (Stage 5, S9a): archetype, terrain,
   * promised features, sea/pier zone ids, terrace count, effective alley
   * width. Also on `group.userData.archetypeStructure` for headless QA.
   */
  structure: {
    archetype: string;
    terrain: ArchetypeTerrain;
    features: string[];
    seaZoneId: string | null;
    pierZoneId: string | null;
    terraceLevels: number;
    alleyWidthM: number;
  };
} {
  const site = opts.site;
  const pal = resolveStreetPalette(opts.archetype, opts.customPalette ?? site?.palette, opts.alleyWidthM ?? site?.street.alleyWidthM ?? 4.4);
  const {
    key,
    assets,
    seed = 42,
    lengthM = 48,
    alleyWidthM: rawAlleyWidthM = pal.defaultWidthM,
    withDrainGutter = false,
    nightLampsOn = false,
    poleOffsets = [],
    layout = "straight",
    reserveHeroLot,
    sideDetail = "none",
    bendDir,
    bendAt,
    bendLegM,
    widthProfile,
    plazaAt,
    plazaLenM,
    plazaExtraM,
    edgeLeft,
    edgeRight,
  } = opts;
  const customPalette = opts.customPalette ?? site?.palette;

  // Stage 5 (S9a/S9b): the archetype is a structure, not a palette.
  const structure = resolveArchetypeStructure(opts.archetype);
  // S9b: the builder REJECTS a palette whose house kinds contradict the
  // archetype's structure — a heavy ground house on a stilt deck, a
  // bungalow row in a narrow ruko alley. Fail loudly at build time; the
  // preflight gate (`qa_archetype.mjs`) reports the same combination
  // statically, without building anything. A bespoke `customPalette`
  // (L089) is checked the same way — bespoke colours, not bespoke physics.
  const kindMismatches = archetypeHouseMismatches(opts.archetype, pal.kinds);
  if (kindMismatches.length) {
    throw new Error(
      `[ARCHETYPE_STRUCTURE] Street '${key}' (archetype '${opts.archetype}', ${structure.terrain}): house kind(s) ${kindMismatches.join(", ")} cannot stand in this structure — allowed: ${structure.houseKinds.join(", ")}. A heavy ground house on a stilt deck (audit J6) or a bungalow row in a narrow ruko alley is a contradiction, not a variation. Fix the palette kinds (or pick the archetype that fits them).`,
    );
  }
  // S9a: a narrow-alley archetype clamps the carriageway to ≤ 3.2 m — a
  // "gang kota" that is 4.6 m wide is not a gang. The clamp is silent by
  // design (the palette default already fits); an episode that passes a
  // wider explicit width gets the gang width, not an error.
  const alleyWidthM = structure.terrain === "narrow" ? Math.min(rawAlleyWidthM, 3.2) : rawAlleyWidthM;

  const group = new THREE.Group();
  const r = (k: number) => srnd(seed, k);

  // S3a: the street's surface plan is computed ONCE, from the same inputs
  // the meshes use, and every surface the builder creates is registered.
  // `surfaces` is the ground truth `qa_world_audit.mjs` replays headlessly.
  // Stage 3 (S1a): the plan also carries the resolved `legs` — road,
  // gutter, houses and poles are all laid along them, so a `"bend"` /
  // `"plaza"` / `"dead_end"` street is genuinely shaped by its layout.
  const plan = computeStreetSurfaceZones({
    key, archetype: opts.archetype, alleyWidthM, lengthM, withDrainGutter, reserveHeroLot, layout,
    seed, bendDir, bendAt, bendLegM, widthProfile, plazaAt, plazaLenM, plazaExtraM, customPalette, edgeLeft, edgeRight,
  });
  const legs = plan.legs;
  const entryLeg = legs[0];
  const registry: SurfaceRegistry = createSurfaceRegistry();
  for (const z of plan.zones) {
    // The water zone is registered below via createWaterFeature (S2d) —
    // same id and bounds, single source of truth for all three water types.
    if (z.kind === "water") continue;
    registry.register(z);
  }
  // L124: canal water of a `kali` edge — same ids/bounds as the pure plan, registered through the unified water path.
  for (const wz of plan.edges.water) createWaterFeature(registry, { id: wz.id, xMin: wz.xMin, xMax: wz.xMax, zMin: wz.zMin, zMax: wz.zMax, topY: wz.topY });
  const { gutterX, gutterSide } = plan;
  // Stage 4 (S4a): keep-out zones for this street — plan-derived (road /
  // gutter / hero lot / staging) now; one door zone per house front is
  // appended by the house loop below (the pure plan does not know house
  // positions). The porch / garden-gap scatter filters against this list.
  const keepOutZones: KeepOutZone[] = computeStreetKeepOutZones(plan);
  const scatterReport: {
    placed: Array<{ species: string; x: number; z: number; source: "porch" | "garden_gap" }>;
    dropped: Array<{ species: string; x: number; z: number; source: "porch" | "garden_gap"; reason: string }>;
  } = { placed: [], dropped: [] };
  // Gutter side sign (far from the hero lot) — per-leg gutter X is
  // derived from the leg half-width, same rule as the surface plan.
  const gutterSideSign = gutterSide === "left" ? -1 : 1;
  const gutterXForLeg = (leg: StreetLeg): number | null =>
    leg.axis === "z" && gutterSide !== null ? gutterSideSign * (leg.halfWidth + 0.34) : null;

  // 1. Intimate Textured Street Pavement (cracked concrete / asphalt / timber pier)
  // Stage 3 (S1a): one road plane PER LEG — a `"bend"` street's side leg
  // runs along X, a `"variable_width"` street's legs have different
  // widths, a `"plaza"` leg is wider. One plane for the whole street
  // would pave over the turn.
  const roadTri = assets.pbr[pal.roadPbr] ?? assets.pbr.asphalt_02 ?? assets.pbr.chipped_concrete;
  const roadMat = makePBRMat({
    key: `vs_rd_${key}`,
    color: pal.roadCol,
    triplet: roadTri ? repPBR(roadTri, Math.max(1.5, alleyWidthM * 0.45), Math.max(6, lengthM * 0.35)) : null,
    roughness: 0.86,
    normalScale: 1.25,
    worldDirt: { bottomY: -0.05, topY: 0.25, color: "#3d442d", strength: 0.38, variation: 0.45 },
  });
  for (const leg of legs) {
    const legLen = leg.to - leg.from;
    const legMid = (leg.from + leg.to) / 2;
    const road = new THREE.Mesh(
      leg.axis === "z"
        ? new THREE.PlaneGeometry(leg.halfWidth * 2 + 1.8, legLen)
        : new THREE.PlaneGeometry(legLen, leg.halfWidth * 2 + 1.8),
      roadMat,
    );
    road.rotation.x = -Math.PI / 2;
    if (leg.axis === "z") road.position.set(0, 0.006, legMid);
    else road.position.set(legMid, 0.006, leg.fixed);
    road.receiveShadow = true;
    group.add(road);
  }
  // The L-turn corner square (road where the two legs meet).
  if (plan.layoutPlan.bendAt !== null) {
    const re = entryLeg.halfWidth + 0.9;
    const corner = new THREE.Mesh(new THREE.PlaneGeometry(re * 2, re * 2), roadMat);
    corner.rotation.x = -Math.PI / 2;
    corner.position.set(0, 0.006, plan.layoutPlan.bendAt);
    corner.receiveShadow = true;
    group.add(corner);
  }

  // S3a: packed-earth ground plane under the house rows. The old builder
  // left the strip between the road edge and the house fronts a mesh-less
  // void (only the horizon disc at y=-0.24) — bench legs and porch plants
  // hung over nothing, and the registry could not honestly call it ground.
  // A muted dirt tone; the houses occlude its side edges, the street-end
  // vista occludes its far edge. One plane per leg (same union as the
  // registered ground zones).
  const groundMat = makePBRMat({ key: `vs_gnd_${key}`, color: pal.groundCol ?? "#77694f", roughness: 0.96 });
  for (const leg of legs) {
    const legLen = leg.to - leg.from;
    const legMid = (leg.from + leg.to) / 2;
    const ground = new THREE.Mesh(
      leg.axis === "z"
        ? new THREE.PlaneGeometry(STREET_GROUND_HALF * 2, legLen + 4)
        : new THREE.PlaneGeometry(legLen + 4, STREET_GROUND_HALF * 2),
      groundMat,
    );
    ground.rotation.x = -Math.PI / 2;
    if (leg.axis === "z") ground.position.set(0, -0.02, legMid);
    else ground.position.set(legMid, -0.02, leg.fixed);
    ground.receiveShadow = true;
    group.add(ground);
  }

  // 2. Integrated Mossy Concrete Drain Gutter + Small House Footbridges (just like Mancing di Got!)
  // S2: opt-in only (default false), and ALWAYS on the side FAR from the
  // hero lot — never in front of the warung door (see computeStreetSurfaceZones).
  // Stage 3 (S1a): the gutter runs along every Z leg with that leg's own
  // gutter X (a `"variable_width"` street's gutter steps with the width);
  // a `"bend"` side leg (along X) has no gutter. Each leg's water is
  // registered under its own id — same id and bounds as the surface plan.
  if (withDrainGutter && gutterSide !== null) {
    const waterMat = new THREE.MeshStandardMaterial({
      color: "#3b5234",
      roughness: 0.12,
      metalness: 0.15,
      envMapIntensity: 1.3,
    });
    const mossMat = makePBRMat({
      key: `vs_ms_${key}`,
      color: "#7f8273",
      triplet: assets.pbr.concrete_moss ? repPBR(assets.pbr.concrete_moss, 1.5, lengthM * 0.4) : null,
      roughness: 0.9,
    });
    for (const leg of legs) {
      const gx = gutterXForLeg(leg);
      if (gx === null) continue;
      createWaterFeature(registry, {
        id: `${key}_gutter_water_${leg.id}`,
        xMin: gx - 0.22,
        xMax: gx + 0.22,
        zMin: leg.from,
        zMax: leg.to,
        topY: 0.025,
      });
      const curbL = new THREE.Mesh(boxGeo(V(gx - 0.34, 0, leg.from), V(gx - 0.22, 0.14, leg.to), 0, true), mossMat);
      const curbR = new THREE.Mesh(boxGeo(V(gx + 0.22, 0, leg.from), V(gx + 0.34, 0.14, leg.to), 0, true), mossMat);
      const water = new THREE.Mesh(new THREE.PlaneGeometry(0.44, leg.to - leg.from), waterMat);
      water.rotation.x = -Math.PI / 2;
      water.position.set(gx, 0.025, (leg.from + leg.to) / 2);
      curbL.castShadow = curbL.receiveShadow = curbR.castShadow = curbR.receiveShadow = true;
      group.add(curbL, curbR, water);

      for (let bz = leg.from + 0.08 * (leg.to - leg.from); bz <= leg.to - 0.08 * (leg.to - leg.from); bz += 6.2) {
        const bridge = new THREE.Mesh(boxGeo(V(gx - 0.36, 0.08, bz - 0.72), V(gx + 0.38, 0.16, bz + 0.72), 0, true), mossMat);
        bridge.castShadow = bridge.receiveShadow = true;
        group.add(bridge);
      }
    }
  }

  // Stage 5 (S9a): a pesisir street BUILDS its sea — a "pesisir" with no
  // sea is the audit-M9 contradiction, so the water is not optional
  // dressing the episode may forget: the street constructs it, registers
  // it as a `water` zone (same id/bounds as the pure plan — the single
  // source of truth), and puts a pier + boats on it. The sea plane sits
  // at SEA_TOP_Y (-0.1), above the horizon disc (-0.24).
  if (plan.sea.sea) {
    const sea = plan.sea.sea;
    createWaterFeature(registry, {
      id: sea.id,
      xMin: sea.xMin,
      xMax: sea.xMax,
      zMin: sea.zMin,
      zMax: sea.zMax,
      topY: sea.topY,
    });
    const seaMat = new THREE.MeshStandardMaterial({ color: "#2e6b7a", roughness: 0.22, metalness: 0.08 });
    const seaMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(sea.xMax - sea.xMin, sea.zMax - sea.zMin),
      seaMat,
    );
    seaMesh.rotation.x = -Math.PI / 2;
    seaMesh.position.set((sea.xMin + sea.xMax) / 2, SEA_TOP_Y, (sea.zMin + sea.zMax) / 2);
    seaMesh.receiveShadow = true;
    group.add(seaMesh);
  }
  if (plan.sea.pier) {
    const pier = plan.sea.pier;
    const pierMat = makePBRMat({ key: `vs_pier_${key}`, color: "#8a6b45", roughness: 0.9 });
    const deck = new THREE.Mesh(
      boxGeo(V(pier.xMin, 0.14, pier.zMin), V(pier.xMax, PIER_DECK_TOP_Y, pier.zMax), 0, true),
      pierMat,
    );
    deck.castShadow = deck.receiveShadow = true;
    group.add(deck);
    const postMat = makePBRMat({ key: `vs_pierpost_${key}`, color: "#5d4630", roughness: 0.92 });
    for (let px = pier.xMin + 1.5; px <= pier.xMax - 0.5; px += 3.0) {
      for (const pz of [pier.zMin + 0.35, pier.zMax - 0.35]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.6, 6), postMat);
        post.position.set(px, 0.05, pz);
        group.add(post);
      }
    }
    // Two moored boats: one at the pier end, one further out on the sea.
    const boat1 = createSimpleBoat({ key: `${key}_boat1`, hullCol: "#7a4a28" });
    boat1.position.set(-22, SEA_TOP_Y, plan.sea.pierZ);
    boat1.rotation.y = 0.35;
    group.add(boat1);
    const boat2 = createSimpleBoat({ key: `${key}_boat2`, hullCol: "#33555e", lengthM: 2.8 });
    boat2.position.set(-30, SEA_TOP_Y, plan.sea.pierZ - 14);
    boat2.rotation.y = -0.5;
    group.add(boat2);
  }

  // Stage 5 (S9a): hillside terraces — stepped stone platforms on the
  // uphill (left) side, one per third of the street, rising toward the
  // far end. Meshed exactly from the pure plan (same ids/bounds as the
  // registered `terrace` zones); the house loop below raises the uphill
  // houses onto them.
  if (plan.slope) {
    const stoneMat = makePBRMat({
      key: `vs_trc_${key}`,
      color: "#888479",
      triplet: assets.pbr.concrete_moss ? repPBR(assets.pbr.concrete_moss, 2, 0.8) : null,
      roughness: 0.92,
    });
    for (const t of plan.slope.zones) {
      const terrace = new THREE.Mesh(boxGeo(V(t.xMin, 0, t.zMin), V(t.xMax, t.topY, t.zMax), 0, true), stoneMat);
      terrace.castShadow = terrace.receiveShadow = true;
      group.add(terrace);
    }
  }

  // Stage 3 (S1a): plaza sitting pad + dead-end turnaround / end-cap.
  if (plan.layoutPlan.plaza) {
    const { zCenter, halfLen, extraHalf } = plan.layoutPlan.plaza;
    // Same rule as the zone above: outside the WIDENED road (plaza leg),
    // never over the plaza gutter.
    const plazaLeg = legs.find((l) => l.id === "leg_plaza") ?? entryLeg;
    const padSide = reserveHeroLot?.side === "left" ? 1 : -1;
    const padInner = padSide * (plazaLeg.halfWidth + 0.9);
    const padOuter = padSide * (plazaLeg.halfWidth + 0.9 + extraHalf);
    const padMat = makePBRMat({ key: `vs_plz_${key}`, color: "#9c9484", roughness: 0.9 });
    const pad = new THREE.Mesh(
      boxGeo(V(Math.min(padInner, padOuter), 0, zCenter - halfLen), V(Math.max(padInner, padOuter), 0.14, zCenter + halfLen), 0, true),
      padMat,
    );
    pad.castShadow = pad.receiveShadow = true;
    group.add(pad);
  }
  if (plan.layoutPlan.deadEnd) {
    // End-cap building closing the street: a real house across the road
    // end, facing down the street (rotY PI), on its own terrace.
    const cap = createModularBuilding({
      key: `${key}_endcap`,
      kind: "house_1f_classic",
      assets,
      seed: seed * 7 + 5,
      wallCol: pal.walls[1],
      accentCol: pal.accents[0],
      roofCol: pal.roofs[0],
      houseNumber: "No. 99",
      sideDetail,
    });
    cap.position.set(0, 0, lengthM / 2 + 2.5);
    cap.rotation.y = Math.PI;
    group.add(cap);
  }

  // 3. Asymmetric Non-Repeating Left & Right Buildings (automatically reserving Hero Lots OUTSIDE the road ROW!)
  // Setback is gutter-independent (see computeStreetSurfaceZones): every
  // building kind projects up to 1.80 m in front of its wall face.
  const heroLots: HeroLotAnchor[] = [];
  const resW = reserveHeroLot?.width ?? 6.2;

  if (layout === "t_junction" || reserveHeroLot?.side === "t_junction") {
    const tjZ = reserveHeroLot?.z ?? -lengthM * 0.38;
    // Cross-street / raised sidewalk curb terrace cleanly terminating the road so T-junction hero buildings NEVER stand on asphalt!
    const curbMat = makePBRMat({ key: `vs_tj_${key}`, color: "#9c9484", roughness: 0.9 });
    const crossRoad = new THREE.Mesh(new THREE.PlaneGeometry(24, 4.4), roadMat);
    crossRoad.rotation.x = -Math.PI / 2;
    crossRoad.position.set(0, 0.008, tjZ + 2.8);
    crossRoad.receiveShadow = true;
    const plazaCurb = new THREE.Mesh(boxGeo(V(-6.5, 0, tjZ - 4.8), V(6.5, 0.14, tjZ + 0.6), 0, true), curbMat);
    plazaCurb.castShadow = plazaCurb.receiveShadow = true;
    group.add(crossRoad, plazaCurb);
    heroLots.push({
      id: "hero_lot_t_junction",
      side: "t_junction",
      pos: [0, 0.14, tjZ - 1.6],
      rotY: 0,
      curbPos: [1.85, 0.0, tjZ + 1.2],
      widthM: resW,
      depthM: 4.5,
    });
  }

  // Stage 3 (S1a): houses are built PER LEG — a `"bend"` street's side
  // leg gets its own two house rows along X, a `"variable_width"` /
  // `"plaza"` street's rows step in/out with the leg widths. The loop is
  // factored over (leg, side) so one leg behaves EXACTLY like the old
  // single-leg street (same `idx` order, same seeds, same positions) —
  // shipped straight streets render byte-identical.
  let idx = 0;
  // L124: grammar houses can be wider than the legacy kinds (+ roof eaves) — the hero-lot trigger must clear the widest one.
  const grammarMix = site?.grammar ?? DEFAULT_GRAMMAR_MIX;
  const maxHouseW = site ? Math.max(MAX_HOUSE_WIDTH_M, grammarMix.width[1] + 0.8) : MAX_HOUSE_WIDTH_M;
  // The hero lot is recorded on the Z leg that CONTAINS the lot's z (same rule as computeStreetSurfaceZones). With a
  // `variable_width` / `plaza` street the lot usually sits in the wide middle leg, not the entry leg — recording it on
  // the entry leg left a house standing inside the lot (`[ARCHETYPE_LOT_OVERLAP]`). Straight / bend streets: unchanged.
  const heroLotLeg: StreetLeg =
    (reserveHeroLot && legs.find((l) => l.axis === "z" && reserveHeroLot.z >= l.from && reserveHeroLot.z <= l.to)) || entryLeg;
  const recentSpecs = new Map<string, Array<{ roof: string; wall: string; facade: string }>>();
  const siteReport: { houses: Array<Record<string, unknown>>; edges: string[] } = { houses: [], edges: [] };
  const rightHouseAnchors: Array<{ x: number; z: number; eaveY: number }> = [];
  const leftHouseAnchors: Array<{ x: number; z: number; eaveY: number }> = [];
  /** Axis-aligned box spanning [s0..s1] along a leg and [lat0..lat1] laterally (for garden terraces). */
  const legBox = (leg: StreetLeg, s0: number, s1: number, lat0: number, lat1: number, y0: number, y1: number) =>
    leg.axis === "z"
      ? boxGeo(V(lat0, y0, s0), V(lat1, y1, s1), 0, true)
      : boxGeo(V(s0, y0, leg.fixed + lat0), V(s1, y1, leg.fixed + lat1), 0, true);
  for (const leg of legs) {
    const legLen = leg.to - leg.from;
    // Per-leg setback: the wall face sits 2.15 m beyond THIS leg's road
    // half-width (a wide plaza leg pushes its houses further out).
    const wfd = leg.halfWidth + 2.15;
    const legGutterX = gutterXForLeg(leg);
    for (const side of [-1, 1] as const) {
      const sideLabel: "left" | "right" = side < 0 ? "left" : "right";
      // L124: a non-house edge (sawah / kali / rel ...) replaces this house row on every Z leg.
      const sideEdge = sideLabel === "left" ? edgeLeft : edgeRight;
      if (leg.axis === "z" && sideEdge && sideEdge !== "houses") continue;
      let curS = leg.from + 0.06 * legLen;
      let endS = leg.to - 0.08 * legLen;
      // A leg BEFORE the hero lot's leg must stop early enough that its last house cannot spill across the leg boundary into the lot.
      if (reserveHeroLot && reserveHeroLot.side === sideLabel && leg.axis === "z" && leg !== heroLotLeg && leg.to <= reserveHeroLot.z) {
        endS = Math.min(endS, reserveHeroLot.z - resW * 0.5 - maxHouseW);
      }
      let lotRecorded = false;
      while (curS < endS) {
        // Reserve an explicit open roadside lot if requested on this side.
        // Hero lots live on the ENTRY leg only (the lot's z is a main-leg
        // coordinate); a side leg never records one.
        if (leg === heroLotLeg && reserveHeroLot && reserveHeroLot.side === sideLabel && !lotRecorded && curS + maxHouseW >= reserveHeroLot.z - resW * 0.5) {
          // Stage 5 titipan (audit ep09): the old trigger used a hardcoded
          // 2.6 m margin — a house starting just before the lot (its width
          // is 5–7.4 m) spanned 1.62 m INTO the lot before the reservation
          // fired (right house z [-10.38,-5.38] vs lot [-7,-1]). The trigger
          // must clear the WIDEST house that could start here
          // (MAX_HOUSE_WIDTH_M = 7.4 m); the same bound covers a garden
          // gap (max 6.4 m). Reserving early leaves a short empty stretch
          // at worst — never a house inside the hero lot.
          const lotZ = reserveHeroLot.z;
          heroLots.push({
            id: `hero_lot_${sideLabel}`,
            side: sideLabel,
            pos: [side * (wfd + 1.2), 0, lotZ],
            rotY: side < 0 ? Math.PI / 2 : -Math.PI / 2,
            curbPos: [side * (leg.halfWidth + 0.65), 0, lotZ],
            widthM: resW,
            depthM: 4.2,
          });
          lotRecorded = true;
          curS = Math.max(curS + resW + 0.6, lotZ + resW * 0.5 + 0.5);
          continue;
        }
        idx++;
        const bSeed = seed * 31 + idx * 17;
        // v3.3 Spatial Morphology: open hillside garden / stone retaining wall breaks corridor monotony in rural/suburban archetypes!
        if (pal.openGardenChance > 0 && idx > 1 && (site ? hashRand(bSeed, 19) : srnd(bSeed, 19)) < pal.openGardenChance) {
          const gapW = 4.2 + srnd(bSeed, 20) * 2.2;
          const sMid = curS + gapW * 0.5;
          const stoneMat = makePBRMat({
            key: `${key}_stw_${idx}`,
            color: "#888479",
            triplet: assets.pbr.concrete_moss ? repPBR(assets.pbr.concrete_moss, 2, 0.8) : null,
            roughness: 0.92,
          });
          const lowTerrace = new THREE.Mesh(
            legBox(leg, sMid - gapW * 0.48, sMid + gapW * 0.48, side * (wfd - 0.15) - 0.28, side * (wfd - 0.15) + 0.28, 0, 0.72),
            stoneMat,
          );
          lowTerrace.castShadow = lowTerrace.receiveShadow = true;
          group.add(lowTerrace);
          const foliagePool = [assets.glbs.anthurium_botany_01, assets.glbs.fern_02].filter(Boolean);
          // Stage 4 (S4a/S4b): garden-gap plants are FILTERED, not
          // blindly placed — the old code planted 3 per gap from the
          // seed with no keep-out / species check. A candidate inside a
          // keep-out zone or on a wrong surface is SKIPPED (dropped +
          // logged in `scatterReport`), never planted. (Both species
          // share identical rules — land, soil bare, pot on built
          // surfaces — so the filter result is the same either way.)
          for (let fi = 0; fi < 3; fi++) {
            const glb = foliagePool[fi % foliagePool.length];
            if (!glb) continue;
            const species = fi % 2 === 0 ? "anthurium" : "fern";
            const [fx, fz] = legPoint(leg, sMid + (fi - 1) * 1.15, side * (wfd + 0.65 + (fi % 2) * 0.7));
            const { kept, dropped } = filterPlantSpecs([{ pos: [fx, 0, fz] }], {
              surfaceRegistry: registry,
              keepOutZones,
              species,
            });
            if (!kept.length) {
              scatterReport.dropped.push({ species, x: fx, z: fz, source: "garden_gap", reason: dropped[0]?.reason ?? "filtered" });
              continue;
            }
            group.add(
              placeCC0Model(glb, {
                pos: [fx, 0, fz],
                targetHeight: 0.85 + srnd(bSeed, 21 + fi) * 0.55,
                rotY: srnd(bSeed, 25 + fi) * 6.28,
                surfaceRegistry: registry,
                species,
              }),
            );
            scatterReport.placed.push({ species, x: fx, z: fz, source: "garden_gap" });
          }
          curS += gapW + 0.6;
          continue;
        }
        const kind = pal.kinds[(idx + Math.floor(r(idx * 3) * pal.kinds.length)) % pal.kinds.length];
        const isGrammar = kind === "house_grammar" || kind === "house_grammar_stilt";
        const parcelMix = site?.parcel ?? null;
        let houseSpec: HouseSpec | null = null;
        let bldg: THREE.Group;
        if (isGrammar) {
          // L124: the house is ASSEMBLED (floors / roof / wall / facade / extras / age) from the site's grammar mix.
          houseSpec = rollHouseSpec({
            mix: kind === "house_grammar_stilt" ? { ...grammarMix, stilt: true } : grammarMix,
            pal,
            seed: bSeed,
            idx,
            minGap: parcelMix?.gap[0] ?? 0.8,
            recent: recentSpecs.get(`${leg.id}:${sideLabel}`),
          });
          const rs = recentSpecs.get(`${leg.id}:${sideLabel}`) ?? [];
          rs.push({ roof: houseSpec.roof, wall: houseSpec.wall, facade: houseSpec.facade });
          recentSpecs.set(`${leg.id}:${sideLabel}`, rs.slice(-2));
          bldg = createGrammarHouse({
            key: `${key}_b${idx}`,
            assets,
            spec: houseSpec,
            houseNumber: `No. ${String(idx * 2).padStart(2, "0")}`,
            withNightLamp: nightLampsOn,
            sideDetail,
          });
        } else {
          bldg = createModularBuilding({
            key: `${key}_b${idx}`,
            kind,
            assets,
            seed: bSeed,
            wallCol: pal.walls[idx % pal.walls.length],
            accentCol: pal.accents[idx % pal.accents.length],
            roofCol: pal.roofs[idx % pal.roofs.length],
            houseNumber: `No. ${String(idx * 2).padStart(2, "0")}`,
            yearPlaque: kind === "house_1f_classic" ? String(1982 + (idx % 12)) : undefined,
            posterLines:
              pal.posterLines === null
                ? undefined
                : pal.posterLines
                  ? (idx % 3 === 0 ? pal.posterLines : undefined)
                  : idx % 3 === 0
                    ? ["JADWAL RONDA", `RT 0${(idx % 6) + 1}`]
                    : undefined,
            withNightLamp: nightLampsOn,
            sideDetail,
          });
        }
        const bw = (bldg.userData.buildingWidth as number) || 5.2;
        // L124 plot rhythm: some houses stand back behind a fence + yard (never on a hillside terrace street).
        let sb = 0;
        if (parcelMix && houseSpec && !plan.slope && hashRand(bSeed, 61) < parcelMix.setbackChance) {
          const want = parcelMix.setback[0] + (parcelMix.setback[1] - parcelMix.setback[0]) * hashRand(bSeed, 62);
          sb = Math.max(0, Math.min(want, 12.1 - wfd - houseSpec.d - 0.3));
          if (sb < 0.3) sb = 0;
        }
        const wfdH = wfd + sb;
        const sCenter = curS + bw * 0.5;
        const [bx, bz] = legPoint(leg, sCenter, side * wfdH);
        // Stage 5 (S9a): on a slope street the UPHILL (left) row steps up
        // in terraces — the house sits on its terrace level (0.55/1.10/
        // 1.65 m toward the far end), 0 inside a carved-out hero lot.
        // The downhill row and every side leg stay at road level.
        const baseY = plan.slope && leg === entryLeg && side === -1 ? plan.slope.levelAt(sCenter) : 0;
        bldg.position.set(bx, baseY, bz);
        bldg.rotation.y = legFacingRotY(leg, side);
        group.add(bldg);
        if (houseSpec && parcelMix) {
          let yardInfo: { fence: string; contents: string[] } | null = null;
          if (sb >= 0.6) {
            const fence = weightedPick(parcelMix.fences, hashRand(bSeed, 63)) as FenceKind;
            const pool = { ...parcelMix.yards };
            const contents: YardKind[] = [];
            for (let k = 0; k < 2 && Object.keys(pool).length; k++) {
              const c = weightedPick(pool, hashRand(bSeed, 64 + k)) as YardKind;
              delete pool[c];
              contents.push(c);
            }
            const yard = createYard({
              key: `${key}_y${idx}`,
              seed: bSeed,
              w: bw,
              doorX: (bldg.userData.doorX as number) ?? 0,
              setback: sb,
              fence,
              contents,
              wallCol: houseSpec.wallCol,
              accentCol: houseSpec.accentCol,
            });
            yard.position.copy(bldg.position);
            yard.rotation.y = bldg.rotation.y;
            group.add(yard);
            yardInfo = { fence, contents: (yard.userData.yard as { contents: string[] }).contents };
          }
          siteReport.houses.push({ idx, side: sideLabel, leg: leg.id, roof: houseSpec.roof, wall: houseSpec.wall, facade: houseSpec.facade, floors: houseSpec.floors, w: houseSpec.w, setback: Number(sb.toFixed(2)), extras: houseSpec.extras, yard: yardInfo });
        }
        if (baseY > 0) {
          // Door steps: 3 stone steps from the road up to the raised door
          // (the porch strip is at road level; without steps the door
          // floats 0.55–1.65 m above the walkway). Steps run from the wall
          // face toward the road, landing at the road edge.
          const stepMat = makePBRMat({ key: `${key}_stp_${idx}`, color: "#8d887a", roughness: 0.92 });
          const [, doorSz] = legPoint(leg, sCenter, side * wfdH);
          for (let k = 0; k < 3; k++) {
            const topY = baseY * (1 - (k + 1) / 4);
            const step = new THREE.Mesh(
              legBox(leg, doorSz - 0.55, doorSz + 0.55, side * (wfdH - k * 0.35), side * (wfdH - (k + 1) * 0.35), 0, topY),
              stepMat,
            );
            step.castShadow = step.receiveShadow = true;
            group.add(step);
          }
        }
        // Cable drop-wire anchors live on the main Z run only — an X-leg
        // house's eave is not on any pole line.
        if (leg.axis === "z") {
          const anchor = { x: bx, z: bz, eaveY: Math.max(4.45, Math.min(5.1, ((bldg.userData.buildingHeight as number) || 4.4) + 0.25 + baseY)) };
          if (side === 1) rightHouseAnchors.push(anchor);
          else leftHouseAnchors.push(anchor);
        }

        // Lived-in Porch Clutter: Blue Water Gallons + Real CC0 Poly Haven glTF Plants / AC / Utility Box / Trash Can / Chairs!
        const porchLat = side * (wfdH - 1.05);
        const [gx0, gz0] = legPoint(leg, sCenter - bw * 0.25, porchLat);
        if (srnd(bSeed, 11) > 0.35) {
          const gal = createWaterGallon(`${key}_g${idx}`);
          gal.position.set(gx0, 0, gz0);
          group.add(gal);
        }
        // Stage 4 (S4a): door swing zone for THIS house front — appended
        // to the street's keep-out list while the loop builds (the pure
        // plan cannot know house positions). The porch plant below is
        // filtered against it: a plant must never block the walkway to a
        // door. `outward` points from the wall face toward the road;
        // `along` runs along the leg.
        const [doorCx, doorCz] = legPoint(leg, sCenter, side * wfdH);
        keepOutZones.push(
          doorKeepOutZone(
            `keepout_door_${key}_b${idx}`,
            [doorCx, doorCz],
            leg.axis === "z" ? [-side, 0] : [0, -side],
            leg.axis === "z" ? [0, 1] : [1, 0],
          ),
        );
        const [px1, pz1] = legPoint(leg, sCenter + bw * 0.26, porchLat);
        const [px2, pz2] = legPoint(leg, sCenter + bw * 0.24, porchLat);
        // Stage 4 (S4a/S4b): the porch plant is FILTERED (keep-out +
        // species) instead of blindly placed — the old code planted one
        // per house from the seed with no exclusion check. A dropped
        // candidate is skipped and logged in `scatterReport`, never
        // planted; a kept one is placed with its species so
        // `placeCC0Model` re-checks it. The pick keeps the old fallback
        // (even house without anthurium gets a fern; odd house gets a
        // fern or nothing).
        const porchPick =
          idx % 2 === 0
            ? assets.glbs.anthurium_botany_01
              ? { glb: assets.glbs.anthurium_botany_01, species: "anthurium", x: px1, z: pz1, h: 0.68, seedK: 12 }
              : assets.glbs.fern_02
                ? { glb: assets.glbs.fern_02, species: "fern", x: px2, z: pz2, h: 0.52, seedK: 13 }
                : null
            : assets.glbs.fern_02
              ? { glb: assets.glbs.fern_02, species: "fern", x: px2, z: pz2, h: 0.52, seedK: 13 }
              : null;
        if (porchPick) {
          const { kept, dropped } = filterPlantSpecs([{ pos: [porchPick.x, 0, porchPick.z] }], {
            surfaceRegistry: registry,
            keepOutZones,
            species: porchPick.species,
          });
          if (!kept.length) {
            scatterReport.dropped.push({ species: porchPick.species, x: porchPick.x, z: porchPick.z, source: "porch", reason: dropped[0]?.reason ?? "filtered" });
          } else {
            group.add(
              placeCC0Model(porchPick.glb, {
                pos: [porchPick.x, 0, porchPick.z],
                targetHeight: porchPick.h,
                rotY: srnd(bSeed, porchPick.seedK) * 6,
                surfaceRegistry: registry,
                species: porchPick.species,
              }),
            );
            scatterReport.placed.push({ species: porchPick.species, x: porchPick.x, z: porchPick.z, source: "porch" });
          }
        }
        const [ax, az] = legPoint(leg, sCenter - 0.6, side * (wfdH - 0.16));
        if (assets.glbs.exterior_aircon_unit && (kind === "house_2f_kontrakan" || kind === "house_2f_balkon")) {
          group.add(placeCC0Model(assets.glbs.exterior_aircon_unit, {
            pos: [ax, 2.9, az],
            rotY: legFacingRotY(leg, side),
            targetHeight: 0.62,
            snapToFloor: false,
            surfaceRegistry: registry,
          }));
        }
        const [ux, uz] = legPoint(leg, sCenter + 0.9, side * (wfdH - 0.14));
        if (assets.glbs.utility_box_01 && idx % 3 === 1) {
          group.add(placeCC0Model(assets.glbs.utility_box_01, {
            pos: [ux, 1.48, uz],
            rotY: legFacingRotY(leg, side),
            targetHeight: 0.42,
            snapToFloor: false,
            surfaceRegistry: registry,
          }));
        }
        if (assets.glbs.metal_trash_can && idx % 4 === 2) {
          // S3b: the old spot (road edge, halfWidth+0.05) sat ON the gutter
          // curb on the gutter side — the can's footprint overlapped the water
          // strip. On the gutter side it now stands just past the outer curb
          // (gutterX+0.55, on the road shoulder); elsewhere it keeps the old spot.
          const trashLat = legGutterX !== null && Math.sign(side) === Math.sign(legGutterX)
            ? side * (Math.abs(legGutterX) + 0.55)
            : side * (leg.halfWidth + 0.05);
          const [tx, tz] = legPoint(leg, sCenter - bw * 0.35, trashLat);
          group.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [tx, 0, tz], targetHeight: 0.72, rotY: idx, surfaceRegistry: registry }));
        }
        if (assets.glbs.woodenchair_01 && kind === "warung_shophouse") {
          const [cx, cz] = legPoint(leg, sCenter, porchLat);
          const chairRot = leg.axis === "z" ? (side < 0 ? 1.2 : -1.2) : legFacingRotY(leg, side) + (side < 0 ? 1.2 : -1.2);
          group.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [cx, 0, cz], targetHeight: 0.86, rotY: chairRot, surfaceRegistry: registry }));
        }

        curS += bw + (parcelMix && houseSpec
          ? Math.max(2 * houseSpec.eave + 0.08, parcelMix.gap[0] + (parcelMix.gap[1] - parcelMix.gap[0]) * hashRand(bSeed, 14))
          : 0.45 + srnd(bSeed, 14) * 0.9);
      }
    }
  }

  // L124: non-house edges (sawah / kebun / lapangan / kali / tembok / rel) — one per Z leg and side.
  for (const leg of legs) {
    if (leg.axis !== "z") continue;
    for (const sideLabel of ["left", "right"] as const) {
      const kind = sideLabel === "left" ? edgeLeft : edgeRight;
      if (!kind || kind === "houses") continue;
      group.add(
        createEdgeRow({
          key: `${key}_e${sideLabel[0]}${leg.id}`,
          side: sideLabel,
          kind,
          leg,
          seed: seed * 13 + (sideLabel === "left" ? 1 : 2) * 97 + Math.round(leg.from),
          walls: pal.walls,
          accents: pal.accents,
          bridgeZ: plan.edges.bridgeZ[leg.id],
          groundCol: pal.groundCol,
        }),
      );
      siteReport.edges.push(`${sideLabel}:${kind}:${leg.id}`);
    }
  }

  // 4. Coiled Utility Poles + Multi-Strand Overhead Alley Cables + Street Manholes
  const poles: Array<{ setLampOn: (on: boolean) => void }> = [];
  // S2b: poles stand on the side OPPOSITE the gutter — a pole planted in the
  // gutter corridor would stand in water. Legacy position is the left side.
  const poleSide = gutterX !== null && gutterX < 0 ? 1 : -1;
  // Stage 3 (S1a): the pole line follows the leg widths — a wide plaza leg
  // pushes its poles further out than a narrow leg.
  const zLegAt = (z: number): StreetLeg => legs.find((l) => l.axis === "z" && z >= l.from && z <= l.to) ?? entryLeg;
  const poleXAt = (z: number): number => poleSide * (zLegAt(z).halfWidth + 0.42);
  const addPole = (pos: [number, number, number], tag: string): void => {
    const p = createIndonesianUtilityPole({
      key: `${key}_p_${tag}`,
      assets,
      height: 6.4,
      withStreetLamp: true,
      withCoils: true,
    });
    // poleOffsets (2026-12-10): shift ONLY the pole group laterally;
    // the overhead cables stay anchored at the unshifted poleXAt
    // endpoints (they terminate on the 1.15 m crossarm either way),
    // so the gate replay and the render agree.
    const poleDxAt = (z: number): number =>
      poleOffsets.find((o) => Math.abs(o.z - z) < 0.01)?.dx ?? 0;
    p.group.position.set(pos[0] + poleDxAt(pos[2]), 0, pos[2]);
    p.setLampOn(nightLampsOn);
    group.add(p.group);
    poles.push(p);
  };
  const poleZs: number[] = [];
  const mainPoleEnd = plan.layoutPlan.bendAt !== null ? Math.min(lengthM * 0.4, plan.layoutPlan.bendAt - 2) : lengthM * 0.4;
  for (let pz = -lengthM * 0.4; pz <= mainPoleEnd; pz += 14.0) {
    poleZs.push(pz);
    addPole([poleXAt(pz), 0, pz], `${Math.round(pz)}`);
  }
  for (let i = 0; i < poleZs.length - 1; i++) {
    addUtilityCableBundle(group, [poleXAt(poleZs[i]), 5.85, poleZs[i]], [poleXAt(poleZs[i + 1]), 5.85, poleZs[i + 1]], { strands: 4, sag: 0.42 });
    const midZ = (poleZs[i] + poleZs[i + 1]) * 0.5;
    // Anchor cross-alley drop wires strictly to real house eaves on the side
    // OPPOSITE the poles at y >= 4.45m (zero mid-air termination or low head tangency!)
    const anchorRow = poleSide === 1 ? leftHouseAnchors : rightHouseAnchors;
    const targetBldg = anchorRow.find((bh) => Math.abs(bh.z - midZ) <= 4.2);
    if (targetBldg) {
      addUtilityCableBundle(
        group,
        [poleXAt(poleZs[i]), 5.45, poleZs[i]],
        [targetBldg.x, targetBldg.eaveY, targetBldg.z],
        { strands: 2, sag: 0.20, coiled: false },
      );
    }
  }
  // Stage 3 (S1a): a `"bend"` side leg gets its own pole line + cables so
  // the turn reads as a street, not an unlit alley mouth.
  if (plan.layoutPlan.bendAt !== null && plan.layoutPlan.bendLegM !== null) {
    const sideLeg = legs.find((l) => l.axis === "x")!;
    const dir = sideLeg.dir;
    const sidePoleZ = sideLeg.fixed + poleSide * (sideLeg.halfWidth + 0.42);
    const sidePoleXs: number[] = [];
    for (let px = dir * 4; Math.abs(px) <= plan.layoutPlan.bendLegM - 2; px += dir * 14.0) {
      sidePoleXs.push(px);
      addPole([px, 0, sidePoleZ], `s${Math.round(px)}`);
    }
    for (let i = 0; i < sidePoleXs.length - 1; i++) {
      addUtilityCableBundle(group, [sidePoleXs[i], 5.85, sidePoleZ], [sidePoleXs[i + 1], 5.85, sidePoleZ], { strands: 4, sag: 0.42 });
    }
  }
  if (assets.glbs.water_manhole_cover) {
    group.add(placeCC0Model(assets.glbs.water_manhole_cover, { pos: [0.35, 0.012, 2.2], targetHeight: 0.04, surfaceRegistry: registry }));
  }

  const setNightLamps = (on: boolean) => {
    poles.forEach((p) => p.setLampOn(on));
  };
  const zoning: StreetZoning = {
    alleyWidthM,
    roadCorridor: {
      id: `road_${key}`,
      axis: "x",
      centerCoord: 0,
      halfWidth: entryLeg.halfWidth,
      structureSetback: withDrainGutter ? 0.55 : 0.35,
    },
    heroLots,
    layout,
    // Centreline samples: entry point, each leg's turn/end, so cameras
    // and QA read the real path (a `"bend"` street turns — the corridor
    // above only describes the entry leg).
    centerline: legs.flatMap((leg) => {
      const pts: Array<{ x: number; z: number; angleDeg: number; halfWidth: number }> = [];
      if (leg.axis === "z") {
        pts.push({ x: 0, z: leg.from, angleDeg: 0, halfWidth: leg.halfWidth });
        pts.push({ x: 0, z: leg.to, angleDeg: 0, halfWidth: leg.halfWidth });
      } else {
        pts.push({ x: leg.from, z: leg.fixed, angleDeg: 90, halfWidth: leg.halfWidth });
        pts.push({ x: leg.to, z: leg.fixed, angleDeg: 90, halfWidth: leg.halfWidth });
      }
      return pts;
    }),
  };
  group.userData.zoning = zoning;
  group.userData.surfaces = registry.zones;
  // Stage 4 (S4a): the keep-out list (plan zones + per-house door zones)
  // and the scatter audit trail ride on the group for stills QA / debug.
  group.userData.keepOut = keepOutZones;
  group.userData.scatterReport = scatterReport;
  // Stage 5 (S9a): the structural identity of this street, as data — the
  // archetype gate (`qa_archetype.mjs`) builds the street headlessly and
  // asserts these features exist, so a deleted boat/pier/terrace fails
  // preflight instead of silently shipping a flat street.
  const archetypeStructure = {
    archetype: opts.archetype,
    terrain: structure.terrain,
    features: structure.features,
    seaZoneId: plan.sea.sea ? plan.sea.sea.id : null,
    pierZoneId: plan.sea.pier ? plan.sea.pier.id : null,
    terraceLevels: plan.slope ? plan.slope.zones.length : 0,
    alleyWidthM,
  };
  group.userData.archetypeStructure = archetypeStructure;
  group.userData.siteReport = siteReport;
  return { group, setNightLamps, zoning, surfaces: registry.zones, keepOut: keepOutZones, scatterReport, structure: archetypeStructure };
}
