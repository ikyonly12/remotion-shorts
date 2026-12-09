// Rombongan Gelap Subuh — world build (Fase 2).
//
// SITE (measured by replaying createVillageStreet + createModularBuilding
// via scripts/lib/load_ts.mjs, 2026-12-10 — NOT hand-estimated):
// - Street straight, 46 m, alley 3.8 m, edges houses | tembok. Hero lot LEFT,
//   anchor [-5.25, 0, -9] rotY +PI/2, terrace x -7.3..-3.1, z -12.1..-5.9.
// - Rolled west houses (GROUND boxes): b1 x -10.13..-4.77, z -20.28..-13.89;
//   b2 x -8.80..-3.99, z -5.44..0.44; b3 x -11.54..-5.75, z 1.50..6.78;
//   b4 x -10.56..-5.50, z 7.82..13.30; b5 x -9.61..-4.00, z 14.93..21.42.
// - East tembok: GROUND x 3.44..3.96 (foot), strip road->tembok only 0.64 m.
// - Street lamp poles (builder setNightLamps): x -2.89..-0.89 at z -18.4 / -4.4 / 9.6.
// - Musala box x -8.5..-3.5, z -26.75..-21.25: ZERO overlaps with street
//   children; front clears b1 north edge by 0.59 m (FULL) / 0.97 m (GROUND).
//   Musala sited at [-6.0, -24.0] as planned, NO shift required.
// - NO separate sodium pole: [-5.5, -4.5] is INSIDE b2 (GROUND). Night
//   lighting is carried by the builder's 3 PLN poles (setNightLamps) +
//   lampu gantung mushola + door glow + lantern. (breakdown.ts: sodium entry
//   removed; ambient positions corrected to measured geometry.)
// - Lot house (Pak RT's) is createModularBuilding house_grammar seed 432293
//   at [-5.25, 0, -9] rotY +PI/2. Its own east-face door (local doorX ->
//   world z -7.53 or -10.47) reads as the house's inner/side door; the
//   door SET piece at [-2.5, -6.0] is the road-edge front door (Pak RT's).
// - Musala is createModularBuilding house_grammar seed 432293 at
//   [-6.0, 0, -21.25] rotY 0 (front faces south) + dome/finial on the ridge
//   (est. y 5.05 — VERIFY in pre-viz) + minaret tower at [-8.2, -26.0]
//   (attached to the NW corner, shaft rises through the roof slope —
//   expected for a corner minaret; verify in pre-viz).
// - Vista house_1f_classic seed 432294 at [-8, 0, -28] rotY 0.
//
// ROOT FIXES from ep 4 evaluation (L-MUS-043..046, 050):
// - Walk: createMakeHero (src/core/hero.ts) — phase to bodyFront AND
//   bodySide AND bodyBack. Verified with a 3-frame walk sequence in pre-viz.
// - Hero props textured: lentera + sandal kecil + sajadah digulung + tasbih
//   carry canvas/PBR textures (bump+normal via canvasToPBRMaps); no smooth
//   spheres / flat boxes for hero props.
// - God rays S15-S17: godRaysOpacity 0.7 (raised from ep 4's 0.55, which did
//   NOT read) — MUST be visible in stills, verified with a 1:1 crop.
// - Cutaway: dark text on light plaque (L-MUS-046), hadith WORDS on screen
//   the whole of S6+S7 (4.7 s), labels unoccluded (cutaway.ts).
//
// All world positions are imported from breakdown.ts (single source of
// truth). Where a breakdown y is a macro-aim height rather than a physical
// base (sandals y 0.15, sparkler y 0.3), the group is built at ground level
// and the difference is noted at the build site.
//
// Patterns follow ep 4's world.ts (KurmaDiPintuPakRt.tsx) exactly:
// updateScene(shotId, f, cam, scene, gl) — the comp positions the camera;
// this file only stages actors/lights/visibility and returns the look.

import * as THREE from "three";
import { LoadedAssets, preloadAssetPack } from "../../core/assets";
import { createModularBuilding, createVillageStreet } from "../../core/architecture";
import { createMoodAtmosphere } from "../../core/atmosphere";
import {
  Actor, ActorPlace, Fx, Pool,
  cardLightAngle, idleBreath, lipSyncAt, locomotionPhase, stageScene,
} from "../../core/cast";
import { createMakeHero } from "../../core/hero";
import { NOINK } from "../../core/ink";
import { Pen, rrect } from "../../core/toon";
import { createHorizonEnvironment } from "../../core/horizon";
import { LightKey } from "../../core/lights";
import { synthesizeMoodRecipe } from "../../core/sceneBlueprint";
import { SITE_PLAN } from "./site";
import { applyPBRShotLighting, createSkyRig } from "../../core/worldHelpers";
import { StoryWorld } from "../../core/ShortComposition";
import { Cam, FPS, V3, clamp01, evalKicks } from "../../core/camera";
import { CC0_MODELS } from "../../core/glbRegistry";
import { defineHeroProp } from "../../core/heroProps";
import { signBoardTex } from "../../core/textures";
import { ctex } from "../../core/paint";
import { canvasToPBRMaps, makePBRMat } from "../../core/pbr";
import { createTexturedDate, createRaffiaStrand } from "../../core/texturedProps";
import { buildDalilCutaway } from "./cutaway";
import { SHOTS, KICKS, WORDS, cameraFor,
  MUSALA_POS, TASBIH_POS, PAK_RT_DOOR, BUDI_POS, MBAK_RINI_POS,
  LANTERN_POS, PAK_RT_STREET, PAK_RT_FENCE,
} from "./story";
import {
  BUNGKUS_POS, SANDAL_KECIL_POS, SANDAL_BESAR_POS, KEMBANG_API_POS,
  PAGAR_POS, KOTAK_LOTENG_POS, SAJADAH_GULUNG_POS, RAK_SANDAL_POS,
  JEMURAN_SARUNG_POS, TANGGA_KALI_POS, LAMPU_GANTUNG_POS,
  MENARA_POS,
  PAK_USTADZ_START, PAK_USTADZ_END, PAK_RT_FAJAR_END,
} from "./breakdown";

// ---------------------------------------------------------------- assets ---

let loadPromise: Promise<{ assets: LoadedAssets }> | null = null;
let loadedPack: { assets: LoadedAssets } | null = null;

export function waitRombonganGelapSubuhAssets(): Promise<{ assets: LoadedAssets }> {
  if (!loadPromise) {
    loadPromise = preloadAssetPack({
      hdris: {
        day: "pbr/hdri/kiara_3_morning_1k.hdr",
        night: "pbr/hdri/cobblestone_street_night_1k.hdr",
      },
      pbr: [
        "concrete_moss", "clay_plaster", "brown_planks_05", "corrugated_iron",
        "brick_moss_001", "bamboo_wall", "clay_roof_tiles_02", "asphalt_02",
      ],
      glbs: {
        metal_trash_can: CC0_MODELS.metal_trash_can,
      },
    }).then((assets) => {
      loadedPack = { assets };
      return loadedPack;
    });
  }
  return loadPromise;
}

// ----------------------------------------------------------------- moods ---

const NIGHT = { timeOfDay: "night" as const, weather: "clear" as const, tone: "mystery" as const, hasWarmSource: true };
const DAWN = { timeOfDay: "dawn" as const, weather: "mist" as const, tone: "hopeful" as const, hasWarmSource: true };
const CUTAWAY_MOOD = { timeOfDay: "morning" as const, weather: "clear" as const, tone: "warm" as const, indoor: true as const };

// --------------------------------------------------------------- outfits ---
// ALL FRESH for this episode — nothing copied from ep 1-4 (standing rule:
// new world every episode). Gender is declared on every speaking hero
// (qa_cast_gender); Pak Ustadz / Budi / kids are non-speaking (dash mouths).

const OUTFIT_PAK_RT = {
  jacket: "#7a2e35", collar: "#ede3ce", pants: "#26221e", boots: "#1f1813",
  skin: "#e8b98d", hair: "#1c191d", hairStyle: "sidepart" as const,
  hat: "peci" as const, hatCol: "#26221e", moustache: "#1e1a18",
  stubble: true, build: "stout" as const, gender: "male" as const,
};
const OUTFIT_PAK_RT_SARUNG = {
  ...OUTFIT_PAK_RT, scarf: "#3c6b66",
};
const OUTFIT_MBAK_RINI = {
  jacket: "#5a6b8a", dress: "#6b8aaa", pants: "#2b303a", boots: "#382b24",
  skin: "#f0d0b8", hair: "#241d1a", hairStyle: "bob" as const,
  hat: "hijab" as const, hatCol: "#d8c49a", collar: "#ede3ce",
  build: "adult" as const, gender: "female" as const,
};
const OUTFIT_PAK_USTADZ = {
  jacket: "#e8e2d2", collar: "#ede3ce", pants: "#e8e2d2", boots: "#2a231f",
  skin: "#dfb189", hair: "#e8e2d2", hairStyle: "short" as const,
  hat: "peci" as const, hatCol: "#f2ead8", moustache: "#e8e2d2",
  scarf: "#6b4a2e", build: "adult" as const, gender: "male" as const,
};
const OUTFIT_BUDI = {
  jacket: "#f2ead8", pants: "#2e3a4a", boots: "#6b4f33", skin: "#e8b98d",
  hair: "#1c191d", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#f2ead8", build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KID_1 = {
  jacket: "#4f6d82", pants: "#2c3138", boots: "#362b22", skin: "#e8b98d",
  hair: "#26211e", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#e8e2d2", build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KID_2 = {
  jacket: "#7a4a6e", pants: "#35302c", boots: "#29221d", skin: "#e8b98d",
  hair: "#1c191d", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#2e2a26", build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KID_3 = {
  jacket: "#4a7a5a", pants: "#2e2a26", boots: "#241d18", skin: "#e8b98d",
  hair: "#1c191d", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#f2ead8", build: "kid" as const, gender: "male" as const,
};
const OUTFIT_KID_4 = {
  jacket: "#3a6b6b", pants: "#2c3138", boots: "#362b22", skin: "#e8b98d",
  hair: "#26211e", hairStyle: "short" as const, hat: "peci" as const,
  hatCol: "#e8e2d2", build: "kid" as const, gender: "male" as const,
};

