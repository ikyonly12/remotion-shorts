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
  | "corner_kiosk";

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
      const nPlate = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.14), new THREE.MeshStandardMaterial({ map: nTex, roughness: 0.58 }));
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
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w * 0.72, 2.5), 0.62), new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.88 }));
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
      const yMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.20), new THREE.MeshStandardMaterial({ map: yTex, roughness: 0.9 }));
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
    const poster = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.54), new THREE.MeshStandardMaterial({ map: pTex, roughness: 0.92 }));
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
  /** Urban layout: `"straight"` continuous alley or `"t_junction"` with proper front sidewalk/curb plaza. */
  layout?: "straight" | "t_junction";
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
    kinds: ["house_stilt_wood", "house_stilt_wood", "warung_shophouse", "corner_kiosk"],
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
  alleyWidthM?: number;
  lengthM?: number;
  withDrainGutter?: boolean;
  reserveHeroLot?: {
    side: "left" | "right" | "t_junction";
    z: number;
    width?: number;
  };
  /** Urban layout: `"straight"` continuous alley or `"t_junction"` with proper front sidewalk/curb plaza. */
  layout?: "straight" | "t_junction";
  /** Optional custom visual setting palette (passed automatically by `createVillageStreet`). */
  customPalette?: StreetPaletteSpec;
}

export interface StreetSurfacePlan {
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
}