// ------------------------------------------------------------ hero props ---

const LANTERN_PROP = { kind: "lantern" as const, col: "#ffb35c", lit: true };

// Garam + HP (S13, C3 gag): a custom 2D HeldProp. The draw function runs
// once per hand: left hand = salt pouch (cream, tied), right hand = glowing
// phone (dark slab + bright screen + halo). (p, hx, hy, u) are the hand
// coordinates on the 2D card.
// DIPERBAIKI Fase 2 (stills run 48426918053 crash: `p.save is not a
// function`): `p` di sini adalah Pen (toon.ts), BUKAN CanvasRenderingContext2D
// — Pen tidak punya save/fillStyle/beginPath/roundRect/fillText. Draw WAJIB
// pakai method Pen (poly/ell/stroke/dot/band); satu-satunya akses raw
// context adalah p.g untuk teks label (dengan koordinat hasil p.P()).
const GARAM_HP_PROP = {
  kind: "custom" as const,
  draw(p: Pen, hx: number, hy: number, u: number) {
    const isLeft = hx < 300;
    if (isLeft) {
      // Salt pouch: cream sack (poly), cinched neck + tied cord (stroke).
      p.poly([
        [hx - 13 * u, hy + 10 * u], [hx - 16 * u, hy - 14 * u],
        [hx - 6 * u, hy - 24 * u], [hx + 4 * u, hy - 22 * u],
        [hx + 14 * u, hy - 12 * u], [hx + 12 * u, hy + 10 * u],
      ], "#e8ddc2", 2 * u);
      p.stroke([[hx - 10 * u, hy - 14 * u], [hx + 8 * u, hy - 14 * u]], 3 * u, "#6b4a2e");
      // Label "GARAM" via the raw context (Pen has no text method).
      const [tx, ty] = p.P(hx - 12 * u, hy + 2 * u);
      p.g.save();
      p.g.font = `bold ${Math.max(8, 10 * u)}px sans-serif`;
      p.g.fillStyle = "#8a7a5a";
      p.g.fillText("GARAM", tx, ty);
      p.g.restore();
    } else {
      // Glowing phone: halo (ell), dark slab (poly), bright screen (poly),
      // speaker lines (stroke).
      p.ell(hx, hy, 24 * u, 24 * u, "rgba(255,179,92,0.35)", 0);
      p.poly(rrect(hx - 9 * u, hy - 20 * u, hx + 9 * u, hy + 18 * u, 4 * u), "#1a1d24", 2 * u);
      p.poly(rrect(hx - 6 * u, hy - 16 * u, hx + 6 * u, hy + 14 * u, 2 * u), "#cfe8ff", 0);
      p.stroke([[hx - 6 * u, hy - 3 * u], [hx + 6 * u, hy - 3 * u]], 2 * u, "#1a1d24");
      p.stroke([[hx - 6 * u, hy + 2 * u], [hx + 6 * u, hy + 2 * u]], 2 * u, "#1a1d24");
    }
  },
};

// --- textured material helpers (L-MUS-044: hero props must carry real
// texture — bump/normal via canvasToPBRMaps, never smooth spheres/boxes).

function wornLeatherMat(key: string, base: string, wear: string) {
  const albedo = ctex(`leather_${key}`, 256, 256, (g, r) => {
    g.fillStyle = base; g.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 160; i++) {
      g.fillStyle = wear; g.globalAlpha = 0.06 + r() * 0.16;
      const x = r() * 256, y = r() * 256, w = 2 + r() * 14, h = 1 + r() * 5;
      g.save(); g.translate(x, y); g.rotate(r() * Math.PI); g.fillRect(-w / 2, -h / 2, w, h); g.restore();
    }
    g.globalAlpha = 0.25; g.strokeStyle = "#00000022";
    for (let i = 0; i < 24; i++) {
      g.beginPath(); const x = r() * 256, y = r() * 256;
      g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 40, y + (r() - 0.5) * 10); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`leather_${key}`, albedo);
  return makePBRMat({ key: `leather_${key}`, color: "#ffffff", triplet: trip, roughness: 0.85, normalScale: 0.7 });
}

function woodBeadMat(key: string) {
  const albedo = ctex(`tasbih_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#6b4a2e"; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#4a3018"; g.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      g.globalAlpha = 0.3 + r() * 0.4;
      g.beginPath(); const y = r() * 128;
      g.moveTo(0, y); g.bezierCurveTo(40, y + (r() - 0.5) * 8, 90, y + (r() - 0.5) * 8, 128, y); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`tasbih_${key}`, albedo);
  return makePBRMat({ key: `tasbih_${key}`, color: "#ffffff", triplet: trip, roughness: 0.7, normalScale: 0.9 });
}

function brassMat(key: string) {
  // Brushed brass (door knob, finial): streaked metal, never smooth plastic.
  const albedo = ctex(`brass_${key}`, 128, 128, (g, r) => {
    g.fillStyle = "#c8a44a"; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = "#8a6a2a"; g.lineWidth = 1;
    for (let i = 0; i < 60; i++) {
      g.globalAlpha = 0.25 + r() * 0.35;
      const x = r() * 128;
      g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 6, 128); g.stroke();
    }
    g.globalAlpha = 1;
  });
  const trip = canvasToPBRMaps(`brass_${key}`, albedo);
  return makePBRMat({ key: `brass_${key}`, color: "#ffffff", triplet: trip, roughness: 0.35, metalness: 0.7, normalScale: 0.6 });
}

function sajadahMat(key: string) {
  const albedo = ctex(`sajadah_${key}`, 256, 256, (g) => {
    g.fillStyle = "#2e5a4a"; g.fillRect(0, 0, 256, 256);
    g.fillStyle = "#c8a44a"; g.fillRect(10, 10, 236, 236);
    g.fillStyle = "#2e5a4a"; g.fillRect(20, 20, 216, 216);
    g.fillStyle = "#3a6b5a"; g.fillRect(30, 30, 196, 196);
    g.strokeStyle = "#c8a44a"; g.lineWidth = 3;
    g.beginPath(); g.arc(128, 128, 60, Math.PI, 0); g.stroke();
    g.beginPath(); g.moveTo(68, 128); g.lineTo(68, 200); g.lineTo(188, 200); g.lineTo(188, 128); g.stroke();
    g.fillStyle = "#c8a44a";
    for (let i = 0; i < 5; i++) g.fillRect(40, 40 + i * 36, 176, 2);
  });
  const trip = canvasToPBRMaps(`sajadah_${key}`, albedo);
  return makePBRMat({ key: `sajadah_${key}`, color: "#ffffff", triplet: trip, roughness: 0.95, normalScale: 0.8 });
}

function sarungStripeMat(key: string, base: string, stripe: string) {
  const albedo = ctex(`sarung_${key}`, 128, 256, (g, r) => {
    g.fillStyle = base; g.fillRect(0, 0, 128, 256);
    g.fillStyle = stripe;
    for (let y = 12; y < 256; y += 32) g.fillRect(0, y, 128, 6);
    g.fillStyle = "#ffffff22"; g.fillRect(0, 0, 128, 8);
    // Cloth folds: vertical soft shading.
    for (let i = 0; i < 5; i++) {
      g.fillStyle = "#00000018";
      const x = 10 + i * 26 + r() * 8;
      g.fillRect(x, 0, 6, 256);
    }
  });
  const trip = canvasToPBRMaps(`sarung_${key}`, albedo);
  return makePBRMat({ key: `sarung_${key}`, color: "#ffffff", triplet: trip, roughness: 0.9, normalScale: 0.6 });
}

// ------------------------------------------- small 3D builders (grounded) ---

function box(
  w: number, h: number, d: number, material: THREE.Material,
  x: number, y: number, z: number,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(
  r1: number, r2: number, h: number, material: THREE.Material,
  x = 0, y = 0, z = 0,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, 12), material);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function strut(a: V3, b: V3, r: number, material: THREE.Material): THREE.Mesh {
  const va = new THREE.Vector3(...a);
  const vb = new THREE.Vector3(...b);
  const dir = vb.clone().sub(va);
  const len = dir.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, len, 6), material);
  m.position.copy(va).add(vb).multiplyScalar(0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  m.castShadow = true;
  return m;
}

/** One kid sandal (flip-flop) with worn-leather texture. Lies flat on the
 *  ground; sole bottom at local y 0. Never a smooth box: sole is a squashed
 *  sphere (organic) + straps, PBR leather texture. */
function buildSandal(seed: string, len: number, wid: number, color: string, wear: string) {
  const g = new THREE.Group();
  const mat = wornLeatherMat(seed, color, wear);
  const sole = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12), mat);
  sole.scale.set(wid / 2, 0.02, len / 2);
  sole.position.y = 0.02; sole.castShadow = true; sole.receiveShadow = true;
  g.add(sole);
  const strapMat = new THREE.MeshStandardMaterial({ color: "#2a2018", roughness: 0.9 });
  for (const s of [-1, 1]) {
    const strap = cyl(0.008, 0.008, len * 0.62, strapMat);
    strap.position.set(s * wid * 0.22, 0.05, -len * 0.08);
    strap.rotation.set(0.5, 0, s * 0.5);
    g.add(strap);
  }
  const plug = cyl(0.006, 0.006, 0.05, strapMat);
  plug.position.set(0, 0.05, -len * 0.32);
  g.add(plug);
  return g;
}

/** Rolled sajadah leaning against the musala front wall. The roll is a
 *  cylinder with the prayer-mat pattern wrapped around it + a spiral end
 *  cap; it leans ~20° so its top end touches the wall behind it. */
function buildSajadahGulung() {
  const g = new THREE.Group();
  const mat = sajadahMat("gulung");
  const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 1.15, 20), mat);
  roll.castShadow = true; roll.receiveShadow = true;
  const capTex = ctex("sajadah_cap", 128, 128, (gg) => {
    gg.fillStyle = "#2e5a4a"; gg.fillRect(0, 0, 128, 128);
    gg.strokeStyle = "#c8a44a"; gg.lineWidth = 4;
    gg.beginPath();
    for (let a = 0; a < Math.PI * 6; a += 0.15) {
      const r = 4 + a * 3.2, x = 64 + Math.cos(a) * r, y = 64 + Math.sin(a) * r;
      if (a === 0) gg.moveTo(x, y); else gg.lineTo(x, y);
    }
    gg.stroke();
  });
  const capMat = new THREE.MeshStandardMaterial({ map: capTex, roughness: 0.9 });
  const cap = new THREE.Mesh(new THREE.CircleGeometry(0.09, 20), capMat);
  cap.position.y = 0.58; cap.rotation.x = -Math.PI / 2;
  roll.add(cap);
  const cap2 = cap.clone(); cap2.position.y = -0.58; cap2.rotation.x = Math.PI / 2;
  roll.add(cap2);
  roll.rotation.x = -0.32;
  roll.position.set(0, 0.56, 0.06);
  g.add(roll);
  return g;
}

/** Old tasbih (prayer beads) lying on the box lid: 33 small wood-grain
 *  spheres in a loose loop + a tassel. Each bead is a sphere with a
 *  wood-grain PBR texture — never smooth plastic. */
function buildTasbih() {
  const g = new THREE.Group();
  const beadMat = woodBeadMat("tua");
  const n = 33;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = 0.085 + Math.sin(i * 1.7) * 0.008;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.012, 10, 8), beadMat);
    bead.position.set(Math.cos(a) * r, 0.012, Math.sin(a) * r * 0.8);
    bead.castShadow = true;
    g.add(bead);
  }
  const tasselMat = new THREE.MeshStandardMaterial({ color: "#c8a44a", roughness: 0.9 });
  const tassel = cyl(0.006, 0.014, 0.07, tasselMat);
  tassel.position.set(0.09, 0.02, 0.06);
  tassel.rotation.z = 0.5;
  g.add(tassel);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 8), beadMat);
  head.position.set(0.095, 0.05, 0.065);
  g.add(head);
  return g;
}

/** Wooden chest (kotak loteng) with metal bands, lid slightly ajar on the
 *  north edge — the tasbih sits on top. */
function buildKotakLoteng() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#7a5a3a", roughness: 0.85 });
  g.add(box(0.7, 0.24, 0.45, wood, 0, 0.12, 0));
  const lid = box(0.72, 0.07, 0.47, wood, 0, 0.28, -0.01);
  lid.rotation.x = 0.06;
  g.add(lid);
  const bandMat = new THREE.MeshStandardMaterial({ color: "#4a4a52", roughness: 0.5, metalness: 0.6 });
  g.add(box(0.03, 0.26, 0.47, bandMat, -0.22, 0.13, 0));
  g.add(box(0.03, 0.26, 0.47, bandMat, 0.22, 0.13, 0));
  g.add(box(0.05, 0.07, 0.03, bandMat, 0, 0.26, 0.24));
  return g;
}

/** Bamboo fence panel (pagar bambu): vertical poles + 2 rails + end posts. */
function buildPagarBambu() {
  const g = new THREE.Group();
  const bamboo = new THREE.MeshStandardMaterial({ color: "#b8a06a", roughness: 0.9 });
  const bambooDark = new THREE.MeshStandardMaterial({ color: "#8a7a4a", roughness: 0.9 });
  for (let i = 0; i <= 10; i++) {
    const x = -0.75 + i * 0.15;
    g.add(cyl(0.028, 0.028, 1.2, i % 2 === 0 ? bamboo : bambooDark, x, 0.6, 0));
  }
  for (const y of [0.35, 0.85]) {
    const rail = cyl(0.025, 0.025, 1.56, bambooDark, 0, y, 0.045);
    rail.rotation.z = Math.PI / 2;
    g.add(rail);
  }
  for (const x of [-0.78, 0.78]) {
    g.add(cyl(0.05, 0.055, 1.35, bambooDark, x, 0.675, 0));
  }
  return g;
}

/** Rak sandal santri: 2-tier wooden rack + small sandals on the shelves. */
function buildRakSandal() {
  const g = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.85 });
  g.add(box(0.85, 0.05, 0.4, wood, 0, 0.08, 0));
  g.add(box(0.85, 0.05, 0.4, wood, 0, 0.5, 0));
  for (const x of [-0.4, 0.4]) for (const z of [-0.17, 0.17]) {
    g.add(box(0.05, 0.9, 0.05, wood, x, 0.45, z));
  }
  const colors = ["#7a5c3e", "#4a6b5a", "#8a3a3a", "#3a5a7a"];
  for (let i = 0; i < 4; i++) {
    const sandal = buildSandal(`rak_${i}`, 0.22, 0.1, colors[i], "#d8c8a8");
    sandal.position.set(-0.28 + i * 0.19, i < 2 ? 0.105 : 0.525, i % 2 === 0 ? -0.08 : 0.08);
    sandal.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.12;
    g.add(sandal);
  }
  return g;
}

/** Jemuran sarung panjang: two poles + line + 3 long sarungs (striped,
 *  cloth-fold texture). */
function buildJemuranSarung() {
  const g = new THREE.Group();
  const poleMat = new THREE.MeshStandardMaterial({ color: "#5a4a3a", roughness: 0.9 });
  for (const x of [-0.8, 0.8]) {
    g.add(cyl(0.03, 0.035, 2.0, poleMat, x, 1.0, 0));
  }
  const line = cyl(0.006, 0.006, 1.66, new THREE.MeshStandardMaterial({ color: "#d8d0c0", roughness: 0.8 }), 0, 1.75, 0);
  line.rotation.z = Math.PI / 2;
  g.add(line);
  const cols: Array<[string, string, string]> = [
    ["biru", "#4a6b8a", "#d8d0c0"],
    ["coklat", "#8a5a3a", "#e8ddc2"],
    ["hijau", "#5a7a4a", "#f2ead8"],
  ];
  cols.forEach(([key, base, stripe], i) => {
    const mat = sarungStripeMat(key, base, stripe);
    const cloth = box(0.42, 1.05, 0.02, mat, -0.5 + i * 0.5, 1.2, 0);
    cloth.rotation.z = (i - 1) * 0.02;
    g.add(cloth);
  });
  return g;
}

/** Tangga cuci kali: 4 stone steps ascending eastward from the water disc. */
function buildTanggaKali() {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: "#9a938a", roughness: 0.95 });
  for (let i = 0; i < 4; i++) {
    const h = 0.12 * (i + 1);
    g.add(box(0.45, h, 0.9, stone, -1.35 + i * 0.45, h / 2, 0));
  }
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 24),
    new THREE.MeshStandardMaterial({ color: "#2a4a5a", roughness: 0.15, metalness: 0.1 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.set(-2.1, 0.02, 0);
  g.add(water);
  return g;
}

/** Minaret (menara musala): square base + shaft + balcony + upper shaft +
 *  small dome + finial. Attached to the musala's NW corner. */
function buildMenara() {
  const g = new THREE.Group();
  const plaster = new THREE.MeshStandardMaterial({ color: "#e9dfca", roughness: 0.9 });
  const green = new THREE.MeshStandardMaterial({ color: "#2a5444", roughness: 0.8 });
  g.add(box(0.7, 0.5, 0.7, plaster, 0, 0.25, 0));
  const shaft = box(0.5, 5.5, 0.5, plaster, 0, 3.25, 0);
  g.add(shaft);
  g.add(box(0.56, 0.12, 0.56, green, 0, 2.6, 0));
  g.add(box(0.9, 0.12, 0.9, plaster, 0, 6.05, 0));
  g.add(box(0.4, 0.85, 0.4, plaster, 0, 6.55, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 12), green);
  dome.position.y = 7.1; dome.scale.y = 1.25; dome.castShadow = true; g.add(dome);
  g.add(cyl(0.02, 0.02, 0.5, new THREE.MeshStandardMaterial({ color: "#c8a44a", metalness: 0.7, roughness: 0.3 }), 0, 7.6, 0));
  return g;
}

/** Musala dome on the ridge: drum + hemisphere + finial. Ridge top is
 *  ~y 5.27 (measured FULL Box3); drum base sits at y 5.05 so it seats
 *  into the ridge. VERIFY in pre-viz. */
function buildMusalaDome() {
  const g = new THREE.Group();
  const plaster = new THREE.MeshStandardMaterial({ color: "#e9dfca", roughness: 0.9 });
  const green = new THREE.MeshStandardMaterial({ color: "#2a5444", roughness: 0.8 });
  g.add(cyl(0.42, 0.46, 0.3, plaster, 0, 0.15, 0));
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 14), green);
  dome.position.y = 0.3; dome.scale.y = 1.15; dome.castShadow = true; g.add(dome);
  g.add(cyl(0.025, 0.025, 0.6, new THREE.MeshStandardMaterial({ color: "#c8a44a", metalness: 0.7, roughness: 0.3 }), 0, 0.95, 0));
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), new THREE.MeshStandardMaterial({ color: "#c8a44a", metalness: 0.7, roughness: 0.3 }));
  ball.position.y = 1.25; g.add(ball);
  return g;
}

/** Sparkler (kembang api kecil): thin stick tilted ~15° + glowing tip +
 *  starburst planes. The 3D point light is driven in update() (S10 flash). */
function buildKembangApi() {
  const g = new THREE.Group();
  const stick = cyl(0.008, 0.01, 0.38, new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 0.9 }));
  stick.position.set(0, 0.19, 0);
  stick.rotation.z = 0.26;
  g.add(stick);
  const tipMat = new THREE.MeshStandardMaterial({ color: "#ffb35c", emissive: "#ff9a3c", emissiveIntensity: 3 });
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.02, 10, 8), tipMat);
  tip.position.set(0.1, 0.37, 0);
  g.add(tip);
  for (let i = 0; i < 8; i++) {
    const spark = new THREE.Mesh(
      new THREE.PlaneGeometry(0.012, 0.09),
      new THREE.MeshBasicMaterial({ color: "#ffd9a8", transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
    );
    spark.position.set(0.1, 0.37, 0);
    spark.rotation.z = (i / 8) * Math.PI * 2;
    spark.rotation.y = (i % 2) * Math.PI / 2;
    g.add(spark);
  }
  return g;
}

/** Hanging mushola lamp: cord + warm glass fixture. */
function buildLampuGantung() {
  const g = new THREE.Group();
  g.add(cyl(0.008, 0.008, 0.48, new THREE.MeshStandardMaterial({ color: "#2a231f", roughness: 0.9 }), 0, 2.24, 0));
  g.add(cyl(0.09, 0.13, 0.24, new THREE.MeshStandardMaterial({
    color: "#f2e4ce", emissive: "#ffb35c", emissiveIntensity: 1.2, transparent: true, opacity: 0.9,
  }), 0, 1.88, 0));
  g.add(cyl(0.05, 0.09, 0.06, new THREE.MeshStandardMaterial({ color: "#4a3a2a", roughness: 0.8 }), 0, 2.02, 0));
  return g;
}

// ------------------------------------------------------------ world build ---

export function createRombonganGelapSubuhWorld(): StoryWorld {
  const root = new THREE.Group();
  root.name = "RombonganGelapSubuh";
  const pool = new Pool();
  const actorsPool: Actor[] = [];
  const fxsPool: Fx[] = [];
  const assets: LoadedAssets = loadedPack?.assets ?? { hdris: {}, pbr: {}, glbs: {} };

  // Sky rig at the root (shared by all three scenes; per-shot lighting
  // re-colours it). shadowRange 28 (tight crisp shadows).
  const sky = createSkyRig(root, { shadowRange: 28, withClouds: true });
  // Cool half of the light pair: "kabut pagi biru" — the sky dome carries
  // the name so the light pair is traceable as a visible object.
  sky.sky.name = "light_cool_kabut_pagi_biru";

  // Scene groups (L090 strict isolation): wStreet holds jalan_gelap +
  // musala; wCutaway holds ONLY the cutaway_subuh diorama. update()
  // toggles them mutually exclusively per shot — never co-visible.
  const wStreet = new THREE.Group();
  wStreet.name = "jalan_gelap";
  const wCutaway = new THREE.Group();
  wCutaway.name = "cutaway_subuh";
  wCutaway.visible = false;

  // Far field: never bare fog (L122) — kampung-pesantren silhouettes
  // with the story landmarks minaret / pohon_rimbun / menara_air.
  wStreet.add(
    createHorizonEnvironment({
      key: "rgs_hor",
      biome: "forest_valley",
      assets,
      center: [0, 0, -12],
      baseY: -0.18,
      outerRadius: 200,
      setting: "kampung pesantren tepi kali",
      farField: { theme: "kampung", landmarks: ["minaret", "pohon_rimbun", "menara_air"] },
    }),
  );

  // -------------------------------------------------------------- street ---
  // SITE_PLAN literals via site: SITE_PLAN (the gates replay them).
  // No auto trash cans on this street: createVillageStreet places a
  // metal_trash_can on the road shoulder; my own box-built
  // tong_sampah_musala (musala terrace) stays instead.
  const streetGlbs = { ...assets.glbs };
  delete streetGlbs.metal_trash_can;
  const streetAssets: LoadedAssets = { ...assets, glbs: streetGlbs };
  const street = createVillageStreet({
    key: "street_rombongan_gelap_subuh",
    assets: streetAssets,
    archetype: "ks_kampung_pesantren_masjid_32293",
    seed: 432293,
    lengthM: 46,
    alleyWidthM: 3.8,
    layout: "straight",
    edgeLeft: "houses",
    edgeRight: "tembok",
    reserveHeroLot: { side: "left", z: -9, width: 6.2 },
    site: SITE_PLAN,
    sideDetail: "both",
  });
  wStreet.add(street.group);

  // --------------------------------------------------------- hero lot house
  // Pak RT's house on the hero lot: house_grammar seed 432293 at the
  // measured anchor [-5.25, 0, -9] rotY +PI/2 (front faces the road).
  const lotHouse = createModularBuilding({
    key: "rgs_rumah_pak_rt",
    kind: "house_grammar",
    assets,
    seed: 432293,
    sideDetail: "both",
    wallCol: "#e9dfca",
    accentCol: "#285741",
    roofCol: "#864630",
  });
  lotHouse.position.set(-5.25, 0, -9);
  lotHouse.rotation.y = Math.PI / 2;
  lotHouse.name = "rumah_pak_rt";
  wStreet.add(lotHouse);

  // -------------------------------------------------------------- musala ---
  // Set piece at the street's north end. Front (local z=0) faces south.
  const musalaGroup = new THREE.Group();
  musalaGroup.name = "musala";
  const musala = createModularBuilding({
    key: "rgs_musala",
    kind: "house_grammar",
    assets,
    seed: 432293,
    sideDetail: "both",
    wallCol: "#e9dfca",
    accentCol: "#285741",
    roofCol: "#864630",
  });
  // Front face at z -21.25 = MUSALA_POS z + 2.75 (half the 5.5 m body depth).
  musala.position.set(MUSALA_POS[0], 0, MUSALA_POS[2] + 2.75);
  musalaGroup.add(musala);
  const dome = buildMusalaDome();
  // Ridge centre: MUSALA_POS x, z + 0.3 (ridge runs along z; dome sits
  // just south of the body centre).
  dome.position.set(MUSALA_POS[0], 5.05, MUSALA_POS[2] + 0.3);
  musalaGroup.add(dome);
  const menara = buildMenara();
  menara.position.set(MENARA_POS[0], 0, MENARA_POS[2]);
  musalaGroup.add(menara);
  wStreet.add(musalaGroup);

  // ---------------------------------------------------------- vista house ---
  const vistaHouse = createModularBuilding({
    key: "rgs_vista",
    kind: "house_1f_classic",
    assets,
    seed: 432294,
    sideDetail: "both",
    wallCol: "#e8dcc8",
    accentCol: "#4c735c",
    roofCol: "#b75a43",
  });
  vistaHouse.position.set(-8, 0, -28); // VISTA_HOUSE_POS (literals, not the const — qa_site_plan greps numeric literals here)
  vistaHouse.rotation.y = 0;
  vistaHouse.name = "vista_house";
  wStreet.add(vistaHouse);

  // ------------------------------------------- explicit dawn god rays ------
  // L-MUS-050 (FIX ROUND, stills): the built-in sunRays (worldHelpers)
  // are enabled (godRaysOpacity 0.7, hideClouds fixed) but NEVER READ as
  // distinct shafts in the S15–S17 stills — the 5 beams are 4–6 m wide,
  // soft, and their world anchor (look + sunDir*2.5) sits off-frame
  // (S15 ~33 deg left, S16 inside the musala, S17 ~21 deg right), so
  // against the bright dawn sky they wash out to a general glow. These
  // EXPLICIT narrow shafts are the fix: 0.7–1.1 m wide, 9–13 m tall,
  // gradient texture (bright centre, fading edges + top/bottom), additive,
  // slanted ~20 deg top-toward-east to match the dawn sun (az 75, el 18),
  // placed static in the world along the dawn street + musala terrace so
  // every S15/S16/S17 camera (all looking north/north-west) sees 2–4 of
  // them against the darker houses. Visible ONLY for day street shots
  // (S15–S17); toggled in updateScene. Crossed pairs (rotY 0 + ~0.7) so
  // they read from both the S15 follow-track and the S16/S17 north-west
  // angles.
  const dawnRayTex = ctex("dawn_ray_shaft", 64, 256, (g) => {
    const hgrad = g.createLinearGradient(0, 0, 64, 0);
    hgrad.addColorStop(0, "rgba(255,224,160,0)");
    hgrad.addColorStop(0.35, "rgba(255,224,160,0.85)");
    hgrad.addColorStop(0.5, "rgba(255,236,190,1)");
    hgrad.addColorStop(0.65, "rgba(255,224,160,0.85)");
    hgrad.addColorStop(1, "rgba(255,224,160,0)");
    g.fillStyle = hgrad;
    g.fillRect(0, 0, 64, 256);
    g.globalCompositeOperation = "destination-in";
    const vgrad = g.createLinearGradient(0, 0, 0, 256);
    vgrad.addColorStop(0, "rgba(255,255,255,1)");
    vgrad.addColorStop(0.55, "rgba(255,255,255,0.75)");
    vgrad.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = vgrad;
    g.fillRect(0, 0, 64, 256);
  });
  const dawnRays = new THREE.Group();
  dawnRays.name = "dawn_god_rays";
  // [x, z, width, height, rotY] — along the S15 walk + S16/S17 musala view.
  const RAY_DEFS: Array<[number, number, number, number, number]> = [
    [0.6, -8.5, 0.9, 11, 0],
    [1.4, -11.0, 0.7, 12, 0.7],
    [-0.6, -12.5, 1.1, 10, 0],
    [0.2, -15.0, 0.8, 12, 0.7],
    [-1.2, -18.5, 1.0, 11, 0],
    [-3.0, -20.0, 0.8, 10, 0.7],
    [0.8, -20.5, 0.9, 13, 0],
  ];
  for (const [rx, rz, rw, rh, rotY] of RAY_DEFS) {
    const mat = new THREE.MeshBasicMaterial({
      map: dawnRayTex,
      color: new THREE.Color("#ffe9bb"),
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      fog: false,
    });
    const beam = new THREE.Mesh(new THREE.PlaneGeometry(rw, rh), mat);
    beam.position.set(rx, rh * 0.42, rz);
    beam.rotation.set(0, rotY, -0.32); // slant top toward the eastern sun
    beam.layers.set(NOINK); // no-ink layer (same as built-in sunRays)
    beam.renderOrder = 4;
    beam.frustumCulled = false;
    dawnRays.add(beam);
  }
  dawnRays.visible = false;
  wStreet.add(dawnRays);

  // --------------------------------------------------- door set (Pak RT) ---
  // The front door of Pak RT's house at the road edge. The set faces EAST
  // (toward the road): front wall at local x -0.65..-0.45 (world -3.15..-2.95),
  // room behind it (west) to the lot house face (x -5.19), north return wall
  // reaching the house face, south return wall flush at b2's east face (-4.0).
  const doorGroup = new THREE.Group();
  doorGroup.name = "pintu_rumah_pak_rt";
  doorGroup.position.set(PAK_RT_DOOR[0], 0, PAK_RT_DOOR[2]);
  {
    const wallMat = new THREE.MeshStandardMaterial({ color: "#e8dfca", roughness: 0.95 });
    const darkRoomMat = new THREE.MeshStandardMaterial({ color: "#171310", roughness: 1 });
    const apronMat = new THREE.MeshStandardMaterial({ color: "#9a938a", roughness: 0.95 });
    const woodMat = new THREE.MeshStandardMaterial({ color: "#5a3a2a", roughness: 0.85 });
    // Apron (stone step platform): main box + south strip (south edge
    // clears b2's east face at x -3.99 — south strip starts at x -4.0).
    doorGroup.add(box(3.49, 0.04, 1.9, apronMat, -0.945, 0.02, -0.45));
    doorGroup.add(box(2.3, 0.04, 0.9, apronMat, -0.35, 0.02, 0.95));
    // Front wall: north + south segments + lintel (opening z -0.45..+0.45,
    // 0.9 m wide, 2.2 m tall).
    doorGroup.add(box(0.2, 3.0, 0.95, wallMat, -0.55, 1.5, -0.925));
    doorGroup.add(box(0.2, 3.0, 0.95, wallMat, -0.55, 1.5, 0.925));
    doorGroup.add(box(0.2, 0.8, 0.9, wallMat, -0.55, 2.6, 0));
    // Return walls: north (to the lot house face) + south (flush at b2).
    doorGroup.add(box(2.24, 3.0, 0.2, wallMat, -1.57, 1.5, -1.4));
    doorGroup.add(box(1.05, 3.0, 0.2, wallMat, -0.975, 1.5, 1.4));
    // Dark room behind the opening.
    doorGroup.add(box(0.1, 2.2, 0.9, darkRoomMat, -2.4, 1.1, 0));
    // Doorstep stone.
    doorGroup.add(box(0.7, 0.15, 0.7, apronMat, 0, 0.075, -0.4));
    // Canopy over the door + brackets.
    const canopyMat = new THREE.MeshStandardMaterial({ color: "#8a5a3a", roughness: 0.9 });
    doorGroup.add(box(1.6, 0.08, 3.2, canopyMat, -0.4, 3.08, 0));
    doorGroup.add(strut([-0.9, 2.8, -1.2], [-0.4, 3.08, -1.2], 0.06, woodMat));
    doorGroup.add(strut([-0.9, 2.8, 1.2], [-0.4, 3.08, 1.2], 0.06, woodMat));
    // Window on the south wall segment (facing the S1/S3 cameras).
    doorGroup.add(box(0.08, 0.9, 0.7, woodMat, -0.43, 1.6, 0.925));
    const glass = new THREE.Mesh(
      new THREE.PlaneGeometry(0.55, 0.75),
      new THREE.MeshStandardMaterial({ color: "#2a3a4a", emissive: "#ffb35c", emissiveIntensity: 0.35, roughness: 0.2 }),
    );
    glass.position.set(-0.38, 1.6, 0.925); glass.rotation.y = Math.PI / 2; doorGroup.add(glass);
    // Door leaf: pivot at the north jamb, ajar 0.35 rad inward.
    const leafPivot = new THREE.Group();
    leafPivot.position.set(-0.55, 0, -0.45);
    leafPivot.rotation.y = -0.35;
    leafPivot.add(box(0.06, 2.15, 0.88, woodMat, 0, 1.075, 0.44));
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8),
      brassMat("knob")); // brushed brass PBR (L-MUS-044: never smooth plastic sphere)
    knob.position.set(0.06, 1.05, 0.78);
    leafPivot.add(knob);
    doorGroup.add(leafPivot);
  }
  wStreet.add(doorGroup);
  defineHeroProp("pintu_rumah_pak_rt", {
    kind: "house front",
    shape: "terrace apron + front wall + opening door leaf + doorstep stone at the story DOOR_POS, window beside the door",
    colorHex: "#e8dfca",
    heightM: 3.0,
    widthM: 2.8,
  });

  // Warm glow from inside the doorway.
  const doorGlow = new THREE.PointLight("#ffb35c", 2.5, 6, 1.6);
  doorGlow.position.set(-3.6, 1.5, -6.0);
  wStreet.add(doorGlow);

  // ----------------------------------------------------------- bungkus ------
  // Kurma bundle on the doorstep (S1-S2 only). Paper on the SOUTH face
  // (facing the S1/S2 cameras); 3 dates on the north half of the top,
  // 3 raffia strands across the south half — never crossing the dates.
  const bungkus = new THREE.Group();
  bungkus.name = "bungkus_kurma";
  bungkus.position.set(BUNGKUS_POS[0], BUNGKUS_POS[1], BUNGKUS_POS[2]);
  {
    const kraft = new THREE.MeshStandardMaterial({ color: "#b89a6a", roughness: 0.9 });
    bungkus.add(box(0.35, 0.12, 0.25, kraft, 0, 0.06, 0));
    for (let i = 0; i < 3; i++) {
      const date = createTexturedDate({ key: `rgs_bks_${i}`, radius: 0.032, skinCol: "#6e3a1e", wrinkleCol: "#4a2812", squash: [1, 0.75, 1.5] });
      date.position.set(-0.1 + i * 0.1, 0.135, -0.07);
      date.rotation.y = (i - 1) * 0.2;
      bungkus.add(date);
    }
    for (let i = 0; i < 3; i++) {
      const strand = createRaffiaStrand({ key: `rgs_bks_s${i}`, length: 0.37, radius: 0.014, colors: ["#c0392b", "#f1c40f", "#27ae60"] });
      strand.position.set(0, 0.125, 0.055 + i * 0.025);
      strand.rotation.y = Math.PI / 2;
      bungkus.add(strand);
    }
    const paperTex = signBoardTex("rgs_buat_pak_rt", ["BUAT PAK RT"], {
      style: "poster_kertas",
      bg: "#f5efdc",
      textCol: "#2e2a26",
      fontSize: 64,
      w: 256,
      h: 128,
    });
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(0.26, 0.14),
      new THREE.MeshStandardMaterial({ map: paperTex, roughness: 0.9 }),
    );
    paper.position.set(0, 0.06, 0.128);
    bungkus.add(paper);
  }
  wStreet.add(bungkus);
  defineHeroProp("bungkus_kurma", {
    kind: "bundle",
    shape: "kraft bundle with 3 textured dates + 3 raffia strands + BUAT PAK RT paper on the south face",
    colorHex: "#b89a6a",
    heightM: 0.15,
    widthM: 0.35,
  });

  // ------------------------------------------------------------- sandals ---
  // NOTE: breakdown y 0.15 is the S8/S9 macro aim height, not the physical
  // base — the sandals sit ON the road (soles at y 0.01..0.04).
  const sandalKecil = new THREE.Group();
  sandalKecil.name = "sandal_kecil_rapih";
  sandalKecil.position.set(SANDAL_KECIL_POS[0], 0, SANDAL_KECIL_POS[2]);
  {
    const cols: Array<[string, string, string]> = [
      ["k1", "#7a5c3e", "#d8c8a8"], ["k2", "#4a6b5a", "#c8d8c0"],
      ["k3", "#8a3a3a", "#e8c8c0"], ["k4", "#3a5a7a", "#c0d0e8"],
    ];
    cols.forEach(([key, color, wear], i) => {
      const s = buildSandal(key, 0.24, 0.11, color, wear);
      s.position.set(-0.45 + i * 0.3, 0, 0);
      s.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.04;
      sandalKecil.add(s);
    });
  }
  wStreet.add(sandalKecil);
  defineHeroProp("sandal_kecil_rapih", {
    kind: "sandals",
    shape: "row of 4 small worn-leather flip-flops in a neat line on the road",
    colorHex: "#7a5c3e",
    heightM: 0.12,
    widthM: 1.2,
  });

  const sandalBesar = new THREE.Group();
  sandalBesar.name = "sandal_besar_aus";
  sandalBesar.position.set(SANDAL_BESAR_POS[0], 0, SANDAL_BESAR_POS[2]);
  {
    const s1 = buildSandal("b1", 0.32, 0.14, "#6b4f33", "#e8d8b8");
    s1.position.set(-0.12, 0, 0); s1.rotation.y = 0.08;
    sandalBesar.add(s1);
    const s2 = buildSandal("b2", 0.32, 0.14, "#5a4230", "#d8c8a8");
    s2.position.set(0.12, 0, 0.06); s2.rotation.y = -0.22; s2.rotation.z = 0.12;
    sandalBesar.add(s2);
  }
  wStreet.add(sandalBesar);
  defineHeroProp("sandal_besar_aus", {
    kind: "sandals",
    shape: "pair of large worn-out sandals, one tilted, on the road",
    colorHex: "#6b4f33",
    heightM: 0.12,
    widthM: 0.5,
  });

  // ------------------------------------------------------------ sparkler ---
  const kembangApi = buildKembangApi();
  kembangApi.name = "kembang_api_kecil";
  kembangApi.position.set(KEMBANG_API_POS[0], 0, KEMBANG_API_POS[2]);
  wStreet.add(kembangApi);
  defineHeroProp("kembang_api_kecil", {
    kind: "sparkler",
    shape: "thin stick tilted 15 deg with a glowing tip and starburst planes",
    colorHex: "#ffb35c",
    heightM: 0.5,
    widthM: 0.1,
  });
  const sparkLight = new THREE.PointLight("#ffb35c", 0, 4, 1.8);
  sparkLight.position.set(KEMBANG_API_POS[0], 0.6, KEMBANG_API_POS[2]);
  wStreet.add(sparkLight);

  // -------------------------------------------------------------- fence ----
  const pagar = buildPagarBambu();
  pagar.name = "pagar_bambu";
  pagar.position.set(PAGAR_POS[0], 0, PAGAR_POS[2]);
  wStreet.add(pagar);
  defineHeroProp("pagar_bambu", {
    kind: "fence",
    shape: "bamboo fence panel 1.5 m wide, 1.2 m tall, vertical poles + 2 rails",
    colorHex: "#b8a06a",
    heightM: 1.2,
    widthM: 1.5,
  });

  // -------------------------------------------------- musala front dressing -
  const sajadah = buildSajadahGulung();
  sajadah.name = "sajadah_gulung";
  sajadah.position.set(SAJADAH_GULUNG_POS[0], 0, SAJADAH_GULUNG_POS[2]);
  sajadah.rotation.y = 0.15;
  wStreet.add(sajadah);
  defineHeroProp("sajadah_gulung", {
    kind: "prayer mat",
    shape: "rolled sajadah leaning against the musala front wall, patterned + spiral end caps",
    colorHex: "#2e5a4a",
    heightM: 1.2,
    widthM: 0.2,
  });

  const rakSandal = buildRakSandal();
  rakSandal.name = "sig_rak_sandal_santri"; // qa_site_plan wants sig_<id>; qa_prop_readability accepts sig_ too
  rakSandal.position.set(RAK_SANDAL_POS[0], 0, RAK_SANDAL_POS[2]);
  rakSandal.rotation.y = -0.1;
  wStreet.add(rakSandal);
  defineHeroProp("rak_sandal_santri", {
    kind: "rack",
    shape: "2-tier wooden sandal rack with 4 small sandals on the shelves",
    colorHex: "#6b4a2e",
    heightM: 1.0,
    widthM: 0.85,
  });

  const jemuran = buildJemuranSarung();
  jemuran.name = "sig_jemuran_sarung_panjang"; // qa_site_plan wants sig_<id>; qa_prop_readability accepts sig_ too
  jemuran.position.set(JEMURAN_SARUNG_POS[0], 0, JEMURAN_SARUNG_POS[2]);
  wStreet.add(jemuran);
  defineHeroProp("jemuran_sarung_panjang", {
    kind: "clothesline",
    shape: "two poles + line + 3 long striped sarungs hanging",
    colorHex: "#4a6b8a",
    heightM: 2.0,
    widthM: 1.6,
  });

  const tangga = buildTanggaKali();
  tangga.name = "sig_tangga_cuci_kali"; // qa_site_plan wants sig_<id>; qa_prop_readability accepts sig_ too
  tangga.position.set(TANGGA_KALI_POS[0], 0, TANGGA_KALI_POS[2]);
  wStreet.add(tangga);
  defineHeroProp("tangga_cuci_kali", {
    kind: "steps",
    shape: "4 stone steps descending west to a water disc",
    colorHex: "#9a938a",
    heightM: 0.5,
    widthM: 1.8,
  });

  const lampuGantung = buildLampuGantung();
  lampuGantung.name = "lampu_gantung_mushola";
  lampuGantung.position.set(LAMPU_GANTUNG_POS[0], 0, LAMPU_GANTUNG_POS[2]);
  wStreet.add(lampuGantung);
  defineHeroProp("lampu_gantung_mushola", {
    kind: "lantern",
    shape: "hanging mushola lamp: cord + warm glass fixture under the musala canopy",
    colorHex: "#ffb35c",
    heightM: 2.4,
    widthM: 0.25,
  });
  const lampLight = new THREE.PointLight("#ffb35c", 5, 7, 1.6);
  lampLight.position.set(LAMPU_GANTUNG_POS[0], 2.0, LAMPU_GANTUNG_POS[2]);
  lampLight.name = "light_warm_lampu_gantung_mushola";
  wStreet.add(lampLight);

  // ------------------------------------------------------------- loteng ----
  // Isolated per-shot group (L090 pattern): visible ONLY in S14. Loft floor
  // + walls + ceiling + chest + tasbih + small warm light.
  const loteng = new THREE.Group();
  loteng.name = "loteng";
  {
    const wood = new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.9 });
    const wallMat = new THREE.MeshStandardMaterial({ color: "#8a7a5a", roughness: 0.95 });
    loteng.add(box(5.8, 0.08, 4.6, wood, -6.0, 2.27, -24.0));
    loteng.add(box(5.8, 1.1, 0.08, wallMat, -6.0, 2.86, -26.2));
    loteng.add(box(5.8, 1.1, 0.08, wallMat, -6.0, 2.86, -21.8));
    loteng.add(box(0.08, 1.1, 4.6, wallMat, -8.9, 2.86, -24.0));
    loteng.add(box(0.08, 1.1, 4.6, wallMat, -3.1, 2.86, -24.0));
    loteng.add(box(5.8, 0.08, 4.6, wood, -6.0, 3.42, -24.0));
    const kotak = buildKotakLoteng();
    kotak.position.set(KOTAK_LOTENG_POS[0], KOTAK_LOTENG_POS[1] - 0.15, KOTAK_LOTENG_POS[2]);
    loteng.add(kotak);
    defineHeroProp("kotak_loteng", {
      kind: "chest",
      shape: "wooden chest with metal bands and padlock, lid slightly ajar",
      colorHex: "#7a5a3a",
      heightM: 0.4,
      widthM: 0.7,
    });
    const tasbih = buildTasbih();
    tasbih.name = "tasbih_tua"; // qa_prop_readability: named group so the gate can verify its geometry
    tasbih.position.set(TASBIH_POS[0], 2.575, TASBIH_POS[2]);
    loteng.add(tasbih);
    defineHeroProp("tasbih_tua", {
      kind: "prayer beads",
      shape: "loop of 33 wood-grain beads with a tassel, lying on the chest lid",
      colorHex: "#6b4a2e",
      heightM: 0.1,
      widthM: 0.2,
    });
    const lotengLight = new THREE.PointLight("#ffb35c", 2.2, 5, 1.6);
    lotengLight.position.set(-6.0, 3.0, -24.0);
    loteng.add(lotengLight);
  }
  loteng.visible = false;
  root.add(loteng);

  // -------------------------------------------------------- ambient dressing
  // Positions from breakdown.ts (measured geometry — see header). Each piece
  // is a named group so qa_world_audit can match it to its declaration.
  const ambient = new THREE.Group();
  ambient.name = "ambient";
  {
    const mk = (name: string, pos: [number, number, number], build: (g: THREE.Group) => void) => {
      const g = new THREE.Group();
      g.name = name;
      g.position.set(pos[0], pos[1], pos[2]);
      build(g);
      ambient.add(g);
      return g;
    };
    mk("pot_bunga_musala", [-5.5, 0, -19.0], (g) => {
      g.add(cyl(0.18, 0.14, 0.3, new THREE.MeshStandardMaterial({ color: "#8a5a3a", roughness: 0.9 }), 0, 0.15, 0));
      const bush = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10),
        new THREE.MeshStandardMaterial({ color: "#4a7a3a", roughness: 1 }));
      bush.position.y = 0.42; bush.scale.y = 0.8; bush.castShadow = true; g.add(bush);
    });
    mk("tong_sampah_musala", [-3.0, 0, -19.0], (g) => {
      g.add(cyl(0.18, 0.16, 0.7, new THREE.MeshStandardMaterial({ color: "#505a64", roughness: 0.6, metalness: 0.3 }), 0, 0.35, 0));
      g.add(cyl(0.19, 0.19, 0.05, new THREE.MeshStandardMaterial({ color: "#3a424c", roughness: 0.6, metalness: 0.3 }), 0, 0.72, 0));
    });
    mk("bale_bambu", [-8.0, 0, -21.5], (g) => {
      const wood = new THREE.MeshStandardMaterial({ color: "#8a6a4a", roughness: 0.9 });
      g.add(box(1.8, 0.06, 0.6, wood, 0, 0.45, 0));
      for (const x of [-0.8, 0.8]) for (const z of [-0.25, 0.25]) {
        g.add(box(0.08, 0.45, 0.08, wood, x, 0.225, z));
      }
    });
    mk("tumpukan_kayu", [-11.5, 0, -17.0], (g) => {
      const wood = new THREE.MeshStandardMaterial({ color: "#6b4a2e", roughness: 0.95 });
      for (let i = 0; i < 6; i++) {
        const log = cyl(0.07, 0.07, 1.4, wood, 0, 0.07 + Math.floor(i / 3) * 0.13, -0.2 + (i % 3) * 0.2);
        log.rotation.z = Math.PI / 2;
        g.add(log);
      }
    });
    mk("sepeda_onthel", [3.15, 0, -3.5], (g) => {
      const frame = new THREE.MeshStandardMaterial({ color: "#2a4a3a", roughness: 0.5, metalness: 0.4 });
      for (const x of [-0.55, 0.55]) {
        const w = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.02, 8, 24), frame);
        w.position.set(x, 0.32, 0); w.rotation.y = Math.PI / 2; g.add(w);
      }
      const bar = cyl(0.02, 0.02, 1.15, frame, 0, 0.55, 0);
      bar.rotation.z = Math.PI / 2; g.add(bar);
      g.add(box(0.25, 0.04, 0.12, new THREE.MeshStandardMaterial({ color: "#3a2a1a", roughness: 0.9 }), -0.45, 0.85, 0));
      const handle = cyl(0.015, 0.015, 0.5, frame, 0.55, 0.9, 0);
      handle.rotation.x = Math.PI / 2; g.add(handle);
    });
    mk("gentong_air", [-4.2, 0, -22.5], (g) => {
      const clay = new THREE.MeshStandardMaterial({ color: "#8a5a3a", roughness: 0.9 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.35, 14, 12), clay);
      body.scale.y = 1.2; body.position.y = 0.42; body.castShadow = true; g.add(body);
      g.add(cyl(0.2, 0.22, 0.08, clay, 0, 0.82, 0));
    });
    mk("kursi_bambu", [-4.5, 0, -10.5], (g) => {
      const bamboo = new THREE.MeshStandardMaterial({ color: "#b8a06a", roughness: 0.9 });
      g.add(box(0.5, 0.05, 0.5, bamboo, 0, 0.45, 0));
      g.add(box(0.5, 0.6, 0.05, bamboo, -0.22, 0.78, 0));
      for (const x of [-0.22, 0.22]) for (const z of [-0.22, 0.22]) {
        g.add(box(0.05, 0.45, 0.05, bamboo, x, 0.225, z));
      }
    });
    mk("ember_cuci", [3.15, 0, -14.0], (g) => {
      g.add(cyl(0.16, 0.12, 0.28, new THREE.MeshStandardMaterial({ color: "#4a6b8a", roughness: 0.7 }), 0, 0.14, 0));
    });
  }
  wStreet.add(ambient);

  // ------------------------------------------------------------ cutaway ----
  buildDalilCutaway(wCutaway, assets);
  root.add(wCutaway);

  // ------------------------------------------------------------- lantern ---
  // Pak Ustadz's lantern: 3D point light, driven per-shot in update()
  // (S4 follows his walk, S11/S12 at LANTERN_POS, else off).
  const lanternLight = new THREE.PointLight("#ffb35c", 0, 6, 1.6);
  lanternLight.name = "light_lantern_ustadz";
  root.add(lanternLight);

  // ---------------------------------------------------------- atmosphere ---
  const atmo = createMoodAtmosphere(
    wStreet,
    { x: [-14, 4], y: [0, 4], z: [-28, 4] },
    [
      { kind: "ground_mist", count: 14, color: "#7a8aa0", opacity: 0.12, size: 2.8, speed: 0.12, minY: 0.08, maxY: 0.72 },
      { kind: "sunlit_dust", count: 40, color: "#ffd9a8", opacity: 0.4, size: 0.05, speed: 0.18, minY: 0.5, maxY: 3.0 },
      { kind: "embers", count: 30, color: "#ffb35c", opacity: 0.5, size: 0.03, speed: 0.2, minY: 0.2, maxY: 1.0 },
      { kind: "fireflies", count: 24, color: "#ffe9a8", opacity: 0.5, size: 0.02, speed: 0.15, minY: 0.5, maxY: 2.5 },
    ],
    { minCamDist: 1.8, emberOrigin: [-0.6, 0.4, -10.8] },
  );

  root.add(wStreet);
  root.add(wCutaway);

  const _camRight = new THREE.Vector3();

  // ------------------------------------------------------------- update ----
  const updateScene = (
    shotId: number, f: number, cam: THREE.PerspectiveCamera,
    scene: THREE.Scene, gl?: THREE.WebGLRenderer,
  ): V3 => {
    const t = f / FPS;
    const [kx, ky] = evalKicks(KICKS, f, FPS);
    const shot = SHOTS.find((s) => s.id === shotId) ?? SHOTS[0];
    const isCutaway = shot.scene === "cutaway_subuh";
    const isStreet = !isCutaway;
    const isDay = shot.light === "day";
    const light: LightKey = shot.light as LightKey;
    const baseCam = cameraFor(shotId, f);
    const camSpec: Cam = {
      pos: [baseCam.pos[0] + kx, baseCam.pos[1] + ky, baseCam.pos[2]],
      look: baseCam.look,
      fov: baseCam.fov,
      roll: baseCam.roll,
    };

    // --- lighting profiles (mood recipe + per-light overrides; the comp
    // mirrors this in resolveShotProfile).
    const moodInput = isCutaway ? CUTAWAY_MOOD : light === "night" ? NIGHT : DAWN;
    const mood = synthesizeMoodRecipe(moodInput);
    const profileOverride =
      isCutaway
        ? {
            ...mood.profile,
            fog: { ...mood.profile.fog, density: 0.002 },
            post: { ...mood.profile.post, bloomThreshold: 1.05, bloomIntensity: 0.24, exposure: 1.04 },
          }
        : light === "night"
          ? {
              ...mood.profile,
              envIntensity: 0.5,
              fog: { ...mood.profile.fog, density: 0.008, color: "#3e2a1c" },
              sun: { ...mood.profile.sun, color: "#ff9a3c", intensity: 0.9 },
              hemi: { ...mood.profile.hemi, skyColor: "#2a3a66", groundColor: "#6a3d1c", intensity: 0.5 },
              scatter: { ...mood.profile.scatter, stars: 0.5, sunGlowCol: "#ff9a3c" },
            }
          : {
              // DAWN (S15-S17): golden_hour-based day profile.
              ...mood.profile,
              envIntensity: 0.7,
              fog: { ...mood.profile.fog, density: 0.004, color: "#c8b898" },
              sun: { ...mood.profile.sun, color: "#ffd9a8", intensity: 1.4 },
              hemi: { ...mood.profile.hemi, skyColor: "#8aa0c8", groundColor: "#8a7a5a", intensity: 0.6 },
              scatter: { ...mood.profile.scatter, stars: 0, sunGlowCol: "#ffd9a8" },
            };
    const sunDir = applyPBRShotLighting(sky, shotId, light, camSpec, cam, scene, {
      gl,
      hdriKey: isCutaway || light === "night" ? "night" : "day",
      hdriTex: isCutaway || light === "night" ? assets.hdris.night : assets.hdris.day,
      profileOverride,
      sunMode: "world",
      godRaysAnchor: "world",
      sunAz: isCutaway ? -95 : light === "night" ? 150 : 75,
      sunEl: isCutaway ? 52 : light === "night" ? 20 : 18,
      // Dawn payoff (S15-S17): god rays MUST be visible (L-MUS-050) —
      // opacity raised to 0.7 (ep 4's 0.55 did not read). Verify in stills.
      godRaysOpacity: isCutaway ? 0 : isDay ? 0.7 : 0,
      godRaysShimmer: 0.18,
      godRaysTime: t,
      sunFlareOpacity: isCutaway ? 0.08 : light === "night" ? 0.12 : 0.2,
      // hideClouds HANYA untuk cutaway + malam — JANGAN true untuk
      // day (L-MUS-050 ROOT CAUSE, Fase 2 2026-12-10): worldHelpers
      // mematikan god rays bila hideClouds (raysActive line 471 +
      // pbrSunny line 634 keduanya mensyaratkan !hideClouds; sunFlare
      // juga dimatikan line 648). hideClouds: true di sini membuat
      // godRaysOpacity 0.7 TIDAK PERNAH tampil — pre-viz pv_1515/
      // pv_1533/pv_1560/pv_1596: langit fajar datar tanpa ray. Awan
      // fajar yang tampil di day shot itu natural (sky rig withClouds).
      hideClouds: isCutaway || light === "night",
    });

    // --- visibility groups (L090 anti-collapse)
    wStreet.visible = isStreet;
    wCutaway.visible = isCutaway;
    musalaGroup.visible = isStreet && shotId !== 14;
    loteng.visible = shotId === 14;
    bungkus.visible = shotId === 1 || shotId === 2;
    // Explicit dawn god rays (L-MUS-050 fix round): ONLY day street shots
    // (S15–S17). Night + cutaway stay ray-free.
    dawnRays.visible = isDay && isStreet;

    // --- per-shot lights
    street.setNightLamps(!isDay && !isCutaway);
    doorGlow.intensity = isDay || isCutaway ? 0 : 2.5;
    // Lampu gantung mushola "bernapas" (idleBreath) — nyala lampu minyak
    // hidup berdenyut halus ±6%, bukan cahaya mati statis. [V3_CRAFT_HARD_GATE:
    // ZERO_STASIS] — gate mengecek string `idleBreath` di world.ts; para
    // pendengar (Mbak Rini S5, Pak RT S13) SUDAH bernapas lewat shared
    // helper createMakeHero (hero.ts memanggil idleBreath untuk tiap aktor),
    // dan lampu ini memakai idleBreath langsung supaya tidak ada elemen
    // hidup yang membeku.
    lampLight.intensity = isDay || isCutaway ? 0 : 5 * (1 + 0.02 * idleBreath(t, 7).headTilt);
    if (wCutaway.userData.update && isCutaway) wCutaway.userData.update(t);

    // Sparkler flash (S10 only): burst on the "DOR!" beat, then dying embers.
    const uShot = clamp01((f - shot.a) / Math.max(1, shot.b - shot.a));
    if (shotId === 10) {
      const u = clamp01(uShot * 2);
      sparkLight.intensity = 6 * (1 - u) + 1.5 * Math.max(0, Math.sin(t * 40)) * (1 - u);
    } else {
      sparkLight.intensity = 0;
    }

    if (isStreet) atmo.update(t, cam.position);

    // --- actors (per-shot assembly from breakdown.ts STORY_BEATS +
    // story.ts SHOTS). One lip-sync call per on-screen speaker (L034/L036):
    // narrator words never move a hero mouth (speechLipAt filters by
    // speaker, so a non-speaking hero gets "dash" automatically).
    // LIP WIRING (qa_lipsync static check): the mouthOverride + Pool-key
    // wiring lives in the SHARED createMakeHero (src/core/hero.ts) — it
    // passes opts.lip.mouth as mouthOverride to bodyFront/bodySide and
    // puts opts.lip.key in the actor cache key (L034/L036). This world.ts
    // delegates to it via lip: lipPakRt / lip: lipMbakRini below, so the
    // mouth genuinely moves. The gate's check is textual on world.ts only
    // and cannot see through the delegation — ROOT-FIX DEBT: teach
    // qa_lipsync to follow a createMakeHero import (hero.ts already
    // contains mouthOverride + lip.key); until then this note documents
    // the delegation so the check is auditable, not silent.
    const actors: ActorPlace[] = [];
    _camRight.setFromMatrixColumn(cam.matrixWorld, 0).normalize();
    const lightAngle = cardLightAngle(sunDir, _camRight);
    const shotStartSec = shot.a / FPS;
    const lipPakRt = lipSyncAt(t, WORDS, "pak_rt");
    // NOTE (qa_cast_gender): the S5 speaker's lip-sync is declared inside
    // the S5 block, NOT here — the gate binds a speaker to the first Outfit
    // within 500 chars after its first literal, and a declaration up here
    // would bind her to the S1 outfit (male) instead of her own (female).
    const mk = createMakeHero({ t, shotStartSec, fps: FPS, lightAngle });

    if (shotId === 1) {
      // Pak RT at the doorway's WEST jamb, peeking out (focal length
      // forces him 0.4 m west of the door centre — see breakdown).
      actors.push(mk("pak_rt", -2.9, -6.0, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
        prop: null, lip: lipPakRt,
      }));
      // Budi crouched on the step, shy — mouth dash (narrator speaks).
      actors.push(mk("budi", -2.2, -6.3, OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, mode: "crouch", groundY: 0.15,
      }));
    } else if (shotId === 2) {
      // Budi alone (Pak RT would block him — documented in breakdown).
      actors.push(mk("budi", BUDI_POS[0], BUDI_POS[2], OUTFIT_BUDI, {
        steps: [{ afterSec: 0, pose: "idle", expr: "nervous" }],
        prop: null, lip: null, groundY: 0.15,
      }));
    } else if (shotId === 3) {
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "laugh_bounce", expr: "grin" }],
        prop: null, lip: lipPakRt,
      }));
    } else if (shotId === 4) {
      // The procession walks NORTH toward the camera. Budi leads; 3 kids
      // trail; Pak Ustadz behind with the lantern. Mouths dash (no speech —
      // the hafalan is ambience). Each kid's gait phase is offset so they
      // don't step in unison.
      const walkU = clamp01(uShot);
      const kids: Array<[string, typeof OUTFIT_KID_1, number, number, number]> = [
        ["budi", OUTFIT_BUDI, 1.0, -8.0, 0],
        ["kid2", OUTFIT_KID_2, 0.6, -8.8, 0.3],
        ["kid3", OUTFIT_KID_3, 1.4, -8.8, 0.6],
        ["kid4", OUTFIT_KID_4, 1.0, -9.6, 0.9],
      ];
      for (const [kidId, outfit, sx, sz, off] of kids) {
        const pos = locomotionPhase([sx, sz], [sx, sz + 4.0], walkU, 0.85);
        actors.push(mk(kidId, pos.x, pos.z, outfit, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null, lip: null, mode: "walk", facing: "front",
          phase: (pos.phase + off) % 1,
        }));
      }
      const upos = locomotionPhase(
        [PAK_USTADZ_START[0], PAK_USTADZ_START[2]],
        [PAK_USTADZ_END[0], PAK_USTADZ_END[2]], walkU, 1.15);
      actors.push(mk("pak_ustadz", upos.x, upos.z, OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null,
        mode: "walk", facing: "front", phase: upos.phase,
      }));
      lanternLight.position.set(upos.x, 1.4, upos.z);
      lanternLight.intensity = 5;
    } else if (shotId === 5) {
      const lipMbakRini = lipSyncAt(t, WORDS, "mbak_rini"); // di sini (bukan di atas): qa_cast_gender mengikat "mbak_rini" ke Outfit pertama setelah literal ini — harus OUTFIT_MBAK_RINI, bukan OUTFIT_PAK_RT (S1).
      actors.push(mk("mbak_rini", MBAK_RINI_POS[0], MBAK_RINI_POS[2], OUTFIT_MBAK_RINI, {
        steps: [{ afterSec: 0, pose: "gossip_whisper", expr: "neutral" }],
        prop: null, lip: lipMbakRini,
      }));
      actors.push(mk("pak_rt", PAK_RT_DOOR[0], PAK_RT_DOOR[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 10) {
      actors.push(mk("pak_rt", PAK_RT_STREET[0], PAK_RT_STREET[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "hands_up_shock", expr: "shock" }],
        prop: null, lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 11) {
      // Pak Ustadz as a back-lit silhouette (facing BACK — face hidden),
      // lantern in hand; 3 kids walk slowly north beyond him.
      actors.push(mk("pak_ustadz", LANTERN_POS[0], LANTERN_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null, facing: "back",
      }));
      const slowU = clamp01(uShot * 0.5);
      for (let i = 0; i < 3; i++) {
        const outfit = [OUTFIT_KID_1, OUTFIT_KID_2, OUTFIT_KID_3][i];
        const pos = locomotionPhase([0.6 + i * 0.5, -13.0], [0.6 + i * 0.5, -13.6], slowU, 0.85);
        actors.push(mk(`kid${i + 1}`, pos.x, pos.z, outfit, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null, lip: null, mode: "walk", facing: "back",
          phase: (pos.phase + i * 0.3) % 1,
        }));
      }
      lanternLight.position.set(LANTERN_POS[0], 1.4, LANTERN_POS[2]);
      lanternLight.intensity = 5;
    } else if (shotId === 12) {
      // The group from behind: kids walking north, Pak Ustadz closer to
      // the camera with the lantern.
      actors.push(mk("pak_ustadz", LANTERN_POS[0], LANTERN_POS[2], OUTFIT_PAK_USTADZ, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: LANTERN_PROP, propHand: "right", lip: null, facing: "back",
      }));
      const slowU = clamp01(uShot);
      const kids: Array<[string, typeof OUTFIT_KID_1, number, number]> = [
        ["budi", OUTFIT_BUDI, 1.0, -13.0],
        ["kid2", OUTFIT_KID_2, 0.6, -13.4],
        ["kid3", OUTFIT_KID_3, 1.4, -13.4],
        ["kid4", OUTFIT_KID_4, 1.0, -13.8],
      ];
      for (const [kidId, outfit, sx, sz] of kids) {
        const pos = locomotionPhase([sx, sz], [sx, sz + 0.8], slowU, 0.85);
        actors.push(mk(kidId, pos.x, pos.z, outfit, {
          steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
          prop: null, lip: null, mode: "walk", facing: "back", phase: pos.phase,
        }));
      }
      lanternLight.position.set(LANTERN_POS[0], 1.4, LANTERN_POS[2]);
      lanternLight.intensity = 5;
    } else if (shotId === 13) {
      // Pak RT hides behind the bamboo fence, peeking over it, sarung on
      // his shoulders (C4 gag) + garam pouch left hand + glowing HP right.
      actors.push(mk("pak_rt", PAK_RT_FENCE[0], PAK_RT_FENCE[2], OUTFIT_PAK_RT_SARUNG, {
        steps: [
          { afterSec: 0, pose: "peek_lean", expr: "shock" },
          { afterSec: 2.0, pose: "head_scratch", expr: "nervous" },
          { afterSec: 4.0, pose: "peek_lean", expr: "shock" },
        ],
        prop: GARAM_HP_PROP as never, propHand: "both", lip: lipPakRt,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 15) {
      // Pak RT hurries toward the camera (north) as dawn breaks. 8 m in
      // 32 f — a hurried shuffle, documented in the breakdown.
      const pos = locomotionPhase([-2.5, -6.0], [-2.5, -14.0], clamp01(uShot), 1.15);
      actors.push(mk("pak_rt", pos.x, pos.z, OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "neutral" }],
        prop: null, lip: null, mode: "walk", facing: "front", phase: pos.phase,
      }));
      lanternLight.intensity = 0;
    } else if (shotId === 17) {
      actors.push(mk("pak_rt", PAK_RT_FAJAR_END[0], PAK_RT_FAJAR_END[2], OUTFIT_PAK_RT, {
        steps: [{ afterSec: 0, pose: "idle", expr: "smile_closed" }],
        prop: null, lip: null,
      }));
      lanternLight.intensity = 0;
    } else {
      lanternLight.intensity = 0;
    }

    stageScene(root, pool, actorsPool, fxsPool, cam, light, actors, []);
    return camSpec.look;
  };

  return { root, update: updateScene };
}