/** Half-width (m) of the packed-earth ground plane the street lays under the house rows (S3a). */
export const STREET_GROUND_HALF = 13;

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
  const alleyWidthM = opts.alleyWidthM ?? pal.defaultWidthM;
  const withDrainGutter = opts.withDrainGutter ?? false;
  const reserveHeroLot = opts.reserveHeroLot;
  const layout = opts.layout ?? "straight";
  const key = opts.key;
  const roadEdge = alleyWidthM / 2 + 0.9;
  // House setback is INDEPENDENT of the gutter: every building kind
  // projects a porch roof / eaves / carport / stilt stair 0.63–1.80 m in
  // FRONT of its wall face (measured: house_perumahan_kluster 1.80 m,
  // house_stilt_wood 1.78 m), so the wall face must sit 2.15 m beyond the
  // road half-width or the projection lands in the carriageway. The old
  // no-gutter setback (1.55) only "worked" because the gutter-on 2.15
  // masked it — flipping the gutter default to off exposed
  // [ROAD_RIGHT_OF_WAY_3D] intrusions on perumahan streets.
  const wallFaceDist = alleyWidthM / 2 + 2.15;
  const zExt = lengthM / 2 + 2;
  const resW = reserveHeroLot?.width ?? 6.2;

  // S2b: the gutter NEVER sits on the hero lot's side. A hero lot on the
  // right pushes the gutter to the left (and vice versa); with no hero lot
  // the gutter stays on the legacy right side.
  const gutterSide: "left" | "right" | null = !withDrainGutter
    ? null
    : reserveHeroLot?.side === "right"
      ? "left"
      : "right";
  const gutterX = gutterSide === null ? null : (gutterSide === "right" ? 1 : -1) * (alleyWidthM / 2 + 0.34);

  const zones: SurfaceZone[] = [];
  if (gutterX === null) {
    zones.push({ id: `${key}_road`, kind: "road", xMin: -roadEdge, xMax: roadEdge, zMin: -lengthM / 2, zMax: lengthM / 2, topY: 0.006 });
  } else {
    zones.push({ id: `${key}_road_a`, kind: "road", xMin: -roadEdge, xMax: gutterX - 0.34, zMin: -lengthM / 2, zMax: lengthM / 2, topY: 0.006 });
    zones.push({ id: `${key}_road_b`, kind: "road", xMin: gutterX + 0.34, xMax: roadEdge, zMin: -lengthM / 2, zMax: lengthM / 2, topY: 0.006 });
    zones.push({ id: `${key}_gutter_water`, kind: "water", xMin: gutterX - 0.22, xMax: gutterX + 0.22, zMin: -lengthM / 2, zMax: lengthM / 2, topY: 0.025 });
  }
  zones.push({ id: `${key}_ground_west`, kind: "ground", xMin: -STREET_GROUND_HALF, xMax: -roadEdge, zMin: -zExt, zMax: zExt, topY: -0.02 });
  zones.push({ id: `${key}_ground_east`, kind: "ground", xMin: roadEdge, xMax: STREET_GROUND_HALF, zMin: -zExt, zMax: zExt, topY: -0.02 });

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
    const lotX = sideSign * (wallFaceDist + 1.2);
    const lotZ = reserveHeroLot.z;
    heroLots.push({ id: `hero_lot_${reserveHeroLot.side}`, side: reserveHeroLot.side, pos: [lotX, 0, lotZ], widthM: resW, depthM: 4.2 });
    // Lot width runs ALONG the street (z), depth runs outward (x).
    zones.push({ id: `${key}_lot_${reserveHeroLot.side}`, kind: "terrace", xMin: lotX - 2.1, xMax: lotX + 2.1, zMin: lotZ - resW / 2, zMax: lotZ + resW / 2, topY: 0 });
  }

  return { zones, gutterSide, gutterX, roadEdge, wallFaceDist, heroLots };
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
} {
  const pal = resolveStreetPalette(opts.archetype, opts.customPalette, opts.alleyWidthM ?? 4.4);
  const {
    key,
    assets,
    seed = 42,
    lengthM = 48,
    alleyWidthM = pal.defaultWidthM,
    withDrainGutter = false,
    nightLampsOn = false,
    layout = "straight",
    reserveHeroLot,
    sideDetail = "none",
    customPalette,
  } = opts;

  const group = new THREE.Group();
  const r = (k: number) => srnd(seed, k);

  // S3a: the street's surface plan is computed ONCE, from the same inputs
  // the meshes use, and every surface the builder creates is registered.
  // `surfaces` is the ground truth `qa_world_audit.mjs` replays headlessly.
  const plan = computeStreetSurfaceZones({ key, archetype: opts.archetype, alleyWidthM, lengthM, withDrainGutter, reserveHeroLot, layout, customPalette });
  const registry: SurfaceRegistry = createSurfaceRegistry();
  for (const z of plan.zones) {
    // The water zone is registered below via createWaterFeature (S2d) —
    // same id and bounds, single source of truth for all three water types.
    if (z.kind === "water") continue;
    registry.register(z);
  }
  const { gutterX } = plan;

  // 1. Intimate Textured Street Pavement (cracked concrete / asphalt / timber pier)
  const roadTri = assets.pbr[pal.roadPbr] ?? assets.pbr.asphalt_02 ?? assets.pbr.chipped_concrete;
  const roadMat = makePBRMat({
    key: `vs_rd_${key}`,
    color: pal.roadCol,
    triplet: roadTri ? repPBR(roadTri, Math.max(1.5, alleyWidthM * 0.45), Math.max(6, lengthM * 0.35)) : null,
    roughness: 0.86,
    normalScale: 1.25,
    worldDirt: { bottomY: -0.05, topY: 0.25, color: "#3d442d", strength: 0.38, variation: 0.45 },
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(alleyWidthM + 1.8, lengthM), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.006;
  road.receiveShadow = true;
  group.add(road);

  // S3a: packed-earth ground plane under the house rows. The old builder
  // left the strip between the road edge and the house fronts a mesh-less
  // void (only the horizon disc at y=-0.24) — bench legs and porch plants
  // hung over nothing, and the registry could not honestly call it ground.
  // A muted dirt tone; the houses occlude its side edges, the street-end
  // vista occludes its far edge.
  const groundMat = makePBRMat({ key: `vs_gnd_${key}`, color: pal.groundCol ?? "#77694f", roughness: 0.96 });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(STREET_GROUND_HALF * 2, lengthM + 4), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.02;
  ground.receiveShadow = true;
  group.add(ground);

  // 2. Integrated Mossy Concrete Drain Gutter + Small House Footbridges (just like Mancing di Got!)
  // S2: opt-in only (default false), and ALWAYS on the side FAR from the
  // hero lot — never in front of the warung door (see computeStreetSurfaceZones).
  if (withDrainGutter && gutterX !== null) {
    createWaterFeature(registry, {
      id: `${key}_gutter_water`,
      xMin: gutterX - 0.22,
      xMax: gutterX + 0.22,
      zMin: -lengthM / 2,
      zMax: lengthM / 2,
      topY: 0.025,
    });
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
    const curbL = new THREE.Mesh(boxGeo(V(gutterX - 0.34, 0, -lengthM / 2), V(gutterX - 0.22, 0.14, lengthM / 2), 0, true), mossMat);
    const curbR = new THREE.Mesh(boxGeo(V(gutterX + 0.22, 0, -lengthM / 2), V(gutterX + 0.34, 0.14, lengthM / 2), 0, true), mossMat);
    const water = new THREE.Mesh(new THREE.PlaneGeometry(0.44, lengthM), waterMat);
    water.rotation.x = -Math.PI / 2;
    water.position.set(gutterX, 0.025, 0);
    curbL.castShadow = curbL.receiveShadow = curbR.castShadow = curbR.receiveShadow = true;
    group.add(curbL, curbR, water);

    for (let bz = -lengthM * 0.42; bz <= lengthM * 0.42; bz += 6.2) {
      const bridge = new THREE.Mesh(boxGeo(V(gutterX - 0.36, 0.08, bz - 0.72), V(gutterX + 0.38, 0.16, bz + 0.72), 0, true), mossMat);
      bridge.castShadow = bridge.receiveShadow = true;
      group.add(bridge);
    }
  }

  // 3. Asymmetric Non-Repeating Left & Right Buildings (automatically reserving Hero Lots OUTSIDE the road ROW!)
  // Setback is gutter-independent (see computeStreetSurfaceZones): every
  // building kind projects up to 1.80 m in front of its wall face.
  const wallFaceDist = alleyWidthM * 0.5 + 2.15;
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

  let idx = 0;
  const rightHouseAnchors: Array<{ z: number; wallX: number; eaveY: number }> = [];
  const leftHouseAnchors: Array<{ z: number; wallX: number; eaveY: number }> = [];
  for (const side of [-1, 1] as const) {
    const sideLabel: "left" | "right" = side < 0 ? "left" : "right";
    let curZ = -lengthM * 0.44;
    let lotRecorded = false;
    while (curZ < lengthM * 0.42) {
      // Reserve an explicit open roadside lot if requested on this side
      if (reserveHeroLot && reserveHeroLot.side === sideLabel && !lotRecorded && curZ + 2.6 >= reserveHeroLot.z - resW * 0.5) {
        const lotZ = reserveHeroLot.z;
        heroLots.push({
          id: `hero_lot_${sideLabel}`,
          side: sideLabel,
          pos: [side * (wallFaceDist + 1.2), 0, lotZ],
          rotY: side < 0 ? Math.PI / 2 : -Math.PI / 2,
          curbPos: [side * (alleyWidthM * 0.5 + 0.65), 0, lotZ],
          widthM: resW,
          depthM: 4.2,
        });
        lotRecorded = true;
        curZ = Math.max(curZ + resW + 0.6, lotZ + resW * 0.5 + 0.5);
        continue;
      }
      idx++;
      const bSeed = seed * 31 + idx * 17;
      // v3.3 Spatial Morphology: open hillside garden / stone retaining wall breaks corridor monotony in rural/suburban archetypes!
      if (pal.openGardenChance > 0 && idx > 1 && srnd(bSeed, 19) < pal.openGardenChance) {
        const gapW = 4.2 + srnd(bSeed, 20) * 2.2;
        const zMid = curZ + gapW * 0.5;
        const stoneMat = makePBRMat({
          key: `${key}_stw_${idx}`,
          color: "#888479",
          triplet: assets.pbr.concrete_moss ? repPBR(assets.pbr.concrete_moss, 2, 0.8) : null,
          roughness: 0.92,
        });
        const lowTerrace = new THREE.Mesh(
          boxGeo(V(side * (wallFaceDist - 0.15) - 0.28, 0, zMid - gapW * 0.48), V(side * (wallFaceDist - 0.15) + 0.28, 0.72, zMid + gapW * 0.48), 0, true),
          stoneMat,
        );
        lowTerrace.castShadow = lowTerrace.receiveShadow = true;
        group.add(lowTerrace);
        const foliagePool = [assets.glbs.anthurium_botany_01, assets.glbs.fern_02].filter(Boolean);
        for (let fi = 0; fi < 3; fi++) {
          const glb = foliagePool[fi % foliagePool.length];
          if (glb) {
            group.add(
              placeCC0Model(glb, {
                pos: [side * (wallFaceDist + 0.65 + (fi % 2) * 0.7), 0, zMid + (fi - 1) * 1.15],
                targetHeight: 0.85 + srnd(bSeed, 21 + fi) * 0.55,
                rotY: srnd(bSeed, 25 + fi) * 6.28,
                surfaceRegistry: registry,
              }),
            );
          }
        }
        curZ += gapW + 0.6;
        continue;
      }
      const kind = pal.kinds[(idx + Math.floor(r(idx * 3) * pal.kinds.length)) % pal.kinds.length];
      const bldg = createModularBuilding({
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
      const bw = (bldg.userData.buildingWidth as number) || 5.2;
      const zCenter = curZ + bw * 0.5;
      bldg.position.set(side * wallFaceDist, 0, zCenter);
      bldg.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
      group.add(bldg);
      if (side === 1) {
        rightHouseAnchors.push({ z: zCenter, wallX: side * wallFaceDist, eaveY: Math.max(4.45, Math.min(5.1, ((bldg.userData.buildingHeight as number) || 4.4) + 0.25)) });
      } else {
        leftHouseAnchors.push({ z: zCenter, wallX: side * wallFaceDist, eaveY: Math.max(4.45, Math.min(5.1, ((bldg.userData.buildingHeight as number) || 4.4) + 0.25)) });
      }

      // Lived-in Porch Clutter: Blue Water Gallons + Real CC0 Poly Haven glTF Plants / AC / Utility Box / Trash Can / Chairs!
      const porchX = side * (wallFaceDist - 1.05);
      if (srnd(bSeed, 11) > 0.35) {
        const gal = createWaterGallon(`${key}_g${idx}`);
        gal.position.set(porchX, 0, zCenter - bw * 0.25);
        group.add(gal);
      }
      if (assets.glbs.anthurium_botany_01 && idx % 2 === 0) {
        group.add(placeCC0Model(assets.glbs.anthurium_botany_01, { pos: [porchX, 0, zCenter + bw * 0.26], targetHeight: 0.68, rotY: srnd(bSeed, 12) * 6, surfaceRegistry: registry }));
      } else if (assets.glbs.fern_02) {
        group.add(placeCC0Model(assets.glbs.fern_02, { pos: [porchX, 0, zCenter + bw * 0.24], targetHeight: 0.52, rotY: srnd(bSeed, 13) * 6, surfaceRegistry: registry }));
      }
      if (assets.glbs.exterior_aircon_unit && (kind === "house_2f_kontrakan" || kind === "house_2f_balkon")) {
        group.add(placeCC0Model(assets.glbs.exterior_aircon_unit, {
          pos: [side * (wallFaceDist - 0.16), 2.9, zCenter - 0.6],
          rotY: side < 0 ? Math.PI / 2 : -Math.PI / 2,
          targetHeight: 0.62,
          snapToFloor: false,
          surfaceRegistry: registry,
        }));
      }
      if (assets.glbs.utility_box_01 && idx % 3 === 1) {
        group.add(placeCC0Model(assets.glbs.utility_box_01, {
          pos: [side * (wallFaceDist - 0.14), 1.48, zCenter + 0.9],
          rotY: side < 0 ? Math.PI / 2 : -Math.PI / 2,
          targetHeight: 0.42,
          snapToFloor: false,
          surfaceRegistry: registry,
        }));
      }
      if (assets.glbs.metal_trash_can && idx % 4 === 2) {
        // S3b: the old spot (road edge, alleyWidthM/2+0.05) sat ON the gutter
        // curb on the gutter side — the can's footprint overlapped the water
        // strip. On the gutter side it now stands just past the outer curb
        // (gutterX+0.55, on the road shoulder); elsewhere it keeps the old spot.
        const trashX = gutterX !== null && Math.sign(side) === Math.sign(gutterX)
          ? side * (Math.abs(gutterX) + 0.55)
          : side * (alleyWidthM * 0.5 + 0.05);
        group.add(placeCC0Model(assets.glbs.metal_trash_can, { pos: [trashX, 0, zCenter - bw * 0.35], targetHeight: 0.72, rotY: idx, surfaceRegistry: registry }));
      }
      if (assets.glbs.woodenchair_01 && kind === "warung_shophouse") {
        group.add(placeCC0Model(assets.glbs.woodenchair_01, { pos: [porchX, 0, zCenter], targetHeight: 0.86, rotY: side < 0 ? 1.2 : -1.2, surfaceRegistry: registry }));
      }

      curZ += bw + 0.45 + srnd(bSeed, 14) * 0.9;
    }
  }

  // 4. Coiled Utility Poles + Multi-Strand Overhead Alley Cables + Street Manholes
  const poles: Array<{ setLampOn: (on: boolean) => void }> = [];
  // S2b: poles stand on the side OPPOSITE the gutter — a pole planted in the
  // gutter corridor would stand in water. Legacy position is the left side.
  const poleSide = gutterX !== null && gutterX < 0 ? 1 : -1;
  const poleX = poleSide * (alleyWidthM * 0.5 + 0.42);
  const poleZs: number[] = [];
  for (let pz = -lengthM * 0.4; pz <= lengthM * 0.4; pz += 14.0) {
    poleZs.push(pz);
    const p = createIndonesianUtilityPole({
      key: `${key}_p_${Math.round(pz)}`,
      assets,
      height: 6.4,
      withStreetLamp: true,
      withCoils: true,
    });
    p.group.position.set(poleX, 0, pz);
    p.setLampOn(nightLampsOn);
    group.add(p.group);
    poles.push(p);
  }
  for (let i = 0; i < poleZs.length - 1; i++) {
    addUtilityCableBundle(group, [poleX, 5.85, poleZs[i]], [poleX, 5.85, poleZs[i + 1]], { strands: 4, sag: 0.42 });
    const midZ = (poleZs[i] + poleZs[i + 1]) * 0.5;
    // Anchor cross-alley drop wires strictly to real house eaves on the side
    // OPPOSITE the poles at y >= 4.45m (zero mid-air termination or low head tangency!)
    const anchorRow = poleSide === 1 ? leftHouseAnchors : rightHouseAnchors;
    const targetBldg = anchorRow.find((bh) => Math.abs(bh.z - midZ) <= 4.2);
    if (targetBldg) {
      addUtilityCableBundle(
        group,
        [poleX, 5.45, poleZs[i]],
        [targetBldg.wallX, targetBldg.eaveY, targetBldg.z],
        { strands: 2, sag: 0.20, coiled: false },
      );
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
      halfWidth: alleyWidthM * 0.5,
      structureSetback: withDrainGutter ? 0.55 : 0.35,
    },
    heroLots,
  };
  group.userData.zoning = zoning;
  group.userData.surfaces = registry.zones;
  return { group, setNightLamps, zoning, surfaces: registry.zones };
}
